import Phaser from 'phaser';
import { claraoDe } from './clarao/Clarao';
import { COLORS } from '../config';
import type { OrigemProjetil } from './WeaponSystem';
import type { InputState } from '../flight/FlightController';
import { CARTAS, adicionar, montarArma, quantas, rerrolagemDa, sortear, tem, type Mesa } from '../cartas';
import type { Contexto, HostCartas, Inimigo } from './cartas/contexto';
import { ExplosaoDoJogador } from './cartas/ExplosaoDoJogador';
import { DroneAuxiliar } from './cartas/DroneAuxiliar';
import { Eletrico } from './cartas/Eletrico';
import { AuraDoCasco } from './cartas/AuraDoCasco';
import { Dash } from './cartas/Dash';
import { EstadosNoInimigo } from './cartas/EstadosNoInimigo';
import { criarTexturasProvisorias } from './cartas/texturasProvisorias';
import { NUMEROS } from '../data/numerosCartas';
import { CAVERNA_F1 } from '../f1/numerosF1';
import { Som } from '../som/Som';

export type { HostCartas } from './cartas/contexto';

/**
 * AS CARTAS DENTRO DA FASE (feat/cartas-preview; o catálogo de 24 é de 01/10 — spec `2026-10-01-catalogo-cartas`).
 *
 * A `GameScene` só chama os GANCHOS (acerto, morte, dano, tick); tudo o que as cartas fazem em jogo mora aqui e nos
 * subsistemas de `systems/cartas/`, que recebem um `Contexto` comum:
 * - as MESAS no meio da fase (quando abrir, pausar a fase, aplicar a escolha);
 * - a EXPLOSÃO ÚNICA (`ExplosaoDoJogador`): Explosivo, Combustão e Casco Reativo chamam a mesma;
 * - INCENDIÁRIO (no acerto) e a queima;
 * - a BUILD ELÉTRICA (`Eletrico`): Elétrico, Arco em Cadeia e Sobrecarga;
 * - o CASCO, o CASCO II e o CASCO REATIVO (no dano à nave).
 *
 * As cartas de ARMAMENTO de número (Duplo e Duplo II, Cadência, Perfurante, Pesado) não passam por aqui depois de
 * escolhidas: viram a `WeaponDef` montada (`montarArma`), e a arma não sabe que existe carta. O Drone, que é lançador
 * PRÓPRIO, passa — e não copia o Duplo nem a Cadência da nave (spec §4.3).
 *
 * 28/11: o MÍSSIL, o FLARE e os PROPULSORES saíram do catálogo (`catalogoCartas.ts`), e com eles os `Lancadores`, as
 * teclas F e Q e o jato azul.
 */

/**
 * Onde cada fase abre a mesa do MEIO (segundos do roteiro): o silêncio antes do chefão. ⚠️ A F1 anda com a CAVERNA
 * (21/10): o roteiro depois dela foi empurrado, e a mesa fixa nos 63 caía no meio do FOGO CRUZADO.
 * 29/11 (spec `2026-11-29-draft-mesas-rerrolagem` §4.2, as 9 mesas — o §3 do documento dele: 1–2 escolhas POR FASE além
 * das recompensas de chefão): a F3 e a F4 ganham a delas, no vão medido (`folhas/2026-11-28/enxame/ocupacao-*.json`) —
 * F3 em 50 (de 49 a 56 s nenhum inimigo na tela, antes da aranha de t62); F4 em 88 (de 88 a 92 s só destroços, depois
 * do golfinho e antes da larva de t97).
 */
// 01/12: the F2's 70 → 76 and the F4's 88 → 93 — the new drone stretches (+6 s in the F2 at t62, +5 s in the F4 at
// t17, `StageDirector`) moved everything after them, the tables too
const MESA_NO_TEMPO: Record<number, number> = { 1: 63 + CAVERNA_F1.empurra, 2: 76, 3: 50, 4: 93 };

