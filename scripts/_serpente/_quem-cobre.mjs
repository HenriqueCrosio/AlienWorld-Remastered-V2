// 30/11 — WHICH DISPLAY OBJECTS COVER a screen point (x, y) at the eel's clock t: depth, texture, bounds, mask. (It found the plate sprite tied in depth with her copy of the plate.)
//   node scripts/_serpente/_quem-cobre.mjs <porta> <t> <x> <y>
import { chromium } from 'playwright';
const [PORTA = '5173', T = '15', X = '250', Y = '190'] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
await page.goto(`http://localhost:${PORTA}/?serpente=fusao`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => {
  const g = window.__game, s = g?.scene?.getScene('Game');
  if (s?.cartas) s.cartas.abrirMesa = () => {};
  if (g?.scene?.isActive('Cartas')) { g.scene.stop('Cartas'); if (g.scene.isPaused('Game')) g.scene.resume('Game'); }
  return s?.boss;
}, null, { timeout: 120000, polling: 100 });
await page.evaluate(() => {
  const s = window.__game.scene.getScene('Game');
  s.victory = () => {}; s.boss.damage = () => false;
  setInterval(() => { s.invulnerableUntil = 1e12; s.lives = 3; s.ship.setPosition(40, 30); s.ship.body.setVelocity(0, 0); }, 5);
});
await page.waitForFunction((t) => (window.__game.scene.getScene('Game').boss?.enguia?.t ?? 0) >= t, Number(T), { timeout: 120000, polling: 16 });
const r = await page.evaluate(([x, y]) => {
  const s = window.__game.scene.getScene('Game');
  const out = [];
  for (const o of s.children.list) {
    if (!o.visible || o.alpha === 0) continue;
    const b = o.getBounds ? o.getBounds() : null;
    if (!b || x < b.x || x > b.right || y < b.y || y > b.bottom) continue;
    out.push({ d: +o.depth.toFixed(3), tipo: o.type, tex: o.texture?.key, nome: o.name, b: [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)], mask: !!o.mask, blend: o.blendMode });
  }
  return out.sort((a, b) => a.d - b.d);
}, [Number(X), Number(Y)]);
for (const o of r) console.log(JSON.stringify(o));
await browser.close();
