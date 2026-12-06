// STAGE 5's PASS IN THE GAME (04/12): the wall on the right; the edges that push back; the fast pack; the serpent into the eel; the blackout of the Guardian. (The alien ships were dropped on 05/12.)
//   npm run dev, then  node scripts/test-passada-jogo.mjs [--porta 5173] [--so tiro|ima|investida|serpente|guardiao|urro|subida|rombo|labio|besta|creditos|porta|continuar]
// The 4th round (05/12): the Beast's roar at the blackout; the F1's climb, locked, behind a black cut; the breach as the way on.
import { chromium } from 'playwright'; const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d); const porta = arg('--porta', '5173'), so = arg('--so', ''); let falhas = 0; const ok = (c, m, e) => { console.log(`${c ? '✔' : '✘'} ${m}${!c && e !== undefined ? `  ${JSON.stringify(e)}` : ''}`); if (!c) falhas++; };
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }); const erros = [];
const nova = async (q) => { const p = await browser.newPage({ viewport: { width: 768, height: 432 } }); p.on('pageerror', (e) => erros.push(String(e))); await p.goto(`http://localhost:${porta}/${q}`, { waitUntil: 'domcontentloaded' }); return p; };
const fase = async (n) => { const p = await nova(''); await p.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 }); await p.waitForTimeout(800); await p.evaluate((n) => { const g = window.__game; g.scene.getScenes(true).filter((x) => x.scene.key !== 'IrmaHD')[0].scene.start('Game', { stage: n, handling: 'diegetico', ship: 'humana', score: 1 }); }, n); await p.waitForFunction(() => { const g = window.__game.scene; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } return g.isActive('Game') && g.getScene('Game').ship?.active; }, null, { timeout: 60000 }); await p.waitForTimeout(1200); await p.evaluate(() => { const s = window.__game.scene.getScene('Game'); if (s.cartas) s.cartas.h.semMesas = true; s.damageShip = () => {}; s.director.update = () => []; s.spawnHazards = s.spawnProps = () => {}; s.waves = []; s.enxame = []; for (const e of [...s.enemies.enemies.getChildren()]) e.destroy(); for (const h of [...s.debris.hazards.getChildren()]) h.destroy(); }); return p; };
const chefe = async (f) => { const p = await nova(`?fase=${f}&mao=nenhuma`); await p.waitForFunction(() => { const g = window.__game?.scene; if (!g) return false; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } const s = g.getScene('Game'); if (s?.ship?.active) { s.damageShip = () => {}; if (s.cartas) s.cartas.h.semMesas = true; } return g.isActive('Game') && !!s?.boss && s.ship?.active; }, null, { timeout: 240000, polling: 100 }); await p.waitForFunction((f) => { const b = window.__game.scene.getScene('Game').boss; return (typeof b.devFaseAtual === 'function' ? b.devFaseAtual() : b.devFaseAtual) === f; }, f, { timeout: 90000, polling: 50 }); await p.waitForTimeout(500); return p; };
if (!so || so === 'tiro') { // THE WALL ON THE RIGHT
  const p = await fase(2); await p.evaluate(() => { const s = window.__game.scene.getScene('Game'); const e = s.enemies.spawn('drone', 100, 398); e.setVelocity(0, 0); window.__e = e; window.__hp = e.getData('hp'); s.ship.setPosition(200, 100); window.__max = 0; window.__r = setInterval(() => { for (const b of s.weapons.bullets.getChildren()) if (b.active) window.__max = Math.max(window.__max, b.x); }, 4); });
  await p.keyboard.down('Space'); await p.waitForTimeout(2200); let r = await p.evaluate(() => ({ hp: window.__e.active ? window.__e.getData('hp') : 0, antes: window.__hp, max: window.__max, ferir: window.__game.scene.getScene('Game').ferirInimigo(window.__e, 5, 'bomba') })); ok(r.hp === r.antes, 'two seconds of fire do not touch who has not come in', r); ok(r.max < 392 && r.max > 340, 'the shots reach the edge and stop there', r.max); ok(r.ferir === 'bloqueado', 'neither the bomb nor the cards reach it');
  await p.evaluate(() => window.__e.setPosition(372, 100)); await p.waitForTimeout(900); await p.keyboard.up('Space'); r = await p.evaluate(() => !window.__e.active || window.__e.getData('hp') < window.__hp); ok(r, 'it comes in, and it is hit'); await p.close();
}
if (!so || so === 'ima') { // THE EDGES PUSH BACK
  const p = await fase(2), y = () => p.evaluate(() => { const b = window.__game.scene.getScene('Game').ship.body; return { t: b.top, b: b.bottom, x: b.left }; }); await p.keyboard.down('ArrowUp'); await p.waitForTimeout(900); const serie = async () => p.evaluate(async () => { const b = window.__game.scene.getScene('Game').ship.body, Y = []; for (let i = 0; i < 150; i++) { Y.push(b.top); await new Promise((o) => requestAnimationFrame(o)); } return Y; }); let Y = await serie(), voltas = 0; for (let i = 8; i < Y.length; i++) if (Y[i] > Y[i - 1] + 0.5 && Y[i - 1] <= Y[i - 2]) voltas++; ok(Math.min(...Y) > 17 && Math.max(...Y) - Math.min(...Y) > 10 && Math.max(...Y) < 62 && voltas >= 2, 'holding up: never glued, never frozen — it is thrown back in each time', { min: Math.min(...Y), max: Math.max(...Y), voltas }); let a = await y(); await p.keyboard.up('ArrowUp'); await p.waitForTimeout(900); let b = await y(); ok(b.t > 38 && b.t < 70, 'let go: pushed back into the arena', b);
  await p.keyboard.down('ArrowDown'); await p.waitForTimeout(1700); Y = (await serie()).map((v) => v + 9); ok(Math.max(...Y) < 213 && Math.max(...Y) - Math.min(...Y) > 10, 'the same below', { min: Math.min(...Y), max: Math.max(...Y) }); a = await y(); await p.keyboard.up('ArrowDown'); await p.waitForTimeout(900); b = await y(); ok(b.b < 192, 'and back', b); await p.evaluate(() => window.__game.scene.getScene('Game').ship.setPosition(60, 108)); await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(1500); a = await y(); await p.keyboard.up('ArrowLeft'); await p.waitForTimeout(700); b = await y(); ok(a.x <= 1 && Math.abs(b.x - a.x) < 2, 'on the left nothing pushes: the last pixel is the player’s', [a, b]); await p.close();
}
if (!so || so === 'investida') { // THE FAST PACK
  const p = await fase(2); const r = await p.evaluate(async () => { const s = window.__game.scene.getScene('Game'), esp = (ms) => new Promise((o) => setTimeout(o, ms)); s.ship.body.reset(70, 150); s.runEvent({ t: 0, type: 'investida', count: 7 }); await esp(300); const antes = s.enemies.enemies.getChildren().length; await esp(700); const L = s.enemies.enemies.getChildren().filter((e) => e.active); const v = L.map((e) => Math.hypot(e.body.velocity.x, e.body.velocity.y)); await esp(3200); return { antes, n: L.length, v: Math.min(...v), sobra: s.enemies.enemies.getChildren().length, rap: s.rapidos.size }; }); ok(r.antes === 0 && r.n === 7 && r.v > 170, 'the fast pack: the warning, then seven at 2.5× the drone', r); ok(!r.sobra && !r.rap, 'and it crosses and goes', r); await p.close();
}
if (!so || so === 'serpente') { // THE SERPENT INTO THE EEL
  const p = await chefe('serpenteC'); const r = await p.evaluate(async () => { const s = window.__game.scene.getScene('Game'), b = s.boss, esp = (ms) => new Promise((o) => setTimeout(o, ms)), P = [], ys = []; let tufos = 0; b.devProximaFase(); const t0 = performance.now(); let eng = 0; while (performance.now() - t0 < 12000) { const f = b.fusaoPasso; if (f && P[P.length - 1] !== f) P.push(f); if (f === 'afundando') ys.push(b.sprite.y); tufos = Math.max(tufos, b.cenaFusao?.frente.quantos ?? 0); if (b.emEnguia && !eng) eng = performance.now() - t0; if (eng && !b.cenaFusao) break; await esp(10); } const passo = ys.slice(1).map((y, i) => y - ys[i]); return { P, parou: passo.filter((d) => Math.abs(d) < 0.05).length, tufos, eng, fim: performance.now() - t0, sobra: s.children.list.filter((o) => o.name === 'nevoaPixel').length, visivel: b.sprite.visible, sons: window.__som.diagnostico().tocados.filter((n) => /morre|irrompe/.test(n)) }; });
  ok(r.P.join() === 'agonia,afundando,silencio,luzes', 'she dies, sinks, the silence, the lights', r.P); ok(r.parou > 8, 'she sinks in lurches, not in a slide', r.parou); ok(r.tufos > 90, 'the smoke stands over the hole', r.tufos); ok(r.eng > 3500 && r.eng < 6800, 'the eel bursts out in its time (s)', r.eng / 1000); ok(!r.sobra && !r.visivel, 'and nothing is left of the scene', r); ok(new Set(r.sons).size >= 7, 'every beat sounds', r.sons); await p.close();
}
if (!so || so === 'guardiao') { // THE BLACKOUT
  const p = await chefe('guardiao3'); const r = await p.evaluate(async () => { const s = window.__game.scene.getScene('Game'), b = s.boss, esp = (ms) => new Promise((o) => setTimeout(o, ms)); b.devProximaFase(); const t0 = performance.now(); const o = { escuroEm: 0, nasce: 0, acende: 0, sil: false, giro: 0, olhos: false }; while (performance.now() - t0 < 14000) { const c = b.cenaBesta, t = performance.now() - t0; if (c?.luz.escuro === 1 && !o.escuroEm) o.escuroEm = t; if (c) { o.giro = Math.max(o.giro, c.luz.forca); o.olhos ||= !!c.luz.olhos; } if (b.predador && !o.nasce) { o.nasce = t; await esp(40); o.sil = b.sprite.isTinted && b.sprite.tintFill; o.escuroAoNascer = c?.luz.escuro; } if (c && !c.escuro && !o.acende) { o.acende = t; o.x = b.sprite.x; await esp(30); o.tint = b.sprite.isTinted; } if (o.acende && !b.cenaBesta) { o.fim = t; break; } await esp(8); } o.sobra = s.children.list.filter((x) => ['nevoaPixel', 'apagao', 'giroflex'].includes(x.name)).length; return o; });
  ok(r.escuroEm > 1000 && r.escuroEm < 2000, 'the burst, and the lights go out', r); ok(r.giro > 0.95 && r.olhos, 'the eyes in the dark; the beacons turn'); ok(r.nasce > r.escuroEm + 800 && r.sil && r.escuroAoNascer === 1, 'the Beast comes into being in the dark, a black shape', r); ok(r.acende > r.nasce + 1200 && !r.tint, 'the lights come back ON it, when it lands', r); ok(r.sobra === 0 && r.fim, 'and nothing of the scene is left', r); await p.close();
}
if (!so || so === 'urro') { // 4th round: THE BEAST ROARS AT THE BLACKOUT, not when it is born
  const p = await chefe('guardiao3'); const r = await p.evaluate(async () => { const s = window.__game.scene.getScene('Game'), b = s.boss, S = window.__som, esp = (ms) => new Promise((o) => setTimeout(o, ms)), L = {}; const toca = S.tocar.bind(S); S.tocar = (n, o) => { if (L[n] == null) L[n] = performance.now(); return toca(n, o); }; b.devProximaFase(); const t0 = performance.now(); let nasce = 0; while (performance.now() - t0 < 6000) { if (b.predador && !nasce) nasce = performance.now(); await esp(10); } return { apaga: L['besta.troca.apaga'], urro: L['predador.urro'], urro2: L['predador.urro2'], nasce }; });
  ok(r.urro && r.urro - r.apaga > 250 && r.urro - r.apaga < 800 && r.nasce - r.urro > 1200, 'the roar comes in the dark, at the blackout — long before it is born', { urro: r.urro - r.apaga, nasce: r.nasce - r.apaga }); ok(r.urro2 && Math.abs(r.urro2 - r.nasce) < 300, 'and as it shows itself only its echo', r.urro2 - r.nasce); await p.close();
}
if (!so || so === 'subida') { // 4th round: THE F1's CLIMB — the controls taken, a black cut, the marked path, the cutscene
  const p = await chefe('torre2'); await p.evaluate(() => { const s = window.__game.scene.getScene('Game'); s.__mata = setInterval(() => { if (s.boss && s.boss.damage(1e6)) { s.killBoss(); clearInterval(s.__mata); } }, 100); });
  await p.waitForFunction(() => { const s = window.__game.scene.getScene('Game'); return s.zone === 'vacuo'; }, null, { timeout: 15000 });
  const x0 = await p.evaluate(() => window.__game.scene.getScene('Game').ship.x); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(600); const x1 = await p.evaluate(() => window.__game.scene.getScene('Game').ship.x); await p.keyboard.up('ArrowRight');
  ok(Math.abs(x1 - x0) < 0.5, 'the Tower dies: the keys no longer move the ship', { x0, x1 });
  const r = await p.evaluate(async () => { const g = window.__game, s = g.scene.getScene('Game'), esp = (ms) => new Promise((o) => setTimeout(o, ms)), o = { preto: 0, xs: [], ys: [] }; const t0 = performance.now(); while (performance.now() - t0 < 9000 && !g.scene.isActive('Interlude')) { const pr = s.children.getByName('pretoDaSubida'); if (pr && pr.alpha === 1 && !o.preto) o.preto = performance.now() - t0; if (o.preto && s.ship) { o.xs.push(s.ship.x); o.ys.push(s.ship.y); } await esp(50); } o.cut = g.scene.isActive('Interlude') ? performance.now() - t0 : 0; return o; });
  const vis = r.xs.map((x, i) => [x, r.ys[i]]).filter(([x, y]) => x > 0 && x < 384 && y > 0 && y < 216), cresce = vis.every((q, i) => !i || (q[0] >= vis[i - 1][0] && q[1] <= vis[i - 1][1] + 0.01));
  ok(r.preto > 0 && r.preto < 1500, 'a black cut separates the F1 from the climb', r.preto); ok(vis.length > 15 && cresce, 'the ship crosses the screen on its path, up and to the right', vis.length); ok(r.cut > 4000, 'and the cutscene comes after it', r.cut); await p.close();
}
if (!so || so === 'rombo') { // 4th round: THE BREACH IS THE WAY ON — the arrow over it; the stage ends when the ship goes down it
  const p = await fase(3); const r = await p.evaluate(async () => { const g = window.__game, s = g.scene.getScene('Game'), esp = (ms) => new Promise((o) => setTimeout(o, ms)); s.damageShip = () => {}; s.abrirRombo({ x: 300, crista: 151, labio: null }); await esp(1500); const o = { seta: !!s.children.list.find((c) => c.texture?.key === 'setaDoRombo' && c.alpha > 0.9), fim: g.scene.isActive('Interlude3') }; s.ship.body.reset(300, 120); await esp(600); o.foraNaoEntra = !s.piloto; s.ship.body.reset(300, 162); await esp(120); o.entrou = !!s.piloto; const t0 = performance.now(); while (performance.now() - t0 < 4000 && !g.scene.isActive('Interlude3')) await esp(30); o.cena = g.scene.isActive('Interlude3') ? performance.now() - t0 : 0; return o; });
  ok(r.seta && !r.fim, 'the arrow over the breach, and the stage waits', r); ok(r.foraNaoEntra && r.entrou, 'over it nothing; down in it, the controls are taken', r); ok(r.cena > 800 && r.cena < 2500, 'it sinks in, and the hangar\'s cutscene comes', r.cena); await p.close();
}
if (!so || so === 'labio') { // 06/12 (the playtest, *"o problema do aro voltou"*): the game's lip lands on the eel's copy of it, pixel for pixel
  const p = await chefe('serpenteA'); await p.waitForFunction(() => !!window.__game.scene.getScene('Game').boss.romboLabio, null, { timeout: 30000 }); const r = await p.evaluate(() => { const b = window.__game.scene.getScene('Game').boss, l = b.romboLabio; return { x: b.rombo.x, esq: Math.round(l.x - l.displayOriginX), pecas: b.arena.pecas().map((q) => q.x % 1) }; });
  ok(r.esq === 140 && Number.isInteger(r.x), 'the hull stops with the lip on the eel\'s pixel (x 140): no 1-px ring through her smoke', r); await p.close();
}
if (!so || so === 'besta') { // 06/12 (his dodge over the Beast): in her fight the edges are a cushion, and the line is the MIDDLE of the walls' metal — holding a key, the ship rests by that line, never kicked back
  const p = await chefe('besta1');
  const mede = (tecla, teto) => p.evaluate(async (teto) => { const s = window.__game.scene.getScene('Game'), b = s.ship.body, M = s.moldura, D = [], F = []; for (let i = 0; i < 150; i++) { const x = s.ship.x; D.push(teto ? b.top - (14 + M.superficieTetoEm(x)) / 2 : (M.superficieChaoEm(x) + 216) / 2 - b.bottom); F.push(teto ? M.superficieTetoEm(x) - b.top : b.bottom - M.superficieChaoEm(x)); await new Promise((o) => requestAnimationFrame(o)); } return { min: +Math.min(...D).toFixed(1), max: +Math.max(...D).toFixed(1), noMetal: +Math.min(...F).toFixed(1) }; }, teto);
  for (const [tecla, teto, nome, fundo] of [['ArrowUp', true, 'ceiling', 6], ['ArrowDown', false, 'floor', 10]]) {
    await p.keyboard.down(tecla); await p.waitForTimeout(2200); const r = await mede(tecla, teto); await p.keyboard.up(tecla);
    ok(r.max < 5 && r.min > -3 && r.noMetal > fundo, `the Beast, holding toward the ${nome}: the ship rests by the middle of the metal (${r.noMetal} px into it), no kick`, r);
  }
  await p.close();
}
if (!so || so === 'creditos') { // 06/12 (his playtest: after beating the game, every death sent him back to the credits): the end's result is shown ONCE
  const p = await nova(''); await p.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 });
  const menu = () => p.evaluate(() => { const m = window.__game.scene.getScene('Menu'); return { ativo: window.__game.scene.isActive('Menu'), emResultado: m.emResultado, qual: m.qual }; });
  await p.evaluate(() => window.__game.scene.getScene('Menu').scene.start('Menu', { resultado: { score: 1234, handling: 'diegetico', ensaio: true } })); // the final cutscene's hand-over (`ensaio`: records nothing)
  await p.waitForFunction(() => window.__game.scene.isActive('Menu') && window.__game.scene.getScene('Menu').emResultado, null, { timeout: 60000 }); await p.evaluate(() => window.__game.scene.getScene('Menu').irParaResultado(30));
  for (let i = 0; i < 40 && (await menu()).emResultado; i++) { await p.keyboard.press('Space'); await p.waitForTimeout(250); }
  const saiu = await menu(); await p.evaluate(() => window.__game.scene.getScene('Menu').scene.start('Game', { handling: 'diegetico' })); // the menu's start
  await p.waitForFunction(() => { const g = window.__game.scene; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } return g.isActive('Game') && g.getScene('Game').ship?.active; }, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const s = window.__game.scene.getScene('Game'); s.lives = 1; s.invulnerableUntil = 0; s.damageShip(); }); // the last life goes
  await p.waitForFunction(() => window.__game.scene.isActive('Pausa'), null, { timeout: 30000 }); await p.waitForTimeout(2500);
  for (let i = 0; i < 12 && !(await menu()).ativo; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); } // the loss window's [ESC] MENU
  await p.waitForTimeout(1200); const volta = await menu();
  ok(!saiu.emResultado && volta.ativo && !volta.emResultado, 'beaten, then a new game lost: the loss window\'s MENU is the menu, not the end\'s result again', { saiu, volta }); await p.close();
}
// ─── 06/12: THE BOSS DOOR, THE CONTINUE, THE ATTEMPTS (spec 2026-12-06-checkpoint-continuar; him: "pode fazer o checkpoint na porta do chefão e o continuar, o placar conta as tentativas") ───
const jogoDe = async (p) => { await p.waitForFunction(() => { const g = window.__game.scene; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } const s = g.getScene('Game'); if (s?.ship?.active) { s.invulnerableUntil = 1e12; } return g.isActive('Game') && s.ship?.active; }, null, { timeout: 120000, polling: 50 }); };
const morrer = async (p) => { await p.evaluate(() => { const s = window.__game.scene.getScene('Game'); s.semDanoAte = 0; s.invulnerableUntil = 0; s.lives = 1; s.damageShip(); }); await p.waitForFunction(() => window.__game.scene.isActive('Pausa'), null, { timeout: 30000 }); await p.waitForTimeout(2600); };
if (!so || so === 'porta') {
  const p = await nova(''); await p.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 }); await p.waitForTimeout(800);
  await p.evaluate(() => { const g = window.__game; g.registry.set('tentativas', 0); g.scene.getScene('Menu').scene.start('Game', { stage: 2, handling: 'diegetico', ship: 'humana', score: 500 }); });
  await jogoDe(p); await p.waitForTimeout(1200);
  // the stage as it goes: a card won inside it, stars, points, no damage yet — then the clock reaches the door (the dev 5: bossTime − 1)
  await p.evaluate(() => { const s = window.__game.scene.getScene('Game'), r = window.__game.registry; r.set('cartas', [...(r.get('cartas') ?? []), 'WPN_001']); r.set('estrelasEstoque', 4); s.pecas.pegas = 2; s.score += 300; s.cartas.saltouPara(s.director.bossTime); });
  await p.keyboard.press('Digit5'); await p.waitForTimeout(600);
  const porta = await p.evaluate(() => { const s = window.__game.scene.getScene('Game'), d = window.__game.registry.get('portaDoChefe'); return { d, total: s.totalScore(), bossTime: s.director.bossTime }; });
  ok(porta.d && porta.d.fase === 2 && porta.d.mao.includes('WPN_001') && porta.d.estoque === 4 && porta.d.pegas === 2 && porta.d.semDano === true && porta.d.pontos >= 300, 'the door is kept 1 s before the boss: the hand, the stars, the points, the no-hit', porta);
  await morrer(p);
  const janela = await p.evaluate(() => window.__game.scene.getScene('Pausa').ctx);
  ok(janela.tipo === 'derrota' && janela.porta === true, 'SHIP LOST after the door offers TRY FROM THE BOSS', janela);
  await p.keyboard.press('Space'); // the cursor opens on it
  await jogoDe(p); await p.waitForTimeout(400);
  const chefe = await p.evaluate(() => { const s = window.__game.scene.getScene('Game'), r = window.__game.registry; return { elapsed: s.elapsed, porta: !!s.porta, vidas: s.lives, mao: r.get('cartas'), estoque: r.get('estrelasEstoque'), pegas: s.pecas.pegas, total: s.totalScore(), base: s.scoreBase, tentativas: r.get('tentativas'), semDano: !s.tookDamage, mesa: window.__game.scene.isActive('Cartas') }; });
  ok(chefe.porta && chefe.elapsed >= porta.bossTime - 1 && chefe.elapsed < porta.bossTime + 1, 'TRY FROM THE BOSS: the stage resumes 1 s before its boss', chefe);
  ok(chefe.vidas >= 3 && chefe.mao.includes('WPN_001') && chefe.estoque === 4 && chefe.pegas === 2 && chefe.semDano && !chefe.mesa, 'with full lives, the door\'s hand and stars, the no-hit — and the mid-stage table does not reopen', chefe);
  ok(chefe.base === 500 && Math.abs(chefe.total - porta.d.pontos - 500) <= 15, 'the points of the door (the entry\'s, plus what the stage had won)', { total: chefe.total, porta: porta.d.pontos });
  ok(chefe.tentativas === 1, 'and it counts one attempt', chefe.tentativas);
  await p.waitForFunction(() => !!window.__game.scene.getScene('Game').boss, null, { timeout: 15000 }); ok(true, 'the boss comes');
  await morrer(p);
  ok((await p.evaluate(() => window.__game.scene.getScene('Pausa').ctx.porta)) === true, 'dying at the boss again: the door is still offered');
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(150); await p.keyboard.press('Space'); // TRY THE STAGE
  await jogoDe(p); await p.waitForTimeout(400);
  const fase = await p.evaluate(() => { const s = window.__game.scene.getScene('Game'), r = window.__game.registry; return { elapsed: s.elapsed, porta: r.get('portaDoChefe'), mao: r.get('cartas'), total: s.totalScore(), tentativas: r.get('tentativas') }; });
  ok(fase.elapsed < 5 && !fase.porta && !fase.mao.includes('WPN_001') && fase.total >= 500 && fase.total < 560 && fase.tentativas === 2, 'TRY THE STAGE: its entry — the entry hand and points, the door forgotten, one more attempt', fase);
  await morrer(p);
  ok((await p.evaluate(() => window.__game.scene.getScene('Pausa').ctx.porta)) === false, 'and dying before the door again: TRY AGAIN, as it always was');
  await p.close();
}
if (!so || so === 'continuar') {
  const p = await nova(''); await p.waitForFunction(() => window.__game?.scene?.getScene('Menu')?.estado?.pronto, null, { timeout: 120000 });
  const lista = async () => { await p.evaluate(() => window.__game.scene.getScene('Menu').pular()); await p.waitForTimeout(2500); return p.evaluate(() => { const m = window.__game.scene.getScene('Menu'); return { cursor: m.cursorMenu, lista: m.diagnostico().lista.map((o) => ({ texto: o.texto.replace(/[<>]/g, '').trim(), y: Math.round(o.y) })) }; }); };
  await p.waitForTimeout(400); const sem = await lista();
  ok(sem.lista.length === 4 && sem.lista[0].texto === 'COMEÇAR' && sem.lista.map((o) => o.y).join() === '168,178,188,198', 'no save: the list of always, in its places', sem);
  const salvo = { v: 1, fase: 3, conducao: 'free', nave: 'humana', pontos: 4820, mao: ['WPN_001', 'EFF_004'], estoque: 2, ensinou: true, umUp: 3, modelo: 'jato', pintura: 'osso', tentativas: 5 };
  await p.evaluate((s) => localStorage.setItem('alienworld:continuar', JSON.stringify(s)), salvo);
  await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__game?.scene?.getScene('Menu')?.estado?.pronto, null, { timeout: 120000 }); await p.waitForTimeout(400);
  const com = await lista();
  ok(com.lista.length === 5 && com.lista[0].texto === 'CONTINUAR · FASE 3' && com.cursor === 0 && com.lista.map((o) => o.y).join() === '158,168,178,188,198', 'with a save: CONTINUAR · FASE 3 above the four, the cursor on it', com);
  await p.keyboard.press('Enter');
  await jogoDe(p); await p.waitForTimeout(500);
  const jogo = await p.evaluate(() => { const s = window.__game.scene.getScene('Game'), r = window.__game.registry; return { fase: s.stage.id, conducao: s.handling, nave: s.shipId, base: s.scoreBase, mao: r.get('cartas'), estoque: r.get('estrelasEstoque'), vidas: s.lives, tentativas: r.get('tentativas'), modelo: r.get('modeloNave'), salvo: JSON.parse(localStorage.getItem('alienworld:continuar')) }; });
  ok(jogo.fase === 3 && jogo.conducao === 'free' && jogo.nave === 'humana' && jogo.base === 4820 && jogo.modelo === 'jato', 'CONTINUAR: the stage, the run\'s handling, ship and entry score', jogo);
  ok(jogo.mao.join() === 'WPN_001,EFF_004' && jogo.estoque === 2 && jogo.vidas === 4 && jogo.tentativas === 5, 'the hand, the stars, the pending 1-UP (4 lives), the attempts', jogo);
  ok(jogo.salvo && jogo.salvo.fase === 3 && jogo.salvo.tentativas === 5 && jogo.salvo.mao.join() === 'WPN_001,EFF_004', 'and the stage entry writes the save again, the same', jogo.salvo);
  // 06/12: the flap-the-whole-game mode left the game — a save and a remembered choice from before it fall back to LEGACY
  await p.evaluate((s) => { localStorage.setItem('alienworld:continuar', JSON.stringify(s)); localStorage.setItem('alienworld:conducao', 'flap'); }, { ...salvo, conducao: 'flap' });
  await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__game?.scene?.getScene('Menu')?.estado?.pronto, null, { timeout: 120000 }); await p.waitForTimeout(400);
  const antiga = await lista();
  const lembrada = await p.evaluate(() => window.__game.scene.getScene('Menu').conducao);
  ok(lembrada === 'diegetico' && antiga.lista.some((o) => o.texto === 'CONDUÇÃO: LEGACY'), 'a remembered "flap" opens the menu on LEGACY', { lembrada, lista: antiga.lista });
  await p.keyboard.press('Enter');
  await jogoDe(p); await p.waitForTimeout(500);
  const velho = await p.evaluate(() => window.__game.scene.getScene('Game').handling);
  ok(velho === 'diegetico', 'and a save with "flap" continues in LEGACY', velho);
  await p.close();
}
ok(!erros.length, 'no errors', erros.slice(0, 3)); await browser.close(); console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo'); process.exitCode = falhas ? 1 : 0;