/**
 * Os números PROVISÓRIOS das cartas daqui (o Casco e o Casco II, a queima do Incendiário, o tranco)
 * moram em `numerosCartas` — o Arquivo mostra os mesmos. O Casco II vale no máx. 1 (com 2 o Casco chegava a 3,5s, quase
 * invulnerável; §4.4).
 */
const CASCO_RECARGA = NUMEROS.casco.recargaS;
const QUEIMA = NUMEROS.incendiario;
const VELOCIDADE_LIVRE = 110;
const COR_QUEIMANDO = 0xff9a50;
/**
 * O TRANCO DO TIRO PESADO (04/10, ele: *"o eletrificado pausa o movimento e o tiro pesado dá uma jogada para trás"*) —
 * `NUMEROS.tranco`. `px` por acerto, no rumo do tiro; no máximo um tranco a cada `cadaMs` por inimigo (com o
 * tiro contínuo, sem isso o recuo somaria até parar a onda inteira). A ARANHA (minichefe) recua `aranha` do tranco; os
 * CHEFÕES não recuam — nem passam por aqui (não são do grupo de inimigos), como no elétrico.
 */
const TRANCO = NUMEROS.tranco;

export class CartasEmJogo {
  readonly explosao: ExplosaoDoJogador;
  readonly drone: DroneAuxiliar;
  readonly eletrico: Eletrico;
  readonly aura: AuraDoCasco;
  readonly dash: Dash;
  readonly estados: EstadosNoInimigo;
  private readonly c: Contexto;
  private readonly abertas = new Set<string>();
  private cascoPronto = false;
  private cascoVoltaEm = 0;
  /** Golpes que o Casco ainda pode absorver NESTA fase (o teto `porFase`; zera com a cena, a cada fase). */
  private cascoRestam: number = NUMEROS.casco.porFase;
  private queimaTick = 0;

  // O CASCO tem AURA de novo (01/10, spec §4.3b): não a elipse de 28/09 (que lia como "feixe de luz"), e sim o
  // contorno de 1px da silhueta da nave — ver `AuraDoCasco`. A HUD continua dizendo "CASCO".
  constructor(private readonly h: HostCartas) {
    criarTexturasProvisorias(h.scene);
    this.estados = new EstadosNoInimigo(h);
    this.c = {
      h,
      tem: (id) => tem(this.reg, id),
      quantas: (id) => quantas(this.reg, id),
      ferir: (e, dano, fonte, de) => this.ferir(e, dano, fonte, de),
      incendiar: (e) => this.incendiar(e),
      estados: this.estados,
      noRaio: (x, y, raio) =>
        h.inimigos().filter((e) => e.active && Phaser.Math.Distance.Between(x, y, e.x, e.y) <= raio),
      depois: (fn) => {
        h.scene.time.delayedCall(0, fn);
      },
    };
    this.explosao = new ExplosaoDoJogador(this.c);
    this.drone = new DroneAuxiliar(this.c);
    this.eletrico = new Eletrico(this.c);
    this.cascoPronto = tem(this.reg, 'DEF_001');
    this.aura = new AuraDoCasco(this.c);
    if (this.cascoPronto) this.aura.mostrar();
    this.dash = new Dash(this.c);
  }

  /** O Casco está pronto para absorver o próximo golpe? (a HUD mostra) */
  get cascoAtivo(): boolean {
    return this.cascoPronto;
  }

  /** Quantos golpes o Casco ainda absorve nesta fase, contando o de agora (a HUD mostra). */
  get cascoRestantes(): number {
    return this.cascoRestam;
  }

  /**
   * Há projétil GUIADO de carta na mão (o Drone)? A cena só monta a lista de alvos da perseguição quando
   * alguém persegue (`GameScene.homingTargets`).
   */
  get temGuiado(): boolean {
    return tem(this.reg, 'WPN_010');
  }

  /** INCENDIÁRIO na mão? O gás da Serpente (02/11) acende no primeiro tiro que o toca (spec das habilidades §3.4). */
  get temIncendiario(): boolean {
    return tem(this.reg, 'EFF_004');
  }

