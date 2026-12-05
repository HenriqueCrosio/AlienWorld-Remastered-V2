import type { EnemyKind } from './EnemySystem';
import type { PropKind } from './TerrainSystem';
import type { HazardKind } from './DebrisSystem';
import type { Track } from '../som/trilha';

export type StageEvent =
  | { t: number; type: 'wave'; kind: EnemyKind; count: number; spacing: number; y: number }
  /**
   * THE DRONE CLOUD (28/11, rebalancing stage 3 — `src/systems/enxame.ts`): `count` drones scattered between heights
   * `y0` and `y1` over `dur` seconds. His shape (the cloud), his rule for where it goes: *"em partes da fase que não
   * fiquem sobrecarregados de outros inimigos"*. `y0`/`y1` default to the open sky (22–186); the F4 passes the band
   * its corridor always keeps open.
   */
  | { t: number; type: 'enxame'; count: number; dur: number; y0?: number; y1?: number }
  /** THE FAST PACK (04/12, `data/numerosInvestida.ts`): an arrowhead of `count` drones thrown at where the ship is, at 2.5× the drone's speed. `y0`/`y1`: the heights it may come from. */
  | { t: number; type: 'investida'; count: number; y0?: number; y1?: number }
  /** Relevo ANCORADO no chão. Só faz sentido com gravidade (Fase 1). */
  // `'vago'`: a slot of the draw that plants NOTHING (bare hull). See the F3's Act 2.
  | { t: number; type: 'terrain'; rate: number; mix: (PropKind | 'vago')[] }
  /** Destroços FLUTUANDO. O equivalente do relevo no vácuo (Fase 2). */
  | { t: number; type: 'hazard'; rate: number; mix: HazardKind[] }
  | { t: number; type: 'banner'; text: string }
  /**
   * Densidade da NEBULOSA (Fase 3): 1 = dentro da nuvem, 0 = fora. A transição para 0 é a
   * virada do Ato 1 para o Ato 2 — a nuvem rareia e o CASCO do Leviatã aparece por baixo
   * (as duas coisas são o mesmo fade, ver Parallax.setNebulaDensity).
   */
  | { t: number; type: 'nebula'; density: number }
  /** O REGIME DO CÉU DO CASCO (08/11, spec 2026-11-08-cenario-casco-arena §6): a arena, mais limpa, entra no silêncio
   *  antes da Serpente. Só visual; sem a chave `?cenario=novo` não faz nada. */
  | { t: number; type: 'ceu'; regime: 'arena' }
  /**
   * O MINI-CHEFÃO de uma fase, roteirizado — um por fase.
   *
   * `kind` ausente é a ARANHA (Fase 3): o `STAGE_3` não muda uma linha. `golfinho` é o da câmara B
   * da Fase 4 (spec 2026-09-11), e ele traz a ARENA: `seguraEm` é o `t` que o relógio da fase não
   * passa enquanto ele viver. (30/11: a aranha também — spec 2026-11-30-aranha-arena §2.1.)
   *
   * ⚠️ O TETO É DO ROTEIRO, NÃO DA ENTIDADE, e é "não passa de", não "para quando o duelo começa".
   * O X do golfinho não tem duração exata — cada cambalhota o freia — e, se a pausa esperasse o
   * estado de duelo, um X mais longo deixaria os eventos seguintes nascerem DENTRO da arena.
   */
  | { t: number; type: 'miniboss'; kind?: 'aranha' | 'golfinho'; seguraEm?: number }
  /**
   * O RABO DO LEVIATÃ atravessando a tela (Fase 3): a nadadeira traseira entra pela DIREITA,
   * bate uma vez com tudo — o nado espacial dele — e sai pela esquerda. É a TRANSIÇÃO do Ato 1
   * para o Ato 2, e ela conta uma coisa que nenhum banner contava: a perseguição acabou, o
   * jogador ALCANÇOU o Leviatã por trás. O casco que vira chão logo depois é a mesma criatura,
   * vista de perto demais.
   *
   * ⚠️ SEM HITBOX. É cenário roteirizado, não inimigo — nada de onda, dano ou colisão muda.
   */
  | { t: number; type: 'rabo' }
  /**
   * CORREDOR de precisão (Fase 4): pares chão+TETO com VÃO GARANTIDO de `gap` px, em altura
   * sorteada. É o cano do flappy virando terreno — o DNA do v2 — mas SEM flap: no voo livre o
   * desafio é posição, não ritmo. O par é atômico de propósito: duas alturas independentes
   * podem somar uma parede impassável, e corredor impassável não é difícil, é roubado.
   */
  | { t: number; type: 'corredor'; rate: number; gap: number }
  /**
   * A ESPESSURA DA FAIXA da moldura (Fase 4), em px — do `GROUND_Y` para cima no chão e do
   * `TETO_Y` para baixo no teto, as mesmas âncoras que o `TerrainSystem` já usa.
   *
   * ⚠️ É UM EVENTO SEPARADO DO `corredor`, DE PROPÓSITO. O `gap` manda na COLISÃO; a espessura
   * manda no DESENHO — é a separação que protege a fase de virar um conserto de colisão. E, na
   * prática: a batida do duto (t=68) não tem evento `corredor` nenhum.
   *
   * A fase inteira vira uma frase: **a fase é emoldurada, o duto fecha, e o núcleo reabre.**
   *
   * ⚠️ A CURVA NÃO SOBE MAIS MONOTONICAMENTE, e isso foi uma decisão, não um descuido. Até o teste
   * jogado de 10/09 ela subia em seis degraus do começo ao fim; o Henrique jogou e pediu borda de
   * MARGEM na fase inteira, fechando só no duto e **abrindo no chefão** — *"isso dá o desafio
   * extra de desviar e conseguir sair do duto com vida"*. Quem quiser voltar a exigir monotonia
   * numa sonda vai reprovar o desenho aprovado.
   *
   * `letal` é a parede COBRANDO o encosto, e só o duto pede isso. ⚠️ Ela NÃO é deduzida da
   * espessura: um roteiro futuro que pedisse 54px por outro motivo ganharia parede assassina sem
   * ninguém ter escrito isso. Quem manda é esta linha. Ver `Moldura.morde`.
   *
   * ⚠️ Os números são CHUTE CALIBRADO até o playtest, com a mesma etiqueta dos vãos e dos HP das
   * portas.
   */
  | { t: number; type: 'moldura'; espessura: number; duto?: boolean }
  /**
   * UMA PORTA do duto (Fase 4): a comporta que TAPA O VÃO INTEIRO e só deixa passar quem a
   * destrói. Ela é o que faz o duto ser um lugar em vez de uma passagem estreita — o veredicto
   * do teste jogado de 10/09.
   *
   * ⚠️ É UM EVENTO PONTUAL, não uma taxa. `corredor` e `hazard` cravam um RITMO que persiste; a
   * porta é um instante, como o `miniboss` e o `rabo`. Três portas roteirizadas uma a uma valem
   * mais que um `rate`: elas têm HP crescente, e é essa progressão que dá começo, meio e fim ao
   * duto.
   *
   * ⚠️ O `hp` VIVE AQUI, e não na tabela de props. Ele sobrepõe o `PropDef` porta a porta (6, 8,
   * 10 — os números da spec de 06/09, chute calibrado até o playtest): a conta é que a porta
   * chega em quem voa em ~3,5s e a PULSE, o pior caso, entrega 7 de dano/s.
   */
  | { t: number; type: 'porta'; hp: number }
  /**
   * O ESFÍNCTER da soleira (F4, M4): a garganta que segura a entrada do núcleo.
   *
   * ⚠️ SEM `hp`, ao contrário da porta — e a ausência é a regra da peça. Ela não cai na bala:
   * cai na ignição do gás (ver `src/entities/esfincter.ts`).
   */
  | { t: number; type: 'garganta' }
  /**
   * TROCA O CENÁRIO PINTADO (Fase 4). A fase é uma jornada anatômica — o hangar engolido, a
   * caixa torácica, o duto e a câmara do núcleo — e cada câmara tem a pintura dela.
   *
   * ⚠️ É O ROTEIRO QUE MANDA, não o `Parallax`: a forma da fase mora toda num lugar só. Um
   * relógio interno no fundo derivaria do roteiro na primeira vez que alguém mexesse nos
   * tempos, e a troca cairia no meio de uma onda em vez de no respiro.
   */
  /**
   * Troca a pintura da câmara (Fase 4). `fadeMs` ajusta o mergulho no escuro do `setPintura`
   * (600 por omissão).
   *
   * ⚠️ `faixa` É A BORDA DA MOLDURA, E ELA VIAJA NESTE EVENTO DE PROPÓSITO. A borda e a pintura
   * são o MESMO lugar visto de dois ângulos, então separá-las num evento `faixa` próprio criaria
   * a chance de as duas discordarem — a garganta emoldurada pela doca. Um evento, uma câmara.
   * É a BASE (`f4FaixaA`), nunca a chave final: cada segmento sorteia a irmã dele.
   *
   * ⚠️ A CÂMARA A NÃO TEM EVENTO porque é onde a fase começa — `Moldura.FAIXA_INICIAL` já nasce
   * com ela. Quem escrever um `cenario` novo antes de t=38,8 tem de lembrar da borda junto.
   *
   * ⚠️ `soFundo` É A CÂMARA DO CHEFÃO: a partir dela, a tela é SÓ a pintura e a borda — todas as
   * camadas de peças de cenário apagam no mergulho no escuro. A regra é dele, de 14/09, e vale
   * para toda luta de chefão: *"todas as fases de BOSS ficam apenas com o fundo e, no caso da
   * fase 4, a borda"*. Ver `Parallax.limpaCenario`.
   */
  | {
      t: number;
      type: 'cenario';
      key: string;
      fadeMs?: number;
      faixa?: string;
      soFundo?: boolean;
      /**
       * A PEÇA PLANTADA NA EMENDA entre a borda anterior e a desta câmara — o `PropKind` de uma mesa,
       * cuja arte vira o pilar da junta (ver `Moldura.JUNTA_ESCALA`). A da câmara para onde se ENTRA:
       * é ela que o jogador está chegando para ver.
       */
      junta?: string;
      /**
       * O pilar da junta leva a TREPADEIRA — o tecido do esfíncter crescido sobre a ponta dele. Só a
       * soleira do núcleo. Ver `Moldura.TREPADEIRA_SUP`.
       */
      juntaVestida?: boolean;
      /**
       * COMO A PINTURA ENTRA. Ausente: o mergulho no escuro do `setPintura`. `'emenda'`: a câmara nova
       * se revela atrás do pilar da junta, andando com ele — ver `Parallax.setPinturaPelaEmenda`. Só
       * faz sentido com `faixa` (é a troca de borda que cria a emenda).
       */
      entrada?: 'emenda';
    }
  /**
   * A ÁGUA DA CÂMARA B (Fase 4) — enche ou drena.
   *
   * ⚠️ ELE EXISTE PORQUE O ENCHIMENTO PRECISOU SAIR DE CIMA DO GOLFINHO. Até o teste jogado de
   * 12/09 quem enchia era o nascimento do bicho, e os dois eventos disputavam os mesmos segundos:
   * *"o efeito de encher a tela de água casa/atrapalha com a chegada (aviso) do golfinho"*. Com o
   * enchimento no ROTEIRO, ele começa em t=36 e termina antes de o bicho existir — que é a receita
   * dele: *"enchendo até ficar completamente cheio na hora do golfinho, mesmo que comece a encher
   * antes do encontro"*.
   *
   * ⚠️ A DRENAGEM CONTINUA SENDO DA MORTE DO GOLFINHO, não do roteiro: ela tem de esperar o duelo,
   * que dura o que o jogador levar.
   */
  | { t: number; type: 'agua'; acao: 'encher' }
  /**
   * A CAVERNA (Fase 1, 21/10 — a ideia dele, spec `2026-10-21-f1-caverna-design.md`): a rocha passa na frente da nave
   * e o salão aparece atrás dela; a rocha da saída devolve o lado de fora. Quem anda é o `Parallax` (`iniciarCaverna`).
   * ⚠️ O roteiro inteiro depois dela foi EMPURRADO `CAVERNA_F1.empurra` s — ela soma tempo, não ocupa um trecho.
   */
  | { t: number; type: 'caverna' }
  /**
   * A ROAR FROM DEEP INSIDE (block SOUND, sheet 5c, 17/11 — him: *"podem até entrar antes mesmo do encontro, para mostrar
   * que o jogador se aproxima de algo infernal"*): the Predador heard far away on the way to the core — a background
   * sound (the place's own muffle), `forca` growing as the core comes near.
   */
  | { t: number; type: 'urro'; som: string; forca: number }
  | { t: number; type: 'boss' };

