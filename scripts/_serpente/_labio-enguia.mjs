// 30/11 — THE BREACH LIP UNDER THE SHIP, IN THE EEL'S FIGHT (the worker draws the lip in its own canvas now, under the
// ship). Real time (the eel lives in a worker): `?serpente=fusao`, the ship parked ON the plate and invulnerable, photos
// every 1.2 s once she is out. Reports the depths of the eel's canvases.
//   node scripts/_serpente/_labio-enguia.mjs <out-dir>
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const [OUT] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto('http://localhost:5173/?serpente=fusao', { waitUntil: 'domcontentloaded' });
// (the practice jumps the clock past the stage's middle table, which opens at once: closed, as the other probes do)
await page.waitForFunction(() => {
  const g = window.__game, s = g?.scene?.getScene('Game');
  if (s?.cartas) s.cartas.abrirMesa = () => {};
  if (g?.scene?.isActive('Cartas')) { g.scene.stop('Cartas'); if (g.scene.isPaused('Game')) g.scene.resume('Game'); }
  return s?.boss;
}, null, { timeout: 90000, polling: 100 });
const geo = await page.evaluate(() => { const c = window.__game.canvas.getBoundingClientRect(); return { k: c.width / 384, left: c.left, top: c.top }; });
await page.evaluate(() => {
  const s = window.__game.scene.getScene('Game');
  s.victory = () => {};
  setInterval(() => { s.invulnerableUntil = 1e12; s.lives = 3; s.ship.setPosition(190, 192); s.ship.body.setVelocity(0, 0); s.ship.setVisible(true).setAlpha(1); }, 5);
});
await page.waitForFunction(() => window.__game.scene.getScene('Game').boss?.emEnguia, null, { timeout: 90000 });
await page.waitForTimeout(2500);
for (let n = 0; n < 8; n++) {
  const tela = await page.screenshot({ clip: { x: geo.left, y: geo.top, width: 384 * geo.k, height: 216 * geo.k } });
  await sharp(tela).resize(384, 216, { kernel: 'nearest' }).png().toFile(path.join(OUT, `enguia-${n}.png`));
  await page.waitForTimeout(1200);
}
const info = await page.evaluate(() => {
  const s = window.__game.scene.getScene('Game');
  return s.children.list.filter((o) => o.texture && /^enguia(Cima|Labio|Luz|Baixo)$/.test(o.texture.key)).map((o) => [o.texture.key, o.depth]);
});
console.log(JSON.stringify({ info, erros }));
await browser.close();
