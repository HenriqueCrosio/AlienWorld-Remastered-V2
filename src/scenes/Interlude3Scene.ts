import Phaser from 'phaser';
import { ligarPausa } from '../pausa/abrirPausa';
import { RAPIDO, avancoRapido } from '../pausa/avancoRapido';
import { claraoDe } from '../systems/clarao/Clarao';
import { CLARAO } from '../systems/clarao/claraoRegras';
import { COLORS, GAME_WIDTH } from '../config';
import { Starfield } from '../Starfield';
import { Parallax } from '../Parallax';
import { CASCALHO_HANGAR, DESTROCOS_HANGAR, QUADROS_DA_QUEDA } from '../systems/destrocosHangar';
import { resetVariantCache } from '../art';
import { pixelText } from '../ui';
import { Fx } from '../systems/Fx';
import { Atmosfera } from '../systems/atmosfera/Atmosfera';
import { PERFIS } from '../systems/atmosfera/perfis';
import { Music } from '../systems/Music';
import { tocarFundo } from '../som/AmbienteDaFase';
import { lugarDaCena } from '../som/acustica';
import { CenaViva } from '../som/MundoVivo';
import { Som, type Laco } from '../som/Som';
import { naveDoSom, somDaNave, type NaveSom } from '../som/somDaNave';
import { SHIPS, DEFAULT_SHIP, naveEscolhida, visualDaNave } from '../ships';
import { mesaDaCutscene } from '../cartas';
import { ShipPanel } from '../ui/ShipPanel';
import { STAGES } from '../systems/StageDirector';
import type { HandlingMode } from './GameScene';

/** ms: the track fading out as a cutscene between stages opens (20/11: silence, only the effects and the place). */
const SAI_A_TRILHA_MS = 1500;
/** ms: his bed of the cutscene coming in as the track leaves (20/11). */
const ENTRA_O_FUNDO_MS = 2000;

/**
 * O HANGAR DO LEVIATÃ — a cutscene entre a Fase 3 e a Fase 4.
 *
 * ─── O QUE ELA FAZ PELA CAMPANHA ───
 *
 * As duas primeiras interludes destruíram o lugar DE ONDE o jogador veio (a Aurora implode, a
 * Doca cai). Esta inverte o verbo: o jogador não queima a ponte — ele é ENGOLIDO. A nave sai da
 * luta com a serpente danificada, perde potência e cai dentro do Leviatã. A ponte queimada desta
 * vez é a SAÍDA: a entrada colapsa atrás dele, e a única direção que resta é para dentro.
 *
 * O hangar guarda as CARCAÇAS DA FROTA ENGOLIDA — a Frota Morta da Fase 2, vista por dentro. É
 * daí que sai o painel de escolha: você não compra uma nave, você SALVA uma nave irmã do
 * cemitério. E é a única interlude com o róster completo (ROSTER_FINAL, 8 naves — entra a
 * BATERIA): é a última escolha da campanha, então nada fica guardado.
 *
 * ─── O DANO É POR CÓDIGO, NÃO POR ARTE (decisão de orçamento, 2026-07-19) ───
 *
 * A nave que chega é a REAL do jogador — qualquer uma das 8. Gerar arte "danificada" por nave
 * estouraria o saldo do PixelLab; fumaça (puff), fagulhas, o thrust falhando (timeScale da anim
 * sorteado) e o voo cambaleante (senoide em y e ângulo) vendem o dano para todas de graça.
 *
 * ─── AS JANELAS SÃO VAZADAS, E ISSO É O TRUQUE DA CENA ───
 *
 * A pintura passou pelo `scripts/instalar-cut3.mjs`: as cinco janelas foram VAZADAS por
 * preenchimento a partir de sementes (nunca limiar global — 20,5% da parede cai na mesma faixa
 * neutra do xadrez), e não têm nada pintado atrás. O starfield e o parallax REAIS do jogo vivem
 * em depth baixo e aparecem ATRAVÉS delas — o espaço lá fora se mexe de verdade. O convés já vem
 * PINTADO e opaco, então o retângulo de piso que existia por trás não é mais necessário.
 */
export class Interlude3Scene extends Phaser.Scene {
  private starfield!: Starfield;
  private parallax!: Parallax;
  private poeira: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
  private cascalho: { img: Phaser.GameObjects.Image; x: number; y: number; vx: number; vy: number; piso: number; quica: boolean }[] = [];
  private fx!: Fx;
  /** A névoa, a luz e o grão (spec 2026-09-25-atmosfera-engine-design.md). */
  private atm!: Atmosfera;

  private ship!: Phaser.GameObjects.Sprite;
  /** A criatura que substituiu o portão. Existe desde `create()`; morre no beat final. */
  private garganta?: Phaser.GameObjects.Sprite;
  /** Os 17 brilhos aditivos, um por lâmpada pintada na arte. */
  private luzes: Phaser.GameObjects.Rectangle[] = [];
  private banner!: Phaser.GameObjects.Text;
  private panel: ShipPanel | null = null;

  /** Fumaça do casco ferido e fagulhas da derrapagem — criados UMA vez (armadilha 5). */
  private fumaca!: Phaser.GameObjects.Particles.ParticleEmitter;
  private fagulhas!: Phaser.GameObjects.Particles.ParticleEmitter;
  private sputter?: Phaser.Time.TimerEvent;

  private faiscaEm = -Infinity;
  private score = 0;
  private handling: HandlingMode = 'diegetico';
  private naveId: string = DEFAULT_SHIP;
  /** THE SOUND (block SOUND, sheet 7): the ship's own engine while it limps in (it dies in the fall) */
  private somMotor: Laco | null = null;
  /** 03/12: the place around, alive on its own — above all while the player chooses (`regrasMundo.ts` `CENAS`) */
  private viva: CenaViva | null = null;
  private get naveSom(): NaveSom {
    return naveDoSom(this.naveId, naveEscolhida(this.registry).modelo);
  }
  private proxima = 4;
  private done = false;
  /** Ligado no impacto: daí em diante as 17 lâmpadas viram alarme (ver `pulsarLampadas`). */
  alarme = false;
  /** Os x dos 10 estouros da cadeia, na ordem — a sonda lê esta lista. */
  cadeiaX: number[] = [];
  private t = 0;
  /** 'entrando' = voo cambaleante (o update anima); depois disso os tweens assumem. */
  private fase: 'entrando' | 'chao' = 'entrando';

  // ─── A GEOMETRIA DO HANGAR — medida na PINTURA (384×216), não mais no `hangar.png` ───
  //
  // ⚠️ OS NÚMEROS ANTIGOS ERAM DA OUTRA ARTE. `ART_W/ART_H` (160), `SCALE` (1,5), `HANGAR_X`
  // (264), `WALL_ROW` (97) e `DECK_ROW` (138) descreviam o azulejo de 160px desenhado duas vezes.
  // A pintura é 1:1 com a tela, então só sobra a linha do convés.
  //
  // `DECK_Y` é o TOPO DA FAIXA DE PERIGO amarela e preta, medida por cor na pintura instalada
  // (y=171..173 acusam 152/152/161px quentes na largura; as linhas vizinhas caem para 12 e 5) e
  // conferida marcando a linha na arte (scripts/_cut3/conves-medido.png). É onde a nave encosta:
  // ela repousa em DECK_Y−7 e quica em DECK_Y−13.
  private static readonly DECK_Y = 171;

  /**
   * A FAIXA DAS JANELAS, medida no alpha da pintura instalada: os pixels vazados vão de y=44 a
   * y=132, 89px de altura. É por onde o espaço lá fora aparece, e é nela que as junções de faísca
   * se penduram.
   *
   * ⚠️ ELA EXISTIA PARA A NADADEIRA, QUE FOI REMOVIDA EM 2026-09-05 (ver o comentário de classe).
   * A medição fica porque é ela que define a faixa vazada da pintura — quem quiser pôr qualquer
   * coisa "do lado de fora" precisa dela, e medi-la de novo custaria a mesma sessão duas vezes.
   */
  private static readonly JANELAS = { topo: 44, centro: 88, base: 132 } as const;