  /** Durante o dash a nave não leva dano (nem o Casco gasta). */
  intocavel(agora: number): boolean {
    return this.dash.intocavel(agora);
  }

  /**
   * A RECARGA na HUD, depois do "CASCO": `" DASH"` quando pronto, `" DASH 6s"` contando enquanto recarrega (8s —
   * com espera longa o jogador quer saber quanto falta), nada sem a carta.
   */
  get hudRecargas(): string {
    const rotulo = (nome: string, falta: number | null): string =>
      falta === null ? '' : falta > 0 ? ` ${nome} ${Math.ceil(falta / 1000)}s` : ` ${nome}`;
    return rotulo('DASH', this.dash.falta);
  }

  /** O aviso de que o Casco voltou: a nave pisca ciano, rápido. */
  private piscarCasco(): void {
    const nave = this.h.nave();
    nave.setTint(COLORS.playerBright);
    this.h.scene.time.delayedCall(120, () => nave.active && nave.clearTint());
  }

  private get reg(): Phaser.Data.DataManager {
    return this.h.scene.registry;
  }

  /** A arma da nave com as cartas de armamento já aplicadas. */
  arma(): string {
    return montarArma(this.reg, this.h.baseDaNave);
  }

  /** Vidas extras da mão, para a vida inicial da fase. */
  vidasExtras(): number {
    return quantas(this.reg, 'DEF_003');
  }

  /** Bombas a mais por vida (Bomba Extra, máx. 2) — somam às 3 de cada vida (§4.4). */
  bombasExtras(): number {
    return quantas(this.reg, 'DEF_005');
  }

  // ─── A MESA ───────────────────────────────────────────────────────────────────────────────────

  /**
   * Abre uma mesa de 3 cartas e PAUSA a fase. `chave` impede a mesma mesa de abrir duas vezes (a aranha morre uma
   * vez, mas o relógio passa pelo mesmo segundo em vários quadros).
   */
  abrirMesa(chave: string, titulo: string, mesa: Partial<Mesa> = {}): void {
    if (this.abertas.has(chave)) return;
    this.abertas.add(chave);
    const completa: Mesa = { fase: this.h.fase, ...mesa };
    const opcoes = sortear(this.reg, completa);
    if (!opcoes.length) return;

    const s = this.h.scene;
    s.scene.pause();
    s.scene.launch('Cartas', {
      opcoes,
      titulo,
      // the reroll paid with stars (spec 2026-11-29 §4.3)
      rerrolagem: rerrolagemDa(this.reg, completa),
      // o ESC na mesa abre a PAUSA (14/11); sair dela derruba a partida, como o SAIR da pausa na fase
      pausa: true,
      onSair: () => s.scene.start('Menu'),
      onEscolha: (id: string) => {
        this.aplicar(id);
        // ⚠️ SOLTA AS TECLAS: a fase pausada não viu o keyup de quem soltou a seta durante a escolha, e a nave
        // voltaria andando sozinha.
        s.input.keyboard?.resetKeys();
        s.scene.resume();
      },
    });
  }

  aplicar(id: string): void {
    adicionar(this.reg, id);
    const c = CARTAS[id];
    if (c.categoria === 'arma') this.h.weapons.setBase(this.arma());
    if (id === 'DEF_003') this.h.ganharVida();
    if (id === 'DEF_001') {
      this.cascoPronto = true;
      this.aura.mostrar();
      this.piscarCasco();
      Som.tocar('nave.casco.voltar');
    }
    if (id === 'DEF_005') this.h.ganharBomba();
  }

  // ─── GANCHOS ──────────────────────────────────────────────────────────────────────────────────

