import { mao as maoDaArvore, type Niveis } from '../sandbox/arvore.ts';

/**
 * THE DEV HANDS (spec 2026-11-24-besta-refeita §7 — key 8 and `?mao=`): ready card hands to fight a boss with.
 * ⚠️ PROVISIONAL: front 1 of the rebalancing (START 2026-11-21) calibrates the three reference hands (weak, median,
 * strong). Until then 'mediana' is what a run usually holds by the F4, and 'forte' a lucky one.
 */
export const NOMES_MAO = ['nenhuma', 'mediana', 'forte', 'sandbox', 'real'] as const;
export type NomeMao = (typeof NOMES_MAO)[number];

/**
 * THE REAL HAND of each boss (30/11, path A step 4 — the life of the other bosses with the real hand): the gun the
 * draft simulation's median reaches at each boss (`sim-draft.mts`, 29/11, the policy "the strongest": ×1.3 · ×2.6 ·
 * ×3.9 · ×5.1 of the base gun — the spec of the damage ceiling §2), with the cards a run holds there (1 · 3 · 6 · 9).
 * The 'mediana' above is an END-OF-F4 hand: at the Tower or the Capitânia it is far stronger than any real one.
 */
export const MAO_REAL: Record<1 | 2 | 3 | 4, readonly string[]> = {
  // the Tower, 1 card: rate (×1.3)
  1: ['WPN_004'],
  // the Capitânia, 3 cards: double, rate, hull (×2.6)
  2: ['WPN_001', 'WPN_004', 'DEF_001'],
  // the Serpent, 6 cards: double → double II, rate, explosive, hull, incendiary (×3.9)
  3: ['WPN_001', 'WPN_002', 'WPN_004', 'EFF_001', 'DEF_001', 'EFF_004'],
  // the Guardian and the Beast, 9 cards: double → double II, rate ×2, explosive, incendiary, hull → hull II, extra bomb (×5.07)
  4: ['WPN_001', 'WPN_002', 'WPN_004', 'WPN_004', 'EFF_001', 'EFF_004', 'DEF_001', 'DEF_002', 'DEF_005'],
};

/**
 * THE REAL HAND AT THE HULL SPIDER (30/11, spec 2026-11-30-aranha-arena §2.5): the Serpent's without the incendiary —
 * the card of the spider's own table — so 5 cards (the F3 enters with 4, the mid-stage table at t50 makes 5).
 */
export const MAO_REAL_ARANHA: readonly string[] = MAO_REAL[3].filter((id) => id !== 'EFF_004');

export const MAOS: Record<Exclude<NomeMao, 'sandbox' | 'real'>, readonly string[]> = {
  nenhuma: [],
  // double shot, rate ×2, hull, incendiary, extra bomb, explosive (28/11: the thrusters left the catalogue)
  mediana: ['WPN_001', 'WPN_004', 'WPN_004', 'DEF_001', 'EFF_004', 'DEF_005', 'EFF_001'],
  // double → double II, rate ×2 (28/11: max 2), heavy, explosive + explosive II, the drone, hull + hull II, dash
  forte: ['WPN_001', 'WPN_002', 'WPN_004', 'WPN_004', 'WPN_008', 'EFF_001', 'EFF_002', 'WPN_010', 'DEF_001', 'DEF_002', 'MOV_003'],
};

export function ehNomeMao(s: string | null): s is NomeMao {
  return s !== null && (NOMES_MAO as readonly string[]).includes(s);
}

/**
 * The hand as the registry keeps it (`cartas`), always a fresh copy. 'sandbox' = the levels of the last `?sandbox` build;
 * 'real' = the real hand of this stage's boss (`MAO_REAL`), or the one at the spider (`naAranha`, the `?fase=aranha` jump).
 */
export function maoPorNome(nome: NomeMao, niveisSandbox: Niveis = {}, estagio: 1 | 2 | 3 | 4 = 4, naAranha = false): string[] {
  if (nome === 'sandbox') return maoDaArvore(niveisSandbox);
  if (nome === 'real') return [...(naAranha ? MAO_REAL_ARANHA : MAO_REAL[estagio])];
  return [...MAOS[nome]];
}
