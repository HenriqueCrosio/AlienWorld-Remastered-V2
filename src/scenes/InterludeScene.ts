import Phaser from 'phaser';
import { ligarPausa } from '../pausa/abrirPausa';
import { RAPIDO, avancoRapido } from '../pausa/avancoRapido';
import { claraoDe } from '../systems/clarao/Clarao';
import { CLARAO } from '../systems/clarao/claraoRegras';
import { COLORS, DERIVA_ESPACO, GAME_HEIGHT, GAME_WIDTH } from '../config';
import { Starfield } from '../Starfield';
import { Parallax } from '../Parallax';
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
import { daNaveNaCena, naveDoSom, somDaNave, type NaveSom } from '../som/somDaNave';
import { SHIPS, DEFAULT_SHIP, naveEscolhida, visualDaNave } from '../ships';
import { ShipPanel } from '../ui/ShipPanel';
import { mesaDaCutscene } from '../cartas';
import type { HandlingMode } from './GameScene';

/** ms: the track fading out as a cutscene between stages opens (20/11: silence, only the effects and the place). */
const SAI_A_TRILHA_MS = 1500;
/** ms: his bed of the cutscene coming in as the track leaves (20/11). */
const ENTRA_O_FUNDO_MS = 2000;

/**
 * INTERLUDE — entre a Fase 1 e a Fase 2. O beat arcade dos anos 90.
 *
 * ─── POR QUE ELA EXISTE ───
 *
 * Ela é a ORIGEM NARRATIVA DA FROTA MORTA. Você pousa na capitânia da sua própria frota, ela
 * implode, e a Fase 2 é você voando pelo cadáver dela. O cinturão de destroços deixa de ser
 * "o cenário do nível 2" e passa a ser um cemitério com nome.
 *
 * ─── POR QUE ELA NÃO ATROPELA A ZERO-G ───
 *
 * A zero-G é a RECOMPENSA por matar a Torre (decisão fechada — docs/HANDOFF.md). O jogador voa
 * nela COM O CONTROLE NA MÃO por alguns segundos, na GameScene, e só DEPOIS a interlude começa.
 * A cutscene não substitui o momento-assinatura: ela o continua.
 *
 * O controle já está travado aqui, e isso é de propósito: a nave não PARA entre uma coisa e
 * outra. Ela sai da atmosfera voando e continua voando — a cutscene só assume o manche.
 *
 * ─── O GANCHO DA ESCOLHA DE NAVE ───
 *
 * O beat `escolha` abaixo é onde entra o menu de seleção (cada nave = um armamento base).
 * Hoje ele é uma pausa com um letreiro. Está isolado de propósito: implementar a escolha é
 * preencher UM beat, não reescrever a cena.
 */
export class InterludeScene extends Phaser.Scene {
  private starfield!: Starfield;
  /** O céu: a pintura do Henrique (lua + borda do cinturão). Null = sem PNG, caiu no parallax. */
  private paintedBg: Phaser.GameObjects.Image | null = null;
  /** Fallback do céu (o parallax pixel da Fase 2) — só existe quando a pintura NÃO existe. */
  private parallax: Parallax | null = null;
  private fx!: Fx;
  /** A névoa, a luz e o grão (spec 2026-09-25-atmosfera-engine-design.md). */
  private atm!: Atmosfera;

  private ship!: Phaser.GameObjects.Image;
  private carrier!: Phaser.GameObjects.Image;
  /** A aresta de luz do convés — é ela que diz ao olho onde a superfície começa. */
  private deckRim!: Phaser.GameObjects.Graphics;
  private banner!: Phaser.GameObjects.Text;

  private score = 0;
  private handling: HandlingMode = 'diegetico';
  private done = false;

  /** O painel de escolha. É o MESMO da 2ª interlude (src/ui/ShipPanel.ts). */
  private panel: ShipPanel | null = null;
  /** A nave escolhida. Se o jogador pular a cutscene, vai a padrão — nunca "nave nenhuma". */
  private naveId: string = DEFAULT_SHIP;
  /** THE SOUND (block SOUND, sheet 7): the ship's own engine while it flies in (it stops on the deck) */
  private somMotor: Laco | null = null;
  /** 03/12: the place around, alive on its own — above all while the player chooses (`regrasMundo.ts` `CENAS`) */
  private viva: CenaViva | null = null;
  /** which of the three ships is flying (the landing, the departure are its own) */
  private get naveSom(): NaveSom {
    return naveDoSom(this.naveId, naveEscolhida(this.registry).modelo);
  }

