// Monte Carlo of the card draft across the tables of a human-line campaign. Uses the GAME's draw (src/draft.ts), so
// the simulation and the game cannot drift apart.
//   node --experimental-transform-types scripts/_rebalance/sim-draft.mts
// Env:
//   CATALOGO=<path>   another catalogue (e.g. the one of 27/11, to compare with 28/11)
//   CADENCIA=<x>      the Cadência factor
//   MESAS=7           the 7 tables before 29/11 (default: the 9 of spec 2026-11-29 §4.2)
//   CONTINUACAO=<x>   the continuation weight (default NUMEROS.draft.continuacao; 1 = the draw before 29/11)
//   ESTRELAS=<n>      stars in the campaign stock, spent on rerolls (spec 2026-11-29 §4.3; default 0)
import type { CartaDef } from '../../src/data/catalogoCartas.ts';
import { NUMEROS } from '../../src/data/numerosCartas.ts';
import { sortearDaMao, type Mesa } from '../../src/draft.ts';

const { CARTAS } = (await import(process.env.CATALOGO ?? '../../src/data/catalogoCartas.ts')) as { CARTAS: Record<string, CartaDef> };
const FATOR_CADENCIA = Number(process.env.CADENCIA ?? NUMEROS.cadencia.fator);
const CONTINUACAO = Number(process.env.CONTINUACAO ?? NUMEROS.draft.continuacao);
const ESTRELAS = Number(process.env.ESTRELAS ?? 0);

interface MesaSim extends Mesa { nome: string; chefe?: string }
const M7: MesaSim[] = [
  { nome: 'F1 meio', fase: 1 },
  { nome: 'Torre (Aurora)', fase: 2, garante: 'incomum', chefe: 'Torre' },
  { nome: 'F2 meio', fase: 2 },
  { nome: 'Capitania (Doca)', fase: 3, garante: 'rara', chefe: 'Capitania' },
  { nome: 'Aranha F3', fase: 3, garante: 'incomum' },
  { nome: 'Serpente (Leviata)', fase: 4, garante: 'rara', pesos: { epica: 12 }, chefe: 'Serpente' },
  // the dolphin's table is in the middle of the F4: the Núcleo (the Guardian, then the Beast) meets the FINAL hand
  { nome: 'Guardiao F4', fase: 4, garante: 'rara' },
];
// 29/11: + the middle of the F3 (t50, before the spider) and of the F4 (t88, after the dolphin).
const M9: MesaSim[] = [M7[0], M7[1], M7[2], M7[3], { nome: 'F3 meio', fase: 3 }, M7[4], M7[5], { nome: 'F4 meio', fase: 4 }, M7[6]];
const MESAS = process.env.MESAS === '7' ? M7 : M9;
const nMesas = MESAS.length;

const q = (mao: string[], id: string) => mao.filter((c) => c === id).length;
const sortear = (mao: string[], m: Mesa, evitar?: string[]) =>
  sortearDaMao(mao, m, { catalogo: CARTAS, continuacao: CONTINUACAO, evitar }).map((id) => CARTAS[id]);

// A "power player" ranking (higher = picked first), from the analysis of the numbers.
const RANK: Record<string, number> = {
  WPN_002: 100, WPN_008: 95, WPN_001: 90, DEF_001: 85, WPN_004: 80, DEF_003: 75, DEF_002: 70, EFF_001: 60,
  EFF_004: 58, EFF_011: 57, WPN_009: 55, EFF_002: 50, EFF_003: 49, EFF_006: 48, EFF_012: 47, MOV_003: 45,
  EFF_013: 44, EFF_007: 43, WPN_007: 40, DEF_004: 38, MOV_001: 35, DEF_005: 30, WPN_010: 25, EFF_010: 20,
};
// The tree roots and tops (the 28/11 catalogue: every tree has 2 floors).
const RAIZ = ['EFF_001', 'EFF_004', 'EFF_011', 'DEF_001', 'WPN_001'];
const TOPO = ['EFF_006', 'EFF_012', 'EFF_013', 'EFF_002', 'EFF_003'];
type Pol = 'aleatorio' | 'forte' | 'build' | 'caca';
const continua = (mao: string[], c: CartaDef) => !!c.requer && mao.includes(c.requer);
// build: the continuation of what it holds, then an epic, then a tree root, else at random.
const notaBuild = (mao: string[], c: CartaDef) =>
  (continua(mao, c) ? 4 : c.raridade === 'epica' ? 3 : RAIZ.includes(c.id) ? 2 : 1) + Math.random() * 0.5;
