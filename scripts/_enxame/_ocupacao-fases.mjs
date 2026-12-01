// HOW FULL IS EACH PHASE, SECOND BY SECOND? (rebalancing stage 3, 28/11 — him: the big swarm goes where the phase is
// not already crowded, "mesmo que tenhamos que aumentar o tempo das fases"). Each phase played whole, from its start to
// the boss alarm, by the STAGED ship of the swarm GIF: the median dev hand, untouchable, parked at x = 70, firing all the
// time and drifting slowly up and down. Every 0.5 s of phase time: what is alive on screen, by kind (the enemies, their
// shots, the hazards). The card tables are switched off (they pause the game); the dolphin holds the phase clock while
// it lives (as in the game) and the time it held is reported.
//   node scripts/_enxame/_ocupacao-fases.mjs <out.json> [fases=2,3,4] [porta=5173]
import fs from 'node:fs';
import { chromium } from 'playwright';

const [OUT, FASES = '2,3,4', PORTA = '5173'] = process.argv.slice(2);
// = `src/dev/maos.ts` 'mediana' (01/12: it still had the Propulsores, MOV_001, which left the catalogue on 28/11)
const MEDIANA = ['WPN_001', 'WPN_004', 'WPN_004', 'DEF_001', 'EFF_004', 'DEF_005', 'EFF_001'];

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${PORTA}/`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);

const saida = {};
for (const fase of FASES.split(',').map(Number)) {
  await page.evaluate(() => {
    const g = window.__game;
    g.loop.wake();
    g.scene.getScenes(true).forEach((s) => s.scene.stop());
    const velha = g.scene.getScene('Game');
    if (velha) velha.cartas = undefined;
  });
  await page.waitForFunction(() => !window.__game.scene.isActive('Game'));
  await page.evaluate((fase) => {
    const g = window.__game;
    g.registry.set('cartas', []);
    g.registry.set('cartasCheckpoint', {});
    g.scene.start('Game', { stage: fase, ship: 'humana', handling: 'diegetico' });
  }, fase);
  await page.waitForFunction(() => window.__game.scene.isActive('Game') && window.__game.scene.getScene('Game').cartas);
  await page.evaluate((cartas) => {
    const s = window.__game.scene.getScene('Game');
    s.damageShip = () => {};
    s.gameOver = () => {};
    for (const id of cartas) s.cartas.aplicar(id);
    s.cartas.abrirMesa = () => {};
    const g = window.__game;
    g.loop.sleep();
    window.__passo = { t: g.loop.now };
  }, MEDIANA);
  await page.keyboard.down('Space');
  const r = await page.evaluate(() => {
    const g = window.__game;
    const s = g.scene.getScene('Game');
    const QUADRO = 1000 / 60;
    const bossT = s.director.bossTime;
    const amostras = [];
    let proxima = 0;
    let segurou = 0;
    let quadros = 0;
    let real = 0;
    while (s.elapsed < bossT - 0.5 && quadros < 60 * 400) {
      const yNave = 104 + Math.sin(real * 0.9) * 34;
      s.ship.setPosition(70, yNave);
      s.ship.body.setVelocity(0, 0);
      const antes = s.elapsed;
      window.__passo.t += QUADRO;
      g.step(window.__passo.t, QUADRO);
      if (g.scene.isActive('Cartas')) { g.scene.stop('Cartas'); g.scene.resume('Game'); }
      quadros++;
      real += QUADRO / 1000;
      if (s.elapsed - antes < 0.5 * QUADRO / 1000) segurou += QUADRO / 1000;
      if (s.elapsed >= proxima) {
        const porTipo = {};
        for (const e of s.enemies.enemies.getChildren()) {
          if (!e.active || e.x > 384 + 8 || e.x < -8) continue;
          const k = e.getData('kind') ?? '?';
          porTipo[k] = (porTipo[k] ?? 0) + 1;
        }
        const tiros = s.enemies.enemyBullets.getChildren().filter((b) => b.active && b.x < 392 && b.x > -8).length;
        const perigos = {};
        for (const h of s.debris.hazards.getChildren()) {
          if (!h.active || h.x > 392 || h.x < -8) continue;
          const k = h.getData('kind') ?? h.getData('tipo') ?? 'perigo';
          perigos[k] = (perigos[k] ?? 0) + 1;
        }
        amostras.push({ t: +s.elapsed.toFixed(2), inimigos: porTipo, tiros, perigos, golfinho: !!s.golfinho?.vivo });
        proxima += 0.5;
      }
    }
    return { bossT, segurouS: +segurou.toFixed(1), realS: +real.toFixed(1), amostras };
  });
  await page.keyboard.up('Space');
  saida[`F${fase}`] = r;
  const pico = Math.max(...r.amostras.map((a) => Object.values(a.inimigos).reduce((x, y) => x + y, 0)));
  console.log(`F${fase}: alarme do chefão t=${r.bossT} · ${r.amostras.length} amostras · relógio segurado ${r.segurouS} s · ${r.realS} s jogados · pico de ${pico} inimigos na tela`);
}
await browser.close();
fs.writeFileSync(OUT, JSON.stringify(saida));
console.log(OUT);
