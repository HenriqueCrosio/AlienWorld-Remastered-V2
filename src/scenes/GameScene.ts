import Phaser from 'phaser';
import { vibrar } from '../entrada/controle';
import { abrirPausa, ligarPausa, pausaAberta } from '../pausa/abrirPausa';
import { DERROTA } from '../pausa/numerosPausa';
import { medalhaDe, registrarRecorde } from '../placar';
import { claraoDe } from '../systems/clarao/Clarao';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, SCROLL_SPEED } from '../config';
import { Starfield } from '../Starfield';
import { Parallax } from '../Parallax';
import { resetVariantCache } from '../art';
import { pixelText } from '../ui';
import { Music } from '../systems/Music';
import { forcaNoLugar, lugarDaCena } from '../som/acustica';
import { Som, type Laco } from '../som/Som';
import { ESTRONDO_MUSICA_ABAFADA, daNaveNaCena, estrondoDaNave, naveDoSom, somDaNave, type NaveSom } from '../som/somDaNave';
import { SONS } from '../som/catalogoSons';
import { somDaMorte, somDoAcerto } from '../som/somDaExplosao';
import { InputReader } from '../input';
import { Fx } from '../systems/Fx';
import { tipoDoMaterial } from '../systems/explosoes/tipoExplosao';
import { Atmosfera } from '../systems/atmosfera/Atmosfera';
import { MS_DA_TROCA, PERFIL_DA_PINTURA, type ChavePintura } from '../systems/atmosfera/perfis';
import { Moldura } from '../systems/Moldura';
import { PrimeiroPlanoF4 } from '../systems/PrimeiroPlanoF4';
import { DerivaF4 } from '../systems/DerivaF4';
import { RaizesPorta } from '../systems/RaizesPorta';
import { WeaponSystem, type OrigemProjetil } from '../systems/WeaponSystem';
import { EnemySystem, type EnemyKind } from '../systems/EnemySystem';
import { nuvemDeDrones } from '../systems/enxame';
import { PickupSystem } from '../systems/PickupSystem';
import { TerrainSystem, GROUND_Y, type PropKind } from '../systems/TerrainSystem';
import { Bombas } from '../systems/Bombas';
import { JanelaDeDano, tetoPorSegundo } from '../tetoDeDano';
import { DebrisSystem, MINE_BLAST_RADIUS, type HazardKind } from '../systems/DebrisSystem';
import {
  StageDirector,
  STAGES,
  type StageDef,
  type StageEvent,
  type Zone,
} from '../systems/StageDirector';
import { Boss, type StageBoss } from '../entities/Boss';
import { explosaoDaQueda } from '../f1/chefeF1';
import { PLANTIO_F1 } from '../f1/numerosF1';
import { cadeiaDaMorte, estouroDaMorte, MORTE_F1, morteF1Pronta } from '../f1/morteChefeF1';
import { BossCapitania } from '../entities/BossCapitania';
import { BossSerpente } from '../entities/BossSerpente';
import { LUTA as LUTA_SERPENTE } from '../entities/numerosSerpente';
import { BossNucleo } from '../entities/BossNucleo';
import { Golfinho, type SentidoGolfinho } from '../entities/Golfinho';
import { BarraCurta } from '../systems/BarraCurta';
import { Agua } from '../systems/Agua';
import { Esfincter } from '../entities/esfincter';
import { SHIPS, DEFAULT_SHIP, naveEscolhida, visualDaNave } from '../ships';
import { CartasEmJogo } from '../systems/CartasEmJogo';
import { entrarNaFase, mao } from '../cartas';
import { definirEstoque, estoque } from '../estoqueEstrelas';
import { FASE_MIN_SALVO, REG, apagarSalvo, esquecerPorta, gravarSalvo, guardarPorta, portaDa, salvoDaEntrada, tentarDeNovo, type Porta } from '../campanha';
import { entrouNaFase, terminouSessao, type Momento } from '../plataforma/partida';
import { guardaDoNavegador } from '../menu/qualMenu';
import type { ConfigSandbox } from '../sandbox/config.ts';
import type { DevSerpente } from '../entities/serpente/atalho';
import { SandboxArena } from '../systems/SandboxArena';
import { Medidas } from '../systems/Medidas';
import type { GanchoRegistro } from '../dev/registro/tipos.ts';
import { PecasEmJogo, colecaoCompleta, reiniciarJogada, temUmUp } from '../pecas';
import { resetBody, type ConduçãoId, type FlightController, type InputState } from '../flight/FlightController';
import { SUBIDA, SubidaF1 } from './subidaF1';
import { DescidaRombo } from '../fx/descidaRombo';
import { FlapController } from '../flight/FlapController';
import { FreeController } from '../flight/FreeController';
import { NUMEROS } from '../data/numerosCartas';
import { fatorDeVelocidade, lentidaoAte } from '../elitesRegras';
import { Esporos } from '../entities/elites/Esporos';
import type { LugarElite } from '../entities/elites/tipos';
import { ELITES } from '../data/numerosElites';
import { MorteDaNave, type OpcoesMorte } from '../systems/morte/MorteDaNave';
import { MORTE, ESTILOS_MORTE, estiloDaNave, type EstiloMorte } from '../systems/morte/numerosMorte';
import { Destrocos } from '../systems/morte/Destrocos';
import { ENGUIA } from '../f3/enguiaCilindro';
import { contatoNaTela, foraDaTela } from '../systems/telaVisivel';
import { CampoDaBorda, REPULSAO, type Ima } from '../flight/repulsao';
import { INVESTIDA } from '../data/numerosInvestida';
import { pontaDeLanca } from '../entities/investida';
import { PresencaDoChefe } from '../som/PresencaDoChefe';
import { AmbienteDaFase } from '../som/AmbienteDaFase';
import { CENA_DEPOIS, MOTOR, motorTosse, motorVivo, sonsDaCena } from '../som/regrasMundo';
import { IrParaFase } from '../dev/irParaFase';
import { ehPartidaDeAtalho, maoDeEntradaDev } from '../dev/draftDevRegras';
import { cascoMorde, quemTocaNave } from '../systems/colisao/colisaoPeloDesenho';
import { CHEFOES, DESTROCOS, ESTILO_DA_VARIANTE, PADRAO, PADRAO_DO_TIPO, PECAS, SEPARACAO, type Classe, type Estilo, type Material, type Variante, type VarianteFerrugem, type VarianteRocha } from '../systems/morte/numerosDestrocos';

/**
 * Who decides the handling: the world (`diegetico` — LEGACY in the menu: the F1's flap, the homage to the old Alien World,
 * then free flight) or the player (`free`, free flight everywhere). 06/12, his call: the flap-the-whole-game mode is gone
 * (*"O flap o jogo toda pode retirar completamente"*); a remembered or saved `'flap'` falls back to `diegetico`.
 */
export type HandlingMode = 'diegetico' | 'free';

/**
 * The sonic boom that OPENS the F1 (block SOUND, his ask): it plays first and alone, the music dips under it, the
 * engine comes in after (ms). Tuned with him playing.
 */
/** ms: the climb out of the atmosphere opens the acoustics to space over this long (sheet 7). */
const SAIDA_ABRE_O_ESPACO_MS = 3500;

/** ms after the stage starts: the 1-UP's chime (sheet 6), once the stage has come in. */
const VIDA_EXTRA_APOS_MS = 1500;

const ESTRONDO = {
  musicaVoltaEm: 2200,
  musicaVoltaMs: 1800,
  motorEntraEm: 2000,
  motorSobeMs: 1500,
};

/** Os quatro tempos de uma câmera lenta, em ms de relógio cru (ver `GameScene.camaraLenta`). */
interface CurvaLenta {
  impactoMs: number;
  desceMs: number;
  seguraMs: number;
  voltaMs: number;
}

interface PendingWave {
  kind: EnemyKind;
  left: number;
  spacing: number;
  timer: number;
  y: number;
}

/**
 * O executor de uma fase — QUALQUER fase.
 *
 * Esta cena não conhece a Fase 1 nem a Fase 2: ela recebe uma `StageDef` e a executa. O que
 * muda entre fases é DADO (o roteiro, a zona, o chefão, o fundo), não código — foi o que
 * permitiu a Fase 2 entrar sem um único `if (fase === 2)` aqui dentro.
 *
 * A condução é uma PROPRIEDADE DO AMBIENTE: atmosfera tem gravidade → flap; vácuo não tem →
 * voo livre. A Fase 1 é jogada no flap (é o berço da condução, e é o Alien World v2) e a
 * atmosfera só rompe DEPOIS de matar a torre — a zero-G é a recompensa. A Fase 2 já começa
 * no vácuo: o jogador herda a zero-G que acabou de ganhar.
 */
export class GameScene extends Phaser.Scene {
  private ship!: Phaser.Physics.Arcade.Sprite;
  private terrain!: TerrainSystem;
  private debris!: DebrisSystem;
  private starfield!: Starfield;
  private parallax!: Parallax;
  /** A moldura da F4: a curva do vão e a faixa contínua. Ver `Moldura`. */
  private moldura!: Moldura;
  /** O primeiro plano da F4: silhuetas orgânicas na faixa da borda, sem cruzar a superfície. Ver `PrimeiroPlanoF4`. */
  private primeiroPlanoF4!: PrimeiroPlanoF4;
  /** Os ossos e coágulos boiando atrás da borda, escuros e lentos. Ver `DerivaF4`. */
  private derivaF4!: DerivaF4;
  /** A soleira do núcleo (F4, M4): a garganta, o gás e o estouro. Ver `Esfincter`. */
  private esfincter!: Esfincter;
  /** O overlap bala×gás, vivo só enquanto a garganta existe. Ver `spawnGarganta`. */
  private colisorGas?: Phaser.Physics.Arcade.Collider;
  private reader!: InputReader;
  private weapons!: WeaponSystem;
  private enemies!: EnemySystem;
  private pickups!: PickupSystem;
  private fx!: Fx;
  /** A névoa, a luz e o grão (Fatia 9). Lido pela sonda. */
  private atm!: Atmosfera;
  /** A pintura cujo perfil está aplicado — quando a do `Parallax` muda, o tom troca. */
  private pinturaAtm: ChavePintura | null = null;
  private director!: StageDirector;
  private boss: StageBoss | null = null;
  /** O mini-chefão da câmara B da Fase 4 (spec 2026-09-11). `null` fora da arena dele. */
  private golfinho: Golfinho | null = null;
  /** O som do lugar (folha 8): o fundo de cada lugar e os efeitos presos ao que a tela mostra. */
  /** the boss being there: her bed, her calls, her pain (02/12) */
  private presenca!: PresencaDoChefe;
  private ambiente!: AmbienteDaFase;
  /** Há elite em cena (o primeiro plano está atenuado)? Zerado no `create` — a instância da cena é reaproveitada. */
  private eliteEmCena = false;
  /** A água da arena do golfinho. Existe em toda fase; só a Fase 4 manda encher. */
  private agua!: Agua;
  /** O `t` que o relógio da fase não passa enquanto o golfinho viver (`seguraEm` do roteiro). */
  private golfinhoSeguraEm = Infinity;
  /**
   * A ARANHA DO CASCO na arena do golfinho (30/11, spec 2026-11-30-aranha-arena §2.1): a do roteiro (o evento
   * `miniboss` da F3), o `t` que o relógio não passa enquanto ela viver, e a barra curta dela.
   */
  private aranha: Phaser.Physics.Arcade.Sprite | null = null;
  private aranhaSeguraEm = Infinity;
  private barraAranha: BarraCurta | null = null;
  private golfinhoColliders: Phaser.Physics.Arcade.Collider[] = [];
  /**
   * O relógio do DUELO (s desde que o golfinho nasceu; bloco H): os outros da espécie passam ao fundo nele, não no da
   * fase (preso em 49,5 enquanto ele vive). Segue depois da morte só enquanto a água drena; `null` com a câmara seca.
   */
  private relogioDoDuelo: number | null = null;
  private stage!: StageDef;
  /** A nave escolhida na interlude. Ela DEFINE a arma base (src/ships.ts). */
  private shipId: string = DEFAULT_SHIP;
  /** PROTÓTIPO DAS CARTAS (feat/cartas-preview): as mesas e os efeitos em jogo. */
  private cartas!: CartasEmJogo;
  private bombas!: Bombas;
  /**
   * O TETO DE DANO do chefão em luta (29/11, spec `2026-11-29-teto-de-dano-e-bomba-design.md`): a janela de 3 s dele,
   * presa a QUEM (`destrocos.quem`) — o Guardião que vira a Besta troca de janela; zera quando o chefão nasce.
   */
  private tetoChefe: { quem: string; janela: JanelaDeDano | null } | null = null;
  /** PROTÓTIPO DAS CARTAS: as 3 peças da fase (as "moedas-estrela") — a coleção completa evolui a nave. */
  private pecas!: PecasEmJogo;

  private controller!: FlightController;
  private readonly controllers: Record<ConduçãoId, FlightController> = {
    flap: new FlapController(),
    free: new FreeController(),
  };

  private handling: HandlingMode = 'diegetico';
  private zone: Zone = 'atmosfera';
  /** Treino de chefão: pula direto para a luta e reinicia nela. */
  private practice = false;
  /** THE BOSS DOOR (06/12, spec 2026-12-06-checkpoint-continuar): the door this start resumes from (TRY FROM THE BOSS), or null */
  private porta: Porta | null = null;
  /** this attempt's door is already kept (or this start is the door's own) */
  private portaGuardada = false;
  /** the points the stage had won at the door, its multiplier already applied (`totalScore`) */
  private pontosDaPorta = 0;
  /** a run born from a dev start (a shortcut, `?fase=`, `?mao=`, a moment): it never touches the CONTINUE save */
  private partidaDeDev = false;
  /** DEV (spec 2026-11-24-besta-refeita §7): walks the boss to the phase of `?fase=` or of key 8's restart. */
  private devIrPara: IrParaFase | null = null;
  /** DEV: the stage MOMENT this entry jumped to (`?fase=aranha` → 59; key 8 restarts there); null = none */
  private devSalto: number | null = null;
  /** Veio do hangar, com a decolagem já ouvida na tela preta. */
  private decolou = false;
  /** O SANDBOX de dev, se a fase foi aberta por ele (ver `src/sandbox/`). */
  private sandbox: ConfigSandbox | null = null;
  /** O ATALHO DA SERPENTE de dev (ver `entities/serpente/atalho.ts`), se a luta foi aberta por ele. */
  private serpenteDev: DevSerpente | null = null;
  private arena: SandboxArena | null = null;
  /** As MEDIDAS do sandbox (dano por fonte, abates, recebidos) — só existem nele. */
  medidas: Medidas | null = null;
  /** DEV (`?registro`, spec 2026-11-26-medicao-das-lutas §3): the fight recorder, set by `src/dev/registro/ligar.ts`. */
  registro: GanchoRegistro | null = null;

  private hud!: Phaser.GameObjects.Text;
  private banner!: Phaser.GameObjects.Text;
  /** A faixa escura discreta atrás do banner de ato. */
  private bannerFaixa!: Phaser.GameObjects.Rectangle;
  /** A faixa de progresso da fase: o preenchimento (o trilho é estático, criado no create). */
  private progressFill!: Phaser.GameObjects.Rectangle;
  /** Calor e giro da HMG. Só aparecem quando a arma equipada tem cano giratório. */
  private heatBg!: Phaser.GameObjects.Rectangle;
  private heatBar!: Phaser.GameObjects.Rectangle;
  private spoolBar!: Phaser.GameObjects.Rectangle;

  private waves: PendingWave[] = [];
  /** The drone clouds' births still to come (`enxame` events, `systems/enxame.ts`): seconds left, height. */
  private enxame: { timer: number; y: number }[] = [];
  private propRate = 0;
  private propMix: (PropKind | 'vago')[] = [];
  private propTimer = 0;
  /** O mesmo par para os destroços flutuantes do vácuo (ver DebrisSystem). */
  private hazardRate = 0;
  private hazardMix: HazardKind[] = [];
  private hazardTimer = 0;
  /** Corredores da F4: pares chão+teto com vão garantido (evento `corredor`). */
  private corredorRate = 0;
  private corredorGap = 0;
  private corredorTimer = 0;
  /** Até quando (ms de `time.now`) a nave voa LENTA — o esporo do Tubo (spec F4 §9.3). */
  private lentaAte = 0;
  private esporos!: Esporos;
  /**
   * A MARÉ DA CÂMARA DO GOLFINHO (14/09) — que mesa o corredor planta, e como ela entra.
   *
   * O pedido dele, na ordem em que acontece: *"antes do mapa encher de água, quero que coloque um
   * efeito nas mesas para retraírem; quando o mapa encher de água, quero que utilize novas mesas
   * [fundo do mar]… assim que o golfinho for morto, as mesas vão explodir e afundar, voltando depois
   * gradualmente as antigas"*.
   *
   *   `aco`        a fase normal: a mesa de aço, nascendo no lugar
   *   `recolhendo` a água começou a subir: as de aço entraram na parede e NADA nasce até ela encher
   *   `mar`        câmara cheia: a mesa do mar, emergindo da parede
   *   `voltando`   o golfinho morreu: as do mar afundaram, e as de aço voltam emergindo aos poucos
   *
   * ⚠️ QUEM VIRA A MARÉ SÃO OS EVENTOS DA CÂMARA, NUNCA O RELÓGIO: o encher da água (`agua` no
   * roteiro, e a rede do `spawnGolfinho`) e o fim do golfinho (`encerrarGolfinho`). O relógio fica
   * preso em 49,5 enquanto o golfinho vive — um `t` aqui congelaria a maré junto.
   */
  private mare: 'aco' | 'recolhendo' | 'mar' | 'voltando' = 'aco';
  /** Em `voltando`: segundos até a primeira mesa de aço voltar. */
  private mareEspera = 0;
  /** Em `voltando`: quantos PARES de aço ainda nascem emergindo, antes de a fase voltar ao normal. */
  private mareParesEmergindo = 0;
  private elapsed = 0;
  /** No treino o relógio começa adiantado; o score não deve herdar esse tempo. */
  private clockOffset = 0;
  private score = 0;
  /** Total JÁ FECHADO das fases anteriores — a campanha pontua em cadeia, não fase a fase. */
  private scoreBase = 0;
  private lives = 3;
  /** Bombas da vida atual (GDD §5: 3 por vida). `K` detona: limpa tiros e fere tudo na tela. */
  private bombs = 3;
  /** Tomou dano nesta fase? O bônus de no-hit é pago na vitória (GDD §8). */
  private tookDamage = false;
  private invulnerableUntil = 0;
  /**
   * SEM DANO ATÉ (09/11, o cenário do casco, rodada 4): a janela do preto da virada da F3 — nada fere a nave do escurecer
   * ao fim do clarear (ele: *"não deixar o jogador tomar dano sem saber"*). Não é a invulnerabilidade: esta não pisca.
   */
  private semDanoAte = 0;
  /** A propulsão da nave (a animação do motor) — a base da versão `-azul` dos Propulsores (`tocarMotor`). */
  private animMotor: string | null = null;
  /** Which ship sounds (block SOUND: X-AELO / TERMINUS / CHARYBDIS) and its engine loop. */
  private naveSom: NaveSom = 'terminus';
  private motorSom: Laco | null = null;
  /** the engine follows the ship (`motorVivo`): s to the next look; not while it is still coming in (the F1's entrance) */
  private motorFalta = 0;
  private motorLivreEm = 0;
  private over = false;
  /**
   * A MORTE DA NAVE (26/10): os destroços desenhados pixel a pixel (`systems/morte/`). Enquanto ela corre, `over` já é
   * verdade (nada de comando, dano ou roteiro), mas o MUNDO continua andando por baixo — ver `atualizarMorte`.
   */
  private morte: MorteDaNave | null = null;
  /** A PERDA DE CASCO (26/10): a lasca de cada vida perdida que não é a última, no estilo da morte da nave. */
  private golpes: MorteDaNave[] = [];
  /**
   * OS DESTROÇOS DOS INIMIGOS (26/10, em mesa para ele decidir): a técnica da nave para comuns, elites, mini chefões
   * e chefões — a morte nos pixels deles e as lascas por limiar de vida (`systems/morte/Destrocos.ts`). Um por cena.
   */
  private destrocos!: Destrocos;
  /** Fumaça da nave avariada (última vida). Criada apagada; o relógio de 240ms a liga. */
  private fumaca!: Phaser.GameObjects.Particles.ParticleEmitter;

  /**
   * HITSTOP — o freeze-frame da morte de chefão (o "peso" do impacto).
   *
   * Técnica: pausamos o MUNDO (física, tweens, anims) mas NUNCA o relógio da cena — é a
   * armadilha clássica do hitstop: quem congela o `time` congela junto o timer que descongela.
   * Aqui `hitstopAte` é um instante do PRÓPRIO relógio do jogo (o `time` do update, que nada
   * pausa): enquanto ele não chega, o update devolve no primeiro frame e o mundo fica pregado;
   * quando passa, o próprio update rearma tudo. Nenhum `delayedCall` participa do descongelar,
   * então não há timer que possa ser congelado por engano.
   *
   * 0 = sem hitstop. Duração medida na revisão visual: 150ms — longo o bastante para registrar,
   * curto o bastante para não ler como engasgo (a sonda mede: probe-stage2/3/4 atravessam a
   * morte do chefão sem ajuste).
   */
  private hitstopAte = 0;

  /**
   * A CÂMERA LENTA DO ESTOURO (22/09). Quanto ainda falta da rampa, quanto ela durava e onde é o
   * piso da escala. `lentidaoRestante = 0` significa tempo normal.
   *
   * ⚠️ MEDIDOS EM MS DO RELÓGIO CRU, como o `hitstopAte`, e pela mesma razão: quem conta a volta
   * do tempo com o tempo já escalado nunca chega ao fim — a rampa desaceleraria a si mesma.
   */
  private lentidaoRestante = 0;
  private lentidaoTotal = 0;
  private lentidaoPiso = 1;

  /**
   * A CURVA DO ESTOURO DO ESFÍNCTER, em quatro tempos de relógio CRU (23/09). Pedido dele: *"quero
   * que os ms iniciais sejam normais para o jogador sentir a explosão e mais um pouco de câmera lenta
   * pois quero que o jogador tenha a possibilidade de ver os pedaços, depois ela continua na
   * velocidade normal para mostrar o tamanho da explosão"*.
   *
   * IMPACTO (normal: o baque) → DESCE (mergulha no piso) → SEGURA (no piso: os pedaços) → VOLTA
   * (sobe ao normal: o tamanho). A 1ª versão (22/09) era só a rampa `k²` de 820ms, lenta DESDE o
   * 1º quadro — e o baque, que é o que ele quer sentir primeiro, saía amortecido.
   */
  private static readonly LENTA_ESFINCTER: CurvaLenta = { impactoMs: 200, desceMs: 120, seguraMs: 1100, voltaMs: 600 };
  private static readonly LENTA_PISO = 0.3;
  /** A curva da rampa em curso: a do esfíncter, ou a da morte da nave (`MORTE.lenta`, 26/10). */
  private lentidaoCurva: CurvaLenta = GameScene.LENTA_ESFINCTER;

  /**
   * Do centro do pilar da junta ao centro do esfíncter, em px. Medida quadro a quadro nas linhas em
   * que o pilar invade o corredor: sobram 2px de folga, e a borda direita dela cai em +125,5, ainda
   * na primeira placa da câmara D (que é plana). Ver `spawnGarganta`.
   */
  private static readonly GARGANTA_DEPOIS_DO_PILAR = 80;
  private static readonly HITSTOP_BOSS_MS = 150;

  /**
   * A SUBIDA PARA O ZERO-G (bloco G, pedido dele em 20/10): *"trave a nave num angulo de 45 graus… como se ele tivesse
   * o bico apontado para cima"*. Entre o `breakAtmosphere` e a vitória, o ângulo deixa de seguir a velocidade vertical
   * e fica travado com o bico para cima, entrando suave. O CONTROLE CONTINUA na mão dele (a decisão fechada nº 3: o
   * zero-G é a recompensa com o controle na mão); o tiro sai reto, como já sai quando a nave inclina.
   */
  private static readonly SUBIDA_ANGULO = -45;
  private static readonly SUBIDA_ENTRA_MS = 400;
  /** Quando a subida começou (ms do relógio da cena), ou −1; e o ângulo de onde ela partiu. */
  private subidaDesde = -1;
  /** Segundos com a CAVERNA aberta (21/10): o horizonte da F1 recebe o relógio da fase menos isto. */
  private tempoNaCaverna = 0;
  private subidaAngulo0 = 0;
  /** 05/12: the ship flown by a script (the F1's climb, the way down the breach): no key reaches it and its body is off */
  private piloto: ((dt: number) => void) | null = null;
  private subida: SubidaF1 | null = null;
  private descida: DescidaRombo | null = null;
  /** the eel is dead and her breach is the way on: the world does not move again */
  private saidaPeloRombo = false;
  /** what was on the scene before the Tower began to die (the climb's black hides what the fight left: `cortarParaASubida`) */
  private antesDaMorte: Set<Phaser.GameObjects.GameObject> | null = null;
  private static readonly SEM_COMANDO: InputState = { up: false, down: false, left: false, right: false, flapPressed: false, firing: false, bombPressed: false, dashPressed: false };
  /** 05/12: the arrow over the breach comes this long after the eel's death is over (ms) */
  private static readonly SETA_DEPOIS_MS = 700;
  /** A hitbox da nave do jogador — IGUAL para toda nave e todo tier (ver o `setSize` no `create`). */
  private static readonly HITBOX_NAVE = { w: 21, h: 9 } as const;

  constructor() {
    super('Game');
  }

