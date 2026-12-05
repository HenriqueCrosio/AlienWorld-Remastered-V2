// O TETO DE DANO POR SEGUNDO nos chefões (spec 2026-11-29-teto-de-dano-e-bomba-design.md).
// Uso, da raiz: node --experimental-transform-types scripts/test-teto-dano.mjs
import { JanelaDeDano, TETO_DANO, tetoPorSegundo } from '../src/tetoDeDano.ts';

const falhas = [];
const conferir = (ok, msg, visto) => {
  console.log(`${ok ? 'OK  ' : 'FALHA'} ${msg}${ok ? '' : ` — visto: ${JSON.stringify(visto)}`}`);
  if (!ok) falhas.push(msg);
};
const perto = (a, b) => Math.abs(a - b) < 1e-9;

// ── os valores: o teto que SOBE (a escolha dele, 29/11) ──
conferir(TETO_DANO.janelaS === 3 && TETO_DANO.tiroBase === 4.5, 'a janela de 3 s e o tiro base 4,5/s', TETO_DANO);
const v = ['torre', 'capitania', 'serpente', 'guardiao', 'predador'].map(tetoPorSegundo);
// (01/12: the Guardian ×5 → ×4, his, with the robot in front — the Explosive on the boss made the real hand hug ×5)
conferir(JSON.stringify(v) === JSON.stringify([9, 13.5, 18, 18, 22.5]), 'Torre ×2 · Capitânia ×3 · Serpente ×4 · Guardião ×4 · Besta ×5 (em dano/s)', v);
conferir(tetoPorSegundo('golfinho') === null && tetoPorSegundo('qualquer') === null, 'o golfinho (e quem não é chefão) fica sem teto', tetoPorSegundo('golfinho'));

// ── a janela ──
const j = new JanelaDeDano(13.5); // a Capitânia: 40,5 por janela de 3 s
conferir(perto(j.orcamento, 40.5), 'a Capitânia cabe 40,5 por janela', j.orcamento);
let tirado = 0;
for (let i = 0; i < 40; i++) tirado += j.tiro(1.5, i * 10); // 60 de dano em 0,4 s (a mão muito forte)
conferir(perto(tirado, 40.5), 'a rajada de 60 em 0,4 s só tira 40,5 (o resto se perde)', tirado);
conferir(j.tiro(1, 500) === 0, 'com a janela cheia, o tiro seguinte não tira nada', j.tiro(1, 500));
conferir(j.tiro(1, 2999) === 0, 'ainda dentro dos 3 s, nada', null);
conferir(j.tiro(1, 3000) === 1, 'aos 3 s os primeiros golpes saem da janela e o tiro volta a caber', null);

// o tiro que cabe PELA METADE
const m = new JanelaDeDano(1, 3000); // orçamento 3
m.tiro(2.5, 0);
conferir(perto(m.tiro(2, 100), 0.5), 'o golpe que passa do teto entra só no que cabe', null);

// quem atira abaixo do teto nunca é cortado (a mão sem cartas: 4,5/s contra o teto da Torre, 9/s)
const fraca = new JanelaDeDano(9);
let perdido = 0;
for (let t = 0; t < 20000; t += 1000 / 4.5) perdido += 1 - fraca.tiro(1, t);
conferir(perto(perdido, 0), 'o tiro base (4,5/s) contra o menor teto (9/s) nunca é cortado', perdido);

// a média de longo prazo nunca passa do teto (a mão ×10 atirando 20 s sem parar)
const forte = new JanelaDeDano(13.5);
let total = 0;
for (let t = 0; t < 20000; t += 1000 / 45) total += forte.tiro(1, t);
conferir(total <= 13.5 * 20 + 40.5 + 1e-9 && total >= 13.5 * 20 - 1, 'a mão ×10 por 20 s tira ~13,5/s (o teto), não 45/s', { total, porSegundo: total / 20 });

// ── a BOMBA (A′): entra sempre inteira e OCUPA a janela ──
const b = new JanelaDeDano(13.5);
for (let i = 0; i < 40; i++) b.tiro(1.5, i * 10); // a janela cheia
conferir(b.bomba(12, 450) === 12, 'com a janela cheia, a bomba entra inteira (nunca é desperdiçada)', null);
conferir(perto(b.ocupado(450), 52.5), 'e ocupa a janela (40,5 + 12)', b.ocupado(450));
conferir(b.tiro(1, 460) === 0, 'o tiro logo depois da bomba é que é cortado (a bomba não fura o teto)', null);
// os tiros de 0…390 saem aos 3000…3390; a bomba (450) ainda ocupa 12 até 3450
conferir(perto(b.ocupado(3400), 12), 'aos 3,4 s só a bomba ainda ocupa a janela', b.ocupado(3400));
conferir(b.tiro(1, 3460) === 1 && perto(b.ocupado(3460), 1), 'aos 3 s da bomba, a janela esvazia e o tiro volta', b.ocupado(3460));
const torre = new JanelaDeDano(9); // orçamento 27
conferir(torre.bomba(12, 0) === 12 && torre.tiro(20, 10) === 15, 'a bomba ocupa: na Torre (27 por janela), depois dela só cabem 15', null);
const abaixo = new JanelaDeDano(13.5);
conferir(abaixo.bomba(12, 0) === 12 && abaixo.tiro(1, 100) === 1, 'quem está abaixo do teto ganha a bomba inteira e o tiro segue', null);

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO OK');
process.exit(falhas.length ? 1 : 0);