function escolher(op: CartaDef[], mao: string[], pol: Pol): CartaDef {
  if (pol === 'aleatorio') return op[Math.floor(Math.random() * op.length)];
  if (pol === 'forte') return [...op].sort((a, b) => (RANK[b.id] ?? 0) - (RANK[a.id] ?? 0))[0];
  // caca: goes after the Combustão (the Incendiário first), otherwise builds
  if (pol === 'caca') {
    const alvo = op.find((c) => c.id === 'EFF_006') ?? op.find((c) => c.id === 'EFF_004');
    if (alvo) return alvo;
  }
  return [...op].sort((a, b) => notaBuild(mao, b) - notaBuild(mao, a))[0];
}
/** Does this player spend a star to reroll this table? */
function querRerrolar(op: CartaDef[], mao: string[], pol: Pol): boolean {
  if (pol === 'caca') return mao.includes('EFF_004') ? !mao.includes('EFF_006') && !op.some((c) => c.id === 'EFF_006') : !op.some((c) => c.id === 'EFF_004');
  if (pol === 'aleatorio') return false;
  return !op.some((c) => continua(mao, c) || c.raridade === 'epica');
}

// Boss DPS multiplier vs a big target (all pellets connect).
function mult(mao: string[]) {
  const tiros = mao.includes('WPN_002') ? 3 : mao.includes('WPN_001') ? 2 : 1;
  return tiros * Math.pow(FATOR_CADENCIA, q(mao, 'WPN_004')) * (mao.includes('WPN_008') ? 2 : 1);
}

