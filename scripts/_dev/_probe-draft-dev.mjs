// THE DEV DRAFT IN THE GAME (01/12, spec 2026-12-01-draft-de-dev):
// 1. a stale hand in the registry, then the menu key N: the table opens over the PAUSED menu, "· 1/6", the stale hand
//    gone; the reroll line reads ∞, R brings a new table and the star stock does not move; 6 picks start the Serpent's
//    practice with 6 cards; the mid-stage table does not open;
// 2. the menu key B: 1 table, the Tower's practice with 1 card; a REINICIAR (no devMao — the F1 zeroes the hand at every
//    entry) gives the same card back;
// 3. `?fase=capitania1&draft=1`: "· 1/3";
// 4. `?fase=capitania1&mao=real&draft=1`: no table, the fight with the 3 cards of the real hand, the mid-stage table
//    does not open (the 30/11 finding);
// 5. without `?draft=1` (a robot): C goes to the fight with no draft (today's path).
// Usage (with `npm run dev` up): node scripts/_dev/_probe-draft-dev.mjs [porta=5173]
import { chromium } from 'playwright';

const PORTA = process.argv[2] ?? '5173';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const falhas = [];
const conferir = (ok, nome, info) => {
  console.log(`${ok ? 'OK  ' : 'FALHOU'} ${nome}${info !== undefined ? ` → ${JSON.stringify(info)}` : ''}`);
  if (!ok) falhas.push(nome);
};

