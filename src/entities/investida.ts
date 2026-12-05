/**
 * THE FAST PACK'S SUMS (04/12), without Phaser: `scripts/test-passada.mjs` runs them in Node.
 */
import { INVESTIDA } from '../data/numerosInvestida.ts';

/** THE ARROWHEAD of a fast pack: where each drone is born, all with the same velocity (toward the ship, never steeper than `subidaMax`) */
export function pontaDeLanca(n: number, nave: { x: number; y: number }, y0: number, xNasce = 400): { x: number; y: number; vx: number; vy: number }[] {
  const dx = nave.x - xNasce, incl = Math.max(-INVESTIDA.subidaMax, Math.min(INVESTIDA.subidaMax, (nave.y - y0) / Math.abs(dx))), m = Math.hypot(1, incl), vx = -INVESTIDA.vel / m, vy = (INVESTIDA.vel * incl) / m;
  return Array.from({ length: n }, (_, i) => { const k = Math.ceil(i / 2), lado = i % 2 ? -1 : 1; return { x: xNasce + k * INVESTIDA.passoX, y: y0 + lado * k * INVESTIDA.passoY - incl * k * INVESTIDA.passoX, vx, vy }; });
}
