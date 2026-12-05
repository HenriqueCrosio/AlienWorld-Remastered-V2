// O CATÁLOGO bate com a spec (2026-10-01-catalogo-cartas-design.md §2, §3, §4.4, §5.1d). Uso, da raiz:
// node scripts/test-catalogo-cartas.mjs
import fs from 'fs';
import { CARTAS, ICONES_CARTAS } from '../src/data/catalogoCartas.ts';

const falhas = [];
const igual = (a, b, msg) => {
  const ok = JSON.stringify(a) === JSON.stringify(b);
  console.log(`${ok ? 'OK  ' : 'FALHA'} ${msg}${ok ? '' : ` — veio ${JSON.stringify(a)}, esperado ${JSON.stringify(b)}`}`);
  if (!ok) falhas.push(msg);
};

const ids = Object.keys(CARTAS);
const por = (r) => ids.filter((id) => CARTAS[id].raridade === r).length;
// 28/11 (etapa 4): 24 → 20 — saíram o Míssil, o Flare, os Propulsores e o Em Cadeia (entrou na Combustão).
igual(ids.length, 20, '20 cartas');
// 27/11 (o rebalanceamento, a raridade por importância — o §8 do documento dele + a análise de 21/11): Míssil e Flare
// → comum; Casco → incomum; Vida Extra → incomum; Drone → incomum; Tiro Pesado → épica (a épica sem requisito).
// Era 5·8·7·4. 28/11: 3·9·5·3 (os cortes: Míssil, Flare e Propulsores eram comuns; o Em Cadeia, épica).
igual([por('comum'), por('incomum'), por('rara'), por('epica')], [3, 9, 5, 3], 'distribuição 3·9·5·3');
igual(ids.filter((id) => CARTAS[id].id !== id), [], 'a chave é o id da carta');
// 27/11: o TIRO MÚLTIPLO numa linha só (a saída de 21/11) — o Triplo é a evolução do Duplo, nenhuma escolha jogada fora.
igual(CARTAS.WPN_002.requer, 'WPN_001', 'o Triplo exige o Duplo');
// 28/11: os NÍVEIS II — o nome da carta de origem com "II", e exigem ela.
igual(
  ids.filter((id) => CARTAS[id].nivel === 2).map((id) => [id, CARTAS[id].nome, CARTAS[CARTAS[id].requer].nome]),
  [['WPN_002', 'TIRO DUPLO II', 'TIRO DUPLO'], ['EFF_002', 'EXPLOSIVO II', 'EXPLOSIVO'], ['DEF_002', 'CASCO II', 'CASCO']],
  'os níveis II: Duplo, Explosivo e Casco',
);
igual([CARTAS.WPN_004.max, CARTAS.WPN_004.curto], [2, '+30% CADÊNCIA'], 'a Cadência: +30%, máx. 2');
igual(ids.filter((id) => CARTAS[id].nome.length > 14), [], 'nenhum nome passa de 14 letras');
igual(ids.filter((id) => CARTAS[id].requer && !CARTAS[CARTAS[id].requer]), [], 'todo requisito existe');
const CORTADAS = ['WPN_003', 'WPN_005', 'WPN_006', 'EFF_005', 'EFF_008', 'EFF_009', 'MOV_002', 'MOV_004', 'WPN_009', 'EFF_007', 'EFF_010', 'MOV_001'];
igual(ids.filter((id) => CORTADAS.includes(id)), [], 'nenhuma carta cortada volta (§2)');
igual(CARTAS.DEF_002.max, 1, 'Casco II máx. 1 (§4.4)');
igual(CARTAS.EFF_003.nome, 'FRAGMENTADO', 'o nome sem Ç (§5.1d)');
igual(CARTAS.MOV_003.semF1, true, 'movimento fora da F1');
igual(
  [CARTAS.EFF_002.requer, CARTAS.EFF_003.requer, CARTAS.EFF_006.requer, CARTAS.EFF_012.requer, CARTAS.EFF_013.requer],
  ['EFF_001', 'EFF_001', 'EFF_004', 'EFF_011', 'EFF_011'],
  'as árvores de 2 andares (28/11): explosões, fogo e elétrica',
);
igual(CARTAS.DEF_005.max, 2, 'Bomba Extra: máx. 2');
igual(ids.filter((id) => CARTAS[id].requer && CARTAS[CARTAS[id].requer].requer), [], 'nenhuma árvore passa de 2 andares');
igual(ICONES_CARTAS.length, 20, 'as 20 têm ícone');
igual(ICONES_CARTAS.filter((id) => !fs.existsSync(`public/sprites/cartas/icone-${id}.png`)), [], 'todo ícone está em public/sprites/cartas');

// A DESCRIÇÃO do ARQUIVO (spec 2026-10-04 §4.1): toda carta tem, sem número (os números vêm de `numerosCartas`), e
// cabe em 3 linhas de 34 caracteres (a largura da ficha na voz do piloto).
const linhasDe = (t, w = 34) =>
  t.split(' ').reduce((ls, p) => {
    const u = ls[ls.length - 1];
    if (u && `${u} ${p}`.length <= w) ls[ls.length - 1] = `${u} ${p}`;
    else ls.push(p);
    return ls;
  }, []);
igual(ids.filter((id) => !CARTAS[id].descricao), [], 'toda carta tem descricao');
igual(ids.filter((id) => /\d/.test(CARTAS[id].descricao ?? '')), [], 'a descricao não tem número');
igual(ids.filter((id) => linhasDe(CARTAS[id].descricao ?? '').length > 3), [], 'a descricao cabe em 3 linhas');

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO OK');
process.exit(falhas.length ? 1 : 0);
