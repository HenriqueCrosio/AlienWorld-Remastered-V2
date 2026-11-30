// 30/11 — HOW LONG THE HULL SPIDER LIVES under a hand (his note: *"como elite, está sendo obliterada em fração de
// segundos"*). The sandbox with the spider alone in the F3, the hand in the registry, the ship parked level with her
// and always firing. Reports her states (`aranhaEstado`, plus walking/parked), the fans of 3 she fired, the jumps she
// landed (the ring of 6), and the time from the first hit that took life to her death.
//   node scripts/_elites/_ttk-aranha.mjs <hand: comma ids | mediana | nenhuma> [--hp N] [--s 40]
import { chromium } from 'playwright';

const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const MAO = process.argv[2] ?? 'mediana';
const HP = arg('--hp', null);
const S = Number(arg('--s', '40'));
const MEDIANA = ['WPN_001', 'WPN_004', 'WPN_004', 'DEF_001', 'EFF_004', 'DEF_005', 'EFF_001'];
const mao = MAO === 'mediana' ? MEDIANA : MAO === 'nenhuma' ? [] : MAO.split(',');
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 60000 });
await page.waitForTimeout(1200);
const r = await page.evaluate(({ mao, hp, S }) => {
  const g = window.__game;
  g.scene.getScenes(true).forEach((s) => s.scene.stop());
  let a = 20261130;
  Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  window.Phaser.Math.RND.sow(['20261130']);
  g.loop.sleep();
  let T = g.loop.now;
  const pisa = (n) => { for (let k = 0; k < n; k++) { T += 1000 / 60; g.step(T, 1000 / 60); } };
  pisa(2);
  const nomes = ['drone', 'batedor', 'canhoneira', 'kamikaze', 'cargueiro', 'aguaViva', 'droneMineracao', 'sentinela', 'cacador', 'larva', 'tubo', 'mosca', 'aranha', 'sonda'];
  const inimigos = Object.fromEntries(nomes.map((n) => [n, n === 'aranha' ? 1 : 0]));
  const cfg = { nave: 'humana', humana: 'a-laranja', niveis: {}, livre: false, fase: 3, chefe: false, inimigos, intervalo: 999, repetir: false };
  g.registry.set('cartas', [...mao]); g.registry.set('cartasCheckpoint', {});
  g.scene.start('Game', { stage: 3, ship: 'humana', handling: 'diegetico', practice: false, sandbox: cfg });
  for (let k = 0; k < 600 && !g.scene.getScene('Game')?.cartas; k++) pisa(1);
  const s = g.scene.getScene('Game');
  s.invulnerableUntil = 1e12;
  // the fans of 3: count the spider's calls into the shared gunner
  let leques = 0;
  const fireAt = s.enemies.fireAt.bind(s.enemies);
  s.enemies.fireAt = (e, t) => { if (e.getData('kind') === 'aranha') leques++; return fireAt(e, t); };
  const tecla = (tp) => { const ev = new KeyboardEvent(tp, { key: ' ', code: 'Space', bubbles: true, cancelable: true }); Object.defineProperty(ev, 'keyCode', { get: () => 32 }); Object.defineProperty(ev, 'which', { get: () => 32 }); window.dispatchEvent(ev); };
  tecla('keydown');
  let e = null, visto = null, primeiro = null, morte = null, hpMax = null, hpAntes = null, parada = null, pousos = 0;
  const estados = [];
  for (let k = 0; k < 60 * S; k++) {
    s.lives = 3;
    if (!e) {
      e = s.enemies.enemies.getChildren().find((o) => o.active && o.getData('kind') === 'aranha') ?? null;
      if (e && hp) { e.setData('hp', Number(hp)); e.setData('hpMax', Number(hp)); }
    }
    if (e) {
      if (hpMax == null) { hpMax = e.getData('hpMax') ?? e.getData('hp'); hpAntes = e.getData('hp'); }
      const y = Math.max(20, Math.min(196, e.y));
      s.ship.setPosition(60, y); s.ship.body.setVelocity(0, 0);
      const est = e.getData('aranhaEstado') ?? 'chao';
      if (estados.at(-1)?.[1] !== est) {
        if (estados.at(-1)?.[1] === 'ar' && est === 'chao') pousos++;
        estados.push([+(k / 60).toFixed(2), est]);
      }
      if (parada == null && e.body && e.body.velocity.x === 0 && est === 'chao') parada = +(k / 60).toFixed(2);
      if (visto == null && e.x < 384) visto = +(k / 60).toFixed(2);
      const h = e.getData('hp');
      if (primeiro == null && h < hpAntes) primeiro = +(k / 60).toFixed(2);
      hpAntes = h;
      if (!e.active) { morte = +(k / 60).toFixed(2); break; }
    }
    pisa(1);
  }
  tecla('keyup');
  return { hpMax, visto, parada, primeiroGolpe: primeiro, morte, naTela: visto != null && morte != null ? +(morte - visto).toFixed(2) : null, doPrimeiroGolpe: primeiro != null && morte != null ? +(morte - primeiro).toFixed(2) : null, leques, pousos, estados, hpFim: e?.active ? e.getData('hp') : 0 };
}, { mao, hp: HP, S });
console.log(JSON.stringify({ mao: MAO, ...r, erros }));
await browser.close();
