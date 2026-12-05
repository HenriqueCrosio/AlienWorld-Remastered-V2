/**
 * THE SERPENT DIES AND SOMETHING ELSE COMES OUT (04/12, stage 5; him: *"Quando a serpente morre, ela simplesmente desce, quero preencher essa transição com mais efeitos de resíduo, fumaça, gases, assim fica uma transição
 * mais bem trabalhada. Até a chegada da enguia, que vai sair do buraco através desses efeitos novos, dando aquele susto"*). It was a slide of 0.9 s, an empty hole for a second, and the eel rising in plain sight. Now:
 *   agonia    she dies where she is: the body shakes, her wounds and the breach vent gas in the colour of each head, ash comes off her
 *   queda     she drops in THREE LURCHES, catching on the breach's rim at each one (dust, rubble, a burst of smoke); the smoke thickens until it hides the hole
 *   silencio  only the smoke, slow, over something that moves; the three lights, faint, inside it
 *   luzes     they converge; then the breach SUCKS the smoke in, and for an instant there is nothing
 *   irrompe   the blast throws it all back out, and she comes through it
 * The smoke is `NevoaPixel`, in two layers (behind her and over her). In the vacuum nothing rises by itself: the gas is blown out of the breach, slows down, swells and breaks up.
 */
import Phaser from 'phaser';
import { NevoaPixel, type LuzDaNevoa } from '../../fx/nevoaPixel';

type RGB = [number, number, number];
const TONS: RGB[] = [[7, 7, 11], [15, 15, 21], [26, 25, 33], [41, 39, 48], [62, 58, 67]];
const AREA = { x0: 136, y0: 18, w: 248, h: 198 };
export const CENA_FUSAO = { agonia: 0.55, silencio: 1.0, luzes: 0.8, suga: 0.5 } as const;
/** the lurches: how long each drop lasts, how much of the way it covers, how long she hangs after it */
const TRANCOS = [{ cai: 0.3, parte: 0.22, para: 0.26 }, { cai: 0.34, parte: 0.33, para: 0.2 }, { cai: 0.44, parte: 0.45, para: 0 }] as const;
export const QUEDA_S = TRANCOS.reduce((a, t) => a + t.cai + t.para, 0);

/** where she is in the fall at `t` s: the part of the way done (0…1), and how many lurches have already caught */
export function quedaEm(t: number): { k: number; batidas: number } {
  let k = 0, b = 0;
  for (const q of TRANCOS) {
    if (t < q.cai) return { k: k + q.parte * (t / q.cai) ** 2, batidas: b };
    k += q.parte; b++; t -= q.cai;
    if (t < q.para) return { k: k - 0.012 * Math.sin(Math.PI * Math.min(1, t / 0.12)), batidas: b }; // (she bounces a hair where she caught)
    t -= q.para;
  }
  return { k: 1, batidas: b };
}

const R = (a: number, b: number): number => a + Math.random() * (b - a);

export class CenaFusao {
  private readonly frente: NevoaPixel;
  private readonly tras: NevoaPixel;
  private readonly cx: number;
  private readonly crista: number;
  private readonly cores: readonly RGB[];
  private taxa = 0;
  private soma = 0;
  private clarao: LuzDaNevoa | null = null;
  private readonly luz3: LuzDaNevoa[];
  private t = 0;
  /** s of smoke still pouring out of the mouth after the burst */
  private banco = 0;

  constructor(scene: Phaser.Scene, cx: number, crista: number, coresHex: readonly number[]) {
    this.cx = cx; this.crista = crista;
    this.tras = new NevoaPixel(scene, AREA, 0.92, TONS);
    this.frente = new NevoaPixel(scene, AREA, 36.6, TONS);
    this.cores = coresHex.map((c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255] as RGB);
    this.luz3 = this.cores.map((cor, i) => ({ x: cx + (i - 1) * 46, y: crista + 12 + (i === 1 ? 14 : 0), raio: 34, cor: [cor[0] * 0.55, cor[1] * 0.55, cor[2] * 0.55] as RGB, forca: 0 }));
    for (const n of [this.tras, this.frente]) n.luzes.push(...this.luz3);
  }

  /** gas and ash out of her, from a wound at (x, y); `i` = whose colour */
  ferida(x: number, y: number, i: number): void {
    const a = R(-Math.PI * 0.95, -Math.PI * 0.05), v = R(40, 95);
    for (let k = 0; k < 2; k++) this.frente.solta(x + R(-4, 4), y + R(-4, 4), { vx: Math.cos(a) * v * R(0.6, 1.1), vy: Math.sin(a) * v * R(0.6, 1.1), r0: R(3, 5), r1: R(11, 17), vida: R(1.2, 2.1), dens: R(0.5, 0.75), arrasto: 2.1 });
    const c = this.cores[i % this.cores.length];
    for (let k = 0; k < 2; k++) { const b = a + R(-0.7, 0.7), w = R(20, 90); this.frente.cisco(x + R(-5, 5), y + R(-5, 5), Math.cos(b) * w, Math.sin(b) * w, R(0.8, 2.2), k ? [c[0] * 0.8, c[1] * 0.8, c[2] * 0.8] : [78, 74, 84], Math.random() < 0.25 ? 2 : 1); }
    const l = this.luz3[i % 3]; l.forca = Math.max(l.forca, 0.7);
  }

