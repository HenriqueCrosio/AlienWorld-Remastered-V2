// AS CARTAS NOVAS EM JOGO (spec 2026-10-01-catalogo-cartas-design.md §8): cada carta aplicada faz o que diz.
// Cada caso abre a F2 LIMPA (humana, voo livre, roteiro desligado, nave intocável), aplica as cartas e mede no próprio
// mundo. Uso: node scripts/probe-cartas-novas.mjs [dir-das-fotos]   (com `npm run dev` rodando)
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '.';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
const erros = [];
page.on('pageerror', (e) => {
  erros.push(e.message);
  console.log('[pageerror]', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' |'));
});
page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);

// Ajudantes NO MUNDO (sobrevivem à troca de cena: moram na página).
await page.evaluate(() => {
  window.__teste = {
    cena: () => window.__game.scene.getScene('Game'),
    dormir: (ms) => new Promise((r) => setTimeout(r, ms)),
    /** Um inimigo PARADO de `kind` em (x, y), com `hp`. */
    alvo(kind, x, y, hp) {
      const s = window.__game.scene.getScene('Game');
      s.enemies.spawn(kind, y, x);
      const kids = s.enemies.enemies.getChildren();
      const e = kids[kids.length - 1];
      e.setPosition(x, y);
      e.body.setVelocity(0, 0);
      e.setData('baseY', y);
      e.setData('hp', hp);
      return e;
    },
    /** Os projéteis ativos de uma origem de carta. */
    projeteis(origem) {
      return window.__game.scene.getScene('Game').weapons.bullets.getChildren().filter((b) => b.active && b.getData('origem') === origem);
    },
    /** Espia as explosões: devolve a lista de fontes, que cresce a cada `explodir`. */
    espiarExplosoes() {
      const ex = window.__game.scene.getScene('Game').cartas.explosao;
      const fontes = [];
      const orig = ex.explodir.bind(ex);
      ex.explodir = (f, ...resto) => {
        fontes.push(f);
        orig(f, ...resto);
      };
      return fontes;
    },
  };
});

const falhas = [];
// A HUD das recargas (8s): "FLARE" / "DASH" quando prontos; "FLARE 6s" / "DASH 3s" contando.
const hudPronto = (texto, nome) => new RegExp(`${nome}(?! \\d)`).test(texto);
const hudContando = (texto, nome) => new RegExp(`${nome} \\d+s`).test(texto);
const conferir = (ok, msg, visto) => {
  console.log(`${ok ? 'OK  ' : 'FALHA'} ${msg}${ok ? '' : ` — visto: ${JSON.stringify(visto)}`}`);
  if (!ok) falhas.push(msg);
};

/** A F2 limpa, com as cartas dadas: sem roteiro (nenhuma onda no meio da medida) e com a nave intocável. */
async function fase(cartas) {
  await page.evaluate(() => {
    const g = window.__game;
    g.scene.getScenes(true).forEach((s) => s.scene.stop());
    // ⚠️ A INSTÂNCIA DA CENA É REAPROVEITADA entre partidas: o `cartas` da anterior ficaria lá e a espera abaixo
    // passaria antes de a cena nova montar. Apagado aqui, ele só volta quando o `create` novo o recriar.
    const velha = g.scene.getScene('Game');
    if (velha) velha.cartas = undefined;
  });
  // Parar e começar a MESMA cena no mesmo quadro não monta a nova: espera a velha sair de cena primeiro.
  await page.waitForFunction(() => !window.__game.scene.isActive('Game'));
  await page.evaluate(() => {
    const g = window.__game;
    g.registry.set('cartas', []);
    g.registry.set('cartasCheckpoint', {});
    g.scene.start('Game', { stage: 2, ship: 'humana', handling: 'diegetico' });
  });
  await page.waitForFunction(() => window.__game.scene.isActive('Game') && window.__game.scene.getScene('Game').cartas);
  await page.waitForTimeout(400);
  await page.evaluate((cartas) => {
    const s = window.__game.scene.getScene('Game');
    s.director.update = () => [];
    s.enemies.enemies.clear(true, true);
    s.invulnerableUntil = s.time.now + 1e9;
    for (const id of cartas) s.cartas.aplicar(id);
  }, cartas);
}