  /** A linha do CONVÉS: é nela que a nave pousa. O casco desce daqui para fora da tela. */
  private static readonly DECK_Y = 168;

  /**
   * Geometria do casco POR TEXTURA — números MEDIDOS no PNG (scripts/medir-conves.mjs).
   *
   * A linha do convés é onde a largura opaca SALTA (torres → casco): medir, nunca chutar —
   * ancorar pelo centro já deixou a linha do convés 30px ABAIXO da tela, e só a ponta do
   * mastro aparecia. (Mesma lição das bocas de canhão do chefão — offsets se medem no PNG.)
   * `rimX0..rimX1` é o vão opaco dessa linha, a extensão da aresta de luz (deckRim).
   */
  private cfg!: {
    tex: string;
    artW: number;
    artH: number;
    deckRow: number;
    scale: number;
    rimX0: number;
    rimX1: number;
    /**
     * Quantas linhas de arte (não escaladas) descer a aresta de luz a partir de `deckRow`. A
     * 1ª linha opaca do casco é o CONTORNO PRETO do desenho, não o brilho — medido pixel a
     * pixel (`x=140..170,y=44..48` no carrier-big.png): linha 44 é contorno (rgb~1,5,1), a
     * linha 45 É o destaque real (rgb~149,166,179). Sem o nudge a luz "flutua" sobre uma tira
     * preta em vez de reforçar o brilho que a arte já desenhou.
     */
    rimYNudge: number;
    /** A arte desta textura aponta para OESTE em disco e precisa de `setFlipX` para virar leste. */
    flip: boolean;
  };

  /** Y do centro do sprite que põe a linha do convés exatamente em DECK_Y. */
  private get carrierY(): number {
    return InterludeScene.DECK_Y + (this.cfg.artH / 2 - this.cfg.deckRow) * this.cfg.scale;
  }

  /** Y de repouso do `deckRim` (DECK_Y + o nudge que foge do contorno preto — ver `cfg`). */
  private deckRimRestY = 0;

  constructor() {
    super('Interlude');
  }