/**
 * FASE 1 — A DECOLAGEM. Duração ~91s (era ~75; a CAVERNA de 21/10 somou 16 s aos 40 s).
 *
 * Arco: rasante na superfície da lua (é o Alien World v2) → chefão → e só ENTÃO a
 * atmosfera rompe. A zero-G é a RECOMPENSA por vencer, não um evento no meio.
 * Toda a fase é jogada no FLAP, porque há gravidade — é o berço da condução.
 *
 * RITMO (playtest): a primeira versão era "um passeio no parque". As ondas agora se
 * SOBREPÕEM em vez de se revezarem, o relevo é contínuo, e nunca há tela vazia — exceto
 * o silêncio deliberado antes do boss, que é o telégrafo mais barato que existe.
 */
export const STAGE_1: StageEvent[] = [
  { t: 0.5, type: 'banner', text: 'LUA DE KEPLER · SETOR 7' },
  { t: 1, type: 'terrain', rate: 2.0, mix: ['spire'] },

  // Só picos e drones: o jogador aprende a voar e atirar ao mesmo tempo.
  // ONDAS MAIORES (frente B, 05/10): a F1 não ganha elite (é a fase do flap) — ganha VOLUME de drone e batedor. As
  // canhoneiras seguem 2 (playtest de 14/07). Números para ele calibrar jogando.
  { t: 4, type: 'wave', kind: 'drone', count: 5, spacing: 0.45, y: 70 },
  { t: 8, type: 'wave', kind: 'drone', count: 5, spacing: 0.4, y: 120 },

  // A COLÔNIA aparece: construções, silos, antenas e destroços entram no relevo.
  // A mistura é o que faz a superfície parecer um lugar habitado (e morto), não um corredor.
  { t: 12, type: 'terrain', rate: 1.5, mix: ['spire', 'spire', 'building', 'silo', 'wreck'] },
  { t: 13, type: 'wave', kind: 'batedor', count: 4, spacing: 0.5, y: 90 },
  { t: 17, type: 'wave', kind: 'drone', count: 6, spacing: 0.3, y: 50 },
  { t: 18, type: 'wave', kind: 'batedor', count: 4, spacing: 0.5, y: 130 },
  { t: 21, type: 'wave', kind: 'drone', count: 5, spacing: 0.3, y: 90 },

  // Torres de solo: agora o CHÃO atira em você. UMA torre a cada 4 props — o relevo
  // precisa ser majoritariamente rocha, senão não sobra cobertura para se esconder.
  { t: 23, type: 'banner', text: 'DEFESAS DE SOLO ATIVAS' },
  { t: 24, type: 'terrain', rate: 1.5, mix: ['spire', 'turret', 'building', 'spire', 'radar', 'silo'] },
  { t: 27, type: 'wave', kind: 'batedor', count: 4, spacing: 0.35, y: 70 },
  { t: 31, type: 'wave', kind: 'drone', count: 6, spacing: 0.25, y: 110 },

  // ⚠️ A ROCHA DA CAVERNA PASSA NA FRENTE DE TUDO (~40–44 s e ~54–58 s): nenhum inimigo pode estar na tela quando ela
  // cobre — ficaria escondido, atirando. Por isso a canhoneira (40 px/s, ~10 s na tela) saiu dos 35 para os 31,5 e os
  // batedores dos 39 para os 36, e a última onda do salão sai da tela antes de a rocha da saída chegar (a sonda
  // `_probe-caverna-f1` confere).
  // Canhoneira: o primeiro inimigo aéreo que revida. Junto com torres no chão.
  { t: 31.5, type: 'wave', kind: 'canhoneira', count: 1, spacing: 0, y: 80 },
  { t: 36, type: 'wave', kind: 'batedor', count: 4, spacing: 0.3, y: 60 },
  { t: 37, type: 'wave', kind: 'batedor', count: 4, spacing: 0.3, y: 120 },
  // A CAVERNA chega aos 40 s: o exterior para de plantar aos 37 (o que nasceu antes sai da tela antes de o salão
  // aparecer — senão uma construção do lado de fora apareceria dentro dele).
  { t: 37, type: 'terrain', rate: 0, mix: [] },
  { t: 40, type: 'caverna' },
  // No salão (~44 a ~56 s): só drones, poucos — o flap entre o teto e o chão que mordem já é punitivo (ele, 21/10).
  // (o drone atravessa a tela em ~6,5 s: a última onda tem que nascer até ~49 para sair antes da rocha da saída)
  { t: 44.5, type: 'wave', kind: 'drone', count: 3, spacing: 0.4, y: 100 },
  { t: 46.5, type: 'wave', kind: 'drone', count: 3, spacing: 0.4, y: 120 },
  { t: 48.5, type: 'wave', kind: 'drone', count: 3, spacing: 0.4, y: 95 },

  // ⚠️ DAQUI EM DIANTE TUDO ANDOU +16 s (`CAVERNA_F1.empurra`): a caverna SOMA tempo à fase (ele, 21/10). O exterior
  // volta a plantar quando o lado de fora reaparece à direita da rocha da saída (`test-f1-caverna`).
  // O coração da colônia: a BASE, grande e valiosa (250 pontos), entre torres.
  { t: 57, type: 'terrain', rate: 1.3, mix: ['spire', 'turret', 'base', 'building', 'spire', 'wreck'] },
  { t: 58, type: 'wave', kind: 'drone', count: 6, spacing: 0.25, y: 60 },
  { t: 60, type: 'wave', kind: 'drone', count: 5, spacing: 0.25, y: 140 },

  // PICO DE PRESSÃO: fogo do chão e do ar ao mesmo tempo. O playtest confirmou que é o
  // melhor momento da fase — mantido intacto, só com rocha extra para dar cobertura.
  { t: 63, type: 'banner', text: 'FOGO CRUZADO' },
  { t: 63.5, type: 'terrain', rate: 1.1, mix: ['spire', 'spire', 'turret', 'spire'] },
  // Canhoneiras cortadas de 4 para 2 na fase inteira (playtest): mesmo com telégrafo,
  // várias mirando ao mesmo tempo satura o espaço de fuga. A pressão do fogo cruzado
  // agora vem do VOLUME de batedores/drones, não do tiro mirado.
  { t: 64, type: 'wave', kind: 'canhoneira', count: 1, spacing: 0, y: 60 },
  { t: 66, type: 'wave', kind: 'batedor', count: 5, spacing: 0.3, y: 130 },
  { t: 70, type: 'wave', kind: 'drone', count: 9, spacing: 0.2, y: 90 },
  { t: 73, type: 'wave', kind: 'drone', count: 6, spacing: 0.22, y: 130 },
  { t: 74, type: 'wave', kind: 'batedor', count: 6, spacing: 0.25, y: 70 },

  // Silêncio. O vazio anuncia o boss melhor que qualquer aviso.
  { t: 79, type: 'terrain', rate: 0, mix: [] },
  { t: 81, type: 'banner', text: 'ALERTA · TORRE DE DEFESA' },
  { t: 84, type: 'boss' },
];

/**
 * FASE 2 — FROTA MORTA. Duração ~110s (era ~78s; a frente B, 05/10, somou os dois ELITES → 97; 28/11, +8 s da nuvem
 * grande de drones, antes do pico, e mais +5 s quando ela virou uma SEQUÊNCIA de três nuvens).
 *
 * O vácuo. Sem chão, sem gravidade: a condução é LIVRE, e é a primeira vez que o jogador
 * voa em 8 direções. A Fase 1 acabou de tirar o flap dele — esta fase é onde ele respira.
 *
 * O ARCO RESPIRA (docs/GDD.md §7): a Fase 1 era fechada (chão embaixo). Esta é ABERTA.
 * Por isso a dificuldade NÃO vem de apertar o corredor — vem do VOLUME e de inimigos que
 * perseguem. O espaço é livre; o que o povoa é que mata.
 *
 * O cenário conta a história sozinho: a Lua de Kepler ficando para trás (encolhendo) e o
 * LEVIATÃ crescendo ao fundo. É o que dá sentido a "aproximação" sem uma linha de diálogo.
 *
 * RITMO: asteroides desde o início (o obstáculo que se aprende a ATIRAR, não a desviar) →
 * DRONE DE MINERAÇÃO (13s) → destroços da sua própria frota → minas → kamikazes → cargueiro →
 * SENTINELA ORBITAL (64s) → enxame → Canhoneira-Capitânia.
 */
