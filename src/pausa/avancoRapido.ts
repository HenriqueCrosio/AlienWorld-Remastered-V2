import type Phaser from 'phaser';
import { Som } from '../som/Som';

/**
 * SKIPPING A CUTSCENE = running it FAST (14/11, block M1). The cutscenes are chains of timers and tweens that build
 * state as they go (the ship lands, the panel opens, the dock breaks): cutting the chain would leave the scene half
 * built. Speeding its clock up keeps every step, in order, and the scene arrives where it would have arrived.
 *
 * `k` = 1 gives the normal clock back (each cutscene does that when its choice opens: skipping never costs a card).
 */
export const RAPIDO = 12;
/** a cutscene was running fast: what it fired on the way ends where it stops */
let corria = false;

export function avancoRapido(scene: Phaser.Scene, k: number): void {
  scene.time.timeScale = k;
  scene.tweens.timeScale = k;
  // (02/12: every sound of every step used to start within a second — the world goes quiet while the scene runs, and comes
  // back where it stops; the next scene opens it by itself, `Som.trocarDeCena`)
  if (k === 1 && corria) Som.largarCena(true);
  corria = k > 1;
  Som.abafar(k > 1 ? 0 : 1, k > 1 ? 60 : 500);
}
