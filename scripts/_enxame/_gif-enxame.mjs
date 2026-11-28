// THE DRONE SWARM, three shapes (rebalancing stage 3, 28/11 — him: "quero que ele tome boa parte da tela, um verdadeiro
// enxame… o jogador precisará 'abrir caminho' entre eles"). A PROTOTYPE IN THE SCRIPT ONLY: nothing in `src` changes.
// The F2 clean (script off, no hazards), the median dev hand (`src/dev/maos.ts`), the ship firing all the time, parked
// at the left and drifting slowly up and down. The ship is untouchable, but every drone that touches it is COUNTED
// (the blows it would have taken). Same clock as `_gif-cartas.mjs`: frozen, stepped by hand 1/60 s, a photo every 3
// steps (20 fps), real speed.
//   node scripts/_enxame/_gif-enxame.mjs <out.gif> [cortina,nuvem,filas] [seconds] [mao]   (npm run dev running)
import { chromium } from 'playwright';
import sharp from 'sharp';

const [OUT, FORMAS = 'cortina,nuvem,filas', SEG = '7', MAO = 'mediana', PORTA = '5173'] = process.argv.slice(2);
const MAOS = {
  nenhuma: [],
  // = src/dev/maos.ts 'mediana' (Duplo, Cadência ×2, Casco, Incendiário, DEF_005, Propulsores)
  mediana: ['WPN_001', 'WPN_004', 'WPN_004', 'DEF_001', 'EFF_004', 'DEF_005', 'MOV_001'],
};
const X_NASCE = 400; // the game's own wave spawn (`GAME_WIDTH + 16`); the drone flies at 70 px/s
const Y0 = 22, Y1 = 186;

