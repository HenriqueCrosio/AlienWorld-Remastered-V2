/**
 * O ESTOQUE DE ESTRELAS (29/11, spec `2026-11-29-draft-mesas-rerrolagem` §4.3 — a opção A dele): toda estrela pega
 * (`PecasEmJogo.pegar`) entra num estoque da campanha, e a mesa gasta 1 por rerrolagem. O 1-UP NÃO passa por aqui: ele
 * conta as estrelas PEGAS NA FASE (as 3 casas da HUD) — gastar do estoque nunca desfaz o 1-UP.
 *
 * - Zera na entrada da F1 (jogada nova, ou o retry da F1), como a mão de cartas.
 * - Tem o CHECKPOINT da fase, como a mão: o retry devolve o estoque da ENTRADA (as pegas na tentativa que morreu não
 *   ficam; as gastas nela voltam).
 * - O ENSINO: a 1ª mesa da campanha com estoque > 0 mostra uma linha, uma vez só.
 *
 * Módulo PURO (sem Phaser): o `test-estoque-estrelas` roda em node. `Reg` é o pedaço do `registry` que ele usa.
 */

export interface Reg {
  get(chave: string): unknown;
  set(chave: string, valor: unknown): unknown;
}

const CHAVE = 'estrelasEstoque';
const CHAVE_CHECKPOINT = 'estrelasCheckpoint';
const CHAVE_ENSINOU = 'estrelasEnsinou';

export function estoque(reg: Reg): number {
  return (reg.get(CHAVE) as number | undefined) ?? 0;
}

export function guardarEstrela(reg: Reg): void {
  reg.set(CHAVE, estoque(reg) + 1);
}

/** Gasta 1 estrela; `false` (e nada muda) sem estoque. */
export function gastarEstrela(reg: Reg): boolean {
  const n = estoque(reg);
  if (n <= 0) return false;
  reg.set(CHAVE, n - 1);
  return true;
}

/** Chamado na ENTRADA de cada fase (por `entrarNaFase`, em `cartas.ts`). */
export function entrarNaFaseEstoque(reg: Reg, fase: number): void {
  if (fase <= 1) {
    reg.set(CHAVE, 0);
    reg.set(CHAVE_CHECKPOINT, { 1: 0 });
    reg.set(CHAVE_ENSINOU, false);
    return;
  }
  const cps = (reg.get(CHAVE_CHECKPOINT) as Record<number, number> | undefined) ?? {};
  if (cps[fase] !== undefined) reg.set(CHAVE, cps[fase]);
  else reg.set(CHAVE_CHECKPOINT, { ...cps, [fase]: estoque(reg) });
}

/** DEV (`?estrelas=N`): N no estoque, também como o da entrada desta fase (o retry devolve N). */
export function definirEstoque(reg: Reg, n: number, fase: number): void {
  reg.set(CHAVE, n);
  const cps = (reg.get(CHAVE_CHECKPOINT) as Record<number, number> | undefined) ?? {};
  reg.set(CHAVE_CHECKPOINT, { ...cps, [fase]: n });
}

/** Esta mesa mostra a linha do ensino? `true` uma vez por campanha, e só com estoque > 0. */
export function ensinarAgora(reg: Reg): boolean {
  if (estoque(reg) <= 0 || reg.get(CHAVE_ENSINOU)) return false;
  reg.set(CHAVE_ENSINOU, true);
  return true;
}
