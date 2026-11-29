// With the extension: the tests and the draft simulation import this module in node.
import { RARIDADES, type Raridade } from './raridade.ts';
import { CARTAS, type CartaDef } from './data/catalogoCartas.ts';
import { NUMEROS } from './data/numerosCartas.ts';

/**
 * O SORTEIO DA MESA — puro (sem Phaser): o jogo (`cartas.ts`), os testes e a simulação do draft
 * (`scripts/_rebalance/sim-draft.mts`) usam o mesmo.
 *
 * - 3 cartas distintas; o GARANTIDO primeiro (uma do piso para cima, se existir), depois o resto, embaralhado.
 * - O peso de cada carta = o da raridade × a CONTINUAÇÃO: a carta com `requer` (elegível = o jogador tem o pé da árvore)
 *   pesa `NUMEROS.draft.continuacao` (29/11, spec `2026-11-29-draft-mesas-rerrolagem` §4.1 — "a mesa que lê a mão": o
 *   §15 do documento dele e o que o Hades e o Vampire Survivors fazem).
 * - A REROLAGEM passa `evitar` (as 3 que estavam na mesa): elas só voltam quando as outras elegíveis acabam.
 */

export interface Mesa {
  /** A fase em que a escolha acontece (a F1 corta movimento). */
  fase: number;
  /** Piso de raridade GARANTIDO em pelo menos uma das 3 (recompensa de chefão, §15 do documento). */
  garante?: Raridade;
  /** Peso por raridade. Ausente = a curva padrão. */
  pesos?: Partial<Record<Raridade, number>>;
}

export const PESOS_PADRAO: Record<Raridade, number> = { comum: 50, incomum: 32, rara: 14, epica: 4 };

export function elegivel(mao: readonly string[], c: CartaDef, fase: number): boolean {
  if (mao.filter((id) => id === c.id).length >= c.max) return false;
  if (c.requer && !mao.includes(c.requer)) return false;
  if (c.excluiSe && mao.includes(c.excluiSe)) return false;
  if (c.semF1 && fase <= 1) return false;
  return true;
}

export interface OpcoesSorteio {
  /** The cards on the table being rerolled: they come back only when the other eligible ones run out. */
  evitar?: readonly string[];
  rng?: () => number;
  /** The catalogue (the simulation passes an older one to compare). */
  catalogo?: Record<string, CartaDef>;
  /** The continuation weight (the simulation overrides it). */
  continuacao?: number;
}

/** Sorteia até 3 cartas distintas para a mão `mao`. Pode devolver menos se o baralho secar. */
export function sortearDaMao(mao: readonly string[], mesa: Mesa, o: OpcoesSorteio = {}): string[] {
  const rng = o.rng ?? Math.random;
  const continuacao = o.continuacao ?? NUMEROS.draft.continuacao;
  const evitar = o.evitar ?? [];
  const pesos = { ...PESOS_PADRAO, ...mesa.pesos };
  const peso = (c: CartaDef): number => pesos[c.raridade] * (c.requer ? continuacao : 1);
  const pool = Object.values(o.catalogo ?? CARTAS).filter((c) => elegivel(mao, c, mesa.fase));
  const escolhidas: CartaDef[] = [];

  /** Draws one card among `candidatas`, the ones off the table first. */
  const tirar = (candidatas: CartaDef[]): void => {
    const livres = candidatas.filter((c) => !escolhidas.includes(c));
    const novas = livres.filter((c) => !evitar.includes(c.id));
    const daVez = novas.length ? novas : livres;
    if (!daVez.length) return;
    const total = daVez.reduce((s, c) => s + peso(c), 0);
    let r = rng() * total;
    for (const c of daVez) {
      r -= peso(c);
      if (r <= 0) {
        escolhidas.push(c);
        return;
      }
    }
    escolhidas.push(daVez[daVez.length - 1]);
  };

  if (mesa.garante) {
    const piso = RARIDADES.indexOf(mesa.garante);
    tirar(pool.filter((c) => RARIDADES.indexOf(c.raridade) >= piso));
  }
  while (escolhidas.length < 3 && escolhidas.length < pool.length) tirar(pool);
  return embaralhar(escolhidas, rng).map((c) => c.id);
}

function embaralhar<T>(a: T[], rng: () => number): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
