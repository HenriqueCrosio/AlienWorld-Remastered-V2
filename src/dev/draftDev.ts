import type Phaser from 'phaser';
import { mao, mesaDaCutscene } from '../cartas';
import { mesasDoAtalho, zerarParaAtalho, type AlvoDraft } from './draftDevRegras';

/**
 * THE DEV DRAFT (01/12, spec `2026-12-01-draft-de-dev-design`): the tables before a shortcut's stage. DEV ONLY.
 *
 * On for a person; off under a robot (`navigator.webdriver`, the Playwright) unless the URL has `?draft=1` — the ~50
 * scripts that press the menu keys or open `?fase=` stay as they were.
 */
export function draftLigado(): boolean {
  if (!import.meta.env.DEV) return false;
  return !navigator.webdriver || new URLSearchParams(location.search).has('draft');
}

/**
 * How every dev stage shortcut starts. Off: `iniciar` right away with the given hand (today's path). On: the hand and
 * the checkpoints zeroed, the run marked; with a given hand (`?mao=`) no tables; otherwise the tables of this point of
 * the campaign, one after the other over the paused `scene` (the alien reset's way, `resetDaAlien`), then `iniciar`
 * with the hand picked. SAIR from a table's pause gives the menu back, with no stage.
 */
export function comDraft(scene: Phaser.Scene, alvo: AlvoDraft, iniciar: (devMao: string[] | undefined) => void): void {
  if (!draftLigado()) {
    iniciar(alvo.mao ? [...alvo.mao] : undefined);
    return;
  }
  zerarParaAtalho(scene.registry);
  if (alvo.mao) {
    iniciar([...alvo.mao]);
    return;
  }
  const mesas = mesasDoAtalho(alvo);
  if (!mesas.length) {
    iniciar([]);
    return;
  }
  // the menu stops while the tables are open: its ENTER must not start a campaign under the table
  scene.scene.pause();
  const proxima = (i: number): void => {
    if (i >= mesas.length) {
      iniciar(mao(scene.registry));
      return;
    }
    const { titulo, mesa } = mesas[i];
    mesaDaCutscene(scene, `${titulo} · ${i + 1}/${mesas.length}`, mesa, () => proxima(i + 1), () => {
      scene.input.keyboard?.resetKeys();
      scene.scene.resume();
    });
  };
  proxima(0);
}
