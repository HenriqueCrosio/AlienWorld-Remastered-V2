// 02/12 — THE STAGE STOPS AND ITS SOUNDS STOP WITH IT (his call: the pause and the card table). A warning of 2 s is cut by the
// pause at ~0.5 s: while the window is open it makes no sound and does not run out; when it closes it goes on from where it was.
// The same under the card table. A fading sound and a loop come back too; the place and the engine keep sounding.
//   npm run dev  in another terminal, then  node scripts/test-som-congelar-jogo.mjs [--porta 5173]
import { chromium } from 'playwright';
let falhas = 0;
const ok = (c, m, e) => { console.log(`${c ? '✔' : '✘'} ${m}${!c && e !== undefined ? `  ${JSON.stringify(e)}` : ''}`); if (!c) falhas++; };
const porta = process.argv.includes('--porta') ? process.argv[process.argv.indexOf('--porta') + 1] : '5173';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
const erros = []; page.on('pageerror', (e) => erros.push(String(e)));
await page.goto(`http://localhost:${porta}/`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 });
await page.waitForTimeout(1200); await page.keyboard.press('ArrowDown');
await page.evaluate(() => window.__som.contexto().resume());
await page.evaluate(() => { window.__game.scene.getScene('Menu').scene.start('Game', { stage: 4, ship: 'interceptor' }); });
await page.waitForFunction(() => { const s = window.__game.scene.getScene('Game'); return window.__game.scene.isActive('Game') && s.stage?.id === 4 && s.ship?.active && s.cartas; }, null, { timeout: 60000 });
await page.waitForTimeout(1500);
const medir = (como) => page.evaluate(async (como) => {
  const g = window.__game; const s = g.scene.getScene('Game'); const S = window.__som; const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  s.invulnerableUntil = Number.MAX_SAFE_INTEGER; s.director.update = () => []; s.enemies.enemies.clear(true, true);
  for (const v of S.ativas) if (v.camada === 'acao') S.calar(v.nome, 10);
  await espera(300);
  const dur = S.duracao('besta.coracao.volta'); const laco = S.laco('chefe.torre.motor', 1); S.tocar('besta.coracao.volta', { x: 100, xFim: 300 }); S.tocar('predador.urro', { x: 200, some: { em: 1, ms: 400 } });
  await espera(500);
  if (como === 'pausa') s.scene.pause(); else { s.cartas.h.semMesas = false; s.cartas.abrirMesa('teste', 'TESTE'); }
  if (como === 'pausa') { const ab = await import('/src/pausa/abrirPausa.ts'); s.scene.resume(); ab.abrirPausa(s, { tipo: 'fase', reiniciar: () => {}, sair: () => {} }); }
  await espera(300);
  const parada = g.scene.isPaused('Game'); const mudo = await S.picoDaAcao(600);
  await espera(dur * 1000 + 800);
  const vivos = ['besta.coracao.volta', 'predador.urro', 'chefe.torre.motor'].map((n) => S.tocando(n));
  const fundo = S.ativas.filter((v) => v.camada !== 'acao').map((v) => v.nome);
  if (como === 'pausa') g.scene.getScene('Pausa').fechar(performance.now()); else { (g.scene.getScene('Cartas')?.scene ?? g.scene).stop('Cartas'); s.scene.resume(); }
  const volta = await S.picoDaAcao(700);
  const t0 = performance.now(); while (S.tocando('besta.coracao.volta') && performance.now() - t0 < 6000) await espera(40);
  const resto = (performance.now() - t0) / 1000 + 0.7; const urro = S.tocando('predador.urro'); const motor = S.tocando('chefe.torre.motor'); laco.parar(50);
  return { dur, parada, mudo, vivos, fundo, volta, resto, urro, motor };
}, como);
for (const como of ['pausa', 'mesa']) {
  const r = await medir(como);
  console.log(`\n── ${como}`);
  ok(r.parada, 'the stage is paused');
  ok(r.mudo < 0.01, `the action makes no sound while it is stopped (${r.mudo.toFixed(4)})`);
  ok(r.vivos.every(Boolean), 'and nothing runs out: the warning, the fading roar and the loop are still there after longer than they last', r.vivos);
  ok(r.fundo.some((n) => n.startsWith('amb.')), 'the place keeps sounding', r.fundo);
  ok(r.volta > 0.02, `they go on when it comes back (${r.volta.toFixed(3)})`);
  ok(Math.abs(r.resto - (r.dur - 0.5)) < 0.6, `the warning ends after the REST of it (${r.resto.toFixed(2)} s of ${(r.dur - 0.5).toFixed(2)})`);
  ok(!r.urro && r.motor, 'the roar finished its fade, the loop is still playing', [r.urro, r.motor]);
  await page.waitForTimeout(800);
}
ok(!erros.length, 'no page errors', erros);
await browser.close();
console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo');
process.exitCode = falhas ? 1 : 0;
