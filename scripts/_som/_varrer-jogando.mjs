// THE SWEEP, PART 4 — WHAT GETS LOST WHILE PLAYING (02/12). Plays a stage (or a boss phase) with the fire held and a full
// hand of explosive cards and writes down everything the player decides about each sound:
//   MISSING (a name the catalogue or the cache does not have: silence), REFUSED (the 24-voice cap said no), CUT by the cap
//   (a voice pushed out to make room — and whether it was a LOOP, which never comes back), CUT by its own cap (how much of
//   it was heard), CLAMPED (asked for more than the voice ceiling gives), and how hard the limiters worked.
//   npm run dev, then  node scripts/_som/_varrer-jogando.mjs --fase 2 [--seg 100] [--de 0] [--nave xaelo] | --boss besta3 --seg 60
import { chromium } from 'playwright';
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const porta = arg('--porta', '5173');
const fase = Number(arg('--fase', '0'));
const boss = arg('--boss', '');
const seg = Number(arg('--seg', '100'));
const de = Number(arg('--de', '0'));
const MAO = ['WPN_001', 'WPN_004', 'EFF_004', 'EFF_006', 'EFF_001'];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto(`http://localhost:${porta}/${boss ? `?fase=${boss}&mao=nenhuma` : ''}`, { waitUntil: 'domcontentloaded' });
const instrumentar = () => page.evaluate(() => {
  const S = window.__som; const L = (window.__log = { plays: {}, falta: {}, recusa: {}, corteGeral: {}, corteProprio: {}, lacoMorto: [], preso: {}, vozes: [], lim: [], mestre: [] });
  if (S.__varrido) return; S.__varrido = true;
  const voz = S.voz.bind(S); const cortar = S.cortar.bind(S); const achar = S.achar.bind(S); const tocar = S.tocar.bind(S);
  let porQuem = null;
  S.tocar = (nome, op) => { if (S.pronto() && !achar(nome)) L.falta[nome] = (L.falta[nome] ?? 0) + 1; return tocar(nome, op); };
  S.voz = (nome, def, buffer, extra, x, laco) => {
    porQuem = nome;
    const t = S.ctx.currentTime; const ult = S.ultimo.get(nome);
    const v = voz(nome, def, buffer, extra, x, laco);
    porQuem = null;
    if (!v) { const k = ult !== undefined && t - ult < 0.012 ? 'mesmo quadro' : 'TETO'; const r = (L.recusa[nome] ??= {}); r[k] = (r[k] ?? 0) + 1; return v; }
    const p = (L.plays[nome] ??= { n: 0, min: 9, max: 0, lugares: {} }); p.n++; p.min = Math.min(p.min, v.ganho.gain.value); p.max = Math.max(p.max, v.ganho.gain.value); p.lugares[S.lugarAtual] = 1;
    if (v.base * extra > v.teto + 0.005) { const c = (L.preso[nome] ??= { n: 0, pediu: 0, teto: v.teto }); c.n++; c.pediu = Math.max(c.pediu, v.base * extra); }
    v.__dur = buffer.duration; v.__laco = laco;
    return v;
  };
  S.cortar = (id) => {
    const v = S.ativas.find((a) => a.id === id);
    if (v) {
      const idade = S.ctx.currentTime - v.inicio;
      if (v.nome === porQuem) { const c = (L.corteProprio[v.nome] ??= { n: 0, ouvido: 0, dur: v.__dur, laco: !!v.__laco }); c.n++; c.ouvido += idade; }
      else { const c = (L.corteGeral[v.nome] ??= { n: 0, por: {}, laco: !!v.__laco }); c.n++; c.por[porQuem] = (c.por[porQuem] ?? 0) + 1; if (v.__laco) L.lacoMorto.push(`${v.nome} (por ${porQuem})`); }
    }
    return cortar(id);
  };
  setInterval(() => { L.vozes.push(S.ativas.length); L.lim.push(S.limitadorNo?.reduction ?? 0); }, 50);
});
if (boss) {
  await page.keyboard.press('Shift');
  await page.waitForFunction(() => { const g = window.__game?.scene; if (!g) return false; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } const sc = g.getScene('Game'); return g.isActive('Game') && !!sc?.boss && sc.ship?.active; }, null, { timeout: 240000, polling: 100 });
  await page.evaluate(() => window.__som.contexto().resume());
  await instrumentar();
} else {
  await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 });
  await page.waitForTimeout(1200);
  await page.keyboard.press('ArrowDown');
  await page.evaluate(() => window.__som.contexto().resume());
  await instrumentar();
  await page.evaluate(({ fase, MAO }) => { const g = window.__game; g.registry.set('cartas', MAO); g.registry.set('cartasCheckpoint', {}); g.scene.getScene('Menu').scene.start('Game', { stage: fase, ship: 'interceptor' }); }, { fase, MAO });
  await page.waitForFunction((n) => { const s = window.__game.scene.getScene('Game'); return window.__game.scene.isActive('Game') && s.stage?.id === n && s.ship?.active && s.cartas; }, fase, { timeout: 60000 });
  if (de > 0) await page.evaluate((de) => { const s = window.__game.scene.getScene('Game'); s.elapsed = de; s.director.skipTo(de); }, de);
}
const naveSom = arg('--nave', '');
await page.evaluate((n) => { const s = window.__game.scene.getScene('Game'); if (s.cartas) s.cartas.h.semMesas = true; s.invulnerableUntil = Number.MAX_SAFE_INTEGER; s.lives = 99; if (n) { s.naveSom = n; s.weapons.somDoTiro = `nave.${n}.tiro`; if (n !== 'terminus') s.weapons.somRotativo = null; } s.damageShip0 = s.damageShip; }, naveSom);
await page.keyboard.down('Space');
const t0 = Date.now(); let i = 0; const fundos = [];
while (Date.now() - t0 < seg * 1000) {
  const e = await page.evaluate((i) => {
    const g = window.__game.scene; const s = g.getScene('Game'); if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); }
    if (!g.isActive('Game')) return { fora: window.__game.scene.getScenes(true).map((x) => x.scene.key).join('+') };
    s.lives = 99; s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
    if (s.ship?.body) s.ship.body.reset(70, 108 + Math.sin(i / 3) * 60);
    return { t: s.elapsed, lacos: window.__som.ativas.filter((v) => v.__laco).map((v) => v.nome) };
  }, i++);
  if (e.fora) { console.log('saiu da fase:', e.fora); break; }
  fundos.push(e);
  await page.waitForTimeout(250);
}
await page.keyboard.up('Space');
const L = await page.evaluate(() => window.__log);
await browser.close();
const q = (a, p) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];
console.log(`\n===== ${boss || `F${fase}`} · ${seg} s${fundos.length ? ` (relógio da fase até ${fundos.at(-1).t?.toFixed(0)} s)` : ''} · ${Object.values(L.plays).reduce((s, p) => s + p.n, 0)} vozes de ${Object.keys(L.plays).length} sons`);
console.log(`vozes: média ${(L.vozes.reduce((s, v) => s + v, 0) / L.vozes.length).toFixed(1)} · p95 ${q(L.vozes, 0.95)} · máx ${Math.max(...L.vozes)} de 24   |   limitador dos efeitos: p50 ${q(L.lim, 0.5).toFixed(1)} · p5 ${q(L.lim, 0.05).toFixed(1)} · o pior ${Math.min(...L.lim).toFixed(1)} dB · trabalhando ${(100 * L.lim.filter((v) => v < -1).length / L.lim.length).toFixed(0)} % do tempo`);
console.log('FALTA no catálogo/cache (mudo):', JSON.stringify(L.falta));
console.log('RECUSADOS:', JSON.stringify(L.recusa));
console.log('LAÇOS mortos pelo teto (não voltam):', JSON.stringify(L.lacoMorto));
console.log('CORTADOS pelo teto geral:', JSON.stringify(Object.fromEntries(Object.entries(L.corteGeral).map(([k, v]) => [k, v.n]))));
console.log('CORTADOS pelo próprio teto (quanto se ouviu):'); for (const [k, v] of Object.entries(L.corteProprio).sort((a, b) => b[1].n - a[1].n)) console.log(`   ${k.padEnd(34)} ${String(v.n).padStart(4)} × de ${L.plays[k]?.n ?? '?'} · ouviu-se ${(v.ouvido / v.n).toFixed(2)} s de ${v.dur.toFixed(2)} s${v.laco ? ' · LAÇO' : ''}`);
console.log('PRESOS no teto da voz:', JSON.stringify(L.preso));
console.log('BAIXOS (ganho ≤ 0,05 em todo toque):', JSON.stringify(Object.entries(L.plays).filter(([, p]) => p.max <= 0.05).map(([k]) => k)));
if (erros.length) console.log('ERROS DE PÁGINA:', erros.slice(0, 5));
