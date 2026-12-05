/**
 * SMOKE IN PIXELS (04/12, stage 5; him, on the serpent's death: *"quero preencher essa transição com mais efeitos de resíduo, fumaça, gases [...] dando aquele susto quando a enguia colossal sair do buraco"*, and the same
 * for the Guardian and the Beast). Discs that fade leave rings (his *"aro transparente"*), and particles tinted by the engine read as stickers. Here the puffs are only DENSITY, summed at the native resolution 30 times a
 * second; what is drawn is the density itself, in the few tones of its place: a thick body with its own relief, lit by the lights put inside it, whose edges break in dither — never a transparent rim.
 * The gas follows the place's physics by what the caller gives it: thrown, slowed by `arrasto`, swelling, breaking up. `suga` pulls everything to a point; `empurra` opens the way to something that crosses it.
 */
import Phaser from 'phaser';

type RGB = readonly [number, number, number];
export interface LuzDaNevoa { x: number; y: number; raio: number; cor: RGB; forca: number }
interface Tufo { x: number; y: number; vx: number; vy: number; r0: number; r1: number; idade: number; vida: number; dens: number; arrasto: number }
interface Cisco { x: number; y: number; vx: number; vy: number; idade: number; vida: number; cor: RGB; tam: number; arrasto: number }
export interface OpcTufo { vx?: number; vy?: number; r0?: number; r1?: number; vida?: number; dens?: number; arrasto?: number }

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const PASSO = 1 / 30;
/** a tile of smooth noise (two octaves), 128 × 128, 0…1 — one for every smoke */
let ladrilho: Float32Array | null = null;
function ruido(): Float32Array {
  if (ladrilho) return ladrilho;
  const N = 128, t = new Float32Array(N * N), h = (a: number, b: number, s: number): number => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  for (const [cel, peso, s] of [[16, 0.62, 1], [8, 0.38, 2]] as const) {
    const m = N / cel;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = Math.floor(x / cel), j = Math.floor(y / cel), u0 = (x % cel) / cel, v0 = (y % cel) / cel, u = u0 * u0 * (3 - 2 * u0), v = v0 * v0 * (3 - 2 * v0), a = h(i, j, s), b = h((i + 1) % m, j, s), c = h(i, (j + 1) % m, s), d = h((i + 1) % m, (j + 1) % m, s);
      t[y * N + x] += peso * (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v);
    }
  }
  return (ladrilho = t);
}

export class NevoaPixel {
  readonly luzes: LuzDaNevoa[] = [];
  /** everything is pulled here (px/s²), until it is set to null again */
  suga: { x: number; y: number; forca: number } | null = null;
  private readonly tufos: Tufo[] = [];
  private readonly ciscos: Cisco[] = [];
  private readonly tex: Phaser.Textures.CanvasTexture;
  private readonly img: Phaser.GameObjects.Image;
  private readonly pix: ImageData;
  private readonly u32: Uint32Array;
  private readonly dens: Float32Array;
  private relogio = 0;
  private t = 0;
  private suja = false;
  private static n = 0;
  private readonly cena: Phaser.Scene;
  private readonly area: { x0: number; y0: number; w: number; h: number };
  private readonly tons: readonly RGB[];

  /** `tons`: from the deepest to the brightest (5 or so) */
  constructor(cena: Phaser.Scene, area: { x0: number; y0: number; w: number; h: number }, depth: number, tons: readonly RGB[]) {
    this.cena = cena; this.area = area; this.tons = tons;
    const chave = `nevoa-pixel-${NevoaPixel.n++}`;
    this.tex = cena.textures.createCanvas(chave, area.w, area.h) as Phaser.Textures.CanvasTexture;
    this.img = cena.add.image(area.x0, area.y0, chave).setOrigin(0, 0).setDepth(depth).setName('nevoaPixel');
    this.pix = new ImageData(area.w, area.h);
    this.u32 = new Uint32Array(this.pix.data.buffer);
    this.dens = new Float32Array(area.w * area.h);
  }

