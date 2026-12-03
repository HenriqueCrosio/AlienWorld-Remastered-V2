// 03/12 — WHERE THE EEL LOSES HER LIFE (him: *"Reduzir o dano que ela toma enquanto ela está voando de um lugar ao outro [...] como ela é colossal, demora-se um bom
// tempo até ela cruzar o cenário, levando muito dano nesses pontos"*). The real fight with the hand a run holds there, the trigger held, the ship level with
// what of her is in front of the gun; the life taken in each stretch of her script, and how long the fight lasts.
//   node scripts/_serpente/_dano-enguia.mjs [--porta 5174] [--mao real|mediana|nenhuma] [--nave interceptor]
import { chromium } from 'playwright';
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d); const porta = arg('--porta', '5174'); const mao = arg('--mao', 'real');
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }); const page = await browser.newPage({ viewport: { width: 768, height: 432 } }); const erros = []; page.on('pageerror', (e) => erros.push(String(e)));
await page.goto(`http://localhost:${porta}/?fase=enguia&mao=${mao}`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => { const g = window.__game?.scene; if (!g) return false; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } const s = g.getScene('Game'); return g.isActive('Game') && !!s?.boss?.vidaEnguia && !!s.boss.enguia?.estado; }, null, { timeout: 240000, polling: 50 });
await page.keyboard.down('Space');
const r = await page.evaluate(async () => {
  const s = window.__game.scene.getScene('Game'); const b = s.boss; if (s.cartas) s.cartas.h.semMesas = true; s.damageShip = () => {}; s.invulnerableUntil = Number.MAX_SAFE_INTEGER; const por = {}; const linha = []; const t0 = s.time.now; let hp = b.vidaEnguia.hp; const max = b.vidaEnguia.max; let ult = t0; let ultimo = null;
  s.events.on('postupdate', () => { const e = b.enguia?.estado; if (!e) return; const t = s.time.now; const k = `${e.viaja === undefined ? '' : e.viaja ? '→ ' : '· '}${e.trecho}${e.hab ? ` (${e.hab})` : ''}`; const q = (por[k] ??= { s: 0, dano: 0, n: 0 }); q.s += (t - ult) / 1000; ult = t; q.dano += hp - b.vidaEnguia.hp; hp = b.vidaEnguia.hp; if (k !== ultimo) { q.n++; linha.push([+((t - t0) / 1000).toFixed(1), k, Math.round(hp)]); ultimo = k; }
    // level with her: the lowest |dy| row of the mask in front of the ship (the head when it is in sight)
    const c = e.cabeca; const y = c.y > 20 && c.y < 190 && c.x > 70 ? c.y : 100; s.lives = 3; const n = s.ship; const d = y - n.y; n.setPosition(60, n.y + Math.sign(d) * Math.min(Math.abs(d), 2)); n.body.setVelocity(0, 0); });
  const ate = performance.now() + 240000; while (performance.now() < ate && !b.enguia?.estado?.morta) await new Promise((ok) => setTimeout(ok, 100));
  return { seg: (s.time.now - t0) / 1000, max, por, linha, morta: !!b.enguia?.estado?.morta };
});
await browser.close(); const T = Object.values(r.por).reduce((a, x) => a + x.dano, 0); console.log(`porta ${porta}, mão ${mao}: ${r.morta ? 'morreu' : 'VIVA'} em ${r.seg.toFixed(1)} s; vida ${r.max}, tirada ${T.toFixed(0)}`);
for (const [k, v] of Object.entries(r.por).sort((a, b) => b[1].dano - a[1].dano)) console.log(`  ${k.padEnd(26)} ×${v.n}  ${v.s.toFixed(1).padStart(5)} s  ${v.dano.toFixed(0).padStart(4)} de dano (${((100 * v.dano) / T).toFixed(0).padStart(2)} %)  ${(v.dano / v.s).toFixed(1)}/s`); if (process.argv.includes('--linha')) console.log(r.linha.map((l) => l.join(' ')).join('\n')); if (erros.length) console.log(erros);
