/**
 * THE CLIMB OUT OF THE F1 (05/12, stage 5's 4th round; him: *"Logo após a morte da torre da fase 1, vem a mini cutscene da subida da nave. Quero que essa transição seja melhor, visualmente falando. Além disso, quero que
 * trave os comandos da nave, faça que ela siga uma trajetória marcada, pode até haver uma tela preta para separar a fase 1 dessa mini cutscene"*). It was: the Tower's last blast, then a mist dissolving the mountains
 * into the planet's curve while the ship, nose up at 45°, stayed in the player's hands for 6.5 s (the closed decision nº 3 — the zero-G as a reward with the controls in hand; his 4th round reverses it). Now:
 *   0      the last blast: the controls are taken, the nose comes up to 45° where the ship is
 *   0.9    BLACK, a cut: the F1 ends here. Behind it the world is space at once, nothing of the fight left; the ship's own flyby starts in the dark
 *   1.6    the black lifts on the climb: the ship comes in from under the bottom-left corner and follows a marked path, 45° at first and levelling off, accelerating;
 *          the air burns on its nose and streaks past
 *   ~3.6   the atmosphere breaks (`rompe` of the path): a flash, the banner; the streaks thin out, the burning goes out
 *   5.2    it is gone by the top-right; a breath of empty space, and the cutscene
 * The path and its sums are pure (Node runs them: `scripts/test-passada.mjs`).
 */
import type Phaser from 'phaser';

const entre = (a: number, b: number): number => a + Math.floor(Math.random() * (b - a + 1));

export const SUBIDA = {
  travaMs: 900, pretoMs: 700, clareiaMs: 220, vooMs: 3600, respiroMs: 650,
  /** where on the path (0–1) the atmosphere breaks */
  rompe: 0.55,
  /** the marked path (a cubic Bézier, game px): from under the bottom-left corner at 45°, levelling off, out by the top-right */
  caminho: [[-30, 250], [60, 160], [180, 60], [420, 10]] as readonly (readonly [number, number])[],
  /** the nose coming up while the controls are taken (ms) */
  bicoMs: 400,
  /** the air streaking past: how many per second at the start and at the end, their speed (px/s) */
  riscos: { comeco: 70, fim: 8, vel: [430, 640] as readonly [number, number] },
} as const;

/** the path's place and heading at `u` (0–1): position, and the angle in degrees (the sprite's own, 0 = nose to the right, negative = up) */
export function naSubida(u: number): { x: number; y: number; ang: number } {
  const [a, b, c, d] = SUBIDA.caminho, k = Math.max(0, Math.min(1, u)), m = 1 - k;
  const x = m * m * m * a[0] + 3 * m * m * k * b[0] + 3 * m * k * k * c[0] + k * k * k * d[0];
  const y = m * m * m * a[1] + 3 * m * m * k * b[1] + 3 * m * k * k * c[1] + k * k * k * d[1];
  const dx = 3 * m * m * (b[0] - a[0]) + 6 * m * k * (c[0] - b[0]) + 3 * k * k * (d[0] - c[0]);
  const dy = 3 * m * m * (b[1] - a[1]) + 6 * m * k * (c[1] - b[1]) + 3 * k * k * (d[1] - c[1]);
  return { x, y, ang: (Math.atan2(dy, dx) * 180) / Math.PI };
}

/** the flight's clock (0–1) to the path's (0–1): it accelerates — it leaves already fast and goes faster */
export const avancoDaSubida = (t: number): number => { const k = Math.max(0, Math.min(1, t)); return 0.35 * k + 0.65 * k * k; };

function assarRisco(scene: Phaser.Scene): void {
  if (scene.textures.exists('riscoDoAr')) return;
  const w = 16, t = scene.textures.createCanvas('riscoDoAr', w, 1);
  if (!t) return;
  const c = t.getContext();
  for (let x = 0; x < w; x++) { const a = Math.pow(x / (w - 1), 1.6); c.fillStyle = `rgba(220,240,255,${a.toFixed(3)})`; c.fillRect(x, 0, 1, 1); }
  t.refresh();
}

/** the climb, once the screen is black: `aoRomper` at the break, `aoFim` when the ship is gone and the breath is over */
export class SubidaF1 {
  private t = 0;
  private rompeu = false;
  private acabou = false;
  private riscoT = 0;
  /** where the air runs (deg): back along the heading */
  private dir = 0;
  private readonly riscos: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly fogo: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(scene: Phaser.Scene, private readonly nave: Phaser.GameObjects.Sprite, private readonly aoRomper: () => void, private readonly aoFim: () => void) {
    assarRisco(scene);
    const p0 = naSubida(0);
    nave.setPosition(p0.x, p0.y).setAngle(p0.ang);
    this.riscos = scene.add.particles(0, 0, 'riscoDoAr', {
      emitting: false, lifespan: 420, alpha: { start: 0.75, end: 0 }, blendMode: 'ADD', speed: { min: SUBIDA.riscos.vel[0], max: SUBIDA.riscos.vel[1] },
      angle: { onEmit: () => this.dir }, rotate: { onEmit: () => this.dir + 180 }, scaleX: { min: 0.6, max: 1.5 },
    }).setDepth(0.5);
    this.fogo = scene.add.particles(0, 0, 'spark', {
      emitting: false, lifespan: { min: 90, max: 220 }, speed: { min: 20, max: 70 }, scale: { start: 1.3, end: 0.2 }, alpha: { start: 0.95, end: 0 },
      tint: [0xfff4d0, 0xffc060, 0xff7a2a], blendMode: 'ADD',
    }).setDepth(1.1);
  }

  update(dt: number): void {
    if (this.acabou) return;
    this.t += dt * 1000;
    const k = this.t / SUBIDA.vooMs, u = avancoDaSubida(k), p = naSubida(u);
    if (k <= 1) this.nave.setPosition(p.x, p.y).setAngle(p.ang);
    else this.nave.setVisible(false);
    if (!this.rompeu && u >= SUBIDA.rompe) { this.rompeu = true; this.aoRomper(); }
    // the air: streaks running back along the heading, thick while it climbs through it, thinning out past the break
    const ar = this.rompeu ? Math.max(0, 1 - (u - SUBIDA.rompe) / 0.25) : 1, por = SUBIDA.riscos.fim + (SUBIDA.riscos.comeco - SUBIDA.riscos.fim) * ar;
    this.riscoT += dt * por;
    const rad = (p.ang * Math.PI) / 180;
    this.dir = p.ang + 180;
    while (this.riscoT >= 1 && k <= 1.1) {
      this.riscoT -= 1;
      this.riscos.emitParticleAt(entre(-20, 404), entre(-10, 226), 1);
    }
    // the burning nose (gone past the break)
    if (k <= 1 && ar > 0.05 && Math.random() < ar) this.fogo.emitParticleAt(p.x + Math.cos(rad) * 10, p.y + Math.sin(rad) * 10, Math.random() < 0.5 ? 1 : 2);
    if (this.t >= SUBIDA.vooMs + SUBIDA.respiroMs) { this.acabou = true; this.aoFim(); }
  }

  destroy(): void { this.riscos.destroy(); this.fogo.destroy(); }
}
