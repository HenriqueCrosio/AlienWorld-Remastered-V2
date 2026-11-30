// 30/11 — THE BREACH LIP UNDER THE SHIP (his note of 28/11: the plate in front of the breach is a layer in front of the
// ship — "eu consigo entrar dentro da placa"). Deterministic photos of the Serpent's fight (the F3 practice, form A, the
// arena probe's seeded start), the ship parked FAR from the lip or ON the plate, at fixed frames. Run it before and after
// the change: with the ship far, the photos must be identical; with the ship on the plate, only the ship's patch changes.
//   node scripts/_serpente/_labio-camada.mjs <out-dir> <longe|placa> [forma=A]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const [OUT, ONDE = 'longe', FORMA = 'A'] = process.argv.slice(2);
const NAVE = ONDE === 'placa' ? { x: 190, y: 192 } : { x: 60, y: 40 };
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 60000 });
await page.waitForTimeout(1200);
const geo = await page.evaluate(() => { const c = window.__game.canvas.getBoundingClientRect(); return { k: c.width / 384, left: c.left, top: c.top }; });
const pronto = await page.evaluate(({ nave, forma, semMascara }) => {
  const g = window.__game;
  g.scene.getScenes(true).forEach((s) => s.scene.stop());
  let a = 20261130;
  Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  window.Phaser.Math.RND.sow(['20261130']);
  g.loop.sleep();
  window.__passo = { t: g.loop.now };
  const base = Date.now(), t0 = window.__passo.t;
  Date.now = () => base + (window.__passo.t - t0);
  window.__pisa = (n) => { for (let i = 0; i < n; i++) { window.__passo.t += 1000 / 60; g.step(window.__passo.t, 1000 / 60); } };
  window.__pisa(2);
  g.registry.set('cartas', []); g.registry.set('cartasCheckpoint', {}); g.registry.set('modeloNave', 'a'); g.registry.set('pinturaNave', 'laranja'); g.registry.set('sementeMorte', 20261130);
  const velha = g.scene.getScene('Game'); if (velha) velha.cartas = null;
  g.scene.start('Game', { stage: 3, ship: 'humana', handling: 'diegetico', practice: true, serpente: { forma, hab: null } });
  for (let i = 0; i < 600 && !g.scene.getScene('Game')?.cartas; i++) window.__pisa(1);
  const s = g.scene.getScene('Game');
  s.cartas.abrirMesa = () => {};
  for (let i = 0; i < 4; i++) { if (g.scene.isActive('Cartas')) g.scene.stop('Cartas'); if (g.scene.isPaused('Game')) g.scene.resume('Game'); window.__pisa(12); }
  s.victory = () => {}; s.invulnerableUntil = 1e12; s.lives = 3;
  window.__parar = () => { s.ship.setPosition(nave.x, nave.y); s.ship.body.setVelocity(0, 0); s.ship.setVisible(true).setAlpha(1); };
  for (let i = 0; i < 2400 && (!s.boss || s.boss.entering || s.boss.entrada); i++) { s.enemies.enemies.clear(true, true); window.__parar(); window.__pisa(1); }
  // (SEM_MASCARA=1: the control — her objects without the lip's cut, to see that the photos do pass her behind it)
  if (semMascara) for (const o of s.children.list) if (o.mask && o !== s.ship) o.clearMask();
  return !!s.boss && !s.boss.entering;
}, { nave: NAVE, forma: FORMA, semMascara: process.env.SEM_MASCARA === '1' });
// eight photos, 0.75 s apart, from 1 s after she stands in the breach
const fotos = [];
for (let n = 0; n < 8; n++) {
  await page.evaluate((k) => {
    const g = window.__game;
    for (let i = 0; i < k; i++) { window.__parar(); window.__pisa(1); }
    g.renderer.preRender(); g.scene.render(g.renderer); g.renderer.postRender();
  }, n === 0 ? 60 : 45);
  const tela = await page.screenshot({ clip: { x: geo.left, y: geo.top, width: 384 * geo.k, height: 216 * geo.k } });
  const f = path.join(OUT, `${ONDE}-${FORMA}-${n}.png`);
  await sharp(tela).resize(384, 216, { kernel: 'nearest' }).png().toFile(f);
  fotos.push(f);
}
const info = await page.evaluate(() => {
  const s = window.__game.scene.getScene('Game'), b = s.boss;
  return { labio: b.romboLabio ? { depth: b.romboLabio.depth, x: b.romboLabio.x, y: b.romboLabio.y } : null, ela: b.sprite.depth, nave: s.ship.depth };
});
console.log(JSON.stringify({ pronto, info, erros, fotos: fotos.length }));
await browser.close();