  create(data: { score?: number; handling?: HandlingMode }): void {
    Som.trocarDeCena(lugarDaCena(this.scene.key));
    // 20/11 — THE PAUSE BETWEEN STAGES (him: *"as cutscenes entre as fases eu quero o silêncio [...] só ocorra os efeitos e
    // ambientação. É a pausa que o jogador precisa entre as fases para começar com a música de cada fase"*): the track
    // that came in (the stage's, or the menu's through the dev shortcut) leaves as the cutscene opens
    Music.stop(this, SAI_A_TRILHA_MS);
    // HIS bed (20/11, `amb.cut.espaco`): the deep space hum under the effects (him: *"dá essa vibração bem grave para
    // complementar os efeitos"*); it dies with the scene, like every loop
    tocarFundo('amb.cut.espaco', ENTRA_O_FUNDO_MS);
    this.score = data.score ?? 0;
    this.handling = data.handling ?? 'diegetico';
    this.done = false;
    avancoRapido(this, 1);
    ligarPausa(this, { tipo: 'cutscene', pular: () => this.pular(), sair: () => this.sair(), podeAbrir: () => !this.done });
    this.panel = null;
    this.naveId = DEFAULT_SHIP;

    resetVariantCache();

    this.starfield = new Starfield(this);
    // O CÉU DA TRAVESSIA: a pintura do espaço aberto (arte do Henrique). A lua embaixo à
    // esquerda é o mundo que a nave acabou de deixar; o cinturão adensando à direita é para
    // onde ela decola — o corte para a Fase 2 vira VIAGEM, não troca de céu.
    //
    // Depth −110: ATRÁS do starfield (−100) — as estrelas em movimento por cima da pintura
    // parada são o que dá a sensação de deriva. Y centrado (270 de arte para 216 de tela).
    this.paintedBg = null;
    this.parallax = null;
    if (this.textures.exists('paintBgCut1')) {
      this.paintedBg = this.add.image(0, -27, 'paintBgCut1').setOrigin(0, 0).setDepth(-110);
    } else {
      // Sem o PNG: o céu antigo (o mesmo parallax da Fase 2) — comportamento de hoje.
      this.parallax = new Parallax(this, 'espaco');
    }
    this.fx = new Fx(this);
    // A ATMOSFERA: o placar e o painel de escolha (profundidade 99+) ficam limpos; a poeira mora logo abaixo da nave.
    this.atm = new Atmosfera(this, { limiteLimpo: 99, profundidadePoeira: 19 });
    this.atm.perfil(PERFIS.aurora);

    // A nave que POUSA é a que o jogador acabou de voar — a Fase 1 é sempre a nave padrão
    // (o jato, no róster v2). Desenhar outra aqui desmentiria o voo que ele acabou de fazer — por isso a humana vem
    // no modelo e na pintura do hangar (25/10).
    const chegada = visualDaNave(this.naveId, naveEscolhida(this.registry));
    const chegadaTex = this.textures.exists(chegada.texture) ? chegada.texture : 'ship';
    const chegadaAnim = chegada.anim ?? 'ship-thrust';

    this.ship = this.add.image(-30, GAME_HEIGHT / 2, chegadaTex).setDepth(20);
    if (chegadaTex === chegada.texture && this.anims.exists(chegadaAnim)) {
      // Um sprite estático não "voa". A animação do motor é o que diz que ela está sob potência.
      const s = this.add.sprite(-30, GAME_HEIGHT / 2, chegadaTex).setDepth(20);
      s.play(chegadaAnim);
      this.ship.destroy();
      this.ship = s;
    }

    // A AURORA NÃO É UM SPRITE NA TELA — ELA É O CHÃO.
    //
    // Uma nave capital que CABE na tela parece um brinquedo. Aqui ela é grande demais para caber:
    // entra por baixo, em escala ×3, e o convés dela vira o HORIZONTE. As torres e antenas que
    // sobem do casco são a única parte que se lê como "nave" — o resto é chão.
    //
    // É a escala que faz o pouso significar alguma coisa, e é o mesmo truque que a campanha
    // inteira usa: o Leviatã cresce até virar o chão da Fase 3 (docs/GDD.md §7).
    //
    // A Aurora nova (×2 INTEIRA — nítida) ou a antiga (×3.2 — o fallback borrado de hoje).
    this.cfg = this.textures.exists('carrierBig')
      ? { tex: 'carrierBig', artW: 189, artH: 83, deckRow: 43, scale: 2, rimX0: 12, rimX1: 178, rimYNudge: 1, flip: false }
      : { tex: 'carrier', artW: 120, artH: 49, deckRow: 15, scale: 3.2, rimX0: 19, rimX1: 102, rimYNudge: 2, flip: true };
    // A PROA APONTA PARA LESTE, e isso é requisito, não detalhe: a frota decola para a direita
    // (a Fase 2 corre para lá — ver `implosao()`), e uma capitânia de proa virada para trás nega
    // o rumo da campanha inteira.
    //
    // A Aurora nova já sai do disco virada para lá (`scripts/espelhar.mjs`, rodado na instalação
    // junto com os 9 quadros, em BLOCO — a caixa união tem que sobreviver ao espelho). O
    // fallback antigo continua apontando para OESTE em disco e precisa do `setFlipX` de sempre;
    // por isso o `flip` mora no `cfg`, com os outros números medidos daquela arte.
    this.carrier = this.add
      .image(GAME_WIDTH / 2, this.carrierY, this.cfg.tex)
      .setFlipX(this.cfg.flip)
      .setScale(this.cfg.scale)
      .setDepth(10);
    if (this.cfg.tex === 'carrierBig' && this.anims.exists('carrier-big-idle')) {
      // A Aurora RESPIRA (luzes vermelhas piscando no casco, propulsores pulsando na popa): um
      // casco parado que pisca lê como nave viva, não como cenário. O estático é o quadro 0 —
      // nada salta.
      const s = this.add
        .sprite(GAME_WIDTH / 2, this.carrierY, this.cfg.tex)
        .setFlipX(this.cfg.flip)
        .setScale(this.cfg.scale)
        .setDepth(10);
      s.play('carrier-big-idle');
      this.carrier.destroy();
      this.carrier = s;
    }

    // ARESTA DE LUZ NO CONVÉS. É o mesmo truque do solo da Fase 1 (`groundRim` em Parallax):
    // sem ela, casco escuro contra espaço escuro viram uma massa só, e o olho não sabe onde a
    // superfície começa. Um brilho suave é o que transforma "um borrão" em "chão".
    //
    // ⚠️ Ela cobre SÓ o vão opaco do casco na linha do convés — MEDIDO no PNG (o vão em
    // `cfg.rimX0..rimX1`). De tela a tela inteira (384px) ela sobrava ~115px flutuando sobre o
    // vazio à esquerda da proa — a "linha estranha" que o Henrique viu na subida (2026-07-18).
    //
    // O vão é medido no PNG; a aresta é desenhada em coordenadas de TELA. A conversão é a borda
    // esquerda do casco (ele está centrado em GAME_WIDTH/2) mais o offset medido, escalado.
    //
    // E se a textura estiver ESPELHADA em runtime (`cfg.flip`), o vão espelha junto: o pixel que
    // estava a `rimX0` da esquerda passa a estar a `rimX0` da DIREITA — `artW − 1 − rimX1` é o
    // novo x0. Sem isso a aresta sobrava ~115px flutuando sobre o vazio à esquerda da proa (a
    // "linha estranha" que o Henrique viu na subida, 2026-07-18).
    const bordaEsq = GAME_WIDTH / 2 - (this.cfg.artW * this.cfg.scale) / 2;
    const offX = this.cfg.flip ? this.cfg.artW - 1 - this.cfg.rimX1 : this.cfg.rimX0;
    const rimX0 = bordaEsq + offX * this.cfg.scale;
    const rimW = (this.cfg.rimX1 - this.cfg.rimX0 + 1) * this.cfg.scale;
    // ⚠️ FLUTUAVA sobre uma tira preta (achado revisando a olho, 2026-07-25): a 1ª linha opaca
    // da arte é o CONTORNO do casco, não o brilho — `rimYNudge` desce até a linha de destaque
    // real (medido pixel a pixel, ver o comentário no `cfg`).
    //
    // ─── E O DESFOQUE PRECISOU CRESCER COM A ARTE NOVA (2026-08-09) ───
    //
    // O degradê era de 3 linhas com pico 0.5, calibrado contra a Aurora ANTIGA, cuja linha de
    // destaque era clara (rgb ~149,166,179): ali a aresta só REFORÇAVA um brilho que a arte já
    // desenhava. A Aurora remodelada tem a mesma linha bem mais escura (rgb ~79..94), e o mesmo
    // ciano por cima parou de reforçar e passou a DESENHAR — voltou a ler como risco sólido, que
    // é exatamente o defeito que o degradê existia para resolver.
    //
    // A saída é a mesma de sempre, só mais longa e mais fraca: 6 linhas, pico 0.30, e a queda
    // PARA BAIXO (uma linha acima, quatro abaixo). Assimétrica de propósito — acima da linha do
    // convés é ESPAÇO, e brilho no vazio flutua; abaixo é chapa, e ali ele lê como luz caindo na
    // superfície. `setPosition`/`.alpha` do Graphics continuam controláveis pelos mesmos tweens
    // de entrada/saída que já existiam (subida do casco, fade da implosão).
    const DEGRADE: [number, number][] = [
      // deslocamento em y (linhas de tela), alpha
      [-1, 0.08],
      [0, 0.3],
      [1, 0.22],
      [2, 0.14],
      [3, 0.08],
      [4, 0.04],
    ];

    this.deckRimRestY = InterludeScene.DECK_Y + this.cfg.rimYNudge * this.cfg.scale;
    this.deckRim = this.add.graphics().setDepth(11);
    for (const [dy, alpha] of DEGRADE) {
      this.deckRim.fillStyle(0x7fd4e8, alpha);
      this.deckRim.fillRect(rimX0, dy, rimW, 1);
    }
    this.deckRim.setPosition(0, this.deckRimRestY);

    this.banner = pixelText(this, GAME_WIDTH / 2, 26, '', { size: 11, color: COLORS.hotBright })
      .setDepth(100)
      .setAlpha(0);

    this.roteiro();

    // ⚠️ NÃO EXISTE TECLA DE PULAR — e é de propósito.
    //
    // A cena é ASSISTIDA: o controle fica travado do pouso até a explosão, e o único input que
    // ela aceita é a escolha da nave (1/2/3). O jogador retoma o comando na Fase 2.
    //
    // A primeira versão tinha "[ESPAÇO] pular", e o ESPAÇO comeu a cutscene inteira na primeira
    // vez que um humano a jogou: é a tecla mais martelada do jogo e é usada SEM PARAR ao longo
    // desta transição — na Fase 1 (flap) ela é o impulso, e depois que a atmosfera rompe (voo
    // livre) ela vira o GATILHO. O jogador chegava aqui com o dedo no espaço, a cena era pulada
    // no primeiro frame, e ele caía na Fase 2 sem ver nada.
    //
    // Tentei consertar duas vezes pela trava e as duas falharam: um "delay de 1s" não resolve
    // (ele continua martelando depois de 1s), e exigir um `keyup` também não (quem flapa TECLA E
    // SOLTA dez vezes por segundo). O erro não era a trava — era existir a tecla.
  }

