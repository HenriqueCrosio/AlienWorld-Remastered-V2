import type { Raridade } from '../raridade';

/**
 * O CATÁLOGO — as 24 cartas de 01/10 (spec `2026-10-01-catalogo-cartas-design.md` §3; ícones em 02/10), 20 desde 28/11.
 *
 * 28/11 (o rebalanceamento, etapa 4 — ele: *"sair do meio do caminho e aproximar a alguma mecânica que já deu certo"*):
 * com 7 escolhas por campanha, cada escolha tem de mudar o jogo. Saíram o MÍSSIL e o FLARE (a bomba já é a arma de
 * tecla; o flare soltava para trás, onde nada vem) e os PROPULSORES (+12% não se sente, e num jogo de desvio velocidade
 * é controle); o EM CADEIA entrou na Combustão; a Sobrecarga exige só o Elétrico; o Triplo, a Explosão Maior e a
 * Recarga voltaram como NÍVEL II da carta de origem (`nivel`, o modelo de Vampire Survivors); a Cadência +30%, máx. 2.
 *
 * Módulo PURO (sem Phaser): o teste do catálogo (`scripts/test-catalogo-cartas.mjs`) importa daqui, em node. O jogo
 * importa de `cartas.ts`, que reexporta.
 *
 * Os números dos efeitos são PROVISÓRIOS (calibragem, frente C) e moram em quem aplica a carta, não aqui. Nenhum nome
 * passa de 14 letras: a letra da mesa é UMA só para todas (spec da mesa §3.2) — o "FRAGMENTAÇÃO" (Ç + Ã) encolhia as 24.
 */

export type Categoria = 'arma' | 'efeito' | 'defesa' | 'movimento';

export interface CartaDef {
  id: string;
  nome: string;
  /** UMA linha curta — cabe em ~16 caracteres por linha, duas linhas no máximo. */
  texto: string;
  /** O efeito em UMA linha só, em caixa alta (a carta compacta; referência: Deep Rock Galactic: Survivor). */
  curto: string;
  /** O texto da FICHA do Arquivo, para o jogador: até 3 linhas, sem número — os números vêm de `numerosCartas` (spec
   * 2026-10-04-arquivo-de-cartas §4.1). */
  descricao: string;
  categoria: Categoria;
  raridade: Raridade;
  /** Quantas vezes pode ser escolhida. */
  max: number;
  /** Só aparece com esta carta já na mão. */
  requer?: string;
  /**
   * Some da mesa quando esta outra já foi escolhida. Era o Duplo depois do Triplo; desde 27/11 o Triplo EXIGE o Duplo
   * (`requer`), e nenhuma carta usa este campo — a regra fica para uma carta futura.
   */
  excluiSe?: string;
  /** Não aparece na Fase 1 (voo por impulso). */
  semF1?: boolean;
  /** 28/11: o NÍVEL da carta de origem (`requer`) que esta carta sobe — 2 = "II" no nome. */
  nivel?: 2;
}

