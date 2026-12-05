// A SONDA DA MOLDURA (Fatia 7 · M1).
//
// O que só se vê rodando: se a linha do vão virou CURVA (placas vizinhas se relacionam) em vez de
// sorteio por batida, se a faixa existe e é DECORAÇÃO (sem corpo físico, escala 1), se a trava dos
// 8px segura, se o PERFIL da espessura é o de 10/09 (margem fina → duto → reabertura), e se a
// MORDIDA do duto cobra só onde a parede está desenhada, sem alcançar o vão.
//
// ⚠️ Exige `npm run dev` rodando. UMA sonda por vez: três browsers headless no mesmo Vite quebram.
import { chromium } from 'playwright';

let falhas = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? '✔' : '✘'} ${msg}`);
  if (!cond) falhas++;
};

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.log(`[ERRO DE PÁGINA] ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') console.log(`[console:error] ${m.text()}`); });

await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
await page.keyboard.press('L'); // atalho: direto na Fase 4
await page.waitForTimeout(1500);
// ⚠️ A F4 ABRE MESAS DE CARTAS QUE PAUSAM A FASE — a do golfinho 400 ms depois da morte dele (e esta sonda o mata para
// o relógio andar) e a do meio em t93. Esta sonda não mede mesa: desliga as mesas desta partida, como o sandbox faz
// (`semMesas`). Sem isto a fase ficava pausada e `getScenes(true)[0]` virava a cena da mesa (`s.terrain` undefined em
// `lerMesas` — a quebra anotada em 15/10 e de novo em 01/12).
await page.waitForFunction(() => window.__game.scene.isActive('Game') && window.__game.scene.getScene('Game').cartas);
await page.evaluate(() => { window.__game.scene.getScene('Game').cartas.h.semMesas = true; });

// A sonda não sabe jogar: vidas e invulnerabilidade para cima — testa-se a MOLDURA.
const blindar = () => page.evaluate(() => {
  const s = window.__game.scene.getScenes(true)[0];
  if (!s || s.scene.key !== 'Game') return;
  s.lives = 99;
  s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
});
await blindar();

// ─── A ESPESSURA CRAVA NO PRIMEIRO VALOR (checada AQUI, antes da curva e da trava) ───
//
// ⚠️ Por que este assert mora aqui e não junto com o resto dos asserts de espessura, no fim do
// arquivo: os laços da CURVA (que amostra até `s.elapsed >= 32`) e da TRAVA (60 leituras) logo
// abaixo consomem o relógio DA FASE antes da primeira leitura de lá — medido: o bloco de
// espessura do fim do arquivo já encontra a fase em t≈42s na primeira consulta, mesmo esperando
// por ESTADO. Checar "abre fina" (t=1, 16px) só é possível ANTES desses dois laços rodarem —
// depois, o relógio já passou do instante que se queria medir, e não tem como voltar.
const cravaInicial = await page.evaluate(() => {
  const s = window.__game.scene.getScenes(true)[0];
  return { t: Math.round((s.elapsed ?? 0) * 10) / 10, e: Math.round(s.moldura?.espessura ?? -1) };
});
console.log('espessuraInicial', JSON.stringify(cravaInicial));
ok(
  cravaInicial.e >= 15 && cravaInicial.e <= 17,
  `a fase abre com a faixa fina, já cravada (${cravaInicial.e}px, esperado 16)`,
);

// ─── A CURVA: placas vizinhas se relacionam ───
//
// ⚠️ Amostra o vão na BOCA DE CENA (x = 414, onde o corredor nasce) e guarda só as MUDANÇAS. É a
// medida direta do defeito diagnosticado em `GameScene.ts:859`: hoje cada par sorteia um `vaoY`
// novo no alcance inteiro (saltos de até 38px); a curva anda no máximo `PASSO_MAX`.
//
// ⚠️ Espera por ESTADO (o relógio do JOGO), nunca por relógio de parede — este laço era a exceção
// que faltava: contava 120 iterações de `waitForTimeout(200)` (~24s de PAREDE) e achava que isso
// cobria a fase. Não cobre: o Chromium headless com swiftshader engasga, o Phaser limita o
// `delta`, e o relógio do JOGO andava só ~15s nesse tempo — ~10 placas (a placa muda a cada
// 1,52s). Simulado 20.000× por cenário: 10 placas reprovam `serie.length >= 6` em 41,9% das vezes
// — bate com o "1 em 3" medido em produção. 19 placas (~29s de jogo) derrubam isso para ~0,5%. O
// limiar 6 estava certo; a unidade da espera é que estava errada.
const PASSO_MAX = 14;
const ALVO_ELAPSED = 32; // ~29s de jogo a partir do t≈3 em que a sonda começa aqui → ~19 placas.
const TETO_ITERACOES = 400; // rede de segurança: nunca deixa a sonda pendurar se algo travar.
// ⚠️ O DEGRAU SE MEDE PLACA A PLACA, NÃO LEITURA A LEITURA (01/12). A `serie` compara uma LEITURA com a anterior, e
// quando o Chromium headless engasga mais que uma placa (1,52 s de jogo) entre duas leituras, duas placas passam por
// uma leitura só e a sonda somava DOIS degraus num (o "maior=16" que piscava, nunca reproduzido em 3 corridas
// medidas com o relógio). A curva guarda cada placa (`Moldura.placas`, n → `vaoY`): junta-se toda placa vista na
// janela e compara-se cada uma com a VIZINHA de verdade (n com n−1) — a regra que o assert cobra, sem amostragem.
// O limite (`PASSO_MAX`) não mudou.
const serie = [];
const placas = new Map(); // n → vaoY, cada placa que a curva fez na janela
let elapsedAlcancado = 0;
let iteracoesUsadas = 0;
let janelaAlcancada = false;
for (; iteracoesUsadas < TETO_ITERACOES; iteracoesUsadas++) {
  await blindar();
  const leitura = await page.evaluate(() => {
    const s = window.__game.scene.getScenes(true)[0];
    if (!s || !s.moldura) return null;
    return {
      v: Math.round(s.moldura.vaoEm(414)),
      t: s.elapsed ?? 0,
      placas: [...s.moldura.placas.entries()].map(([n, p]) => [n, p.vaoY]),
    };
  });
  if (leitura !== null) {
    elapsedAlcancado = leitura.t;
    if (leitura.v !== serie[serie.length - 1]) serie.push(leitura.v);
    for (const [n, y] of leitura.placas) placas.set(n, y);
    if (leitura.t >= ALVO_ELAPSED) {
      janelaAlcancada = true;
      iteracoesUsadas++;
      break;
    }
  }
  await page.waitForTimeout(200);
}
const ns = [...placas.keys()].sort((a, b) => a - b);
const saltos = ns.slice(1).filter((n, i) => n === ns[i] + 1).map((n) => Math.abs(placas.get(n) - placas.get(n - 1)));
const maior = saltos.length ? Math.max(...saltos) : 0;
console.log(
  'curva    ',
  JSON.stringify({ degraus: serie.length, serie, placas: ns.length, vizinhas: saltos.length, maior, elapsed: elapsedAlcancado }),
);
ok(
  janelaAlcancada,
  `a janela do relógio do JOGO foi alcançada (elapsed=${elapsedAlcancado}, alvo=${ALVO_ELAPSED}, ${iteracoesUsadas}/${TETO_ITERACOES} iterações) — sem isso os dois asserts abaixo mediriam menos jogo do que precisam`,
);
ok(serie.length >= 6, `a curva ANDOU ao longo da fase (${serie.length} degraus distintos)`);
ok(
  saltos.length >= 10 && maior <= PASSO_MAX + 1,
  `o degrau entre placas VIZINHAS nunca salta mais que ${PASSO_MAX}px (maior=${maior}, ${saltos.length} pares de vizinhas)`,
);

