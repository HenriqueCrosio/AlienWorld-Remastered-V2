// CAN THE CHAIN CARDS JUMP IN THE CLOUD? (28/11 — him: "Mas no espaço das nuvens atuais, os efeitos conseguem pular?").
// Today's big cloud (`nuvemDeDrones` itself, 22 in 2 s, min 18 px) against a CLUMP cloud (groups of 3–4 glued like
// the old row, 0.22 s ≈ 15 px apart, clumps ≥ 26 px from each other — `_vizinhos-nuvem.mjs`), same seed, same hand.
// A PROTOTYPE IN THE SCRIPT ONLY: nothing in `src` changes. The F2 clean (script off, no hazards), the ship firing all
// the time, parked at the left, drifting slowly up and down; untouchable, but every drone that touches it is COUNTED.
// Counts per panel: drones killed, escaped, and touches. Clock frozen, stepped 1/60 s, a photo every 3 steps (20 fps).
//   node --experimental-transform-types scripts/_enxame/_gif-cadeia-nuvens.mjs <out.gif> [fogo|eletrico] [seconds]
import { chromium } from 'playwright';
import sharp from 'sharp';
import { nuvemDeDrones } from '../../src/systems/enxame.ts';

const [OUT, MAO = 'fogo', SEG = '7', PORTA = '5173'] = process.argv.slice(2);
const MAOS = {
  nenhuma: { nome: 'sem cartas', cartas: [] },
  // = src/dev/maos.ts 'mediana'
  mediana: { nome: 'mediana (Duplo, Cadência ×2, Casco, Incendiário, bomba, Explosivo)', cartas: ['WPN_001', 'WPN_004', 'WPN_004', 'DEF_001', 'EFF_004', 'DEF_005', 'EFF_001'] },
  // the fire tree (28/11: Incendiário → Combustão, the Em Cadeia folded into the Combustão) + Duplo, Cadência ×2, Explosivo
  fogo: { nome: 'Duplo, Cadência ×2, Incendiário, Combustão (com o Em Cadeia dentro, 28/11), Explosivo', cartas: ['WPN_001', 'WPN_004', 'WPN_004', 'EFF_004', 'EFF_006', 'EFF_001'] },
  semcomb: { nome: 'Duplo, Cadência ×2, Incendiário, Explosivo (sem a Combustão)', cartas: ['WPN_001', 'WPN_004', 'WPN_004', 'EFF_004', 'EFF_001'] },
  // Duplo, Cadência ×2, Elétrico, Arco em Cadeia, Sobrecarga
  eletrico: { nome: 'Duplo, Cadência ×2, Elétrico, Arco em Cadeia, Sobrecarga', cartas: ['WPN_001', 'WPN_004', 'WPN_004', 'EFF_011', 'EFF_012', 'EFF_013'] },
  // 01/12 — the electric tree piece by piece (since 28/11 the Sobrecarga asks only for the Elétrico), and the Drone
  base: { nome: 'Duplo, Cadência ×2', cartas: ['WPN_001', 'WPN_004', 'WPN_004'] },
  eletricoSo: { nome: 'Duplo, Cadência ×2, Elétrico', cartas: ['WPN_001', 'WPN_004', 'WPN_004', 'EFF_011'] },
  eletricoArco: { nome: 'Duplo, Cadência ×2, Elétrico, Arco', cartas: ['WPN_001', 'WPN_004', 'WPN_004', 'EFF_011', 'EFF_012'] },
  eletricoSobre: { nome: 'Duplo, Cadência ×2, Elétrico, Sobrecarga (sem o Arco)', cartas: ['WPN_001', 'WPN_004', 'WPN_004', 'EFF_011', 'EFF_013'] },
  drone: { nome: 'Duplo, Cadência ×2, Drone', cartas: ['WPN_001', 'WPN_004', 'WPN_004', 'WPN_010'] },
  // 01/12 (his question: lock the Combustão against the Sobrecarga?) — the fire tree alone, and both chain epics together
  fogoSo: { nome: 'Duplo, Cadência ×2, Incendiário, Combustão', cartas: ['WPN_001', 'WPN_004', 'WPN_004', 'EFF_004', 'EFF_006'] },
  combo: { nome: 'Duplo, Cadência ×2, Incendiário, Combustão, Elétrico, Sobrecarga', cartas: ['WPN_001', 'WPN_004', 'WPN_004', 'EFF_004', 'EFF_006', 'EFF_011', 'EFF_013'] },
  comboArco: { nome: 'Duplo, Cadência ×2, Incendiário, Combustão, Elétrico, Arco, Sobrecarga', cartas: ['WPN_001', 'WPN_004', 'WPN_004', 'EFF_004', 'EFF_006', 'EFF_011', 'EFF_012', 'EFF_013'] },
};
// DRONE_ESPERA=0.8 rewrites the Drone's wait right after each of its shots (the game reads `NUMEROS.drone.esperaS`, 1.2,
// at every shot): a measure of another cadence with nothing in `src` changed.
const DRONE_ESPERA = process.env.DRONE_ESPERA ? Number(process.env.DRONE_ESPERA) : null;
// PULSO_ELETRIFICA=1 — a PROTOTYPE in the script only (01/12): the Sobrecarga's pulse also electrifies whoever it catches
// (the mirror of the Combustão, whose explosion ignites since 28/11); the immunity of 1.2 s still holds (`eletrificar`).
const PULSO_ELETRIFICA = process.env.PULSO_ELETRIFICA === '1';
// PULSO_RAIO=45 — a PROTOTYPE in the script only (01/12): the Sobrecarga's pulse with another radius (the game: 30 px,
// 2 of damage — `NUMEROS.sobrecarga`), the rest of its death as the game's.
const PULSO_RAIO = process.env.PULSO_RAIO ? Number(process.env.PULSO_RAIO) : null;
const X_NASCE = 400; // the game's own wave spawn (`GAME_WIDTH + 16`); the drone flies at 70 px/s
const Y0 = 22, Y1 = 186;

