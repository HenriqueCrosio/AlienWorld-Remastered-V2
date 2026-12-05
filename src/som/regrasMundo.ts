import type { NaveSom } from './somDaNave.ts';

/**
 * THE LIVING WORLD (03/12 — him: *"o meu problema não é apenas nos chefões, é também no ambiente [...] preciso saber se conseguimos deixar mais
 * imersivo ao ponto de sumir essa minha sensação"*, with his four pillars: the space's atmosphere, the life of the ship, the activity far away,
 * the identity of each stage). Measured without the music: nothing of the place but its loop for 40 % of the F2 and 56 % of the F3, up to 12 s in a
 * row; and the loops themselves mono in all but name, still (1 dB), dark. Pure: no Phaser, no audio (`MundoVivo.ts` plays what this says).
 *
 *  1. THE LAYERS (`camadas`): the air and the deep of each place, wide, each drifting on its own clock — the sum never comes back the same.
 *  2. THE SHIP (`NAVE`): what lives around the pilot — relays, pumps, the frame; each ship its own; it answers a blow, and limps on the last life.
 *  3. FAR AWAY (`longe`): SCENES, not sounds — the rifles, then the building that falls; the voice on the radio, then only the beacon. What happens
 *     there has nothing to do with the player: that is what makes the place exist without them.
 *  4. WHAT THIS PLACE IS (`perto`): what only happens here, close enough to belong to it.
 *
 * Never a wall: one thing starts at a time (`RITMO.folga`), nothing starts under a big blast or over what a boss says, and the whole breathes — a
 * slow tide brings it closer together and farther apart (Murch: what is always dense wears out like what is always loud).
 */
export type LugarDaFase = 'f1.fora' | 'f1.caverna' | 'f2' | 'f3.nebulosa' | 'f3.casco' | 'f4.interior' | 'f4.agua';
/**
 * THE CUTSCENES (03/12, at night — him: *"vamos focar nas cutscenes, para que elas reflitam essa melhoria que implementamos"*). Each has the place on the way in (`.voo`: the air, and what the
 * script says) and the place WHILE THE PLAYER CHOOSES: there the script stops and the place goes on by itself for as long as they take. Measured before: a rumble at −31 LUFS, alone.
 * No music here (his rule of 20/11: *"É a pausa que o jogador precisa entre as fases"*): the place and the things are all there is.
 */
export type LugarDaCena = 'cut.aurora.voo' | 'cut.aurora' | 'cut.doca.voo' | 'cut.doca' | 'cut.doca.vazia' | 'cut.leviata.voo' | 'cut.leviata';
export type LugarVivo = LugarDaFase | LugarDaCena;

export interface Gesto {
  nome: string;
  /** s after the scene starts */
  em?: number;
  /** which side: 1 the scene's, −1 the other one, 0 ahead. `passa`: it crosses from its side to the other */
  lado?: 1 | -1 | 0;
  passa?: boolean;
  /** where on the screen, when it has a place there (the F2's rig) */
  x?: number;
  forca?: number;
}
export type Cena = readonly Gesto[];

export interface CamadaViva {
  nome: string;
  nivel: number;
  /** dB it wanders up and down, and how long (s) each way takes */
  deriva: number;
  cada: readonly [number, number];
}

export interface Mundo {
  camadas: readonly CamadaViva[];
  longe: readonly Cena[];
  perto: readonly Cena[];
  /** what has a clock of its own here: the sky of the F1, the radios, the rigs of the belt. (Around a boss they go on, rarer.) */
  extra?: readonly { chave: string; cenas: readonly Cena[]; espera: readonly [number, number]; primeira: number }[];
  esperaLonge: readonly [number, number];
  esperaPerto: readonly [number, number];
  /** where a place is emptier than the others (`RITMO`); `nave` = × on the waits of the ship's own sounds */
  ritmo?: { readonly folga?: number; readonly juntos?: number; readonly vazio?: number; readonly nave?: number };
}

const M = 'mundo.';
const g = (nome: string, o: Omit<Gesto, 'nome'> = {}): Gesto => ({ nome: M + nome, ...o });
const c = (nome: string, deriva: number, cada: readonly [number, number], nivel = 1): CamadaViva => ({ nome: M + nome, nivel, deriva, cada });