  solta(x: number, y: number, o: OpcTufo = {}): void {
    if (this.tufos.length > 420) this.tufos.shift();
    const r0 = o.r0 ?? 7;
    this.tufos.push({ x, y, vx: o.vx ?? 0, vy: o.vy ?? 0, r0, r1: o.r1 ?? r0 * 2, idade: 0, vida: o.vida ?? 2, dens: o.dens ?? 0.6, arrasto: o.arrasto ?? 1.6 });
  }
  /** a speck of what burned: ash, an ember, a chip of the body */
  cisco(x: number, y: number, vx: number, vy: number, vida: number, cor: RGB, tam = 1, arrasto = 0.9): void {
    if (this.ciscos.length > 260) this.ciscos.shift();
    this.ciscos.push({ x, y, vx, vy, idade: 0, vida, cor, tam, arrasto });
  }
  /** something crosses it: what is within `r` is thrown away from (x, y) */
  empurra(x: number, y: number, r: number, vel: number): void {
    for (const p of this.tufos) { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1; if (d < r) { const k = (1 - d / r) * vel; p.vx += (dx / d) * k; p.vy += (dy / d) * k; } }
  }
  /** what is there goes now, in `s` seconds */
  dissipa(s: number): void { for (const p of this.tufos) if (p.vida - p.idade > s) { const k = p.idade / p.vida; p.vida = s / Math.max(0.05, 1 - k); p.idade = p.vida - s; } }
  limpa(): void { this.tufos.length = this.ciscos.length = this.luzes.length = 0; this.suga = null; }
  get vazia(): boolean { return this.tufos.length === 0 && this.ciscos.length === 0; }
  get quantos(): number { return this.tufos.length; }
  profundidade(d: number): void { this.img.setDepth(d); }

  update(dt: number): void {
    this.relogio += Math.min(dt, 0.1);
    let andou = false;
    while (this.relogio >= PASSO) { this.relogio -= PASSO; this.anda(PASSO); andou = true; }
    if (andou) this.desenha();
  }

