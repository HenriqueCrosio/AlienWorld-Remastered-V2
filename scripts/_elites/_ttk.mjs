// 30/11 — HOW LONG AN ELITE LIVES under a hand (his note: *"com a carta mediana, os elites são dizimados, então até
// podem receber vida a mais"*; the criterion of path A: an elite lives at least ONE cycle of its own behaviour). The
// sandbox with ONE elite, in its stage, the hand in the registry, the ship always level with it and always firing.
// Reports the states it went through (`getData('elite').fase`), its time on screen, and the time from the first hit
// that took life to its death — against its cycle in `numerosElites.ts`.
//   node scripts/_elites/_ttk.mjs <droneMineracao|sentinela|cacador|larva|tubo> <stage 2|3|4> <hand: comma ids | mediana>
import { chromium } from 'playwright';

const [TIPO, FASE = '2', MAO = 'mediana'] = process.argv.slice(2);
const MEDIANA = ['WPN_001', 'WPN_004', 'WPN_004', 'DEF_001', 'EFF_004', 'DEF_005', 'EFF_001'];
const mao = MAO === 'mediana' ? MEDIANA : MAO === 'nenhuma' ? [] : MAO.split(',');
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 60000 });
await page.waitForTimeout(1200);
const r = await page.evaluate(({ tipo, fase, mao }) => {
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
  const inimigos = Object.fromEntries(nomes.map((n) => [n, n === tipo ? 1 : 0]));
  const cfg = { nave: 'humana', humana: 'a-laranja', niveis: {}, livre: false, fase, chefe: false, inimigos, intervalo: 999, repetir: false };
  g.registry.set('cartas', [...mao]); g.registry.set('cartasCheckpoint', {});
  g.scene.start('Game', { stage: fase, ship: 'humana', handling: 'diegetico', practice: false, sandbox: cfg });
  for (let k = 0; k < 600 && !g.scene.getScene('Game')?.cartas; k++) pisa(1);
  const s = g.scene.getScene('Game');
  s.invulnerableUntil = 1e12;
  const tecla = (tp) => { const ev = new KeyboardEvent(tp, { key: ' ', code: 'Space', bubbles: true, cancelable: true }); Object.defineProperty(ev, 'keyCode', { get: () => 32 }); Object.defineProperty(ev, 'which', { get: () => 32 }); window.dispatchEvent(ev); };
  tecla('keydown');
  let e = null, visto = null, primeiro = null, morte = null, hpMax = null, hpAntes = null;
  const estados = [];
  for (let k = 0; k < 60 * 40; k++) {
    s.lives = 3;
    if (!e) e = s.enemies.enemies.getChildren().find((o) => o.active && o.getData('kind') === tipo) ?? null;
    if (e) {
      if (hpMax == null) { hpMax = e.getData('hpMax') ?? e.getData('hp'); hpAntes = e.getData('hp'); }
      const y = Math.max(20, Math.min(196, e.y));
      s.ship.setPosition(60, y); s.ship.body.setVelocity(0, 0);
      const est = e.getData('elite')?.fase;
      if (est && estados.at(-1)?.[1] !== est) estados.push([+(k / 60).toFixed(2), est]);
      if (visto == null && e.x < 384) visto = k / 60;
      const hp = e.getData('hp');
      if (primeiro == null && hp < hpAntes) primeiro = k / 60;
      hpAntes = hp;
      if (!e.active) { morte = k / 60; break; }
    }
    pisa(1);
  }
  tecla('keyup');
  return { tipo, fase, hpMax, visto, primeiroGolpe: primeiro, morte, naTela: visto != null && morte != null ? +(morte - visto).toFixed(2) : null, doPrimeiroGolpe: primeiro != null && morte != null ? +(morte - primeiro).toFixed(2) : null, estados };
}, { tipo: TIPO, fase: Number(FASE), mao });
console.log(JSON.stringify({ ...r, mao: MAO, erros }));
await browser.close();
