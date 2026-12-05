// THE PLAYTEST'S LINES (spec 2026-12-05-playtest-registro §4): the stage's end, the blow line, the table line.
//   node --experimental-transform-types scripts/test-playtest-linhas.mjs
import { MontadorDeMesa, linhaDeGolpe, resultadoDaFase } from '../src/dev/registro/linhas.ts';

const falhas = [];
const conferir = (ok, nome, info) => { console.log(`${ok ? 'OK  ' : 'FALHOU'} ${nome}${ok ? '' : ` → ${JSON.stringify(info)}`}`); if (!ok) falhas.push(nome); };

conferir(resultadoDaFase(true, 2) === 'venceu', 'over com vidas = venceu');
conferir(resultadoDaFase(true, 0) === 'morreu', 'over sem vidas = morreu');
conferir(resultadoDaFase(false, 3) === 'saiu', 'sem over = saiu');
conferir(resultadoDaFase(false, 0) === 'saiu', 'sem over, mesmo a 0 = saiu');

const fora = linhaDeGolpe({ t: 1234.6, fase: 2, ataque: null, causa: 'inimigo', quem: 'kamikaze', x: 50, y: 90, absorvido: false, vidas: 2 });
conferir(fora.tipo === 'golpe' && fora.luta === false && fora.t === 1235 && fora.quem === 'kamikaze', 'golpe na fase: luta false, t inteiro', fora);
const dentro = linhaDeGolpe({ t: 10, fase: 2, ataque: 'furia', causa: 'tiro', quem: 'flak', x: 1, y: 2, absorvido: true, vidas: 3 });
conferir(dentro.luta === true && dentro.ataque === 'furia' && dentro.absorvido === true, 'golpe no chefão: luta true, com o ataque', dentro);

const m = new MontadorDeMesa();
conferir(m.escolher('X', 0) === null, 'escolher sem mesa aberta: nada');
m.abrir('SUPRIMENTO ENCONTRADO', ['A', 'B', 'C'], ['Game'], 3, ['WPN_001']);
m.rerrolar(['D', 'E', 'F']);
const l = m.escolher('E', 2);
conferir(l?.tipo === 'mesa' && l.titulo === 'SUPRIMENTO ENCONTRADO', 'a linha da mesa', l);
conferir(JSON.stringify(l?.rolagens) === JSON.stringify([['A', 'B', 'C'], ['D', 'E', 'F']]) && l?.rerrolagens === 1, 'as duas rolagens, 1 rerrolagem', l?.rolagens);
conferir(l?.estrelasAntes === 3 && l?.estrelasDepois === 2, 'as estrelas antes e depois', [l?.estrelasAntes, l?.estrelasDepois]);
conferir(JSON.stringify(l?.maoDepois) === JSON.stringify(['WPN_001', 'E']) && JSON.stringify(l?.cenas) === '["Game"]', 'a mão depois e as cenas', l);
conferir(m.escolher('E', 2) === null, 'a mesa fecha uma vez só');
m.abrir('A', ['1', '2', '3'], [], 0, []);
m.abrir('B', ['4', '5', '6'], [], 0, []);
conferir(m.escolher('4', 0)?.titulo === 'B', 'uma mesa largada (o SAIR da pausa) é trocada pela próxima');

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
