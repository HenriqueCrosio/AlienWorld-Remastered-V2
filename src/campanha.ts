/**
 * THE CAMPAIGN ACROSS ATTEMPTS AND SESSIONS (06/12, spec `2026-12-06-checkpoint-continuar-design.md` — him: *"pode fazer
 * o checkpoint na porta do chefão e o continuar, o placar conta as tentativas"*):
 *
 * - the ATTEMPTS: every return after a loss or a restart counts one (the scoreboard reads them; 0 = a 1CC run);
 * - the BOSS DOOR: the stage as it was 1 s before its boss (the practice's jump point), for TRY FROM THE BOSS;
 * - the CONTINUE save: the ENTRY of the stage reached (F2 onwards), in the browser, for the menu's CONTINUE.
 *
 * PURE (no Phaser): `scripts/test-campanha.mjs` runs it in Node. `Reg` is the part of the game's `registry` it uses.
 */
import type { Guarda } from './placar.ts';

export interface Reg {
  get(chave: string): unknown;
  set(chave: string, valor: unknown): unknown;
}

/**
 * The run's keys in the registry. ⚠️ The first eight belong to other modules (`cartas.ts`, `estoqueEstrelas.ts`,
 * `pecas.ts`, `ships.ts`), which keep them private: `test-campanha` reads their sources and fails if one changes.
 */
export const REG = {
  mao: 'cartas',
  maoEntrada: 'cartasCheckpoint',
  estoque: 'estrelasEstoque',
  estoqueEntrada: 'estrelasCheckpoint',
  ensinou: 'estrelasEnsinou',
  umUp: 'umUpNaFase',
  modelo: 'modeloNave',
  pintura: 'pinturaNave',
  tentativas: 'tentativas',
  porta: 'portaDoChefe',
  /** Ginga (07/12, the site's spec C, C1): the id that ties the played sessions of one run on the leaderboard */
  run: 'runId',
  /** this session started from the CONTINUE (the leaderboard's "Sem continuar" leaves it out) */
  continuou: 'sessaoContinuou',
} as const;

// ─── THE ATTEMPTS ───────────────────────────────────────────────────────────────────────────────

export const tentativas = (reg: Reg): number => (reg.get(REG.tentativas) as number | undefined) ?? 0;

/** A fresh run id (the site ties a run's sessions by it). */
export const novoRunId = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;

/** The run's id (made on the spot for a run that started before the ids existed). */
export function runId(reg: Reg): string {
  let id = reg.get(REG.run);
  if (typeof id !== 'string' || !id) reg.set(REG.run, (id = novoRunId()));
  return id as string;
}

export const sessaoContinuou = (reg: Reg): boolean => reg.get(REG.continuou) === true;

/** A new run (START, the menu's 1/2/3): no attempt yet, no door, a new id, not continued. */
export function novaJogada(reg: Reg): void {
  reg.set(REG.tentativas, 0);
  reg.set(REG.porta, null);
  reg.set(REG.run, novoRunId());
  reg.set(REG.continuou, false);
}

/** TRY FROM THE BOSS, TRY THE STAGE / AGAIN, the pause's RESTART: one more attempt. */
export function tentarDeNovo(reg: Reg): void {
  reg.set(REG.tentativas, tentativas(reg) + 1);
}

// ─── THE BOSS DOOR ──────────────────────────────────────────────────────────────────────────────

export interface Porta {
  fase: number;
  /** the points won in the stage up to the door, the handling's multiplier already applied */
  pontos: number;
  mao: string[];
  /** the star stock (it pays the table's reroll) */
  estoque: number;
  /** the stars caught in this stage (the HUD's three; three = the next stage's 1-UP) */
  pegas: number;
  /** no damage in the stage up to the door (the no-hit bonus is still on the table) */
  semDano: boolean;
}

export function guardarPorta(reg: Reg, p: Porta): void {
  reg.set(REG.porta, { ...p, mao: [...p.mao] });
}

/** The door of `fase`, or null (none reached, or another stage's). */
export function portaDa(reg: Reg, fase: number): Porta | null {
  const p = reg.get(REG.porta) as Porta | null | undefined;
  return p && p.fase === fase ? { ...p, mao: [...p.mao] } : null;
}

export function esquecerPorta(reg: Reg): void {
  reg.set(REG.porta, null);
}

// ─── THE CONTINUE SAVE ──────────────────────────────────────────────────────────────────────────

export const CHAVE_SALVO = 'alienworld:continuar';
/** The F1 is never saved: continuing it is the START. */
export const FASE_MIN_SALVO = 2;
const FASE_MAX = 4;