/** (him, 03/12: *"rádios com bastante interferência, frases irreconheciveis e picadas"*) */
const NEBULA_RADIO: readonly Cena[] = [[g('f3.nebRad1', { lado: 0 })], [g('f3.nebRad5', { lado: 0 })], [g('f3.nebRad3', { lado: 0 })], [g('f3.nebRad2', { lado: 0 }), g('f3.nebDescarga2', { em: 4.2, lado: 1, forca: 0.7 })], [g('f3.nebRad4', { lado: 0 })]];

const NADA = { longe: [], perto: [], esperaLonge: [99, 99], esperaPerto: [99, 99] } as const;
/** the Aurora's deck at work around the ship that landed: it is hers they are arming */
const CONVES: readonly Cena[] = [[g('cut.aOficina1', { x: 226 })], [g('cut.aOficina2', { x: 196 })], [g('cut.aSolda', { x: 120 })], [g('cut.aOficina3', { x: 212 })]];
const DOCA: Omit<Mundo, 'extra'> = {
  camadas: [c('cut.dAr', 3, [5, 10])],
  // (the cables hold the rocks on the right; the tower and the rock are on the left)
  longe: [[g('cut.dCabo1', { x: 300 })], [g('cut.dGerador', { x: 50 })], [g('cut.dCabo2', { x: 320 }), g('cut.dCabo1', { em: 2.6, x: 270, forca: 0.7 })], [g('cut.dGuindaste', { x: 130 })]],
  perto: [[g('cut.dLuz', { x: 64 })], [g('cut.dLuz', { x: 205, forca: 0.8 })]],
  esperaLonge: [5, 9], esperaPerto: [9, 15], ritmo: { folga: 1.4, vazio: 6 },
};

