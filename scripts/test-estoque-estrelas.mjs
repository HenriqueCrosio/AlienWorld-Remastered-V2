// THE STAR STOCK (spec 2026-11-29-draft-mesas-rerrolagem §4.3): kept across the campaign, the phase checkpoint, the
// one-time teaching. Usage, from the root:
// node --experimental-transform-types scripts/test-estoque-estrelas.mjs
import {
  definirEstoque, ensinarAgora, entrarNaFaseEstoque, estoque, gastarEstrela, guardarEstrela,
} from '../src/estoqueEstrelas.ts';

const falhas = [];
const igual = (a, b, msg) => {
  const ok = JSON.stringify(a) === JSON.stringify(b);
  console.log(`${ok ? 'OK  ' : 'FALHA'} ${msg}${ok ? '' : ` — veio ${JSON.stringify(a)}, esperado ${JSON.stringify(b)}`}`);
  if (!ok) falhas.push(msg);
};
const novoReg = () => {
  const m = new Map();
  return { get: (k) => m.get(k), set: (k, v) => m.set(k, v) };
};

const reg = novoReg();
igual(estoque(reg), 0, 'sem nada, o estoque é 0');
entrarNaFaseEstoque(reg, 1);
guardarEstrela(reg);
guardarEstrela(reg);
igual(estoque(reg), 2, 'duas estrelas na F1: 2');
entrarNaFaseEstoque(reg, 2);
guardarEstrela(reg);
guardarEstrela(reg);
guardarEstrela(reg);
igual(estoque(reg), 5, 'três na F2: 5');
igual(gastarEstrela(reg), true, 'gastar com estoque: sim');
igual(estoque(reg), 4, 'depois de gastar: 4');
entrarNaFaseEstoque(reg, 2);
igual(estoque(reg), 2, 'o retry da F2 devolve o estoque da ENTRADA (2)');
guardarEstrela(reg);
entrarNaFaseEstoque(reg, 3);
igual(estoque(reg), 3, 'a 1ª entrada na F3 grava o checkpoint dela (3)');
gastarEstrela(reg);
entrarNaFaseEstoque(reg, 3);
igual(estoque(reg), 3, 'o retry da F3: 3');

const vazio = novoReg();
entrarNaFaseEstoque(vazio, 1);
igual(gastarEstrela(vazio), false, 'gastar com 0: não');
igual(estoque(vazio), 0, 'e fica 0');
igual(ensinarAgora(vazio), false, 'sem estoque, não ensina');
guardarEstrela(vazio);
igual(ensinarAgora(vazio), true, 'a 1ª mesa com estoque ensina');
igual(ensinarAgora(vazio), false, 'a 2ª não');
entrarNaFaseEstoque(vazio, 1);
igual(estoque(vazio), 0, 'a F1 (jogada nova) zera o estoque');
guardarEstrela(vazio);
igual(ensinarAgora(vazio), true, 'e volta a ensinar na campanha nova');

const dev = novoReg();
entrarNaFaseEstoque(dev, 2);
definirEstoque(dev, 4, 2);
gastarEstrela(dev);
entrarNaFaseEstoque(dev, 2);
igual(estoque(dev), 4, '?estrelas=4 vale também no retry da fase');

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO OK');
process.exit(falhas.length ? 1 : 0);