  override update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.atm.update(dt);
    this.viva?.quadro(dt);
    this.starfield.update(dt);
    // Devagar: a nave está em aproximação, não em fuga. O fundo dita o ritmo da cena.
    this.parallax?.update(dt, 26);
    // A pintura deriva bem mais devagar que a F1 (pedido do Henrique: 0.04 corria demais para um
    // fundo que devia ler como DISTANTE) — ~0.4px/s. Na cena de <40s anda ~16px — a folga é
    // 96px (480−384), nunca acaba.
    if (this.paintedBg) this.paintedBg.x -= DERIVA_ESPACO * dt;
  }

  // ─── O roteiro, em tempos ───────────────────────────────────────────────────

  private roteiro(): void {
    this.placar();
    this.somMotor = Som.laco(somDaNave(this.naveSom, 'motor'), 0.8);
    // 03/12 — SHE IS ALIVE, so that losing her costs something: the deck's control talks the ship down (never words), the hull comes up under it, the deck works around it while the
    // player chooses; and the same radio screams as she dies
    this.viva = new CenaViva('Interlude', this.naveSom);
    this.time.delayedCall(900, () => !this.done && Som.assimQue('mundo.cut.aTorre1'));
    this.time.delayedCall(2400, () => !this.done && Som.assimQue('mundo.cut.aSobe'));
    this.time.delayedCall(5300, () => !this.done && Som.assimQue('mundo.cut.aTorre2'));
    // the Aurora rising from below (her own tween starts at 2.4 s) — block SOUND, sheet 7
    this.time.delayedCall(2400, () => !this.done && Som.tocar('cut.aurora.capitania'));

    // PILOTO AUTOMÁTICO ENGATADO.
    //
    // É o que EXPLICA o controle travado — e explica DIEGETICAMENTE, que é a regra do jogo: a
    // física do lugar decide a condução, nunca um menu (docs/GDD.md §3). Sem este aviso, o
    // jogador aperta as teclas, nada acontece, e ele conclui que o jogo travou. Com ele, a nave
    // não está fora do controle dele: ela está sob o controle de OUTRA coisa.
    //
    // Entra depois do placar, e é o que dá a LARGADA da aproximação.
    this.time.delayedCall(2300, () => {
      if (this.done) return;
      this.aviso('PILOTO AUTOMÁTICO · ENGATADO', COLORS.hotBright);
      Som.tocar('cut.piloto');
      claraoDe(this).largada(0xffd447, 160);
    });

    // O casco SOBE para dentro da tela: é a Aurora se aproximando por baixo. Ela não "entra em
    // cena" pela lateral como um objeto — o mundo é que revela que ela estava ali embaixo.
    //
    // A aresta do convés viaja JUNTO (o mesmo deslocamento), senão a linha de luz fica pendurada
    // no ar enquanto o casco ainda está subindo.
    const subida = 90;
    this.carrier.y += subida;
    this.deckRim.y += subida;
    this.deckRim.setAlpha(0);

    this.tweens.add({
      targets: this.carrier,
      y: this.carrierY,
      duration: 5200,
      ease: 'Sine.easeOut',
      delay: 2400,
    });

    this.tweens.add({
      targets: this.deckRim,
      y: this.deckRimRestY,
      alpha: 1,
      duration: 5200,
      ease: 'Sine.easeOut',
      delay: 2400,
    });

    // A nave atravessa a tela em altitude. Ela nunca para: é o mesmo voo da GameScene
    // continuando, só que sem o manche na mão do jogador.
    this.tweens.add({
      targets: this.ship,
      x: 150,
      duration: 3600,
      ease: 'Sine.easeOut',
      delay: 2600,
    });

    this.time.delayedCall(6400, () => this.pouso());
  }

  /** O placar da fase: o que o jogador ganhou por matar a Torre. */
  private placar(): void {
    const t = (y: number, v: string, size: number, color: number) =>
      pixelText(this, GAME_WIDTH / 2, y, v, { size, color }).setDepth(100);

    const linhas = [
      t(74, 'FASE 1 · A DECOLAGEM', 11, COLORS.playerBright),
      t(92, 'CONCLUÍDA', 8, COLORS.metalLight),
      t(116, String(this.score), 17, COLORS.hotBright),
      t(132, 'PONTOS', 7, COLORS.metalLight),
    ];

    this.tweens.add({
      targets: linhas,
      alpha: 0,
      duration: 900,
      delay: 2400,
      onComplete: () => linhas.forEach((l) => l.destroy()),
    });
  }

  /**
   * O POUSO: a nave arqueia e desce no CONVÉS.
   *
   * O X e o Y são tweens SEPARADOS, com curvas diferentes — é isso que faz um arco em vez de uma
   * linha reta. O X desacelera (`Sine.easeOut`: ela perde velocidade de avanço) enquanto o Y
   * acelera e freia no fim (`Cubic.easeInOut`: ela cai e assenta). Um tween só, com as duas
   * coisas juntas, daria uma diagonal — e uma nave não desce em diagonal, ela plana.
   */
  private pouso(): void {
    if (this.done) return;

    this.aviso('CAPITÂNIA AURORA · CONVÉS DE POUSO', COLORS.playerBright);
    Som.tocar(daNaveNaCena('cut.pouso.descida', this.naveSom), { x: this.ship.x, xFim: 210 });

    this.tweens.add({
      targets: this.ship,
      x: 210,
      duration: 2000,
      ease: 'Sine.easeOut',
    });

    this.tweens.add({
      targets: this.ship,
      y: InterludeScene.DECK_Y - 6,
      duration: 2000,
      ease: 'Cubic.easeInOut',
      onComplete: () => {
        // Assenta: poeira do retro-propulsor e um baque na câmera. Sem isso a nave não POUSA,
        // ela só para de se mover.
        this.fx.hit(this.ship.x, this.ship.y + 6);
        this.cameras.main.shake(140, 0.004);
        // the touch on the deck; the engine goes quiet (sheet 7)
        Som.tocar(daNaveNaCena('cut.pouso.toque', this.naveSom), { x: this.ship.x });
        this.time.delayedCall(480, () => !this.done && Som.tocar('mundo.cut.aTrava', { x: this.ship.x }));
        this.viva?.vai('cut.aurora');
        this.somMotor?.parar(500);
        this.somMotor = null;
        this.escolha();
      },
    });
  }

  /**
   * A ESCOLHA DE NAVE — o coração da interlude.
   *
   * A nave É a arma base (src/ships.ts). É o único beat em que o jogo PARA e espera o jogador: o
   * resto da cutscene é assistido, e por isso ela não pode ser pulada por acidente.
   *
   * O painel é o MESMO da 2ª interlude (src/ui/ShipPanel.ts) — aqui ele oferece as TRÊS naves
   * humanas. A alienígena não existe neste convés: ela é ENCONTRADA depois, na doca do cinturão.
   * Um Arauto disponível no hangar da Aurora não teria de onde ter vindo.
   */
  private escolha(): void {
    if (this.done) return;
    // a escolha é sempre no relógio normal (o PULAR da pausa a alcança correndo, e para aqui)
    avancoRapido(this, 1);

    // PROTÓTIPO DAS CARTAS: o painel de nave virou a MESA DA CONQUISTA do chefão da F1 (≥1 Incomum, §15 do
    // documento). A nave é a mesma — a humana — e só evolui no visual (arte dos tiers pendente). A alien NÃO está
    // aqui: ela é encontrada na Doca.
    mesaDaCutscene(this, 'CONQUISTA · A TORRE', { fase: 2, garante: 'incomum' }, () => this.escolher(this.naveId), () =>
      this.sair(),
    );
  }

  /** ESC: abandona. A cutscene não tem "pular", mas SAIR do jogo é sempre um direito. */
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

  /** Confirmada: guarda a nave, limpa o painel e a Aurora começa a morrer. */
  private escolher(id: string): void {
    if (this.done) return;

    this.naveId = id;
    this.panel?.destroy();
    this.panel = null;

    // A nave escolhida TROCA no convés: o jogador vê o que acabou de armar antes de decolar nela.
    //
    // ⚠️ PARAR A ANIMAÇÃO PRIMEIRO. A nave é um sprite tocando `ship-thrust`, e a animação
    // SOBRESCREVE a textura no quadro seguinte: um `setTexture()` solto era desfeito antes de
    // aparecer, e o jogador escolhia a Lança e decolava no Interceptor. A escolha funcionava (a
    // nave certa ia para a fase) — só a IMAGEM mentia, e mentia exatamente no beat que existe
    // para mostrar o que ele armou. É a mesma briga de animação × textura das variantes de arte.
    const nave = SHIPS[id];
    const visual = visualDaNave(id, naveEscolhida(this.registry));
    if (this.textures.exists(visual.texture)) {
      const s = this.ship as Phaser.GameObjects.Sprite;
      s.anims?.stop();
      s.setTexture(visual.texture);
    }

    this.aviso(`${nave.name} · ARMADA`, COLORS.hotBright);
    claraoDe(this).sinal(this.ship.x, this.ship.y, 0x3ee0f0, CLARAO.sinal.raioNave);

    this.viva?.vai('cut.aurora.voo');
    this.time.delayedCall(1400, () => this.implosao());
  }

  /** A Aurora morre. E os destroços dela são a Fase 2. */
  private implosao(): void {
    if (this.done) return;

    this.aviso('IMPACTO · A FROTA CAIU', COLORS.enemyBright);
    // (03/12) the deck goes silent and the bridge screams; she breaks in two under the chain; what is left of her pelts the ship on its way out; the last order is cut by the last blast
    this.viva?.calar(700);
    const em = (ms: number, n: string, op = {}): void => void this.time.delayedCall(ms, () => !this.done && Som.tocar(`mundo.cut.${n}`, op));
    em(40, 'aPanico1');
    em(250, 'aRacha');
    em(1850, 'aDetritos');
    em(2000, 'aPanico2');
    em(2760, 'aDescomp');

    // A CADEIA VARRE O CASCO DA DIREITA PARA A ESQUERDA, ao longo da linha do convés — e ela
    // chega ATÉ a nave. É a direção que cria a urgência: o jogador vê a destruição vindo na
    // direção dele antes de decolar. Uma explosão aleatória no meio da tela seria só barulho.
    // A cada 4 estouros, um GRANDE (a sheet de 128px): a cadeia racha o casco, os grandes
    // são os compartimentos indo pelos ares.
    const N = 14;

    for (let i = 0; i < N; i++) {
      this.time.delayedCall(i * 150, () => {
        if (this.done) return;

        const t = i / (N - 1);
        const x = Phaser.Math.Linear(GAME_WIDTH + 10, 40, t) + Phaser.Math.Between(-14, 14);
        const y = InterludeScene.DECK_Y + Phaser.Math.Between(-10, 26);
        // (bloco I) a Aurora é metal: a cadeia em D, os compartimentos grandes fechando na nuvem (C sobre A + D). Maiores
        // que na 1ª instalação (ele: *"eu quero ela maior"*): a média no tamanho em que foi assada, as grandes a 1,2.
        // THE CHAIN'S SOUND IS COMPOSED HERE, not blast by blast (15/11, him: *"ouve-se as explosões separadas, mas sem um
        // outro efeito por trás fica estranho e mal acabado [...] adicionar a sequência do explosao.metalGrande (C)"*):
        // every step is a LOW metal-grande (they overlap three at a time — the cap keeps the newest), the big ones a
        // little louder, all pouring into the LASTRO that rolls under the chain; the final blast (below) closes it.
        const grande = i % 4 === 3;
        // (03/12: lower, 0.7 / 0.45 → 0.55 / 0.34: the hull breaking carries the weight now, and the chain is heard inside it)
        Som.tocar('explosao.metalGrande', { x, forca: grande ? 0.55 : 0.34 });
        if (grande) this.fx.explodeBig(x, y - 14, 1.2, 26, 'chefeFim', false);
        else this.fx.explode(x, y, 2, 26, 'metal', false);
      });
    }

    // A nave DECOLA — e decola ANTES do clarão final. Quem sai voando de uma explosão é herói;
    // quem sai depois é sobrevivente. O tempo aqui é a diferença entre as duas leituras.
    //
    // Ela sobe e vai para a DIREITA: é para lá que a Fase 2 corre. Sair pela esquerda seria
    // voltar por onde veio, e o corte para o cinturão ficaria invertido.
    this.time.delayedCall(1600, () => {
      if (this.done) return;
      // the departure — the chosen ship's own (sheet 7)
      Som.tocar(daNaveNaCena('cut.decolagem', this.naveSom), { x: this.ship.x, xFim: GAME_WIDTH });

      this.tweens.add({ targets: this.ship, x: GAME_WIDTH + 40, duration: 1600, ease: 'Sine.easeIn' });
      this.tweens.add({ targets: this.ship, y: 60, duration: 1600, ease: 'Cubic.easeOut' });
    });

    // O FINAL É UMA EXPLOSÃO GRANDE (09/11, bloco I). Eram duas implosões (a `explosion-big` tocada ao contrário, e na
    // 1ª instalação das explosões novas o `implosion` do pixelfx); ele, vendo o vídeo: *"vi que no final do video existem
    // duas implosões. Aquilo pode sair, quero a mesma mecanica, explosao grande e a nave saindo para baixo (como
    // estava)"*. Uma só, a maior que existe (a grande do `chefeFim`, no tamanho em que foi assada), no meio do casco.
    this.time.delayedCall(2700, () => {
      if (this.done) return;

      claraoDe(this).climax(GAME_WIDTH / 2, InterludeScene.DECK_Y - 30, 0xffd278, 500);
      // ITS OWN SOUND (16/11, him: *"a última explosão da Aurora continua bem estilo de atmosfera, quero um bum oco e
      // abafado"*): the blast silent, and the hollow muffled boom of the vacuum in its place, rolling over the bed
      this.fx.explodeBig(GAME_WIDTH / 2, InterludeScene.DECK_Y - 30, 1.7, 26, 'chefeFim', false);
      Som.tocar('momento.aurora.fim', { x: GAME_WIDTH / 2 });
      Som.alimentarLastro(0.9);

      // O casco AFUNDA e apaga no rastro da explosão: a Aurora sai de cena por baixo, por onde
      // entrou — puxada para dentro e para baixo, não varrida para o lado.
      this.tweens.add({
        targets: [this.carrier, this.deckRim],
        y: '+=70',
        alpha: 0,
        duration: 1100,
        ease: 'Quad.easeIn',
      });
    });

    this.time.delayedCall(3900, () => this.avancar());
  }

  private aviso(texto: string, cor: number): void {
    this.banner
      .setText(texto)
      .setColor(Phaser.Display.Color.IntegerToColor(cor).rgba)
      .setAlpha(1)
      .setScale(1);

    this.tweens.add({ targets: this.banner, alpha: 0, duration: 1600, delay: 700 });
  }

  /** Guardado por `done`: pular no meio de uma cadeia de `delayedCall` chamaria isto N vezes. */
  private avancar(): void {
    if (this.done) return;
    this.done = true;

    this.scene.start('Game', { stage: 2, handling: this.handling, ship: this.naveId, score: this.score });
  }
}
