// THE HOLED COPY AGAINST THE SHIP (28/11 — `tocaNave`, `src/systems/colisao/colisaoPeloDesenho.ts`). A shot-damaged
// piece wears a HOLED COPY of its texture (`destrocos-furo-*`, the shots eat it), and the collision re-reads that mask
// fresh. Until 28/11 it was read before the box test, so every damaged piece re-read its pixels every frame, anywhere on
// screen (~6 ms a frame with 22 damaged drones). Checked here, on a drone the ship has really shot:
//   1. it wears the holed copy;
//   2. far from the ship, `tocaNave` says no WITHOUT reading pixels (no `getImageData`);
//   3. on the ship, it still touches (the mask is read), and in the game it costs a life.
//   node scripts/test-colisao-furo-jogo.mjs [porta=5173]
import { chromium } from 'playwright';

const PORTA = process.argv[2] ?? '5173';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
const falhas = [];
const conferir = (ok, nome, info) => {
  console.log(`${ok ? 'OK  ' : 'FALHOU'} ${nome}${info !== undefined ? ` → ${JSON.stringify(info)}` : ''}`);
  if (!ok) falhas.push(nome);
};

await page.goto(`http://localhost:${PORTA}/`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
await page.evaluate(() => {
  const g = window.__game;
  g.scene.getScenes(true).forEach((s) => s.scene.stop());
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

// a tough drone right in front of the ship, standing still; the ship fires at it until it wears the holed copy
await page.evaluate(() => {
  const s = window.__game.scene.getScene('Game');
  s.director.update = () => [];
  s.enemies.enemies.clear(true, true);
  s.spawnHazards = () => {};
  s.debris.hazards.clear(true, true);
  s.invulnerableUntil = s.time.now + 1e9;
  s.ship.setPosition(60, 108);
  s.ship.body.setVelocity(0, 0);
  s.enemies.spawn('drone', 108, 160);
  const e = s.enemies.enemies.getChildren().at(-1);
  e.setPosition(160, 108);
  e.body.setVelocity(0, 0);
  e.setData('hp', 1e6);
  e.setData('hpMax', 1e6);
  window.__alvo = e;
});
await page.keyboard.down('Space');
await page.waitForFunction(() => {
  const s = window.__game.scene.getScene('Game');
  s.ship.setPosition(60, 108);
  s.ship.body.setVelocity(0, 0);
  window.__alvo.setPosition(160, 108);
  window.__alvo.body.setVelocity(0, 0);
  return window.__alvo.texture.key.startsWith('destrocos-furo-');
}, null, { timeout: 30000, polling: 50 }).catch(() => {});
await page.keyboard.up('Space');

const r = await page.evaluate(async () => {
  const { tocaNave } = await import('/src/systems/colisao/colisaoPeloDesenho.ts');
  const s = window.__game.scene.getScene('Game');
  const g = window.__game;
  g.loop.sleep();
  const e = window.__alvo;
  const chave = e.texture.key;
  // count the pixel reads
  const orig = CanvasRenderingContext2D.prototype.getImageData;
  let leituras = 0;
  CanvasRenderingContext2D.prototype.getImageData = function (...a) { leituras++; return orig.apply(this, a); };
  // far: 100 px ahead of the ship
  e.setPosition(s.ship.x + 100, s.ship.y);
  const longeToca = tocaNave(s.ship, e);
  const longeLeituras = leituras;
  // on the ship
  leituras = 0;
  e.setPosition(s.ship.x, s.ship.y);
  const pertoToca = tocaNave(s.ship, e);
  const pertoLeituras = leituras;
  CanvasRenderingContext2D.prototype.getImageData = orig;
  // in the game: one frame with the drone on the ship and the i-frames off costs a life
  const v0 = s.lives;
  s.invulnerableUntil = 0;
  e.body.setVelocity(0, 0);
  let t = g.loop.now;
  for (let i = 0; i < 3; i++) {
    e.setPosition(s.ship.x, s.ship.y);
    t += 1000 / 60;
    g.step(t, 1000 / 60);
  }
  return { chave, longeToca, longeLeituras, pertoToca, pertoLeituras, v0, v1: s.lives };
});
conferir(r.chave.startsWith('destrocos-furo-'), 'o drone atingido veste a cópia furada', { chave: r.chave });
conferir(r.longeToca === false && r.longeLeituras === 0, 'longe da nave: não toca e NÃO relê os pixels', { toca: r.longeToca, leituras: r.longeLeituras });
conferir(r.pertoToca === true && r.pertoLeituras >= 1, 'em cima da nave: toca (a máscara furada é lida)', { toca: r.pertoToca, leituras: r.pertoLeituras });
conferir(r.v1 === r.v0 - 1, 'no jogo, em cima da nave, custa uma vida', { v0: r.v0, v1: r.v1 });
conferir(erros.length === 0, 'sem erro na página', erros);

await browser.close();
console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO OK');
process.exit(falhas.length ? 1 : 0);