export const STAGE_2: StageEvent[] = [
  // 04/12 — THE FAST PACKS (him: *"nas partes com um gap de menos inimigos, assim, o jogador sempre vai precisar estar atento"*): in the gaps; never over a piece that is being shown alone.
  { t: 0.5, type: 'banner', text: 'CINTURÃO DE DESTROÇOS · FROTA MORTA' },

  // Só asteroides: no vácuo o obstáculo não é para desviar, é para ABATER. É a diferença
  // com a Fase 1 e o jogador precisa senti-la antes de qualquer inimigo aparecer.
  { t: 1, type: 'hazard', rate: 1.4, mix: ['asteroid'] },
  // 28/11 — A MEDIUM DRONE CLOUD in place of the 4-drone wave (him: *"no intervalo dos 21s até os 76, existem gaps que
  // suportam a nuvem média a grande tranquilo… se quiser, até antes dos 20s"*). It crosses and leaves by ~12 s, before
  // the mining drone is presented ALONE (13).
  // 28/11, later — EVERY CLOUD FULLER (him, after the GIF of two clouds in a row: *"popular mais essas nuvens, assim eles
  // ficam mais juntos e o efeito melhora ainda mais"*): the medium 12 → 16 in 1.5 s, the big 22 → 30 in 2 s, the same
  // 18 px minimum (= the old glued row, 0.25 s × 70). Measured (`scripts/_enxame/_gif-cadeia-nuvens.mjs`): always all
  // born, the step of the frame unchanged (~2–3 ms). 01/12 (him: *"Os drones cabem em todas as fases"*, F2 to F4): every
  // medium cloud of the F2 and the F3 16 → 20 in the same 1.5 s (all born at 18 px, 500/500 — `nuvemDeDrones`).
  { t: 5, type: 'enxame', count: 25, dur: 1.9 },
  // 20/11 — THE SONDA in place of the DART (spec 2026-11-20-bloco-f-sonda): his dark art, 3 per wave (the darts came
  // 4–6), the same close line.
  { t: 9, type: 'wave', kind: 'sonda', count: 3, spacing: 0.4, y: 130 },

  // ─── O DRONE DE MINERAÇÃO ENTRA AQUI, E SOZINHO (frente B, 05/10) ───
  //
  // No campo de asteroides da abertura, que é a casa dele: um asteroide minerável com o drone
  // trabalhando. A primeira vez é sozinha — o jogador tem que ver a broca, ver ele ACORDAR e
  // descobrir que atirar antes resolve. É a lição da mina sensora: apresentar antes de cobrar.
  { t: 13, type: 'banner', text: 'SINAL DE MINERAÇÃO' },
  { t: 13.5, type: 'wave', kind: 'droneMineracao', count: 1, spacing: 0, y: 100 },

  { t: 17.2, type: 'investida', count: 7 },
  // A FROTA MORTA: os destroços são das SUAS naves. Indestrutíveis — massa de metal
  // morto que não se abate, só se contorna. É o cemitério, e ele tem que pesar.
  { t: 19, type: 'banner', text: 'RESTOS DA 3ª FROTA' },
  { t: 20, type: 'hazard', rate: 1.2, mix: ['asteroid', 'asteroid', 'destroco'] },
  // 28/11 — A MEDIUM DRONE CLOUD in place of the 5-drone wave (rebalancing stage 3, sheet `folhas/2026-11-28/enxame/`):
  // measured, at most 2 enemies on screen from 11.5 to 22 s; only the fleet's wrecks (which cannot be shot) come in.
  { t: 21, type: 'enxame', count: 25, dur: 1.9 },
  { t: 24, type: 'wave', kind: 'sonda', count: 3, spacing: 0.32, y: 110 },

  // ─── A MINA SENSORA ENTRA AQUI, E SOZINHA ───
  //
  // É a peça nova da fase, e por isso ela é APRESENTADA antes de ser cobrada: um par de minas
  // num céu limpo, sem onda nenhuma competindo pela atenção. O jogador tem que poder chegar
  // perto, ver a coisa ACORDAR e piscar, e descobrir no susto que a resposta é o gatilho.
  // Ensinar uma mecânica no meio de um enxame não é dificuldade, é sonegação.
  { t: 28, type: 'banner', text: 'CAMPO MINADO · SENSORES ATIVOS' },
  { t: 29, type: 'hazard', rate: 2.0, mix: ['sensor', 'asteroid'] },
  { t: 33, type: 'wave', kind: 'sonda', count: 3, spacing: 0.3, y: 70 },

  // Agora ela é COBRADA: sensor + mina comum + destroço, com pressão aérea por cima. É aqui que
  // a fase deixa de ser "atire no que vem" e passa a exigir que o jogador LIMPE O CAMINHO À
  // FRENTE — que é exatamente o que faltava para ela pesar tanto quanto a Fase 1.
  { t: 36, type: 'hazard', rate: 1.15, mix: ['asteroid', 'sensor', 'mina', 'destroco'] },
  // 28/11 — A MEDIUM DRONE CLOUD in place of the 6-drone wave (his gaps, above): the sensor is now CHARGED, and the
  // cloud is the air pressure on top.
  { t: 37, type: 'enxame', count: 25, dur: 1.9 },

  // KAMIKAZE: acelera na sua direção. O primeiro inimigo que te CAÇA — e a resposta certa
  // é atirar, não desviar. Entra sozinho, para ser lido.
  { t: 40, type: 'banner', text: 'CONTATO · INTERCEPTADORES' },
  { t: 41, type: 'wave', kind: 'kamikaze', count: 3, spacing: 0.8, y: 90 },
  // 28/11 — A BIG DRONE CLOUD in the emptiest gap between 21 and 76 (measured 43–47: one kamikaze left), after the
  // kamikaze was read alone (41) and before the next ones (46) and the charged mining drone (47) come into it.
  // ⚠️ ONE cloud here, not a sequence: a sequence would push the lone sentinel (64) onto the middle card table, which
  // opens at a fixed 70 (`CartasEmJogo.MESA_NO_TEMPO`).
  { t: 44, type: 'enxame', count: 38, dur: 2.5 },
  { t: 45, type: 'hazard', rate: 1.2, mix: ['asteroid', 'destroco', 'sensor', 'mina'] },
  { t: 46, type: 'wave', kind: 'kamikaze', count: 3, spacing: 0.7, y: 60 },
  // O DRONE COBRADO (frente B): minerando no meio dos kamikazes — quem só desvia deixa ele acordar.
  { t: 47, type: 'wave', kind: 'droneMineracao', count: 1, spacing: 0, y: 150 },
  { t: 48, type: 'wave', kind: 'sonda', count: 3, spacing: 0.28, y: 130 },

  { t: 50.4, type: 'investida', count: 7 },
  // O CRUZAMENTO CRUEL: o kamikaze te empurra para trás, a mina sensora pune quem recua sem
  // olhar. Duas peças que, juntas, negam as duas saídas fáceis — e nenhuma delas é nova.
  // É o "fogo cruzado" da Fase 1 traduzido para um espaço sem chão.
  { t: 52, type: 'banner', text: 'CARGUEIRO INIMIGO' },
  { t: 53, type: 'wave', kind: 'cargueiro', count: 1, spacing: 0, y: 80 },
  { t: 56, type: 'wave', kind: 'kamikaze', count: 4, spacing: 0.6, y: 120 },
  { t: 58, type: 'wave', kind: 'sonda', count: 3, spacing: 0.3, y: 55 },

  // ─── 01/12: A NEW MEDIUM DRONE CLOUD, IN A NEW 6 s STRETCH ───
  //
  // Him (01/12): *"depois popule as fases com os drones"* — and on 28/11 *"aumente os momentos de enxames, popule,
  // mesmo que extenda mais o tempo de cada fase"*; chosen from the sheet of spots (the F2's every calm stretch has a
  // reason: the lone presentations, the freighter that spits its own drones). Measured (`ocupacao-depois.json`): 1–3 on
  // screen at 61–62, the freighter's kamikazes and sondas leaving. 6 s INSERTED here, everything below moved +6: the
  // lone sentinel 64 → 70 (the cloud is out by ~69), the middle card table 70 → 76 (`CartasEmJogo.MESA_NO_TEMPO`), the
  // sequence 76 → 82, the peak 89 → 95, the Captain 110 → 116. ⚠️ The times quoted in the comments below are the old
  // ones (−6).
  { t: 62, type: 'enxame', count: 25, dur: 1.9 },

  { t: 66.2, type: 'investida', count: 9 },
  // ─── A SENTINELA ORBITAL ENTRA AQUI, E SOZINHA (frente B, 05/10) ───
  //
  // Depois do cargueiro, num céu limpo de inimigos: ela rola, abre, ergue o escudo e atira. O
  // jogador tem que ver o tiro dele MORRER no escudo e descobrir as duas saídas — flanquear ou
  // esperar ela fechar. A deriva continua, só de rocha: o cinturão não para por ela.
  { t: 69, type: 'hazard', rate: 1.6, mix: ['asteroid'] },
  { t: 69.5, type: 'banner', text: 'SENTINELA ORBITAL' },
  { t: 70, type: 'wave', kind: 'sentinela', count: 1, spacing: 0, y: 108 },

  // ─── 28/11: THE BIG DRONE CLOUD, IN A NEW 8 s STRETCH (rebalancing stage 3) ───
  //
  // His rule: the big swarm goes *"em partes da fase que não fiquem sobrecarregados de outros inimigos, mesmo que
  // tenhamos que aumentar o tempo das fases"*. Measured (`scripts/_enxame/_ocupacao-fases.mjs`), the cleanest gap of the
  // phase is right after the lone sentinel and the card table (70) — only the asteroids of t=63 drift. So 8 s are
  // INSERTED here and everything below moved +8 (the peak 76 → 84, the Captain 97 → 105); the peak's 8-drone wave
  // (82, now 90) left: the cloud is its trade.
  // 28/11, later — A SEQUENCE OF THREE CLOUDS, 1.5 s apart (him, after the GIF: *"deixar esses enxames seguidos, como se
  // fossem nuvens mesmo de drones"*): 30 each, 90 drones in 9 s; +5 s INSERTED, so the peak moved again (84 → 89, the
  // Captain 105 → 110). Measured with the chain hand (fire): 67 of 90 shot down, none touched the ship.
  { t: 82, type: 'enxame', count: 38, dur: 2.5 },
  { t: 85.5, type: 'enxame', count: 38, dur: 2.5 },
  { t: 89, type: 'enxame', count: 38, dur: 2.5 },

  // PICO DE PRESSÃO: o cinturão inteiro em cima do jogador. Sem chão para raspar e sem
  // rocha para se esconder — no vácuo a cobertura é o próprio destroço.
  { t: 95, type: 'banner', text: 'ENXAME' },
  { t: 95.5, type: 'hazard', rate: 0.85, mix: ['asteroid', 'destroco', 'sensor', 'mina'] },
  { t: 96, type: 'wave', kind: 'canhoneira', count: 1, spacing: 0, y: 70 },
  { t: 97, type: 'wave', kind: 'droneMineracao', count: 1, spacing: 0, y: 160 },
  { t: 98, type: 'wave', kind: 'kamikaze', count: 5, spacing: 0.5, y: 100 },
  { t: 103, type: 'wave', kind: 'sonda', count: 3, spacing: 0.25, y: 140 },
  { t: 105, type: 'wave', kind: 'kamikaze', count: 4, spacing: 0.55, y: 80 },
  // A SENTINELA COBRADA no lugar da 2ª canhoneira (frente B §3.4).
  { t: 106, type: 'wave', kind: 'sentinela', count: 1, spacing: 0, y: 120 },

  // Silêncio — o mesmo telégrafo da Fase 1. Funciona; não se conserta o que não quebrou.
  { t: 111, type: 'hazard', rate: 0, mix: [] },
  { t: 113, type: 'banner', text: 'ALERTA · CANHONEIRA-CAPITÂNIA' },
  { t: 116, type: 'boss' },
];

/**
 * FASE 3 — O CASCO. Duração ~110s (era ~88 até 17/10: o rabo andou de 38 para 45, ver o fim do ato 1; 09/11 +2 s da
 * virada; 28/11 +8 s da nuvem grande de drones, antes do pico, e mais +5 s quando ela virou uma SEQUÊNCIA de três). DOIS ATOS
 * (design fechado com o Henrique). Os tempos abaixo já são os novos.
 *
 * ATO 1 (0–49s): DENTRO da nebulosa. O impacto visual que tira o jogo do tom monótono — e a
 * visibilidade reduzida é o tema mecânico: os véus na frente escondem o que vem. O vocabulário
 * é o da Fase 2 (o jogador já sabe ler tudo), com pressão maior e cachos de minas.
 *
 * ~49s: a nave SAI da nuvem (nebula → 0). O fade é a virada de ato: a nebulosa rareia e o que
 * aparece por baixo é o CASCO do Leviatã — o destino da campanha virando CHÃO, o mesmo truque
 * de escala da Aurora e da Doca.
 *
 * ATO 2 (55–95s): o vocabulário da FASE 1 transplantado — torres e radares sobre o casco
 * (TerrainSystem no vácuo: o casco é a superfície). A ARANHA mini-boss abre o ato: um andador
 * finalmente tem chão para andar. Depois dela, 9s de RESPIRO (auditoria: release depois do
 * mini-boss, senão é ruído). O pico final mistura os dois mundos, e o silêncio anuncia a
 * SERPENTE.
 */
