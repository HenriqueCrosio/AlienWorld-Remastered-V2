// THE SWEEP, PART 5 — IS EVERY SOUND HEARD? (02/12). The scale of the game was set in LUFS WITHOUT the music (18/11) and the
// track came to the front the day after (19/11, −27 → −19 LUFS). So: every sound of the catalogue, alone, in its place,
// through the real chain, at the force the game plays it, its loudest moment read per octave — against the track of that
// stage, read the same way at the end of its own chain. `margem` = the best octave (250 Hz–8 kHz) of the sound over the
// track's median. His reference is the X-AELO shot, which he hears well: what sits far under it is not heard while the
// track plays. Plus the LUFS of the loudest 400 ms and the peak BEFORE the safety limiter (over 0 = the limiter holds it).
//   npm run dev, then  node scripts/_som/_varrer-niveis.mjs --json out.json [--parte 0/4] [--so prefixo,prefixo] [--porta 5173] [--qs '?…']
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const porta = arg('--porta', '5173');
const [parte, partes] = arg('--parte', '0/1').split('/').map(Number);
const so = arg('--so', '');
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 }, reducedMotion: 'reduce' });
page.on('pageerror', (e) => console.error('pageerror', String(e)));
page.on('console', (m) => { if (m.text().startsWith('[varre]')) process.stderr.write(`${m.text()}\n`); });
await page.goto(`http://localhost:${porta}/${arg('--qs', '')}`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 });
await page.waitForTimeout(1200);
await page.keyboard.press('ArrowDown');
await page.evaluate(() => window.__som.contexto().resume());