// ─── A FAIXA: ela existe, é DECORAÇÃO, está em escala 1, e é a TEXTURA/DIMENSÃO certas ───
//
// ⚠️ A LIÇÃO DA TASK 5 (ver os dois asserts da MESA logo abaixo) vale IGUAL para a faixa: são as
// 14 peças do M2–M5 que vão trocar exatamente esta arte. `texturas` cobra que nenhum segmento
// caiu na textura de erro do motor (`__MISSING`/`__DEFAULT`); `dims` cobra 128×64 exatos — a
// LARGURA é o que faz `cobre` fechar sem buraco entre segmentos, e a ALTURA é de quem
// `Moldura.ESPESSURA_MAX = 54` depende (a peça tem 64px e é ancorada pela superfície, sem crop
// nem escala — ver o comentário do construtor).
const faixa = await page.evaluate(() => {
  const s = window.__game.scene.getScenes(true)[0];
  const pega = (nome) => s.children.list.filter((o) => o.name === nome);
  const chao = pega('faixaChao');
  const teto = pega('faixaTeto');
  const todos = [...chao, ...teto];
  return {
    chao: chao.length,
    teto: teto.length,
    comCorpo: todos.filter((o) => o.body).length,
    escalas: [...new Set(todos.flatMap((o) => [o.scaleX, o.scaleY]))],
    // ⚠️ `o.displayWidth`, NUNCA o literal 128. Uma peça de faixa com largura errada
    // posicionaria os segmentos a 128px mesmo assim (é o `LARGURA` da GRADE do mundo, não da
    // arte) e deixaria buracos entre eles — um `cobre` medido com o literal passaria do mesmo
    // jeito, cego para exatamente o defeito que existe para pegar.
    cobre: chao.length
      ? Math.min(...chao.map((o) => o.x)) <= 0 &&
        Math.max(...chao.map((o) => o.x + o.displayWidth)) >= 384
      : false,
    texturas: [...new Set(todos.map((o) => o.texture.key))],
    dims: [...new Set(todos.map((o) => `${o.displayWidth}x${o.displayHeight}`))],
    // ⚠️ I3 — O QUE ESTÁ DESENHADO CONTRA O QUE A PLACA DIZ, não dois lados da mesma fonte
    // interna. Os outros asserts desta sonda só leem `moldura.placaEm`/`vaoEm`/`espessura` —
    // dados INTERNOS — e nunca comparam com a posição de tela do sprite. O Critical da Task 2
    // (o segmento desenhando a altura da placa VIZINHA, por causa do `x` arredondado)
    // continuaria invisível aqui: a trava mede a placa, a placa estaria certa, só o desenho
    // estaria errado — a mesma classe do incidente da mesa invisível: os números fecham, a
    // coisa não está na tela.
    //
    // ⚠️ AMOSTRA NO MEIO DO SEGMENTO (`x + 64`), NUNCA NA BORDA. O `x` do sprite é arredondado
    // para a grade de pixel; amostrar na borda reintroduz a mesma ambiguidade de placa que
    // causou o Critical. Tolerância 0: os dois têm de bater exatamente.
    desviosChao: chao.map((o) => o.y - s.moldura.superficieChaoEm(o.x + 64)),
    desviosTeto: teto.map((o) => o.y - s.moldura.superficieTetoEm(o.x + 64)),
  };
});
console.log('faixa    ', JSON.stringify(faixa));
ok(faixa.chao === 4, `a faixa do CHÃO tem os 4 segmentos (${faixa.chao})`);
ok(faixa.teto === 4, `a faixa do TETO tem os 4 segmentos (${faixa.teto})`);
// ⚠️ O assert mais importante desta sonda: a faixa é DECORAÇÃO. Um corpo físico aqui seria a
// física nova que a spec proibiu, e ele apareceria como morte invisível no meio do vão.
ok(faixa.comCorpo === 0, `a faixa NÃO tem corpo físico — é decoração (${faixa.comCorpo} com corpo)`);
ok(
  faixa.escalas.length === 1 && faixa.escalas[0] === 1,
  `a faixa é desenhada em escala 1 (${JSON.stringify(faixa.escalas)})`,
);
ok(faixa.cobre, 'os 4 segmentos cobrem a largura da tela sem buraco');
// ⚠️ A FAMÍLIA, NÃO UMA CHAVE CRAVADA — é o mesmo remendo que a mesa levou em 12/09. Até o M2 a
// faixa era uma peça provisória só (`f4Faixa`) e este assert podia comparar com um literal. Agora
// a câmara A tem DUAS irmãs sorteadas segmento a segmento (`f4FaixaA`/`f4FaixaA2`, ver
// `Moldura.setFaixa`), então um literal reprovaria o sorteio que é justamente a decisão do M2.
//
// O que ainda tem de ser cobrado é o que o literal cobrava de verdade: que nenhum segmento caiu na
// textura de erro do motor (`__MISSING`/`__DEFAULT`, 32×32) e que todos pertencem à MESMA câmara —
// oito segmentos meio da doca, meio da garganta é o defeito que o `setFaixa` pode introduzir.
const FAMILIA = /^f4Faixa([A-D])\d*$/;
const camaras = [...new Set(faixa.texturas.map((k) => (FAMILIA.exec(k) ?? [])[1]))];
ok(
  faixa.texturas.length > 0 && faixa.texturas.every((k) => FAMILIA.test(k)),
  `nenhum segmento da faixa usa a textura de erro — todos são da família f4Faixa* (${JSON.stringify(faixa.texturas)})`,
);
ok(
  camaras.length === 1,
  `⭐ os 8 segmentos são todos da MESMA câmara (${JSON.stringify(camaras)})`,
);
// ⚠️ A ALTURA SAI DA CÂMARA, E NÃO DE UM LITERAL. Este assert nasceu cravado em `128x64`, e foi ele
// que segurou a arte da câmara C de 12/09 até o M4 — que é exatamente o trabalho dele. A peça da C é
// a "faixa grossa" do duto (128×80) e as outras três são 128×64: um número só ou reprova a peça
// CERTA da C, ou aprova uma peça fina instalada onde devia estar a grossa. A tabela deixa o assert
// cobrando o que ele sempre cobrou — a peça instalada é a peça desenhada, sem esticar nem encolher —
// sabendo agora que peça esperar de cada lugar.
const ALTURA_DA_CAMARA = { A: 64, B: 64, C: 80, D: 64 };
const dimEsperada = `128x${ALTURA_DA_CAMARA[camaras[0]] ?? 64}`;
ok(
  faixa.dims.length === 1 && faixa.dims[0] === dimEsperada,
  `as dimensões da faixa batem com a arte da câmara ${camaras[0]} — ${dimEsperada}, sem esticar nem encolher (${JSON.stringify(faixa.dims)})`,
);
ok(
  faixa.desviosChao.every((d) => d === 0),
  `o chão da faixa está EXATAMENTE onde a placa manda (desvios=${JSON.stringify(faixa.desviosChao)})`,
);
ok(
  faixa.desviosTeto.every((d) => d === 0),
  `o teto da faixa está EXATAMENTE onde a placa manda (desvios=${JSON.stringify(faixa.desviosTeto)})`,
);

// ─── A TRAVA DOS 8px: a superfície nunca entra no corredor ───
//
// ⚠️ Mede a tela inteira, coluna a coluna, e durante um trecho longo — a trava só MORDE quando a
// espessura cresce, então uma amostra curta passaria sem testar nada.
//
// ⚠️ CADA PLACA CONTRA O SEU PRÓPRIO `gap`, NUNCA CONTRA O `gap` CORRENTE (`s.corredorGap`). A
// trava é aplicada dentro de `Moldura.gerar()` com o `gap` vigente NA HORA em que a placa nasce;
// quando o roteiro alarga o corredor (t=37: 96→104, t=63,5: 76→84), as placas ainda na tela
// nasceram sob o vão antigo. Medi-las contra o `gap` corrente é medir a régua errada — dá 4px
// onde a trava garantiu 8, e o defeito seria da medida, não da parede. A `Moldura` expõe os fatos
// crus (cada placa carrega o `gap` sob o qual nasceu); quem faz a aritmética é a sonda.
// ⚠️ ESPERA POR ESTADO E ATRAVESSA A ARENA. Até 11/09 eram 60 leituras fixas; com o corredor
// parando em t=38,5 (a arena do golfinho) e voltando em t=50, leituras cegas cairiam quase todas
// fora da janela de corredor. O laço segue até ter amostras dos DOIS lados da arena e para em
// t≈54 — antes de a parede engrossar em t=55, que o assert de espessura logo abaixo lê como 16. E
// é também em t≈54 que o corredor de 76 (rate 1,9s, desde t=50) já tem os dois pares que o bloco
// da MESA precisa na tela.
let pior = Infinity;
let amostras = 0;
for (let i = 0; i < 600; i++) {
  await blindar();
  const f = await page.evaluate(() => {
    const s = window.__game.scene.getScenes(true)[0];
    if (!s || !s.moldura) return null;
    if (s.golfinho) s.matarGolfinho(); // a arena segura o relógio; esta sonda mede a MOLDURA
    const t = s.elapsed ?? 0;
    if (s.corredorRate <= 0) return { t, min: null };
    let min = Infinity;
    for (let x = 0; x <= 384; x += 10) {
      const p = s.moldura.placaEm(x);
      if (p.gap <= 0) continue; // sem corredor nesta placa, não há o que proteger
      const meio = p.gap / 2;
      min = Math.min(min, p.superficieChao - (p.vaoY + meio), (p.vaoY - meio) - p.superficieTeto);
    }
    return { t, min: min === Infinity ? null : min };
  });
  if (f && f.min !== null) {
    pior = Math.min(pior, f.min);
    amostras++;
  }
  // ⚠️ 59, NÃO MAIS 54 (01/12): a nuvem de drones nova da F4 (t17) INSERIU 5 s — o aperto começa em 55 e a parede
  // engrossa em 60; parar em t≈59 guarda o mesmo sentido de antes (depois do aperto, antes da parede).
  if (f && f.t >= 59 && amostras >= 10) break;
  await page.waitForTimeout(250);
}
console.log('trava    ', JSON.stringify({ folgaMinima: pior, amostras }));
// ⚠️ O `amostras` NÃO É ENFEITE. Sem ele o assert passa quando NUNCA MEDIU: `pior` fica em
// `Infinity` se toda iteração cair fora da janela de corredor, e `Infinity >= 8` é verdadeiro —
// o guard-rail que protege o vão ficaria verde justamente no caso em que perdeu a capacidade de
// testar. Um assert que não distingue "sempre teve folga" de "nunca olhou" não é um assert.
ok(
  amostras >= 10 && pior >= 8,
  `a superfície da faixa nunca entra no corredor (${amostras} amostras, folga mínima ${pior}px, mínimo 8)`,
);