export const STAGE_3: StageEvent[] = [
  // 04/12 — THE FAST PACKS: see the F2. None between 42 and the tail (45): the frame has to be empty when it comes.
  { t: 0.5, type: 'banner', text: 'NEBULOSA DE KEPLER · APROXIMAÇÃO FINAL' },
  { t: 0.6, type: 'nebula', density: 1 },

  // Dentro da nuvem: asteroides e drones — o básico da F2, mas com véus na frente.
  { t: 2, type: 'hazard', rate: 1.3, mix: ['asteroid'] },
  // 28/11 — A MEDIUM DRONE CLOUD in place of the 5-drone wave (rebalancing stage 3): measured, empty until 9.5 s; the
  // short sight of the fog makes the swarm come up all at once. 28/11, later: fuller, 16 (see the F2's t=5). 01/12: 20.
  { t: 5, type: 'enxame', count: 25, dur: 1.9 },
  // ─── A ÁGUA-VIVA: a vida da nebulosa, e o único ritmo lento do Ato 1 ───
  //
  // ⚠️ ELAS CAEM EM CIMA DAS ONDAS RÁPIDAS DE PROPÓSITO. Lento e rápido no mesmo quadro é o
  // contraste que justifica ela existir; sozinha numa janela vazia ela vira só um asteroide
  // bonito que brilha.
  //
  // ⚠️ O ÚLTIMO SPAWN TEM QUE LIMPAR A TELA ANTES DO RABO (t=38 até 17/10, hoje t=45), e a margem ERA APERTADA. Ela nasce em
  // `x = GAME_WIDTH + 16` (400), não em 384 — são 400px a 28px/s, ou seja **14,3s** de travessia,
  // e não os 13,7 que a largura da tela sugere. A primeira versão pôs a segunda onda em t=19: o
  // último nascia em 23,2 e ainda estava vivo em t=38. A sonda pegou.
  //
  // O quadro precisa estar VAZIO quando o rabo entra — o vazio é o que faz a chegada dele pesar,
  // e é para isso que o `hazard rate 0` existe em t=37,5. Com a onda em t=16, o último nasce em
  // 20,2 e limpa em t≈34,5. NÃO empurrar estas ondas para depois de t=23.
  // ⚠️ O `y` AQUI É IGNORADO: a travessia vertical nasce NA borda (ver `EnemySystem.spawn`). O
  // roteiro escolhe QUANDO ela cruza, não a que altura — altura de quem atravessa é a borda.
  { t: 8, type: 'wave', kind: 'aguaViva', count: 3, spacing: 1.6, y: 100 },
  { t: 9, type: 'wave', kind: 'batedor', count: 4, spacing: 0.35, y: 130 },

  // ─── O CAÇADOR DE VÁCUO, A LULA (frente B, fatia F3 — spec 2026-10-06 §4 + emenda de 07/10) ───
  // SOZINHO, com as minas na névoa: 3 ressurgimentos de ~3s, até ~t=20. Ele ocupa o lugar da onda de 6 drones de t=16,
  // que saiu. A visibilidade curta do ato é o terreno dele: some na tinta, ressurge à frente.
  { t: 10.5, type: 'banner', text: 'CAÇADOR DE VÁCUO' },
  { t: 11, type: 'wave', kind: 'cacador', count: 1, spacing: 0, y: 100 },

  // Minas em CACHOS na névoa: a visibilidade curta transforma uma peça conhecida em susto
  // honesto — o telégrafo delas (acordar e piscar) continua lá, só se vê mais tarde.
  { t: 13, type: 'banner', text: 'SENSORES NA NÉVOA' },
  { t: 14, type: 'hazard', rate: 1.0, mix: ['sensor', 'sensor', 'asteroid', 'mina'] },
  // (A onda de 6 drones de t=16 saiu em 07/10: o Caçador ocupa o lugar dela.)
  { t: 16, type: 'wave', kind: 'aguaViva', count: 4, spacing: 1.4, y: 75 },
  // 20/11 — THE RUST SONDA (spec 2026-11-20-bloco-f-sonda): its own waves, beside the purple batedores
  { t: 18.5, type: 'wave', kind: 'sonda', count: 3, spacing: 0.3, y: 60 },
  { t: 20, type: 'wave', kind: 'kamikaze', count: 3, spacing: 0.7, y: 100 },

  // ⚠️ O LEVIATÃ COMEÇA A APARECER NA METADE DO ATO 1 (Fatia 5). O `HANDOFF` sempre pediu isso —
  // "na metade do tempo, o Leviatã começa a aparecer" — e o código nunca fez: o casco ficava em
  // alpha 0 até a virada em t=42 e SALTAVA para visível.
  //
  // `density 0.75` faz duas coisas de uma vez, e as duas são desejadas: afina a nuvem em 25% e
  // sobe o casco a 0.25 (o alpha dele é `1 − nebulaDim`). A nuvem abrindo é o que MOTIVA o casco
  // aparecer — melhor do que ele surgir através de uma nuvem inalterada.
  //
  // ⚠️ É UMA INSINUAÇÃO, NÃO UMA REVELAÇÃO. Se der para LER a estrutura do casco antes dos 42s, a
  // virada perde o efeito e este número está alto demais. O critério é "sentir que há algo por
  // baixo", não "ver o casco".
  { t: 21, type: 'nebula', density: 0.75 },
  // 01/12 — A NEW MEDIUM DRONE CLOUD over the jellyfish (him: *"depois popule as fases com os drones"*, the spot chosen
  // from the sheet): the fast wave on top of the slow ones that the jellyfish comment above asks for, after the squid's
  // lone first pass (until ~20) and before its charged return (27.5). Measured 4–9 on screen here before it.
  { t: 22.5, type: 'enxame', count: 25, dur: 1.9 },

  { t: 24, type: 'wave', kind: 'batedor', count: 5, spacing: 0.3, y: 70 },

  // Pico do Ato 1: cargueiro + kamikazes dentro da nuvem.
  // O CAÇADOR COBRADO entra no pico com o cargueiro e acaba ~36,7. Se ainda estiver vivo quando o rabo chegar (t=38),
  // some de vez — o quadro tem de estar vazio (`EnemySystem.aoRabo`, spec F3 §2.2).
  { t: 27.5, type: 'wave', kind: 'cacador', count: 1, spacing: 0, y: 100 },
  { t: 28, type: 'banner', text: 'CARGUEIRO NA NEBULOSA' },
  { t: 29, type: 'wave', kind: 'cargueiro', count: 1, spacing: 0, y: 90 },
  { t: 32, type: 'wave', kind: 'kamikaze', count: 4, spacing: 0.55, y: 70 },
  { t: 33.8, type: 'investida', count: 7 },
  // 28/11, later — A MEDIUM CLOUD in place of the 7-drone row (him: *"faça isso na F3 também, aumente os momentos de
  // enxames"*): measured, 1–2 enemies on screen from 27 to 38 s (the freighter's peak thins out fast). Born by 36.5,
  // near the row's last drone (36.3): the empty frame before the tail (45) keeps its margin. 01/12: 20, born by 36.5 the
  // same. ⚠️ The row of t=42 stays a ROW: its last drone 1.9 s before the tail, and the frame has to be empty for it.
  { t: 35, type: 'enxame', count: 25, dur: 1.9 },
  // ─── O FIM DO ATO 1, ESTICADO (17/10) ───
  //
  // ⚠️ O RABO ANDOU DE 38 PARA 45, E O ATO 2 INTEIRO ANDOU OS MESMOS 7s. Ele jogou e anotou que o rabo *"chegou rápido
  // demais"*; medido, entrava aos 38,2s, como o roteiro mandava desde 27/08. A escolha foi dele (17/10): *"acho que
  // podemos aumentar o tempo de fase, então prefiro que ele vá para 45s"*. Tudo do `hazard rate 0` em diante é a mesma
  // coreografia de antes, com +7 em cada número: o rabo, a nuvem abrindo, os props do casco, a aranha, o respiro, o
  // pico e a serpente (88 → 95). As contas do `raboDoLeviata` são RELATIVAS ao evento, então seguem valendo.
  //
  // ⚠️ E OS 7s NOVOS SÃO DO ATO 1, com o vocabulário dele (o da F2, na névoa): batedores rente ao rodapé, kamikazes no
  // meio e uma última linha de drones. A última onda nasce em t=42 e o último drone em 43,1 — 1,9s antes do rabo,
  // a mesma folga de antes (o último drone de t=35 nascia em 36,3, 1,7s antes de t=38). O quadro vazio que faz a chegada
  // pesar continua lá. NENHUMA ÁGUA-VIVA AQUI: ela leva 14,3s para cruzar e ainda estaria na tela quando o rabo entra.
  { t: 37.5, type: 'wave', kind: 'batedor', count: 4, spacing: 0.3, y: 150 },
  { t: 40, type: 'wave', kind: 'kamikaze', count: 3, spacing: 0.6, y: 95 },
  { t: 42, type: 'wave', kind: 'drone', count: 6, spacing: 0.22, y: 65 },

  // ─── A VIRADA: O RABO. ───
  //
  // A nuvem para de cuspir asteroide em t=40 e o quadro esvazia — e é no vazio que o RABO
  // entra pela direita, ainda ATRÁS dos véus, e bate a nadadeira uma vez com tudo. A ordem
  // importa: primeiro o jogador vê O QUE alcançou, e só DEPOIS a nuvem abre e revela em cima
  // do que ele está voando. Invertido (nuvem primeiro, rabo depois) o casco chegaria como
  // cenário anônimo e o rabo viraria decoração atrasada.
  // ⚠️ O RABO ANDOU PARA TRÁS: 40,5 → 38 (2026-08-27). A coreografia nova — a remada final que
  // manda a nadadeira para fora do rodapé, o toco segurando, e o casco nascendo dele — precisa
  // de ~2,5s a mais de pista. Puxar o rabo é mais barato do que empurrar o Ato 2 inteiro.
  //
  // O `hazard rate 0` andou junto (40 → 37,5) porque ele NÃO é do Ato 2: é a preparação do
  // rabo. Esvaziar o quadro é o que faz a chegada pesar, e tem que acontecer antes dela.
  //
  // ⚠️ O BANNER SAIU DAQUI (2026-08-29). Ele já tinha andado de 44 para 48,5 porque anunciava um
  // casco que só existia em t=48 — legenda antes da imagem. Agora ele nem mora mais no relógio:
  // quem o dispara é `GameScene.escurecerParaOCasco`, no instante em que a tela fica preta, que
  // é onde o Henrique pediu que o nome aparecesse. Horário fixo para um evento que é o fim de um
  // tween é a mesma armadilha que o casco já tinha: os dois derivam na primeira mudança de
  // duração. Se você procurar 'O CASCO DO LEVIATÃ' e não achar aqui, é por isso.
  //
  // ⚠️ A "INSINUAÇÃO" DE t=21 NÃO REVELA MAIS O CASCO, e isso é deliberado. O `density 0.75`
  // continua lá afinando a nuvem, mas o casco não está mais amarrado a ele (ver
  // `Parallax.cascoReveal`). O HANDOFF pedia a insinuação desde sempre; ela foi implementada em
  // 26/08, foi JOGADA, e o Henrique reprovou. O teste jogado vence o documento.
  { t: 44.5, type: 'hazard', rate: 0, mix: [] },
  { t: 45, type: 'rabo' },
  { t: 49, type: 'nebula', density: 0 },

  // ATO 2: o casco é a superfície — e o que há EM CIMA dele é a defesa do próprio Leviatã.
  //
  // ⚠️ Aqui vivia a colônia da FASE 1 transplantada: `wreck`, `turret`, `radar`, `silo`. Como
  // bloco de jogo funcionava; como ficção mentia — o casco vivo de uma baleia biomecânica não
  // tem reservatório de colônia nem antena de rádio parafusada em cima. As duas peças novas
  // (`lancaMisseis`, `respiradouro`) foram geradas com o Leviatã armored como referência.
  //
  // ⚠️ A PROPORÇÃO DE QUEM ATIRA CONTINUA A MESMA — E É POR ISSO QUE OS DOIS NÚMEROS MUDARAM
  // JUNTOS (2026-08-27). A cadência caiu pela metade (1,6s → 3,0s) e a mistura dobrou a favor do
  // lança (1:3 → 1:1). Os dois se cancelam exatamente na conta de quem atira:
  //
  //   antes   27s de janela / 1,6s × 0,25 = 4,22 lança-mísseis
  //   depois  25s de janela / 3,0s × 0,50 = 4,17 lança-mísseis
  //
  // A janela encolheu porque os props começam em t=48, quando o casco fica SÓLIDO, e não mais em
  // t=46: prop opaco sobre casco meio transparente é o defeito que a virada nova conserta. O 3,0
  // (em vez do 3,2 da spec) é o que compensa esses 2 segundos.
  //
  // O respiradouro cai de ~12,7 para ~3 — e quem garante o ESPAÇAMENTO é a carência no
  // `GameScene.spawnProps`, não esta mistura. Sorteio uniforme pode dar dois seguidos.
  // ⚠️ 09/11 (o cenário do casco, rodada 4): TODO o Ato 2 andou +2 s (55 → 57 … a Serpente 95 → 97), porque o preto da
  // virada foi a ~2,5 s (`GameScene.escurecerParaOCasco`) e nada pode nascer no escuro. Os eventos são os mesmos, na
  // mesma ordem; os horários citados nos comentários abaixo são os antigos (−2).
  //
  // ⚠️ 10/11: AS CHAMINÉS SAÍRAM DO JOGO (ele: *"quero que as chaminés saiam do jogo, fique só os lançadores de
  // mísseis"*), E A VAGA DELAS FICOU — `'vago'` é casco liso. Tirar o `respiradouro` da mistura e deixar só o lança
  // DOBRARIA os atiradores (ele passaria a levar 100% dos slots); a vaga vazia mantém os 50% dele sobre a mesma cadência,
  // que é a conta de cima, intacta.
  { t: 57, type: 'terrain', rate: 3.0, mix: ['vago', 'lancaMisseis'] },
  // 01/12 — the 5-drone row of the Act 2's opening → A MEDIUM CLOUD (him: *"depois popule as fases com os drones"*; more
  // drone where there already was drone, no time moved). Above the hull (`y1` 168, as the sequence of t=72); out by
  // ~64, while the spider (62) walks on the hull below it.
  { t: 57, type: 'enxame', count: 25, dur: 1.9, y1: 168 },

  // O MINI-BOSS: a aranha entra andando no casco. As pernas dela finalmente têm motivo.
  { t: 61, type: 'banner', text: 'SENTINELA DO CASCO' },
  // ⚠️ 30/11 — A ARENA DO GOLFINHO (spec 2026-11-30-aranha-arena §2.1; ele: *"o golfinho é um elite que fica atacando
  // até matá-lo, certo? Pode ser que fique melhor assim com a aranha"*): `seguraEm: 71.5` — o relógio não passa daqui
  // enquanto ela viver, e a 1ª nuvem (t72) só vem depois da morte dela. Até então ela nunca saía sozinha e sobrava até
  // na luta da Serpente (a pendência de 10/11). O respiro abaixo (63–72) já era a arena dela; a trava só age se ela
  // passar dele viva.
  { t: 62, type: 'miniboss', seguraEm: 71.5 },

  // RESPIRO pós-aranha (~9s sem spawns novos): a auditoria pediu, e o silêncio também é o
  // contraste que faz o pico final pesar.
  { t: 63, type: 'terrain', rate: 0, mix: [] },

  { t: 70.2, type: 'investida', count: 7, y1: 160 },
  // ─── 28/11: THE BIG DRONE CLOUD, IN A NEW 8 s STRETCH (rebalancing stage 3) ───
  //
  // Between the post-spider breather (63–72, kept whole) and the peak, which was already the fullest stretch of the
  // phase (9 on screen, measured): 8 s INSERTED here, the missile launchers still off, and everything below moved +8
  // (the launchers 72 → 80, the peak, the arena sky 91 → 99, the Serpent 97 → 105). The peak's 8-drone wave (82, now
  // 90) left: the cloud is its trade. `y1` 168: the hull's top is at ~190, and a drone there would sink into it.
  // 28/11, later — A SEQUENCE OF THREE (as the F2's t=76): 27 each (the band is 146 px, not 164: the F2's density),
  // 1.5 s apart; +5 s INSERTED, everything below moved again (the launchers 80 → 85, the arena sky 99 → 104, the
  // Serpent 105 → 110).
  { t: 72, type: 'enxame', count: 34, dur: 2.5, y1: 168 },
  { t: 75.5, type: 'enxame', count: 34, dur: 2.5, y1: 168 },
  { t: 79, type: 'enxame', count: 34, dur: 2.5, y1: 168 },

  { t: 85, type: 'terrain', rate: 3.0, mix: ['vago', 'lancaMisseis'] },
  // (12/10: o elite do casco saiu do jogo — a F3 fica só com a lula. Os batedores de t=64 e os kamikazes de t=67, que
  // tinham cedido o lugar a ele em 07/10, voltaram.)
  { t: 86, type: 'wave', kind: 'batedor', count: 5, spacing: 0.28, y: 110 },
  { t: 89, type: 'wave', kind: 'kamikaze', count: 4, spacing: 0.55, y: 80 },
  // 20/11 — THE RUST SONDA (spec 2026-11-20-bloco-f-sonda): its own waves, beside the purple batedores
  { t: 91, type: 'wave', kind: 'sonda', count: 3, spacing: 0.3, y: 140 },
  { t: 92, type: 'banner', text: 'DEFESAS DO CASCO' },
  { t: 93, type: 'wave', kind: 'canhoneira', count: 1, spacing: 0, y: 70 },
  { t: 98, type: 'wave', kind: 'kamikaze', count: 5, spacing: 0.5, y: 100 },
  { t: 100, type: 'wave', kind: 'batedor', count: 6, spacing: 0.25, y: 60 },
  // 20/11 — THE RUST SONDA (spec 2026-11-20-bloco-f-sonda): its own waves, beside the purple batedores
  { t: 102, type: 'wave', kind: 'sonda', count: 3, spacing: 0.3, y: 100 },

  // Silêncio → serpente. O mesmo telégrafo das duas fases.
  { t: 104, type: 'terrain', rate: 0, mix: [] },
  // (08/11) O céu do casco limpa para a luta final no mesmo silêncio — só visual.
  { t: 104, type: 'ceu', regime: 'arena' },
  { t: 104, type: 'investida', count: 9, y1: 160 },
  { t: 106, type: 'banner', text: 'ALERTA · SERPENTE DO CASCO' },
  { t: 110, type: 'boss' },
];

