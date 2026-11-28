// HOW MUCH DOES A SWARM COST? (rebalancing stage 3, 28/11). The F2 clean, the median hand firing, N drones kept alive
// on screen (huge life, standing still in a cloud over the right two thirds) and, per frame, the CPU time of: the
// pixel collision (`GameScene.colisoesPeloDesenho`), the enemies' update (`EnemySystem.update`) and the whole step
// (`game.step`, with the render — under SwiftShader the render is software, so read the whole step as an upper bound
// and the two parts as the real cost of the drones).
//   node scripts/_enxame/_custo-enxame.mjs [porta=5173] [ns=0,22,44,66] [quadros=240]
import { chromium } from 'playwright';

const [PORTA = '5173', NS = '0,22,44,66', QUADROS = '240'] = process.argv.slice(2);
const MEDIANA = ['WPN_001', 'WPN_004', 'WPN_004', 'DEF_001', 'EFF_004', 'DEF_005', 'MOV_001'];

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${PORTA}/`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);

const linhas = [];
for (const n of NS.split(',').map(Number)) {
  await page.evaluate(() => {
    const g = window.__game;
    g.loop.wake();
    g.scene.getScenes(true).forEach((s) => s.scene.stop());
  });
  await page.waitForFunction(() => !window.__game.scene.isActive('Game'));
  await page.evaluate(() => {
    const g = window.__game;
    g.registry.set('cartas', []);
    g.registry.set('cartasCheckpoint', {});
    g.scene.start('Game', { stage: 2, ship: 'humana', handling: 'diegetico' });
  });
  await page.waitForFunction(() => window.__game.scene.isActive('Game') && window.__game.scene.getScene('Game').cartas);
  await page.waitForTimeout(600);
  await page.evaluate(({ n, cartas }) => {
    const s = window.__game.scene.getScene('Game');
    s.director.update = () => [];
    s.enemies.enemies.clear(true, true);
    s.spawnHazards = () => {};
    s.debris.hazards.clear(true, true);
    s.damageShip = () => {};
    for (const id of cartas) s.cartas.aplicar(id);
    let a = 7;
    const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    for (let i = 0; i < n; i++) {
      const x = 130 + r() * 240, y = 22 + r() * 164;
      s.enemies.spawn('drone', y, x);
      const kids = s.enemies.enemies.getChildren();
      const e = kids[kids.length - 1];
      e.setPosition(x, y);
      e.body.setVelocity(0, 0);
      e.setData('hp', 1e9);
      e.setData('hpMax', 1e9);
    }
    // the timers
    window.__t = { col: 0, ini: 0, passo: 0, ncol: 0 };
    // from the CLASS: the scene instance is reused, and its own method is already last run's wrapper
    const col = Object.getPrototypeOf(s).colisoesPeloDesenho.bind(s);
    s.colisoesPeloDesenho = () => { const t = performance.now(); col(); const d = performance.now() - t; window.__t.col += d; window.__t.ncol++; (window.__t.cols ??= []).push(d); };
    const upd = s.enemies.update.bind(s.enemies);
    s.enemies.update = (...args) => { const t = performance.now(); const v = upd(...args); window.__t.ini += performance.now() - t; return v; };
    const g = window.__game;
    g.loop.sleep();
    window.__passo = { t: g.loop.now };
  }, { n, cartas: MEDIANA });
  await page.keyboard.down('Space');
  const cdp = process.env.PERFIL && n > 0 ? await page.context().newCDPSession(page) : null;
  if (cdp) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 100 }); await cdp.send('Profiler.start'); }
  const res = await page.evaluate(({ QUADROS }) => {
    const g = window.__game;
    const s = g.scene.getScene('Game');
    const QUADRO = 1000 / 60;
    let vivosMin = Infinity;
    window.__t = { col: 0, ini: 0, passo: 0, ncol: 0, cols: [] };
    const passosLoop0 = g.loop.frame;
    for (let i = 0; i < QUADROS; i++) {
      // the ship keeps level in the middle of the cloud
      s.ship.setPosition(60, 104 + Math.sin(i / 40) * 50);
      s.ship.body.setVelocity(0, 0);
      // the drones stand still (the swarm is kept on screen)
      for (const e of s.enemies.enemies.getChildren()) if (e.active) e.body.setVelocity(0, 0);
      window.__passo.t += QUADRO;
      const t = performance.now();
      g.step(window.__passo.t, QUADRO);
      window.__t.passo += performance.now() - t;
      vivosMin = Math.min(vivosMin, s.enemies.enemies.getChildren().filter((e) => e.active).length);
    }
    const tiros = s.weapons?.bullets?.countActive?.() ?? null;
    const cs = (window.__t.cols ?? [0]).slice().sort((x, y) => x - y);
    return { colMed: cs[Math.floor(cs.length / 2)], colMax: cs[cs.length - 1], colAcima1: cs.filter((x) => x > 1).length, ncol: window.__t.ncol, loopAndou: g.loop.frame - passosLoop0, col: window.__t.col / QUADROS, ini: window.__t.ini / QUADROS, passo: window.__t.passo / QUADROS, vivosMin, tiros };
  }, { QUADROS: Number(QUADROS) });
  if (cdp) {
    const { profile } = await cdp.send('Profiler.stop');
    const dt = profile.timeDeltas;
    const self = new Map();
    const porId = new Map(profile.nodes.map((nd) => [nd.id, nd]));
    profile.samples.forEach((id, i) => {
      const nd = porId.get(id);
      const f = nd.callFrame;
      const nome = `${f.functionName || '(anon)'} ${f.url.split('/').pop()}:${f.lineNumber + 1}`;
      self.set(nome, (self.get(nome) ?? 0) + (dt[i] ?? 0) / 1000);
    });
    console.log(`--- ${n} drones: o tempo próprio por função (ms, os 18 maiores) ---`);
    [...self].sort((x, y) => y[1] - x[1]).slice(0, 18).forEach(([k, v]) => console.log(v.toFixed(1).padStart(8), k));
  }
  await page.keyboard.up('Space');
  linhas.push({ n, ...res });
  console.log(`${String(n).padStart(3)} drones (mín. vivos ${res.vivosMin}, colisão chamada ${res.ncol}×, laço ${res.loopAndou}) · colisão média ${res.col.toFixed(3)} ms, mediana ${res.colMed.toFixed(3)}, máx ${res.colMax.toFixed(1)}, quadros >1 ms: ${res.colAcima1} · inimigos ${res.ini.toFixed(3)} ms · quadro inteiro ${res.passo.toFixed(2)} ms`);
}
await browser.close();
