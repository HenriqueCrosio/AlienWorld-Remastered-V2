import Phaser from 'phaser';
import { claraoDe } from '../systems/clarao/Clarao';
import { CLARAO } from '../systems/clarao/claraoRegras';
import { BARRA_CHEFAO_Y, COLORS, GAME_WIDTH } from '../config';
import type { Fx } from '../systems/Fx';
import { Som, type Laco } from '../som/Som';
import type { VozDoChefe } from '../som/regrasPresenca';
import type { Ima } from '../flight/repulsao';
import { explosaoDaQueda, montarPlumas, type Plumas } from '../f1/chefeF1';

/**
 * O que a GameScene precisa saber de um chefão — e nada mais.
 *
 * A cena não conhece a Torre nem a Capitânia: ela conhece ISTO. Acrescentar o chefão de uma
 * fase nova não pode obrigar a mexer na cena que os executa (o mesmo princípio do
 * FlightController: a abstração é o que deixa a campanha crescer sem `if (fase === 2)`).
 */
export interface StageBoss {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  readonly isDead: boolean;
  /**
   * As HITBOXES vivas do chefão, quando ele tem mais de uma (a serpente da Fase 3: cabeças).
   *
   * Ausente = o chefão é o `sprite` (Torre, Capitânia — nada muda para eles). Presente, a
   * GameScene liga um overlap POR alvo e o teleguiado do jogador mira NELES, não no corpo.
   * A lista é VIVA: o chefão a atualiza quando uma parte morre — a cena a lê a cada uso.
   */
  readonly targets?: Phaser.Physics.Arcade.Sprite[];
  /**
   * A ARMA DO JOGADOR TRAVADA pela luta (o predador da Fase 4, B3): a pausa dramática do surgimento
   * pede que ele OLHE — a nave voa, o gatilho não faz nada. É trava de CENA, não o calor da arma: o
   * painel não mostra superaquecimento. Ausente = nunca trava.
   */
  readonly armaTravada?: boolean;
  /**
   * A FRAÇÃO DA VELOCIDADE DO MUNDO que o chefão deixa (0–1; ausente = 1). A Serpente da Fase 3 (28/10, S1) freia o
   * casco até parar com o rombo dela no posto — ela sai do próprio Leviatã, e um chão rolando embaixo não deixava.
   */
  readonly mundo?: number;
  /**
   * UM MOMENTO CALMO DA LUTA (08/11, o cenário do casco — a batalha ao fundo só passa nele). Só LEITURA: nada da luta
   * muda. Ausente = nunca calmo (nenhuma passagem).
   */
  readonly momentoCalmo?: boolean;
  /**
   * Quanto a cena espera, depois do estouro final, antes da vitória (no vácuo). O predador da Fase 4 deixa o
   * CORPO estendido no chão e pede tempo para ele ser visto (17/09: *"ele sumiu e depois a cutscene abriu"*).
   * Ausente = 1400ms.
   */
  readonly pausaFinalMs?: number;
  /** THE BOSS IS THERE (02/12, `som/regrasPresenca.ts`): who is speaking now, or `null` with nobody to speak (dead, inside a scene). */
  readonly voz?: VozDoChefe | null;
  /**
   * A MORTE ENCENADA (a enguia da Serpente, 08/11): o chefão toca a própria morte (presa no rombo, a cabeça se desfaz, o
   * resto afunda) e, quando ela acaba, isto vira verdadeiro — a cena chama `killBoss`, que então pula a cadeia de
   * explosões e o estouro final e só fecha. Ausente = a morte de sempre (o `damage` que devolve true).
   */
  readonly morteAcabou?: boolean;
  /** 05/12: the breach she died in outlives her — the way down into the Leviathan (`fx/descidaRombo.ts`): its middle, the crest, and its lip (no longer the boss's to destroy) */
  soltarRombo?(): { x: number; crista: number; labio: Phaser.GameObjects.Image | null };
  /**
   * O que o chefão põe na arena que FERE POR CONTATO mas NÃO é alvo — a serra do guardião da Fase 4.
   * A cena liga um `overlap` com a nave e mais nada: ninguém registra as balas do jogador contra este
   * grupo, e é justamente isso que faz a bala ATRAVESSAR a serra. Ausente = o chefão não põe nada.
   */
  readonly perigos?: Phaser.Physics.Arcade.Group;
  /**
   * O que fere POR MEDIÇÃO, sem corpo e sem empurrão (a Serpente da Fase 3, 02/11: o raio e a geleia de fogo): a cena
   * chama a cada quadro com a caixa da nave — a mesma lei da parede do duto e do teto da caverna (`moldura.morde`).
   * Ausente = nada fere assim.
   */
  morde?(esq: number, dir: number, topo: number, base: number): boolean;
  /**
   * O CORPO INTEIRO LEVA DANO (a Serpente da Fase 3, 03/11 — ele: *"basta acertar o corpo e as cabeças vão caindo
   * conforme a vida desce"*): onde a caixa de um tiro do jogador cai no DESENHO dela — `cabeca` (a que vai cair, vale
   * `valeAlvo`) e `corpo` ferem, `casco` (o lábio do rombo na frente das roscas) absorve, `null` passa. Presente, o
   * `sprite` deixa de ser só cobertura dos `targets`. Ausente = o corpo dos chefões de partes absorve (o Núcleo).
   */
  acertoNoCorpo?(x0: number, y0: number, x1: number, y1: number): 'cabeca' | 'corpo' | 'casco' | null;
  /**
   * 25/11, THE THIRST (the Beast, spec 2026-11-24 §4.1): `true` = the boss DRANK this player shot (no damage, no card
   * effect; the scene releases it). Asked before every hit on the boss and, each frame, for every live shot.
   */
  beber?(bala: Phaser.Physics.Arcade.Sprite): boolean;
  /**
   * 25/11 (the Beast — him: *"os tiros estão pegando no ar"*): the narrow phase of every touch on `sprite` — `true` when
   * the world box falls on the DRAWN pixels. The scene asks it as the overlap's process callback, for the ship and for
   * the player's shots (`nave` = the box is the ship's: a boss may spare it, e.g. the Beast travelling between anchors).
   * Absent = the arcade box is the whole truth.
   */
  tocaDesenho?(x0: number, y0: number, x1: number, y1: number, nave?: boolean): boolean;
  /**
   * 25/11, THE HEART STOPS (the Beast, spec §4.4): `true` while everything that flies is frozen — the scene freezes the
   * player's shots too and piles the new ones in front of the ship. `limparCampo` = the bomb in the freeze: her field goes.
   */
  congelado?(): boolean;
  limparCampo?(): void;
  /**
   * 03/12, THE SLOW MOTION REACHES THE SHIP'S FIRE (the Beast's slow wall — him: *"é possível fazer com que os tiros da nave, suas cartas, bomba fiquem em
   * slowmotion tambem?"*): the speed (1 = normal) of everything the ship fires — the shots, the cards, the bombs, their blasts and their sounds. The ship
   * itself flies as always: the corridor was made for it. Absent = 1.
   */
  ritmoDoTiro?(): number;
  /** 25/11: `true` while the boss's DARK is on (the Beast's phase 3): the scene lifts the player's shots over it. */
  escuro?(): boolean;
  /** 06/12: the edges' field in this fight, when it is not the stage's (`flight/repulsao.ts`; the Beast's is looser). Absent = the stage's. */
  readonly ima?: Ima;
  /** quanto vale o acerto nos `targets` e na `cabeca` desenhada (a que vai cair: mais, não o dobro); ausente = 1 */
  readonly valeAlvo?: number;
  /**
   * OS DESTROÇOS (26–27/10): quem diz isto perde pedaços do casco nos limiares da vida. `quem` é a linha de `CHEFOES`
   * (o material; se a morte vira a ruptura nos próprios pixels ou fica a aprovada). `vida` (0–1) é a do corpo que
   * apanha agora. `forma` muda quando a arte vira outra (a serpente perdeu a cabeça; o guardião virou o predador): as
   * cicatrizes da arte velha saem com ela. `mira` é onde as mordidas caem (a cabeça viva da serpente; uma lista =
   * em rodízio, a Torre); ausente = o lado da nave. `zona` (27/10) é onde as MARCAS dos tiros podem cair: a cabeça viva
   * da serpente, cuja hitbox (33 px de raio) pega a bala na frente dela, em cima do toco da cabeça morta.
   */
  readonly destrocos?: {
    quem: string;
    vida: number;
    forma?: number | string;
    mira?: { x: number; y: number } | { x: number; y: number }[];
    zona?: { x: number; y: number; r: number };
  };
  /**
   * The DAMAGE CEILING's name (`tetoDeDano.ts`), when it is not `destrocos.quem` — 30/11: the Serpent answers
   * 'serpente' the whole fight, the eel too (she has no `destrocos`). Absent = `destrocos.quem`.
   */
  readonly quemTeto?: string;
  /**
   * DEV (spec 2026-11-24-besta-refeita §7 — key 7, `?fase=`, key 8): the phase the fight is in now, by the names of
   * `src/dev/fasesDev.ts` ('torre1', 'besta2'…). Absent = the boss has no phases for the dev keys.
   */
  readonly devFaseAtual?: string;
  /**
   * DEV (spec 2026-11-26-medicao-das-lutas §3): the attack running now, by the boss's own words ('furia', 'olhos'…), for
   * the fight recorder's blows. Absent = the phase stands for it.
   */
  readonly devAtaque?: string;
  /**
   * DEV (the piloto robot, spec 2026-11-26-medicao-das-lutas §4.2): the space the boss's CURRENT WARNING promises to hit
   * soon — what a player who knows the fight reads (the Beast's gallop lane during the charge, the slash's height from
   * the crouch, the Guardian's lunge, a serpent's strike line). Screen boxes. Absent = the boss warns nothing ahead.
   */
  devAvisos?(nave: { x: number; y: number }): { l: number; r: number; t: number; b: number }[];
  /**
   * 26/11 (his "A" — the Beast, the measurement's first finding): `true` = this player shot is on the row of the boss's
   * LIT weak point and goes through the drawn body in front of it to reach it (the body covers only off that row).
   * Absent = the drawn body covers everything it touches.
   */
  naLinhaDoAlvo?(bala: Phaser.Physics.Arcade.Sprite): boolean;
  /**
   * DEV: to the START of the next phase, through the boss's own transition, with the current phase's lock counted as
   * met. Returns the new phase's name, or null when there is no next one or the boss can't jump now (entering, a
   * transition running) — `IrParaFase` asks again next frame.
   */
  devProximaFase?(): string | null;
  update(dt: number, target: Phaser.Physics.Arcade.Sprite): void;
  /**
   * @param onde por onde o tiro entrou, quando a cena sabe: `corpo` é o corpo desenhado (a Serpente, 03/11 — ela não
   *   pisca no corpo: com o corpo inteiro levando dano, o clarão de cada tiro virava um pisca-pisca a luta toda).
   * @returns true se este dano matou o chefão.
   */
  damage(amount: number, onde?: 'alvo' | 'corpo'): boolean;
  destroy(): void;
}

