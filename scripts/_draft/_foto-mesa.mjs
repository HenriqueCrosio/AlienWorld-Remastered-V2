// THE TABLE WITH THE REROLL LINE at a window size (spec 2026-11-29 §4.4): N stars in the stock, the teaching line on.
//   node scripts/_draft/_foto-mesa.mjs <out.png> <largura> <altura> [estrelas=3]   (with npm run dev up)
import { chromium } from 'playwright';

const [OUT, W = '1920', H = '1080', N = '3'] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: Number(W), height: Number(H) } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(5000);
await page.evaluate(() => {
  const g = window.__game;
  g.scene.getScenes(true).forEach((s) => s.scene.stop());
  for (const k of ['cartas', 'cartasCheckpoint', 'estrelasEstoque', 'estrelasCheckpoint', 'estrelasEnsinou']) g.registry.remove(k);
  g.scene.start('Game', { stage: 2, ship: 'humana', handling: 'diegetico' });
});
await page.waitForFunction(() => window.__game.scene.isActive('Game') && window.__game.scene.getScene('Game').cartas);
await page.waitForTimeout(1500);
await page.evaluate(async (n) => {
  const s = window.__game.scene.getScene('Game');
  s.director.update = () => [];
  s.enemies.enemies.clear(true, true);
  s.invulnerableUntil = s.time.now + 1e9;
  const { definirEstoque } = await import('/src/estoqueEstrelas.ts');
  definirEstoque(window.__game.registry, n, 2);
  s.cartas.abrirMesa('meio', 'SUPRIMENTO ENCONTRADO');
}, Number(N));
await page.waitForFunction(() => {
  const c = window.__gameHD.scene.getScene('Cartas');
  return c?.sys.isActive() && c.cartas?.length > 0 && c.tweens.getTweens().length === 0;
}, null, { timeout: 240000 });
await page.waitForTimeout(400);
await page.screenshot({ path: OUT });
console.log(erros.length ? `erros: ${erros.join(' | ')}` : 'ok');
await browser.close();
