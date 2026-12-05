import { AO_FUNDO, CHEFE_NO_VACUO, impulso, montarAcustica, type Acustica, type Lugar } from './acustica.ts';
import { FLUXOS, SONS, type DefSom } from './catalogoSons.ts';
import { CAUDA_DISTANCIA, meioDoLugar, perfilDaDistancia, type Meio } from './distancia.ts';
import { ABRE, ARMAS, BURACO, LASTRO, LUGAR, LIMITADOR, MAKEUP_DO_LIMITADOR, MAKEUP_DO_MESTRE, MESTRE, buracoDoAmbiente, energiaDepois, ganhoAberto, ganhoDaCamada, ganhoDoLastro, mediaDasArmas, realceDoLugar, recuoDasArmas, type Camada, type Grupo, type Volumes } from './mixagem.ts';
import { abreEspaco } from './trilha.ts';
import { PESO, decidir, sortearVariacao, type VozAtiva } from './vozes.ts';

/**
 * THE SOUND-EFFECTS PLAYER (block SOUND, 15/11 — spec `specs/2026-11-15-bloco-som-design.md` §3.1). Every effect of
 * the game passes here; the soundtrack stays in `Music`. Our own Web Audio graph on Phaser's context:
 *
 *   voice (buffer → gain → pan [→ background low-pass]) → layer bus ─┬→ acoustics → duck → out → Phaser destination
 *                                                   (interface bus) ─┴──────────────────────→ out
 *
 * (the action bus goes through one more gain first — the SHIP LOST silence; and every group but the voice's through the one that steps
 * down while a boss speaks, `ABRE`.) Before the browser unlocks the audio,
 * `tocar` drops the sound (a late shot is worse than none) and `laco` waits. Without Web Audio it is silent, no errors.
 */
interface Gerente {
  context?: AudioContext;
  destination?: AudioNode;
}
interface CacheAudio {
  get(chave: string): unknown;
}
export interface Laco {
  volume(v: number, ms?: number): void;
  /** its speed (1 = as made): faster and higher, slower and lower */
  tom(r: number, ms?: number): void;
  parar(ms?: number): void;
}
export interface DiagnosticoSom {
  iniciado: boolean;
  pronto: boolean;
  estado: string;
  lugar: Lugar;
  vozes: string[];
  recusadas: number;
  ganhos: Record<Camada, number>;
  abafo: number;
  acaoMuda: number;
  /** how much the soundtrack is sounding (0–1) and the depth of the bed's hole for it (dB) */
  musicaSoa: number;
  buraco: number;
  /** How many catalogue sounds have a decoded buffer (of how many). */
  carregados: [number, number];
  /** what a boss is saying, and how much of the floor it has (0–1); each group's gain now (1 = nothing stepping down) */
  fala: { nome: string | null; aberta: number };
  /** how covered the place is (dBFS) and how much it was raised for it (dB) */
  lugarVivo: { cobertura: number; realce: number };
  /** the weapons' running mean (dBFS) and how much they receded for it (dB, `ARMAS`) */
  armas: { media: number; recuo: number };
  grupos: Record<Grupo, number>;
  /** Every name that started playing since the page opened, in order (the tests read it). */
  tocados: string[];
  /** The LASTRO now: its energy and whether its loop is playing. */
  lastro: { energia: number; tocando: boolean };
}
/** The shared rumble under the chains (`mixagem.ts` LASTRO). */
export const NOME_LASTRO = 'explosao.lastro';
type Voz = VozAtiva & { fonte: AudioBufferSourceNode; ganho: GainNode; ponte: boolean; tela: boolean; base: number; teto: number; pan: StereoPannerNode | null; largura: number; camada: Camada; taxa: number; chefe: boolean;
  /** how much of the floor it asks for while it lasts (0–1, `ABRE`) */
  abre: number;
  /** when it will have been said (its echo goes on) */
  dito: number;
  /** what is scheduled on it, to be set again after a freeze: the fade to silence, where it crosses the screen to */
  some?: { ini: number; fim: number }; cruza?: { ate: number; fim: number };
  /** frozen: the level to come back to */
  gelo?: number;
  /** the boss's mouth: what keeps its level as it moves from side to side */
  nivel?: GainNode };

export const chaveSom = (nome: string): string => `sfx:${nome}`;
const LARGURA_TELA = 384;
const PAN_MAX = 0.4;
/**
 * A BOSS'S MOUTH IS WHERE SHE IS (03/12, at night — him, on the Beast: *"as falas são tocadas como efeitos ou algo do ambiente, quero que a fala 'siga' a besta, se ela sai falando da
 * esquerda para a direita, o som precisa fazer esse acompanhamento no fone"*): what she says and her breath are panned twice as wide as an effect, and move with her
 * (`Som.acompanhar`, every frame). The level does not change with the side (`nivelDoPan`).
 */
const PAN_VOZ = 0.85;
const segueChefe = (def: { camada: Camada; laco?: boolean; distancia?: unknown }): boolean => def.camada === 'voz' || (def.camada === 'presenca' && !!def.laco && !def.distancia);
/** the panner adds one side of an opened sound into the other: up to +2.5 dB at the edges, taken back here (the share of it that is the same on both sides, 0.79) */
const nivelDoPan = (p: number): number => 1 / Math.sqrt(1 + 0.79 * Math.sin((Math.abs(p) * Math.PI) / 2));
const CAMADAS: Camada[] = ['acao', 'interface', 'ambiente', 'motor', 'presenca', 'voz'];
const GRUPOS: Grupo[] = ['golpes', 'ataque', 'ambiente', 'motor', 'presenca'];
/** what the ship fires, and what it does where it hits (not the ship itself: her engine, her wounds) */
const DA_NAVE = /^(nave[.]((xaelo|charybdis)[.](tiro|ricochete)|terminus[.](rotativa|chegada|ricochete)|drone|bomba[.]|missil|flare)|explosao[.]|acerto[.]|efeito[.])/;
/** the layers that belong to what happens: they stop with the stage */
/** what happens in the scenery of a stage */
const DO_LUGAR = /^(mundo[.]|fx[.]f[1-4][.])/;
/** … but not the guns on the horizon: thirty a minute, they are a texture at the level he approved, and raised they filled the F1 by themselves */
const TEXTURA = /^(fx[.]f1[.](artilharia|flak|explosao)|fx[.]f2[.](laser|martelo|metal)|mundo[.]f2[.]min)/;
/** the gun, where it lands, and what the cards make of it: the weapons' own bus (`ARMAS`) */
const ARMA = /^(nave[.]((xaelo|charybdis)[.](tiro|ricochete)|terminus[.](rotativa|chegada|ricochete)|drone)|acerto[.]|efeito[.]|explosao[.]carta$)/;
/** the blasts the small things of the world do not start under */
const GRANDE = /^(explosao\.(metalGrande|chefeFim|implosao|biomec)|bomba)/;
/** the track as a cover of the place, dBFS: it sits at −24, and counts for less — the place is raised over the gun, beside the track */
const TRILHA_DBFS = -27;
const DO_JOGO: readonly Camada[] = ['acao', 'presenca', 'voz'];

/**
 * Sets an AudioParam: at once when `ms <= 0`, otherwise a LINEAR ramp of `ms`. ⚠️ Never `setTargetAtTime` on a bus:
 * Chrome computes it sample by sample ONLY while signal goes through the node, so on an idle bus the curve freezes and
 * the next sound arrives at the OLD level (measured 15/11: the first shot after SHIP LOST played at full volume). A
 * linear ramp is computed from the clock. All the old automation goes first (`cancelScheduledValues(0)`).
 */
