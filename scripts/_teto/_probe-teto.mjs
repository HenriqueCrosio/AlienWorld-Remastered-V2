// O TETO DE DANO EM JOGO (spec 2026-11-29-teto-de-dano-e-bomba-design.md §4). npm run dev, then
//   node scripts/_teto/_probe-teto.mjs [--porta 5173] [--chefe capitania1] [--s 8]
// The boss practice by the dev shortcut (`?fase=&mao=`), the ship invulnerable and parked in line with the boss, the
// gun held down. With the STRONG hand: in no 3 s window does the boss lose more than the cap, and shots are cut; with NO
// cards, nothing is cut. Then the bomb (A′): with the window full, it still lands whole and fills the window.
import { chromium } from 'playwright';

const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const porta = arg('--porta', '5173');
const CHEFE = arg('--chefe', 'capitania1');
const S = Number(arg('--s', '8'));

const falhas = [];
const conferir = (ok, msg, visto) => {
  console.log(`${ok ? 'OK  ' : 'FALHA'} ${msg}${visto !== undefined ? ` — ${JSON.stringify(visto)}` : ''}`);
  if (!ok) falhas.push(msg);
};
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function luta(mao) {
  const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
  const erros = [];
  page.on('pageerror', (e) => erros.push(String(e)));
  await page.goto(`http://localhost:${porta}/?fase=${CHEFE}&mao=${mao}`, { waitUntil: 'domcontentloaded' });
  await page.evaluate((c) => { window.__chefePedido = c; }, CHEFE);
  await page.waitForFunction(() => window.__game?.scene?.getScene('Game')?.cartas, null, { timeout: 120000 });
  // the practice clock jumps past the mid-stage table: any table that opens is closed (the hand is the dev one)
  await page.waitForFunction(() => {
    const g = window.__game.scene;
    const s = g.getScene('Game');
    s.cartas.abertas.add('meio');
    if (g.isActive('Cartas')) {
      g.stop('Cartas');
      g.resume('Game');
    }
    const b = s.boss;
    // (30/11: the eel has no `destrocos` — `quemTeto` names the ceiling; and wait for the asked phase itself)
    if (!g.isActive('Game') || !b || b.entering || !(b.quemTeto ?? b.destrocos)) return false;
    if (b.devFaseAtual && b.devFaseAtual !== window.__chefePedido) return false;
    // the Beast is not hittable while she rises (her core closed): wait for her to fight
    const p = b.predador;
    return !p || !['surgindo', 'aviso', 'fora'].includes(p.estado);
  }, null, { timeout: 90000, polling: 250 });
  await page.waitForTimeout(1500);
  // the gun held down for the whole fight (the evaluate below runs while it is pressed); the F1's shot is MANUAL (one per
  // press), so there it is tapped from here while the page measures
  const manual = CHEFE.startsWith('torre');
  if (!manual) await page.keyboard.down('Space');

  // the hp of each boss in its OWN units (the Serpent's is the total of the forms, the Guardian's and the Beast's their own)
  let medindo = true;
  const tocar = (async () => {
    while (manual && medindo) {
      await page.keyboard.press('Space', { delay: 30 }).catch(() => {});
      await new Promise((r) => setTimeout(r, 60));
    }
  })();
  const r = await page.evaluate(async (S) => {
    const s = window.__game.scene.getScene('Game');
    const b = s.boss;
    s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
    s.lives = 99;
    const vida = () => {
      const q = (b.quemTeto ?? b.destrocos?.quem);
      if (q === 'serpente') return b.hpTotal;
      if (q === 'guardiao') return b.hpGuardiao;
      if (q === 'predador') return b.predador.hp;
      return b.hp;
    };
    // the Beast is hit at her core; the others at the first target they report (the Tower's ball), else the body
    const alvo = () => {
      if ((b.quemTeto ?? b.destrocos?.quem) === 'predador' && b.core) return b.core;
      const t = Array.isArray(b.targets) ? b.targets.find((x) => x.active) : b.targets;
      return t ?? b.sprite;
    };
    // a boss whose bar is still filling (the Beast rising after the dev jump) is not fighting yet: wait for it to settle
    for (let i = 0; i < 30; i++) {
      const a = vida();
      await new Promise((r) => setTimeout(r, 500));
      if (vida() <= a) break;
    }
    // the boss's OWN damage windows multiply what the cap let through (the spec: they keep paying) — the Guardian
    // anchored on the cable ×2, the Beast recovering ×2
    const q = (b.quemTeto ?? b.destrocos?.quem);
    const multiplicador = q === 'guardiao' ? b.constructor.DANO_CRAVADA : q === 'predador' ? b.predador.constructor.DANO_RECUP : 1;
    // (taken AFTER the boss settles: the Guardian who becomes the Beast gets a new window)
    const janela = s.janelaDoChefe();
    let golpes = 0, cortado = 0;
    if (janela) {
      const orig = janela.tiro.bind(janela);
      janela.tiro = (g, t) => {
        const c = orig(g, t);
        golpes += g;
        cortado += g - c;
        return c;
      };
    }
    const amostras = [];
    const inicio = performance.now();
    const fim = inicio + S * 1000;
    let bomba = null;
    const quem = (b.quemTeto ?? b.destrocos?.quem);
    while (performance.now() < fim && !b.isDead && b.sprite.active) {
      // A′, mid-fight (before any phase change locks the boss): with the window full, the bomb lands whole and fills it
      if (!bomba && janela && performance.now() - inicio > 1500) {
        const antes = vida();
        const ocupado = janela.ocupado(s.time.now);
        s.bombas.h.ferirChefe(12, { x: alvo().x, y: alvo().y });
        bomba = { tirou: Math.round((antes - vida()) * 10) / 10, ocupadoAntes: Math.round(ocupado), ocupadoDepois: Math.round(janela.ocupado(s.time.now)) };
      }
      // parked in line with the boss's body, so the gun hits all the time
      // (the centre of its hit box: the Tower's sprite is anchored at the foot)
      const o = alvo();
      s.ship.setPosition(70, Math.round(o.body?.center?.y ?? o.y));
      s.ship.body.setVelocity(0, 0);
      amostras.push({ t: s.time.now, hp: vida() });
      await new Promise((r) => setTimeout(r, 50));
    }
    // the biggest life drop in any 3 s window (scene clock)
    let maior = 0;
    for (let i = 0; i < amostras.length; i++)
      for (let j = i; j < amostras.length && amostras[j].t - amostras[i].t <= 3000; j++)
        maior = Math.max(maior, amostras[i].hp - amostras[j].hp);
    const dur = (amostras.at(-1).t - amostras[0].t) / 1000;
    const out = {
      quem,
      orcamento: janela?.orcamento ?? null,
      // the most a 3 s window may take: the cap, plus the one bomb (it may overflow a full window), × the boss's own window
      permitido: janela ? (janela.orcamento + 12) * multiplicador : null,
      multiplicador,
      bomba,
      maior3s: Math.round(maior * 10) / 10,
      porSegundo: Math.round(((amostras[0].hp - amostras.at(-1).hp) / dur) * 10) / 10,
      golpes: Math.round(golpes),
      cortado: Math.round(cortado),
    };
    return out;
  }, S);
  medindo = false;
  await tocar;
  await page.keyboard.up('Space');
  r.erros = erros;
  await page.close();
  return r;
}