/** Foto do mundo em volta de (x, y) do jogo, para a folha dele. */
async function foto(nome, x, y, w = 120, h = 70) {
  const z = await page.evaluate(() => {
    const c = window.__game.canvas.getBoundingClientRect();
    return { k: c.width / 384, left: c.left, top: c.top };
  });
  await page.screenshot({ path: `${OUT}/${nome}.png`, clip: { x: z.left + (x - w / 2) * z.k, y: z.top + (y - h / 2) * z.k, width: w * z.k, height: h * z.k } });
}

// ─── OS CASOS ───

// ── A EXPLOSÃO ÚNICA (§4.1) ──
for (const [cartas, esperado, nome] of [
  [['EFF_001'], 99, 'sem Explosão Maior, o vizinho a 24px escapa (raio 18)'],
  [['EFF_001', 'EFF_002'], 98, 'com Explosão Maior, o vizinho a 24px leva o dano (raio 27)'],
]) {
  await fase(cartas);
  const hp = await page.evaluate(async () => {
    const t = window.__teste;
    const viz = t.alvo('drone', 224, 100, 99);
    t.cena().cartas.explosao.explodir('explosivo', 200, 100, 0, null);
    await t.dormir(150);
    return viz.getData('hp');
  });
  conferir(hp === esperado, nome, hp);
}

await fase(['EFF_001', 'EFF_003']);
const estilhacos = await page.evaluate(async () => {
  const t = window.__teste;
  t.cena().cartas.explosao.explodir('explosivo', 200, 100, 0, null);
  await t.dormir(60);
  return t.projeteis('estilhaco').length;
});
conferir(estilhacos >= 4 && estilhacos <= 6, 'Fragmentado solta 4–6 estilhaços', estilhacos);
await foto('fragmentado', 200, 100);

const fontes = await page.evaluate(() => {
  const t = window.__teste;
  const s = t.cena();
  const fontes = t.espiarExplosoes();
  const e = t.alvo('drone', 250, 120, 99);
  s.cartas.aoAcertar(250, 120, e, 'estilhaco', 0);
  s.cartas.aoAcertar(250, 120, e, null, 0);
  return fontes;
});
conferir(JSON.stringify(fontes) === '["explosivo"]', 'o estilhaço não explode; o tiro da nave com Explosivo explode', fontes);

// 28/11: o EM CADEIA entrou na COMBUSTÃO — a explosão do queimado incendeia quem pega; a do Explosivo, não.
await fase(['EFF_004', 'EFF_006', 'EFF_001']);
const queima = await page.evaluate(async () => {
  const t = window.__teste;
  const s = t.cena();
  const a = t.alvo('drone', 210, 100, 99);
  const b = t.alvo('drone', 210, 160, 99);
  s.cartas.explosao.explodir('combustao', 200, 100, null, null);
  s.cartas.explosao.explodir('explosivo', 200, 160, 0, null);
  await t.dormir(100);
  return { combustao: (a.getData('queimaAte') ?? 0) > s.time.now, explosivo: (b.getData('queimaAte') ?? 0) > s.time.now };
});
conferir(queima.combustao && !queima.explosivo, 'Combustão: quem está no raio da explosão do queimado pega fogo; o do Explosivo não', queima);

// (28/11: o MÍSSIL e o FLARE saíram do catálogo, e as seções deles daqui.)

// ── DRONE AUXILIAR (WPN_010) — e ele NÃO copia Triplo nem Cadência da nave ──
await fase(['WPN_010', 'WPN_002', 'WPN_004', 'WPN_004']);
const drone = await page.evaluate(async () => {
  const t = window.__teste;
  const s = t.cena();
  await t.dormir(800);
  const d = s.cartas.drone.sprite;
  const dist = d ? Math.hypot(d.x - s.ship.x, d.y - s.ship.y) : null;
  const tiros = [];
  const orig = s.weapons.disparar.bind(s.weapons);
  s.weapons.disparar = (p) => {
    if (p.origem === 'drone') tiros.push(p.angulo);
    return orig(p);
  };
  const e = t.alvo('drone', s.ship.x + 110, s.ship.y - 12, 99);
  await t.dormir(2600);
  return { existe: !!d, dist, tiros: tiros.length, hp: e.getData('hp') };
});
conferir(drone.existe && drone.dist < 30, 'o drone acompanha a nave de perto', drone);
// (01/12: the wait 1.2 → 0.8 s — in 2.6 s at most 4 shots; copying the ship's Cadência ×2 would be ~20)
conferir(drone.tiros >= 1 && drone.tiros <= 4 && drone.hp < 99, 'o drone atira guiado, devagar, um tiro por vez, e acerta', drone);