/**
 * The target each param was last sent to. The diagnosis reads THIS: Chrome only renders the automation of a node that
 * has signal going through it, so `.value` of an idle bus can stay frozen at the old level (measured 15/11: the SHIP LOST
 * silence read 1 for seconds on an idle action bus, while the busy duck read its new level).
 */
const alvos = new WeakMap<AudioParam, number>();
const alvoDe = (p: AudioParam | undefined): number => (p ? (alvos.get(p) ?? p.value) : 0);

export function rumo(p: AudioParam, v: number, agora: number, ms: number): void {
  alvos.set(p, v);
  const daqui = p.value;
  p.cancelScheduledValues(0);
  if (ms <= 0) {
    p.setValueAtTime(v, agora);
    p.value = v;
  } else {
    p.setValueAtTime(daqui, agora);
    p.linearRampToValueAtTime(v, agora + ms / 1000);
  }
}

/**
 * THE SEAM OF A LOOP (02/12). The files close by themselves, but the codec and the resampling to the device's rate do not
 * keep their two ends: measured on the decoded buffers, eight loops had a click at the join (the Leviathan's low hum 25 dB
 * over everything around it, the rumble 20). What is missing for the end to meet the start is a small step: it is spread,
 * smooth, over the last `COSTURA_S` — here, once per buffer, so it holds for both formats and any rate.
 */
const COSTURA_S = 0.04;
const costurados = new WeakSet<AudioBuffer>();
function costurado(b: AudioBuffer): AudioBuffer {
  const x = Math.round(COSTURA_S * b.sampleRate);
  if (costurados.has(b) || b.length < x * 4) return b;
  costurados.add(b);
  for (let c = 0; c < b.numberOfChannels; c++) {
    const d = b.getChannelData(c);
    const n = d.length;
    // where the end is heading (its last step) against where the start is
    const falta = d[0] - (2 * d[n - 1] - d[n - 2]);
    for (let i = 0; i < x; i++) {
      const u = (i + 1) / x;
      d[n - x + i] += falta * u * u * (3 - 2 * u);
    }
  }
  return b;
}

/** Seconds until a line has been SAID (`ABRE.cauda`): the last 50 ms window that near its loudest. Once per buffer. */
const ditos = new WeakMap<AudioBuffer, number>();
function ateDito(b: AudioBuffer): number {
  let s = ditos.get(b);
  if (s === undefined) {
    const d = b.getChannelData(0);
    const w = Math.round(b.sampleRate * 0.05);
    const e: number[] = [];
    for (let i = 0; i + w <= d.length; i += w) {
      let x = 0;
      for (let j = i; j < i + w; j++) x += d[j] * d[j];
      e.push(x);
    }
    const corte = Math.max(...e) * 10 ** (ABRE.cauda / 10);
    let k = e.length;
    while (k > 1 && e[k - 1] < corte) k--;
    s = e.length ? k * 0.05 : b.duration;
    ditos.set(b, s);
  }
  return s;
}

export class Som {
  /** What else has to go back to normal when a scene changes (`Music` registers itself: its dark, its slow motion, its dip). */
  static readonly aoTrocarDeCena: (() => void)[] = [];
  /** The player's volumes (0–1): `aplicarPreferencias.ts` plugs them in. */
  static volumes: () => Volumes = () => ({ geral: 1, efeitos: 1, musica: 1 });

  /** THE SLOW MOTION (03/12, `StageBoss.ritmoDoTiro`): how fast (and high) what the ship fires sounds; 1 = as made. A new scene starts at 1. */
  static ritmoDaNave = 1;

  private static ctx: AudioContext | null = null;
  private static cache: CacheAudio | null = null;
  private static barras = {} as Record<Camada, GainNode>;
  /** what happens in the scenery, on its own: it rises with what covers it (`LUGAR`); and where that cover is listened to — the hits, her attacks */
  private static lugarNo: GainNode | null = null;
  private static tirosNo: GainNode | null = null;
  /** the weapons (`ARMAS`): what they sound like before their own gain, and the running mean of it */
  private static armasNo: GainNode | null = null;
  private static armasEscuta: AnalyserNode | null = null;
  private static armasMedia = 0;
  private static armasRecuo = 0;
  private static armasFalta = 0;
  private static ouvidoNo: BiquadFilterNode | null = null;
  private static cobertura: AnalyserNode | null = null;
  private static coberturaDb = LUGAR.piso as number;
  private static realce = 0;
  private static lugarFalta = 0;
  private static readonly amostras = new Float32Array(2048);
  private static readonly armasAmostras = new Float32Array(4096);
  /** what steps down while a boss speaks (`ABRE`): the action in two halves — her attacks, everything else —, the place, the engine, her bed */
  private static grupos = {} as Record<Grupo, GainNode>;
  private static acaoMudaNo: GainNode | null = null;
  /** the bosses' closed room in the vacuum (see `CHEFE_NO_VACUO`) */
  private static salaChefe: GainNode | null = null;
  /** the tail of the far sounds, one per medium (`distancia.ts`), made when first needed and dropped on a scene change */
  private static caudas = new Map<Meio, { entrada: GainNode; saida: GainNode }>();
  private static abafoNo: GainNode | null = null;
  /** the boss's presence giving way to her own attacks (`ceder`) */
  private static cedeNo: GainNode | null = null;
  /** the safety limiter at the end (`LIMITADOR`) and the node after it — the effects as they leave for the output */
  private static limitadorNo: DynamicsCompressorNode | null = null;
  private static fimNo: GainNode | null = null;
  /** the game's output: the soundtrack joins the effects here, after their limiter — the MASTER's input (`MESTRE`) */
  private static destino: AudioNode | null = null;
  /** the hole the ambience opens in its mids for the music sounding (`BURACO`) */
  private static buracoNo: BiquadFilterNode | null = null;
  /** how much the music is SOUNDING (0–1): the track playing, written by `Music`; × the MÚSICA control = how much the bed yields */
  private static musicaSoa = 0;
  private static escuta: AnalyserNode | null = null;
  private static ac: Acustica | null = null;
  private static lugarAtual: Lugar = 'atmosfera';
  private static ativas: Voz[] = [];
  /** the sounds streamed from their files (`fluxo`) */
  private static fluxos: { nome: string; laco: Laco; el: HTMLAudioElement }[] = [];
  private static ultimo = new Map<string, number>();
  private static extras = new Map<string, { def: DefSom; buffer: AudioBuffer }>();
  private static proxId = 1;
  private static recusadas = 0;
  private static tocados: string[] = [];
  private static energia = 0;
  private static energiaEm = 0;
  private static lastroLaco: Laco | null = null;
  private static lastroTimer: ReturnType<typeof setInterval> | null = null;
  private static semente = 20261115;
  private static rnd = (): number => (Som.semente = (Math.imul(Som.semente, 1664525) + 1013904223) >>> 0) / 4294967296;

