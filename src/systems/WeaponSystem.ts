import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { Som, type Laco } from '../som/Som';
import { chegadaDaRajada } from '../som/somDaNave';

/** The rotary gun (16/11): the loop fades in under the spin-up (ms); the A1 arrives this long after the release (ms). */
const ROTATIVA_LACO_ENTRA_MS = 220;
const ROTATIVA_CHEGADA_MS = 80;

/**
 * O CANO GIRATÓRIO — a trava da mini-gun.
 *
 * Duas mecânicas, e cada uma fecha um buraco diferente:
 *
 * **GIRO** (`up`/`idleRate`/`down`): o cano precisa girar antes de cuspir na cadência cheia. É o
 * custo de ABRIR fogo — a HMG deixa de ser a resposta instantânea para tudo e passa a exigir que
 * o jogador decida ANTES do que ele quer matar.
 *
 * **CALOR** (`heatPerShot`/`cool`/`lock`): é o custo de MANTER o fogo. Segurar o gatilho
 * superaquece e TRAVA a arma.
 *
 * ⚠️ **O CALOR NÃO ZERA AO SOLTAR O GATILHO — é isso que fecha o exploit.** A defesa óbvia contra
 * o superaquecimento é metralhar em toques curtos; se o calor caísse a pique fora do gatilho,
 * quem tamborilasse o dedo jamais esquentaria e o nerf inteiro seria decorativo. Aqui ele
 * DISSIPA DEVAGAR (`cool`), bem mais devagar do que sobe: tamborilar ADIA o travamento, nunca o
 * evita. Quem despeja 200 balas superaquece, ponto — e é essa a única promessa que a arma faz.
 *
 * O giro, ao contrário, decai rápido: ele pune quem alterna de alvo, não quem economiza bala.
 */
export interface SpinDef {
  /** Segundos de gatilho segurado até a cadência CHEIA. */
  up: number;
  /** Fração da cadência com o cano parado (0.2 = um quinto dos tiros por segundo). */
  idleRate: number;
  /** Segundos até o cano parar depois de soltar. */
  down: number;
  /** Calor por tiro. 1.0 = superaquece. */
  heatPerShot: number;
  /** Calor dissipado por segundo — SÓ fora do gatilho, e de propósito mais lento do que sobe. */
  cool: number;
  /** Segundos de arma TRAVADA ao superaquecer. */
  lock: number;
}

/**
 * O TELEGUIADO — e a trava que impede ele de apagar o jogo.
 *
 * Mira automática é a mecânica mais perigosa que existe num shmup: se o projétil sempre acerta,
 * MIRAR deixa de ser uma habilidade, e mirar é metade do que o jogador está fazendo. Uma arma que
 * nunca erra não é uma escolha — é um modo fácil disfarçado de arma.
 *
 * A trava é a **curva**, e ela é deliberadamente LENTA (`turn`, em graus por segundo).
 *
 * O projétil não persegue: ele **corrige**. Contra um alvo GRANDE e LENTO (o cargueiro, a mina, o
 * chefão) ele tem tempo de sobra para se alinhar e nunca erra. Contra um batedor cruzando a tela
 * ou um kamikaze mergulhando em cima de você, ele **não consegue virar rápido o bastante** — ele
 * passa reto e se perde. É exatamente o inverso das outras armas, e é isso que faz dela um eixo
 * novo em vez de um upgrade:
 *
 *   as outras armas   → fáceis contra o alvo grande, difíceis contra o alvo rápido
 *   o teleguiado      → **impossível de errar no lento, quase inútil no rápido**
 *
 * Somado ao dano baixo e à cadência baixa, ela é a arma de quem quer *derreter casco* enquanto
 * desvia — e é péssima para limpar um enxame, que é justamente o que a Fase 2 mais cobra.
 */
export interface HomingDef {
  /** Quanto o projétil consegue virar por segundo, em GRAUS. É a trava: baixo = ele erra o rápido. */
  turn: number;
  /** Raio (px) em que ele procura alvo. Fora disso, voa reto. */
  range: number;
}

/**
 * QUEM soltou o projétil, quando não foi o gatilho da nave (o catálogo de cartas, 01/10). `null` = tiro da nave.
 * A cena lê no acerto: o tiro da nave dispara os efeitos de carta (Explosivo, Incendiário, Elétrico); o tiro do drone
 * e o estilhaço só fazem o dano — o estilhaço NÃO explode de novo (sem recursão).
 */
export type OrigemProjetil = 'drone' | 'estilhaco';

/** Um projétil de CARTA. Sai do MESMO pool da nave: acerta inimigo, chefão, golfinho e rocha pelos overlaps de sempre. */
export interface ProjetilExtra {
  x: number;
  y: number;
  /** Graus; 0 = para a direita. */
  angulo: number;
  textura: string;
  velocidade: number;
  dano: number;
  origem: OrigemProjetil;
  /** Alcance em px; ausente = infinito. */
  alcance?: number | null;
  homing?: HomingDef;
  tint?: number;
}

export interface WeaponDef {
  id: string;
  name: string;
  /** Sprite do projétil. */
  bullet: string;
  /** Animação do projétil, se houver (fogo ardendo). */
  bulletAnim?: string;
  /** Escala do projétil. */
  bulletScale: number;
  /** Tiros por segundo. */
  rate: number;
  speed: number;
  damage: number;
  /** Nº de projéteis por disparo (leque). */
  pellets: number;
  /** Abertura do leque, em graus. */
  spread: number;
  /** Munição; null = infinita (só a arma base). */
  ammo: number | null;
  /** Alcance em px; null = infinito. É o que impede a shotgun de virar sniper. */
  range: number | null;
  /** Cano giratório + superaquecimento. Ausente = a arma atira no primeiro frame, para sempre. */
  spin?: SpinDef;
  /** Perseguição. Ausente = o projétil voa reto, para sempre. */
  homing?: HomingDef;

  // ─── Extensões do róster v2 (2026-07-17). Todas OPCIONAIS: as armas antigas não mudam. ───

  /**
   * Bocas PARALELAS: cada tiro nasce em `y + dy`, com desvio `angle` (graus). Substitui o leque
   * `pellets/spread` — leque abre a partir de UM ponto; bocas paralelas são canos lado a lado
   * (o traçante duplo do jato, os 4 canos da bateria). A divergência da bateria é o limitador
   * de alcance natural dela: de perto os 4 conectam, de longe abrem.
   */
  muzzles?: { dy: number; angle: number }[];
  /**
   * RAJADA: `count` tiros espaçados `interval`s; a pausa entre rajadas é 1/`rate`. A arma de
   * quem domina o ritmo — o dano é adiantado na janela e a pausa expõe.
   */
  burst?: { count: number; interval: number };
  /**
   * O projétil ATRAVESSA inimigos (fere cada um só 1×). Morre em rocha e destroço normalmente:
   * cobertura continua sendo cobertura — só carne deixa de parar a bala.
   */
  pierce?: boolean;
  /** Escala VERTICAL própria (a lâmina é alta). Ausente = `bulletScale` nos dois eixos. */
  bulletScaleY?: number;
  /** Tint do projétil. A lâmina é TEAL (tecnologia alien) — o bolt ciano tinge sem virar preto. */
  tint?: number;

