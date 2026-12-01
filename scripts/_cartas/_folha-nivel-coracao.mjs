// THE TWO VISUAL SHEETS OF 01/12 (the rebalancing's stage 4, his answers D and E of the pass of 29/11):
// 1. the LEVEL II mark — the table with the three level II cards (Tiro Duplo II, Explosivo II, Casco II): today, and the
//    three proposals of the dev switch `?nivelII=a|b|c` (`CartasScene`);
// 2. the HEART — the HUD of the last commit (♦, the copy on --antes) next to today's (♥): the lives on the left of the
//    top strip, and the collection's life (☆☆☆ → ♥) off and lit, enlarged ×6.
// Usage (with `npm run dev` up, and the last commit's copy on the --antes port):
//   node scripts/_cartas/_folha-nivel-coracao.mjs <dir> [--porta 5173] [--antes 5174]
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '.';
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const PORTA = arg('--porta', '5173');
const ANTES = arg('--antes', '5174');
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function abrir(porta, query = '') {
  const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
  page.erros = [];
  page.on('pageerror', (e) => page.erros.push(String(e)));
  await page.goto(`http://localhost:${porta}/${query}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  return page;
}

/** The F2, clean (no script, no enemies), with the Double, the Explosive and the Hull in hand. */
async function fase(page) {
  await page.evaluate(() => {
    const g = window.__game;
    g.scene.getScenes(true).forEach((s) => s.scene.stop());
    g.registry.set('cartas', ['WPN_001', 'EFF_001', 'DEF_001']);
    g.registry.set('cartasCheckpoint', {});
    g.scene.start('Game', { stage: 2, ship: 'humana', handling: 'diegetico' });
  });
  await page.waitForFunction(() => window.__game.scene.isActive('Game') && window.__game.scene.getScene('Game').cartas);
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const s = window.__game.scene.getScene('Game');
    s.director.update = () => [];
    s.enemies.enemies.clear(true, true);
    s.invulnerableUntil = s.time.now + 1e9;
  });
}

// ── 1. the level II table ── (the dev switch is gone: he chose A + C, so this is the table as it is now; the sheet's
// nivel-hoje/a/b/c.png are the record of the four options)
for (const v of ['evolucao']) {
  const page = await abrir(PORTA);
  await fase(page);
  await page.evaluate(() => {
    const s = window.__game.scene.getScene('Game');
    s.scene.pause();
    s.scene.launch('Cartas', { opcoes: ['WPN_002', 'EFF_002', 'DEF_002'], titulo: 'OS NÍVEIS II', onEscolha: () => {} });
  });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: path.join(OUT, `nivel-${v}.png`) });
  if (page.erros.length) console.log(`[nivel ${v}] erros:`, page.erros);
  await page.close();
}

// ── 2. the heart: the HUD of the last commit and today's ──
async function hud(porta, nome) {
  const page = await abrir(porta);
  await fase(page);
  const r = await page.evaluate(() => window.__game.canvas.getBoundingClientRect());
  const k = r.width / 384;
  const recorte = async (x, y, w, h, arq) => {
    const b = await page.screenshot({ clip: { x: r.left + x * k, y: r.top + y * k, width: w * k, height: h * k } });
    await sharp(b).resize(w * 6, h * 6, { kernel: 'nearest' }).toFile(path.join(OUT, arq));
  };
  // the lives (the text line of the top strip: zone, gun, ammo, the lives) and the collection's corner, off
  await recorte(0, 0, 200, 14, `hud-${nome}-vidas.png`);
  await recorte(384 - 64, 0, 64, 14, `hud-${nome}-colecao-apagada.png`);
  // three stars caught: the collection's life lights
  await page.evaluate(() => {
    const p = window.__game.scene.getScene('Game').pecas;
    for (let i = 0; i < 3; i++) {
      p.soltar(120, 100);
      const kids = p.soltas.getChildren();
      p.pegar(kids[kids.length - 1]);
    }
  });
  await page.waitForTimeout(1200);
  await recorte(384 - 64, 0, 64, 14, `hud-${nome}-colecao-acesa.png`);
  if (page.erros.length) console.log(`[hud ${nome}] erros:`, page.erros);
  await page.close();
}
if (!process.argv.includes('--so-nivel')) {
  await hud(ANTES, 'antes');
  await hud(PORTA, 'hoje');
}

await browser.close();
console.log('ok', OUT);