/**
 * FASE 4 — O INTERIOR. Duração ~86s. A FASE FINAL (decisão do Henrique, 2026-07-19).
 *
 * Dentro do Leviatã. Zero-G (o bicho não tem gravidade artificial — a regra diegética fica
 * intacta: vácuo → voo livre, SEM flap), e o eixo de dificuldade é o que nenhuma fase cobrou
 * ainda: PRECISÃO DE VOO. A campanha fechou o ciclo dos verbos: F1 desviar (chão) → F2 abater
 * (aberto) → F3 anatomia → F4 desviar DOS DOIS LADOS (chão E teto — a primeira fase fechada
 * por cima). Referência do Henrique: corredores industriais tipo Metroid.
 *
 * O arco: entrar (corredores largos, aprender que o teto EXISTE) → o interior reage (defesas
 * + minas em corredores médios) → o APERTO (corredores estreitos + kamikazes: posição sob
 * pressão) → silêncio → o NÚCLEO (chefão final — design pendente com o Henrique).
 *
 * Sem asteroide aqui: pedra não faz sentido dentro do bicho. O entulho do interior é
 * `destroco` (o que ele engoliu) e as minas são as defesas DELE.
 */
export const STAGE_4: StageEvent[] = [
  // 04/12 — THE FAST PACKS: small, through the band the corridor keeps open.
  { t: 0.5, type: 'banner', text: 'O INTERIOR · SEM VOLTA' },

  // Corredores LARGOS primeiro: o jogador precisa descobrir que o teto mata ANTES de o vão
  // apertar. Aprender a regra nova no aperto é sonegação, não dificuldade.
  //
  // ⚠️ OS TRÊS VÃOS ANTES DO GOLFINHO SUBIRAM +16 (110→126, 96→112, 104→120) no teste jogado de
  // 12/09: *"diminua o tamanho das mesas no início da fase 4 — diminuir elas quer dizer aumentar
  // o espaço de navegação da nave; deixe para as mesas crescerem a partir do golfinho"*. O vão é
  // o ÚNICO knob da mesa: ela nasce da borda até a borda do vão, então +16 de vão é −16 de mesa
  // somados chão e teto. A maior mesa isolada da abertura cai de 62px para 46px.
  //
  // ⚠️ O RITMO INTERNO FOI PRESERVADO — os três andaram juntos, então largo→aperta→respira
  // continua sendo a forma da câmara A. E a queda para 76 em t=50 fica MAIOR de propósito: é o
  // golfinho que passa a ser a fronteira entre o lugar largo e a garganta.
  //
  // ⚠️ O PREÇO ESTÁ NA ONDULAÇÃO, e é aritmética, não gosto: o centro do vão anda em
  // [TETO_Y + MARGEM + meio, GROUND_Y − MARGEM − meio], uma faixa de "148 − gap" px. Em 110 o
  // corredor tinha 38px de sobe-e-desce; em 126 tem 22. Se a abertura ficar RETA demais no teste
  // jogado, o knob é a Moldura.MARGEM (24) para baixo, não o vão de volta para 110.
  { t: 1, type: 'corredor', rate: 2.2, gap: 126 },
  // ⚠️ A ESPESSURA É A DRAMATURGIA DA FASE — e ela já estava escrita nos vãos desde a Fatia 7, só
  // não estava visível. A moldura é o que faz o jogador ENXERGAR o que os números já faziam com
  // ele. 16px: você entrou num lugar grande.
  //
  // ⚠️ E 16px É ONDE ELA FICA ATÉ t=55. Depois do teste jogado de 10/09 a moldura é uma BORDA que
  // margeia a fase, não uma parede que cresce a fase inteira: o aperto do miolo vem do VÃO (76px
  // em t=43), e é o duto — e só ele — que fecha de verdade. Ver a spec de 10/09.
  { t: 1, type: 'moldura', espessura: 16 },
  // 28/11 — A MEDIUM DRONE CLOUD in place of the 4-drone wave (rebalancing stage 3; him: *"a F4 pode ter menos um
  // pouco"* — so no big one here). The widest corridor of the phase and empty until the tube (9). ⚠️ The band is the
  // one a 126 px corridor ALWAYS keeps open: its centre runs in [TETO_Y + MARGEM + 63, GROUND_Y − MARGEM − 63], so
  // every gap covers y 56–160; 64–152 keeps half a drone off the walls.
  { t: 5, type: 'enxame', count: 15, dur: 1.9, y0: 64, y1: 152 },
  // O TUBO PULSANTE, cedo e SOZINHO (frente B, fatia F4 §4): a 1ª vez com o vão de 126, para o meio-anel ser lido com
  // espaço. No lugar dos batedores de t=9. ⚠️ O `y` dele só escolhe a parede: metade de baixo = CHÃO, de cima = TETO.
  { t: 9, type: 'banner', text: 'TUBO PULSANTE' },
  { t: 10, type: 'wave', kind: 'tubo', count: 1, spacing: 0, y: 190 },

  { t: 13, type: 'investida', count: 5, y0: 70, y1: 146 },
  // O interior REAGE: minas sensoras nos vãos (a defesa imune do bicho) + pressão aérea.
  { t: 14, type: 'banner', text: 'ANTICORPOS · SENSORES ATIVOS' },
  { t: 15, type: 'corredor', rate: 2.4, gap: 112 },
  { t: 15, type: 'moldura', espessura: 16 },        // a borda margeia, e é só isso
  // ⚠️ O DESTROÇO CAIU PARA 2/3, E O RESTO FICOU ONDE ESTAVA (17/10, com a pele do casco engolido — ver o
  // `STAGE_4_SKIN` do `DebrisSystem`): *"na mesma proporção ou até menos um pouco do que existe hoje, muitos objetos
  // flutuando acabam atrapalhando em alguns momentos"*. Era 2,2s com [sensor, destroco]: cada um a cada 4,4s. Agora
  // 2,64s com 3:2 — o sensor segue a cada 4,4s (2,64 × 5/3) e o destroço vai para 6,6s (2,64 × 5/2).
  { t: 15.5, type: 'hazard', rate: 2.64, mix: ['sensor', 'sensor', 'sensor', 'destroco', 'destroco'] },
  // ─── 01/12: A NEW MEDIUM DRONE CLOUD, IN A NEW 5 s STRETCH — the air pressure WITH the sensor mines ───
  //
  // Him (01/12): *"depois popule as fases com os drones"*, this spot chosen from the sheet (offered at t13.5; it went to
  // 17 because the lone tube is on screen until ~16, measured — the tube keeps its alone). Only the first chamber has a
  // corridor a cloud fits in: after the dolphin the gap narrows to 68–84 and the band every gap keeps open shrinks to
  // 4–20 px. ⚠️ The corridor here is already the 112 one (t=15): y 74–142, as the cloud of t=35 (see its comment).
  // 5 s INSERTED here, everything below moved +5: the row 17 → 22, the lone larva 21 → 26 (the cloud is out by ~24), the
  // water 36 → 41, the dolphin 40 → 45 (`seguraEm` 49.5 → 54.5), the doors 72/82/94 → 77/87/99, the middle card table
  // 88 → 93 (`CartasEmJogo.MESA_NO_TEMPO`), the sphincter 110 → 115, the Guardian 118 → 123. ⚠️ The times quoted in the
  // comments below are the old ones (−5); the water → scenery → dolphin chain kept its gaps (it moved whole).
  { t: 17, type: 'enxame', count: 15, dur: 1.9, y0: 74, y1: 142 },
  { t: 22, type: 'wave', kind: 'drone', count: 5, spacing: 0.3, y: 60 },
  // A LARVA MECÂNICA, SOZINHA (F4 §4): a 1ª vez do buraco e das pupas. No lugar dos batedores de t=21. O `y` não vale
  // para ela — nasce num posto, dentro do buraco que abre no fundo.
  { t: 25, type: 'banner', text: 'LARVA MECÂNICA' },
  { t: 26, type: 'wave', kind: 'larva', count: 1, spacing: 0, y: 100 },

  { t: 29.2, type: 'investida', count: 5, y0: 74, y1: 142 },
  // Kamikazes num espaço FECHADO: o perseguidor conhecido, mas agora recuar tem parede.
  { t: 31, type: 'banner', text: 'INTERCEPTADORES NO DUTO' },
  { t: 32, type: 'wave', kind: 'kamikaze', count: 3, spacing: 0.75, y: 100 },
  // 01/12 — A MEDIUM CLOUD in place of the 6-drone row (him: *"a partir da F2 até F4 (F4 em alguns lugares)"*): the F4's
  // second, the first at t=5. Out before the water fills (36) and the dolphin (40). ⚠️ The corridor here is the 112 one
  // (t=15): the band every gap keeps open is [GROUND − 112, TETO + 112] = y 70–146 (the 126's is 56–160, see t=5), and
  // 74–142 keeps half a drone off the walls. The rows of t=17 (before the larva ALONE, 21) and t=100 (with the larva
  // again) stay rows.
  { t: 35, type: 'enxame', count: 15, dur: 1.9, y0: 74, y1: 142 },
  { t: 38, type: 'wave', kind: 'kamikaze', count: 3, spacing: 0.65, y: 130 },

  // ─── A CÂMARA COMEÇA A ALAGAR, QUATRO SEGUNDOS ANTES DO BICHO ───
  //
  // ⚠️ t=36, E NÃO t=40 JUNTO COM O GOLFINHO. Veredicto do teste jogado de 12/09: *"a água e o
  // efeito da água ficaram ótimos. Mas achei o encher da tela muito repentino e forçado... do
  // jeito que está agora o efeito de encher a tela de água casa/atrapalha com a chegada (aviso)
  // do golfinho."* Dois eventos grandes nos mesmos dois segundos, e um comia o outro.
  //
  // A conta: `Agua.ENCHE_DUR` 2,6 leva a água ao topo em t=38,6, e o repuxo de `ASSENTA_DUR` 0,9
  // termina em t=39,5 — meio segundo antes de o golfinho nascer. **A câmara alaga, DEPOIS o
  // habitante chega.** A ordem deixa de ser simultânea e vira dramaturgia.
  //
  // ⚠️ ELE CAI NO RESPIRO (t=37–38,5: corredor solto, hazard em 0, nenhuma onda no ar), e não é
  // coincidência — é o único trecho da fase em que o jogador tem olho sobrando para reparar no
  // cenário.
  { t: 41, type: 'agua', acao: 'encher' },

  // Respiro estrutural: corredor solto, sem onda — o jogador reaprende a voar antes do aperto.
  { t: 42, type: 'corredor', rate: 2.6, gap: 120 },
  { t: 42, type: 'moldura', espessura: 16 },        // ainda margem: o respiro é largo de verdade
  { t: 43, type: 'hazard', rate: 0, mix: [] },
  // ⚠️ A ARENA TEM MESA DESDE 14/09. Até ali o corredor parava aqui (`rate: 0`) para a arena ser só
  // o jogador e o golfinho. O pedido dele trocou isso: *"quando o mapa encher de água, quero que
  // utilize novas mesas… assim que o golfinho for morto, as mesas vão explodir e afundar"* — e mesa
  // que explode na morte do golfinho tem de estar na tela durante o duelo.
  //
  // O corredor segue no ritmo e no vão do respiro (2,6s, 120px, o mais largo depois da abertura): a
  // arena continua sendo a mais aberta da câmara. Quem troca a mesa de aço pela do mar é a MARÉ
  // (`GameScene.mare`), não esta linha. ⚠️ Se o duelo ficar apertado demais jogando, o knob é o
  // `rate` daqui para cima — ou voltar a 0, que devolve a arena vazia e tira as mesas do mar junto.
  { t: 43.5, type: 'corredor', rate: 2.6, gap: 120 },

  // A CÂMARA 2 — a caixa torácica. Azul frio contra o vermelho da câmara 1: é a troca de
  // PALETA que faz "estou indo fundo" ser lido. Duas câmaras vermelhas seguidas leriam como o
  // mesmo lugar.
  //
  // ⚠️ ELA ANDOU DUAS VEZES EM 12/09, E A SEGUNDA DESFEZ METADE DA PRIMEIRA. Foi de t=40 para
  // t=40,95 para cair dentro do "surto" da água — um pico OPACO que existia só para tapar o corte.
  // Com o enchimento adiantado para t=36, o surto perdeu a função e morreu: quando a pintura troca,
  // **a água já está cheia há 0,2s**, e quem esconde o corte volta a ser o mergulho no escuro do
  // `setPintura`, com os 600ms de sempre. É a outra receita dele, palavra por palavra: *"tela
  // preta por milissegundos e já aparecer cheia de água, transição feita do fundo"*.
  //
  // ⚠️ E ELA TEM DE CAIR COM A ÁGUA CHEIA. `ENCHE_DUR` 2,6 a partir de t=36 topa em t=38,6; esta
  // linha em t=38,8 cai 0,2s depois, e o mergulho termina em t=39,4 — meio segundo antes do bicho.
  // **A `probe-f4-agua` cobra exatamente isso.** Antecipar esta linha sem antecipar o `agua`
  // devolve o defeito que ele apontou: a câmara mudando de lugar e de nível ao mesmo tempo.
  { t: 43.8, type: 'cenario', key: 'paintBgF4b', faixa: 'f4FaixaB', junta: 'mesaMar' },

  // ─── O GOLFINHO: o motivo de a câmara mudar (spec 2026-09-11). ───
  //
  // O Henrique, depois de jogar o M1.5: *"quero que tenha um porquê de mudar o fundo"*. Antes daqui
  // os inimigos, as minas e a mesa eram os mesmos dos dois lados da troca. Agora a pintura azul chega
  // junto com o primeiro habitante do Leviatã: aviso A→B, o X, e o duelo em arena.
  //
  // ⚠️ `seguraEm: 49.5`: o relógio não passa daqui enquanto ele viver, e entre 41 e 50 o roteiro
  // não tem NADA marcado — é isso que faz a arena ser só o jogador e o golfinho.
  { t: 45, type: 'miniboss', kind: 'golfinho', seguraEm: 54.5 },

  // A CÂMARA 2 — a caixa torácica. Azul frio contra o vermelho da câmara 1: é a troca de
  // PALETA que faz "estou indo fundo" ser lido. Duas câmaras vermelhas seguidas leriam como o
  // mesmo lugar. Cai no RESPIRO (sem onda no ar), não no meio de uma.
  //
  { t: 46, type: 'banner', text: 'AS PROFUNDEZAS' },

  // ─── O APERTO: o coração da fase. Vão 76px (a nave tem ~22 de hitbox: passa com folga
  // CURTA), minas nos vãos, cargueiro cuspindo drones no corredor. Posição sob pressão. ───
  //
  // ⚠️ ENCOLHEU DE 20s PARA 13s (e a onda de batedores de t=46 saiu) para o golfinho caber sem
  // empurrar o duto aprovado para fora de t=68.
  { t: 55, type: 'banner', text: 'A GARGANTA APERTA' },
  { t: 55, type: 'corredor', rate: 1.9, gap: 76 },
  // ⚠️ O APERTO NÃO É DA PAREDE, É DO VÃO. A borda continua em 16 aqui: quem cobra posição é o
  // `corredor` de 76px acima, e empilhar parede grossa em cima do vão mais estreito da fase era
  // justamente o que fazia a moldura deixar de ler como borda.
  { t: 55, type: 'moldura', espessura: 16 },
  // ⚠️ O MESMO 2/3 DO DESTROÇO (17/10, ver t=15,5). Era 2,6s com um de cada: cada um a cada 7,8s. Agora 2,925s com
  // 3:3:2 — sensor e mina seguem a cada 7,8s (2,925 × 8/3) e o destroço vai para 11,7s (2,925 × 4). Vale até o
  // fim do duto (t=106,5).
  { t: 55.5, type: 'hazard', rate: 2.925, mix: ['sensor', 'sensor', 'sensor', 'mina', 'mina', 'mina', 'destroco', 'destroco'] },
  { t: 57, type: 'banner', text: 'CARGUEIRO NO CORREDOR' },
  { t: 57.5, type: 'wave', kind: 'cargueiro', count: 1, spacing: 0, y: 100 },
  { t: 59, type: 'wave', kind: 'kamikaze', count: 4, spacing: 0.6, y: 90 },
  // A PAREDE COMEÇA A GANHAR CORPO — o primeiro degrau real da fase, e ele cai no meio do pico,
  // sem evento `corredor` junto: o jogador sente o lugar apertar sem que o vão tenha mudado.
  { t: 60, type: 'moldura', espessura: 32 },
  // OS DOIS TUBOS DO APERTO (F4 §4): um no CHÃO e, 3s depois, um no TETO — a parede ainda não mata, então errar o vão
  // do anel custa um tiro, não a nave. No lugar dos drones de t=58 e dos kamikazes de t=64. ⚠️ A Larva NÃO entra aqui:
  // a caixa torácica é o lugar do golfinho (decisão dele, 12/10).
  { t: 62.5, type: 'wave', kind: 'tubo', count: 1, spacing: 0, y: 190 },
  { t: 65.5, type: 'wave', kind: 'tubo', count: 1, spacing: 0, y: 30 },

  // PICO FINAL: o corredor continua estreito e TUDO vem junto — mas menos volume que o pico
  // da F2/F3: aqui o terreno já cobra metade da atenção, e pressão dupla total é ilegível.
  { t: 68, type: 'banner', text: 'REJEIÇÃO TOTAL' },
  { t: 68.5, type: 'corredor', rate: 1.7, gap: 84 },
  { t: 68.5, type: 'moldura', espessura: 44 },      // não é mais câmara
  // the Predador, far away (sheet 5c): the 1st of three roars on the way to the core, each nearer
  { t: 69, type: 'urro', som: 'predador.urroLonge', forca: 0.6 },
  { t: 72, type: 'wave', kind: 'canhoneira', count: 1, spacing: 0, y: 100 },
  // O DUTO — a mais escura das quatro (luminância média 11,7), e é onde a leitura mais
  // importa. Na Fatia 7 · Bloco C esta linha se realinha com a entrada das paredes contínuas.
  //
  // ⚠️ A `junta` ENTROU EM 20/09, JUNTO COM A ARTE DA C — e ela faltava porque até então não havia
  // costura nenhuma aqui: sem `f4FaixaC` instalada o `setFaixa` recusava a chave e a borda da
  // garganta seguia reta duto adentro. Instalar a C abriu a emenda mais violenta das três (anéis
  // de cartilagem azul-claros encostando em carne vermelha escura, sem transição), e as outras
  // duas já eram tapadas por um pilar — t=38,8 leva `mesaMar`, t=109 leva `mesa`.
  //
  // ⚠️ `mesa3` E NÃO `mesa`: o pilar é a arte do lugar para ONDE se entra (spec de 06/09), e para
  // dentro do duto entra-se em carne. A `mesa3` é a única das cinco com tendão vermelho-arroxeado
  // sobre pedra escura — ela faz a ponte entre o azul de B e o vermelho de C. A `mesa` de aço
  // plantaria metal no meio da única câmara onde *"o metal acabou"*.
  //
  // ⚠️ E ELE NÃO VIRA OBSTÁCULO NO DUTO, apesar de `no duto não nasce mesa`: a junta é DECORAÇÃO
  // (ver `Moldura.JUNTA_ESCALA`) — sem corpo, sem mordida, e sobe só 5px acima da superfície,
  // dentro dos 8px da `FOLGA`. Quem fecha o caminho aqui continua sendo só as portas.
  { t: 73, type: 'cenario', key: 'paintBgF4c', faixa: 'f4FaixaC', junta: 'mesa3' },
  // O DUTO: a faixa CHEIA, E ELA PASSA A MORDER. 54 é o teto da peça de 64px ancorada pela
  // superfície (`Moldura.ESPESSURA_MAX`), e a partir daqui a mesa vira parede — a trava dos 8px
  // apara o resto sozinha enquanto o corredor existir.
  //
  // ⚠️ `duto` CAI JUNTO COM A TROCA DE PINTURA, e não é coincidência: a faixa acende no mesmo
  // instante (ver `Moldura.setDuto`), então a regra nova chega ANUNCIADA. Parede que foi cenário
  // por 68s e de repente cobra é sonegação — a mesma lei que abre esta fase com corredor largo
  // para o jogador descobrir que o teto mata.
  //
  // ⚠️ `duto: true` FAZ DUAS COISAS: a parede COLA no corredor (deixa de sair da espessura) e ela
  // MORDE. A primeira é o conserto de 10/09 — sem ela o duto media 127px de banda aberta para um
  // corredor de 84, e a parede do teto ficava em 16,6px de média onde esta linha pede 54.
  { t: 73, type: 'moldura', espessura: 54, duto: true },
  { t: 74, type: 'wave', kind: 'batedor', count: 5, spacing: 0.28, y: 130 },

  // ─── AS TRÊS PORTAS. O duto deixa de ser uma passagem estreita e vira um LUGAR. ───
  //
  // ⚠️ ELAS SÃO O MOTIVO DE O DUTO TER 38s EM VEZ DE 11s. Uma porta chega em quem voa em ~3,5s;
  // três portas coladas viravam uma fila, e o duto que o teste jogado pediu precisa de espaço
  // entre elas para as ondas respirarem. A fase passa de 86s para 113s, autorizado em 10/09.
  //
  // ⚠️ O VÃO APERTA A CADA PORTA (84 → 76 → 68) e o HP SOBE (6 → 8 → 10). É a progressão que dá
  // começo, meio e fim ao duto — e é ela, não a duração, que faz o trecho ter forma.
  { t: 77, type: 'porta', hp: 6 },
  // A LARVA NO DUTO (F4 §4): o trecho mais apertado da campanha — é ela quem dá ao jogador algo para atirar além das
  // portas. Entre a 1ª e a 2ª porta, no lugar dos drones de t=74 (a porta de t=72 já passou dos postos dela).
  { t: 80, type: 'wave', kind: 'larva', count: 1, spacing: 0, y: 100 },
  { t: 83, type: 'corredor', rate: 1.7, gap: 76 },
  { t: 87, type: 'porta', hp: 8 },
  { t: 89, type: 'wave', kind: 'kamikaze', count: 4, spacing: 0.6, y: 110 },
  { t: 91.4, type: 'investida', count: 5, y0: 84, y1: 132 },
  // ⚠️ ERA 'ESFÍNCTER FINAL', E APONTAVA PARA A COISA ERRADA desde antes das portas existirem.
  // Os banners desta campanha ANUNCIAM o que vem; este anunciava um esfíncter e o que chegava em
  // t=94 era a terceira comporta rebitada, igual às outras duas. O esfíncter de verdade é a
  // garganta da soleira, em t=110 — ver o bloco da soleira mais abaixo.
  { t: 93, type: 'banner', text: 'A ÚLTIMA COMPORTA' },
  { t: 93.5, type: 'urro', som: 'predador.urroLonge2', forca: 0.8 },
  { t: 94, type: 'corredor', rate: 1.7, gap: 68 },
  { t: 99, type: 'porta', hp: 10 },

  // O PICO: o duto no seu mais fechado, e tudo junto. Menos volume que o pico da F2/F3 — aqui a
  // parede morde e cobra metade da atenção sozinha.
  // A ÚLTIMA LARVA, no pico (F4 §4), no lugar dos batedores de t=97: ela mergulha em ~t=102,7 e as últimas moscas
  // saem antes do silêncio de t=106.
  { t: 102.5, type: 'wave', kind: 'larva', count: 1, spacing: 0, y: 100 },
  { t: 105, type: 'wave', kind: 'drone', count: 7, spacing: 0.2, y: 90 },
  { t: 108, type: 'wave', kind: 'kamikaze', count: 3, spacing: 0.55, y: 120 },

  // Silêncio → o NÚCLEO. O mesmo telégrafo de todas as fases.
  { t: 111, type: 'corredor', rate: 0, gap: 0 },
  // A PAREDE RECUA NO SILÊNCIO. `RAMPA` é 8px/s, então 54→16 leva 4,75s: a abertura termina em
  // t≈110,75 e o chefão (t=113) luta numa arena EMOLDURADA, não dentro de um duto. O jogador VÊ a
  // parede abrir enquanto sai — é a recompensa de ter saído do duto com vida.
  //
  // ⚠️ `duto: false` é explícito, e tem de ser: sem ele a parede continuaria colada e mordendo
  // durante os 4,75s em que ainda está grossa, numa fase que já tirou o corredor do jogador.
  //
  // ⚠️ `duto: true` ATÉ t=109, e não mais `false` aqui (14/09, 2º teste jogado). Com o duto acabando
  // em 106, o trecho entre o fim do duto e a borda do núcleo virava uma parede sem linha acesa e sem
  // o tint — *"a linha do duto não existe e o sprite da borda é diferente de todo o duto, quero que
  // fique igual ao do duto"*. O duto agora dura até a câmara D ENTRAR: a parede recua (o `gap` já é
  // 0, então nada cola nela) mas continua sendo o duto, com fio e mordida honestos placa a placa.
  // ⚠️ 26, E NÃO 16 — A PAREDE SEGURA ATÉ O ESFÍNCTER PASSAR, e isto é geometria, não ritmo.
  //
  // A criatura tem 171px de quadro. Com espessura 16 o corredor mede 184, e ela fica MENOR que o
  // vão: medido por varredura na `probe-f4-esfincter`, abria até 14px de fresta em cima e 13
  // embaixo. Uma comporta contornável não é comporta — e o corpo da nave tem 6px. Ampliar a arte
  // é proibido (a lei da resolução, 06/09), então quem cede é a parede: 26 dá um corredor de 164,
  // e a peça sobra dos dois lados.
  //
  // ⚠️ E O BEAT MELHOROU DE CARONA. A abertura da câmara era *"a recompensa de ter saído do duto
  // com vida"* e acontecia ANTES do esfíncter; agora ela acontece DEPOIS de ele estourar. O
  // jogador arromba a última comporta e a sala se abre — que é exatamente o *"rompeu o obstáculo
  // rumo ao núcleo"* que ele pediu.
  { t: 111, type: 'moldura', espessura: 26, duto: true },
  { t: 111.5, type: 'hazard', rate: 0, mix: [] },
  { t: 112, type: 'urro', som: 'predador.urroLonge', forca: 1 },
  // A CÂMARA DO NÚCLEO. Entra no SILÊNCIO que o roteiro já fazia — a sala muda antes do
  // alarme tocar, então o jogador vê onde chegou antes de ser avisado do que vem.
  //
  // ⚠️ `soFundo`: a câmara do núcleo é a ARENA, e arena é só pintura e borda. O coração, o
  // maquinário e as costelas que ainda estavam na tela apagam no mesmo mergulho da pintura — a sala
  // chega vazia. Pedido dele no teste de 14/09: *"retire os maquinários do fundo do núcleo"*.
  // O DUTO ACABA AQUI, UMA LINHA ANTES DA CÂMARA — e a ordem importa: o `setDuto(false)` corre
  // antes do `setFaixa`, então a primeira placa D já nasce fria e todas as placas B que restam na
  // tela seguem sendo duto até a emenda, onde o pilar da junta planta a fronteira.
  { t: 114, type: 'moldura', espessura: 26, duto: false },
  // ⚠️ `entrada: 'emenda'` (14/09, 3º teste jogado): o mergulho no escuro de 600ms foi reprovado aqui
  // — *"a transição de fundos, de novo, está muito seca"*. O núcleo se revela atrás do pilar.
  //
  // ⚠️ `juntaVestida` (15/10, polimento bloco B): o pilar desta junta é a metade esquerda da soleira.
  // O tecido do esfíncter cresce sobre a ponta dele e o tubo de gás sai de dentro desse tecido, então
  // pilar e criatura leem como UMA soleira, e não como um pilar de pedra sozinho ao lado de um bicho.
  { t: 114, type: 'cenario', key: 'paintBgF4d', faixa: 'f4FaixaD', soFundo: true, junta: 'mesa', juntaVestida: true, entrada: 'emenda' },
  { t: 114, type: 'banner', text: 'ALERTA · O NÚCLEO' },

  // ─── A SOLEIRA: O ESFÍNCTER. A última coisa entre o jogador e o núcleo. ───
  //
  // ⚠️ ELA CHEGA EM t=110 PORQUE A ARTE MANDA, não o roteiro. A criatura tem 167px de conteúdo e
  // o corredor só abre para isso quando a parede recua: em t=106,5 sobrariam 51px enterrados, em
  // t=108,5 ainda 19, e só em t=110 ela cabe com folga. Medido pelo motor em
  // `scripts/_f4/_ver-soleira.mjs`. É a TERCEIRA vez nesta fatia que arte com linha forte impõe
  // geometria à fase — a veia da borda C mudou o ritmo da curva, o núcleo da porta empurrou a
  // peça para trás do layer da borda, e agora o esfíncter empurra o chefão.
  //
  // ⚠️ E ELA NASCE NA COSTURA DE PROPÓSITO: a boca dela é magenta, o duto é vermelho e o núcleo é
  // AZUL. Contra a parede do duto ela sumiria; contra o núcleo ela RECORTA. É o mesmo princípio
  // que fez a fenda VERTICAL da porta funcionar contra as veias horizontais do duto. Decisão dele
  // em 21/09: *"ela vai ficar bem na linha que separa a arte da borda do duto e começo da arte da
  // borda do núcleo"*.
  //
  // ⚠️ DE QUEBRA ELA TAPA O DEGRAU DO CHÃO na emenda — o mesmo ganho que esconder as pontas da
  // porta deu. E o `entrada: 'emenda'` de t=109 FICA: o fade de 1400ms corre por trás dela, então
  // nada do que foi aprovado em 15/09 é tocado.
  { t: 114.5, type: 'banner', text: 'ESFÍNCTER' },
  { t: 115, type: 'garganta' },

  // ⚠️ O CHEFÃO ERA t=113, E ATRASOU POR CAUSA DELA (21/09, autorizado: *"não tem problema
  // atrasar um pouco a chegada do guardião"*). A cena da soleira — chegar, respirar, o gás
  // engrossar, o tiro, o estouro e o gore — não cabe em 3s.
  //
  // ⚠️ E `t` É UM NÚMERO SOLTO AQUI, verificado: a música do chefão nasce no `spawnBoss`, não
  // numa linha própria do roteiro, então ela espera junto. A cena acontece no SILÊNCIO — que é o
  // que o silêncio antes do chefão serve para fazer em todas as fases.
  // A CÂMARA ABRE, agora que a comporta caiu. `RAMPA` é 8px/s, então 26→16 leva 1,25s: termina em
  // t≈115,8 e o chefão (t=118) luta numa arena emoldurada, como sempre lutou.
  { t: 119.5, type: 'moldura', espessura: 16, duto: false },

  { t: 123, type: 'boss' },
];

