// THE EXPLOSIVE ON A BOSS, HEARD (01/12, the sound review). Since 01/12 every ship shot that lands on a boss with the
// Explosive card explodes there (`CartasEmJogo.aoAcertarChefe` → `explosao.carta`, which also fills the LASTRO). A fight
// is minutes of held fire: does the stream of blasts keep the bed full and the soundtrack ducked the whole fight? Per
// case, ~15 s of held fire on the boss, sampled every 250 ms: the blasts per second, the lastro's energy, the
// soundtrack's duck (dB), the refused voices — with and without the card. The Captain (the cabin) and the Guardian (the
// interior).   npm run dev, then  node scripts/_som/_medir-explosivo-chefe.mjs [--porta 5173]
import { chromium } from 'playwright';

const porta = process.argv.includes('--porta') ? process.argv[process.argv.indexOf('--porta') + 1] : '5173';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });

async function caso(stage, cartas, rotulo) {
  const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
  const erros = [];
  page.on('pageerror', (e) => erros.push(String(e)));
  await page.goto(`http://localhost:${porta}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 });
  await page.waitForTimeout(1200);
  await page.keyboard.press('ArrowDown');
  await page.evaluate(() => window.__som.contexto().resume());
  await page.evaluate(({ stage, cartas }) => {
    const g = window.__game;
    g.registry.set('cartas', cartas);
    g.registry.set('cartasCheckpoint', {});
    g.scene.getScene('Menu').scene.start('Game', { stage, ship: 'interceptor' });
  }, { stage, cartas });
  await page.waitForFunction((stage) => { const s = window.__game.scene.getScene('Game'); return window.__game.scene.isActive('Game') && s.stage?.id === stage && s.ship?.active && s.cartas; }, stage, { timeout: 30000 });
  await page.evaluate(() => {
    const s = window.__game.scene.getScene('Game');
    s.cartas.h.semMesas = true;
    s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
    s.lives = 99;
    s.director.update = () => [];
    s.enemies.enemies.clear(true, true);
    s.spawnBoss();
  });
  await page.waitForFunction(() => { const b = window.__game.scene.getScene('Game').boss; return b && !b.entering; }, null, { timeout: 40000 });
  await page.waitForFunction(() => window.__music.diagnostico().tocando, null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1500);

  const n0 = await page.evaluate(() => window.__som.diagnostico().tocados.length);
  const rec0 = await page.evaluate(() => window.__som.diagnostico().recusadas);
  await page.keyboard.down('Space');
  const amostras = [];
  for (let i = 0; i < 60; i++) {
    const a = await page.evaluate(() => {
      const s = window.__game.scene.getScene('Game');
      s.lives = 99;
      s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
      const b = s.boss;
      const alvo = b?.core ?? b?.sprite;
      if (alvo && s.ship?.body) s.ship.body.reset(Math.max(24, alvo.x - 130), alvo.y);
      const d = window.__som.diagnostico();
      return { duck: window.__music.diagnostico().duckDb, lastro: d.lastro.energia, t: performance.now() };
    });
    amostras.push(a);
    await page.waitForTimeout(250);
  }
  await page.keyboard.up('Space');
  const fim = await page.evaluate(() => window.__som.diagnostico());
  const tocados = fim.tocados.slice(n0);
  const seg = (amostras[amostras.length - 1].t - amostras[0].t) / 1000;
  const conta = (n) => tocados.filter((x) => x === n).length;
  const media = (f) => amostras.reduce((s, a) => s + f(a), 0) / amostras.length;
  const r = {
    caso: rotulo,
    lugar: fim.lugar,
    segundos: +seg.toFixed(1),
    explosoesPorSeg: +(conta('explosao.carta') / seg).toFixed(1),
    acertosPorSeg: +(tocados.filter((x) => x.startsWith('acerto.')).length / seg).toFixed(1),
    lastroMedio: +media((a) => a.lastro).toFixed(2),
    lastroMax: +Math.max(...amostras.map((a) => a.lastro)).toFixed(2),
    trilhaAbaixadaMediaDb: +media((a) => a.duck).toFixed(1),
    trilhaAbaixadaMinDb: +Math.min(...amostras.map((a) => a.duck)).toFixed(1),
    tempoComTrilhaAbaixoDe2Db: `${Math.round((amostras.filter((a) => a.duck <= -2).length / amostras.length) * 100)}%`,
    recusadas: fim.recusadas - rec0,
    trilha: await page.evaluate(() => window.__music.diagnostico().faixa),
  };
  console.log(JSON.stringify(r));
  if (erros.length) console.log('  erros:', erros.slice(0, 2));
  await page.close();
}

for (const [stage, nome] of [[2, 'Capitânia'], [4, 'Guardião']]) {
  await caso(stage, ['WPN_001'], `${nome} sem o Explosivo`);
  await caso(stage, ['WPN_001', 'EFF_001'], `${nome} COM o Explosivo`);
}
await browser.close();
