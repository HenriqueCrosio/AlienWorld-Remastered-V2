// THE PLAYTEST READING (spec 2026-12-05-playtest-registro §6): the lines → the attempts → the tables and the marks.
//   node scripts/test-playtest-leitura.mjs
import { buracos, lerJsonl, marcas, montarLeitura, resumoDaTentativa, tentativas } from './_playtest/leitura.mjs';

const falhas = [];
const conferir = (ok, nome, info) => { console.log(`${ok ? 'OK  ' : 'FALHOU'} ${nome}${ok ? '' : ` → ${JSON.stringify(info)}`}`); if (!ok) falhas.push(nome); };

const fase = (o) => ({ fase: 'fase1', s: 10, acerto: 0.5, golpes: 0, vidas: 0, ameacasMedia: 5, ameacasPico: 9, respiroMax: 2, ...o });
const L = (o) => JSON.stringify(o);
const texto = [
  L({ n: 0, tipo: 'sessao', em: '2026-12-05T20:00:00.000Z', commit: 'abc1234', mudancas: false }),
  L({ n: 1, tipo: 'fase_inicio', em: '2026-12-05T20:00:01.000Z', t: 0, fase: 2, treino: false, atalho: false, mao: ['WPN_001'], vidas: 3 }),
  L({ n: 2, tipo: 'golpe', em: '2026-12-05T20:00:30.000Z', t: 29000, fase: 2, luta: false, ataque: null, causa: 'inimigo', quem: 'kamikaze', absorvido: false, vidas: 2 }),
  L({ n: 3, tipo: 'golpe', em: '2026-12-05T20:01:30.000Z', t: 89000, fase: 2, luta: true, ataque: 'furia', causa: 'tiro', quem: 'flak', absorvido: true, vidas: 2 }),
  L({ n: 4, tipo: 'chefe', fase: 2, comecou: true, terminou: false, fases: [fase({ respiroMax: 0.5 }), fase({ fase: 'furia', s: 1.2, respiroMax: 1.2 })], total: { porAtaque: { furia: 1 } } }),
  L({ n: 5, tipo: 'fase_fim', em: '2026-12-05T20:02:01.000Z', fase: 2, resultado: 'morreu', vidas: 0, pegas: 1, medidas: { dano: 400, dano_por_fonte: { tiro: 300, 'tiro (chefão)': 100 }, abates: { drone: 10 } } }),
  'isto não é json',
  L({ n: 6, tipo: 'fase_inicio', em: '2026-12-05T20:02:05.000Z', t: 0, fase: 2, mao: ['WPN_001'], vidas: 3 }),
  L({ n: 7, tipo: 'chefe', fase: 2, comecou: true, terminou: true, fases: [fase({ s: 8 }), fase({ fase: 'furia', s: 1.5, respiroMax: 1.5 })], total: { porAtaque: { furia: 2 } } }),
  L({ n: 8, tipo: 'fase_fim', em: '2026-12-05T20:03:05.000Z', fase: 2, resultado: 'venceu', vidas: 3, pegas: 3, medidas: { dano: 500, dano_por_fonte: { tiro: 500 }, abates: { drone: 12, batedor: 2 } } }),
  L({ n: 9, tipo: 'mesa', titulo: 'CONQUISTA · A CAPITÂNIA', rolagens: [['A', 'B', 'C'], ['D', 'E', 'F']], rerrolagens: 1, escolhida: 'E', estrelasAntes: 3, estrelasDepois: 2 }),
].join('\n');

const { linhas, quebradas } = lerJsonl(texto);
conferir(linhas.length === 10 && quebradas === 1, 'as linhas lidas e a quebrada contada', { n: linhas.length, quebradas });
conferir(linhas.every((l, i) => l.n === i), 'ordenadas por n');
conferir(JSON.stringify(buracos([{ n: 0 }, { n: 2 }, { n: 3 }])) === '[1]' && buracos(linhas).length === 0, 'os buracos na numeração');

const lista = tentativas(linhas);
conferir(lista.length === 2, 'duas tentativas', lista.length);
const r1 = resumoDaTentativa(lista[0]);
conferir(r1.resultado === 'morreu' && r1.s === 120 && r1.vidasPerdidas === 1 && r1.casco === 1 && r1.pegas === 1, 'a 1ª: morreu em 120 s, 1 vida, 1 no casco', r1);
conferir(resumoDaTentativa(lista[1]).resultado === 'venceu', 'a 2ª: venceu');

const ms = marcas(lista).map((m) => `[${m.fonte}] ${m.texto}`);
conferir(ms.some((m) => m.startsWith('[spec 26/11 §6] F2 · fase1: sem respiro')), 'marca: a fase sem respiro', ms);
conferir(ms.includes('[spec 26/11 §6] F2 · furia: passou em 1,5 s'), 'marca: a fase que passa em menos de 2 s', ms);
conferir(!ms.some((m) => m.includes('passou em 1,2')), 'a fase em que a tentativa acabou não é marcada', ms);
conferir(ms.includes('[minha] F2: o ataque "furia" acertou em todas as 2 tentativas'), 'marca minha: o ataque de toda tentativa', ms);
conferir(ms.includes('[minha] F2: 1 de 1 vida(s) perdida(s) por inimigo:kamikaze'), 'marca minha: onde caíram as vidas', ms);

const md = montarLeitura([{ arquivo: '20-00-00.jsonl', linhas, quebradas }]);
conferir(md.includes('abc1234') && md.includes('1 linha(s) quebrada(s)'), 'a sessão no topo, com a linha quebrada', md.slice(0, 300));
conferir(md.includes('| 1 | F2 | morreu | 120 | 1 | 1 |'), 'a tabela das fases', md);
conferir(md.includes('| tiro | 800 | 89 % |'), 'o dano por fonte somado nas tentativas', md);
conferir(md.includes('A, B, C → D, E, F') && md.includes('## As marcas'), 'as mesas e as marcas', md);

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