function rnd(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// two clouds back to back (the big one, then 3.5 s after it starts another), so the panel shows more than one draw
const DUAS = (f) => [...f(rnd(7)), ...f(rnd(11)).map(([t, y]) => [t + 3.5, y])];
const SEQ = (count, vezes) => (r0) => {
  const out = [];
  for (let k = 0; k < vezes; k++) out.push(...nuvemDeDrones(count, 2, Y0, Y1, rnd(r0 + k * 4)).map((n) => [n.dt + k * 3.5, n.y]));
  return out;
};
const TODAS = [
  {
    nome: 'HOJE: nuvem de 22 em 2 s, nunca a menos de 18 px',
    nascer: () => DUAS((r) => nuvemDeDrones(22, 2, Y0, Y1, r).map((n) => [n.dt, n.y])),
  },
  {
    nome: 'CACHOS: 22 em 2 s, grupos de 3-4 colados (15 px), cachos a 26 px',
    nascer: () => DUAS((r) => {
      const out = [];
      let t = 0;
      while (out.length < 22 && t++ < 5000) {
        const k = Math.min(22 - out.length, 3 + Math.floor(r() * 2));
        const dt0 = r() * 2, yc = Y0 + r() * (Y1 - Y0);
        const cacho = Array.from({ length: k }, (_, i) => ({ dt: dt0 + i * 0.22, y: Math.min(Y1, Math.max(Y0, yc + (r() - 0.5) * 10)) }));
        if (out.every((n) => cacho.every((c) => Math.hypot((c.dt - n.dt) * 70, c.y - n.y) >= 26))) out.push(...cacho);
      }
      return out.sort((a, b) => a.dt - b.dt).map((n) => [n.dt, n.y]);
    }),
  },
  { nome: 'SEQUENCIA: 3 nuvens de 30 em 2 s, 1,5 s entre elas', nascer: () => SEQ(30, 3)(7) },
];
// FORMAS=0,1,2 picks the panels; SO_CONTA=1 skips the photos (numbers only) and times the step
const FORMACOES = (process.env.FORMAS ?? '0,1').split(',').map((i) => TODAS[Number(i)]);
const SO_CONTA = process.env.SO_CONTA === '1';

const QUADRO = 1000 / 60;
const POR_FOTO = 3;
const ZOOM = Number(process.env.GIF_ZOOM ?? 2);
const ROTULO = ZOOM >= 2 ? 26 : 16;
const FONTE = ZOOM >= 2 ? 15 : 9;

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${PORTA}/`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);

async function gravar(forma) {
  await page.evaluate(() => {
    const g = window.__game;
    g.loop.wake();
    g.scene.getScenes(true).forEach((s) => s.scene.stop());
    const velha = g.scene.getScene('Game');
    if (velha) velha.cartas = undefined;
  });
  await page.waitForFunction(() => !window.__game.scene.isActive('Game'));
  await page.evaluate(() => {
    const g = window.__game;
    g.registry.set('cartas', []);
    g.registry.set('cartasCheckpoint', {});
    g.scene.start('Game', { stage: 2, ship: 'humana', handling: 'diegetico' });
  });
  await page.waitForFunction(() => window.__game.scene.isActive('Game') && window.__game.scene.getScene('Game').cartas);
  await page.waitForTimeout(600);
  await page.evaluate(({ cartas, DRONE_ESPERA, PULSO_ELETRIFICA, PULSO_RAIO }) => {
    const s = window.__game.scene.getScene('Game');
    if (PULSO_RAIO !== null) {
      const el = s.cartas.eletrico;
      el.aoMorrer = (e) => {
        if (!el.c.tem('EFF_013') || ((e.getData('eletrificadoAte') ?? 0) <= s.time.now)) return;
        const { x, y } = e;
        s.fx.choque(x, y, 0.8, 'efeito.sobrecarga');
        el.c.depois(() => { for (const o of el.c.noRaio(x, y, PULSO_RAIO)) if (o !== e) el.c.ferir(o, 2, 'pulso', { x, y }); });
      };
    }
    if (PULSO_ELETRIFICA) {
      const el = s.cartas.eletrico;
      const orig = el.aoMorrer.bind(el);
      el.aoMorrer = (e) => {
        const vivo = el.c.tem('EFF_013') && ((e.getData('eletrificadoAte') ?? 0) > s.time.now);
        const { x, y } = e;
        orig(e);
        if (vivo) el.c.depois(() => { for (const o of el.c.noRaio(x, y, 30)) if (o !== e && o.active) el.eletrificar(o, false, 0); });
      };
    }
    // the damage by source (the sandbox's measures, without the panel)
    window.__fontes = {};
    s.medidas = {
      dano: (f, v) => { window.__fontes[f] = (window.__fontes[f] ?? 0) + v; },
      abate: () => {},
      bloqueio: () => {},
    };
    if (DRONE_ESPERA !== null) {
      const d = s.cartas.drone;
      const orig = d.tick.bind(d);
      d.tick = (dt) => {
        const antes = d.espera;
        orig(dt);
        if (d.espera > antes) d.espera = DRONE_ESPERA;
      };
    }
    s.director.update = () => [];
    s.enemies.enemies.clear(true, true);
    s.spawnHazards = () => {};
    s.debris.hazards.clear(true, true);
    window.__toques = new Set();
    s.damageShip = (_a, _b, causa, quem) => { if (causa === 'inimigo' && quem) window.__toques.add(quem); };
    s.invulnerableUntil = 0;
    for (const id of cartas) s.cartas.aplicar(id);
    s.tweens.killTweensOf([s.banner, s.bannerFaixa]);
    s.banner.setAlpha(0);
    s.bannerFaixa.setAlpha(0);
    // the same random stream in both panels (the Incendiário / Elétrico chance rolls)
    let a = 20261128;
    Math.random = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const g = window.__game;
    g.loop.sleep();
    window.__passo = { t: g.loop.now, seg: 0 };
    const base = Date.now();
    const t0 = window.__passo.t;
    Date.now = () => base + (window.__passo.t - t0);
    window.__vivos = []; // { spr, id, x }
    window.__conta = { abatidos: 0, fugiram: 0, n: 0 };
    window.__custo = { soma: 0, n: 0, max: 0, tela: 0 };
  }, { cartas: MAOS[MAO].cartas, DRONE_ESPERA, PULSO_ELETRIFICA, PULSO_RAIO });

  const nascer = forma.nascer();
  const geo = await page.evaluate(() => {
    const c = window.__game.canvas.getBoundingClientRect();
    return { k: c.width / 384, left: c.left, top: c.top };
  });
  const passo = (n) => page.evaluate(({ n, QUADRO, X_NASCE, fila }) => {
    const g = window.__game;
    const s = g.scene.getScene('Game');
    window.__fila ??= fila.slice();
    for (let i = 0; i < n; i++) {
      window.__passo.t += QUADRO;
      window.__passo.seg += QUADRO / 1000;
      while (window.__fila.length && window.__fila[0][0] <= window.__passo.seg) {
        const [, y] = window.__fila.shift();
        const spr = s.enemies.spawn('drone', y, X_NASCE);
        const id = ++window.__conta.n;
        spr.__idGif = id;
        window.__vivos.push({ spr, id, x: X_NASCE });
      }
      const yNave = 104 + Math.sin(window.__passo.seg * 0.9) * 34;
      s.ship.setPosition(70, yNave);
      s.ship.body.setVelocity(0, 0);
      const t0 = performance.now();
      g.step(window.__passo.t, QUADRO);
      const dt = performance.now() - t0;
      window.__custo.soma += dt; window.__custo.n++; window.__custo.max = Math.max(window.__custo.max, dt);
      window.__custo.tela = Math.max(window.__custo.tela, s.enemies.enemies.getChildren().filter((e) => e.active).length);
      // a slot is recycled: a drone is gone when its sprite is off or carries another id
      window.__vivos = window.__vivos.filter((v) => {
        if (v.spr.active && v.spr.__idGif === v.id) { v.x = v.spr.x; return true; }
        if (v.x > 20) window.__conta.abatidos++; else window.__conta.fugiram++;
        return false;
      });
    }
  }, { n, QUADRO, X_NASCE, fila: nascer });
  await page.evaluate(() => { window.__fila = null; });

  await page.keyboard.down('Space');
  const quadros = [];
  const total = Math.round((Number(SEG) * 60) / POR_FOTO);
  for (let i = 0; i < total; i++) {
    await passo(POR_FOTO);
    if (SO_CONTA) continue;
    const foto = await page.screenshot({ clip: { x: geo.left, y: geo.top, width: 384 * geo.k, height: 216 * geo.k } });
    quadros.push(await sharp(foto).resize(384 * ZOOM, 216 * ZOOM, { kernel: 'nearest' }).png().toBuffer());
  }
  await page.keyboard.up('Space');
  const fim = await page.evaluate(() => ({ ...window.__conta, vivos: window.__vivos.length, toques: window.__toques.size, c: window.__custo, fontes: window.__fontes }));
  const fontes = Object.entries(fim.fontes).map(([f, v]) => `${f} ${Math.round(v)}`).join(', ');
  console.log(`[${MAO}${DRONE_ESPERA !== null ? ` drone ${DRONE_ESPERA}s` : ''}] ${forma.nome}: ${nascer.length} drones · abatidos ${fim.abatidos} · passaram ${fim.fugiram} · ainda na tela ${fim.vivos} · encostaram na nave ${fim.toques} · no máx. ${fim.c.tela} na tela · passo ${(fim.c.soma / fim.c.n).toFixed(1)} ms (máx ${fim.c.max.toFixed(0)}) · dano: ${fontes}`);
  return quadros;
}

const porPainel = [];
for (const f of FORMACOES) porPainel.push(await gravar(f));
await browser.close();
if (SO_CONTA) process.exit(0);

const W = 384 * ZOOM, Hp = 216 * ZOOM;
const rotulos = await Promise.all(FORMACOES.map((f) => sharp(Buffer.from(
  `<svg width="${W}" height="${ROTULO}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#0b0d14"/><text x="6" y="${ROTULO - (ZOOM >= 2 ? 7 : 4)}" font-family="Consolas, monospace" font-size="${FONTE}" fill="#ffb040">${f.nome}</text></svg>`,
)).png().toBuffer()));
const H = FORMACOES.length * (Hp + ROTULO);
const n = Math.min(...porPainel.map((q) => q.length));
const quadros = [];
for (let i = 0; i < n; i++) {
  const comp = [];
  porPainel.forEach((q, k) => {
    comp.push({ input: rotulos[k], left: 0, top: k * (Hp + ROTULO) });
    comp.push({ input: q[i], left: 0, top: k * (Hp + ROTULO) + ROTULO });
  });
  quadros.push(await sharp({ create: { width: W, height: H, channels: 4, background: '#0b0d14' } }).composite(comp).png().toBuffer());
}
await sharp(quadros, { join: { animated: true } })
  .gif({ delay: Array(quadros.length).fill(Math.round(QUADRO * POR_FOTO)), loop: 0 })
  .toFile(OUT);
console.log(OUT, quadros.length, 'quadros ×', FORMACOES.length, 'painéis', `(mão ${MAO}: ${MAOS[MAO].nome})`);