export const MUNDOS: Record<LugarVivo, Mundo> = {
  'cut.aurora.voo': { ...NADA, camadas: [c('cut.aAr', 2.5, [5, 10], 0.55)] },
  'cut.aurora': {
    camadas: [c('cut.aAr', 3, [5, 10])],
    longe: [[g('cut.aOficina4', { x: 70 })], [g('cut.aAnuncio', { x: 110 })]],
    perto: CONVES, esperaLonge: [8, 13], esperaPerto: [3.5, 6.5], ritmo: { folga: 1.2, vazio: 5 },
  },
  'cut.doca.voo': { ...NADA, camadas: [c('cut.dAr', 3, [5, 10], 0.7)] },
  // the living ship left on the dock is what this cutscene is about: she breathes while the player decides
  'cut.doca': { ...DOCA, extra: [{ chave: 'manta', cenas: [[g('cut.dManta', { x: 190 })], [g('cut.dManta', { x: 190, forca: 0.8 })]], espera: [7, 11], primeira: 1.6 }] },
  'cut.doca.vazia': DOCA,
  'cut.leviata.voo': { ...NADA, camadas: [c('cut.lAr', 3, [4, 9], 0.75)] },
  'cut.leviata': {
    camadas: [c('cut.lAr', 3.5, [4, 9])],
    longe: [[g('cut.lCarcaca1', { x: 50 })], [g('cut.lParede', { lado: 1, passa: true })], [g('cut.lCarcaca2', { x: 140 })], [g('cut.lParede', { lado: -1, passa: true, forca: 0.8 })]],
    perto: [], esperaLonge: [4.5, 8], esperaPerto: [99, 99], ritmo: { folga: 1.4, vazio: 6 },
  },
  // a colony falling: people still in it
  'f1.fora': {
    camadas: [c('f1.ar', 3.5, [5, 11]), c('f1.grave', 4, [8, 15])],
    longe: [
      [g('f1.combate1', { lado: 1 }), g('f1.predio1', { em: 3.4, lado: 1 })],
      [g('f1.sirene', { lado: 1 }), g('f1.rad4', { em: 2.6, lado: -1 })],
      [g('f1.invasor', { lado: 1, passa: true }), g('f1.combate2', { em: 5.2, lado: -1 })],
      [g('f1.predio2', { lado: 1 }), g('f1.cabo', { em: 3.6, lado: 1 })],
      [g('f1.combate2', { lado: -1 }), g('f1.combate1', { em: 4.4, lado: 1, forca: 0.8 })],
    ],
    perto: [[g('f1.rajada1', { lado: 1, passa: true })], [g('f1.mastro', { lado: 1 })], [g('f1.rajada2', { lado: -1, passa: true })], [g('f1.cabo', { lado: -1 })]],
    // (the invasion on the horizon already fires 30 times a minute: here the world only adds what it does not have)
    esperaLonge: [15, 23], esperaPerto: [17, 25],
    extra: [
      // the sky is full (him, 03/12: *"Sinto falta de mais flybys de avioes e naves"*): ours and theirs, and one behind the other
      {
        chave: 'voos', espera: [5.5, 9.5], primeira: 3,
        cenas: [
          [g('f1.caca1', { lado: 1, passa: true })], [g('f1.alien1', { lado: -1, passa: true })], [g('f1.esquadra', { lado: 1, passa: true })],
          [g('f1.alien2', { lado: -1, passa: true }), g('f1.caca2', { em: 1.5, lado: -1, passa: true })], [g('f1.drones', { lado: 1, passa: true })],
          [g('f1.duelo', { lado: -1, passa: true })], [g('f1.transporte', { lado: 1, passa: true })], [g('f1.missil', { lado: 1, passa: true })],
          [g('f1.caca3', { lado: 1, passa: true })], [g('f1.caca2', { lado: 1, passa: true }), g('f1.caca1', { em: 1.1, lado: 1, passa: true, forca: 0.85 })],
        ],
      },
      // the radio of an invasion (*"precisa ser um pouco mais frenético"*)
      {
        chave: 'radio', espera: [8, 14], primeira: 9,
        cenas: [[g('f1.rad1', { lado: 0 })], [g('f1.rad5', { lado: 0 })], [g('f1.rad2', { lado: 0 })], [g('f1.rad6', { lado: 1 })], [g('f1.rad3', { lado: 0 }), g('f1.rad1', { em: 3.2, lado: 0, forca: 0.8 })], [g('f1.radio', { lado: -1 })]],
      },
    ],
  },
  // twelve seconds in the dark: it has to be there at once
  'f1.caverna': {
    camadas: [c('f1.cavAr', 3, [4, 8])],
    longe: [[g('f1.cavTremor', { lado: 0 }), g('f1.cavPedra', { em: 1.5, lado: 1 })], [g('f1.cavSopro', { lado: 1 })]],
    perto: [[g('f1.cavGota', { lado: 1 })], [g('f1.cavBicho', { lado: 1, passa: true })], [g('f1.cavGota', { lado: -1, forca: 0.7 }), g('f1.cavPedra', { em: 1.4, lado: 1, forca: 0.7 })]],
    esperaLonge: [4, 7], esperaPerto: [2.5, 4.5],
  },
  // the dead fleet: it still calls
  f2: {
    // (him, 03/12 at night, playing it without the track: *"a fase 2 está muito barulhenta [...] Alguns sons podem vir mais distantes e mais baixos,
    // principalmente as de mineração"* — a dead fleet is mostly silence: one thing at a time, and room after it)
    ritmo: { folga: 3.5, juntos: 1, vazio: 12, nave: 1.6 },
    camadas: [c('f2.ar', 4, [7, 13]), c('f2.grave', 4.5, [9, 17])],
    longe: [
      [g('f2.sinal', { lado: 1 })],
      [g('f2.casco1', { lado: -1 }), g('f2.batida1', { em: 5, lado: 1 })],
      [g('f2.voz1', { lado: 1 }), g('f2.sinal', { em: 5.4, lado: 1, forca: 0.75 })],
      [g('f2.reator', { lado: -1 })],
      [g('f2.batalha', { lado: 1 })],
      [g('f2.voz3', { lado: 0 }), g('f2.casco1', { em: 4.6, lado: -1, forca: 0.8 })],
      [g('f2.colisao', { lado: 1 }), g('f2.graos', { em: 4, lado: 1, passa: true })],
      [g('f2.voz2', { lado: -1 })],
      [g('f2.casco2', { lado: 1 })],
    ],
    perto: [[g('f2.batida1', { lado: 1 })], [g('f2.graos', { lado: 1, passa: true })], [g('f2.batida2', { lado: -1 })]],
    esperaLonge: [17, 27], esperaPerto: [22, 34],
    extra: [
      // the colossal rig of his painting (*"A fase 2 se passa no cinturão, com mineradoras colossais"*): very far, as he had asked of the belt on 18/11
      // (*"O laser e batidas do cinturao ficam muito distantes"*), and now and then — the beam, then the mountain that comes down. No siren and no horn
      // (him: the siren *"não tem nada a ver com a fase"*; the only horn of the F2 is the Capitânia's, and it announces her)
      {
        chave: 'mineradora', espera: [22, 34], primeira: 12,
        cenas: [
          [g('f2.minBroca', { x: 262 })],
          [g('f2.minGarra', { x: 280 }), g('f2.minGuindaste', { em: 4.8, x: 270 })],
          [g('f2.minBritador', { x: 330 })],
          [g('f2.minFeixe', { x: 252 }), g('f2.minDesaba', { em: 6.6, x: 240, forca: 0.85 })],
          [g('f2.minEsteira', { x: 320 })],
        ],
      },
      // the fleet being wiped out, on your own radio (*"mais desespero, pois é onde a frota está sendo dizimada"*; the old ones stay, far)
      {
        chave: 'radio', espera: [20, 32], primeira: 7,
        cenas: [[g('f2.rad1', { lado: 0 })], [g('f2.rad4', { lado: 0 })], [g('f2.rad3', { lado: 0 }), g('f2.casco2', { em: 4.4, lado: 1, forca: 0.8 })], [g('f2.rad2', { lado: 0 })], [g('f2.rad6', { lado: 0 })], [g('f2.rad5', { lado: 0 }), g('f2.sinal', { em: 5, lado: 1, forca: 0.7 })]],
      },
    ],
  },
  // something immense swims in the gas
  'f3.nebulosa': {
    camadas: [c('f3.nebAr', 4, [5, 10]), c('f3.nebGrave', 4.5, [8, 15]), c('f3.nebCosmo', 5, [6, 12])],
    longe: [
      // darker and cosmic (him, 03/12), half of it real: what the Polar, the Van Allen probes and the Juno heard out there
      [g('f3.nebAssobio1', { lado: 1, passa: true })],
      [g('f3.nebCoro', { lado: 0 })],
      [g('f3.nebAbismo', { lado: 0 })],
      [g('f3.nebCoroReal', { lado: -1 }), g('f3.nebPulsar', { em: 5, lado: 1, forca: 0.85 })],
      [g('f3.nebCriatura', { lado: 1 })],
      [g('f3.nebSussurro', { lado: 1, passa: true })],
      [g('f3.nebEstrela', { lado: -1 })],
      [g('f3.nebPires', { lado: 1, passa: true }), g('f3.nebVidro', { em: 6, lado: 0, forca: 0.85 })],
      [g('f3.nebOndaReal', { lado: -1, passa: true })],
      [g('f3.nebAssobio2', { lado: -1, passa: true })],
      [g('f3.nebVulto', { lado: 1, passa: true })],
      [g('f3.nebDescarga1', { lado: 1, passa: true })],
      [g('f3.nebLamento', { lado: -1 })],
      [g('f3.nebDescarga2', { lado: 1 }), g('f3.nebDescarga2', { em: 1.7, lado: -1, forca: 0.7 })],
      [g('f3.nebVulto', { lado: 0 }), g('f3.nebLamento', { em: 4.2, lado: 1, forca: 0.85 })],
    ],
    perto: [[g('f3.nebOnda', { lado: 1, passa: true })], [g('f3.nebDescarga2', { lado: -1 })], [g('f3.nebOnda', { lado: -1, passa: true, forca: 0.8 })]],
    esperaLonge: [4.5, 8], esperaPerto: [12, 18],
    extra: [{ chave: 'radio', espera: [9, 15], primeira: 8, cenas: NEBULA_RADIO }],
  },
  // a city of metal under the ship, and it is working
  'f3.casco': {
    camadas: [c('f3.ar', 3.5, [6, 12]), c('f3.grave', 4.5, [8, 15])],
    longe: [
      [g('f3.placa1', { lado: 1 })],
      [g('f3.placa2', { lado: 1, passa: true }), g('f3.sino', { em: 3.4, lado: -1 })],
      [g('f3.maquinas', { lado: -1 })],
      [g('f3.valvula', { lado: 1 })],
      [g('f3.sino', { lado: 0 }), g('f3.garras', { em: 3.6, lado: 1 })],
      [g('f2.batalha', { lado: -1 })],
      // (the nebula is still out there, over the hull)
      [g('f3.nebCoro', { lado: 0, forca: 0.8 })],
      [g('f3.nebCriatura', { lado: -1 })],
      [g('f3.nebAssobio1', { lado: 1, passa: true, forca: 0.85 })],
      [g('f3.nebEstrela', { lado: 1, forca: 0.85 })],
    ],
    perto: [[g('f3.tubo', { lado: 1, passa: true })], [g('f3.garras', { lado: 1, passa: true })], [g('f3.placa2', { lado: -1, passa: true })]],
    esperaLonge: [6, 10], esperaPerto: [9, 15],
    extra: [{ chave: 'radio', espera: [14, 22], primeira: 11, cenas: NEBULA_RADIO }],
  },
  // inside a body: it digests, it listens
  'f4.interior': {
    camadas: [c('f4.ar', 4, [5, 10]), c('f4.grave', 4.5, [7, 14])],
    longe: [
      [g('f4.garganta', { lado: 1, passa: true })],
      [g('f4.osso2', { lado: -1 }), g('f4.parasita1', { em: 1.6, lado: 1 })],
      [g('f4.fluido2', { lado: 1 })],
      [g('f4.osso1', { lado: 0 }), g('f4.valva', { em: 3, lado: 1 })],
      [g('f4.parasita2', { lado: 1, passa: true })],
    ],
    perto: [[g('f4.fluido1', { lado: 1, passa: true })], [g('f4.nervo', { lado: -1, passa: true })], [g('f4.parasita1', { lado: -1 })], [g('f4.valva', { lado: 1 })]],
    esperaLonge: [6, 10], esperaPerto: [7, 12],
  },
  'f4.agua': {
    camadas: [c('f4.aguaAr', 3.5, [5, 10])],
    longe: [[g('f4.aguaPressao', { lado: 1 })], [g('f4.aguaCorrente', { lado: 1, passa: true })]],
    perto: [[g('f4.aguaBolhas', { lado: 1 })], [g('f4.aguaCorrente', { lado: -1, passa: true, forca: 0.8 })], [g('f4.aguaBolhas', { lado: -1, forca: 0.8 })]],
    esperaLonge: [9, 15], esperaPerto: [6, 10],
  },
};

