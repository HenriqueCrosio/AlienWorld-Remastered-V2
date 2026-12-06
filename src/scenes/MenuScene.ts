import Phaser from 'phaser';
import { controleNoMenu } from '../entrada/menu';
import { montarIndicadores } from '../entrada/indicadores';
import { abrirPausa } from '../pausa/abrirPausa';
import { GAME_WIDTH } from '../config';
import { resetVariantCache } from '../art';
import { pixelText } from '../ui';
import { cenaDeFundoHD, escalaHD, EVENTO_ESCALA, irmaDe, jogoHD, removerCenaHD } from '../uiHD';
import { Music } from '../systems/Music';
import { trilhaDoMenu } from '../som/trilha';
import { lugarDaCena } from '../som/acustica';
import { Som } from '../som/Som';
import { Atmosfera } from '../systems/atmosfera/Atmosfera';
import { PERFIS } from '../systems/atmosfera/perfis';
import type { HandlingMode } from './GameScene';
import { ABERTURA, CONDUCOES, CORES_TEXTO, ITEM, JATOS, NOMES_ITENS, SUBTITULO, nomeContinuar } from '../menu/numerosMenu';
import { lerSalvo, novaJogada, reporSalvo, type Salvo } from '../campanha';
import { T_FIM, T_LISTA_POUSA, alfaItem, particulasDosJatos, posicaoLetreiro, quedaLista, subAcesa } from '../menu/abertura';
import { Cenario, carregarCamadasMenu, type CenarioDoMenu, type EstadoMenu } from '../menu/cenario';
import { CenarioAmanhecer, carregarAmanhecer } from '../menu/amanhecer/cenarioAmanhecer';
import { guardaDoNavegador, marcarZerou, menuAtivo, menuDaUrl, type QualMenu } from '../menu/qualMenu';
import { T0_SEGUNDO_TEMPO, resultadoPronto, resultadoSaiu, sonsDoResultado, type ParteResultado } from '../menu/resultado';
import type { Laco } from '../som/Som';
import { montarPainelResultado, type PainelResultado } from '../menu/painelResultado';
import { medalhaDe, registrarRecorde, type Guarda } from '../placar';
import { CHAVE_MENU_HD, MenuCenaHD } from '../menu/MenuCenaHD';
import { criarTitulo, tingirLetras, type TituloMenu } from '../menu/titulo';
import { Jatos } from '../menu/jatos';
import { lerConducao, salvarConducao } from '../menu/conducao';
import { tocarFundo } from '../som/AmbienteDaFase';
import { ESCOLHAS, escolherNave, naveEscolhida, nomeDaEscolha } from '../ships';
import { comDraft } from '../dev/draftDev';
import { esquecerAtalho, type AlvoDraft } from '../dev/draftDevRegras';

const movimentoReduzido = (): boolean =>
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A TELA-TÍTULO — A COLÔNIA DE KEPLER À NOITE (bloco E, spec `docs/superpowers/specs/2026-10-19-menu-refeito-design.md`).
 *
 * O cenário — a pintura dele na resolução dela, viva, com perigo no ar, sob a Atmosfera `menu` — mora numa cena da
 * camada HD (`MenuCenaHD`), atrás do texto; sem a camada, ele roda aqui mesmo, na resolução do jogo (§8.3). Esta cena
 * fica com o relógio da ABERTURA (§6): alguns segundos só de cenário; o letreiro de neon entra pelo alto freando nos
 * retrofoguetes e firma; a lista desce em formação; o neon acende letra por letra; por último, os olhos do W. Tudo é
 * função do relógio (`src/menu/abertura.ts`): a sonda o para em qualquer instante (`irPara`).
 *
 * Qualquer tecla antes de a lista pousar pula para o menu pousado; 1/2/3 começam direto; o movimento reduzido abre pousado.
 *
 * O AMANHECER (13/11, bloco I etapa 3 — spec `2026-11-13-bloco-i-tela-final-amanhecer-design.md`): quem zera a campanha
 * ganha outro cenário, a colônia ao amanhecer com o Leviatã caído (`CenarioAmanhecer`), e o letreiro avariado. E a
 * cutscene final abre esta cena com um `resultado`: é a TELA FINAL, em dois tempos — o 1º, o resultado da campanha
 * sobre o amanhecer (o título, os pontos, a medalha, o recorde, o crédito), com a abertura parada; na tecla, o 2º: o
 * resultado sai, o letreiro chega e o menu é o de sempre, sem corte.
 */
