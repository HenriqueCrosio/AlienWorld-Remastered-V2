// A COPY of ginga/sdk/ginga-sdk.ts (the Ginga site's repository, docs/CONTRATO-DE-PARTIDA.md) — 07/12. Do not edit
// here: change it there and copy it again.

/**
 * THE GINGA SDK — protocol `ginga/1` (docs/CONTRATO-DE-PARTIDA.md). No dependencies: copy this file into your game.
 *
 * The game talks only to the PAGE that frames it (postMessage); it never sees the player's login nor the site's API.
 * Outside Ginga (the game opened directly, on localhost, anywhere) everything here does nothing: `iniciarPartida`
 * resolves `false` and `terminarPartida` resolves `null`, so the same build runs everywhere.
 *
 *   pronto()                                                   once, when the game has loaded
 *   iniciarPartida({ versao, dados })            → boolean     a played session begins (C1)
 *   progresso({ pontuacao, dados })                            the provisional score (at each stage's entry, C5)
 *   terminarPartida({ pontuacao, duracaoMs, resultado, dados }) → { aceita, posicao } | { aceita: false, motivo } | null
 */

export const PROTOCOLO = 'ginga/1';

export type Resultado = 'vitoria' | 'derrota' | 'abandono';
export type DadosDaPartida = Record<string, string | number | boolean>;
export type RespostaDaPartida = { aceita: true; posicao: number | null } | { aceita: false; motivo: string };

type Mensagem = { protocolo?: unknown; tipo?: unknown; pedido?: unknown; posicao?: unknown; motivo?: unknown };

const ESPERA_DO_OLA_MS = 4000;
const ESPERA_DA_RESPOSTA_MS = 15000;

let origemDaPagina: string | null = null;
let ola: Promise<boolean> | null = null;
let aoOla: ((sim: boolean) => void) | null = null;
let contador = 0;
const pendentes = new Map<number, (m: Mensagem) => void>();

function emoldurado(): boolean {
  try {
    return typeof window !== 'undefined' && window.parent !== window;
  } catch {
    return false;
  }
}

function escutar(): void {
  window.addEventListener('message', (e: MessageEvent) => {
    if (e.source !== window.parent) return;
    const m = e.data as Mensagem;
    if (!m || m.protocolo !== PROTOCOLO || typeof m.tipo !== 'string') return;
    if (m.tipo === 'ola') {
      // the page greets with its own origin: from now on, the game answers only to it
      if (!origemDaPagina) origemDaPagina = e.origin;
      aoOla?.(true);
      return;
    }
    if (e.origin !== origemDaPagina || typeof m.pedido !== 'number') return;
    pendentes.get(m.pedido)?.(m);
    pendentes.delete(m.pedido);
  });
}

/**
 * The handshake: the game says `pronto` (nothing in it), the page answers `ola`. False when there is no Ginga around.
 * A LATE `ola` (a slow page: it answers after the wait) still turns the SDK on — the origin is what decides.
 */
function esperarOla(): Promise<boolean> {
  if (origemDaPagina) return Promise.resolve(true);
  if (!emoldurado()) return Promise.resolve(false);
  if (!ola) {
    escutar();
    ola = new Promise<boolean>((resolver) => {
      aoOla = resolver;
      setTimeout(() => resolver(origemDaPagina !== null), ESPERA_DO_OLA_MS);
    });
    window.parent.postMessage({ protocolo: PROTOCOLO, tipo: 'pronto' }, '*');
  }
  return ola;
}

async function pedir(tipo: string, corpo: Record<string, unknown>): Promise<Mensagem | null> {
  if (!(await esperarOla()) || !origemDaPagina) return null;
  const pedido = ++contador;
  const destino = origemDaPagina;
  return new Promise<Mensagem | null>((resolver) => {
    const prazo = setTimeout(() => {
      pendentes.delete(pedido);
      resolver(null);
    }, ESPERA_DA_RESPOSTA_MS);
    pendentes.set(pedido, (m) => {
      clearTimeout(prazo);
      resolver(m);
    });
    window.parent.postMessage({ protocolo: PROTOCOLO, tipo, pedido, ...corpo }, destino);
  });
}

/** Once, when the game has loaded: greets the page (if there is one). */
export function pronto(): void {
  void esperarOla();
}

/** Whether the game is inside Ginga (after the handshake). */
export const naGinga = (): boolean => origemDaPagina !== null;

/** A played session begins. True when the site opened a match for the signed-in player. */
export async function iniciarPartida(o: { versao: string; dados?: DadosDaPartida }): Promise<boolean> {
  const r = await pedir('iniciar', { versao: o.versao, dados: o.dados ?? {} });
  return r?.tipo === 'partida_aberta';
}

/** The provisional score — at each stage's entry. Fire and forget. */
export function progresso(o: { pontuacao: number; dados?: DadosDaPartida }): void {
  if (!origemDaPagina) return;
  window.parent.postMessage({ protocolo: PROTOCOLO, tipo: 'progresso', pontuacao: o.pontuacao, dados: o.dados ?? {} }, origemDaPagina);
}

/** The session ends. The site answers with the place in the main leaderboard, or why it refused; null outside Ginga. */
export async function terminarPartida(o: {
  pontuacao: number;
  duracaoMs: number;
  resultado: Resultado;
  dados?: DadosDaPartida;
}): Promise<RespostaDaPartida | null> {
  const r = await pedir('terminar', { pontuacao: o.pontuacao, duracaoMs: o.duracaoMs, resultado: o.resultado, dados: o.dados ?? {} });
  if (!r) return null;
  if (r.tipo === 'partida_aceita') return { aceita: true, posicao: typeof r.posicao === 'number' ? r.posicao : null };
  return { aceita: false, motivo: typeof r.motivo === 'string' ? r.motivo : 'recusada' };
}
