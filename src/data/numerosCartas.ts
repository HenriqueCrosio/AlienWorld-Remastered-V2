// Com a extensão: o `test-numeros-cartas` importa este módulo em node, que não resolve import sem ela.
import { FATOR_EXPLOSAO_MAIOR } from '../cartasRegras.ts';

/**
 * OS NÚMEROS DAS CARTAS (spec 2026-10-04-arquivo-de-cartas §4.2) — UM endereço para os números PROVISÓRIOS que o
 * jogador sente (dano, raio, chance, recarga, duração). Os sistemas de `systems/cartas/` leem daqui, e a ficha do
 * ARQUIVO também: mexer num número na calibragem (frente C) muda o jogo e a wiki juntos.
 *
 * Módulo PURO (sem Phaser): o `test-numeros-cartas` roda em node. Os números de VOO (aceleração do míssil, queda,
 * mola do drone…) ficam em quem voa — não são o que a ficha mostra.
 */
export const NUMEROS = {
  /** 28/11: +30% por cópia, no máx. 2 (era 1,15, máx. 3 — a escolha não se sentia). */
  cadencia: { fator: 1.3 },
  /**
   * O dano do Perfurante a cada inimigo atravessado (04/10, ele): o 1º cheio, depois 90% / 60% / 30% — e no último o
   * tiro acaba. Antes atravessava todos com o dano cheio.
   */
  perfurante: { queda: [1, 0.9, 0.6, 0.3] },
  pesado: { dano: 2, velocidade: 0.7, escala: 1.3 },
  /** O tranco do Tiro Pesado: px por acerto, no máx. um a cada `cadaMs` por inimigo; a aranha recua `aranha` dele. */
  tranco: { px: 8, cadaMs: 250, aranha: 0.5 },
  /**
   * 01/12: 1 shot every 1.2 → 0.8 s — his of 27/11 (*"aumentar um pouco o dano que ele dá, ou a cadência de tiro, para
   * ele, efetivamente, ajudar em algo mas não ser um decisor"*), never applied until now. Measured in the cloud (3 × 30
   * drones, `_gif-cadeia-nuvens.mjs`): the drone's damage 10 → 13, the kills 47 → 48 — it helps, it does not decide.
   */
  drone: { esperaS: 0.8, alcance: 160, dano: 1 },
  explosao: {
    explosivo: { raio: 18, dano: 1 },
    combustao: { raio: 26, dano: 2 },
    reativo: { raio: 40, dano: 3 },
  },
  explosaoMaior: { fator: FATOR_EXPLOSAO_MAIOR },
  /**
   * THE EXPLOSIVE ON THE BOSS (01/12, spec `2026-12-01-explosivo-no-chefao` — his: *"só quero que os efeitos de tiro que
   * peguem nos chefoes.... que são os tiros explosivos"*): the boss takes the shot's explosion ONCE, × this, through the
   * ceiling's window. 0.5 is mine; the last two bosses (the Guardian and the Beast, `destrocos.quem`) take 0.3, his after
   * the robot (01/12: the Guardian's step 2 fell 34% at 0.5): *"Guardiao e besta sao os ultimos, a luta precisa durar
   * mais, independente de build"*.
   */
  explosivoNoChefe: { fator: 0.5, porChefe: { guardiao: 0.3, predador: 0.3 } as Record<string, number> },
  estilhacos: { n: 5, alcance: 36, dano: 1 },
  /** 1 de dano a cada `cadaS` enquanto queima (`queimaMs`). */
  incendiario: { chance: 0.25, queimaMs: 2000, cadaS: 0.4, dano: 1 },
  /**
   * `imuneMs`: depois da trava, o MESMO inimigo fica esse tempo sem levar choque (27/11, o rebalanceamento — a saída de
   * 21/11 para o "Elétrico + Pesado muito roubados" de 04/10): a chance é sorteada por projétil e cada choque renovava a
   * trava, então com muito tiro o inimigo ficava travado ~70–84% do tempo. Número da análise, a medir no sandbox.
   */
  eletrico: { chance: 0.2, travaMs: 400, imuneMs: 1200 },
  arco: { saltos: 3, raio: 50, dano: 1 },
  /**
   * 01/12: the pulse's radius 30 → 40. Since 28/11 the Sobrecarga asks only for the Elétrico, and alone it did NOTHING in
   * the cloud (3 × 30 drones, `_gif-cadeia-nuvens.mjs`: 46 kills, the same as no effect — the shock lands on the drone in
   * the line of fire, so the pulse hit neighbours the gun was killing anyway). With 40: alone 56 (= the Combustão alone),
   * the whole tree (Elétrico, Arco, Sobrecarga) 66. The pulse that electrifies was tried and dropped (the whole tree
   * fell 57 → 51: the immunity made the Arco skip them).
   */
  sobrecarga: { raio: 40, dano: 2 },
  /**
   * Segundos até o Casco voltar: sem Recarga · com Recarga. `porFase` = quantos golpes ele absorve numa fase, no
   * máximo (27/11, ele: *"você tem o regen, mas ele quebra uma hora. Renova na próxima fase"*): a recarga por tempo
   * sem teto o deixava quase imortal nas lutas longas (a F4 mediana: 9,7 de 12 golpes absorvidos, folha 26/11).
   */
  casco: { recargaS: [8, 5.5], porFase: 3 },
  dash: { distancia: 40, intocavelMs: 200, esperaMs: 8000 },
  /**
   * O DRAFT (29/11, spec `2026-11-29-draft-mesas-rerrolagem` §4.1): a carta que continua uma árvore (com `requer`, e o
   * jogador tem o pé) pesa ×`continuacao` no sorteio — "a mesa que lê a mão".
   */
  draft: { continuacao: 3 },
};

