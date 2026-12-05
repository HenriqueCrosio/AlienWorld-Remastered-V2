// THE TOP HUD BAND with the longest line (5 lives, the hull, the dash, 5 bombs, a big score), 1 star caught and the
// mini-gun gauge forced on — to check that the stars, the arrow and the life (spec 2026-11-29 §4.4) leave room.
//   node scripts/_draft/_foto-faixa.mjs <out.png>   (with npm run dev up)
import { chromium } from 'playwright';
const OUT = process.argv[2];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(3000);
await page.evaluate(() => {
  const g = window.__game;
  g.scene.getScenes(true).forEach((s) => s.scene.stop());
  g.registry.set('cartas', ['DEF_001', 'DEF_003', 'MOV_003', 'DEF_005', 'DEF_005']);
  g.registry.set('cartasCheckpoint', {});
  g.registry.set('umUpNaFase', 2);
  g.scene.start('Game', { stage: 2, ship: 'humana', handling: 'diegetico', score: 987654 });
});
await page.waitForFunction(() => window.__game.scene.isActive('Game') && window.__game.scene.getScene('Game').cartas);
await page.waitForTimeout(800);
await page.evaluate(() => {
  const s = window.__game.scene.getScene('Game');
  s.director.update = () => [];
  s.enemies.enemies.clear(true, true);
  s.invulnerableUntil = s.time.now + 1e9;
  for (const o of [s.heatBg, s.heatBar, s.spoolBar, s.spoolBg].filter(Boolean)) o.setVisible(true);
  s.heatBar.width = 40; if (s.spoolBar) s.spoolBar.width = 30;
  s.pecas.soltar(120, 100); s.pecas.pegar(s.pecas.soltas.getChildren()[0]);
});
await page.waitForTimeout(500);
const r = await page.evaluate(() => window.__game.canvas.getBoundingClientRect());
await page.screenshot({ path: OUT, clip: { x: r.left, y: r.top, width: r.width, height: r.width / 384 * 16 } });
await browser.close();
