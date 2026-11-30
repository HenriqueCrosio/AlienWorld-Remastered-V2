// 30/11 — THE LOCK PER FORM, IN THE GAME (spec 2026-11-30-trava-serpente-enguia §4.1): the F3 practice in form A, B or
// C (the dev shortcut's data), the deterministic start, the ship parked and not firing, and a STRONG hand simulated by a
// body hit every frame (`--dano` per frame through `boss.damage`, as the scene's shots). Reports the cycle's states with
// their times, when the life first reaches the floor, how many hits the hull held (the cold glow), and when the head
// fell — it must fall only after the form's last skill ENDED, and the pauses must be skipped while locked.
//   node scripts/_serpente/_trava-forma.mjs <A|B|C> [--dano 3]
import { chromium } from 'playwright';

const FORMA = process.argv[2] ?? 'A';
const i = process.argv.indexOf('--dano');
const DANO = i > 0 ? Number(process.argv[i + 1]) : 3;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 60000 });
await page.waitForTimeout(1200);
const r = await page.evaluate(({ forma, dano }) => {
  const g = window.__game;
  g.scene.getScenes(true).forEach((s) => s.scene.stop());
  let a = 20261130;
  Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  window.Phaser.Math.RND.sow(['20261130']);
  g.loop.sleep();
  let T = g.loop.now;
  const pisa = (n) => { for (let k = 0; k < n; k++) { T += 1000 / 60; g.step(T, 1000 / 60); } };
  pisa(2);
  g.registry.set('cartas', []); g.registry.set('cartasCheckpoint', {});
  g.scene.start('Game', { stage: 3, ship: 'humana', handling: 'diegetico', practice: true, serpente: { forma, hab: null } });
  for (let k = 0; k < 600 && !g.scene.getScene('Game')?.cartas; k++) pisa(1);
  const s = g.scene.getScene('Game');
  s.cartas.abrirMesa = () => {};
  for (let k = 0; k < 4; k++) { if (g.scene.isActive('Cartas')) g.scene.stop('Cartas'); if (g.scene.isPaused('Game')) g.scene.resume('Game'); pisa(12); }
  s.victory = () => {}; s.invulnerableUntil = 1e12;
  const parar = () => { s.lives = 3; s.ship.setPosition(60, 40); s.ship.body.setVelocity(0, 0); };
  for (let k = 0; k < 4000 && (!s.boss || s.boss.entering || s.boss.entrada); k++) { s.enemies.enemies.clear(true, true); parar(); pisa(1); }
  const b = s.boss, idx0 = b.faseIdx, eventos = [];
  let antes = '', noPiso = null, seguros = 0, caiu = null, frio = 0;
  for (let k = 0; k < 60 * 90; k++) {
    parar();
    const hp0 = b.hpFase;
    b.damage(dano, 'corpo');
    if (b.hpFase === hp0 && hp0 > 0 && b.faseIdx === idx0 && b.imune <= 0) seguros++;
    pisa(1);
    const t = +((k + 1) / 60).toFixed(2);
    if (b.sprite.tintTopLeft === 0x7a8290) frio++;
    if (noPiso == null && b.hpFase <= 1 && b.faseIdx === idx0) noPiso = t;
    const c = b.ciclo, agora = `${c.estado}:${c.hab ?? ''}`;
    if (b.faseIdx === idx0 && agora !== antes) { eventos.push([t, agora]); antes = agora; }
    if (b.faseIdx !== idx0 || b.hpFase <= 0) { caiu = t; break; }
  }
  return { forma: b.fase.luta, hpForma: b.fase.hp, eventos, noPiso, seguros, quadrosFrios: frio, caiu, barra: { cima: b.bar.width, baixo: b.barFim.width } };
}, { forma: FORMA, dano: DANO });
console.log(JSON.stringify({ ...r, erros }));
await browser.close();
