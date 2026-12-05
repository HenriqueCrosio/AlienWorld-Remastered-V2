import type Phaser from 'phaser';
import { BARRA_CHEFAO_Y, COLORS, GAME_WIDTH } from '../config';

/**
 * THE SHORT BAR of a mini-boss that holds the stage clock (30/11, spec 2026-11-30-aranha-arena §2.3): the dolphin's
 * (`Golfinho`, 100 px) — *"a cara da do chefão, mais curta: a promessa de que esta luta é menor que a final"*. It tells
 * the player the stage is waiting for that one. The hull spider's (F3).
 */
export class BarraCurta {
  static readonly LARGURA = 100;
  private readonly fundo: Phaser.GameObjects.Rectangle;
  private readonly barra: Phaser.GameObjects.Rectangle;

  constructor(scene: Phaser.Scene) {
    this.fundo = scene.add.rectangle(GAME_WIDTH / 2, BARRA_CHEFAO_Y, BarraCurta.LARGURA, 4, COLORS.enemyDark).setDepth(100);
    this.barra = scene.add
      .rectangle(GAME_WIDTH / 2 - BarraCurta.LARGURA / 2, BARRA_CHEFAO_Y, BarraCurta.LARGURA, 4, COLORS.enemyBright)
      .setOrigin(0, 0.5)
      .setDepth(101);
  }

  /** what is left, 0–1 */
  fracao(f: number): void {
    this.barra.width = BarraCurta.LARGURA * Math.max(0, Math.min(1, f));
  }

  destroy(): void {
    this.fundo.destroy();
    this.barra.destroy();
  }
}
