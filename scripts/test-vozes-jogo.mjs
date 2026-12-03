// 02/12 — THE BOSSES' VOICES IN THE GAME: each one is said at its moment. The Tower announces herself, rages at the take-off, dies with her horn;
// the Serpent arrives, talks, mourns and rages when a head dies; the eel roars at each ring and ends on her last; the Guardian answers each step of his
// life; the Beast speaks on arrival and each signature (the thirst, the eyes, the heart, the second phase) has its own word; her last words after the howl.
//   npm run dev  in another terminal, then  node scripts/test-vozes-jogo.mjs [--porta 5173]
import { chromium } from 'playwright';
let falhas = 0;
const ok = (c, m, e) => { console.log(`${c ? '✔' : '✘'} ${m}${!c && e !== undefined ? `  ${JSON.stringify(e)}` : ''}`); if (!c) falhas++; };
const porta = process.argv.includes('--porta') ? process.argv[process.argv.indexOf('--porta') + 1] : '5173';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const erros = [];
async function luta(fase) {
  const page = await browser.newPage({ viewport: { width: 768, height: 432 } }); page.setDefaultTimeout(240000); page.on('pageerror', (e) => erros.push(`${fase}: ${e}`));
  await page.goto(`http://localhost:${porta}/?fase=${fase}&mao=nenhuma`, { waitUntil: 'domcontentloaded' }); await page.keyboard.press('Shift');
  await page.waitForFunction(() => { const g = window.__game?.scene; if (!g) return false; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } const sc = g.getScene('Game'); return g.isActive('Game') && !!sc?.boss && sc.ship?.active; }, null, { timeout: 240000, polling: 100 });
  await page.evaluate(async () => { await window.__som.contexto().resume(); const s = window.__game.scene.getScene('Game'); if (s.cartas) s.cartas.h.semMesas = true; s.damageShip = () => {}; s.invulnerableUntil = Number.MAX_SAFE_INTEGER; });
  return page;
}
const ditas = (page) => page.evaluate(() => window.__som.diagnostico().tocados.filter((n) => n.startsWith('voz.')));
// (`nome` may be several: one of them, another each fight)
const ate = (page, nome, ms = 20000) => page.waitForFunction((ns) => ns.some((n) => window.__som.diagnostico().tocados.includes(n)), [nome].flat(), { timeout: ms, polling: 100 }).then(() => true, () => false);
const faz = (page, f) => page.evaluate((f) => { const s = window.__game.scene.getScene('Game'); return new Function('s', 'b', f)(s, s.boss); }, f);
{
  const p = await luta('torre1');
  ok(await ate(p, ['voz.torre.anuncio', 'voz.torre.anuncio3']), 'the Tower announces herself', await ditas(p));
  await p.waitForFunction(() => !window.__game.scene.getScene('Game').boss.entering, null, { timeout: 30000 }); await faz(p, 'b.devProximaFase(); return 0;');
  ok(await ate(p, ['voz.torre.raiva', 'voz.torre.raiva2']), 'she rages as she takes off', await ditas(p));
  ok(await ate(p, 'voz.torre.anuncio2', 60000), 'and up there announces herself again, another call', await ditas(p));
  await p.waitForFunction(() => window.__game.scene.getScene('Game').boss?.airborne, null, { timeout: 30000 }); await faz(p, 'if (b.damage(99999)) s.killBoss(); return 0;');
  ok(await ate(p, 'voz.torre.morte', 3000), 'her horn runs out of air at her death', await ditas(p)); await p.close();
}
{
  const p = await luta('serpenteA');
  ok(await ate(p, 'voz.serpente.chegada', 40000), 'the Serpent: the arrival', await ditas(p));
  ok(await p.waitForFunction(() => new Set(window.__som.diagnostico().tocados.filter((n) => /^voz.serpente.(ciano|verde|laranja|selo)/.test(n)).map((n) => n.replace(/\d$/, ''))).size >= 2 || window.__som.diagnostico().tocados.some((n) => /^voz.serpente.conversa/.test(n)), null, { timeout: 60000 }).then(() => true, () => false), 'two throats are heard talking', await ditas(p));
  await faz(p, 'b.devProximaFase(); return 0;');
  ok(await ate(p, 'presenca.serpente.luto', 30000) && await ate(p, ['voz.serpente.raiva', 'voz.serpente.raiva2'], 30000), 'a head dies: the others mourn, then rage', await ditas(p));
  await faz(p, 'b.devProximaFase(); return 0;'); ok(await ate(p, 'voz.serpente.grito', 60000), 'the last one, alone: a scream', await ditas(p)); await p.close();
}
{
  const p = await luta('enguia');
  await p.waitForFunction(() => window.__game.scene.getScene('Game').boss?.voz?.quem === 'enguia', null, { timeout: 90000 });
  ok(await ate(p, 'voz.enguia.rugido'), 'the eel roars as she comes', await ditas(p));
  const n = (await ditas(p)).filter((x) => x.includes('rugido')).length; await faz(p, "const e = b.enguia; s.time.delayedCall(6000, () => e.mordida(22)); return 0;");
  ok(await p.waitForFunction((n) => window.__som.diagnostico().tocados.filter((x) => x.startsWith('voz.enguia.rugido')).length > n, n, { timeout: 20000 }).then(() => true, () => false), 'and when a ring is torn off her');
  await faz(p, 'const e = b.enguia; e.soar({ ...e.estado, morta: false }, { ...e.estado, morta: true }, []); return 0;');
  ok(await ate(p, 'voz.enguia.morte', 3000), 'her last roar', await ditas(p)); await p.close();
}
{
  const p = await luta('guardiao1');
  ok(await ate(p, ['voz.guardiao.urro', 'voz.guardiao.urro2', 'voz.guardiao.urro3']), 'the Guardian roars through the steel', await ditas(p));
  await p.waitForFunction(() => !window.__game.scene.getScene('Game').boss.entering, null, { timeout: 30000 }); await faz(p, 'b.devProximaFase(); return 0;');
  ok(await ate(p, 'voz.guardiao.raiva'), 'and answers each step of his life', await ditas(p)); await p.close();
}
{
  const p = await luta('besta1');
  ok(await ate(p, 'voz.besta.chega', 60000), 'the Beast speaks as she comes out', await ditas(p));
  ok(await ate(p, 'voz.besta.sede', 60000), 'the thirst has its word', await ditas(p));
  ok(await p.waitForFunction(() => window.__som.diagnostico().tocados.some((n) => n.startsWith('voz.besta.provoca')), null, { timeout: 60000 }).then(() => true, () => false), 'she taunts in the silences', await ditas(p));
  // (the jump is refused while she is off the screen or in a signature: until it is taken)
  await p.waitForFunction(() => { const b = window.__game.scene.getScene('Game').boss; return b.predador.hp <= b.predador.constructor.HP * 0.66 || b.devProximaFase() !== null; }, null, { timeout: 60000, polling: 300 });
  ok(await ate(p, ['voz.besta.fase2', 'voz.besta.fase2b'], 60000), 'the second phase', await ditas(p)); await p.close();
}
{
  const p = await luta('besta3');
  ok(await ate(p, 'voz.besta.breu', 90000), 'in the dark she whispers', await ditas(p));
  ok(await ate(p, 'voz.besta.olhos', 90000), 'the eyes have their word', await ditas(p));
  ok(await ate(p, 'voz.besta.coracao', 120000), 'the heart has its word, before it stops', await ditas(p));
  await p.waitForFunction(() => { const q = window.__game.scene.getScene('Game').boss?.predador; return q && !q.congelado && q.estado !== 'coracao'; }, null, { timeout: 60000 }); await faz(p, "b.predador.vistas.add('coracao'); if (b.damage(99999)) s.killBoss(); return 0;");
  ok(await ate(p, 'voz.besta.morte', 9000), 'her last words, after the howl', await ditas(p));
  const t = await p.evaluate(() => window.__som.diagnostico().tocados); ok(t.lastIndexOf('predador.morte') < t.lastIndexOf('voz.besta.morte'), 'the howl first'); await p.close();
}
{
  // THE FLOOR IS HERS (03/12): the real signal of a tone on the hits' group while she speaks, after, through a freeze, and when a line is cut
  const p = await luta('torre1');
  const r = await p.evaluate(async () => {
    const S = window.__som; const ctx = S.contexto(); const g = window.__game; const esp = (ms) => new Promise((ok) => setTimeout(ok, ms));
    g.scene.pause('Game'); S.trocarDeCena('atmosfera', 50); S.trazer(['voz.torre.luta1']); await esp(700); for (let i = 0; i < 50 && !S.tem('voz.torre.luta1'); i++) await esp(100);
    const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.sin((i / ctx.sampleRate) * 2 * Math.PI * 440) * 0.5;
    for (const [n, pr] of [['teste.golpe', 'inimigo'], ['teste.ataque', 'chefe']]) S.registrar(n, { arquivo: '-', camada: 'acao', volume: 1, vozes: 1, variacao: { tom: 0, vol: 0 }, prioridade: pr, laco: true }, b);
    const nivel = async (grupo) => { const a = ctx.createAnalyser(); a.fftSize = 4096; S.grupos[grupo].connect(a); await esp(120); const x = new Float32Array(4096); a.getFloatTimeDomainData(x); S.grupos[grupo].disconnect(a); return 10 * Math.log10(x.reduce((s, v) => s + v * v, 0) / x.length); };
    const lg = S.laco('teste.golpe'); const la = S.laco('teste.ataque'); await esp(250); const g0 = await nivel('golpes'); const a0 = await nivel('ataque');
    S.tocar('voz.torre.luta1', { x: 290 }); await esp(500); const g1 = (await nivel('golpes')) - g0; const a1 = (await nivel('ataque')) - a0; const trilha = window.__music.duckDb; const fala = S.falaAberta(); const nome = S.falando();
    S.congelar(true); await esp(2600); S.congelar(false); await esp(350); const gelo = (await nivel('golpes')) - g0; const aindaFala = S.falaAberta();
    S.calar('voz.torre.luta1', 100); await esp(1000); const corte = (await nivel('golpes')) - g0; const calou = S.falaAberta();
    S.tocar('voz.torre.luta1', { x: 290 }); await esp(S.duracao('voz.torre.luta1') * 1000 + 600); const fim = (await nivel('golpes')) - g0; const fimAtq = (await nivel('ataque')) - a0; lg.parar(0); la.parar(0);
    return { g1, a1, trilha, fala, nome, gelo, aindaFala, corte, calou, fim, fimAtq };
  });
  ok(Math.abs(r.g1 + 9) < 1 && Math.abs(r.a1 - 2) < 0.6, 'while she speaks the hits step down 9 dB, her attacks come up 2', r);
  ok(r.fala === 1 && r.nome === 'voz.torre.luta1' && r.trilha < -4, 'and the track 6', r);
  ok(Math.abs(r.gelo + 9) < 1 && r.aindaFala === 1, 'the stage freezes and goes on: the line goes on, and so does the floor', r);
  ok(Math.abs(r.corte) < 0.6 && r.calou === 0, 'a line cut short gives the floor back', r);
  ok(Math.abs(r.fim) < 0.6 && Math.abs(r.fimAtq) < 0.6, 'and so does one that ends', r); await p.close();
}
ok(!erros.length, 'no page errors', erros); await browser.close();
console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo'); process.exitCode = falhas ? 1 : 0;