  tick(time: number, dt: number, elapsed: number, livre: boolean, body: Phaser.Physics.Arcade.Body, input: InputState, fatorVel = 1): void {
    const t = MESA_NO_TEMPO[this.h.fase];
    if (t !== undefined && elapsed >= t && !this.h.semMesas) this.abrirMesa('meio', 'SUPRIMENTO ENCONTRADO');

    // O CASCO: volta sozinho depois da recarga, enquanto houver golpes no teto da fase.
    if (tem(this.reg, 'DEF_001') && !this.cascoPronto && this.cascoRestam > 0 && time >= this.cascoVoltaEm) {
      this.cascoPronto = true;
      this.aura.mostrar();
      this.piscarCasco();
      Som.tocar('nave.casco.voltar', { x: this.h.nave().x });
    }

    // O TETO DO VOO LIVRE sai daqui a cada quadro: a LENTIDÃO do esporo da F4 (`fatorVel`, spec F4 §9.3). Durante o
    // avanço do DASH o teto é dele: ele não é freado (é a saída) — esta linha não pode rodar durante o dash, senão o
    // teto prende o avanço já no 2º quadro.
    if (livre && !this.dash.avancando) body.setMaxVelocity(VELOCIDADE_LIVRE * fatorVel);
    // O DASH depois: durante o avanço, o teto de velocidade é dele.
    this.dash.tick(livre, body, input);

    // A QUEIMA: `QUEIMA.dano` a cada `QUEIMA.cadaS` enquanto durar.
    this.queimaTick -= dt;
    if (this.queimaTick <= 0) {
      this.queimaTick = QUEIMA.cadaS;
      for (const e of this.h.inimigos()) {
        const ate = e.getData('queimaAte') as number | undefined;
        if (!e.active || !ate) continue;
        if (time > ate) {
          e.setData('queimaAte', 0);
          e.setTint(e.getData('tint') as number);
          continue;
        }
        this.h.fx.hit(e.x + Phaser.Math.Between(-4, 4), e.y + Phaser.Math.Between(-4, 4));
        this.ferir(e, QUEIMA.dano, 'queima');
      }
    }

    this.drone.tick(dt);
    this.eletrico.tick();
    this.aura.tick(time);
    this.estados.tick(this.h.scene.time.now);
  }

  /**
   * Um projétil acertou um inimigo (depois do dano normal). `origem` diz quem soltou (`null` = o gatilho da nave) e
   * `angulo` (rad) é o rumo do projétil — a explosão do tiro é direcional (§5.1c).
   */
  aoAcertar(x: number, y: number, alvo: Inimigo, origem: OrigemProjetil | null, angulo: number): void {
    // O tiro do drone e o estilhaço só fazem o dano deles (o drone não copia as cartas da nave; o estilhaço não
    // explode de novo).
    if (origem) return;
    if (tem(this.reg, 'WPN_008') && alvo.active) this.tranco(alvo, angulo);
    if (tem(this.reg, 'EFF_004') && alvo.active && Math.random() < QUEIMA.chance) this.incendiar(alvo);
    this.eletrico.aoAcertar(alvo);
    if (tem(this.reg, 'EFF_001')) this.explosao.explodir('explosivo', x, y, Phaser.Math.RadToDeg(angulo), alvo);
  }

  /**
   * O tiro da NAVE acertou um CHEFÃO (01/12, spec `2026-12-01-explosivo-no-chefao`: *"só quero que os efeitos de tiro que
   * peguem nos chefoes.... que são os tiros explosivos. Os outros efeitos não pegam"*). Com o Explosivo, o tiro explode
   * ali — o desenho, o som, os inimigos no raio com o dano cheio, sem estilhaços — e devolve a parte do CHEFÃO (uma vez
   * por tiro, já reduzida pelo fator DESTE chefão, `quem`), que a cena passa pela janela do teto. Sem o Explosivo, 0:
   * nenhum outro efeito chega ao chefão.
   */
  aoAcertarChefe(x: number, y: number, angulo: number, quem?: string): number {
    if (!tem(this.reg, 'EFF_001')) return 0;
    this.explosao.explodir('explosivo', x, y, Phaser.Math.RadToDeg(angulo), null, { noChefe: true });
    const fator = (quem ? NUMEROS.explosivoNoChefe.porChefe[quem] : undefined) ?? NUMEROS.explosivoNoChefe.fator;
    return NUMEROS.explosao.explosivo.dano * fator;
  }

