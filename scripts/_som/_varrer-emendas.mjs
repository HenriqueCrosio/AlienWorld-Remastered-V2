// THE SWEEP, PART 3 — THE SEAM OF EVERY LOOP, AS THE BROWSER PLAYS IT (02/12). The file analysis says where to look; this
// one takes the DECODED buffer of each loop (resampled to the device's rate, what the player loops) and measures the join:
//   - the CLICK: the energy over 1 kHz in the 4 ms around the join against the loudest 4 ms of the 300 ms on each side
//     (over 0 dB = the join is the sharpest thing there) and against the loop's own level;
//   - the STEP: the level of the 100 ms before against the 100 ms after;
//   - the HOLE: how long the loop stays 25 dB under its own level (a bed that goes away and comes back).
//   npm run dev, then  node scripts/_som/_varrer-emendas.mjs [--porta 5173] [--todos]
import { chromium } from 'playwright';
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const porta = arg('--porta', '5173');
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
await page.goto(`http://localhost:${porta}/${arg('--qs', '')}`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 });
const r = await page.evaluate(async () => {
  const { SONS } = await import('/src/som/catalogoSons.ts');
  const S = window.__som; const ctx = S.contexto(); const out = [];
  await ctx.resume(); await new Promise((r) => setTimeout(r, 300));
  // (02/12: the player sews the seam the first time it plays a loop — play each one, silent, before reading it)
  for (const s of window.__game.scene.getScenes(true)) s.scene.pause();
  const db = (p) => 10 * Math.log10(p + 1e-14);
  for (const [nome, d] of Object.entries(SONS)) {
    if (!d.laco) continue;
    const b = S.cache.get(`sfx:${nome}`); if (!(b instanceof AudioBuffer)) continue;
    S.laco(nome, 0)?.parar(0);
    const sr = b.sampleRate; const n = b.length; const m = new Float32Array(n);
    for (let c = 0; c < b.numberOfChannels; c++) { const x = b.getChannelData(c); for (let i = 0; i < n; i++) m[i] += x[i] / b.numberOfChannels; }
    // two laps rendered, the second half of the first + the first half of the second, high-passed at 1 kHz
    const J = Math.min(n, Math.round(sr * 0.5)); const tira = new Float32Array(2 * J); tira.set(m.subarray(n - J), 0); tira.set(m.subarray(0, J), J);
    const passa = async (x, hz) => { const off = new OfflineAudioContext(1, x.length, sr); const bb = off.createBuffer(1, x.length, sr); bb.copyToChannel(x, 0); const s = off.createBufferSource(); s.buffer = bb; let no = s; for (let i = 0; i < 2; i++) { const f = off.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hz; no = no.connect(f); } no.connect(off.destination); s.start(); return (await off.startRendering()).getChannelData(0); };
    const h = await passa(tira, 1000);
    const w = Math.round(sr * 0.004); const e = (x, a) => { let s = 0; for (let i = Math.max(0, a); i < Math.min(x.length, a + w); i++) s += x[i] * x[i]; return s / w; };
    const clique = Math.max(e(h, J - Math.round(w / 2)), e(h, J), e(h, J - w));
    let viz = 0; const jan = Math.round(sr * 0.3);
    for (let a = J - jan; a < J - 2 * w; a += w >> 1) viz = Math.max(viz, e(h, a));
    for (let a = J + 2 * w; a < J + jan; a += w >> 1) viz = Math.max(viz, e(h, a));
    let tot = 0; for (const v of m) tot += v * v; tot /= n;
    const g = Math.round(sr * 0.1); const en = (a, k) => { let s = 0; for (let i = a; i < a + k; i++) s += m[i] * m[i]; return s / k; };
    const degrau = db(en(0, g)) - db(en(n - g, g));
    // holes: 100 ms windows 25 dB under the loop's level
    let furo = 0; let maior = 0; let atual = 0; let antes = null; let passo = 0;
    for (let a = 0; a + g <= n; a += g) { const v = db(en(a, g)); if (v < db(tot) - 25) { furo++; atual++; maior = Math.max(maior, atual); } else atual = 0; if (antes !== null) passo = Math.max(passo, Math.abs(v - antes)); antes = v; }
    out.push({ nome, dur: b.duration, sr, salto: Math.abs(m[0] - m[n - 1]), cliqueContraVizinho: db(clique) - db(viz), cliqueContraSom: db(clique) - db(tot), cliqueDb: db(clique) + 20 * Math.log10(d.volume), degrau, maiorPasso: passo, furoS: maior * 0.1, furoTotal: (furo * 0.1) / b.duration });
  }
  return { sr: ctx.sampleRate, out };
});
await browser.close();
console.log(`o contexto toca a ${r.sr} Hz`);
const todos = process.argv.includes('--todos');
for (const l of r.out.sort((a, b) => b.cliqueContraSom - a.cliqueContraSom)) {
  const ruim = (l.cliqueContraVizinho > 3 && l.cliqueContraSom > -45) || Math.abs(l.degrau) > Math.max(6, l.maiorPasso) || l.furoTotal > 0.2;
  if (!ruim && !todos) continue;
  console.log(`${ruim ? '✘' : ' '} ${l.nome.padEnd(32)} ${l.dur.toFixed(1).padStart(5)} s · clique ${l.cliqueContraVizinho.toFixed(1).padStart(6)} dB sobre o vizinho, ${l.cliqueContraSom.toFixed(1).padStart(6)} do som (${l.cliqueDb.toFixed(0)} dBFS) · degrau ${l.degrau.toFixed(1).padStart(6)} (maior passo do som ${l.maiorPasso.toFixed(0)}) · mudo ${(l.furoTotal * 100).toFixed(0)} % (${l.furoS.toFixed(1)} s seguidos)`);
}