  /**
   * A GARGANTA — a criatura que substituiu o portão.
   *
   * ⚠️ A ARTE É A DO HENRIQUE, o objeto PixelLab `15f111fd`, e a decisão dele em 2026-09-04 foi
   * usar AQUELE arquivo, não um redesenho: a peça entra em TAMANHO NATIVO, sem um pixel de estica.
   *
   * ⚠️ E A FACE MUDOU DE `south` PARA `east` EM 2026-09-05, quando ele fez as animações dele. De
   * frente a criatura encarava a câmera; de PERFIL ela encara a ESQUERDA — que é de onde a nave
   * vem. A cena ganhou com isso: ela deixa de olhar para fora da tela e passa a olhar para o
   * jogador chegando. ⚠️ As animações vêm apontando para a DIREITA e são espelhadas EM DISCO pelo
   * `--flip` do instalador, nunca com `setFlipX` na cena.
   *
   * ⚠️ E A PEÇA É AMPLIADA NO ARQUIVO, de 78×138 para **97×171** (`--altura 171` no instalador).
   * Isso CEDE a lei "1px de arte = 1px de jogo", e foi escolha dele com o custo na mesa: o fator
   * 1,239 não é inteiro, então a grade fica irregular (uns pixels 1×1, outros 2×1). Ele viu isso em
   * zoom 6× (`scripts/_cut3/_grade-zoom.png`) e escolheu assim, para ela *"ocupar todo o lado da
   * tela da direita (...) dá a sensação que a nave precisa atravessar aquela estrutura"*.
   *
   * ⚠️ E A ALTURA É 171, NÃO 216. Ele testou primeiro a coluna cheia (122×216, do topo ao fundo) e
   * voltou para esta: *"o que melhor vai combinar sem perder muita resolução é a letra C"*. Com 171
   * ela vai do topo da tela até o convés e continua PISANDO nele, em vez de cobrir a faixa de
   * perigo e a estrutura de baixo — e o esticão é menor, 1,239 contra 1,565.
   *
   * ⚠️ Mas continua ASSADO no arquivo: a cena desenha em escala 1.
   *
   * Com a traseira em 398 e 97 de largura, ela cobre x=301..398 — sai 14px pela borda direita e
   * OCLUI a janela #5 (336..376) por inteiro. Ela não está embutida na parede, ela está DENTRO do
   * hangar, NA FRENTE dela — objeto ocluindo parede é render, não colagem, e é por aí que ela
   * escapa do defeito que matou o portão.
   *
   * ⚠️ EXISTIA UM `mira` (o x para onde a nave RECUAVA antes de atirar) e ele SAIU em 2026-09-05.
   * Ele só era necessário porque a nave parava em x=258, encostada na criatura, e um tiro disparado
   * de cima do alvo não se lê como tiro. O recuo consertava o sintoma e criava outro: o Henrique
   * jogou e viu a nave *"voar para trás um pouco antes de atirar"*. O conserto certo foi mover o
   * POUSO para 200 (ver `VAO_DA_NAVE`) — aí a distância já existe e a decolagem é reta.
   */
  /**
   * O TAMANHO E O CORTE. `LARG`/`ALT` são as dimensões do arquivo já ampliado, e `CORTE` é quanto
   * ela sai pela borda direita — o Henrique pediu *"a traseira encostada na tela lateral direita,
   * ligeiramente cortada (a nave vai passar pela boca, não quero sobras atrás)"*.
   *
   * O 14 foi escolhido olhando três opções (8, 14 e 20) na cena: com 8 ela ainda tem parede atrás,
   * com 20 começa a perder corpo. **Mudou a arte? Só mexa em `LARG`/`ALT` — o resto se recalcula.**
   */
  private static readonly GARGANTA_LARG = 97;
  private static readonly GARGANTA_ALT = 171;
  private static readonly GARGANTA_CORTE = 14;

  /**
   * ⚠️ ELA É ANCORADA PELA TRASEIRA, NÃO PELO CENTRO — e isso é exigência do `roundPixels: true`
   * do jogo, não estilo.
   *
   * A peça tem largura ÍMPAR (97). Com origem no centro, o x precisaria ser `X,5` para as bordas
   * caírem em pixels inteiros; o `roundPixels` arredondaria isso e a peça escorregaria meio pixel,
   * o que num sprite pixel-perfeito aparece como uma coluna de artefato na borda.
   *
   * Ancorando pela traseira o x É a borda direita — sempre inteiro — e o conceito fica igual ao
   * que o Henrique pediu: *"a traseira encostada na tela lateral direita, ligeiramente cortada"*.
   * Aqui isso é literal: `x = GAME_WIDTH + CORTE`.
   */
  private static readonly GARGANTA_X = GAME_WIDTH + Interlude3Scene.GARGANTA_CORTE;

  private static readonly GARGANTA = {
    /** A TRASEIRA da peça (a borda direita) — só posiciona o sprite. Ver GARGANTA_X. */
    x: Interlude3Scene.GARGANTA_X,
    /**
     * ⚠️ O PÉ DELA É O FUNDO DA TELA, NÃO O CONVÉS, desde 2026-09-05. Ele pediu que ela ocupasse
     * *"todo o lado da tela da direita"*, e a peça foi ampliada no arquivo para 122×216 — a altura
     * inteira do quadro. Ancorada em `GAME_HEIGHT`, ela vai do topo ao fundo e passa POR CIMA da
     * faixa de perigo e da estrutura de baixo do convés.
     *
     * Isso é deliberado e ele viu o custo antes de escolher: ela deixa de "pisar" no convés e vira
     * uma parede — que é exatamente a leitura pedida, *"a sensação de que a nave precisa
     * atravessar aquela estrutura para continuar no interior do Leviatã"*.
     */
    base: Interlude3Scene.DECK_Y,
    /**
     * ⚠️ A BOCA NÃO É O CENTRO DA PEÇA, e passou a não ser em 2026-09-05, quando as animações
     * `east` do Henrique entraram. De frente (a face `south`) os dois coincidiam e um número só
     * bastava; de PERFIL a criatura tem 78px de largura e a goela fica descentrada.
     *
     * Medido no miolo magenta da peça instalada (os 120px saturados e claros — a única luz que ela
     * tem): centroide local (32, 83) numa peça 97×171. Daí os deslocamentos abaixo, relativos à
     * TRASEIRA e ao PÉ — que é o que faz a boca acompanhar sozinha quando a peça se move.
     *
     * ⚠️ NÃO CRAVE `bocaX` COMO NÚMERO. Ele já foi 326 e virou 345 quando a criatura encostou na
     * borda; um literal aqui dessincroniza no primeiro ajuste de posição, e o sintoma seria o
     * torpedo acertando 14px ao lado do buraco — dentro do corpo, e portanto quase invisível.
     *
     * É para AQUI que o torpedo vai, que a cadeia nasce e que a nave é engolida.
     */
    bocaX: Interlude3Scene.GARGANTA_X - Interlude3Scene.GARGANTA_LARG + 32,
    bocaY: Interlude3Scene.DECK_Y - Interlude3Scene.GARGANTA_ALT + 83,
  } as const;

  /**
   * A ANIMAÇÃO DE MORTE, medida quadro a quadro em `public/sprites/garganta-morte-anim-*.png`.
   *
   * ⚠️ `fechaNoQuadro` NÃO É ESTIMATIVA. A abertura da boca (a caixa dos pixels claros e saturados
   * do interior) mede 84px de altura nos quadros 1–3 e despenca para **28px no quadro 8**, ficando
   * assim até o fim. É ali que ela fecha, e é esse número que manda no beat da nave.
   */
  /** the idle's frame where the light in the throat starts to grow (the brightest is the 7th) */
  private static readonly QUADRO_DA_LUZ = 5;
  private static readonly MORTE = { fps: 5, quadros: 11, fechaNoQuadro: 8 } as const;

  /** Quando, em ms depois do impacto, a boca fecha. */
  private static get bocaFechaEm(): number {
    return (Interlude3Scene.MORTE.fechaNoQuadro / Interlude3Scene.MORTE.fps) * 1000;
  }

  /**
   * A CADEIA — 10 estouros correndo da GARGANTA até a boca por onde a nave entrou.
   *
   * ⚠️ ELA INVERTEU DE SENTIDO, E O SENTIDO É A CAUSA. Na 1ª volta a cadeia corria só na metade
   * esquerda, com x e y SORTEADOS, e nascia de um banner. Agora ela nasce NA CRIATURA que o
   * jogador acabou de estourar e corre dali até a entrada: a onda tem origem, e a origem é o tiro
   * dele.
   *
   * ⚠️ E TUDO AQUI É DERIVADO DO ÍNDICE. O sorteio saiu porque a sonda fotografa a cena — e
   * porque uma onda com jitter aleatório não lê como onda, lê como pipoca.
   */
  private static readonly CADEIA = { n: 10, x0: Interlude3Scene.GARGANTA.bocaX, x1: 8, t0: 200, passo: 140 } as const;

