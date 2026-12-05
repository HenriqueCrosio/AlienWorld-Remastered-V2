// THE SWEEP, PART 1 — WHAT THE SOUND KEEPS WHEN THE GAME LEAVES A SITUATION (02/12, him: *"pode haver outros no sistema de
// som. Procure por mais desses, mas faça uma varredura completa"*). Each scenario puts the game in a situation that changes
// a global of the sound (the Beast's dark, the slow wall, the flooded chamber, the F1 boom's dip, the pause, SHIP LOST),
// leaves it by a real way out, and reads what stayed: the track's dark/level/speed, the duck, the place, the bed's yield,
// the voices. Nothing of the old situation may be left.
//   npm run dev, then  node scripts/_som/_varrer-estados.mjs [--porta 5173] [--so 1,4] [--qs '&breu=0']
import { chromium } from 'playwright';

const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const porta = arg('--porta', '5173');
const so = arg('--so', '').split(',').filter(Boolean).map(Number);
const qsExtra = arg('--qs', '');
let falhas = 0;
const ok = (c, m, extra) => { console.log(`  ${c ? '✔' : '✘'} ${m}${!c && extra !== undefined ? `  ${JSON.stringify(extra)}` : ''}`); if (!c) falhas++; };

async function abrir(qs) {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
  page.erros = [];
  page.on('pageerror', (e) => page.erros.push(String(e)));
  await page.goto(`http://localhost:${porta}/${qs}${qsExtra ? (qs ? qsExtra : `?${qsExtra.replace(/^&/, '')}`) : ''}`, { waitUntil: 'domcontentloaded' });
  await page.keyboard.press('Shift');
  return { browser, page };
}
const naFase = async (page) => {
  await page.waitForFunction(() => {
    const g = window.__game?.scene;
    if (!g) return false;
    if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); }
    const sc = g.getScene('Game');
    if (!g.isActive('Game') || !sc?.ship?.active) return false;
    sc.invulnerableUntil = Number.MAX_SAFE_INTEGER;
    if (sc.boss) sc.damageShip = () => {};
    return !!sc.boss?.predador;
  }, null, { timeout: 240000, polling: 100 });
  await page.evaluate(() => window.__som.contexto().resume());
};
const noMenu = async (page) => {
  await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 });
  await page.waitForTimeout(1200);
  await page.keyboard.press('ArrowDown');
  await page.evaluate(() => window.__som.contexto().resume());
};
const fase = async (page, n) => {
  await page.evaluate((n) => { window.__game.scene.getScene('Menu').scene.start('Game', { stage: n, ship: 'interceptor' }); }, n);
  await page.waitForFunction((n) => { const s = window.__game.scene.getScene('Game'); return window.__game.scene.isActive('Game') && s.stage?.id === n && s.ship?.active; }, n, { timeout: 30000 });
  await page.evaluate(() => { const s = window.__game.scene.getScene('Game'); s.invulnerableUntil = Number.MAX_SAFE_INTEGER; s.cartas && (s.cartas.h.semMesas = true); });
};
const ler = (page) => page.evaluate(() => {
  const M = window.__music; const S = window.__som; const d = S.diagnostico(); const db = (v) => +(20 * Math.log10(Math.max(1e-6, v))).toFixed(1);
  return {
    cena: window.__game.scene.getScenes(true).map((s) => s.scene.key).join('+'),
    faixa: M.atual?.track ?? null, tocando: M.diagnostico().tocando, contexto: M.contexto,
    escuroDb: db(M.escuroNo?.gain.value ?? 1), escuroHz: Math.round(M.escuroFiltro?.frequency.value ?? 20000),
    abafoTrilhaDb: db(M.abafoNo?.gain.value ?? 1), taxa: M.taxa, taxaDoEl: M.atual?.el.playbackRate,
    abafoMundo: d.abafo, acaoMuda: d.acaoMuda, lugar: d.lugar, musicaSoa: d.musicaSoa, barraAmbiente: +d.ganhos.ambiente.toFixed(2), buraco: d.buraco,
    vozes: d.vozes,
  };
});
const limpo = (e) => e.escuroDb > -0.5 && e.escuroHz > 15000 && e.abafoTrilhaDb > -0.5 && e.taxa === 1 && (e.taxaDoEl ?? 1) === 1 && e.abafoMundo === 1 && e.acaoMuda === 1;
const noBreu = async (page) => {
  await page.waitForFunction(() => { const p = window.__game.scene.getScene('Game').boss?.predador; return p?.breu; }, null, { timeout: 200000, polling: 50 });
  await page.waitForTimeout(5000);
};