// ─── A MESA: escala 1, enterrada na faixa, topo na borda do vão ───
//
// ⚠️ `alturaPx` ESTICAVA a peça. Uma mesa de 112px espremida em 30 vira mingau, e ampliar é
// proibido pela lei da resolução. A mesa nasce em escala 1 e é ENTERRADA: o que varia é quanto
// dela sobra para fora, nunca o tamanho do desenho.
// ⚠️ A ESPESSURA "DE t=50" É LIDA AQUI, ANTES DA MESA (11/09). A mesa agora espera por estado (logo
// abaixo) e pode empurrar o relógio para perto de t=55, quando a parede começa a engrossar; lida
// depois dela, a margem de 16 viraria rampa. A trava acabou de parar em t≈54, então esta leitura
// cai direto na margem. (Lida direto, e não por `espessuraEm`: aquela função é declarada mais abaixo.)
const e50 = await page.evaluate(() => {
  const s = window.__game.scene.getScenes(true)[0];
  return { t: Math.round((s.elapsed ?? 0) * 10) / 10, e: Math.round(s.moldura?.espessura ?? -1) };
});

// ⚠️ A MESA ESPERA POR ESTADO: DOIS PARES NA TELA. Depois da arena do golfinho o corredor volta em
// t=50, mas o cronômetro dele ficou congelado no meio da contagem quando parou em t=38,5 — o
// primeiro par chega em t≈51,x, e em t≈54 pode haver um só. Um vão só não prova o "exato".
const lerMesas = () => page.evaluate(() => {
  const s = window.__game.scene.getScenes(true)[0];
  const ps = s.terrain.props.getChildren().filter((p) => p.active);
  const chao = ps.filter((p) => !p.flipY);
  const teto = ps.filter((p) => p.flipY);

  // ⚠️ MEDE O PAR, NUNCA O PROP CONTRA A CURVA. O prop anda pela FÍSICA (`setVelocityX`) e a curva
  // anda pelo `xMundo`: as duas correm a 84px/s, mas um prop pousado em cima de uma fronteira de
  // placa pode cair do outro lado por meio pixel de deriva, e o assert piscaria. O par é imune —
  // as duas mesas nasceram do MESMO `vaoY`, e a distância entre elas é o `gap` do roteiro, exato.
  const vaos = [];
  for (const t of teto) {
    const par = chao.find((c) => Math.abs(c.x - t.x) < 8);
    if (par) vaos.push(Math.round(par.y - par.displayHeight - (t.y + t.displayHeight)));
  }
  return {
    t: s.elapsed ?? 0,
    total: ps.length,
    gap: s.corredorGap,
    kinds: [...new Set(ps.map((p) => p.getData('kind')))],
    escalas: [...new Set(ps.flatMap((p) => [p.scaleX, p.scaleY]))],
    vaos,
    texturas: [...new Set(ps.map((p) => p.texture.key))],
    dims: [...new Set(ps.map((p) => `${p.displayWidth}x${p.displayHeight}`))],
    larguras: [...new Set(ps.map((p) => Math.round(p.displayWidth)))],
    alturas: [...new Set(ps.map((p) => Math.round(p.displayHeight)))],
  };
});
// ⚠️ E ESPERA O REGIME VELHO SAIR (01/12). Na virada da arena para o aperto (t55: o vão 120 → 76) o par que nasceu
// sob o vão antigo ainda está na tela por alguns segundos — e medi-lo contra o `gap` corrente é medir a régua errada
// (a mesma lição da TRAVA lá em cima). A espera segue até todo par na tela ser do vão de agora, com teto em t=64
// (antes da rampa de t=65): uma mesa que COMESSE o vão continuaria errada depois dela, e o assert reprova.
let mesas = await lerMesas();
for (let i = 0; i < 120 && (mesas.vaos.length < 2 || mesas.vaos.some((v) => v !== mesas.gap)) && mesas.t < 64; i++) {
  await blindar();
  await page.waitForTimeout(150);
  mesas = await lerMesas();
}
console.log('mesa     ', JSON.stringify(mesas));
ok(mesas.total > 0, `há corredor na tela para medir (${mesas.total} props)`);
ok(mesas.kinds.length === 1 && mesas.kinds[0] === 'mesa', `o corredor é feito de MESA (${mesas.kinds})`);
ok(
  mesas.escalas.length === 1 && mesas.escalas[0] === 1,
  `a mesa entra em escala 1, nunca esticada (${JSON.stringify(mesas.escalas)})`,
);
// ⚠️ EXATO, não uma janela. O `bordaVao` crava o topo em `vaoY ± gap/2` sem escalar nada, então o
// vão medido é o número do roteiro sem arredondamento — é a prova de que a mesa não come o vão.
ok(
  mesas.vaos.length >= 2 && mesas.vaos.every((v) => v === mesas.gap),
  `o vão medido é o do roteiro, EXATO (gap=${mesas.gap}, medidos=[${mesas.vaos}])`,
);
// ⚠️ ESTES DOIS ASSERTS SÃO O REMENDO DO BURACO DA TASK 5. A chave da arte da mesa (`f4Mesa`) e o
// nome do `PropKind` (`mesa`) nasceram desalinhados: `pickVariant(scene, kind)` procurava `mesa`,
// não achava, e o Phaser devolvia a textura de erro do motor (`__MISSING`, 32×32). O obstáculo
// ficou INVISÍVEL e com a hitbox errada, e as QUATRO sondas existentes passaram assim mesmo — os
// asserts acima checam `kind` (o dado que o jogo ATRIBUI ao prop, não o que ele CARREGOU), a
// escala e o vão do par, e o vão sai do MESMO número que posiciona a peça (`bordaVao`), então ele
// não tem como flagrar textura errada por construção. Só olhar a textura de verdade pega isto.
// ⚠️ A FAMÍLIA, E NÃO UMA CHAVE SÓ. Até 12/09 este assert cobrava `texturas[0] === 'mesa'`, o que
// era certo enquanto existia uma arte só. Com a arte de verdade entraram `mesa2` e `mesa3` (o
// `pickVariant` sorteia entre elas de graça, pela convenção de nomes), e cravar uma chave passaria
// a reprovar o funcionamento normal. O que ele tem de pegar continua sendo o mesmo: a textura de
// ERRO do motor (`__MISSING`/`__DEFAULT`), que não casa com o padrão.
ok(
  mesas.texturas.length > 0 && mesas.texturas.every((k) => /^mesa[0-9]*$/.test(k)),
  `nenhum prop do corredor usa a textura de erro — todos são da família 'mesa' (${JSON.stringify(mesas.texturas)})`,
);

// ⚠️ O ASSERT DE DIMENSÃO VIROU UM ASSERT DE RODAPÉ, e a troca é o ponto. Ele cravava `96x112`
// porque havia uma arte só; três variantes têm três dimensões de PNG diferentes (94×110, 91×107,
// 89×104) e isso é legítimo. O que NÃO é legítimo é a largura em TELA variar: o prop nasce em
// escala 1, então a largura da textura É a pegada horizontal do obstáculo, e uma variante mais
// gorda que a outra faria a dificuldade mudar conforme o sorteio. As três foram aparadas ao mesmo
// aspecto por isso (scripts/_f4/_assar-mesa.mjs), e é isto que o assert protege.
ok(
  mesas.larguras.length >= 1 && mesas.larguras.every((w) => Math.abs(w - 94) <= 2),
  `todas as variantes da mesa têm a MESMA pegada horizontal (~94px): ${JSON.stringify(mesas.larguras)}`,
);
// ⚠️ E ALTURA SUFICIENTE PARA ENTERRAR. A mesa é cravada pelo TOPO (`bordaVao`) e desce o resto da
// própria altura; se a peça for baixa demais, o pé dela aparece no meio da tela em vez de sumir na
// faixa. O pior caso é a borda do vão mais alta que o roteiro produz (~182 com gap 126), e dali à
// base da tela são 34px. 32×32 (a textura de erro) reprova aqui também, por sorte e por desenho.
ok(
  mesas.alturas.every((h) => h >= 100),
  `a mesa é alta o bastante para enterrar o pé (${JSON.stringify(mesas.alturas)}, mínimo 100)`,
);