export interface VidaDaNave {
  /** what hums around the pilot */
  laco: string;
  /** small things, now and then */
  vida: readonly string[];
  /** after a blow, the frame answers */
  dano: readonly string[];
  /** on the last life */
  falha: readonly string[];
  espera: readonly [number, number];
}
const N = (...n: string[]): string[] => n.map((x) => `${M}nave.${x}`);
const HUMANA = { dano: N('dano1', 'dano2'), falha: N('falha1', 'falha2') };
export const NAVE: Record<NaveSom, VidaDaNave> = {
  // a fighter: light, electric, quick
  xaelo: { laco: `${M}nave.xaelo`, vida: N('rele1', 'energia1', 'servo1', 'ar1', 'casco2', 'rele2', 'energia2', 'bomba1', 'ar2'), ...HUMANA, espera: [6, 11] },
  // a gunship: oil, weight, plates
  terminus: { laco: `${M}nave.terminus`, vida: N('servo2', 'bomba1', 'casco1', 'rele2', 'bomba2', 'casco3', 'energia2', 'casco2', 'ar2'), ...HUMANA, espera: [6, 11] },
  // a creature with someone inside
  charybdis: { laco: `${M}nave.charybdis`, vida: N('manta1', 'manta2', 'manta3', 'manta4'), dano: N('mantaDor'), falha: N('mantaDor', 'manta3'), espera: [8, 14] },
};