  private anda(dt: number): void {
    this.t += dt;
    const s = this.suga;
    for (let i = this.tufos.length - 1; i >= 0; i--) {
      const p = this.tufos[i]; p.idade += dt;
      if (s) { const dx = s.x - p.x, dy = s.y - p.y, d = Math.hypot(dx, dy) || 1; p.vx += (dx / d) * s.forca * dt; p.vy += (dy / d) * s.forca * dt; if (d < 9) p.idade += dt * 6; }
      const a = Math.exp(-(s ? 0.6 : p.arrasto) * dt); p.vx *= a; p.vy *= a; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.idade >= p.vida) this.tufos.splice(i, 1);
    }
    for (let i = this.ciscos.length - 1; i >= 0; i--) {
      const p = this.ciscos[i]; p.idade += dt;
      if (s) { const dx = s.x - p.x, dy = s.y - p.y, d = Math.hypot(dx, dy) || 1; p.vx += (dx / d) * s.forca * 1.3 * dt; p.vy += (dy / d) * s.forca * 1.3 * dt; if (d < 8) p.idade = p.vida; }
      const a = Math.exp(-p.arrasto * dt); p.vx *= a; p.vy *= a; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.idade >= p.vida) this.ciscos.splice(i, 1);
    }
  }

  private desenha(): void {
    if (this.vazia && !this.suja) return;
    const { x0, y0, w, h } = this.area, D = this.dens, U = this.u32, N = ruido(), T = this.tons, nT = T.length;
    D.fill(0); U.fill(0);
    let xa = w, xb = -1, ya = h, yb = -1;
    for (const p of this.tufos) {
      const k = p.idade / p.vida, r = p.r0 + (p.r1 - p.r0) * (1 - (1 - k) ** 2), fim = k < 0.3 ? 1 : 1 - (k - 0.3) / 0.7, d = p.dens * Math.min(1, k / 0.06 + 0.25) * fim * fim * (3 - 2 * fim), cx = p.x - x0, cy = p.y - y0, r2 = r * r, X0 = Math.max(0, Math.floor(cx - r)), X1 = Math.min(w - 1, Math.ceil(cx + r)), Y0 = Math.max(0, Math.floor(cy - r)), Y1 = Math.min(h - 1, Math.ceil(cy + r));
      if (X0 > X1 || Y0 > Y1 || d <= 0) continue;
      if (X0 < xa) xa = X0; if (X1 > xb) xb = X1; if (Y0 < ya) ya = Y0; if (Y1 > yb) yb = Y1;
      for (let y = Y0; y <= Y1; y++) { const dy2 = (y + 0.5 - cy) ** 2; let i = y * w + X0; for (let x = X0; x <= X1; x++, i++) { const q = 1 - ((x + 0.5 - cx) ** 2 + dy2) / r2; if (q > 0) D[i] += d * q * q; } }
    }
    const a1 = Math.floor(this.t * 5), a2 = Math.floor(this.t * 8), L = this.luzes;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * w + x; if (D[i] < 0.2) continue;
      const n = N[((y + a2) & 127) * 128 + ((x + a1) & 127)], m = N[((y * 2 - a1) & 127) * 128 + ((x * 2 + a2 + 40) & 127)], fino = Math.max(0, 1 - D[i] / 1.35), d = D[i] * (0.5 + 0.62 * n + 0.36 * m) * (1 - fino * 0.9 * (1 - Math.min(1, Math.max(0, (m * 0.65 + n * 0.35 - 0.36) * 3.2)))), b = BAYER[((y & 3) << 2) | (x & 3)];
      if (d < 0.3 || (d < 0.38 && (d - 0.3) / 0.08 < b)) continue; // (what is thin breaks in CLUMPS, by the noise: spread dither over it was a grid of dots)
      // its relief: the side that faces the light (up and to the left) is where it gets thinner that way
      const k = y >= ya + 4 && x >= xa + 3 ? D[i - 4 * w - 3] : 0, v = 0.36 + 0.62 * Math.max(-0.4, Math.min(0.6, D[i] - k)) + (n - 0.5) * 0.7 - 0.06 * Math.min(2.5, d), q = Math.max(0, Math.min(nT - 1, Math.floor(v * nT + b - 0.5))), c = T[q];
      let R = c[0], G = c[1], B = c[2];
      for (const l of L) { const dx = x + x0 - l.x, dy = y + y0 - l.y, z = 1 - Math.sqrt(dx * dx + dy * dy) / l.raio; if (z <= 0) continue; const f = Math.floor(Math.min(1, z * z * l.forca * (0.65 + 0.7 * n)) * 5 + b) / 5; R += l.cor[0] * f; G += l.cor[1] * f; B += l.cor[2] * f; }
      U[i] = (255 << 24) | (Math.min(255, B) << 16) | (Math.min(255, G) << 8) | Math.min(255, R);
    }
    for (const p of this.ciscos) {
      const k = p.idade / p.vida, x = Math.round(p.x - x0), y = Math.round(p.y - y0); if (k > 0.75 && ((Math.floor(this.t * 30) + x) & 1)) continue;
      for (let j = 0; j < p.tam; j++) for (let o = 0; o < p.tam; o++) { const X = x + o, Y = y + j; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const e = 1 - 0.55 * k; U[Y * w + X] = (255 << 24) | ((p.cor[2] * e) << 16) | ((p.cor[1] * e) << 8) | (p.cor[0] * e); }
    }
    this.tex.context.putImageData(this.pix, 0, 0); this.tex.refresh(); this.suja = !this.vazia;
  }

  destroy(): void { const k = this.tex.key; this.img.destroy(); if (this.cena.textures?.exists(k)) this.cena.textures.remove(k); }
}
