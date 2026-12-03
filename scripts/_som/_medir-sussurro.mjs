// THE BEAST'S WHISPERS — WHAT LEVEL DO THEY REALLY PLAY AT? (01/12, the sound review). His notes: 25/11 *"os sussurros
// estão baixos demais"* (0.5 → 1.4) and 26/11 *"ainda não consigo escutar os sussurros direito"* (1.4 → 1.75). The voice
// gain has a ceiling (`Voz.teto`: 1, or 1.5 only for a boss in the vacuum), and the F4 is the `interior`. This reads, in
// the game, the chain the loop actually gets: the catalogue volume, the voice's gain, the ambience bus (which yields to a
// sounding soundtrack) and the bed's mid hole — with the F4 track playing and with MÚSICA at 0.
//   npm run dev, then  node scripts/_som/_medir-sussurro.mjs [--porta 5173]
import { chromium } from 'playwright';

const porta = process.argv.includes('--porta') ? process.argv[process.argv.indexOf('--porta') + 1] : '5173';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto(`http://localhost:${porta}/`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 });
await page.waitForTimeout(1200);
await page.keyboard.press('ArrowDown');
await page.evaluate(() => window.__som.contexto().resume());
await page.evaluate(() => window.__game.scene.getScene('Menu').scene.start('Game', { stage: 4, ship: 'interceptor' }));
await page.waitForFunction(() => { const s = window.__game.scene.getScene('Game'); return window.__game.scene.isActive('Game') && s.stage?.id === 4 && s.ship?.active; }, null, { timeout: 30000 });
// a quiet stage: no script, no enemies, the ship untouchable — only the F4 bed and the track
await page.evaluate(() => {
  const s = window.__game.scene.getScene('Game');
  s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
  s.director.update = () => [];
  s.enemies.enemies.clear(true, true);
});
await page.waitForFunction(() => window.__music.diagnostico().tocando, null, { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(3000);

/** The world's RMS (dBFS) over `ms`, read on the world tap (after the place's acoustics, before the limiter). */
const rmsDoMundo = (ms) => page.evaluate((ms) => new Promise((res) => {
  const a = window.__som.escutaDoMundo();
  const buf = new Float32Array(a.fftSize);
  let soma = 0, n = 0;
  const t0 = performance.now();
  const passo = () => {
    a.getFloatTimeDomainData(buf);
    for (const v of buf) { soma += v * v; n++; }
    if (performance.now() - t0 < ms) requestAnimationFrame(passo);
    else res(10 * Math.log10(soma / n + 1e-12));
  };
  passo();
}), ms);

const cadeia = (nome) => page.evaluate((nome) => {
  const S = window.__som;
  const v = S.ativas.find((x) => x.nome === nome);
  const d = S.diagnostico();
  const { SONS } = window.__catalogo ?? {};
  return {
    lugar: d.lugar,
    catalogo: v ? null : 'sem voz',
    base: v ? Math.round(v.base * 1000) / 1000 : null,
    teto: v?.teto ?? null,
    ganhoDaVoz: v ? Math.round(v.ganho.gain.value * 1000) / 1000 : null,
    barraAmbiente: Math.round(d.ganhos.ambiente * 1000) / 1000,
    buracoDb: Math.round(d.buraco * 10) / 10,
    musicaSoa: Math.round(d.musicaSoa * 100) / 100,
    trilha: window.__music.diagnostico().faixa,
  };
}, nome);

const medir = async (rotulo) => {
  const semSussurro = await rmsDoMundo(2500);
  await page.evaluate(() => { window.__sussurro = window.__som.laco('besta.murmurio', 1); });
  await page.waitForTimeout(1500);
  const c = await cadeia('besta.murmurio');
  const comSussurro = await rmsDoMundo(2500);
  await page.evaluate(() => { window.__sussurro?.parar(200); });
  await page.waitForTimeout(800);
  const somaDb = (a, b) => 10 * Math.log10(Math.max(1e-12, 10 ** (b / 10) - 10 ** (a / 10)));
  console.log(rotulo, JSON.stringify({ ...c, mundoSemSussurroDb: +semSussurro.toFixed(1), mundoComSussurroDb: +comSussurro.toFixed(1), sussurroSozinhoDb: +somaDb(semSussurro, comSussurro).toFixed(1) }));
};

const volumeCatalogo = await page.evaluate(async () => (await import('/src/som/catalogoSons.ts')).SONS['besta.murmurio'].volume);
console.log('o catálogo pede', volumeCatalogo);
await medir('COM a trilha');
// MÚSICA at 0: the auto-presence gives the bed back
// (`mudarPref` is the settings screen's own path: records, then `Music.atualizarVolume` + `Som.atualizarVolume`)
const musicaAntes = await page.evaluate(async () => (await import('/src/aplicarPreferencias.ts')).prefs().volume.musica);
const mudou = await page.evaluate(async () => {
  const a = await import('/src/aplicarPreferencias.ts');
  for (let i = 0; i < 12; i++) a.mudarPref('volume.musica', -1);
  return a.prefs().volume.musica === 0;
});
await page.waitForTimeout(2500);
if (mudou) await medir('SEM a trilha (MÚSICA 0)');
else console.log('(a MÚSICA não chegou a 0 — a medida sem trilha ficou de fora)');
// put the player's setting back the way it was (the preferences live in this browser profile's storage only, but still)
await page.evaluate(async (alvo) => {
  const a = await import('/src/aplicarPreferencias.ts');
  for (let i = 0; i < 12 && a.prefs().volume.musica < alvo; i++) a.mudarPref('volume.musica', 1);
}, musicaAntes);
if (erros.length) console.log('erros:', erros.slice(0, 3));
await browser.close();
