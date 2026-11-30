import { ehNomeMao, type NomeMao } from './maos.ts';

/**
 * THE BOSS PHASES THE DEV KEYS KNOW (spec 2026-11-24-besta-refeita §7), per stage, in fight order. Each boss says
 * which one it is in (`StageBoss.devFaseAtual`) and jumps to the next (`devProximaFase`). The eel starts at full life
 * (her own shortcut, `?serpente=fusao&vida=`, starts it lower). Transitions also have names a boss can report but
 * nobody targets: 'troca' (the Guardian becoming the Beast), 'fusao' (the Serpent's fusion scene, which ends in the eel).
 */
export type Estagio = 1 | 2 | 3 | 4;
export const FASES_DEV: Record<Estagio, readonly string[]> = {
  1: ['torre1', 'torre2'],
  2: ['capitania1', 'capitania2'],
  3: ['serpenteA', 'serpenteB', 'serpenteC', 'enguia'],
  4: ['guardiao1', 'guardiao2', 'guardiao3', 'besta1', 'besta2', 'besta3'],
};

export function estagioDaFase(fase: string): Estagio | null {
  for (const st of [1, 2, 3, 4] as const) if (FASES_DEV[st].includes(fase)) return st;
  return null;
}

/**
 * THE MOMENTS OF A STAGE THE DEV URL KNOWS (30/11, spec 2026-11-30-aranha-arena §2.5): not a boss phase — the stage
 * itself, its clock jumped to `t` (out of the practice). `aranha` = the F3 2 s before the spider's name, 3 s before her.
 */
export const MOMENTOS_DEV: Record<string, { stage: Estagio; t: number }> = {
  aranha: { stage: 3, t: 59 },
};

export interface AtalhoFase {
  stage: Estagio;
  fase: string;
  /** null = keep the registry's hand */
  mao: NomeMao | null;
  /** a stage MOMENT (`MOMENTOS_DEV`): the clock jumps here, out of the practice; absent = a boss phase */
  salto?: number;
}

/** `?fase=besta3&mao=mediana`. No (or an unknown) `fase` = no shortcut; an unknown `mao` = keep the hand. */
export function lerAtalhoFase(qs: URLSearchParams): AtalhoFase | null {
  const fase = qs.get('fase');
  if (fase === null) return null;
  const m = qs.get('mao');
  const mao = ehNomeMao(m) ? m : null;
  const momento = MOMENTOS_DEV[fase];
  if (momento) return { stage: momento.stage, fase, mao, salto: momento.t };
  const stage = estagioDaFase(fase);
  if (stage === null) return null;
  return { stage, fase, mao };
}