// ─── O PERFIL DA ESPESSURA: margem fina → o duto fecha → o núcleo reabre ───
//
// ⚠️ Espera por ESTADO (o relógio da fase), nunca por relógio de parede: um assert novo que gaste
// tempo faria a espera cega derivar. Foi assim que quatro quadros de conferência da Fatia 7
// saíram todos já no chefão, em 06/09.
//
// ⚠️ NENHUM INSTANTE ANTES DE t≈42 É ALCANÇÁVEL DAQUI: a essa altura da sonda (depois da curva e
// da trava) o relógio da fase já passa de 42s na primeira leitura, e um assert cravado antes disso
// mediria uma amostra que já ficou para trás — dois instantes precoces colapsavam na MESMA leitura
// (medido: {"t":42.1,...} duas vezes seguidas). O bug não era da `Moldura` nem do roteiro, era dos
// instantes do assert não sobreviverem ao próprio custo da sonda. A abertura fina (16px em t=1) já
// foi provada lá em cima, antes de a curva consumir o relógio.
const espessuraEm = async (ate) => {
  for (let i = 0; i < 900; i++) {
    const e = await page.evaluate(() => {
      const s = window.__game.scene.getScenes(true)[0];
      if (!s || s.scene.key !== 'Game') return null;
      s.lives = 99;
      s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
      if (s.golfinho) s.matarGolfinho(); // a arena segura o relógio; esta sonda mede a MOLDURA
      return { t: Math.round((s.elapsed ?? 0) * 10) / 10, e: Math.round(s.moldura?.espessura ?? -1) };
    });
    if (!e) return null;
    if (e.t >= ate) return e;
    await page.waitForTimeout(100);
  }
  return null;
};

// ⚠️ ESTES INSTANTES SÃO AMOSTRADOS DEPOIS DO FIM DE CADA RAMPA, NUNCA NO INSTANTE DO EVENTO. A
// espessura persegue o alvo a `RAMPA` px/s (8), então em t=55 ela ainda é 16 e subindo: um assert
// cravado ali mediria a rampa, não o alvo, e piscaria conforme a velocidade do headless. As
// janelas usadas, com o fim da rampa entre parênteses:
//   t≈54 → 16 (a margem; a sonda chega aqui depois da trava, que para em 54)   t=60 → 32 (rampa fecha em ~57)
//   t=66 → 44 (fecha em ~65)                  t=74 → 54 (fecha em ~69,25)
//   t=84 → 16 (a reabertura fecha em ~83,75)
// ⚠️ +5 s DESDE 01/12 (a nuvem de drones nova da F4 em t17): os eventos andaram 55 → 60, 63,5 → 68,5 e 68 → 73, e
// as janelas abaixo andaram junto — as mesmas folgas depois do fim de cada rampa.
const e60 = await espessuraEm(65);
const e66 = await espessuraEm(71);
console.log('espessura', JSON.stringify([e50, e60, e66]));
// ⚠️ O ASSERT MAIS IMPORTANTE DOS CINCO, e é o que reprova a volta do desenho antigo: em t=50 a
// fase já passou pelo vão mais estreito dela (76px, t=43) e a BORDA CONTINUA FINA. Até 10/09 aqui
// havia 36px. O aperto do miolo é do VÃO; a parede só fecha no duto.
ok(e50 && e50.e === 16, `no aperto (t=${e50 && e50.t}s): a borda ainda margeia (${e50 && e50.e}px, esperado 16)`);
ok(e60 && e60.e === 32, `t=65s: a parede ganha corpo (${e60 && e60.e}px, esperado 32)`);
ok(e66 && e66.e === 44, `t=71s: não é mais câmara (${e66 && e66.e}px, esperado 44)`);

// ─── A MORDIDA: a parede do duto cobra o encosto, e SÓ o duto ───
//
// ⚠️ Sonda a `morde` DIRETO, com caixas fabricadas — não espera a nave bater. A sonda voa blindada
// (`invulnerableUntil` no máximo) justamente para poder medir a fase inteira; esperar uma colisão
// real aqui seria trocar um assert determinístico por um sorteio.
const caixas = () => page.evaluate(() => {
  const s = window.__game.scene.getScenes(true)[0];
  s.lives = 99;
  s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
  const m = s.moldura;
  const x = Math.round(s.ship.x);
  const chao = m.superficieChaoEm(x);
  const teto = m.superficieTetoEm(x);
  const vao = m.vaoEm(x);
  return {
    t: Math.round((s.elapsed ?? 0) * 10) / 10,
    duto: m.duto,
    chao,
    teto,
    // ENTERRADA no chão: 10px abaixo da superfície, bem além da mordida de 3px.
    dentroChao: m.morde(x - 10, x + 10, chao - 6, chao + 10),
    // ENTERRADA no teto, o espelho da de cima.
    dentroTeto: m.morde(x - 10, x + 10, teto - 10, teto + 6),
    // NO MEIO DO VÃO: é aqui que o jogo acontece, e a parede não pode encostar nele NUNCA.
    noVao: m.morde(x - 10, x + 10, vao - 8, vao + 8),
    // O RASPÃO de 1px, que a mordida de 3px tem de perdoar.
    raspao: m.morde(x - 10, x + 10, chao - 20, chao + 1),
  };
});

const antes = await caixas();
console.log('mordida  ', JSON.stringify(antes));
ok(antes.duto === false, `t=${antes.t}s: antes do duto a parede NÃO é letal (duto=${antes.duto})`);
ok(
  antes.dentroChao === false && antes.dentroTeto === false,
  `t=${antes.t}s: antes do duto a parede é atravessável — é cenário (chão=${antes.dentroChao}, teto=${antes.dentroTeto})`,
);
const fioAntes = await page.evaluate(() => {
  const s = window.__game.scene.getScenes(true)[0];
  return s.children.list.filter((o) => (o.name === 'fioChao' || o.name === 'fioTeto') && o.visible).length;
});
// ⚠️ Parede acesa fora do duto seria pior que a mordida sem aviso: prometeria perigo onde não há,
// e o jogador que aprendesse a desviar dela desaprenderia a regra no instante em que ela vale.
ok(fioAntes === 0, `t=${antes.t}s: o fio está APAGADO fora do duto (${fioAntes} acesos)`);

const e74 = await espessuraEm(79);
const duto = await caixas();
console.log('espessura', JSON.stringify(e74));
console.log('mordida  ', JSON.stringify(duto));
ok(e74 && e74.e === 54, `t=79s: o duto — a faixa cheia (${e74 && e74.e}px, esperado 54)`);
ok(duto.duto === true, `t=${duto.t}s: no duto a parede é letal (duto=${duto.duto})`);
ok(
  duto.dentroChao === true && duto.dentroTeto === true,
  `t=${duto.t}s: a parede do duto MORDE nos dois lados (chão=${duto.dentroChao}, teto=${duto.dentroTeto})`,
);
// ⚠️ O ASSERT QUE PROTEGE A FASE DE FICAR IMPOSSÍVEL. A trava dos 8px garante que a superfície
// nunca entra no corredor; se este ficar vermelho, a parede letal invadiu o vão e a fase virou
// roubo — e nenhum outro assert desta sonda pegaria isso, porque todos os outros medem a parede,
// não o espaço jogável dentro dela.
ok(duto.noVao === false, `t=${duto.t}s: a mordida NÃO alcança o meio do vão (noVao=${duto.noVao})`);
// ⚠️ Sem este, `MORDIDA` poderia cair para 0 e a sonda continuaria verde: o assert `dentroChao`
// passa com qualquer folga, porque ele enterra a caixa 10px. Este é o único que mede a folga.
ok(duto.raspao === false, `t=${duto.t}s: o raspão de 1px é perdoado (a mordida é de 3px) (raspao=${duto.raspao})`);

