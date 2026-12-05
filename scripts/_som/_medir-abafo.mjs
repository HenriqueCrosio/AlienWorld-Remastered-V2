// BLOCK SOUND · THE MUFFLE (02/12, him: *"Muitas vezes sinto o som dos efeitos e do cenário muito abafados, por vezes não
// escuto direito o som do tiro da nave Terminus"*). Three measurements, nothing changed in the game:
//   1. THE FILTERS STACKED — the dry path each kind of sound goes through (the place, the sound's own cut, the distance,
//      the background, the boss in the vacuum), exact: `getFrequencyResponse` on nodes built from the same data.
//   2. THE STAGE PLAYED — the soundtrack and the world recorded together while the gun is held, octave by octave, each
//      normalised to its own 1 kHz: how much darker the world is than the music it is heard against.
//   3. THE SHOTS ALONE — the TERMINUS rotary loop and the X-AELO shot, alone in each stage's place, against that stage's
//      track, octave by octave: where the shot sits over the music and where under it.
//   npm run dev  in another terminal, then  node scripts/_som/_medir-abafo.mjs [--porta 5173] [--so 1|2|3]
import { chromium } from 'playwright';

const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const PORTA = arg('--porta', '5173');
const SO = arg('--so', null);
// (a prototype's switches, e.g. --qs '?t=c')
const QS = arg('--qs', '');

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 }, reducedMotion: 'reduce' });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto(`http://localhost:${PORTA}/${QS}`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 });
await page.waitForTimeout(1500);
await page.keyboard.press('ArrowDown');
await page.evaluate(() => window.__som.contexto().resume());
await page.waitForFunction(() => window.__music?.diagnostico().tocando, null, { timeout: 20000 }).catch(() => {});

