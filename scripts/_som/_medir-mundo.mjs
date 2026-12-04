// THE LEVEL OF EACH SOUND OF THE LIVING WORLD (03/12), alone, through the real chain of its place, without the music: the loudest 400 ms (BS.1770, both
// channels) of an event, the mean of a loop. `_calibrar-mundo.py` brings each one to its step.
//   npm run dev, then  node scripts/_som/_medir-mundo.mjs --saida niveis.json [--porta 5174] [--so mundo.f2]
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
await page.goto(`http://localhost:${arg('--porta', '5174')}/`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 }); await page.waitForTimeout(1000); await page.keyboard.press('ArrowDown');
const r = await page.evaluate(async (so) => {
  const { SONS } = await import('/src/som/catalogoSons.ts'); const S = window.__som; const M = window.__music; const ctx = S.contexto(); await ctx.resume(); const esp = (ms) => new Promise((ok) => setTimeout(ok, ms));
  window.__game.scene.getScenes(true).forEach((s) => s.scene.pause()); S.volumes = () => ({ geral: 1, efeitos: 1, musica: 0 }); M.fator = () => 0; S.atualizarVolume(); M.atualizarVolume();
  const sr = ctx.sampleRate; const coef = () => { const f = (f0, G, Q) => { const K = Math.tan(Math.PI * f0 / sr); const Vh = 10 ** (G / 20); const Vb = Vh ** 0.4996667741545416; const a0 = 1 + K / Q + K * K; return [[(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]]; }; const K = Math.tan(Math.PI * 38.13547087602444 / sr); const Q = 0.5003270373238773; const a0 = 1 + K / Q + K * K; return [f(1681.974450955533, 3.999843853973347, 0.7071752369554196), [[1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]]]; };
  const [a, b] = coef(); const k1 = ctx.createIIRFilter(a[0], a[1]); const k2 = ctx.createIIRFilter(b[0], b[1]); S.fimNo.connect(k1).connect(k2); const p = ctx.createScriptProcessor(1024, 2, 1); k2.connect(p); const z = ctx.createGain(); z.gain.value = 0; p.connect(z).connect(ctx.destination);
  let e = []; p.onaudioprocess = (x) => { const L = x.inputBuffer.getChannelData(0); const R = x.inputBuffer.getChannelData(1); let s = 0; for (let i = 0; i < L.length; i++) s += L[i] * L[i] + R[i] * R[i]; e.push(s / L.length); };
  const w = Math.round(0.4 * sr / 1024); const out = []; let lugar = null;
  const nomes = Object.keys(SONS).filter((n) => new RegExp(so).test(n)); const lugarDe = (n) => (/mundo\.cut\.f(Onda|Desmorona|Estala|Costela|Radio|Sopro)/.test(n) ? 'atmosfera' : /mundo\.f1\.cav/.test(n) ? 'caverna' : /mundo\.f1/.test(n) ? 'atmosfera' : /mundo\.f4\.agua/.test(n) ? 'agua' : /mundo\.f4/.test(n) ? 'interior' : 'cabine');
  // (the menu's thunder came by its own timer into the middle of a measurement: only what is measured may sound)
  const tocar = S.tocar.bind(S); S.tocar = (n, o) => (nomes.includes(n) ? tocar(n, o) : null);
  nomes.sort((x, y) => lugarDe(x).localeCompare(lugarDe(y)));
  for (const n of nomes) {
    if (lugarDe(n) !== lugar) { lugar = lugarDe(n); S.trocarDeCena(lugar, 50); await esp(600); S.trazer(nomes.filter((x) => lugarDe(x) === lugar)); for (let i = 0; i < 100 && !nomes.filter((x) => lugarDe(x) === lugar).every((x) => S.tem(x)); i++) await esp(100); }
    if (!S.tem(n)) { out.push({ nome: n, erro: 'não chegou' }); continue; }
    e = []; const d = SONS[n]; const v0 = d.variacao; d.variacao = { tom: 0, vol: 0 }; const l = d.laco ? S.laco(n, 1) : null; if (!l) S.tocar(n, S.achar(n).buffer.numberOfChannels > 1 || /cut[.].*(Radio|Torre|Panico)/.test(n) ? {} : { x: 250 }); await esp(d.laco ? 5000 : S.duracao(n) * 1000 + 250); d.variacao = v0; const s = e.slice(); if (l) l.parar(40); else S.calar(n, 20); await esp(d.distancia ? 500 : 180);
    let m = 0; for (let i = 0; i + w <= s.length; i++) m = Math.max(m, s.slice(i, i + w).reduce((q, x) => q + x, 0) / w); const med = s.reduce((q, x) => q + x, 0) / s.length; const lu = (x) => +(-0.691 + 10 * Math.log10(x + 1e-12)).toFixed(1); out.push({ nome: n, laco: !!d.laco, volume: d.volume, distancia: d.distancia ?? null, lugar, lufs: lu(d.laco ? med : m) });
  }
  return out;
}, arg('--so', 'mundo.'));
await browser.close(); writeFileSync(arg('--saida', 'niveis-mundo.json'), JSON.stringify(r, null, 1)); console.log(r.length, 'medidos', r.filter((x) => x.erro));
