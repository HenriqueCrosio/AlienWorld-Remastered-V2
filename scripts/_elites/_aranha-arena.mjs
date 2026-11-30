// 30/11 — THE HULL SPIDER IN THE DOLPHIN'S ARENA (spec 2026-11-30-aranha-arena §3), in the real stage, by the dev
// shortcut `?fase=aranha` (the F3 at t59). npm run dev, then
//   node scripts/_elites/_aranha-arena.mjs [--porta 5173]
// 1. no cards, no shooting: the stage clock stops at 71.5 while she lives, no drone of the cloud is born, her short bar is
//    up and full, she stays on screen;
// 2. she dies → the "DESTROÇOS DA ARANHA" table opens, the bar goes, the clock runs again and the cloud (t72) comes;
// 3. the real hand at her moment, the ship parked level with her and firing: when (stage clock) she dies, and whether she
//    landed her jump (the ring) first;
// 4. the HEAVY SHOT (the knockback) parked and firing: she never leaves the screen, and walks back to her place.
import { chromium } from 'playwright';

const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const porta = arg('--porta', '5173');
const falhas = [];
const conferir = (ok, msg, visto) => {
  console.log(`${ok ? 'OK  ' : 'FALHA'} ${msg}${visto !== undefined ? ` — ${JSON.stringify(visto)}` : ''}`);
  if (!ok) falhas.push(msg);
};
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