  /** Once, in the BootScene: the Phaser sound manager and the audio cache. */
  static iniciar(gerente: unknown, cache: CacheAudio): void {
    const g = gerente as Gerente;
    if (Som.ctx || !g.context || !g.destination) return;
    const ctx = g.context;
    Som.ctx = ctx;
    Som.cache = cache;
    // THE MASTER (`MESTRE`, 19/11): the effects and the soundtrack meet here, one safety limiter at −1 dBFS before the
    // speakers (their sum must not clip); `fimNo` below stays the effects alone, for the calibration tools.
    const mestre = ctx.createGain();
    const limM = ctx.createDynamicsCompressor();
    limM.threshold.value = MESTRE.limiar;
    limM.knee.value = MESTRE.joelho;
    limM.ratio.value = MESTRE.razao;
    limM.attack.value = MESTRE.ataque;
    limM.release.value = MESTRE.soltura;
    const compM = ctx.createGain();
    compM.gain.value = 10 ** (-MAKEUP_DO_MESTRE / 20);
    mestre.connect(limM).connect(compM).connect(g.destination);
    Som.destino = mestre;
    const saida = ctx.createGain();
    // the SAFETY LIMITER (`LIMITADOR`): only the peaks over the threshold are shaved; under it, unity (its makeup undone)
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = LIMITADOR.limiar;
    lim.knee.value = LIMITADOR.joelho;
    lim.ratio.value = LIMITADOR.razao;
    lim.attack.value = LIMITADOR.ataque;
    lim.release.value = LIMITADOR.soltura;
    const compensa = ctx.createGain();
    compensa.gain.value = 10 ** (-MAKEUP_DO_LIMITADOR / 20);
    saida.connect(lim).connect(compensa).connect(mestre);
    Som.limitadorNo = lim;
    Som.fimNo = compensa;
    Som.abafoNo = ctx.createGain();
    Som.abafoNo.connect(saida);
    Som.ac = montarAcustica(ctx, Som.lugarAtual);
    Som.ac.saida.connect(Som.abafoNo);
    Som.acaoMudaNo = ctx.createGain();
    Som.acaoMudaNo.connect(Som.ac.entrada);
    for (const g of GRUPOS) Som.grupos[g] = ctx.createGain();
    for (const c of CAMADAS) {
      const b = ctx.createGain();
      if (c === 'interface') b.connect(saida);
      else if (c === 'voz') b.connect(Som.acaoMudaNo);
      else if (c === 'acao') b.connect(Som.acaoMudaNo);
      else if (c === 'presenca') {
        Som.cedeNo = ctx.createGain();
        b.connect(Som.cedeNo).connect(Som.grupos.presenca).connect(Som.acaoMudaNo);
      }
      else if (c === 'ambiente') {
        // the bed's hole in the mids, as deep as the music is sounding (0 dB with no music: the approved bed, untouched)
        Som.buracoNo = ctx.createBiquadFilter();
        Som.buracoNo.type = 'peaking';
        Som.buracoNo.frequency.value = BURACO.hz;
        Som.buracoNo.Q.value = BURACO.q;
        Som.buracoNo.gain.value = 0;
        b.connect(Som.buracoNo).connect(Som.grupos.ambiente).connect(Som.ac.entrada);
      } else b.connect(Som.grupos.motor).connect(Som.ac.entrada);
      Som.barras[c] = b;
    }
    Som.grupos.golpes.connect(Som.barras.acao);
    Som.lugarNo = ctx.createGain();
    Som.lugarNo.connect(Som.grupos.golpes);
    Som.tirosNo = ctx.createGain();
    Som.tirosNo.connect(Som.grupos.golpes);
    Som.armasNo = ctx.createGain();
    Som.armasNo.connect(Som.tirosNo);
    Som.armasEscuta = ctx.createAnalyser();
    Som.armasEscuta.fftSize = 4096;
    Som.cobertura = ctx.createAnalyser();
    Som.cobertura.fftSize = 2048;
    // (what listens to them does it as the place lets them through: without the rumble under ~80 Hz, that the ear hardly counts as cover)
    Som.ouvidoNo = ctx.createBiquadFilter();
    Som.ouvidoNo.type = 'highpass';
    Som.ouvidoNo.frequency.value = 85;
    Som.ouvidoNo.Q.value = 0.6;
    Som.tirosNo.connect(Som.ouvidoNo);
    Som.grupos.ataque.connect(Som.ouvidoNo);
    Som.ouvidoNo.connect(Som.cobertura);
    Som.grupos.ataque.connect(Som.barras.acao);
    // the CLOSED ROOM of the bosses in the vacuum (`CHEFE_NO_VACUO`): a send into a short dark tail, back into the action
    const S = CHEFE_NO_VACUO.sala;
    Som.salaChefe = ctx.createGain();
    Som.salaChefe.gain.value = S.mistura;
    const conv = ctx.createConvolver();
    conv.buffer = impulso(ctx, S.seg, S.decai, 7);
    Som.salaChefe.connect(conv);
    conv.connect(Som.barras.acao);
    Som.atualizarVolume();
    if (import.meta.env?.DEV) (window as unknown as { __som: typeof Som }).__som = Som;
  }

  static contexto(): AudioContext | null {
    return Som.ctx;
  }

  static pronto(): boolean {
    return Som.ctx?.state === 'running';
  }

  /** Where the soundtrack joins the game's output. */
  static destinoFinal(): AudioNode | null {
    return Som.destino;
  }

  /**
   * What may push the soundtrack down: the hits, the blasts, her attacks, as they enter the place (a line of hers asks by itself: `falaAberta`). (03/12: not
   * the scenery. It used to listen to the whole world; with the place alive over the gun, that kept the track down a quarter to half of every stage.)
   */
  static escutaDoMundo(): AnalyserNode | null {
    if (!Som.ctx || !Som.ouvidoNo) return null;
    if (!Som.escuta) {
      Som.escuta = Som.ctx.createAnalyser();
      Som.escuta.fftSize = 2048;
      // (the track hears the weight of a blast too: cut lower than the cover's)
      const hp = Som.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 45;
      hp.Q.value = 0.6;
      Som.tirosNo!.connect(hp);
      Som.grupos.ataque.connect(hp);
      hp.connect(Som.escuta);
    }
    return Som.escuta;
  }

  /**
   * Is a far event of a menu (the storm) or a moment of the script sounding? The soundtrack clears some space for it. (03/12: not the scenery of the
   * stages any more — it rises over what covers it by itself, `LUGAR`; asking the track for 2 dB each time held it down for more than half of the F1
   * and the F2.)
   */
  static cenarioSoando(): boolean {
    return Som.ativas.some((v) => abreEspaco(v.nome) && !DO_LUGAR.test(v.nome));
  }

  private static achar(nome: string): { def: DefSom; buffer: AudioBuffer } | null {
    const extra = Som.extras.get(nome);
    if (extra) return extra;
    const def = SONS[nome];
    const buffer = def ? (def.sobDemanda ? Som.demanda.get(nome) : Som.cache?.get(chaveSom(nome))) : undefined;
    return def && buffer instanceof AudioBuffer ? { def, buffer } : null;
  }

  /** A sound beside the catalogue (the tests, and DEV tries). */
  static registrar(nome: string, def: DefSom, buffer: AudioBuffer): void {
    Som.extras.set(nome, { def, buffer });
  }

  /** The tail of the far sounds in this medium: it comes back through the action bus, inside the place's acoustics. */
  private static cauda(meio: Meio): GainNode {
    const ctx = Som.ctx!;
    let c = Som.caudas.get(meio);
    if (!c) {
      const C = CAUDA_DISTANCIA[meio];
      const entrada = ctx.createGain();
      const conv = ctx.createConvolver();
      conv.buffer = impulso(ctx, C.seg, C.decai, 11);
      const saida = ctx.createGain();
      // (only what is far has a tail: it goes up and down with the place)
      entrada.connect(conv).connect(saida).connect(Som.lugarNo!);
      c = { entrada, saida };
      Som.caudas.set(meio, c);
    }
    return c.entrada;
  }