  create(data: {
    stage?: number;
    handling?: HandlingMode;
    practice?: boolean;
    ship?: string;
    /** O SANDBOX de dev (`src/sandbox/`): roteiro desligado, as ondas da montagem, teclas de dev, medidas. */
    sandbox?: ConfigSandbox;
    /** O ATALHO DA SERPENTE (só em dev, `?serpente=A&hab=raio`): a forma e a habilidade forçadas na luta da F3. */
    serpente?: DevSerpente;
    /** Total acumulado das fases anteriores (a campanha soma; a fase começa do checkpoint). */
    score?: number;
    /** Veio do hangar: a decolagem já soou inteira na tela preta, a fase entra com o próprio som. */
    decolou?: boolean;
    /** DEV: the boss phase to walk to as soon as the boss is up (`?fase=`, key 8's restart). */
    devFase?: string;
    /** DEV: the card hand of this entry (`?mao=`, key 8) — set after `entrarNaFase`, which zeroes the F1. */
    devMao?: string[];
    /** DEV: a stage MOMENT (`?fase=aranha`, 30/11): the clock jumps to this `t`, out of the practice. */
    devSalto?: number;
    /** TRY FROM THE BOSS (06/12): resume the stage at its boss door (`campanha.ts`), not at its entry. */
    porta?: boolean;
  }): void {
    this.decolou = data.decolou ?? false;
    this.eliteEmCena = false;
    // Fase desconhecida cai na 1: um link velho ou um `scene.start` errado não pode
    // derrubar o jogo numa tela preta.
    this.stage = STAGES[data.stage ?? 1] ?? STAGES[1];
    // the acoustics of the place (block SOUND): F1 in the atmosphere, F2/F3 the cabin, F4 the organic interior
    Som.trocarDeCena(lugarDaCena('Game', this.stage.id));
    // A Fase 1 acontece ANTES da escolha, então ela é sempre a nave padrão.
    this.shipId = SHIPS[data.ship ?? ''] ? data.ship! : DEFAULT_SHIP;

    this.handling = data.handling ?? 'diegetico';
    this.practice = data.practice ?? false;
    this.sandbox = data.sandbox ?? null;
    this.serpenteDev = data.serpente ?? null;
    this.devIrPara = import.meta.env.DEV && data.devFase ? new IrParaFase(data.devFase) : null;
    this.devSalto = import.meta.env.DEV && data.devSalto !== undefined && !this.practice ? data.devSalto : null;
    // A ZONA VEM DA FASE. É ela que decide a condução no modo diegético — e é por isso que a
    // Fase 2 começa em voo livre sem que ninguém escolha nada.
    this.zone = this.stage.zone;
    this.boss = null;
    this.golfinho = null;
    this.golfinhoSeguraEm = Infinity;
    this.golfinhoColliders = [];
    this.aranha = null;
    this.aranhaSeguraEm = Infinity;
    this.barraAranha = null;
    this.waves = [];
    this.enxame = [];
    // (04/12: the scene object is reused — what belongs to the run before must not stay)
    this.rapidos.clear();
    this.rastroRapido = null;
    this.ima = null;
    this.propRate = 0;
    this.propMix = [];
    this.propTimer = 0;
    this.hazardRate = 0;
    this.hazardMix = [];
    this.hazardTimer = 0;
    this.corredorRate = 0;
    this.corredorGap = 0;
    this.corredorTimer = 0;
    this.lentaAte = 0;
    this.mare = 'aco';
    this.mareEspera = 0;
    this.mareParesEmergindo = 0;
    this.elapsed = 0;
    this.subidaDesde = -1;
    this.piloto = null;
    this.subida = null;
    this.descida = null;
    this.saidaPeloRombo = false;
    this.antesDaMorte = null;
    this.tempoNaCaverna = 0;
    this.clockOffset = 0;
    this.score = 0;
    this.scoreBase = data.score ?? 0;
    this.lives = 3;
    this.bombs = 3;
    this.tookDamage = false;
    // THE BOSS DOOR (06/12, spec 2026-12-06-checkpoint-continuar §2): TRY FROM THE BOSS resumes the stage 1 s before its
    // boss, with the door's hand, stars, points and no-hit; any other start is a stage start, and forgets the door.
    this.porta = data.porta && !this.practice && !this.sandbox ? portaDa(this.registry, this.stage.id) : null;
    if (!this.porta) esquecerPorta(this.registry);
    this.portaGuardada = this.porta !== null;
    this.pontosDaPorta = this.porta?.pontos ?? 0;
    if (this.porta) this.tookDamage = !this.porta.semDano;
    this.partidaDeDev = import.meta.env.DEV && (ehPartidaDeAtalho(this.registry) || !!data.devFase || data.devSalto !== undefined || data.devMao !== undefined);
    this.invulnerableUntil = 0;
    this.semDanoAte = 0;
    this.hitstopAte = 0;
    this.tempoNormal();
    this.over = false;
    this.morte = null;
    this.golpes = [];

    // As texturas mudam entre execuções (arte entra asset por asset): o cache de variantes
    // não pode sobreviver a uma troca de cena.
    resetVariantCache();

    this.starfield = new Starfield(this);
    // O fundo é o LUGAR: com chão na atmosfera, sem chão nenhum no vácuo. A fase pode
    // SOBREPOR o modo (a Fase 3 é vácuo, mas abre DENTRO da nebulosa).
    this.parallax = new Parallax(
      this,
      this.stage.parallax ?? (this.zone === 'atmosfera' ? 'superficie' : 'espaco'),
    );
    // O CENÁRIO DO CASCO E DA ARENA (08–09/11, spec 2026-11-08-cenario-casco-arena): o padrão da F3 desde a rodada 4 (a
    // chave `?cenario=novo` saiu). Quem liga é ESTA cena, só na fase da nebulosa: o `Parallax` nasce com ele desligado,
    // porque a `Interlude3Scene` também monta um `Parallax('nebulosa')` e ela não muda (a pintura dela apaga e rola).
    if (this.stage.parallax === 'nebulosa') {
      this.parallax.cenarioNovo = true;
      if (import.meta.env.DEV) {
        const q = new URLSearchParams(location.search);
        // (chaves de dev para comparar: `&casco=0` sem o casco vivo, `&batalha=0` sem a batalha ao fundo)
        if (q.get('casco') === '0') this.parallax.cascoVivoF3 = false;
        if (q.get('batalha') === '0') this.parallax.batalhaF3 = false;
      }
    }
    // O BLOCO H (09/11): a enguia em cilindro no Ato 1 da F3 (`src/f3/enguiaCilindro.ts`) e os golfinhos ao fundo da
    // câmara B da F4 (`src/f4/golfinhosFundo.ts`). Ligados por ESTA cena (a `Interlude3Scene` também monta um
    // `Parallax('nebulosa')`). Chaves de dev: `?silF3=0` / `?silF4=0` desligam cada um (o ANTES).
    {
      const q = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
      if (this.stage.parallax === 'nebulosa' && q?.get('silF3') !== '0') this.parallax.ligarEnguia(ENGUIA);
      if (this.stage.parallax === 'interior' && q?.get('silF4') !== '0') this.parallax.ligarGolfinhos();
    }
    this.relogioDoDuelo = null;
    this.reader = new InputReader(this);
    this.fx = new Fx(this);
    // (bloco I) na atmosfera a fumaça das explosões sobe; o `breakAtmosphere` passa ao vácuo
    this.fx.zona = this.zone === 'atmosfera' ? 'atm' : 'vac';
    this.destrocos = new Destrocos(
      this,
      this.fx,
      () => ({ atmosfera: this.zone === 'atmosfera', chao: this.zone === 'atmosfera' ? GROUND_Y : undefined }),
      this.registry.get('sementeMorte') as number | undefined,
    );
    // A ATMOSFERA (Fatia 9): a HUD, o banner e as barras de vida (profundidade 99+) ficam limpos; a nave e o combate
    // ficam dentro. O perfil entra no primeiro `update` (o da pintura na tela).
    this.atm = new Atmosfera(this, { limiteLimpo: 99, profundidadePoeira: -0.5 });
    this.pinturaAtm = null;
    // ⚠️ O `tetoEm` É PASSADO, NÃO DEDUZIDO. O cano do gás pendura na parede, e a linha da parede
    // é a `Moldura` que sabe — deduzi-la do topo da criatura fazia o cano FLUTUAR, o mesmo defeito
    // que as passarelas levaram em 13/09 (*"terminaram com o problema do início das passarelas
    // flutuando"*).
    this.esfincter = new Esfincter(
      this,
      this.fx,
      (x) => this.moldura.superficieTetoEm(x),
      // ⚠️ O MEIO DAS DUAS SUPERFÍCIES, e não o `vaoEm`: o corredor é ASSIMÉTRICO em volta da linha
      // nominal (relevos diferentes nas duas bandas). Ver o `meioEm` do `Esfincter`.
      (x) => (this.moldura.superficieTetoEm(x) + this.moldura.superficieChaoEm(x)) / 2,
      () => this.moldura.pontaDaJunta(true),
    );
    this.weapons = new WeaponSystem(this);
    this.enemies = new EnemySystem(this, this.stage.id, this.fx);
    this.pickups = new PickupSystem(this);

    // Os DOIS sistemas de obstáculo existem sempre; o roteiro da fase decide qual é alimentado
    // (`terrain` na superfície, `hazard` no vácuo). Um grupo vazio não custa frame nenhum, e
    // assim a montagem das colisões não precisa saber em que fase está.
    this.terrain = new TerrainSystem(this, this.enemies.enemyBullets);
    // A F1 planta as estruturas ENTRE as camadas do chão (rodada 5 do bloco G): o pé sorteado, escondido atrás do entulho.
    if (this.zone === 'atmosfera') this.terrain.plantarNaSuperficie(PLANTIO_F1);
    // A MOLDURA é construída sempre — a curva é matemática pura e não custa nada nas outras fases.
    // Os SPRITES dela só nascem na Fase 4 (segundo argumento): a `BootScene` carrega `f4Faixa`
    // GLOBALMENTE, então `scene.textures.exists` sozinho não bastava como guarda — os 8 segmentos
    // nasciam nas Fases 1, 2 e 3 também, e vazavam uma tira acesa no rodapé (a peça é opaca).
    this.moldura = new Moldura(this, this.stage.id === 4);
    // ⚠️ NÃO NO SANDBOX: lá a borda é a margem cravada de 16px, e nenhuma silhueta cabe em 55% disso sem virar mancha.
    this.primeiroPlanoF4 = new PrimeiroPlanoF4(this, this.moldura, this.stage.id === 4 && !this.sandbox);
    this.derivaF4 = new DerivaF4(this, this.moldura, this.stage.id === 4 && !this.sandbox);
    // As raízes da base e do topo de cada porta do duto (e da lasca, depois do estouro). Elas se prendem sozinhas no
    // `POST_UPDATE` da cena, então ninguém mais precisa segurá-las. Ver `RaizesPorta`.
    new RaizesPorta(this, this.moldura, this.terrain.props, this.stage.id === 4);
    // O SANDBOX da F4 não roda o roteiro, e sem ele a borda fica com espessura 0 (a superfície quase fora da tela). O
    // Tubo Pulsante (frente B) vive preso a ela: a borda de margem da fase (16px) nasce cravada.
    if (this.sandbox && this.stage.id === 4) this.moldura.setEspessura(16);
    // Os ESPOROS do Tubo da F4 (spec F4 §9.3) andam com a parede, à velocidade do cenário.
    this.esporos = new Esporos(this, () => SCROLL_SPEED);
    // A ÁGUA é construída sempre e nasce SECA: ela só existe quando alguém chama `encher()`, e
    // quem chama é o nascimento do golfinho. Um pool parado não custa frame — e construí-la só na
    // Fase 4 espalharia um `if (stage === 4)` por três pontos do ciclo de vida.
    this.agua = new Agua(this);
    // A mina sensora estilhaça em TIROS INIMIGOS — daí o pool. Ela é a única coisa do cenário
    // que revida, e o estilhaço dela obedece às mesmas regras de qualquer tiro do inimigo
    // (acerta o jogador, morre na rocha).
    this.debris = new DebrisSystem(
      this,
      this.enemies.enemyBullets,
      (x, y) => this.fx.explode(x, y, 1.6),
      this.stage.id,
    );

    // Os ELITES (frente B): a rocha do drone nasce no DebrisSystem (herda tiro, bomba e colisão) e a explosão dele
    // fere como a da mina.
    this.enemies.ligarElites({
      criarRocha: (x, y) => this.debris.spawnEm('mineravel', x, y),
      explodir: (x, y, raio) => {
        this.fx.explode(x, y, 1.8);
        this.cameras.main.shake(120, 0.006);
        if (Phaser.Math.Distance.Between(x, y, this.ship.x, this.ship.y) <= raio) this.damageShip(undefined, undefined, 'perigo');
      },
      // A F4: o VÃO do corredor (a Larva nunca sai dele), a PAREDE (o Tubo vive preso a ela), os LUGARES do buraco
      // da Larva (a borda e as mesas) e os ESPOROS do Tubo.
      vao: (x) => {
        const meio = this.corredorGap / 2;
        if (meio <= 0) return { teto: this.moldura.superficieTetoEm(x), chao: this.moldura.superficieChaoEm(x) };
        const centro = this.moldura.vaoEm(x);
        return { teto: centro - meio, chao: centro + meio };
      },
      parede: {
        mundoDe: (x) => this.moldura.mundoDe(x),
        telaDe: (x) => this.moldura.telaDe(x),
        superficie: (x, teto) => (teto ? this.moldura.superficieTetoEm(x) : this.moldura.superficieChaoEm(x)),
        faixa: (x, teto) => this.moldura.faixaEm(x, teto),
        // No duto não nasce mesa (`spawnCorredores`): para o Tubo, é como não haver plantio.
        mesas: () => ({ timer: this.corredorTimer, rate: this.moldura.duto ? 0 : this.corredorRate, vel: SCROLL_SPEED }),
      },
      lugaresDeBuraco: () => this.lugaresDeBuraco(),
      soltarEsporo: (x, y, solta) => this.esporos.soltar(x, y, solta),
    });

    this.director = new StageDirector(this.stage.script);

    // TREINO: salta o relógio para 1s antes do chefão. Tudo o que viria antes é
    // descartado sem executar, então a fase começa no silêncio que o anuncia — MAS o estado que
    // esses eventos descartados teriam deixado (corredor/moldura) precisa ser aplicado à mão, ou
    // o chefão do treino luta contra uma parede que não existe. Ver `aplicaCorredorEMoldura`.
    // (06/12: TRY FROM THE BOSS jumps the same way — `this.porta` — without being the practice)
    if (this.practice || this.porta) {
      this.elapsed = this.director.bossTime - 1;
      this.clockOffset = this.elapsed;
      this.director.skipTo(this.elapsed);
      this.aplicaCorredorEMoldura(this.elapsed);
      // O CASCO DO LEVIATÃ (28/10, S1 — ele: *"o cenário do boss não condiz com a fase"*): o `skipTo` descarta o mergulho
      // do rabo, que é quem revela o casco, e o treino da Serpente lutava no espaço vazio. Se o roteiro tinha o `rabo`
      // antes do salto, o casco chega pronto, na PROA (onde a luta acontece na fase de verdade).
      if (this.stage.script.some((e) => e.type === 'rabo' && e.t < this.elapsed)) {
        this.parallax.cascoNaProa();
        // (o treino salta o preto e o silêncio: o céu do casco já nasce no regime da arena — 08/11)
        this.parallax.ligarCeuDoCasco();
        this.parallax.regimeDoCeu('arena', 0);
      }
    }
    // DEV — A STAGE MOMENT (`?fase=aranha`, 30/11, spec 2026-11-30-aranha-arena §2.5): the stage itself, the clock jumped
    // (out of the practice: no boss phase), with the state the skipped events would leave — the corridor and frame, and in
    // the F3 the hull already in view where a live run has it (revealed ~10.1 s after the `rabo` event: its crossing,
    // 9.6 s, and the 0.5 s of darkening; the route counted from there) and the hull's sky in its Act-2 regime.
    if (this.devSalto !== null) {
      this.elapsed = this.devSalto;
      this.clockOffset = this.elapsed;
      this.director.skipTo(this.elapsed);
      this.aplicaCorredorEMoldura(this.elapsed);
      const rabo = this.stage.script.find((e) => e.type === 'rabo');
      if (rabo && rabo.t < this.elapsed) {
        this.parallax.cascoJaAVista(Math.max(0, this.elapsed - rabo.t - 10.1) * SCROLL_SPEED);
        this.parallax.ligarCeuDoCasco();
      }
    }

    const nave = SHIPS[this.shipId];

    // A textura da nave escolhida — e a `ship` padrão enquanto a arte dela não existir. Uma
    // nave sem PNG cai na do Interceptor em vez de virar o quadrado verde do Phaser.
    // UMA NAVE POR LINHAGEM (25/10, os tiers saíram): a humana no modelo e na pintura escolhidos no hangar.
    // A F1 é sempre jogada nova (ou o retry dela): sem 1-UP pendente.
    if (this.stage.id === 1 && !this.sandbox) reiniciarJogada(this.registry);
    const visual = visualDaNave(this.shipId, naveEscolhida(this.registry));
    const tex = this.textures.exists(visual.texture) ? visual.texture : 'ship';
    this.ship = this.physics.add.sprite(70, GAME_HEIGHT / 2, tex);
    // Depth 1 (07/10), com os tiros: a TINTA da lula (0,5) cobre os inimigos e nunca a nave (spec F3 §2.3).
    this.ship.setDepth(1);

    // A ANIMAÇÃO É DA NAVE (róster v2): cada uma declara a sua em `ShipDef.anim`. Tocar a
    // animação de OUTRA nave substituiria a textura pelos quadros errados (a armadilha das
    // variantes de arte: ver src/art.ts) — por isso só toca se a textura equipada é a da nave.
    const anim = visual.anim ?? (tex === 'ship' ? 'ship-thrust' : undefined);
    this.animMotor = null;
    if (anim && tex === visual.texture && this.anims.exists(anim)) this.animMotor = anim;
    else if (tex === 'ship' && this.anims.exists('ship-thrust')) this.animMotor = 'ship-thrust';
    if (this.animMotor) this.ship.play(this.animMotor);

    // THE SHIP'S SOUND (block SOUND, sheet 1): its own shot and its engine loop (the engine sits low under the music and
    // comes up without it — `mixagem.ts`). The loop stops with the scene and with the death.
    this.naveSom = naveDoSom(this.shipId, naveEscolhida(this.registry).modelo);
    this.weapons.somDoTiro = somDaNave(this.naveSom, 'tiro');
    // THE TERMINUS IS A ROTARY GUN (16/11, his idea): the M2 while held, the A1 arriving on the release — the peak in the
    // air, the burst through the hull in space (the place is read on each release)
    this.weapons.somRotativo =
      this.naveSom === 'terminus'
        ? {
            arranque: 'nave.terminus.rotativa.arranque',
            laco: 'nave.terminus.rotativa.laco',
            parada: 'nave.terminus.rotativa.parada',
            chegada: () => (Som.lugarAgora() === 'cabine' ? 'nave.terminus.chegada.casco' : 'nave.terminus.chegada.pico'),
          }
        : null;
    // the pause freezes the stage: the held fire goes quiet (no arrival — nothing was released)
    const aoPausar = (): void => this.weapons.pararRotativa(false);
    this.events.on(Phaser.Scenes.Events.PAUSE, aoPausar);
    // whatever stops the stage stops its sounds: the pause, the card table (02/12, his call)
    const gela = (): void => Som.congelar(true);
    const solta = (): void => Som.congelar(false);
    this.events.on(Phaser.Scenes.Events.PAUSE, gela);
    this.events.on(Phaser.Scenes.Events.RESUME, solta);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.PAUSE, aoPausar);
      this.events.off(Phaser.Scenes.Events.PAUSE, gela);
      this.events.off(Phaser.Scenes.Events.RESUME, solta);
    });
    this.presenca = new PresencaDoChefe();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.presenca.calar());
    this.motorSom?.parar(0);
    this.motorSom = null;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.motorSom?.parar(250);
      this.motorSom = null;
    });
    // HIS MOMENT, THE STAGE'S SOUND ENTRANCE (15/11, him: *"pode ser antes de começar tudo... ela dá a entrada sonora para
    // a fase, depois começa os outros sons"*): the sonic boom first and alone — the music coming from the hangar dips
    // under it and comes back slowly — and only then the engine fades in. Other stages: the engine at once.
    // (18/11, him: *"quando começar a fase 1 já comece com o som da fase"*: from the hangar the take-off already ended on the
    // black, so the stage comes in with its engine and its bed at once.)
    const abertura = this.stage.id === 1 && !this.sandbox && !this.practice && !this.porta && !this.decolou;
    // THE SOUND OF THE PLACE (sheet 8): the bed enters with the engine, after the boom; the F3 practice starts on the hull
    this.ambiente = new AmbienteDaFase(this, this.stage.id, this.parallax, this.stage.id === 3 && this.stage.script.some((e) => e.type === 'rabo' && e.t < this.elapsed), this.naveSom);
    // Any way into the F1 other than the hangar (the retry, the dev keys) plays the entrance whole, here.
    const entrada = estrondoDaNave(this.naveSom);
    if (abertura) {
      Som.tocar(entrada);
      Music.abafar(this, ESTRONDO_MUSICA_ABAFADA, 150);
    }
    // (the X-AELO's flyby is longer than the boom these times were set by: the stage waits for what it has more)
    const aMais = Math.max(0, Som.duracao(entrada) - Som.duracao('momento.f1.estrondo')) * 1000;
    if (abertura) {
      // (a pause opened in between owns the duck: it restores the music itself when it closes)
      this.time.delayedCall(ESTRONDO.musicaVoltaEm + aMais, () => {
        if (!pausaAberta()) Music.abafar(this, 1, ESTRONDO.musicaVoltaMs);
      });
    }
    this.time.delayedCall(abertura ? ESTRONDO.motorEntraEm + aMais : 0, () => {
      if (this.over) return;
      this.motorSom = Som.laco(somDaNave(this.naveSom, 'motor'), abertura ? 0 : 1);
      if (abertura) this.motorSom?.volume(1, ESTRONDO.motorSobeMs);
      this.motorLivreEm = this.time.now + (abertura ? ESTRONDO.motorSobeMs : 0);
      if (!this.sandbox) this.ambiente.ligar(abertura ? ESTRONDO.motorSobeMs : undefined);
    });

    // A NAVE AVARIADA (última vida) — dano por CÓDIGO, a técnica da Interlude3: fumaça
    // escura seguindo o casco + o motor TOSSINDO (timeScale da propulsão sorteado a cada
    // batida, às vezes cuspindo fagulha). Sprite de "nave quebrada" seria um asset por nave
    // do róster; isto vende o dano para todas de graça. Sem wobble em y/ângulo: aqui a nave
    // está sob o COMANDO do jogador, e tremer o sprite brigaria com a mão dele.
    this.fumaca = this.add
      .particles(0, 0, 'puff', {
        lifespan: { min: 400, max: 800 },
        speedX: { min: -34, max: -14 },
        speedY: { min: -18, max: -4 },
        scale: { start: 0.8, end: 2.2 },
        alpha: { start: 0.7, end: 0 },
        tint: [0x4a5266, 0x333a4d],
        emitting: false,
      })
      .setDepth(-1);
    this.fumaca.startFollow(this.ship, -10, -3);

    this.time.addEvent({
      delay: 240,
      loop: true,
      callback: () => {
        const avariada = !this.over && this.lives === 1 && this.ship.active;
        this.fumaca.emitting = avariada;
        if (!avariada) {
          this.ship.anims.timeScale = 1;
          return;
        }
        // O motor FALHA: cada batida sorteia um ritmo — e às vezes ele cospe.
        this.ship.anims.timeScale = Phaser.Math.FloatBetween(0.35, 1.6);
        const cuspiu = Math.random() < 0.3;
        // (and it is heard: the same cough, 03/12)
        const tosse = motorTosse(this.ship.anims.timeScale, cuspiu);
        this.motorSom?.tom(tosse.taxa, 190);
        this.motorSom?.volume(tosse.volume, cuspiu ? 60 : 190);
        if (cuspiu) {
          this.fx.hit(this.ship.x - 11, this.ship.y - 1);
          this.fumaca.explode(3, this.ship.x - 10, this.ship.y - 3);
        }
      },
    });

    // A NAVE É A ARMA. É aqui que a escolha da interlude vira jogo — e é `setBase`, não `equip`:
    // ao morrer, o jogador tem que voltar para a arma DELE, não para a Pulse.
    //
    // PROTÓTIPO DAS CARTAS: a base da linhagem + as cartas de armamento da mão. O checkpoint da mão é da ENTRADA
    // da fase (`entrarNaFase`): um retry devolve as cartas com que se entrou, não as ganhas antes de morrer.
    // (No sandbox a mão é a da montagem: o checkpoint da F1 a zeraria.)
    if (!this.sandbox) entrarNaFase(this.registry, this.stage.id);
    // DEV (key 8, `?mao=`, the dev draft): the chosen hand IS this stage's entry hand — a death-retry gives it back too
    // (in a shortcut run even in the F1, which zeroes the hand at every entry — spec 2026-12-01-draft-de-dev §2.5)
    const devMao = import.meta.env.DEV ? maoDeEntradaDev(this.registry, this.stage.id, data.devMao) : undefined;
    if (devMao) {
      const cps = (this.registry.get('cartasCheckpoint') as Record<number, string[]> | undefined) ?? {};
      this.registry.set('cartas', [...devMao]);
      this.registry.set('cartasCheckpoint', { ...cps, [this.stage.id]: [...devMao] });
    }
    // DEV (`?estrelas=N`, spec 2026-11-29 §4.3): N stars in the stock at every stage entry, to test the table's reroll
    if (import.meta.env.DEV && !this.sandbox) {
      const n = Number(new URLSearchParams(location.search).get('estrelas'));
      if (Number.isInteger(n) && n > 0) definirEstoque(this.registry, n, this.stage.id);
    }
    // THE BOSS DOOR: the hand and the star stock as they were there (the entry's stay the checkpoint of a stage retry)
    if (this.porta) {
      this.registry.set(REG.mao, [...this.porta.mao]);
      this.registry.set(REG.estoque, this.porta.estoque);
    }
    // THE CONTINUE (06/12, §3): a real run's stage entry, F2 onwards, is saved in the browser — the entry, never the door
    if (!this.practice && !this.sandbox && !this.partidaDeDev && this.stage.id >= FASE_MIN_SALVO)
      gravarSalvo(guardaDoNavegador(), salvoDaEntrada(this.registry, { fase: this.stage.id, conducao: this.handling, nave: this.shipId, pontos: this.scoreBase }));
    // GINGA (07/12): a real run's stage entry opens the session on the leaderboard (once) and reports its entry score
    if (this.contaNoPlacar()) entrouNaFase(this.registry, this.momento(this.scoreBase));
    this.cartas = new CartasEmJogo({
      scene: this,
      fx: this.fx,
      weapons: this.weapons,
      inimigos: () => this.enemies.enemies.getChildren() as Phaser.Physics.Arcade.Sprite[],
      tirosInimigos: () => this.enemies.enemyBullets.getChildren() as Phaser.Physics.Arcade.Sprite[],
      alvos: () => this.homingTargets(),
      nave: () => this.ship,
      matar: (e) => this.matarInimigo(e),
      // O dano das cartas pelo caminho único (com o bloqueio), sem o pisca do tiro.
      ferir: (e, dano, fonte, de) => {
        this.ferirInimigo(e, dano, fonte, de, false);
      },
      travar: (e, ms) => this.enemies.travar(e, ms),
      empurrar: (e, dx) => this.enemies.empurrar(e, dx),
      baseDaNave: nave.weapon,
      fase: this.stage.id,
      linhagem: this.shipId === 'alienigena' ? 'alien' : 'humana',
      ganharVida: () => this.lives++,
      ganharBomba: () => this.bombs++,
      // O sandbox não abre mesa no meio da fase: a build é a da montagem (o C de dev ainda abre).
      semMesas: !!this.sandbox,
      medir: (fonte, dano) => this.medidas?.dano(fonte, dano),
    });
    // (the dev jump past the mid-stage table: the dev hand is already the one after it)
    // (the boss door: the mid-stage table was already behind it — its choice is in the door's hand)
    if (this.porta) this.cartas.saltouPara(this.elapsed);
    else if (this.devSalto !== null) this.cartas.saltouPara(this.devSalto);
    // DEV (spec 2026-12-01-draft-de-dev §2.6): a shortcut's practice — the mid-stage table is among the draft's (and in
    // `?mao=real`): it does not open on the first frame
    else if (import.meta.env.DEV && this.practice && ehPartidaDeAtalho(this.registry)) this.cartas.saltouPara(this.elapsed);
    this.tocarMotor();
    // A BOMBA DE QUEDA (03/10): cai na atmosfera, é arremessada no vácuo, explode no solo, no pavio ou perto de alguém.
    this.bombas = new Bombas({
      scene: this,
      nave: () => {
        const b = this.ship.body as Phaser.Physics.Arcade.Body;
        return { x: this.ship.x, y: this.ship.y, vx: b.velocity.x, vy: b.velocity.y };
      },
      zona: () => this.zone,
      inimigos: () => this.enemies.enemies.getChildren() as Phaser.Physics.Arcade.Sprite[],
      construcoes: () =>
        (this.terrain.props.getChildren() as Phaser.Physics.Arcade.Sprite[]).filter(
          (p) => p.active && TerrainSystem.solido(p),
        ),
      alvosDoChefe: () => {
        const b = this.boss;
        if (!b || b.isDead) return [];
        // (03/11: o chefão cujo corpo inteiro leva dano — a Serpente — leva a bomba também no corpo)
        return b.targets ? (b.acertoNoCorpo ? [...b.targets, b.sprite] : b.targets) : [b.sprite];
      },
      ferirInimigo: (e, dano, de) => {
        this.ferirInimigo(e, dano, 'bomba', de);
      },
      ferirConstrucao: (p, dano) => this.ferirConstrucao(p, dano),
      ferirChefe: (dano, de) => {
        if (!this.boss || this.boss.isDead) return;
        // A BOMBA NO TETO (A′, 29/11): entra sempre inteira, e OCUPA a janela — o tiro logo depois é que é cortado
        this.janelaDoChefe()?.bomba(dano, this.time.now);
        this.medidas?.dano('bomba (chefão)', dano);
        this.marcarChefe('bomba', de ?? { x: this.ship.x, y: this.ship.y });
        if (this.boss.damage(dano)) this.killBoss();
      },
      ferirGolfinho: (x, y, raio, dano) => {
        const g = this.golfinho;
        if (!g?.vulneravel) return;
        const alcance = raio + g.sprite.displayWidth / 2;
        if ((g.sprite.x - x) ** 2 + (g.sprite.y - y) ** 2 > alcance * alcance) return;
        this.marcarGolfinho('bomba', { x, y });
        if (g.damage(dano)) this.matarGolfinho();
      },
      explosao: (x, y) => {
        this.fx.explodeBig(x, y, 1);
        this.cameras.main.shake(160, 0.006);
      },
    });
    this.pecas = new PecasEmJogo({
      scene: this,
      fx: this.fx,
      // No sandbox, sem peças (fase 0 não tem): o portador e a peça seriam ruído no teste.
      fase: this.sandbox ? 0 : this.stage.id,
      bossTime: this.director.bossTime,
      nave: () => this.ship,
      inimigos: () => this.enemies.enemies.getChildren() as Phaser.Physics.Arcade.Sprite[],
      aviso: (t) => this.showBanner(t, COLORS.hotBright),
    });
    // (the boss door: the stars caught before it, and none falls again)
    if (this.porta) this.pecas.retomar(this.porta.pegas);
    // O 1-UP da coleção completa da fase ANTERIOR vale só nesta fase (e no retry dela) — não acumula.
    this.lives = 3 + this.cartas.vidasExtras() + (temUmUp(this.registry, this.stage.id) ? 1 : 0);
    // THE EXTRA LIFE lands with the stage (sheet 6): its chime once the stage has come in (the F1's sonic boom and the
    // cutscene's tail first), never at the very first frame
    if (temUmUp(this.registry, this.stage.id)) this.time.delayedCall(VIDA_EXTRA_APOS_MS, () => Som.tocar('vida.extra'));
    // BOMBA EXTRA: 3 por vida (GDD §5) + as da mão.
    this.bombs = 3 + this.cartas.bombasExtras();
    this.weapons.setBase(this.cartas.arma());
    this.ship.setCollideWorldBounds(true);
    // Hitbox menor que o sprite: perdoar é o que faz um shmup parecer justo.
    // ⚠️ FIXA, não derivada da textura (protótipo das cartas, 28/09): com as linhagens, a nave troca de desenho a
    // cada fase, e uma hitbox derivada cresceria junto com o tier — a evolução visual mudaria a dificuldade. 21×9 é
    // a do jato (38×22 × 0.55/0.42), a medida com que a F1 e a F2 foram validadas. Todas as naves têm quadro 44×26
    // com o desenho centrado, então a hitbox centrada cai no mesmo lugar do casco em todas.
    this.ship.body!.setSize(GameScene.HITBOX_NAVE.w, GameScene.HITBOX_NAVE.h, true);

    // ⚠️ O `TerrainSystem.solido` NOS TRÊS OVERLAPS DE PROP: a mesa que entra ou sai da parede (a
    // maré da câmara do golfinho) não está onde a hitbox estaria — ela não mata, não para tiro e
    // não cobre bala até chegar. Ver a nota da maré no `TerrainSystem`.
    // ⚠️ 27/11 (the rebalance, step 2): OUTSIDE a fight these four go by the DRAWING, every frame, in
    // `colisoesPeloDesenho` (`src/systems/colisao/`); these Arcade overlaps (the boxes, the rule before) answer only
    // DURING a boss fight or the dolphin's arena (`emLuta` — his call: the fights stay as they were built).
    this.physics.add.overlap(this.ship, this.terrain.props, (_s, p) => this.tocouProp(p as Phaser.GameObjects.GameObject), (_s, p) =>
      this.emLuta() && TerrainSystem.solido(p as Phaser.GameObjects.GameObject),
    );
    this.physics.add.overlap(this.ship, this.debris.hazards, (_s, h) => this.tocouPerigo(h as Phaser.GameObjects.GameObject), () => this.emLuta());
    this.physics.add.overlap(this.ship, this.enemies.enemies, (_s, e) => this.damageShip(undefined, undefined, 'inimigo', e as Phaser.GameObjects.GameObject), () => this.emLuta());
    this.physics.add.overlap(this.ship, this.enemies.enemyBullets, (_s, b) => this.tocouTiro(b as Phaser.Physics.Arcade.Sprite), () => this.emLuta());
    // O ESPORO NÃO FERE (spec F4 §9.3): encostar deixa a nave lenta. Nenhum overlap com os tiros do jogador — o tiro
    // atravessa.
    this.physics.add.overlap(this.ship, this.esporos.grupo, (_s, e) => this.tocarEsporo(e as Phaser.Physics.Arcade.Sprite));
    this.physics.add.overlap(
      this.weapons.bullets,
      this.terrain.props,
      (b, p) => this.bulletHitProp(b as Phaser.Physics.Arcade.Sprite, p as Phaser.Physics.Arcade.Sprite),
      (b, p) => TerrainSystem.solido(p as Phaser.GameObjects.GameObject) && this.seVe(b, p),
    );
    // (the 2nd callback: a bullet inside what the shots took off the piece flies on — see `pelaBrecha`)
    this.physics.add.overlap(
      this.weapons.bullets,
      this.debris.hazards,
      (b, h) => this.bulletHitHazard(b as Phaser.Physics.Arcade.Sprite, h as Phaser.Physics.Arcade.Sprite),
      (b, h) => this.seVe(b, h) && !this.pelaBrecha(b as Phaser.Physics.Arcade.Sprite, h as Phaser.Physics.Arcade.Sprite),
    );

    // O CENÁRIO É COBERTURA. Tiro inimigo bate na rocha e morre — então o pico que te
    // atrapalha também te protege. Sem isto, várias torres somadas viram uma parede de
    // balas impossível de desviar (constatado no playtest).
    //
    // Vale igual no vácuo: lá o destroço é a ÚNICA cobertura que existe, já que não há chão
    // nem relevo atrás do qual se esconder.
    this.physics.add.overlap(
      this.enemies.enemyBullets,
      this.terrain.props,
      (b, p) => this.enemyBulletHitCover(b as Phaser.Physics.Arcade.Sprite, p as Phaser.Physics.Arcade.Sprite),
      (_b, p) => TerrainSystem.solido(p as Phaser.GameObjects.GameObject),
    );
    this.physics.add.overlap(this.enemies.enemyBullets, this.debris.hazards, (b, h) =>
      this.enemyBulletHitCover(b as Phaser.Physics.Arcade.Sprite, h as Phaser.Physics.Arcade.Sprite),
    );
    this.physics.add.overlap(
      this.weapons.bullets,
      this.enemies.enemies,
      (b, e) => this.bulletHitEnemy(b as Phaser.Physics.Arcade.Sprite, e as Phaser.Physics.Arcade.Sprite),
      (b, e) => this.seVe(b, e) && !this.pelaBrecha(b as Phaser.Physics.Arcade.Sprite, e as Phaser.Physics.Arcade.Sprite),
    );
    // THE SONDA's ORB IS DESTRUCTIBLE (spec 2026-11-20 §7): the player's shot pops it in a small red shockwave. Only the
    // orbs marked `destrutivel` — every other enemy shot stays solid to the player's fire.
    this.physics.add.overlap(
      this.weapons.bullets,
      this.enemies.enemyBullets,
      (b, t) => this.tiroAcertaTiro(b as Phaser.Physics.Arcade.Sprite, t as Phaser.Physics.Arcade.Sprite),
      (_b, t) => (t as Phaser.Physics.Arcade.Sprite).getData('destrutivel') === true,
    );
    this.physics.add.overlap(this.ship, this.pickups.pickups, (_s, p) =>
      this.collectPickup(p as Phaser.Physics.Arcade.Sprite),
    );

    // Faixa escura sob o HUD: com o parallax atrás, texto solto no topo some.
    this.add
      .rectangle(0, 0, GAME_WIDTH, 14, COLORS.bgDeep, 0.55)
      .setOrigin(0, 0)
      .setDepth(99);

    // y=6, não 7: a Chivo Mono (camada HD, por cima do mundo) desce mais que a fonte antiga — o Ç e os
    // parênteses iam até y≈12 e o contorno cortava a faixa de progresso logo abaixo (30/09).
    this.hud = pixelText(this, 4, 6, '', {
      size: 9,
      color: COLORS.metalLight,
      align: 'left',
    }).setDepth(100);

    // A faixa atrás do banner: o aviso de ato cai no MEIO da tela, sobre a luta — a
    // legibilidade não pode depender do que estiver explodindo atrás dele.
    this.bannerFaixa = this.add
      .rectangle(0, 64, GAME_WIDTH, 24, COLORS.bgDeep, 0.4)
      .setOrigin(0, 0)
      .setDepth(99)
      .setAlpha(0);

    this.banner = pixelText(this, GAME_WIDTH / 2, 76, '', {
      size: 13,
      color: COLORS.hotBright,
    })
      .setDepth(100)
      .setAlpha(0);

    // A FAIXA DE PROGRESSO da fase: 1px de altura no rodapé da faixa do HUD. Uma
    // informação só — o quanto falta para o chefão. Esguia de propósito: é leitura de
    // relance, não ornamento; quando a luta começa ela completa e pulsa em vermelho.
    // O trilho é estático (alpha baixo, quase some na faixa): vive na display list, sem campo.
    // Na ÚLTIMA linha da faixa (13): o texto da HUD desenha por cima, na camada HD, e colado nele
    // a faixa lia como sublinhado (probe-vozes cobra ≥1px de folga).
    this.add
      .rectangle(4, 13, GAME_WIDTH - 8, 1, COLORS.metalMid, 0.25)
      .setOrigin(0, 0)
      .setDepth(100);
    this.progressFill = this.add
      .rectangle(4, 13, 1, 1, COLORS.player, 0.55)
      .setOrigin(0, 0)
      .setDepth(101);

    // ─── O MEDIDOR DA MINI-GUN ───
    //
    // DUAS barras, porque são duas grandezas com sinais opostos e o jogador precisa lê-las de
    // relance: o CALOR (em cima, quente) é o que o ameaça; o GIRO (embaixo, ciano — a cor DELE)
    // é o que ele ganhou. Uma arma que trava sem que a tela tenha avisado é, para quem joga,
    // um bug — e o GDD proíbe punir quem não teve como enxergar.
    //
    // São RETÂNGULOS, não texto: a fonte do jogo não tem os glifos de bloco do Unicode, e a
    // primeira tentativa de barra em texto (na ficha das naves) saiu como caixas vazias.
    // 25/10: com as 3 estrelas das peças no canto (src/pecas.ts), o medidor encosta à esquerda delas.
    const medidorX = (this.pecas.hudEsquerda ?? GAME_WIDTH) - 4 - 56;
    this.heatBg = this.add
      .rectangle(medidorX, 5, 56, 3, COLORS.metalDark)
      .setOrigin(0, 0.5)
      .setDepth(100)
      .setVisible(false);

    this.heatBar = this.add
      .rectangle(medidorX, 5, 56, 3, COLORS.hot)
      .setOrigin(0, 0.5)
      .setDepth(101)
      .setVisible(false);

    this.spoolBar = this.add
      .rectangle(medidorX, 10, 56, 2, COLORS.player)
      .setOrigin(0, 0.5)
      .setDepth(101)
      .setVisible(false);

    this.applyHandling(false);

    // Cada fase tem a sua trilha; o chefão luta sobre ela.
    Music.play(this, this.stage.music);

    const kb = this.input.keyboard!;
    // No sandbox, ESC volta à MONTAGEM (com tudo como estava) — não ao menu.
    if (this.sandbox) kb.on('keydown-ESC', () => this.voltarMontagem());
    else {
      // A PAUSA (14/11, bloco M1): o ESC não derruba mais a partida. REINICIAR é o retry da `GameOverScene`: a mesma
      // fase, do placar de entrada, e `entrarNaFase` devolve a mão de cartas do checkpoint.
      ligarPausa(this, {
        tipo: 'fase',
        // (06/12: a restart is one more attempt — the scoreboard counts them, `campanha.ts`)
        reiniciar: () => {
          tentarDeNovo(this.registry);
          this.scene.start('Game', { stage: this.stage.id, handling: this.handling, practice: this.practice, ship: this.shipId, score: this.scoreBase });
        },
        // GINGA: leaving to the menu ends the session as an abandon, with the score where the player stopped
        sair: () => {
          if (this.contaNoPlacar()) terminouSessao(this.registry, 'abandono', this.momento(this.totalScore()));
          this.scene.start('Menu');
        },
        podeAbrir: () => !this.over,
      });
    }
    if (this.sandbox) {
      this.medidas = new Medidas(() => this.time.now);
      this.arena = new SandboxArena(this, this.sandbox, this.enemies, this.medidas);
    }

    if (import.meta.env.DEV) {
      // 5: pula da fase direto para o chefão, sem reiniciar (era o G até 03/10 — as teclas de dev foram para 1–6).
      kb.on('keydown-FIVE', () => {
        if (this.boss || this.over) return;
        // ⚠️ A ARENA NUNCA PRENDE A FASE: pular para o chefão encerra o golfinho primeiro, senão o
        // teto do relógio seguraria o `elapsed` que a linha abaixo acabou de escrever. Sem reacender
        // o primeiro plano: o chefão o apaga de novo em 1s.
        this.encerrarGolfinho(false);
        this.encerrarAranha();
        this.elapsed = this.director.bossTime - 1;
        this.director.skipTo(this.elapsed);
        // ⚠️ E O ESTADO QUE OS EVENTOS DESCARTADOS DEIXARIAM, À MÃO — a mesma linha que o modo
        // treino já tinha e que o `G` (hoje o 5) não tinha. `skipTo` DESCARTA sem executar: sem isto, apertar
        // `G` em t=10 chegava ao chefão com a parede que valia em t=10 (espessura 16) em vez dos
        // 54 que o roteiro já teria mandado, e sem o `duto`.
        //
        // ⚠️ E NÃO ERA SÓ UM ATALHO DE DEV TORTO: a `probe-stage4` chega ao chefão apertando `G`,
        // então até 12/09 a luta que ela media acontecia numa arena de parede fina — não na arena
        // final real. Um atalho de desenvolvimento que uma sonda usa deixa de ser atalho.
        this.aplicaCorredorEMoldura(this.elapsed);
        // Depois do estado, e nesta ordem: daqui para a frente nada mais nasce, e o
        // `aplicaCorredorEMoldura` acabou de reescrever o `corredorRate` com o do roteiro.
        this.propRate = 0;
        this.hazardRate = 0;
        this.corredorRate = 0;
      });

      // PROTÓTIPO DAS CARTAS: o 6 abre uma mesa a qualquer hora (era o C — que hoje é o dash do perfil clássico).
      let mesasDev = 0;
      kb.on('keydown-SIX', () => {
        if (!this.over) this.cartas.abrirMesa(`dev${mesasDev++}`, 'MESA DE TESTE (DEV)');
      });

      // 7: the boss's next phase (spec 2026-11-24-besta-refeita §7) — the Guardian's steps, then the Beast's phases
      kb.on('keydown-SEVEN', () => {
        if (this.over || !this.boss?.devProximaFase) return;
        const f = this.boss.devProximaFase();
        console.info(`[dev] 7 → ${f ?? `fica em ${this.boss.devFaseAtual} (sem próxima, ou numa transição)`}`);
      });

      // 8: choose the card hand — the stage restarts at the same boss phase with it (spec 2026-11-24-besta-refeita §7).
      // (a DYNAMIC import: the panel pulls `sandbox/config.ts`, dev-only code, and this scene is in the player's build)
      kb.on('keydown-EIGHT', () => {
        if (this.over) return;
        void import('../dev/painelMao').then((m) =>
          m.abrirPainelMao(this, (cartas) => this.devTrocarMao(cartas), this.stage.id as 1 | 2 | 3 | 4, this.devSalto !== null && this.stage.id === 3),
        );
      });
    }
  }

  override update(time: number, delta: number): void {
    if (this.over) {
      if (this.morte) this.atualizarMorte(delta);
      return;
    }

    // HITSTOP: o mundo está pregado (física/tweens/anims pausados no hitstop()). O relógio
    // NÃO está — `time` continua correndo, e é ele quem destrava. Enquanto não passa, nada
    // anda (freeze-frame); passou, o mundo rearma e o jogo segue no mesmo frame.
    if (this.hitstopAte > 0) {
      if (time < this.hitstopAte) return;
      this.hitstopAte = 0;
      this.physics.world.resume();
      this.tweens.resumeAll();
      this.anims.resumeAll();
    }

    // DEV: walking to the phase of `?fase=` / key 8 (one jump per frame; the boss refuses during its transitions)
    if (import.meta.env.DEV && this.devIrPara?.passo(this.boss, delta / 1000)) this.devIrPara = null;

    const escala = this.escalaDoQuadro(delta);
    // ⚠️ O `dt` DA CENA TAMBÉM ENTRA NA ESCALA, e é ele que carrega o mundo: o `elapsed`, o
    // starfield, o parallax e o avanço da `Moldura` não passam por tween nem por física. Sem esta
    // linha o estouro ficaria lento e o corredor continuaria correndo por baixo dele.
    const dt = (delta / 1000) * escala;
    // O TOM SEGUE A PINTURA: a largada entra seca; cada troca de pintura (a câmara da F4, a saída para o zero-G)
    // faz 1,5s de transição. Depois do hitstop: o freeze-frame congela a névoa junto.
    const pintura = this.parallax.pinturaNaTela();
    if (pintura !== this.pinturaAtm) {
      this.atm.perfil(PERFIL_DA_PINTURA[pintura], this.pinturaAtm ? (MS_DA_TROCA[pintura] ?? 1500) : 0);
      this.pinturaAtm = pintura;
    }
    this.atm.update(dt);
    // A ARENA DO GOLFINHO: enquanto ele viver, o relógio da fase não passa do `seguraEm` do roteiro.
    // O mundo continua rolando (fundo, parede, física, armas) — só o roteiro, a aproximação, a barra
    // de progresso e os pontos por tempo esperam. `Math.max` porque o teto nunca faz o relógio VOLTAR.
    // (30/11: a ARANHA DO CASCO também — spec 2026-11-30-aranha-arena §2.1; e a barra curta dela segue a vida.)
    const segura = this.golfinho?.vivo ? this.golfinhoSeguraEm : this.aranha?.active ? this.aranhaSeguraEm : null;
    this.elapsed = segura !== null ? Math.min(this.elapsed + dt, Math.max(this.elapsed, segura)) : this.elapsed + dt;
    if (this.aranha) {
      if (this.aranha.active) this.barraAranha?.fracao((this.aranha.getData('hp') as number) / (this.aranha.getData('hpMax') as number));
      else this.encerrarAranha();
    }

    this.starfield.update(dt);
    // No vácuo o fundo quase para: sem chão passando, uma nebulosa correndo denunciaria que a
    // "parada" é uma esteira. Mas a Fase 2 é jogada NO vácuo — lá o mundo tem que correr, ou o
    // cinturão inteiro pareceria pendurado. Só a Fase 1, que ROMPE a atmosfera no fim, freia.
    // (e o CHEFÃO pode frear o mundo: a Serpente para o casco com o rombo dela no posto — `StageBoss.mundo`, 28/10)
    // (05/12: with the breach as the way on — `abrirRombo` — the world stays stopped where she left it)
    const frenagem = (this.zone === 'vacuo' && this.stage.zone === 'atmosfera' ? 0.15 : 1) * (this.boss?.mundo ?? (this.saidaPeloRombo ? 0 : 1));
    // O relógio da fase para o horizonte da F1 (bloco G): ele é função do relógio, não do tempo real.
    // ⚠️ MENOS o tempo dentro da CAVERNA (21/10): com o exterior escondido, a invasão pausa — a pintura segue casando com
    // o roteiro (que a caverna empurrou). Não dá para pausar os 15 s inteiros: à vista, as naves congelariam.
    if (this.parallax.cavernaAberta()) this.tempoNaCaverna += dt;
    this.parallax.setRelogio(this.elapsed - this.tempoNaCaverna);
    // A caverna abre e fecha quando a NAVE cruza (no flap ela anda de lado).
    this.parallax.setNave(this.ship);
    // (a batalha ao fundo da F3 só passa nos momentos calmos da luta — só leitura do chefão, 08/11)
    this.parallax.momentoCalmo = this.boss?.momentoCalmo ?? false;
    // O bloco H: a enguia só no Ato 1 da F3 (antes do `hazard rate 0` de 44,5, nunca com chefão — o atalho da Serpente
    // abre nela); os golfinhos no relógio do duelo, com o alpha da água (ela drena na morte dele).
    if (this.stage.parallax === 'nebulosa') {
      this.parallax.enguiaNoRelogio(!this.boss && this.elapsed < 44.5 ? this.elapsed : null);
    } else if (this.stage.parallax === 'interior') {
      const nivel = this.agua.estadoAtual.nivel;
      if (this.relogioDoDuelo !== null) this.relogioDoDuelo = this.golfinho || nivel > 0 ? this.relogioDoDuelo + dt : null;
      this.parallax.golfinhosNoRelogio(this.relogioDoDuelo, dt, nivel);
    }
    this.parallax.update(dt, SCROLL_SPEED * frenagem);
    this.motorFalta -= dt;
    if (this.motorFalta <= 0 && this.motorSom && this.lives !== 1 && this.time.now > this.motorLivreEm) {
      this.motorFalta = MOTOR.cada;
      const b = this.ship.body as Phaser.Physics.Arcade.Body | null;
      const m = motorVivo(b ? Math.hypot(b.velocity.x, b.velocity.y) : 0);
      this.motorSom.tom(m.taxa, MOTOR.ms);
      this.motorSom.volume(m.volume, MOTOR.ms);
    }
    if (!this.sandbox) {
      this.ambiente.quadro(dt, {
        t: this.elapsed,
        chefe: !!this.boss,
        caverna: this.parallax.cavernaAberta(),
        agua: this.stage.parallax === 'interior' ? this.agua.estadoAtual.estado : 'seco',
        duelo: this.relogioDoDuelo,
        nave: this.ship,
        perigos: this.debris.hazards.getChildren(),
        avariada: this.lives === 1 && !this.over,
        golpeEm: (this.ship.getData('golpeEm') as number | undefined) ?? 0,
      });
    }
    // ⚠️ ANTES dos spawns. O corredor que nasce neste frame pergunta à curva onde está o vão, e ela
    // tem de estar já avançada — senão o obstáculo nasce uma placa atrás do desenho.
    this.moldura.avanca(dt, SCROLL_SPEED * frenagem);
    // Depois da borda: o primeiro plano mede a faixa que ela acabou de posicionar.
    this.primeiroPlanoF4.atualiza(dt, SCROLL_SPEED * frenagem);
    this.derivaF4.atualiza(dt, SCROLL_SPEED * frenagem);

    // A APROXIMAÇÃO: a lua encolhe, o Leviatã cresce. Medida até o chefão — depois dele a fase
    // acabou, e o fundo não deve continuar "andando" durante a luta.
    this.parallax.setApproach(this.elapsed / this.director.bossTime);

    // O SANDBOX desliga o roteiro (a arena é limpa; as ondas são as da montagem) — menos quando começa no chefão.
    if (!this.sandbox || this.sandbox.chefe) {
      for (const e of this.director.update(this.elapsed)) this.runEvent(e);
    }
    this.arena?.tick(time);

    const body = this.ship.body as Phaser.Physics.Arcade.Body;
    const input = this.piloto ? GameScene.SEM_COMANDO : this.reader.read();
    if (this.piloto) this.piloto(dt);
    else this.controller.update(body, input);
    // THE SLOW MOTION REACHES WHAT THE SHIP FIRES (03/12, the Beast's slow wall: `StageBoss.ritmoDoTiro`) — never the ship
    const ritmo = this.boss && !this.boss.isDead ? (this.boss.ritmoDoTiro?.() ?? 1) : 1;
    if (ritmo !== this.weapons.ritmo) {
      this.weapons.ritmo = ritmo;
      this.bombas.ritmo = ritmo;
      this.fx.ritmo = ritmo;
      // (the sounds go down with the track's tape, 0.6, not as far as the shots: lower than that the gun is only rumble)
      Som.ritmoDaNave = 1 - (1 - ritmo) * GameScene.SOM_DO_RITMO;
    }
    this.repelir(dt, body, (input.down ? 1 : 0) - (input.up ? 1 : 0));
    // PROTÓTIPO DAS CARTAS: a mesa do meio da fase, o casco, a queima e os propulsores.
    this.cartas.tick(time, dt, this.elapsed, this.controller.id === 'free', body, input, fatorDeVelocidade(this.time.now, this.lentaAte));
    this.pecas.tick(this.elapsed);
    // THE BOSS DOOR (06/12): the stage as it is 1 s before its boss — the practice's jump point
    if (!this.portaGuardada && !this.practice && !this.sandbox && !this.over && this.elapsed >= this.director.bossTime - 1) this.guardarPortaDoChefe();

    // O gatilho é manual nas duas conduções (03/10 — o tiro automático da F1 saiu com o mapa de teclas).
    //
    // Os ALVOS da perseguição (a nave alienígena) saem daqui: inimigos vivos + o chefão. Rocha
    // NÃO entra — um projétil teleguiado que se joga no primeiro asteroide da frente seria uma
    // arma que se sabota sozinha, e o cinturão inteiro é feito de asteroides.
    // 25/11: in the Beast's dark the shots fly OVER the black layer (depth 5) — tracers, his call
    this.weapons.profundidadeTiro = this.boss?.escuro?.() && !this.boss.isDead ? 6 : 1;
    this.weapons.update(
      dt,
      input.firing && this.boss?.armaTravada !== true,
      this.ship.x + 10,
      this.ship.y,
      this.homingTargets(),
    );
    this.congelarTiros();
    this.bombas.tick(dt, time);

    if (this.descida && !this.piloto && this.descida.update(dt, this.ship)) this.entrarNoRombo();
    if (this.piloto) {
      // (the script holds the angle)
    } else if (this.subidaDesde >= 0) {
      const u = Math.min(1, (this.time.now - this.subidaDesde) / GameScene.SUBIDA_ENTRA_MS);
      const e = 1 - (1 - u) * (1 - u);
      this.ship.setAngle(this.subidaAngulo0 + (GameScene.SUBIDA_ANGULO - this.subidaAngulo0) * e);
    } else {
      this.ship.setAngle(Phaser.Math.Clamp(body.velocity.y * 0.06, -25, 25));
    }
    this.ship.setVisible(time > this.invulnerableUntil || Math.floor(time / 60) % 2 === 0);
    // Depois da nave (posição, inclinação e pisca do quadro): a cicatriz da lasca anda em cima dela.
    this.atualizarGolpes(dt);
    this.atualizarDestrocos(dt);

    // A BOMBA é da cena, não da arma: funciona nas duas conduções e independe da arma equipada.
    if (input.bombPressed) this.useBomb();

    // O CHÃO MACHUCA. Sem isto, a estratégia ótima no flap é raspar no solo — o que
    // anula o obstáculo e o próprio sentido da condução.
    if (this.zone === 'atmosfera' && this.ship.y > GROUND_Y - 6) {
      this.ship.y = GROUND_Y - 7;
      body.setVelocityY(-120);
      this.damageShip(undefined, undefined, 'chao');
    }

    // A PAREDE DO DUTO MORDE (Fase 4, t=68→79). Mesma lei que o chão acima: raspar não pode ser a
    // estratégia ótima. Aqui ela chega mais tarde e vai embora — é o clímax da fase, não a regra
    // dela; o roteiro liga e desliga com `letal`.
    //
    // ⚠️ SEM `physics.add`. A `morde` é uma MEDIÇÃO contra as mesmas linhas que desenham a faixa —
    // ver o cabeçalho dela para o porquê de não ser um corpo. Isto é o que mantém de pé a
    // proibição de física nova da spec de 08/09, e é o que faz a linha de base
    // `vaos:[110,110,110]` continuar valendo: a mesa e o vão não são tocados por nada disto.
    //
    // ⚠️ SEM EMPURRÃO, ao contrário do chão. O chão devolve a nave para cima (`setVelocityY`)
    // porque lá o piso é o mundo inteiro; aqui há teto E chão a menos de 84px um do outro, e um
    // empurrão cuspiria a nave direto na parede oposta — dois danos por um encosto. Quem separa
    // os dois toques são os 1400ms de i-frames que o `damageShip` já dá.
    // (27/11: the wall measures the ship's HULL, strip by strip, not its 21×9 box — him: "quero que o jogador entenda que
    // encostar dá dano, fica feio se ele começar a perceber que pode 'afundar' a asa no cenário sem tomar")
    // (in a fight — the F4 arenas — the wall bites the ship's BOX, as the fights were built; `naveMorde`)
    if (this.naveMorde((e, d, t, b) => this.moldura.morde(e, d, t, b), body)) this.damageShip(undefined, undefined, 'borda');
    // O TETO E O CHÃO DA CAVERNA MORDEM (F1, 21/10 — "o flap num corredor perigoso já é punitivo o bastante", ele): a
    // mesma lei da parede do duto acima — uma medição contra os contornos das faixas, sem corpo e SEM empurrão (teto e
    // chão perto um do outro: um empurrão cuspiria a nave na parede oposta; os i-frames separam os toques).
    if (this.naveMorde((e, d, t, b) => this.parallax.cavernaMorde(e, d, t, b), body)) this.damageShip(undefined, undefined, 'borda');
    // O QUE O CHEFÃO FERE POR MEDIÇÃO (02/11, a Serpente: o raio e a geleia de fogo) — a mesma lei acima, sem corpo e
    // sem empurrão; os i-frames do `damageShip` separam os toques.
    // (the boss's bite is a fight's figure: always the ship's box, as it was built — 27/11)
    if (this.boss?.morde && !this.boss.isDead && this.boss.morde(body.left, body.right, body.top, body.bottom)) this.damageShip(undefined, undefined, 'morde');
    // O CORPO INTEIRO LEVA DANO (03/11, a Serpente): os tiros do jogador contra o DESENHO dela, por medição.
    if (this.boss?.acertoNoCorpo && !this.boss.isDead) this.tirosNoCorpo();
    // 25/11, THE THIRST (the Beast): the ring drinks the shots inside it, even those that touch no body
    if (this.boss?.beber && !this.boss.isDead) this.beberTiros();

    this.spawnWaves(dt);
    this.spawnProps(dt);
    this.spawnCorredores(dt);
    this.spawnHazards(dt);
    this.terrain.update(dt, this.ship);
    // A mina sensora precisa saber ONDE o jogador está: é a proximidade dele que a acorda.
    this.debris.update(dt, this.ship);
    this.enemies.update(dt, this.ship);
    this.colisoesPeloDesenho();
    this.esporos.atualizar(dt, this.ship, this.time.now < this.lentaAte);
    // Com ELITE em cena, o primeiro plano atenua (frente B): as silhuetas que passam na frente tapavam o elite.
    const elite = this.enemies.temElite();
    if (elite !== this.eliteEmCena) {
      this.eliteEmCena = elite;
      this.parallax.setForegroundElite(elite);
      this.primeiroPlanoF4.setElite(elite);
    }
    this.pickups.update();
    this.boss?.update(dt, this.ship);
    // (a morte encenada — a enguia — acaba sozinha, sem um golpe que a mate: a cena fecha quando ela pede)
    if (this.boss?.morteAcabou && !this.boss.isDead) this.killBoss();
    this.presenca.quadro(dt, this.boss && !this.boss.isDead && !this.over ? (this.boss.voz ?? null) : null);
    this.golfinho?.update(dt, this.ship);
    // ⚠️ A ÁGUA ANDA COM `dt` CRU, e não com o relógio da fase. A arena SEGURA o relógio em t=49,5
    // (`golfinhoSeguraEm`), então amarrar o enchimento ao `elapsed` congelaria a água no meio do
    // surto — com a tela opaca — pelo duelo inteiro.
    // ⚠️ A ÁGUA RECEBE O `worldSpeed`, e não é enfeite: os CANOS que a despejam são parede do
    // Leviatã e têm de rolar com o corredor. Cano parado enquanto o mundo anda lê como marca
    // d'água da interface, não como encanamento de uma doca engolida.
    this.agua.update(dt, SCROLL_SPEED * frenagem);
    // ⚠️ O ESFÍNCTER RECEBE O `dt` E A VELOCIDADE, pelo mesmo motivo que a água logo acima: o
    // sangue que ficou na parede é PAREDE, e tem de rolar com o corredor. E o `dt` já vem escalado,
    // então durante a câmera lenta do estouro ele desacelera junto em vez de deslizar por baixo dela.
    this.esfincter.update(dt, SCROLL_SPEED * frenagem);
    // Rede: se ele deixou de viver por um caminho que não passou por `matarGolfinho`, a arena solta.
    if (this.golfinho && !this.golfinho.vivo) this.encerrarGolfinho();
    this.updateHud();
  }

  /**
   * A CÂMERA LENTA: a escala do quadro, e a rampa que a devolve a 1. ⚠️ Comandada pelo `delta`
   * CRU — é o mesmo cuidado do hitstop, e aqui ele é ainda mais obrigatório: uma rampa
   * que se medisse no tempo já escalado se arrastaria muito além dos tempos pedidos.
   */
  private static readonly SOM_DO_RITMO = 0.72;
  private escalaDoQuadro(delta: number): number {
    if (this.lentidaoRestante <= 0) return 1;
    this.lentidaoRestante = Math.max(0, this.lentidaoRestante - delta);
    if (this.lentidaoRestante === 0) {
      this.tempoNormal();
      return 1;
    }
    const escala = this.escalaDaLentidao(this.lentidaoTotal - this.lentidaoRestante);
    this.tweens.timeScale = escala;
    this.time.timeScale = escala;
    this.anims.globalTimeScale = escala;
    // ⚠️ INVERSO. O Arcade conta `msPerFrame = _frameTimeMS * timeScale`: 2 é METADE da
    // velocidade, não o dobro.
    this.physics.world.timeScale = 1 / escala;
    return escala;
  }

  /**
   * 27/11 — THE SHIP IS TOUCHED WHERE IT IS DRAWN (the rebalance, step 2; him: *"às vezes relam e não tomam dano ou não
   * relam e tomam dano"*), with 2 px of forgiveness on the hull. The TERRAIN, the WRECKS/ASTEROIDS, the ENEMIES and the
   * ENEMY SHOTS, each by its own drawing with its pose; what has no readable drawing falls back to the boxes (`tocaNave`).
   * Same handlers as the Arcade overlaps (in `create`), which keep answering DURING A FIGHT (`emLuta`).
   */
  /** where the two touch there is at least a pixel on the screen (04/12 — `telaVisivel.ts`: the player only hits what is seen) */
  private seVe(a: unknown, b: unknown): boolean {
    const c = (o: unknown): Phaser.Physics.Arcade.Body | undefined => (o as { body?: Phaser.Physics.Arcade.Body }).body;
    const x = c(a), y = c(b);
    return !x || !y || contatoNaTela(x, y);
  }

  private colisoesPeloDesenho(): void {
    if (this.emLuta()) return;
    // the terrain (the table still sliding in from the wall does not hit — `TerrainSystem.solido`, as the overlap had)
    for (const p of quemTocaNave(this.ship, this.terrain.props, (o) => TerrainSystem.solido(o))) this.tocouProp(p);
    for (const h of quemTocaNave(this.ship, this.debris.hazards)) this.tocouPerigo(h);
    for (const e of quemTocaNave(this.ship, this.enemies.enemies)) this.damageShip(undefined, undefined, 'inimigo', e);
    for (const b of quemTocaNave(this.ship, this.enemies.enemyBullets)) this.tocouTiro(b);
  }

  /**
   * A BOSS FIGHT (or the dolphin's arena) is on: every collision of the ship goes by TODAY'S rule, the Arcade boxes (him,
   * 27/11: *"precisamos manter então os chefões como estão, para manter a experiência que já construímos. Aplicar apenas
   * onde a dificuldade vai ser de destreza, não de mecânica de luta"*). The fights' figures were drawn and proven with the
   * 21×9 ship (the Beast's slow wall: *"~6 px of free x for a 21 px ship"*), and they include what comes through the
   * common pools (the Captain's kamikazes and flak, the Guardian's lava). The aranha (F3) is no fight: it is in the flow.
   */
  /** A box query against the ship: its HULL outside a fight (`cascoMorde`), its 21×9 box during one (`emLuta`). */
  private naveMorde(morde: (esq: number, dir: number, topo: number, base: number) => boolean, body: Phaser.Physics.Arcade.Body): boolean {
    return this.emLuta() ? morde(body.left, body.right, body.top, body.bottom) : cascoMorde(this.ship, morde);
  }

  private emLuta(): boolean {
    // ⚠️ THE TOWER (F1) IS THE EXCEPTION (him, playing, 27/11: *"eu quero o 2px no boss da fase 1 (torre), sempre me
    // incomodou eu poder 'relar' parte da nave nas bolas de fogo que ela solta em leque"*): its fight goes by the hull,
    // and its comets wound by the ball's circle, now on the ball (`Boss.shoot`, `feresoCorpo`).
    const lutaComCaixa = !!this.boss && !this.boss.isDead && this.stage.id !== 1;
    return lutaComCaixa || !!this.golfinho;
  }

  private tocouProp(p: Phaser.GameObjects.GameObject): void {
    this.damageShip(undefined, undefined, 'cenario', p);
  }

  /**
   * a MASS hitting the ship (the rock, the wreck) adds the collision under the ship's "hit" — in the vacuum, only what
   * comes through the hull (block SOUND, sheet 3); the mines keep their own blast (sheet 8, him: the gravel only when the
   * ship really HITS the rock; passing close has its own sound)
   */
  private tocouPerigo(perigo: Phaser.GameObjects.GameObject): void {
    const kind = perigo.getData('kind') as string;
    perigo.setData('bateu', true);
    this.damageShip(GameScene.MASSA.has(kind) ? 'perigo.impacto' : undefined, kind === 'asteroid' || kind === 'mineravel' ? 'fx.f2.cascalho' : undefined, 'cenario', perigo);
  }

  private tocouTiro(b: Phaser.Physics.Arcade.Sprite): void {
    // (the blow first, while the shot still carries its data: the dev recorder reads what hit — 26/11)
    this.damageShip(undefined, undefined, 'tiro', b);
    this.enemies.release(b);
  }

  /**
   * O MUNDO ENQUANTO A NAVE MORRE (26/10). Antes o `update` parava inteiro no `over` — com a morte de 900ms ninguém
   * via; com os destroços (~2s, e a câmera lenta) o fundo congelado leria como jogo travado. Aqui só o que é CENÁRIO e
   * os bichos seguem (na escala da câmera lenta): nada de comando, roteiro, tiro, dano ou pontos.
   */
  private atualizarMorte(delta: number): void {
    const escala = this.escalaDoQuadro(delta);
    const dt = (delta / 1000) * escala;
    // (o mundo que o chefão parou segue parado na morte dele — a Serpente, no rombo)
    // (05/12: with the breach as the way on — `abrirRombo` — the world stays stopped where she left it)
    const frenagem = (this.zone === 'vacuo' && this.stage.zone === 'atmosfera' ? 0.15 : 1) * (this.boss?.mundo ?? (this.saidaPeloRombo ? 0 : 1));
    this.atm.update(dt);
    this.starfield.update(dt);
    this.parallax.update(dt, SCROLL_SPEED * frenagem);
    this.moldura.avanca(dt, SCROLL_SPEED * frenagem);
    this.primeiroPlanoF4.atualiza(dt, SCROLL_SPEED * frenagem);
    this.derivaF4.atualiza(dt, SCROLL_SPEED * frenagem);
    this.terrain.update(dt, this.ship);
    this.debris.update(dt, this.ship);
    this.enemies.update(dt, this.ship);
    this.boss?.update(dt, this.ship);
    this.agua.update(dt, SCROLL_SPEED * frenagem);
    this.esfincter.update(dt, SCROLL_SPEED * frenagem);
    this.atualizarGolpes(dt);
    this.destrocos.update(dt);
    this.morte?.update(dt);
  }

  /**
   * OS DESTROÇOS DOS INIMIGOS a cada quadro, e a vida do chefão e do golfinho vigiada (eles levam dano por muitos
   * caminhos: o tiro, a bomba, as cartas): cruzou um limiar, perdem um pedaço do lado da nave (ou da cabeça viva da
   * serpente). A arte que vira outra (`forma`) leva as cicatrizes junto; o chefão desenhado no alto (a serpente, a 30)
   * puxa as camadas dos destroços para cima dele.
   */
  private atualizarDestrocos(dt: number): void {
    this.destrocos.update(dt);
    const nave = { x: this.ship.x, y: this.ship.y };
    const b = this.boss;
    const d = b && !b.isDead ? b.destrocos : undefined;
    const c = d ? CHEFOES[d.quem] : undefined;
    if (b && d && c && this.varianteDe(c.classe) !== 'hoje') {
      if (d.forma !== this.formaDoChefe) {
        this.destrocos.esquecer(b.sprite);
        this.formaDoChefe = d.forma;
      }
      this.destrocos.acima(b.sprite.depth);
      this.destrocos.vigiar(b.sprite, d.vida, c.classe, c.material, nave, { mira: d.mira, furo: c.furo, limiares: c.limiares, estilo: c.mordida });
    }
    const g = this.golfinho;
    const cg = CHEFOES.golfinho;
    if (g?.vivo && this.varianteDe(cg.classe) !== 'hoje') {
      this.destrocos.vigiar(g.sprite, g.hp / Golfinho.HP, cg.classe, cg.material, nave, { furo: cg.furo });
    }
  }

  /** A arte do chefão em que as cicatrizes estão (ver `atualizarDestrocos`). */
  private formaDoChefe: number | string | undefined;

  /**
   * A variação de morte (escolhida 27/10): a do sprite (os filmes), a do registry (dev), a do TIPO (o misto dos comuns:
   * canhoneira e cargueiro em A3) ou a da classe.
   */
  private varianteDe(classe: Classe, e?: Phaser.GameObjects.GameObject): Variante {
    const doSprite = e?.getData('variante') as Variante | undefined;
    if (doSprite) return doSprite;
    const reg = this.registry.get('destrocosVariantes') as Partial<Record<Classe, Variante>> | undefined;
    const doTipo = PADRAO_DO_TIPO[e?.getData('kind') as string];
    return reg?.[classe] ?? doTipo ?? PADRAO[classe];
  }

  /** A câmera lenta da morte da nave, emprestada ao momento grande de um mini chefão ou de um chefão. */
  private lentaDeMorte(): void {
    const L = MORTE.lenta;
    this.camaraLenta(L.piso, { impactoMs: L.impactoMs, desceMs: L.desceMs, seguraMs: L.seguraMs, voltaMs: L.voltaMs });
  }

  /** As lascas das vidas perdidas: correm no `dt` da cena (a câmera lenta e o hitstop pegam nelas) e se desfazem ao fim. */
  private atualizarGolpes(dt: number): void {
    if (!this.golpes.length) return;
    for (const g of this.golpes) g.update(dt);
    this.golpes = this.golpes.filter((g) => {
      if (!g.terminou) return true;
      g.destroy();
      return false;
    });
  }

  /**
   * COMO ESTA NAVE MORRE (26/10, ele: *"quero fazer com que cada tipo de nave tenha uma"*): a X-Aelo se rompe, a
   * Terminus se estilhaça, a Charybdis se desintegra (`estiloDaNave`). O registry `estiloMorte` passa por cima (dev e os
   * filmes da folha). Serve à morte e às lascas das vidas do meio, que a antecipam.
   */
  private opcoesDaMorte(): Omit<OpcoesMorte, 'aoClimax' | 'golpe'> {
    const pedido = this.registry.get('estiloMorte') as EstiloMorte | undefined;
    return {
      estilo: pedido && ESTILOS_MORTE.includes(pedido) ? pedido : estiloDaNave(this.shipId, naveEscolhida(this.registry).modelo),
      // a manta não pega fogo: ela se apaga na bioluminescência dela
      material: this.shipId === 'alienigena' ? 'bio' : 'metal',
      atmosfera: this.zone === 'atmosfera',
      chao: this.zone === 'atmosfera' ? GROUND_Y : undefined,
      fx: this.fx,
      semente: this.registry.get('sementeMorte') as number | undefined,
      // a assinatura do jogador (27/10): o registry `assinaturaMorte` = false a desliga (dev e os filmes de comparação)
      assinatura: this.registry.get('assinaturaMorte') !== false,
    };
  }

  /**
   * Em quem o tiro teleguiado pode se agarrar.
   *
   * Só o que é ABATÍVEL E VIVO: inimigos e o chefão. Se a rocha entrasse aqui, a nave alienígena
   * gastaria a munição inteira dela no cinturão — e a arma que "nunca erra" passaria a nunca
   * acertar o que importa.
   *
   * Só é montada quando a arma equipada PERSEGUE: nas outras (a maioria do jogo) esta lista seria
   * um array descartado por frame, para nada.
   */
  private homingTargets(): Phaser.Physics.Arcade.Sprite[] {
    if (!this.weapons.current.homing && !this.cartas.temGuiado) return [];

    // Sem os INTOCÁVEIS (a lula escondida, a Larva ainda no buraco, o Tubo esperando fora da tela): o teleguiado voava
    // para um alvo que não existe.
    const alvos = (this.enemies.enemies.getChildren() as Phaser.Physics.Arcade.Sprite[]).filter(
      (e) => e.active && !this.enemies.intocavel(e),
    );

    // Chefão multi-parte (a serpente): o teleguiado caça as CABEÇAS, não o corpo — mirar no
    // casco que absorve tiro faria o Enxame se sabotar sozinho na única luta multi-alvo.
    if (this.boss && !this.boss.isDead) {
      alvos.push(...(this.boss.targets ?? [this.boss.sprite]));
    }
    if (this.golfinho?.vulneravel) alvos.push(this.golfinho.sprite);

    return alvos;
  }

  // ─── Roteiro ────────────────────────────────────────────────────────────────

  /**
   * O TREINO (`practice: true`) salta o relógio direto para perto do chefão com
   * `StageDirector.skipTo`, que DESCARTA os eventos anteriores sem executá-los. Para a maioria
   * dos tipos de evento isso é o comportamento certo (não faz sentido tocar onda ou banner de
   * uma fase que o jogador nunca viu) — mas `corredor` e `moldura` não dão instrução para tocar
   * agora, eles CRAVAM ESTADO que persiste (`corredorRate`/`corredorGap`/`moldura.espessura`), e
   * esse estado some junto com o resto do que foi descartado.
   *
   * ⚠️ SEM ISTO, O CHEFÃO DO TREINO É LUTADO COM `espessura = 0` E `gap = 0`, enquanto o do jogo
   * real chega com o que o roteiro deixou no ar (STAGE_4: `moldura` em t=68 e t=79 chegam a
   * 54px; `corredor` em t=79 fecha o gap a 0) — duas lutas diferentes. É a MESMA classe de bug
   * que o `spawnBoss` já pagou e documentou para a nebulosa (`setNebulaDensity`): o treino
   * precisa do estado que o roteiro teria deixado, não do estado de largada.
   *
   * Varre o roteiro pelos ÚLTIMOS eventos `corredor`/`moldura` anteriores a `t` e os aplica —
   * NUNCA hardcoda os números, porque a próxima calibragem do roteiro desincronizaria as duas
   * lutas de novo sem que nada aqui denunciasse.
   */
  private aplicaCorredorEMoldura(t: number): void {
    let corredor: Extract<StageEvent, { type: 'corredor' }> | undefined;
    let moldura: Extract<StageEvent, { type: 'moldura' }> | undefined;
    let cenario: Extract<StageEvent, { type: 'cenario' }> | undefined;
    // ⚠️ A BORDA É VARRIDA À PARTE DA PINTURA, e é o conserto de um salto que caía na câmara errada:
    // o `cenario` do duto (t=68) pede `f4FaixaC`, que ainda não existe, e ao vivo a borda de B
    // FICA. Pegar a borda do último `cenario` repunha a chave inexistente, o `setFaixa` a recusava,
    // e o salto para dentro do duto mostrava a borda INICIAL — a doca. A borda certa é a da última
    // câmara cuja arte existe, que é exatamente o que o jogo ao vivo deixou na tela.
    let faixa: string | undefined;
    for (const e of this.stage.script) {
      if (e.t >= t) break;
      if (e.type === 'corredor') corredor = e;
      else if (e.type === 'moldura') moldura = e;
      else if (e.type === 'cenario') {
        cenario = e;
        if (e.faixa && this.textures.exists(e.faixa)) faixa = e.faixa;
      }
    }
    // ⚠️ O `cenario` ENTROU AQUI EM 13/09, E ELE JÁ FALTAVA ANTES DA BORDA EXISTIR. Este método
    // repõe à mão o estado que os eventos descartados pelo `skipTo` teriam deixado, e a PINTURA
    // nunca esteve na lista: apertar `G` levava a câmara A — a doca — para dentro da arena do
    // chefão, que o roteiro pinta de câmara D em t=109. É a mesma família do defeito que o `G`
    // pagou em 12/09, um andar acima.
    //
    // ⚠️ E REPOR SÓ A BORDA SERIA PIOR QUE NÃO REPOR NENHUMA: a garganta emoldurando a doca lê
    // como defeito de arte, enquanto as duas erradas juntas ao menos leem como um lugar. Por isso
    // as duas saem do mesmo evento e voltam na mesma linha.
    //
    // Sem `fadeMs`: o mergulho no escuro é dramaturgia de uma troca ao vivo. Aqui não se está
    // TROCANDO de câmara, está-se chegando numa — o fade seria uma cortina sobre nada.
    // A MARÉ não sobrevive a um salto sem golfinho: chega-se numa câmara seca, com a mesa de aço.
    if (!this.golfinho) this.saiDaMare(false);
    if (cenario) {
      this.parallax.setPintura(cenario.key, 0);
      // `imediato`: chega-se na câmara, não se atravessa a passagem — ver `Moldura.setFaixa`.
      if (faixa) this.moldura.setFaixa(faixa, true);
      if (cenario.soFundo) {
        this.parallax.limpaCenario(0);
        this.primeiroPlanoF4.limpa(0);
        this.derivaF4.limpa(0);
      }
    }
    if (corredor) {
      this.corredorRate = corredor.rate;
      this.corredorGap = corredor.gap;
      this.moldura.setGap(corredor.gap);
    }
    if (moldura) {
      this.moldura.setEspessura(moldura.espessura);
      // ⚠️ `duto` TAMBÉM, e este `?? false` é o conserto de um buraco JÁ ABERTO uma vez. O commit
      // `bb1018c` existe porque este método aplicava o corredor e esquecia a moldura; um campo
      // novo no mesmo evento chega com o mesmo buraco esperando. Sem esta linha, o treino que
      // começa dentro do duto luta contra uma parede fina que não morde — e o que começa DEPOIS
      // do duto herda a parede colada de um evento que já foi revogado.
      this.moldura.setDuto(moldura.duto ?? false, true);
    }
  }

  private runEvent(e: ReturnType<StageDirector['update']>[number]): void {
    switch (e.type) {
      case 'wave':
        this.waves.push({ kind: e.kind, left: e.count, spacing: e.spacing, timer: 0, y: e.y });
        break;
      case 'enxame':
        for (const n of nuvemDeDrones(e.count, e.dur, e.y0 ?? 22, e.y1 ?? 186)) this.enxame.push({ timer: n.dt, y: n.y });
        break;
      case 'investida': {
        // THE FAST PACK (04/12 — `numerosInvestida.ts`): the warning at the edge, then an arrowhead of drones thrown at where the ship is
        const y0 = Phaser.Math.Clamp(this.ship.y + Phaser.Math.Between(-26, 26), e.y0 ?? 44, e.y1 ?? 172);
        Som.tocar('inimigo.aviso', { x: GAME_WIDTH });
        this.fx.hit(GAME_WIDTH - 4, y0);
        this.time.delayedCall(INVESTIDA.avisoS * 1000, () => {
          if (this.over) return;
          for (const n of pontaDeLanca(e.count, { x: this.ship.x, y: this.ship.y }, y0, GAME_WIDTH + 16)) {
            const d = this.enemies.spawn('drone', n.y, n.x);
            d.setVelocity(n.vx, n.vy).setTint(INVESTIDA.tint);
            d.setData({ tint: INVESTIDA.tint, rapido: true });
            d.anims.timeScale = 2;
            d.once('destroy', () => this.rapidos.delete(d));
            this.rapidos.add(d);
          }
        });
        break;
      }
      case 'terrain':
        this.propRate = e.rate;
        this.propMix = e.mix;
        break;
      case 'hazard':
        this.hazardRate = e.rate;
        this.hazardMix = e.mix;
        break;
      case 'corredor':
        this.corredorRate = e.rate;
        this.corredorGap = e.gap;
        // A curva precisa do `gap` para clampar o vão dentro da margem e para a trava dos 8px.
        this.moldura.setGap(e.gap);
        break;
      case 'moldura':
        // A espessura da faixa (decoração). O `gap` do `corredor` continua mandando na colisão do
        // OBSTÁCULO — esta linha não encosta em física nenhuma.
        this.moldura.setEspessura(e.espessura);
        // ⚠️ `?? false` E NÃO `if (e.duto !== undefined)`. Omitir o campo tem de DESLIGAR o duto,
        // não preservá-lo: um evento de espessura sem `duto` é uma parede que não cobra, e é o
        // que a fase inteira fora do duto pede. Preservar o estado faria a mordida vazar do duto
        // para o resto da fase no dia em que alguém inserisse um evento no meio.
        this.moldura.setDuto(e.duto ?? false);
        // ⚠️ O PRIMEIRO PLANO SAI DE CENA AO ENTRAR NO DUTO, pela MESMA lei que já o tira no
        // chefão: *"durante a fase as silhuetas na frente da nave são dificuldade; durante o
        // chefão elas tapam a leitura dos padrões"*. O duto é o segundo lugar desta fase onde
        // isso vale, e é medível: a viga tem 84px de altura OPACA e o canal do duto tem 100px —
        // uma silhueta que cobre 84% da passagem, num trecho em que encostar na parede cobra uma
        // vida. Dificuldade é não caber; não enxergar onde cabe é roubo.
        //
        // ⚠️ NÃO VOLTA DEPOIS, e é de propósito: o que vem depois do duto é o silêncio e o
        // chefão, e o chefão apaga o primeiro plano de novo (`spawnBoss`). Reacender por 7
        // segundos de silêncio seria pisca-pisca de estado, não dramaturgia.
        //
        // ⚠️ E ISTO NÃO TOCA O `PrimeiroPlanoF4` (17/10), de propósito: ele mora só na faixa da borda, então não cobre
        // passagem nenhuma — e o duto, com a faixa grossa e a lava clara, é justo onde ele lê melhor.
        if (e.duto) this.parallax.setForegroundDimmed(true);
        break;
      case 'porta':
        this.spawnPorta(e.hp);
        break;
      case 'banner':
        this.showBanner(e.text, COLORS.hotBright);
        break;
      case 'nebula':
        // Entrar é instantâneo (a fase JÁ ABRE dentro da nuvem — o construtor nasce denso);
        // SAIR é um fade longo: é a virada de ato, e ela tem que ser vista acontecendo.
        this.parallax.setNebulaDensity(e.density, e.density >= 1 ? 0 : 6000);
        break;
      case 'ceu':
        this.parallax.regimeDoCeu(e.regime);
        break;
      case 'miniboss':
        // O mini-chefão da fase. Sem `kind`, a ARANHA do casco (Fase 3, Ato 2): um inimigo do
        // roteiro, não um StageBoss — a fase continua correndo por baixo dela. O GOLFINHO (Fase 4)
        // é outra coisa: ele traz a ARENA, e o relógio segura em `seguraEm` enquanto ele viver.
        if (e.kind === 'golfinho') this.spawnGolfinho(undefined, e.seguraEm);
        else {
          // (30/11: a arena do golfinho — o relógio espera por ela, e a barra curta diz isso; spec 2026-11-30-aranha-arena)
          this.encerrarAranha();
          this.aranha = this.enemies.spawn('aranha', 0);
          this.aranhaSeguraEm = e.seguraEm ?? Infinity;
          this.barraAranha = new BarraCurta(this);
        }
        break;
      case 'rabo':
        // O quadro tem de estar VAZIO quando o rabo entra: o Caçador vivo some de vez (spec F3 §2.2).
        this.enemies.aoRabo();
        this.raboDoLeviata();
        this.ambiente.rabo();
        break;
      case 'agua':
        // ⚠️ QUEM ENCHE É O ROTEIRO, e não o nascimento do golfinho — foi assim até o teste jogado
        // de 12/09, e os dois eventos disputavam os mesmos segundos. Ver o comentário do evento
        // no `STAGE_4`. A DRENAGEM segue sendo da morte do bicho (`encerrarGolfinho`), porque ela
        // tem de esperar o duelo, que dura o que o jogador levar.
        this.agua.encher();
        // E AS MESAS DE AÇO FOGEM DA MARÉ, no mesmo instante em que ela começa a subir.
        this.entraNaMare();
        break;
      case 'cenario':
        // A jornada anatômica da Fase 4: cada câmara tem a pintura dela, e quem manda na
        // troca é o roteiro. O mergulho no escuro vive no `setPintura` — daqui saem a chave e,
        // quando o roteiro tem motivo para encurtar o mergulho, a duração dele.
        // E A BORDA DA MOLDURA JUNTO, no mesmo evento: a câmara é o fundo E a moldura dele. O
        // `setFaixa` recebe a BASE e cada placa sorteia a irmã — ver `Moldura.setFaixa`. Ao vivo
        // ela ENTRA PELA DIREITA em vez de trocar no quadro.
        // A JUNTA: o pilar que tapa a costura entre as duas bordas, pedido dele (14/09).
        //
        // ⚠️ A BORDA ANTES DA PINTURA: é o `setFaixa` que cria a emenda que a entrada pela emenda segue.
        if (e.faixa) this.moldura.setFaixa(e.faixa, false, e.junta, e.juntaVestida);
        if (e.entrada === 'emenda' && e.faixa) {
          this.parallax.setPinturaPelaEmenda(e.key, () => this.moldura.xDaEmenda());
        } else {
          this.parallax.setPintura(e.key, e.fadeMs);
        }
        // A ARENA: as peças de cenário apagam. No mergulho, na metade descendente dele (somem com a
        // tela escurecendo); na entrada pela emenda não há escuro para esconder nada, então elas se
        // dissolvem devagar, no tempo de a emenda chegar à tela.
        if (e.soFundo) {
          const ms = e.entrada === 'emenda' ? 1400 : (e.fadeMs ?? 600) / 2;
          this.parallax.limpaCenario(ms);
          this.primeiroPlanoF4.limpa(ms);
          this.derivaF4.limpa(ms);
        }
        break;
      case 'garganta':
        this.spawnGarganta();
        break;
      case 'caverna':
        // A montanha entra pela direita (F1, 21/10). Quem anda, abre e fecha é o `Parallax` (`src/f1/cavernaF1.ts`).
        this.parallax.iniciarCaverna();
        break;
      case 'urro':
        // the Predador heard from deep inside, before the core (block SOUND, sheet 5c): a background sound
        Som.tocar(e.som, { forca: e.forca });
        break;
      case 'boss':
        this.spawnBoss();
        break;
    }
  }

  /**
   * O RABO DO LEVIATÃ — a transição do Ato 1 para o Ato 2 da Fase 3.
   *
   * A nadadeira traseira entra pela DIREITA, se segura na quina batendo, e depois é PUXADA de
   * volta para a direita. Antes disto a virada era um fade: a nuvem rareava e o casco aparecia. Funcionava
   * como efeito e não dizia nada — o jogador via um chão novo, não o fim de uma perseguição.
   * O rabo diz a frase inteira sem banner nenhum: **eu alcancei o bicho, e estou atrás dele.**
   * O casco que vira chão logo depois deixa de ser cenário e passa a ser a MESMA criatura,
   * vista de perto demais.
   *
   * ⚠️ CENÁRIO, NÃO INIMIGO. Sem corpo físico, sem hitbox, sem dano, fora de todo grupo de
   * colisão. Nenhuma onda, nenhum spawn e nenhum número de balanceamento muda por causa dele.
   *
   * ⚠️ ELE SAI PELA DIREITA, E ESSA DIREÇÃO CUSTOU CINCO TENTATIVAS. A regra que faltava, dita
   * pelo Henrique em 2026-08-29 e óbvia depois de dita:
   *
   *   *"Se o jogo é um sidescroller, o estar atrás do Leviatã é estar atrás dele lateralmente:
   *   player =)----> Leviatã. A nadadeira aparece e é puxada para a direita, como se o Leviatã
   *   estivesse nadando na mesma direção da nave do player."*
   *
   * O CORPO do bicho está fora do quadro à DIREITA — com origem 0.92 o pedúnculo encosta na
   * borda direita e o resto dele continua para lá. Então qualquer saída para a ESQUERDA é o rabo
   * se afastando do próprio corpo, indo na direção do jogador, e não existe leitura disso que
   * não seja "ele se partiu e está sendo arrastado". Foi o 4º defeito relatado, e ele era pior
   * que o 3º: o anterior se soltava parado na quina, este se soltava atravessando a tela.
   *
   * ⚠️ AS QUATRO VERSÕES REPROVADAS, para nenhuma delas voltar por parecer uma boa ideia:
   *   1. o rabo centrado, girando ±8° — pequeno demais, "precisa sair do frame"
   *   2. o MERGULHO: gira −38°, desce e apaga no lugar — "efeito de desprender"
   *   3. o mergulho de novo, com o toco ficando e o casco nascendo dele — mesma reclamação
   *   4. a TRAVESSIA para a esquerda, saindo pela borda oposta — "como se tivesse se partido"
   *
   * ⚠️ A SAÍDA É UMA LINHA SÓ: O `x`. Sem `y`, sem `angle`, sem `alpha`. Cada eixo extra que eu
   * acrescentei nas tentativas anteriores foi lido como o corpo se deformando ou se soltando.
   * A única coisa que se mexe além do `x` é a batida da ponta — que é literalmente o pedido:
   * *"somente o final da cauda que mexe"*.
   *
   * ⚠️ E O TOCO NÃO EXISTE MAIS. "O toco fica e o casco nasce dele" veio do pedido do 1º teste,
   * sobreviveu a duas rodadas e foi REPROVADO na terceira. Nada fica. Não reimplemente — já foi
   * construído, visto e rejeitado.
   *
   * ⚠️ `depth −70` O TEMPO TODO, sem troca. A versão do mergulho caía para −76 para afundar POR
   * TRÁS da faixa do casco (−75/−74); agora não há casco nenhum em cena enquanto ele está aqui
   * (quem o traz é `escurecerParaOCasco`), então não há nada para passar por trás. Os VÉUS
   * (depth 60) passam por cima o tempo todo, então ele chega embaçado, entregue pela névoa.
   *
   * ⚠️ ELE CHEGA ANTES DA NUVEM ABRIR (t=40,5 contra t=42). A ordem é a coisa toda: primeiro o
   * jogador vê O QUE alcançou, e só depois o casco se revela como o corpo daquilo.
   */
  private raboDoLeviata(): void {
    // Sem a arte, a fase segue sem a transição em vez de quebrar — o mesmo contrato de todo
    // asset do projeto (ausente = a cena continua, ver BootScene).
    if (!this.textures.exists('raboLeviata')) return;

    // ⚠️ ESCALA 1 — COLOSSAL PORQUE NÃO CABE, MAS NASCIDO NO TAMANHO (16/10). A arte é 368×248
    // numa tela de 384×216: sangra pelo topo e pelo rodapé, como o pedido de 27/08 ("precisa ser
    // maior, talvez fazer com que ele saia do frame da tela"). Até 15/10 isso era um 107×73
    // esticado a 3,4 — pixel gordo, contra a lei da arte (reduzir pode, aumentar nunca). Não volte
    // a escalar este sprite: o tamanho mora na arte.
    //
    // ⚠️ A ORIGEM FICA NA DIREITA (0,92 / 0,5): com ela o sprite ocupa de `x − 339` a `x + 29`,
    // e em x=374 isso é 35..403 — o corte reto da direita da arte fica FORA da tela e o corpo
    // continua para lá. Ela não é mais pivô de rotação nenhum: o `angle` fica em 0 (ver a batida).
    //
    // ⚠️ `depth −70` DO INÍCIO AO FIM, sem troca. Ver o cabeçalho: o casco não existe enquanto
    // ele está em cena, então não há profundidade nenhuma para negociar.
    const rabo = this.add
      .sprite(GAME_WIDTH + 200, 158, 'raboLeviata')
      .setOrigin(0.92, 0.5)
      .setDepth(-70)
      .setAlpha(0);

    // 1. A CHEGADA (2,5s): entra pela direita e DESACELERA até parar. O `easeOut` é o que
    //    transforma "um sprite entrou" em "alguma coisa alcançou a gente".
    this.tweens.add({ targets: rabo, x: 374, duration: 2500, ease: 'Sine.easeOut' });
    this.tweens.add({ targets: rabo, alpha: 1, duration: 1100, ease: 'Sine.easeOut' });

    // 2. A BATIDA, AGORA EM QUADROS (16/10) — e NÃO em `angle`.
    //
    //    ⚠️ A NADADEIRA É DE TUBARÃO, E ISSO MUDA O MOVIMENTO. A antiga era de baleia, que bate
    //    para cima e para baixo — de perfil, uma rotação no plano da tela, e por isso a batida era
    //    um tween de ±6° em torno do pedúnculo. A de agora (a M2) varre de LADO: de perfil isso é
    //    escorço, a lâmina estreitando e alargando, e rotação nenhuma desenha isso. O gesto é a
    //    tomada 2 do PixMiniMax ("movimento natural e fluido"), e o corpo aparente INTEIRO enverga
    //    junto com a luz recalculada por mapa de normais — tudo assado nos 16 quadros. Ver o
    //    comentário de `raboLeviata` no `BootScene`.
    //
    //    ⚠️ NÃO SOME UM `angle` POR CIMA. Girar a peça inteira descola o corte da direita da
    //    borda e quebra a ilusão de que o corpo continua fora da tela.
    //
    //    ⚠️ O CICLO DE IDA E VOLTA FOI TENTADO E REPROVADO (16/10): uma 2ª tomada com a nadadeira
    //    vindo para perto da tela, emendada nesta. Ficou esta, a de um lado só.
    if (this.anims.exists('rabo-leviata')) rabo.play('rabo-leviata');

    // 3. A SAÍDA — ELE ATRAVESSA E VAI EMBORA. É o plano inteiro num verbo só.
    //
    // ⚠️ QUEM O TIRA DO QUADRO É ANDAR, NÃO AFUNDAR — e isso é o seguro contra recair no
    // mergulho. São 414px de viagem horizontal (374 → −40) contra 38px de descida (158 → 196):
    // razão de 11 para 1. Mesmo depois de descer os 38px o topo do sprite ainda estaria em
    // y=72, DENTRO da tela — ou seja, a descida sozinha nunca o removeria. Ela é tempero de
    // nado, jamais o mecanismo. Se um dia alguém quiser mais peso na descida, o teto é o
    // ponto em que ela deixaria de ser subordinada: acima de ~80px o gesto vira mergulho de
    // novo e a reclamação volta.
    //
    // ⚠️ O `740` LIMPA A TELA: com origem 0,92 o sprite começa em `x − 339`, então em x=740 a
    // ponta da nadadeira está em 401, fora da borda direita (384).
    //
    // ⚠️ `Sine.easeIn` É O ESPELHO DA CHEGADA. Ela era `easeOut` — desacelera até parar. A saída
    // ACELERA: arranca devagar e se afasta. Entrou nadando, sai nadando. Um `easeOut` aqui daria
    // um rabo que sai de ré perdendo força, e um `Linear` daria uma carta sendo puxada.
    //
    // ⚠️ A BATIDA CONTINUA, E ISSO É UMA INVERSÃO DELIBERADA DA VERSÃO ANTERIOR. Ela chamava
    // `batida.stop()` aqui com a justificativa "um rabo que continua remando enquanto AFUNDA lê
    // como peça solta caindo" — o que estava certo para um mergulho. Para uma travessia é o
    // oposto exato: a remada é o que CAUSA a viagem. Parar de bater e continuar se movendo é
    // que leria como peça sendo arrastada. Ela só para no `destroy` (a animação morre com o sprite).
    //
    // ⚠️ E NÃO HÁ `alpha` NENHUM NESTE TWEEN, NEM `y`, NEM `angle`. A saída é UMA linha: o `x`.
    //
    // ⚠️ O `delay` É 7800. A conta corre para trás a partir de `t=48`, onde entram os props
    // (`terrain`) — e prop opaco sobre casco meio transparente é um defeito já consertado nesta
    // fatia, então o casco tem que estar SÓLIDO antes disso:
    //
    //   props em t=48,0     ←  casco sólido em 48,01 (o escurecimento entrega ele pronto)
    //   tela preta em 47,95 ←  fade de 350ms começando no destroy
    //   destroy em 47,6     ←  saída começa em 45,8 (1800ms)  →  delay 7800 sobre o t=38
    //
    // ⚠️ DESDE 17/10 O RABO ENTRA EM t=45, e os props em t=55: o roteiro andou tudo +7s junto (ver o fim do ato 1 no
    // `STAGE_3`). A conta é RELATIVA ao evento `rabo`, então os 7800 seguem certos; só os horários acima são os antigos.
    //
    // O hold subiu de 3,5s para 5,3s: ele segura mais tempo grande demais para caber, que é o
    // que o momento sempre pediu.
    this.tweens.add({
      targets: rabo,
      x: 740,
      delay: 7800,
      duration: 1800,
      ease: 'Sine.easeIn',
      onComplete: () => {
        rabo.destroy();
        this.escurecerParaOCasco();
      },
    });
  }

  /**
   * O ESCURECIMENTO QUE ENTREGA O CASCO — a virada do Ato 1 para o Ato 2, pedida assim, ao pé
   * da letra (Henrique, 2026-08-29, depois de quatro tentativas de coreografia):
   *
   *   *"Ao sair, faça com que a tela escureça por milissegundos, suficientes para aparecer o
   *   nome 'Casco do leviatã' e os tiles do casco aparecerem."*
   *
   * ⚠️ ISTO SUBSTITUIU A "REVELAÇÃO" DO CASCO, E ELA NÃO VOLTA. Por quatro rodadas o casco
   * subiu em fade de 1500ms na frente do jogador, e cada versão disso gastou uma sessão
   * discutindo o instante exato em que o fade podia começar sem virar corte. O escurecimento
   * dissolve o problema inteiro: atrás do preto não existe "meio transparente", então o casco
   * nasce PRONTO (`revealCasco(1, 60)`) e não há emenda nenhuma para acertar.
   *
   * ⚠️ `depth 90`, E O NÚMERO É ESCOLHIDO, NÃO HERDADO. Acima de tudo que é jogo (nave, props e
   * inimigos vivem em 0 e abaixo) e ABAIXO do banner e do HUD (99/100). É isso que faz o nome
   * do ato se ler SOBRE o preto — que é o pedido — em vez de ser apagado junto com a cena.
   *
   * ⚠️ E O BANNER SAIU DO `STAGE_3`. Ele era `{ t: 48.5, type: 'banner' }`, um horário fixo que
   * hoje derivaria do fim de um tween. É a mesma regra que já valia para o casco: o que pertence
   * a um instante VISUAL não pode morar no relógio do roteiro, senão os dois derivam na primeira
   * vez que alguém mexer numa duração.
   *
   * ⚠️ 09/11 (o cenário do casco, rodada 4 — ele escolheu "B", ~2,5 s: *"com esse cuidado de não deixar o jogador tomar
   * dano sem saber"*): 500 escurecendo, 1.500 de preto cheio com o nome, 500 clareando. O céu do casco liga no escuro
   * total. E as GARANTIAS: nada fere a nave do início do escurecer ao fim do clarear (`semDanoAte`, sem piscar); no preto
   * cheio todo tiro inimigo some; e o Ato 2 do `STAGE_3` andou +2 s (de t=55 em diante), então o primeiro inimigo dele
   * nasce fora da tela quando o preto já está acabando (o rabo sai em ~54,6 → preto cheio 55,1 → claro 57,1).
   */
  private escurecerParaOCasco(): void {
    const ESCURECE = 500, CHEIO = 1500, CLAREIA = 500;
    // + 1 s de RESPIRO depois de clarear: o que já estava na tela antes do preto (um kamikaze do Ato 1) anda no escuro,
    // e sem isto ele acertava a nave 0,03 s depois do clarear (a sonda da virada pegou) — dano sem tempo de ver.
    const RESPIRO = 1000;
    this.semDanoAte = Math.max(this.semDanoAte, this.time.now + ESCURECE + CHEIO + CLAREIA + RESPIRO);
    const preto = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000)
      .setOrigin(0, 0)
      .setDepth(90)
      .setAlpha(0)
      // O nome é o que a sonda tem para agarrar: um retângulo preto sem nome é indistinguível
      // de qualquer outro retângulo da cena.
      .setName('pretoDoCasco');

    this.tweens.add({
      targets: preto,
      alpha: 1,
      duration: ESCURECE,
      ease: 'Sine.easeIn',
      onComplete: () => {
        // No escuro TOTAL: o chão nasce inteiro e o nome entra. Os 60ms não são um fade — são o
        // mínimo que o `addCounter` precisa para rodar o `onUpdate` que acende as camadas.
        this.parallax.revealCasco(1, 60);
        // O céu do casco liga aqui, no escuro total, inteiro (08/11).
        this.parallax.ligarCeuDoCasco();
        // the nebula gives way to the hull behind the black (sheet 8)
        this.ambiente.paraOCasco();
        this.showBanner('O CASCO DO LEVIATÃ', COLORS.hotBright);
        // Todo tiro inimigo some no preto cheio: nada que o jogador não viu chega até ele.
        for (const b of [...this.enemies.enemyBullets.getChildren()] as Phaser.Physics.Arcade.Sprite[]) {
          if (b.active) this.enemies.release(b);
        }

        // O preto cheio: tempo de o nome se firmar antes de a imagem voltar. É o número para mexer se a virada ficar
        // apressada ou arrastada (e o `STAGE_3` anda junto: ver o comentário acima).
        this.time.delayedCall(CHEIO, () => {
          this.tweens.add({
            targets: preto,
            alpha: 0,
            duration: CLAREIA,
            ease: 'Sine.easeOut',
            onComplete: () => preto.destroy(),
          });
        });
      },
    });
  }

  /**
   * THE EDGES PUSH BACK (04/12 — his words and the numbers: `flight/repulsao.ts`): free flight only (the flap has its gravity and its ground). Above, what counts is the line under the HUD; in the F4's arena, its walls.
   * `?ima=forca,alcance,coice` in dev, to calibrate playing.
   */
  private ima: Ima | null = null;
  private readonly campo = new CampoDaBorda();
  private repelir(dt: number, body: Phaser.Physics.Arcade.Body, quer: number): void {
    if (this.controller.id !== 'free' || this.over || this.subidaDesde >= 0 || this.piloto) return;
    if (!this.ima) { const q = import.meta.env.DEV ? (new URLSearchParams(location.search).get('ima')?.split(',').map(Number) ?? []) : []; const n = (i: number, d: number): number => (Number.isFinite(q[i]) ? q[i] : d); this.ima = { forca: n(0, REPULSAO.forca), alcance: n(1, REPULSAO.alcance), coice: n(2, REPULSAO.coice) }; }
    const paredes = this.stage.parallax === 'interior' && !!this.boss;
    // (06/12: a fight may loosen it, and move the line to the middle of the walls' metal — the Beast's, `REPULSAO_BESTA`)
    const R = this.boss?.ima ?? this.ima;
    let topo = paredes ? this.moldura.superficieTetoEm(this.ship.x) : REPULSAO.topo, base = paredes ? this.moldura.superficieChaoEm(this.ship.x) : GAME_HEIGHT;
    if (paredes && R.meio) { topo = (REPULSAO.topo + topo) / 2; base = (base + GAME_HEIGHT) / 2; }
    this.ship.y += this.campo.passo(dt, body.top - topo, base - body.bottom, quer, R) * dt;
  }

  private spawnWaves(dt: number): void {
    for (const w of this.waves) {
      w.timer -= dt;
      if (w.timer > 0 || w.left <= 0) continue;

      this.enemies.spawn(w.kind, Phaser.Math.Clamp(w.y + Phaser.Math.Between(-12, 12), 16, GAME_HEIGHT - 40));
      w.left--;
      w.timer = w.spacing;
    }

    this.waves = this.waves.filter((w) => w.left > 0);

    // the drone clouds: each birth at its own height, exactly (the cloud's spacing is the shape — no wave jitter)
    for (const n of this.enxame) {
      n.timer -= dt;
      if (n.timer <= 0) this.enemies.spawn('drone', n.y);
    }
    this.enxame = this.enxame.filter((n) => n.timer > 0);

    // the fast ones burn: that is how they are told from the common drone
    this.rapidosT -= dt;
    if (this.rapidosT <= 0 && this.rapidos.size) {
      this.rapidosT = 0.03;
      this.rastroRapido ??= this.add.particles(0, 0, 'spark', { lifespan: { min: 120, max: 260 }, speed: { min: 0, max: 10 }, scale: { start: 1.1, end: 0.2 }, alpha: { start: 0.9, end: 0 }, tint: [0xffd080, 0xff7a3c, 0xc83c2a], blendMode: 'ADD', emitting: false }).setDepth(0.4);
      for (const d of this.rapidos) if (d.active && d.x < GAME_WIDTH + 20) this.rastroRapido.emitParticleAt(d.x + 11, d.y + Phaser.Math.Between(-2, 2), 1);
    }
  }
  /** the fast packs' drones (04/12): they burn while they live */
  private readonly rapidos = new Set<Phaser.Physics.Arcade.Sprite>();
  private rapidosT = 0;
  private rastroRapido: Phaser.GameObjects.Particles.ParticleEmitter | null = null;

  private spawnProps(dt: number): void {
    if (this.propRate <= 0 || this.propMix.length === 0) return;

    this.propTimer -= dt;
    if (this.propTimer > 0) return;

    this.propTimer = this.propRate;

    const escolhido = Phaser.Utils.Array.GetRandom(this.propMix);

    // ⚠️ A VAGA QUE MORRE (F3, Ato 2). As chaminés saíram do jogo em 10/11 e o lugar delas no sorteio ficou como
    // `'vago'`: nada nasce, casco liso. Substituir por lança-mísseis manteria a densidade e DOBRARIA os atiradores; a
    // vaga vazia é o que preserva o volume de tiro — o lança continua com os 50% dele sobre o mesmo número de slots.
    // (Antes a vaga era o `respiradouro`, com uma carência de 5 s que já matava a maioria delas.)
    if (escolhido === 'vago') return;

    this.terrain.spawn(escolhido);
  }

  /**
   * Os CORREDORES da Fase 4: um par chão+TETO por batida, com VÃO GARANTIDO.
   *
   * A altura do vão é sorteada e as duas colunas são derivadas DELA — nunca sorteadas
   * separadas: alturas independentes somam parede impassável, e corredor impassável não é
   * difícil, é roubado. O vão nunca encosta nas bordas (margem de 24px): um vão colado no
   * teto obrigaria a raspar a borda da tela, onde o jogador não vê o que vem.
   */
  private spawnCorredores(dt: number): void {
    if (this.corredorRate <= 0) return;

    // ⚠️ NO DUTO NÃO NASCE MESA, e a spec de 06/09 já dizia por quê: *"C é o duto (parede cheia,
    // sem mesa — quem fecha o caminho são as portas)"*. Desde que a parede passou a COLAR no
    // corredor (10/09), a mesa nasceria com o topo 8px acima da superfície — uma protuberância de
    // 8px numa parede que já vai do corredor até a borda da tela. Ela não somaria obstáculo:
    // somaria 8px de corredor comido, invisíveis contra a parede, e a fase perderia vão sem
    // ninguém ver de onde.
    //
    // ⚠️ O `corredorRate` do roteiro CONTINUA VALENDO no duto, e não é desperdício: quem lê o
    // `gap` é a curva (é ele que a parede colada persegue). O que esta linha corta é só o SPAWN.
    if (this.moldura.duto) return;

    // A MARÉ: nada nasce enquanto a água sobe, nem na pausa entre o golfinho morrer e o aço voltar.
    // ⚠️ ANTES DO TIMER, de propósito: ele fica parado no zero, e o primeiro par da câmara cheia
    // nasce no quadro em que ela enche — sem esperar uma batida inteira de corredor vazio.
    if (this.mare === 'recolhendo') {
      if (!this.agua.cheia) return;
      this.mare = 'mar';
    }
    if (this.mare === 'voltando' && (this.mareEspera -= dt) > 0) return;

    this.corredorTimer -= dt;
    if (this.corredorTimer > 0) return;
    this.corredorTimer = this.corredorRate;

    const meio = this.corredorGap / 2;
    // ⚠️ A LINHA QUE MATA O "SEM NEXO". O `vaoY` deixa de ser sorteado por batida e passa a sair da
    // CURVA — a altura do corredor deriva de x (a posição no mundo), então duas colunas seguidas
    // têm relação. A margem das bordas vive na `Moldura` (`MARGEM`), que é quem clampa o vão.
    const vaoY = this.moldura.vaoEm(GAME_WIDTH + 30);

    // ⚠️ MORREU AQUI O `sorteiaKind`. Não há mais nomes soltos para sortear: o obstáculo desta fase
    // é UM — a mesa — e o que troca entre as câmaras é a TEXTURA dela (etapas M2–M5), não o nome.
    // Sem a arte, cai na `costela`: mais larga e mais feia, mas a fase roda (arte entra asset por
    // asset, e a guarda é sempre `textures.exists`).
    //
    // A câmara alagada é a exceção: ali nasce a MESA DO MAR, com a mesma guarda de arte.
    const kind: PropKind =
      this.mare === 'mar' && this.textures.exists('mesaMar')
        ? 'mesaMar'
        : this.textures.exists('mesa')
          ? 'mesa'
          : 'costela';
    // Na câmara cheia TODA mesa emerge da parede; na volta do aço, só os primeiros pares.
    const emerge = this.mare === 'mar' || this.mare === 'voltando';

    // ⚠️ MORREU AQUI TAMBÉM O FUNIL (o `angle` por coluna). Ele existia para as costelas fecharem
    // em funil; uma mesa inclinada tem o topo em DIAGONAL, e topo em diagonal é exatamente a
    // silhueta que faz a hitbox mentir.
    //
    // ⚠️ E MORREU A REGRA DOS 14px. Ela pulava a coluna baixa demais para ler como obstáculo — mas
    // agora há uma FAIXA desenhada atrás dela, e a trava dos 8px garante que a mesa sempre sobra
    // pelo menos 8px para fora da parede. Pular uma delas quebraria o PAR, e par quebrado é vão não
    // medido: é o que a `probe-stage4` cobra em `vaos:[110,110,110]`.
    this.terrain.spawn(kind, { bordaVao: vaoY + meio });
    if (emerge) this.terrain.emergir(this.terrain.ultimo!, this.superficieDaMoldura);
    this.terrain.spawn(kind, { anchor: 'teto', bordaVao: vaoY - meio });
    if (emerge) this.terrain.emergir(this.terrain.ultimo!, this.superficieDaMoldura);

    // A VOLTA É GRADUAL: `MARE_PARES_EMERGINDO` pares de aço ainda sobem da parede, e aí a fase
    // volta a plantar a mesa no lugar, como sempre.
    if (this.mare === 'voltando' && --this.mareParesEmergindo <= 0) this.mare = 'aco';
  }

  /** A superfície da borda na coluna `xTela` — o que as mesas da maré precisam para sumir nela. */
  private readonly superficieDaMoldura = (xTela: number, teto: boolean): number =>
    teto ? this.moldura.superficieTetoEm(xTela) : this.moldura.superficieChaoEm(xTela);

  /** Segundos entre o golfinho morrer e a primeira mesa de aço voltar: o tempo das do mar afundarem. */
  private static readonly MARE_ESPERA = 1.4;
  /** Quantos pares de aço voltam emergindo antes de a fase plantar a mesa no lugar de novo. */
  private static readonly MARE_PARES_EMERGINDO = 3;

  /**
   * A MARÉ SOBE: as mesas de aço entram na parede, e o corredor para até a câmara encher. Quem chama
   * é o encher da água — o evento `agua` do roteiro e a rede do `spawnGolfinho`.
   *
   * Reentrante, como o `Agua.encher`: a rede chama de novo com a câmara já alagada, e aí não há
   * nada a recolher.
   */
  private entraNaMare(): void {
    if (this.mare === 'recolhendo' || this.mare === 'mar') return;
    this.terrain.desmoronar('mesa', this.superficieDaMoldura);
    this.mare = 'recolhendo';
  }

  /**
   * A MARÉ DESCE. `anima` é a morte do golfinho: as mesas do mar explodem e afundam, e o aço volta
   * aos poucos. Sem `anima` é o salto de cena (o `G`, trocar de golfinho): tudo some no quadro e a
   * fase segue como se a câmara nunca tivesse alagado.
   */
  private saiDaMare(anima: boolean): void {
    if (this.mare === 'aco') return;
    if (anima) {
      this.terrain.afundar('mesaMar', this.superficieDaMoldura, (x, y) => this.fx.explode(x, y, 1.1, -0.4, 'rocha'));
      this.mare = 'voltando';
      this.mareEspera = GameScene.MARE_ESPERA;
      this.mareParesEmergindo = GameScene.MARE_PARES_EMERGINDO;
    } else {
      this.terrain.limpar('mesaMar');
      this.mare = 'aco';
    }
  }

  /**
   * A PORTA do duto: a comporta que tapa o vão e só deixa passar quem a destrói.
   *
   * ⚠️ ELA NASCE NO CENTRO DO VÃO NA BOCA DE CENA, pela mesma curva que o corredor consulta e no
   * mesmo x (`GAME_WIDTH + 30`, onde o `TerrainSystem` cria todo prop). Perguntar a curva em
   * outro ponto faria a porta nascer numa altura que não é a do corredor onde ela vai chegar, e
   * uma porta desalinhada deixa passagem por cima ou por baixo — porta que dá para contornar não
   * é porta.
   *
   * ⚠️ SEM PAR. Ela é o único prop desta fase ancorado pelo CENTRO (ver o `PropKind` dela): a peça
   * de 112px cobre sozinha o vão mais largo do duto (84), com folga nas duas pontas.
   */
  private spawnPorta(hp: number): void {
    if (!this.textures.exists('porta')) return;
    this.terrain.spawn('porta', { centroVao: this.moldura.vaoEm(GAME_WIDTH + 30), hp });
  }

  /**
   * O ESFÍNCTER DA SOLEIRA: a GARGANTA que segura a entrada do núcleo — a última comporta da
   * Fase 4, e a mesma criatura que engole a nave na cutscene do hangar.
   *
   * ⚠️ NASCE PELA MESMA CURVA E NO MESMO x QUE A PORTA (`GAME_WIDTH + 30`), pelo mesmo motivo:
   * perguntar a curva em outro ponto faria a peça nascer numa altura que não é a do corredor onde
   * ela vai chegar, e comporta desalinhada deixa passagem por cima ou por baixo.
   *
   * ⚠️ E ELA CHEGA COM A COSTURA, NÃO ANTES. A criatura tem 167px de conteúdo e o corredor só
   * abre para isso quando a parede recua — em t=106,5 sobrariam 51px enterrados, em t=108,5 ainda
   * 19, e só em t=110 ela cabe (medido pelo motor em `scripts/_f4/_ver-soleira.mjs`). É a TERCEIRA
   * vez nesta fatia que arte com linha forte impõe geometria à fase, e é por isso que o chefão
   * atrasou de t=113 para t=118.
   *
   * ⚠️ O OVERLAP NASCE AQUI, e não no `create`: a zona do gás só existe depois do `armar`.
   * Registrá-lo na criação da cena exigiria um alvo vazio vivendo a fase inteira.
   */
  private spawnGarganta(): void {
    if (!this.textures.exists('garganta')) return;
    // ⚠️ ELA NASCE A `GARGANTA_DEPOIS_DO_PILAR` DO PILAR DA JUNTA, E NÃO NA BORDA DA TELA (15/10,
    // polimento bloco B). Nascendo em GAME_WIDTH + 30, ela caía 56px depois do centro do pilar, que
    // tem 37,6 de meia largura. Ela mora ATRÁS da borda (−0,65) e o pilar na FRENTE (−0,54), então
    // os 18px que o pilar avança corredor adentro cortavam o corpo dela numa linha reta (ele viu).
    // Sem pilar na tela, o mesmo lugar contado da borda.
    const pilar = this.moldura.pontaDaJunta(true);
    const x = pilar ? pilar.x + GameScene.GARGANTA_DEPOIS_DO_PILAR : GAME_WIDTH + 54;
    this.terrain.spawn('garganta', { centroVao: this.moldura.vaoEm(x), x });

    const criatura = this.terrain.props
      .getChildren()
      .find(
        (o) => (o as Phaser.Physics.Arcade.Sprite).getData('kind') === 'garganta',
      ) as Phaser.Physics.Arcade.Sprite | undefined;
    if (!criatura) return;

    this.esfincter.armar(criatura);
    const zona = this.esfincter.zona;
    if (!zona) return;

    // ⚠️ OVERLAP CONTRA A ZONA, e não teste de distância: o que importa é o tiro ATRAVESSAR o
    // gás, não passar perto do centro dele. A nuvem tem 128×176 e cobre a faixa do corredor, que
    // é o que faz *qualquer tiro serve* ser verdade por construção.
    this.colisorGas = this.physics.add.overlap(this.weapons.bullets, zona, () =>
      this.matarGarganta(),
    );
  }

  /**
   * A MORTE DA GARGANTA — disparada pela IGNIÇÃO DO GÁS, nunca por dano acumulado.
   *
   * ⚠️ A CRIATURA VIRA `inerte` AQUI, NA IGNIÇÃO, e não no fim da animação. O jogador atirou e
   * ganhou; fazê-lo esperar os 2,2s do `garganta-morte` para poder passar seria cobrar duas
   * vezes. É a mesma razão do `delayedCall` da porta — o ponto é agora, o espetáculo é depois.
   *
   * ⚠️ E É O `inerte` QUE TIRA A MORDIDA, NUNCA O `body.enable`. Prop é movido por velocidade, e
   * desligar o corpo CONGELA a carcaça no ar enquanto a parede rola por baixo. Foi o defeito que
   * a porta expôs em 20/09, e esta peça nasce sabendo dele.
   *
   * ⚠️ O `hp` JÁ É `Infinity` (ver o `PropKind`), então não há o que zerar: bala nenhuma fere a
   * criatura. O que muda é o `inerte`, que os três overlaps de prop consultam pelo
   * `TerrainSystem.solido`.
   *
   * ⚠️ O `acender()` PODE DEVOLVER `false`, e esse `false` é a cena inteira: enquanto a nuvem só
   * vaza, o tiro não faz nada e o jogador espera vendo o gás engrossar.
   */
  private matarGarganta(): void {
    const criatura = this.terrain.props
      .getChildren()
      .find(
        (o) => (o as Phaser.Physics.Arcade.Sprite).getData('kind') === 'garganta',
      ) as Phaser.Physics.Arcade.Sprite | undefined;
    if (!criatura || !criatura.active) return;
    if (!this.esfincter.acender()) return;

    // ⚠️ A CÂMERA LENTA ENTRA AQUI, DEPOIS DO `acender()` E SÓ DELE. Pedido dele de 22/09: *"faça
    // com que o início da explosão seja em câmera lenta e o final normal"*. Posta antes do `if`,
    // ela dispararia a cada tiro dado enquanto o gás ainda só vaza — o jogo inteiro engasgaria
    // durante a espera, que é exatamente a parte que ele aprovou por ser tensa.
    //
    // ⚠️ E É CÂMERA LENTA, NÃO HITSTOP, embora o `hitstop` estivesse ali de graça. O hitstop é um
    // SOCO: prega o mundo e solta, e serve para um impacto pontual (por isso ele é dos chefões).
    // Aqui o que tem de ser visto dura quase um segundo — o clarão abrindo, as placas partindo, as
    // vísceras saindo e o sangue voando. Congelar o primeiro quadro esconderia justamente o que
    // ele pediu para ver; segurar o tempo e devolvê-lo mostra.
    this.camaraLenta(GameScene.LENTA_PISO);

    this.colisorGas?.destroy();
    this.colisorGas = undefined;

    criatura.setData('inerte', true);
    this.score += criatura.getData('score') as number;

    // ⚠️ TROCA DE TEXTURA SECA, NÃO ANIMAÇÃO DE MORTE — e a troca é o pedido dele depois de jogar.
    // Até aqui ela tocava a `garganta-morta`: 11 quadros em que a boca FECHA e o corpo amolece.
    // Bonita, e contava a história errada. *"Quero que o player sinta que explodiu a criatura e
    // rompeu o obstáculo rumo ao núcleo"* — uma carcaça arrombada no mesmo quadro do estouro diz
    // isso; uma morte lenta diz *ela morreu*.
    //
    // ⚠️ É EXATAMENTE O QUE A PORTA FAZ, e é dele também, de 20/09: *"a porta vai precisar partir
    // ao meio… assim a nave consegue passar e dá a sensação que explodimos uma porta mesmo"*. O
    // esfíncter fala a mesma língua no mesmo duto.
    criatura.anims.stop();
    if (this.textures.exists('gargantaDestroco')) criatura.setTexture('gargantaDestroco');
  }

  /** O mesmo relógio dos props, para os destroços do vácuo. */
  private spawnHazards(dt: number): void {
    if (this.hazardRate <= 0 || this.hazardMix.length === 0) return;

    this.hazardTimer -= dt;
    if (this.hazardTimer > 0) return;

    this.hazardTimer = this.hazardRate;
    this.debris.spawn(Phaser.Utils.Array.GetRandom(this.hazardMix));
  }

  // ─── Chefão ─────────────────────────────────────────────────────────────────

  private spawnBoss(): void {
    // (the cutscene after him is made of sounds that only it uses: fetched while he is fought)
    if (CENA_DEPOIS[this.stage.id]) Som.aquecer(sonsDaCena(CENA_DEPOIS[this.stage.id], this.naveSom));
    this.propRate = 0;
    this.hazardRate = 0;
    this.corredorRate = 0;

    // O PRIMEIRO PLANO SAI DE CENA no mesmo aviso. Durante a fase as silhuetas na frente da
    // nave são dificuldade; durante o chefão elas tapam a leitura dos padrões. Não volta
    // depois: matar o chefão encerra a fase (na superfície o breakAtmosphere já derruba o
    // terreno; no vácuo vem a vitória) — e um restart de cena reconstrói o Parallax do zero.
    this.parallax.setForegroundDimmed(true);

    // O chefão é uma propriedade da FASE. A cena só sabe que ele cumpre `StageBoss`.
    //
    // A Capitânia recebe o EnemySystem inteiro, não só o pool de projéteis: ela LANÇA os
    // kamikazes que perseguiram o jogador a fase toda — ela é o hangar deles.
    // A vida da TORRE subiu pouco (130 → 150), e de propósito. O que trivializava a luta não era
    // ela ter pouca vida — era a HMG entregar 18 tiros/s de graça (o nerf está no WeaponSystem).
    // Inflar a vida para consertar uma arma quebrada só faz a luta ficar LONGA para quem usa as
    // outras: quem está na Pulse já leva ~20s, e esses 20s não podem virar 30 por causa da HMG.
    // A luta da serpente é a CÉU LIMPO: na fase real a nuvem já foi embora no Ato 2, mas o
    // TREINO (skipTo) descarta o evento de saída sem executá-lo — sem esta garantia, o chefão
    // do treino lutava DENTRO da nebulosa e o do jogo real não (duas lutas diferentes).
    if (this.stage.parallax === 'nebulosa') this.parallax.setNebulaDensity(0, 800);

    this.boss =
      this.stage.id === 4
        ? new BossNucleo(this, this.enemies, this.terrain, this.fx, this.moldura)
        : this.stage.id === 3
          ? // O ROMBO (28/10, S1): a faixa do casco entra como a próxima peça do casco, e ela sai dele. 29/10 (S1b — ele:
            // *"o casco explode e o buraco se abre"*): a faixa entra INTEIRA e estoura de dentro para fora; o chefão
            // recebe as peças da faixa (o casco vivo da arena as copia) e o motor de destroços (os estouros nos próprios
            // pixels: a faixa, o rasgo do bote, o lábio na fusão).
            new BossSerpente(
              this,
              this.enemies,
              this.fx,
              this.parallax.inserirNoCasco(
                this.textures.exists('serpenteRomboInteiro') ? 'serpenteRomboInteiro' : 'serpenteRombo',
                LUTA_SERPENTE.faixa.largura,
              ),
              {
                pecas: () => this.parallax.pecasDoCasco(),
                // (biomec: o casco do Leviatã; o metal pisca branco no estouro e a peça inteira virava uma placa branca)
                estourar: (s, de, material) => this.destrocos.morrer(s, { estilo: 'estilhacos', material, classe: 'chefe', de }),
                // (o gás, 02/11: as balas ativas do jogador aquecem o que atravessam; a carta acende na hora — spec §5.4)
                balas: () => this.weapons.bullets.getChildren().filter((b) => b.active) as Phaser.Physics.Arcade.Sprite[],
                incendiario: () => this.cartas.temIncendiario,
              },
              this.serpenteDev,
            )
          : this.stage.id === 2
            ? new BossCapitania(this, this.enemies, 150)
            : new Boss(this, this.enemies.enemyBullets, this.fx, 150);
    // o chefão que nasce começa com a janela do teto vazia (a tentativa nova, o treino)
    this.tetoChefe = null;

    // 25/11: the narrow phase (the Beast is touched where she is DRAWN — `StageBoss.tocaDesenho`)
    const noDesenho = (o: Phaser.GameObjects.GameObject, nave = false): boolean => {
      const c = (o as Phaser.Physics.Arcade.Sprite).body as Phaser.Physics.Arcade.Body | null;
      return !this.boss?.tocaDesenho || !c || this.boss.tocaDesenho(c.left, c.top, c.right, c.bottom, nave);
    };
    // (27/11: the boss's collisions with the ship stay as they were built — the boxes, and the Beast by her drawing
    // against the ship's box; the collision by the ship's HULL is only outside the fights, `emLuta`)
    this.physics.add.overlap(this.ship, this.boss.sprite, () => this.damageShip(undefined, undefined, 'corpo'), (s) => noDesenho(s as Phaser.GameObjects.GameObject, true));
    // O que o chefão põe na arena e FERE sem ser alvo (a serra do guardião). ⚠️ Só este overlap: não
    // registrar as balas do jogador contra `perigos` é o que faz o tiro ATRAVESSAR a serra, e é isso
    // que mantém a linha de tiro limpa na cravada — a janela de dano daquela luta.
    if (this.boss.perigos) this.physics.add.overlap(this.ship, this.boss.perigos, (_s, p) => this.damageShip(undefined, undefined, 'perigo', p as Phaser.GameObjects.GameObject));

    // ATENÇÃO À ORDEM. `overlap(grupo, sprite)` entrega os argumentos INVERTIDOS: o Phaser
    // roteia para spriteVsGroup, e o primeiro parâmetro do callback vira o SPRITE.
    // Escrito ao contrário, `bulletHitBoss` recebia o próprio boss e o devolvia ao pool de
    // projéteis (inativo, invisível, corpo desligado) — o boss sumia e nunca se movia.
    // Com o sprite PRIMEIRO, a ordem é determinística: (boss, projétil).
    if (this.boss.targets) {
      // CHEFÃO MULTI-PARTE: o dano entra pelas HITBOXES da lista, valendo `valeAlvo` (a Serpente, 03/11: a cabeça que vai
      // cair vale mais, não o dobro).
      const vale = this.boss.valeAlvo ?? 1;
      for (const alvo of this.boss.targets) {
        this.physics.add.overlap(alvo, this.weapons.bullets, (_a, b) =>
          this.bulletHitBoss(b as Phaser.Physics.Arcade.Sprite, vale),
        );
      }
      // O CORPO: na Serpente (03/11 — ele: *"basta acertar o corpo e as cabeças vão caindo conforme a vida desce"*) ele
      // leva dano onde é DESENHADO, por medição a cada quadro (`tirosNoCorpo`): a caixa de arcade dela é a do toque na
      // nave, não o desenho. Nos outros (o Núcleo) ele vira cobertura — absorve o tiro sem dano (invulnerável é
      // telégrafo; o jogador vê a fagulha morrer no casco e aprende a mirar no que brilha).
      if (!this.boss.acertoNoCorpo)
        this.physics.add.overlap(
          this.boss.sprite,
          this.weapons.bullets,
          (_boss, b) => this.bulletAbsorvedByBoss(b as Phaser.Physics.Arcade.Sprite),
          // (26/11, his "A": a shot on the row of the LIT weak point goes through the drawing to it — the Beast's core)
          (_boss, b) => noDesenho(b as Phaser.GameObjects.GameObject) && !this.boss?.naLinhaDoAlvo?.(b as Phaser.Physics.Arcade.Sprite),
        );
    } else {
      this.physics.add.overlap(this.boss.sprite, this.weapons.bullets, (_boss, b) =>
        this.bulletHitBoss(b as Phaser.Physics.Arcade.Sprite),
      );
    }

    this.showBanner(
      this.stage.id === 4
        ? 'O NÚCLEO DO LEVIATÃ'
        : this.stage.id === 3
        ? 'SERPENTE DO CASCO'
        : this.stage.id === 2
          ? 'CANHONEIRA-CAPITÂNIA'
          : 'TORRE DE DEFESA',
      COLORS.enemyBright,
    );
  }

  /**
   * O GOLFINHO entra (evento `miniboss` de kind `golfinho`). O sorteio de A e B é daqui, não do
   * roteiro: *"para o jogador ter a surpresa de estar na segunda run e se deparar com um ataque em
   * lugar diferente"*. A sonda passa o `sentido` para testar os dois.
   */
  private spawnGolfinho(sentido?: SentidoGolfinho, seguraEm = Infinity): void {
    // Arte entra asset por asset: sem a folha, a câmara segue sem ele — e sem arena presa.
    if (!this.textures.exists('golfinhoNado')) return;
    this.encerrarGolfinho(false);

    const g = new Golfinho(this, this.enemies, this.moldura, sentido ?? (Math.random() < 0.5 ? 'sobe' : 'desce'));
    this.golfinho = g;
    this.golfinhoSeguraEm = seguraEm;
    this.relogioDoDuelo = 0;

    // ⚠️ O PRIMEIRO PLANO SAI DE CENA NA ARENA, pela mesma lei do chefão e do duto: *"durante a fase
    // as silhuetas na frente da nave são dificuldade; durante o chefão elas tapam a leitura dos
    // padrões"*. Pego na captura de 11/09: a viga cobria o terço de cima no aviso e no X, e o canto
    // de baixo no duelo — o leque e a rajada passando por trás de uma silhueta preta.
    this.parallax.setForegroundDimmed(true, 800);

    // ⚠️ REDE, E SÓ REDE. Quem enche a câmara é o evento `agua` de t=36 no roteiro — este
    // `encher()` é reentrante e não faz nada quando a água já está lá. Ele existe para o caso de
    // alguém chegar ao golfinho por um caminho que pulou o t=36: o modo treino, o `G`, ou uma
    // sonda saltando com `skipTo`. Arena sem água seria um golfinho nadando no seco.
    this.agua.encher();
    this.entraNaMare();

    // ⚠️ SPRITE PRIMEIRO: `overlap(sprite, grupo)` entrega (sprite, projétil) — ver `spawnBoss`.
    this.golfinhoColliders = [
      this.physics.add.overlap(g.sprite, this.ship, () => {
        if (g.vulneravel) this.damageShip(undefined, undefined, 'corpo');
      }),
      this.physics.add.overlap(g.sprite, this.weapons.bullets, (_g, b) =>
        this.bulletHitGolfinho(b as Phaser.Physics.Arcade.Sprite),
      ),
    ];
  }

  private bulletHitGolfinho(bullet: Phaser.Physics.Arcade.Sprite): void {
    if (!this.weapons.bullets.contains(bullet)) return;
    const g = this.golfinho;
    // No aviso ele é intocável: a bala ATRAVESSA (não é devolvida ao pool).
    if (!bullet.active || !g || !g.vulneravel) return;

    const origem = bullet.getData('origem') as OrigemProjetil | null;
    const de = this.deOndeVeio(bullet);
    const dano = bullet.getData('damage') as number;
    this.weapons.release(bullet);
    // A fagulha sai mesmo no PISO: o jogador vê que acertou, e só a barra para. Ela acende no pixel da borda que o
    // tiro tocou (27/10, ver `bulletHitBoss`).
    const onde = this.marcarGolfinho(origem ?? 'tiro', de, dano);
    this.fx.hit(onde?.x ?? bullet.x, onde?.y ?? bullet.y);
    this.medidas?.dano(`${origem ?? 'tiro'} (chefão)`, dano);
    if (g.damage(dano)) this.matarGolfinho();
  }

  /**
   * A morte: 500 pontos, SEM hitstop (a pausa dramática é dos chefões). Desde 27/10 ele se parte nos próprios pixels
   * (a C1 dos mini chefões, com a câmera lenta no momento grande); `hoje` = a explosão grande de antes.
   */
  private matarGolfinho(): void {
    const g = this.golfinho;
    if (!g) return;
    const v = this.varianteDe(CHEFOES.golfinho.classe, g.sprite);
    if (v !== 'hoje') {
      this.destrocos.morrer(g.sprite, {
        estilo: ESTILO_DA_VARIANTE[v],
        material: CHEFOES.golfinho.material,
        classe: CHEFOES.golfinho.classe,
        de: { x: this.ship.x, y: this.ship.y },
        aoClimax: () => this.lentaDeMorte(),
      });
    } else this.fx.explodeBig(g.sprite.x, g.sprite.y, 0.8, 50, 'biomec');
    this.score += Golfinho.SCORE;
    this.encerrarGolfinho();
    this.cartas.aoMorrerGuardiao();
  }

  /**
   * Tira o golfinho de cena por QUALQUER caminho, e solta a arena junto.
   *
   * `reacende` devolve o primeiro plano: morto o golfinho, a câmara B volta a ser FASE, e ali as
   * silhuetas são dificuldade. É falso só quando quem chama vai apagá-lo de novo em seguida — trocar
   * de golfinho, ou o `G` que pula para o chefão (reacender por 1s viraria pisca-pisca de estado).
   */
  private encerrarGolfinho(reacende = true): void {
    const havia = this.golfinho !== null;
    for (const c of this.golfinhoColliders) c.destroy();
    this.golfinhoColliders = [];
    this.golfinho?.destroy();
    this.golfinho = null;
    this.golfinhoSeguraEm = Infinity;
    if (havia && reacende) this.parallax.setForegroundDimmed(false);
    // A água segue o mesmo caminho do primeiro plano: DRENA quando a câmara volta a ser fase, e
    // some SEM animação quando quem chamou vai apagar tudo em seguida (o `G` para o chefão) —
    // drenar por 0,8s no meio de um salto de cena é o mesmo pisca-pisca de estado que o
    // `reacende` já evita.
    if (havia) {
      if (reacende) this.agua.esvaziar();
      else this.agua.limpar();
      // As mesas do mar seguem a água: explodem e afundam quando ela drena, somem quando ela é limpa.
      this.saiDaMare(reacende);
    }
  }

  /**
   * 25/11, THE HEART STOPS (the Beast, spec §4.4): while her heart is stopped, every player shot in the air freezes where
   * it is; the shots fired in the freeze fly to just in front of the ship and PILE there, following it; when the heart
   * beats again they all resume their own velocities — the pile leaves at once. (`gelo` = the velocity it will get back;
   * `pilha` = its place in front of the ship.)
   */
  private congelarTiros(): void {
    const cong = !!this.boss?.congelado?.() && !this.boss.isDead;
    if (!cong && !this.weapons.congelado) return;
    const tiros = this.weapons.bullets.getChildren() as Phaser.Physics.Arcade.Sprite[];
    if (cong) {
      const novo = !this.weapons.congelado;
      this.weapons.congelado = true;
      let n = 0;
      for (const b of tiros) {
        if (!b.active) continue;
        const body = b.body as Phaser.Physics.Arcade.Body;
        const pilha = b.getData('pilha') as { dx: number; dy: number } | null;
        if (pilha) {
          b.setPosition(this.ship.x + pilha.dx, this.ship.y + pilha.dy);
          body.reset(b.x, b.y);
          n++;
          continue;
        }
        if (b.getData('gelo')) continue;
        // in the air when the heart stopped: frozen where it is
        if (novo) {
          b.setData('gelo', { x: body.velocity.x, y: body.velocity.y });
          body.setVelocity(0, 0);
          continue;
        }
        // fired in the freeze: it flies to the pile, then stays in front of the ship
        if (b.x - this.ship.x >= 12) {
          b.setData('gelo', { x: body.velocity.x, y: body.velocity.y });
          b.setData('pilha', { dx: 12 + (n % 5) * 2, dy: b.y - this.ship.y });
          body.setVelocity(0, 0);
          n++;
        }
      }
      return;
    }
    // the heart beats again: everything resumes together
    this.weapons.congelado = false;
    for (const b of tiros) {
      const v = b.getData('gelo') as { x: number; y: number } | null;
      if (!b.active || !v) continue;
      (b.body as Phaser.Physics.Arcade.Body).setVelocity(v.x, v.y);
      b.setData('ox', b.x);
      b.setData('oy', b.y);
      b.setData('gelo', null);
      b.setData('pilha', null);
    }
  }

  /** 25/11, THE THIRST: every live player shot inside the Beast's open ring is drunk — gone, no damage, no card effect. */
  private beberTiros(): void {
    for (const o of [...this.weapons.bullets.getChildren()]) {
      const bala = o as Phaser.Physics.Arcade.Sprite;
      if (bala.active && this.boss?.beber?.(bala)) this.weapons.release(bala);
    }
  }

  /**
   * O CORPO do chefão multi-parte absorve o tiro: sem dano, só a fagulha. O perfurante também
   * morre aqui — atravessar o chefão inteiro de graça faria da cabeça um alvo opcional.
   */
  private bulletAbsorvedByBoss(bullet: Phaser.Physics.Arcade.Sprite): void {
    if (!this.weapons.bullets.contains(bullet)) return;
    if (!bullet.active || !this.boss || this.boss.isDead) return;
    // the physics overlaps run BEFORE the scene update: the ring asks first (the thirst)
    if (this.boss.beber?.(bullet)) {
      this.weapons.release(bullet);
      return;
    }

    // Se a bala está na ZONA da cabeça, deixa o overlap da cabeça cobrar o dano — os dois
    // corpos se sobrepõem, e a ordem dos callbacks no mesmo frame não é garantida.
    for (const alvo of this.boss.targets ?? []) {
      if (
        alvo.active &&
        // (o raio do PRÓPRIO alvo — 28/10, S1: o círculo da cabeça da serpente ficou do tamanho da cabeça; eram 22 fixos)
        Phaser.Math.Distance.Between(bullet.x, bullet.y, alvo.x, alvo.y) < (alvo.body as Phaser.Physics.Arcade.Body).halfWidth
      ) {
        return;
      }
    }

    this.weapons.release(bullet);
    this.fx.hit(bullet.x, bullet.y);
    Som.tocar(somDoAcerto(this.materialDoChefe()), { x: bullet.x });
  }

  /** The material of the boss in the scene (its hits sound like it — block SOUND); `undefined` = metal. */
  private materialDoChefe(): string | undefined {
    const quem = this.boss?.destrocos ? CHEFOES[this.boss.destrocos.quem] : undefined;
    return quem?.material;
  }

  /**
   * O tiro que acertou o chefão. `vale` multiplica o dano (a cabeça da Serpente que vai cair: `valeAlvo`); `noAlvo` diz se
   * entrou por um dos `targets` (a cabeça: a marca na zona dela e o respingo) ou pelo corpo desenhado (03/11: a marca onde
   * tocou e a fagulha).
   */
  private bulletHitBoss(bullet: Phaser.Physics.Arcade.Sprite, vale = 1, noAlvo = true): void {
    // Rede de segurança contra a inversão de argumentos do Phaser: só devolve ao pool o
    // que REALMENTE saiu dele. Sem isto, um erro de ordem volta a "reciclar" o chefão.
    if (!this.weapons.bullets.contains(bullet)) return;
    if (!bullet.active || !this.boss || this.boss.isDead) return;
    if (this.boss.beber?.(bullet)) {
      this.weapons.release(bullet);
      return;
    }

    const origem = bullet.getData('origem') as OrigemProjetil | null;
    const de = this.deOndeVeio(bullet);
    const dano = (bullet.getData('damage') as number) * vale;
    // O TETO DE DANO (29/11): só o que cabe na janela de 3 s desce a vida. Invisível — a marca, a fagulha e o som abaixo
    // seguem com o golpe CHEIO.
    const janela = this.janelaDoChefe();
    const cabe = janela ? janela.tiro(dano, this.time.now) : dano;
    this.weapons.release(bullet);
    // A fagulha vai para o pixel da BORDA que o tiro comeu (27/10): a hitbox do chefão não é o desenho — o círculo da
    // cabeça da serpente tem 33 px de raio, e a fagulha acendia no toco da cabeça morta, na frente da viva.
    const onde = this.marcarChefe(origem ?? 'tiro', de, dano, noAlvo);
    // O ACERTO QUE SANGRA (28/10, S1 — ele, no lugar da estrela: o jogador aprende pelo retorno do tiro; *"podem ser
    // pixels pequenos, apenas para informar"*): no chefão de partes (a serpente), a bala que entrou pela cabeça viva solta
    // 2–4 gotas pequenas de carne e fluido em vez da fagulha. O corpo (03/11, ferido também) e a blindagem do Núcleo
    // seguem com a fagulha: o respingo é o que diz "a cabeça vale mais".
    if (this.boss.targets && noAlvo) this.destrocos.respingo(onde?.x ?? bullet.x, onde?.y ?? bullet.y);
    else this.fx.hit(onde?.x ?? bullet.x, onde?.y ?? bullet.y);
    Som.tocar(somDoAcerto(this.materialDoChefe()), { x: bullet.x });

    this.medidas?.dano(`${origem ?? 'tiro'} (chefão)`, cabe);
    if (cabe < dano) this.medidas?.dano('cortado pelo teto', dano - cabe);
    // o golpe que não cabe NADA não chega ao chefão: o Guardião acenderia o brilho frio da TRAVA, que diz outra coisa
    if (cabe > 0 && this.boss.damage(cabe, noAlvo ? 'alvo' : 'corpo')) {
      this.killBoss();
      return;
    }

    // O EXPLOSIVO NO CHEFÃO (01/12, spec `2026-12-01-explosivo-no-chefao`): só o tiro da NAVE, só com o Explosivo — a
    // explosão no ponto do acerto, e o chefão a leva UMA vez, reduzida, na zona do tiro, pela MESMA janela do teto.
    if (origem || this.boss.isDead) return;
    // (the factor is the boss's own — the Guardian and the Beast take less: `NUMEROS.explosivoNoChefe.porChefe`)
    const quem = this.boss.quemTeto ?? this.boss.destrocos?.quem;
    const explosao = this.cartas.aoAcertarChefe(onde?.x ?? bullet.x, onde?.y ?? bullet.y, Math.atan2(de.rumo.y, de.rumo.x), quem);
    if (explosao <= 0) return;
    const cabeExplosao = janela ? janela.tiro(explosao, this.time.now) : explosao;
    this.medidas?.dano('explosão (chefão)', cabeExplosao);
    if (cabeExplosao < explosao) this.medidas?.dano('cortado pelo teto', explosao - cabeExplosao);
    if (cabeExplosao > 0 && this.boss.damage(cabeExplosao, noAlvo ? 'alvo' : 'corpo')) this.killBoss();
  }

  /**
   * A janela do teto do chefão em luta (`tetoDeDano.ts`), presa a QUEM ele é agora: o Guardião que vira a Besta troca
   * de janela. `null` = sem teto (o golfinho não passa por aqui; um chefão sem `destrocos` também não).
   */
  private janelaDoChefe(): JanelaDeDano | null {
    // (30/11: `quemTeto` first — the eel has no `destrocos`, and fights under the Serpent's ceiling)
    const quem = this.boss && !this.boss.isDead ? (this.boss.quemTeto ?? this.boss.destrocos?.quem) : undefined;
    if (!quem) return null;
    if (this.tetoChefe?.quem !== quem) {
      const porSegundo = tetoPorSegundo(quem);
      this.tetoChefe = { quem, janela: porSegundo ? new JanelaDeDano(porSegundo) : null };
    }
    return this.tetoChefe.janela;
  }

  /**
   * De onde o projétil VEIO: um pouco atrás dele, no rumo do voo (e o rumo, para a marca). Lido antes do `release`,
   * que zera a velocidade.
   */
  private deOndeVeio(bullet: Phaser.Physics.Arcade.Sprite): { x: number; y: number; rumo: { x: number; y: number } } {
    const v = (bullet.body as Phaser.Physics.Arcade.Body).velocity;
    const n = Math.hypot(v.x, v.y) || 1;
    return { x: bullet.x - (v.x / n) * 16, y: bullet.y - (v.y / n) * 16, rumo: { x: v.x / n, y: v.y / n } };
  }

  /**
   * A MARCA DO GOLPE no chefão (27/10, ele: *"um tiro tira 1 px e explosões pequenas 3 px e maiores 4 px"*; e depois:
   * *"cada tiro tira 1 px da borda do asset"*): o primeiro pixel do casco na linha do golpe sai voando — na cabeça viva
   * da serpente, só nela (`zona`). Devolve onde: a fagulha acende ali. Os inimigos marcam no `ferirInimigo`.
   */
  /** A marca do golpe no chefão; `naZona` falso (o corpo da Serpente, 03/11) solta a marca de onde a zona a prende. */
  private marcarChefe(fonte: string, de: { x: number; y: number; rumo?: { x: number; y: number } }, dano = 1, naZona = true): { x: number; y: number } | null {
    const b = this.boss;
    const d = b && !b.isDead ? b.destrocos : undefined;
    const c = d ? CHEFOES[d.quem] : undefined;
    if (!b || !d || !c || this.varianteDe(c.classe) === 'hoje') return null;
    return this.destrocos.marcar(b.sprite, DESTROCOS.marca.px(fonte, dano), de, c.classe, c.material, c.furo, { zona: naZona ? d.zona : undefined, rumo: de.rumo });
  }

  /**
   * OS TIROS NO CORPO DESENHADO (03/11, a Serpente — `StageBoss.acertoNoCorpo`): a cada quadro, a caixa de cada tiro do
   * jogador contra os pixels dela. A cabeça que vai cair (o focinho inclusive) → ×`valeAlvo`, o respingo; o corpo → ×1,
   * a fagulha; o lábio do rombo cobrindo as roscas → o casco absorve; fora do desenho → passa. O círculo da cabeça (os
   * `targets`) pega antes, na física, o tiro que entra nele.
   */
  private tirosNoCorpo(): void {
    const b = this.boss;
    if (!b?.acertoNoCorpo) return;
    for (const o of [...this.weapons.bullets.getChildren()]) {
      const bala = o as Phaser.Physics.Arcade.Sprite;
      const c = bala.body as Phaser.Physics.Arcade.Body | null;
      if (!bala.active || !c) continue;
      const onde = b.acertoNoCorpo(c.left, c.top, c.right, c.bottom);
      if (onde === 'cabeca') this.bulletHitBoss(bala, b.valeAlvo ?? 1, true);
      else if (onde === 'corpo') this.bulletHitBoss(bala, 1, false);
      else if (onde === 'casco') {
        this.weapons.release(bala);
        this.fx.hit(bala.x, bala.y);
      }
      if (b.isDead) return;
    }
  }

  /** A marca do golpe no golfinho: o pixel voa, e o corpo fica inteiro (ele dá cambalhota — ver `CHEFOES`). */
  private marcarGolfinho(fonte: string, de: { x: number; y: number; rumo?: { x: number; y: number } }, dano = 1): { x: number; y: number } | null {
    const g = this.golfinho, c = CHEFOES.golfinho;
    if (!g?.vivo || this.varianteDe(c.classe) === 'hoje') return null;
    return this.destrocos.marcar(g.sprite, DESTROCOS.marca.px(fonte, dano), de, c.classe, c.material, c.furo, { rumo: de.rumo });
  }

  /**
   * O freeze-frame: pausa física, tweens e anims — NUNCA o relógio. O descongelar mora no
   * update (ver `hitstopAte`), que é o único lugar garantido de continuar rodando.
   *
   * ⚠️ Os `delayedCall` da cena (a cadeia de explosões, a vitória) NÃO pausam — de propósito:
   * 150ms de relógio correndo durante o freeze é o que deixa a primeira explosão da cadeia
   * estourar DENTRO do quadro pregado, e o efeito é cinematográfico, não bug.
   */
  /**
   * A CÂMERA LENTA — o baque no tempo normal, o mundo mergulha, segura, e SAI no tempo normal.
   *
   * ⚠️ É PRIMA DO `hitstop`, NÃO IRMÃ. O hitstop PREGA o mundo (pausa física, tweens e anims) e o
   * solta inteiro: é um soco. Esta aqui não pausa nada — ela reescala o tempo e devolve a escala
   * a 1. Os quatro tempos e o pedido dele estão nos `LENTA_*`.
   *
   * ⚠️ QUATRO SUBSISTEMAS, E UM DELES É INVERSO. Tweens, `Clock` e animações usam a escala direta
   * (`accumulator += delta * timeScale * globalTimeScale`); o mundo do Arcade usa `msPerFrame =
   * _frameTimeMS * timeScale`, ou seja **2 = metade da velocidade**. Esquecer a inversão faria a
   * física ACELERAR enquanto todo o resto desacelera.
   *
   * ⚠️ O `fixedStep` DO ARCADE ESTÁ LIGADO (padrão), então a física não fica lenta e lisa: ela dá
   * MENOS passos. A 0,3 são ~18 passos/s. Num jogo de 384×216 isso não aparece — a posição já é
   * arredondada para o pixel, e um passo de 1,4px não tem como ser mais liso.
   */
  private camaraLenta(piso: number, curva: CurvaLenta = GameScene.LENTA_ESFINCTER): void {
    const ms = curva.impactoMs + curva.desceMs + curva.seguraMs + curva.voltaMs;
    this.lentidaoCurva = curva;
    this.lentidaoTotal = ms;
    this.lentidaoRestante = ms;
    this.lentidaoPiso = piso;
  }

  /**
   * A escala do mundo `ms` de relógio cru depois da ignição.
   *
   * ⚠️ A DESCIDA É `smoothstep` e não um degrau: cair de 1 para 0,3 num quadro lê como engasgo do
   * jogo, não como câmera lenta. ⚠️ E A VOLTA É `k²`, a mesma da 1ª versão — ela quase não sobe no
   * começo e só acelera no fim, então o "lento" não vira um piscar.
   */
  private escalaDaLentidao(ms: number): number {
    const piso = this.lentidaoPiso;
    const c = this.lentidaoCurva;
    const desceEm = c.impactoMs;
    const seguraEm = desceEm + c.desceMs;
    const voltaEm = seguraEm + c.seguraMs;
    if (ms < desceEm) return 1;
    if (ms < seguraEm) {
      const k = (ms - desceEm) / c.desceMs;
      return 1 - (1 - piso) * k * k * (3 - 2 * k);
    }
    if (ms < voltaEm) return piso;
    const k = Math.min(1, (ms - voltaEm) / c.voltaMs);
    return piso + (1 - piso) * k * k;
  }

  /**
   * DEVOLVE O TEMPO. Chamada pela rampa ao terminar E por quem encerra a fase.
   *
   * ⚠️ O `globalTimeScale` É DO JOGO, NÃO DA CENA. Morrer ou vencer no meio da rampa deixaria o
   * menu e o interlúdio inteiros rodando em 30% — é a mesma armadilha do `anims.timeScale` que o
   * `BossNucleo` já pagou em 20/09 (*"morrer no meio do telégrafo deixava a respiração em 5×"*),
   * só que com o alcance do jogo inteiro em vez de um sprite.
   */
  private tempoNormal(): void {
    this.lentidaoRestante = 0;
    this.lentidaoTotal = 0;
    this.lentidaoPiso = 1;
    this.tweens.timeScale = 1;
    this.time.timeScale = 1;
    this.anims.globalTimeScale = 1;
    this.physics.world.timeScale = 1;
  }

  private hitstop(ms: number): void {
    this.hitstopAte = Math.max(this.hitstopAte, this.time.now + ms);
    this.physics.world.pause();
    this.tweens.pauseAll();
    this.anims.pauseAll();
  }

  private killBoss(): void {
    const boss = this.boss!;
    if (this.zone === 'atmosfera') this.antesDaMorte = new Set(this.children.list);
    this.score += 2000;
    vibrar('chefao');

    // A MORTE ENCENADA (a enguia, `StageBoss.morteAcabou`): ela já morreu no rombo, na frente dele — a cena só fecha
    if (boss.morteAcabou) {
      // 05/12: the breach she died in stays open, and it is the way on (`fx/descidaRombo.ts`)
      const rombo = this.sandbox ? undefined : boss.soltarRombo?.();
      boss.destroy();
      this.boss = null;
      if (rombo) {
        this.saidaPeloRombo = true;
        this.time.delayedCall(GameScene.SETA_DEPOIS_MS, () => this.abrirRombo(rombo));
        return;
      }
      this.time.delayedCall(boss.pausaFinalMs ?? 1400, () => this.victory());
      return;
    }

    // O PESO do impacto: o mundo congela por um instante no momento da morte — antes da
    // cadeia. Sem hitstop, matar o chefão é só mais uma explosão; com ele, é A explosão.
    this.hitstop(GameScene.HITSTOP_BOSS_MS);

    // ⚠️ A F1 MORRE MAIOR E MAIS VIOLENTA (rodada 5 do bloco G, ver `morteChefeF1.ts`): a cadeia é a explosão da queda
    // do Leviatã estourando pelo corpo, com a Torre adernando; o estouro final em 250 px, os estilhaços e o incêndio.
    const morteNova = this.zone === 'atmosfera' && morteF1Pronta(this);
    // OS DESTROÇOS NO CHEFÃO (D1, escolhida 27/10 — a Capitânia e a Serpente, que morriam nas 8 explosões de sempre): a
    // cadeia vira MORDIDAS no casco, cada uma com o seu estouro, e no fim ele se parte nos próprios pixels. Os chefões
    // de morte aprovada (`CHEFOES[...].morte` falso: a Torre, o guardião e o predador) seguem com a deles.
    const quem = boss.destrocos ? CHEFOES[boss.destrocos.quem] : undefined;
    const destrocosChefe = !morteNova && !!quem?.morte && this.varianteDe('chefe') === 'D1';
    if (morteNova) cadeiaDaMorte(this, this.fx, boss.sprite);
    else if (destrocosChefe && quem) {
      for (let i = 0; i < 5; i++) {
        this.time.delayedCall(i * 200, () => {
          if (boss.sprite.active) this.destrocos.morder(boss.sprite, 'chefe', quem.material, { x: this.ship.x, y: this.ship.y }, undefined, quem.furo);
        });
      }
    } else {
      // Explosão em cadeia: um boss não morre num estouro só.
      for (let i = 0; i < 8; i++) {
        this.time.delayedCall(i * 140, () => {
          this.fx.explode(
            boss.sprite.x + Phaser.Math.Between(-24, 24),
            boss.sprite.y + Phaser.Math.Between(-32, 32),
            1.4,
            50,
            tipoDoMaterial(quem?.material),
          );
        });
      }
    }

    this.time.delayedCall(morteNova ? MORTE_F1.estouroMs : 1200, () => {
      // O estouro FINAL é o da sheet grande: a cadeia racha o casco, esta o apaga.
      //
      // ⚠️ NA F1 (bloco G) ELE É A EXPLOSÃO DA QUEDA DO LEVIATÃ, no tamanho da Torre: a bola de fogo e a nuvem escura no
      // lugar da `explosion-big`, cuja fumaça em bolinhas era o item 9 da análise de 14/10. Sem as peças da rodada 5,
      // fica a da rodada 4 (150 px). As outras fases seguem com a sheet de sempre até o bloco I.
      const naF1 = this.zone === 'atmosfera';
      if (morteNova) estouroDaMorte(this, this.fx, boss.sprite.x, boss.sprite.y, this.parallax.chaoDaFrente());
      else if (destrocosChefe && quem) {
        this.destrocos.morrer(boss.sprite, { estilo: 'ruptura', material: quem.material, classe: 'chefe', aoClimax: () => this.lentaDeMorte() });
      } else {
        const queda = naF1 ? explosaoDaQueda(this, boss.sprite.x, boss.sprite.y + 44, 50) : null;
        if (queda) this.fx.abaloGrande(boss.sprite.x, boss.sprite.y, 1.2);
        else this.fx.explodeBig(boss.sprite.x, boss.sprite.y, 1.2, 50, tipoDoMaterial(quem?.material, 'chefe'));
      }
      boss.destroy();
      this.boss = null;

      // Na SUPERFÍCIE, matar o chefão é o que rompe a atmosfera — a zero-G é a recompensa, e
      // a fase só termina depois de o jogador voar nela por alguns segundos (docs/GDD.md §3).
      // No VÁCUO não há atmosfera a romper: a fase acaba quando o chefão acaba.
      if (this.zone === 'atmosfera') this.breakAtmosphere();
      else this.time.delayedCall(boss.pausaFinalMs ?? 1400, () => this.victory());
    });
  }

  // ─── O momento-assinatura ───────────────────────────────────────────────────

  /**
   * A torre caiu: a nave sobe, rompe a atmosfera, e a FÍSICA MUDA EM PLENO VOO.
   * A zero-G é a recompensa por vencer a fase, não um evento no meio dela.
   */
  private breakAtmosphere(): void {
    this.zone = 'vacuo';
    this.fx.zona = 'vac';
    this.applyHandling(true);
    // 05/12 (`subidaF1.ts`): from the last blast on the controls are his no more; the nose comes up to 45° where the ship is
    const body = this.ship.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    body.enable = false;
    this.semDanoAte = Number.POSITIVE_INFINITY;
    this.subidaDesde = this.time.now;
    this.subidaAngulo0 = this.ship.angle;
    const a0 = this.ship.angle, t0 = this.time.now;
    this.piloto = () => {
      const u = Math.min(1, (this.time.now - t0) / SUBIDA.bicoMs), e = 1 - (1 - u) * (1 - u);
      this.ship.setAngle(a0 + (GameScene.SUBIDA_ANGULO - a0) * e);
    };
    this.time.delayedCall(SUBIDA.travaMs, () => this.cortarParaASubida());
  }

  /** the F1 ends in a black cut; behind it the world is space, and the ship follows the climb's marked path (`subidaF1.ts`) */
  private cortarParaASubida(): void {
    if (this.over) return;
    const preto = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000).setOrigin(0, 0).setDepth(98).setName('pretoDaSubida');
    // nothing of the fight is left: what was born since the Tower began to die goes with the black
    for (const o of this.children.list) if (o !== preto && o !== this.ship && !this.antesDaMorte?.has(o)) (o as unknown as Partial<Phaser.GameObjects.Components.Visible>).setVisible?.(false);
    for (const b of [...this.enemies.enemyBullets.getChildren()] as Phaser.Physics.Arcade.Sprite[]) if (b.active) this.enemies.release(b);
    this.pecas.esconderSoltas();
    this.parallax.saltarParaOEspaco();
    // THE WAY OUT (block SOUND, sheet 7): the ship's own flyby (his — the X-AELO's, the TERMINUS's; the Manta's own) starts in the dark and peaks as it shows itself; the acoustics OPEN to space over the climb
    Som.tocar(daNaveNaCena('momento.f1.saida', this.naveSom));
    Som.lugar('cabine', SAIDA_ABRE_O_ESPACO_MS);
    this.ambiente.saidaDaAtmosfera(SAIDA_ABRE_O_ESPACO_MS);
    this.subida = new SubidaF1(
      this,
      this.ship,
      () => {
        this.showBanner('ATMOSFERA ROMPIDA · ZERO-G', COLORS.playerBright);
        this.cameras.main.shake(500, 0.008);
        claraoDe(this).largada(0xb4e6ff, 400);
      },
      () => this.victory(),
    );
    const voa = this.time.now + SUBIDA.pretoMs;
    this.piloto = (dt) => { if (this.time.now >= voa) this.subida?.update(dt); };
    this.time.delayedCall(SUBIDA.pretoMs, () => this.tweens.add({ targets: preto, alpha: 0, duration: SUBIDA.clareiaMs, onComplete: () => preto.destroy() }));
  }

  /** 05/12 (`fx/descidaRombo.ts`): the arrow over the breach; the stage ends when the ship goes down it */
  private abrirRombo(r: { x: number; crista: number; labio: Phaser.GameObjects.Image | null }): void {
    if (this.over) { r.labio?.destroy(); return; }
    this.descida = new DescidaRombo(this, r.x, r.crista, r.labio);
  }

  private entrarNoRombo(): void {
    const body = this.ship.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    body.enable = false;
    this.semDanoAte = Number.POSITIVE_INFINITY;
    this.piloto = () => {};
    this.descida?.afundar(this.ship, () => this.victory());
  }

  /**
   * A fase foi vencida. Daqui sai a INTERLUDE, OU a fase seguinte, OU a tela de fim.
   *
   * A cena não sabe o que é a Interlude — ela só sabe que a fase declarou uma. É isso que
   * permite a cutscene (pouso na capitânia → escolha de nave → implosão) entrar sem que nem a
   * Fase 1 nem a Fase 2 saibam que ela apareceu.
   *
   * IMPORTANTE: isto roda DEPOIS de `breakAtmosphere()` ter dado ao jogador vários segundos de
   * zero-G com o controle na mão. A cutscene continua o voo, não o substitui — a zero-G é a
   * recompensa por matar a Torre (decisão fechada nº 3), e nada pode atropelá-la.
   *
   * O TREINO (`B`) TAMBÉM SEGUE A CAMPANHA. Antes ele caía direto na tela de fim — e como o
   * treino é o único jeito rápido de chegar ao chefão, a cutscene ficou INALCANÇÁVEL: quem
   * apertava `B`, vencia e esperava a interlude via a tela de GameOver ("ESPAÇO repete o CHEFÃO").
   *
   * Vencer segue a campanha; MORRER continua repetindo a luta (a tela de fim cuida disso). O
   * laço de treino não se perde, e o que vem DEPOIS do chefão passa a ser testável.
   */
  /** GINGA (07/12): only a real run goes to the leaderboard — never the practice, the sandbox or a dev shortcut. */
  private contaNoPlacar(): boolean {
    return !this.practice && !this.sandbox && !this.partidaDeDev;
  }

  private momento(pontos: number): Momento {
    return { fase: this.stage.id, nave: this.shipId, conducao: this.handling, pontos };
  }

  private victory(): void {
    if (this.over) return;
    this.over = true;
    this.tempoNormal();
    // No sandbox, vencer o chefão volta à montagem (não há campanha para seguir).
    if (this.sandbox) {
      this.time.delayedCall(1500, () => this.voltarMontagem());
      return;
    }

    // O BÔNUS DE NO-HIT (GDD §8): cruzar a fase sem tomar um arranhão vale tanto quanto
    // meio chefão. É a recompensa do jogador disciplinado — e o que dá profundidade ao placar.
    if (!this.tookDamage) {
      this.score += 1000;
      this.showBanner('SEM DANO · +1000', COLORS.playerBright);
    }

    const { next, interlude } = this.stage;
    // THE CONTINUE ends with the campaign (06/12, §3): the last stage won erases the save
    if (next === null && !this.practice && !this.partidaDeDev) apagarSalvo(guardaDoNavegador());
    // GINGA: the campaign won closes the session as a victory, with the final score (the no-hit bonus already in)
    if (next === null && this.contaNoPlacar()) terminouSessao(this.registry, 'vitoria', this.momento(this.totalScore()));

    // AS PEÇAS (as estrelas): coleção completa = 1-UP na fase seguinte.
    if (!this.practice && this.pecas.total && this.pecas.pegas >= this.pecas.total) {
      colecaoCompleta(this.registry, next);
    }

    // ⚠️ A INTERLUDE ENTRA SEMPRE QUE EXISTE — mesmo com `next: null`. Antes o teste era
    // `next !== null`, e a FASE 4 (a final, sem fase seguinte) caía direto na tela de
    // vitória: a CUTSCENE FINAL era inalcançável. Só se vai direto para o GameOver quando
    // a fase NÃO declara interlude.
    if (interlude) {
      const payload = {
        // A fase SEGUINTE (null na final — a Interlude4 sabe que não há próxima) e a
        // COMPLETADA (é com ela que a interlude final monta o GameOver).
        stage: next,
        stageDone: this.stage.id,
        handling: this.handling,
        // O total corrido viaja como `score`: a próxima fase soma o dela por cima (scoreBase).
        score: this.totalScore(),
        ship: this.shipId,
        // A interlude final entrega o GameOver — ela precisa do checkpoint e do treino
        // para montar o MESMO payload que esta cena montaria.
        practice: this.practice,
        baseScore: this.scoreBase,
        // A COSTURA DA CUTSCENE FINAL (Fatia 8): onde a nave estava no último quadro.
        naveX: this.ship.x,
        naveY: this.ship.y,
      };
      if (interlude === 'Interlude4') {
        this.fotografarCostura(() => this.scene.start(interlude, { ...payload, costura: true }));
        return;
      }
      this.scene.start(interlude, payload);
      return;
    }

    if (next !== null) {
      // A nave viaja junto. Sem isto a escolha morre na troca de cena e a Fase 3 devolveria o
      // jogador ao Interceptor — a interlude é quem SOBRESCREVE `ship`, ao ser escolhida.
      this.scene.start('Game', {
        stage: next,
        handling: this.handling,
        score: this.totalScore(),
        ship: this.shipId,
      });
      return;
    }

    this.scene.start('GameOver', {
      score: this.totalScore(),
      handling: this.handling,
      practice: this.practice,
      victory: true,
      // A fase COMPLETADA — a tela de vitória escreve o título com ela ("FASE 1 COMPLETA" era
      // texto fixo da era de fase única, e mentia em todo fim de campanha desde então).
      stage: this.stage.id,
      ship: this.shipId,
      baseScore: this.scoreBase,
    });
  }

  /**
   * A COSTURA DA CUTSCENE FINAL (spec 2026-09-23 §5): a cena abre NA câmara D, sem corte. Esconde o HUD
   * (depth ≥ 100) e a nave, fotografa o próximo quadro e guarda em `f8Costura` — a pintura, a borda e a
   * lava exatamente como o jogador as deixou. A nave volta como sprite da cutscene, no mesmo lugar.
   */
  private fotografarCostura(pronto: () => void): void {
    // ⚠️ SUSPENDE A ATMOSFERA ANTES DE PEDIR O SNAPSHOT (achado do review, 26/09): `renderer.snapshot`
    // só entrega a imagem DEPOIS que o quadro corrente termina de renderizar — ou seja, o snapshot é
    // do PRÓXIMO `onPreRender` do pipeline, não de um quadro futuro qualquer. Sem isto, `f8Costura`
    // saía com a névoa/vinheta/grão do perfil da fase (F4d) e a poeira dela congelada — e `dentro.ts`
    // aplicava `PERFIS.viscera` OUTRA VEZ em cima (vinheta e grão em dobro, poeira presa no ar).
    this.atm.suspender();
    for (const o of this.children.list) {
      const d = o as unknown as Phaser.GameObjects.Components.Depth & Phaser.GameObjects.Components.Visible;
      if (typeof d.depth === 'number' && d.depth >= 100 && typeof d.setVisible === 'function') d.setVisible(false);
    }
    this.ship.setVisible(false);
    this.game.renderer.snapshot((img) => {
      if (img instanceof HTMLImageElement) {
        if (this.textures.exists('f8Costura')) this.textures.remove('f8Costura');
        this.textures.addImage('f8Costura', img);
      }
      pronto();
    });
  }

  // ─── Condução ───────────────────────────────────────────────────────────────

  /** Resolve QUAL condução vale agora: o mundo decide, salvo modificador do jogador. */
  private applyHandling(inFlight: boolean): void {
    const id: ConduçãoId =
      this.handling === 'diegetico'
        ? this.zone === 'atmosfera'
          ? 'flap'
          : 'free'
        : this.handling;

    this.controller = this.controllers[id];

    const body = this.ship.body as Phaser.Physics.Arcade.Body;
    // Em voo, o momento é preservado: a física muda, a nave não para no ar.
    resetBody(body, inFlight);
    this.controller.setup(body);
  }

  // ─── Combate ────────────────────────────────────────────────────────────────

  private bulletHitProp(
    bullet: Phaser.Physics.Arcade.Sprite,
    prop: Phaser.Physics.Arcade.Sprite,
  ): void {
    if (!bullet.active || !prop.active) return;

    this.weapons.release(bullet);
    this.fx.hit(bullet.x, bullet.y);
    if (!Number.isFinite(prop.getData('hp') as number) && GameScene.DURO.has(prop.getData('kind') as string)) this.ricochetear(bullet.x);
    this.ferirConstrucao(prop, bullet.getData('damage') as number);
  }

  /** The scenery that does not die and is HARD (rock, wreck, bone, machine): the shot bounces. The organ, the throat
   *  and the door's shard are tissue — no ricochet there. */
  private static readonly DURO = new Set(['spire', 'wreck', 'costela', 'maquinario', 'mesa', 'mesaMar']);
  /** A ricochet at most every 110 ms: the TERMINUS fires 12/s, and *"várias vezes o jogador vai cravar o dedo"*. */
  private static readonly RICOCHETE_MS = 110;
  private ricocheteEm = -Infinity;

  /**
   * THE SHIP'S RICOCHET (16/11, his ask): the player's shot bouncing off something harder, in that ship's voice. Every
   * `nave.<nave>.ricochete*` in the catalogue is a variation, drawn at random (the TERMINUS's are many, *"para dar esse
   * aspecto mais real"*). False when this ship has none yet — the caller keeps the material's hit.
   */
  private ricochetear(x: number): boolean {
    const variacoes = Object.keys(SONS).filter((n) => n.startsWith(`nave.${this.naveSom}.ricochete`));
    if (!variacoes.length) return false;
    if (this.time.now - this.ricocheteEm < GameScene.RICOCHETE_MS) return true;
    this.ricocheteEm = this.time.now;
    Som.tocar(variacoes[Math.floor(Math.random() * variacoes.length)], { x });
    return true;
  }

  /** O dano numa peça do cenário — do tiro e da bomba de queda (que desde 03/10 acerta as construções de solo). */
  private ferirConstrucao(prop: Phaser.Physics.Arcade.Sprite, dano: number): void {
    if (!prop.active || (prop.body && foraDaTela(prop.body as Phaser.Physics.Arcade.Body))) return;
    // Rocha é indestrutível (hp = Infinity): o tiro ricocheteia, e é só isso.
    const hp = (prop.getData('hp') as number) - dano;
    if (!Number.isFinite(hp)) return;

    prop.setData('hp', hp);

    if (hp > 0) {
      // Flash de dano por setTint (multiplicativo), não setTintFill (branco sólido): num prop
      // grande como a base, o branco chapado apaga a arte inteira por 40ms.
      prop.setTint(0xffb0b0);
      this.time.delayedCall(40, () => prop.active && prop.clearTint());
      return;
    }

    // A PORTA MORRE EM DOIS TEMPOS — ver `matarPorta`. Todo outro prop morre no quadro em que
    // zera, e está certo: eles são obstáculo, e obstáculo que some é recompensa suficiente.
    if (prop.getData('kind') === 'porta' && this.textures.exists('portaLasca')) {
      this.matarPorta(prop);
      return;
    }

    this.fx.explode(prop.x, prop.y - prop.displayHeight / 2, 1.5, 50, 'metal');
    this.score += prop.getData('score') as number;
    prop.destroy();
  }

  /**
   * A MORTE DA PORTA DO DUTO, em dois tempos: a luz apaga e a peça PARTE, e só 150ms depois ela
   * estoura e sai de cena.
   *
   * ⚠️ É O ÚNICO QUADRO EM QUE O JOGADOR VÊ QUE GANHOU, e até 20/09 ele não existia: a porta
   * zerava e sumia no mesmo quadro, com um estouro genérico por cima. A spec de 06/09 já pedia
   * *"ao morrer, a luz apaga antes da peça quebrar"* — nunca foi implementado, e a arte sozinha
   * não entregava isso.
   *
   * ⚠️ A LASCA FICA. Todo outro prop é destruído ao morrer; esta não, e o pedido é dele no teste
   * jogado de 20/09: *"agora que temos ela destruída, podemos deixar o sprite lá e o jogador passa
   * por dentro dela"*. Ela rola com o mundo e o culling do `TerrainSystem` (`x < −40`) a recolhe
   * como recolhe qualquer prop — o duto passa a guardar a memória do que o jogador abriu.
   *
   * ⚠️ E É O `inerte` QUE TIRA A MORDIDA, NÃO O `body.enable` — a correção mais cara deste método.
   * Desligar o corpo parecia a resposta óbvia e CONGELA a lasca: prop é movido por velocidade
   * (`setVelocityX` no `spawn`), então sem corpo ela fica parada no ar enquanto a parede rola por
   * baixo. O `inerte` é o mecanismo que a casa já tinha para a mesa que mergulha na parede, e os
   * TRÊS overlaps de prop o consultam pelo `TerrainSystem.solido`: a lasca deixa de matar, de
   * segurar tiro e de cobrir bala, e continua andando. O jogador atravessa o buraco dela.
   *
   * ⚠️ O `hp` VIRA `Infinity` como cinto de segurança: o `solido` já impede o overlap, mas se algum
   * caminho futuro devolver a mordida, o `bulletHitProp` sai cedo em vez de "matar" a lasca outra
   * vez e agendar um segundo estouro.
   *
   * ⚠️ O ESTOURO SAI DO CENTRO, E NÃO DE `y − displayHeight/2` COMO OS OUTROS. A porta é o único
   * prop de origem `(0.5, 0.5)` (ver o `case 'porta'` do `TerrainSystem`), então a conta dos props
   * ancorados pelo pé jogava a explosão 56px ACIMA dela. Estava assim desde que a porta existe.
   *
   * ⚠️ A PROFUNDIDADE NÃO É MEXIDA AQUI, e não é esquecimento: a porta já nasce atrás da faixa (ver
   * o `centroVao` do `spawn`), e `setTexture` não toca em depth. A lasca herda o lugar certo.
   */
  private matarPorta(porta: Phaser.Physics.Arcade.Sprite): void {
    porta.anims.stop();
    porta.clearTint();
    porta.setTexture('portaLasca');
    porta.setData('hp', Infinity);
    porta.setData('inerte', true);
    // the 1st beat: the tissue tearing (the meat blast is the 2nd, 150 ms later — block SOUND, sheet 3)
    Som.tocar('porta.romper', { x: porta.x });

    // O PONTO É AGORA, e o estouro é depois: a recompensa não espera a animação.
    this.score += porta.getData('score') as number;

    this.time.delayedCall(150, () => {
      if (!porta.active) return;
      this.fx.explode(porta.x, porta.y, 1.5, 50, 'carne');
    });
  }

  /**
   * Tiro do jogador contra um destroço do cinturão.
   *
   * O asteroide MORRE — e é essa a diferença com a Fase 1. Na superfície o obstáculo se desvia
   * (o pico é indestrutível); no vácuo ele se ABATE. O destroço da frota, não: é massa morta,
   * grande demais para o canhão de um caça.
   */
  /** The player's shot met a destructible enemy orb (the sonda's): both go, the orb in its red shockwave. */
  private tiroAcertaTiro(bala: Phaser.Physics.Arcade.Sprite, tiro: Phaser.Physics.Arcade.Sprite): void {
    if (!bala.active || !tiro.active) return;
    const { x, y } = tiro;
    this.weapons.release(bala);
    this.enemies.release(tiro);
    this.fx.estouroDoTiro(x, y);
  }

  private bulletHitHazard(
    bullet: Phaser.Physics.Arcade.Sprite,
    hazard: Phaser.Physics.Arcade.Sprite,
  ): void {
    if (!bullet.active || !hazard.active) return;

    // A ROCHA MINERÁVEL deixa passar o tiro que vem NA ALTURA do drone que trabalha dentro dela (frente B). A cratera
    // está aberta para quem olha e o drone aparece nela — mas o tiro entra pela borda da rocha antes de chegar nele, e o
    // overlap com os destroços roda antes do com os inimigos: sem isto a rocha comeria todo tiro, e matar o drone antes
    // de ele acordar (a janela do elite) seria impossível. Fora da faixa dele, a rocha segue levando o tiro.
    const ocupante = hazard.getData('ocupante') as Phaser.Physics.Arcade.Sprite | null | undefined;
    const corpo = ocupante?.active ? (ocupante.body as Phaser.Physics.Arcade.Body) : null;
    if (corpo && bullet.y >= corpo.top && bullet.y <= corpo.bottom && bullet.x <= corpo.right) return;

    const de = this.deOndeVeio(bullet);
    const dano = bullet.getData('damage') as number;
    const origem = bullet.getData('origem') as OrigemProjetil | null;
    this.weapons.release(bullet);

    const hp = (hazard.getData('hp') as number) - dano;
    // A MARCA (27/10, ele: *"cada pixel é um pedacinho dele que pode tomar dano e se desfazer"*): o tiro que não mata
    // tira pixels da borda, como num inimigo — a rocha solta cascalho e poeira; o destroço, de metal duro, perde um
    // pixel a cada 2 tiros e solta a fagulha. A fagulha acende no pixel comido.
    const onde = hp > 0 ? this.marcarPeca(hazard, origem ?? 'tiro', de, dano) : null;
    this.fx.hit(onde?.x ?? bullet.x, onde?.y ?? bullet.y);
    {
      const p = PECAS[hazard.getData('kind') as string];
      const material = this.stage.id === 4 && p?.materialF4 ? p.materialF4 : p?.material;
      // what does not die and is HARD bounces the shot: the ship's own ricochet (block SOUND, sheet 3); the swallowed hull
      // of the F4 is tissue, and keeps its hit
      const duro = !Number.isFinite(hp) && material !== 'biomec' && material !== 'carne';
      if (!(duro && this.ricochetear(bullet.x))) Som.tocar(somDoAcerto(material), { x: bullet.x });
    }

    // Destroço é indestrutível (hp = Infinity): o tiro ricocheteia — e, desde 27/10, deixa a marca.
    if (!Number.isFinite(hp)) return;

    hazard.setData('hp', hp);

    if (hp > 0) {
      // setTint (multiplicativo), NÃO setTintFill: o branco sólido apaga a arte da rocha.
      hazard.setTint(0xffb0b0);
      this.time.delayedCall(40, () => hazard.active && hazard.clearTint());
      return;
    }

    this.score += hazard.getData('score') as number;
    this.killHazard(hazard, de);
  }

  /**
   * A BALA PASSA PELA BRECHA (27/10, etapa 3 — ele: *"eu acharia interessante que o buraco mudasse o jogo e visual"*):
   * dentro do que os tiros já tiraram do inimigo ou da peça, ela segue voando, e acerta o primeiro pixel vivo quando
   * chega nele — com fogo bastante, ela atravessa um destroço. Só onde um pixel foi TIRADO: o vazio da própria arte,
   * dentro de uma hitbox folgada, segue pegando a bala como antes. A nave não passa: bate na forma inteira.
   */
  private pelaBrecha(b: Phaser.Physics.Arcade.Sprite, alvo: Phaser.Physics.Arcade.Sprite): boolean {
    const v = (b.body as Phaser.Physics.Arcade.Body | null)?.velocity;
    if (!v || !b.active) return false;
    const n = Math.hypot(v.x, v.y);
    if (!n) return false;
    return this.destrocos.atravessa(alvo, b.x, b.y, { x: v.x / n, y: v.y / n });
  }

  /** A marca do tiro numa peça do cinturão (ver `PECAS`); null = a peça não marca. */
  private marcarPeca(h: Phaser.Physics.Arcade.Sprite, fonte: string, de: { x: number; y: number; rumo?: { x: number; y: number } }, dano: number): { x: number; y: number } | null {
    const p = PECAS[h.getData('kind') as string];
    // (`hoje` = the comparison in the films: the piece as it was, no mark)
    if (!p || this.varianteDe(p.classe, h) === 'hoje') return null;
    const material = this.stage.id === 4 && p.materialF4 ? p.materialF4 : p.material;
    return this.destrocos.marcar(h, DESTROCOS.marca.px(fonte, dano), de, p.classe, material, true, { rumo: de.rumo, dureza: p.dureza });
  }

  /**
   * A MINA leva junto quem estiver perto. É isso que faz dela controle de espaço.
   *
   * A ROCHA (27/10, ele: *"a explosão pode continuar, mas o estilhaçar dela precisa ser algo mais parecido como
   * estilhaçar uma rocha no espaço"*): a explosão de sempre, e por baixo dela a rocha se parte nos próprios pixels
   * (`DESTROCOS.rocha`). A escolha dele: a rocha grande esfarela (R2) e a pequena se parte (R3) — o motor decide pelo
   * tamanho. A do sprite (os filmes) ou a do registry `destrocosVariantes.rocha` (dev) passam por cima.
   */
  private killHazard(hazard: Phaser.Physics.Arcade.Sprite, de?: { x: number; y: number }): void {
    const explode = this.debris.explodesOnDeath(hazard);
    const { x, y } = hazard;

    const p = PECAS[hazard.getData('kind') as string];
    if (p?.rocha) {
      const reg = this.registry.get('destrocosVariantes') as { rocha?: VarianteRocha } | undefined;
      const v = (hazard.getData('variante') as VarianteRocha | undefined) ?? reg?.rocha;
      if (v !== 'hoje') this.destrocos.morrer(hazard, { estilo: 'rocha', material: 'rocha', classe: p.classe, de: de ?? { x: this.ship.x, y: this.ship.y }, rocha: v });
    }

    // (bloco I) quem estoura de verdade (mina, sensor) é o A; o resto, o do material (a pedra; na F4 o casco engolido)
    const mat = this.stage.id === 4 && p?.materialF4 ? p.materialF4 : p?.material;
    this.fx.explode(x, y, explode ? 2 : hazard.scale, 50, explode ? 'perigo' : tipoDoMaterial(mat, p?.classe));
    hazard.destroy();

    if (!explode) return;

    this.cameras.main.shake(120, 0.006);

    // O RAIO fere de verdade — inclusive você. Matar uma mina colado nela é uma escolha ruim,
    // e o jogo tem que cobrar por ela, senão a mina é só um alvo que dá pontos.
    if (Phaser.Math.Distance.Between(x, y, this.ship.x, this.ship.y) <= MINE_BLAST_RADIUS) {
      this.damageShip(undefined, undefined, 'perigo');
    }
  }

  /**
   * Tiro INIMIGO contra o cenário: o cenário o absorve. Rocha, prédio ou destroço — o que
   * atrapalha o jogador também o protege.
   */
  private enemyBulletHitCover(
    bullet: Phaser.Physics.Arcade.Sprite,
    cover: Phaser.Physics.Arcade.Sprite,
  ): void {
    if (!bullet.active || !cover.active) return;

    // ⚠️ O CANO NUNCA COME O PRÓPRIO TIRO, E ISSO NÃO É UM CASO DA CARÊNCIA — É OUTRO PROBLEMA.
    // A carência abaixo protege o projétil dos VIZINHOS por 16px; ela não dá conta do dono,
    // porque o tiro nasce dentro dele: a boca fica a 7–23px do centro de uma peça de 35px de
    // largura, e um tiro em diagonal ainda está lá dentro depois de andar 16px. Medido em
    // 2026-08-30, 2 de cada 4 mísseis morriam assim — *"o canhão está soltando o míssil e
    // explodindo antes de tudo"*. Aumentar a carência "resolveria" fazendo o projétil atravessar
    // rochas vizinhas de graça; o que estava errado é o dono absorver, e é só isso que muda.
    if (bullet.getData('atirador') === cover) return;

    // CARÊNCIA: o projétil só é absorvido depois de andar 16px.
    //
    // Sem isto, uma torre encostada numa rocha vizinha tem o tiro destruído no MESMO frame em
    // que ele nasce — o jogador vê a torre carregar, piscar, e nenhum projétil sair. Era isso
    // o "às vezes o tiro não sai".
    const dx = bullet.x - (bullet.getData('ox') as number);
    const dy = bullet.y - (bullet.getData('oy') as number);
    if (dx * dx + dy * dy < 16 * 16) return;

    this.fx.hit(bullet.x, bullet.y);
    this.enemies.release(bullet);
  }

  private bulletHitEnemy(
    bullet: Phaser.Physics.Arcade.Sprite,
    enemy: Phaser.Physics.Arcade.Sprite,
  ): void {
    if (!bullet.active || !enemy.active) return;
    // Quem soltou e para onde ia: lido ANTES de o projétil voltar ao pool.
    const origem = bullet.getData('origem') as OrigemProjetil | null;
    const angulo = bullet.rotation;
    // De onde o tiro VEIO: um pouco atrás dele, no rumo do voo (o escudo decide por aqui) — lido antes do `release`,
    // que zera a velocidade.
    const de = this.deOndeVeio(bullet);

    // PERFURANTE: o projétil segue vivo, mas cada inimigo paga só 1× por projétil — sem o Set,
    // o overlap cobraria o mesmo inimigo todo frame e o dano 2 viraria dano infinito.
    // E o dano CAI a cada inimigo atravessado (04/10, ele): `NUMEROS.perfurante.queda` — o 1º
    // cheio, depois 90/60/30%; no último o tiro acaba.
    const hits = bullet.getData('hits') as Set<Phaser.GameObjects.GameObject> | null;
    let fator = 1;
    if (bullet.getData('pierce') === true && hits) {
      if (hits.has(enemy)) return;
      hits.add(enemy);
      const queda = NUMEROS.perfurante.queda;
      fator = queda[Math.min(hits.size, queda.length) - 1];
      if (hits.size >= queda.length) this.weapons.release(bullet);
    } else {
      this.weapons.release(bullet);
    }
    this.fx.hit(bullet.x, bullet.y);
    {
      const kind = enemy.getData('kind') as string;
      Som.tocar(somDoAcerto(this.separacaoDe(enemy)?.material, kind), { x: bullet.x });
    }

    const bx = bullet.x;
    const by = bullet.y;
    const r = this.ferirInimigo(enemy, (bullet.getData('damage') as number) * fator, origem ?? 'tiro', de);
    // Bloqueado: o projétil morre no escudo (até o perfurante) e nenhuma carta dispara no acerto.
    if (r === 'bloqueado') {
      if (bullet.active) this.weapons.release(bullet);
      return;
    }
    this.cartas.aoAcertar(bx, by, enemy, origem, angulo);
  }

  /**
   * A MORTE DE UM INIMIGO — o estouro, o placar, o drop. UM lugar só.
   *
   * ⚠️ ELA EXISTE PORQUE O ESTOURO DEIXOU DE SER UM SÓ. A água-viva morre em CHOQUE, não em
   * fogo (`Fx.choque`), e havia dois caminhos de morte no arquivo — a bala e a BOMBA — cada um
   * com a sua cópia das quatro linhas. Deixar assim significaria que matá-la com a bomba a faria
   * pegar fogo, e ninguém descobriria isso a não ser jogando com a bomba na hora certa.
   *
   * O `aguaViva` é o único caso hoje; a forma da função é o que impede o próximo de nascer torto.
   */
  /**
   * The kind's class and material — the material the enemy SAYS it is made of when it says (`setData('material')`: the
   * sonda, metal in the F2 and RUST in the F3, one kind with two skins — 20/11), else its kind's.
   */
  private separacaoDe(e: Phaser.GameObjects.GameObject): { classe: Classe; material: Material } | undefined {
    const sep = SEPARACAO[e.getData('kind') as string];
    const proprio = e.getData('material') as Material | undefined;
    return sep && proprio ? { ...sep, material: proprio } : sep;
  }

  /** The RUST's death shape (20/11, for him to choose in the film: F1 the chips, F2 the crumble); the registry overrides. */
  private estiloDaFerrugem(): Estilo {
    const v = (this.registry.get('ferrugemVariante') as VarianteFerrugem | undefined) ?? DESTROCOS.ferrugem.variante;
    return v === 'F2' ? 'desintegra' : 'lascas';
  }

  private matarInimigo(e: Phaser.Physics.Arcade.Sprite, de?: { x: number; y: number }): void {
    const kind = e.getData('kind') as string;
    // OS DESTROÇOS (26/10, em mesa): cada classe morre nos próprios pixels, na variação escolhida; `hoje` é a de antes.
    const sep = this.separacaoDe(e);
    const variante = sep ? this.varianteDe(sep.classe, e) : 'hoje';
    // a kind with its own death sound (the swarm drone) plays it here, and its blasts stay mute (block SOUND)
    const somProprio = somDaMorte(kind);
    if (somProprio) Som.tocar(somProprio, { x: e.x, forca: forcaNoLugar(1, Som.lugarAgora()) });
    if (sep && variante !== 'hoje') {
      this.destrocos.morrer(e, {
        estilo: sep.material === 'ferrugem' ? this.estiloDaFerrugem() : ESTILO_DA_VARIANTE[variante],
        material: sep.material,
        classe: sep.classe,
        de: de ?? { x: this.ship.x, y: this.ship.y },
        aoClimax: sep.classe === 'mini' ? () => this.lentaDeMorte() : undefined,
        mudo: !!somProprio,
      });
      if (variante === 'B2') this.hitstop(DESTROCOS.estilhacos.congelaMs);
    } else if (kind === 'aguaViva') {
      this.fx.choque(e.x, e.y, e.scale);
    } else if (kind === 'pupa') {
      // A pupa SOME sem explodir (spec F4 §2.2): só a faísca do acerto — quem ameaça é a mosca.
      this.fx.hit(e.x, e.y);
    } else {
      // (bloco I) a explosão pelo material dele: metal = D, luz = B, biomec = B → C, carne = C de matéria
      const sep = this.separacaoDe(e);
      this.fx.explode(e.x, e.y, e.scale, 50, tipoDoMaterial(sep?.material, sep?.classe), !somProprio);
    }
    this.score += e.getData('score') as number;
    this.medidas?.abate(e.getData('kind') as string, e);
    // PROTÓTIPO DAS CARTAS: as cápsulas de HMG/Shotgun não caem mais — a PEÇA é o drop do jogo (28/09).
    this.pecas.aoMorrer(e);
    this.cartas.aoMorrer(e);
    e.destroy();
  }

  private collectPickup(p: Phaser.Physics.Arcade.Sprite): void {
    if (!p.active) return;

    this.weapons.equip(p.getData('weapon') as string);
    this.fx.hit(p.x, p.y);
    this.pickups.destroy(p);
  }

  /**
   * A BOMBA (Shift / X) — 3 por vida (GDD §5). Ela cobra pelo estoque: acabou, acabou até perder a vida.
   *
   * Desde 03/10 é a BOMBA DE QUEDA (spec `2026-10-03-bomba-de-queda-design.md`): um objeto que cai em parábola na
   * atmosfera e é arremessado no vácuo (`Bombas`). A de pânico (a limpa-tela de antes) SAIU em 29/11, a pedido dele:
   * *"ela poderia ser usada caso desse errado, mas deu certo"* (spec `2026-11-29-teto-de-dano-e-bomba-design.md` §3).
   */
  private useBomb(): void {
    if (this.over || this.bombs <= 0) return;
    this.bombs--;
    // 25/11, the heart stopped (spec §4.4, his "a"): the bomb clears her frozen field AND spends the player's pile with it
    if (this.boss?.congelado?.()) {
      this.boss.limparCampo?.();
      for (const b of [...this.weapons.bullets.getChildren()] as Phaser.Physics.Arcade.Sprite[]) {
        if (b.active && b.getData('pilha')) {
          this.fx.hit(b.x, b.y);
          this.weapons.release(b);
        }
      }
    }
    vibrar('bomba');
    Som.tocar('nave.bomba.lancar', { x: this.ship.x });
    if (this.medidas) this.medidas.bombasUsadas++;
    this.bombas.lancar(this.time.now);
  }

  /**
   * O DANO EM INIMIGO — UM caminho (spec frente B §2.2): o tiro, as bombas e as cartas passam por aqui. Primeiro
   * pergunta se o golpe é BLOQUEADO (o escudo da Sentinela, pela direção de onde ele veio — `de`; sem `de`, como a
   * queima, não há o que bloquear). Depois tira a vida, conta nas medidas, pisca (as cartas não piscam) e mata pelo
   * `matarInimigo`. Antes eram três cópias, e um escudo que só uma delas consultasse seguraria o tiro e deixaria o
   * míssil passar.
   */
  private ferirInimigo(
    e: Phaser.Physics.Arcade.Sprite,
    dano: number,
    fonte: string,
    de?: { x: number; y: number; rumo?: { x: number; y: number } },
    piscar = true,
  ): 'bloqueado' | 'vivo' | 'morto' {
    if (!e.active) return 'morto';
    // INTOCÁVEL (a lula escondida — F3): nada fere, nem a bomba nem a queima.
    if (this.enemies.intocavel(e)) return 'bloqueado';
    if (de && this.enemies.bloqueia(e, de.x, de.y, dano)) {
      this.medidas?.bloqueio(fonte);
      return 'bloqueado';
    }
    const antes = e.getData('hp') as number;
    const hp = antes - dano;
    this.medidas?.dano(fonte, Math.min(dano, Math.max(0, antes)));
    e.setData('hp', hp);
    if (hp <= 0) {
      this.matarInimigo(e, de);
      return 'morto';
    }
    // A PERDA DE CASCO dos inimigos:
    // - cada golpe tira a sua MARCA, de 1 a 4 px, da BORDA do lado de onde veio (27/10, ele: o tiro tira 1 — a lança,
    //   de dano 3, cava mais —, a explosão 3 e a bomba 4; a queima e o choque não têm lado e não tiram);
    // - perto da morte, um limiar arranca o PEDAÇO grande do lado do tiro, e a mordida fica no corpo. A aranha perde
    //   as PATAS no fim (a mordida mira a base dela).
    const sep = this.separacaoDe(e);
    if (sep && this.varianteDe(sep.classe, e) !== 'hoje') {
      if (de) this.destrocos.marcar(e, DESTROCOS.marca.px(fonte, dano), de, sep.classe, sep.material, true, { rumo: de.rumo });
      const hpMax = (e.getData('hpMax') as number | undefined) ?? antes;
      const pernas = e.getData('kind') === 'aranha' ? (b: { w: number; h: number }) => ({ x: Math.random() * b.w, y: b.h + 4 }) : undefined;
      this.destrocos.ferir(e, antes, hp, hpMax, sep.classe, sep.material, de, pernas);
    }
    if (piscar) {
      e.setTint(0xffb0b0);
      // Restaura o tint do TIPO: o inimigo já era tingido antes do flash.
      this.time.delayedCall(40, () => {
        if (e.active) e.setTint(e.getData('tint') as number);
      });
    }
    return 'vivo';
  }

  /**
   * O MOTOR da nave: a propulsão dela, no início da fase. (O jato AZUL dos Propulsores, de 04/10, saiu com a carta
   * em 28/11; as folhas `-azul` ficaram no disco.)
   */
  private tocarMotor(): void {
    if (!this.animMotor) return;
    if (this.ship.anims.currentAnim?.key !== this.animMotor) this.ship.play(this.animMotor);
  }

  /**
   * Um ESPORO tocou a nave (spec F4 §9.3): sem dano — ela voa lenta por `lentidao.duracaoS`, e outro toque renova (não
   * soma). Durante o dash a nave é intocável e o esporo não pega: o dash é a saída.
   */
  private tocarEsporo(e: Phaser.Physics.Arcade.Sprite): void {
    if (this.over || this.cartas.intocavel(this.time.now)) return;
    if (this.esporos.tocar(e)) {
      this.lentaAte = lentidaoAte(this.time.now, this.lentaAte);
      // the spore sticking: the 2.5 s of slowness start (block SOUND, sheet 4)
      Som.tocar('esporo.grudar', { x: this.ship.x });
    }
  }

  /**
   * Onde o buraco da Larva pode abrir agora (spec F4 §9.5, ele: *"o verme tem que sair da borda"*): a face da BORDA,
   * no chão e no teto, nas colunas da metade direita que nenhuma mesa tapa, e a face de cada MESA na metade direita, a
   * `naMesaPx` da beira que dá para o corredor. Nunca a pintura do fundo — nem no duto, onde a borda é a parede grossa.
   * Cada lugar leva a sua ÂNCORA: a borda segue a grade de mundo das placas (`telaDe`), a mesa segue o sprite dela.
   */
  private lugaresDeBuraco(): LugarElite[] {
    const B = ELITES.buraco;
    const mesas = (this.terrain.props.getChildren() as Phaser.Physics.Arcade.Sprite[]).filter(
      (p) => p.active && (p.getData('kind') === 'mesa' || p.getData('kind') === 'mesaMar'),
    );
    const lugares: LugarElite[] = [];
    for (const x of B.colunas) {
      if (mesas.some((m) => Math.abs(m.x - x) < m.displayWidth / 2 + B.folgaMesa)) continue;
      const xMundo = this.moldura.mundoDe(x);
      for (const teto of [false, true]) {
        const ancora = (): { x: number; y: number } | null => {
          const xt = this.moldura.telaDe(xMundo);
          if (xt < -128) return null;
          const sup = teto ? this.moldura.superficieTetoEm(xt) : this.moldura.superficieChaoEm(xt);
          return { x: xt, y: teto ? sup - B.naBordaPx : sup + B.naBordaPx };
        };
        const p = ancora();
        if (p) lugares.push({ ...p, ancora });
      }
    }
    for (const m of mesas) {
      if (m.x < B.colunas[0] || m.x > B.colunas[B.colunas.length - 1]) continue;
      // A mesa do teto é ancorada pelo topo (origem y = 0); a do chão, pelo pé.
      const teto = m.originY === 0;
      const ancora = (): { x: number; y: number } | null =>
        m.active ? { x: m.x, y: teto ? m.y + m.displayHeight - B.naMesaPx : m.y - m.displayHeight + B.naMesaPx } : null;
      lugares.push({ ...ancora()!, ancora });
    }
    return lugares;
  }

  /** The hazards that are MASS (block SOUND, sheet 3): hitting one sounds the collision under the ship's "hit". */
  private static readonly MASSA = new Set(['asteroid', 'mineravel', 'destroco']);

  /** `impacto` (and `materia`, the gravel of a rock on top of it): sounds of what hit the ship, played only when the hit
   *  COUNTS (not inside the i-frames). */
  /**
   * `causa` (26/11, the dev fight recorder — spec 2026-11-26-medicao-das-lutas §3): what the call site is ('tiro',
   * 'corpo', 'morde', 'perigo', 'inimigo', 'borda', 'chao', 'cenario'); `quem` = what touched, when there is one.
   */
  private damageShip(impacto?: string, materia?: string, causa = 'outro', quem?: Phaser.GameObjects.GameObject): void {
    if (this.over || this.time.now < this.invulnerableUntil || this.time.now < this.semDanoAte || this.cartas.intocavel(this.time.now)) return;
    // O INVULNERÁVEL do sandbox (tecla 3): para olhar as skills sem morrer.
    if (this.arena?.invulneravel) return;
    if (impacto) Som.tocar(impacto, { x: this.ship.x });
    if (materia) Som.tocar(materia, { x: this.ship.x });

    // QUANDO A NAVE FOI ATINGIDA (30/10, a Serpente refeita pelo CCGS): o chefão lê `ship.getData('golpeEm')` para dar o
    // respiro de 0,8 s antes do próximo aviso letal. Um dado na nave, só lido — nenhum outro sistema muda. (Também no
    // golpe que o casco das cartas absorve: foi um golpe.)
    this.ship.setData('golpeEm', this.time.now);
    // the controller shakes with the blow (block M2; only with the controller in use and the option on)
    vibrar('golpe');

    // PROTÓTIPO DAS CARTAS: o CASCO absorve o golpe inteiro — a vida, a especial e as bombas ficam.
    if (this.medidas) this.medidas.golpes++;
    if (this.cartas.absorver(this.time.now)) {
      if (this.medidas) this.medidas.cascoGasto++;
      this.registro?.golpe(causa, true, quem);
      this.invulnerableUntil = this.time.now + 1000;
      return;
    }

    this.lives--;
    if (this.medidas) this.medidas.vidasPerdidas++;
    this.registro?.golpe(causa, false, quem);
    this.invulnerableUntil = this.time.now + 1400;
    this.tookDamage = true;
    // 3 por vida (GDD §5) + a Bomba Extra: a vida nova vem com o estoque cheio.
    this.bombs = 3 + this.cartas.bombasExtras();

    // Perde a ESPECIAL ao tomar dano — o modelo Metal Slug (docs/GDD.md §5). Volta para a arma
    // da NAVE, não para a Pulse: devolver o jogador à arma de outra nave apagaria a escolha dele.
    this.weapons.equipBase();

    // O golpe que MATA não estoura aqui: a morte da nave (`gameOver`) é o estouro dele.
    if (this.lives <= 0) {
      this.gameOver();
      return;
    }
    // the blow, then the chip flying off (block SOUND; the killing blow has only the death)
    Som.tocar(somDaNave(this.naveSom, 'atingida'), { x: this.ship.x });
    this.time.delayedCall(70, () => Som.tocar(somDaNave(this.naveSom, 'vida'), { x: this.ship.x }));
    // A PERDA DE CASCO (26/10, no lugar da explosão do PixelLab): uma lasca da borda do casco voa no estilo da morte
    // desta nave — a MESMA em todo golpe, quantas vidas houver (`MORTE.golpe`). O aviso de "mais um e acabou" continua
    // sendo a fumaça da última vida.
    this.golpes.push(new MorteDaNave(this, this.ship, { ...this.opcoesDaMorte(), golpe: true }));
    claraoDe(this).golpe(0xff7aa8, 90);
  }

  /** O SANDBOX: de volta à montagem (o `sandbox/iniciar.ts` escuta o evento, para a cena e reabre a tela). */
  /**
   * DEV, key 8 (spec 2026-11-24-besta-refeita §7): the chosen hand becomes this stage's entry hand and the stage restarts
   * in the practice at the boss phase it was in — the extra life, the hull, the drone and the gun are born from the hand,
   * as at a real stage entry.
   */
  private devTrocarMao(cartas: string[]): void {
    // (a stage moment — `?fase=aranha` — restarts at the same moment, out of the practice)
    if (this.devSalto !== null) {
      this.scene.start('Game', { stage: this.stage.id, handling: this.handling, practice: false, ship: this.shipId, score: this.scoreBase, devSalto: this.devSalto, devMao: cartas });
      return;
    }
    this.scene.start('Game', {
      stage: this.stage.id,
      handling: this.handling,
      practice: true,
      ship: this.shipId,
      score: this.scoreBase,
      devFase: this.boss?.devFaseAtual,
      devMao: cartas,
    });
  }

  /**
   * A ARANHA SAI DA CONTA DA ARENA: morta (o `update` vê o sprite inativo) ou, pela tecla 5 de dev, retirada calada —
   * sem mesa (a arena nunca prende a fase, a mesma regra do `encerrarGolfinho`).
   */
  private encerrarAranha(): void {
    this.barraAranha?.destroy();
    this.barraAranha = null;
    if (this.aranha?.active) this.aranha.destroy();
    this.aranha = null;
    this.aranhaSeguraEm = Infinity;
  }

  private voltarMontagem(): void {
    this.tempoNormal();
    this.game.events.emit('sandbox:montagem');
  }

  private gameOver(): void {
    this.over = true;
    this.tempoNormal();
    // the ship's own death sound; its engine dies with it
    Som.tocar(somDaNave(this.naveSom, 'morte'), { x: this.ship.x });
    this.weapons.pararRotativa(false);
    this.motorSom?.parar(300);
    this.motorSom = null;

    // A MORTE DA NAVE (26/10): a nave some e os pedaços DELA (o quadro que está na tela) ficam no lugar — ver
    // `systems/morte/MorteDaNave.ts`. Cada nave morre do seu jeito (`opcoesDaMorte`). A câmera lenta entra no momento
    // grande de cada estilo (`aoClimax`).
    const L = MORTE.lenta;
    this.morte = new MorteDaNave(this, this.ship, {
      ...this.opcoesDaMorte(),
      aoClimax: () =>
        this.camaraLenta(L.piso, { impactoMs: L.impactoMs, desceMs: L.desceMs, seguraMs: L.seguraMs, voltaMs: L.voltaMs }),
    });
    this.ship.setVisible(false);
    (this.ship.body as Phaser.Physics.Arcade.Body).enable = false;
    // ⚠️ O RELÓGIO DA CENA anda na escala da câmera lenta: a espera dura a morte inteira, lenta ou não. E quem sai da
    // cena devolve o tempo ao normal ANTES (o `globalTimeScale` é do jogo, ver `tempoNormal`).
    const espera = this.morte.duracao * 1000;

    // No sandbox, morrer volta à montagem.
    if (this.sandbox) {
      this.time.delayedCall(espera, () => this.voltarMontagem());
      return;
    }
    const final = this.totalScore();
    this.time.delayedCall(espera, () => {
      this.tempoNormal();
      // THE SHIP LOST WINDOW (15/11, block M3 — spec `2026-11-15-bloco-m3-nave-perdida-design.md`): the stage stops on
      // its last frame and the scoreboard opens over it, in the frame of the pause (TRY AGAIN · SETTINGS · QUIT). The
      // retry is of the STAGE, with the same ship and the score of its ENTRY (GDD §8).
      if (!pausaAberta()) {
        const { recorde, novo } = registrarRecorde(localStorage, this.handling, final, this.practice);
        // after the boss door (06/12, §2): TRY FROM THE BOSS, beside TRY THE STAGE
        const porta = !this.practice && !this.sandbox && portaDa(this.registry, this.stage.id) !== null;
        const abriu = abrirPausa(
          this,
          {
            tipo: 'derrota',
            derrota: { fase: this.stage.id, score: final, recorde, novo, medalha: medalhaDe(final) },
            reiniciar: () => {
              tentarDeNovo(this.registry);
              this.scene.start('Game', { stage: this.stage.id, handling: this.handling, practice: this.practice, ship: this.shipId, score: this.scoreBase });
            },
            chefe: porta
              ? () => {
                  tentarDeNovo(this.registry);
                  this.scene.start('Game', { stage: this.stage.id, handling: this.handling, ship: this.shipId, score: this.scoreBase, porta: true });
                }
              : undefined,
            // GINGA: the ship lost, and the player leaves: the session ends as an abandon, with the score at the loss
            sair: () => {
              if (this.contaNoPlacar()) terminouSessao(this.registry, 'abandono', this.momento(final));
              this.scene.start('Menu');
            },
          },
          undefined,
          DERROTA.guarda,
        );
        if (abriu) return;
      }
      // (a pause was open at this very instant — it should not be: the old screen, so the player is never stuck)
      this.scene.start('GameOver', {
        score: final,
        handling: this.handling,
        practice: this.practice,
        victory: false,
        // O RETRY é da fase, não da campanha (GDD §8): a tela de fim precisa saber de onde
        // o jogador caiu, com qual nave, e qual era o placar na ENTRADA da fase (checkpoint).
        stage: this.stage.id,
        ship: this.shipId,
        baseScore: this.scoreBase,
      });
    });
  }

  // ─── HUD ────────────────────────────────────────────────────────────────────

  /** THE BOSS DOOR (06/12, spec 2026-12-06-checkpoint-continuar §2): what TRY FROM THE BOSS gives back. */
  private guardarPortaDoChefe(): void {
    this.portaGuardada = true;
    guardarPorta(this.registry, { fase: this.stage.id, pontos: this.totalScore() - this.scoreBase, mao: mao(this.registry), estoque: estoque(this.registry), pegas: this.pecas.pegas, semDano: !this.tookDamage });
  }

  private totalScore(): number {
    const clock = this.elapsed - this.clockOffset;
    // A FASE pontua a sua (com o multiplicador da condução aplicado uma vez); a CAMPANHA é a
    // soma das fases — o multiplicador não pode incidir de novo sobre o que já foi multiplicado.
    return (
      this.scoreBase + this.pontosDaPorta + Math.floor((this.score + clock * 10) * this.controller.scoreMultiplier)
    );
  }

  private showBanner(text: string, color: number): void {
    // Um banner NOVO interrompe o anterior sem piscar: mata os tweens em voo antes.
    this.tweens.killTweensOf([this.banner, this.bannerFaixa]);

    this.banner
      .setText(text)
      .setColor(Phaser.Display.Color.IntegerToColor(color).rgba)
      .setY(82)
      .setAlpha(0)
      .setScale(1);
    this.bannerFaixa.setAlpha(0);

    // A ENTRADA: fade + slide curto (6px em 220ms). O aviso chega com intenção, não com
    // um estalo — e some devagar, tempo de ler (~1.5s de palco).
    this.tweens.add({
      targets: this.banner,
      y: 76,
      alpha: 1,
      duration: 220,
      ease: 'Cubic.easeOut',
    });
    this.tweens.add({ targets: this.bannerFaixa, alpha: 0.4, duration: 220 });
    this.tweens.add({
      targets: this.banner,
      alpha: 0,
      duration: 450,
      delay: 1500,
      ease: 'Cubic.easeIn',
    });
    this.tweens.add({ targets: this.bannerFaixa, alpha: 0, duration: 450, delay: 1500 });
  }

  private updateHud(): void {
    const w = this.weapons.current;
    const ammo = this.weapons.ammoLeft === null ? '--' : String(this.weapons.ammoLeft);
    // ZERO-G, não "0G": a Chivo Mono (a voz da nave) tem o zero LIMPO, e "0G" lia "OG" (29/09).
    const zona = this.zone === 'atmosfera' ? '1G' : 'ZERO-G';

    // TRAVADA no lugar do nome da arma: a palavra é o aviso mais barato que existe, e a barra
    // sozinha exige que o jogador desvie o olho do centro da tela para entender por que parou.
    const nome = this.weapons.overheated ? 'TRAVADA' : w.name;

    // ⚠️ SEM O NOME DA CONDUÇÃO (17/10, item 10 do polimento): "FLAP (LEGACY)" e "LIVRE (NEW)" eram nomes internos
    // de desenvolvimento na tela do jogador. A zona (1G / ZERO-G) diz a física, e a COR da linha diz a condução
    // (âmbar = flap, ciano = livre, logo abaixo). O `label` continua nos controladores para quem precisar dele.
    this.hud.setText(
      `${zona}   ${nome} ${ammo}   ${'♥'.repeat(Math.max(0, this.lives))}${this.cartas.cascoAtivo ? ` CASCO ${this.cartas.cascoRestantes}` : ''}${this.cartas.hudRecargas}${this.arena?.invulneravel ? ' INVULN.' : ''}   B×${this.bombs}   ${this.totalScore()}`,
    );
    this.hud.setColor(this.controller.id === 'flap' ? '#ff8c1a' : '#3ee0f0');

    this.updateHeatGauge();
    this.updateProgressBar();
  }

  /**
   * A faixa de progresso da fase. UMA informação: a chegada do chefão.
   *
   * O andamento da fase não era desenhado em lugar nenhum — ele existia só no parallax
   * (a aproximação da lua) e no relógio do diretor. Aqui ele vira 1px de ciano crescendo
   * no rodapé da faixa do HUD: leitura de relance, sem ornamento. Quando o chefão entra,
   * a barra completa e pulsa em VERMELHO — "é agora" é a única mensagem que merece
   * atenção no topo da tela.
   *
   * O pulso é por `time.now`, não por tween: o hitstop pausa tweens, e a barra é a única
   * coisa que DEVE continuar viva durante o freeze da morte.
   */
  private updateProgressBar(): void {
    const cheio = GAME_WIDTH - 8;

    if (this.boss && !this.boss.isDead) {
      this.progressFill.width = cheio;
      this.progressFill.fillColor = COLORS.enemyBright;
      this.progressFill.alpha = 0.45 + 0.3 * Math.sin(this.time.now * 0.008);
      return;
    }

    const progresso = Phaser.Math.Clamp(this.elapsed / this.director.bossTime, 0, 1);
    // Largura zero desenharia a barra INTEIRA (a origem some com o corpo vazio) — o piso
    // é 1px, o mesmo truque da barra de calor.
    this.progressFill.width = Math.max(1, cheio * progresso);
    this.progressFill.fillColor = COLORS.player;
    this.progressFill.alpha = 0.55;
  }

  /** As barras de calor e giro da mini-gun. Escondidas para qualquer arma sem cano giratório. */
  private updateHeatGauge(): void {
    const spin = this.weapons.hasSpin;

    this.heatBg.setVisible(spin);
    this.heatBar.setVisible(spin);
    this.spoolBar.setVisible(spin);

    if (!spin) return;

    const heat = this.weapons.heatPct;

    // Largura zero deixa o Phaser desenhar o retângulo INTEIRO (a origem some com o corpo vazio),
    // e a barra fria apareceria cheia. Um pixel é o piso.
    this.heatBar.width = Math.max(1, 56 * heat);
    this.spoolBar.width = Math.max(1, 56 * this.weapons.spoolPct);

    // A cor é o telégrafo: âmbar tranquilo → amarelo (está perto) → magenta piscando (travou).
    // O magenta é a cor de PERIGO da paleta; ela grita a mesma coisa que o tiro inimigo.
    if (this.weapons.overheated) {
      this.heatBar.fillColor =
        Math.floor(this.time.now / 90) % 2 === 0 ? COLORS.enemyBright : COLORS.metalLight;
    } else {
      this.heatBar.fillColor = heat > 0.7 ? COLORS.hotBright : COLORS.hot;
    }
  }
}
