/**
 * THE EEL'S CANVASES in Phaser (plan `2026-11-08-enguia-instalacao.md`, decision 4): `cima` (her, what lies on her —
 * over the ship), `labio` (30/11: the breach lip and what lies on it — the HULL, under the ship, over `luz`), `luz` (the
 * pixelfx light that falls on nothing, ADDED with (ONE, ONE) — over `baixo`, under the ship and under her) and `baixo`
 * (the rest, under the ship). Each step only the box the worker drew (and cleared) is put back into the canvases.
 */
import Phaser from 'phaser';
import { aditivoPuro } from '../aditivo';
import { HAB } from '../numerosHab';

const W = 384, H = 216;
/** the light between `baixo` (0.9) and the ship (1) */
const PROF_LUZ = 0.95;
/**
 * HER COPY OF THE LIP (with what lies on it: the scrape's smoke and sparks, the pipes' fire) — OVER the Serpent's own
 * plate sprite (`serpenteRomboLabio`, `HAB.profundidade.labio`) and its skills' lip canvas (+0.005), under the ship.
 * ⚠️ 30/11 (2), him: *"o efeito do raspar da borda quando a enguia entra no buraco desaparecesse ou ficasse atrás da
 * placa … na fase do cano que joga lava, a placa ficou na frente"*: at the SAME depth as the plate sprite, the plate
 * (later in the display list) was drawn over her copy and hid all of it. Before 30/11 her copy lived in `cima` (36), over
 * the plate (35): this is that order again, under the ship.
 */
const PROF_LABIO = HAB.profundidade.labio + 0.008;

export class CamadaEnguia {
  private readonly scene: Phaser.Scene;
  private readonly tex: Phaser.Textures.CanvasTexture[] = [];
  private readonly img: Phaser.GameObjects.Image[] = [];
  private static readonly CHAVES = ['enguiaCima', 'enguiaLabio', 'enguiaLuz', 'enguiaBaixo'] as const;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const prof = [HAB.profundidade.cima, PROF_LABIO, PROF_LUZ, HAB.profundidade.baixo];
    CamadaEnguia.CHAVES.forEach((k, i) => {
      if (scene.textures.exists(k)) scene.textures.remove(k);
      const t = scene.textures.createCanvas(k, W, H) as Phaser.Textures.CanvasTexture;
      this.tex.push(t);
      const im = scene.add.image(0, 0, k).setOrigin(0, 0).setDepth(prof[i]).setScrollFactor(0);
      if (k === 'enguiaLuz') im.setBlendMode(aditivoPuro(scene));
      this.img.push(im);
    });
  }

  /** the drawn box of each canvas (cropped RGBA, straight alpha) */
  recebe(caixa: { x0: number; y0: number; x1: number; y1: number }, cima: Uint8ClampedArray, labio: Uint8ClampedArray, luz: Uint8ClampedArray, baixo: Uint8ClampedArray): void {
    if (caixa.x1 < caixa.x0) return;
    const w = caixa.x1 - caixa.x0 + 1, h = caixa.y1 - caixa.y0 + 1;
    [cima, labio, luz, baixo].forEach((buf, i) => {
      if (buf.length !== w * h * 4) return;
      const t = this.tex[i];
      t.context.putImageData(new ImageData(buf as Uint8ClampedArray<ArrayBuffer>, w, h), caixa.x0, caixa.y0);
      t.refresh();
    });
  }

  mostra(v: boolean): void {
    for (const i of this.img) i.setVisible(v);
  }

  destroy(): void {
    for (const i of this.img) i.destroy();
    for (const k of CamadaEnguia.CHAVES) if (this.scene.textures.exists(k)) this.scene.textures.remove(k);
  }
}
