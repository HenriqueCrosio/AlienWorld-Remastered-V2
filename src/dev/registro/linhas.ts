/**
 * THE PLAYTEST'S LINES (05/12, spec 2026-12-05-playtest-registro §4), pure: how a stage ended, the blow line, and the
 * table line (built across the open, the rerolls and the choice). No Phaser (`scripts/test-playtest-linhas.mjs`).
 */

export type Resultado = 'venceu' | 'morreu' | 'saiu';

/**
 * How the stage left the screen: `over` with lives = the victory (`GameScene.victory`); `over` without lives = the
 * death (`gameOver` runs only at 0 lives); not `over` = he left (the menu, a retry from the pause, a dev restart).
 */
export function resultadoDaFase(over: boolean, vidas: number): Resultado {
  if (!over) return 'saiu';
  return vidas > 0 ? 'venceu' : 'morreu';
}

export interface DadosGolpe {
  t: number;
  fase: number;
  /** the boss's attack then; null = out of the boss fight */
  ataque: string | null;
  causa: string;
  quem: string;
  x: number;
  y: number;
  absorvido: boolean;
  /** the lives after the blow */
  vidas: number;
}

export interface LinhaGolpe extends Omit<DadosGolpe, 't'> {
  tipo: 'golpe';
  t: number;
  luta: boolean;
}

/** A blow, in the stage or in the fight. */
export function linhaDeGolpe(g: DadosGolpe): LinhaGolpe {
  return {
    tipo: 'golpe',
    t: Math.round(g.t),
    fase: g.fase,
    luta: g.ataque !== null,
    ataque: g.ataque,
    causa: g.causa,
    quem: g.quem,
    x: g.x,
    y: g.y,
    absorvido: g.absorvido,
    vidas: g.vidas,
  };
}

export interface LinhaMesa {
  tipo: 'mesa';
  titulo: string;
  /** the scenes alive under the table (the stage or the cutscene that opened it) */
  cenas: string[];
  /** every set of offers: the first and each reroll */
  rolagens: string[][];
  rerrolagens: number;
  escolhida: string;
  estrelasAntes: number;
  estrelasDepois: number;
  maoDepois: string[];
}

/**
 * One table at a time: opened, rerolled 0..n times, closed by a choice. A table left by the pause's QUIT never closes:
 * the next open replaces it.
 */
export class MontadorDeMesa {
  private aberta: { titulo: string; cenas: string[]; rolagens: string[][]; estrelas: number; mao: string[] } | null = null;

  abrir(titulo: string, opcoes: readonly string[], cenas: readonly string[], estrelas: number, mao: readonly string[]): void {
    this.aberta = { titulo, cenas: [...cenas], rolagens: [[...opcoes]], estrelas, mao: [...mao] };
  }

  rerrolar(novas: readonly string[]): void {
    this.aberta?.rolagens.push([...novas]);
  }

  escolher(id: string, estrelas: number): LinhaMesa | null {
    const a = this.aberta;
    if (!a) return null;
    this.aberta = null;
    return {
      tipo: 'mesa',
      titulo: a.titulo,
      cenas: a.cenas,
      rolagens: a.rolagens,
      rerrolagens: a.rolagens.length - 1,
      escolhida: id,
      estrelasAntes: a.estrelas,
      estrelasDepois: estrelas,
      maoDepois: [...a.mao, id],
    };
  }
}