const cenarios = {
  1: ['o breu da Besta → SAIR para o menu', async () => {
    const { browser, page } = await abrir('?fase=besta3&mao=nenhuma'); await naFase(page); await noBreu(page);
    const no = await ler(page); console.log('  no breu:', JSON.stringify({ escuroDb: no.escuroDb, escuroHz: no.escuroHz }));
    await page.evaluate(() => { window.__game.scene.getScene('Game').scene.start('Menu'); });
    await page.waitForFunction(() => window.__game.scene.isActive('Menu'), null, { timeout: 30000 });
    await page.waitForTimeout(4000);
    const e = await ler(page);
    ok(limpo(e), `no menu a trilha está aberta (escuro ${e.escuroDb} dB / ${e.escuroHz} Hz, taxa ${e.taxa})`, e);
    ok(!e.vozes.some((v) => v.startsWith('besta') || v.startsWith('predador')), 'nenhuma voz da Besta no menu', e.vozes);
    await browser.close();
  }],
  2: ['o breu da Besta → a nave morre → TENTAR DE NOVO (a F4 do começo)', async () => {
    const { browser, page } = await abrir('?fase=besta3&mao=nenhuma'); await naFase(page); await noBreu(page);
    await page.evaluate(() => { window.__game.scene.getScene('Game').scene.start('Game', { stage: 4, ship: 'interceptor' }); });
    await page.waitForTimeout(800);
    await page.waitForFunction(() => { const s = window.__game.scene.getScene('Game'); return window.__game.scene.isActive('Game') && s.ship?.active; }, null, { timeout: 30000 });
    await page.waitForTimeout(4000);
    const e = await ler(page);
    ok(limpo(e), `na F4 recomeçada a trilha está aberta (escuro ${e.escuroDb} dB / ${e.escuroHz} Hz)`, e);
    await browser.close();
  }],
  3: ['a Besta morta no breu: a trilha só abre depois do urro (MORTE_TRILHA_MS) e a cutscene final entra aberta', async () => {
    const { browser, page } = await abrir('?fase=besta3&mao=nenhuma'); await naFase(page); await noBreu(page);
    const linha = await page.evaluate(async () => {
      const s = window.__game.scene.getScene('Game'); const p = s.boss.predador; const M = window.__music;
      const P = p.constructor; p.vistas.add('coracao'); p.vistas.add('volta'); p.vistas.add('sede');
      const alvo = P.MORTE_TRILHA_MS; const t0 = performance.now(); const out = [];
      if (s.boss.damage(99999)) s.killBoss();
      const dur = window.__som.duracao('predador.morte');
      while (performance.now() - t0 < 5200) { out.push([Math.round(performance.now() - t0), +(20 * Math.log10(M.escuroNo.gain.value)).toFixed(1)]); await new Promise((r) => setTimeout(r, 100)); }
      return { alvo, dur, out };
    });
    const abriu = linha.out.find(([, d]) => d > -6)?.[0];
    console.log(`  o urro dura ${linha.dur.toFixed(2)} s · a trilha devia começar a abrir em ${linha.alvo} ms (o relógio da cena) · passou de −6 dB em ${abriu} ms`);
    ok(abriu === undefined || abriu >= linha.alvo, 'a trilha espera o urro', linha.out.filter((_, i) => i % 4 === 0));
    await page.waitForTimeout(1500);
    const e = await ler(page);
    ok(limpo(e), `depois da morte a trilha está aberta (${e.cena}, ${e.faixa})`, e);
    await browser.close();
  }],
  4: ['a parede lenta da Besta (a trilha em câmera lenta) → SAIR para o menu', async () => {
    const { browser, page } = await abrir('?fase=besta2&mao=nenhuma'); await naFase(page);
    await page.waitForFunction(() => { const p = window.__game.scene.getScene('Game').boss?.predador; return p && !['surgindo', 'fora', 'aviso'].includes(p.estado); }, null, { timeout: 120000 });
    await page.evaluate(() => window.__game.scene.getScene('Game').boss.predador.lancarParede());
    await page.waitForTimeout(1500);
    const no = await ler(page); console.log('  na parede: taxa', no.taxa, '· do elemento', no.taxaDoEl);
    await page.evaluate(() => { window.__game.scene.getScene('Game').scene.start('Menu'); });
    await page.waitForFunction(() => window.__game.scene.isActive('Menu'), null, { timeout: 30000 });
    await page.waitForTimeout(3000);
    const e = await ler(page);
    ok(limpo(e), `no menu a trilha na velocidade dela (${e.taxa} / ${e.taxaDoEl})`, e);
    await browser.close();
  }],
  5: ['a câmara alagada da F4 → TENTAR DE NOVO e → SAIR', async () => {
    const { browser, page } = await abrir(''); await noMenu(page); await fase(page, 4);
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.__som.lugar('agua', 0));
    await page.evaluate(() => { window.__game.scene.getScene('Game').scene.start('Game', { stage: 4, ship: 'interceptor' }); });
    await page.waitForTimeout(2500);
    let e = await ler(page);
    ok(e.lugar === 'interior' && e.vozes.includes('amb.f4.interior'), 'recomeçada: o interior e o fundo dele', e);
    await page.evaluate(() => { window.__som.lugar('agua', 0); window.__game.scene.getScene('Game').scene.start('Menu'); });
    await page.waitForTimeout(2500);
    e = await ler(page);
    ok(e.lugar === 'atmosfera', 'no menu: a atmosfera', e);
    await browser.close();
  }],
  6: ['o estrondo da F1 (a trilha abafada a 0,3) → SAIR antes de ela voltar', async () => {
    const { browser, page } = await abrir(''); await noMenu(page); await fase(page, 1);
    await page.waitForTimeout(500);
    const no = await ler(page); console.log('  no estrondo: a trilha em', no.abafoTrilhaDb, 'dB');
    await page.evaluate(() => { window.__game.scene.getScene('Game').scene.start('Menu'); });
    await page.waitForTimeout(6000);
    let e = await ler(page);
    ok(limpo(e), `no menu a trilha no nível dela (${e.abafoTrilhaDb} dB)`, e);
    // and out to another stage
    await fase(page, 1); await page.waitForTimeout(400);
    await page.evaluate(() => { window.__game.scene.getScene('Game').scene.start('Game', { stage: 2, ship: 'interceptor' }); });
    await page.waitForTimeout(6000);
    e = await ler(page);
    ok(limpo(e), `na F2 a trilha no nível dela (${e.abafoTrilhaDb} dB)`, e);
    await browser.close();
  }],
  7: ['NAVE PERDIDA → SAIR: o que sai no intervalo (a ação estava muda)', async () => {
    const { browser, page } = await abrir(''); await noMenu(page); await fase(page, 1);
    await page.waitForTimeout(7000);
    const r = await page.evaluate(async () => {
      const s = window.__game.scene.getScene('Game'); const S = window.__som;
      s.spawnBoss();
      await new Promise((ok) => setTimeout(ok, 6000));
      // a loop of the boss alive when the ship dies (the takeoff's engine)
      const l = S.laco('chefe.torre.motor', 1);
      s.invulnerableUntil = 0; s.lives = 1; s.semDanoAte = 0; s.damageShip();
      const t0 = performance.now();
      while (!window.__game.scene.isActive('Pausa') && performance.now() - t0 < 15000) await new Promise((ok) => setTimeout(ok, 50));
      await new Promise((ok) => setTimeout(ok, 1500));
      const antes = S.diagnostico();
      const mudo = await S.picoDaAcao(400);
      const p = window.__game.scene.getScene('Pausa');
      const gravar = S.picoDaAcao(300);
      p.fechar(performance.now(), true); p.dados.opts.sair();
      const pico = await gravar;
      return { abriu: performance.now() - t0, acaoMuda: antes.acaoMuda, vozes: antes.vozes, mudo, pico, l: !!l };
    });
    console.log('  na janela:', JSON.stringify(r.vozes), '· a ação muda?', r.acaoMuda, '· pico', r.mudo.toFixed(4));
    ok(r.pico < 0.08, `fechar a janela não devolve o som da luta velha (pico da ação no intervalo ${(20 * Math.log10(r.pico + 1e-6)).toFixed(1)} dBFS)`);
    await browser.close();
  }],
  8: ['a MESA DE CARTAS aberta: o que a fase parada segue tocando', async () => {
    const { browser, page } = await abrir(''); await noMenu(page); await fase(page, 2);
    await page.waitForTimeout(2500);
    const r = await page.evaluate(async () => {
      const s = window.__game.scene.getScene('Game'); const S = window.__som;
      s.cartas.h.semMesas = false;
      const antes = S.diagnostico();
      s.cartas.abrirMesa('varredura', 'TESTE');
      await new Promise((ok) => setTimeout(ok, 1800));
      const d = S.diagnostico();
      return { antes: { v: antes.vozes, ab: antes.abafo }, d: { v: d.vozes, ab: d.abafo }, trilha: window.__music.abafoNo.gain.value, cenas: window.__game.scene.getScenes(true).map((x) => x.scene.key), pausada: window.__game.scene.isPaused('Game') };
    });
    console.log('  antes:', JSON.stringify(r.antes), '\n  com a mesa:', JSON.stringify(r.d), '· trilha ×', r.trilha, '· Game pausada', r.pausada);
    await browser.close();
  }],
  9: ['a aba escondida e de volta (o contexto suspenso): tudo continua?', async () => {
    const { browser, page } = await abrir(''); await noMenu(page); await fase(page, 2);
    await page.waitForTimeout(4000);
    const a = await ler(page);
    await page.evaluate(async () => { await window.__som.contexto().suspend(); await new Promise((r) => setTimeout(r, 1500)); await window.__som.contexto().resume(); await new Promise((r) => setTimeout(r, 1200)); });
    const b = await ler(page);
    ok(a.vozes.filter((v) => v.startsWith('amb') || v.endsWith('motor')).every((v) => b.vozes.includes(v)) && b.tocando, 'os fundos, o motor e a trilha voltam', { a: a.vozes, b: b.vozes, t: b.tocando });
    await browser.close();
  }],
};
for (const [n, [titulo, f]] of Object.entries(cenarios)) {
  if (so.length && !so.includes(Number(n))) continue;
  console.log(`\n${n}. ${titulo}`);
  try { await f(); } catch (e) { console.log('  ✘ o cenário não rodou:', String(e).slice(0, 300)); falhas++; }
}
console.log(`\n${falhas} falha(s)`);