const desvio = await page.evaluate(async () => {
  const t = window.__teste;
  const s = t.cena();
  s.enemies.enemies.clear(true, true);
  const d = s.cartas.drone.sprite;
  const e = t.alvo('drone', d.x + 8, d.y, 99);
  await t.dormir(400);
  return Math.hypot(d.x - e.x, d.y - e.y);
});
conferir(desvio > 14, 'o drone se afasta de um inimigo encostado', desvio);

// Inimigo vindo em LINHA RETA na direção do drone: ele sai da FRENTE (para o lado da trajetória), não recua.
const lateral = await page.evaluate(async () => {
  const t = window.__teste;
  const s = t.cena();
  s.enemies.enemies.clear(true, true);
  await t.dormir(500);
  const d = s.cartas.drone.sprite;
  const x0 = d.x;
  const y0 = d.y;
  const e = t.alvo('drone', d.x + 70, d.y + 2, 99);
  e.body.setVelocity(-90, 0);
  let maxDx = 0;
  let maxDy = 0;
  let menor = 999;
  for (let i = 0; i < 40; i++) {
    maxDx = Math.max(maxDx, Math.abs(d.x - x0));
    maxDy = Math.max(maxDy, Math.abs(d.y - y0));
    menor = Math.min(menor, Math.hypot(d.x - e.x, d.y - e.y));
    await t.dormir(30);
  }
  return { maxDx: Math.round(maxDx), maxDy: Math.round(maxDy), menor: Math.round(menor) };
});
conferir(lateral.maxDy > lateral.maxDx && lateral.maxDy >= 8, 'com o inimigo vindo reto, o drone desvia para o lado, não para trás', lateral);

// ── ELÉTRICO (EFF_011): trava movimento e tiro ──
await fase(['EFF_011']);
const trava = await page.evaluate(async () => {
  const t = window.__teste;
  const s = t.cena();
  const e = t.alvo('canhoneira', 300, 90, 99);
  e.body.setVelocity(-40, 0);
  await t.dormir(100);
  e.setData('cooldown', 0.25);
  s.cartas.eletrico.eletrificar(e, false, 0);
  const x0 = e.x;
  await t.dormir(250);
  const travado = { dx: Math.abs(e.x - x0), cd: e.getData('cooldown'), tiros: s.enemies.enemyBullets.countActive(true) };
  await t.dormir(400);
  return { travado, vx: e.body.velocity.x };
});
conferir(trava.travado.dx < 0.5 && trava.travado.cd === 0.25 && trava.travado.tiros === 0, 'eletrificado não anda nem atira', trava);
conferir(trava.vx === -40, 'ao destravar, volta a andar no rumo de antes', trava);

// ── ARCO EM CADEIA (EFF_012): no máximo 3 saltos, sem recursão ──
await fase(['EFF_011', 'EFF_012']);
const arco = await page.evaluate(async () => {
  const t = window.__teste;
  const s = t.cena();
  const fila = [0, 1, 2, 3, 4, 5].map((i) => t.alvo('drone', 200 + i * 20, 60, 99));
  s.cartas.eletrico.eletrificar(fila[0], true, 0);
  await t.dormir(60);
  return fila.map((e) => (e.getData('eletrificadoAte') ?? 0) > s.time.now);
});
conferir(arco[0] && arco.filter(Boolean).length === 4, 'o arco salta para no máximo 3 e não recursa', arco);

// ── SOBRECARGA (EFF_013): o pulso fere e NÃO eletrifica ──
await fase(['EFF_011', 'EFF_012', 'EFF_013']);
const pulso = await page.evaluate(async () => {
  const t = window.__teste;
  const s = t.cena();
  const a = t.alvo('drone', 200, 150, 99);
  const b = t.alvo('drone', 215, 150, 99);
  s.cartas.eletrico.eletrificar(a, false, 0);
  s.matarInimigo(a);
  await t.dormir(120);
  return { hp: b.getData('hp'), eletrificado: (b.getData('eletrificadoAte') ?? 0) > s.time.now };
});
conferir(pulso.hp === 97 && !pulso.eletrificado, 'o pulso da Sobrecarga fere e não eletrifica', pulso);

// ── MINICHEFE leva o choque mas não trava ──
const aranha = await page.evaluate(() => {
  const t = window.__teste;
  const s = t.cena();
  const e = t.alvo('aranha', 300, 170, 99);
  s.cartas.eletrico.eletrificar(e, false, 0);
  return { travado: (e.getData('travadoAte') ?? 0) > s.time.now, eletrificado: (e.getData('eletrificadoAte') ?? 0) > s.time.now };
});
conferir(!aranha.travado && aranha.eletrificado, 'a minichefe leva o choque mas não trava', aranha);

