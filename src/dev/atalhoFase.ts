import type Phaser from 'phaser';
import { lerAtalhoFase } from './fasesDev.ts';
import { maoPorNome } from './maos.ts';
import { carregar } from '../sandbox/config.ts';
import { comDraft } from './draftDev';

/**
 * `?fase=besta3&mao=mediana` (dev — spec 2026-11-24-besta-refeita §7): the boss's stage opens straight into the fight
 * (the practice), the scene walks the boss to that phase (`devFase` → `IrParaFase`), with that hand (`devMao`). Only in
 * dev: `main.ts` imports this under `import.meta.env.DEV`. Without `?mao=`, the dev draft first (spec 2026-12-01).
 */
export function ligarAtalhoFase(game: Phaser.Game): void {
  const a = lerAtalhoFase(new URLSearchParams(location.search));
  if (!a) return;
  // (waits for the menu: stopping the Boot halfway would leave the game without textures — the sandbox's rule)
  const tentar = (): void => {
    if (!game.scene.isActive('Menu')) {
      setTimeout(tentar, 100);
      return;
    }
    const devMao = a.mao ? maoPorNome(a.mao, carregar().niveis, a.stage, a.fase === 'aranha') : undefined;
    // THE DEV DRAFT (spec 2026-12-01-draft-de-dev): without `?mao=`, the tables of this point of the campaign open over
    // the menu first (off under a robot: `draftLigado`)
    comDraft(game.scene.getScene('Menu'), { stage: a.stage, practice: a.salto === undefined, salto: a.salto, mao: devMao }, (mao) => {
      game.scene.getScenes(true).forEach((s) => s.scene.stop());
      // (the menu is PAUSED under the tables — `getScenes(true)` does not list it)
      game.scene.stop('Menu');
      // a stage MOMENT (`?fase=aranha`, 30/11): the stage itself, the clock jumped — not the practice, no boss phase
      if (a.salto !== undefined) {
        game.scene.start('Game', { stage: a.stage, ship: 'humana', handling: 'diegetico', practice: false, devSalto: a.salto, devMao: mao });
        return;
      }
      game.scene.start('Game', {
        stage: a.stage,
        ship: a.stage === 1 ? undefined : 'humana',
        handling: 'diegetico',
        practice: true,
        devFase: a.fase,
        devMao: mao,
      });
    });
  };
  tentar();
}