const BANDAS = [63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
const pad = (s, n) => String(s).padStart(n);
const linha = (rot, vals) => console.log(`  ${rot.padEnd(34)}${vals.map((v) => pad(Number.isFinite(v) ? v.toFixed(1) : '—', 7)).join('')}`);
const cab = (freqs) => console.log(`  ${''.padEnd(34)}${freqs.map((f) => pad(f >= 1000 ? `${f / 1000}k` : f, 7)).join('')}`);

// ── 1. THE FILTERS STACKED ──
if (!SO || SO === '1') {
  const r = await page.evaluate(async () => {
    const { PERFIS_SOM, AO_FUNDO, CHEFE_NO_VACUO } = await import('/src/som/acustica.ts');
    const { DISTANCIAS } = await import('/src/som/distancia.ts');
    const { SONS } = await import('/src/som/catalogoSons.ts');
    const ctx = window.__som.contexto();
    const F = new Float32Array([125, 250, 500, 1000, 2000, 3000, 4000, 6000, 8000, 12000]);
    // (the same nodes `montarAcustica` and `Som.voz` build: the place's high-pass keeps the default Q 1, its peak 0.8, its
    // low-pass 0.5; the sound's own cuts 0.5; the background's low-pass the default 1)
    const resp = (fs) => {
      const tot = new Array(F.length).fill(0);
      for (const f of fs) {
        const n = ctx.createBiquadFilter(); n.type = f.type; n.frequency.value = f.freq; n.Q.value = f.q ?? 1; if (f.gain != null) n.gain.value = f.gain;
        const mag = new Float32Array(F.length); const ph = new Float32Array(F.length); n.getFrequencyResponse(F, mag, ph);
        for (let i = 0; i < F.length; i++) tot[i] += 20 * Math.log10(mag[i]);
      }
      return tot;
    };
    const lugar = (l) => { const p = PERFIS_SOM[l]; return [{ type: 'highpass', freq: p.passaAlta }, { type: 'peaking', freq: p.realce.freq, gain: p.realce.ganhoDb, q: 0.8 }, { type: 'lowpass', freq: p.passaBaixa, q: 0.5 }]; };
    const lp = (freq, q = 0.5) => ({ type: 'lowpass', freq, q });
    const casos = [];
    for (const l of ['atmosfera', 'caverna', 'cabine', 'interior', 'agua']) casos.push([`o lugar: ${l}`, resp(lugar(l))]);
    casos.push(['TERMINUS rotativa na cabine', resp([...lugar('cabine'), lp(SONS['nave.terminus.rotativa.laco'].passaBaixaNoVacuo)])]);
    casos.push(['X-AELO tiro na cabine', resp(lugar('cabine'))]);
    casos.push(['motor (1100) na atmosfera', resp([...lugar('atmosfera'), lp(1100)])]);
    for (const [l, meio] of [['atmosfera', 'ar'], ['interior', 'ar'], ['cabine', 'vacuo']]) {
      for (const d of ['medio', 'longe', 'muitoLonge']) casos.push([`${d} · ${l}`, resp([...lugar(l), lp(DISTANCIAS[meio][d].passaBaixa)])]);
    }
    for (const l of ['atmosfera', 'interior', 'cabine']) casos.push([`plano fundo · ${l}`, resp([...lugar(l), { type: 'lowpass', freq: AO_FUNDO[l].passaBaixa }])]);
    const C = CHEFE_NO_VACUO;
    casos.push(['chefão no vácuo (cabine)', resp([...lugar('cabine'), lp(C.passaBaixa), { type: 'peaking', freq: C.presenca.freq, gain: C.presenca.ganhoDb, q: C.presenca.q }])]);
    // how many sounds of each kind: the world's sounds by layer, with a distance, in the background, with their own cut
    const cont = {};
    for (const [nome, d] of Object.entries(SONS)) {
      if (d.camada === 'interface') continue;
      const k = `${d.camada}${d.distancia ? ` · ${d.distancia}` : ''}${d.plano === 'fundo' ? ' · fundo' : ''}${d.passaBaixa ? ` · lp${d.passaBaixa}` : ''}${d.passaBaixaNoVacuo ? ` · lpVácuo${d.passaBaixaNoVacuo}` : ''}`;
      (cont[k] ??= []).push(nome);
    }
    return { F: [...F], casos, cont: Object.entries(cont).map(([k, v]) => [k, v.length, v.slice(0, 6)]) };
  });
  console.log('\n── 1. OS FILTROS EMPILHADOS (caminho seco, dB em cada frequência) ──');
  cab(r.F);
  for (const [rot, v] of r.casos) linha(rot, v);
  console.log('\n  os sons do mundo por tipo de caminho (camada · distância · fundo · corte próprio):');
  for (const [k, n, ex] of r.cont.sort((a, b) => b[1] - a[1])) console.log(`    ${pad(n, 4)}  ${k.padEnd(36)} ${ex.join(', ')}${n > ex.length ? ', …' : ''}`);
}

/** Records the track's and the world's output for `ms`, then their octave bands (dB, mono sum, mean power). */
const gravarBandas = (ms) => page.evaluate(async ([ms, BANDAS]) => {
  const ctx = window.__som.contexto();
  const gravar = (no) => {
    const sp = ctx.createScriptProcessor(4096, 2, 2); const mudo = ctx.createGain(); mudo.gain.value = 0;
    const B = [];
    sp.onaudioprocess = (e) => { const L = e.inputBuffer.getChannelData(0); const R = e.inputBuffer.getChannelData(1); const m = new Float32Array(L.length); for (let i = 0; i < L.length; i++) m[i] = 0.5 * (L[i] + R[i]); B.push(m); };
    no.connect(sp).connect(mudo).connect(ctx.destination);
    return () => { no.disconnect(sp); sp.disconnect(); const o = new Float32Array(B.reduce((a, b) => a + b.length, 0)); let p = 0; for (const b of B) { o.set(b, p); p += b.length; } return o; };
  };
  const pM = gravar(window.__music.saidaNo);
  const pW = gravar(window.__som.fimNo);
  await new Promise((r) => setTimeout(r, ms));
  const [m, w] = [pM(), pW()];
  const bandas = async (pcm) => {
    const out = [];
    for (const f of BANDAS) {
      const off = new OfflineAudioContext(1, Math.max(1, pcm.length), ctx.sampleRate);
      const b = off.createBuffer(1, Math.max(1, pcm.length), ctx.sampleRate); b.copyToChannel(pcm, 0);
      const s = off.createBufferSource(); s.buffer = b;
      // one octave: two band-passes in series (Q √2 each, steeper skirts than one)
      const b1 = off.createBiquadFilter(); b1.type = 'bandpass'; b1.frequency.value = Math.min(f, ctx.sampleRate / 2 - 100); b1.Q.value = 1.41;
      const b2 = off.createBiquadFilter(); b2.type = 'bandpass'; b2.frequency.value = Math.min(f, ctx.sampleRate / 2 - 100); b2.Q.value = 1.41;
      s.connect(b1).connect(b2).connect(off.destination); s.start();
      const d = (await off.startRendering()).getChannelData(0);
      let e = 0; for (let i = 0; i < d.length; i += 2) e += d[i] * d[i];
      out.push(10 * Math.log10(e / (d.length / 2) + 1e-14));
    }
    // the whole: the plain mean power (dBFS RMS)
    let e = 0; for (let i = 0; i < pcm.length; i += 2) e += pcm[i] * pcm[i];
    return { bandas: out, rms: 10 * Math.log10(e / (pcm.length / 2) + 1e-14) };
  };
  return { musica: await bandas(m), mundo: await bandas(w) };
}, [ms, BANDAS]);

const irPara = async (cena, dados) => {
  await page.evaluate(([c, d]) => {
    const g = window.__game.scene;
    if (g.isActive('Pausa')) g.stop('Pausa');
    window.__som.abafar(1, 0);
    window.__music.abafar(null, 1, 0);
    g.getScenes(false).find((s) => !['IrmaHD', 'Pausa'].includes(s.scene.key) && (s.scene.isActive() || s.scene.isPaused())).scene.start(c, d);
  }, [cena, dados]);
  await page.waitForFunction((c) => window.__game.scene.isActive(c), cena, { timeout: 30000 });
};
const entrarNaFase = async (n) => {
  await irPara('Game', { stage: n, handling: 'diegetico', decolou: true });
  await page.waitForFunction(() => window.__game.scene.getScene('Game').cartas, null, { timeout: 30000 });
  await page.evaluate(() => { const g = window.__game.scene.getScene('Game'); g.invulnerableUntil = 1e12; g.cartas.h.semMesas = true; });
  await page.waitForTimeout(2500);
};
const nave = () => page.evaluate(() => { const w = window.__game.scene.getScene('Game').weapons; return w?.somRotativo ? 'terminus' : 'outra'; });

// ── 2. THE STAGE PLAYED ──
if (!SO || SO === '2') {
  console.log('\n── 2. A FASE JOGADA (o gatilho segurado 5 s): cada camada pela sua própria 1 kHz — quanto o mundo é mais escuro que a trilha ──');
  for (const n of [1, 2, 3, 4]) {
    await entrarNaFase(n);
    const qual = await nave();
    await page.keyboard.down('Space');
    await page.waitForTimeout(1200);
    const r = await gravarBandas(5000);
    await page.keyboard.up('Space');
    const lugar = await page.evaluate(() => window.__som.lugarAgora());
    const i1k = BANDAS.indexOf(1000);
    console.log(`\n  F${n} (${lugar}, nave ${qual}) — a trilha ${r.musica.rms.toFixed(1)} dBFS, o mundo ${r.mundo.rms.toFixed(1)} dBFS`);
    cab(BANDAS);
    linha('trilha (dB, banda)', r.musica.bandas);
    linha('mundo (dB, banda)', r.mundo.bandas);
    linha('trilha rel. à sua 1k', r.musica.bandas.map((v) => v - r.musica.bandas[i1k]));
    linha('mundo rel. à sua 1k', r.mundo.bandas.map((v) => v - r.mundo.bandas[i1k]));
    linha('→ mundo − trilha (inclinação)', r.mundo.bandas.map((v, i) => (v - r.mundo.bandas[i1k]) - (r.musica.bandas[i] - r.musica.bandas[i1k])));
    linha('→ mundo − trilha (absoluto)', r.mundo.bandas.map((v, i) => v - r.musica.bandas[i]));
  }
}

// ── 3. THE SHOTS ALONE against each stage's track ──
if (!SO || SO === '3') {
  console.log('\n── 3. OS TIROS SOZINHOS contra a trilha de cada fase (o jogo parado, fundo e motor calados) ──');
  for (const n of [1, 2, 3, 4]) {
    await entrarNaFase(n);
    // the stage frozen (no enemy, no event), its track still playing; the bed and the engine muted at the bus
    await page.evaluate(() => {
      window.__game.scene.pause('Game');
      const s = window.__som;
      for (const c of ['ambiente', 'motor']) { const b = s.barras[c]; b.gain.cancelScheduledValues(0); b.gain.value = 0; }
    });
    await page.waitForTimeout(1500);
    const lugar = await page.evaluate(() => window.__som.lugarAgora());
    const silencio = await gravarBandas(1500);
    // the TERMINUS: the rotary loop held (its spin-up first, as the game does)
    await page.evaluate(() => { const s = window.__som; s.tocar('nave.terminus.rotativa.arranque'); window.__lacoT = s.laco('nave.terminus.rotativa.laco', 1); });
    await page.waitForTimeout(600);
    const t = await gravarBandas(3000);
    await page.evaluate(() => window.__lacoT?.parar(40));
    await page.waitForTimeout(800);
    // the X-AELO: its shot at the gun's rate (4.5/s)
    await page.evaluate(() => { window.__tiros = setInterval(() => window.__som.tocar('nave.xaelo.tiro', { x: 60 }), 222); });
    await page.waitForTimeout(400);
    const x = await gravarBandas(3000);
    await page.evaluate(() => clearInterval(window.__tiros));
    await page.waitForTimeout(600);
    await page.evaluate(() => { window.__game.scene.resume('Game'); window.__som.atualizarVolume(); });
    console.log(`\n  F${n} (${lugar}) — a trilha ${t.musica.rms.toFixed(1)} dBFS · TERMINUS sozinha ${t.mundo.rms.toFixed(1)} · X-AELO sozinho ${x.mundo.rms.toFixed(1)} · o silêncio do mundo ${silencio.mundo.rms.toFixed(1)}`);
    cab(BANDAS);
    linha('trilha (banda)', t.musica.bandas);
    linha('TERMINUS (banda)', t.mundo.bandas);
    linha('X-AELO (banda)', x.mundo.bandas);
    linha('→ TERMINUS − trilha', t.mundo.bandas.map((v, i) => v - t.musica.bandas[i]));
    linha('→ X-AELO − trilha', x.mundo.bandas.map((v, i) => v - x.musica.bandas[i]));
  }
}

// ── 4. WHO BRINGS THE LOWS: the world while playing, one layer at a time (the other two muted at the bus) ──
if (!SO || SO === '4') {
  console.log('\n── 4. QUEM TRAZ O GRAVE: o mundo jogando, uma camada de cada vez (as outras caladas no barramento) ──');
  const so = (c) => page.evaluate((c) => {
    const s = window.__som; s.atualizarVolume();
    if (c) for (const k of ['acao', 'ambiente', 'motor']) if (k !== c) { const b = s.barras[k]; b.gain.cancelScheduledValues(0); b.gain.value = 0; }
  }, c);
  for (const n of [1, 2, 3, 4]) {
    await entrarNaFase(n);
    await page.keyboard.down('Space');
    await page.waitForTimeout(1200);
    const r = {};
    for (const c of [null, 'acao', 'ambiente', 'motor']) { await so(c); await page.waitForTimeout(150); r[c ?? 'tudo'] = await gravarBandas(2500); }
    await so(null);
    await page.keyboard.up('Space');
    const lugar = await page.evaluate(() => window.__som.lugarAgora());
    console.log(`\n  F${n} (${lugar}) — a trilha ${r.tudo.musica.rms.toFixed(1)} dBFS`);
    cab(BANDAS);
    linha('trilha', r.tudo.musica.bandas);
    for (const k of ['tudo', 'acao', 'ambiente', 'motor']) linha(`${k} (${r[k].mundo.rms.toFixed(1)} dBFS)`, r[k].mundo.bandas);
  }
}

// ── 5. THE FILES THEMSELVES: each world sound's own balance (before any filter of the game) ──
// corpo 63–250 Hz · meio 250–1k · presença 1–4k (the attack, what reads over a track) · brilho 4–10k (the air)
if (!SO || SO === '5') {
  const r = await page.evaluate(async () => {
    const { SONS } = await import('/src/som/catalogoSons.ts');
    const S = window.__som;
    const faixas = [[63, 250], [250, 1000], [1000, 4000], [4000, 10000]];
    const energia = async (buf, [lo, hi]) => {
      const n = Math.min(buf.length, buf.sampleRate * 4);
      const off = new OfflineAudioContext(1, n, buf.sampleRate);
      const s = off.createBufferSource(); s.buffer = buf;
      const a = off.createBiquadFilter(); a.type = 'highpass'; a.frequency.value = lo; a.Q.value = 0.7;
      const a2 = off.createBiquadFilter(); a2.type = 'highpass'; a2.frequency.value = lo; a2.Q.value = 0.7;
      const b = off.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = hi; b.Q.value = 0.7;
      const b2 = off.createBiquadFilter(); b2.type = 'lowpass'; b2.frequency.value = hi; b2.Q.value = 0.7;
      s.connect(a).connect(a2).connect(b).connect(b2).connect(off.destination); s.start();
      const d = (await off.startRendering()).getChannelData(0);
      let e = 0; for (let i = 0; i < d.length; i++) e += d[i] * d[i];
      return 10 * Math.log10(e / d.length + 1e-14);
    };
    const out = [];
    for (const [nome, d] of Object.entries(SONS)) {
      if (d.camada === 'interface' || d.camada === 'ambiente' || d.camada === 'motor') continue;
      const s = S.achar(nome);
      if (!s?.buffer) continue;
      const e = [];
      for (const f of faixas) e.push(await energia(s.buffer, f));
      out.push({ nome, corpo: e[0], meio: e[1], presenca: e[2], brilho: e[3] });
    }
    return out;
  });
  const rel = (x) => x.presenca - x.corpo;
  const ref = r.find((x) => x.nome === 'nave.xaelo.tiro');
  console.log(`\n── 5. OS ARQUIVOS: presença (1–4 kHz) − corpo (63–250 Hz), em dB — a referência que ele ouve bem, o tiro da X-AELO: ${rel(ref).toFixed(1)} ──`);
  const grupo = (n) => n.split('.')[0];
  const porGrupo = {};
  for (const x of r) (porGrupo[grupo(x.nome)] ??= []).push(rel(x));
  const med = (a) => { const s = [...a].sort((p, q) => p - q); return s[Math.floor(s.length / 2)]; };
  console.log('  mediana por família (n):');
  for (const [g, v] of Object.entries(porGrupo).sort((a, b) => med(a[1]) - med(b[1]))) console.log(`    ${g.padEnd(14)} ${pad(med(v).toFixed(1), 6)}  (${v.length})`);
  const escuros = r.filter((x) => rel(x) < rel(ref) - 10).sort((a, b) => rel(a) - rel(b));
  console.log(`  ${escuros.length} de ${r.length} sons com a presença 10 dB ou mais abaixo da do tiro da X-AELO; os 25 mais escuros:`);
  for (const x of escuros.slice(0, 25)) console.log(`    ${x.nome.padEnd(36)} ${pad(rel(x).toFixed(1), 6)}`);
  for (const n of ["nave.xaelo.tiro", "nave.terminus.rotativa.laco", "nave.terminus.rotativa.arranque", "nave.charybdis.tiro", "acerto.drone", "explosao.drone", "explosao.carta", "inimigo.tiro"]) { const x = r.find((y) => y.nome === n); if (x) console.log(`    · ${n.padEnd(34)} ${pad(rel(x).toFixed(1), 6)}   (corpo ${x.corpo.toFixed(1)}, presença ${x.presenca.toFixed(1)}, brilho ${x.brilho.toFixed(1)})`); }
  const todos = r.map(rel);
  console.log(`  mediana de todos: ${med(todos).toFixed(1)} dB`);
}

await browser.close();
if (erros.length) console.log('ERROS:', erros.join(' | '));