  // ─── Peso visual (2026-07-18). SÓ cosmético: damage/rate/speed/hitbox INTOCADOS. ───

  /**
   * Estica o projétil no eixo do voo — SÓ o desenho. A Lança (dano 3) lia quase igual à Pulse
   * (dano 1): o dano precisa aparecer na silhueta. A hitbox de MUNDO é compensada no shoot()
   * (setSize ÷ stretchX, o mesmo truque do míssil do TerrainSystem) — nada de gameplay muda.
   */
  stretchX?: number;
  /**
   * Brilho aditivo + pulso de alpha (tickFx). O obus é lento e de dano 5: um projétil que
   * atravessa a tela devagar tem que parecer CARREGADO, senão lê como bala perdida.
   */
  glow?: boolean;
  /**
   * Sem o HALO aditivo do `tickFx` (04/10, os tiros LASER das linhagens): num tiro de 1px o rastro de halo é o que o
   * engrossava — ele achou os tiros base *"muito grossos e desproporcionais"*.
   */
  semHalo?: boolean;
  /** Partículas do flash de boca por disparo (padrão 2). O flash é o coice visual da arma. */
  muzzleFlash?: number;
  /**
   * 25/11: the shot's SHAPE from the cards — 2 = Duplo, 3 = Triplo (absent = the single shot). Only the look of what the
   * Beast's thirst gives back reads it (one, two or three beads); it changes nothing in the gun.
   */
  forma?: 2 | 3;
}

/**
 * Armas do M2. As definitivas virão de data/weapons.json (docs/TECH.md).
 *
 * BALANCEAMENTO (playtest): a shotgun estava quebrada — 5 projéteis × 2 de dano num alvo
 * grande é DPS de boss melter, e ela acertava de qualquer distância. A correção não foi só
 * baixar o dano: ela ganhou ALCANCE CURTO. Agora é uma escolha (chegar perto é arriscado),
 * não um botão de vitória.
 */