/** 0,4 / 8 / 5,5 — vírgula decimal, sem zero à toa. */
const n = (v: number): string => String(Math.round(v * 100) / 100).replace('.', ',');
const s = (ms: number): string => `${n(ms / 1000)}s`;
const pct = (f: number): string => `${Math.round(f * 100)}%`;

/** A LINHA DE NÚMEROS da ficha do Arquivo (`''` = a carta não tem número para mostrar). */
export function numerosDaCarta(id: string): string {
  const N = NUMEROS;
  const linhas: Record<string, string[]> = {
    WPN_004: [`+${pct(N.cadencia.fator - 1)} por cópia`],
    WPN_007: [`dano ${N.perfurante.queda.map(pct).join(' → ')}`],
    WPN_008: [`dano ×${n(N.pesado.dano)}`, `tiro ${pct(1 - N.pesado.velocidade)} mais lento`, `tranco ${N.tranco.px}px`],
    WPN_010: [`dano ${N.drone.dano}`, `1 tiro a cada ${n(N.drone.esperaS)}s`, `alcance ${N.drone.alcance}`],
    EFF_001: [`dano ${N.explosao.explosivo.dano}`, `raio ${N.explosao.explosivo.raio}`],
    EFF_002: [`raio ×${n(N.explosaoMaior.fator)}`],
    EFF_003: [`${N.estilhacos.n} estilhaços`, `dano ${N.estilhacos.dano}`, `alcance ${N.estilhacos.alcance}`],
    EFF_004: [
      `${pct(N.incendiario.chance)} por acerto`,
      `${N.incendiario.dano} de dano a cada ${n(N.incendiario.cadaS)}s por ${s(N.incendiario.queimaMs)}`,
    ],
    EFF_006: [`dano ${N.explosao.combustao.dano}`, `raio ${N.explosao.combustao.raio}`],
    EFF_011: [`${pct(N.eletrico.chance)} por acerto`, `trava ${s(N.eletrico.travaMs)}`, `imune ${s(N.eletrico.imuneMs)} depois`],
    EFF_012: [`até ${N.arco.saltos} saltos`, `alcance ${N.arco.raio}`, `dano ${N.arco.dano}`],
    EFF_013: [`dano ${N.sobrecarga.dano}`, `raio ${N.sobrecarga.raio}`],
    DEF_001: [`volta em ${n(N.casco.recargaS[0])}s`, `até ${N.casco.porFase} por fase`],
    DEF_002: [`o casco volta em ${n(N.casco.recargaS[1])}s`],
    DEF_004: [`dano ${N.explosao.reativo.dano}`, `raio ${N.explosao.reativo.raio}`],
    MOV_003: [`recarga ${s(N.dash.esperaMs)}`, `${N.dash.distancia}px`, `intocável ${s(N.dash.intocavelMs)}`],
  };
  return (linhas[id] ?? []).join(' · ');
}