export const RITMO = {
  /** s between the starts of any two things */
  folga: 1.5,
  /** how many may be at their height together before another starts (measured without it: three or more for 74 % of the F1 — Murch: past two and a
   *  half of the same kind, the ear stops telling them apart) */
  juntos: 2,
  /** s with nothing new that the world allows itself: past it, whoever was next comes (his complaint is the hole, not the silence between two things) */
  vazio: 7.5,
  /** the tide: every wait × (1 ± `mare`), over `cada` s */
  mare: 0.4, cada: 52,
  /** the first ones, s after the place comes in: near, far, ship */
  primeiras: [2.2, 4.5, 6] as const,
  /** with a boss on screen: the far scenes hold their breath, the rest is × this much rarer */
  chefe: 2.2,
  /** s something waits for a blast (or a boss's line) to be over before it is given up for a later turn */
  paciencia: 4,
  /** after a blow: s until the frame answers; s between two answers */
  danoEm: 0.9, entreDanos: 5,
  /** on the last life */
  esperaFalha: [7, 12] as const,
  /** s a layer takes to come in with its place, ms to go */
  entraMs: 2500, saiMs: 1600,
} as const;

export interface EstadoDoMundo {
  /** null = the air is gone (the F1's climb): only the ship lives */
  lugar: LugarVivo | null;
  nave: NaveSom;
  /** a boss on screen */
  chefe: boolean;
  /** a big blast, or a line of a boss, is sounding now */
  ocupado: boolean;
  /** `RITMO.juntos` things of the world (the place may want fewer) are still at their height */
  cheio: boolean;
  /** on the last life */
  avariada: boolean;
  /** hit since the last frame */
  golpe: boolean;
}
export interface Toque {
  nome: string;
  x: number;
  xFim?: number;
  forca: number;
}