/**
 * Torre de Defesa da Colônia — chefão da Fase 1.
 *
 * A luta espelha o arco da FASE (GDD §7, "A Decolagem"): o espaço fecha e depois abre.
 *
 *   FASE 1 — POUSADA (>50% vida): a cidadela está no chão. Só o leque lento de 5. É a fase de
 *            ENSINAR a ler um padrão, sem punir.
 *   DECOLAGEM (na virada de 50%): a cidadela EXPLODE em cadeia, se arranca do chão e SOBE nos
 *            propulsores. Imune durante a transição, como a Serpente e o Núcleo
 *            (BossNucleo.trocarParaCoracao).
 *   FASE 2 — NO AR (≤50%): pairando, leque rápido de 7 + rajada mirada + a salva de mísseis.
 *
 * Os mísseis só existem na fase aérea — são a ESCALADA da fúria, não um perigo desde o início.
 * E a salva TOMA O COMPASSO do leque (partitura, como a Capitânia): quando ela carrega, o leque
 * cala. Somados, os dois padrões entupiam a tela; alternados, cada um tem seu tempo de leitura.
 */
export class Boss implements StageBoss {
  readonly sprite: Phaser.Physics.Arcade.Sprite;

  private hp: number;
  private readonly maxHp: number;
  private cooldown = 2;
  private t = 0;
  private entering = true;
  private dead = false;
  /** Já decolou? `false` = fase pousada; `true` = fase aérea. A DECOLAGEM fica no meio. */
  private airborne = false;
  /** Imune e sem atacar enquanto a animação de decolagem toca. */
  private takingOff = false;
  /** As plumas dos propulsores (bloco G): nascem com a arte do ar, fortes na decolagem, respirando no voo. */
  private plumas: Plumas | null = null;
  /** The thrusters' loop while she flies (block SOUND, sheet 5a). */
  private somMotor: Laco | null = null;
  /** > 0 = o leque está CALADO (a salva de mísseis tomou o compasso). */
  private fanMute = 0;

  private readonly barBg: Phaser.GameObjects.Rectangle;
  private readonly bar: Phaser.GameObjects.Rectangle;
  /** UM emissor, reaproveitado. Criar um por tiro vaza memória. */
  private readonly muzzleFx: Phaser.GameObjects.Particles.ParticleEmitter;
  /** Faíscas de CARGA dos tubos de míssil — sugam para dentro, o oposto do clarão de disparo. */
  private readonly chargeFx: Phaser.GameObjects.Particles.ParticleEmitter;

  /** Contagem para a próxima salva de mísseis, independente do leque. Semeada no construtor. */
  private missileCooldown: number;
  /** > 0 enquanto os tubos CARREGAM (o telégrafo). Ao zerar, a salva sai. */
  private missileCharge = 0;

