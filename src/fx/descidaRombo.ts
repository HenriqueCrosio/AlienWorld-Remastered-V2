/**
 * THE WAY DOWN (05/12, stage 5's 4th round; him: *"Depois que a enguia morre, o buraco fica lá, logo depois da morte, quero que apareça uma seta grande no buraco, que vai indicar para o jogador descer lá, assim a
 * fase termina e aparece a cutscene de dentro do hangar. Coisa simples, mas para dar proposito tambem."*). The eel died in her breach and the hole stays open: it is the way into the Leviathan. A big arrow over it,
 * baked in pixels at the native resolution (never vector), bobbing, with chevrons running down into the dark. When the ship dips into the hole the stage ends: the controls are taken, the ship sinks into it
 * behind its lip, smaller and darker, and the screen goes black for the hangar's cutscene.
 */
import Phaser from 'phaser';

export const DESCIDA = {
  /** the arrow: its tip this far over the crest (px), its bob (px, rad/s) */
  ponta: 12, balanco: 3, ritmo: 4.2,
  /** the hole's mouth: the ship's centre this close to the breach's middle (px), and under the crest by this much, is in */
  meia: 34, funda: 4,
  /** the sinking (ms), how deep and how small it ends, and the black that follows it (ms) */
  afundaMs: 950, profundo: 34, escala: 0.42, pretoMs: 380,
} as const;

const SETA = [
  '........###########........',
  '........#ooooooooo#........',
  '........#owwwwwwwo#........',
  '........#owwwwwwwo#........',
  '........#owwwwwwwo#........',
  '........#owwwwwwwo#........',
  '........#owwwwwwwo#........',
  '........#owwwwwwwo#........',
  '........#owwwwwwwo#........',
  '........#owwwwwwwo#........',
  '........#owwwwwwwo#........',
  '........#owwwwwwwo#........',
  '........#owwwwwwwo#........',
  '........#owwwwwwwo#........',
  '........#owwwwwwwo#........',
  '........#owwwwwwwo#........',
  '#########owwwwwwwo#########',
  '#oooooooowwwwwwwwwoooooooo#',
  '.#owwwwwwwwwwwwwwwwwwwwwo#.',
  '..#owwwwwwwwwwwwwwwwwwwo#..',
  '...#owwwwwwwwwwwwwwwwwo#...',
  '....#owwwwwwwwwwwwwwwo#....',
  '.....#owwwwwwwwwwwwwo#.....',
  '......#owwwwwwwwwwwo#......',
  '.......#owwwwwwwwwo#.......',
  '........#owwwwwwwo#........',
  '.........#owwwwwo#.........',
  '..........#owwwo#..........',
  '...........#owo#...........',
  '............#o#............',
  '.............#.............',
];
const CHEVRON = ['#.......#', 'o#.....#o', '.o#...#o.', '..o#.#o..', '...o#o...', '....o....'];
const COR: Record<string, string> = { '#': '#0a1a22', o: '#3ee0f0', w: '#dffaff' };

function assar(scene: Phaser.Scene, chave: string, desenho: readonly string[]): void {
  if (scene.textures.exists(chave)) return;
  const h = desenho.length, w = desenho[0].length, t = scene.textures.createCanvas(chave, w, h);
  if (!t) return;
  const c = t.getContext();
  desenho.forEach((linha, y) => [...linha].forEach((k, x) => { if (COR[k]) { c.fillStyle = COR[k]; c.fillRect(x, y, 1, 1); } }));
  t.refresh();
}

export class DescidaRombo {
  private readonly seta: Phaser.GameObjects.Image;
  private readonly chevrons: Phaser.GameObjects.Image[] = [];
  private t = 0;
  private entrou = false;

  /** `x` = the breach's middle, `crista` = the hull's top; `labio` = its lip (the ship sinks behind it), handed over by the boss */
  constructor(private readonly scene: Phaser.Scene, private readonly x: number, private readonly crista: number, private readonly labio: Phaser.GameObjects.Image | null) {
    assar(scene, 'setaDoRombo', SETA);
    assar(scene, 'chevronDoRombo', CHEVRON);
    this.seta = scene.add.image(x, crista - DESCIDA.ponta, 'setaDoRombo').setOrigin(0.5, 1).setDepth(40).setAlpha(0);
    for (let i = 0; i < 3; i++) this.chevrons.push(scene.add.image(x, crista, 'chevronDoRombo').setDepth(0.96).setAlpha(0));
    scene.tweens.add({ targets: this.seta, alpha: 1, duration: 260 });
  }

  /** each frame while it waits: true on the frame the ship goes in */
  update(dt: number, nave: { x: number; y: number }): boolean {
    if (this.entrou) return false;
    this.t += dt;
    const b = Math.sin(this.t * DESCIDA.ritmo);
    this.seta.y = this.crista - DESCIDA.ponta + b * DESCIDA.balanco;
    this.seta.setScale(1 + 0.04 * b);
    this.chevrons.forEach((c, i) => {
      const u = (this.t * 0.9 + i / 3) % 1;
      c.setPosition(this.x, this.crista - 6 + u * 30).setAlpha((1 - u) * 0.85 * Math.min(1, this.t / 0.5));
    });
    if (Math.abs(nave.x - this.x) < DESCIDA.meia && nave.y > this.crista + DESCIDA.funda) {
      this.entrou = true;
      return true;
    }
    return false;
  }

  /** the ship sinks into the hole behind the lip; `fim` when it is gone and the screen is black */
  afundar(nave: Phaser.GameObjects.Sprite, fim: () => void): void {
    const s = this.scene;
    s.tweens.add({ targets: [this.seta, ...this.chevrons], alpha: 0, duration: 200 });
    nave.setDepth(this.labio ? this.labio.depth - 0.005 : 0.96);
    const escuro = { k: 0 };
    s.tweens.add({ targets: nave, x: this.x, y: this.crista + DESCIDA.profundo, scale: DESCIDA.escala, angle: 62, duration: DESCIDA.afundaMs, ease: 'Quad.easeIn' });
    s.tweens.add({
      targets: escuro, k: 1, duration: DESCIDA.afundaMs, ease: 'Quad.easeIn',
      onUpdate: () => { const v = Math.round(255 - 190 * escuro.k); nave.setTint(Phaser.Display.Color.GetColor(v, v, Math.min(255, v + 12))); },
    });
    const preto = s.add.rectangle(0, 0, s.scale.width, s.scale.height, 0x000000).setOrigin(0, 0).setDepth(98).setAlpha(0).setName('pretoDoRombo');
    s.tweens.add({ targets: preto, alpha: 1, delay: DESCIDA.afundaMs - DESCIDA.pretoMs * 0.5, duration: DESCIDA.pretoMs, onComplete: () => s.time.delayedCall(250, fim) });
  }

  destroy(): void {
    this.seta.destroy();
    for (const c of this.chevrons) c.destroy();
    this.labio?.destroy();
  }
}
