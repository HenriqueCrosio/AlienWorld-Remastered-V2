// 30/11 — HOW LONG EACH FORM'S ACT IS (the lock per form, path A: the form's life sized to its act). The F3 practice in
// form A or B (the dev shortcut's data, no skill forced), the ship parked and not firing, the deterministic start of the
// arena probe: the cycle's states (pause → wait → skill) with their times, until every skill of the form has ENDED once.
//   node scripts/_serpente/_ciclo-formas.mjs <A|B>
import { chromium } from 'playwright';

const [FORMA = 'A'] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 60000 });
await page.waitForTimeout(1200);
const r = await page.evaluate((forma) => {
  const g = window.__game;
  g.scene.getScenes(true).forEach((s) => s.scene.stop());
  let a = 20261130;
  Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  window.Phaser.Math.RND.sow(['20261130']);
  g.loop.sleep();
  let T = g.loop.now;
  const pisa = (n) => { for (let i = 0; i < n; i++) { T += 1000 / 60; g.step(T, 1000 / 60); } };
  pisa(2);
  g.registry.set('cartas', []); g.registry.set('cartasCheckpoint', {});
  g.scene.start('Game', { stage: 3, ship: 'humana', handling: 'diegetico', practice: true, serpente: { forma, hab: null } });
  for (let i = 0; i < 600 && !g.scene.getScene('Game')?.cartas; i++) pisa(1);
  const s = g.scene.getScene('Game');
  s.cartas.abrirMesa = () => {};
  for (let i = 0; i < 4; i++) { if (g.scene.isActive('Cartas')) g.scene.stop('Cartas'); if (g.scene.isPaused('Game')) g.scene.resume('Game'); pisa(12); }
  s.victory = () => {}; s.invulnerableUntil = 1e12;
  const parar = () => { s.lives = 3; s.ship.setPosition(60, 40); s.ship.body.setVelocity(0, 0); };
  let n = 0;
  for (; n < 4000 && (!s.boss || s.boss.entering || s.boss.entrada); n++) { s.enemies.enemies.clear(true, true); parar(); pisa(1); }
  const b = s.boss, t0 = n / 60, eventos = [];
  let antes = '', acabadas = new Set(), lista = { A: ['chuva', 'raio', 'gas'], B: ['chuva', 'gas'] }[forma];
  for (let k = 0; k < 60 * 120; k++) {
    parar(); pisa(1);
    const c = b.ciclo, agora = `${c.estado}:${c.hab ?? ''}`;
    if (agora !== antes) {
      const t = +((k + 1) / 60).toFixed(2);
      if (antes.startsWith('hab:')) acabadas.add(antes.slice(4));
      eventos.push([t, agora]);
      antes = agora;
      if (lista.every((h) => acabadas.has(h))) break;
    }
  }
  return { forma: b.fase.luta, chegadaS: +t0.toFixed(1), eventos };
}, FORMA);
console.log(JSON.stringify({ ...r, erros }));
await browser.close();