  /**
   * Tint de REPOUSO, e não `clearTint()` espalhado pelo código.
   *
   * A fúria esquenta o casco de forma PERMANENTE (ver `damage`): se o flash branco de dano
   * terminasse em `clearTint()`, cada tiro levado apagaria a marca da segunda fase — a torre
   * voltaria à cor da primeira e o jogador perderia o único sinal de que o padrão mudou.
   */
  private baseTint = 0xffffff;

  /**
   * A FORTALEZA é grande demais para entrar por inteiro: o PNG tem 197×193 numa tela de
   * 384×216. A 0.75 ela vira 148×145 — bem mais alta que a torre antiga (97×125), o salto de
   * presença que a fatia pedia, ainda sobrando céu acima e espaço de voo à esquerda.
   *
   * Reduzir o PNG no disco seria pior: reamostrar pixel art em 0.75 apaga a grade. Escalar no
   * render deixa o Phaser amostrar por vizinho-mais-próximo, e a arte sobrevive.
   */
  private static readonly SCALE = 0.75;

  /**
   * As DUAS alturas de repouso, MEDIDAS nos PNGs (`scripts/_medir-boss.mjs`) — a base do
   * conteúdo está a 71.6px do centro escalado na forma pousada e a 68.6px na aérea (as duas
   * artes têm silhuetas diferentes embaixo: pedra × bocais de propulsor), então NÃO dá para usar
   * um número só:
   *   POUSADA: centro em 134 crava a base em ~206, a linha do solo (`GROUND_Y`). Plantada.
   *   NO AR:   centro em 111 põe a ponta das chamas em ~180 — 26px de vão sobre o chão: é ele
   *            que a decolagem promete.
   */
  private static readonly BASE_Y_GROUND = 134;
  private static readonly BASE_Y_AIR = 111;
  /** Meia-largura da fortaleza (73px do centro escalado): `STATION_X = 306` deixa ~5px à direita. */
  private static readonly STATION_X = 306;
  private static readonly ENTRY_SPEED = 45;

  /** Duração da subida. Cabe a decolagem inteira (875ms) + o resto do voo já na forma aérea. */
  private static readonly TAKEOFF_MS = 1300;

  /**
   * Quando a arte troca de pousada para aérea, dentro da subida.
   *
   * Exatamente no FIM da animação de decolagem: 7 quadros a 8fps = 875ms, e 875/1300 ≈ 0.67.
   *
   * A animação mostra SÓ a base explodindo, e isso é escolha do Henrique, não corte por falta:
   * a decolagem gerada continua depois disso com a torre se soltando, mas a torre que ela
   * desenha ali não é a dos grandes propulsores — deixá-la correr mostraria uma terceira forma
   * que não existe no jogo. Então a base explode, e é DAÍ que sai a forma aérea, debaixo do
   * estouro grande. Os 425ms restantes da subida já são a fortaleza nova voando.
   */
  private static readonly SWAP_AT = Boss.TAKEOFF_MS * 0.67;

  /**
   * Amplitude do bailado vertical — só na fase AÉREA (pousada não bobeia).
   *
   * Eram 26px numa torre de 125px. Numa fortaleza de 148px o mesmo número vira TERREMOTO: sobe
   * e desce um sexto da própria altura. 8px lê como sustentação por propulsor — a massa aparece
   * na lentidão, não no percurso.
   */
  private static readonly BOB = 8;

  /**
   * Boca do canhão, em px a partir do CENTRO do sprite JÁ ESCALADO — e IGUAL nas duas artes: o
   * `create_object_state` só trocou a base (pedra → propulsores), o cano de gatling ficou no
   * mesmo lugar. Remedida nos dois PNGs da torre remodelada (`scripts/_medir-boss.mjs`): a ponta
   * do cano começa em x=15, linhas 18..26, num quadro 197×193 de centro (98.5, 96.5) — logo
   * (−83.5, −74.5) em px de arte, ×SCALE. As duas formas deram o mesmo, então uma constante serve.
   *
   * Toda a arte da luta compartilha UMA caixa de recorte (`scripts/install-boss-fight.mjs`): as
   * trocas de textura (pousada ↔ decolagem ↔ ar) não podem deslocar a fortaleza, e o clarão do
   * disparo + os estilhaços da decolagem alargam a caixa — recortar cada forma em separado
   * moveria o centro. É por isso que MUDAR A LISTA DE QUADROS do install OBRIGA a remedir estes
   * números: a caixa é a união de todos eles.
   */
  private static readonly MUZZLE_X = -63;
  private static readonly MUZZLE_Y = -56;

  /**
   * Para onde a arte do cometa APONTA, medida no PNG — não chutada (lição 13).
   *
   * O quadro (18×17) tem a bola sólida no canto inferior-direito (centro ≈ 11.7, 10.7) e a
   * cauda subindo para o superior-esquerdo: o vetor cauda→bola é ≈ +40° nos 8 quadros
   * (37°–44°, medido por centroide de cor). O código antigo assumia 0° ("aponta para a
   * direita") e a chama saía desalinhada do voo em TODOS os tiros — era este o desvio.
   */
  private static readonly COMET_ART_ANGLE = Phaser.Math.DegToRad(40);

  /** Raio da bola SÓLIDA do cometa (px do quadro), medido no PNG. A cauda não fere. */
  private static readonly COMET_CORE_RADIUS = 4.5;
  /**
   * O centro da bola SÓLIDA no quadro (18×17), medido no PNG (o mesmo centroide do `COMET_ART_ANGLE`). 27/11: o círculo
   * que fere ia no CENTRO do quadro (9, 8.5), e a bola fica ~3,8 px À FRENTE dele no voo — a frente da bola raspava a
   * nave sem ferir (ele: *"sempre me incomodou eu poder 'relar' parte da nave nas bolas de fogo"*).
   */
  private static readonly COMET_CORE = { x: 11.7, y: 10.7 } as const;

  /**
   * O LEQUE, em números — e eles foram MEDIDOS, não estimados (`scripts/_probe-leque.mjs`
   * fotografa os cometas cruzando a coluna do jogador e imprime os vãos verticais).
   *
   * ─── POR QUE O NÚMERO DE TIROS ENCOLHEU (2026-08-09) ───
   *
   * A queixa do Henrique foi que o leque não deixava espaço, e com o flap isso vira punição.
   * A sonda deu razão a ele, e apontou o culpado exato: a fase POUSADA (5 tiros) abria vãos de
   * 41–44px, folgados para uma nave de ~14px; a fase AÉREA (7 tiros) abria 31px — e caía para
   * **15px** onde o tiro MIRADO cruzava o leque. 15px para uma nave de 14px não é uma esquiva
   * difícil, é uma esquiva que não existe: o flap sobe em degraus, não em milímetros.
   *
   * A correção tem duas partes, e a segunda importa mais que a primeira:
   *   1. A fase aérea desce de 7 para 5 tiros — o mesmo vão da fase pousada, que já estava bom.
   *   2. O tiro MIRADO sai de dentro do leque: ele passa a ser disparado `AIMED_DELAY` depois,
   *      não no mesmo frame. Somados, os dois padrões viravam uma parede; separados no TEMPO,
   *      cada um tem a sua janela de leitura — o leque é um problema de POSIÇÃO, o mirado é um
   *      problema de REAÇÃO, e o jogador só resolve os dois se puder resolvê-los um de cada vez.
   *
   * ─── E DEPOIS DE 5 PARA 4, NAS DUAS FASES (2026-08-09, jogando) ───
   *
   * Com 5 os vãos já cabiam a nave (41–46px), mas caber não é o mesmo que ser TRANQUILO: o
   * Henrique pediu um leque mais calmo porque a fase de fúria já entrega a punição da luta —
   * ela tem o compasso mais rápido, o tiro mirado e o míssil. O leque não precisa competir com
   * isso; ele é a batida de fundo. Com 4, o arco de 60° abre de 15° para 20° entre tiros, e o
   * vão passa de ~43px para ~57px — de "dá para passar" para "escolha por onde".
   */
  private static readonly FAN_GROUND = 4;
  private static readonly FAN_AIR = 4;
  /** Atraso do tiro mirado depois do leque. É o que impede os dois de virarem uma parede só. */
  private static readonly AIMED_DELAY = 400;