export interface Salvo {
  v: 1;
  fase: number;
  conducao: string;
  nave: string;
  /** the score at the stage's entry (the campaign's sum of the stages before it) */
  pontos: number;
  /** the stage's ENTRY hand and star stock — never what was won inside it */
  mao: string[];
  estoque: number;
  ensinou: boolean;
  /** the stage that has the collection's 1-UP pending (0 = none) */
  umUp: number;
  /** the hangar's choice, as the registry keeps it */
  modelo: unknown;
  pintura: unknown;
  tentativas: number;
  /** the run's id (Ginga, 07/12); a save from before has none, and the CONTINUE gives it a new one */
  run?: string;
}

/** The save of `fase`'s entry, read from the stage-entry checkpoints the entry itself wrote (`entrarNaFase`). */
export function salvoDaEntrada(reg: Reg, e: { fase: number; conducao: string; nave: string; pontos: number }): Salvo {
  const maos = (reg.get(REG.maoEntrada) as Record<number, string[]> | undefined) ?? {};
  const estoques = (reg.get(REG.estoqueEntrada) as Record<number, number> | undefined) ?? {};
  return {
    v: 1,
    fase: e.fase,
    conducao: e.conducao,
    nave: e.nave,
    pontos: e.pontos,
    mao: [...(maos[e.fase] ?? [])],
    estoque: estoques[e.fase] ?? 0,
    ensinou: reg.get(REG.ensinou) === true,
    umUp: (reg.get(REG.umUp) as number | undefined) ?? 0,
    modelo: reg.get(REG.modelo) ?? null,
    pintura: reg.get(REG.pintura) ?? null,
    tentativas: tentativas(reg),
    run: runId(reg),
  };
}

/** Never throws: a browser that refuses the storage (private mode, an iframe) just has no CONTINUE. */
export function gravarSalvo(g: Guarda, s: Salvo): void {
  try {
    g.setItem(CHAVE_SALVO, JSON.stringify(s));
  } catch {
    // no storage: the run lives only in this session
  }
}

export function apagarSalvo(g: Guarda): void {
  try {
    g.setItem(CHAVE_SALVO, '');
  } catch {
    // nothing to erase
  }
}

const inteiro = (v: unknown, min: number, max = Infinity): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

/** The save, or null: nothing written, or anything that is not exactly a save (garbage never starts a stage). */
export function lerSalvo(g: Guarda): Salvo | null {
  let s: Partial<Salvo> | null;
  try {
    s = JSON.parse(g.getItem(CHAVE_SALVO) ?? '') as Partial<Salvo> | null;
  } catch {
    return null;
  }
  if (!s || typeof s !== 'object' || Array.isArray(s) || s.v !== 1) return null;
  if (!inteiro(s.fase, FASE_MIN_SALVO, FASE_MAX) || !inteiro(s.pontos, 0) || !inteiro(s.estoque, 0) || !inteiro(s.umUp, 0) || !inteiro(s.tentativas, 0)) return null;
  if (typeof s.conducao !== 'string' || typeof s.nave !== 'string' || typeof s.ensinou !== 'boolean') return null;
  if (!Array.isArray(s.mao) || !s.mao.every((c) => typeof c === 'string')) return null;
  return {
    v: 1, fase: s.fase, conducao: s.conducao, nave: s.nave, pontos: s.pontos, mao: [...s.mao], estoque: s.estoque, ensinou: s.ensinou,
    umUp: s.umUp, modelo: s.modelo ?? null, pintura: s.pintura ?? null, tentativas: s.tentativas,
    ...(typeof s.run === 'string' && s.run && s.run.length <= 64 ? { run: s.run } : {}),
  };
}

/**
 * The save back into the registry, as the stage entry will read it: its hand and stock become the ENTRY checkpoints of
 * its stage (so `entrarNaFase` gives them, and a retry gives them back), the attempts go on, and there is no door.
 */
export function reporSalvo(reg: Reg, s: Salvo): void {
  reg.set(REG.mao, [...s.mao]);
  reg.set(REG.maoEntrada, { [s.fase]: [...s.mao] });
  reg.set(REG.estoque, s.estoque);
  reg.set(REG.estoqueEntrada, { [s.fase]: s.estoque });
  reg.set(REG.ensinou, s.ensinou);
  reg.set(REG.umUp, s.umUp);
  if (s.modelo !== null) reg.set(REG.modelo, s.modelo);
  if (s.pintura !== null) reg.set(REG.pintura, s.pintura);
  reg.set(REG.tentativas, s.tentativas);
  reg.set(REG.porta, null);
  // Ginga: the same run goes on, in a session that CONTINUED (a save from before the ids starts a new one)
  reg.set(REG.run, s.run ?? novoRunId());
  reg.set(REG.continuou, true);
}
