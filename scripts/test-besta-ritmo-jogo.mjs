// 03/12 — THE SLOW MOTION REACHES WHAT THE SHIP FIRES (him, on the Beast's slow wall: *"é possível fazer com que os tiros da nave, suas cartas, bomba fiquem em
// slowmotion tambem?"*), in the game: from the moment she pushes the slab out the shots in the air, the new ones, the cadence, the bomb and its fuse, the blasts and
// the sounds run at `Predador.PAREDE_TIRO`, reached and left in 0.9 s; the ship flies as always; and it all comes back.
//   npm run dev, then  node scripts/test-besta-ritmo-jogo.mjs [--porta 5173]
import { chromium } from 'playwright';
const porta = process.argv.includes('--porta') ? process.argv[process.argv.indexOf('--porta') + 1] : '5173'; let falhas = 0;
const ok = (c, m, e) => { console.log(`${c ? '✔' : '✘'} ${m}${!c && e !== undefined ? `  ${JSON.stringify(e)}` : ''}`); if (!c) falhas++; };
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } }); const erros = []; page.on('pageerror', (e) => erros.push(String(e)));
await page.goto(`http://localhost:${porta}/?fase=besta2&mao=real`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => { const g = window.__game?.scene; if (!g) return false; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } const s = g.getScene('Game'); return g.isActive('Game') && s?.boss?.predador?.estado === 'chao'; }, null, { timeout: 240000, polling: 100 });
const r = await page.evaluate(() => {
  const g = window.__game; const s = g.scene.getScene('Game'); const p = s.boss.predador; const S = window.__som; s.invulnerableUntil = 1e12; s.damageShip = () => {}; if (s.cartas) s.cartas.h.semMesas = true;
  const dano = s.boss.damage.bind(s.boss); s.boss.damage = (n, o) => dano(n * 0.001, o); g.loop.sleep(); let T = g.loop.now; const DT = 1000 / 60;
  const taxas = []; const voz = S.voz.bind(S); S.voz = (n, ...a) => { const v = voz(n, ...a); if (v && /tiro|explosao.carta/.test(n)) taxas.push([s.time.now, v.taxa]); return v; };
  let disp = 0, quando = null, fim = null; const L = []; const tecla = (tp, code, kc) => { const ev = new KeyboardEvent(tp, { key: code, code, bubbles: true }); Object.defineProperty(ev, 'keyCode', { get: () => kc }); window.dispatchEvent(ev); };
  const lancar = p.lancarParede.bind(p); p.lancarParede = () => { quando ??= s.time.now; lancar(); }; tecla('keydown', 'Space', 32);
  const bomba = () => { s.bombs = 3; s.useBomb(); return s.bombas.noAr.at(-1); }; let b0 = null; const bombas = {};
  for (let i = 0; i < 60 * 60; i++) {
    const bal = s.weapons.bullets.getChildren().filter((b) => b.active && !b.getData('origem')); const px = new Map(bal.map((b) => [b, b.x])); const n0 = s.weapons.disparos; s.lives = 3;
    // (the ship goes up and down by hand at full speed: is it ever slowed?)
    const sobe = Math.floor(i / 50) % 2; if (i % 50 === 0) { tecla('keyup', sobe ? 'ArrowDown' : 'ArrowUp', sobe ? 40 : 38); tecla('keydown', sobe ? 'ArrowUp' : 'ArrowDown', sobe ? 38 : 40); }
    const e0 = b0 ? { ...b0.e, f: b0.explodeEm } : null; T += DT; g.step(T, DT); disp = s.weapons.disparos - n0; const t = s.time.now; const v = bal.filter((b) => b.active && b.body.enable).map((b) => Math.abs(b.x - px.get(b)) * 60).filter((x) => x > 5 && x < 900);
    const rel = quando ? (t - quando) / 1000 : null; L.push({ t, rel, disp, v: v.length ? v.sort((a, b) => a - b)[v.length >> 1] : null, r: s.weapons.ritmo, nave: Math.abs(s.ship.body.velocity.y), fx: s.fx.ritmo, vb: e0 && s.bombas.noAr.includes(b0) ? Math.hypot(b0.e.x - e0.x, b0.e.y - e0.y) * 60 : null, pavio: e0 ? b0.explodeEm - e0.f : null });
    if (rel === null && i === 120) b0 = bomba(); if (rel > 2 && !bombas.lenta) { bombas.lenta = true; b0 = bomba(); }
    if (quando && p.ritmoDoTiro === 1 && rel > 3) { fim ??= rel; if (rel > fim + 1.5) break; }
  }
  tecla('keyup', 'Space', 32); return { L, quando, fim, taxas: taxas.map(([t, x]) => [quando ? (t - quando) / 1000 : -1, x]), K: p.constructor.PAREDE_TIRO };
});
const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1]; const antes = r.L.filter((l) => l.rel === null || l.rel < 0); const lento = r.L.filter((l) => l.rel > 1.2 && l.r === r.K); const depois = r.L.filter((l) => r.fim && l.rel > r.fim + 0.4);
ok(r.quando && lento.length > 120, `she threw the wall, and the slow motion held ${(lento.length / 60).toFixed(1)} s`, { quando: r.quando, n: lento.length });
const v = (q) => med(q.map((l) => l.v).filter(Boolean)); ok(Math.abs(v(lento) / v(antes) - r.K) < 0.06 && Math.abs(v(depois) / v(antes) - 1) < 0.06, `the shots: ${v(antes).toFixed(0)} → ${v(lento).toFixed(0)} → ${v(depois).toFixed(0)} px/s`);
const c = (q) => (q.reduce((a, l) => a + l.disp, 0) / q.length) * 60; ok(Math.abs(c(lento) / c(antes) - r.K) < 0.12, `the cadence: ${c(antes).toFixed(1)} → ${c(lento).toFixed(1)} shots/s`);
const meio = r.L.filter((l) => l.rel > 0.1 && l.rel < 0.85).map((l) => l.r); ok(meio.every((x, i) => !i || x <= meio[i - 1]) && meio[0] > 0.85 && meio.at(-1) < 0.6, 'it is reached little by little, with the track (0.9 s)', [meio[0], meio.at(-1)]);
const vb = (q) => med(q.map((l) => l.vb).filter(Boolean)); ok(vb(lento) < vb(antes) * 0.65 && med(lento.map((l) => l.pavio).filter((x) => x !== null && Number.isFinite(x))) > 5, `the bomb: ${vb(antes)?.toFixed(0)} → ${vb(lento)?.toFixed(0)} px/s, and its fuse waits`, med(lento.map((l) => l.pavio).filter((x) => x !== null)));
ok(Math.max(...lento.map((l) => l.nave)) >= 0.98 * Math.max(...antes.map((l) => l.nave)), `the ship is not slowed (${Math.max(...lento.map((l) => l.nave)).toFixed(0)} px/s)`);
const s = (a, b) => med(r.taxas.filter(([t]) => t >= a && t < b).map(([, x]) => x)); ok(s(1.2, 4) < 0.68 && s(1.2, 4) > 0.5 && s(-2, 0) > 0.9, `its sounds slow down like the tape: × ${s(1.2, 4)?.toFixed(2)}`, [s(-2, 0), s(1.2, 4)]);
ok(lento.every((l) => l.fx === r.K) && depois.every((l) => l.fx === 1 && l.r === 1), 'the blasts too, and everything comes back'); ok(!erros.length, 'no errors', erros);
await browser.close(); console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo'); process.exitCode = falhas ? 1 : 0;
