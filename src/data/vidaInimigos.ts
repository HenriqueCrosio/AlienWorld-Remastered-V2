/**
 * THE LIFE LADDER OF THE COMMON ENEMIES (28/11, rebalancing stage 3, 2nd part — START 2026-11-27 §3).
 *
 * His decision (21/11): *"Acho interessante que os inimigos ganhem vida ao longo da campanha"*; gradual (28/11). His
 * answers (28/11), each option proposed by me:
 * - the BATEDOR and the SONDA climb 2 · 3 · 4 · 5, F1 to F4 (the F1 of the flap keeps today's 2);
 * - the DRONE stays 2 in every phase: the swarm's answer to the firepower is the QUANTITY, and at 2 the chain blasts
 *   (Combustão and Sobrecarga, 2 of damage — `numerosCartas.ts`) kill the neighbour in one blow, so the chain runs;
 * - the KAMIKAZE stays 2 in every phase (him: *"Só os kamikazes que eu acho que têm que manter em todas, pq eles são
 *   apelões"*) — and so do the ones the Captain releases;
 * - the heavy ones (canhoneira, água-viva, cargueiro) and the elites keep their own life (`EnemySystem.DEFS`,
 *   `numerosElites.ts`); his pass through the phases decides later.
 *
 * Indexed by the phase id (1–4). A kind not listed here, or a phase out of 1–4 (the sandbox), keeps `DEFS.hp`.
 */
export const VIDA_POR_FASE = {
  batedor: [2, 3, 4, 5],
  sonda: [2, 3, 4, 5],
} as const satisfies Record<string, readonly [number, number, number, number]>;

/** The life a `kind` is born with in phase `fase`; `base` (its `DEFS.hp`) when the ladder does not cover it. */
export function vidaNaFase(kind: string, fase: number, base: number): number {
  const escada = (VIDA_POR_FASE as Record<string, readonly number[]>)[kind];
  return escada?.[fase - 1] ?? base;
}