// ⚠️ O QUE MATA É O QUE DESENHA, e este assert é o motivo de a mordida não ser um corpo físico. A
// superfície que a `morde` consulta tem de ser a MESMA que posiciona o sprite da faixa na tela —
// se as duas divergirem, a parede mata onde não está desenhada, que é a definição de morte
// invisível. É a lição do `679f7f3` (a mesa com a textura de erro) aplicada à parede.
const desenho = await page.evaluate(() => {
  const s = window.__game.scene.getScenes(true)[0];
  const m = s.moldura;
  const segs = s.children.list.filter((o) => o.name === 'faixaChao');
  const fora = [];
  for (const seg of segs) {
    // O centro do segmento: longe das fronteiras de placa, onde `placaEm` pode discordar em 1px.
    const x = Math.round(seg.x + 64);
    if (x < 0 || x > 384) continue;
    const medido = m.superficieChaoEm(x);
    if (medido !== seg.y) fora.push({ x, sprite: seg.y, medido });
  }
  // O FIO: a linha acesa na superfície. Só existe quando a parede morde, e tem de cair EXATAMENTE
  // na linha que cobra — luz meio pixel fora da hitbox ensina a coisa errada.
  const fios = s.children.list.filter((o) => o.name === 'fioChao' || o.name === 'fioTeto');
  const acesos = fios.filter((f) => f.visible);
  const desalinhados = acesos.filter((f) => {
    const x = Math.round(f.x + 64);
    if (x < 0 || x > 384) return false;
    const alvo = f.name === 'fioChao' ? m.superficieChaoEm(x) : m.superficieTetoEm(x) - 2;
    return f.y !== alvo;
  }).length;
  // O DEGRAU: o pedaço VERTICAL do fio, na emenda. Ele tem de ENCOSTAR nos dois fios horizontais
  // que liga — um conector que não alcança devolve a costura que ele veio tapar, só mais fina.
  const degraus = s.children.list.filter((o) => o.name === 'degrauChao' || o.name === 'degrauTeto');
  const frestas = [];
  for (const d of degraus.filter((o) => o.visible)) {
    // Ele liga a placa do x dele com a de +2px à direita (a emenda fica nos últimos 2px).
    const xEsq = Math.round(d.x) - 1, xDir = Math.round(d.x) + 3;
    if (xEsq < 0 || xDir > 384) continue;
    const chao = d.name === 'degrauChao';
    const a = chao ? m.superficieChaoEm(xEsq) : m.superficieTetoEm(xEsq) - 2;
    const b = chao ? m.superficieChaoEm(xDir) : m.superficieTetoEm(xDir) - 2;
    const topo = Math.round(d.y), base = Math.round(d.y + d.height);
    if (topo > Math.min(a, b) || base < Math.max(a, b) + 2) frestas.push({ x: Math.round(d.x), topo, base, a, b });
  }
  return {
    segmentos: segs.length,
    fora,
    // ⚠️ A PLACA MAIS À DIREITA, NÃO A PRIMEIRA (14/09): o tint passou a ser da PLACA e acende em
    // três placas a partir da direita (ver `Moldura.LETAL_PLACAS`), então a da esquerda ainda pode
    // estar no meio da rampa. Quem cobra que a parede avisa no quadro certo é o assert do FIO.
    tint: segs.length ? [...segs].sort((x, y) => y.x - x.x)[0].tintTopLeft : null,
    fios: fios.length,
    acesos: acesos.length,
    desalinhados,
    degraus: degraus.length,
    degrausAcesos: degraus.filter((o) => o.visible).length,
    frestas,
  };
});
console.log('desenho  ', JSON.stringify(desenho));
ok(desenho.segmentos > 0, `há segmentos de faixa na tela para conferir (${desenho.segmentos})`);
ok(
  desenho.fora.length === 0,
  `a superfície que MORDE é a mesma que DESENHA (${desenho.fora.length} divergências: ${JSON.stringify(desenho.fora)})`,
);
// O TELÉGRAFO. Sem ele a mordida é sonegação — a mesma lei que faz a fase abrir com corredor largo
// para o jogador descobrir que o teto mata antes de o vão apertar.
//
// ⚠️ O ASSERT QUE VALE É O DO FIO, NÃO O DO TINT. O tint foi a primeira tentativa e ele NÃO LÊ:
// medido em t=74, o delta de luminância entre inerte e letal deu −1,5 (tint no Phaser é
// multiplicativo, e a faixa é quase preta na banda que importa). O tint fica porque esquenta o que
// tem luz; quem anuncia a parede é a linha acesa.
ok(
  desenho.tint === 0xff8a6a,
  `a faixa esquenta ao morder (tint=0x${(desenho.tint ?? 0).toString(16)}, esperado 0xff8a6a)`,
);
ok(
  desenho.acesos === desenho.fios && desenho.fios > 0,
  `o FIO está ACESO nos dois lados enquanto a parede morde (${desenho.acesos}/${desenho.fios})`,
);
// ⚠️ A luz tem de cair na MESMA linha que cobra o encosto. Um fio deslocado ensinaria o jogador a
// mirar numa borda que não é a que mata — pior que não ter telégrafo nenhum.
ok(
  desenho.desalinhados === 0,
  `o fio cai EXATAMENTE na linha que morde (${desenho.desalinhados} desalinhados)`,
);
// ⚠️ O DEGRAU, e ele existe por uma FOTO, não por uma teoria. Dois fios de 128px em alturas
// diferentes com um vazio entre eles leem como dois pedaços mal colados: *"existe um degrau onde
// as continuações dos assets se encaixam, causando um gap reto na colagem"*. O conector vertical
// fecha o contorno — e como o fio é o telégrafo da parede que MATA, um vazio nele também era
// borda letal sem aviso, bem na emenda onde o jogador raspa.
ok(
  desenho.frestas.length === 0,
  `⭐ o degrau ENCOSTA nos dois fios que liga, sem fresta (${desenho.frestas.length}: ${JSON.stringify(desenho.frestas)})`,
);

// ─── A PAREDE COLA NO CORREDOR: é isto que faz o duto ser um DUTO ───
//
// ⚠️ ESTE BLOCO EXISTE POR UMA MEDIÇÃO, não por precaução. Em 09/09 a superfície do duto saía da
// espessura com a trava como TETO (`max`/`min`), e o resultado medido foi: parede de teto com
// **16,6px de média** onde o roteiro pedia 54, e **127px de banda aberta** para um corredor de 84.
// Os 43px sobrando não eram nem corredor nem parede — e era exatamente isso que fazia o duto ler
// como "passagem estreita" em vez de duto. Se estes asserts caírem, o defeito voltou.
// ⚠️ A TROCA DE PELE LEVA ~5,6 s (medido 01/12): a borda C só vale para as placas que nascem depois do cenário do
// duto (t73), e as da câmara B que já estavam na tela — e as geradas à frente da boca — saem rolando. A sonda lia
// isto 6 s depois da troca, no fio da navalha, e a meia-mistura "B+C" piscava. Espera POR ESTADO: toda peça e saia
// na tela já é da câmara C (teto t=90, ainda dentro do duto, que vai até 111) — se a B ficar, os asserts reprovam.
for (let i = 0; i < 300; i++) {
  const pronto = await page.evaluate(() => {
    const s = window.__game.scene.getScenes(true)[0];
    s.lives = 99;
    s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
    const pecas = s.children.list.filter((o) => ['faixaChao', 'saiaChao', 'saiaTeto'].includes(o.name));
    return s.elapsed >= 90 || (pecas.length > 0 && pecas.every((o) => /^f4FaixaC/.test(o.texture.key)));
  });
  if (pronto) break;
  await page.waitForTimeout(150);
}
const colada = await page.evaluate(() => {
  const s = window.__game.scene.getScenes(true)[0];
  s.lives = 99; s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
  const m = s.moldura;
  const gap = s.corredorGap;
  const bandas = [];
  const folgas = [];
  for (const x of [64, 192, 320]) {
    const c = m.superficieChaoEm(x), t = m.superficieTetoEm(x), v = m.vaoEm(x);
    bandas.push(c - t);
    folgas.push(c - (v + gap / 2), (v - gap / 2) - t);
  }
  // A peça vai de 64px (A, B e D) a 80px (C, a faixa grossa do duto); onde a parede passa disso,
  // quem continua até a borda é a SAIA.
  //
  // ⚠️ A ALTURA SAI DO PRÓPRIO SEGMENTO (`displayHeight`), nunca de um literal — e é esta linha que
  // faz o bloco inteiro valer no M4. Com o 64 cravado aqui a sonda reprovaria a saia CERTA da
  // câmara C por 16px, e alguém acabaria "consertando" o motor para agradar a sonda.
  const saias = s.children.list.filter((o) => o.name === 'saiaChao' || o.name === 'saiaTeto');
  const buracos = [];
  const desalinhadas = [];
  for (const seg of s.children.list.filter((o) => o.name === 'faixaChao')) {
    const x = Math.round(seg.x + 64);
    if (x < 0 || x > 384) continue;
    const fim = seg.y + seg.displayHeight;      // onde a peça do chão termina
    const e = saias.find((o) => o.name === 'saiaChao' && Math.abs(o.x - seg.x) < 1);
    if (fim < 216 && (!e || !e.visible || e.y > fim || e.y + e.displayHeight < 216)) buracos.push({ x, fim });
    // ⚠️ A EMENDA TEM DE SER EXATA, e é um assert separado do buraco de propósito: uma saia 1px
    // deslocada NÃO deixa fresta (ela é 64px, sobra de resto) e passaria batida no teste acima —
    // mas desenha uma costura visível, que é o defeito que ela veio consertar.
    if (e && Math.round(e.y) !== Math.round(fim)) desalinhadas.push({ x, saia: Math.round(e.y), peca: Math.round(fim) });
  }
  // ⚠️ A SAIA ACENDE ONDE A PEÇA NÃO ALCANÇA A BORDA DA TELA, e só ali (14/09). Ela seguia o `duto`
  // global e sumia no quadro do t=106 com a parede colada ainda na tela — o "sem acabamento" dele.
  // Aqui se cobra, dos DOIS lados, que cada saia está acesa exatamente quando a peça dela precisa.
  const erradas = [];
  for (const lado of ['Chao', 'Teto']) {
    for (const seg of s.children.list.filter((o) => o.name === `faixa${lado}`)) {
      const e = saias.find((o) => o.name === `saia${lado}` && Math.abs(o.x - seg.x) < 1);
      const precisa = lado === 'Chao' ? seg.y + seg.displayHeight < 216 : seg.y - seg.displayHeight > 0;
      if (!e || e.visible !== precisa) erradas.push({ lado, x: Math.round(seg.x), precisa, acesa: e?.visible });
    }
  }
  return {
    gap, bandas, folgas, buracos, desalinhadas, erradas,
    saias: saias.length,
    acesas: saias.filter((o) => o.visible).length,
    // A saia é ARTE CONTINUADA, não cor lisa: se ela cair na textura de erro, ou ficar numa
    // câmara diferente da peça, o rodapé volta a ser um campo estranho no meio da parede.
    texturas: [...new Set(saias.map((o) => o.texture.key))],
    espelhos: [...new Set(saias.map((o) => `${o.name}:${o.flipY}`))].sort(),
  };
});
console.log('colada   ', JSON.stringify(colada));
// A banda aberta é o vão MAIS as duas folgas da trava, e nada além disso. Antes: 127 para gap 84.
const esperado = colada.gap + 2 * 8;
ok(
  colada.bandas.every((b) => b === esperado),
  `a banda aberta do duto é o vão + as duas folgas, EXATO (${colada.bandas} contra ${esperado} = ${colada.gap}+8+8)`,
);
// ⚠️ E a folga continua sendo 8 dos dois lados — colar a parede APERTA contra o corredor, nunca
// dentro dele. Se este cair, a parede letal invadiu o vão e a fase virou roubo.
ok(
  colada.folgas.every((f) => f === 8),
  `a folga da trava continua exata dos dois lados (${colada.folgas})`,
);
// ⚠️ A SAIA. A peça tem 64px e no duto a parede passa disso — sem ela apareceria uma tira de FUNDO
// no rodapé e no topo, ou seja, um buraco no meio da parede que acabou de virar letal.
//
// ⚠️ E ELA ERA UM RETÂNGULO DE COR LISA ATÉ 13/09. A cor era medida da última linha da peça, então
// a emenda fechava e todos estes asserts ficavam verdes — mas eram 19px de campo CHAPADO cruzando
// o rodapé, e ele pegou jogando: *"uma parte cinza que não tem nada"*. É a lei desta fatia pela
// quinta vez: **assert verde não julga composição.** Os três asserts abaixo cobram o que dá para
// cobrar (acesa, emendada no pixel, e da mesma câmara); quem julga o resto é a captura.
ok(
  // ⚠️ SEM EXIGIR `acesas > 0`: quantas saias a tela precisa depende do sorteio do corredor (numa
  // rodada de 14/09 foram 0 de 8, e nenhuma errada). O que se cobra é que nenhuma mente.
  colada.saias > 0 && colada.erradas.length === 0,
  `a saia acende exatamente onde a peça não alcança a borda, nos dois lados (${colada.acesas}/${colada.saias} acesas, erradas: ${JSON.stringify(colada.erradas)})`,
);
ok(
  colada.desalinhadas.length === 0,
  `⭐ a saia emenda na peça no PIXEL, sem costura (${colada.desalinhadas.length} tortas: ${JSON.stringify(colada.desalinhadas)})`,
);
ok(
  colada.texturas.length === 1 && /^f4Faixa[A-D]\d*$/.test(colada.texturas[0]),
  `⭐ a saia é a ARTE da mesma câmara, não cor lisa nem textura de erro (${JSON.stringify(colada.texturas)})`,
);
// O espelho é o que faz a emenda sumir sem casar pixel nenhum: a saia do chão é virada, a do teto
// não — o oposto exato da peça que cada uma continua.
ok(
  colada.espelhos.join() === 'saiaChao:true,saiaTeto:false',
  `a saia é ESPELHADA em cada lado (${JSON.stringify(colada.espelhos)})`,
);
ok(
  colada.buracos.length === 0,
  `a parede vai da superfície até a borda da tela, sem fresta (${colada.buracos.length} buracos: ${JSON.stringify(colada.buracos)})`,
);