  /**
   * MÍSSEIS — o segundo padrão da luta, de leitura OPOSTA à do leque.
   *
   * ─── DE SALVA DE 4 PARA UM DE CADA VEZ (2026-08-09, pedido do Henrique) ───
   *
   * A salva antiga eram 4 mísseis em ângulos FIXOS: um leque lento. Ou seja, o mesmo problema
   * que o leque de cometas já apresentava, com outra arte — e a fase aérea passava a repetir a
   * pergunta em vez de fazer uma nova. Um míssil SOZINHO e MIRADO faz a pergunta que faltava.
   *
   * Ele mira a posição do jogador NO INSTANTE DO DISPARO e segue reto — não corrige o curso.
   * A diferença importa: um projétil que persegue de verdade não tem esquiva quando a
   * mobilidade é de flap, só dano garantido. Mirado no lançamento, a defesa existe e é clara —
   * **saia de onde você estava**. E é isso que o telégrafo compra tempo para fazer.
   */
  /** Lento de propósito: é o que dá tempo de SAIR do lugar depois de ver para onde ele aponta. */
  private static readonly MISSILE_SPEED = 70;
  /**
   * A escala VISUAL da arte do míssil — e o divisor da hitbox, que é por isso que ela é uma
   * constante e não dois literais soltos. O número sai da altura do CORPO da arte (12 linhas de
   * `missil-colonia.png`) contra os 7px de mundo da caixa: 7/12 ≈ 0,6. Ver `launchMissile`.
   */
  private static readonly MISSILE_ART_SCALE = 0.6;
  /** Intervalo entre mísseis na fase aérea (a única que os tem). Era 4.5 para uma salva de 4. */
  private static readonly MISSILE_RATE_ENRAGED = 2.6;
  /**
   * Aviso antes do disparo. Míssil sem telégrafo é injusto mesmo não sendo teleguiado: o
   * jogador precisa do tempo de se REPOSICIONAR, que é a única defesa que ele admite.
   * Mesmo princípio da torre de solo (`TerrainSystem.TELEGRAPH`).
   */
  private static readonly MISSILE_TELEGRAPH = 0.65;
  /**
   * Quanto o leque fica CALADO depois que o míssil termina de carregar. Era 1.2 (silêncio total
   * de ~1.85s) quando o míssil vinha em salva de 4 a cada 4.5s. Agora que ele vem sozinho a
   * cada 2.6s, aquele silêncio comeria a maior parte da luta — 0.35 mantém o princípio (o
   * míssil SUBSTITUI o leque em vez de somar a ele) sem transformar a fase aérea em pausa.
   */
  private static readonly FAN_MUTE_AFTER = 0.35;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly bullets: Phaser.Physics.Arcade.Group,
    /** As explosões da cena — a DECOLAGEM é contada por elas (ver `startTakeoff`). */
    private readonly fx: Fx,
    hp = 90,
  ) {
    this.hp = hp;
    this.maxHp = hp;
    // No corpo do construtor, não no campo: um inicializador de campo não enxerga um `static`
    // declarado abaixo dele (TS2729). Só conta de verdade depois da decolagem.
    this.missileCooldown = Boss.MISSILE_RATE_ENRAGED;

    this.sprite = scene.physics.add.sprite(GAME_WIDTH + 50, Boss.BASE_Y_GROUND, 'boss');

    // Só a ARTE real é grande demais para a tela. O placeholder procedural do BootScene
    // (`makeBoss`, 64×80) já nasce no tamanho certo — encolhê-lo o tornaria ilegível no
    // exato cenário em que ele existe, o de a arte não ter carregado.
    if (scene.textures.get('boss').source[0].width > 100) this.sprite.setScale(Boss.SCALE);

    // ATRÁS da faixa de solo da frente (`groundFront`, depth −0.2), como os props (−0.5): é ela
    // que ENRAÍZA o pé da fortaleza no terreno na fase pousada. Sem isto, a base desenha por
    // cima da faixa e fica com a borda reta "colada" no chão — o mesmo defeito que a faixa
    // resolveu para silos e torres. As balas (18–40) e os efeitos (50) seguem à frente do boss,
    // e na fase aérea ele flutua acima da faixa, então a −0.3 não o oculta ali.
    this.sprite.setDepth(-0.3);

    // Entra POUSADA: o olho pulsa, mas os propulsores estão apagados (é a arte de solo). Se a
    // animação não existir, fica o sprite parado.
    if (scene.anims.exists('boss-idle')) this.sprite.play('boss-idle');

    this.body.setAllowGravity(false);
    // Derivada da textura, e o corpo Arcade escala junto com o sprite: a hitbox acompanha o
    // SCALE sem uma segunda conta aqui.
    this.body.setSize(this.sprite.width * 0.7, this.sprite.height * 0.8);
    this.sprite.setData('boss', this);

    // Entra deslizando pela direita, POR VELOCIDADE — nunca por tween de posição.
    //
    // BUG CORRIGIDO: um tween em `sprite.x` não move um corpo Arcade. O tween escreve a
    // posição, o corpo a sobrescreve no mesmo frame, e o sprite fica onde o corpo está.
    // O tween ainda roda até o fim e dispara o onComplete — então o boss "chegava",
    // começava a atirar, mas continuava PARADO FORA DA TELA. Viam-se os tiros, não ele.
    this.body.setVelocityX(-Boss.ENTRY_SPEED);

    this.muzzleFx = scene.add
      .particles(0, 0, 'spark', {
        lifespan: 160,
        speed: { min: 20, max: 90 },
        // Cone apontando para a ESQUERDA: é para onde o cano atira.
        angle: { min: 150, max: 210 },
        scale: { start: 2, end: 0 },
        tint: [COLORS.hotBright, COLORS.hot],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(50);

    // CARGA: faíscas convergindo PARA a boca (speed negativo = vindo de fora para dentro),
    // magenta da facção. Ler diferente do clarão de disparo é o ponto — uma é promessa,
    // a outra é consequência.
    this.chargeFx = scene.add
      .particles(0, 0, 'spark', {
        lifespan: 220,
        speed: { min: -70, max: -30 },
        angle: { min: 150, max: 210 },
        scale: { start: 0, end: 1.8 },
        tint: [COLORS.enemyBright, 0xff6bd6],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(50);

    this.barBg = scene.add
      .rectangle(GAME_WIDTH / 2, BARRA_CHEFAO_Y, 160, 4, COLORS.enemyDark)
      .setDepth(100);
    this.bar = scene.add
      .rectangle(GAME_WIDTH / 2 - 80, BARRA_CHEFAO_Y, 160, 4, COLORS.enemyBright)
      .setOrigin(0, 0.5)
      .setDepth(101);
  }

  get voz(): VozDoChefe | null {
    if (this.dead) return null;
    return { quem: this.airborne ? 'torreAr' : 'torre', x: this.sprite.x, vida: this.hp / this.maxHp, livre: !this.entering && !this.takingOff };
  }

  get isDead(): boolean {
    return this.dead;
  }

  /**
   * Os DESTROÇOS (27/10): os limiares mordem a Torre do lado da nave. A morte dela é a aprovada (a do bloco G): os
   * buracos só vão junto.
   *
   * ⚠️ AS MORDIDAS MIRAM O QUE AS DUAS FORMAS TÊM: o canhão, a cabeça do olho e o ombro (y < 65 dos 145 do quadro
   * desenhado). Do lado da nave, sem mira, elas caíam no canto da base de pedra — e a base vira propulsor na
   * decolagem: o buraco sumia com ela. São três pontos em rodízio na cabeça e no ombro, do lado da nave, em fração do
   * tamanho desenhado, a partir do centro (medidos na grade das duas artes). A raiz do canhão ficou de fora: mordida
   * ali corta o cano, e o cano fica solto no ar.
   */
  get destrocos(): { quem: string; vida: number; mira: { x: number; y: number }[] } {
    const s = this.sprite, w = s.displayWidth, h = s.displayHeight;
    return {
      quem: 'torre',
      vida: this.hp / this.maxHp,
      mira: Boss.MIRAS.map((m) => ({ x: s.x + m.x * w, y: s.y + m.y * h })),
    };
  }

  private static readonly MIRAS = [
    { x: -0.23, y: -0.19 },
    { x: -0.23, y: -0.09 },
    { x: -0.25, y: -0.14 },
  ];

  private get body(): Phaser.Physics.Arcade.Body {
    return this.sprite.body as Phaser.Physics.Arcade.Body;
  }

  update(dt: number, target: Phaser.Physics.Arcade.Sprite): void {
    // A pluma segue o sprite mesmo morrendo (a cadeia de estouros) e decolando (forte).
    this.plumas?.atualizar(this.scene.time.now, this.takingOff);
    if (this.dead) return;

    // Chegou à posição de combate: freia e a luta começa.
    if (this.entering) {
      if (this.sprite.x > Boss.STATION_X) return;

      this.body.setVelocityX(0);
      this.entering = false;
    }

    // DECOLANDO: imune e sem atacar. A subida é um tween em `sprite.y` (ver startTakeoff);
    // o corpo é ressincronizado ao fim. Nada de leque, nada de míssil no meio da transição.
    if (this.takingOff) return;

    this.t += dt;

    if (this.airborne) {
      // Só a fase AÉREA bobeia. A velocidade PERSEGUE a altura desejada em vez de ser a
      // derivada dela — integrar a derivada acumularia erro e o boss derivaria da altura de
      // repouso ao longo da luta.
      const targetY = Boss.BASE_Y_AIR + Math.sin(this.t * 0.8) * Boss.BOB;
      this.body.setVelocityY((targetY - this.sprite.y) * 6);

      // O míssil pode CALAR o leque (fanMute). Roda antes do leque para o mute do frame valer já.
      this.tickMissiles(dt, target);
    }

    if (this.fanMute > 0) {
      this.fanMute -= dt;
      // O leque não conta o cooldown enquanto calado: quando o silêncio acaba, ele recomeça do
      // zero, sem despejar uma leva represada de uma vez.
      this.cooldown = this.fanRate;
      return;
    }

    this.cooldown -= dt;
    if (this.cooldown > 0) return;

    this.cooldown = this.fanRate;

    this.playFire();
    this.fan(this.airborne ? Boss.FAN_AIR : Boss.FAN_GROUND);
    // the metronome (block SOUND, sheet 5a)
    Som.tocar('chefe.torre.leque', { x: this.sprite.x });

    // O MIRADO vem DEPOIS, não junto (ver AIMED_DELAY): disparado no mesmo frame, ele cruzava o
    // leque e fechava o vão para 15px. `target` é lido de novo no callback — mirar na posição
    // de 400ms atrás transformaria o atraso num tiro que erra de propósito.
    if (this.airborne) {
      this.scene.time.delayedCall(Boss.AIMED_DELAY, () => {
        if (this.dead || this.takingOff || !this.sprite.active || !target.active) return;
        this.aimed(target);
        Som.tocar('chefe.torre.mirado', { x: this.sprite.x });
        const a = this.muzzle;
        this.muzzleFx.explode(4, a.x, a.y);
      });
    }

    // Clarão na boca do cano, além do recuo do sprite.
    const m = this.muzzle;
    this.muzzleFx.explode(6, m.x, m.y);
    this.scene.cameras.main.shake(60, 0.003);
  }

  /**
   * Compasso do leque. A fase aérea era 1.1s com 7 tiros; com 5 tiros ela pode respirar um
   * pouco mais sem perder a pressão — o que aperta a fase aérea agora é o míssil mirado, não a
   * quantidade de cometa na tela.
   */
  private get fanRate(): number {
    return this.airborne ? 1.35 : 1.9;
  }

  /**
   * O relógio da salva: CARREGA (telegrafado), depois DISPARA.
   *
   * O tint pulsante é reaplicado a cada frame de propósito — o flash branco de dano
   * (`damage`) agenda um `setTint(baseTint)` 60ms depois e apagaria o aviso no meio da
   * carga. Reescrevendo todo frame, o telégrafo sobrevive a levar tiro.
   */
  private tickMissiles(dt: number, target: Phaser.Physics.Arcade.Sprite): void {
    if (this.missileCharge > 0) {
      this.missileCharge -= dt;

      // setTint, NÃO setTintFill: `tintFill` apagaria a arte e a torre viraria um bloco
      // sólido — o mesmo motivo documentado no flash de dano.
      this.sprite.setTint(Math.floor(this.missileCharge * 24) % 2 === 0 ? 0xffb0f0 : 0xff40c0);

      const m = this.muzzle;
      this.chargeFx.emitParticleAt(m.x, m.y);

      if (this.missileCharge <= 0) {
        this.sprite.setTint(this.baseTint);
        this.launchMissile(target);
      }
      return;
    }

    this.missileCooldown -= dt;
    if (this.missileCooldown > 0) return;

    this.missileCooldown = Boss.MISSILE_RATE_ENRAGED;
    this.missileCharge = Boss.MISSILE_TELEGRAPH;
    // the 0.65 s charge, as long as the blink (block SOUND, sheet 5a)
    Som.tocar('chefe.torre.missilCarga', { x: this.sprite.x });
    // O míssil TOMA o compasso: cala o leque pelo telégrafo inteiro + o rescaldo. É aqui, no
    // início da carga, que o silêncio começa — o jogador vê o telégrafo já sabendo que o leque
    // parou, e lê o míssil sem cometas no meio.
    this.fanMute = Boss.MISSILE_TELEGRAPH + Boss.FAN_MUTE_AFTER;
  }

  /**
   * UM míssil, mirado em ONDE O JOGADOR ESTÁ neste instante — e depois reto, sem correção.
   *
   * A esquiva é SAIR DO LUGAR, e é por isso que ele é lento (MISSILE_SPEED) e telegrafado: as
   * duas coisas existem para dar tempo de fazer exatamente isso. Corrigir o curso no meio do
   * voo tiraria a única defesa que a mobilidade de flap permite — ver o bloco de MISSILE_SPEED.
   */
  private launchMissile(target: Phaser.Physics.Arcade.Sprite): void {
    Som.tocar('chefe.torre.missil', { x: this.sprite.x });
    const m = this.muzzle;
    const angle = Phaser.Math.Angle.Between(m.x, m.y, target.x, target.y);

    const b = this.bullets.get(m.x, m.y) as Phaser.Physics.Arcade.Sprite | null;
    if (b) {
      b.setActive(true).setVisible(true);
      b.body!.enable = true;

      // O slot pode vir de um cometa (que TOCA 'comet-burn'). O release() do pool já para a
      // animação, mas setTexture sem parar seria sobrescrito no frame seguinte pelo quadro
      // da animação — parar aqui torna a troca de figurino independente de quem veio antes.
      b.anims.stop();
      // ⚠️ `missilColonia`, E NÃO `missile` — a arte da CIDADELA, não a do Leviatã. Até
      // 2026-08-31 esta linha vestia `missile`, que é o foguete do lança-mísseis do casco da
      // Fase 3: a colônia da Fase 1 disparava ordenança do bicho que ela nem conhece. Quem
      // achou foi o Henrique, jogando — *"a segunda fase do boss da Fase 1 está atirando o
      // mesmo míssel que o canhão do casco"*. Ver `BootScene` para os dois eixos que separam
      // as duas artes (valor do corpo e temperatura da chama).
      //
      // ⚠️ A ESCALA CAIU DE 0,9 PARA 0,6, E O NÚMERO É MEDIDO, NÃO ESTÉTICO. A regra que a arte
      // antiga cumpria sem ninguém ter escrito: o CORPO do míssil tem a altura da hitbox, e as
      // empenas e a chama são de graça. Medido linha a linha nas duas artes:
      //
      //     missile.png         25×12   corpo  7 linhas × 0,9  =  6,3px   ≈ hitbox 7  ✔
      //     missil-colonia.png  30×20   corpo 12 linhas × 0,9  = 10,8px   contra 7    ✘
      //     missil-colonia.png  30×20   corpo 12 linhas × 0,6  =  7,2px   ≈ hitbox 7  ✔
      //
      // A 0,9 o desenho ficaria 54% mais alto que a caixa que ele representa — e um projétil
      // que parece maior do que é ensina o jogador a desviar do lugar errado. A 0,6 a peça
      // inteira mede 18×12 contra os 22,5×10,8 da anterior: mesma presença na tela, e a
      // silhueta passa a dizer a verdade sobre a hitbox melhor do que a arte antiga dizia.
      b.setTexture('missilColonia').setScale(Boss.MISSILE_ART_SCALE).clearTint();
      b.setBlendMode(Phaser.BlendModes.NORMAL);

      // A marca que o TerrainSystem.tickMissileTrails procura. Ele varre `enemyBullets`, que
      // é EXATAMENTE este grupo (GameScene passa o mesmo a ambos), e roda todo frame antes do
      // boss — o rastro de exaustão sai de graça, sem emissor próprio aqui.
      b.setData('missile', true);

      // A arte do míssil aponta para a DIREITA, então o ângulo de voo é o giro direto
      // (diferente do cometa, cuja arte aponta a +40° — ver COMET_ART_ANGLE).
      b.setRotation(angle);

      // Hitbox em px de MUNDO (~16×7), compensando a escala visual: o corpo Arcade escala
      // junto com o sprite. Mesma conta da torre de solo (TerrainSystem.fireAt).
      //
      // ⚠️ O DIVISOR É A ESCALA, ENTÃO ELE ACOMPANHA A ARTE E O NÚMERO DE MUNDO NÃO SE MEXE.
      // Cravado em 0.9 ele viraria uma mentira no dia em que a escala mudou — que é hoje: com
      // a arte nova a 0,6, um `16 / 0.9` daria 10,7px de mundo em vez de 16, e a troca de
      // figurino teria mudado o peso do chefão de uma fase FECHADA sem ninguém pedir. É
      // exatamente o efeito colateral que o cooldown dos canhões já custou nesta campanha.
      b.body!.setSize(16 / Boss.MISSILE_ART_SCALE, 7 / Boss.MISSILE_ART_SCALE);

      // A CARÊNCIA de 16px do `enemyBulletHitCover` (GameScene) lê estes dois. Sem eles a
      // conta dá NaN, a comparação falha, e o míssil é absorvido pelo primeiro cenário que
      // encostar na boca — some no frame em que nasce.
      b.setData('ox', m.x);
      b.setData('oy', m.y);

      b.setVelocity(Math.cos(angle) * Boss.MISSILE_SPEED, Math.sin(angle) * Boss.MISSILE_SPEED);
    }

    this.muzzleFx.explode(10, m.x, m.y);
    this.scene.cameras.main.shake(90, 0.004);
  }

  /** Leque: cobre o espaço e obriga o jogador a se posicionar, não a reagir. */
  private fan(count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Phaser.Math.DegToRad(150 + (i / (count - 1)) * 60);
      this.shoot(angle, 80);
    }
  }

  private aimed(target: Phaser.Physics.Arcade.Sprite): void {
    const m = this.muzzle;
    const angle = Phaser.Math.Angle.Between(m.x, m.y, target.x, target.y);
    this.shoot(angle, 130);
  }

  /** Recuo do cano + clarão na boca. Ao terminar, volta ao idle DA FASE (pousado ou no ar). */
  private playFire(): void {
    const fire = this.airborne ? 'boss-air-fire' : 'boss-fire';
    const idle = this.airborne ? 'boss-air-hover' : 'boss-idle';
    if (!this.scene.anims.exists(fire)) return;

    this.sprite.play(fire);
    this.sprite.once(`animationcomplete-${fire}`, () => {
      if (!this.dead && !this.takingOff && this.scene.anims.exists(idle)) this.sprite.play(idle);
    });
  }

  private get muzzle(): { x: number; y: number } {
    return {
      x: this.sprite.x + Boss.MUZZLE_X,
      y: this.sprite.y + Boss.MUZZLE_Y,
    };
  }

  private shoot(angle: number, speed: number): void {
    const m = this.muzzle;
    const b = this.bullets.get(m.x, m.y) as Phaser.Physics.Arcade.Sprite | null;
    if (!b) return;

    b.setActive(true).setVisible(true);
    b.body!.enable = true;

    // Bola de fogo com rastro, ardendo. O tiro de um chefão tem que se anunciar como coisa
    // diferente da de um drone, senão o jogador não sabe o que priorizar.
    b.clearTint();

    if (this.scene.anims.exists('comet-burn')) {
      b.play('comet-burn');
      // Fase aleatória: projéteis do mesmo leque ardendo em uníssono parecem um só objeto.
      b.anims.setProgress(Math.random());
    } else {
      b.setTexture('comet');
    }

    b.setScale(1.1);
    b.setFlipX(false);
    // A arte NÃO aponta para a direita: o "para frente" dela é +40° (COMET_ART_ANGLE, medido
    // no PNG). Subtraí-lo alinha a bola com o vetor de velocidade e a chama fica ATRÁS do
    // movimento. Espelhar por cima disso inverteria duas vezes — flip fica sempre false.
    b.setRotation(angle - Boss.COMET_ART_ANGLE);

    // O corpo cobre só a BOLA, não a cauda de fogo. Um corpo Arcade NÃO gira com o sprite,
    // então o círculo é centrado no CENTRO do quadro (9, 8.5): girando, a bola orbita a ~3px
    // dele e o círculo a acompanha em qualquer direção. Antes o corpo era o retângulo 13×9
    // herdado do `bolt2` do pool, ancorado no canto superior-esquerdo — exatamente a CAUDA.
    // O EnemySystem.release() devolve o corpo padrão ao reciclar o slot.
    const body = b.body as Phaser.Physics.Arcade.Body;
    // 27/11: o corpo não gira, mas o tiro voa RETO com a rotação fixa — então o círculo vai, uma vez, para onde a bola
    // GIRADA está (o vetor centro→bola do quadro, girado pela rotação do sprite). Antes ficava no centro do quadro, 3,8 px
    // atrás da bola (o "relar" dele). Medido em `scripts/_hitbox/_torre-cometa.mjs`.
    const r = Boss.COMET_CORE_RADIUS;
    const vx = Boss.COMET_CORE.x - b.width / 2;
    const vy = Boss.COMET_CORE.y - b.height / 2;
    const c = Math.cos(b.rotation);
    const s = Math.sin(b.rotation);
    body.setCircle(r, b.width / 2 + vx * c - vy * s - r, b.height / 2 + vx * s + vy * c - r);
    // e ele fere pelo CORPO (o círculo da bola), nunca pelo desenho — a cauda não fere (`tocaNave`)
    b.setData('feresoCorpo', true);

    b.setData('ox', m.x);
    b.setData('oy', m.y);

    b.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
  }

  /** DEV (spec 2026-11-24 §7): grounded = 'torre1'; from the takeoff on = 'torre2'. */
  get devFaseAtual(): string {
    return this.airborne || this.takingOff ? 'torre2' : 'torre1';
  }

  /** DEV: to half life and the takeoff — the same beat a hit at 50 % triggers. */
  devProximaFase(): string | null {
    if (this.dead || this.entering || this.airborne || this.takingOff) return null;
    this.hp = Math.min(this.hp, this.maxHp / 2);
    this.bar.width = 160 * (this.hp / this.maxHp);
    this.startTakeoff();
    return 'torre2';
  }

  /** @returns true se este dano matou o boss. */
  damage(amount: number): boolean {
    // Invulnerável enquanto desliza para dentro da tela E durante a decolagem (o mesmo escudo
    // da troca de forma do Núcleo). Sem o primeiro, dá para matá-lo antes de ele aparecer,
    // atirando no vazio à direita (constatado no playtest).
    if (this.dead || this.entering || this.takingOff) return false;

    this.hp = Math.max(0, this.hp - amount);
    this.bar.width = 160 * (this.hp / this.maxHp);

    // setTint, e NÃO setTintFill.
    //
    // `setTintFill` pinta o sprite inteiro de branco sólido — some com a arte. Num inimigo
    // pequeno isso é um piscar; num chefão de 150px apanhando 7 tiros por segundo (o flap
    // atira sozinho), ele passa a maior parte do tempo como um borrão branco.
    // `setTint` multiplica a cor: avermelha sem apagar o desenho.
    this.sprite.setTint(0xffa0a0);
    // Volta ao tint de REPOUSO, não a "sem tint": depois da fúria o repouso é o casco quente.
    this.scene.time.delayedCall(60, () => !this.dead && !this.takingOff && this.sprite.setTint(this.baseTint));

    // Cruzou 50% ainda pousada → DECOLA. Uma vez só (airborne trava a reentrada).
    if (!this.airborne && this.hp <= this.maxHp / 2) this.startTakeoff();

    if (this.hp > 0) return false;

    this.dead = true;
    // 02/12: the horn running out of air while she comes apart
    Som.falar('voz.torre.morte', { x: this.sprite.x });
    this.somMotor?.parar(300);
    this.somMotor = null;
    this.body.setVelocity(0, 0);
    return true;
  }

  /**
   * A DECOLAGEM — a virada de fúria, uma vez só.
   *
   * É o beat central da luta e o eco da fase ("A Decolagem", GDD §7): a cidadela se ARRANCA do
   * chão e sobe nos propulsores. Enquanto isso ela é IMUNE e não ataca (mesmo escudo da troca de
   * forma do Núcleo), senão o jogador atravessaria a transição no dano.
   *
   * ─── QUEM CONTA O QUÊ (2026-08-09) ───
   *
   * A ANIMAÇÃO (`boss-takeoff`, 7 quadros) conta a BASE EXPLODINDO — o fogo que corre pela
   * junta da cidadela e a arrebenta. As EXPLOSÕES (pedido do Henrique) são a força que arranca a
   * fortaleza: elas estouram FORA da silhueta, onde a animação não pinta, e é a maior delas que
   * cobre a troca para a forma aérea, no instante em que a animação acaba (`SWAP_AT`). Uma sem a
   * outra já foi testada e faltava: só a animação não sacode a cena; só as explosões deixavam a
   * pedra intacta subindo no ar.
   *
   * O CÓDIGO faz a subida, com um tween em `sprite.y` do repouso pousado ao aéreo. Um tween em
   * `y` não moveria o CORPO Arcade (ele sobrescreve a posição todo frame — o bug documentado na
   * entrada), mas durante a decolagem o `update` retorna cedo e o corpo está parado; ao fim,
   * `body.reset` ressincroniza tudo.
   */
  private startTakeoff(): void {
    this.takingOff = true;
    // O casco fica QUENTE para o resto da luta (o aviso é o estado). Mas só um viés — não uma
    // repintura: com a torre remodelada (2026-08-09), 0xff9a6a virava o aço quase preto em cobre
    // enferrujado e apagava a linha dark sci-fi da arte. O que anuncia a fase aérea é a FORMA
    // (a cidadela de pedra vira bocais de propulsor), não a cor; ao tint sobra insinuar o calor.
    this.baseTint = 0xffd0bc;
    this.body.setVelocity(0, 0);

    if (this.scene.anims.exists('boss-takeoff')) {
      this.sprite.anims.stop();
      this.sprite.play('boss-takeoff');
    }

    const m = this.muzzle;
    this.muzzleFx.explode(24, m.x, m.y);
    this.chargeFx.explode(20, this.sprite.x, this.sprite.y);
    this.scene.cameras.main.shake(Boss.TAKEOFF_MS, 0.006);
    // 160ms, não 400: o clarão é o SOCO de abertura da virada. Esticado, ele lava a tela inteira
    // durante um terço da decolagem — e a decolagem agora tem uma cadeia de estouros para ser
    // VISTA. Um flash que cobre o que ele deveria anunciar trabalha contra si mesmo.
    claraoDe(this.scene).sinal(this.sprite.x, this.sprite.y, 0xe83c8c, CLARAO.sinal.raioChefe);

    this.blowUpBase();
    // the engines tearing her off the base, over the base's blasts (block SOUND, sheet 5a)
    Som.tocar('chefe.torre.decolagem', { x: this.sprite.x });
    // 02/12: her horn in rage, over the engines
    this.scene.time.delayedCall(700, () => !this.dead && Som.falar(Math.random() < 0.5 ? 'voz.torre.raiva' : 'voz.torre.raiva2', { x: this.sprite.x }));

    this.scene.tweens.add({
      targets: this.sprite,
      y: Boss.BASE_Y_AIR,
      duration: Boss.TAKEOFF_MS,
      ease: 'Sine.easeInOut',
      onComplete: () => this.finishTakeoff(),
    });
  }

  /**
   * A CADEIA que arranca a fortaleza do chão.
   *
   * Os estouros andam DE BAIXO PARA CIMA: começam nos pilares (a base, que é o que precisa
   * ceder para ela subir) e sobem pelo corpo. A lista é de OFFSETS relativos ao centro do
   * sprite, lida no instante do disparo, porque o sprite está SUBINDO enquanto a cadeia toca
   * (um x/y fixo deixaria o fogo para trás).
   *
   * São QUATRO, não sete: com a animação de decolagem de volta, o fogo de dentro da silhueta já
   * é dela. Sete estouros por cima viravam uma cortina — o jogador via fumaça, não a fortaleza
   * se partindo. Estes quatro ficam nas BORDAS, onde a animação não pinta.
   */
  private blowUpBase(): void {
    // Offsets (dx, dy) a partir do CENTRO do sprite escalado. dy +73 é a base do conteúdo
    // (ver BASE_Y_GROUND); os últimos sobem pela lateral.
    const pontos: [number, number, number][] = [
      // dx, dy, tamanho (Fx.explode: ≤1.25 pequeno, ≤2 médio, >2 grande)
      [-52, 68, 1.8],
      [52, 72, 2.0],
      [-58, 26, 1.8],
      [56, 34, 1.6],
    ];

    const passo = Boss.TAKEOFF_MS / (pontos.length + 1);

    // A POEIRA DA QUEDA DO LEVIATÃ, rente ao chão (bloco G, escolha dele: a explosão da cena final como fonte das do
    // jogo): a Torre se arranca de dentro dela. Atrás do sprite — a nuvem cobre a base, não a fortaleza.
    explosaoDaQueda(this.scene, this.sprite.x, this.sprite.y + 73, this.sprite.depth - 0.02);

    pontos.forEach(([dx, dy, tam], i) => {
      this.scene.time.delayedCall(Math.round(i * passo), () => {
        if (this.dead || !this.sprite.active) return;
        this.fx.explode(this.sprite.x + dx, this.sprite.y + dy, tam, 50, 'metal');
      });
    });

    // O ESTOURO GRANDE, no meio da subida: é ele que esconde o corte entre as duas artes.
    //
    // `explode(2.6)` e NÃO `explodeBig`: os dois usam a mesma sheet de 128px, mas o explodeBig
    // acende um flash de TELA INTEIRA junto. Aqui isso seria autossabotagem — o clarão apaga a
    // fortaleza no exato quadro em que ela troca de forma, que é o quadro que o jogador precisa
    // ver. A bola de fogo local cobre o corte; a tela continua legível ao redor dela.
    this.scene.time.delayedCall(Boss.SWAP_AT, () => {
      if (this.dead || !this.sprite.active) return;
      this.fx.explode(this.sprite.x, this.sprite.y + 30, 2.6, 50, 'metal');
      this.swapToAirArt();
    });
  }

  /**
   * Troca para a arte com propulsores. Parar a animação ANTES do setTexture (armadilha do
   * Núcleo: a animação sobrescreve a textura no quadro seguinte).
   *
   * Chamada de dentro da cadeia de explosões (debaixo do estouro grande) e, por garantia, de
   * novo no fim da decolagem — `airborne` já estar de pé faria a segunda chamada reiniciar a
   * animação de hover no meio, então ela é idempotente pelo próprio `anims.getName()`.
   */
  private swapToAirArt(): void {
    if (this.sprite.texture.key === 'bossAir' || this.sprite.anims.getName() === 'boss-air-hover') {
      return;
    }
    this.sprite.anims.stop();
    if (this.scene.anims.exists('boss-air-hover')) this.sprite.play('boss-air-hover');
    else this.sprite.setTexture('bossAir');
    this.sprite.setTint(this.baseTint);
    // As plumas nascem com a arte dos propulsores (no meio da decolagem, debaixo do estouro grande).
    if (!this.plumas) this.plumas = montarPlumas(this.scene, this.sprite);
  }

  /** Fim da decolagem: ressincroniza o corpo e volta a lutar. */
  private finishTakeoff(): void {
    if (this.dead) return;
    this.airborne = true;
    this.takingOff = false;

    this.swapToAirArt();

    // O tween moveu o sprite; o corpo estava parado no y de solo. Ressincroniza na altura aérea.
    this.body.reset(this.sprite.x, Boss.BASE_Y_AIR);
    this.body.setAllowGravity(false);
    this.body.setSize(this.sprite.width * 0.7, this.sprite.height * 0.8);

    // Recomeça os dois relógios do zero: a fase aérea não deve despejar leque + salva no frame
    // em que assume o controle.
    this.cooldown = 1.1;
    this.missileCooldown = Boss.MISSILE_RATE_ENRAGED;
    this.t = 0;
    // the thrusters holding her up, for as long as she flies (block SOUND, sheet 5a)
    this.somMotor ??= Som.laco('chefe.torre.motor', 0);
    this.somMotor?.volume(1, 600);
  }

  destroy(): void {
    this.somMotor?.parar(200);
    this.somMotor = null;
    this.plumas?.destroy();
    this.plumas = null;
    this.sprite.destroy();
    this.bar.destroy();
    this.barBg.destroy();
    this.muzzleFx.destroy();
    this.chargeFx.destroy();
  }
}
