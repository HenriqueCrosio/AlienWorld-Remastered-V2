// THE BEAST'S DARK, AS IT SOUNDS (02/12; him on the whispers: *"Sobre os sussurros, é preciso rever então"*). The F4 quiet
// (no script, no enemy), the track put into the dark exactly as the Beast does it (`Music.escuro(Predador.ESCURO_TRILHA)`),
// then, one at a time on the world's output: the whispers' loop alone, the eyes' murmur alone, and one heartbeat — the
// whispers' mean level against the beat's loudest 400 ms. Plus what the chain gives the whispers (the voice's gain, the
// bed's bus, its hole) and the track's own level in the dark.
//   npm run dev, then  node scripts/_som/_medir-breu.mjs [--porta 5173] [--qs '?sus=3']
import { chromium } from 'playwright';

const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const porta = arg('--porta', '5173');
const qs = arg('--qs', '');
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto(`http://localhost:${porta}/${qs}`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 });
await page.waitForTimeout(1200);
await page.keyboard.press('ArrowDown');
await page.evaluate(() => window.__som.contexto().resume());
await page.evaluate(() => window.__game.scene.getScene('Menu').scene.start('Game', { stage: 4, ship: 'interceptor' }));
await page.waitForFunction(() => { const s = window.__game.scene.getScene('Game'); return window.__game.scene.isActive('Game') && s.stage?.id === 4 && s.ship?.active; }, null, { timeout: 30000 });
await page.evaluate(() => {
  const s = window.__game.scene.getScene('Game');
  s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
  s.director.update = () => [];
  s.enemies.enemies.clear(true, true);
  s.cartas && (s.cartas.h.semMesas = true);
});
await page.waitForFunction(() => window.__music.diagnostico().tocando, null, { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(2500);
// the dark, as the Beast puts it; the world's other layers quiet (the engine and the F4 bed are not the question here)
const escuro = await page.evaluate(async () => {
  const { Predador } = await import('/src/entities/Predador.ts');
  window.__game.scene.pause('Game');
  // every other voice and stream of the F4 out (the stage is paused: nothing restarts them) — the place and the buses stay
  window.__som.trocarDeCena('interior', 50);
  // (after it: since 02/12 a scene change opens the track again)
  await new Promise((r) => setTimeout(r, 100));
  window.__music.escuro(Predador.ESCURO_TRILHA, 0);
  return Predador.ESCURO_TRILHA;
});
await page.waitForTimeout(1500);

/** Records `ms` of the world's output (after its limiter) and of the track's: mean dBFS, loudest 400 ms dBFS, peak. */
const gravar = (ms) => page.evaluate(async (ms) => {
  const ctx = window.__som.contexto();
  const rec = (no) => {
    const sp = ctx.createScriptProcessor(4096, 2, 2); const mudo = ctx.createGain(); mudo.gain.value = 0; const B = [];
    sp.onaudioprocess = (e) => { const L = e.inputBuffer.getChannelData(0); const R = e.inputBuffer.getChannelData(1); const m = new Float32Array(L.length); for (let i = 0; i < L.length; i++) m[i] = 0.5 * (L[i] + R[i]); B.push(m); };
    no.connect(sp).connect(mudo).connect(ctx.destination);
    return () => { no.disconnect(sp); sp.disconnect(); return B; };
  };
  const pW = rec(window.__som.fimNo); const pM = rec(window.__music.saidaNo);
  await new Promise((r) => setTimeout(r, ms));
  const nivel = (B) => {
    const x = new Float32Array(B.reduce((a, b) => a + b.length, 0)); let o = 0; for (const b of B) { x.set(b, o); o += b.length; }
    let e = 0; let pico = 0; for (const v of x) { e += v * v; pico = Math.max(pico, Math.abs(v)); }
    const w = Math.round(ctx.sampleRate * 0.4); let max = 0;
    for (let i = 0; i + w <= x.length; i += Math.round(w / 4)) { let s = 0; for (let j = i; j < i + w; j++) s += x[j] * x[j]; max = Math.max(max, s / w); }
    const db = (p) => 10 * Math.log10(p + 1e-14);
    return { media: +db(e / Math.max(1, x.length)).toFixed(1), max400: +db(max).toFixed(1), pico: +(20 * Math.log10(pico + 1e-9)).toFixed(1) };
  };
  return { mundo: nivel(pW()), trilha: nivel(pM()) };
}, ms);
const calarFundo = () => page.evaluate(() => { const s = window.__som; for (const c of ['ambiente', 'motor']) { const b = s.barras[c]; b.gain.cancelScheduledValues(0); b.gain.value = 0; } });
const fundoDeVolta = () => page.evaluate(() => window.__som.atualizarVolume());

const silencio = await gravar(1500);
const cadeia = async (nome) => page.evaluate((nome) => {
  const S = window.__som; const v = S.ativas.find((x) => x.nome === nome); const d = S.diagnostico();
  return { ganhoDaVoz: v ? +v.ganho.gain.value.toFixed(3) : null, barraAmbiente: +d.ganhos.ambiente.toFixed(3), buracoDb: +d.buraco.toFixed(1), musicaSoa: +d.musicaSoa.toFixed(2) };
}, nome);
// (the F4 bed lives on the same layer as the whispers: the loop ALONE = the world with it − the world just before, in power)
const sozinho = (com, sem) => +(10 * Math.log10(Math.max(1e-14, 10 ** (com / 10) - 10 ** (sem / 10)))).toFixed(1);
const laco = async (nome) => {
  const antes = (await gravar(2500)).mundo;
  await page.evaluate((nome) => { window.__l = window.__som.laco(nome, 1); }, nome);
  await page.waitForTimeout(1200);
  const c = await cadeia(nome);
  const r = await gravar(3000);
  await page.evaluate(() => window.__l?.parar(150));
  await page.waitForTimeout(900);
  return { ...c, ...r.mundo, media: sozinho(r.mundo.media, antes.media) };
};
const sus = await laco('besta.murmurio');
const olhos = await laco('besta.murmurio.olhos');
// one beat (its own sound alone: the bed's layers quiet so only the beat is read)
await calarFundo();
await page.evaluate(() => window.__som.tocar('besta.coracao.batida'));
const bat = (await gravar(1600)).mundo;
await fundoDeVolta();
await browser.close();

console.log(`a trilha no escuro (${escuro.hz} Hz, ${escuro.db} dB): média ${silencio.trilha.media} dBFS · o mundo parado ${silencio.mundo.media} dBFS`);
console.log(`sussurros (laço)   ganho da voz ${sus.ganhoDaVoz} · barra ambiente ${sus.barraAmbiente} · buraco ${sus.buracoDb} dB · música soando ${sus.musicaSoa} → média ${sus.media} dBFS, pico ${sus.pico}`);
console.log(`murmúrio dos olhos ganho da voz ${olhos.ganhoDaVoz} → média ${olhos.media} dBFS, pico ${olhos.pico}`);
console.log(`uma batida         400 ms mais altos ${bat.max400} dBFS, pico ${bat.pico}`);
console.log(`→ a batida sobre os sussurros: ${(bat.max400 - sus.media).toFixed(1)} dB · os sussurros sobre a trilha no escuro: ${(sus.media - silencio.trilha.media).toFixed(1)} dB`);
if (erros.length) console.log('ERROS:', erros.join(' | '));
