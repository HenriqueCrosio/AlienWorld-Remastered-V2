// IS THE BOSS'S VOICE HEARD IN THE FIGHT? (03/12, him: *"no conjunto tudo fica muito apagado ou baixo demais [...] a Besta foi a pior delas
// [...] quase não ouvi nenhum deles"*, and *"acontece em todos que eu ouvi"*.) The real fight — his track, the hand a run holds at that boss,
// the trigger held, the boss not dying —, and each sound split into its own channel through a copy of the same chain (bus, yield, place):
// the voices, her attacks, the ship's guns, the whole world, the track. `_medir-vozes.py` reads them: how much of each voice stands out of
// everything else, band by band, frame by frame.
//   npm run dev, then  node scripts/_som/_medir-vozes.mjs --boss besta1 --saida <pasta> [--porta 5174] [--mao real] [--natural 40] [--sem-trilha]
import { mkdirSync, writeFileSync, openSync, writeSync, closeSync } from 'node:fs';
import { chromium } from 'playwright';
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const porta = arg('--porta', '5174'); const boss = arg('--boss', 'besta1'); const saida = arg('--saida', '.'); const natural = Number(arg('--natural', '40')); const mao = arg('--mao', 'real'); const semTrilha = process.argv.includes('--sem-trilha');
const DE = { torre: 'torre', capitania: 'capitania', serpente: 'serpente', enguia: 'enguia', guardiao: 'guardiao', besta: 'besta' };
const quem = Object.keys(DE).find((k) => boss.startsWith(k));
mkdirSync(saida, { recursive: true });
const nomeArq = `${saida}/${boss}${semTrilha ? '-sem' : ''}${arg('--sufixo', '')}`;
const fd = openSync(`${nomeArq}.f32`, 'w');
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
const erros = []; page.on('pageerror', (e) => erros.push(String(e)));
await page.exposeFunction('__bloco', (b64) => { writeSync(fd, Buffer.from(b64, 'base64')); });
await page.goto(`http://localhost:${porta}/?fase=${boss}&mao=${mao}`, { waitUntil: 'domcontentloaded' });
await page.keyboard.press('Shift');
await page.waitForFunction(() => { const g = window.__game?.scene; if (!g) return false; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } const sc = g.getScene('Game'); return g.isActive('Game') && !!sc?.boss && sc.ship?.active; }, null, { timeout: 240000, polling: 100 });
await page.keyboard.down('Space');
const r = await page.evaluate(async ({ natural, quem, semTrilha }) => {
  const { montarAcustica } = await import('/src/som/acustica.ts'); const { SONS } = await import('/src/som/catalogoSons.ts');
  const S = window.__som; const M = window.__music; const ctx = S.contexto(); await ctx.resume(); const s = window.__game.scene.getScene('Game');
  if (s.cartas) s.cartas.h.semMesas = true; s.damageShip = () => {}; s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
  if (semTrilha) { S.volumes = () => ({ geral: 1, efeitos: 1, musica: 0 }); M.fator = () => 0; S.atualizarVolume(); M.atualizarVolume(); }
  const dano = s.boss.damage.bind(s.boss); s.boss.damage = (n, o) => dano(n * 0.002, o);
  const merger = ctx.createChannelMerger(5); const grava = ctx.createScriptProcessor(16384, 5, 1); merger.connect(grava); const mudo = ctx.createGain(); mudo.gain.value = 0; grava.connect(mudo).connect(ctx.destination);
  let t0 = null; const fila = [];
  grava.onaudioprocess = (e) => {
    const n = e.inputBuffer.length; const x = new Float32Array(n * 5); for (let c = 0; c < 5; c++) { const d = e.inputBuffer.getChannelData(c); for (let i = 0; i < n; i++) x[i * 5 + c] = d[i]; }
    // (the block that arrives now was recorded one buffer ago)
    if (t0 === null) t0 = e.playbackTime - 2 * n / ctx.sampleRate;
    const b = new Uint8Array(x.buffer); let t = ''; for (let k = 0; k < b.length; k += 32768) t += String.fromCharCode(...b.subarray(k, k + 32768)); fila.push(window.__bloco(btoa(t)));
  };
  // a copy of the chain per group: the same bus gain, the same yield, the same place
  const copia = (canal) => { const ac = montarAcustica(ctx, S.lugarAtual); const ab = ctx.createGain(); ac.saida.connect(ab).connect(merger, 0, canal); const por = {}; for (const c of Object.keys(S.barras)) { por[c] = ctx.createGain(); por[c].connect(ac.entrada); } return { ac, por, ab }; };
  const G = [copia(0), copia(1), copia(2)]; S.abafoNo.connect(merger, 0, 3); M.saidaNo.connect(merger, 0, 4);
  const segue = setInterval(() => { for (const g of G) { g.ac.mudar(S.lugarAtual, 0); g.ab.gain.value = S.abafoNo.gain.value; for (const c of Object.keys(S.barras)) g.por[c].gain.value = S.barras[c].gain.value * (c === 'presenca' ? S.cedeNo.gain.value : 1) * (S.grupos ? (S.grupos[c === 'acao' ? (g === G[1] ? 'ataque' : 'golpes') : c]?.gain.value ?? 1) : 1); } }, 15);
  const tipo = (n, d, l) => (/^voz\./.test(n) || (/^presenca\./.test(n) && !l) ? 0 : d.prioridade === 'chefe' && d.camada === 'acao' ? 1 : /^nave\..*(tiro|rotativa|laco)/.test(n) ? 2 : -1);
  const voz = S.voz.bind(S); const log = [];
  S.voz = (n, d, buf, e, x, l) => {
    // (since 03/12 the action enters by two groups, `Som.grupos`; before it, by its bus)
    const onde = S.grupos && d.camada === 'acao' ? S.grupos : S.barras; const chave = onde === S.grupos ? (d.prioridade === 'chefe' ? 'ataque' : 'golpes') : d.camada;
    const k = tipo(n, d, l); const real = onde[chave]; let tap = null;
    if (k >= 0) { tap = ctx.createGain(); tap.connect(real); tap.connect(G[k].por[d.camada]); onde[chave] = tap; }
    const v = voz(n, d, buf, e, x, l); onde[chave] = real;
    if (v) log.push({ t: ctx.currentTime, nome: n, dur: l ? 0 : buf.duration / v.taxa, tipo: k, natural: fase === 0, camada: d.camada });
    return v;
  };
  let fase = 0; let i = 0; let vivo = true;
  const anda = setInterval(() => { if (!s.ship?.body || !vivo) return; s.lives = 99; const a = s.boss?.sprite ?? s.boss; const y = Math.max(40, Math.min(180, (a?.y ?? 108) + Math.sin(i++ / 14) * 40)); s.ship.body.reset(70, y); }, 33);
  const esp = (ms) => new Promise((ok) => setTimeout(ok, ms));
  await esp(natural * 1000); fase = 1;
  // then every one of her lines in turn, each in a gap of her attacks (as the game does), over the fight as it goes
  const fala = S.fala; void fala;
  for (const n of Object.keys(SONS).filter((n) => n.startsWith(`voz.${quem}.`) || (quem === 'capitania' && /^presenca\.capitania\.(buzina|gemido\d|resposta)$/.test(n)))) {
    const lim = performance.now() + 4000; while ((S.ataqueDoChefe() || S.falando?.()) && performance.now() < lim) await esp(40);
    S.tocar(n, { x: 290 }); await esp((S.duracao(n) + 0.7) * 1000);
  }
  await esp(800); vivo = false; clearInterval(anda); clearInterval(segue); grava.onaudioprocess = null; await Promise.all(fila);
  return { log: log.map((l) => ({ ...l, t: l.t - t0 })), sr: ctx.sampleRate, estado: s.boss?.devEstado ?? null, lugar: S.lugarAtual, musica: M.diagnostico().tocando };
}, { natural, quem, semTrilha });
await browser.close(); closeSync(fd);
writeFileSync(`${nomeArq}.json`, JSON.stringify({ ...r, boss, natural, semTrilha }));
console.log(boss, 'ok', r.log.length, 'sons', r.lugar, 'trilha', r.musica, erros.length ? erros : '');