const N = 50000;
console.log(`${nMesas} mesas · continuação ×${CONTINUACAO} · ${ESTRELAS} estrelas no estoque · Cadência ×${FATOR_CADENCIA}`);
for (const pol of ['aleatorio', 'forte', 'build', 'caca'] as Pol[]) {
  const freq: Record<string, number> = {};
  const multBoss: Record<string, number[]> = { Torre: [], Capitania: [], Serpente: [], Nucleo: [] };
  const cartasNoChefe: Record<string, number> = {};
  let viuEpica = 0, multiAntesCapitania = 0, cascoAntesF2 = 0, rerrolagens = 0;
  const topo: Record<string, number> = { EFF_006: 0, EFF_012: 0, EFF_013: 0, EFF_002: 0, EFF_003: 0 };
  let algumTopo = 0;
  let pesadoMaisEletrico = 0, epicasOferecidas = 0, combustaoESobrecarga = 0;
  const raridadeEscolhida: Record<string, number> = {};
  let mesasSemArmaOuDefesaForte = 0;
  for (let i = 0; i < N; i++) {
    const mao: string[] = [];
    let viu = false, estrelas = ESTRELAS;
    MESAS.forEach((m, k) => {
      // the boss is FOUGHT before its own table: the hand it meets is the one before this table
      if (m.chefe) {
        multBoss[m.chefe].push(mult(mao));
        cartasNoChefe[m.chefe] = mao.length;
      }
      let op = sortear(mao, m);
      while (estrelas > 0 && querRerrolar(op, mao, pol)) {
        const novas = sortear(mao, m, op.map((c) => c.id));
        if (novas.every((c) => op.includes(c))) break;
        op = novas;
        estrelas--;
        rerrolagens++;
      }
      if (!op.length) return;
      if (op.some((c) => c.raridade === 'epica')) { viu = true; epicasOferecidas++; }
      const fortes = ['WPN_002', 'WPN_008', 'WPN_001', 'DEF_001', 'WPN_004', 'DEF_003'];
      if (!op.some((c) => fortes.includes(c.id))) mesasSemArmaOuDefesaForte++;
      const c = escolher(op, mao, pol);
      mao.push(c.id);
      raridadeEscolhida[c.raridade] = (raridadeEscolhida[c.raridade] ?? 0) + 1;
      if (k === 0 && mao.includes('DEF_001')) cascoAntesF2++;
      if (m.nome === 'F2 meio' && (mao.includes('WPN_001') || mao.includes('WPN_002'))) multiAntesCapitania++;
    });
    multBoss.Nucleo.push(mult(mao));
    cartasNoChefe.Nucleo = mao.length;
    if (viu) viuEpica++;
    for (const id of Object.keys(topo)) if (mao.includes(id)) topo[id]++;
    if (Object.keys(topo).some((id) => mao.includes(id))) algumTopo++;
    if (mao.includes('WPN_008') && mao.includes('EFF_011')) pesadoMaisEletrico++;
    // 01/12 (his question: lock the Combustão against the Sobrecarga?): both chain epics in the same final hand
    if (mao.includes('EFF_006') && mao.includes('EFF_013')) combustaoESobrecarga++;
    for (const id of mao) freq[id] = (freq[id] ?? 0) + 1;
  }
  const pct = (x: number) => `${((100 * x) / N).toFixed(1)}%`;
  const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return `mediana x${s[Math.floor(s.length / 2)].toFixed(2)} · p90 x${s[Math.floor(s.length * 0.9)].toFixed(2)} · max x${s[s.length - 1].toFixed(2)}`; };
  console.log(`\n=== POLITICA: ${pol} (${N} campanhas, linhagem humana, ${nMesas} mesas) ===`);
  for (const b of Object.keys(multBoss)) console.log(`DPS no chefao ${b.padEnd(10)}: ${med(multBoss[b])} · ${cartasNoChefe[b]} cartas na mao`);
  console.log(`tiro multiplo (Duplo/Duplo II) antes da Capitania: ${pct(multiAntesCapitania)}`);
  console.log(`Casco ja na F2: ${pct(cascoAntesF2)}`);
  console.log(`viu ao menos 1 epica na campanha: ${pct(viuEpica)} · epicas oferecidas por campanha: ${(epicasOferecidas / N).toFixed(2)}`);
  console.log(`no topo de uma arvore: Combustao ${pct(topo.EFF_006)} · Arco ${pct(topo.EFF_012)} · Sobrecarga ${pct(topo.EFF_013)} · Explosivo II ${pct(topo.EFF_002)} · Fragmentado ${pct(topo.EFF_003)} · ao menos uma: ${pct(algumTopo)}`);
  console.log(`Pesado + Eletrico juntos: ${pct(pesadoMaisEletrico)} · Combustao + Sobrecarga juntas: ${pct(combustaoESobrecarga)} · rerrolagens por campanha: ${(rerrolagens / N).toFixed(2)}`);
  console.log(`mesas sem nenhuma carta "forte" (de ${nMesas}): ${(mesasSemArmaOuDefesaForte / N).toFixed(2)}`);
  const tot = Object.values(raridadeEscolhida).reduce((a, b) => a + b, 0);
  console.log('raridade escolhida:', Object.fromEntries(Object.entries(raridadeEscolhida).map(([k, v]) => [k, `${((100 * v) / tot).toFixed(1)}%`])));
  if (pol === 'aleatorio') {
    console.log('cartas na mao ao fim (% das campanhas):');
    console.log(Object.entries(freq).sort((a, b) => b[1] - a[1]).map(([id, v]) => `  ${id} ${CARTAS[id].nome.padEnd(15)} ${CARTAS[id].raridade.padEnd(8)} ${pct(v)}`).join('\n'));
  }
}