  /**
   * WHAT WALLS THE WAY OUT — `[x, y, piece]`, where each one comes to rest. The pieces are the hangar ITSELF (03/12, him: *"os destroços que caem [...] são totalmente fora do que o visual do
   * jogo representa"*): the column between the windows, the arch, the beam, the deck, cut from the painting and broken (`scripts/_cut3/_assar-destrocos.py`). Two laws stay from 2026-07-19 and
   * 2026-09-04: the rows go up from the floor (a pile that starts at the top is rain), and inside a row they arrive right to left, after the chain that tore them off. Fixed places: the probe
   * photographs the scene. Scale 1, no tint, no `setAngle`: size, colour and turn are in the file, frame by frame.
   */
  private static readonly ENTULHO: ReadonlyArray<readonly [number, number, string]> = [
    [146, 130, 'peitoril'], [84, 122, 'raiz'], [24, 130, 'conves'],
    [118, 80, 'arco'], [64, 88, 'mastro'], [26, 88, 'nervos'],
    [92, 50, 'viga'], [52, 52, 'coluna'],
    [34, 36, 'cabeca'],
  ];
  /** The rubble: how many, and how it falls (px/s²). Derived from the index, like everything in this beat. */
  private static readonly CASCALHO = { n: 64, g: 420, t0: 260, dura: 3100 } as const;

  /**
   * AS 17 LÂMPADAS QUE JÁ ESTÃO PINTADAS NA ARTE — `[x, y, w, h, cor própria]`.
   *
   * ⚠️ "FAZER AS LUZES PISCAREM" NÃO É ARTE NOVA NESTA CENA. Elas estão dentro do
   * `paint-bg-cut3.png`, e o que falta é intensidade. Medidas por
   * `node scripts/_cut3/_medir-lampadas.mjs` (2026-09-03, reconferido em 04/09): 17 aglomerados,
   * **186 pixels no total** — é literalmente toda a energia elétrica do quadro. A pintura é
   * espelhada, então elas saem em pares (L1↔L3, L2↔L4, L5↔L6, L7↔L12, L8↔L13, L9↔L10, L11↔L14).
   *
   * ⚠️ CADA UMA NA COR DELA. Um tint único para as 17 apagaria a variação que a pintura já tem.
   */
  private static readonly LAMPADAS: ReadonlyArray<readonly [number, number, number, number, number]> = [
    [88, 145, 10, 2, 0x962e24], [45, 19, 9, 2, 0x7f4020], [297, 145, 8, 2, 0x953025],
    [339, 19, 8, 2, 0x84431f], [30, 184, 7, 2, 0x994631], [354, 184, 7, 2, 0x9e4831],
    [353, 147, 4, 4, 0x984232], [138, 185, 4, 4, 0x9c4736], [225, 37, 6, 3, 0x914221],
    [159, 37, 5, 3, 0x93421c], [106, 47, 3, 4, 0x8a3a17], [31, 147, 3, 4, 0xaa5540],
    [246, 185, 5, 2, 0xa7573e], [278, 47, 2, 4, 0x9d4d23], [239, 146, 3, 3, 0x99461e],
    [145, 146, 2, 3, 0xa04c20], [298, 156, 5, 3, 0x651b18],
  ];

  /**
   * AS TRÊS DE MAU CONTATO — escolha FIXA por índice, gravada aqui, nunca sorteada.
   * A última delas (índice 16, `0x651b18`) é a mais escura das 17: ela já parece meio morta na
   * pintura, e é a que menos custa apagar.
   */
  private static readonly LAMPADAS_FALHAS: readonly number[] = [6, 11, 16];

  /**
   * AS TRÊS JUNÇÕES QUE FAÍSCAM. Os x saem das PAREDES entre as janelas medidas, não do olho: a
   * #2 acaba em 95 e a #3 começa em 134 → 115; a #3 acaba em 249 e a #4 começa em 288 → 268; o
   * pilar entre a #1 e a #2 vai de 48 a 63 → 55. Os y são as bordas da faixa vazada (`JANELAS`).
   */
  private static readonly JUNCOES: ReadonlyArray<readonly [number, number]> = [
    [115, Interlude3Scene.JANELAS.topo],
    [268, Interlude3Scene.JANELAS.topo],
    [55, Interlude3Scene.JANELAS.base],
  ];

  // A pintura (70) traz o próprio convés, então o retângulo de piso que ficava atrás dela
  // (DEPTH_PISO 64) saiu junto com o azulejo. O ENTULHO do colapso fica ACIMA dela (ele mura a
  // metade esquerda, na frente das janelas); a nave (80) passa na frente de tudo.
  private static readonly DEPTH_HANGAR = 70;
  // O brilho das lâmpadas fica logo acima da pintura e ABAIXO da garganta: as que caem atrás
  // dela somem sozinhas, sem uma linha de código pedindo.
  private static readonly DEPTH_LUZ = 70.5;
  private static readonly DEPTH_ENTULHO = 72;
  // A GARGANTA fica ACIMA da pintura e do entulho, e ABAIXO da nave: ela é um corpo dentro do
  // hangar, e a nave passa na frente dele.
  private static readonly DEPTH_GARGANTA = 75;
  private static readonly DEPTH_NAVE = 80;

  constructor() {
    super('Interlude3');
  }

  create(data: { score?: number; handling?: HandlingMode; ship?: string; stage?: number }): void {
    Som.trocarDeCena(lugarDaCena(this.scene.key));
    // 20/11 — THE PAUSE BETWEEN STAGES (him: *"as cutscenes entre as fases eu quero o silêncio [...] só ocorra os efeitos e
    // ambientação. É a pausa que o jogador precisa entre as fases para começar com a música de cada fase"*): the track
    // that came in (the stage's, or the menu's through the dev shortcut) leaves as the cutscene opens
    Music.stop(this, SAI_A_TRILHA_MS);
    // HIS beds (20/11): the Leviathan's inside, the TWO together (him: *"o interior biomecanico traz batidas de coração,
    // sons caracteristicos de uma criatura biomecanica, o complemento é o som grave mais baixo continuo"*)
    tocarFundo('amb.cut.leviata', ENTRA_O_FUNDO_MS);
    tocarFundo('amb.cut.leviata2', ENTRA_O_FUNDO_MS);
    this.score = data.score ?? 0;
    this.handling = data.handling ?? 'diegetico';
    // A nave com que ele LUTOU contra a serpente — é ela que chega em frangalhos.
    this.naveId = SHIPS[data.ship ?? ''] ? data.ship! : DEFAULT_SHIP;
    this.proxima = data.stage ?? 4;
    this.done = false;
    avancoRapido(this, 1);
    ligarPausa(this, { tipo: 'cutscene', pular: () => this.pular(), sair: () => this.sair(), podeAbrir: () => !this.done });
    this.panel = null;
    this.alarme = false;
    this.cadeiaX = [];
    this.cascalho = [];
    this.poeira = null;
    this.luzes = [];
    this.t = 0;
    this.fase = 'entrando';

    resetVariantCache();

    // THE SKY BEHIND THE WINDOWS IS HALF TRANSPARENT, and that drew squares (03/12, him: *"a explosao que cruza o cenario deixa quadrados de sombra"*): the engine's ADD multiplies what is behind by
    // ITS alpha, so over a sky that is not opaque the whole quad of a light darkened, its empty part too. The colour of the void, opaque, under everything.
    this.add.rectangle(GAME_WIDTH / 2, 108, GAME_WIDTH, 216, COLORS.bgDeep).setDepth(-200).setName('fundoOpacoCut3');
    this.starfield = new Starfield(this);
    // O espaço que aparece pelas janelas e pela boca é o de onde a nave VEIO: a NEBULOSA da
    // Fase 3 (modo `espaco` mostrava a Lua de Kepler e o cinturão marrom — o céu da Fase 2, a
    // duas fases de distância: o fundo mentindo). Densidade média: estamos na BORDA da nuvem,
    // colados no casco, não dentro dela. E a silhueta distante do Leviatã some — a cena
    // acontece DENTRO dele.
    this.parallax = new Parallax(this, 'nebulosa');
    this.parallax.setNebulaDensity(0.45, 0);
    this.parallax.setLeviathanVisible(false);
    this.fx = new Fx(this);
    this.fx.zona = 'atm'; // (there is air in here: the smoke goes up)
    // A ATMOSFERA: o placar e o painel de escolha (profundidade 99+) ficam limpos; a poeira mora logo abaixo da nave.
    this.atm = new Atmosfera(this, { limiteLimpo: 99, profundidadePoeira: Interlude3Scene.DEPTH_NAVE - 1 });
    this.atm.perfil(PERFIS.hangar);

    this.construirHangar();
    this.plantarCarcacas();
    this.plantarGarganta();
    this.acenderLampadas();
    this.faiscar();

    // A nave chega DANIFICADA. A fumaça segue o casco; as fagulhas só ligam na derrapagem.
    const chegada = visualDaNave(this.naveId, naveEscolhida(this.registry));
    const chegadaTex = this.textures.exists(chegada.texture) ? chegada.texture : 'ship';
    this.ship = this.add.sprite(-30, 62, chegadaTex).setDepth(Interlude3Scene.DEPTH_NAVE);
    const chegadaAnim = chegadaTex === chegada.texture ? (chegada.anim ?? 'ship-thrust') : 'ship-thrust';
    if (this.anims.exists(chegadaAnim)) this.ship.play(chegadaAnim);

    // Fumaça ESCURA, sem blend aditivo: aditivo é clarão, e fumaça é o oposto de clarão.
    this.fumaca = this.add
      .particles(0, 0, 'puff', {
        lifespan: { min: 500, max: 900 },
        speedX: { min: -34, max: -14 },
        speedY: { min: -18, max: -4 },
        // Mais gorda e mais opaca do que o instinto pede: contra o espaço escuro, fumaça
        // tímida não existe (na revisão quadro a quadro ela mal aparecia).
        scale: { start: 1.0, end: 2.6 },
        alpha: { start: 0.75, end: 0 },
        tint: [0x4a5266, 0x333a4d],
        frequency: 40,
      })
      .setDepth(Interlude3Scene.DEPTH_NAVE - 1);
    this.fumaca.startFollow(this.ship, -10, -3);

    this.fagulhas = this.add
      .particles(0, 0, 'spark', {
        lifespan: { min: 160, max: 360 },
        speedX: { min: -90, max: -30 },
        speedY: { min: -60, max: -6 },
        scale: { start: 1.1, end: 0 },
        tint: [COLORS.hotBright, COLORS.hot, 0xffffff],
        blendMode: 'ADD',
        frequency: 18,
        emitting: false,
      })
      .setDepth(Interlude3Scene.DEPTH_NAVE + 1);
    this.fagulhas.startFollow(this.ship, -8, 7);

    // O MOTOR FALHA: a cada batida, a animação de propulsão muda de ritmo — e às vezes cospe.
    // É o "tossir" do motor, e é ele que diz que a queda não é escolha.
    this.sputter = this.time.addEvent({
      delay: 240,
      loop: true,
      callback: () => {
        if (this.done || this.fase !== 'entrando') return;
        this.ship.anims.timeScale = Phaser.Math.FloatBetween(0.35, 1.6);
        if (Math.random() < 0.3) {
          this.fx.hit(this.ship.x - 11, this.ship.y - 1);
          this.fumaca.explode(3, this.ship.x - 10, this.ship.y - 3);
        }
      },
    });

    this.banner = pixelText(this, GAME_WIDTH / 2, 26, '', { size: 11, color: COLORS.hotBright })
      .setDepth(100)
      .setAlpha(0);

    this.roteiro();

    // ⚠️ SEM TECLA DE PULAR — a mesma lição das outras duas cutscenes (docs/HANDOFF.md): o
    // jogador chega da luta com o dedo martelando o ESPAÇO.
  }