  /** she caught on the rim: the blow throws a bank of smoke out of the breach */
  batida(n: number): void {
    const q = 16 + n * 12;
    for (let i = 0; i < q; i++) { const lado = i % 2 ? 1 : -1, perto = R(0, 1); (i % 3 ? this.frente : this.tras).solta(this.cx + lado * R(8, 62), this.crista + R(0, 26), { vx: lado * R(10, 60) * (1 - perto * 0.5), vy: -R(30, 105), r0: R(6, 10), r1: R(16, 25), vida: R(1.8, 3.2), dens: R(0.55, 0.85), arrasto: 1.9 }); }
    for (let i = 0; i < 14; i++) { const a = R(-Math.PI, 0), w = R(40, 150); this.frente.cisco(this.cx + R(-60, 60), this.crista + R(-2, 8), Math.cos(a) * w, Math.sin(a) * w, R(0.6, 1.6), i % 3 ? [84, 80, 90] : [224, 150, 78], i % 4 ? 1 : 2); }
  }

  /** how much gas the breach blows (puffs per second) */
  vazao(porSegundo: number): void { this.taxa = porSegundo; }
  /** the three lights: 0…1 how far they are on the way to the centre, and how bright */
  luzes(k: number, forca: number): void {
    this.luz3.forEach((l, i) => { const e = k * k * (3 - 2 * k); l.x = this.cx + (i - 1) * 46 * (1 - e); l.y = this.crista + 12 + (i === 1 ? 14 : 0) * (1 - e) + 8 * e; l.raio = 34 + 16 * e; l.forca = forca * (0.8 + 0.35 * Math.sin(this.t * (7 + i * 1.7) + i * 2)); });
  }
  /** the breach pulls everything in */
  suga(liga: boolean): void { const s = liga ? { x: this.cx, y: this.crista + 24, forca: 900 } : null; this.frente.suga = s; this.tras.suga = s; if (liga) this.taxa = 0; }

  /** THE BURST: everything comes back out, with fire under it */
  irrompe(): void {
    this.suga(false); this.taxa = 0; for (const l of this.luz3) l.forca = 0;
    for (const n of [this.tras, this.frente]) { n.dissipa(0.25); }
    for (let i = 0; i < 150; i++) {
      const a = -Math.PI / 2 + R(-1, 1) * R(0.5, 1.75), v = R(70, 380) * (1 - 0.35 * Math.abs(a + Math.PI / 2) / 1.75);
      (i % 2 ? this.frente : this.tras).solta(this.cx + R(-46, 46), this.crista + R(2, 30), { vx: Math.cos(a) * v, vy: Math.sin(a) * v, r0: R(5, 11), r1: R(18, 32), vida: R(0.7, 2.0), dens: R(0.5, 0.9), arrasto: R(2.4, 3.6) });
    }
    // and a bank that stays at the mouth and keeps coming: she comes THROUGH it (her head shows ~0.6 s after the burst, at her own pace)
    for (let i = 0; i < 54; i++) this.frente.solta(this.cx + R(-62, 62), this.crista + R(2, 62), { vx: R(-22, 22), vy: -R(6, 44), r0: R(9, 13), r1: R(18, 27), vida: R(1.0, 2.1), dens: R(0.7, 1), arrasto: 1.4 });
    this.banco = 0.9;
    for (let i = 0; i < 110; i++) { const a = R(-Math.PI * 1.05, Math.PI * 0.05), w = R(60, 330), q = Math.random(); this.frente.cisco(this.cx + R(-50, 50), this.crista + R(-4, 20), Math.cos(a) * w, Math.sin(a) * w, R(0.5, 2.1), q < 0.4 ? [255, 190, 96] : q < 0.6 ? [232, 110, 52] : [70, 70, 82], q > 0.8 ? 2 : 1, 1.5); }
    this.clarao = { x: this.cx, y: this.crista - 4, raio: 150, cor: [255, 176, 104], forca: 1.7 };
    for (const n of [this.tras, this.frente]) n.luzes.push(this.clarao);
  }
  /** she is crossing it: the smoke over her opens */
  atravessa(x: number, y: number): void { this.frente.empurra(x, y, 34, 24); }

  update(dt: number): void {
    this.t += dt; this.soma += this.taxa * dt;
    if (this.banco > 0) { this.banco -= dt; if (Math.random() < dt * 42) this.frente.solta(this.cx + R(-58, 58), this.crista + R(14, 60), { vx: R(-18, 18), vy: -R(24, 70), r0: R(8, 12), r1: R(17, 25), vida: R(0.9, 1.7), dens: R(0.6, 0.9), arrasto: 1.4 }); }
    while (this.soma >= 1) {
      this.soma--; const frente = Math.random() < 0.62, x = this.cx + R(-1, 1) * R(20, 64);
      const baixo = Math.random() < 0.4;
      (frente ? this.frente : this.tras).solta(x, this.crista + (baixo ? R(30, 64) : R(4, 40)), { vx: (x - this.cx) * R(0.1, 0.5), vy: baixo ? -R(2, 20) : -R(22, 74), r0: R(7, 11), r1: R(18, 27), vida: R(2.2, 3.8), dens: R(0.5, 0.8), arrasto: 1.15 });
    }
    if (this.clarao) { this.clarao.forca *= Math.exp(-4.2 * dt); if (this.clarao.forca < 0.03) { for (const n of [this.tras, this.frente]) n.luzes.splice(n.luzes.indexOf(this.clarao), 1); this.clarao = null; } }
    else for (const l of this.luz3) l.forca *= Math.exp(-3 * dt);
    this.tras.update(dt); this.frente.update(dt);
  }
  get acabou(): boolean { return this.taxa === 0 && this.banco <= 0 && this.frente.vazia && this.tras.vazia; }
  destroy(): void { this.frente.destroy(); this.tras.destroy(); }
}
