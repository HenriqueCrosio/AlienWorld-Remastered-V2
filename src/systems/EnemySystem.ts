import Phaser from 'phaser';
import { Fx } from './Fx';
import { Som, type Laco } from '../som/Som';
import { COLORS, GAME_HEIGHT, GAME_WIDTH } from '../config';
import { pickVariant } from '../art';
import { PadroesDeTiro } from './PadroesDeTiro';
import { ELITES } from '../data/numerosElites';
import { vidaNaFase } from '../data/vidaInimigos';
import type { ComportamentoElite, CtxElite, GanchosElite } from '../entities/elites/tipos';
import { criarTexturasElites } from '../entities/elites/texturasProvisorias';
import { DRONE_MINERACAO } from '../entities/elites/DroneMineracao';
import { SENTINELA } from '../entities/elites/Sentinela';
import { CACADOR } from '../entities/elites/Cacador';
import { LARVA } from '../entities/elites/Larva';
import { MOSCA, PUPA } from '../entities/elites/Pupa';
import { TUBO } from '../entities/elites/Tubo';
import { SONDA_COMPORTAMENTO, TEXTURA_SONDA } from '../entities/sonda/Sonda';
import { foraDaTela } from './telaVisivel';

export type EnemyKind =
  | 'drone'
  | 'batedor'
  | 'canhoneira'
  | 'kamikaze'
  | 'cargueiro'
  | 'aranha'
  | 'aguaViva'
  // Os ELITES da frente B (spec 2026-10-05-frente-b-elites-design.md).
  | 'droneMineracao'
  | 'sentinela'
  // O da F3 (spec 2026-10-06-frente-b-fatia-f3-design.md, emenda de 07/10) — o único: o elite do casco saiu em 12/10.
  | 'cacador'
  // Os da F4 (spec 2026-10-12-frente-b-fatia-f4-design.md): a Larva Mecânica e o Tubo Pulsante…
  | 'larva'
  | 'tubo'
  // …e os MIÚDOS da Larva: a pupa que ela põe e a mosca que nasce dela.
  | 'pupa'
  | 'mosca'
  // the F2 (in place of the dart) and the F3: spec 2026-11-20-bloco-f-sonda
  | 'sonda';

interface EnemyDef {
  texture: string;
  /** Animação de voo, se houver. */
  anim?: string;
  hp: number;
  speed: number;
  /** Amplitude da senóide, em px. 0 = voa reto. */
  wave: number;
  /** Segundos entre tiros. 0 = não atira. */
  fireRate: number;
  score: number;
  scale: number;
  tint: number;
  /**
   * Aceleração (px/s²) na direção do jogador. 0 = não persegue.
   * É o que faz o kamikaze CAÇAR em vez de atravessar a tela.
   */
  homing: number;
  /** Cospe este inimigo a cada `spawnRate` segundos. O cargueiro é uma fábrica com casco. */
  spawns?: EnemyKind;
  spawnRate: number;
  /**
   * TRAVESSIA VERTICAL: em vez de atravessar da direita para a esquerda, o bicho entra por uma
   * borda horizontal e sai pela oposta — está DE PASSAGEM, cruzando a rota do jogador.
   *
   * Quando ligada, `speed` passa a ser a velocidade VERTICAL e `wave` a gingada HORIZONTAL (o
   * contrário do padrão). Ver `spawn` e o culling em `update`.
   */
  travessia?: 'vertical';
  /** O ELITE (frente B): a máquina de estados que assume o voo e o tiro (ver `entities/elites`). */
  elite?: ComportamentoElite;
  /**
   * MIÚDO: dirigido por um `ComportamentoElite`, mas NÃO é um elite — a pupa e a mosca da Larva (F4). Não atenua o
   * primeiro plano (`temElite`).
   */
  miudo?: boolean;
}

/**
 * CADA INIMIGO TEM A SUA SILHUETA.
 *
 * Antes eram dois sprites para cinco inimigos: o batedor era o drone com outra cor, o kamikaze
 * também, e o cargueiro era a canhoneira ampliada em 1.9×. Em teoria isso era economia elegante
 * (o tint já dizia que o comportamento era outro). **Na prática, não dizia.**
 *
 * Num shmup o jogador não LÊ a tela, ele reconhece formas na periferia enquanto olha para o que
 * está atirando nele. Cor é o segundo canal, não o primeiro — e um kamikaze que MERGULHA em cima
 * de você e um drone que atravessa a tela em linha reta pedem reações opostas. Se os dois têm o
 * mesmo contorno, a decisão só existe depois de o jogador ter comparado as cores, e nesse tempo
 * o kamikaze já bateu.
 *
 * Agora a FORMA é o primeiro canal, e ela anuncia o verbo:
 *
 *   drone       casco de inseto, reto      → atravessa. Ignore, ou limpe.
 *   batedor     asas em flecha, magro      → rápido, em senóide.
 *   kamikaze    ESPETO na proa             → vem em cima de você. Atire NELE.
 *   canhoneira  casco pesado, canhão       → para e mira. Saia da linha.
 *   cargueiro   barriga com HANGAR aberto  → não atira: PARE. Prioridade de alvo.
 *
 * A cor continua reforçando (o kamikaze é quente, o cargueiro é escuro) — só não trabalha mais
 * sozinha.
 */