/** Onde a nave está. A física do mundo, não uma preferência do jogador (docs/GDD.md §3). */
export type Zone = 'atmosfera' | 'vacuo';

export interface StageDef {
  id: number;
  /** Nome da fase, mostrado no fim. */
  name: string;
  script: StageEvent[];
  /**
   * A física do lugar. É ela que decide a condução no modo diegético:
   * atmosfera tem gravidade → flap; vácuo não tem → livre.
   */
  zone: Zone;
  /** Trilha da fase (o chefão luta sobre ela). */
  music: Track;
  /**
   * Modo do fundo, quando a zona não basta. A Fase 3 é `vacuo` (voo livre) mas abre DENTRO
   * de uma nebulosa — o fundo é outro sem a física ser outra. Ausente = derivado da zona.
   */
  parallax?: 'superficie' | 'espaco' | 'nebulosa' | 'interior';
  /** Fase seguinte, ou null se é a última que existe hoje. */
  next: number | null;
  /**
   * Cena que toca ENTRE esta fase e a seguinte, se houver.
   *
   * É o encaixe da cutscene: a Fase 1 entrega a `Interlude` (pouso na capitânia → escolha de
   * nave → ela implode), e a Interlude é quem chama a Fase 2. Nem a fase que sai nem a que
   * entra sabem que ela existe.
   */
  interlude: string | null;
}

