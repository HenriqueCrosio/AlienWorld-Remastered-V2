// THE SWEEP, PART 6 — DOES THE MIX HOLD WHEN THE PLAYER MOVES THE VOLUMES? (02/12). The relation between the track and the world
// must not depend on GERAL (it is one knob for everything). The same chain of big blasts over the F2, at GERAL 10 / 7 / 4:
// how deep the track's duck goes and where it sits against the world; and what each control leaves when it is at 0.
//   npm run dev, then  node scripts/_som/_varrer-mistura.mjs [--porta 5173]
import { chromium } from 'playwright';
const porta = process.argv.includes('--porta') ? process.argv[process.argv.indexOf('--porta') + 1] : '5173';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
await page.goto(`http://localhost:${porta}/`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 });
await page.waitForTimeout(1200); await page.keyboard.press('ArrowDown');
await page.evaluate(() => window.__som.contexto().resume());
await page.evaluate(() => { window.__game.scene.getScene('Menu').scene.start('Game', { stage: 2, ship: 'interceptor' }); });
await page.waitForFunction(() => window.__game.scene.isActive('Game') && window.__game.scene.getScene('Game').ship?.active && window.__music.diagnostico().tocando, null, { timeout: 60000 });
const r = await page.evaluate(async () => {
  const S = window.__som; const M = window.__music; const ctx = S.contexto(); const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
  window.__game.scene.pause('Game'); const out = [];
  const rmsDe = (no) => { const a = ctx.createAnalyser(); a.fftSize = 2048; no.connect(a); const b = new Float32Array(2048); let e = 0, n = 0; const t = setInterval(() => { a.getFloatTimeDomainData(b); for (const v of b) e += v * v; n += b.length; }, 40); return () => { clearInterval(t); no.disconnect(a); return +(10 * Math.log10(e / Math.max(1, n) + 1e-12)).toFixed(1); }; };
  for (const [geral, efeitos, musica] of [[1, 1, 1], [0.7, 1, 1], [0.4, 1, 1], [1, 0.5, 1], [1, 1, 0.5], [1, 0, 1], [1, 1, 0], [0, 1, 1]]) {
    S.volumes = () => ({ geral, efeitos, musica }); M.fator = () => geral * musica; S.atualizarVolume(); M.atualizarVolume(); await espera(1800);
    let fundo = 0; const pm = rmsDe(M.saidaNo); const pw = rmsDe(S.fimNo); const t0 = performance.now(); let k = 0;
    while (performance.now() - t0 < 3000) { if (k++ % 5 === 0) S.tocar(k % 2 ? 'explosao.chefeFim' : 'explosao.metalGrande', { x: 192 }); fundo = Math.min(fundo, M.diagnostico().duckDb); await espera(100); }
    out.push({ geral, efeitos, musica, duck: +fundo.toFixed(1), trilha: pm(), mundo: pw() });
    for (const v of [...S.ativas]) if (v.nome.startsWith('explosao')) S.calar(v.nome, 20); await espera(2200);
  }
  return out;
});
await browser.close();
for (const l of r) console.log(`GERAL ${String(l.geral * 10).padStart(2)} · EFEITOS ${String(l.efeitos * 10).padStart(2)} · MÚSICA ${String(l.musica * 10).padStart(2)}   a trilha desce ${String(l.duck).padStart(5)} dB · trilha ${l.trilha} · mundo ${l.mundo} · mundo − trilha ${(l.mundo - l.trilha).toFixed(1)}`);
