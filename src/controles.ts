/**
 * O MAPA DE TECLAS (spec `2026-10-03-mapa-de-teclas-design.md`): o jogo pergunta por AÇÕES, nunca por teclas — o
 * desenho dos "action maps" das engines. As ações moram na MÃO ESQUERDA e valem igual para quem move no WASD ou nas
 * setas; os dois layouts mudam só o movimento.
 *
 * Sem Phaser (o teste roda em node): as teclas são os NOMES do `Phaser.Input.Keyboard.KeyCodes`.
 *
 * ⚠️ O SHIFT NÃO É TECLA DE FÁBRICA (07/12): cinco Shifts seguidos abrem o aviso das Teclas de Aderência do Windows, que
 * tira o teclado do jogo — e nenhuma página consegue bloquear. Quem quiser ainda o escolhe no menu de controles.
 *
 * ⚠️ NENHUM PERFIL USA CTRL: Ctrl+W fecha a aba e nenhuma página consegue bloquear. No WASD, segurar W e apertar a
 * bomba fecharia o jogo (a repetição do W chega como Ctrl+W).
 *
 * É o gancho do MENU DE CONTROLES (spec própria, junto com o áudio): ele só vai escrever em `aw.teclas`.
 */
import { rotuloDaTecla, type MapaTeclado } from './entrada/mapas.ts';

export type Acao = 'cima' | 'baixo' | 'esquerda' | 'direita' | 'flap' | 'tiro' | 'bomba' | 'dash';
export type Perfil = 'padrao' | 'classico';
export type Mapa = Record<Acao, readonly string[]>;

export const ACOES: readonly Acao[] = ['cima', 'baixo', 'esquerda', 'direita', 'flap', 'tiro', 'bomba', 'dash'];

/** WASD OU setas. O flap é o "para cima" da F1 (W / ↑) — o Espaço não faz flap desde 03/10. */
const MOVIMENTO = {
  cima: ['W', 'UP'],
  baixo: ['S', 'DOWN'],
  esquerda: ['A', 'LEFT'],
  direita: ['D', 'RIGHT'],
  flap: ['W', 'UP'],
} as const;

export const PERFIS: Record<Perfil, Mapa> = {
  // Espaço no polegar, Q e E dos dois lados do W (a bomba no Q desde 07/12 — era o Shift, ver acima). (O FLARE no F e o
  // MÍSSIL no Q / V saíram com as cartas em 28/11.)
  padrao: { ...MOVIMENTO, tiro: ['SPACE'], bomba: ['Q'], dash: ['E'] },
  // O old school do shmup (Z atira, X bomba) — *"para quem quer ter o prazer de jogar x/z"* (03/10).
  classico: { ...MOVIMENTO, tiro: ['Z'], bomba: ['X'], dash: ['C'] },
};

export const CHAVE_STORAGE = 'aw.teclas';
/** Emitted on `game.events` when the SETTINGS change the key profile: every live `InputReader` re-reads the map. */
export const EVENTO_TECLAS = 'pref:teclas';

const ehPerfil = (v: unknown): v is Perfil => v === 'padrao' || v === 'classico';

/** `?teclas=` na URL vence (e é gravado); senão o salvo; senão o padrão. */
export function resolverPerfil(salvo: string | null, busca: string): { perfil: Perfil; gravar: Perfil | null } {
  const pedido = new URLSearchParams(busca).get('teclas');
  if (ehPerfil(pedido)) return { perfil: pedido, gravar: pedido };
  return { perfil: ehPerfil(salvo) ? salvo : 'padrao', gravar: null };
}

export function perfilAtivo(): Perfil {
  let salvo: string | null = null;
  try {
    salvo = localStorage.getItem(CHAVE_STORAGE);
  } catch {
    // Sem storage (aba privada, bloqueado): fica o padrão.
  }
  const { perfil, gravar } = resolverPerfil(salvo, typeof location === 'undefined' ? '' : location.search);
  if (gravar) {
    try {
      localStorage.setItem(CHAVE_STORAGE, gravar);
    } catch {
      // Idem: a escolha vale só nesta visita.
    }
  }
  return perfil;
}

/**
 * O MAPA DO JOGADOR (14/11, bloco M2): as CONFIGURAÇÕES remapeiam as cinco ações, uma tecla cada. Quem o define é
 * `aplicarPreferencias.ts` (na abertura e a cada mudança); o movimento é sempre o de `MOVIMENTO`. `null` = o perfil de
 * `aw.teclas`, como antes (o teste em node e quem roda sem as preferências).
 */
let mapaDoJogador: Mapa | null = null;
export function definirMapaTeclado(m: MapaTeclado | null): void {
  mapaDoJogador = m && { ...MOVIMENTO, tiro: [m.tiro], bomba: [m.bomba], dash: [m.dash] };
}

export const mapaAtivo = (): Mapa => mapaDoJogador ?? PERFIS[perfilAtivo()];

/** O nome da tecla na tela ("ESPAÇO repete…"). */
export { rotuloDaTecla };