type Rnd = () => number;
const entre = (rnd: Rnd, [a, b]: readonly [number, number]): number => a + (b - a) * rnd();
/** x of a side (0–384) */
const X = { 1: 330, [-1]: 54, 0: 192 } as const;

export class RelogioDoMundo {
  private t = 0;
  private lugar: LugarVivo | null = null;
  private readonly em = { longe: 0, perto: 0, nave: 0, falha: 0 };
  private readonly extras = new Map<string, number>();
  private ultimo = -Infinity;
  private entrou = 0;
  private dano = Infinity;
  private danoFoi = -Infinity;
  private fila: { em: number; toque: Toque }[] = [];
  private readonly sacolas = new Map<string, number[]>();
  private readonly fase: number;
  private readonly rnd: Rnd;

  constructor(rnd: Rnd) {
    this.rnd = rnd;
    this.fase = rnd() * Math.PI * 2;
  }

  /** A bag: each is drawn before any comes back, and a new bag never opens with the last of the old one. */
  private sorteia(chave: string, n: number): number {
    let s = this.sacolas.get(chave) ?? [];
    const ult = s.length ? -1 : (this.sacolas.get(`${chave}:ult`)?.[0] ?? -1);
    if (!s.length) s = Array.from({ length: n }, (_, i) => i);
    const op = n > 1 ? s.filter((i) => i !== ult) : s;
    const i = op[Math.min(op.length - 1, Math.floor(this.rnd() * op.length))];
    this.sacolas.set(chave, s.filter((k) => k !== i));
    this.sacolas.set(`${chave}:ult`, [i]);
    return i;
  }

  private cena(c: Cena): void {
    const l = this.rnd() < 0.5 ? 1 : -1;
    for (const x of c) {
      const s = ((x.lado ?? 0) * l) as 1 | -1 | 0;
      const de = x.x !== undefined ? x.x : X[s] + (s === 0 ? (this.rnd() - 0.5) * 120 : (this.rnd() - 0.5) * 70);
      this.fila.push({ em: this.t + (x.em ?? 0), toque: { nome: x.nome, x: de, xFim: x.passa ? 384 - de : undefined, forca: (x.forca ?? 1) * (0.85 + 0.15 * this.rnd()) } });
    }
  }

  private longo(e: readonly [number, number], chefe: boolean): number {
    const mare = 1 + RITMO.mare * Math.sin((this.t / RITMO.cada) * Math.PI * 2 + this.fase);
    return entre(this.rnd, e) * mare * (chefe ? RITMO.chefe : 1);
  }

