// With the extension: the test (`scripts/test-draft-dev.mjs`) imports this module in node.
import type { Mesa } from '../draft.ts';
import type { Reg } from '../estoqueEstrelas.ts';
import type { Estagio } from './fasesDev.ts';

/**
 * THE DEV DRAFT — the pure rules (01/12, spec `2026-12-01-draft-de-dev-design`). A dev stage shortcut (the menu keys,
 * `?fase=`) zeroes the hand and opens, before the stage, the tables a campaign would have opened by then — each the
 * real one of that point, in campaign order — so the hand is one somebody else could be playing. DEV ONLY: it goes
 * before the final build (with `draftDev.ts` and the call sites).
 */
export interface MesaDev {
  titulo: string;
  mesa: Mesa;
}

/**
 * The campaign's 9 tables, in order (`docs/CONTEXTO-REBALANCEAMENTO.md` §2½), each as the game opens it: the middle of
 * a stage (`CartasEmJogo.abrirMesa`), the spider (`aoMorrer`), the dolphin (`aoMorrerGuardiao`), the conquests
 * (`mesaDaCutscene` in the interludes).
 */
export const MESAS_DA_CAMPANHA: readonly MesaDev[] = [
  { titulo: 'SUPRIMENTO ENCONTRADO', mesa: { fase: 1 } },
  { titulo: 'CONQUISTA · A TORRE', mesa: { fase: 2, garante: 'incomum' } },
  { titulo: 'SUPRIMENTO ENCONTRADO', mesa: { fase: 2 } },
  { titulo: 'CONQUISTA · A CAPITÂNIA', mesa: { fase: 3, garante: 'rara' } },
  { titulo: 'SUPRIMENTO ENCONTRADO', mesa: { fase: 3 } },
  { titulo: 'DESTROÇOS DA ARANHA', mesa: { fase: 3, garante: 'incomum' } },
  { titulo: 'CONQUISTA · A SERPENTE', mesa: { fase: 4, garante: 'rara', pesos: { epica: 12 } } },
  { titulo: 'O NÚCLEO DO GUARDIÃO', mesa: { fase: 4, garante: 'rara' } },
  { titulo: 'SUPRIMENTO ENCONTRADO', mesa: { fase: 4 } },
];

/** How many of them a run has picked at a stage's START, and at its BOSS (the practice). */
const NO_INICIO: Record<Estagio, number> = { 1: 0, 2: 2, 3: 4, 4: 7 };
const NO_CHEFAO: Record<Estagio, number> = { 1: 1, 2: 3, 3: 6, 4: 9 };

export interface AlvoDraft {
  stage: Estagio;
  /** the practice: the stage's boss */
  practice: boolean;
  /** a stage MOMENT (`?fase=aranha`): the clock jumps here */
  salto?: number;
  /** a hand already given (`?mao=`): no tables */
  mao?: readonly string[];
}

export function quantasMesas(alvo: AlvoDraft): number {
  if (alvo.practice) return NO_CHEFAO[alvo.stage];
  // the only moment there is (`?fase=aranha`, the F3 at t59) is past the stage's mid-stage table (t50)
  if (alvo.salto !== undefined) return NO_INICIO[alvo.stage] + 1;
  return NO_INICIO[alvo.stage];
}

export function mesasDoAtalho(alvo: AlvoDraft): readonly MesaDev[] {
  return MESAS_DA_CAMPANHA.slice(0, quantasMesas(alvo));
}

// ─── THE REGISTRY OF A SHORTCUT RUN ────────────────────────────────────────────────────────────

/** This run was born from a dev shortcut (the free reroll, the kept hand, the practice's mid-stage table). */
export const CHAVE_ATALHO = 'devAtalho';
/** The dev hand of the stage's entry: `{ stage, cartas }`. */
export const CHAVE_MAO_DEV = 'devMaoEntrada';

/**
 * A shortcut starts: no card of an earlier run passes — the hand and every stage's checkpoint (the keys of
 * `cartas.ts`) — and the run is marked.
 */
export function zerarParaAtalho(reg: Reg): void {
  reg.set('cartas', []);
  reg.set('cartasCheckpoint', {});
  reg.set(CHAVE_MAO_DEV, null);
  reg.set(CHAVE_ATALHO, true);
}

/** The menu opened: whatever comes next is a run of its own (the campaign, or a new shortcut). */
export function esquecerAtalho(reg: Reg): void {
  reg.set(CHAVE_ATALHO, false);
  reg.set(CHAVE_MAO_DEV, null);
}

export function ehPartidaDeAtalho(reg: Reg): boolean {
  return reg.get(CHAVE_ATALHO) === true;
}

/**
 * The stage's dev entry hand (`GameScene.create`). Out of a shortcut run: `devMao` as given (today's path). In one, a
 * given hand (the draft's, `?mao=`, key 8) is kept for this stage; with none — a retry: the F1 zeroes the hand at
 * every entry (`entrarNaFase`) — the kept one comes back, if it is this stage's.
 */
export function maoDeEntradaDev(reg: Reg, stage: number, devMao?: readonly string[]): string[] | undefined {
  if (!ehPartidaDeAtalho(reg)) return devMao ? [...devMao] : undefined;
  if (devMao) {
    reg.set(CHAVE_MAO_DEV, { stage, cartas: [...devMao] });
    return [...devMao];
  }
  const guardada = reg.get(CHAVE_MAO_DEV) as { stage: number; cartas: string[] } | null | undefined;
  return guardada && guardada.stage === stage ? [...guardada.cartas] : undefined;
}