const forte = await luta('forte');
console.log('forte:', forte);
conferir(forte.orcamento !== null, `${forte.quem}: tem teto (orçamento ${forte.orcamento} por 3 s)`);
conferir(forte.maior3s <= forte.permitido + 1, `forte: em nenhuma janela de 3 s ela perde mais que o teto + a bomba (${forte.maior3s} ≤ ${forte.permitido}${forte.multiplicador > 1 ? `, com a janela do chefão ×${forte.multiplicador}` : ''})`);
// Where the boss's own windows already hold the strong hand below the cap (the Beast: her core only opens now and then),
// the cap does not bite — reported, not failed.
const morde = forte.bomba && forte.bomba.ocupadoAntes >= forte.orcamento * 0.6;
if (!morde) console.log(`INFO  ${forte.quem}: a mão forte, parada na linha, fica abaixo do teto (${forte.porSegundo}/s; o teto não morde aqui)`);
else conferir(forte.cortado > 0, `forte: a mão forte é cortada (${forte.cortado} de ${forte.golpes})`);
if (forte.bomba) {
  if (morde) conferir(forte.bomba.tirou >= 11.9, `a bomba com a janela cheia (${forte.bomba.ocupadoAntes}) entra INTEIRA (${forte.bomba.tirou})`);
  conferir(forte.bomba.ocupadoDepois >= forte.bomba.ocupadoAntes + 11, `e ocupa a janela (${forte.bomba.ocupadoAntes} → ${forte.bomba.ocupadoDepois})`);
}
const nenhuma = await luta('nenhuma');
console.log('nenhuma:', nenhuma);
// (the F1: with the flap falling between the 50 ms parkings, the probe lands no base shot on the Tower — not verified in
// play there; the pure test covers it: the base 4.5/s is never cut by the smallest cap, 9/s)
if (nenhuma.golpes === 0) console.log(`INFO  ${nenhuma.quem}: a sonda não acertou o tiro base aqui (não verificado em jogo; o teste puro cobre)`);
else conferir(nenhuma.cortado === 0, `sem cartas: nada é cortado (${nenhuma.cortado} de ${nenhuma.golpes})`);
conferir(forte.erros.length === 0 && nenhuma.erros.length === 0, 'nenhum erro de página', [...forte.erros, ...nenhuma.erros].slice(0, 3));

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO OK');
await browser.close();
process.exit(falhas.length ? 1 : 0);