export class MenuScene extends Phaser.Scene {
  /** Público: a sonda lê. A lista pousou (ou a abertura foi pulada): o menu aceita teclas. */
  settled = false;
  /** Público: a sonda lê o cursor. */
  /** The cursor's PLACE in the list (`mostrados[cursorMenu]` is the item). Public: the probes read it. */
  cursorMenu: number = ITEM.comecar;
  /** The ITEM the cursor opens on (`data.cursor`: the Archive's way back, the settings' reload); null = the first line. */
  private cursorItem: number | null = null;
  /** THE CONTINUE (06/12, spec 2026-12-06-checkpoint-continuar §3): the save of the stage reached, or null. */
  private salvo: Salvo | null = null;
  /** A condução da linha do menu, lembrada entre sessões. Pública: a sonda lê. */
  conducao: HandlingMode = 'diegetico';
  /** O relógio da abertura e o que o cenário lê (o véu, a janela quieta da tempestade). Público: a sonda lê. */
  readonly estado: EstadoMenu = { tAbertura: 0, pulou: false, reduzido: false, pronto: false, congelado: false };
  /** Sem a camada HD, o cenário mora aqui. Público: a sonda lê. */
  cenario: CenarioDoMenu | null = null;
  /** Qual cenário este menu abriu. Público: a sonda lê. */
  qual: QualMenu = 'noite';
  /** O 1º tempo (o resultado da campanha) está na tela: a abertura espera a tecla. Público: a sonda lê. */
  emResultado = false;
  /** O relógio do 1º tempo (s). Público: a sonda lê. */
  tResultado = 0;
  /** Público: a sonda conta as partículas. */
  jatos: Jatos | null = null;
  private atm: Atmosfera | null = null;
  private tCena = 0;
  private tCursor = 0;
  private direto = false;
  /** O resultado que a cutscene final entrega (`ensaio`: o atalho de dev, que não grava nada). */
  private resultado: { score: number; handling: HandlingMode; ensaio?: boolean } | null = null;
  /** Quando a tecla tirou o resultado (relógio do 1º tempo); < 0: ainda não. */
  private tSaiResultado = -1;
  private painel: PainelResultado | null = null;
  /** the result's sounds (sheet 6): the counter loop while the points count, and whether this one is a new record */
  private somConta: Laco | null = null;
  private recordeNovo = false;
  /** O texto mora na camada HD (a irmã)? Então as posições caem no pixel da tela (1/s). */
  private naCamada = false;
  private itens: Phaser.GameObjects.Text[] = [];
  private coresItens: number[] = [];
  /** O ITEM de cada linha da lista (sem a camada HD o Arquivo sai e CONFIGURAÇÕES sobe uma linha). */
  private mostrados: number[] = [];
  /** A altura de cada linha: as últimas de `ABERTURA.layout.lista` (a lista cresce para cima). */
  private ysLista: number[] = [];
  private sub: Phaser.GameObjects.Text | null = null;
  private desc: Phaser.GameObjects.Text | null = null;
  /** A 2ª linha das teclas de dev (só em dev): mostra a pintura da nave que [H] troca. */
  private devLinha2: Phaser.GameObjects.Text | null = null;
  private titulo: TituloMenu | null = null;
  private readonly aoEscala = (s: number): void => this.titulo?.trocarEscala(s);

  constructor() {
    super('Menu');
  }

  init(data: { cursor?: number; direto?: boolean; resultado?: { score: number; handling: HandlingMode; ensaio?: boolean } } = {}): void {
    this.cursorItem = data.cursor ?? null;
    this.direto = data.direto === true;
    this.resultado = data.resultado ?? null;
    // ⚠️ THE PAYLOAD IS ONE-SHOT (06/12, his playtest: after beating the game, every death led back to the credits). Phaser's
    // `scene.start('Menu')` WITHOUT data hands the scene its LAST data again (`Systems.start` only overwrites `settings.data`
    // when it gets some, 3.90) — and nine places come back here without data (the loss window, the pause, the interludes…).
    // So the end's `resultado` (and a `direto`/`cursor`) is read once and forgotten.
    this.sys.settings.data = {};
  }

