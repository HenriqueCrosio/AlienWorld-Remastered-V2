// THE DRAFT IN THE GAME (spec 2026-11-29-draft-mesas-rerrolagem §4.2–4.4):
// - the star caught goes to the STOCK, the HUD's 3 slots fill and the 3rd lights the life (☆☆☆ → ♦);
// - the stock has the phase checkpoint (a retry gives back the entry's);
// - the table shows "[R] REROLAR ★ N"; R spends 1 and brings 3 new cards; with 0 nothing changes; the teaching line
//   shows on the 1st table with stars and not on the 2nd; picking a card closes the table;
// - `?estrelas=N` puts N in the stock at the phase entry;
// - the new middle tables open at t50 (F3) and t88 (F4).
// Writes the photos (the table with stars and the teaching line, the table with 0, the HUD at 0/3, 2/3, 3/3).
// Usage (with `npm run dev` up): node scripts/_draft/_probe-rerrolagem.mjs <dir-das-fotos> [porta=5173]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '.';
const PORTA = process.argv[3] ?? '5173';
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const falhas = [];
const conferir = (ok, nome, info) => {
  console.log(`${ok ? 'OK  ' : 'FALHOU'} ${nome}${info !== undefined ? ` → ${JSON.stringify(info)}` : ''}`);
  if (!ok) falhas.push(nome);
};

