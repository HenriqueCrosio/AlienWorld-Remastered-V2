// THE DRAFT, pure (spec 2026-11-29-draft-mesas-rerrolagem §4.1, §4.3): the continuation weight and the reroll's
// `evitar`. Usage, from the root:
// node --experimental-transform-types scripts/test-draft.mjs
import { elegivel, sortearDaMao } from '../src/draft.ts';
import { CARTAS } from '../src/data/catalogoCartas.ts';

const falhas = [];
const igual = (a, b, msg) => {
  const ok = JSON.stringify(a) === JSON.stringify(b);
  console.log(`${ok ? 'OK  ' : 'FALHA'} ${msg}${ok ? '' : ` — veio ${JSON.stringify(a)}, esperado ${JSON.stringify(b)}`}`);
  if (!ok) falhas.push(msg);
};
let semente = 12345;
const rng = () => ((semente = (semente * 1103515245 + 12345) % 2147483648) / 2147483648);

// 1. The continuation weighs ×3: with the Incendiário in hand, the Combustão (epic, requires it) comes ~3× as often.
const conta = (continuacao) => {
  let n = 0;
  for (let i = 0; i < 20000; i++) if (sortearDaMao(['EFF_004'], { fase: 3 }, { rng, continuacao }).includes('EFF_006')) n++;
  return n;
};
const com = conta(3), sem = conta(1);
const razao = com / sem;
console.log(`     Combustão: ${com} com ×3, ${sem} com ×1 (razão ${razao.toFixed(2)})`);
igual(razao > 2.3 && razao < 3.5, true, 'a continuação sai ~3× mais com o peso 3');

// 2. The reroll never brings back any of the 3 on the table, while there are others.
let repetiu = 0;
for (let i = 0; i < 1000; i++) {
  const mesa = sortearDaMao([], { fase: 2 }, { rng });
  const nova = sortearDaMao([], { fase: 2 }, { rng, evitar: mesa });
  if (nova.some((id) => mesa.includes(id)) || nova.length !== 3) repetiu++;
}
igual(repetiu, 0, 'a rerrolagem nunca devolve as 3 da mesa (e traz 3)');

// 3. The guarantee survives the reroll.
let semGarantia = 0;
for (let i = 0; i < 1000; i++) {
  const mesa = sortearDaMao([], { fase: 3, garante: 'rara' }, { rng });
  const nova = sortearDaMao([], { fase: 3, garante: 'rara' }, { rng, evitar: mesa });
  if (!nova.some((id) => ['rara', 'epica'].includes(CARTAS[id].raridade))) semGarantia++;
}
igual(semGarantia, 0, 'a mesa que garante rara ainda garante depois de rerrolar');

// 4. A short deck: the new ones first, then the table's own fill the rest.
const curto = Object.fromEntries(['WPN_001', 'WPN_004', 'EFF_001', 'EFF_004'].map((id) => [id, CARTAS[id]]));
const nova = sortearDaMao([], { fase: 2 }, { rng, catalogo: curto, evitar: ['WPN_001', 'WPN_004', 'EFF_001'] });
igual([nova.length, nova.includes('EFF_004')], [3, true], 'baralho curto: a única nova entra e as da mesa completam');

// 5. Eligibility: max, requirement, no movement in F1.
igual(elegivel(['WPN_004', 'WPN_004'], CARTAS.WPN_004, 2), false, 'a Cadência no máx. 2 sai do baralho');
igual(elegivel([], CARTAS.EFF_006, 2), false, 'a Combustão sem o Incendiário não é elegível');
igual(elegivel(['EFF_004'], CARTAS.EFF_006, 2), true, 'a Combustão com o Incendiário é elegível');
igual(elegivel([], CARTAS.MOV_003, 1), false, 'o Dash não aparece na F1');

// 6. Three distinct cards, always.
let ruim = 0;
for (let i = 0; i < 2000; i++) {
  const m = sortearDaMao(['WPN_001', 'EFF_011'], { fase: 4, garante: 'rara', pesos: { epica: 12 } }, { rng });
  if (m.length !== 3 || new Set(m).size !== 3) ruim++;
}
igual(ruim, 0, 'a mesa tem sempre 3 cartas distintas');

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO OK');
process.exit(falhas.length ? 1 : 0);
