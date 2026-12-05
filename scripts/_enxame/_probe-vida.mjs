// IN GAME: the life each common enemy is born with, phase by phase (28/11 — `src/data/vidaInimigos.ts`).
//   node scripts/_enxame/_probe-vida.mjs   (npm run dev running)
import { chromium } from 'playwright';

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
for (const stage of [1, 2, 3, 4]) {
  await page.evaluate(() => {
    const g = window.__game;
    g.scene.getScenes(true).forEach((s) => s.scene.stop());
    const velha = g.scene.getScene('Game');
    if (velha) velha.cartas = undefined;
  });
  await page.waitForFunction(() => !window.__game.scene.isActive('Game'));
  await page.evaluate((stage) => {
    const g = window.__game;
    g.registry.set('cartas', []);
    g.registry.set('cartasCheckpoint', {});
    g.scene.start('Game', { stage, ship: 'humana', handling: 'diegetico' });
  }, stage);
  await page.waitForFunction(() => window.__game.scene.isActive('Game') && window.__game.scene.getScene('Game').cartas);
  const vidas = await page.evaluate(() => {
    const s = window.__game.scene.getScene('Game');
    const out = {};
    for (const k of ['drone', 'batedor', 'kamikaze', 'sonda', 'canhoneira', 'cargueiro']) {
      const e = s.enemies.spawn(k, 100);
      out[k] = `${e.getData('hp')}/${e.getData('hpMax')}`;
      e.destroy();
    }
    return out;
  });
  console.log(`F${stage}`, JSON.stringify(vidas));
}
await browser.close();