const r = await page.evaluate(async ({ parte, partes, so }) => {
  const S = window.__som; const M = window.__music; const ctx = S.contexto(); const sr = ctx.sampleRate;
  const { SONS } = await import('/src/som/catalogoSons.ts');
  const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
  for (const s of window.__game.scene.getScenes(true)) s.scene.pause();
  const achar = S.achar.bind(S);
  S.achar = (n) => { const s = achar(n); return s ? { def: { ...s.def, variacao: { tom: 0, vol: 0 } }, buffer: s.buffer } : s; };
  // where each one plays: [place, the track of the stage, the force the code uses]
  const onde = (n) => {
    const F = { 1: ['atmosfera', 'f1'], 2: ['cabine', 'f2'], 3: ['cabine', 'f3'], 4: ['interior', 'f4'] };
    const expl = (f) => [...F[f], 0.85 * (f === 2 || f === 3 ? 0.6 : 1)];
    if (/^explosao\.(chefeFim|lastro|implosao|carta)$/.test(n)) return [...F[2], 1];
    if (/^(presenca|voz)[.]/.test(n)) return [...F[/torre/.test(n) ? 1 : /capitania/.test(n) ? 2 : /serpente|enguia/.test(n) ? 3 : 4], 1];
    if (n === 'explosao.carne') return expl(4);
    if (n === 'explosao.biomec') return expl(3);
    if (n.startsWith('explosao.drone')) return [...F[2], 0.6];
    if (n === 'explosao.luz') return [...F[3], 0.77];
    if (n.startsWith('explosao.')) return expl(2);
    if (/^amb\.menu|^fx\.menu/.test(n)) return ['atmosfera', 'menu', 1];
    if (/^amb\.hangar|^fx\.hangar/.test(n)) return ['atmosfera', 'menu', 1];
    if (n === 'amb.amanhecer') return ['atmosfera', 'final', 1];
    if (/^amb\.f1\.caverna|^fx\.f1\.aranha/.test(n)) return ['caverna', 'f1', 1];
    if (/^(amb|fx)\.f1|^chefe\.torre|^torre\.|^momento\.f1/.test(n)) return [...F[1], 1];
    if (/^amb\.f4\.agua|^fx\.f4\.(agua\.desce|golfinho)/.test(n)) return ['agua', 'f4', 1];
    if (/^(amb|fx)\.f4|^guardiao|^predador|^besta|^larva|^pupa|^mosca|^tubo|^esporo|^esfincter|^acerto\.carne|^porta/.test(n)) {
      if (n === 'besta.coracao.batida') return [...F[4], 0.85];
      return [...F[4], 1];
    }
    if (/^(amb|fx)\.f3|^serpente|^enguia|^lula|^aguaviva|^aranha|^sensor/.test(n)) return [...F[3], 1];
    if (/^amb\.cut\.leviata|^cut\.leviata/.test(n)) return ['cabine', null, 1];
    if (/^amb\.cut|^cut\.|^momento\.aurora/.test(n)) return ['cabine', null, 1];
    if (/^fim\.(rasgo|descompressao)/.test(n)) return ['interior', 'final', 1];
    if (/^fim\.(ferida|queda)|^amb\.fim\.ferida/.test(n)) return ['cabine', 'final', 1];
    if (/^fim\.|^amb\.fim/.test(n)) return ['atmosfera', 'final', 1];
    return [...F[2], 1];
  };
  // ---- FFT octaves
  const N = 4096; const hann = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
  const fft = (re, im) => { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let len = 2; len <= n; len <<= 1) { const a = (-2 * Math.PI) / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k); const q = i + k + len / 2; const x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c; re[q] = re[i + k] - x; im[q] = im[i + k] - y; re[i + k] += x; im[i + k] += y; } } };
  const OIT = [125, 250, 500, 1000, 2000, 4000, 8000];
  /** power (dBFS) per octave of x[a..b) (mono) */
  const oitavas = (x, a, b) => {
    const P = OIT.map(() => 0); let k = 0;
    const faz = (ini) => { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = (x[ini + i] ?? 0) * hann[i]; fft(re, im); for (let i = 1; i < N / 2; i++) { const f = (i * sr) / N; const o = OIT.findIndex((c) => f >= c / Math.SQRT2 && f < c * Math.SQRT2); if (o >= 0) P[o] += (re[i] * re[i] + im[i] * im[i]) * 2; } k++; };
    if (b - a <= N) faz(Math.max(0, Math.round((a + b) / 2 - N / 2))); else for (let i = a; i + N <= b; i += N / 2) faz(i);
    return P.map((p) => 10 * Math.log10(p / k / (N * N * 0.375) + 1e-14));
  };
  const gravador = (no) => { const sp = ctx.createScriptProcessor(4096, 2, 2); const z = ctx.createGain(); z.gain.value = 0; let L = [], R = [], on = false; sp.onaudioprocess = (e) => { if (!on) return; L.push(new Float32Array(e.inputBuffer.getChannelData(0))); R.push(new Float32Array(e.inputBuffer.getChannelData(1))); }; no.connect(sp).connect(z).connect(ctx.destination); const junta = (bs) => { const o = new Float32Array(bs.reduce((a, b) => a + b.length, 0)); let p = 0; for (const b of bs) { o.set(b, p); p += b.length; } return o; }; return { ini: () => { L = []; R = []; on = true; }, fim: () => { on = false; return [junta(L), junta(R)]; } }; };
  const pesar = async (pcm) => { const off = new OfflineAudioContext(1, Math.max(1, pcm.length), sr); const b = off.createBuffer(1, Math.max(1, pcm.length), sr); b.copyToChannel(pcm, 0); const src = off.createBufferSource(); src.buffer = b; const pre = off.createBiquadFilter(); pre.type = 'highshelf'; pre.frequency.value = 1681; pre.gain.value = 4; const rlb = off.createBiquadFilter(); rlb.type = 'highpass'; rlb.frequency.value = 38; rlb.Q.value = 0.5; src.connect(pre).connect(rlb).connect(off.destination); src.start(); return (await off.startRendering()).getChannelData(0); };
  const rms = (x, a, n) => { let s = 0; for (let i = a; i < Math.min(x.length, a + n); i++) s += x[i] * x[i]; return s / n; };

  // ---- the tracks (the end of their chain, at the level of the situation)
  const trilhas = {};
  const gm = gravador(M.saidaNo);
  const cena = window.__game.scene.getScene('Menu');
  for (const t of ['menu', 'f1', 'f2', 'f3', 'f4', 'final']) {
    M.play(cena, t, 50);
    const t0 = performance.now(); while (!(M.atual?.track === t && M.atual.tocando && M.atual.el.duration > 0) && performance.now() - t0 < 15000) await espera(100);
    const js = [];
    for (const k of [0.15, 0.3, 0.45, 0.6, 0.75]) { M.atual.el.currentTime = M.atual.el.duration * k; await espera(700); gm.ini(); await espera(2500); const [L, R] = gm.fim(); const m = L.map((v, i) => (v + R[i]) / 2); js.push(oitavas(m, 0, m.length)); }
    trilhas[t] = OIT.map((_, o) => js.map((j) => j[o]).sort((a, b) => a - b)[2]);
  }
  M.stop(cena, 50); await espera(400);
  // (the bed yields as if the track were playing)
  S.musicaSoando(1, 0);

  const gw = gravador(S.fimNo); const gp = gravador(S.abafoNo);
  const out = [];
  const pre = so.split(','); let nomes = Object.keys(SONS).filter((n) => pre.some((q) => n.startsWith(q))); nomes = nomes.filter((_, i) => i % partes === parte);
  if (!nomes.includes('nave.xaelo.tiro')) nomes.unshift('nave.xaelo.tiro');
  let feito = 0;
  for (const nome of nomes) {
    const s = S.achar(nome); if (!s) { out.push({ nome, falta: true }); continue; }
    const [lugar, trilha, forca] = onde(nome);
    S.trocarDeCena(lugar, 20); await espera(260);
    S.musicaSoa = 1; S.aplicarCamadas(0);
    const laco = !!s.def.laco; const dur = s.buffer.duration;
    gw.ini(); gp.ini();
    let l = null;
    if (laco) { l = S.laco(nome, 1, nome.startsWith('presenca.') ? { x: 192 } : undefined); await espera(Math.min(6000, Math.max(2500, dur * 1000))); } else { S.tocar(nome, { x: 192, forca }); await espera(Math.min(7000, dur * 1000 + 350)); }
    const [L, R] = gw.fim(); const [pl, pr] = gp.fim(); l?.parar(20);
    const m = L.map((v, i) => (v + R[i]) / 2);
    const [kl, kr] = [await pesar(L), await pesar(R)];
    const w = Math.round(0.4 * sr); let melhor = 0;
    for (let i = 0; i + w <= kl.length; i += w >> 2) melhor = Math.max(melhor, rms(kl, i, w) + rms(kr, i, w));
    // the loudest moment as the ear integrates it: 400 ms for what is long, 120 ms for what is short
    const j = Math.round((dur < 0.5 ? 0.12 : 0.4) * sr); let a = 0, top = 0; for (let i = 0; i + j <= kl.length; i += j >> 2) { const e = rms(kl, i, j) + rms(kr, i, j); if (e > top) { top = e; a = i; } }
    // (a loop: its mean; a one-shot: the loudest 85 ms of EACH octave anywhere in it — a fixed window lost the attack of the
    // short ones: the first pass said the small metal hit was not there and the second that it was)
    let banda;
    if (laco) banda = oitavas(m, Math.round(0.3 * sr), m.length);
    else { banda = OIT.map(() => -140); const ate = Math.min(m.length - N, Math.round((dur + 0.4) * sr)); for (let i = 0; i < ate; i += 768) { if (rms(m, i, N) < top * 1e-4) continue; const o = oitavas(m, i, i + N); banda = banda.map((v, k) => Math.max(v, o[k])); } }
    let pico = 0; for (const x of [pl, pr]) for (const v of x) pico = Math.max(pico, Math.abs(v));
    const T = trilha ? trilhas[trilha] : null;
    const dif = T ? banda.map((b, o) => b - T[o]) : null;
    out.push({ nome, lugar, trilha, forca, laco, camada: s.def.camada, volume: s.def.volume, dur: +dur.toFixed(2), lufs: +(-0.691 + 10 * Math.log10(melhor + 1e-12)).toFixed(1), pico: +(20 * Math.log10(pico + 1e-7)).toFixed(1), banda: banda.map((v) => +v.toFixed(1)), dif: dif?.map((v) => +v.toFixed(1)) ?? null, margem: dif ? +Math.max(...dif.slice(1)).toFixed(1) : null, clareza: dif ? +Math.max(dif[3], dif[4], dif[5]).toFixed(1) : null });
    if (++feito % 20 === 0) console.log(`[varre] parte ${parte}: ${feito}/${nomes.length}`);
  }
  return { trilhas, out };
}, { parte, partes, so });
await browser.close();
writeFileSync(arg('--json', 'niveis.json'), JSON.stringify(r, null, 1));
console.log(`${r.out.length} sons medidos`);
