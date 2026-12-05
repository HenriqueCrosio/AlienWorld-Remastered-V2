// THE EXPLOSIVE ON THE BOSS IN THE GAME (01/12, spec 2026-12-01-explosivo-no-chefao §7). npm run dev, then
//   node scripts/_explosivo/_probe-explosivo-chefe.mjs [--porta 5173] [--fotos <dir>] [--s 6]
// The boss practice by the dev shortcut (`?fase=&mao=` — a robot: no dev draft), the ship invulnerable and parked in line
// with the boss, the gun held; the scene's measures (`medidas.dano`, by source) and the boss's `damage` recorded.
// 1. the Capitânia, hand EXPLOSIVO only: one boss explosion per shot, each 0.5;
// 2. the Capitânia, no cards: no explosion on the boss;
// 3. the Capitânia, EXPLOSIVO + FRAGMENTADO + INCENDIÁRIO: no shard born from a boss hit, the boss takes only the shot and
//    the explosion (no burn);
// 4. the Capitânia, the STRONG hand (it has the Explosivo): no 3 s window above the cap, the explosion cut with the shots;
// 5. the Serpent (serpenteA), EXPLOSIVO: never more explosions than shots;
// 7. the boss's own factor: the Guardian and the Beast 0.3, the Serpent 0.5;
// 6. THE LAYER, boss by boss (strong hand): the scene paused the instant an explosion is born on the boss, a photo, the
//    explosion hidden, another photo — the explosion must change the pixels where it is (it is not behind the boss).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { chromium } from 'playwright';

const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const porta = arg('--porta', '5173');
const S = Number(arg('--s', '6'));
const FOTOS = arg('--fotos', null);
if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });

const falhas = [];
const conferir = (ok, msg, visto) => {
  console.log(`${ok ? 'OK  ' : 'FALHA'} ${msg}${visto !== undefined ? ` — ${JSON.stringify(visto)}` : ''}`);
  if (!ok) falhas.push(msg);
};
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

/** The practice of `chefe` with the dev hand `mao`, up to the boss fighting (the probe-teto's wait). */
async function abrirLuta(chefe, mao) {
  const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
  page.erros = [];
  page.on('pageerror', (e) => page.erros.push(String(e)));
  await page.goto(`http://localhost:${porta}/?fase=${chefe}&mao=${mao}`, { waitUntil: 'domcontentloaded' });
  await page.evaluate((c) => { window.__chefePedido = c; }, chefe);
  await page.waitForFunction(() => window.__game?.scene?.getScene('Game')?.cartas, null, { timeout: 120000 });
  await page.waitForFunction(() => {
    const g = window.__game.scene;
    const s = g.getScene('Game');
    s.cartas.abertas.add('meio');
    if (g.isActive('Cartas')) {
      g.stop('Cartas');
      g.resume('Game');
    }
    const b = s.boss;
    if (!g.isActive('Game') || !b || b.entering || !(b.quemTeto ?? b.destrocos)) return false;
    if (b.devFaseAtual && b.devFaseAtual !== window.__chefePedido) return false;
    const p = b.predador;
    return !p || !['surgindo', 'aviso', 'fora'].includes(p.estado);
  }, null, { timeout: 90000, polling: 250 });
  await page.waitForTimeout(1500);
  return page;
}

/** The gun held (the F1's shot is manual: tapped). Returns a stopper. */
function atirar(page, chefe) {
  const manual = chefe.startsWith('torre');
  let vivo = true;
  if (!manual) void page.keyboard.down('Space');
  const laco = (async () => {
    while (manual && vivo) {
      await page.keyboard.press('Space', { delay: 30 }).catch(() => {});
      await new Promise((r) => setTimeout(r, 60));
    }
  })();
  return async () => {
    vivo = false;
    await laco;
    if (!manual) await page.keyboard.up('Space').catch(() => {});
  };
}