async function abrir(query) {
  const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
  page.erros = [];
  page.on('pageerror', (e) => page.erros.push(String(e)));
  await page.goto(`http://localhost:${PORTA}/${query}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__game && window.__gameHD, null, { timeout: 30000 });
  await page.waitForTimeout(3000);
  return page;
}

/** The open table on the HD layer, or null. */
const mesa = (page) =>
  page.evaluate(() => {
    const c = window.__gameHD.scene.getScene('Cartas');
    if (!c?.sys.isActive()) return null;
    return { titulo: c.titulo.text, ids: c.opcoes.map((o) => o.id), numero: c.geometriaRerrolar()?.numero ?? null };
  });

/** Waits for the table whose title has `marca`, settled (its cards in place). */
async function esperarMesa(page, marca) {
  await page.waitForFunction(
    (m) => {
      const c = window.__gameHD.scene.getScene('Cartas');
      return c?.sys.isActive() && !c.fechando && c.titulo?.text.includes(m) && c.cartas?.length > 0 && c.tweens.getTweens().length === 0;
    },
    marca,
    { timeout: 30000 },
  );
  await page.waitForTimeout(200);
}

const tecla = async (page, k) => {
  await page.keyboard.press(k);
  await page.waitForTimeout(150);
};

/** The Game scene up, with its cards system (a fresh create). */
const esperarFase = (page, stage) =>
  page.waitForFunction((st) => {
    const g = window.__game;
    const s = g.scene.getScene('Game');
    return g.scene.isActive('Game') && s?.cartas && s.stage?.id === st;
  }, stage, { timeout: 60000 });

const reg = (page, k) => page.evaluate((k) => window.__game.registry.get(k), k);

// ── 1. the menu key N: 6 tables, the stale hand gone, the free reroll ──
{
  const page = await abrir('?draft=1');
  await page.waitForFunction(() => window.__game.scene.isActive('Menu'), null, { timeout: 30000 });
  await page.evaluate(() => {
    const r = window.__game.registry;
    r.set('cartas', ['WPN_008']);
    r.set('cartasCheckpoint', { 3: ['WPN_008', 'WPN_001'] });
    r.set('estrelasEstoque', 2);
  });
  await tecla(page, 'N');
  await esperarMesa(page, '1/6');
  const m1 = await mesa(page);
  conferir(m1.titulo.includes('SUPRIMENTO ENCONTRADO · 1/6'), 'N: a 1ª mesa é a do meio da F1, com o contador de 6', m1.titulo);
  conferir((await reg(page, 'cartas')).length === 0, 'N: a mão velha do registro foi zerada', await reg(page, 'cartas'));
  conferir(Object.keys((await reg(page, 'cartasCheckpoint')) ?? {}).length === 0, 'N: os checkpoints velhos foram zerados', await reg(page, 'cartasCheckpoint'));
  conferir(await page.evaluate(() => window.__game.scene.isPaused('Menu')), 'N: o menu fica pausado sob a mesa', null);
  conferir(m1.numero === '∞', 'a linha da rerrolagem mostra ∞', m1.numero);
  await tecla(page, 'R');
  await page.waitForTimeout(500);
  const m1b = await mesa(page);
  conferir(m1b.ids.join() !== m1.ids.join(), 'R traz outra mesa', [m1.ids, m1b.ids]);
  for (let i = 0; i < 3; i++) await tecla(page, 'R');
  await page.waitForTimeout(400);
  conferir((await reg(page, 'estrelasEstoque')) === 2, 'quatro rerrolagens e o estoque de estrelas não mexeu', await reg(page, 'estrelasEstoque'));
  const titulos = [];
  for (let i = 1; i <= 6; i++) {
    await esperarMesa(page, `${i}/6`);
    titulos.push((await mesa(page)).titulo);
    await tecla(page, '1');
  }
  conferir(
    titulos.map((t) => t.replace(/ · \d\/6$/, '')).join('|') ===
      ['SUPRIMENTO ENCONTRADO', 'CONQUISTA · A TORRE', 'SUPRIMENTO ENCONTRADO', 'CONQUISTA · A CAPITÂNIA', 'SUPRIMENTO ENCONTRADO', 'DESTROÇOS DA ARANHA'].join('|'),
    'as 6 mesas, na ordem da campanha',
    titulos,
  );
  await esperarFase(page, 3);
  const st = await page.evaluate(() => {
    const s = window.__game.scene.getScene('Game');
    return { practice: s.practice, cartas: window.__game.registry.get('cartas'), menu: window.__game.scene.isActive('Menu') || window.__game.scene.isPaused('Menu') };
  });
  conferir(st.practice && st.cartas.length === 6, 'o treino da Serpente começa com as 6 cartas escolhidas', st);
  conferir(!st.menu, 'o menu saiu', st.menu);
  await page.waitForTimeout(3000);
  conferir((await mesa(page)) === null, 'no treino, a mesa do meio não abre na hora', await mesa(page));
  conferir(page.erros.length === 0, 'sem erro na página (1)', page.erros);
  await page.close();
}

// ── 2. the menu key B: 1 table; the F1 retry gives the card back ──
{
  const page = await abrir('?draft=1');
  await page.waitForFunction(() => window.__game.scene.isActive('Menu'), null, { timeout: 30000 });
  await tecla(page, 'B');
  await esperarMesa(page, '1/1');
  const id = (await mesa(page)).ids[0];
  await tecla(page, '1');
  await esperarFase(page, 1);
  await page.waitForTimeout(800);
  conferir((await reg(page, 'cartas')).join() === id, 'B: o treino da Torre com a carta escolhida', [id, await reg(page, 'cartas')]);
  // REINICIAR (the pause's, the defeat's): no devMao — and `entrarNaFase(1)` zeroes the hand at the entry
  await page.evaluate(() => {
    const s = window.__game.scene.getScene('Game');
    window.__game.registry.set('cartas', []);
    s.scene.start('Game', { stage: 1, handling: s.handling, practice: true, ship: s.shipId, score: s.scoreBase });
  });
  await page.waitForTimeout(2500);
  await esperarFase(page, 1);
  conferir((await reg(page, 'cartas')).join() === id, 'B: morrer e reiniciar na F1 devolve a mesma carta', [id, await reg(page, 'cartas')]);
  conferir(page.erros.length === 0, 'sem erro na página (2)', page.erros);
  await page.close();
}

// ── 3. `?fase=` without `?mao=`: the draft ──
{
  const page = await abrir('?fase=capitania1&draft=1');
  await esperarMesa(page, '1/3');
  conferir((await mesa(page)).titulo.includes('· 1/3'), '?fase=capitania1: 3 mesas antes da luta', (await mesa(page)).titulo);
  conferir(page.erros.length === 0, 'sem erro na página (3)', page.erros);
  await page.close();
}

// ── 4. `?mao=` skips the draft; the practice's mid-stage table stays shut ──
{
  const page = await abrir('?fase=capitania1&mao=real&draft=1');
  await esperarFase(page, 2);
  await page.waitForTimeout(3000);
  conferir((await reg(page, 'cartas')).join() === 'WPN_001,WPN_004,DEF_001', '?mao=real: a luta com as 3 cartas da mão real, sem mesa', await reg(page, 'cartas'));
  conferir((await mesa(page)) === null, '?mao=real: a mesa do meio da F2 não abre na hora (o achado de 30/11)', await mesa(page));
  conferir((await reg(page, 'devAtalho')) === true, '?mao=real: a partida é de atalho (a rerrolagem livre)', await reg(page, 'devAtalho'));
  conferir(page.erros.length === 0, 'sem erro na página (4)', page.erros);
  await page.close();
}

// ── 5. a robot (no `?draft=1`): today's path ──
{
  const page = await abrir('');
  await page.waitForFunction(() => window.__game.scene.isActive('Menu'), null, { timeout: 30000 });
  await tecla(page, 'C');
  await esperarFase(page, 2);
  await page.waitForTimeout(1000);
  const m = await mesa(page);
  conferir(!m || !/\d\/\d/.test(m.titulo), 'robô: C vai direto à luta, sem as mesas do draft', m);
  conferir((await reg(page, 'devAtalho')) !== true, 'robô: a partida não é marcada', await reg(page, 'devAtalho'));
  conferir(page.erros.length === 0, 'sem erro na página (5)', page.erros);
  await page.close();
}

await browser.close();
console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO OK');
process.exit(falhas.length ? 1 : 0);