  /**
   * DEV (o salto a um momento da fase, `?fase=aranha`, 30/11): o relógio pulou para `t` — a mesa do meio, se ficou para
   * trás, conta como já tirada (a mão de dev já é a de depois dela; sem isto ela abriria no primeiro quadro).
   */
  saltouPara(t: number): void {
    const meio = MESA_NO_TEMPO[this.h.fase];
    if (meio !== undefined && t > meio) this.abertas.add('meio');
  }

  /** Um inimigo morreu. */
  aoMorrer(e: Inimigo): void {
    const queimando = ((e.getData('queimaAte') as number | undefined) ?? 0) > this.h.scene.time.now;
    if (queimando && tem(this.reg, 'EFF_006')) this.explosao.explodir('combustao', e.x, e.y, null, e);
    this.eletrico.aoMorrer(e);
    if (e.getData('kind') === 'aranha' && !this.h.semMesas) {
      this.h.scene.time.delayedCall(250, () => this.abrirMesa('aranha', 'DESTROÇOS DA ARANHA', { garante: 'incomum' }));
    }
  }

  /** O golfinho (o guardião da F4) morreu. */
  aoMorrerGuardiao(): void {
    if (this.h.semMesas) return;
    this.h.scene.time.delayedCall(400, () => this.abrirMesa('guardiao', 'O NÚCLEO DO GUARDIÃO', { garante: 'rara' }));
  }

  /**
   * A nave ia tomar dano. Devolve `true` se o CASCO absorveu (a vida fica intacta).
   */
  absorver(time: number): boolean {
    if (!this.cascoPronto) return false;
    this.cascoPronto = false;
    this.cascoRestam--;
    this.aura.quebrar();
    this.cascoVoltaEm = time + CASCO_RECARGA[Math.min(quantas(this.reg, 'DEF_002'), 1)] * 1000;
    const n = this.h.nave();
    this.h.fx.hit(n.x, n.y);
    claraoDe(this.h.scene).golpe(0x3ee0f0, 70);
    // the HULL takes the blow and breaks (block SOUND): the thump, and the break right on top of it
    Som.tocar('nave.casco.absorver', { x: n.x });
    Som.tocar('nave.casco.quebrar', { x: n.x, forca: 0.85 });
    if (tem(this.reg, 'DEF_004')) this.explosao.explodir('reativo', n.x, n.y, null, null);
    return true;
  }

  // ─── O DANO DAS CARTAS ────────────────────────────────────────────────────────────────────────

  /** O tranco do Tiro Pesado (ver `TRANCO`). `angulo` (rad) é o rumo do tiro: empurra na componente horizontal dele. */
  private tranco(e: Inimigo, angulo: number): void {
    const agora = this.h.scene.time.now;
    if (agora < ((e.getData('trancoPronto') as number | undefined) ?? 0)) return;
    e.setData('trancoPronto', agora + TRANCO.cadaMs);
    const fator = e.getData('kind') === 'aranha' ? TRANCO.aranha : 1;
    this.h.empurrar(e, Math.cos(angulo) * TRANCO.px * fator);
  }

  private incendiar(e: Inimigo): void {
    if (!e.active) return;
    // the flame catching sounds only when it CATCHES (not on every re-ignite of one already burning) — block SOUND
    if (((e.getData('queimaAte') as number | undefined) ?? 0) <= this.h.scene.time.now) Som.tocar('efeito.incendiar', { x: e.x });
    e.setData('queimaAte', this.h.scene.time.now + QUEIMA.queimaMs);
    // A chama #12 por cima (`EstadosNoInimigo`); o tint laranja só sem a arte.
    if (this.estados.tingeQueima) e.setTint(COR_QUEIMANDO);
  }

  /** Pelo caminho único da cena (o bloqueio, a vida, as medidas e a morte) — ver `HostCartas.ferir`. */
  private ferir(e: Inimigo, dano: number, fonte: string, de?: { x: number; y: number }): void {
    if (!e.active) return;
    this.h.ferir(e, dano, fonte, de);
  }
}
