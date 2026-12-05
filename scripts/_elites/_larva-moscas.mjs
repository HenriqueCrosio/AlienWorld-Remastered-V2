// 03/12 — HOW MANY FLIES DOES THE PLAYER SEE (him: *"Especialmente a Larva da F4, ela mal consegue colocar os ovos, o jogador raramente vai ver as moscas"*): the
// larva in the sandbox with the hand of the F4; the ship level with her, firing, with an aim that misses as a person does (`mira`: the fraction of the time on her);
// N larvae per life (hers, the eggs'): the eggs she lays, the flies that hatch, and whether she dies or dives.
//   node scripts/_elites/_larva-moscas.mjs [--porta 5174] [--n 6] [--casos 16:1,26:1,26:3]
import { chromium } from 'playwright';
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d); const porta = arg('--porta', '5174'); const N = Number(arg('--n', '6')); const casos = arg('--casos', '16:1').split(',').map((c) => c.split(':').map(Number));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
await page.goto(`http://localhost:${porta}/`, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 60000 }); await page.waitForTimeout(1000);
for (const [hp, ovo] of casos) for (const mira of [1, 0.65]) {
  const r = await page.evaluate(async ({ hp, ovo, mira, N }) => {
    const g = window.__game; const out = [];
    for (let k = 0; k < N; k++) {
      let a = 20261203 + k * 77; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      g.scene.getScenes(true).forEach((s) => s.scene.stop()); g.loop.sleep(); let T = (window.__T ??= g.loop.now); const pisa = (n) => { for (let i = 0; i < n; i++) { T += 1000 / 60; window.__T = T; g.step(T, 1000 / 60); } }; pisa(2);
      const nomes = ['drone', 'batedor', 'canhoneira', 'kamikaze', 'cargueiro', 'aguaViva', 'droneMineracao', 'sentinela', 'cacador', 'larva', 'tubo', 'mosca', 'aranha', 'sonda'];
      g.registry.set('cartas', ['WPN_001', 'WPN_002', 'WPN_004', 'WPN_004', 'EFF_001', 'EFF_004', 'DEF_001', 'DEF_005']); g.registry.set('cartasCheckpoint', {});
      g.scene.start('Game', { stage: 4, ship: 'humana', handling: 'diegetico', practice: false, sandbox: { nave: 'humana', humana: 'a-laranja', niveis: {}, livre: false, fase: 4, chefe: false, inimigos: Object.fromEntries(nomes.map((n) => [n, n === 'larva' ? 1 : 0])), intervalo: 999, repetir: false } });
      pisa(40); for (let i = 0; i < 600 && !g.scene.getScene('Game')?.cartas; i++) pisa(1); const s = g.scene.getScene('Game'); s.invulnerableUntil = 1e12; s.damageShip = () => {}; const nas = { pupa: 0, mosca: 0 }; const vistos = new Set();
      const tecla = (tp) => { const ev = new KeyboardEvent(tp, { key: ' ', code: 'Space', bubbles: true }); Object.defineProperty(ev, 'keyCode', { get: () => 32 }); window.dispatchEvent(ev); }; tecla('keydown'); let e = null, t0 = null, fim = null, morreu = null; let alvoY = 108; const lista = [];
      for (let i = 0; i < 60 * 14; i++) {
        s.lives = 3; for (const o of s.enemies.enemies.getChildren()) if (o.active) { const kd = o.getData('kind'); if (kd in nas && !vistos.has(o.getData('ordem') ?? o)) { const id = o; if (!lista.includes(id)) { lista.push(id); nas[kd]++; if (kd === 'pupa') { o.setData('hp', ovo); o.setData('hpMax', ovo); } } } }
        if (!e) { e = s.enemies.enemies.getChildren().find((o) => o.active && o.getData('kind') === 'larva') ?? null; if (e) { t0 = i; e.setData('hp', hp); e.setData('hpMax', hp); } } const hp0 = e?.active ? e.getData('hp') : null;
        // the ship follows her at its speed (110 px/s); a person is off her line part of the time
        if (i % 24 === 0) alvoY = e?.active ? e.y + (Math.random() < mira ? 0 : (Math.random() < 0.5 ? -1 : 1) * 26) : alvoY; const y = Math.max(24, Math.min(192, alvoY)); const d = y - s.ship.y; s.ship.setPosition(60, s.ship.y + Math.sign(d) * Math.min(Math.abs(d), 110 / 60)); s.ship.body.setVelocity(0, 0); pisa(1);
        if (e && fim === null && !e.active) { fim = (i - t0) / 60; morreu = hp0 !== null && e.getData?.('elite')?.fase !== 'foi'; }
      }
      tecla('keyup'); out.push({ pupas: nas.pupa, moscas: nas.mosca, fim, morreu });
    }
    return out;
  }, { hp, ovo, mira, N }); const m = (k) => (r.reduce((a, x) => a + (x[k] ?? 0), 0) / r.length).toFixed(1); console.log(`larva ${hp}, ovo ${ovo}, mira ${mira * 100} %: ovos ${m('pupas')}, moscas ${m('moscas')}, sai de cena em ${m('fim')} s, morta em ${r.filter((x) => x.morreu).length}/${N}`);
}
await browser.close();
