// TWO LINES AT ONCE? (03/12, from the document he brought: *"duas falas disparadas quase juntas; morte de um chefe durante uma fala; troca de fase
// durante a fala"*.) An event of the boss — her rage, her death, a ring, a step of life, a head dying — arriving while a call of hers is still being said:
// for how long two lines are said together, and which. And a line under a pile of big blasts (the cap of voices): does it get through whole.
//   npm run dev, then  node scripts/_som/_varrer-falas.mjs [--porta 5174]
import { chromium } from 'playwright';
const porta = process.argv.includes('--porta') ? process.argv[process.argv.indexOf('--porta') + 1] : '5174';
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
async function caso(rot, fase, antes, chamado, evento, seg = 4) {
  const page = await browser.newPage({ viewport: { width: 768, height: 432 } }); page.setDefaultTimeout(240000);
  await page.goto(`http://localhost:${porta}/?fase=${fase}&mao=nenhuma`, { waitUntil: 'domcontentloaded' }); await page.keyboard.press('Shift');
  await page.waitForFunction(() => { const g = window.__game?.scene; if (!g) return false; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } const sc = g.getScene('Game'); return g.isActive('Game') && !!sc?.boss && sc.ship?.active; }, null, { polling: 100 });
  await page.evaluate(async () => { await window.__som.contexto().resume(); const s = window.__game.scene.getScene('Game'); if (s.cartas) s.cartas.h.semMesas = true; s.damageShip = () => {}; s.invulnerableUntil = Number.MAX_SAFE_INTEGER; });
  if (antes) await page.waitForFunction(antes);
  const r = await page.evaluate(async ({ chamado, evento, seg }) => {
    const S = window.__som; const s = window.__game.scene.getScene('Game'); const esp = (ms) => new Promise((ok) => setTimeout(ok, ms)); const ctx = S.contexto(); while (S.falando()) await esp(50);
    S.tocar(chamado, { x: 290 }); await esp(350); new Function('s', 'b', 'S', evento)(s, s.boss, S);
    let juntas = 0; const pares = new Set(); const ouvidas = new Set(); const t0 = performance.now(); let t = t0;
    while (performance.now() - t0 < seg * 1000) { await esp(20); const a = performance.now(); const f = S.ativas.filter((v) => v.abre > 0 && v.dito > ctx.currentTime).map((v) => v.nome); f.forEach((n) => ouvidas.add(n)); if (f.length > 1) { juntas += a - t; pares.add(f.sort().join(' + ')); } t = a; }
    return { juntas: +(juntas / 1000).toFixed(1), pares: [...pares], ouvidas: [...ouvidas] };
  }, { chamado, evento, seg });
  console.log(`${r.juntas > 0.25 ? '✘' : '✔'} ${rot}: duas falas ao mesmo tempo por ${r.juntas} s   ${r.pares.join(' | ')}   (ouvidas: ${r.ouvidas.map((n) => n.replace(/^(voz|presenca)\./, '')).join(', ')})`); await page.close();
}
const pronta = () => !window.__game.scene.getScene('Game').boss.entering;
await caso('a Torre decola no meio de um chamado', 'torre1', pronta, 'voz.torre.luta1', 'b.devProximaFase()');
await caso('a Torre morre no meio de um chamado', 'torre2', pronta, 'voz.torre.luta3', 'if (b.damage(99999)) s.killBoss()');
await caso('uma cabeça morre no meio da conversa', 'serpenteA', () => window.__som.diagnostico().tocados.includes('voz.serpente.chegada'), 'voz.serpente.laranja1', 'b.devProximaFase()', 12);
await caso('um anel arrancado no meio de um rosnado', 'enguia', () => window.__game.scene.getScene('Game').boss?.voz?.quem === 'enguia' && window.__som.diagnostico().tocados.includes('voz.enguia.rugido'), 'voz.enguia.rosnado1', 'b.enguia.mordida(22)');
await caso('a Enguia morre no meio do canto', 'enguia', () => window.__game.scene.getScene('Game').boss?.voz?.quem === 'enguia' && window.__som.diagnostico().tocados.includes('voz.enguia.rugido'), 'presenca.enguia.canto1', 'const e=b.enguia; e.soar({ ...e.estado, morta: false }, { ...e.estado, morta: true }, [])');
await caso('um degrau do Guardião no meio do corpo', 'guardiao1', pronta, 'voz.guardiao.corpo2', 'b.devProximaFase()');
await caso('a Besta morre no meio de uma provocação', 'besta1', () => window.__som.diagnostico().tocados.includes('voz.besta.chega'), 'voz.besta.provoca1', "b.predador.vistas.add('coracao'); if (b.damage(99999)) s.killBoss()", 8);
// the cap of voices: a line starting, and the blasts of a whole screen on top of it
await caso('uma fala sob 40 explosões', 'torre1', pronta, 'voz.torre.luta2', "for (let i = 0; i < 40; i++) setTimeout(() => S.tocar(['explosao.metalGrande', 'explosao.carta', 'acerto.metal', 'explosao.metal'][i % 4], { x: 200 }), i * 40)", 3);
await browser.close();