/** opens the shortcut with `mao`, then runs `corpo` in the page with the loop stepped by hand */
async function rodada(mao, corpo, arg) {
  const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
  const erros = [];
  page.on('pageerror', (e) => erros.push(String(e)));
  await page.goto(`http://localhost:${porta}/?fase=aranha&mao=${mao}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => {
    const s = window.__game?.scene?.getScene('Game');
    return s?.cartas && window.__game.scene.isActive('Game') && s.elapsed >= 59;
  }, null, { timeout: 120000 });
  const r = await page.evaluate(corpo, arg);
  r.erros = erros;
  await page.close();
  return r;
}

// the page side: helpers re-declared in each body (evaluate bodies are serialized)
const PREPARO = `
  const g = window.__game;
  let a = 20261130;
  Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  g.loop.sleep();
  let T = g.loop.now;
  const pisa = (n) => { for (let k = 0; k < n; k++) { T += 1000 / 60; g.step(T, 1000 / 60); } };
  const s = g.scene.getScene('Game');
  s.invulnerableUntil = 1e12;
  const tecla = (tp) => { const ev = new KeyboardEvent(tp, { key: ' ', code: 'Space', bubbles: true, cancelable: true }); Object.defineProperty(ev, 'keyCode', { get: () => 32 }); Object.defineProperty(ev, 'which', { get: () => 32 }); window.dispatchEvent(ev); };
  const aranhaViva = () => s.enemies.enemies.getChildren().find((o) => o.active && o.getData('kind') === 'aranha') ?? null;
  const drones = () => s.enemies.enemies.getChildren().filter((o) => o.active && o.getData('kind') === 'drone').length;
`;

// ── 1 and 2: no cards, no shooting ──
const r1 = await rodada('nenhuma', new Function('arg', `${PREPARO}
  const inicio = s.elapsed;
  let e = null, maxEl = 0, minX = 1e9, maxX = -1e9, barraCheia = null, maxDrones = 0;
  // (30/11 (2): after each landing she walks back to her post — how long each return takes, and the time spent near the ship)
  let ant = 'chao', pousouEm = null, posto = null, perto = 0, parada = 0;
  const voltas = [];
  for (let k = 0; k < 60 * 28; k++) {
    s.lives = 3;
    s.ship.setPosition(60, 40); s.ship.body.setVelocity(0, 0);
    pisa(1);
    e = e ?? aranhaViva();
    if (e) {
      if (barraCheia === null && s.barraAranha) barraCheia = Math.round(s.barraAranha.barra.width);
      // (from the moment she parks: she is born at x 400, off screen, and walks in)
      if (e.getData('aranhaPosto') !== undefined) {
        minX = Math.min(minX, e.x); maxX = Math.max(maxX, e.x);
        posto = e.getData('aranhaPosto');
        parada++;
        if (e.x < 230) perto++;
        const est = e.getData('aranhaEstado') ?? 'chao';
        if (ant === 'ar' && est === 'chao') pousouEm = { k, x: Math.round(e.x) };
        if (pousouEm && est === 'chao' && Math.abs(e.x - posto) <= 1) { voltas.push({ de: pousouEm.x, s: +((k - pousouEm.k) / 60).toFixed(2) }); pousouEm = null; }
        ant = est;
      }
    }
    maxEl = Math.max(maxEl, s.elapsed);
    maxDrones = Math.max(maxDrones, drones());
  }
  const viva = !!(e && e.active);
  const antesDaMorte = { inicio: +inicio.toFixed(2), maxEl: +maxEl.toFixed(3), viva, barraCheia, minX: Math.round(minX), maxX: Math.round(maxX), maxDrones, barra: !!s.barraAranha, posto: posto && Math.round(posto), voltas, pendente: pousouEm, pertoDaNave: +(perto / Math.max(1, parada)).toFixed(2) };
  // 2: she dies
  s.ferirInimigo(e, 9999, 'sonda');
  let mesa = null;
  for (let k = 0; k < 60 && !mesa; k++) { pisa(1); if (g.scene.isActive('Cartas')) mesa = g.scene.getScene('Cartas').sys.settings.data?.titulo ?? '?'; }
  if (g.scene.isActive('Cartas')) { g.scene.stop('Cartas'); g.scene.resume('Game'); }
  const elMorte = s.elapsed;
  let dronesDepois = 0;
  for (let k = 0; k < 60 * 4; k++) { s.lives = 3; pisa(1); dronesDepois = Math.max(dronesDepois, drones()); }
  return { antesDaMorte, mesa, barraDepois: !!s.barraAranha, elMorte: +elMorte.toFixed(2), elDepois: +s.elapsed.toFixed(2), dronesDepois };
`), null);
console.log('1–2 (sem cartas, sem atirar):', JSON.stringify(r1));
const a1 = r1.antesDaMorte;
conferir(a1.viva, 'ela segue viva sem ninguém atirar');
conferir(a1.maxEl <= 71.5 + 1e-6 && a1.maxEl >= 71.4, `o relógio da fase para em 71,5 enquanto ela vive (máx ${a1.maxEl}, 28 s depois de ${a1.inicio})`);
conferir(a1.maxDrones === 0, `nenhum drone da nuvem nasce (${a1.maxDrones})`);
conferir(a1.barraCheia === 100 && a1.barra, `a barra curta aparece cheia (${a1.barraCheia} px)`);
conferir(a1.maxX <= 384 && a1.minX >= 100, `ela fica na tela (x ${a1.minX}–${a1.maxX})`);
// (a landing in the window's last 3.2 s has not had the time to come back: not counted)
conferir(a1.voltas.length >= 2 && a1.voltas.every((v) => v.s <= 3.2) && (!a1.pendente || a1.pendente.k > 60 * (28 - 3.2)), `depois de cada salto ela volta ao posto (x ${a1.posto}) em ≤ 3,2 s`, a1.voltas);
conferir(a1.pertoDaNave <= 0.25, `e passa pouco tempo perto da nave (x < 230: ${Math.round(a1.pertoDaNave * 100)} % do tempo)`);
conferir(r1.mesa === 'DESTROÇOS DA ARANHA', `morta, a mesa dela abre (${r1.mesa})`);
conferir(!r1.barraDepois, 'e a barra some');
conferir(r1.elDepois > 72 && r1.dronesDepois > 0, `o relógio anda (${r1.elMorte} → ${r1.elDepois}) e a nuvem chega (${r1.dronesDepois} drones)`);
conferir(r1.erros.length === 0, 'nenhum erro de página', r1.erros.slice(0, 3));

// ── 3 and 4: firing, parked level with her ──
const corpoTiro = new Function('arg', `${PREPARO}
  tecla('keydown');
  let e = null, morte = null, pousos = 0, ant = 'chao', maxX = -1e9, voltou = 0, postoMax = -1e9, longe = 0;
  for (let k = 0; k < 60 * 40; k++) {
    s.lives = 3;
    e = e ?? aranhaViva();
    if (e && e.active) {
      s.ship.setPosition(60, Math.max(20, Math.min(196, e.y))); s.ship.body.setVelocity(0, 0);
      const est = e.getData('aranhaEstado') ?? 'chao';
      if (ant === 'ar' && est === 'chao') pousos++;
      ant = est;
      const posto = e.getData('aranhaPosto');
      if (posto !== undefined) {
        maxX = Math.max(maxX, e.x);
        longe = Math.max(longe, e.x - posto);
        if (e.x > posto + 1 && e.body.velocity.x < 0) voltou++;
      }
    } else { s.ship.setPosition(60, 120); }
    pisa(1);
    if (e && !e.active && morte === null) { morte = +s.elapsed.toFixed(2); break; }
  }
  tecla('keyup');
  return { morte, pousos, maxX: Math.round(maxX), longe: Math.round(longe), quadrosVoltando: voltou };
`);
const r3 = await rodada('real', corpoTiro, null);
console.log('3 (a mão real na aranha, atirando):', JSON.stringify(r3));
conferir(r3.morte !== null && r3.morte <= 71.5, `a mão real a mata dentro do respiro (t${r3.morte})`);
conferir(r3.pousos >= 1, `depois do salto com o anel (${r3.pousos} pouso)`);
conferir(r3.erros.length === 0, 'nenhum erro de página', r3.erros.slice(0, 3));

// the heavy shot: fire 3 s, hold 2 s, fire again — the knockback pushes her as before, and she walks back once it lets go
const corpoTranco = new Function('arg', `${PREPARO}
  tecla('keydown');
  let e = null, morte = null, maxX = -1e9, longe = 0, parou = null, depoisDaPausa = null, voltando = 0;
  for (let k = 0; k < 60 * 40; k++) {
    s.lives = 3;
    e = e ?? aranhaViva();
    if (e && e.active) {
      s.ship.setPosition(60, Math.max(20, Math.min(196, e.y))); s.ship.body.setVelocity(0, 0);
      const posto = e.getData('aranhaPosto');
      if (posto !== undefined) {
        if (parou === null) parou = k;
        maxX = Math.max(maxX, e.x);
        longe = Math.max(longe, e.x - posto);
        if (e.x > posto + 1 && e.body.velocity.x < 0) voltando++;
        if (k === parou + 180) tecla('keyup');
        if (k === parou + 300) { depoisDaPausa = +(e.x - posto).toFixed(1); tecla('keydown'); }
      }
    } else { s.ship.setPosition(60, 120); }
    pisa(1);
    if (e && !e.active && morte === null) { morte = +s.elapsed.toFixed(2); break; }
  }
  tecla('keyup');
  return { morte, maxX: Math.round(maxX), longe: Math.round(longe), depoisDaPausa, quadrosVoltando: voltando };
`);
// (the URL hand is a name; the key-8 restart takes the cards: this is that path)
const r4 = await (async () => {
  const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
  const erros = [];
  page.on('pageerror', (e) => erros.push(String(e)));
  await page.goto(`http://localhost:${porta}/?fase=aranha&mao=nenhuma`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__game?.scene?.getScene('Game')?.cartas && window.__game.scene.isActive('Game'), null, { timeout: 120000 });
  // the key-8 path: restart at the same moment with the cards (Duplo + Tiro Pesado)
  await page.evaluate(() => window.__game.scene.getScene('Game').devTrocarMao(['WPN_008']));
  await page.waitForFunction(() => {
    const s = window.__game.scene.getScene('Game');
    return s?.cartas && window.__game.scene.isActive('Game') && s.elapsed >= 59 && (window.__game.registry.get('cartas') ?? []).includes('WPN_008');
  }, null, { timeout: 120000 });
  const r = await page.evaluate(corpoTranco, null);
  r.erros = erros;
  await page.close();
  return r;
})();
console.log('4 (Tiro Pesado, atirando 3 s, parando 2 s):', JSON.stringify(r4));
conferir(r4.longe >= 8, `o tranco a empurra como antes (até ${r4.longe} px do lugar dela)`);
conferir(r4.maxX <= 347, `e ela nunca sai da tela (x máx ${r4.maxX}; o corpo inteiro até 347)`);
conferir(r4.depoisDaPausa !== null && r4.depoisDaPausa <= 1, `parado o tiro, ela volta ao lugar (${r4.depoisDaPausa} px dele, ${r4.quadrosVoltando} quadros voltando)`);
conferir(r4.morte !== null, `e morre (t${r4.morte})`);
conferir(r4.erros.length === 0, 'nenhum erro de página', r4.erros.slice(0, 3));

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO OK');
await browser.close();
process.exit(falhas.length ? 1 : 0);
