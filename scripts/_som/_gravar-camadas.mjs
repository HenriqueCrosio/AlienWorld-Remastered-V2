// EVERY LAYER ON ITS OWN, FROM THE SAME PLAY (03/12, to judge the document he brought: would the beds rise, the hole close, the track come back
// faster?). The game as it is played, each group through a copy of the place's chain, with nothing stepping down for anything — so any rule of the
// mix can be applied afterwards, on the same seconds (`_simular-mistura.py`). Channels: voice, her attacks, hits, place, engine, her bed, track, and what happens in the place (`fx.*`, `mundo.*`: inside the hits too).
//   npm run dev, then  node scripts/_som/_gravar-camadas.mjs --onde f1|f2|f3|f4|torre1|besta1… --saida <pasta> [--seg 60] [--porta 5174] [--sem-musica] [--cartas WPN_001,WPN_002,EFF_001] [--nave interceptor|humana|alienigena]
import { mkdirSync, writeFileSync, openSync, writeSync, closeSync } from 'node:fs';
import { chromium } from 'playwright';
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const porta = arg('--porta', '5174'); const onde = arg('--onde', 'f1'); const saida = arg('--saida', '.'); const seg = Number(arg('--seg', '60')); const semMusica = process.argv.includes('--sem-musica'); const fase = /^f[1-4]$/.test(onde) ? Number(onde[1]) : 0;
mkdirSync(saida, { recursive: true }); const fd = openSync(`${saida}/${onde}.f32`, 'w');
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } }); const erros = []; page.on('pageerror', (e) => erros.push(String(e)));
await page.exposeFunction('__bloco', (b64) => { writeSync(fd, Buffer.from(b64, 'base64')); });
await page.goto(`http://localhost:${porta}/${fase ? '' : `?fase=${onde}&mao=real`}`, { waitUntil: 'domcontentloaded' });
if (fase) {
  await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 }); await page.waitForTimeout(1200); await page.keyboard.press('ArrowDown');
  // (the cards a run holds by then: the hits are part of what covers the place)
  await page.evaluate(([f, mao, nave]) => { window.__som.contexto().resume(); window.__game.registry.set('cartas', [[], [], ['WPN_001', 'WPN_004'], ['WPN_001', 'WPN_002', 'WPN_004', 'EFF_001'], ['WPN_001', 'WPN_002', 'WPN_004', 'WPN_004', 'EFF_001', 'EFF_004', 'DEF_001']][f]); if (mao) window.__game.registry.set('cartas', mao.split(',')); window.__game.scene.getScene('Menu').scene.start('Game', { stage: f, ship: nave }); }, [fase, arg('--cartas', ''), arg('--nave', 'interceptor')]);
  await page.waitForFunction((f) => { const g = window.__game.scene; const s = g.getScene('Game'); return g.isActive('Game') && s.stage?.id === f && s.ship?.active; }, fase, { timeout: 60000 });
  await page.waitForFunction(() => window.__music.diagnostico().tocando, null, { timeout: 30000 }); await page.waitForTimeout(3000);
} else {
  await page.keyboard.press('Shift');
  await page.waitForFunction(() => { const g = window.__game?.scene; if (!g) return false; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } const sc = g.getScene('Game'); return g.isActive('Game') && !!sc?.boss && sc.ship?.active; }, null, { timeout: 240000, polling: 100 });
}
const grava = page.evaluate(async ({ seg, fase, semMusica }) => {
  const { montarAcustica } = await import('/src/som/acustica.ts');
  const S = window.__som; const M = window.__music; const ctx = S.contexto(); await ctx.resume(); const s = window.__game.scene.getScene('Game');
  if (s.cartas) s.cartas.h.semMesas = true; s.damageShip = () => {}; s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
  if (s.boss?.damage) { const dano = s.boss.damage.bind(s.boss); s.boss.damage = (n, o) => dano(n * 0.002, o); }
  S.abrir = () => {};  // nothing steps down: the rules are applied afterwards
  if (semMusica) { S.volumes = () => ({ geral: 1, efeitos: 1, musica: 0 }); M.fator = () => 0; S.atualizarVolume(); M.atualizarVolume(); await new Promise((ok) => setTimeout(ok, 400)); }
  const N = 8; const merger = ctx.createChannelMerger(N); const g = ctx.createScriptProcessor(16384, N, 1); merger.connect(g); const mudo = ctx.createGain(); mudo.gain.value = 0; g.connect(mudo).connect(ctx.destination);
  let t0 = null; const fila = [];
  g.onaudioprocess = (e) => { const n = e.inputBuffer.length; const x = new Float32Array(n * N); for (let c = 0; c < N; c++) { const d = e.inputBuffer.getChannelData(c); for (let i = 0; i < n; i++) x[i * N + c] = d[i]; } if (t0 === null) t0 = e.playbackTime - 2 * n / ctx.sampleRate; const b = new Uint8Array(x.buffer); let t = ''; for (let k = 0; k < b.length; k += 32768) t += String.fromCharCode(...b.subarray(k, k + 32768)); fila.push(window.__bloco(btoa(t))); };
  const lugarNo = S.lugarNo ?? ctx.createGain(); const golpesNo = S.grupos.golpes; if (!S.lugarNo) lugarNo.connect(golpesNo);
  const acs = [S.barras.voz, S.grupos.ataque, S.grupos.golpes, S.grupos.ambiente, S.grupos.motor, S.grupos.presenca, lugarNo].map((no, c) => { const ac = montarAcustica(ctx, S.lugarAtual); no.connect(ac.entrada); ac.saida.connect(merger, 0, c === 6 ? 7 : c); return ac; });
  M.contextoNo.connect(merger, 0, 6);
  const segue = setInterval(() => acs.forEach((a) => a.mudar(S.lugarAtual, 0)), 100);
  const voz = S.voz.bind(S); const log = []; S.voz = (n, d, b, e, x, l) => { const doLugar = d.camada === 'acao' && /^(fx|mundo)\./.test(n); if (doLugar && !S.lugarNo) S.grupos.golpes = lugarNo; const v = voz(n, d, b, e, x, l); S.grupos.golpes = golpesNo; if (v) log.push({ t: ctx.currentTime, nome: n, camada: d.camada, dur: l ? 0 : b.duration / v.taxa, dito: v.dito ? v.dito - ctx.currentTime : 0, abre: v.abre }); return v; };
  const duck = []; const le = setInterval(() => duck.push([ctx.currentTime, M.diagnostico().duckDb, S.diagnostico().lugarVivo?.realce ?? 0]), 40);
  const fim = performance.now() + seg * 1000; let i = 0; const ganhos = [];
  while (performance.now() < fim) { if (s.ship?.body) { s.lives = 99; const b = s.boss?.sprite ?? s.boss; s.ship.body.reset(70, fase ? 108 + Math.sin(i / 40) * 55 : Math.max(40, Math.min(180, (b?.y ?? 108) + Math.sin(i / 14) * 40))); i++; } if (i % 30 === 0) ganhos.push({ amb: S.barras.ambiente.gain.value, buraco: S.buracoNo.gain.value, lugar: S.lugarAtual, musica: M.diagnostico().tocando }); await new Promise((ok) => setTimeout(ok, 33)); }
  clearInterval(segue); clearInterval(le); g.onaudioprocess = null; await Promise.all(fila); return { duck: duck.map(([t, d, r]) => [+(t - t0).toFixed(2), +d.toFixed(2), +r.toFixed(1)]), canais: N, sr: ctx.sampleRate, log: log.map((l) => ({ ...l, t: l.t - t0 })), ganhos: ganhos.at(-1), seg, lugares: ganhos.map((g) => g.lugar) };
}, { seg, fase, semMusica });
const ate = Date.now() + seg * 1000;
// a stage: bursts, as one plays it; a boss: the trigger held
if (fase) while (Date.now() < ate) { await page.keyboard.down('Space'); await page.waitForTimeout(3500); await page.keyboard.up('Space'); await page.waitForTimeout(1500); } else await page.keyboard.down('Space');
const r = await grava; await browser.close(); closeSync(fd); writeFileSync(`${saida}/${onde}.json`, JSON.stringify({ ...r, onde })); console.log(onde, r.log.length, 'sons', JSON.stringify(r.ganhos), erros.length ? erros : '');