// ─── A CÂMARA C VESTE A PRÓPRIA PELE, E O TRAÇO ACESO CONTINUA NA SUPERFÍCIE ───
//
// ⚠️ ESTE BLOCO É O PEDIDO DELE DE 20/09 VIRADO EM ASSERT: *"troque a arte da borda, mas deixe o
// acabamento da linha de moldura"*. No duto esse acabamento é o FIO — a linha acesa na superfície
// que MORDE —, e ele é posicionado pela mesma `superficieChao` da placa, não pela arte. Ou seja: a
// altura da peça é justamente a única coisa de que o fio não depende, e é exatamente por isso que
// a troca de 64 para 80 tem de ser medida com os dois no mesmo instante. Se um dia alguém
// posicionar o fio a partir do rodapé da peça, é aqui que isso aparece.
//
// ⚠️ E O PRIMEIRO ASSERT É O ÚNICO LUGAR DA SONDA QUE VÊ A CÂMARA C. Os asserts de textura lá de
// cima medem a fase em t≈32 — a doca —, então até o M4 nada aqui olhava para o duto vestido.
const peleC = await page.evaluate(() => {
  const s = window.__game.scene.getScenes(true)[0];
  const segs = s.children.list.filter((o) => o.name === 'faixaChao');
  const fios = s.children.list.filter((o) => o.name === 'fioChao');
  const desvios = [];
  for (const seg of segs) {
    const fio = fios.find((o) => Math.abs(o.x - seg.x) < 1);
    if (fio && fio.visible) desvios.push(Math.round(fio.y - seg.y));
  }
  return {
    texturas: [...new Set(segs.map((o) => o.texture.key))].sort(),
    dims: [...new Set(segs.map((o) => `${o.width}x${o.height}`))],
    acesos: fios.filter((o) => o.visible).length,
    desvios,
  };
});
console.log('peleC    ', JSON.stringify(peleC));
ok(
  peleC.texturas.length > 0 && peleC.texturas.every((k) => /^f4FaixaCd*$/.test(k)),
  `⭐ no duto a borda é a arte da CÂMARA C, e não mais a herdada da garganta (${JSON.stringify(peleC.texturas)})`,
);
ok(
  peleC.dims.length === 1 && peleC.dims[0] === '128x80',
  `a faixa grossa entrou INTEIRA — 128×80, sem crop e sem escala (${JSON.stringify(peleC.dims)})`,
);
ok(
  peleC.acesos > 0 && peleC.desvios.every((d) => d === 0),
  `⭐ o acabamento aceso continua EXATAMENTE na superfície depois da troca de arte (${peleC.acesos} fios, desvios=${JSON.stringify(peleC.desvios)})`,
);