export const WEAPONS: Record<string, WeaponDef> = {
  // Cada arma tem um projétil VISUALMENTE distinto: num shmup, o jogador precisa saber o que
  // está atirando sem olhar o HUD.
  pulse: { id: 'pulse', name: 'PULSE', bullet: 'shotPulse', bulletScale: 1, rate: 7, speed: 300, damage: 1, pellets: 1, spread: 0, ammo: null, range: null },

  // ── Armas BASE das naves (docs/GDD.md §5: infinitas e fracas). ──
  //
  // São SIDEGRADES da Pulse, nunca upgrades: se a nave escolhida for simplesmente melhor, a
  // escolha deixa de ser escolha e vira a resposta certa.
  //
  //  pulse   7 dps · alcance infinito · reta          → o equilíbrio
  //  lance   9 dps num alvo · cadência baixa          → precisão (erra e você fica a ver navios)
  //  spread  9 dps num alvo GRANDE · ALCANCE CURTO    → cobertura (paga com o risco de chegar perto)
  //
  // O `range` da spread não é sabor, é a trava de balanceamento: 3 projéteis somados num chefão
  // dariam DPS de boss melter à distância — foi exatamente o bug da shotgun (ver abaixo). O
  // alcance curto transforma isso numa ESCOLHA (chegar perto é arriscado), não num botão.
  // `stretchX`/`muzzleFlash` são peso VISUAL (dano 3 tem que aparecer na silhueta e no coice);
  // os números de gameplay são os mesmos, e a hitbox de mundo é compensada no shoot().
  lance: { id: 'lance', name: 'LANÇA', bullet: 'shotLance', bulletScale: 1.2, rate: 3, speed: 430, damage: 3, pellets: 1, spread: 0, ammo: null, range: null, stretchX: 1.8, muzzleFlash: 6 },
  spread: { id: 'spread', name: 'DISPERSOR', bullet: 'shotSpread', bulletScale: 0.9, rate: 3, speed: 250, damage: 1, pellets: 3, spread: 22, ammo: null, range: 110 },

  // ── ENXAME: a arma base da nave ALIENÍGENA (escolhida na 2ª interlude). ──
  //
  // Ela NUNCA erra um alvo grande e lento. Ela QUASE SEMPRE erra um alvo pequeno e rápido.
  //
  // A curva de 80°/s é a peça de balanceamento inteira (ver HomingDef): o projétil sai devagar
  // (170px/s — mais lento que qualquer outro do jogo) e corrige o rumo aos poucos. Um cargueiro,
  // uma mina ou o casco de um chefão não têm como fugir disso. Um batedor cruzando a tela a 95px/s
  // em senóide, sim — o projétil vira atrás dele e chega tarde.
  //
  // O NÚMERO É MEDIDO (scripts/probe-enxame-taxa.mjs, A/B na Fase 2): a 150°/s a curva não
  // discriminava NADA (43% de acerto em batedor, 45% no cargueiro — a arma acertava o miúdo
  // tanto quanto o casco, e o eixo do sidegrade não existia em jogo). A 100°/s a separação era
  // fraca (37% × 41%). A 80°/s ela aparece: 19% × 51% — o batedor escapa 4 de 5 vezes, o
  // cargueiro apanha da maioria (o resto morre em cobertura e nos drones que ele cospe).
  //
  // Ela persegue INIMIGO e CHEFÃO, nunca rocha: um projétil que se joga no primeiro asteroide da
  // frente seria uma arma que se sabota sozinha (e o cinturão está cheio deles).
  //
  // Dano 1 e cadência 4: o DPS é BAIXO de propósito. O que ela vende não é matar rápido, é matar
  // SEM OLHAR — a mão fica livre para desviar. Num campo minado com kamikazes em cima de você,
  // isso é uma troca de verdade, e não um upgrade.
  enxame: {
    id: 'enxame', name: 'ENXAME', bullet: 'shotEnxame', bulletScale: 1, rate: 4, speed: 170, damage: 1, pellets: 1, spread: 6, ammo: null, range: null,
    homing: { turn: 80, range: 150 },
  },

  // A MINI-GUN. Ela MATAVA o chefão da Fase 1 sozinha (playtest do Henrique): 18 tiros por
  // segundo, sem custo nenhum, disponíveis no frame em que o dedo desce. Não havia decisão —
  // havia um botão de vencer.
  //
  // O nerf NÃO foi no dano. Baixar o dano faria dela uma pulse pior e ninguém a pegaria mais; o
  // problema nunca foi o quanto ela dá, foi ela não COBRAR nada. Agora ela cobra duas coisas: o
  // cano precisa GIRAR (custo de abrir fogo) e ele ESQUENTA (custo de manter). O DPS de pico
  // continua brutal — ele só não é mais grátis nem eterno.
  //
  // No FLAP o gatilho é automático (a mão está na altitude): a HMG entra girando sozinha e
  // esquenta sozinha. Ali ela é uma arma que se GASTA, e é assim que tem que ser.
  hmg: {
    id: 'hmg', name: 'HMG', bullet: 'shotHmg', bulletScale: 0.85, rate: 18, speed: 340, damage: 1, pellets: 1, spread: 5, ammo: 200, range: null,
    // ~3s de fogo cheio até travar; 1.6s travada; e o calor leva ~6.5s para sair inteiro.
    //
    // ⚠️ O `cool` É A TRAVA DO EXPLOIT, E O NÚMERO FOI MEDIDO, NÃO CHUTADO.
    //
    // Ele estava em 0.28/s, e a sonda (`scripts/probe-hmg.mjs`) mostrou o furo: tamborilando o
    // gatilho (0.4s liga / 0.4s desliga) o calor subia só +0.026 por ciclo — a dissipação comia
    // quase tudo o que a rajada punha. O jogador travava a arma NUNCA, e a munição acabava antes
    // de o calor chegar perto do teto. O nerf existia no papel e não existia em jogo.
    //
    // A 0.15/s a mesma tamborilada acumula ~+0.08 por ciclo e trava em ~10s. É exatamente a
    // promessa que a arma faz: tamborilar ADIA o travamento, não o evita.
    spin: { up: 0.55, idleRate: 0.22, down: 0.9, heatPerShot: 0.024, cool: 0.15, lock: 1.6 },
  },
  // A shotgun cospe FOGO: leque de estilhaços ardendo em vermelho e amarelo. É a arma de
  // chegar perto — o visual precisa gritar isso.
  shotgun: { id: 'shotgun', name: 'SHOTGUN', bullet: 'blast', bulletAnim: 'blast-burn', bulletScale: 1, rate: 2.2, speed: 210, damage: 1, pellets: 5, spread: 32, ammo: 40, range: 96 },

  // ─── AS ARMAS-BASE DO RÓSTER v2 (tabela aprovada pelo Henrique, 2026-07-17). ───
  //
  // A régua é a pulse (7 dps, reta, infinita). Cada uma é forte num eixo e fraca no oposto —
  // sidegrades, nunca upgrades. Auditoria de balanceamento no scratchpad da sessão.
  //
  //  tracer      7 dps no casco grande, 3.5 no alvo pequeno (só 1 dos 2 raios conecta)
  //  obus        5 dps que chegam de uma vez — pune tudo que fica parado, erra tudo que anda
  //  agulha      6 dps quase-instantâneos — nunca chega tarde no batedor, rala no casco
  //  salva       6.2 dps médios ADIANTADOS na janela (6 de dano em 0.16s, depois 0.8s exposta)
  //  perfurante  5 dps por alvo, × cada inimigo na linha — a fila inteira paga
  //  bateria     8 dps de perto; a divergência de ±2° abre o feixe com a distância
  //  lamina      4 dps numa faixa ALTA — perdoa a mira, não recompensa ela

  // O TRAÇANTE DUPLO do jato (spec do Henrique, 2026-07-18): tiro DUPLO CADENCIADO simulando
  // munição traçante — o risco fino vermelho/laranja do `tracerRound` (BootScene), não um raio
  // de energia. Cadência 3.5, não 4: "cadenciado" é rajada com ritmo, e a base tem que ser
  // COMUM E SIMPLES — boa o bastante para jogar, fraca o bastante para o jogador caçar pickups.
  tracer: {
    id: 'tracer', name: 'TRAÇANTE', bullet: 'tracerRound', bulletScale: 1, rate: 3.5, speed: 420,
    damage: 1, pellets: 2, spread: 0, ammo: null, range: null,
    muzzles: [{ dy: -2, angle: 0 }, { dy: 2, angle: 0 }],
  },
  obus: {
    id: 'obus', name: 'OBUS', bullet: 'shotObus', bulletScale: 1.7, rate: 1, speed: 150,
    damage: 5, pellets: 1, spread: 0, ammo: null, range: null,
    // O glow é só figurino (blend ADD + pulso de ALPHA — nunca de escala, que arrastaria a
    // hitbox de mundo junto): 5 de dano viajando a 150px/s tem que parecer carregado.
    glow: true, muzzleFlash: 4,
  },
  agulha: {
    id: 'agulha', name: 'AGULHA', bullet: 'shotAgulha', bulletScale: 0.7, rate: 6, speed: 500,
    damage: 1, pellets: 1, spread: 0, ammo: null, range: null,
  },
  // Dano 2, não 1: com dano 1 a média do ciclo (3 tiros + 0.8s de pausa) caía a 3.1 dps — abaixo
  // de qualquer régua. A 2, a janela cospe 6 de dano em 0.16s e o ciclo fecha em ~6.2 dps.
  salva: {
    id: 'salva', name: 'SALVA', bullet: 'shotSalva', bulletScale: 1, rate: 1.25, speed: 340,
    damage: 2, pellets: 1, spread: 0, ammo: null, range: null,
    burst: { count: 3, interval: 0.08 },
  },
  perfurante: {
    id: 'perfurante', name: 'PERFURANTE', bullet: 'shotPerfurante', bulletScale: 1.1, rate: 2.5, speed: 300,
    damage: 2, pellets: 1, spread: 0, ammo: null, range: null,
    pierce: true,
  },
  bateria: {
    id: 'bateria', name: 'BATERIA', bullet: 'shotBateria', bulletScale: 0.85, rate: 2, speed: 320,
    damage: 1, pellets: 4, spread: 0, ammo: null, range: null,
    muzzles: [{ dy: -5, angle: -2 }, { dy: -2, angle: -0.7 }, { dy: 2, angle: 0.7 }, { dy: 5, angle: 2 }],
  },
  // Teal, não ciano puro nem magenta: é tecnologia ALIEN na mão do jogador — parente da cor do
  // Arauto, longe da cor do inimigo (armadilha 24: a cor tem dono). O teal agora é ASSADO na
  // textura desenhada em código (`shotLamina`, 11×19 — já na altura de mundo que o antigo
  // stretchY 3.2 entregava; hitbox igual, sem esticão borrado nem tint por cima).
  lamina: {
    id: 'lamina', name: 'LÂMINA', bullet: 'shotLamina', bulletScale: 1, rate: 2,
    speed: 260, damage: 2, pellets: 1, spread: 0, ammo: null, range: null,
  },

  // ─── PROTÓTIPO DAS CARTAS (feat/cartas-preview, 27/09): as bases das DUAS linhagens. ───
  // Tiro SIMPLES — é a carta que dobra. Números provisórios: o balanceamento é etapa própria.
  // OS TIROS LASER (04/10, ele: *"muito grossos e desproporcionais, precisamos deixá-los mais com cara de tiro
  // laser"*): desenhados à mão, 7×1, só a ponta acesa (o "G · BRASA" da folha `folhas/2026-10-04/tiros/`), e SEM o halo
  // — era o rastro de halo que engrossava o traçante. Sem o PNG, o traçante em código (`tracerRound`).
  baseHumana: {
    id: 'baseHumana', name: 'TRAÇANTE', bullet: 'tiroLaserHumana', bulletScale: 1, rate: 4.5, speed: 420,
    damage: 1, pellets: 1, spread: 0, ammo: null, range: null, semHalo: true,
  },
  baseAlien: {
    id: 'baseAlien', name: 'PULSO ALIEN', bullet: 'tiroLaserAlien', bulletScale: 1, rate: 4.5, speed: 360,
    damage: 1, pellets: 1, spread: 0, ammo: null, range: null, semHalo: true,
  },
};

