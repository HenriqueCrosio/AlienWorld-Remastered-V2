// THE DEV DRAFT, the pure rules (01/12, spec 2026-12-01-draft-de-dev): how many tables each shortcut opens, which ones,
// the registry of a shortcut run and the dev entry hand.
//   node --experimental-transform-types scripts/test-draft-dev.mjs
import {
  CHAVE_MAO_DEV, MESAS_DA_CAMPANHA, ehPartidaDeAtalho, esquecerAtalho, maoDeEntradaDev, mesasDoAtalho, quantasMesas, zerarParaAtalho,
} from '../src/dev/draftDevRegras.ts';
import { elegivel, sortearDaMao } from '../src/draft.ts';
import { CARTAS } from '../src/data/catalogoCartas.ts';

const falhas = [];
const conferir = (ok, nome, info) => {
  console.log(`${ok ? 'OK  ' : 'FALHOU'} ${nome}${ok ? '' : ` → ${JSON.stringify(info)}`}`);
  if (!ok) falhas.push(nome);
};

// ── how many tables each shortcut opens (CONTEXTO §2½) ──
const casos = [
  ['B a Torre', { stage: 1, practice: true }, 1],
  ['V a F2 do começo', { stage: 2, practice: false }, 2],
  ['C a Capitânia', { stage: 2, practice: true }, 3],
  ['M a F3 do começo', { stage: 3, practice: false }, 4],
  ['?fase=aranha (t59)', { stage: 3, practice: false, salto: 59 }, 5],
  ['N a Serpente', { stage: 3, practice: true }, 6],
  ['L a F4 do começo', { stage: 4, practice: false }, 7],
  ['K o Guardião e a Besta', { stage: 4, practice: true }, 9],
];
for (const [nome, alvo, n] of casos) conferir(quantasMesas(alvo) === n, `${nome}: ${n} mesas`, quantasMesas(alvo));
conferir(
  mesasDoAtalho({ stage: 3, practice: true }).map((m) => m.titulo).join('|') === MESAS_DA_CAMPANHA.slice(0, 6).map((m) => m.titulo).join('|'),
  'as mesas de um atalho são as primeiras da campanha, na ordem',
  mesasDoAtalho({ stage: 3, practice: true }),
);

// ── the 9 tables of the campaign, each the real one (CartasEmJogo, the interludes) ──
const esperado = [
  ['SUPRIMENTO ENCONTRADO', { fase: 1 }],
  ['CONQUISTA · A TORRE', { fase: 2, garante: 'incomum' }],
  ['SUPRIMENTO ENCONTRADO', { fase: 2 }],
  ['CONQUISTA · A CAPITÂNIA', { fase: 3, garante: 'rara' }],
  ['SUPRIMENTO ENCONTRADO', { fase: 3 }],
  ['DESTROÇOS DA ARANHA', { fase: 3, garante: 'incomum' }],
  ['CONQUISTA · A SERPENTE', { fase: 4, garante: 'rara', pesos: { epica: 12 } }],
  ['O NÚCLEO DO GUARDIÃO', { fase: 4, garante: 'rara' }],
  ['SUPRIMENTO ENCONTRADO', { fase: 4 }],
];
conferir(MESAS_DA_CAMPANHA.length === 9, 'a campanha tem 9 mesas', MESAS_DA_CAMPANHA.length);
esperado.forEach(([titulo, mesa], i) => {
  const m = MESAS_DA_CAMPANHA[i];
  conferir(m?.titulo === titulo && JSON.stringify(m.mesa) === JSON.stringify(mesa), `mesa ${i + 1}: ${titulo} ${JSON.stringify(mesa)}`, m);
});

// ── a whole draft (the game's draw, a random pick per table, 500 runs) gives a legal hand ──
{
  let seca = 0, ilegal = 0;
  for (let r = 0; r < 500; r++) {
    const mao = [];
    for (const { mesa } of MESAS_DA_CAMPANHA) {
      const op = sortearDaMao(mao, mesa);
      if (!op.length) { seca++; break; }
      const id = op[Math.floor(Math.random() * op.length)];
      if (!elegivel(mao, CARTAS[id], mesa.fase)) ilegal++;
      mao.push(id);
    }
  }
  conferir(seca === 0, 'em 500 drafts inteiros, toda mesa tem cartas', seca);
  conferir(ilegal === 0, 'e toda carta oferecida é elegível para a mão daquela hora', ilegal);
}

// ── the registry of a shortcut run ──
const novoReg = () => {
  const m = new Map();
  return { get: (k) => m.get(k), set: (k, v) => m.set(k, v) };
};
{
  const reg = novoReg();
  reg.set('cartas', ['WPN_001']);
  reg.set('cartasCheckpoint', { 2: ['WPN_001'], 3: ['WPN_001', 'WPN_004'] });
  zerarParaAtalho(reg);
  conferir(reg.get('cartas').length === 0 && Object.keys(reg.get('cartasCheckpoint')).length === 0, 'o atalho zera a mão e todos os checkpoints', [reg.get('cartas'), reg.get('cartasCheckpoint')]);
  conferir(ehPartidaDeAtalho(reg), 'e marca a partida como de atalho', null);
  esquecerAtalho(reg);
  conferir(!ehPartidaDeAtalho(reg) && reg.get(CHAVE_MAO_DEV) === null, 'o menu esquece o atalho e a mão de dev', null);
}

// ── the dev entry hand ──
{
  const reg = novoReg();
  conferir(maoDeEntradaDev(reg, 2, undefined) === undefined, 'fora de atalho, sem mão: nada (o caminho de hoje)', null);
  const dada = ['WPN_001'];
  const r = maoDeEntradaDev(reg, 2, dada);
  conferir(r.join() === 'WPN_001' && r !== dada && reg.get(CHAVE_MAO_DEV) === undefined, 'fora de atalho, com mão: a mesma (cópia), nada guardado', reg.get(CHAVE_MAO_DEV));
  zerarParaAtalho(reg);
  const d = ['WPN_004'];
  const e = maoDeEntradaDev(reg, 1, d);
  conferir(e.join() === 'WPN_004' && e !== d, 'num atalho: a mão dada é a de entrada (cópia)', e);
  conferir(maoDeEntradaDev(reg, 1, undefined)?.join() === 'WPN_004', 'o retry do mesmo estágio (a F1 zera a mão) devolve a mão guardada', maoDeEntradaDev(reg, 1, undefined));
  conferir(maoDeEntradaDev(reg, 2, undefined) === undefined, 'o estágio seguinte não herda a mão guardada (vale o checkpoint)', null);
  maoDeEntradaDev(reg, 1, ['WPN_001']);
  conferir(maoDeEntradaDev(reg, 1, undefined)?.join() === 'WPN_001', 'a tecla 8 troca a mão guardada', null);
}

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO OK');
process.exit(falhas.length ? 1 : 0);
