// WHAT A BOSS FIGHT SOUNDS LIKE WITHOUT THE MUSIC (02/12, him: *"Eu joguei sem a trilha e me senti bem solitário, sem emoção, é um
// monte de efeito sendo usado"*). Each fight, MÚSICA at 0, the ship alive but not shooting, for N seconds: every sound of the
// boss on a timeline, how much of the time NOTHING of hers is sounding (only the place and the ship), the longest of those
// gaps, how many different sounds of hers are attacks against how many say she is there, and the level in the gaps.
//   npm run dev, then  node scripts/_som/_varrer-luta.mjs --boss capitania1 [--seg 45] [--porta 5173]
import { chromium } from 'playwright';
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const porta = arg('--porta', '5173'); const boss = arg('--boss', 'capitania1'); const seg = Number(arg('--seg', '45'));
const DO_LUGAR = /^(amb\.|nave\.|fx\.|acerto\.|explosao\.lastro)/;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
await page.goto(`http://localhost:${porta}/?fase=${boss}&mao=nenhuma${arg('--qs', '')}`, { waitUntil: 'domcontentloaded' });
await page.keyboard.press('Shift');
await page.waitForFunction(() => { const g = window.__game?.scene; if (!g) return false; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } const sc = g.getScene('Game'); return g.isActive('Game') && !!sc?.boss && sc.ship?.active; }, null, { timeout: 240000, polling: 100 });
const r = await page.evaluate(async (seg) => {
  const S = window.__som; const M = window.__music; await S.contexto().resume();
  const s = window.__game.scene.getScene('Game'); s.cartas && (s.cartas.h.semMesas = true); s.damageShip = () => {}; s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
  S.volumes = () => ({ geral: 1, efeitos: 1, musica: 0 }); M.fator = () => 0; S.atualizarVolume(); M.atualizarVolume();
  const a = S.contexto().createAnalyser(); a.fftSize = 8192; S.fimNo.connect(a); const b = new Float32Array(8192);
  const voz = S.voz.bind(S); const log = []; const t0 = performance.now();
  S.voz = (n, d, buf, e, x, l) => { const v = voz(n, d, buf, e, x, l); if (v) log.push([+((performance.now() - t0) / 1000).toFixed(2), n, l ? 'laço' : +(buf.duration).toFixed(2)]); return v; };
  const quadros = [];
  while (performance.now() - t0 < seg * 1000) { if (!window.__game.scene.isActive('Game')) break; s.lives = 99; a.getFloatTimeDomainData(b); let e = 0; for (const v of b) e += v * v; quadros.push({ t: (performance.now() - t0) / 1000, db: 10 * Math.log10(e / b.length + 1e-12), vozes: S.ativas.filter((v) => v.ganho.gain.value > 0.001).map((v) => v.nome) }); await new Promise((ok) => setTimeout(ok, 100)); }
  return { log, quadros, estado: s.boss?.devEstado ?? null };
}, seg);
await browser.close();
const so = r.quadros.map((q) => ({ ...q, dela: q.vozes.filter((v) => !DO_LUGAR.test(v)) }));
const vazio = so.filter((q) => !q.dela.length); let maior = 0, ini = null; const buracos = [];
for (const q of so) { if (!q.dela.length) ini ??= q.t; else if (ini !== null) { buracos.push(q.t - ini); ini = null; } } if (ini !== null) buracos.push(so.at(-1).t - ini);
maior = Math.max(0, ...buracos); const med = (x) => [...x].sort((p, q) => p - q)[Math.floor(x.length / 2)] ?? NaN;
const conta = {}; for (const [, n] of r.log) if (!DO_LUGAR.test(n)) conta[n] = (conta[n] ?? 0) + 1;
console.log(`\n### ${boss} · ${so.at(-1).t.toFixed(0)} s sem música, sem atirar`);
console.log(`nada dela soando: ${(100 * vazio.length / so.length).toFixed(0)} % do tempo · ${buracos.filter((x) => x > 1).length} buracos de mais de 1 s, o maior ${maior.toFixed(1)} s · nível nos buracos ${med(vazio.map((q) => q.db)).toFixed(0)} dBFS, com ela ${med(so.filter((q) => q.dela.length).map((q) => q.db)).toFixed(0)}`);
console.log('o lugar:', [...new Set(so.flatMap((q) => q.vozes).filter((v) => DO_LUGAR.test(v)))].join(', '));
console.log('dela:', Object.entries(conta).sort((p, q) => q[1] - p[1]).map(([n, k]) => `${n} ×${k}`).join(' · '));
if (process.argv.includes('--linha')) console.log('presença na linha do tempo:', r.log.filter(([, n]) => /^(presenca|voz)[.]/.test(n)).map(([t, n, d]) => `${t.toFixed(1)}s ${n.startsWith('voz') ? 'VOZ ' : ''}${n.split('.').slice(1).join('.')}${d === 'laço' ? ' (leito)' : ''}`).join(' · '));
