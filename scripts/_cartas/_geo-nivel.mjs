// Reads the geometry of the level II table (the cards' corners, the fine-pixel zoom, the seal's place) — to map a
// drawing on a screenshot of the table at 1152×648 into card units. Usage: node scripts/_cartas/_geo-nivel.mjs
import { chromium } from 'playwright';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(2500);
await page.evaluate(() => {
  const g = window.__game;
  g.scene.getScenes(true).forEach((s) => s.scene.stop());
  g.registry.set('cartas', ['WPN_001', 'EFF_001', 'DEF_001']);
  g.scene.start('Game', { stage: 2, ship: 'humana', handling: 'diegetico' });
});
await page.waitForFunction(() => window.__game.scene.isActive('Game') && window.__game.scene.getScene('Game').cartas);
await page.waitForTimeout(1500);
await page.evaluate(() => {
  const s = window.__game.scene.getScene('Game');
  s.scene.pause();
  s.scene.launch('Cartas', { opcoes: ['WPN_002', 'EFF_002', 'DEF_002'], titulo: 'OS NÍVEIS II', onEscolha: () => {} });
});
await page.waitForFunction(() => {
  const c = window.__gameHD.scene.getScene('Cartas');
  return c?.sys.isActive() && c.cartas?.length > 0 && c.tweens.getTweens().length === 0;
}, null, { timeout: 30000 });
const geo = await page.evaluate(() => {
  const hd = window.__gameHD;
  const c = hd.scene.getScene('Cartas');
  const r = hd.canvas.getBoundingClientRect();
  const g = c.geometria();
  return {
    z: c.cameras.main.zoom * (r.width / hd.canvas.width), left: r.left, top: r.top,
    cartas: g.cartas.map((k, i) => ({
      id: k.id, x: k.x, y: k.y,
      textos: c.cartas[i].list.filter((o) => o.type === 'Text').map((o) => ({ t: o.text, x: o.x, y: o.y, w: o.width, h: o.height })),
      imgs: c.cartas[i].list.filter((o) => o.type === 'Image').map((o) => ({ k: o.texture.key, x: o.x, y: o.y, w: o.width, h: o.height })),
    })),
  };
});
console.log(JSON.stringify(geo, null, 1));
await browser.close();
