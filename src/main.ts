import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH } from './config';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { GameScene } from './scenes/GameScene';
import { InterludeScene } from './scenes/InterludeScene';
import { Interlude2Scene } from './scenes/Interlude2Scene';
import { Interlude3Scene } from './scenes/Interlude3Scene';
import { Interlude4Scene } from './scenes/Interlude4Scene';
import { GameOverScene } from './scenes/GameOverScene';
import { CartasScene } from './scenes/CartasScene';
import { ArquivoScene } from './scenes/ArquivoScene';
import { BootHDScene } from './scenes/BootHDScene';
import { HangarScene } from './scenes/HangarScene';
import { PausaScene } from './scenes/PausaScene';
import { carregarFontes } from './fonte';
import { criarCamadaHD } from './uiHD';
import { lerControle } from './entrada/controle';
import { ligarAvisoDoControle } from './entrada/aviso';
import { carregamentoComecou } from './carregamento';
import { ligarPlataforma } from './plataforma/partida';

// As fontes das três vozes carregam (e a Silkscreen é assada) ANTES do jogo nascer: o 1º texto já sai nítido.
await carregarFontes();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: COLORS.bgDeep,

  // Sem estas duas, a pixel art vira borrão.
  pixelArt: true,
  roundPixels: true,

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },

  physics: {
    default: 'arcade',
    arcade: { gravity: { x: 0, y: 0 }, debug: false },
  },

  scene: [BootScene, MenuScene, HangarScene, GameScene, InterludeScene, Interlude2Scene, Interlude3Scene, Interlude4Scene, GameOverScene, CartasScene, ArquivoScene, PausaScene],
});

// THE CONTROLLER (14/11, block M2): one read per frame, before the scenes (`entrada/controle.ts`).
game.events.on(Phaser.Core.Events.PRE_STEP, lerControle);
ligarAvisoDoControle(game);
// GINGA (07/12): greets the site that frames the game, if any — outside it, nothing happens (`plataforma/partida.ts`)
ligarPlataforma();

// Em dev, expõe o jogo para inspeção externa (probe headless, console do navegador).
if (import.meta.env.DEV) {
  (window as unknown as { __game: Phaser.Game }).__game = game;
  // O SANDBOX (só em dev): `?sandbox` na URL, ou X no menu. Import dinâmico — fora do build do jogador.
  void import('./sandbox/iniciar.ts').then((m) => m.ligarSandbox(game));
  // A SERPENTE DIRETO NA LUTA (só em dev): `?serpente=A&hab=raio` (spec das habilidades §5.6).
  void import('./entities/serpente/atalho.ts').then((m) => m.ligarAtalhoSerpente(game));
  // A FASE DE UM CHEFÃO DIRETO (só em dev): `?fase=besta3&mao=mediana` (spec 2026-11-24-besta-refeita §7).
  void import('./dev/atalhoFase.ts').then((m) => m.ligarAtalhoFase(game));
  // O REGISTRO DA LUTA (só em dev): `?registro` (spec 2026-11-26-medicao-das-lutas §3).
  void import('./dev/registro/ligar.ts').then((m) => m.ligarRegistro(game));
}

// A CAMADA HD por cima do mundo (`uiHD.ts`): o texto das três vozes e a mesa. O mundo carrega os assets enquanto
// ela nasce (ela fica pronta bem antes do menu, que é o 1º a escrever); se falhar, o texto fica no mundo.
// DEV: `?semhd` abre o jogo SEM a camada HD — o plano B do menu e do texto (a sonda do menu passa por ele).
const semHD = import.meta.env.DEV && new URLSearchParams(location.search).has('semhd');
// THE LOADING SCREEN (block M4): the code and the fonts are here; the two loaders report from now on.
carregamentoComecou(semHD);
if (!semHD) void criarCamadaHD(game, [BootHDScene, CartasScene]);
