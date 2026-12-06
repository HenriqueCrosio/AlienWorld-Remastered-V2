// THE PLAYTEST ON DISK (spec 2026-12-05-playtest-registro §8): `?fase=besta3&mao=nenhuma&registro=playtest` — two
// blows forced through `damageShip`, a table opened and chosen with the key 1, the Beast killed, the stage won. The
// session's file must hold sessao → fase_inicio → golpe ×2 → mesa → chefe → fase_fim, numbered without a gap. The file
// is deleted at the end (a test session never stays in his playtest folder).
//   node scripts/test-playtest-jogo.mjs [porta=5173]      (with `npm run dev` up — and him NOT playing)
import { chromium } from 'playwright';
import { existsSync, readFileSync, readdirSync, rmSync, rmdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const PORTA = process.argv[2] ?? '5173';
const FOLHAS = join('docs', 'superpowers', 'folhas');
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
const falhas = [];
const conferir = (ok, nome, info) => {
  console.log(`${ok ? 'OK  ' : 'FALHOU'} ${nome}${info !== undefined ? ` → ${JSON.stringify(info)}` : ''}`);
  if (!ok) falhas.push(nome);
};
/** The session's file: `folhas/<any date>/playtest/<sessao>.jsonl`. */
const arquivoDa = (sessao) => {
  for (const d of readdirSync(FOLHAS)) {
    const a = join(FOLHAS, d, 'playtest', `${sessao}.jsonl`);
    if (existsSync(a)) return a;
  }
  return null;
};
const lerLinhas = (a) => readFileSync(a, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).sort((x, y) => x.n - y.n);

await page.goto(`http://localhost:${PORTA}/?fase=besta3&mao=nenhuma&registro=playtest`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => {
  const g = window.__game?.scene;
  if (!g) return false;
  if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); }
  const sc = g.getScene('Game');
  return g.isActive('Game') && sc?.boss?.predador && window.__registro && window.__playtestSessao;
}, null, { timeout: 240000, polling: 100 });
const sessao = await page.evaluate(() => window.__playtestSessao);
// the fight has begun (the recorder opened its first phase): the blows are fight blows
await page.waitForFunction(() => { const p = window.__game.scene.getScene('Game').boss.predador; return p.breu && p.estado === 'chao'; }, null, { timeout: 90000, polling: 50 });
// two blows BEFORE the table (a drawn card could make the ship untouchable)
await page.evaluate(() => {
  const sc = window.__game.scene.getScene('Game');
  for (let i = 0; i < 2; i++) {
    sc.invulnerableUntil = 0;
    sc.semDanoAte = 0;
    sc.damageShip(undefined, undefined, 'teste');
  }
  sc.invulnerableUntil = Number.MAX_SAFE_INTEGER;
});
// a table, chosen with the key 1 (the real path: CartasScene.confirmar)
await page.evaluate(() => window.__game.scene.getScene('Game').cartas.abrirMesa('teste-playtest', 'MESA DE TESTE'));
await page.waitForFunction(() => window.__game.scene.isActive('Cartas'), null, { timeout: 10000, polling: 50 });
await page.waitForTimeout(600); // the HD table is born a frame later
await page.keyboard.press('1');
await page.waitForFunction(() => !window.__game.scene.isActive('Cartas') && window.__game.scene.isActive('Game'), null, { timeout: 10000, polling: 50 });
// the Beast dies; the stage is won (→ the final cutscene: the Game scene shuts down)
await page.evaluate(() => {
  const sc = window.__game.scene.getScene('Game');
  sc.invulnerableUntil = Number.MAX_SAFE_INTEGER;
  sc.boss.predador.vistas.add('coracao');
  // as the game does (`bulletHitBoss`): the blow that kills returns true, and the scene runs the death
  if (sc.boss.damage(99999)) sc.killBoss();
});
let arq = null;
let linhas = [];
const limite = Date.now() + 60000;
while (Date.now() < limite) {
  arq = arquivoDa(sessao);
  if (arq) {
    linhas = lerLinhas(arq);
    if (linhas.some((l) => l.tipo === 'fase_fim')) break;
  }
  await new Promise((r) => setTimeout(r, 250));
}
conferir(!!arq, 'o arquivo da sessão existe', sessao);
conferir(linhas.every((l, i) => l.n === i), 'numeradas sem buraco', linhas.map((l) => l.n));
// the dev shortcut may start the Game scene more than once before the fight: read from the LAST stage start
const iIni = linhas.map((l) => l.tipo).lastIndexOf('fase_inicio');
const daLuta = [linhas[0], ...linhas.slice(iIni)];
const tipos = daLuta.map((l) => l.tipo);
conferir(JSON.stringify(tipos) === JSON.stringify(['sessao', 'fase_inicio', 'golpe', 'golpe', 'mesa', 'chefe', 'fase_fim']), 'as linhas, na ordem', linhas.map((l) => l.tipo));
const [s, ini, g1, g2, mesa, chefe, ff] = daLuta;
conferir(s?.teste === true && typeof s?.commit === 'string', 'a sessão: marcada como teste, com o commit', s);
conferir(ini?.fase === 4 && Array.isArray(ini?.mao) && ini?.vidas >= 1, 'o início da F4', ini);
conferir(g1?.causa === 'teste' && g1?.luta === true && g2?.causa === 'teste', 'os dois golpes, na luta, com a causa', [g1, g2]);
conferir(mesa?.titulo === 'MESA DE TESTE' && mesa?.escolhida === mesa?.rolagens?.[0]?.[0] && mesa?.rerrolagens === 0, 'a mesa: a 1ª carta, sem rerrolagem', mesa);
conferir(chefe?.terminou === true && !!chefe?.fases?.some((f) => f.fase === 'besta3') && chefe?.golpes?.length === 2, 'o chefão: terminou, a fase besta3, os 2 golpes', chefe && { terminou: chefe.terminou, fases: chefe.fases?.map((f) => f.fase), golpes: chefe.golpes?.length });
conferir(ff?.resultado === 'venceu' && typeof ff?.medidas?.dano === 'number', 'o fim: venceu, com as medidas', ff && { resultado: ff.resultado, medidas: !!ff.medidas });
conferir(erros.length === 0, 'nenhum erro no console', erros.slice(0, 5));
if (arq) {
  rmSync(arq);
  for (const p of [dirname(arq), dirname(dirname(arq))]) {
    try { rmdirSync(p); } catch { /* not empty: his files stay */ }
  }
}
console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\ntudo certo');
await browser.close();
process.exit(falhas.length ? 1 : 0);