// ─── AS PORTAS: o duto deixa de ser uma passagem estreita ───
//
// ⚠️ A PORTA TEM DE TAPAR O VÃO INTEIRO. Uma comporta desalinhada com o corredor deixa passagem
// por cima ou por baixo, e porta que dá para contornar não é porta — o jogador aprenderia a
// ignorar o núcleo aceso, que é a única coisa que a peça existe para ensinar.
const porta = await (async () => {
  for (let i = 0; i < 900; i++) {
    const r = await page.evaluate(() => {
      const s = window.__game.scene.getScenes(true)[0];
      if (!s || s.scene.key !== 'Game') return null;
      s.lives = 99; s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
      if (s.golfinho) s.matarGolfinho(); // a arena segura o relógio; esta sonda mede a MOLDURA
      const p = s.terrain.props.getChildren().find((o) => o.active && o.getData('kind') === 'porta');
      if (!p) return { achou: false, t: Math.round((s.elapsed ?? 0) * 10) / 10 };
      const m = s.moldura;
      const x = Math.round(p.x);
      const vao = m.vaoEm(Math.max(0, Math.min(383, x)));
      const gap = s.corredorGap;
      return {
        achou: true,
        t: Math.round((s.elapsed ?? 0) * 10) / 10,
        hp: p.getData('hp'),
        tex: p.texture.key,
        anim: p.anims?.currentAnim?.key ?? null,
        dims: `${Math.round(p.displayWidth)}x${Math.round(p.displayHeight)}`,
        escala: p.scaleX,
        // ⚠️ A PROFUNDIDADE, e ela virou assert em 20/09 depois do teste jogado dele: *"as pontas
        // de cima e de baixo da porta precisam estar atrás do layer da borda"*. A peça tem 112px
        // contra um vão de 84 a 68, então ela SEMPRE invade a parede — a pergunta nunca foi se
        // invade, é se a invasão aparece. À frente da faixa (−0,6) a porta lê como colada NA
        // FRENTE do duto; atrás dela, lê como encaixada DENTRO da abertura.
        depth: p.depth,
        faixaDepth: (s.children.list.find((o) => o.name === 'faixaChao') ?? {}).depth ?? null,
        // as bordas da peça contra as bordas do corredor, na coluna dela
        sobraCima: Math.round(vao - gap / 2 - (p.y - p.displayHeight / 2)),
        sobraBaixo: Math.round(p.y + p.displayHeight / 2 - (vao + gap / 2)),
      };
    });
    if (r && r.achou) return r;
    await page.waitForTimeout(100);
  }
  return null;
})();
console.log('porta    ', JSON.stringify(porta));
ok(porta !== null, 'a porta do duto nasce');
if (porta) {
  // ⚠️ DUAS CHAVES VÁLIDAS DESDE 20/09, e não é frouxidão: com a arte final a porta passou a
  // RESPIRAR (`porta-nucleo`), e um sprite tocando animação reporta a textura da FOLHA, não a
  // estática. O que este assert sempre cobrou continua cobrado — que a peça não caiu na textura de
  // erro do motor (`__MISSING`, 32×32), que apareceria como um selo minúsculo no meio do vão sem
  // nenhuma sonda reclamar.
  ok(
    porta.tex === 'porta' || porta.tex === 'portaNucleoSheet',
    `a porta não usa a textura de erro — carrega a arte dela (${porta.tex})`,
  );
  // ⚠️ E A RESPIRAÇÃO É COBRADA, não torcida. O `TerrainSystem` só toca a anim se ela EXISTIR no
  // registro (`anims.exists`), e o registro roda na BootScene, muito antes de a porta nascer — se
  // alguém mover isso para dentro de uma entidade, a anim simplesmente não toca, sem erro nenhum
  // na tela. Uma porta parada lê como parede, que é o contrário do que a peça existe para dizer.
  ok(porta.anim === 'porta-nucleo', `a porta RESPIRA — a fenda pulsa (anim=${porta.anim})`);
  ok(porta.escala === 1, `a porta entra em escala 1, nunca esticada (${porta.escala})`);
  ok(porta.dims === '64x112', `as dimensões batem com a arte — 64×112 (${porta.dims})`);
  ok(porta.hp === 6 || porta.hp === 8 || porta.hp === 10, `o HP vem do ROTEIRO, porta a porta (hp=${porta.hp})`);
  ok(
    porta.faixaDepth !== null && porta.depth < porta.faixaDepth,
    `⭐ as pontas da porta ficam ATRÁS da borda (porta ${porta.depth} < faixa ${porta.faixaDepth})`,
  );
  // ⚠️ OS DOIS ASSERTS QUE IMPORTAM. A peça de 112px contra um vão de 84, 76 ou 68 tem de sobrar
  // dos DOIS lados. Sobra negativa = fresta = porta contornável.
  ok(
    porta.sobraCima >= 0 && porta.sobraBaixo >= 0,
    `a porta TAPA o vão inteiro, sem fresta (sobra ${porta.sobraCima}px em cima, ${porta.sobraBaixo}px embaixo)`,
  );
}

// ⚠️ A NAVE PARADA NO DUTO É ATINGIDA POR TUDO, e isso quase me fez dar um assert falso como
// prova. A primeira versão do teste da lasca passou (50 → 50); ao acrescentar o discriminador da
// porta viva, o MESMO teste começou a falhar (50 → 49) — não porque a lasca cobrasse, mas porque
// a nave parada no meio do duto leva de onda, de bala e de parede. Medir "a lasca cobra vida?" com
// o duto inteiro ligado é medir o duto.
//
// Este ajudante desliga o resto: varre inimigos e balas a cada quadro, e devolve junto a leitura
// da MORDIDA da parede na caixa da nave — se a parede estiver mordendo, o número não vale e o
// assert diz isso em vez de mentir.
const encostaNaPorta = async (quadros = 8) => {
  const inicio = await page.evaluate(() => {
    const s = window.__game.scene.getScenes(true)[0];
    const p = s.terrain.props.getChildren().find((o) => o.active && o.getData('kind') === 'porta');
    if (!p) return null;
    s.lives = 50;
    s.invulnerableUntil = 0;
    s.ship.x = p.x; s.ship.y = p.y;
    return { vidas: 50, x: Math.round(p.x), tex: p.texture.key };
  });
  if (!inicio) return null;
  let mordeu = false;
  for (let i = 0; i < quadros; i++) {
    await page.waitForTimeout(50);
    const r = await page.evaluate(() => {
      const s = window.__game.scene.getScenes(true)[0];
      for (const e of s.enemies.enemies.getChildren()) e.destroy();
      for (const b of s.enemies.enemyBullets.getChildren()) if (b.active) s.enemies.release(b);
      const p = s.terrain.props.getChildren().find((o) => o.active && o.getData('kind') === 'porta');
      if (p) { s.ship.x = p.x; s.ship.y = p.y; }
      const n = s.ship;
      return s.moldura.morde(n.x - n.displayWidth / 2, n.x + n.displayWidth / 2, n.y - n.displayHeight / 2, n.y + n.displayHeight / 2);
    });
    if (r) mordeu = true;
  }
  const fim = await page.evaluate(() => {
    const s = window.__game.scene.getScenes(true)[0];
    const v = s.lives;
    s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
    s.lives = 99;
    return v;
  });
  return { ...inicio, vidasDepois: fim, mordeu };
};

// ─── O DISCRIMINADOR: a porta VIVA cobra vida ───
//
// ⚠️ SEM ESTE, O ASSERT DA LASCA NÃO VALE NADA. Lá embaixo se prova que a nave atravessa a lasca
// sem tomar dano — mas "não tomou dano" também é o resultado de um overlap que nunca dispara, de
// uma nave posta no lugar errado, ou de uma blindagem que ficou ligada. O par é que faz sentido:
// a MESMA nave, no MESMO lugar, contra a porta viva TEM de perder vida. Um tira a ambiguidade do
// outro.
const cobra = await (async () => {
  for (let i = 0; i < 900; i++) {
    const r = await page.evaluate(() => {
      const s = window.__game.scene.getScenes(true)[0];
      if (!s || s.scene.key !== 'Game') return null;
      s.lives = 99; s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
      const p = s.terrain.props.getChildren().find((o) => o.active && o.getData('kind') === 'porta');
      return p && p.x > 40 && p.x < 340 ? true : false;
    });
    if (r) break;
    await page.waitForTimeout(100);
  }
  return await encostaNaPorta();
})();
console.log('cobra    ', JSON.stringify(cobra));
ok(cobra !== null, 'a sonda alcançou uma porta viva na tela');
if (cobra) {
  ok(cobra.mordeu === false, `o teste é limpo: a PAREDE não estava mordendo a nave (mordeu=${cobra.mordeu})`);
  ok(
    cobra.vidasDepois < cobra.vidas,
    `⭐ a porta VIVA COBRA vida — é o par do assert da lasca lá embaixo (${cobra.vidas} → ${cobra.vidasDepois} vidas)`,
  );
}