/**
 * Dispara a arma equipada, gasta munição e volta para a base ao esgotar —
 * o modelo Metal Slug (docs/GDD.md).
 *
 * Projéteis vivem num pool: reciclar em vez de instanciar/destruir não é otimização
 * prematura, é a arquitetura que impede o GC de travar o navegador.
 */
export class WeaponSystem {
  readonly bullets: Phaser.Physics.Arcade.Group;

  private weapon: WeaponDef = WEAPONS.pulse;
  private ammo: number | null = null;
  private cooldown = 0;
  /** The ship's own shot sound (block SOUND: each ship its timbre); one per trigger pull, however many muzzles. */
  somDoTiro: string | null = null;
  /**
   * THE ROTARY GUN SOUND (16/11, the TERMINUS — his idea, sheet 7): instead of a sound per shot, the barrels spin up when
   * the trigger is pressed, the held fire is a loop, and on the RELEASE they spin down and the A1 ARRIVES (the A-10 buzz,
   * the sound that travelled), its size growing with the burst up to a cap (`chegadaDaRajada`). `chegada()` picks the
   * arrival by the place (the peak in the air, the hull burst in space). Only the sound: the weapon's numbers are the same.
   */
  somRotativo: { arranque: string; laco: string; parada: string; chegada: () => string } | null = null;
  private rotLaco: Laco | null = null;
  private rotGirando = false;
  private rotDisparos = 0;
  /**
   * A arma BASE — a infinita, para a qual sempre se volta (ao morrer, ao acabar a munição).
   *
   * Era `'pulse'` cravado em dois lugares. Com a escolha de nave, a base passou a ser uma
   * PROPRIEDADE DA NAVE: quem escolheu a Lança não pode ser devolvido à Pulse ao morrer — isso
   * apagaria a escolha dele justamente no momento em que ela mais importa.
   */
  private baseId = 'pulse';

  /** Tiros já disparados da RAJADA atual (só armas com `burst`). */
  private burstShots = 0;

  /** Giro do cano: 0 = parado, 1 = cadência cheia. Só as armas com `spin` o usam. */
  private spool = 0;
  /** Calor: 0 = frio, 1 = superaquecida. */
  private heat = 0;
  /** Segundos que faltam de trava por superaquecimento. > 0 = a arma não atira. */
  private lock = 0;

  /** UM emissor de clarão, reaproveitado. Criar um por tiro vazaria memória. */
  private readonly muzzle: Phaser.GameObjects.Particles.ParticleEmitter;

  /**
   * O HALO dos projéteis do jogador — UM emissor por FAMÍLIA DE COR, nunca um por tiro
   * (armadilha nº 5). O bolt de 11×6px em escala 1 se perdia no ruído da luta: o jogador
   * precisa distinguir de RELANCE os próprios tiros (ciano/quente, brilho aditivo) dos
   * inimigos (magenta — a cor de perigo tem dono, armadilha 24).
   *
   * A partícula nasce NA posição do projétil com vida de 50ms: a 300px/s isso é um halo
   * de ~15px que acompanha o tiro, NÃO uma cauda — e como os projéteis vizinhos da HMG
   * nascem a ~19px um do outro, os halos nunca se fundem num feixe contínuo (a barra
   * única leria como laser — a mesma armadilha da estela dos meteoros, nº 31).
   *
   * Duas cores porque o TRAÇANTE é laranja por decisão de design (munição de canhão, não
   * raio de energia — makeTracerRound): um halo ciano nele mentiria sobre o que ele é.
   */
  private readonly glowCyan: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly glowWarm: Phaser.GameObjects.Particles.ParticleEmitter;

