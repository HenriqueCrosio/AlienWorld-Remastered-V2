/**
 * THE POWER FAILS, THE EMERGENCY LIGHTS TURN (04/12, stage 5; him, on the Guardian becoming the Beast: *"Quando o guardião explode, as luzes se apagam e luzes no teto vermelhas de aviso/emergência ficam rodando,
 * depois acendem quando a besta já estiver na posição"*). One canvas MULTIPLIED over the scene at the native resolution: in the dark only what a beam falls on exists, and it exists in RED, as real red light does — nothing
 * is painted over. A second one, added, is the beam in the dusty air and the lamps. The beam of a beacon seen from the side goes out to one side, crosses the wall behind, comes back over the viewer (the lamp flares).
 * The lamps drop out of the ceiling when they are needed and go back.
 */
import Phaser from 'phaser';
import { GAME_HEIGHT as H, GAME_WIDTH as W } from '../config';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const PASSO = 1 / 30, NIVEIS = 7;
const AMB: readonly [number, number, number] = [0.035, 0.03, 0.05];
const VERMELHO: readonly [number, number, number] = [1.5, 0.2, 0.15];
export interface OlhosNoEscuro { x: number; y: number; abre: number; larg?: number }

export class LuzDeEmergencia {
  /** 0 = lit as always, 1 = the power is out */
  escuro = 0;
  /** how much the beacons shine (0…1), and how far out of the ceiling they are (0…1) */
  forca = 0;
  desce = 0;
  /** what still shines by itself in the dark */
  nave: { x: number; y: number } | null = null;
  olhos: OlhosNoEscuro | null = null;
  /** rad/s */
  giro = 2.7;
  private readonly mul: Phaser.Textures.CanvasTexture;
  private readonly som: Phaser.Textures.CanvasTexture;
  private readonly iMul: Phaser.GameObjects.Image;
  private readonly iSom: Phaser.GameObjects.Image;
  private readonly pM = new ImageData(W, H);
  private readonly pS = new ImageData(W, H);
  private readonly ang: Uint8Array[] = [];
  private readonly cai: Float32Array[] = [];
  private t = 0;
  private relogio = PASSO;
  private readonly cena: Phaser.Scene;
  private readonly xs: readonly number[];
  private readonly teto: number;
  private static n = 0;