  /**
   * O CENÁRIO — UMA pintura, não mais o azulejo repetido.
   *
   * A parede era `hangar.png` (160×160) desenhado duas vezes a 1,5×, `[espelhada | arte]`. O
   * truque resolvia a tela vazia, mas a repetição se via: o mesmo arco, a mesma janela e o mesmo
   * pilar quatro vezes. A pintura do Henrique é um quadro largo e ASSIMÉTRICO de 384×216 — 1px de
   * arte = 1px de jogo, sem emenda para esconder.
   *
   * ⚠️ E O `hangar.png` CONTINUA EXISTINDO, intocado: ele é a parede de fundo da FASE 4
   * (`Parallax` modo `interior`), que é a Fatia 7. Esta cena só deixou de usá-lo.
   *
   * O piso desenhado por trás também saiu: a pintura entrega o convés, a faixa de perigo e a
   * banda escura de baixo dela mesma.
   */
  /**
   * O PLANTIO DAS CARCAÇAS — a régua é a que a Fase 3 pagou (`TerrainSystem.PLANTIO`).
   *
   * ⚠️ PÉ SORTEADO COM SALTO MÍNIMO GARANTIDO POR CONSTRUÇÃO, nunca por probabilidade. Sorteio
   * uniforme puro dá dois vizinhos a 1px de diferença e a fila volta — o olho não compara uma
   * peça com a média da faixa, compara com a VIZINHA. A Fase 3 mediu isso: oito props saíram
   * entre 191 e 199 numa execução.
   *
   * ⚠️ E ELAS SÃO CENÁRIO: sem corpo físico, sem colisão. A nave derrapa e para em x≈258, um vão
   * escolhido a dedo na revisão de 2026-07-19 justamente para ela não parar dentro do monte de
   * metal e sumir. Plantar uma carcaça ali refaria aquele defeito — daí o `VAO_DA_NAVE`.
   *
   * ⚠️ O TAMANHO É DERIVADO DO TETO DAS JANELAS, e está ASSADO NO ARQUIVO — o plano não previa
   * nenhum dos dois. O gerador entrega 128px num jogo de 216px de altura: em tamanho nativo, uma
   * carcaça sozinha cobriria a parede e taparia as janelas — justamente por onde a NADADEIRA
   * precisa aparecer, que é o efeito que sustenta a cena. A conta: as janelas terminam em y=132
   * (medido no alpha da pintura) e o plantio mais ao fundo põe o pé em DECK_Y−10 = 161, então
   * sobram 29px. A mais alta do lote tinha 77px, e 29/77 = 0,376 — daí o fator 0,36, que deixa
   * folga. Elas ficam com 41×25, 47×24 e 39×28, contra os 30×22 da nave do jogador: maiores que
   * ela, como naves de guerra engolidas devem ser, sem comer o quadro.
   *
   * ⚠️ E A REDUÇÃO É DO ARQUIVO, NÃO `setScale()`. A lei do projeto é 1px de arte = 1px de jogo;
   * um setScale(0,36) deixaria 128px de arte sendo espremidos a cada quadro, e a grade de pixel
   * do sprite pararia de casar com a da tela. `scripts/reduzir-sprite.mjs` assa o tamanho e
   * relimiariza o alpha (a franja do lanczos vira contorno fantasma sobre fundo escuro).
   * ⚠️ Reinstalar do PixelLab REFAZ o arquivo em 128px — reduzir de novo depois.
   */
  private static readonly CARCACAS = { fundo: -10, frente: 4, saltoMin: 4 } as const;
  /**
   * ⚠️ ELA PARAVA EM 258 E FOI PUXADA PARA 200 EM 2026-09-05, por pedido do Henrique jogando:
   * *"quero que a nave pouse um pouco antes (...) se ela pousa antes, a decolagem pode ficar mais
   * vertical e natural"*.
   *
   * O 258 vinha de 2026-07-19 e era o vão entre os dois montes de entulho — uma decisão sobre o
   * ENTULHO, tomada antes de a garganta existir. Com a criatura ocupando x≥262, parar em 258
   * obrigava a nave a RECUAR antes de atirar, e o recuo lia como ela voando de ré. Parando em 200
   * ela sobe RETO: o `colapso()` não mexe mais no `x`.
   *
   * As folgas continuam boas: 50px da carcaça mais próxima (x=150, o mínimo é 40) e 47px da borda
   * da criatura. E o `raio` é o mesmo — é ele que mantém as carcaças fora do vão.
   */
  private static readonly VAO_DA_NAVE = { x: 200, raio: 40 } as const;

  private plantarCarcacas(): void {
    const artes = ['carcaca1', 'carcaca2', 'carcaca3'].filter((k) => this.textures.exists(k));
    if (!artes.length) return;

    const { fundo, frente, saltoMin } = Interlude3Scene.CARCACAS;
    // ⚠️ ERAM TRÊS, E A TERCEIRA (x=330) CAIU EM 2026-09-04. A garganta cobre x=235..426: a peça
    // ficava 100% atrás dela, invisível — arte aprovada no teste jogado sendo desenhada para
    // ninguém. Medido em `scripts/_cut3/_mock-garganta.png`; decidido pelo Henrique com as três
    // saídas na mesa (mover a carcaça, mover a nave, ou cortar). O convés livre acaba em x≈235.
    const xs = [64, 150].filter(
      (x) => Math.abs(x - Interlude3Scene.VAO_DA_NAVE.x) > Interlude3Scene.VAO_DA_NAVE.raio,
    );

    let ultimo = 0;
    for (let i = 0; i < xs.length; i++) {
      // O salto mínimo é garantia de construção: sorteia dentro do que SOBRA, em vez de tentar de
      // novo até dar certo — laço de recusa com teto às vezes estoura e devolve altura repetida.
      let pe: number;
      if (ultimo === 0) {
        pe = Math.round(fundo + Math.random() * (frente - fundo));
      } else {
        const abaixo = Math.max(0, ultimo - saltoMin - fundo + 1);
        const acima = Math.max(0, frente - (ultimo + saltoMin) + 1);
        const n = Math.floor(Math.random() * (abaixo + acima));
        pe = n < abaixo ? fundo + n : ultimo + saltoMin + (n - abaixo);
      }
      ultimo = pe;

      const y = Interlude3Scene.DECK_Y + pe;
      const c = this.add
        .image(xs[i], y, artes[i % artes.length])
        .setOrigin(0.5, 1)
        // Quem está plantado mais à FRENTE (pé maior) desenha por cima. Sem isto, a ordem seria
        // decidida pela ordem de criação, ou seja, por acaso.
        .setDepth(Interlude3Scene.DEPTH_HANGAR + 1 + (pe - fundo) * 0.01)
        .setName('carcacaCut3');

      // A SOMBRA DE CONTATO: escurecimento puro, nunca glow — a regra do projeto é que o que está
      // perto do olho entra em sombra, jamais em luz. Ela tem que TRANSBORDAR a base (1,35 da
      // largura) e ficar 1px ABAIXO do pé: mais estreita que a peça, ela desenha inteira atrás do
      // dono e não sobra um pixel na tela. Foi assim na 1ª versão do prop de casco.
      const sombra = this.add
        .ellipse(c.x, y + 1, Math.round(c.displayWidth * 1.35), 6, 0x000000, 0.5)
        .setDepth(c.depth - 0.001)
        .setName('sombraCarcaca');
      c.once('destroy', () => sombra.destroy());
    }
  }