/**
 * A CAMPANHA. Acrescentar uma fase é acrescentar uma entrada aqui — a GameScene não
 * conhece nenhuma fase em particular, ela executa a que recebe.
 */
export const STAGES: Record<number, StageDef> = {
  1: {
    id: 1,
    name: 'A DECOLAGEM',
    script: STAGE_1,
    // Começa COM gravidade. A atmosfera só rompe ao matar o chefão — e é aí que a
    // Fase 1 entrega a Fase 2 já no vácuo.
    zone: 'atmosfera',
    music: 'f1',
    next: 2,
    // Matar a Torre não entrega a Fase 2 direto: entrega o pouso na capitânia — e é a implosão
    // dela que EXPLICA o cinturão de destroços da Fase 2.
    interlude: 'Interlude',
  },
  2: {
    id: 2,
    name: 'FROTA MORTA',
    script: STAGE_2,
    // Vácuo do começo ao fim: a atmosfera ficou para trás na fase passada.
    zone: 'vacuo',
    music: 'f2',
    next: 3,
    // A DOCA KEPLER-9: pouso na estação de mineração, a nave ALIENÍGENA entra no róster, e a doca
    // explode. É a ponte para a Fase 3 — que agora EXISTE (2026-07-18).
    interlude: 'Interlude2',
  },
  3: {
    id: 3,
    name: 'O CASCO',
    script: STAGE_3,
    // Vácuo (voo livre) — mas o FUNDO é a nebulosa: a física e o cenário são decisões
    // separadas de propósito (ver `parallax` na StageDef).
    zone: 'vacuo',
    parallax: 'nebulosa',
    music: 'f3',
    // Vencer a serpente entrega o HANGAR DO LEVIATÃ (3ª cutscene): a nave sai danificada e é
    // engolida — e a cutscene entrega a Fase 4, que agora EXISTE (2026-07-19).
    next: 4,
    interlude: 'Interlude3',
  },
  4: {
    id: 4,
    name: 'O INTERIOR',
    script: STAGE_4,
    // Zero-G dentro do bicho (regra diegética intacta: vácuo → livre, SEM flap — decisão do
    // Henrique que REVERTEU o plano antigo de o flap voltar aqui).
    zone: 'vacuo',
    parallax: 'interior',
    music: 'f4',
    // A FASE FINAL: não há próxima. Mas Vencer o NÚCLEO não cai direto na tela de fim:
    // entrega a CUTSCENE FINAL (O AFASTAMENTO — vitória amarga, 2026-07-20). É a
    // GameScene.victory quem honra a interlude mesmo com `next: null` — sem isso a
    // última cena da campanha seria inalcançável.
    next: null,
    interlude: 'Interlude4',
  },
};