export const CARTAS: Record<string, CartaDef> = {
  // ─── 🔫 ARMAMENTO (5) ───
  WPN_001: { id: 'WPN_001', nome: 'TIRO DUPLO', texto: 'dispara 2\nprojéteis', curto: '2 PROJÉTEIS', descricao: 'Dispara dois tiros paralelos.', categoria: 'arma', raridade: 'comum', max: 1 },
  // 28/11 — o NÍVEL II do Duplo (era o TIRO TRIPLO, que já exigia o Duplo).
  WPN_002: { id: 'WPN_002', nome: 'TIRO DUPLO II', texto: 'dispara 3\nem leque', curto: '3 EM LEQUE', descricao: 'O tiro duplo vira três tiros em leque.', categoria: 'arma', raridade: 'incomum', max: 1, requer: 'WPN_001', nivel: 2 },
  // 28/11 — +30%, no máx. 2 (era +15%, no máx. 3: o jogador não sentia a escolha).
  WPN_004: { id: 'WPN_004', nome: 'CADÊNCIA', texto: '+30% de\ncadência', curto: '+30% CADÊNCIA', descricao: 'Aumenta a cadência de tiro. Acumula.', categoria: 'arma', raridade: 'comum', max: 2 },
  WPN_007: { id: 'WPN_007', nome: 'PERFURANTE', texto: 'atravessa\ninimigos', curto: 'ATRAVESSA INIMIGOS', descricao: 'O tiro atravessa inimigos, perdendo força a cada um.', categoria: 'arma', raridade: 'incomum', max: 1 },
  WPN_008: { id: 'WPN_008', nome: 'TIRO PESADO', texto: 'dano x2,\nmais lento', curto: 'DANO x2', descricao: 'Tiro mais lento e mais forte, que empurra o inimigo para trás.', categoria: 'arma', raridade: 'epica', max: 1 },
  WPN_010: { id: 'WPN_010', nome: 'DRONE AUXILIAR', texto: 'drone que\natira', curto: 'DRONE QUE ATIRA', descricao: 'Um drone escolta a nave e atira nos inimigos próximos.', categoria: 'arma', raridade: 'incomum', max: 1 },
  // ─── 💥 EFEITO (7) ───
  EFF_001: { id: 'EFF_001', nome: 'EXPLOSIVO', texto: 'explode ao\nacertar', curto: 'EXPLODE AO ACERTAR', descricao: 'Os tiros explodem no impacto e causam dano em área.', categoria: 'efeito', raridade: 'incomum', max: 1 },
  // 28/11 — o NÍVEL II do Explosivo (era a EXPLOSÃO MAIOR).
  EFF_002: { id: 'EFF_002', nome: 'EXPLOSIVO II', texto: 'explosões\nmaiores', curto: 'EXPLOSÕES MAIORES', descricao: 'Aumenta o raio das suas explosões.', categoria: 'efeito', raridade: 'rara', max: 1, requer: 'EFF_001', nivel: 2 },
  EFF_003: { id: 'EFF_003', nome: 'FRAGMENTADO', texto: 'solta\nestilhaços', curto: 'SOLTA ESTILHAÇOS', descricao: 'As explosões lançam estilhaços para a frente.', categoria: 'efeito', raridade: 'rara', max: 1, requer: 'EFF_001' },
  EFF_004: { id: 'EFF_004', nome: 'INCENDIÁRIO', texto: 'chance de\nincendiar', curto: 'PODE INCENDIAR', descricao: 'Os tiros podem incendiar o inimigo, causando dano contínuo.', categoria: 'efeito', raridade: 'incomum', max: 1 },
  // 28/11 — a COMBUSTÃO levou o EM CADEIA para dentro: a explosão do queimado incendeia quem pega, e o fogo corre.
  EFF_006: { id: 'EFF_006', nome: 'COMBUSTÃO', texto: 'queimado\nexplode', curto: 'QUEIMADO EXPLODE', descricao: 'Inimigos que morrem em chamas explodem e incendeiam os vizinhos.', categoria: 'efeito', raridade: 'epica', max: 1, requer: 'EFF_004' },
  EFF_011: { id: 'EFF_011', nome: 'ELÉTRICO', texto: 'choque que\ntrava', curto: 'CHOQUE QUE TRAVA', descricao: 'Os tiros podem eletrificar o inimigo, paralisando-o.', categoria: 'efeito', raridade: 'incomum', max: 1 },
  EFF_012: { id: 'EFF_012', nome: 'ARCO EM CADEIA', texto: 'o choque\nsalta', curto: 'CHOQUE SALTA', descricao: 'O choque salta para os inimigos próximos.', categoria: 'efeito', raridade: 'rara', max: 1, requer: 'EFF_011' },
  // 28/11 — exige só o ELÉTRICO (era o Arco): a árvore elétrica tem 2 andares, o Arco OU a Sobrecarga em cima.
  EFF_013: { id: 'EFF_013', nome: 'SOBRECARGA', texto: 'eletrificado\nexplode', curto: 'ELETRIFICADO EXPLODE', descricao: 'Inimigos eletrificados soltam um pulso ao morrer.', categoria: 'efeito', raridade: 'epica', max: 1, requer: 'EFF_011' },
  // ─── 🛡️ DEFESA (5, dentro das 3 vidas) ───
  DEF_001: { id: 'DEF_001', nome: 'CASCO', texto: 'absorve 1\ngolpe', curto: 'ABSORVE 1 GOLPE', descricao: 'Absorve um golpe sem perder vida. Recarrega com o tempo, até um limite por fase.', categoria: 'defesa', raridade: 'incomum', max: 1 },
  // 28/11 — o NÍVEL II do Casco (era a RECARGA).
  DEF_002: { id: 'DEF_002', nome: 'CASCO II', texto: 'o casco\nvolta rápido', curto: 'CASCO VOLTA RÁPIDO', descricao: 'O casco recarrega mais rápido.', categoria: 'defesa', raridade: 'incomum', max: 1, requer: 'DEF_001', nivel: 2 },
  DEF_003: { id: 'DEF_003', nome: 'VIDA EXTRA', texto: '+1 vida', curto: '+1 VIDA', descricao: 'Concede uma vida extra.', categoria: 'defesa', raridade: 'incomum', max: 1 },
  DEF_004: { id: 'DEF_004', nome: 'CASCO REATIVO', texto: 'casco partido\nexplode', curto: 'CASCO EXPLODE', descricao: 'Ao quebrar, o casco explode e fere os inimigos próximos.', categoria: 'defesa', raridade: 'rara', max: 1, requer: 'DEF_001' },
  DEF_005: { id: 'DEF_005', nome: 'BOMBA EXTRA', texto: '+1 bomba', curto: '+1 BOMBA', descricao: 'Uma bomba a mais no estoque, renovada a cada vida.', categoria: 'defesa', raridade: 'comum', max: 2 },
  // ─── ⚡ MOVIMENTO (1) ───
  MOV_003: { id: 'MOV_003', nome: 'DASH', texto: 'avanço\ninvulnerável', curto: 'AVANÇO INVULNERÁVEL', descricao: 'Avanço rápido em que a nave fica intocável.', categoria: 'movimento', raridade: 'rara', max: 1, semF1: true },
};

/**
 * TODAS têm ícone: os aprovados em 02/10 (`folhas/2026-10-01/pecas-novas/icones-finais`), instalados em
 * `sprites/cartas/icone-<id>.png`. Carregados no mundo (`BootScene`) e na camada HD (`BootHDScene`, onde a mesa mora).
 */
export const ICONES_CARTAS = Object.keys(CARTAS);