const DEFS: Record<EnemyKind, EnemyDef> = {
  drone: { texture: 'enemyDrone', anim: 'drone-fly', hp: 2, speed: 70, wave: 0, fireRate: 0, score: 25, scale: 1, tint: 0xffffff, homing: 0, spawnRate: 0 },

  // BATEDOR: sprite PRÓPRIO (asas em flecha). O tint fica só como reforço — a silhueta já
  // separa ele do drone antes de a cor ser lida.
  batedor: { texture: 'enemyScout', anim: 'scout-fly', hp: 2, speed: 95, wave: 28, fireRate: 0, score: 40, scale: 0.85, tint: 0xffc8dc, homing: 0, spawnRate: 0 },

  // O tint puxa o casco para o ROXO da facção. A arte nova da canhoneira veio vermelho-tijolo,
  // e contra o azul-escuro da F1 ela saltava como a única peça quente da tela — o jogador lia
  // "coisa importante" numa nave que é tropa comum. Multiplicar por um lilás rebaixa o
  // vermelho e levanta o azul sem apagar o desenho (é o mesmo recurso do cargueiro).
  canhoneira: { texture: 'enemyGunship', anim: 'gunship-fly', hp: 6, speed: 40, wave: 0, fireRate: 1.6, score: 100, scale: 1, tint: 0xbfa8f0, homing: 0, spawnRate: 0 },

  // KAMIKAZE: entra devagar e ACELERA em cima de você. Frágil de propósito — a resposta
  // certa é atirar nele, não fugir, e 2 de vida garante que a arma base dê conta.
  //
  // O sprite dele tem um ESPETO na proa. É a arma dele desenhada no casco: o jogador entende que
  // aquilo vem para bater antes de ele ter começado a acelerar. O tint quente foi ABRANDADO
  // (0xff8c1a → 0xffb066) porque a arte agora carrega a leitura — o laranja chapado apagava o
  // espeto, que é justamente a parte que informa.
  //
  // ARTE NOVA (2026-08-10), e ela vale nas TRÊS fases e dentro da luta da Capitânia — troca
  // global, na mesma chave. A escolha é de LEITURA: o kamikaze é o mesmo bicho em todo lugar, e
  // trocá-lo só na Fase 2 o transformaria em figurino em vez de procedência (a Capitânia é o
  // hangar dele, ver BossCapitania).
  //
  // O TINT foi de 0xffb066 para BRANCO porque o calor agora está PINTADO na arte (a crista
  // laranja), não multiplicado por cima. O laranja quente sobre uma arte CLARA não insinua: ele
  // pinta — apagaria o azul do casco e os olhos verdes, que é o que a peça tem de leitura.
  //
  // A ESCALA 0.85 sobre a tela 31x28 devolve EXATAMENTE o tamanho e a hitbox de antes
  // (25.5x17 em tela, hitbox 15.8x13.1 contra 15.6x13.2) — ver scripts/_moldurar.mjs. O
  // número não é estético, é o que mantém o balanceamento intocado.
  kamikaze: { texture: 'enemyKamikaze', anim: 'kamikaze-fly', hp: 2, speed: 45, wave: 0, fireRate: 0, score: 60, scale: 0.85, tint: 0xffffff, homing: 150, spawnRate: 0 },

  // CARGUEIRO: lento, gordo e cheio de vida. Não atira — o perigo dele é o que ele CUSPE.
  // Ignorá-lo enche a tela de drones; é a definição de prioridade de alvo (docs/GDD.md §6).
  //
  // Sprite PRÓPRIO, e com o hangar aberto na barriga — de onde os drones saem de verdade. Antes
  // era a canhoneira esticada a 1.9×, o que além de repetir a forma BORRAVA a grade de pixel
  // (escala fracionária em pixel art). Nativo a 60px, ele agora vai a 1.1× e a grade fica de pé.
  //
  // ARTE NOVA (2026-08-10), troca GLOBAL como a do kamikaze — e pela mesma razão: ele aparece em
  // STAGE_2/3/4 (nunca na Fase 1), sempre como o mesmo bicho.
  //
  // O TINT foi de 0xb9a8d8 para BRANCO. O lilás foi escolhido para a arte antiga, clara e lavada;
  // sobre um casco quase preto ele levanta o cinza e apaga a única coisa acesa do desenho, que é
  // a baia. Branco aqui significa "mostre a arte como ela foi pintada".
  //
  // O VERDE DA BAIA É DELIBERADO (decisão do Henrique, 2026-08-10). A baia cicla vermelho →
  // oliva → amarelo, e o oliva/verde é cor NOVA no vocabulário do jogo — que ensina magenta como
  // "isto te mata". É justamente por não ser a cor de perigo que ela serve: o hangar não é uma
  // arma, é uma boca. Não trocar por magenta "para ficar coerente" — a incoerência é o ponto.
  //
  // A ESCALA NÃO MUDOU, e isso não é sorte: a arte nova foi remoldurada para a MESMA tela 60x39
  // da antiga (`scripts/_moldurar.mjs`), então o comprimento em tela e a hitbox (39.6x23.6)
  // seguem idênticos. O desenho é mais BAIXO que o anterior (29px de arte contra 35), o que é
  // propriedade da arte, não do enquadramento.
  cargueiro: { texture: 'enemyCarrier', anim: 'carrier-fly', hp: 24, speed: 20, wave: 0, fireRate: 0, score: 300, scale: 1.1, tint: 0xffffff, homing: 0, spawns: 'drone', spawnRate: 1.5 },

  // A ARANHA — o MINI-BOSS do Ato 2 da Fase 3 (roteirizada: evento 'miniboss', uma por fase).
  // Um ANDADOR: entra pisando no casco do Leviatã (o y dela é cravado na linha do casco pelo
  // spawn), ESTACIONA no terço direito e cospe leques de 3 mirados. 50 HP (auditoria): grande
  // o bastante para pesar, curta o bastante para não roubar o clímax da serpente.
  // ⚠️ 30/11: 50 → 70 (spec 2026-11-30-aranha-arena §2.4; ele: *"como elite, está sendo obliterada em fração de
  // segundos"*, e a vida *"pode ser"*). Desde então ela é a ARENA do golfinho: o relógio da fase espera a morte dela
  // (`seguraEm` no `STAGE_3`), então a vida pode subir sem a mão fraca perder a mesa — só leva mais tempo. Medido com a
  // mão real na hora dela (~7/s): morre perto do fim do respiro (t72), depois do salto com o anel.
  aranha: { texture: 'aranha', anim: 'aranha-walk', hp: 70, speed: 30, wave: 0, fireRate: 2.6, score: 500, scale: 0.62, tint: 0xffffff, homing: 0, spawnRate: 0 },

  // A ÁGUA-VIVA (Fase 3, Ato 1). A única coisa LENTA da nebulosa.
  //
  // O Ato 1 era todo rápido — drone 70, batedor 95, kamikaze 45 com perseguição, mais asteroide,
  // mina e sensor. Não havia nada que FICASSE no quadro. Ela é isso: deriva a 28, atravessa em
  // ~14,3s (400px a partir de `GAME_WIDTH + 16`, não 384), e o azul aceso dela é a única coisa que
  // a névoa densa deixa ver de longe.
  //
  // ⚠️ NÃO ATIRA E NÃO PERSEGUE. Ela ATRAPALHA — é obstáculo vivo, não alvo. Isso é deliberado:
  // um projétil novo entraria no volume de tiro do Ato 1, e esse número está congelado até o
  // playtest.
  //
  // ⚠️ `hp 10` É O NÚMERO MAIS FRÁGIL DESTA PEÇA. A escala do jogo é 2 para drone/batedor/
  // kamikaze e 6 para a canhoneira; dez é 5× um drone, e é para ela não morrer de raspão. Se no
  // playtest ela virar pedágio em vez de estorvo, é este número que desce — não a velocidade,
  // que é a razão de ela existir.
  //
  // A arte é 25×42 (alta e estreita: o sino mais os tentáculos), então 0.6 devolve 15×25 em
  // tela, ao lado dos 26×24 do kamikaze. Tint BRANCO: ela já nasce acesa, e multiplicar cor por
  // cima apagaria justamente o brilho.
  // ⚠️ ELA ESTÁ DE PASSAGEM, E ISSO É O CONSERTO DO PRIMEIRO TESTE (2026-08-27). A primeira
  // versão derivava da direita para a esquerda subindo e descendo em senóide, e o Henrique
  // reprovou o MOVIMENTO ("elas sobem e descem verticalmente... quero que elas subam ou desçam e
  // SAIAM da tela também, como se estivessem de passagem"). Agora ela cruza a rota do jogador:
  // entra por baixo e sobe, ou entra de ponta-cabeça por cima e desce. Some pela borda oposta.
  //
  // Com `travessia: 'vertical'` os dois números TROCAM DE EIXO: `speed` é a subida/descida e
  // `wave` é a gingada lateral. 264px de travessia a 34px/s = ~7,8s no quadro — tempo de sobra
  // para atirar ou desviar, que é o que a mudança comprou.
  aguaViva: { texture: 'aguaViva', anim: 'aguaviva-drift', hp: 10, speed: 34, wave: 26, fireRate: 0, score: 120, scale: 0.6, tint: 0xffffff, homing: 0, spawnRate: 0, travessia: 'vertical' },
  // OS ELITES (frente B, spec 2026-10-05): a máquina de estados mora em `entities/elites`; `speed`/`fireRate` 0
  // porque quem anda e atira é ela.
  droneMineracao: { texture: 'eliteDrone', hp: ELITES.drone.hp, speed: 0, wave: 0, fireRate: 0, score: ELITES.drone.score, scale: 1, tint: 0xffffff, homing: 0, spawnRate: 0, elite: DRONE_MINERACAO },
  sentinela: { texture: 'eliteSentinelaRoda', hp: ELITES.sentinela.hp, speed: 0, wave: 0, fireRate: 0, score: ELITES.sentinela.score, scale: 1, tint: 0xffffff, homing: 0, spawnRate: 0, elite: SENTINELA },
  // A F3 (07/10): a LULA nasce escondida num posto — o `x`/`y` do roteiro não valem para ela (ver `Cacador.ts`).
  cacador: { texture: 'eliteCacador', hp: ELITES.cacador.hp, speed: 0, wave: 0, fireRate: 0, score: ELITES.cacador.score, scale: 1, tint: 0xffffff, homing: 0, spawnRate: 0, elite: CACADOR },
  // A F4: a LARVA MECÂNICA nasce dentro de um buraco, num posto — o `x`/`y` do roteiro não valem para ela (ver `Larva.ts`).
  larva: { texture: 'eliteLarvaAPoeAnim0', hp: ELITES.larva.hp, speed: 0, wave: 0, fireRate: 0, score: ELITES.larva.score, scale: 1, tint: 0xffffff, homing: 0, spawnRate: 0, elite: LARVA },
  // A F4: o TUBO PULSANTE vive preso à parede — o `y` do roteiro só escolhe qual (metade de cima = teto), e ele espera
  // fora da tela um lugar entre duas mesas (ver `Tubo.ts`).
  tubo: { texture: 'eliteTuboCPulsoAnim0', hp: ELITES.tubo.hp, speed: 0, wave: 0, fireRate: 0, score: ELITES.tubo.score, scale: 1, tint: 0xffffff, homing: 0, spawnRate: 0, elite: TUBO },
  // A F4: os MIÚDOS da Larva. Nascem pelo `ctx.nascer` (a pupa, da Larva; a mosca, da pupa) — e, por morarem neste
  // grupo, todas as cartas funcionam neles sem código novo (o míssil trava na pupa, o elétrico prende a mosca).
  pupa: { texture: 'elitePupaAnim0', hp: ELITES.pupa.hp, speed: 0, wave: 0, fireRate: 0, score: ELITES.pupa.score, scale: 1, tint: 0xffffff, homing: 0, spawnRate: 0, elite: PUPA, miudo: true },
  mosca: { texture: 'eliteMoscaAnim0', hp: ELITES.mosca.hp, speed: 0, wave: 0, fireRate: 0, score: ELITES.mosca.score, scale: 1, tint: 0xffffff, homing: 0, spawnRate: 0, elite: MOSCA, miudo: true },
  // THE SONDA (spec 2026-11-20-bloco-f-sonda-design.md): his art, dark in the F2 (in place of the dart), rust in the F3
  // (beside the batedores). A `miudo` with its own brain (`entities/sonda`): the path, one shot, the dodge.
  sonda: { texture: TEXTURA_SONDA.f2, hp: 2, speed: 0, wave: 0, fireRate: 0, score: 60, scale: 1, tint: 0xffffff, homing: 0, spawnRate: 0, elite: SONDA_COMPORTAMENTO, miudo: true },
};

