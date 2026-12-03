// THE SWEEP, PART 7 — SKIPPING A CUTSCENE (02/12). Skipping runs the scene's clock 12× faster: every step happens, and every
// sound of every step is played at full length within a second or two. Each cutscene, skipped from its first second: how many
// sounds start, how loud the pile is (loudest 400 ms), how much the safety limiter has to hold — against the same scene played.
//   npm run dev, then  node scripts/_som/_varrer-pular.mjs [--porta 5173]
import { chromium } from 'playwright';
const porta = process.argv.includes('--porta') ? process.argv[process.argv.indexOf('--porta') + 1] : '5173';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
for (const [cena, dados] of [['Interlude', { score: 1000, ship: 'humana', handling: 'diegetico' }], ['Interlude2', { score: 1000, ship: 'humana', handling: 'diegetico' }], ['Interlude3', { score: 1000, ship: 'humana', handling: 'diegetico' }]]) {
  for (const pular of [false, true]) {
    const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
    await page.goto(`http://localhost:${porta}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 });
    await page.waitForTimeout(1000); await page.keyboard.press('ArrowDown');
    await page.evaluate(() => window.__som.contexto().resume());
    await page.evaluate(({ cena, dados }) => { window.__game.scene.getScene('Menu').scene.start(cena, dados); }, { cena, dados });
    await page.waitForFunction((c) => window.__game.scene.isActive(c), cena, { timeout: 30000 });
    await page.waitForTimeout(1500);
    const r = await page.evaluate(async ({ cena, pular }) => {
      const S = window.__som; const ctx = S.contexto(); const n0 = S.diagnostico().tocados.length;
      const a = ctx.createAnalyser(); a.fftSize = 16384; S.abafoNo.connect(a); const b = new Float32Array(16384); let top = -99, lim = 0, voz = 0, pico = 0;
      const s = window.__game.scene.getScene(cena);
      if (pular) (s.pular ?? s.avancar ?? s.acelerar).call(s);
      const t0 = performance.now();
      while (performance.now() - t0 < (pular ? 5000 : 22000)) { a.getFloatTimeDomainData(b); let e = 0; for (const v of b) { e += v * v; pico = Math.max(pico, Math.abs(v)); } top = Math.max(top, 10 * Math.log10(e / b.length + 1e-12)); lim = Math.min(lim, S.limitadorNo.reduction); voz = Math.max(voz, S.ativas.length); if (!window.__game.scene.isActive(cena)) break; await new Promise((ok) => setTimeout(ok, 60)); }
      const t = S.diagnostico().tocados.slice(n0);
      return { s: +((performance.now() - t0) / 1000).toFixed(1), top: +top.toFixed(1), pico: +(20 * Math.log10(pico)).toFixed(1), lim: +lim.toFixed(1), voz, n: t.length, sons: t.filter((x) => /cut|momento|chefeFim|metalGrande|implosao/.test(x)) };
    }, { cena, pular }).catch((e) => ({ erro: String(e).slice(0, 200) }));
    console.log(`${cena.padEnd(11)} ${pular ? 'PULADA ' : 'normal '}`, JSON.stringify(r));
    await page.close();
  }
}
await browser.close();
