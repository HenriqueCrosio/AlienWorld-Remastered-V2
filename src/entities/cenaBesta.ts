/**
 * THE GUARDIAN BURSTS AND THE LIGHTS GO OUT (04/12, stage 5; him: *"esse momento precisa ser preenchido com efeitos que mascarem essa transição que está, fazendo com que o jogador tenha a surpresa da revelação da besta
 * [...] as luzes se apagam e luzes no teto vermelhas [...] ficam rodando, depois acendem quando a besta já estiver na posição"*). The Beast used to appear 0.5 s after the burst, fully lit, where the shell had been. From the
 * burst (t = 0):
 *   0.1   the power fails, in three flickers; the shell's smoke fills that side of the arena
 *   0.46  dark — and the Beast ROARS in it (05/12, him: *"O urro da besta precisa vir na hora do apagao. Para mostrar que surgiu algo"*; it roared only when it was born, 1.7 s later)
 *   0.75  two eyes open in it, look, and close
 *   1.3   the beacons drop out of the ceiling and start to turn: the beam goes over the smoke and there is nothing there
 *   2.2   the Beast is there: black against the red. It roars, it leaps — seen only when a beam is behind it
 *   ~4.1  it lands on its place, and the lights come back ON it
 */
import type Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { LuzDeEmergencia } from '../fx/luzEmergencia';
import { NevoaPixel } from '../fx/nevoaPixel';
import { Som, type Laco } from '../som/Som';

export const CENA_BESTA = { nasce: 2200, urro: 0.46, olhos: 0.75, giroflex: 1.3 } as const;
const TONS = [[12, 5, 8], [24, 11, 14], [42, 21, 23], [66, 37, 34], [94, 60, 50]] as const;
const R = (a: number, b: number): number => a + Math.random() * (b - a);
/** the power failing and coming back: [at (s), darkness] */
const CAI: readonly [number, number][] = [[0.1, 0.75], [0.17, 0.2], [0.26, 0.9], [0.33, 0.35], [0.46, 1]];
const VOLTA: readonly [number, number][] = [[0, 0.25], [0.07, 0.9], [0.15, 0.1], [0.24, 0.65], [0.3, 0.05], [0.42, 0.3], [0.5, 0]];
const naEscada = (e: readonly [number, number][], t: number, antes: number): number => { let v = antes; for (const [q, k] of e) if (t >= q) v = k; return v; };

export class CenaBesta {
  readonly luz: LuzDeEmergencia;
  private readonly nevoa: NevoaPixel;
  private t = 0;
  private voltou: number | null = null;
  private giro: Laco | null = null;
  private soou = { urro: false, olhos: false, giroflex: false };

  constructor(private readonly scene: Phaser.Scene, private readonly x: number, private readonly y: number) {
    this.luz = new LuzDeEmergencia(scene, [64, 192, 320], 35, 96.5);
    this.nevoa = new NevoaPixel(scene, { x0: 118, y0: 24, w: GAME_WIDTH - 118, h: 170 }, 53.5, TONS);
    // (air and heat in here: the smoke goes up and hangs under the ceiling)
    for (let i = 0; i < 130; i++) { const a = R(0, Math.PI * 2), v = R(20, 190); this.nevoa.solta(x + R(-44, 44), y + R(-36, 40), { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.75 - R(4, 26), r0: R(8, 13), r1: R(20, 34), vida: R(1.3, 3.1), dens: R(0.5, 0.85), arrasto: R(1.8, 3) }); }
    for (let i = 0; i < 90; i++) { const a = R(0, Math.PI * 2), v = R(40, 230); this.nevoa.cisco(x + R(-30, 30), y + R(-30, 30), Math.cos(a) * v, Math.sin(a) * v - 20, R(0.7, 2.6), i % 3 ? [92, 60, 50] : [255, 150, 70], i % 5 ? 1 : 2, 1.6); }
    this.nevoa.luzes.push({ x, y, raio: 110, cor: [255, 120, 50], forca: 1.3 });
    Som.tocar('besta.troca.apaga', { x: GAME_WIDTH / 2 });
  }

  /** the Beast is on its place: the lights come back */
  acende(): void {
    if (this.voltou !== null) return;
    this.voltou = this.t;
    Som.tocar('besta.troca.acende', { x: GAME_WIDTH / 2 });
    this.giro?.parar(500); this.giro = null;
    this.nevoa.dissipa(1.1);
  }
  get escuro(): boolean { return this.voltou === null; }
  get acabou(): boolean { return this.voltou !== null && this.t - this.voltou > 2.2 && this.nevoa.vazia; }

  update(dt: number, nave: { x: number; y: number }): void {
    this.t += dt;
    const L = this.luz, t = this.t;
    L.nave = nave;
    for (const l of this.nevoa.luzes) l.forca *= Math.exp(-2.6 * dt);
    if (this.voltou === null) {
      L.escuro = naEscada(CAI, t, 0);
      // the lights are out: something is in here, and it lets you know
      if (t >= CENA_BESTA.urro && !this.soou.urro) { this.soou.urro = true; Som.tocar('predador.urro', { x: this.x }); this.scene.cameras.main.shake(520, 0.008); }
      const u = t - CENA_BESTA.olhos;
      // two eyes in the dark, where the shell was: they open, blink, look at the ship, and shut
      if (u > 0 && u < 1.15) { if (!this.soou.olhos) { this.soou.olhos = true; Som.tocar('besta.troca.osso', { x: this.x }); } const abre = u < 0.12 ? u / 0.12 : u > 0.46 && u < 0.56 ? 0 : u > 1.02 ? Math.max(0, 1 - (u - 1.02) / 0.1) : 1; L.olhos = { x: this.x - 14 - (u > 0.56 ? 3 : 0), y: this.y - 22, abre }; } else L.olhos = null;
      if (t > CENA_BESTA.giroflex) {
        if (!this.soou.giroflex) { this.soou.giroflex = true; Som.tocar('besta.troca.sirene', { x: GAME_WIDTH / 2 }); Som.tocar('besta.troca.passos', { x: this.x }); this.giro = Som.laco('besta.troca.giro'); }
        const k = t - CENA_BESTA.giroflex; L.desce = Math.min(1, k / 0.22); L.forca = k < 0.2 ? 0 : k < 0.34 ? 0.5 : k < 0.42 ? 0.1 : Math.min(1, 0.4 + (k - 0.42) * 2);
      }
    } else {
      const k = t - this.voltou; L.escuro = naEscada(VOLTA, k, 1); L.olhos = null; L.forca = Math.max(0, 1 - k / 0.9); L.desce = Math.max(0, Math.min(1, 1 - (k - 1.1) / 0.4));
    }
    this.nevoa.update(dt); L.update(dt);
  }

  destroy(): void { this.giro?.parar(150); this.giro = null; this.luz.destroy(); this.nevoa.destroy(); }
}