/**
 * PELE POR FASE: canhoneira e batedor trocam de arte entre a Fase 1 (biomec roxo, sempre) e a
 * Fase 2 (facção do cinturão) — mesmo `EnemyKind`/comportamento, só a textura. Fonte única de
 * verdade para o comportamento (opção A do spec 2026-08-05): sem o PNG do cinturão, `spawn()`
 * cai de volta em `def.texture`/`def.anim` — a Fase 1 e uma Fase 2 sem arte nova continuam
 * IDÊNTICAS a hoje.
 *
 * `scale`, quando presente, SUBSTITUI `def.scale` só pra essa pele — o plano original previa
 * gerar a arte nova na MESMA caixa nativa da antiga (pra um `scale` só bastar), mas o batedor do
 * cinturão veio um dardo de verdade (115×34, bem mais alongado que os 27×26 de sempre); forçar a
 * mesma caixa esmagaria o desenho. O `scale` próprio recalibra o TAMANHO em tela pra ficar
 * parecido com o da Fase 1 (hitbox deriva do tamanho exibido, ver `spawn`) sem mexer em `DEFS`.
 *
 * `bullet` troca o PROJÉTIL junto com a pele, e não junto com o inimigo: a canhoneira da Fase 1
 * continua cuspindo o traço de sempre. Existe porque o traço (`bolt2`, 13×9 tingido de rosa)
 * SOME no fundo do cinturão — fundo pintado escuro, destroços, nebulosa —, e um tiro que não se
 * vê não é dificuldade, é injustiça. A bola é redonda e tem núcleo branco justamente para não
 * depender da cor para ser vista.
 *
 * `tint` idem, e pelo mesmo motivo que o chefão da Fase 1 precisou baixar o dele: os tints do
 * `DEFS` foram escolhidos para a arte BIOMEC, que é clara e lavada, e eles COLOREM em vez de
 * insinuar. Aplicados sobre a arte do cinturão — quase preta de propósito — o lilás da canhoneira
 * (0xbfa8f0) puxava o casco inteiro para cinza-malva e apagava a linha dark sci-fi. Branco aqui
 * significa "mostre a arte como ela foi pintada", não "sem tint".
 */
const STAGE_2_SKIN: Partial<
  Record<
    EnemyKind,
    {
      texture: string;
      anim: string;
      scale?: number;
      tint?: number;
      bullet?: { texture: string; scale: number; anim?: string };
    }
  >
> = {
  // (the batedor's DART skin left on 20/11: the sonda took its place in the F2 — the PNGs stay on disk)
  // 0.72 encolhe a arte (115×36, a caixa união do voo) até os 26px de ALTURA da canhoneira
  // biomec, não até os 45 de largura. A escolha é de balanceamento, não de enquadramento: o
  // jogador atira na HORIZONTAL, então quem decide "quão difícil é acertar" é o perfil VERTICAL
  // — a hitbox sai de `e.height * 0.55`. Encaixando pela largura a nave ficaria com 13px de
  // altura e metade da hitbox vertical de hoje, virando bem mais tanque sem ninguém ter pedido.
  // O preço desta escolha é o comprimento: 83px em tela contra 45 da Fase 1.
  canhoneira: {
    texture: 'enemyGunshipCinturao',
    anim: 'gunship-cinturao-fly',
    scale: 0.72,
    tint: 0xffffff,
    // A bola em ~14px de diâmetro em tela, contra os 10×7 do traço que ela substitui. Maior de
    // propósito: o que se ganha aqui é LEITURA, e ela é o motivo do troco. Sem tint — a arte já
    // nasce magenta, que é a cor que o jogo ensina como "tiro que me mata" (ver `fireAt`).
    //
    // 0.8 e não o 0.5 de antes porque a ARTE mudou (2026-08-09), não o desejo: a bola nova tem
    // corpo de 18px contra os 29 da anterior, então o mesmo 0.5 a entregaria com METADE do
    // tamanho calibrado. O número muda para o tamanho em tela ficar o mesmo.
    bullet: { texture: 'bulletOrb', scale: 0.8, anim: 'bullet-orb-pulse' },
  },
};

export class EnemySystem {
  readonly enemies: Phaser.Physics.Arcade.Group;
  readonly enemyBullets: Phaser.Physics.Arcade.Group;

  /**
   * Flash de boca dos atiradores COMUNS (canhoneira/drone) — a versão menor do tratamento da
   * Capitânia. UM emissor para o SISTEMA inteiro, criado aqui (armadilha nº 5: nunca um por
   * tiro), na família magenta do inimigo. SEM trail, de propósito: o rastro é assinatura de
   * chefão, e um tiro comum que arrasta cauda rouba essa leitura.
   */
  private readonly muzzleFlash: Phaser.GameObjects.Particles.ParticleEmitter;

  /** Os padrões de tiro (mirado/leque/anel) sobre a piscina acima — os elites e a aranha atiram por aqui. */
  readonly tiros: PadroesDeTiro;

