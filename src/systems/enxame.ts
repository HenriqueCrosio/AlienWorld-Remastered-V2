/**
 * THE DRONE CLOUD (rebalancing stage 3, 28/11 — him: *"quero que ele tome boa parte da tela, um verdadeiro enxame
 * deles… o jogador precisará 'abrir caminho' entre eles"*). Of the three shapes recorded in game (curtain, cloud,
 * rows — sheet `folhas/2026-11-28/enxame/`), he chose the CLOUD: drones scattered over the height for a few seconds,
 * never too close to each other, density uneven — gaps and clumps, as today's waves look when they overlap.
 *
 * Pure: the births only (when, at what height). The scene spawns each one at the right edge like any wave drone, and
 * from then on it is today's drone (life, speed, the chain reaction that likes them glued).
 */

/** One birth of the cloud: `dt` seconds after the event, at height `y`. */
export interface NascimentoDoEnxame {
  dt: number;
  y: number;
}

/** The minimum distance between two births, in px (a drone is 27×26: closer than this they read as one blob). */
export const ENXAME_DIST_MIN = 18;
/** The drone's speed (`EnemySystem` DEFS): turns a birth delay into the horizontal gap it makes on screen. */
const VEL_DRONE = 70;

/**
 * The cloud: `count` births over `dur` seconds, between heights `y0` and `y1`, none closer than `ENXAME_DIST_MIN` to
 * another in screen space (the time apart × the drone's speed is the horizontal gap). If the band is too small for
 * the count, it returns fewer than asked rather than glue them together.
 */
export function nuvemDeDrones(count: number, dur: number, y0: number, y1: number, rnd: () => number = Math.random): NascimentoDoEnxame[] {
  const out: NascimentoDoEnxame[] = [];
  let tentativas = 0;
  while (out.length < count && tentativas++ < 5000) {
    const dt = rnd() * dur;
    const y = y0 + rnd() * (y1 - y0);
    if (out.every((n) => Math.hypot((dt - n.dt) * VEL_DRONE, y - n.y) >= ENXAME_DIST_MIN)) out.push({ dt, y });
  }
  return out.sort((a, b) => a.dt - b.dt);
}