  /** One frame: what starts now. */
  passo(dt: number, q: EstadoDoMundo): Toque[] {
    this.t += dt;
    const m = q.lugar ? MUNDOS[q.lugar] : null;
    const n = NAVE[q.nave];
    if (q.lugar !== this.lugar) {
      // another place: what the old one still had to say stays there
      this.lugar = q.lugar;
      this.entrou = this.t;
      this.fila = [];
      const curto = q.lugar === 'f1.caverna' ? 0.4 : 1;
      this.em.perto = this.t + RITMO.primeiras[0] * curto;
      this.em.longe = this.t + RITMO.primeiras[1] * curto;
      this.em.nave = Math.max(this.em.nave, this.t + RITMO.primeiras[2]);
      this.extras.clear();
      for (const x of m?.extra ?? []) this.extras.set(x.chave, this.t + x.primeira);
    }
    if (q.golpe && this.t - this.danoFoi > RITMO.entreDanos) {
      this.dano = this.t + RITMO.danoEm;
      this.danoFoi = this.t;
    }
    if (!q.chefe && this.t - Math.max(this.ultimo, this.entrou) > (m?.ritmo?.vazio ?? RITMO.vazio)) {
      const quem = (['perto', 'longe', 'nave'] as const).filter((k) => k === 'nave' || !!m?.[k].length);
      const k = quem.reduce((a, b) => (this.em[b] < this.em[a] ? b : a));
      this.em[k] = Math.min(this.em[k], this.t);
    }
    const livre = (): boolean => this.t - this.ultimo >= (m?.ritmo?.folga ?? RITMO.folga) && !q.ocupado && !q.cheio;
    const comecou = (): void => void (this.ultimo = this.t);
    if (this.t >= this.dano) {
      // (the ship's answer to a blow does not wait for the world: it is hers)
      this.dano = Infinity;
      this.cena([{ nome: n.dano[this.sorteia(`dano:${q.nave}`, n.dano.length)], lado: 0 }]);
      this.em.nave = Math.max(this.em.nave, this.t + 4);
      comecou();
    }
    if (q.avariada && this.t >= this.em.falha && livre()) {
      this.em.falha = this.t + entre(this.rnd, RITMO.esperaFalha);
      this.cena([{ nome: n.falha[this.sorteia(`falha:${q.nave}`, n.falha.length)], lado: 0 }]);
      comecou();
    }
    // what this place has of its own, first: it is what it is known by
    for (const x of m?.extra ?? []) {
      if (this.t < this.extras.get(x.chave)! || !livre()) continue;
      const c = x.cenas[this.sorteia(`${x.chave}:${q.lugar}`, x.cenas.length)];
      this.cena(c);
      this.extras.set(x.chave, this.t + Math.max(...c.map((k) => k.em ?? 0)) + this.longo(x.espera, q.chefe));
      comecou();
    }
    // far first: it is the rarest to find room
    if (m && !q.chefe && m.longe.length && this.t >= this.em.longe && livre()) {
      const c = m.longe[this.sorteia(`longe:${q.lugar}`, m.longe.length)];
      this.cena(c);
      this.em.longe = this.t + Math.max(...c.map((x) => x.em ?? 0)) + this.longo(m.esperaLonge, false);
      comecou();
    }
    if (m?.perto.length && this.t >= this.em.perto && livre()) {
      this.cena(m.perto[this.sorteia(`perto:${q.lugar}`, m.perto.length)]);
      this.em.perto = this.t + this.longo(m.esperaPerto, q.chefe);
      comecou();
    }
    if (this.t >= this.em.nave && livre()) {
      this.cena([{ nome: n.vida[this.sorteia(`nave:${q.nave}`, n.vida.length)], lado: this.rnd() < 0.5 ? 1 : 0, forca: 0.95 }]);
      this.em.nave = this.t + this.longo(n.espera, q.chefe) * (m?.ritmo?.nave ?? 1);
      comecou();
    }
    const agora: Toque[] = [];
    this.fila = this.fila.filter((f) => {
      if (this.t < f.em) return true;
      // (the second half of a scene waits a little for a blast to be over, and is given up after that)
      if (q.ocupado && f.em + RITMO.paciencia > this.t && f.em < this.t - dt) return true;
      if (this.t - f.em <= RITMO.paciencia) agora.push(f.toque);
      return false;
    });
    return agora;
  }
}

