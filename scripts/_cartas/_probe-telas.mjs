// Screenshots of the settings CONTROLS tab, the card ARCHIVE and a card TABLE offering level II cards (28/11).
import { chromium } from 'playwright';
const OUT = process.argv[2];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1536, height: 864 } });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
const tecla = async (...ks) => { for (const k of ks) { await page.keyboard.press(k); await page.waitForTimeout(250); } };
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(2500);
await tecla('KeyQ', 'ArrowUp', 'Enter');
await page.waitForTimeout(600);
await tecla('KeyE');
await page.waitForTimeout(500);
await page.screenshot({ path: `${OUT}/config-controles.png` });
const textos = await page.evaluate(() => {
  const out = [];
  for (const g of window.__game ? [window.__game] : []) for (const s of g.scene.getScenes(true)) s.children?.list?.forEach((o) => o.text && out.push(o.text));
  return out;
});
console.log('textos:', JSON.stringify(textos.filter((t) => /TIRO|BOMBA|DASH|FLARE|MÍSSIL/.test(t))));
await tecla('Escape');
await page.waitForTimeout(500);
await page.evaluate(() => { const g = window.__game; g.scene.getScenes(true).forEach((s) => s.scene.stop()); g.scene.start('Arquivo'); });
await page.waitForTimeout(2500);
await page.screenshot({ path: `${OUT}/arquivo.png` });
// a table with the Double, the Explosive and the Hull in hand: the level IIs can be offered
await page.evaluate(() => { const g = window.__game; g.scene.getScenes(true).forEach((s) => s.scene.stop()); g.registry.set('cartas', ['WPN_001', 'EFF_001', 'DEF_001']); g.registry.set('cartasCheckpoint', {}); g.scene.start('Game', { stage: 2, ship: 'humana', handling: 'diegetico' }); });
await page.waitForFunction(() => window.__game.scene.isActive('Game') && window.__game.scene.getScene('Game').cartas);
await page.waitForTimeout(1500);
await page.evaluate(() => {
  const s = window.__game.scene.getScene('Game');
  s.scene.pause();
  s.scene.launch('Cartas', { opcoes: ['WPN_002', 'EFF_002', 'DEF_002'], titulo: 'OS NÍVEIS II', onEscolha: () => {} });
});
await page.waitForTimeout(1800);
await page.screenshot({ path: `${OUT}/mesa.png` });
await browser.close();
