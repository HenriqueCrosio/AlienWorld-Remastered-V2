// 30/11 — THE BREACH LIP, BEFORE × NOW, in the eel's fight (his note: the scrape on the rim when she enters the hole
// went behind the plate / vanished, and at the pipes the plate came in front of her). Real time (the eel lives in a
// worker): `?serpente=fusao`, the ship parked away (top left, invulnerable — the same spot in both, so the same
// choreography), a photo at each 0.4 s of HER clock, with what she is doing. Run once per server, then compare.
//   node scripts/_serpente/_comparar-labio.mjs <porta> <out-dir> [--ate 40]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const [PORTA, OUT] = process.argv.slice(2);
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const ATE = Number(arg('--ate', '40'));
const DE = Number(arg('--de', '0.4'));
const PASSO = Number(arg('--passo', '0.4'));
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto(`http://localhost:${PORTA}/?serpente=fusao`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => {
  const g = window.__game, s = g?.scene?.getScene('Game');
  if (s?.cartas) s.cartas.abrirMesa = () => {};
  if (g?.scene?.isActive('Cartas')) { g.scene.stop('Cartas'); if (g.scene.isPaused('Game')) g.scene.resume('Game'); }
  return s?.boss;
}, null, { timeout: 120000, polling: 100 });
const geo = await page.evaluate(() => { const c = window.__game.canvas.getBoundingClientRect(); return { k: c.width / 384, left: c.left, top: c.top }; });
await page.evaluate(() => {
  const s = window.__game.scene.getScene('Game');
  s.victory = () => {};
  // no damage to her: the fight runs on her own clock, not on hits
  s.boss.damage = () => false;
  setInterval(() => { s.invulnerableUntil = 1e12; s.lives = 3; s.ship.setPosition(40, 30); s.ship.body.setVelocity(0, 0); }, 5);
});
await page.waitForFunction(() => window.__game.scene.getScene('Game').boss?.enguia?.estado, null, { timeout: 120000 });
const linhas = [];
for (let alvo = DE; alvo <= ATE + 1e-9; alvo += PASSO) {
  const ok = await page.waitForFunction((a) => (window.__game.scene.getScene('Game').boss?.enguia?.t ?? 0) >= a, alvo, { timeout: linhas.length ? 15000 : 180000, polling: 16 }).then(() => true, () => false);
  if (!ok) break;
  const tela = await page.screenshot({ clip: { x: geo.left, y: geo.top, width: 384 * geo.k, height: 216 * geo.k } });
  const info = await page.evaluate(() => {
    const e = window.__game.scene.getScene('Game').boss.enguia.estado;
    return { t: +e.t.toFixed(2), raspa: e.raspa ?? 0, trecho: e.trecho, hab: e.hab, cap: e.cap };
  });
  const nome = `q${String(linhas.length).padStart(3, '0')}.png`;
  await sharp(tela).resize(384, 216, { kernel: 'nearest' }).png().toFile(path.join(OUT, nome));
  linhas.push({ nome, alvo: +alvo.toFixed(2), ...info });
}
fs.writeFileSync(path.join(OUT, 'quadros.json'), JSON.stringify(linhas, null, 1));
console.log(JSON.stringify({ quadros: linhas.length, raspando: linhas.filter((l) => l.raspa > 0).map((l) => l.alvo), erros }));
await browser.close();