  /**
   * A GARGANTA, plantada no primeiro quadro.
   *
   * ⚠️ ELA NÃO SURGE. Respira durante a queda, a derrapagem e o painel de escolha inteiro — a
   * queixa exata contra o portão foi "apenas surge um asset sem relação nenhuma com a arte".
   * Um corpo que já estava lá quando você caiu não surge: você é que chegou.
   *
   * ⚠️ ANCORADA PELO PÉ, não pelo centro nem pelo topo. A linha do convés (`DECK_Y`) é um número
   * MEDIDO na pintura; a altura da criatura é o que o arquivo tiver. Ancorar pelo topo faria ela
   * flutuar acima ou afundar no convés a cada reinstalação da peça — o pé é o único ponto que a
   * cena conhece de verdade. É a mesma âncora das carcaças, e pelo mesmo motivo.
   */
  private plantarGarganta(): void {
    if (!this.textures.exists('gargantaCut3')) return;

    this.garganta = this.add
      .sprite(Interlude3Scene.GARGANTA.x, Interlude3Scene.GARGANTA.base, 'gargantaCut3')
      // ⚠️ ÂNCORA NO CANTO INFERIOR DIREITO — a TRASEIRA e o PÉ, os dois pontos que a cena conhece
      // de verdade. Ver `GARGANTA_X`: com largura ímpar (97) e `roundPixels: true`, ancorar pelo
      // centro cairia em meio pixel e deixaria uma coluna de artefato na borda.
      .setOrigin(1, 1)
      .setDepth(Interlude3Scene.DEPTH_GARGANTA)
      .setName('gargantaCut3');

    if (this.anims.exists('garganta-idle')) this.garganta.play('garganta-idle');
    // (03/12) IT IS SEEN SWELLING AND WAS MUTE: each time the light grows in the throat, its pulse; the jaws and the breath between them
    let volta = 0;
    this.garganta.on(Phaser.Animations.Events.ANIMATION_UPDATE, (a: Phaser.Animations.Animation, f: Phaser.Animations.AnimationFrame) => {
      if (this.done || a.key !== 'garganta-idle' || f.index !== Interlude3Scene.QUADRO_DA_LUZ) return;
      Som.tocar(`mundo.cut.${['lBoca1', 'lBoca3', 'lBoca1', 'lBoca2'][volta++ % 4]}`, { x: Interlude3Scene.GARGANTA.bocaX, forca: 0.8 + 0.2 * Math.random() });
    });
  }

  /**
   * O BRILHO ADITIVO em cima de cada lâmpada pintada. O retângulo é 2px maior que a lâmpada em
   * cada eixo: o vazamento de 1px em volta é o que faz ler como BULBO em vez de adesivo.
   */
  private acenderLampadas(): void {
    this.luzes = Interlude3Scene.LAMPADAS.map(([x, y, w, h, cor]) =>
      this.add
        .rectangle(x, y, w + 2, h + 2, cor)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(Interlude3Scene.DEPTH_LUZ)
        .setAlpha(0.35)
        .setName('lampadaCut3'),
    );
  }

  /**
   * O PULSO — chamado do `update`, e PÚBLICO porque a sonda o chama duas vezes no mesmo tick para
   * provar que ele é determinístico.
   *
   * ⚠️ FASE E SEMENTE SÃO DERIVADAS DO ÍNDICE, NUNCA SORTEADAS. A sonda compara quadros; um
   * `Math.random()` aqui a quebraria, e a cena deixaria de se reproduzir entre execuções.
   */
  pulsarLampadas(): void {
    for (let i = 0; i < this.luzes.length; i++) {
      const luz = this.luzes[i];

      if (this.alarme) {
        // NO COLAPSO TODAS VIRAM ALARME: pulso rápido em uníssono, e a cor sai da lâmpada e vai
        // para o `enemy`. O quadro inteiro passa a dizer a mesma coisa ao mesmo tempo.
        luz.setFillStyle(COLORS.enemy);
        luz.setAlpha(0.25 + Math.abs(Math.sin(this.t * 7)) * 0.6);
        continue;
      }

      if (Interlude3Scene.LAMPADAS_FALHAS.includes(i)) {
        // MAU CONTATO: duas senoides incomensuráveis se multiplicando. Irregular ao olho, e
        // IDÊNTICA a cada execução — que é exatamente o que a sonda precisa.
        const s = Math.sin(this.t * 11.3 + i * 2.7) * Math.sin(this.t * 4.1 + i);
        luz.setAlpha(s > 0.15 ? 0.5 : s > -0.4 ? 0.08 : 0);
        continue;
      }

      // AS 14 QUE RESPIRAM, entre alpha 0,15 e 0,55, cada uma na sua fase e no seu ritmo.
      const fase = (i * Math.PI * 2) / Interlude3Scene.LAMPADAS.length;
      const vel = 1.1 + (i % 5) * 0.13;
      luz.setAlpha(0.35 + Math.sin(this.t * vel + fase) * 0.2);
    }
  }

  /**
   * AS FAÍSCAS das três junções da parede. Curtas, laranja, caindo — é metal cedendo, não fogo.
   *
   * ⚠️ INTERVALO E QUANTIDADE DERIVADOS DO ÍNDICE (2,2s / 2,9s / 3,6s e 3 / 4 / 5 partículas). O
   * olho lê "de vez em quando, em pontos diferentes"; a sonda lê a MESMA cena toda vez.
   */
  private faiscar(): void {
    Interlude3Scene.JUNCOES.forEach(([x, y], i) => {
      const em = this.add
        .particles(x, y, 'spark', {
          lifespan: { min: 220, max: 520 },
          speedX: { min: -12, max: 12 },
          speedY: { min: 10, max: 46 },
          gravityY: 90,
          scale: { start: 1, end: 0 },
          tint: [COLORS.hot, COLORS.hotBright],
          blendMode: 'ADD',
          emitting: false,
        })
        .setDepth(Interlude3Scene.DEPTH_LUZ)
        .setName('faiscaCut3');

      this.time.addEvent({
        delay: 2200 + i * 700,
        loop: true,
        startAt: i * 400,
        callback: () => {
          if (this.done) return;
          em.explode(3 + i, x, y);
          // (heard now and then, not at every spark: three junctions would crackle every second)
          if (this.time.now - this.faiscaEm < 2600) return;
          this.faiscaEm = this.time.now;
          Som.tocar(i % 2 ? 'mundo.cut.lFaisca2' : 'mundo.cut.lFaisca1', { x, forca: 0.7 + 0.3 * Math.random() });
        },
      });
    });
  }

  private construirHangar(): void {
    this.add
      .image(0, 0, 'paintBgCut3')
      .setOrigin(0, 0)
      .setDepth(Interlude3Scene.DEPTH_HANGAR)
      // O nome é o que a sonda tem para agarrar.
      .setName('paredeCut3');
  }

  override update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.t += dt;
    this.atm.update(dt);
    this.viva?.quadro(dt);

    this.starfield.update(dt);
    this.parallax.update(dt, 14);
    this.pulsarLampadas();
    this.moverCascalho(dt);

