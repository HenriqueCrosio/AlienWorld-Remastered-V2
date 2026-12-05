import type Phaser from 'phaser';

/**
 * What the Game scene tells the fight recorder (spec 2026-11-26-medicao-das-lutas §3). DEV only: the scene holds it
 * as `registro: GanchoRegistro | null` (null outside `?registro`) and imports this file with `import type` alone, so
 * nothing of the recorder reaches the player's build.
 */
export interface GanchoRegistro {
  /** A blow that got through `damageShip`: its cause (the call site), whether the cards' hull took it, and who hit. */
  golpe(causa: string, absorvido: boolean, quem?: Phaser.GameObjects.GameObject): void;
}

/**
 * What the cards' table tells the playtest (05/12, spec 2026-12-05-playtest-registro §4). DEV only: `CartasScene`
 * holds it as a static `registro: GanchoMesa | null` (null outside `?registro`) and imports this file with `import type`.
 */
export interface GanchoMesa {
  /** the table is on screen with these offers */
  abriu(titulo: string, opcoes: readonly string[]): void;
  /** a reroll gave these */
  rerrolou(novas: readonly string[]): void;
  /** the card taken (before the hand gets it) */
  escolheu(id: string): void;
}