/** `S` seconds of fire with the hand's effect cards set to `cartas` (null = keep the dev hand); what the boss took. */
async function medir(chefe, mao, cartas) {
  const page = await abrirLuta(chefe, mao);
  const parar = atirar(page, chefe);
  const r = await page.evaluate(async ([S, cartas]) => {
    const s = window.__game.scene.getScene('Game');
    const b = s.boss;
    s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
    s.lives = 99;
    // the EFFECT cards are read live from the registry (the gun was built at the entry: it stays the dev hand's)
    if (cartas) window.__game.registry.set('cartas', cartas);
    const porFonte = {};
    s.medidas = {
      dano: (fonte, v) => {
        const f = (porFonte[fonte] ??= { n: 0, soma: 0 });
        f.n++;
        f.soma += v;
      },
      abate: () => {},
      bloqueio: () => {},
    };
    const golpes = [];
    const dano = b.damage.bind(b);
    b.damage = (v, z) => {
      golpes.push({ t: s.time.now, v });
      return dano(v, z);
    };
    const alvo = () => {
      if ((b.quemTeto ?? b.destrocos?.quem) === 'predador' && b.core) return b.core;
      const t = Array.isArray(b.targets) ? b.targets.find((x) => x.active) : b.targets;
      return t ?? b.sprite;
    };
    const janela = s.janelaDoChefe();
    const fim = performance.now() + S * 1000;
    while (performance.now() < fim && !b.isDead && b.sprite.active) {
      // no other enemy on the screen: a shard or a burn can only come from the boss hit
      s.enemies.enemies.clear(true, true);
      const o = alvo();
      s.ship.setPosition(70, Math.round(o.body?.center?.y ?? o.y));
      s.ship.body.setVelocity(0, 0);
      await new Promise((r) => setTimeout(r, 50));
    }
    let maior3s = 0;
    for (let i = 0; i < golpes.length; i++) {
      let soma = 0;
      for (let j = i; j < golpes.length && golpes[j].t - golpes[i].t < 3000; j++) soma += golpes[j].v;
      maior3s = Math.max(maior3s, soma);
    }
    const valores = [...new Set(golpes.map((g) => Math.round(g.v * 100) / 100))].sort((a, c) => a - c);
    return { porFonte, maior3s: Math.round(maior3s * 10) / 10, orcamento: janela?.orcamento ?? null, valores };
  }, [S, cartas]);
  await parar();
  r.erros = page.erros;
  await page.close();
  return r;
}

const n = (r, f) => r.porFonte[f]?.n ?? 0;

// ── 1. the Capitânia, the Explosivo only ──
{
  const r = await medir('capitania1', 'nenhuma', ['EFF_001']);
  const tiros = n(r, 'tiro (chefão)');
  const exp = n(r, 'explosão (chefão)');
  conferir(tiros > 10 && Math.abs(tiros - exp) <= 2, '1. só o Explosivo: uma explosão no chefão por tiro', { tiros, exp });
  conferir(exp > 0 && Math.abs(r.porFonte['explosão (chefão)'].soma - exp * 0.5) < 0.01, '1. cada explosão vale 0,5 no chefão', r.porFonte['explosão (chefão)']);
  conferir(r.valores.join() === '0.5,1', '1. o chefão só leva 1 (o tiro) e 0,5 (a explosão)', r.valores);
  conferir(r.erros.length === 0, '1. sem erro na página', r.erros);
}

// ── 2. no cards ──
{
  const r = await medir('capitania1', 'nenhuma', []);
  conferir(n(r, 'tiro (chefão)') > 10 && n(r, 'explosão (chefão)') === 0, '2. sem cartas: nenhuma explosão no chefão', r.porFonte);
  conferir(r.erros.length === 0, '2. sem erro na página', r.erros);
}

// ── 3. Explosivo + Fragmentado + Incendiário ──
{
  const r = await medir('capitania1', 'nenhuma', ['EFF_001', 'EFF_003', 'EFF_004']);
  const doChefe = Object.keys(r.porFonte).filter((f) => f.endsWith('(chefão)'));
  conferir(doChefe.sort().join() === ['explosão (chefão)', 'tiro (chefão)'].join(), '3. no chefão só o tiro e a explosão: nenhum estilhaço, nenhuma queima', r.porFonte);
  conferir(r.valores.join() === '0.5,1', '3. os golpes no chefão são 1 e 0,5', r.valores);
  conferir(r.erros.length === 0, '3. sem erro na página', r.erros);
}

// ── 4. the strong hand: the ceiling holds ──
{
  const r = await medir('capitania1', 'forte', null);
  conferir(n(r, 'explosão (chefão)') > 0, '4. a mão forte explode no chefão (ela tem o Explosivo)', r.porFonte);
  conferir(r.orcamento !== null && r.maior3s <= r.orcamento + 0.01, '4. nenhuma janela de 3 s passa do teto', { maior3s: r.maior3s, orcamento: r.orcamento });
  conferir((r.porFonte['cortado pelo teto']?.soma ?? 0) > 0, '4. o teto corta (o tiro e a explosão)', r.porFonte['cortado pelo teto']);
  conferir(r.erros.length === 0, '4. sem erro na página', r.erros);
}

// ── 5. the Serpent: once per shot ──
{
  const r = await medir('serpenteA', 'nenhuma', ['EFF_001']);
  const tiros = n(r, 'tiro (chefão)');
  const exp = n(r, 'explosão (chefão)');
  conferir(tiros > 10 && exp > 0 && exp <= tiros + 1, '5. a Serpente: nunca mais explosões que tiros', { tiros, exp });
  conferir(r.erros.length === 0, '5. sem erro na página', r.erros);
}