// Each shape = a list of [t (s), y] births at the right edge. A seeded random keeps the three panels reproducible.
function rnd(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const FORMACOES = {
  // a CURTAIN: 7 rows covering the height, 3 columns deep, glued (26 px apart = 0.37 s at 70 px/s)
  cortina: {
    nome: 'CORTINA — 21 drones: um bloco de 7 alturas × 3 de fundo, colado',
    nascer: () => {
      const r = rnd(1);
      const out = [];
      for (let c = 0; c < 3; c++) for (let i = 0; i < 7; i++) out.push([c * 0.37, Y0 + 6 + i * 26 + (r() - 0.5) * 4]);
      return out;
    },
  },
  // a CLOUD: 22 drones scattered over the height in 2 s, never closer than 18 px
  nuvem: {
    nome: 'NUVEM — 22 drones espalhados pela altura em 2 s, densidade irregular',
    nascer: () => {
      const r = rnd(7);
      const out = [];
      let tentativas = 0;
      while (out.length < 22 && tentativas++ < 5000) {
        const t = r() * 2, y = Y0 + r() * (Y1 - Y0);
        if (out.every(([t2, y2]) => Math.hypot((t - t2) * 70, y - y2) >= 18)) out.push([t, y]);
      }
      return out.sort((a, b) => a[0] - b[0]);
    },
  },
  // PARALLEL ROWS: today's wave (a glued row at one height) ×5, staggered
  filas: {
    nome: 'FILAS — 25 drones: 5 filas coladas de hoje (5 cada, 0,25 s), em 5 alturas',
    nascer: () => {
      const alturas = [34, 66, 98, 130, 162];
      const atraso = [0, 0.5, 0.15, 0.65, 0.3];
      const out = [];
      alturas.forEach((y, k) => { for (let i = 0; i < 5; i++) out.push([atraso[k] + i * 0.25, y]); });
      return out.sort((a, b) => a[0] - b[0]);
    },
  },
};

const formas = FORMAS.split(',').map((f) => {
  if (!FORMACOES[f]) throw new Error(`forma desconhecida: ${f}`);
  return FORMACOES[f];
});
const QUADRO = 1000 / 60;
const POR_FOTO = 3;
const ZOOM = Number(process.env.GIF_ZOOM ?? 2);
const ROTULO = ZOOM >= 2 ? 26 : 16;
const FONTE = ZOOM >= 2 ? 15 : 9;

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${PORTA}/`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);

async function gravar(forma) {
  await page.evaluate(() => {
    const g = window.__game;
    g.loop.wake();
    g.scene.getScenes(true).forEach((s) => s.scene.stop());
    const velha = g.scene.getScene('Game');
    if (velha) velha.cartas = undefined;
  });
  await page.waitForFunction(() => !window.__game.scene.isActive('Game'));
  await page.evaluate(() => {
    const g = window.__game;
    g.registry.set('cartas', []);
    g.registry.set('cartasCheckpoint', {});
    g.scene.start('Game', { stage: 2, ship: 'humana', handling: 'diegetico' });
  });
  await page.waitForFunction(() => window.__game.scene.isActive('Game') && window.__game.scene.getScene('Game').cartas);
  await page.waitForTimeout(600);
  await page.evaluate(({ cartas }) => {
    const s = window.__game.scene.getScene('Game');
    s.director.update = () => [];
    s.enemies.enemies.clear(true, true);
    s.spawnHazards = () => {};
    s.debris.hazards.clear(true, true);
    // untouchable, but every drone that touches the ship is counted once
    window.__toques = new Set();
    s.damageShip = (_a, _b, causa, quem) => { if (causa === 'inimigo' && quem) window.__toques.add(quem); };
    s.invulnerableUntil = 0;
    for (const id of cartas) s.cartas.aplicar(id);
    s.tweens.killTweensOf([s.banner, s.bannerFaixa]);
    s.banner.setAlpha(0);
    s.bannerFaixa.setAlpha(0);
    let a = 20261128;
    Math.random = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const g = window.__game;
    g.loop.sleep();
    window.__passo = { t: g.loop.now, seg: 0 };
    // the tweens' clock follows the stepped clock (memory avaliar-skill-por-gif, 18/10)
    const base = Date.now();
    const t0 = window.__passo.t;
    Date.now = () => base + (window.__passo.t - t0);
  }, { cartas: MAOS[MAO] });

  const nascer = forma.nascer();
  const geo = await page.evaluate(() => {
    const c = window.__game.canvas.getBoundingClientRect();
    return { k: c.width / 384, left: c.left, top: c.top };
  });
  const passo = (n) => page.evaluate(({ n, QUADRO, X_NASCE, fila }) => {
    const g = window.__game;
    const s = g.scene.getScene('Game');
    window.__fila ??= fila.slice();
    for (let i = 0; i < n; i++) {
      window.__passo.t += QUADRO;
      window.__passo.seg += QUADRO / 1000;
      while (window.__fila.length && window.__fila[0][0] <= window.__passo.seg) {
        const [, y] = window.__fila.shift();
        s.enemies.spawn('drone', y, X_NASCE);
      }
      // the ship: parked at the left, drifting slowly up and down (a player looking for the gap)
      const yNave = 104 + Math.sin(window.__passo.seg * 0.9) * 34;
      s.ship.setPosition(70, yNave);
      s.ship.body.setVelocity(0, 0);
      g.step(window.__passo.t, QUADRO);
    }
  }, { n, QUADRO, X_NASCE, fila: nascer });
  await page.evaluate(() => { window.__fila = null; });

  await page.keyboard.down('Space');
  const quadros = [];
  const total = Math.round((Number(SEG) * 60) / POR_FOTO);
  let maxVivos = 0;
  for (let i = 0; i < total; i++) {
    await passo(POR_FOTO);
    const vivos = await page.evaluate(() => window.__game.scene.getScene('Game').enemies.enemies.getChildren().filter((e) => e.active).length);
    maxVivos = Math.max(maxVivos, vivos);
    const foto = await page.screenshot({ clip: { x: geo.left, y: geo.top, width: 384 * geo.k, height: 216 * geo.k } });
    quadros.push(await sharp(foto).resize(384 * ZOOM, 216 * ZOOM, { kernel: 'nearest' }).png().toBuffer());
  }
  await page.keyboard.up('Space');
  const fim = await page.evaluate(() => ({
    toques: window.__toques.size,
    vivos: window.__game.scene.getScene('Game').enemies.enemies.getChildren().filter((e) => e.active).length,
  }));
  console.log(`${forma.nome}: ${nascer.length} drones · no máximo ${maxVivos} vivos na tela · ${fim.toques} encostaram na nave`);
  return quadros;
}

const porPainel = [];
for (const f of formas) porPainel.push(await gravar(f));
await browser.close();

const W = 384 * ZOOM, Hp = 216 * ZOOM;
const rotulos = await Promise.all(formas.map((f) => sharp(Buffer.from(
  `<svg width="${W}" height="${ROTULO}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#0b0d14"/><text x="6" y="${ROTULO - (ZOOM >= 2 ? 7 : 4)}" font-family="Consolas, monospace" font-size="${FONTE}" fill="#ffb040">${f.nome}</text></svg>`,
)).png().toBuffer()));
const H = formas.length * (Hp + ROTULO);
const n = Math.min(...porPainel.map((q) => q.length));
const quadros = [];
for (let i = 0; i < n; i++) {
  const comp = [];
  porPainel.forEach((q, k) => {
    comp.push({ input: rotulos[k], left: 0, top: k * (Hp + ROTULO) });
    comp.push({ input: q[i], left: 0, top: k * (Hp + ROTULO) + ROTULO });
  });
  quadros.push(await sharp({ create: { width: W, height: H, channels: 4, background: '#0b0d14' } }).composite(comp).png().toBuffer());
}
await sharp(quadros, { join: { animated: true } })
  .gif({ delay: Array(quadros.length).fill(Math.round(QUADRO * POR_FOTO)), loop: 0 })
  .toFile(OUT);
console.log(OUT, quadros.length, 'quadros ×', formas.length, 'painéis');