// ── BOMBA EXTRA (DEF_005 ×2): 3 + 2 na hora, e de novo a cada vida ──
await fase(['DEF_005', 'DEF_005']);
const bombas = await page.evaluate(() => {
  const s = window.__teste.cena();
  const agora = s.bombs;
  s.bombs = 0;
  s.invulnerableUntil = 0;
  s.damageShip();
  return { agora, naVidaNova: s.bombs };
});
conferir(bombas.agora === 5 && bombas.naVidaNova === 5, 'Bomba Extra ×2: 5 bombas, e 5 de novo na vida nova', bombas);

// ── A AURA DO CASCO (§4.3b) ──
await fase(['DEF_001']);
// Sem os i-frames: com eles a nave PISCA, e a aura (que pisca junto, de propósito) seria lida apagada.
await page.evaluate(() => {
  window.__teste.cena().invulnerableUntil = 0;
});
await page.waitForTimeout(300);
const naveCasco = await page.evaluate(() => ({ x: window.__teste.cena().ship.x, y: window.__teste.cena().ship.y }));
await foto('aura-do-casco', naveCasco.x, naveCasco.y, 70, 40);
const aura = await page.evaluate(async () => {
  const t = window.__teste;
  const s = t.cena();
  const antes = s.cartas.aura.visivel && s.cartas.aura.img.visible;
  const vidas = s.lives;
  s.invulnerableUntil = 0;
  s.damageShip();
  await t.dormir(100);
  return { antes, depois: s.cartas.aura.img.visible, vidas, vidasDepois: s.lives };
});
conferir(aura.antes && !aura.depois && aura.vidas === aura.vidasDepois, 'a aura aparece com o Casco pronto e some quando ele quebra', aura);

// (28/11: os PROPULSORES saíram do catálogo, e a seção do jato azul daqui.)

// ── DASH (MOV_003): a tecla E (03/10) na direção segurada, avanço curto, invulnerável, espera ──
async function dash(tecla) {
  await page.keyboard.down(tecla);
  await page.keyboard.press('KeyE');
  await page.keyboard.up(tecla);
}
const xDaNave = () => page.evaluate(() => window.__teste.cena().ship.x);

await fase([]);
let x0 = await xDaNave();
await dash('KeyD');
await page.waitForTimeout(300);
const semCarta = (await xDaNave()) - x0;

await fase(['MOV_003']);
x0 = await xDaNave();
await dash('KeyD');
await page.waitForTimeout(20);
const naveDash = await page.evaluate(() => ({ x: window.__teste.cena().ship.x, y: window.__teste.cena().ship.y }));
await foto('dash-fantasmas', naveDash.x - 15, naveDash.y, 90, 40);
await page.waitForTimeout(280);
const comDash = (await xDaNave()) - x0;
conferir(semCarta < 15 && comDash >= 30, 'E: o dash avança ~40px (sem a carta, nada)', { semCarta, comDash });

const hud = await page.evaluate(() => window.__teste.cena().hud.text);
x0 = await xDaNave();
await dash('KeyD');
await page.waitForTimeout(300);
const naEspera = (await xDaNave()) - x0;
conferir(hudContando(hud, 'DASH') && naEspera < 15, 'na espera (8s), o E não dispara e a HUD conta a recarga (DASH Ns)', { hud, naEspera });
await page.waitForTimeout(8000);
const hudDepois = await page.evaluate(() => window.__teste.cena().hud.text);
conferir(hudPronto(hudDepois, 'DASH'), 'passada a espera, "DASH" acende na HUD', hudDepois);

await dash('KeyW');
await page.waitForTimeout(40); // o dash começa no quadro SEGUINTE ao E (o leitor entrega a borda no update)
const inv =await page.evaluate(() => {
  const s = window.__teste.cena();
  s.invulnerableUntil = 0;
  const antes = s.lives;
  s.damageShip();
  return { antes, depois: s.lives };
});
conferir(inv.antes === inv.depois, 'durante o dash a nave não leva dano', inv);

// ─── FIM ───

conferir(erros.length === 0, 'nenhum erro no console', erros);
console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO OK');
await browser.close();
process.exit(falhas.length ? 1 : 0);
