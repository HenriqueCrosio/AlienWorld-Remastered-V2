// The collapse of the Leviathan's hangar, photographed frame by frame from the impact on (the scene runs by itself; the card table is skipped).
//   node scripts/_cut3/_foto-colapso.mjs <pasta> [--porta 5174] [--em 500,900,1300,…]
import { chromium } from 'playwright'; import { mkdirSync, writeFileSync } from 'node:fs';
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d); const pasta = process.argv[2], porta = arg('--porta', '5174'), em = arg('--em', '300,600,900,1200,1500,1900,2100,2400,2800,3200,3500').split(',').map(Number); mkdirSync(pasta, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); const page = await browser.newPage({ viewport: { width: 1152, height: 648 } }); page.on('pageerror', (e) => console.log('ERRO', String(e)));
await page.goto(`http://localhost:${porta}/`, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 }); await page.waitForTimeout(800);
const r = await page.evaluate(async (em) => {
  const g = window.__game, s = g.scene.getScene('Interlude3'); s.escolha = function () { this.escolher(this.naveId); }; s.avancar = () => {}; g.scene.getScene('Menu').scene.start('Interlude3', { score: 1, handling: 'diegetico' }); let t0 = null; const im = s.impacto.bind(s); s.impacto = () => { t0 = s.time.now; im(); };
  const esp = () => new Promise((ok) => requestAnimationFrame(ok)); while (t0 === null) await esp(); const out = []; for (const t of em) { while (s.time.now - t0 < t) await esp(); out.push([Math.round(s.time.now - t0), await new Promise((ok) => g.renderer.snapshot((img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0); ok(c.toDataURL()); }))]); } return out;
}, em);
r.forEach(([t, d], i) => writeFileSync(`${pasta}/${String(em[i]).padStart(4, '0')}.png`, Buffer.from(d.split(',')[1], 'base64'))); console.log(r.map((x) => x[0]).join(' ')); await browser.close();
