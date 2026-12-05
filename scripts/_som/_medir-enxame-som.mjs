// THE DRONE CLOUDS, HEARD (01/12, the sound review): the F2's sequence of three big clouds (t82–89 since 01/12) with the
// fire chain — the densest moment of the game. Sampled every 250 ms: the voices sounding, the refused ones, the drone
// blasts per second against the 4 voices that sound has (each new one over the cap CUTS the oldest: its tail is lost),
// the soundtrack's duck, the lastro; and the peak at the very end of the chain (after the safety limiter) and how much
// the limiter had to shave.   npm run dev, then  node scripts/_som/_medir-enxame-som.mjs [--porta 5173]
import { chromium } from 'playwright';

const porta = process.argv.includes('--porta') ? process.argv[process.argv.indexOf('--porta') + 1] : '5173';
const MAO = ['WPN_001', 'WPN_004', 'EFF_004', 'EFF_006', 'EFF_001'];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto(`http://localhost:${porta}/`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 });
await page.waitForTimeout(1200);
await page.keyboard.press('ArrowDown');
await page.evaluate(() => window.__som.contexto().resume());
await page.evaluate((mao) => {
  const g = window.__game;
  g.registry.set('cartas', mao);
  g.registry.set('cartasCheckpoint', {});
  g.scene.getScene('Menu').scene.start('Game', { stage: 2, ship: 'interceptor' });
}, MAO);
await page.waitForFunction(() => { const s = window.__game.scene.getScene('Game'); return window.__game.scene.isActive('Game') && s.stage?.id === 2 && s.ship?.active && s.cartas; }, null, { timeout: 30000 });
await page.evaluate(() => {
  const s = window.__game.scene.getScene('Game');
  s.cartas.h.semMesas = true;
  s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
  s.lives = 99;
  s.elapsed = 81;
  s.director.skipTo(81);
});
await page.waitForFunction(() => window.__music.diagnostico().tocando, null, { timeout: 15000 }).catch(() => {});
const duracao = await page.evaluate(() => {
  const c = window.__som.cache;
  const b = c?.get?.('sfx:explosao.drone');
  return b?.duration ?? null;
});
const n0 = await page.evaluate(() => window.__som.diagnostico().tocados.length);
const rec0 = await page.evaluate(() => window.__som.diagnostico().recusadas);
const picoP = page.evaluate(() => window.__som.picoDaSaida(11000));
await page.keyboard.down('Space');
const amostras = [];
for (let i = 0; i < 44; i++) {
  const a = await page.evaluate((i) => {
    const s = window.__game.scene.getScene('Game');
    s.lives = 99;
    s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
    if (s.ship?.body) s.ship.body.reset(70, 108 + Math.sin(i / 3) * 50);
    const d = window.__som.diagnostico();
    return { t: Math.round(s.elapsed * 10) / 10, vozes: d.vozes.length, drones: d.vozes.filter((v) => v === 'explosao.drone').length, duck: window.__music.diagnostico().duckDb, lastro: d.lastro.energia };
  }, i);
  amostras.push(a);
  await page.waitForTimeout(250);
}
await page.keyboard.up('Space');
const pico = await picoP;
const fim = await page.evaluate(() => window.__som.diagnostico());
const tocados = fim.tocados.slice(n0);
const seg = 11;
const conta = (n) => tocados.filter((x) => x === n).length;
const porNome = {};
for (const n of tocados) porNome[n] = (porNome[n] ?? 0) + 1;
const top = Object.entries(porNome).sort((a, b) => b[1] - a[1]).slice(0, 10);
const media = (f) => amostras.reduce((s, a) => s + f(a), 0) / amostras.length;
const blastsPorSeg = conta('explosao.drone') / seg;
console.log(JSON.stringify({
  janela: `${amostras[0].t}–${amostras[amostras.length - 1].t}`,
  vozesMedia: +media((a) => a.vozes).toFixed(1),
  vozesMax: Math.max(...amostras.map((a) => a.vozes)),
  explosaoDronePorSeg: +blastsPorSeg.toFixed(1),
  explosaoDroneDuracaoS: duracao && +duracao.toFixed(2),
  // with 4 voices and blasts arriving faster than 4 per duration, each blast lives ~4/rate seconds before being cut
  vidaMediaDeUmaExplosaoS: blastsPorSeg > 0 ? +Math.min(duracao ?? 9, 4 / blastsPorSeg).toFixed(2) : null,
  recusadas: fim.recusadas - rec0,
  trilhaAbaixadaMediaDb: +media((a) => a.duck).toFixed(1),
  trilhaAbaixadaMinDb: +Math.min(...amostras.map((a) => a.duck)).toFixed(1),
  lastroMedio: +media((a) => a.lastro).toFixed(2),
  picoNaSaida: pico,
  maisTocados: top,
}, null, 1));
if (erros.length) console.log('erros:', erros.slice(0, 3));
await browser.close();
