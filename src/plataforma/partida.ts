/**
 * THE ALIEN WORLD ON GINGA'S LEADERBOARD (07/12; the site's spec C and `docs/CONTRATO-DE-PARTIDA.md`, there).
 *
 * One played SESSION = one match (C1): it starts at the first stage played (from START or from CONTINUE) and ends with
 * the victory over the F4 (`vitoria`) or with the player leaving to the menu (`abandono`, the score where they stopped —
 * the Alien World has no final defeat: there is always another try). The progress goes at each stage's entry.
 *
 * Outside Ginga (5173, 4173, any page that does not frame it) the SDK does nothing. The practice and the dev shortcuts
 * never call here (the callers check).
 */
import { runId, sessaoContinuou, tentativas, type Reg } from '../campanha';
import { iniciarPartida, progresso, pronto, terminarPartida, type Resultado } from './ginga';

/** The game's version on the leaderboard (a match records it). */
export const VERSAO = '1.0';

let inicio: number | null = null;
/** the run of the open session: a START (a new id) begins a new session even if the last one never closed */
let runDaSessao: string | null = null;

/** Once, at boot: greets Ginga, if the game is inside it. */
export function ligarPlataforma(): void {
  pronto();
}

export type Momento = { fase: number; nave: string; conducao: string; pontos: number };

/**
 * A real stage's entry: starts the session if none is open (the first stage played since START or CONTINUE), then the
 * provisional score — the score this stage started with.
 */
export function entrouNaFase(reg: Reg, m: Momento): void {
  const run = runId(reg);
  if (inicio === null || runDaSessao !== run) {
    inicio = Date.now();
    runDaSessao = run;
    void iniciarPartida({
      versao: VERSAO,
      dados: { run, continuou: sessaoContinuou(reg), pontosDaEntrada: m.pontos },
    });
  }
  progresso({ pontuacao: m.pontos });
}

/** The session's end: the F4 won, or the player left to the menu. Nothing when no session is open. */
export function terminouSessao(reg: Reg, resultado: Resultado, m: Momento): void {
  if (inicio === null) return;
  const duracaoMs = Date.now() - inicio;
  inicio = null;
  runDaSessao = null;
  void terminarPartida({
    pontuacao: m.pontos,
    duracaoMs,
    resultado,
    dados: { fase: m.fase, nave: m.nave, conducao: m.conducao, tentativas: tentativas(reg) },
  });
}