    // O VOO CAMBALEANTE: enquanto a nave está no ar, y e ângulo oscilam por senoide — o tween só
    // leva o x. Cambalear por tween seria uma coreografia; por senoide é um sistema falhando.
    if (this.fase === 'entrando' && !this.done) {
      this.ship.y = 62 + Math.sin(this.t * 2.4) * 7 + this.t * 1.5;
      this.ship.angle = Math.sin(this.t * 3.1) * 4;
    }
  }

  // ─── O roteiro ──────────────────────────────────────────────────────────────

  private roteiro(): void {
    this.placar();
    this.somMotor = Som.laco(somDaNave(this.naveSom, 'motor'), 0.8);
    // 03/12 — swallowed: the ship dying as it comes in, a call nobody answers, the place breathing; and the throat at the end of the hangar sounds with every swell of its light
    this.viva = new CenaViva('Interlude3', this.naveSom);
    this.viva.avariada = true;
    // (04/12, him: the call breaking up, *"com o novo som no final, indicando que o que tinha ali foi interceptado"*: it starts early so that the thing on the channel is heard before the fall, at 5.2 s)
    this.time.delayedCall(700, () => !this.done && Som.assimQue('mundo.cut.lRadio'));
    this.time.delayedCall(900, () => !this.done && Som.assimQue('mundo.cut.lNave', { x: 20, xFim: 120 }));

    this.time.delayedCall(2300, () => {
      if (this.done) return;
      this.aviso('CASCO CRÍTICO · POTÊNCIA CAINDO', COLORS.enemyBright);
      Som.tocar('cut.leviata.alerta');
      claraoDe(this).largada(0xff5050, 160);
    });

    // A nave entra manca pela boca. O x é tween; o cambaleio é do update.
    this.tweens.add({
      targets: this.ship,
      x: 104,
      duration: 3600,
      ease: 'Sine.easeOut',
      delay: 1200,
    });

    this.time.delayedCall(5200, () => this.queda());
  }

  private placar(): void {
    // ⚠️ Com FAIXA ESCURA própria: o interior agora preenche a tela INTEIRA (arte espelhada),
    // então não existe canto de céu limpo para o texto — e texto sobre parede + carcaças some
    // no ruído. A mesma regra do ShipPanel: a legibilidade não pode depender da arte atrás.
    const banda = this.add
      .rectangle(0, 64, GAME_WIDTH, 78, COLORS.bgDeep, 0.72)
      .setOrigin(0, 0)
      .setDepth(99);

    const t = (y: number, v: string, size: number, color: number) =>
      pixelText(this, GAME_WIDTH / 2, y, v, { size, color }).setDepth(100);

    const linhas = [
      t(74, 'FASE 3 · O CASCO', 11, COLORS.playerBright),
      t(92, 'CONCLUÍDA', 8, COLORS.metalLight),
      t(116, String(this.score), 17, COLORS.hotBright),
      t(132, 'PONTOS', 7, COLORS.metalLight),
    ];

    this.tweens.add({
      targets: [banda, ...linhas],
      alpha: 0,
      duration: 900,
      delay: 2400,
      onComplete: () => {
        banda.destroy();
        linhas.forEach((l) => l.destroy());
      },
    });
  }

  /**
   * A QUEDA — não é um pouso.
   *
   * As outras cutscenes pousam em arco limpo (x desacelera, y assenta). Aqui o y ACELERA
   * (Quad.easeIn): a nave não desce, ela CAI — e a diferença entre as duas curvas é a diferença
   * entre chegar e ser engolido.
   */
  private queda(): void {
    if (this.done) return;

    this.fase = 'chao';
    this.sputter?.remove();
    this.ship.anims.timeScale = 1;
    this.aviso('HANGAR DO LEVIATÃ', COLORS.hot);
    // the engine gives out as she drops (sheet 7: round 2, "algo de engine falhando"); its loop dies here
    Som.tocar('cut.leviata.queda', { x: this.ship.x });
    this.somMotor?.parar(350);
    this.somMotor = null;

    // Toca o chão em x=144 — a EMENDA das duas cópias, bem debaixo do portão duplo (o anel
    // espelhado), no único trecho de convés livre de carcaças (montes em ≈61..136 na cópia
    // espelhada e ≈151..226 na principal). O impacto no vão do portão é legível; dentro de um
    // monte, a nave sumia no metal cinza (revisão visual quadro a quadro, 2026-07-19).
    this.tweens.add({ targets: this.ship, x: 144, duration: 1400, ease: 'Sine.easeOut' });
    this.tweens.add({
      targets: this.ship,
      y: Interlude3Scene.DECK_Y - 7,
      angle: 6,
      duration: 1400,
      ease: 'Quad.easeIn',
      onComplete: () => this.derrapagem(),
    });
  }

  /**
   * A DERRAPAGEM — o pouso SUJO é a narrativa.
   *
   * Toca o convés com impacto (clarão + shake), quica uma vez e desliza de nariz baixo cuspindo
   * fagulhas até parar no meio do hangar, entre as carcaças. Se ela assentasse suave, o dano
   * inteiro da entrada viraria mentira.
   */
  private derrapagem(): void {
    if (this.done) return;

    this.fx.explode(this.ship.x, Interlude3Scene.DECK_Y, 1.3, 50, 'metal');
    this.fagulhas.emitting = true;
    Som.tocar('cut.leviata.derrapagem', { x: this.ship.x });

    // O quique: um só, curto. Dois quiques viram bolinha; nenhum vira pouso.
    this.tweens.add({
      targets: this.ship,
      y: Interlude3Scene.DECK_Y - 13,
      duration: 240,
      ease: 'Quad.easeOut',
      yoyo: true,
      onComplete: () => {
        this.fx.hit(this.ship.x, Interlude3Scene.DECK_Y);
        this.cameras.main.shake(120, 0.004);
      },
    });

    // O deslize: passa NA FRENTE do monte esquerdo (depth 80 > 70 — de raspão, vendendo o caos) e
    // para no VÃO LIVRE, que é `VAO_DA_NAVE.x`. ⚠️ O destino é a CONSTANTE, não um literal: eles
    // eram dois números iguais escritos em lugares diferentes, e mover um sem o outro poria a nave
    // parada em cima de uma carcaça sem nada acusar.
    this.tweens.add({
      targets: this.ship,
      x: Interlude3Scene.VAO_DA_NAVE.x,
      duration: 2100,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.fagulhas.emitting = false;
        this.tweens.add({ targets: this.ship, angle: 0, duration: 280 });
        // Parada, ela ainda fumega — só MENOS: o incêndio acabou, o estrago ficou.
        this.fumaca.frequency = 160;
        this.viva?.vai('cut.leviata');
        this.time.delayedCall(800, () => this.escolha());
      },
    });
  }

  /**
   * A ESCOLHA — o RÓSTER COMPLETO, e a razão é o lugar.
   *
   * O hangar guarda o que o Leviatã engoliu: as carcaças no convés são a Frota Morta por dentro,
   * e entre elas há células intactas. É a ÚNICA interlude com as 8 naves (ROSTER_FINAL — entra a
   * BATERIA): é a última escolha da campanha, e nada fica guardado para depois.
   */
  private escolha(): void {
    if (this.done) return;
    // a escolha é sempre no relógio normal (o PULAR da pausa a alcança correndo, e para aqui)
    avancoRapido(this, 1);

    // PROTÓTIPO DAS CARTAS: a MESA DA CONQUISTA da Serpente — a única que pode trazer ÉPICA.
    mesaDaCutscene(this, 'CONQUISTA · A SERPENTE', { fase: 4, garante: 'rara', pesos: { epica: 12 } }, () =>
      this.escolher(this.naveId), () => this.sair(),
    );
  }

  /**
   * PULAR A CENA (14/11, bloco M1), pela janela da pausa — a cena não tem TECLA de pular, de propósito. A cena corre
   * RÁPIDA até a escolha (pular nunca custa uma carta) e, depois dela, até a fase seguinte.
   */
  private pular(): void {
    if (this.done) return;
    avancoRapido(this, RAPIDO);
  }

  private sair(): void {
    if (this.done) return;
    this.done = true;
    this.scene.start('Menu');
  }

  /**
   * ⚠️ A ANIMAÇÃO SOBRESCREVE A TEXTURA — parar a anim ANTES do setTexture. A mesma armadilha
   * silenciosa das outras duas cutscenes (o jogador escolhia o Arauto e decolava no Interceptor;
   * ver Interlude2Scene.trocarNave).
   */
  private trocarNave(id: string): void {
    const nave = visualDaNave(id, naveEscolhida(this.registry));
    if (!this.textures.exists(nave.texture)) return;

    this.ship.anims?.stop();
    this.ship.setTexture(nave.texture);
  }

  private escolher(id: string): void {
    if (this.done) return;

    this.naveId = id;
    this.panel?.destroy();
    this.panel = null;

    this.trocarNave(id);

    // A nave nova está INTEIRA: a fumaça era da carcaça que ele largou no convés.
    this.fumaca.emitting = false;
    this.ship.setAngle(0);

    const nave = SHIPS[id];
    this.aviso(`${nave.name} · REARMADA`, COLORS.hotBright);
    claraoDe(this).sinal(this.ship.x, this.ship.y, 0x3ee0f0, CLARAO.sinal.raioNave);

    if (this.viva) this.viva.avariada = false;
    this.viva?.vai('cut.leviata.voo');
    this.time.delayedCall(1400, () => this.colapso());
  }

  /**
   * O COLAPSO — em cinco tempos, e agora com CAUSA.
   *
   * A 1ª volta foi reprovada aqui: o entulho caía porque o banner dizia que estava caindo, e um
   * portão aparecia do nada para as pedras baterem em cima. A corrente agora fecha sozinha:
   *
   *   0      a nave sobe do convés, RECUA e encara a garganta
   *   +600   dispara — torpedo próprio, atravessando 180px de tela até a boca
   *   +1000  impacto: ela entra em `garganta-morte`, clarão, shake, e a cadeia nasce NELA
   *   +1200  a cadeia corre de x≈330 para x≈8 — 10 estouros, direita → esquerda
   *   +2000  a nave voa para DENTRO da boca, encolhendo, e some no miolo
   *
   * ⚠️ O BANNER VIROU LEGENDA. Ele não abre mais o beat: chega no impacto, nomeando o que o
   * jogador acabou de ver. Era a causa; virou a descrição da causa.
   *
   * ⚠️ E A SAÍDA FICA LITERAL. A nave não escapa pela borda — ela vai MAIS PARA DENTRO, que é a
   * história desta cutscene, e a Fase 4 (o interior) começa exatamente onde ela sumiu. A versão
   * anterior a mandava para `GAME_WIDTH + 40`: ela saía de cena por uma borda, que é o oposto de
   * ser engolida.
   */
  private colapso(): void {
    if (this.done) return;


    // ⚠️ A DECOLAGEM É VERTICAL, E O `x` NÃO ENTRA NESTE TWEEN. Ela subia E recuava ao mesmo
    // tempo, porque parava em x=258 — encostada na criatura — e precisava de distância para o tiro
    // ler. O Henrique jogou e viu o que isso é: *"a nave voa para trás um pouco antes de atirar"*.
    // Nave decolando de um convés sobe; ela não dá ré. O conserto foi mover o POUSO (ver
    // `VAO_DA_NAVE`), não a decolagem — agora ela já pousa longe o bastante e só precisa subir.
    this.tweens.add({
      targets: this.ship,
      y: Interlude3Scene.GARGANTA.bocaY,
      angle: 0,
      duration: 520,
      ease: 'Sine.easeOut',
    });

    this.time.delayedCall(600, () => this.disparar());
    this.time.delayedCall(1000, () => this.impacto());

    // O clarão final e a entrega, depois de a última peça de entulho assentar (ver `selarBoca`).
    this.time.delayedCall(4800, () => {
      if (this.done) return;
      claraoDe(this).largada(0xff9650, 700);
    });
    this.time.delayedCall(5600, () => this.avancar());
  }

  /** O tiro. Sai da boca do canhão da nave e cruza a tela até o miolo da criatura. */
  private disparar(): void {
    if (this.done || !this.textures.exists('torpedoCut3')) return;

    const g = Interlude3Scene.GARGANTA;
    const t = this.add
      .image(this.ship.x + 16, this.ship.y, 'torpedoCut3')
      .setDepth(Interlude3Scene.DEPTH_NAVE + 1)
      .setName('torpedoCut3');

    this.fx.hit(t.x, t.y);
    this.cameras.main.shake(90, 0.002);
    // the torpedo leaves: the ship's own missile launch (sheet 7: nothing new to make)
    Som.tocar('nave.missil.lancar', { x: t.x });

    this.tweens.add({
      targets: t,
      x: g.bocaX,
      y: g.bocaY,
      duration: 400,
      ease: 'Quad.easeIn',
      // DESTRUIR, nunca deixar parado: objeto esquecido fora da tela é armadilha documentada.
      onComplete: () => t.destroy(),
    });
  }

  /** O impacto — e é daqui que TUDO o mais desce. */
  private impacto(): void {
    if (this.done) return;

    const g = Interlude3Scene.GARGANTA;

    if (this.garganta && this.anims.exists('garganta-morte')) this.garganta.play('garganta-morte');

    // ⚠️ A EXPLOSÃO SAI DE CIMA DELA, E ISSO CUSTOU UM TESTE JOGADO. Ela estava em `(g.x, g.miraY)`
    // — o CENTRO da criatura — com escala 1,1: um estouro de ~141px em cima de um corpo de 136×137,
    // desenhado ACIMA dela. A morte inteira acontecia por baixo, e o Henrique reportou que "a
    // animação de morte não funciona". Ela funcionava; ninguém conseguia vê-la.
    //
    // Agora ela estoura no PONTO DE IMPACTO (a borda esquerda, por onde o torpedo entrou), menor,
    // e o clarão da câmera encurta. O que o jogador olha durante a morte é a criatura, não o fogo.
    const impactoX = Math.round(g.bocaX - 18);
    this.fx.explodeBig(impactoX, g.bocaY, 0.7, Interlude3Scene.DEPTH_GARGANTA + 1, 'carne');
    claraoDe(this).impacto(impactoX, g.bocaY, 0xff9650, { escala: 0.7, ms: 140 });
    this.cameras.main.shake(320, 0.008);

    // A legenda, não a causa.
    this.aviso('A ENTRADA ESTÁ COLAPSANDO', COLORS.enemyBright);
    // (03/12) it SCREAMS, its mouth burning from inside; the jaws shut as they are seen shutting; and the hangar comes down behind
    this.viva?.calar(500);
    const em = (ms: number, n: string, op = {}): void => void this.time.delayedCall(ms, () => !this.done && Som.tocar(`mundo.cut.${n}`, op));
    em(60, 'lDor', { x: g.bocaX });
    em(Interlude3Scene.bocaFechaEm, 'lFecha', { x: g.bocaX });
    em(1500, 'lDesaba');
    // the throat caving in, A then B (him: "na sequência ficaram bons")
    Som.emSequencia(['cut.leviata.colapso', 'cut.leviata.colapso2'], (ms, f) => this.time.delayedCall(ms, f));

    this.alarme = true;
    this.cadeia();
    this.selarBoca();
    this.time.delayedCall(Interlude3Scene.engolidaAtraso, () => this.engolida());
  }

  /** A onda: 10 estouros descendo da boca da criatura até o convés, direita → esquerda. */
  private cadeia(): void {
    const { n, x0, x1, t0, passo } = Interlude3Scene.CADEIA;

    this.cadeiaX = [];
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1);
      const x = Math.round(Phaser.Math.Linear(x0, x1, k));
      const y = Math.round(Phaser.Math.Linear(24, Interlude3Scene.DECK_Y - 10, k));
      this.cadeiaX.push(x);

      this.time.delayedCall(t0 + i * passo, () => {
        if (this.done) return;
        // (03/12) IN FRONT of the wall it runs along (at 50 it burst outside, behind the painting, and only the windows showed it), and by what bursts: flesh where it leaves the throat, then the
        // hangar itself, in fire. 2 and 1.25 are the sizes the sheets were baked at: no pixel is resampled.
        this.fx.explode(x, y, i % 2 ? 1.25 : 2, Interlude3Scene.DEPTH_ENTULHO - 0.5, i < 2 ? 'carne' : 'metal');
      });
    }
  }

  /**
   * A NAVE ENGOLIDA. Ela voa para dentro da boca em TAMANHO CHEIO e só encolhe no fim.
   *
   * ⚠️ REGRA DA CENA (Henrique, 2026-09-05): *"a nave está ficando pequena cedo demais, ela
   * precisa entrar na boca da criatura com o MESMO TAMANHO e somente ficar pequena nos
   * milissegundos finais mesmo."*
   *
   * A versão anterior tinha UM tween só, levando posição, escala e alpha juntos por 1.400ms. Com
   * escala e posição no mesmo intervalo, ela encolhia durante a VIAGEM inteira: chegava na boca já
   * minúscula, e o que se lia era uma nave se afastando, não sendo engolida. São coisas
   * diferentes, e a diferença é exatamente QUANDO a escala cai.
   *
   * Agora são DOIS tweens sobre o mesmo alvo:
   *   · a VIAGEM leva só `x`, `y` e `angle` — a nave cruza a tela inteira em tamanho 1;
   *   · o ENGOLIMENTO leva `scale` e `alpha`, e só começa em `VIAGEM − ENGOLE` do fim.
   *
   * ⚠️ Se alguém voltar a juntar os dois, o defeito volta inteiro. A escala é o ÚLTIMO gesto.
   */
  /**
   * ⚠️ E ELA TEM QUE PASSAR ANTES DE A BOCA FECHAR — pedido do Henrique, 2026-09-05: *"quero que a
   * nave passe antes da criatura fechar a boca"*.
   *
   * Ele estava certo e a conta prova: a boca fecha em **1.600ms** depois do impacto (11 quadros a
   * 5fps, fechando no 8º — ver `MORTE`), e a nave chegava em 1.000 + 1.400 = **2.400ms**. Ela
   * entrava 800ms depois de a goela ter se cerrado, ou seja, atravessava dentes fechados.
   *
   * ⚠️ O ATRASO É DERIVADO, NÃO ESCOLHIDO. `atraso = bocaFechaEm − margem − viagem`. Mudou o fps
   * da morte, o número de quadros, ou o quadro em que ela fecha? O beat se reajusta sozinho. Um
   * literal aqui voltaria a descolar na próxima vez que a animação mudasse — e ela já mudou duas
   * vezes nesta fatia.
   */
  private static readonly ENGOLIDA = { viagem: 900, engole: 220, escalaFinal: 0.15, margem: 300 } as const;

  /** Quando, depois do impacto, a nave começa a viagem para dentro da boca. */
  private static get engolidaAtraso(): number {
    const { viagem, margem } = Interlude3Scene.ENGOLIDA;
    return Math.max(0, Math.round(Interlude3Scene.bocaFechaEm - margem - viagem));
  }

  private engolida(): void {
    if (this.done) return;

    const g = Interlude3Scene.GARGANTA;
    const { viagem, engole, escalaFinal } = Interlude3Scene.ENGOLIDA;
    Som.tocar('cut.leviata.engolida');

    this.fumaca.emitting = false;
    this.fagulhas.emitting = false;

    // 1. A VIAGEM — tamanho cheio o caminho todo.
    this.tweens.add({
      targets: this.ship,
      x: g.bocaX,
      y: g.bocaY,
      angle: 0,
      duration: viagem,
      ease: 'Quad.easeIn',
    });

    // 2. O ENGOLIMENTO — os últimos `engole` ms, e só eles.
    this.tweens.add({
      targets: this.ship,
      scale: escalaFinal,
      alpha: 0,
      delay: viagem - engole,
      duration: engole,
      ease: 'Quad.easeIn',
    });
  }

  /** The hangar comes down and walls the way out: each piece falls from out of the screen, turning (frames, never `setAngle`), and lands with its weight, its dust and its dying lamps. */
  private selarBoca(): void {
    this.desmoronar();
    Interlude3Scene.ENTULHO.forEach(([x, yFinal, nome], i) => {
      const d = DESTROCOS_HANGAR[nome];
      if (!d || !this.textures.exists(d.chave)) return;
      // (only after the chain has passed, at +1460: a piece must not arrive before the blast that tore it off)
      this.time.delayedCall(1700 + i * 190, () => {
        if (this.done) return;
        const peca = this.add.sprite(x, -d.h / 2 - 8, d.chave, 0).setDepth(Interlude3Scene.DEPTH_ENTULHO + i * 0.01).setName('entulhoCut3');
        this.tweens.add({
          targets: peca,
          y: yFinal,
          duration: 420,
          ease: 'Quad.easeIn',
          onUpdate: (tw) => peca.setFrame(Math.min(QUADROS_DA_QUEDA - 1, Math.floor(tw.progress * (QUADROS_DA_QUEDA - 0.01)))),
          onComplete: () => {
            if (this.done) return;
            peca.setFrame(QUADROS_DA_QUEDA - 1).setY(yFinal);
            const [e, , r, b] = d.caixa;
            const chao = Math.min(yFinal + b - 4, Interlude3Scene.DECK_Y - 4);
            this.fx.hit(x + e * 0.5, chao);
            this.poeira?.setDepth(peca.depth + 0.005);
            for (let k = 0; k < 5; k++) this.poeira?.explode(2, x + e + ((r - e) * (k + 0.5)) / 5, chao);
            this.cameras.main.shake(i % 3 === 0 ? 110 : 70, i % 3 === 0 ? 0.0035 : 0.002);
            Som.tocar('cut.leviata.selar', { x });
            d.lampadas.forEach(([lx, ly], k) => this.lampadaMorre(x + lx, yFinal + ly, peca.depth + 0.004, i * 3 + k));
          },
        });
      });
    });
  }

  /** A lamp that came down with its wall: it still flickers, less each time, and goes out. */
  private lampadaMorre(x: number, y: number, depth: number, i: number): void {
    const luz = this.add.rectangle(x, y, 4, 2, i % 2 ? 0xd8402c : 0xe0702e).setBlendMode('ADD').setDepth(depth).setAlpha(0);
    const passos = [0.9, 0, 0.75, 0.1, 0.6, 0, 0, 0.45, 0, 0, 0.25, 0];
    passos.forEach((a, k) => this.time.delayedCall(60 + k * (70 + ((i * 37 + k * 53) % 60)), () => luz.active && luz.setAlpha(a)));
    this.time.delayedCall(2200, () => luz.destroy());
  }

  /** The rubble of the ceiling: it falls from the blast on, bounces once on the deck and stays there. */
  private desmoronar(): void {
    const { n, t0, dura } = Interlude3Scene.CASCALHO;
    if (!this.textures.exists(CASCALHO_HANGAR.chave)) return;
    this.poeira = this.add.particles(0, 0, 'puff', { lifespan: { min: 500, max: 1100 }, speedX: { min: -26, max: 26 }, speedY: { min: -20, max: -3 }, scale: { start: 1, end: 2.4 }, alpha: { start: 0.5, end: 0 }, tint: [0x2b2320, 0x1d1a1c, 0x352823], emitting: false }).setDepth(Interlude3Scene.DEPTH_ENTULHO);
    const h = (i: number, k: number): number => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (let i = 0; i < n; i++) {
      const k = i / n;
      // it follows the chain (right to left) and gathers where the wall comes down
      const x = Math.round(h(i, 1) < 0.35 ? Phaser.Math.Linear(330, 10, k) + (h(i, 2) - 0.5) * 60 : h(i, 2) * 190);
      this.time.delayedCall(t0 + k * dura, () => {
        if (this.done) return;
        const img = this.add.image(x, -8, CASCALHO_HANGAR.chave, Math.floor(h(i, 3) * CASCALHO_HANGAR.quadros)).setAngle(90 * Math.floor(h(i, 4) * 4));
        const piso = Interlude3Scene.DECK_Y - 16 + Math.round(h(i, 5) * 13);
        img.setDepth(Interlude3Scene.DEPTH_HANGAR + 1 + (piso - 150) * 0.01);
        this.cascalho.push({ img, x, y: -8, vx: (h(i, 6) - 0.5) * 34, vy: 20 + h(i, 7) * 60, piso, quica: true });
      });
    }
  }

  private moverCascalho(dt: number): void {
    for (const c of this.cascalho) {
      if (c.y >= c.piso && !c.quica) continue;
      c.vy += Interlude3Scene.CASCALHO.g * dt; c.x += c.vx * dt; c.y += c.vy * dt;
      if (c.y >= c.piso) { c.y = c.piso; if (c.quica && c.vy > 60) { c.vy *= -0.22; c.y -= 0.01; c.quica = false; } else { c.quica = false; } }
      c.img.setPosition(Math.round(c.x), Math.round(c.y));
    }
  }

  private aviso(texto: string, cor: number): void {
    this.banner
      .setText(texto)
      .setColor(Phaser.Display.Color.IntegerToColor(cor).rgba)
      .setAlpha(1)
      .setScale(1);

    this.tweens.add({ targets: this.banner, alpha: 0, duration: 1600, delay: 700 });
  }

  /**
   * ⚠️ A FASE 4 AINDA NÃO EXISTE. A guarda de STAGES fecha a campanha na VITÓRIA em vez de
   * despejar o jogador na Fase 1 pela rede de segurança `STAGES[x] ?? STAGES[1]` — a mesma
   * armadilha documentada nas outras interludes. Quando `STAGES[4]` nascer, esta cena passa a
   * entregar o jogador a ela sem mudar uma linha.
   */
  private avancar(): void {
    if (this.done) return;
    this.done = true;

    if (!STAGES[this.proxima]) {
      this.scene.start('GameOver', {
        score: this.score,
        handling: this.handling,
        victory: true,
        // A fase COMPLETADA (a anterior à que não existe) — sem ela a tela de vitória usa o
        // título padrão e mente ("FASE 1 COMPLETA" depois de vencer a serpente).
        stage: this.proxima - 1,
      });
      return;
    }

    this.scene.start('Game', {
      stage: this.proxima,
      handling: this.handling,
      score: this.score,
      ship: this.naveId,
    });
  }
}