/**
 * THE ENGINE FOLLOWS THE HAND (03/12): its loop was the loudest still thing of the whole bed. It leans into the movement — a little higher and fuller
 * as the ship runs — and, on the last life, it coughs with the flame the player sees (`tosse`: the flame's own rhythm, 0.35–1.6).
 */
export const MOTOR = { veloz: 170, taxa: 0.05, volume: 0.14, cada: 0.14, ms: 320 } as const;
export function motorVivo(v: number): { taxa: number; volume: number } {
  const k = Math.min(1, Math.max(0, v / MOTOR.veloz));
  return { taxa: 1 + MOTOR.taxa * k, volume: 1 + MOTOR.volume * k };
}
export const motorTosse = (ritmo: number, cuspiu: boolean): { taxa: number; volume: number } => ({ taxa: 0.84 + 0.12 * ritmo, volume: cuspiu ? 0.45 : 0.72 + 0.2 * ritmo });

/** A layer wandering: its next level (× on its own) and how long (ms) it takes to get there. */
export function deriva(rnd: Rnd, l: CamadaViva): { nivel: number; ms: number } {
  return { nivel: l.nivel * 10 ** (((rnd() * 2 - 1) * l.deriva) / 20), ms: entre(rnd, l.cada) * 1000 };
}

/** Every sound a stage's world may need (they are brought when it opens, and let go with it). */
export function sonsDoMundo(lugares: readonly LugarVivo[], nave: NaveSom): string[] {
  const v = NAVE[nave];
  const s = new Set<string>([v.laco, ...v.vida, ...v.dano, ...v.falha]);
  for (const l of lugares) {
    const m = MUNDOS[l];
    for (const k of m.camadas) s.add(k.nome);
    for (const cena of [...m.longe, ...m.perto, ...(m.extra ?? []).flatMap((x) => x.cenas)]) for (const x of cena) s.add(x.nome);
  }
  return [...s];
}
/** A cutscene: its places, and the sounds its own script plays (`Som.tocar` in the scene): all brought as it opens. */
const K = (...n: string[]): string[] => n.map((x) => `${M}cut.${x}`);
export const CENAS: Record<'Interlude' | 'Interlude2' | 'Interlude3' | 'Interlude4', { lugares: readonly LugarDaCena[]; roteiro: readonly string[] }> = {
  Interlude: { lugares: ['cut.aurora.voo', 'cut.aurora'], roteiro: K('aTorre1', 'aTorre2', 'aSobe', 'aTrava', 'aPanico1', 'aPanico2', 'aRacha', 'aDescomp', 'aDetritos') },
  Interlude2: { lugares: ['cut.doca.voo', 'cut.doca'], roteiro: K('dRadio1', 'dRadio2', 'aTrava', 'dManta2', 'dPanico', 'dSobrecarga', 'dRacha', 'aDetritos') },
  Interlude3: { lugares: ['cut.leviata.voo', 'cut.leviata'], roteiro: K('lNave', 'lRadio', 'lBoca1', 'lBoca2', 'lBoca3', 'lFaisca1', 'lFaisca2', 'lDor', 'lFecha', 'lDesaba') },
  Interlude4: { lugares: [], roteiro: K('fUivo', 'fRestos', 'fCai', 'fOnda', 'fDesmorona', 'fEstala', 'fCostela', 'fRadio1', 'fRadio2', 'fSopro') },
};
/** everything a cutscene brings, for this ship */
export function sonsDaCena(cena: keyof typeof CENAS, nave: NaveSom): string[] {
  const k = CENAS[cena];
  return [...new Set([...(k.lugares.length ? sonsDoMundo(k.lugares, nave) : []), ...k.roteiro])];
}
/** the cutscene that follows each stage (its files are fetched while the stage's boss is fought) */
export const CENA_DEPOIS: Record<number, keyof typeof CENAS> = { 1: 'Interlude', 2: 'Interlude2', 3: 'Interlude3', 4: 'Interlude4' };
export const LUGARES_DA_FASE: Record<number, readonly LugarVivo[]> = { 1: ['f1.fora', 'f1.caverna'], 2: ['f2'], 3: ['f3.nebulosa', 'f3.casco'], 4: ['f4.interior', 'f4.agua'] };