  constructor(cena: Phaser.Scene, xs: readonly number[], teto: number, depth: number) {
    this.cena = cena; this.xs = xs; this.teto = teto;
    const k = LuzDeEmergencia.n++;
    this.mul = cena.textures.createCanvas(`emergencia-mul-${k}`, W, H) as Phaser.Textures.CanvasTexture;
    this.som = cena.textures.createCanvas(`emergencia-som-${k}`, W, H) as Phaser.Textures.CanvasTexture;
    this.iMul = cena.add.image(0, 0, this.mul.key).setOrigin(0, 0).setScrollFactor(0).setDepth(depth).setBlendMode(Phaser.BlendModes.MULTIPLY).setVisible(false).setName('apagao');
    this.iSom = cena.add.image(0, 0, this.som.key).setOrigin(0, 0).setScrollFactor(0).setDepth(depth + 0.1).setBlendMode(Phaser.BlendModes.ADD).setVisible(false).setName('giroflex');
    // the angle (0 = straight down, ±127 = to the sides) and the fall of the light, once per lamp
    for (const x0 of xs) {
      const a = new Uint8Array(W * H), c = new Float32Array(W * H), y0 = teto + 5;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); a[y * W + x] = Math.max(0, Math.min(255, Math.round(128 + (Math.atan2(dx, dy) / Math.PI) * 127))); c[y * W + x] = dy < -2 ? 0 : 1 / (1 + (d / 120) ** 2); }
      this.ang.push(a); this.cai.push(c);
    }
  }

  update(dt: number): void {
    this.t += dt; this.relogio += dt;
    const liga = this.escuro > 0.004 || this.forca > 0.004 || this.desce > 0.004;
    this.iMul.setVisible(liga); this.iSom.setVisible(liga);
    if (!liga || this.relogio < PASSO) return;
    this.relogio = 0; this.desenha();
  }

  private desenha(): void {
    const M = this.pM.data, S = this.pS.data, e = this.escuro, n = this.xs.length, lut: Float32Array[] = [], brilho: number[] = [], lado: number[] = [];
    for (let k = 0; k < n; k++) {
      const fi = this.t * this.giro + (k * Math.PI * 2) / n, s = Math.sin(fi), c = Math.cos(fi), centro = 128 + s * 62, larg = 13 + 9 * Math.abs(c), f = this.forca * (c > 0 ? 0.62 + 0.38 * (1 - c) : 0.8 + 0.2 * -c);
      const L = new Float32Array(256); for (let i = 0; i < 256; i++) { const u = (i - centro) / larg; L[i] = f * Math.exp(-u * u) * 1.5; }
      lut.push(L); brilho.push(this.forca * Math.max(0, c) ** 3); lado.push(s);
    }
    const nv = this.nave;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
      let l = 0; for (let k = 0; k < n; k++) l += lut[k][this.ang[k][i]] * this.cai[k][i];
      const b = BAYER[((y & 3) << 2) | (x & 3)], q = Math.min(1.25, Math.floor(l * NIVEIS + b) / NIVEIS), j = i * 4; let r = AMB[0] + VERMELHO[0] * q, g = AMB[1] + VERMELHO[1] * q, a = AMB[2] + VERMELHO[2] * q;
      if (nv) { const z = 1 - Math.hypot(x - nv.x, y - nv.y) / 34; if (z > 0) { const h = Math.floor(z * z * 6 + b) / 6; r += 0.62 * h; g += 0.74 * h; a += 0.95 * h; } }
      M[j] = 255 * Math.min(1, 1 + (r - 1) * e); M[j + 1] = 255 * Math.min(1, 1 + (g - 1) * e); M[j + 2] = 255 * Math.min(1, 1 + (a - 1) * e); M[j + 3] = 255;
      const ar = y > this.teto ? Math.floor(Math.min(1, l) * 5 + b) / 5 : 0; S[j] = 58 * ar; S[j + 1] = 7 * ar; S[j + 2] = 6 * ar; S[j + 3] = ar > 0 ? 255 : 0;
    }
    // the lamps: a cage that comes down, the glass that flares when the beam crosses the viewer
    const y0 = Math.round(this.teto - 7 + 8 * this.desce), poe = (D: Uint8ClampedArray, x: number, y: number, r: number, g: number, b: number): void => { if (x < 0 || y < this.teto - 1 || x >= W || y >= H) return; const j = (y * W + x) * 4; D[j] = r; D[j + 1] = g; D[j + 2] = b; D[j + 3] = 255; };
    if (this.desce > 0.02) this.xs.forEach((x0, k) => {
      const v = brilho[k], s = lado[k];
      for (let y = 0; y < 6; y++) for (let x = -5; x <= 5; x++) { const vidro = y >= 2 && Math.abs(x) <= 3 && y <= 5, topo = y < 2; if (!vidro && !topo && !(Math.abs(x) === 4 && y < 5)) continue; const z = vidro ? Math.max(v, this.forca * Math.max(0.18, 1 - Math.abs(x - s * 3) * 0.45)) : 0; poe(M, x0 + x, y0 + y, 255, 255, 255); poe(S, x0 + x, y0 + y, vidro ? 70 + 185 * z : 16, vidro ? 8 + 170 * Math.max(0, z - 0.45) : 15, vidro ? 8 + 120 * Math.max(0, z - 0.55) : 20); }
      if (v > 0.05) for (let r = 4; r <= 15; r++) { const f = v * (1 - r / 16); for (const [dx, dy] of [[r, 0], [-r, 0], [0, r * 0.7]]) poe(S, Math.round(x0 + dx), Math.round(y0 + 3 + dy), 230 * f, 60 * f, 46 * f); }
    });
    const o = this.olhos;
    if (o && o.abre > 0.02) for (const s of [-1, 1]) for (let x = 0; x < 4; x++) { const alt = Math.round(2 * o.abre); for (let y = 0; y < alt; y++) { const X = Math.round(o.x + s * (o.larg ?? 7) + (s > 0 ? x : -x)), Y = Math.round(o.y - x * 0.5 + y); poe(S, X, Y, 255, 150 - 24 * x, 40); } }
    this.mul.context.putImageData(this.pM, 0, 0); this.mul.refresh(); this.som.context.putImageData(this.pS, 0, 0); this.som.refresh();
  }

  destroy(): void { for (const [i, t] of [[this.iMul, this.mul], [this.iSom, this.som]] as const) { const k = t.key; i.destroy(); if (this.cena.textures?.exists(k)) this.cena.textures.remove(k); } }
}