// ─── A MORTE DA PORTA, EM DOIS TEMPOS: a luz apaga, a peça PARTE, e só então estoura ───
//
// ⚠️ ESTE BLOCO É O PEDIDO DELE DE 20/09 VIRADO EM ASSERT: *"a porta vai precisar partir ao
// meio… sobrando apenas uma lasca de cima e de baixo… assim a nave consegue passar e dá a
// sensação que explodimos uma porta mesmo"*. E o que ele cobra de verdade não é a arte — é que a
// FÍSICA concorde com ela: a lasca deixa passagem aberta, então ela não pode mais cobrar vida.
//
// ⚠️ MATA A PORTA PELO DADO, e não com tiro real. Esperar a bala acertar trocaria um assert
// determinístico por um sorteio (a sonda voa blindada e não sabe mirar) — é a mesma decisão do
// bloco da mordida, lá em cima.
const morte = await (async () => {
  const achar = () => page.evaluate(() => {
    const s = window.__game.scene.getScenes(true)[0];
    if (!s || s.scene.key !== 'Game') return null;
    s.lives = 99; s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
    const p = s.terrain.props.getChildren().find((o) => o.active && o.getData('kind') === 'porta');
    return p ? true : false;
  });
  for (let i = 0; i < 900; i++) { if (await achar()) break; await page.waitForTimeout(100); }

  const depois = await page.evaluate(() => {
    const s = window.__game.scene.getScenes(true)[0];
    const p = s.terrain.props.getChildren().find((o) => o.active && o.getData('kind') === 'porta');
    if (!p) return null;
    const antes = s.score;
    s.matarPorta(p);
    return {
      tex: p.texture.key,
      anim: p.anims?.isPlaying ?? false,
      // ⚠️ O CORPO CONTINUA LIGADO, e isto é uma correção de 20/09. A primeira versão desligava o
      // `body` para a lasca não cobrar vida — e o prop é movido por VELOCIDADE (`setVelocityX` no
      // `spawn`), então desligar o corpo congelava a lasca no lugar enquanto o mundo rolava por
      // baixo dela. Quem tira a mordida é o `inerte`, que os TRÊS overlaps de prop já consultam
      // pelo `TerrainSystem.solido`: ela para de matar, de segurar tiro e de cobrir bala, e
      // continua andando.
      corpo: p.body ? p.body.enable : null,
      inerte: p.getData('inerte') === true,
      x: Math.round(p.x),
      ativa: p.active,
      ganhou: s.score - antes,
      // A FRESTA DA LASCA, medida na textura instalada: quantas LINHAS do quadro estão
      // praticamente vazias no meio. É o que decide se a arte promete uma passagem que existe.
      fresta: (() => {
        const src = s.textures.get('portaLasca').getSourceImage();
        const c = document.createElement('canvas');
        c.width = src.width; c.height = src.height;
        const ctx = c.getContext('2d');
        ctx.drawImage(src, 0, 0);
        const d = ctx.getImageData(0, 0, c.width, c.height).data;
        const ocup = [];
        for (let y = 0; y < c.height; y++) {
          let n = 0;
          for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] >= 64) n++;
          ocup.push(n);
        }
        let melhor = 0, i = 0;
        while (i < ocup.length) {
          if (ocup[i] <= 2) { let j = i; while (j < ocup.length && ocup[j] <= 2) j++; melhor = Math.max(melhor, j - i); i = j; }
          else i++;
        }
        return melhor;
      })(),
    };
  });
  if (!depois) return null;
  // 150ms para o estouro, e uma folga para o relógio do Phaser fechar o quadro.
  await page.waitForTimeout(600);
  const fim = await page.evaluate(() => {
    const s = window.__game.scene.getScenes(true)[0];
    const p = s.terrain.props.getChildren().find((o) => o.active && o.getData('kind') === 'porta');
    return { sobrou: p ? 1 : 0, x: p ? Math.round(p.x) : null, tex: p ? p.texture.key : null };
  });
  return { ...depois, ...{ sobrou: fim.sobrou, xDepois: fim.x, texDepois: fim.tex } };
})();
console.log('morte    ', JSON.stringify(morte));
ok(morte !== null, 'a sonda alcançou uma porta viva para matar');
if (morte) {
  ok(morte.tex === 'portaLasca', `ao morrer a porta vira a LASCA (tex=${morte.tex})`);
  ok(morte.anim === false, `a respiração PARA — a fenda apagou (anims.isPlaying=${morte.anim})`);
  // ⚠️ OS DOIS ASSERTS QUE SEGURAM A LASCA ATRAVESSÁVEL, e eles são um PAR — separá-los é como o
  // defeito volta. `inerte` tira a mordida (os três overlaps de prop consultam o
  // `TerrainSystem.solido`), e o `body.enable` TEM de continuar verdadeiro: o prop anda por
  // velocidade, então desligar o corpo congelaria a lasca no lugar enquanto o mundo rola.
  ok(morte.inerte === true, `⭐ a lasca é INERTE — não mata, não segura tiro, não cobre bala (inerte=${morte.inerte})`);
  ok(morte.corpo === true, `⭐ e o corpo continua LIGADO — sem ele a lasca congelava no lugar (body.enable=${morte.corpo})`);
  ok(morte.ativa === true, `a lasca FICA na tela (ativa=${morte.ativa})`);
  ok(morte.ganhou === 200, `o ponto é dado na morte, não no estouro (+${morte.ganhou})`);
  // ⚠️ A NAVE TEM 17×6 DE CORPO E 31×15 DE SPRITE (`_medir-nave.mjs`). O piso de 20px não é o
  // corpo: é o DESENHO da nave mais folga — a arte tem de parecer atravessável, não só ser.
  ok(morte.fresta >= 20, `a lasca deixa passagem de verdade (fresta de ${morte.fresta}px, nave 31×15)`);
  // ⚠️ A LASCA NÃO SOME DEPOIS DO ESTOURO — pedido dele no teste jogado de 20/09: *"podemos deixar
  // o sprite lá e o jogador passa por dentro dela"*. Antes o prop era destruído junto com a
  // explosão, e o duto ficava sem memória nenhuma do que o jogador tinha acabado de abrir.
  ok(morte.sobrou === 1, `⭐ a lasca FICA depois do estouro — o jogador passa por dentro dela (${morte.sobrou} na tela)`);
  ok(morte.texDepois === 'portaLasca', `e continua sendo a lasca, não volta a ser porta (${morte.texDepois})`);
  // ⚠️ O ASSERT QUE PROVA O CORPO LIGADO. Uma lasca parada no meio da tela enquanto a parede rola
  // é o defeito exato que o `body.enable` acima previne, e "está ligado" não prova que ela ANDA.
  ok(
    morte.xDepois !== null && morte.xDepois < morte.x,
    `⭐ e ela ANDA com o mundo, não congela (x ${morte.x} → ${morte.xDepois})`,
  );
}

// ─── E A PROVA FINAL: a nave DENTRO da lasca não leva dano ───
//
// ⚠️ ESTE É O ASSERT QUE VALE PELO PEDIDO INTEIRO. *"O jogador passa por dentro dela"* é uma
// promessa de FÍSICA, e `inerte === true` é só o mecanismo — um refactor que troque o predicado
// dos overlaps deixaria a flag verde e a promessa quebrada.
//
// ⚠️ E ELE EXIGE TIRAR A BLINDAGEM. A sonda voa com `invulnerableUntil` no máximo para poder medir
// a fase inteira; com ela ligada, este teste passaria mesmo se a lasca matasse. A invulnerabilidade
// sai, a nave é posta em cima da lasca, e volta depois — medir dano com o escudo ligado é medir
// o escudo.
//
// ⚠️ UMA FOTO NÃO PROVA ISTO. Tentei capturar a nave atravessando e o controlador a puxou de volta
// no quadro seguinte; a imagem ficou sem a nave e sem prova. Comportamento se prova com um
// discriminador, não com uma foto bonita — a mesma lição da trava da mira, em 20/09.
const atravessa = await encostaNaPorta();
console.log('atravessa', JSON.stringify(atravessa));
ok(atravessa !== null, 'a sonda alcançou a lasca para atravessá-la');
if (atravessa) {
  ok(atravessa.tex === 'portaLasca', `o que a nave atravessa É a lasca (${atravessa.tex})`);
  ok(atravessa.mordeu === false, `o teste é limpo: a PAREDE não estava mordendo a nave (mordeu=${atravessa.mordeu})`);
  ok(
    atravessa.vidasDepois === atravessa.vidas,
    `⭐⭐ a nave ATRAVESSA a lasca sem levar dano — 8 quadros sobreposta, sem blindagem (${atravessa.vidas} → ${atravessa.vidasDepois} vidas)`,
  );
}

// ⚠️ NO DUTO NÃO NASCE MESA. Desde que a parede colou no corredor, uma mesa nasceria como uma
// protuberância de 8px invisível contra a parede — 8px de vão comido sem ninguém ver de onde.
const mesaNoDuto = await page.evaluate(() => {
  const s = window.__game.scene.getScenes(true)[0];
  s.lives = 99; s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
  return s.terrain.props.getChildren().filter((o) => o.active && o.getData('kind') === 'mesa').length;
});
ok(mesaNoDuto === 0, `no duto não nasce mesa — quem fecha o caminho são as portas (${mesaNoDuto} mesas)`);

// ─── A REABERTURA: a parede recua, e o chefão luta numa arena emoldurada ───
//
// ⚠️ A AMOSTRA SAIU DE t=112 PARA t=116,5 EM 21/09, e a razão é o ESFÍNCTER. A parede passou a
// SEGURAR em espessura 26 até t=114,5 porque a garganta tem 171px e, com espessura 16, o corredor
// mede 184 — ela ficava MENOR que o vão e abria até 14px de fresta (medido por varredura na
// `probe-f4-esfincter`). Comporta contornável não é comporta.
//
// ⚠️ O QUE O ASSERT COBRA NÃO MUDOU: a parede TEM de estar recuada quando o chefão nasce, senão
// ele luta dentro de um duto em vez de uma arena. Mudou só QUANDO, porque o chefão também mudou
// (t=113 → t=118). A rampa é 8px/s, então 26→16 leva 1,25s a partir de 114,5 e termina em ≈115,8.
// (01/12: +5 s — o recuo de 114,5 andou para 119,5 e o chefão de 118 para 123)
const eArena = await espessuraEm(121.5);
const arena = await caixas();
console.log('espessura', JSON.stringify(eArena));
console.log('mordida  ', JSON.stringify(arena));
ok(
  eArena && eArena.e <= 20,
  `t=121,5s: a parede recuou antes do chefão de t=123 (${eArena && eArena.e}px, esperado ~16)`,
);
ok(arena.duto === false, `t=${arena.t}s: a arena do núcleo não morde (duto=${arena.duto})`);

console.log(falhas === 0 ? '\n✔ A MOLDURA ESTÁ DE PÉ' : `\n✘ ${falhas} asserts falharam`);
await browser.close();
process.exit(falhas === 0 ? 0 : 1);