  create(): void {
    // DEV (spec 2026-12-01-draft-de-dev §2.1): the menu opened — whatever comes next is a run of its own
    if (import.meta.env.DEV) esquecerAtalho(this.registry);
    Som.trocarDeCena(lugarDaCena(this.scene.key));
    // Cada partida nova sorteia as variantes de arte de novo (como o menu antigo fazia).
    resetVariantCache();
    this.settled = false;
    Object.assign(this.estado, { tAbertura: 0, pulou: false, pronto: false, congelado: false, reduzido: movimentoReduzido() });
    this.emResultado = this.resultado !== null;
    this.tResultado = 0;
    this.tSaiResultado = -1;
    this.painel = null;
    // No resultado o véu abre com o relógio do 1º tempo (a abertura fica parada até a tecla).
    this.estado.tVeu = this.emResultado ? 0 : undefined;
    // O resultado é sempre sobre o amanhecer; fora dele, o menu de quem zerou (ou o forçado: `?menu=`, [T] em dev).
    const guarda = guardaDoNavegador();
    const forcado = menuDaUrl() ?? ((this.registry.get('menuForcado') as QualMenu | undefined) ?? null);
    this.qual = this.emResultado ? 'amanhecer' : menuAtivo(guarda, forcado);
    this.cenario = null;
    this.atm = null;
    this.jatos = null;
    this.titulo = null;
    this.tCena = 0;
    this.tCursor = 0;
    this.itens = [];
    this.coresItens = [];
    this.conducao = lerConducao();
    this.cameras.main.setBackgroundColor('#000000');

    this.montarCenario();
    // the place you hear (sheet 8): the storm coming at night, the wind over the fallen Leviathan at dawn
    tocarFundo(this.qual === 'amanhecer' ? 'amb.amanhecer' : 'amb.menu.noite');
    // his six-minute storm, coming near and going away over the night's bed (18/11)
    if (this.qual !== 'amanhecer') Som.fluxo('amb.menu.tempestade');
    this.montarTexto();
    if (this.resultado) this.montarResultado(guarda);
    // A faixa atravessa a transição de cena sem corte (Music.play não reinicia se já toca). 19/11: a faixa é a do MENU —
    // a orquestra na noite, o tema final dele no amanhecer (que chega da cutscene final já tocando).
    Music.play(this, trilhaDoMenu(this.qual));
    this.bindKeys();
    // the three device symbols in the top left corner (14/11, block M2): lit = connected. Not over the result of the
    // campaign (its title lives in that corner): they come when the result leaves.
    if (!this.emResultado) montarIndicadores(this, 5, 4);
    if (!this.emResultado && (this.direto || this.estado.reduzido)) this.pular();

    const hd = jogoHD();
    hd?.events.on(EVENTO_ESCALA, this.aoEscala);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      hd?.events.off(EVENTO_ESCALA, this.aoEscala);
      removerCenaHD(CHAVE_MENU_HD);
      this.titulo?.destruir();
      this.jatos?.destruir();
      this.painel?.destruir();
    });
  }

  // ─── O cenário e o texto ────────────────────────────────────────────────────

  private montarCenario(): void {
    if (cenaDeFundoHD(CHAVE_MENU_HD, MenuCenaHD, { estado: this.estado, qual: this.qual })) return;
    // Sem a camada HD: o cenário na resolução do jogo, aqui mesmo (§8.3).
    const amanhecer = this.qual === 'amanhecer';
    if (amanhecer) carregarAmanhecer(this.load, 'menuAmK1', 'sprites/menu-amanhecer/k1');
    else carregarCamadasMenu(this.load, 'menuK1', 'sprites/menu/k1');
    this.load.once(Phaser.Loader.Events.COMPLETE, () => {
      // ⚠️ Só desiste se a cena já SAIU. Com as camadas já carregadas (a volta ao menu, o resultado) a fila do `load`
      // está vazia e o COMPLETE dispara aqui dentro do `create`, com a cena ainda em CREATING: `isActive()` é falso, e
      // o menu ficava preso sem cenário e sem `pronto` (achado em 13/11 pela `_conferir-amanhecer.mjs`, sem a camada HD).
      if (this.sys.settings.status >= Phaser.Scenes.SHUTDOWN) return;
      this.cenario = amanhecer
        ? CenarioAmanhecer.criar(this, 1, 'menuAmK1', this.estado, 18)
        : Cenario.criar(this, 1, 'menuK1', this.estado, 18);
      if (this.cenario) {
        // O texto, o título e os jatos ficam em 19+: fora do tratamento.
        this.atm = new Atmosfera(this, { limiteLimpo: 19, profundidadePoeira: 1.5 });
        this.atm.perfil(amanhecer ? PERFIS.menuAmanhecer : PERFIS.menu);
      }
      this.estado.pronto = true;
    });
    this.load.start();
  }

  private montarTexto(): void {
    const L = ABERTURA.layout;
    this.sub = this.t(L.x, -40, SUBTITULO, 8, CORES_TEXTO.subApagado).setAlpha(0);
    // O ARQUIVO desenha os ícones na camada HD: sem ela, ele sai da lista (as outras linhas ficam).
    // CONTINUAR (06/12) leads the list when there is a save — the four of always keep their places under it
    this.salvo = this.emResultado ? null : lerSalvo(guardaDoNavegador());
    this.mostrados = [...(this.salvo ? [ITEM.continuar] : []), ITEM.comecar, ITEM.conducao, ITEM.arquivo, ITEM.config].filter((it) => it !== ITEM.arquivo || !!jogoHD());
    const n = this.mostrados.length;
    this.ysLista = L.lista.slice(L.lista.length - n);
    // the cursor opens on the item asked for, or on the first line (CONTINUAR, when there is one)
    this.cursorMenu = Math.max(0, this.mostrados.indexOf(this.cursorItem ?? this.mostrados[0]));
    for (let i = 0; i < n; i++) {
      this.itens.push(this.t(L.x, this.ysLista[i] - 40, this.nomeDoItem(this.mostrados[i]), 8, CORES_TEXTO.item).setAlpha(0));
      this.coresItens.push(CORES_TEXTO.item);
    }
    this.desc = this.t(L.x, L.desc, ' ', 7, CONDUCOES[0].cor).setAlpha(0);
    if (import.meta.env.DEV) {
      this.t(GAME_WIDTH / 2, 8, '[B] chefão 1  [C] capitânia  [N] serpente  [V] f2  [M] f3', 7, CORES_TEXTO.dev);
      this.devLinha2 = this.t(GAME_WIDTH / 2, 16, this.textoDevLinha2(), 7, CORES_TEXTO.dev);
    }
    const irma = irmaDe(this);
    this.naCamada = irma !== null;
    // O letreiro do amanhecer é o mesmo, AVARIADO: uma letra falha, como neon velho (`letraFalha`).
    this.titulo = criarTitulo(this, irma, escalaHD(), this.qual === 'amanhecer');
    this.jatos = new Jatos(irma ?? this, 19, JATOS.max);
  }

  // ─── A abertura ─────────────────────────────────────────────────────────────

  /** Vai direto ao menu pousado (uma tecla, a volta do Arquivo, o movimento reduzido). O relógio segue (o repouso). */
  private pular(): void {
    if (this.estado.pulou || this.emResultado) return;
    this.estado.pulou = true;
    if (this.estado.tAbertura < T_FIM) this.estado.tAbertura = T_FIM;
    if (!this.settled) {
      this.settled = true;
      this.tCursor = this.estado.tAbertura;
    }
  }

  /** Para a sonda: o relógio da abertura parado no instante `t` (s), já desenhado. */
  irPara(t: number): void {
    this.estado.congelado = true;
    this.estado.pulou = false;
    this.estado.tAbertura = t;
    this.settled = t >= T_LISTA_POUSA;
    this.desenhar(t);
  }

  /** Para a sonda: onde está cada coisa agora. */
  diagnostico(): {
    titulo: { x: number; y: number; acesas: number; olhos: boolean } | null;
    sub: { y: number; alfa: number } | null;
    jatos: number;
    lista: { texto: string; y: number; alfa: number }[];
    desc: { texto: string; alfa: number } | null;
  } {
    return {
      titulo: this.titulo?.estado() ?? null,
      sub: this.sub ? { y: this.sub.y, alfa: this.sub.alpha } : null,
      jatos: this.jatos?.quantos ?? 0,
      lista: this.itens.map((o) => ({ texto: o.text, y: o.y, alfa: +o.alpha.toFixed(3) })),
      desc: this.desc ? { texto: this.desc.text, alfa: this.desc.alpha } : null,
    };
  }

  override update(_time: number, delta: number): void {
    const dt = delta / 1000;
    if (this.cenario) {
      this.tCena += dt;
      this.atm?.update(dt);
      this.cenario.atualizar(this.tCena);
    }
    if (!this.estado.pronto) return;
    if (this.resultado) this.atualizarResultado(dt);
    // No 1º tempo a abertura fica parada em 0: o letreiro ainda está acima da tela e a lista, invisível.
    if (!this.estado.congelado && !this.emResultado) this.estado.tAbertura += dt;
    const t = this.estado.tAbertura;
    if (!this.settled && t >= T_LISTA_POUSA) {
      this.settled = true;
      this.tCursor = t;
    }
    this.desenhar(t);
  }

  private desenhar(t: number): void {
    const s = this.naCamada ? escalaHD() : 1;
    const q = (v: number): number => Math.round(v * s) / s;
    const L = ABERTURA.layout;
    const p = posicaoLetreiro(t - ABERTURA.letreiro.t0);
    const cx = q(p.x);
    const cy = q(p.y);
    this.titulo?.atualizar(t, cx, cy);
    if (this.sub) {
      this.sub.setPosition(cx, q(p.y + L.sub - L.titulo)).setAlpha(1);
      tingirLetras(this.sub, (i) => (subAcesa(i, t) ? CORES_TEXTO.subAceso : CORES_TEXTO.subApagado));
    }
    this.jatos?.desenhar(this.estado.pulou ? [] : particulasDosJatos(t), s);
    this.desenharLista(t, q);
  }

  private desenharLista(t: number, q: (v: number) => number): void {
    const L = ABERTURA.layout;
    const c = CONDUCOES.find((x) => x.id === this.conducao) ?? CONDUCOES[0];
    this.itens.forEach((o, i) => {
      const nome = this.mostrados[i] === ITEM.conducao ? `CONDUÇÃO: ${c.nome}` : this.nomeDoItem(this.mostrados[i]);
      const sel = i === this.cursorMenu;
      const txt = sel ? `> ${nome} <` : nome;
      if (o.text !== txt) o.setText(txt);
      const cor = sel ? CORES_TEXTO.selecionado : CORES_TEXTO.item;
      if (this.coresItens[i] !== cor) {
        o.setColor(Phaser.Display.Color.IntegerToColor(cor).rgba);
        this.coresItens[i] = cor;
      }
      const { dy, alfa } = quedaLista(i, t);
      o.setPosition(L.x, q(this.ysLista[i] + dy));
      o.setAlpha(alfa * alfaItem(sel, t, this.tCursor, this.settled));
    });
    if (this.desc) {
      const mostra = this.settled && this.mostrados[this.cursorMenu] === ITEM.conducao;
      if (mostra && this.desc.text !== c.desc) {
        this.desc.setText(c.desc);
        this.desc.setColor(Phaser.Display.Color.IntegerToColor(c.cor).rgba);
      }
      this.desc.setAlpha(mostra ? 1 : 0);
    }
  }

  // ─── O resultado do fim da campanha (o 1º tempo) ────────────────────────────

  /**
   * O RESULTADO sobre o amanhecer (spec da etapa 3 §4): o título no céu escuro de cima à esquerda, os pontos com a
   * medalha e o recorde abaixo dele, o crédito e a tecla no primeiro plano escuro de baixo — nada sobre a carcaça. As
   * três vozes: o título e os rótulos na do JOGO, os números na da NAVE, o crédito na do PILOTO. Grava a vitória (a
   * marca `zerou`) e o recorde, a menos que seja o ensaio de dev.
   */
  private montarResultado(guarda: Guarda): void {
    const r = this.resultado!;
    const semGravar: Guarda = { getItem: (k) => guarda.getItem(k), setItem: () => {} };
    const placar = registrarRecorde(r.ensaio ? semGravar : guarda, r.handling, r.score, false);
    if (!r.ensaio) marcarZerou(guarda);
    this.recordeNovo = placar.novo;
    this.painel = montarPainelResultado(this, { score: r.score, recorde: placar.recorde, novo: placar.novo, medalha: medalhaDe(r.score) });
  }

  /** A tecla no 1º tempo: se tudo já entrou, o resultado começa a sair e a abertura parte de pouco antes do letreiro. */
  private sairDoResultado(): void {
    if (!this.emResultado || !this.estado.pronto || !resultadoPronto(this.tResultado, this.estado.reduzido)) return;
    this.emResultado = false;
    montarIndicadores(this, 5, 4);
    this.tSaiResultado = this.tResultado;
    this.estado.tAbertura = T0_SEGUNDO_TEMPO;
    // O movimento reduzido não vê a chegada: o menu abre pousado.
    if (this.estado.reduzido) this.pular();
  }

  /** O relógio do 1º tempo, o véu e os textos do resultado (que somem na tecla e são destruídos depois). */
  private atualizarResultado(dt: number): void {
    const antes = this.tResultado;
    if (!this.estado.congelado) this.tResultado += dt;
    // the counter, the medal, the record (sheet 6) — the pure timing in `sonsDoResultado`
    if (this.painel) {
      for (const s of sonsDoResultado(antes, this.tResultado, this.recordeNovo, this.estado.reduzido)) {
        if (s === 'contaLiga') this.somConta ??= Som.laco('resultado.conta');
        else if (s === 'contaDesliga') {
          this.somConta?.parar(120);
          this.somConta = null;
        } else Som.tocar(s === 'medalha' ? 'resultado.medalha' : 'resultado.recorde');
      }
    }
    this.estado.tVeu = this.tResultado;
    if (!this.painel) return;
    this.painel.atualizar(this.tResultado, this.tSaiResultado, this.estado.reduzido);
    if (resultadoSaiu(this.tResultado, this.tSaiResultado)) {
      this.painel.destruir();
      this.painel = null;
    }
  }

  /** Para a sonda: o 1º tempo parado no instante `t` (s), já desenhado. */
  irParaResultado(t: number): void {
    this.estado.congelado = true;
    this.tResultado = t;
    this.atualizarResultado(0);
  }

  /** Para a sonda: o que do resultado está na tela. */
  diagnosticoResultado(): { parte: ParteResultado; texto: string; alfa: number }[] {
    return this.painel?.diagnostico() ?? [];
  }

  // ─── Teclas ─────────────────────────────────────────────────────────────────

  private bindKeys(): void {
    const kb = this.input.keyboard!;
    // Antes de a lista pousar, qualquer tecla só PULA a abertura. O Phaser emite `keydown-X` ANTES de `keydown`:
    // os handlers da lista se guardam com `settled` (e não agem), e este pula. Os atalhos 1/2/3 e os de dev começam
    // direto, como sempre (as sondas contam com isso).
    kb.on('keydown', (ev: KeyboardEvent) => {
      // No resultado, a tecla só vale depois de tudo entrar, e só um toque NOVO (quem zera segurando o tiro manda
      // a repetição do sistema): ela tira o resultado e solta a abertura.
      if (this.emResultado) {
        if (!ev.repeat) this.sairDoResultado();
        return;
      }
      if (!this.settled) this.pular();
    });
    // ⚠️ UM EVENTO, UMA VEZ (a lição da mesa, 03/10): o Phaser reprocessa a fila de teclas a cada evento novo, e o ↓
    // andava duas casas.
    const vistos = new WeakSet<KeyboardEvent>();
    const umaVez = (f: () => void) => (ev: KeyboardEvent): void => {
      if (vistos.has(ev)) return;
      vistos.add(ev);
      f();
    };
    for (const k of ['UP', 'W']) kb.on(`keydown-${k}`, umaVez(() => this.mover(-1)));
    for (const k of ['DOWN', 'S']) kb.on(`keydown-${k}`, umaVez(() => this.mover(1)));
    for (const k of ['LEFT', 'A']) kb.on(`keydown-${k}`, umaVez(() => this.trocar(-1)));
    for (const k of ['RIGHT', 'D']) kb.on(`keydown-${k}`, umaVez(() => this.trocar(1)));
    for (const k of ['ENTER', 'SPACE']) kb.on(`keydown-${k}`, umaVez(() => this.confirmar()));
    // THE CONTROLLER (14/11, block M2): the same callbacks. Before the list lands, any button only skips the opening;
    // on the result, the confirm button takes it away (as the key does).
    const botao = (f: () => void) => (): void => {
      if (this.emResultado) this.sairDoResultado();
      else if (!this.settled) this.pular();
      else f();
    };
    controleNoMenu(this, {
      cima: botao(() => this.mover(-1)),
      baixo: botao(() => this.mover(1)),
      esquerda: botao(() => this.trocar(-1)),
      direita: botao(() => this.trocar(1)),
      ok: botao(() => this.confirmar()),
      start: botao(() => this.confirmar()),
    });
    // (06/12: the 2 started the flap-the-whole-game mode, which left the game; 1 and 3 keep their places)
    kb.on('keydown-ONE', () => this.start('diegetico'));
    kb.on('keydown-THREE', () => this.start('free'));

    if (import.meta.env.DEV) {
      // THE DEV DRAFT (spec 2026-12-01-draft-de-dev): every stage key zeroes the hand and opens the tables of that point
      // of the campaign first (off under a robot: `draftLigado`)
      const atalho = (alvo: AlvoDraft, dados: Record<string, unknown>): void =>
        comDraft(this, alvo, (devMao) => this.scene.start('Game', { ...dados, devMao }));
      kb.on('keydown-B', () => atalho({ stage: 1, practice: true }, { handling: 'diegetico', practice: true }));
      // O SANDBOX de dev (`src/sandbox/`): monte a build, os inimigos e o fundo, e jogue.
      kb.on('keydown-X', () => this.game.events.emit('sandbox:montagem'));
      kb.on('keydown-V', () => atalho({ stage: 2, practice: false }, { stage: 2, handling: 'diegetico' }));
      kb.on('keydown-C', () => atalho({ stage: 2, practice: true }, { stage: 2, handling: 'diegetico', practice: true }));
      kb.on('keydown-M', () => atalho({ stage: 3, practice: false }, { stage: 3, handling: 'diegetico' }));
      kb.on('keydown-N', () => atalho({ stage: 3, practice: true }, { stage: 3, handling: 'diegetico', practice: true }));
      kb.on('keydown-I', () => this.scene.start('Interlude', { score: 4820, handling: 'diegetico' }));
      kb.on('keydown-O', () => this.scene.start('Interlude2', { score: 9140, handling: 'diegetico', ship: 'humana', stage: 3 }));
      kb.on('keydown-L', () => atalho({ stage: 4, practice: false }, { stage: 4, handling: 'diegetico', ship: 'humana' }));
      kb.on('keydown-K', () => atalho({ stage: 4, practice: true }, { stage: 4, handling: 'diegetico', practice: true }));
      kb.on('keydown-P', () => this.scene.start('Interlude3', { score: 15200, handling: 'diegetico', ship: 'humana', stage: 4 }));
      kb.on('keydown-F', () =>
        this.scene.start('Interlude4', {
          score: 21000, handling: 'diegetico', ship: 'humana', stage: null, stageDone: 4, practice: false, baseScore: 15200,
        }),
      );
      // A NAVE da humana (25/10): até a cena do hangar dele existir, [H] passa pelas escolhas do hangar (modelo e
      // pintura) para a próxima jogada.
      // O AMANHECER em dev: [R] ensaia o resultado do fim da campanha (não grava nada); [T] troca o menu (a noite ↔ o
      // amanhecer) só nesta sessão.
      kb.on('keydown-R', () => this.scene.start('Menu', { resultado: { score: 21000, handling: this.conducao, ensaio: true } }));
      kb.on('keydown-T', () => {
        this.registry.set('menuForcado', this.qual === 'amanhecer' ? 'noite' : 'amanhecer');
        this.scene.start('Menu', { direto: true });
      });
      kb.on('keydown-H', () => {
        const agora = nomeDaEscolha(naveEscolhida(this.registry));
        const i = ESCOLHAS.findIndex((e) => nomeDaEscolha(e) === agora);
        escolherNave(this.registry, ESCOLHAS[(i + 1) % ESCOLHAS.length]);
        this.devLinha2?.setText(this.textoDevLinha2());
      });
    }
  }

  private textoDevLinha2(): string {
    return `[I][O][P][F] cutscenes  [L] f4  [K] núcleo  [R] resultado  [T] menu  [H] nave ${nomeDaEscolha(naveEscolhida(this.registry))}`;
  }

  private mover(d: number): void {
    if (!this.settled || this.itens.length < 2) return;
    this.cursorMenu = Phaser.Math.Wrap(this.cursorMenu + d, 0, this.itens.length);
    Som.tocar('ui.mover');
    this.tCursor = this.estado.tAbertura;
  }

  /** ←→ (e Enter) na linha da condução trocam o valor, e ele fica lembrado. */
  private trocar(d: number): void {
    if (!this.settled || this.mostrados[this.cursorMenu] !== ITEM.conducao) return;
    const i = CONDUCOES.findIndex((c) => c.id === this.conducao);
    this.conducao = CONDUCOES[Phaser.Math.Wrap(i + d, 0, CONDUCOES.length)].id;
    salvarConducao(this.conducao);
    Som.tocar('ui.ajustar');
  }

  private confirmar(): void {
    if (!this.settled) return;
    // COMEÇAR passa pelo HANGAR (25/10): o jogador escolhe a nave antes da F1. Os atalhos 1/2/3 seguem direto.
    const item = this.mostrados[this.cursorMenu];
    // COMEÇAR has its own, heavier sound; the others the shared confirm (the condução line: its ←→ "adjust")
    if (item !== ITEM.conducao) Som.tocar(item === ITEM.comecar || item === ITEM.continuar ? 'ui.comecar' : 'ui.confirmar');
    if (item === ITEM.continuar) this.continuar();
    else if (item === ITEM.comecar) {
      // a new run: its attempts start at zero (06/12, `campanha.ts`); the old save stays until this run reaches the F2
      novaJogada(this.registry);
      this.scene.start('Hangar', { handling: this.conducao });
    }
    else if (item === ITEM.conducao) this.trocar(1);
    else if (item === ITEM.arquivo) this.scene.start('Arquivo');
    else if (item === ITEM.config) this.abrirConfiguracoes();
  }

  /**
   * CONFIGURAÇÕES (14/11, bloco M1): a janela grande sobre a pintura viva (o menu segue animado; só o teclado dele
   * cala). Ao fechar, se a escolha entre a noite e o amanhecer mudou, o menu reabre no outro, pousado.
   */
  private abrirConfiguracoes(): void {
    abrirPausa(this, {
      tipo: 'menu',
      aoFechar: () => {
        const forcado = menuDaUrl() ?? ((this.registry.get('menuForcado') as QualMenu | undefined) ?? null);
        if (menuAtivo(guardaDoNavegador(), forcado) !== this.qual) this.scene.start('Menu', { direto: true, cursor: this.mostrados[this.cursorMenu] });
      },
    });
  }

  private start(handling: HandlingMode): void {
    if (this.emResultado) return;
    novaJogada(this.registry);
    this.scene.start('Game', { handling });
  }

  /** A list line's name: CONTINUAR carries the saved stage. */
  private nomeDoItem(item: number): string {
    return item === ITEM.continuar ? nomeContinuar(this.salvo?.fase ?? 2) : NOMES_ITENS[item];
  }

  /**
   * THE CONTINUE (06/12, spec 2026-12-06-checkpoint-continuar §3): straight into the saved stage's entry — no hangar (the ship
   * is the run's), the run's handling, its hand, stars and attempts put back where the stage entry reads them.
   */
  private continuar(): void {
    const s = this.salvo;
    if (!s) return;
    reporSalvo(this.registry, s);
    const handling = (CONDUCOES.some((c) => c.id === s.conducao) ? s.conducao : 'diegetico') as HandlingMode;
    this.scene.start('Game', { stage: s.fase, handling, ship: s.nave, score: s.pontos });
  }

  private t(x: number, y: number, value: string, size: number, color: number): Phaser.GameObjects.Text {
    return pixelText(this, x, y, value, { size, color }).setDepth(20);
  }
}