// ── 7. the boss's own factor: the Guardian and the Beast take 0.3 (his, 01/12); the Serpent keeps 0.5 ──
for (const [chefe, fator] of [['guardiao1', 0.3], ['besta1', 0.3], ['serpenteB', 0.5]]) {
  const r = await medir(chefe, 'nenhuma', ['EFF_001']);
  const e = r.porFonte['explosão (chefão)'];
  conferir(e && e.n > 0 && Math.abs(e.soma - e.n * fator) < 0.01, `7. ${chefe}: cada explosão vale ${fator}`, e);
  conferir(r.erros.length === 0, `7. ${chefe}: sem erro na página`, r.erros);
}

// ── 6. the layer, boss by boss ──
async function camada(chefe) {
  const page = await abrirLuta(chefe, 'forte');
  const parar = atirar(page, chefe);
  // the first explosion born on the boss pauses the scene in the same turn, and keeps what it drew
  await page.evaluate(() => {
    const s = window.__game.scene.getScene('Game');
    s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
    s.lives = 99;
    const ex = s.cartas.explosao;
    const orig = ex.explodir.bind(ex);
    ex.explodir = (fonte, x, y, ang, exceto, opcoes = {}) => {
      const antes = s.children.list.length;
      orig(fonte, x, y, ang, exceto, opcoes);
      if (!opcoes.noChefe || window.__flagra) return;
      window.__flagra = { x, y, novos: s.children.list.slice(antes) };
      s.scene.pause();
    };
    const b = s.boss;
    const alvo = () => {
      if ((b.quemTeto ?? b.destrocos?.quem) === 'predador' && b.core) return b.core;
      const t = Array.isArray(b.targets) ? b.targets.find((x) => x.active) : b.targets;
      return t ?? b.sprite;
    };
    window.__estacionar = setInterval(() => {
      if (window.__flagra) return;
      s.enemies.enemies.clear(true, true);
      const o = alvo();
      s.ship.setPosition(70, Math.round(o.body?.center?.y ?? o.y));
      s.ship.body.setVelocity(0, 0);
    }, 40);
  });
  let flagra = null;
  try {
    await page.waitForFunction(() => window.__flagra, null, { timeout: 20000, polling: 30 });
    flagra = await page.evaluate(() => ({ x: window.__flagra.x, y: window.__flagra.y, n: window.__flagra.novos.length }));
  } catch {
    flagra = null;
  }
  await parar();
  if (!flagra) {
    conferir(false, `6. ${chefe}: uma explosão nasceu no chefão`, null);
    await page.close();
    return;
  }
  await page.waitForTimeout(200);
  const box = await (await page.$('canvas')).boundingBox();
  const esc = box.width / 384;
  const lado = 40;
  const clip = {
    x: Math.max(0, box.x + (flagra.x - lado / 2) * esc),
    y: Math.max(0, box.y + (flagra.y - lado / 2) * esc),
    width: lado * esc,
    height: lado * esc,
  };
  const com = await page.screenshot({ clip });
  await page.evaluate(() => window.__flagra.novos.forEach((o) => o.setVisible?.(false)));
  await page.waitForTimeout(200);
  const sem = await page.screenshot({ clip });
  const a = await sharp(com).raw().toBuffer();
  const c = await sharp(sem).raw().toBuffer();
  let mudou = 0;
  for (let i = 0; i < a.length; i += 3) if (Math.abs(a[i] - c[i]) + Math.abs(a[i + 1] - c[i + 1]) + Math.abs(a[i + 2] - c[i + 2]) > 30) mudou++;
  // in game pixels (the screenshot is ×esc on each side)
  const px = Math.round(mudou / (esc * esc));
  if (FOTOS) {
    await sharp(com).resize({ width: 240, kernel: 'nearest' }).toFile(path.join(FOTOS, `${chefe}-com.png`));
    await sharp(sem).resize({ width: 240, kernel: 'nearest' }).toFile(path.join(FOTOS, `${chefe}-sem.png`));
  }
  conferir(px >= 20, `6. ${chefe}: a explosão aparece sobre o chefão (${px} px do jogo mudam com ela)`, { x: Math.round(flagra.x), y: Math.round(flagra.y), objetos: flagra.n });
  conferir(page.erros.length === 0, `6. ${chefe}: sem erro na página`, page.erros);
  await page.close();
}
for (const chefe of ['torre1', 'capitania1', 'serpenteA', 'enguia', 'guardiao1', 'besta1']) await camada(chefe);

await browser.close();
console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO OK');
process.exit(falhas.length ? 1 : 0);