/**
 * Executa o roteiro: dispara cada evento quando o relógio o alcança.
 * A fase é DADO, não código — balancear não pode exigir recompilar (docs/TECH.md).
 */
export class StageDirector {
  private next = 0;

  /**
   * ⚠️ O ROTEIRO TEM DE ESTAR EM ORDEM CRESCENTE DE `t`, E ISTO NÃO É ESTILO — É CORRETUDE. O
   * `update` caminha com um CURSOR MONOTÔNICO (`next`), então um evento fora de ordem não dispara
   * no instante que ele declara: dispara quando o cursor chega nele, ou seja, no `t` do vizinho
   * anterior. Ele fica escrito no roteiro com um número e acontece com outro.
   *
   * ⚠️ ESTE GUARD NASCEU DE UM DEFEITO REAL, em 10/09: o evento `{ t: 55, moldura 32 }` foi
   * inserido depois de um `{ t: 58, wave }`, e a parede só começava a engrossar em t=58. A sonda
   * passou VERDE — ela amostrava em t=60, e a rampa de 2s terminava justo a tempo. Quem pegou foi
   * uma CAPTURA de tela em t=58. Um assert de sonda não teria segurado isso; este segura, porque
   * falha na carga da fase e não depende de instante amostrado.
   *
   * Lança em vez de ordenar sozinho: ordenar em silêncio faria o roteiro rodar diferente do que
   * está escrito no arquivo, que é exatamente o defeito que se quer impedir.
   */
  constructor(private readonly script: StageEvent[]) {
    for (let i = 1; i < script.length; i++) {
      if (script[i].t < script[i - 1].t) {
        throw new Error(
          `Roteiro fora de ordem no índice ${i}: t=${script[i].t} (${script[i].type}) vem depois ` +
            `de t=${script[i - 1].t} (${script[i - 1].type}). O cursor de \`update\` é monotônico: ` +
            `este evento dispararia em t=${script[i - 1].t}, não em t=${script[i].t}.`,
        );
      }
    }
  }

  /**
   * Instante em que o chefão entra — o modo treino salta para cá.
   *
   * É de INSTÂNCIA, não estático. Enquanto só existia a Fase 1, um `static` que lia
   * STAGE_1 dava a resposta certa por acidente; com duas fases ele mandaria o treino da
   * Fase 2 para o relógio do chefão da Fase 1.
   */
  get bossTime(): number {
    const boss = this.script.find((e) => e.type === 'boss');
    return boss ? boss.t : 0;
  }

  /**
   * Descarta tudo o que aconteceria antes de `t`, sem executar.
   * É o que permite treinar o chefão sem jogar a fase inteira antes.
   */
  skipTo(t: number): void {
    while (this.next < this.script.length && this.script[this.next].t < t) this.next++;
  }

  /** @returns os eventos que devem disparar agora. */
  update(elapsed: number): StageEvent[] {
    const due: StageEvent[] = [];

    while (this.next < this.script.length && this.script[this.next].t <= elapsed) {
      due.push(this.script[this.next]);
      this.next++;
    }

    return due;
  }
}
