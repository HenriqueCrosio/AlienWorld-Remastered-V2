// 03/12 — THE SLOW WALL, FILMED (him: the ship's shots, cards and bombs in the slow motion too): from half a second before she pushes the slab out until the fire is
// back to its speed; the ship flies the corridor and fires, a bomb in the middle. An mp4 at real speed (the clock is stepped), with the game's sound left out.
//   node scripts/_f4/_filme-besta-ritmo.mjs <out.mp4> [--porta 5173] [--zoom 2]
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
const out = process.argv[2]; const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d); const porta = arg('--porta', '5173'); const Z = Number(arg('--zoom', '2')); const dir = `${out}.quadros`; mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const page = await browser.newPage({ viewport: { width: 384 * Z, height: 216 * Z } });
await page.goto(`http://localhost:${porta}/?fase=besta2&mao=real`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => { const g = window.__game?.scene; if (!g) return false; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } const s = g.getScene('Game'); return g.isActive('Game') && s?.boss?.predador?.estado === 'chao'; }, null, { timeout: 240000, polling: 100 });
await page.evaluate(() => {
  const g = window.__game; const s = g.scene.getScene('Game'); const p = s.boss.predador; s.invulnerableUntil = 0; s.damageShip = () => {}; if (s.cartas) s.cartas.h.semMesas = true; const dano = s.boss.damage.bind(s.boss); s.boss.damage = (n, o) => dano(n * 0.001, o); g.loop.sleep(); let T = g.loop.now; window.__q = null; p.paredeN = 0;
  const lancar = p.lancarParede.bind(p); p.lancarParede = () => { window.__q ??= s.time.now; lancar(); }; const ev = new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true }); Object.defineProperty(ev, 'keyCode', { get: () => 32 }); window.dispatchEvent(ev);
  window.__passo = (n) => { for (let i = 0; i < n; i++) { s.lives = 3; s.bombs = Math.max(1, s.bombs);
      // the corridor of the first column still ahead of the ship
      const cs = {}; for (const l of p.lavas) if (l.b.active && l.b.getData('parede') && l.b.x > 52) (cs[Math.round(l.b.x / 12)] ??= []).push(l.b.y); const k = Object.keys(cs).map(Number).sort((a, b) => a - b)[0]; let y = 100; if (k) { const q = cs[k].sort((a, b) => a - b); let m = 0; for (let j = 1; j < q.length; j++) if (q[j] - q[j - 1] > m) { m = q[j] - q[j - 1]; y = (q[j] + q[j - 1]) / 2; } } const d = y - s.ship.y; s.ship.setPosition(60, s.ship.y + Math.sign(d) * Math.min(Math.abs(d), 110 / 60)); s.ship.body.setVelocity(0, 0);
      if (window.__q && !window.__b && s.time.now - window.__q > 2300) { window.__b = true; s.bombs = 2; s.useBomb(); } T += 1000 / 60; g.step(T, 1000 / 60); } return window.__q ? (s.time.now - window.__q) / 1000 : null; };
});
let t = null; const ant = []; for (let i = 0; i < 3600 && t === null; i++) { t = await page.evaluate(() => window.__passo(2)); ant.push(await page.screenshot()); if (ant.length > 24) ant.shift(); }
let n = 0; for (const f of ant) writeFileSync(`${dir}/${String(n++).padStart(4, '0')}.png`, f); while (t < 8.6) { t = await page.evaluate(() => window.__passo(2)); writeFileSync(`${dir}/${String(n++).padStart(4, '0')}.png`, await page.screenshot()); }
await browser.close(); execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', `${dir}/%04d.png`, '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]); if (!process.argv.includes('--quadros')) rmSync(dir, { recursive: true }); console.log(out, n, 'quadros');