  /**
   * O rastro do ENXAME — UM emissor para todos os teleguiados (armadilha nº 5: nunca um por
   * tiro). A CURVA é a identidade da arma inteira (HomingDef) e era invisível: o projétil
   * corrigia o rumo e ninguém via a correção. O rastro curto é o que a desenha no ar.
   */
  private readonly homingTrail: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(private readonly scene: Phaser.Scene) {
    this.bullets = scene.physics.add.group({
      defaultKey: 'bolt',
      maxSize: 128,
      allowGravity: false,
      // Depth 1 (07/10): a TINTA da lula (0,5) nunca esconde um tiro — nem o do jogador (spec F3 §2.3).
      createCallback: (o) => (o as Phaser.Physics.Arcade.Sprite).setDepth(1),
    });

    this.muzzle = scene.add
      .particles(0, 0, 'flash', {
        lifespan: 90,
        speed: { min: 0, max: 20 },
        scale: { start: 0.5, end: 0 },
        alpha: { start: 0.9, end: 0 },
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(20);

    // TEAL, nunca magenta: teleguiado é tecnologia ALIEN na mão do JOGADOR — a cor tem dono
    // (armadilha 24), e magenta diria "tiro que me mata". Vida de 120ms: rastro CURTO, que
    // mostra a correção de rota sem virar a cauda longa — essa é assinatura de chefão.
    this.homingTrail = scene.add
      .particles(0, 0, 'spark', {
        lifespan: 120,
        speed: { min: 0, max: 12 },
        scale: { start: 1.1, end: 0 },
        alpha: { start: 0.9, end: 0 },
        tint: [0x5ef2d8, 0x2fbfae],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(19);

    const halo = {
      lifespan: 40,
      speed: 0,
      scale: { start: 1.4, end: 0.3 },
      alpha: { start: 0.28, end: 0 },
      blendMode: 'ADD' as const,
      emitting: false,
    };
    this.glowCyan = scene.add
      .particles(0, 0, 'spark', { ...halo, tint: [0x3ee0f0, 0xb5f7ff] })
      .setDepth(18);
    this.glowWarm = scene.add
      .particles(0, 0, 'spark', { ...halo, tint: [0xff7a2a, 0xffd9a0] })
      .setDepth(18);
    WeaponSystem.garantirLuz(scene);
  }

  /**
   * 25/11 — EVERY SHOT IS A TRACER (him: *"quero que os projéteis da nave (todas as naves) sejam luminosos, como se fossem
   * traçantes... assim, atirar pode guiar um pouco o caminho, mas é uma luz branda"*): each live shot carries a soft
   * additive light (its family's colour), above the Beast's dark. `profundidadeTiro` lifts the shots themselves over the
   * dark while it is on (the scene sets it): the dark is an opaque layer at depth 5, and the shots at 1 vanished under it.
   */
  static readonly LUZ_ALFA = 0.3;
  static readonly LUZ_ESCALA = 0.75;
  static readonly LUZ_PROF = 5.6;
  profundidadeTiro = 1;
  private readonly luzes = new Map<Phaser.Physics.Arcade.Sprite, Phaser.GameObjects.Image>();

  private static garantirLuz(scene: Phaser.Scene): void {
    if (scene.textures.exists('luzTracante')) return;
    const tex = scene.textures.createCanvas('luzTracante', 32, 32);
    if (!tex) return;
    const ctx = tex.getContext();
    const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 15);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    tex.refresh();
  }

  /** The tracer light of a shot that was just fired (`cor` = its family's tint). */
  private acender(b: Phaser.Physics.Arcade.Sprite, cor: number): void {
    let l = this.luzes.get(b);
    if (!l) {
      l = this.scene.add.image(b.x, b.y, 'luzTracante').setBlendMode(Phaser.BlendModes.ADD).setDepth(WeaponSystem.LUZ_PROF);
      this.luzes.set(b, l);
    }
    l.setPosition(b.x, b.y).setTint(cor).setScale(WeaponSystem.LUZ_ESCALA).setAlpha(WeaponSystem.LUZ_ALFA).setVisible(true);
    b.setDepth(this.profundidadeTiro);
  }

  /** The tracer colour of the equipped weapon's family (warm / cyan / the plain light of the lasers and cards). */
  private static corDaLuz(kind: 'cyan' | 'warm' | null, tint?: number): number {
    if (kind === 'warm') return 0xffc98a;
    if (kind === 'cyan') return 0x9eeeff;
    return tint ?? 0xfff0dc;
  }

  get current(): WeaponDef {
    return this.weapon;
  }

  get ammoLeft(): number | null {
    return this.ammo;
  }

  // ─── Estado do cano giratório (o HUD precisa VER isto) ──────────────────────
  //
  // Uma arma que trava sem avisar é um bug aos olhos de quem joga. O jogador tem que ver o calor
  // subir para poder decidir soltar o gatilho — é o mesmo princípio do telégrafo dos inimigos:
  // ninguém pode ser punido por algo que não teve como enxergar (docs/GDD.md pilar 3).

  /** A arma equipada tem cano giratório? */
  get hasSpin(): boolean {
    return this.weapon.spin !== undefined;
  }

  /** 0..1 — o quanto o cano já girou. */
  get spoolPct(): number {
    return this.spool;
  }

  /** 0..1 — o quanto ela esquentou. */
  get heatPct(): number {
    return this.heat;
  }

  /** Travada por superaquecimento agora? */
  get overheated(): boolean {
    return this.lock > 0;
  }

  equip(id: string): void {
    const def = WEAPONS[id];
    if (!def) return;
    this.weapon = def;
    this.ammo = def.ammo;
    // Trocar de arma esfria e para o cano: o calor é DA ARMA, não do jogador. Sem isto, pegar
    // uma cápsula no meio de uma rajada entregaria a arma nova já quente (ou já travada).
    this.spool = 0;
    this.heat = 0;
    this.lock = 0;
    // A rajada também zera: trocar de arma no meio de uma salva não pode herdar a contagem.
    this.burstShots = 0;
  }

  /** Define a arma da NAVE e já a equipa. Chamado uma vez, ao montar a fase. */
  setBase(id: string): void {
    if (!WEAPONS[id]) return;
    this.baseId = id;
    this.equip(id);
  }

  /** Volta para a arma da nave. É o "perdeu a especial" do modelo Metal Slug. */
  equipBase(): void {
    this.equip(this.baseId);
  }

  /**
   * `wantsToFire` já vem resolvido pela cena (o gatilho, e a trava do chefão).
   *
   * `targets` são os alvos VÁLIDOS da perseguição (inimigos e chefão — nunca rocha). A cena os
   * fornece; a arma não sabe o que é um inimigo, só que aquilo ali é uma coisa em que se mira.
   */
  update(
    dtReal: number,
    wantsToFire: boolean,
    x: number,
    y: number,
    targets: Phaser.Physics.Arcade.Sprite[] = [],
  ): void {
    // (the cadence, the barrels, the heat and the homing: all in the slow motion, when there is one)
    const dt = dtReal * this.ritmo;
    this.aplicarRitmo();
    this.cooldown -= dt;

    // A correção de rumo roda TODO frame, mesmo sem o gatilho: os projéteis já no ar continuam
    // caçando depois de o jogador ter soltado o botão. (25/11: not while the Beast's heart is stopped — frozen.)
    if (!this.congelado) this.steer(dt, targets);

    // O figurino também: o rastro do enxame e o pulso do obus não dependem do gatilho.
    this.tickFx();

    const spin = this.weapon.spin;
    if (spin) this.updateSpin(dt, wantsToFire, spin);

    // Travada: o gatilho não faz nada. É o preço de ter segurado o dedo.
    const podeAtirar = wantsToFire && this.lock <= 0;
    // the rotary gun's sound follows the TRIGGER (pressed / released), not each shot
    if (this.somRotativo) {
      if (podeAtirar && !this.rotGirando) this.girarRotativa();
      else if (!podeAtirar && this.rotGirando) this.pararRotativa(true);
    }

    if (!podeAtirar || this.cooldown > 0) {
      this.cull();
      return;
    }

    // A CADÊNCIA É O GIRO. Com o cano parado a HMG cospe a `idleRate` da cadência cheia — ela
    // atira, só que devagar. Zero tiro enquanto gira seria um atraso morto, e atraso morto num
    // shmup parece input engolido; uma arma que ACELERA é uma arma que se sente girando.
    const rate = spin
      ? Phaser.Math.Linear(this.weapon.rate * spin.idleRate, this.weapon.rate, this.spool)
      : this.weapon.rate;

    // RAJADA: dentro dela o intervalo é curto; ao fechar a contagem entra a pausa (1/rate).
    // O dano é ADIANTADO na janela — e a pausa é o preço, não um defeito.
    const burst = this.weapon.burst;
    if (burst) {
      this.burstShots++;
      if (this.burstShots < burst.count) {
        this.cooldown = burst.interval;
      } else {
        this.cooldown = 1 / rate;
        this.burstShots = 0;
      }
    } else {
      this.cooldown = 1 / rate;
    }
    this.shoot(x, y);
    if (this.somRotativo) this.rotDisparos++;
    else if (this.somDoTiro) Som.tocar(this.somDoTiro, { x });

    if (spin) {
      this.heat += spin.heatPerShot;
      if (this.heat >= 1) this.overheat(spin, x, y);
    }

    if (this.ammo !== null) {
      this.ammo--;
      // Munição esgotada: volta para a arma DA NAVE, nunca fica sem tiro.
      if (this.ammo <= 0) this.equipBase();
    }

    this.cull();
  }

  /**
   * O cano gira e esquenta.
   *
   * As duas grandezas correm em sentidos OPOSTOS quando o gatilho está solto — e é essa assimetria
   * que é a mecânica inteira:
   *
   *   o GIRO cai rápido (`down` ≈ 1s)   → soltar o gatilho custa o pique. Pune alternar de alvo.
   *   o CALOR cai devagar (`cool`)      → soltar o gatilho NÃO desfaz o estrago. Pune a rajada longa.
   *
   * Se o calor caísse tão rápido quanto o giro, tamborilar o dedo seria fogo cheio de graça e o
   * nerf viraria enfeite (ver SpinDef).
   */
  private updateSpin(dt: number, firing: boolean, spin: SpinDef): void {
    if (this.lock > 0) {
      this.lock -= dt;
      this.spool = 0;
      // O calor DRENA durante a trava, e ela dura exatamente o tempo de zerá-lo: a arma volta
      // FRIA. Sair da trava ainda quente travaria de novo em dois tiros — o jogador leria isso
      // como a arma tendo quebrado, não como uma regra.
      this.heat = Math.max(0, this.heat - dt / spin.lock);
      return;
    }

    if (firing) {
      this.spool = Math.min(1, this.spool + dt / spin.up);
      return;
    }

    this.spool = Math.max(0, this.spool - dt / spin.down);
    this.heat = Math.max(0, this.heat - spin.cool * dt);
  }

  /**
   * O rumo dos projéteis teleguiados, um frame de cada vez.
   *
   * ⚠️ **A CURVA É LIMITADA, E É AÍ QUE MORA O BALANCEAMENTO.** Apontar a velocidade direto para o
   * alvo (o jeito óbvio) daria um projétil que NUNCA erra nada — e aí mirar deixaria de ser uma
   * habilidade do jogo. Aqui ele só pode virar `turn` graus por segundo: contra o cargueiro isso é
   * infinito, contra um batedor cruzando é pouco. É o mesmo princípio da ACELERAÇÃO do kamikaze
   * (EnemySystem): perseguir por incremento dá INÉRCIA, e a inércia é o que transforma
   * perseguição em padrão — para os dois lados.
   */
  private steer(dt: number, targets: Phaser.Physics.Arcade.Sprite[]): void {
    if (targets.length === 0) return;

    for (const obj of this.bullets.getChildren()) {
      const b = obj as Phaser.Physics.Arcade.Sprite;
      if (!b.active) continue;

      const homing = b.getData('homing') as HomingDef | undefined;
      if (!homing) continue;

      const alvo = this.nearest(b, targets, homing.range);
      // Sem alvo no raio, ele segue reto. Um projétil que gira no vazio procurando alguém parece
      // um bug — e, pior, ele acabaria mirando alguma coisa que entrou na tela depois, atrás dele.
      if (!alvo) continue;

      const body = b.body as Phaser.Physics.Arcade.Body;
      const speed = (b.getData('speed') as number) * this.ritmo;

      const atual = Math.atan2(body.velocity.y, body.velocity.x);
      const desejado = Phaser.Math.Angle.Between(b.x, b.y, alvo.x, alvo.y);

      // O passo é limitado — é ISTO que faz a arma errar o que é rápido.
      const passo = Phaser.Math.DegToRad(homing.turn) * dt;
      const novo = atual + Phaser.Math.Clamp(
        Phaser.Math.Angle.Wrap(desejado - atual),
        -passo,
        passo,
      );

      body.setVelocity(Math.cos(novo) * speed, Math.sin(novo) * speed);
      b.setRotation(novo);
    }
  }

  /** O alvo mais próximo dentro do raio. Nada no raio = null (e o projétil segue reto). */
  private nearest(
    b: Phaser.Physics.Arcade.Sprite,
    targets: Phaser.Physics.Arcade.Sprite[],
    range: number,
  ): Phaser.Physics.Arcade.Sprite | null {
    let melhor: Phaser.Physics.Arcade.Sprite | null = null;
    let menor = range * range;

    for (const t of targets) {
      if (!t.active) continue;

      const dx = t.x - b.x;
      const dy = t.y - b.y;
      const d2 = dx * dx + dy * dy;

      if (d2 < menor) {
        menor = d2;
        melhor = t;
      }
    }

    return melhor;
  }

  /** SUPERAQUECEU: trava, solta um jorro de fagulhas e para o cano. */
  private overheat(spin: SpinDef, x: number, y: number): void {
    this.lock = spin.lock;
    this.heat = 1;
    this.spool = 0;

    // O travamento tem que ser um EVENTO, não um silêncio. Sem o esguicho, "a arma parou de
    // atirar" é indistinguível de um bug de input.
    this.muzzle.explode(14, x, y);
    this.scene.cameras.main.shake(120, 0.004);
  }

  /** The trigger went down: the barrels spin up and the held fire loops (fading in under the spin-up). */
  private girarRotativa(): void {
    const r = this.somRotativo;
    if (!r) return;
    this.rotGirando = true;
    this.rotDisparos = 0;
    Som.tocar(r.arranque);
    this.rotLaco?.parar(0);
    this.rotLaco = Som.laco(r.laco, 0);
    this.rotLaco?.volume(1, ROTATIVA_LACO_ENTRA_MS);
  }

  /**
   * The trigger came up (or the gun must go quiet): the loop stops, the barrels spin down, and — `comChegada` — the A1
   * arrives a moment later, as big as the burst was (capped). The pause and the death call it without the arrival.
   */
  pararRotativa(comChegada: boolean): void {
    const r = this.somRotativo;
    if (!r || !this.rotGirando) return;
    this.rotGirando = false;
    this.rotLaco?.parar(40);
    this.rotLaco = null;
    if (!comChegada) return;
    Som.tocar(r.parada);
    const { forca, fracao } = chegadaDaRajada(this.rotDisparos);
    this.scene.time.delayedCall(ROTATIVA_CHEGADA_MS, () => Som.tocar(r.chegada(), { forca, fracao }));
  }

  /** Every projectile that left the ship's pool (the shots and the cards' projectiles): the dev fight recorder's count. */
  disparos = 0;

  private shoot(x: number, y: number): void {
    const { pellets, spread, speed, damage, muzzles } = this.weapon;

    // Bocas paralelas substituem o leque: n canos lado a lado, cada um com seu desvio fixo.
    const tiros = muzzles ? muzzles.length : pellets;

    for (let i = 0; i < tiros; i++) {
      const boca = muzzles?.[i];
      const b = this.bullets.get(x, y + (boca?.dy ?? 0)) as Phaser.Physics.Arcade.Sprite | null;
      if (!b) {
        // Pool cheio: o tiro some sem aviso. É a explicação mais provável para "às vezes o
        // projétil não sai" — e sem este log ninguém descobre.
        if (import.meta.env.DEV) console.warn('[armas] pool cheio, tiro descartado');
        return;
      }
      this.disparos++;

      b.setActive(true).setVisible(true);
      b.body!.enable = true;

      // O pool é um só; a textura (ou a animação) muda conforme a arma equipada.
      b.anims.stop();

      if (this.weapon.bulletAnim && this.scene.anims.exists(this.weapon.bulletAnim)) {
        b.play(this.weapon.bulletAnim);
        // Fase aleatória: os 5 estilhaços do leque ardendo em uníssono parecem um objeto só.
        b.anims.setProgress(Math.random());
      } else {
        // Sem o PNG do laser (04/10), o traçante desenhado em código — o tiro nunca vira o quadrado verde do Phaser.
        b.setTexture(this.scene.textures.exists(this.weapon.bullet) ? this.weapon.bullet : 'tracerRound');
      }

      // Escala por eixo: a lâmina é ALTA (scaleY próprio) — e a hitbox de mundo acompanha a
      // escala do sprite, então a faixa alta dela sai daqui de graça.
      //
      // `stretchX` é peso VISUAL: estica só o desenho no eixo do voo (a Lança de dano 3 lia
      // igual à Pulse de dano 1). A hitbox compensa logo abaixo — nada de gameplay muda.
      const stretch = this.weapon.stretchX ?? 1;
      b.setScale(
        this.weapon.bulletScale * stretch,
        this.weapon.bulletScaleY ?? this.weapon.bulletScale,
      );
      if (this.weapon.tint !== undefined) b.setTint(this.weapon.tint);
      else b.clearTint();
      // GLOW: blend aditivo (energia, não adesivo) + marca para o pulso de alpha do tickFx().
      // Setado a CADA disparo — o pool é compartilhado, e o release() também limpa.
      b.setBlendMode(this.weapon.glow ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL);
      b.setAlpha(1);
      b.setData('glow', this.weapon.glow === true);
      // O halo aditivo (tickFx): por FAMÍLIA de cor — o traçante, o fogo da shotgun e os tiros
      // desenhados em tons quentes (lança dourada, pelota laranja, cápsula da HMG, obus) são
      // quentes por design; o resto é ciano, a cor do jogador. Teleguiado não ganha halo:
      // o rastro teal dele já desenha a curva, e brilho sobre brilho vira mancha.
      const quente = ['tracerRound', 'blast', 'shotLance', 'shotSpread', 'shotHmg', 'shotObus'].includes(
        this.weapon.bullet,
      );
      b.setData('glowKind', this.weapon.homing || this.weapon.semHalo ? null : quente ? 'warm' : 'cyan');
      // (the light takes the shot's own family even where the particle halo is off — the lasers, the homing)
      this.acender(b, WeaponSystem.corDaLuz(quente ? 'warm' : 'cyan', this.weapon.tint));
      // Hitbox derivada da arte, e generosa: bala fina com corpo justo erra o que devia acertar.
      // O PISO de 3px existe pelo traçante (8×1): a 90% da arte, o corpo dele teria ~1px de
      // altura e atravessaria inimigo sem tocar — visualmente acertando.
      //
      // O ÷stretch desfaz o esticão visual: o setSize é em px LOCAIS e o corpo escala junto com
      // o sprite, então dividir pelo stretch devolve o MESMO tamanho de mundo de antes (o truque
      // do míssil do TerrainSystem). O visual cresceu, a hitbox não — balanceamento fechado.
      b.body!.setSize(Math.max(b.width * 0.9, 3) / stretch, Math.max(b.height * 0.9, 3));
      // O SLOT REUSADO GUARDA A CAIXA VELHA (03/11): até o próximo passo da física, o corpo fica onde a bala anterior
      // morreu. O acerto pelo desenho da Serpente (`tirosNoCorpo`) lê a caixa NO MESMO quadro em que a bala nasce — e a
      // anterior tinha morrido no corpo dela: a nova "acertava" na boca do canhão e sumia, em cadeia. O `reset` traz a
      // caixa para a boca. Antes do `setVelocity`: o `reset` zera a velocidade.
      (b.body as Phaser.Physics.Arcade.Body).reset(b.x, b.y);

      b.setData('damage', damage);
      // O pool é um só: um slot que foi míssil de carta tem que voltar a ser tiro da NAVE.
      b.setData('origem', null);
      b.setData('forma', this.weapon.forma ?? 1);
      // Perfurante: o projétil não morre no inimigo, mas fere cada um só 1× — o Set guarda quem
      // já pagou. Setado a CADA disparo (o pool é compartilhado; um slot que foi perfurante não
      // pode continuar atravessando quando virar bala de pulse).
      b.setData('pierce', this.weapon.pierce === true);
      b.setData('hits', this.weapon.pierce ? new Set<Phaser.GameObjects.GameObject>() : null);
      // Origem guardada para medir o alcance percorrido.
      b.setData('ox', x);
      b.setData('oy', y);
      b.setData('range', this.weapon.range);

      // A perseguição viaja NO PROJÉTIL, não na arma: o pool é compartilhado, e um tiro disparado
      // pela nave alienígena tem que continuar caçando mesmo depois de o jogador ter trocado de
      // arma no meio do voo (uma cápsula de HMG pega no chão não pode "desligar" o que já saiu).
      //
      // `speed` é guardada porque a curva PRESERVA o módulo da velocidade — ela só gira o vetor.
      // Sem isto, `Math.cos(a) * speed` leria `undefined` e o projétil pararia no ar.
      b.setData('homing', this.weapon.homing);
      b.setData('speed', speed);

      // Boca paralela: ângulo FIXO do cano (traçantes paralelos tremidos não são traçantes).
      // Leque: centrado em 0°, pellets ímpares saem retos no meio.
      let angle: number;
      if (boca) {
        angle = boca.angle;
      } else {
        const t = pellets === 1 ? 0 : i / (pellets - 1) - 0.5;
        angle = t * spread + Phaser.Math.FloatBetween(-spread * 0.06, spread * 0.06);
      }
      const rad = Phaser.Math.DegToRad(angle);

      b.setVelocity(Math.cos(rad) * speed * this.ritmo, Math.sin(rad) * speed * this.ritmo);
      b.setData('ritmo', this.ritmo);
      b.anims.timeScale = this.ritmo;
      b.setRotation(rad);
    }

    // O flash de boca é o COICE visual: a Lança e o obus estouram mais partículas — metade do
    // que separa "tiro pesado" de "tiro comum", sem tocar em nenhum número de gameplay.
    this.muzzle.explode(this.weapon.muzzleFlash ?? 2, x, y);
    this.scene.cameras.main.shake(40, 0.0015);
  }

  /**
   * O figurino que roda TODO frame: o rastro do ENXAME e o pulso do obus.
   *
   * O rastro nasce recuado 6px pelo ângulo do voo — senão ele nasce em cima do nariz e o
   * projétil voa "dentro" da própria cauda (a mesma conta da fumaça do míssil, TerrainSystem).
   * Como a fase de cada teleguiado muda a cada frame de correção, é o rastro que torna a curva
   * VISÍVEL — e a curva é a arma.
   */
  private tickFx(): void {
    const t = this.scene.time.now;

    for (const obj of this.bullets.getChildren()) {
      const b = obj as Phaser.Physics.Arcade.Sprite;
      if (!b.active) continue;

      // O rastro teal é da arma TELEGUIADA da nave. Projétil de carta guiado (o tiro do drone) não arrasta cauda: ele
      // tem a cor da linhagem, e um rastro teal atrás do tiro laranja da humana leria como duas coisas.
      if (b.getData('homing') && !b.getData('origem')) {
        this.homingTrail.emitParticleAt(
          b.x - Math.cos(b.rotation) * 6,
          b.y - Math.sin(b.rotation) * 6,
        );
      }

      // the tracer light follows its shot (and the shot climbs over the dark while it is on)
      this.luzes.get(b)?.setPosition(b.x, b.y);
      if (b.depth !== this.profundidadeTiro) b.setDepth(this.profundidadeTiro);

      // O halo de legibilidade: uma partícula por projétil por frame, NA posição dele.
      const haloKind = b.getData('glowKind') as 'cyan' | 'warm' | null;
      if (haloKind === 'cyan') this.glowCyan.emitParticleAt(b.x, b.y);
      else if (haloKind === 'warm') this.glowWarm.emitParticleAt(b.x, b.y);

      // O PULSO do obus: SÓ alpha — nunca escala, que arrastaria a hitbox de mundo junto.
      // A fase vem da origem do tiro (`ox`), senão dois obuses no ar pulsariam em uníssono.
      if (b.getData('glow') === true) {
        b.setAlpha(0.75 + 0.25 * Math.sin(t * 0.02 + (b.getData('ox') as number)));
      }
    }
  }

  /**
   * Um projétil de CARTA (míssil, flare, tiro do drone, estilhaço). Não passa por cadência, munição nem calor: quem
   * decide quando sai é a carta. Tudo o que o `shoot()` seta por disparo é setado aqui também — o pool é um só.
   */
  disparar(p: ProjetilExtra): Phaser.Physics.Arcade.Sprite | null {
    const b = this.bullets.get(p.x, p.y) as Phaser.Physics.Arcade.Sprite | null;
    if (!b) {
      if (import.meta.env.DEV) console.warn('[armas] pool cheio, projétil de carta descartado');
      return null;
    }
    this.disparos++;
    b.setActive(true).setVisible(true);
    b.body!.enable = true;
    b.anims.stop();
    b.setTexture(p.textura);
    b.setScale(1);
    if (p.tint !== undefined) b.setTint(p.tint);
    else b.clearTint();
    b.setBlendMode(Phaser.BlendModes.NORMAL);
    b.setAlpha(1);
    b.setData('glow', false);
    b.setData('glowKind', null);
    this.acender(b, WeaponSystem.corDaLuz(null, p.tint));
    // O piso de 3px do traçante vale aqui: o tiro do drone é 6×1 e atravessaria inimigo sem tocar.
    b.body!.setSize(Math.max(b.width, 3), Math.max(b.height, 3));
    // (a caixa velha do slot reusado: ver o `shoot` — antes do `setVelocity`, o `reset` zera a velocidade)
    (b.body as Phaser.Physics.Arcade.Body).reset(b.x, b.y);
    b.setData('damage', p.dano);
    b.setData('pierce', false);
    b.setData('hits', null);
    b.setData('ox', p.x);
    b.setData('oy', p.y);
    b.setData('range', p.alcance ?? null);
    b.setData('homing', p.homing);
    b.setData('speed', p.velocidade);
    b.setData('origem', p.origem);
    b.setData('forma', 1);
    const rad = Phaser.Math.DegToRad(p.angulo);
    b.setVelocity(Math.cos(rad) * p.velocidade * this.ritmo, Math.sin(rad) * p.velocidade * this.ritmo);
    b.setData('ritmo', this.ritmo);
    b.setRotation(rad);
    return b;
  }

  /**
   * 03/12, THE SLOW MOTION (`StageBoss.ritmoDoTiro`, the Beast's slow wall): the speed of everything that leaves the ship. The shots already in the air
   * change with it (each remembers the pace it is flying at), so the fire stretches and catches up instead of starting and stopping.
   */
  ritmo = 1;
  private aplicarRitmo(): void {
    for (const o of this.bullets.getChildren()) {
      const b = o as Phaser.Physics.Arcade.Sprite;
      const r = (b.getData('ritmo') as number | undefined) ?? 1;
      if (!b.active || r === this.ritmo || b.getData('gelo')) continue;
      const v = (b.body as Phaser.Physics.Arcade.Body).velocity;
      b.setVelocity((v.x * this.ritmo) / r, (v.y * this.ritmo) / r);
      b.setData('ritmo', this.ritmo);
      b.anims.timeScale = this.ritmo;
    }
    if (this.rotLaco && this.rotRitmo !== this.ritmo) this.rotLaco.tom(Som.ritmoDaNave, 60);
    this.rotRitmo = this.ritmo;
  }
  private rotRitmo = 1;

  /** Devolve ao pool em vez de destruir. */
  /** 25/11, THE HEART STOPS (the Beast): the shots in the air are frozen by the scene; homing and range wait. */
  congelado = false;

  release(b: Phaser.Physics.Arcade.Sprite): void {
    b.setActive(false).setVisible(false);
    b.body!.enable = false;
    b.setVelocity(0, 0);
    // Sem isto, um slot que foi estilhaço de shotgun continuaria ardendo como bala de pulse.
    b.anims.stop();
    // E o figurino do glow: um slot que foi obus sairia brilhando (blend ADD) e pulsando
    // quando virar bala de pulse. O mesmo padrão do EnemySystem.release().
    b.setBlendMode(Phaser.BlendModes.NORMAL);
    b.setAlpha(1);
    b.setData('glow', false);
    // E o halo: um slot que foi ciano não pode continuar soltando brilho como bala reciclada.
    b.setData('glowKind', null);
    this.luzes.get(b)?.setVisible(false);
  }

  private cull(): void {
    for (const obj of this.bullets.getChildren()) {
      const b = obj as Phaser.Physics.Arcade.Sprite;
      if (!b.active) continue;

      // 04/12, him: *"Quero que os tiros parem na 'parede' da tela direita"* — it was 8 px past it (and see `contatoNaTela`)
      if (b.x >= GAME_WIDTH || b.x < -8 || b.y < -8 || b.y > 224) {
        this.release(b);
        continue;
      }

      // Alcance esgotado: o projétil se dissipa no ar. (25/11: a frozen shot has no range; it counts again from where it
      // resumes — the pile in front of the ship included.)
      const range = b.getData('range') as number | null;
      if (range === null || this.congelado) continue;

      const dx = b.x - (b.getData('ox') as number);
      const dy = b.y - (b.getData('oy') as number);
      if (dx * dx + dy * dy >= range * range) this.release(b);
    }
  }
}