  /** As portas dos elites para fora (a rocha do drone, a explosão inimiga) — a cena liga em `ligarElites`. */
  private ganchos: GanchosElite = {
    criarRocha: () => null,
    explodir: () => {},
    vao: () => ({ teto: 10, chao: GAME_HEIGHT - 10 }),
    parede: {
      mundoDe: (x) => x,
      telaDe: (x) => x,
      superficie: (_x, teto) => (teto ? 10 : GAME_HEIGHT - 10),
      faixa: () => '',
      mesas: () => ({ timer: 0, rate: 0, vel: 0 }),
    },
    lugaresDeBuraco: () => [],
    soltarEsporo: () => {},
  };
  /** Quantos de cada tipo já nasceram nesta cena — a `ordem` de cada um (as variações da F4 alternam por ela). */
  private readonly nascidos = new Map<EnemyKind, number>();
  /** A nave, guardada no `update` — o `iniciar` de um elite nasce no `spawn`, que não a recebe. */
  private alvo: Phaser.Physics.Arcade.Sprite | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    /** A FASE atual (`GameScene.stage.id`) — só usada para a pele por fase (ver `STAGE_2_SKIN`). */
    private readonly stageId: number,
    /** Só para o ESTALO da água-viva (ver `update`). O resto dos efeitos é da GameScene. */
    private readonly fx: Fx,
  ) {
    this.enemies = scene.physics.add.group({ allowGravity: false });
    this.enemyBullets = scene.physics.add.group({
      defaultKey: 'bolt2',
      // 128, não 64: a fúria do NÚCLEO (leque de 5 + mirado a cada 1.1s + paredes + 2 drones)
      // somada aos estilhaços de uma mina sensora acordada estourava o teto — e o tiro
      // descartado em silêncio é uma luta mais fácil do que a desenhada.
      maxSize: 128,
      allowGravity: false,
      // Depth 1 (07/10): a TINTA da lula (0,5) fica por cima dos inimigos e POR BAIXO de todo tiro (spec F3 §2.3).
      createCallback: (o) => (o as Phaser.Physics.Arcade.Sprite).setDepth(1),
    });

    // O rosa claro é o mesmo do flash de dano do jogador (0xff7aa8) — a família de cor já
    // existe no jogo (é a mesma dupla do tracerFlash da Capitânia, só que mais contida).
    this.muzzleFlash = scene.add
      .particles(0, 0, 'spark', {
        lifespan: 130,
        speed: { min: 20, max: 80 },
        scale: { start: 1.4, end: 0 },
        tint: [0xff7aa8, COLORS.enemyBright],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(40);
    this.tiros = new PadroesDeTiro(this.enemyBullets, this.muzzleFlash);
    criarTexturasElites(scene);
  }

  /** Há um ELITE vivo em cena? (a cena atenua o primeiro plano enquanto houver — `Parallax.setForegroundElite`) */
  temElite(): boolean {
    return this.enemies.getChildren().some((o) => {
      const e = o as Phaser.Physics.Arcade.Sprite;
      const def = DEFS[e.getData('kind') as EnemyKind];
      return e.active && def?.elite !== undefined && !def.miudo && e.x < GAME_WIDTH + 40;
    });
  }

  /** A cena liga as portas dos elites (a rocha do drone, a explosão inimiga) — ver `GanchosElite`. */
  ligarElites(g: GanchosElite): void {
    this.ganchos = g;
  }

  private ctxElite(alvo: Phaser.Physics.Arcade.Sprite): CtxElite {
    return { scene: this.scene, alvo, tiros: this.tiros, ganchos: this.ganchos, nascer: (kind, x, y) => this.spawn(kind, y, x), fase: this.stageId };
  }

  /** Este inimigo está INTOCÁVEL agora? (a lula escondida) — `GameScene.ferirInimigo`. */
  intocavel(e: Phaser.Physics.Arcade.Sprite): boolean {
    // 04/12: what is not on the screen is not hit — nor by the cards, nor by the bomb (`telaVisivel.ts`)
    if (e.body && foraDaTela(e.body as Phaser.Physics.Arcade.Body)) return true;
    const def = DEFS[e.getData('kind') as EnemyKind];
    return def?.elite?.intocavel?.(e) ?? false;
  }

  /** O RABO do Leviatã chegou (F3): cada elite vivo decide (a lula some de vez — spec F3 §2.2). */
  aoRabo(): void {
    const alvo = this.alvo;
    for (const obj of [...this.enemies.getChildren()]) {
      const e = obj as Phaser.Physics.Arcade.Sprite;
      if (!e.active) continue;
      const def = DEFS[e.getData('kind') as EnemyKind];
      def?.elite?.aoRabo?.(e, this.ctxElite(alvo ?? e));
    }
  }

  /** `x` só é passado quando um inimigo PARE outro (o cargueiro cospe drones de dentro de si). */
  spawn(kind: EnemyKind, y: number, x = GAME_WIDTH + 16): Phaser.Physics.Arcade.Sprite {
    const def = DEFS[kind];

    // A aranha ANDA — o y dela não é do roteiro, é da FÍSICA: os pés na linha do casco
    // (a banda `casco` do Parallax tem o topo em ~190; o centro dela assenta em cima).
    if (kind === 'aranha') y = 170;

    // ⚠️ A TRAVESSIA VERTICAL IGNORA O `y` DO ROTEIRO, e tem que ignorar: aqui o roteiro não
    // escolhe ALTURA, escolhe QUANDO. Quem entra por uma borda horizontal nasce NA borda.
    //
    // O sorteio de sentido é meio a meio, e o que desce entra DE PONTA-CABEÇA — pedido literal do
    // Henrique. Uma água-viva mergulhando com o sino para baixo é a mesma criatura noutro rumo;
    // sem o `flipY` ela pareceria um segundo bicho com a mesma arte.
    const sobe = DEFS[kind].travessia === 'vertical' ? Math.random() < 0.5 : false;
    if (DEFS[kind].travessia === 'vertical') {
      y = sobe ? GAME_HEIGHT + 24 : -24;
      // Nasce à DIREITA do meio da tela: com a deriva lateral ela ainda cruza boa parte do
      // quadro antes de sair, em vez de raspar a borda e sumir.
      x = Phaser.Math.Between(Math.round(GAME_WIDTH * 0.45), GAME_WIDTH + 40);
    }

    // A PELE POR FASE (canhoneira/batedor): na Fase 2, tenta a textura do cinturão primeiro;
    // sem o PNG (guarda de textura), cai na arte biomec de sempre — ver STAGE_2_SKIN.
    const skin = this.stageId === 2 ? STAGE_2_SKIN[kind] : undefined;
    const hasSkin = skin !== undefined && this.scene.textures.exists(skin.texture);
    const baseTexture = hasSkin ? skin!.texture : def.texture;
    const baseAnim = hasSkin ? skin!.anim : def.anim;
    // A pele pode trazer a própria escala (ver STAGE_2_SKIN) — a arte do cinturão nem sempre
    // nasce na mesma caixa nativa da biomec, e forçar o `def.scale` de sempre distorceria o
    // tamanho em tela.
    const scale = hasSkin && skin!.scale !== undefined ? skin!.scale : def.scale;
    // E o próprio tint: os do `DEFS` foram escolhidos para a arte biomec (clara) e COLOREM a arte
    // do cinturão (quase preta) em vez de insinuar — ver STAGE_2_SKIN.
    const tint = hasSkin && skin!.tint !== undefined ? skin!.tint : def.tint;

    const texture = pickVariant(this.scene, baseTexture);
    const e = this.enemies.create(x, y, texture) as Phaser.Physics.Arcade.Sprite;

    // A animação só existe para a variante BASE. Tocá-la numa variante trocaria a textura
    // pelos quadros da base — e a variedade que acabamos de ganhar iria embora.
    if (texture === baseTexture && baseAnim && this.scene.anims.exists(baseAnim)) {
      e.play(baseAnim);
    }

    if (def.travessia === 'vertical') {
      // ⚠️ SÓ A VERTICAL É FÍSICA. A horizontal (deriva + gingada) é escrita à mão no `update`,
      // porque a gingada ESCREVE `x` — e escrever x todo frame apagaria uma velocityX. É o
      // espelho exato do que o resto do róster faz: lá a física é a horizontal e a senóide
      // escreve `y`. Os dois eixos trocaram de papel, e a regra é a mesma.
      e.setVelocityY(sobe ? -def.speed : def.speed);
      e.setFlipY(!sobe);
      e.setData('sobe', sobe);
      e.setData('baseX', x);
    } else {
      e.setVelocityX(-def.speed);
    }
    e.setScale(scale);
    e.setTint(tint);

    // Todos os sprites são gerados apontando para a DIREITA. O inimigo vem na sua direção,
    // então normalmente é só espelhar.
    //
    // O PERSEGUIDOR é a exceção: ele aponta para onde VOA, e isso se faz girando o sprite.
    // Girar um sprite já espelhado inverte duas vezes — o nariz do kamikaze apontaria para
    // trás justamente enquanto ele mergulha em cima do jogador.
    e.setFlipX(def.homing === 0);

    if (def.homing > 0) {
      // Teto de velocidade: sem ele a aceleração integra para sempre e o kamikaze vira um
      // projétil impossível de acompanhar depois de duas voltas na tela.
      (e.body as Phaser.Physics.Arcade.Body).setMaxVelocity(190, 190);
    }

    // Hitbox derivada da textura, não fixa: a arte real (32/48px) entra sem recalibrar,
    // e um sprite com muito espaço transparente em volta não vira uma hitbox inflada.
    e.body!.setSize(e.width * 0.6, e.height * 0.55);

    e.setData('kind', kind);
    // 28/11 — THE LIFE LADDER (`data/vidaInimigos.ts`): the batedor and the sonda climb phase by phase; the rest keep
    // `def.hp`.
    const hp = vidaNaFase(kind, this.stageId, def.hp);
    e.setData('hp', hp);
    // A vida cheia: os DESTROÇOS (26/10) medem os limiares das lascas por ela.
    e.setData('hpMax', hp);
    e.setData('score', def.score);
    // Guardado para restaurar depois do flash branco de dano.
    // O tint DA PELE, não o do DEFS: é este valor que o flash branco de dano restaura ao
    // terminar (ver `damage`), e restaurar o do DEFS repintaria a arte do cinturão no 1º tiro.
    e.setData('tint', tint);
    e.setData('baseY', y);
    // Os ESTADOS das cartas (queimando, eletrificado): o slot é reciclado, e um inimigo que morreu queimando há menos de
    // 2s faria o próximo nascer em chamas.
    e.setData('queimaAte', 0);
    e.setData('eletrificadoAte', 0);
    e.setData('eletricoImuneAte', 0);
    e.setData('anelDesde', 0);
    e.setData('anelAte', 0);
    e.setData('tranco', 0);
    e.setData('trancoPronto', 0);
    e.setData('t', Phaser.Math.FloatBetween(0, Math.PI * 2));
    // Espera antes do PRIMEIRO tiro: uma canhoneira não dispara no frame em que aparece.
    e.setData('cooldown', Phaser.Math.FloatBetween(1.2, 2.0));
    e.setData('charging', 0);
    // Espera antes de cuspir o primeiro drone: um cargueiro não pare no frame em que entra.
    e.setData('spawnCd', def.spawnRate > 0 ? def.spawnRate : 0);

    // ⚠️ O PULSO ELÉTRICO É CÓDIGO, E ISSO NÃO É PREGUIÇA — É A LIÇÃO DA HÉLICE.
    //
    // "Acende e apaga" cabe numa frase de geometria, e nesta mesma fatia o v3 do PixelLab leu
    // "bater para cima e para baixo" como GIRAR: a animação do rabo do Leviatã voltou com a
    // nadadeira rodando em torno do próprio eixo e foi descartada inteira. Pedir "pulsa com
    // eletricidade" aos quadros devolveria uma hélice azul. Aos quadros foi o que código não faz
    // (o sino deformando, os tentáculos arrastando); o brilho fica aqui.
    //
    // ⚠️ GLOW E NÃO TINT. O tint é do flash branco de dano, que restaura o valor guardado em
    // `setData('tint')` — um pulso escrevendo tint todo frame comeria o flash, e o jogador
    // deixaria de ver que acertou.
    //
    // `preFX` é nulo no renderer Canvas. A guarda mantém o contrato de sempre: sem o recurso, a
    // cena continua — só sem brilho.
    // ⚠️ BRILHO PARA DENTRO (`innerStrength`), NUNCA PARA FORA. O `outerStrength` desenha o halo
    // ALÉM da silhueta — e a quad do sprite é a arte recortada justa (25×42, o `install-anim`
    // corta pela caixa união). O halo vaza para fora da quad e é ceifado nela: o que aparece na
    // tela é um RETÂNGULO azul aceso em volta do bicho, não um brilho. Foi assim na primeira
    // versão, e quem entregou foi a captura ampliada — no tamanho do jogo passava por "brilho".
    //
    // O brilho interno vive dentro do alfa da forma, então não tem como virar caixa. E é a
    // leitura certa de todo modo: a criatura ACENDE, não a moldura dela.
    // ⚠️ O ESTALO É SEPARADO DO GLOW, E NÃO É DUPLICAÇÃO. O glow é ESTADO — a criatura está
    // carregada, e isso se vê o tempo todo. O estalo é EVENTO — ela DESCARREGA, e é isso que o
    // Henrique pediu depois do 3º teste ("algo que pareça que ela dá choque"). Um bicho que só
    // brilha lê como lâmpada; o que ensina o jogador a não encostar é o arco.
    //
    // O primeiro sai cedo (0,3–1,1s): a criatura tem ~7,8s de tela, e um estalo que só aparece
    // depois de metade da travessia chega tarde para mudar a decisão de quem vai passar por ela.
    if (kind === 'aguaViva') e.setData('estalo', Phaser.Math.FloatBetween(0.3, 1.1));
    // the kamikaze's lock sounds ONCE, when it enters the screen (the pool reuses the sprite: reset here)
    e.setData('travou', false);

    if (kind === 'aguaViva' && e.preFX) {
      const glow = e.preFX.addGlow(0x35b6ea, 0, 0, false, 0.1, 10);
      const pulso = this.scene.tweens.add({
        targets: glow,
        innerStrength: 2.2,
        duration: 900,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      // ⚠️ O PULSO MORRE COM O BICHO, E ISSO NÃO É ZELO — É UM VAZAMENTO MEDIDO. O alvo do tween
      // é o CONTROLADOR do glow, não o sprite: o Phaser leva o `preFX` junto no `destroy()` do
      // dono, mas nada avisa o `TweenManager`, e um `repeat: -1` sem dono continua tocando até a
      // cena fechar. Medido em `_f3/probe-tween-agua-viva.mjs`: as duas ondas soltam 7 bichos, e
      // em t=34,6 — nenhuma água-viva viva em tela — havia exatamente 7 tweens ainda tocando
      // contra a linha de base 0.
      //
      // ⚠️ E O GANCHO É O `destroy` DO DONO, NUNCA O CULLING, porque são DOIS caminhos de morte
      // em arquivos diferentes: o tiro do jogador (`GameScene.matarInimigo`) e a saída por cima
      // ou por baixo (`update`). É a mesma razão de a sombra do prop de casco pendurar a limpeza
      // aqui — quem sabe que morreu é o morto.
      e.once('destroy', () => pulso.remove());
    }

    // A ORDEM de nascimento do tipo (0, 1, 2…): as variações de arte da F4 alternam por ela (`varianteDe`).
    const ordem = this.nascidos.get(kind) ?? 0;
    this.nascidos.set(kind, ordem + 1);
    e.setData('ordem', ordem);

    // O ELITE monta o próprio estado (e o drone, a rocha dele). Antes do 1º `update` não há nave guardada — o
    // `iniciar` não mira ninguém, então o próprio sprite serve de alvo nesse instante.
    if (def.elite) def.elite.iniciar(e, this.ctxElite(this.alvo ?? e));
    return e;
  }

  /**
   * O ELETRIFICADO (carta Elétrico, spec do catálogo §4.1b): congela movimento E tiro por `ms`. Chamado de novo
   * enquanto travado, só ESTENDE — a velocidade guardada é a de antes do 1º choque, não o zero do travamento.
   */
  travar(e: Phaser.Physics.Arcade.Sprite, ms: number): void {
    const agora = this.scene.time.now;
    const ate = (e.getData('travadoAte') as number | undefined) ?? 0;
    const body = e.body as Phaser.Physics.Arcade.Body;
    if (ate <= agora) e.setData('velAntes', { x: body.velocity.x, y: body.velocity.y });
    e.setData('travadoAte', Math.max(ate, agora + ms));
    body.setVelocity(0, 0);
    body.setAcceleration(0, 0);
  }

  /**
   * O TRANCO (carta Tiro Pesado, 04/10 — ele: *"o eletrificado pausa o movimento e o tiro pesado dá uma jogada para
   * trás"*): soma `dx` px ao recuo pendente, que o `update` gasta em ~0,15s (rápido no começo, assentando no fim — um
   * tranco, não um teleporte). Mexe na POSIÇÃO, não na velocidade: o roteiro de cada inimigo reescreve a velocidade,
   * e o recuo sumiria no quadro seguinte. Vale também travado (o eletrificado leva o tranco parado).
   */
  empurrar(e: Phaser.Physics.Arcade.Sprite, dx: number): void {
    e.setData('tranco', ((e.getData('tranco') as number | undefined) ?? 0) + dx);
    // (30/11: quando — a aranha volta ao lugar dela só depois que o tranco solta; ver `updateAranha`)
    e.setData('empurradaEm', this.scene.time.now);
  }

  /**
   * O golpe que veio de (deX, deY) é BLOQUEADO? (o escudo da Sentinela, spec frente B §2.2). Quem fere inimigo
   * pergunta aqui antes — `GameScene.ferirInimigo`, o caminho único do tiro, da bomba e das cartas.
   */
  bloqueia(e: Phaser.Physics.Arcade.Sprite, deX: number, deY: number, dano: number): boolean {
    const def = DEFS[e.getData('kind') as EnemyKind];
    return def?.elite?.bloqueia?.(e, deX, deY, dano) ?? false;
  }

  /** THE SWARM (block SOUND, sheet 4): ONE buzz loop for all the flies, its level following how many are alive. */
  private enxame: Laco | null = null;
  private moscasVivas = -1;

  private somDoEnxame(): void {
    let n = 0;
    for (const obj of this.enemies.getChildren()) {
      const e = obj as Phaser.Physics.Arcade.Sprite;
      if (e.active && e.getData('kind') === 'mosca') n++;
    }
    if (n === this.moscasVivas) return;
    this.moscasVivas = n;
    if (n === 0) {
      this.enxame?.parar(500);
      this.enxame = null;
      return;
    }
    // one fly is already heard (0.45); six fill it (1)
    const nivel = Math.min(1, 0.45 + 0.11 * (n - 1));
    if (!this.enxame) {
      this.enxame = Som.laco('mosca.zumbido', 0);
    }
    this.enxame?.volume(nivel, 300);
  }

  update(dt: number, target: Phaser.Physics.Arcade.Sprite): void {
    this.alvo = target;
    this.somDoEnxame();
    // SNAPSHOT do grupo. `getChildren()` devolve o array vivo: o cargueiro ACRESCENTA a ele
    // (cospe drones) e o culling REMOVE dele, os dois no meio da iteração. Percorrer o array
    // vivo enquanto ele muda de tamanho pula elementos — um inimigo perderia um frame de update
    // por causa do vizinho que morreu.
    for (const obj of [...this.enemies.getChildren()]) {
      const e = obj as Phaser.Physics.Arcade.Sprite;
      if (!e.active) continue;

      const def = DEFS[e.getData('kind') as EnemyKind];

      // O TRANCO (ver `empurrar`): ~95% do recuo em 0,15s. A água-viva escreve o X a partir do `baseX` — ele recua
      // junto, senão a senóide a puxaria de volta no quadro seguinte.
      const tranco = (e.getData('tranco') as number | undefined) ?? 0;
      if (tranco) {
        const passo = Math.abs(tranco) < 0.5 ? tranco : tranco * (1 - Math.exp(-20 * dt));
        e.x += passo;
        if (def.travessia === 'vertical') e.setData('baseX', (e.getData('baseX') as number) + passo);
        e.setData('tranco', tranco - passo);
      }

      // O que anda COM A PAREDE anda sempre — até travado (ver `ComportamentoElite.noChao`). Ele pode sair da tela ali.
      def.elite?.noChao?.(e, dt, this.ctxElite(target));
      if (!e.active) continue;

      // TRAVADO (eletrificado): nada anda, nada atira, nenhum relógio de tiro corre — o `continue` pula tudo abaixo.
      // Ao destravar, volta a velocidade de antes (a do roteiro, ou a da deriva vertical da água-viva).
      const travadoAte = e.getData('travadoAte') as number | undefined;
      if (travadoAte) {
        const body = e.body as Phaser.Physics.Arcade.Body;
        if (this.scene.time.now < travadoAte) {
          body.setVelocity(0, 0);
          body.setAcceleration(0, 0);
          continue;
        }
        e.setData('travadoAte', 0);
        const v = e.getData('velAntes') as { x: number; y: number } | undefined;
        if (v) body.setVelocity(v.x, v.y);
      }

      // O ELITE assume tudo (voo, tiro): nada do róster comum roda nele. O culling é largo nas quatro bordas — a
      // sentinela sai rolando, o drone persegue para trás da nave.
      if (def.elite) {
        def.elite.atualizar(e, dt, this.ctxElite(target));
        if (e.active && (e.x < -60 || e.x > GAME_WIDTH + 90 || e.y < -60 || e.y > GAME_HEIGHT + 60)) e.destroy();
        continue;
      }

      if (def.travessia === 'vertical') {
        // OS EIXOS TROCADOS: a física cuida da subida/descida, e aqui se escreve o X — a deriva
        // lateral do mundo mais a gingada da criatura. `baseX` guarda a deriva sozinha, para a
        // senóide não se acumular sobre si mesma a cada frame.
        const t = (e.getData('t') as number) + dt * 2;
        e.setData('t', t);
        const baseX = (e.getData('baseX') as number) - 16 * dt;
        e.setData('baseX', baseX);
        e.x = baseX + Math.sin(t) * def.wave;

        // O ESTALO: um arco atravessando o sino, de tempos em tempos. Ver `Fx.estalo`.
        //
        // ⚠️ INTERVALO SORTEADO A CADA DISPARO, não fixo. Um período constante lê como
        // pisca-pisca (o defeito que o pulso do glow já evita sendo lento); irregular lê como
        // descarga. E o raio do arco sai do `displayWidth` REAL, não de um número: a criatura
        // entra em duas escalas de sprite e um raio fixo estouraria a silhueta da menor.
        const estalo = (e.getData('estalo') as number) - dt;
        if (estalo <= 0) {
          this.fx.estalo(e.x, e.y, e.displayWidth * 0.42);
          Som.tocar('aguaviva.estalo', { x: e.x });
          e.setData('estalo', Phaser.Math.FloatBetween(1.1, 2.3));
        } else {
          e.setData('estalo', estalo);
        }
      } else if (def.wave > 0) {
        const t = (e.getData('t') as number) + dt * 3;
        e.setData('t', t);
        e.y = (e.getData('baseY') as number) + Math.sin(t) * def.wave;
      }

      if (def.homing > 0) this.updateChaser(e, def, target);
      // the LOCK: the kamikaze enters the screen and marks you (block SOUND, sheet 3)
      if (def.homing > 0 && !e.getData('travou') && e.x < GAME_WIDTH - 4) {
        e.setData('travou', true);
        Som.tocar('kamikaze.travar', { x: e.x });
      }
      if (def.fireRate > 0) this.updateGunner(e, def, dt, target);
      if (def.spawns) this.updateCarrier(e, def, dt);

      if (e.getData('kind') === 'aranha') this.updateAranha(e, dt, target);

      // O perseguidor passa RETO pelo jogador e volta — culpa da inércia, e é o que o torna
      // legível. Se ele fosse morto ao cruzar a borda esquerda, um kamikaze que errou sumiria
      // no meio da curva de volta. Ele só morre bem longe da tela.
      const limite = def.homing > 0 ? -120 : -24;
      if (e.x < limite) e.destroy();

      // ⚠️ QUEM ATRAVESSA NA VERTICAL PRECISA DE CULLING VERTICAL. O culling do róster só olha a
      // borda ESQUERDA — nada mais sai por cima ou por baixo. Sem isto a água-viva sairia da tela
      // e continuaria viva descendo para sempre, contada por toda sonda e por todo overlap.
      if (def.travessia === 'vertical' && (e.y < -48 || e.y > GAME_HEIGHT + 48)) e.destroy();
    }

    this.cullBullets();
  }

  /**
   * KAMIKAZE: acelera na direção do jogador, todo frame.
   *
   * Por ACELERAÇÃO, não por velocidade direta. Apontar a velocidade para o alvo faria um
   * inimigo grudado nele, impossível de despistar e chato de matar; acelerar dá INÉRCIA —
   * ele mergulha, erra, faz a curva e volta. É a inércia que transforma perseguição em padrão.
   */
  private updateChaser(
    e: Phaser.Physics.Arcade.Sprite,
    def: EnemyDef,
    target: Phaser.Physics.Arcade.Sprite,
  ): void {
    const body = e.body as Phaser.Physics.Arcade.Body;

    const angle = Phaser.Math.Angle.Between(e.x, e.y, target.x, target.y);
    body.setAcceleration(Math.cos(angle) * def.homing, Math.sin(angle) * def.homing);

    // O nariz aponta para onde ele VOA (não para o alvo): é o vetor de velocidade que o
    // jogador precisa ler para saber se ainda dá tempo de sair da frente.
    const rumo = Math.atan2(body.velocity.y, body.velocity.x);
    e.setRotation(rumo);

    // E VOANDO PARA A ESQUERDA ELE FICA DE PÉ. O sprite é desenhado apontando para a direita;
    // girá-lo além de 90° o entrega de ponta-cabeça — dorso embaixo, barriga em cima. Como ele
    // passa a maior parte do voo indo para a esquerda (é a direção do jogador), esse era o
    // estado NORMAL dele, não a exceção.
    //
    // O defeito é antigo e estava escondido: a arte anterior era um bloco mecânico simétrico,
    // que invertido continua parecendo o mesmo bloco. A arte de 2026-08-10 tem crista dorsal e
    // barriga, e denunciou.
    //
    // `setFlipY` sobre o sprite JÁ GIRADO espelha no eixo local: composto com a rotação de ~180°
    // ele desfaz a inversão vertical e mantém o rumo. Não é o mesmo que trocar a rotação — o
    // nariz continua apontando para onde a velocidade aponta, que é a informação que o jogador lê.
    e.setFlipY(Math.abs(rumo) > Math.PI / 2);
  }

  /** CARGUEIRO: cospe drones enquanto estiver na tela. Fora dela, seria um spawn invisível. */
  private updateCarrier(e: Phaser.Physics.Arcade.Sprite, def: EnemyDef, dt: number): void {
    if (e.x > GAME_WIDTH) return;

    const cd = (e.getData('spawnCd') as number) - dt;

    if (cd > 0) {
      e.setData('spawnCd', cd);
      return;
    }

    e.setData('spawnCd', def.spawnRate);
    // Nasce NO HANGAR — a boca acesa na BARRIGA do cargueiro, que agora existe na arte. Antes o
    // drone saía do meio do casco (±8px do centro), e parecia atravessar o metal; sair por baixo,
    // de onde a luz vaza, é a diferença entre um inimigo LARGADO e um inimigo teletransportado.
    //
    // A FAIXA É MEDIDA NA ARTE, não escolhida a olho: com a arte de 2026-08-10 a baia acesa fica
    // em +5.5 a +10.5 do centro (localizada por SATURAÇÃO — o casco e as espinhas dorsais são
    // neutros, só a baia tem cor). O intervalo anterior, +4 a +14, passava 3px ABAIXO dela, e
    // um em cada quatro ou cinco drones brotava debaixo do casco em vez de dentro do hangar.
    //
    // ⚠️ Este número vale para ESTA arte. Trocar o sprite do cargueiro obriga a re-medir a baia
    // (`scripts/_probe-cargueiro.mjs` mede a faixa e onde os drones de fato apareceram).
    this.spawn(def.spawns!, e.y + Phaser.Math.Between(5, 11), e.x - 6);
    Som.tocar('cargueiro.largar', { x: e.x });
  }

  /**
   * A canhoneira PISCA antes de atirar — mesmo princípio da torre de solo.
   *
   * O problema nunca foi o tiro ser mirado: foi ele ser INVISÍVEL. Mira sem aviso não dá
   * ao jogador nada a que reagir. Com o telégrafo, o tiro mirado vira uma pergunta
   * ("sai da linha agora") em vez de um imposto.
   */
  private updateGunner(
    e: Phaser.Physics.Arcade.Sprite,
    def: EnemyDef,
    dt: number,
    target: Phaser.Physics.Arcade.Sprite,
  ): void {
    const charging = e.getData('charging') as number;

    if (charging > 0) {
      const left = charging - dt;
      e.setData('charging', left);
      // setTint, NÃO setTintFill — ver TerrainSystem: tintFill apaga a arte e o inimigo vira
      // um retângulo branco.
      e.setTint(Math.floor(left * 30) % 2 === 0 ? 0xffd0d0 : 0xff6060);

      if (left <= 0) {
        e.setTint(e.getData('tint') as number);
        this.fireAt(e, target);
      }
      return;
    }

    const cd = (e.getData('cooldown') as number) - dt;

    if (cd <= 0) {
      e.setData('cooldown', def.fireRate);
      e.setData('charging', EnemySystem.TELEGRAPH);
      // the warning lasts the blink (0.45 s): the player READS it and leaves the line (block SOUND, sheet 3)
      Som.tocar('inimigo.aviso', { x: e.x });
    } else {
      e.setData('cooldown', cd);
    }
  }

  private static readonly TELEGRAPH = 0.45;

  /** A linha do casco onde a aranha pisa (os pés dela; ver spawn). */
  private static readonly ARANHA_Y = 170;
  /** Onde ela estaciona ao chegar (o terço direito); depois, o lugar dela passa a ser onde ela pousou. */
  private static readonly ARANHA_POSTO_X = 306;
  /** Quanto tempo sem tranco até ela voltar ao lugar (o Tiro Pesado empurra no máx. a cada 0,25 s). */
  private static readonly ARANHA_VOLTA_MS = 600;
  /** Daqui para a direita ela volta já, contra o tranco: o corpo dela (~75 px) fica inteiro na tela (384). */
  private static readonly ARANHA_X_MAX = 340;
  /**
   * A volta ao posto (do pouso ou do tranco), px/s: mais rápida que a entrada (30) — do pouso mais fundo (x 150) ao posto
   * são ~2,7 s, antes do próximo salto (6–8 s); a 30 ela passaria ~5 s colada na nave. As pernas andam na mesma proporção.
   */
  private static readonly ARANHA_VOLTA_VEL = 58;

  private static andarAranha(e: Phaser.Physics.Arcade.Sprite, sentido: 1 | -1): void {
    e.setVelocityX(sentido * EnemySystem.ARANHA_VOLTA_VEL);
    e.anims.timeScale = EnemySystem.ARANHA_VOLTA_VEL / DEFS.aranha.speed;
  }

  private static pararAranha(e: Phaser.Physics.Arcade.Sprite): void {
    e.setVelocityX(0);
    e.anims.timeScale = 1;
  }

  /**
   * A ARANHA: anda, estaciona, atira — e PULA (pedido do Henrique: um combo que justifique o
   * corpo dela). O ciclo: entra andando → estaciona no terço direito → leques de 3 (o gunner
   * comum cuida disso) → a cada ~7s, TELEGRAFA (agacha piscando 0.5s), SALTA num arco na
   * direção do jogador (anim 'aranha-jump') e ATERRISSA com um anel radial de 6 tiros + shake.
   * O pulo é a resposta dela a quem acampa na esquerda achando que ela é um canhão fixo.
   */
  private updateAranha(
    e: Phaser.Physics.Arcade.Sprite,
    dt: number,
    target: Phaser.Physics.Arcade.Sprite,
  ): void {
    const body = e.body as Phaser.Physics.Arcade.Body;
    const estado = (e.getData('aranhaEstado') as string) ?? 'chao';

    if (estado === 'chao') {
      // Estaciona ao chegar no terço direito (um mini-boss que atravessa e some seria uma
      // canhoneira gorda; parada, ela nega o lado direito — prioridade de alvo, GDD §6).
      //
      // ⚠️ O LUGAR DELA (30/11, spec 2026-11-30-aranha-arena §2.2; ele: *"faça com que ela se movimente para o lugar
      // dela, além de manter o comportamento atual"*): o POSTO DA CHEGADA (x ≤ 306). O tranco do Tiro Pesado continua
      // empurrando a POSIÇÃO dela (`EnemySystem.empurrar`); empurrada para a direita do posto, ela volta andando quando o
      // tranco solta. Antes ela ficava onde o tranco a largasse, e com o relógio da fase preso na arena dela uma mão com
      // Tiro Pesado podia empurrá-la para fora da tela: inacertável, e a fase parada.
      // ⚠️ E DEPOIS DO SALTO ELA VOLTA AO POSTO (30/11 (2), ele: *"ela está indo muito para frente, deixando o jogador um
      // pouco encurralado no canto esquerdo"*): até ali ela ficava onde pousou (x 150–300), e com a vida 70 e a fase
      // esperando, dois saltos a deixavam parada a ~80 px da nave. O salto segue mirando quem acampa na esquerda; agora é
      // um bote, não uma mudança de lugar.
      const posto = e.getData('aranhaPosto') as number | undefined;
      // (parada já é estacionada — uma aranha posta parada por uma sonda, como antes, quando o salto pedia só `vx 0`)
      if (posto === undefined) {
        if (body.velocity.x === 0 || (e.x <= EnemySystem.ARANHA_POSTO_X && body.velocity.x < 0)) {
          e.setVelocityX(0);
          e.setData('aranhaPosto', e.x);
        }
      } else if (e.x < posto - 1) {
        // (o pouso ficou à esquerda do posto: ela volta de costas, de olho na nave)
        EnemySystem.andarAranha(e, 1);
      } else if (e.x > posto + 1) {
        // O empurrão corre como sempre (ela é jogada para trás a cada tranco); ela volta quando o tranco SOLTA — ou já,
        // perto da borda, contra o empurrão: nunca sai da tela.
        const solta = this.scene.time.now - ((e.getData('empurradaEm') as number | undefined) ?? -Infinity) > EnemySystem.ARANHA_VOLTA_MS;
        if (solta || e.x > EnemySystem.ARANHA_X_MAX) EnemySystem.andarAranha(e, -1);
        else if (body.velocity.x < 0) EnemySystem.pararAranha(e);
      } else if (body.velocity.x !== 0) {
        EnemySystem.pararAranha(e);
      }

      const cd = ((e.getData('puloCd') as number) ?? 6) - dt;
      e.setData('puloCd', cd);
      // (30/11: a volta ao lugar não atrasa o salto — antes ele esperava ela estar parada; agora ela para e avisa)
      if (cd <= 0 && posto !== undefined) {
        EnemySystem.pararAranha(e);
        e.setData('aranhaEstado', 'telegrafo');
        e.setData('aranhaT', 0.5);
        Som.tocar('aranha.aviso', { x: e.x });
      }
      return;
    }

    if (estado === 'telegrafo') {
      const t = (e.getData('aranhaT') as number) - dt;
      e.setData('aranhaT', t);
      e.setTint(Math.floor(t * 20) % 2 === 0 ? 0xffd0d0 : 0xff6060);
      if (t <= 0) {
        e.setTint(e.getData('tint') as number);
        e.setData('aranhaEstado', 'ar');
        // O salto MIRA o lado do jogador, mas com teto de alcance — pular para fora da tela
        // (ou para cima do rodapé esquerdo, encurralando) não é ataque, é sumiço.
        const alvoX = Phaser.Math.Clamp(target.x + 40, 150, 300);
        const vx = (alvoX - e.x) / 1.1; // ~1.1s de voo
        e.setVelocity(vx, -190);
        body.setAccelerationY(360); // a "gravidade" do salto — só existe no ar
        if (this.scene.anims.exists('aranha-jump')) e.play('aranha-jump');
        Som.tocar('aranha.salto', { x: e.x });
      }
      return;
    }

    // No AR: cai de volta na linha do casco e ATERRISSA.
    if (e.y >= EnemySystem.ARANHA_Y && body.velocity.y > 0) {
      e.setY(EnemySystem.ARANHA_Y);
      e.setVelocity(0, 0);
      body.setAccelerationY(0);
      e.setData('aranhaEstado', 'chao');
      // (o posto NÃO muda no pouso: ela volta para ele — ver o lugar dela, acima)
      e.setData('puloCd', Phaser.Math.FloatBetween(6, 8));
      if (this.scene.anims.exists('aranha-walk')) e.play('aranha-walk');

      // O ANEL da aterrissagem: 6 tiros radiais. É o novo combo — o pulo não é fuga, é área.
      // A MESMA munição de cobre do leque dela (ver `municaoAranha`). O anel de aterrissagem é o
      // segundo caminho de tiro da aranha, e os dois têm que cuspir a MESMA coisa — foi um par de
      // caminhos com a mesma cópia de linhas que já fez a água-viva morrer em fogo por uma porta e
      // em choque pela outra. O clarão sai nos PÉS (o padrão o daria no centro do anel).
      this.tiros.anel(e.x, e.y - 6, 6, 105, Math.PI / 12, (b) => EnemySystem.municaoAranha(b), false);
      this.muzzleFlash.explode(8, e.x, e.y + 16);
      this.scene.cameras.main.shake(110, 0.005);
      Som.tocar('aranha.pouso', { x: e.x });
    }
  }

  /**
   * A MUNIÇÃO DA ARANHA DO CASCO — um lugar só, porque ela atira por DOIS caminhos.
   *
   * O leque de 3 (`fireAt`) e o anel de 6 da aterrissagem (`updateAranha`) são código separado,
   * e duas cópias das mesmas quatro linhas foi exatamente como a água-viva chegou a morrer em
   * fogo por uma porta e em choque pela outra. Aqui é um método estático para que trocar o tiro
   * dela seja impossível de fazer pela metade.
   *
   * ⚠️ `shotAranha` NASCE EM 13×9, o mesmo quadro do `bolt2` que ela usava — então a hitbox do
   * slot (que o `release` devolve a partir do quadro do `bolt2`) continua exata e o
   * balanceamento não se move. Ver `BootScene.makeShotsChefes`.
   *
   * ⚠️ `clearTint()` E BLEND NORMAL. A arte já nasce na cor certa; tingir por cima só a
   * escureceria, e o aditivo estouraria a ogiva branca e comeria a borda escura que a separa do
   * casco — que é metade do motivo de ela ser visível (a lição da bola da Fase 2).
   */
  private static municaoAranha(b: Phaser.Physics.Arcade.Sprite): void {
    b.setTexture('shotAranha').setScale(0.8).clearTint();
    b.setBlendMode(Phaser.BlendModes.NORMAL);
  }

  /**
   * Tiro MIRADO: pune quem fica parado, que é a função da canhoneira.
   * A ARANHA cospe um LEQUE de 3 (±13°) — mini-boss cobra área, não linha.
   */
  private fireAt(e: Phaser.Physics.Arcade.Sprite, target: Phaser.Physics.Arcade.Sprite): void {
    const centro = Phaser.Math.Angle.Between(e.x, e.y, target.x, target.y);

    // A MUNIÇÃO da pele por fase (ver STAGE_2_SKIN). Mesma guarda de textura do resto: sem o
    // PNG, cai no traço de sempre e nada quebra. Só a Fase 2 tem pele — a aranha da Fase 3, que
    // também passa por aqui, nunca entra nesta condição.
    const skin = this.stageId === 2 ? STAGE_2_SKIN[e.getData('kind') as EnemyKind] : undefined;
    const municao =
      skin?.bullet && this.scene.textures.exists(skin.bullet.texture) ? skin.bullet : undefined;
    const angulos =
      e.getData('kind') === 'aranha'
        ? [centro - Phaser.Math.DegToRad(13), centro, centro + Phaser.Math.DegToRad(13)]
        : [centro];

    for (const angle of angulos) {
      const b = this.enemyBullets.get(e.x, e.y) as Phaser.Physics.Arcade.Sprite | null;
      if (!b) {
        if (import.meta.env.DEV) console.warn('[inimigos] pool cheio, tiro descartado');
        return;
      }

      b.setActive(true).setVisible(true);
      b.body!.enable = true;

      if (municao) {
        // A BOLA da pele do cinturão (Fase 2). Sem tint e sem blend aditivo: a arte já vem
        // magenta com núcleo branco, e somar luz por cima só estoura o núcleo e come a borda
        // escura que a separa do fundo — a borda é metade do motivo de ela ser visível.
        PadroesDeTiro.vestirBola(b);
        // E ela PULSA. Mesma guarda do resto: sem a animação registrada, fica o estático (que é
        // o quadro 0 — mesma caixa união, então não salta ao começar). `release()` já para a
        // animação ao reciclar o slot, senão o próximo tiro a herdar a vaga sairia pulsando.
        // A hitbox do slot é a do `bolt2` até alguém trocá-la (o pool é compartilhado, ver
        // `release`). Uma bola redonda com a caixa de um traço acerta pelo canto vazio — então
        // aqui ela é um CÍRCULO, como o cometa da Torre (mesma razão, ver `release`).
        //
        // Os números saem de MEDIÇÃO, não de gosto: a bola ocupa 18×18 de um canvas 20×24 (o
        // resto é a fagulha do quadro 3, que não fere), e o centro dela cai em (10, 12). Raio
        // 6.25 dá 10px de diâmetro em tela na escala 0.8 — que é exatamente a caixa que a arte
        // ANTERIOR tinha (10.2×9.8) e que o balanceamento da Fase 2 já foi jogado em cima.
        // Manter o `0.7` do canvas aqui teria inflado a caixa vertical em 37% de graça: o canvas
        // novo é mais alto, e a fagulha teria virado hitbox.
      } else if (e.getData('kind') === 'aranha') {
        // A ARANHA TEM MUNIÇÃO PRÓPRIA (2026-08-29). Ver `municaoAranha` e `makeShotsChefes`.
        EnemySystem.municaoAranha(b);
      } else {
        // Mesmo sprite do jogador, tingido de MAGENTA. A cor é o que separa "meu tiro" de
        // "tiro que me mata" — a forma não precisa mudar, e assim não custa geração nenhuma.
        b.setTexture('bolt2').setScale(0.8).setTint(0xff3a78);
        // Leve GLOW aditivo: energia, não palito rosa chapado. Só o blend — sem trail e sem
        // escala anisotrópica, que são o figurino do traçante da Capitânia. O release() abaixo
        // devolve o blend NORMAL ao reciclar o slot.
        b.setBlendMode(Phaser.BlendModes.ADD);
      }
      // Origem: usada para a carência contra o relevo (ver GameScene).
      b.setData('ox', e.x);
      b.setData('oy', e.y);

      b.setVelocity(Math.cos(angle) * 110, Math.sin(angle) * 110);
      b.setRotation(angle);
    }

    // Pequeno clarão na BOCA, na cor do dono: o disparo vira um evento legível — o telégrafo
    // piscou, e AQUI está a prova de que o tiro saiu (e de onde).
    this.muzzleFlash.explode(3, e.x, e.y);
    // ONE sound per volley: the spider's fan of 3 plays as one heavier shot (block SOUND, sheet 3)
    Som.tocar(e.getData('kind') === 'aranha' ? 'aranha.tiro' : 'inimigo.tiro', { x: e.x });
  }

  /**
   * Quantos deste tipo estão vivos.
   *
   * Existe para o chefão: uma Capitânia que larga interceptadores a cada ciclo, sem teto,
   * satura a tela em um minuto — e aí o jogador não morre pela luta, morre pelo acúmulo.
   */
  countOf(kind: EnemyKind): number {
    return this.enemies.getChildren().filter((e) => {
      const s = e as Phaser.Physics.Arcade.Sprite;
      return s.active && s.getData('kind') === kind;
    }).length;
  }

  release(b: Phaser.Physics.Arcade.Sprite): void {
    b.setActive(false).setVisible(false);
    b.body!.enable = false;
    b.setVelocity(0, 0);
    // O pool é compartilhado (drones, torres, chefão). Parar a animação evita que um tiro
    // de drone reaproveite o slot e continue tocando a chama do chefão.
    b.anims.stop();
    // E o GIRO: a cápsula de flak da Capitânia roda no ar (setAngularVelocity). Sem zerar aqui,
    // o próximo projétil a herdar este slot sai do cano RODOPIANDO — um traçante que gira não
    // aponta para onde vai, e apontar para onde vai é a única informação que ele carrega.
    const body = b.body as Phaser.Physics.Arcade.Body;
    body.setAngularVelocity(0);

    // E o CORPO: o cometa da Torre usa um círculo (só a bola fere, não a cauda), o míssil da
    // torre de solo e o traçante da Capitânia usam retângulos próprios. Devolve o retângulo
    // padrão do pool (o quadro do `bolt2`, como o slot nasce) — senão um tiro de drone herda a
    // hitbox de quem usou o slot antes.
    const frame = this.scene.textures.getFrame('bolt2');
    body.setSize(frame.realWidth, frame.realHeight, false);
    body.setOffset(0, 0);

    // E o RESTO do figurino: o blend aditivo do traçante e as marcas de trilha. Sem apagar,
    // um tiro comum sairia brilhando — e os emissores de trilha (Capitânia/Terrain) seguiriam
    // um slot reciclado.
    b.setBlendMode(Phaser.BlendModes.NORMAL);
    b.setData('tracer', false);
    // A marca do estilhaço do flak da Capitânia (a vida dele, `BossCapitania.detonate`): sem apagar, o tempo de um
    // estilhaço antigo apagaria o projétil novo que herdou o slot.
    b.setData('estilhaco', 0);
    b.setData('missile', false);
    b.setData('rastroCasco', false);
    // E o ATIRADOR: sem apagar, o slot reciclado continuaria imune ao prop que disparou o tiro
    // ANTERIOR — um projétil que atravessa uma torre por herança de vaga. Ver
    // `TerrainSystem.fireAt` e `GameScene.enemyBulletHitCover`.
    b.setData('atirador', null);
    // the sonda's orb pops when the player's shot hits it (spec 2026-11-20 §7): a recycled slot is solid again
    b.setData('destrutivel', false);
    // the Tower's comet wounds by its BODY (the ball's circle), never by its drawing (the tail): a recycled slot goes back
    // to the drawing (27/11 — `colisaoPeloDesenho.tocaNave`)
    b.setData('feresoCorpo', false);
  }

  private cullBullets(): void {
    for (const obj of this.enemyBullets.getChildren()) {
      const b = obj as Phaser.Physics.Arcade.Sprite;
      if (!b.active) continue;
      if (b.x < -8 || b.x > GAME_WIDTH + 8 || b.y < -8 || b.y > GAME_HEIGHT + 8) this.release(b);
    }
  }
}
