import Phaser from 'phaser';
import { Medidas } from '../../systems/Medidas.ts';
import { CartasScene } from '../../scenes/CartasScene.ts';
import { mao } from '../../cartas.ts';
import { estoque } from '../../estoqueEstrelas.ts';
import { ehPartidaDeAtalho } from '../draftDevRegras.ts';
import { tentativas } from '../../campanha.ts';
import { RegistroLuta, rotuloDe, type CenaVista } from './RegistroLuta.ts';
import { criarEnvio, type Envio } from './envio.ts';
import { MontadorDeMesa, linhaDeGolpe, resultadoDaFase } from './linhas.ts';
import type { GanchoRegistro } from './tipos.ts';

/**
 * `?registro` (DEV — spec 2026-11-26-medicao-das-lutas §3): every start of the Game scene gets a fresh fight recorder.
 * The scene's `Medidas` (the sandbox's counter, which the scene already feeds with the effective damage per source) is
 * created when the scene has none of its own; the sandbox keeps its own. `window.__registro` = the current recorder.
 *
 * THE PLAYTEST (05/12, spec 2026-12-05-playtest-registro): the same `?registro` also writes to the disk, the moment
 * each thing happens (`envio.ts` → the dev server): the stage's start and end, every blow (in the stage or the fight),
 * every boss fight (finished or not), every cards' table. A person always writes; a robot (`navigator.webdriver`) only
 * with `?registro=playtest` (the in-game test) — the robots' fights stay out of his folder. The sandbox never writes.
 */
export function ligarRegistro(game: Phaser.Game): void {
  const params = new URLSearchParams(location.search);
  if (!params.has('registro')) return;
  const robo = navigator.webdriver === true;
  const envio = !robo || params.get('registro') === 'playtest' ? criarEnvio() : null;
  if (envio) {
    envio.enviar({ tipo: 'sessao', url: location.href, teste: robo });
    ligarMesas(game, envio);
  }
  const tentar = (): void => {
    const sc = game.scene.getScene('Game');
    if (!sc) {
      setTimeout(tentar, 100);
      return;
    }
    sc.events.on(Phaser.Scenes.Events.CREATE, () => montar(sc, envio));
    if (game.scene.isActive('Game')) montar(sc, envio);
  };
  tentar();
}

/** The Game scene as the playtest reads it (GameScene's fields are private: a structural view). */
interface CenaPlaytest extends CenaVista {
  registro: GanchoRegistro | null;
  sandbox: unknown;
  practice: boolean;
  /** 06/12: the boss door this start resumes from (TRY FROM THE BOSS), or null */
  porta: unknown;
  handling: string;
  shipId: string;
  lives: number;
  bombs: number;
  over: boolean;
  pecas?: { pegas: number };
  totalScore(): number;
}

function montar(sc: Phaser.Scene, envio: Envio | null): void {
  const v = sc as unknown as CenaPlaytest;
  if (!v.sandbox) v.medidas = new Medidas(() => sc.time.now);
  const r = new RegistroLuta(v, [...mao(sc.registry)]);
  (window as unknown as { __registro: RegistroLuta }).__registro = r;
  const gravar = envio && !v.sandbox ? envio : null;
  const fase = v.stage.id;
  const estado = (): Record<string, unknown> => ({
    vidas: v.lives,
    bombas: v.bombs,
    estrelas: estoque(sc.registry),
    pegas: v.pecas?.pegas ?? 0,
    pontos: v.totalScore(),
    mao: [...mao(sc.registry)],
  });
  gravar?.enviar({
    tipo: 'fase_inicio',
    t: Math.round(sc.time.now),
    fase,
    treino: v.practice,
    conducao: v.handling,
    nave: v.shipId,
    atalho: ehPartidaDeAtalho(sc.registry),
    // 06/12: an attempt that starts at the boss door, and the run's attempts so far (`campanha.ts`)
    porta: !!v.porta,
    tentativas: tentativas(sc.registry),
    ...estado(),
  });
  v.registro = !gravar
    ? r
    : {
        golpe: (causa, absorvido, quem) => {
          r.golpe(causa, absorvido, quem);
          gravar.enviar({
            ...linhaDeGolpe({
              t: sc.time.now,
              fase,
              ataque: r.ataqueAgora(),
              causa,
              quem: rotuloDe(quem),
              x: Math.round(v.ship.x),
              y: Math.round(v.ship.y),
              absorvido,
              vidas: v.lives,
            }),
          });
        },
      };
  // the boss fight: written when the boss dies, or when the scene leaves with the fight unfinished
  let chefeGravado = false;
  const gravarChefe = (): void => {
    if (!gravar || chefeGravado || !r.comecouLuta) return;
    chefeGravado = true;
    gravar.enviar({ tipo: 'chefe', t: Math.round(sc.time.now), fase, ...r.resumo(), golpes: r.golpes() });
  };
  const vigiar = (): void => {
    if (r.terminouLuta) gravarChefe();
  };
  sc.events.on(Phaser.Scenes.Events.POST_UPDATE, r.quadro);
  sc.events.on(Phaser.Scenes.Events.POST_UPDATE, vigiar);
  sc.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    sc.events.off(Phaser.Scenes.Events.POST_UPDATE, r.quadro);
    sc.events.off(Phaser.Scenes.Events.POST_UPDATE, vigiar);
    gravarChefe();
    gravar?.enviar({
      tipo: 'fase_fim',
      t: Math.round(sc.time.now),
      fase,
      resultado: resultadoDaFase(v.over, v.lives),
      medidas: v.medidas?.resumo() ?? null,
      ...estado(),
    });
  });
}

/** The cards' tables (a stage's or a cutscene's, in the world or in the HD game): one `mesa` line per table chosen. */
function ligarMesas(game: Phaser.Game, envio: Envio): void {
  const montador = new MontadorDeMesa();
  const cenas = (): string[] =>
    game.scene.scenes
      .filter((s) => s.scene.key !== 'Cartas' && (s.sys.isActive() || s.sys.isPaused()))
      .map((s) => s.scene.key);
  CartasScene.registro = {
    abriu: (titulo, opcoes) => montador.abrir(titulo, opcoes, cenas(), estoque(game.registry), mao(game.registry)),
    rerrolou: (novas) => montador.rerrolar(novas),
    escolheu: (id) => {
      const linha = montador.escolher(id, estoque(game.registry));
      if (linha) envio.enviar({ ...linha });
    },
  };
}
