// WHERE A SOUND IS, TO TWO EARS (04/12): each voice is a mono file and its path around the head (x right, y up, z ahead), rendered by the browser's own measured ears (HRTF panner) offline, so the game plays a plain stereo file.
//   node scripts/_som/_espaco.mjs <trabalho.json>      { sr, n, saida, vozes: [{ arquivo (f32 mono), passo (s), x: [], y: [], z: [] }] } → saida (f32 stereo)
import { readFileSync, writeFileSync } from 'node:fs'; import { chromium } from 'playwright';
const J = JSON.parse(readFileSync(process.argv[2], 'utf8')); const b = await chromium.launch(); const p = await b.newPage(); await p.goto('about:blank');
const vozes = J.vozes.map((v) => ({ ...v, dados: readFileSync(v.arquivo).toString('base64') }));
const r = await p.evaluate(async ({ sr, n, vozes }) => {
  const ctx = new OfflineAudioContext(2, n, sr), L = ctx.listener; if (L.positionX) { L.forwardX.value = 0; L.forwardY.value = 0; L.forwardZ.value = -1; }
  for (const v of vozes) {
    const bin = Uint8Array.from(atob(v.dados), (c) => c.charCodeAt(0)), f = new Float32Array(bin.buffer), B = ctx.createBuffer(1, f.length, sr); B.copyToChannel(f, 0); const s = ctx.createBufferSource(); s.buffer = B;
    const q = new PannerNode(ctx, { panningModel: 'HRTF', distanceModel: 'linear', rolloffFactor: 0 }), T = (v.x.length - 1) * v.passo;
    q.positionX.setValueCurveAtTime(Float32Array.from(v.x), 0, T); q.positionY.setValueCurveAtTime(Float32Array.from(v.y), 0, T); q.positionZ.setValueCurveAtTime(Float32Array.from(v.z, (z) => -z), 0, T);
    s.connect(q).connect(ctx.destination); s.start();
  }
  const o = await ctx.startRendering(), a = o.getChannelData(0), c = o.getChannelData(1), y = new Float32Array(2 * a.length); for (let i = 0; i < a.length; i++) { y[2 * i] = a[i]; y[2 * i + 1] = c[i]; }
  const u = new Uint8Array(y.buffer); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(t);
}, { sr: J.sr, n: J.n, vozes });
writeFileSync(J.saida, Buffer.from(r, 'base64')); await b.close();