  private static voz(nome: string, def: DefSom, buffer: AudioBuffer, ganhoExtra: number, x: number | undefined, laco: boolean): Voz | null {
    const ctx = Som.ctx!;
    const agora = ctx.currentTime;
    // (what a boss says is never pushed out by a blast of the cards: a word cut in half is worse than none)
    const peso = def.camada === 'voz' ? PESO.interface : PESO[def.prioridade];
    const d = laco && Som.ativas.filter((a) => a.nome === nome).length < def.vozes ? ({ tipo: 'tocar' } as const) : decidir(Som.ativas, nome, peso, def.vozes, agora, Som.ultimo.get(nome));
    if (d.tipo === 'recusar') {
      Som.recusadas++;
      return null;
    }
    if (d.tipo === 'trocar') Som.cortar(d.id);
    Som.ultimo.set(nome, agora);

    const fonte = ctx.createBufferSource();
    fonte.buffer = laco ? costurado(buffer) : buffer;
    fonte.loop = laco;
    const v = sortearVariacao(Som.rnd, def.variacao.tom, def.variacao.vol);
    if (Som.ritmoDaNave !== 1 && DA_NAVE.test(nome)) v.taxa *= Som.ritmoDaNave;
    fonte.playbackRate.value = v.taxa;
    const ganho = ctx.createGain();
    // `base` = the voice's level before the caller's factor: a loop's `volume()` scales THIS, so the vacuum containment
    // and the background factor survive a fade (17/11: it used `def.volume × v` and dropped them)
    let base = def.volume * v.ganho;
    let ultimoNo: AudioNode = fonte.connect(ganho);
    // THE DEPTH (`distancia.ts`): the farther, the quieter, the darker, the narrower, and the more of it is its own tail
    const longe = def.distancia ? perfilDaDistancia(def.distancia, Som.lugarAtual) : null;
    const dela = segueChefe(def);
    const largura = (dela ? PAN_VOZ : PAN_MAX) * (longe?.pan ?? 1);
    let pan: StereoPannerNode | null = null;
    let nivel: GainNode | undefined;
    if (x !== undefined) {
      pan = ctx.createStereoPanner();
      pan.pan.value = Som.panDe(x, largura);
      // (a panner gives a mono sound −3 dB at the middle and lets a stereo one through whole: the same sound opened came out 3 dB louder — measured, the
      // bosses' voices began to hide their attacks)
      if (buffer.numberOfChannels > 1) base *= Math.SQRT1_2;
      ultimoNo = ultimoNo.connect(pan);
      if (dela) {
        nivel = ctx.createGain();
        nivel.gain.value = nivelDoPan(pan.pan.value);
        ultimoNo = ultimoNo.connect(nivel);
      }
    }
    if (longe) {
      base *= longe.volume;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = longe.passaBaixa;
      lp.Q.value = 0.5;
      ultimoNo = ultimoNo.connect(lp);
      const atraso = ctx.createDelay(0.5);
      atraso.delayTime.value = longe.atrasoEco;
      const envio = ctx.createGain();
      envio.gain.value = longe.eco;
      ultimoNo.connect(atraso).connect(envio).connect(Som.cauda(meioDoLugar(Som.lugarAtual)));
    }
    // a boss in the vacuum is contained (`CHEFE_NO_VACUO`): its own low-pass, a little lower, a send into the closed room
    const chefeNoVacuo = Som.lugarAtual === 'cabine' && def.prioridade === 'chefe' && DO_JOGO.includes(def.camada);
    const contido = def.camada === 'voz' ? CHEFE_NO_VACUO.fala : CHEFE_NO_VACUO;
    if (chefeNoVacuo) base *= contido.volume * (def.ganhoNoVacuo ?? 1);
    const corte = Math.min(
      def.passaBaixa ?? Infinity,
      Som.lugarAtual === 'cabine' ? (def.passaBaixaNoVacuo ?? Infinity) : Infinity,
      chefeNoVacuo ? contido.passaBaixa : Infinity,
    );
    if (Number.isFinite(corte)) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = corte;
      lp.Q.value = 0.5;
      ultimoNo = ultimoNo.connect(lp);
    }
    if (chefeNoVacuo) {
      const P = CHEFE_NO_VACUO.presenca;
      const pk = ctx.createBiquadFilter();
      pk.type = 'peaking';
      pk.frequency.value = P.freq;
      pk.gain.value = P.ganhoDb;
      pk.Q.value = P.q;
      ultimoNo = ultimoNo.connect(pk);
    }
    if (def.plano === 'fundo' && def.camada !== 'interface') {
      const f = AO_FUNDO[Som.lugarAtual];
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = f.passaBaixa;
      base *= f.volume;
      ultimoNo = ultimoNo.connect(lp);
    }
    // (a contained boss may go a little past 1: its `ganhoNoVacuo` gives back what the cut took — measured, peak < −1 dB)
    const teto = chefeNoVacuo ? 1.5 : 1;
    ganho.gain.value = Math.min(teto, base * ganhoExtra);
    ultimoNo.connect(def.camada !== 'acao' ? Som.barras[def.camada] : def.prioridade === 'chefe' ? Som.grupos.ataque : TEXTURA.test(nome) ? Som.grupos.golpes : DO_LUGAR.test(nome) ? Som.lugarNo! : ARMA.test(nome) ? Som.armasNo! : Som.tirosNo!);
    if (def.camada === 'acao' && def.prioridade !== 'chefe' && ARMA.test(nome)) ultimoNo.connect(Som.armasEscuta!);
    if (chefeNoVacuo && Som.salaChefe) ultimoNo.connect(Som.salaChefe);
    const voz: Voz = { id: Som.proxId++, nome, peso, inicio: agora, fim: laco ? Infinity : agora + buffer.duration / v.taxa, laco, fonte, ganho, ponte: !!def.ponte, tela: def.camada === 'interface' && !laco, base, teto, pan, largura, nivel, camada: def.camada, taxa: v.taxa, chefe: def.prioridade === 'chefe', abre: def.camada === 'voz' && !laco ? (def.abre ?? 1) : 0, dito: !laco && (def.camada === 'voz' || nome.startsWith('mundo.')) ? agora + ateDito(buffer) / v.taxa : 0 };
    fonte.onended = () => {
      Som.ativas = Som.ativas.filter((a) => a !== voz);
      ganho.disconnect();
    };
    Som.ativas.push(voz);
    if (Som.tocados.length < 4000) Som.tocados.push(nome);
    fonte.start();
    if (voz.abre) Som.abrir();
    return voz;
  }

  private static cortar(id: number): void {
    const v = Som.ativas.find((a) => a.id === id);
    if (!v || !Som.ctx) return;
    Som.ativas = Som.ativas.filter((a) => a !== v);
    if (v.abre) Som.abrir();
    // (02/12: 30 → 90 ms — a blast of the cards is cut three times in four, at a third of its length: the cut must not be heard)
    rumo(v.ganho.gain, 0, Som.ctx.currentTime, 90);
    try {
      v.fonte.stop(Som.ctx.currentTime + 0.11);
    } catch {
      /* already stopped */
    }
  }

  /** The pan of a screen x inside a stereo width. */
  private static panDe(x: number, largura: number): number {
    return Math.max(-1, Math.min(1, (x / LARGURA_TELA) * 2 - 1)) * largura;
  }

  /**
   * A one-shot. `x` = screen x (0–384) → a gentle pan; `xFim` = where it ends up (the sound crosses the stereo field over
   * its length: what flies past); `forca` (0–1) scales the volume; `fracao` (0–1) plays only that part of it, faded out
   * over its last 80 ms (the TERMINUS arrival that grows with the burst).
   */
  /**
   * `some` (19/11): the sound goes away — from `em` s after it starts it fades to silence in `ms` (the final flyover: the
   * ship leaving the frame reads as getting far, not as a cut).
   */
  static tocar(nome: string, op: { x?: number; xFim?: number; forca?: number; fracao?: number; some?: { em: number; ms: number } } = {}): void {
    if (!Som.pronto()) return;
    const s = Som.achar(nome);
    if (!s) return;
    const v = Som.voz(nome, s.def, s.buffer, op.forca ?? 1, op.x, false);
    if (v && s.def.lastro) Som.alimentarLastro(s.def.lastro * (op.forca ?? 1));
    if (v?.pan && op.xFim !== undefined && Som.ctx) {
      const agora = Som.ctx.currentTime;
      v.pan.pan.setValueAtTime(v.pan.pan.value, agora);
      v.cruza = { ate: Som.panDe(op.xFim, v.largura), fim: agora + s.buffer.duration / v.taxa };
      v.pan.pan.linearRampToValueAtTime(v.cruza.ate, v.cruza.fim);
    }
    if (v && op.some && Som.ctx) {
      const ini = Som.ctx.currentTime + Math.max(0, op.some.em);
      const fim = ini + op.some.ms / 1000;
      v.some = { ini, fim };
      v.ganho.gain.setValueAtTime(v.ganho.gain.value, ini);
      v.ganho.gain.linearRampToValueAtTime(0, fim);
      try {
        v.fonte.stop(fim + 0.02);
      } catch {
        /* already stopped */
      }
    }
    if (v && op.fracao !== undefined && op.fracao < 1 && Som.ctx) {
      const fim = Som.ctx.currentTime + Math.max(0.1, (s.buffer.duration / v.fonte.playbackRate.value) * op.fracao);
      v.some = { ini: fim - 0.08, fim };
      v.ganho.gain.setValueAtTime(v.ganho.gain.value, fim - 0.08);
      v.ganho.gain.linearRampToValueAtTime(0, fim);
      try {
        v.fonte.stop(fim + 0.02);
      } catch {
        /* already stopped */
      }
    }
  }

  /** Pours energy into the LASTRO (an explosion, or a scene composing its own chain) and starts its loop if needed. */
  static alimentarLastro(e: number): void {
    const ctx = Som.ctx;
    if (!ctx || !Som.pronto()) return;
    const agora = ctx.currentTime;
    Som.energia = energiaDepois(Som.energia, agora - Som.energiaEm) + e;
    Som.energiaEm = agora;
    if (!Som.lastroLaco && Som.energia >= LASTRO.liga && Som.achar(NOME_LASTRO)) {
      Som.lastroLaco = Som.laco(NOME_LASTRO, 0);
      if (Som.lastroTimer) clearInterval(Som.lastroTimer);
      Som.lastroTimer = setInterval(() => Som.seguirLastro(), 100);
    }
    Som.seguirLastro();
  }

  /** The loop follows the draining energy; under the floor it fades out and stops. */
  private static seguirLastro(): void {
    if (!Som.ctx || !Som.lastroLaco || Som.geladoEm !== null) return;
    const e = energiaDepois(Som.energia, Som.ctx.currentTime - Som.energiaEm);
    if (e < LASTRO.desliga) {
      Som.lastroLaco.parar(800);
      Som.lastroLaco = null;
      if (Som.lastroTimer) clearInterval(Som.lastroTimer);
      Som.lastroTimer = null;
      Som.energia = 0;
      return;
    }
    Som.lastroLaco.volume(ganhoDoLastro(e), 150);
  }

  /** Seconds: how long a loaded sound lasts (0 when it is not loaded). */
  static duracao(nome: string): number {
    return Som.achar(nome)?.buffer.duration ?? 0;
  }

  /**
   * IN SEQUENCE (17/11, sheet 7 — him: *"A e B na sequência ficaram bons"*): the first sound, then the next one when it
   * ends, overlapping its tail by `sobrepoe` s so the seam is one sound. On the scene's clock (`agendar`, its
   * `time.delayedCall`): the fast-forward of a cutscene and its end take the rest with them.
   */
  static emSequencia(nomes: readonly string[], agendar: (ms: number, f: () => void) => void, op: { x?: number; sobrepoe?: number } = {}): void {
    const sobrepoe = op.sobrepoe ?? 0.3;
    let t = 0;
    for (const nome of nomes) {
      const toca = (): void => Som.tocar(nome, { x: op.x });
      if (t <= 0) toca();
      else agendar(t * 1000, toca);
      t += Math.max(0.1, Som.duracao(nome) - sobrepoe);
    }
  }

  /** Fades out every voice of `nome` still sounding (17/11: the Predador's slash that MISSES gives way to the one that
   *  HITS, at the moment the ship is struck). */
  static calar(nome: string, ms = 60): void {
    const ctx = Som.ctx;
    if (!ctx) return;
    for (const v of Som.ativas.filter((a) => a.nome === nome)) {
      rumo(v.ganho.gain, 0, ctx.currentTime, ms);
      if (v.abre) v.abre = 0;
      try {
        v.fonte.stop(ctx.currentTime + ms / 1000 + 0.02);
      } catch {
        /* already stopped */
      }
    }
    Som.abrir();
  }

  /** An attack (or a warning) of the boss being READ now: its first 1.1 s — a long tail does not hold her voice down. */
  static ataqueDoChefe(): boolean {
    const t = Som.ctx?.currentTime ?? 0;
    return Som.ativas.some((v) => v.chefe && v.camada === 'acao' && !v.laco && t - v.inicio < 1.1);
  }

  /** Where the boss is now: what she is saying, and her breath, go there (`PAN_VOZ`). Every frame of a fight. */
  static acompanhar(x: number): void {
    const ctx = Som.ctx;
    if (!ctx || Som.geladoEm !== null) return;
    const t = ctx.currentTime;
    for (const v of Som.ativas) {
      if (!v.nivel || !v.pan) continue;
      const p = Som.panDe(x, v.largura);
      if (Math.abs(p - alvoDe(v.pan.pan)) < 0.004) continue;
      rumo(v.pan.pan, p, t, 70);
      rumo(v.nivel.gain, nivelDoPan(p), t, 70);
    }
  }

  /** The name of what a boss is still saying (a line, a call, her pain) — not its echo. */
  static falando(): string | null {
    const t = Som.ctx?.currentTime ?? 0;
    return Som.ativas.find((v) => v.abre > 0 && v.dito > t)?.nome ?? null;
  }

  /**
   * SHE CUTS HERSELF SHORT (03/12): an event of hers — the rage, the death, a ring torn off — arriving while a call is still being said. Measured:
   * in six of eight such moments the two were said together for one to four seconds. What she was saying goes, and this takes its place.
   */
  static falar(nome: string, op: { x?: number } = {}): void {
    for (const v of Som.ativas.filter((a) => a.abre > 0 && a.nome !== nome)) Som.calar(v.nome, 140);
    Som.tocar(nome, op);
  }

  /** How much of the floor what she is saying asks for now (0–1): the soundtrack steps down by this (`Music`). */
  static falaAberta(): number {
    if (!Som.ctx || Som.geladoEm !== null || Som.volumes().efeitos <= 0) return 0;
    const t = Som.ctx.currentTime;
    return Math.max(0, ...Som.ativas.map((v) => (v.abre > 0 && v.dito > t ? v.abre : 0)));
  }

  /**
   * THE REST STEPS DOWN FOR HER (`ABRE`): every group to its level while what is being said lasts, and back as it ends — all on the audio
   * clock, set again whenever a line starts, is cut, or the stage freezes and goes on.
   */
  private static abrir(): void {
    const ctx = Som.ctx;
    if (!ctx || !Som.grupos.golpes) return;
    const t = ctx.currentTime;
    const falas = Som.geladoEm !== null ? [] : Som.ativas.filter((v) => v.abre > 0 && v.dito > t);
    const k = Math.max(0, ...falas.map((v) => v.abre));
    const ate = Math.max(t + ABRE.desceMs / 1000, ...falas.map((v) => v.dito));
    for (const g of GRUPOS) {
      const p = Som.grupos[g].gain;
      const alvo = ganhoAberto(g, k);
      rumo(p, alvo, t, falas.length ? ABRE.desceMs : ABRE.voltaMs);
      if (!falas.length) continue;
      p.setValueAtTime(alvo, ate);
      p.linearRampToValueAtTime(1, ate + ABRE.voltaMs / 1000);
    }
  }

  /** The boss's presence to `k` of its level, in `ms` (her attacks own their moment). */
  static ceder(k: number, ms: number): void {
    if (Som.ctx && Som.cedeNo) rumo(Som.cedeNo.gain, k, Som.ctx.currentTime, ms);
  }

  /** What is held recedes (`ARMAS`), every frame of a stage. */
  private static seguirArmas(dt: number): void {
    if (!Som.ctx || !Som.armasEscuta || !Som.armasNo) return;
    Som.armasFalta -= dt;
    if (Som.armasFalta > 0) return;
    Som.armasFalta = ARMAS.cada;
    Som.armasEscuta.getFloatTimeDomainData(Som.armasAmostras);
    let e = 0;
    for (const v of Som.armasAmostras) e += v * v;
    Som.armasMedia = mediaDasArmas(Som.armasMedia, e / Som.armasAmostras.length, ARMAS.cada);
    const r = recuoDasArmas(10 * Math.log10(Som.armasMedia + 1e-9));
    if (Math.abs(r - Som.armasRecuo) < 0.15) return;
    Som.armasRecuo = r;
    rumo(Som.armasNo.gain, 10 ** (-r / 20), Som.ctx.currentTime, ARMAS.rampaMs);
  }

  /** The place follows what covers it (`LUGAR`), every frame of a stage: the guns and the attacks as they sound now, and the track. */
  static seguirLugar(dt: number): void {
    Som.seguirArmas(dt);
    const ctx = Som.ctx;
    if (!ctx || !Som.cobertura || !Som.lugarNo) return;
    Som.lugarFalta -= dt;
    if (Som.lugarFalta > 0) return;
    Som.lugarFalta = LUGAR.cada;
    Som.cobertura.getFloatTimeDomainData(Som.amostras);
    let e = 0;
    for (const v of Som.amostras) e += v * v;
    const musica = Som.volumes().musica * Som.musicaSoa;
    const trilha = 10 ** (TRILHA_DBFS / 20) * musica;
    const db = 10 * Math.log10(e / Som.amostras.length + trilha * trilha + 1e-9);
    // (a held gun is made of shots: the cover is its running mean, quick to notice it and slow to forget it)
    Som.coberturaDb += (db - Som.coberturaDb) * (db > Som.coberturaDb ? 0.3 : 0.07);
    const r = realceDoLugar(Som.coberturaDb, musica);
    if (Math.abs(r - Som.realce) < 0.25) return;
    const sobe = r > Som.realce;
    Som.realce = r;
    rumo(Som.lugarNo.gain, 10 ** (r / 20), ctx.currentTime, sobe ? LUGAR.sobeMs : LUGAR.desceMs);
  }

  /** Something has the moment: a big blast just went off, or a boss is speaking (the living world waits its turn, `MundoVivo`). */
  static ocupado(): boolean {
    const t = Som.ctx?.currentTime ?? 0;
    return Som.ativas.some((v) => (v.abre > 0 && v.dito > t) || (!v.laco && t - v.inicio < 0.7 && GRANDE.test(v.nome)));
  }

  /** How many things of the living world are still at their height (the small ones of the ship do not count): two is company, three is noise. */
  static mundoSoando(): number {
    const t = Som.ctx?.currentTime ?? 0;
    return Som.ativas.filter((v) => v.dito > t && DO_LUGAR.test(v.nome) && !v.nome.startsWith('mundo.nave')).length;
  }

  /**
   * SOUNDS BROUGHT WHEN THEY ARE NEEDED (03/12, `DefSom.sobDemanda`): the living world of a stage is ~80 MB decoded if every stage's is kept; each
   * stage brings its own as it opens (from the browser's cache after the first time) and the next scene lets them go.
   */
  private static demanda = new Map<string, AudioBuffer>();
  private static vez = 0;
  static trazer(nomes: readonly string[]): void {
    const ctx = Som.ctx;
    if (!ctx) return;
    const vez = Som.vez;
    const ext = new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'm4a';
    for (const nome of nomes) {
      const def = SONS[nome];
      if (!def?.sobDemanda || Som.demanda.has(nome)) continue;
      fetch(`sfx/${def.arquivo}.${ext}`)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((b) => ctx.decodeAudioData(b))
        .then((b) => {
          if (vez === Som.vez) Som.demanda.set(nome, b);
        })
        .catch(() => {
          /* the place simply stays without it */
        });
    }
  }

  /** Fetched into the browser's cache ahead of time (the next cutscene's, while the boss is fought): `trazer` then finds them at hand. */
  static aquecer(nomes: readonly string[]): void {
    const ext = new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'm4a';
    for (const n of nomes) if (SONS[n]?.sobDemanda && !Som.demanda.has(n)) void fetch(`sfx/${SONS[n].arquivo}.${ext}`, { priority: 'low' } as RequestInit).catch(() => undefined);
  }

  /** A beat of a cutscene's script: plays it now, or as soon as it arrives (up to `ms` late; another scene forgets it). */
  static assimQue(nome: string, op: Parameters<typeof Som.tocar>[1] = {}, ms = 1200): void {
    if (Som.tem(nome)) return void Som.tocar(nome, op);
    const vez = Som.vez;
    const ate = performance.now() + ms;
    const t = setInterval(() => {
      if (vez !== Som.vez || performance.now() > ate) return clearInterval(t);
      if (!Som.tem(nome)) return;
      clearInterval(t);
      Som.tocar(nome, op);
    }, 60);
  }

  /** Is it here, ready to play? */
  static tem(nome: string): boolean {
    return !!Som.achar(nome);
  }

  /** Is a sound playing right now? */
  static tocando(nome: string): boolean {
    return Som.ativas.some((v) => v.nome === nome);
  }

  /** The place the world sounds in now. */
  static lugarAgora(): Lugar {
    return Som.lugarAtual;
  }

  /** A loop (the engine, the ambience). `inicial` = its first level (0 = silent until `volume`). Before the unlock it
   *  waits; `parar` before it starts cancels it. */
  static laco(nome: string, inicial = 1, op: { x?: number; taxa?: number } = {}): Laco | null {
    const ctx = Som.ctx;
    const s = Som.achar(nome);
    if (!ctx || !s) return null;
    let voz: Voz | null = null;
    let alvo = inicial;
    let taxa = op.taxa ?? 1;
    let cancelado = false;
    const comecar = (): void => {
      if (cancelado || voz) return;
      voz = Som.voz(nome, s.def, s.buffer, alvo, op.x, true);
      if (voz && taxa !== 1) {
        voz.taxa = taxa;
        voz.fonte.playbackRate.value = taxa;
      }
    };
    if (Som.pronto()) comecar();
    else {
      const espera = (): void => {
        if (ctx.state !== 'running') return;
        ctx.removeEventListener('statechange', espera);
        comecar();
      };
      ctx.addEventListener('statechange', espera);
    }
    return {
      volume(v: number, ms = 300): void {
        alvo = v;
        if (!voz) return;
        if (voz.gelo !== undefined) voz.gelo = Math.min(voz.teto, voz.base * v);
        else rumo(voz.ganho.gain, Math.min(voz.teto, voz.base * v), ctx.currentTime, ms);
      },
      tom(r: number, ms = 800): void {
        taxa = r;
        if (!voz) return;
        voz.taxa = r;
        if (voz.gelo === undefined) rumo(voz.fonte.playbackRate, r, ctx.currentTime, ms);
      },
      parar(ms = 400): void {
        cancelado = true;
        if (!voz) return;
        rumo(voz.ganho.gain, 0, ctx.currentTime, ms);
        try {
          voz.fonte.stop(ctx.currentTime + ms / 1000 + 0.05);
        } catch {
          /* already stopped by a scene change */
        }
      },
    };
  }

  /**
   * A long sound STREAMED from its file (`FLUXOS`), looping, through its layer's bus: nothing is decoded into memory. It
   * rises from silence once the browser lets it play, and a scene change takes it away like any other voice.
   */
  static fluxo(nome: string, ms = 1500): Laco | null {
    const ctx = Som.ctx;
    const def = FLUXOS[nome];
    if (!ctx || !def) return null;
    const el = new Audio();
    el.src = `sfx/${def.arquivo}.${el.canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'm4a'}`;
    el.loop = true;
    el.preload = 'auto';
    const fonte = ctx.createMediaElementSource(el);
    const ganho = ctx.createGain();
    ganho.gain.value = 0;
    fonte.connect(ganho).connect(Som.barras[def.camada]);
    let vivo = true;
    let alvo = 1;
    let tocando = false;
    const soltarEscutas = (): void => {
      ctx.removeEventListener('statechange', tentar);
      window.removeEventListener('pointerdown', tentar);
      window.removeEventListener('keydown', tentar);
    };
    // (the browser may refuse to play before the first gesture: it tries again on each of the next ones)
    function tentar(): void {
      if (!vivo || tocando || ctx?.state !== 'running') return;
      el.play().then(() => {
        if (!vivo || tocando || !ctx) return;
        tocando = true;
        soltarEscutas();
        rumo(ganho.gain, def.volume * alvo, ctx.currentTime, ms);
      }).catch(() => {
        /* still locked, or the file failed: the place simply stays without it */
      });
    }
    ctx.addEventListener('statechange', tentar);
    window.addEventListener('pointerdown', tentar);
    window.addEventListener('keydown', tentar);
    tentar();
    const laco: Laco = {
      volume(v: number, msV = 300): void {
        alvo = v;
        if (tocando) rumo(ganho.gain, def.volume * v, ctx.currentTime, msV);
      },
      tom(r: number): void {
        el.playbackRate = r;
      },
      parar(msP = 400): void {
        if (!vivo) return;
        vivo = false;
        soltarEscutas();
        Som.fluxos = Som.fluxos.filter((f) => f.laco !== laco);
        rumo(ganho.gain, 0, ctx.currentTime, msP);
        setTimeout(() => {
          el.pause();
          el.removeAttribute('src');
          el.load();
          fonte.disconnect();
          ganho.disconnect();
        }, msP + 60);
      },
    };
    // (`el` for the meters: `_medir-mistura` seeks the storm to its rain)
    Som.fluxos.push({ nome, laco, el });
    return laco;
  }

  /** The preferences changed: each layer bus to its new gain at once. */
  static atualizarVolume(): void {
    Som.aplicarCamadas(0);
  }

  /**
   * How much the soundtrack is SOUNDING (0–1), from `Music`: a lap playing = 1, stopped = 0. The bed and the engine yield
   * to it (`PISO_AMBIENTE`, `PISO_PRESENCA`, `BURACO`) by this × the MÚSICA control, in `ms` — so whoever plays without
   * music, or a cutscene with the track stopped, has the bed exactly as approved.
   */
  static musicaSoando(k: number, ms: number): void {
    const novo = Math.min(1, Math.max(0, k));
    if (novo === Som.musicaSoa) return;
    Som.musicaSoa = novo;
    Som.aplicarCamadas(ms);
  }

  private static aplicarCamadas(ms: number): void {
    if (!Som.ctx) return;
    const v = Som.volumes();
    const ouvida = { ...v, musica: v.musica * Som.musicaSoa };
    const t = Som.ctx.currentTime;
    for (const c of CAMADAS) {
      const b = Som.barras[c];
      if (b) rumo(b.gain, ganhoDaCamada(c, ouvida), t, ms);
    }
    if (Som.buracoNo) rumo(Som.buracoNo.gain, buracoDoAmbiente(ouvida.musica), t, ms);
  }

  /**
   * The player LEAVES a paused scene (quit, retry, skip): what it was still sounding ends here, under the pause's duck. It
   * used to come back whole for the 250 ms of the scene change (measured: −15 dBFS of the old fight after SHIP LOST).
   * `soGolpes`: only the one-shots (a skipped cutscene that stops at its choice keeps its beds).
   */
  static largarCena(soGolpes = false): void {
    const ctx = Som.ctx;
    if (!ctx) return;
    for (const v of Som.ativas) {
      if (v.ponte || v.tela || (soGolpes && v.laco)) continue;
      rumo(v.ganho.gain, 0, ctx.currentTime, 25);
      try {
        v.fonte.stop(ctx.currentTime + 0.04);
      } catch {
        /* already stopped */
      }
    }
    // (the far sounds' tails ring for seconds after their voice)
    for (const c of Som.caudas.values()) rumo(c.saida.gain, 0, ctx.currentTime, 25);
  }

  private static geladoEm: number | null = null;

  /**
   * THE STAGE STOPS, AND ITS SOUNDS STOP WITH IT (02/12, his call: the pause AND the card table). Before, a warning already
   * sounding ran out under the window and the attack came back without it. Every sound of the action holds where it is (its
   * rate goes to 0 under a short fade) and goes on from there; what was scheduled on it — a fade, a crossing of the screen —
   * moves with it. The place and the engine keep breathing, low; the interface never stops.
   */
  static congelar(sim: boolean): void {
    const ctx = Som.ctx;
    if (!ctx || sim === (Som.geladoEm !== null)) return;
    const t = ctx.currentTime;
    const ms = 70;
    if (sim) {
      Som.geladoEm = t;
      for (const v of Som.ativas) {
        if (!DO_JOGO.includes(v.camada) || v.ponte) continue;
        v.gelo = v.some && t >= v.some.ini ? v.ganho.gain.value : (alvos.get(v.ganho.gain) ?? v.ganho.gain.value);
        rumo(v.ganho.gain, 0, t, ms);
        v.fonte.playbackRate.setValueAtTime(0, t + ms / 1000);
        if (v.some && !v.laco) v.fonte.stop(t + 86400);
        v.pan?.pan.cancelScheduledValues(t);
      }
      Som.abrir();
      return;
    }
    const parado = t - Som.geladoEm!;
    Som.geladoEm = null;
    Som.energiaEm += parado;
    for (const v of Som.ativas) {
      if (v.gelo === undefined) continue;
      const nivel = v.gelo;
      v.gelo = undefined;
      v.inicio += parado;
      if (v.fim !== undefined) v.fim += parado;
      v.dito += parado;
      v.fonte.playbackRate.cancelScheduledValues(0);
      v.fonte.playbackRate.setValueAtTime(v.taxa, t);
      rumo(v.ganho.gain, nivel, t, ms);
      if (v.some && !v.laco) {
        v.some = { ini: v.some.ini + parado, fim: v.some.fim + parado };
        const ini = Math.max(v.some.ini, t + ms / 1000);
        v.ganho.gain.setValueAtTime(nivel, ini);
        v.ganho.gain.linearRampToValueAtTime(0, Math.max(ini + 0.02, v.some.fim));
        v.fonte.stop(Math.max(ini + 0.02, v.some.fim) + 0.02);
      }
      if (v.cruza && v.pan) {
        v.cruza.fim += parado;
        v.pan.pan.setValueAtTime(v.pan.pan.value, t);
        v.pan.pan.linearRampToValueAtTime(v.cruza.ate, Math.max(t + 0.02, v.cruza.fim));
      }
    }
    Som.abrir();
  }

  /** Ducks the world to `k` (the pause: the music's factor) or restores it (1); `calarAcao` = SHIP LOST. */
  static abafar(k: number, ms: number, calarAcao = false): void {
    if (!Som.ctx || !Som.abafoNo || !Som.acaoMudaNo) return;
    const t = Som.ctx.currentTime;
    rumo(Som.abafoNo.gain, k, t, ms);
    rumo(Som.acaoMudaNo.gain, calarAcao ? 0 : 1, t, ms);
  }

  /**
   * A SCENE CHANGE (15/11, his bug: *"o som da explosão maior perde o efeito do espaço e entra na F2 [...] o som da
   * cutscene não avança para a fase posterior"* — in NO scene change): every voice still sounding fades out in `ms`, the
   * LASTRO drains at once, and only then the new scene's place. The soundtrack is not touched (it is his, with its own
   * crossfade in `Music`). Every scene calls this first thing in `create`.
   */
  static trocarDeCena(l: Lugar, ms = 250): void {
    for (const f of Som.aoTrocarDeCena) f();
    Som.vez++;
    Som.demanda.clear();
    Som.realce = 0;
    Som.armasMedia = 0;
    Som.armasRecuo = 0;
    if (Som.armasNo && Som.ctx) rumo(Som.armasNo.gain, 1, Som.ctx.currentTime, 0);
    Som.ritmoDaNave = 1;
    Som.coberturaDb = LUGAR.piso;
    if (Som.ctx && Som.lugarNo) rumo(Som.lugarNo.gain, 1, Som.ctx.currentTime, 0);
    const ctx = Som.ctx;
    Som.geladoEm = null;
    // (nothing of the old scene's duck stays: a skipped cutscene leaves the world closed)
    Som.abafar(1, ms);
    if (ctx) {
      const agora = ctx.currentTime;
      // (a `ponte` sound — only the F1 sonic boom — crosses on purpose, and keeps its place in the list; and so does an
      // INTERFACE one-shot, sheet 6: the rule is about the WORLD — the menu's START that opens the hangar, the back
      // that returns to the menu, are the screen's and must finish)
      for (const v of Som.ativas) {
        if (v.ponte || v.tela) continue;
        rumo(v.ganho.gain, 0, agora, ms);
        try {
          v.fonte.stop(agora + ms / 1000 + 0.03);
        } catch {
          /* already stopped */
        }
      }
      Som.ativas = Som.ativas.filter((v) => v.ponte || v.tela);
      Som.abrir();
      for (const f of [...Som.fluxos]) f.laco.parar(ms);
      Som.ultimo.clear();
      // the far sounds' tails ring for seconds: they leave with the scene too (a new tail is made when one is needed)
      for (const c of Som.caudas.values()) {
        rumo(c.saida.gain, 0, agora, ms);
        setTimeout(() => c.saida.disconnect(), ms + 60);
      }
      Som.caudas.clear();
    }
    if (Som.lastroTimer) clearInterval(Som.lastroTimer);
    Som.lastroTimer = null;
    Som.lastroLaco = null;
    Som.energia = 0;
    Som.lugar(l, 0);
  }

  /** The place of the scene (spec §4). */
  static lugar(l: Lugar, ms = 1000): void {
    Som.lugarAtual = l;
    Som.ac?.mudar(l, ms);
  }

  /**
   * For the tests: the loudest sample (0–1) that passes the action's silence gain (after the SHIP LOST gate, before the
   * acoustics) during `ms`. The real signal, not the param.
   */
  static picoDaAcao(ms: number): Promise<number> {
    const ctx = Som.ctx;
    if (!ctx || !Som.acaoMudaNo) return Promise.resolve(0);
    const an = ctx.createAnalyser();
    an.fftSize = 2048;
    Som.acaoMudaNo.connect(an);
    const buf = new Float32Array(an.fftSize);
    let pico = 0;
    const fim = performance.now() + ms;
    return new Promise((ok) => {
      const olha = (): void => {
        an.getFloatTimeDomainData(buf);
        for (const v of buf) pico = Math.max(pico, Math.abs(v));
        if (performance.now() < fim) setTimeout(olha, 10);
        else {
          Som.acaoMudaNo?.disconnect(an);
          ok(pico);
        }
      };
      olha();
    });
  }

  /** For the tests: the loudest sample (0–1) of the effects as they LEAVE (after the safety limiter) during `ms`, and
   *  the deepest reduction (dB, ≤ 0) the limiter applied meanwhile. */
  static picoDaSaida(ms: number): Promise<{ pico: number; reducaoDb: number }> {
    const ctx = Som.ctx;
    const no = Som.fimNo;
    if (!ctx || !no) return Promise.resolve({ pico: 0, reducaoDb: 0 });
    const an = ctx.createAnalyser();
    an.fftSize = 2048;
    no.connect(an);
    const buf = new Float32Array(an.fftSize);
    let pico = 0;
    let reducaoDb = 0;
    const fim = performance.now() + ms;
    return new Promise((ok) => {
      const olha = (): void => {
        an.getFloatTimeDomainData(buf);
        for (const v of buf) pico = Math.max(pico, Math.abs(v));
        reducaoDb = Math.min(reducaoDb, Som.limitadorNo?.reduction ?? 0);
        if (performance.now() < fim) setTimeout(olha, 10);
        else {
          no.disconnect(an);
          ok({ pico, reducaoDb });
        }
      };
      olha();
    });
  }

  static diagnostico(): DiagnosticoSom {
    const ganhos = {} as Record<Camada, number>;
    for (const c of CAMADAS) ganhos[c] = alvoDe(Som.barras[c]?.gain);
    return {
      iniciado: !!Som.ctx,
      pronto: Som.pronto(),
      estado: Som.ctx?.state ?? 'none',
      lugar: Som.lugarAtual,
      vozes: [...Som.ativas.map((a) => a.nome), ...Som.fluxos.map((f) => f.nome)],
      recusadas: Som.recusadas,
      ganhos,
      abafo: Som.abafoNo ? alvoDe(Som.abafoNo.gain) : 1,
      acaoMuda: Som.acaoMudaNo ? alvoDe(Som.acaoMudaNo.gain) : 1,
      musicaSoa: Som.musicaSoa,
      buraco: Som.buracoNo ? alvoDe(Som.buracoNo.gain) : 0,
      carregados: [Object.keys(SONS).filter((n) => Som.cache?.get(chaveSom(n)) instanceof AudioBuffer).length, Object.values(SONS).filter((d) => !d.sobDemanda).length],
      fala: { nome: Som.falando(), aberta: Som.falaAberta() },
      lugarVivo: { cobertura: Som.coberturaDb, realce: Som.realce },
      armas: { media: 10 * Math.log10(Som.armasMedia + 1e-9), recuo: Som.armasRecuo },
      grupos: Object.fromEntries(GRUPOS.map((g) => [g, Som.grupos[g]?.gain.value ?? 1])) as Record<Grupo, number>,
      tocados: [...Som.tocados],
      lastro: { energia: Som.ctx ? energiaDepois(Som.energia, Som.ctx.currentTime - Som.energiaEm) : 0, tocando: !!Som.lastroLaco },
    };
  }
}