async function abrir(query = '') {
  const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
  page.erros = [];
  page.on('pageerror', (e) => page.erros.push(String(e)));
  await page.goto(`http://localhost:${PORTA}/${query}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  return page;
}

/** The stage `stage`, clean: no script, the ship untouchable, no enemy. `limpar` = a new campaign's registry. */
async function fase(page, stage, limpar = true) {
  await page.evaluate(() => {
    const g = window.__game;
    const hd = window.__gameHD;
    if (hd?.scene.getScene('Cartas')?.sys.isActive()) hd.scene.stop('Cartas');
    g.scene.getScenes(true).forEach((s) => s.scene.stop());
    const velha = g.scene.getScene('Game');
    if (velha) velha.cartas = undefined;
  });
  await page.waitForFunction(() => !window.__game.scene.isActive('Game'));
  await page.evaluate(([stage, limpar]) => {
    const g = window.__game;
    if (limpar) {
      for (const k of ['cartas', 'cartasCheckpoint', 'estrelasEstoque', 'estrelasCheckpoint', 'estrelasEnsinou']) g.registry.remove(k);
    }
    g.scene.start('Game', { stage, ship: 'humana', handling: 'diegetico' });
  }, [stage, limpar]);
  await page.waitForFunction(() => window.__game.scene.isActive('Game') && window.__game.scene.getScene('Game').cartas);
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const s = window.__game.scene.getScene('Game');
    s.director.update = () => [];
    s.enemies.enemies.clear(true, true);
    s.invulnerableUntil = s.time.now + 1e9;
  });
}
const estoque = (page) => page.evaluate(() => window.__game.registry.get('estrelasEstoque') ?? 0);
const mesaHD = (page) => page.evaluate(() => {
  const c = window.__gameHD.scene.getScene('Cartas');
  if (!c?.sys.isActive()) return null;
  return { ids: c.opcoes.map((o) => o.id), linha: c.geometriaRerrolar() };
});
async function esperarMesa(page) {
  await page.waitForFunction(() => {
    const c = window.__gameHD.scene.getScene('Cartas');
    return c?.sys.isActive() && c.cartas?.length > 0 && c.tweens.getTweens().length === 0;
  }, null, { timeout: 30000 });
  await page.waitForTimeout(200);
}
/** A key on the HD layer (the table listens there). */
const tecla = async (page, k) => {
  await page.keyboard.press(k);
  await page.waitForTimeout(150);
};
const pegarEstrela = (page) => page.evaluate(() => {
  const p = window.__game.scene.getScene('Game').pecas;
  p.soltar(120, 100);
  const kids = p.soltas.getChildren();
  p.pegar(kids[kids.length - 1]);
});
const hud = (page) => page.evaluate(() => {
  const p = window.__game.scene.getScene('Game').pecas;
  return { casas: p.hud.map((i) => i.texture.key), vida: p.vida?.texture.key ?? null };
});
/** The HUD's top-right corner, enlarged ×6 (nearest), from a page shot. */
async function fotoHud(page, nome) {
  const r = await page.evaluate(() => window.__game.canvas.getBoundingClientRect());
  const z = r.width / 384;
  const recorte = { x: r.left + (384 - 70) * z, y: r.top, width: 70 * z, height: 14 * z };
  await page.screenshot({ path: path.join(OUT, nome), clip: recorte });
}

// ── 1. THE STAR → THE STOCK, THE HUD, THE CHECKPOINT ──
let page = await abrir();
await fase(page, 2);
conferir((await estoque(page)) === 0, 'F2 limpa: estoque 0');
const h0 = await hud(page);
conferir(h0.casas.every((k) => k === 'estrela-vazia') && h0.vida === 'vida-apagada', 'HUD: 3 casas vazias e a vida apagada', h0);
await fotoHud(page, 'hud-0de3.png');
await pegarEstrela(page);
await pegarEstrela(page);
await page.waitForTimeout(400);
conferir((await estoque(page)) === 2, 'duas estrelas pegas: estoque 2', await estoque(page));
const h2 = await hud(page);
conferir(h2.casas.filter((k) => k === 'estrela-cheia').length === 2 && h2.vida === 'vida-apagada', 'HUD 2/3: a vida segue apagada', h2);
await fotoHud(page, 'hud-2de3.png');
await pegarEstrela(page);
await page.waitForTimeout(900);
const h3 = await hud(page);
conferir(h3.casas.every((k) => k === 'estrela-cheia') && h3.vida === 'vida-acesa', 'HUD 3/3: a vida acende', h3);
await fotoHud(page, 'hud-3de3.png');
conferir((await estoque(page)) === 3, 'três pegas: estoque 3');
// the retry of the F2 (death → the same stage again): the stock of the ENTRY (0)
await fase(page, 2, false);
conferir((await estoque(page)) === 0, 'o retry da F2 devolve o estoque da entrada (0)', await estoque(page));

// ── 2. THE TABLE: THE LINE, R, THE TEACHING, 0 STARS ──
await page.evaluate(async () => {
  const { definirEstoque } = await import('/src/estoqueEstrelas.ts');
  definirEstoque(window.__game.registry, 2, 2);
  window.__game.scene.getScene('Game').cartas.abrirMesa('meio', 'SUPRIMENTO ENCONTRADO');
});
await esperarMesa(page);
let m = await mesaHD(page);
conferir(m?.linha?.numero === '2' && m.linha.estrelaAlfa === 1, 'a mesa mostra o estoque 2, aceso', m?.linha);
conferir(m?.linha?.ensino === 'AS ESTRELAS QUE VOCÊ PEGA PAGAM A REROLAGEM', 'a 1ª mesa com estrelas ensina', m?.linha?.ensino);
await page.screenshot({ path: path.join(OUT, 'mesa-2-estrelas-ensino.png') });
const antes = m.ids;
await tecla(page, 'r');
await esperarMesa(page);
m = await mesaHD(page);
conferir(m.ids.length === 3 && !m.ids.some((id) => antes.includes(id)), 'R: 3 cartas novas, nenhuma repetida', { antes, depois: m.ids });
conferir(m.linha.numero === '1' && (await estoque(page)) === 1, 'R gastou 1 estrela (1)', m.linha.numero);
await tecla(page, 'r');
await esperarMesa(page);
m = await mesaHD(page);
conferir(m.linha.numero === '0' && m.linha.estrelaAlfa < 1, 'com 0: o número 0 e a estrela apagada', m.linha);
await page.screenshot({ path: path.join(OUT, 'mesa-0-estrelas.png') });
const comZero = m.ids;
await tecla(page, 'r');
m = await mesaHD(page);
conferir(JSON.stringify(m.ids) === JSON.stringify(comZero) && (await estoque(page)) === 0, 'R com 0 não muda nada', m.ids);
const maoAntes = await page.evaluate(() => (window.__game.registry.get('cartas') ?? []).length);
await tecla(page, 'Enter');
await page.waitForTimeout(800);
const fechou = await page.evaluate(() => !window.__gameHD.scene.getScene('Cartas').sys.isActive());
const maoDepois = await page.evaluate(() => (window.__game.registry.get('cartas') ?? []).length);
conferir(fechou && maoDepois === maoAntes + 1, 'ENTER escolhe: a mesa fecha e a carta entra na mão', { fechou, maoAntes, maoDepois });
// the 2nd table with stars: no teaching
await page.evaluate(async () => {
  const { definirEstoque } = await import('/src/estoqueEstrelas.ts');
  definirEstoque(window.__game.registry, 1, 2);
  window.__game.scene.getScene('Game').cartas.abrirMesa('outra', 'TESTE');
});
await esperarMesa(page);
m = await mesaHD(page);
conferir(m.linha.ensino === null, 'a 2ª mesa não ensina de novo', m.linha.ensino);
await tecla(page, 'Enter');
await page.waitForTimeout(800);

// ── 3. THE CUTSCENE'S TABLE CARRIES THE REROLL TOO ──
await page.evaluate(async () => {
  const { mesaDaCutscene } = await import('/src/cartas.ts');
  const s = window.__game.scene.getScene('Game');
  s.scene.pause();
  mesaDaCutscene(s, 'CONQUISTA · TESTE', { fase: 3, garante: 'rara' }, () => {});
});
await esperarMesa(page);
m = await mesaHD(page);
conferir(m.linha !== null && m.linha.numero === '1', 'a mesa da cutscene também rerrola (estoque 1)', m.linha);
await tecla(page, 'Enter');
await page.waitForTimeout(800);
conferir(page.erros.length === 0, 'sem erro na página (1)', page.erros);
await page.close();

// ── 4. ?estrelas=N ──
page = await abrir('?estrelas=4');
await fase(page, 2);
conferir((await estoque(page)) === 4, '?estrelas=4: estoque 4 na entrada', await estoque(page));
await page.close();

// ── 5. THE NEW MIDDLE TABLES: F3 AT t50, F4 AT t88 ──
page = await abrir();
for (const [stage, t] of [[3, 50], [4, 88]]) {
  await fase(page, stage);
  const r = await page.evaluate(async ([t]) => {
    const s = window.__game.scene.getScene('Game');
    s.elapsed = t - 0.6;
    const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
    await espera(250);
    const antes = window.__game.scene.isActive('Cartas');
    for (let i = 0; i < 40 && !window.__game.scene.isActive('Cartas'); i++) await espera(100);
    return { antes, abriu: window.__game.scene.isActive('Cartas'), em: +s.elapsed.toFixed(2) };
  }, [t]);
  conferir(!r.antes && r.abriu && r.em >= t && r.em < t + 1, `a mesa do meio da F${stage} abre em t${t}`, r);
}
conferir(page.erros.length === 0, 'sem erro na página (2)', page.erros);

await browser.close();
console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO OK');
process.exit(falhas.length ? 1 : 0);
