/**
 * THE PLAYTEST'S WAY TO THE DISK (05/12, spec 2026-12-05-playtest-registro §5): every line is POSTed, the moment it
 * happens, to the dev server's `/__playtest` (the `scripts/_playtest/gravador.mjs` plugin), which appends it to this
 * page load's file. Each line carries its order number `n` (the requests may land out of order) and the real time
 * `em`. A line that does not get there stays in `window.__playtest`, with one warning in the console.
 */
export interface Envio {
  readonly sessao: string;
  enviar(linha: Record<string, unknown>): void;
}

const dois = (n: number): string => String(n).padStart(2, '0');

export function criarEnvio(): Envio {
  const d = new Date();
  const sessao = `${dois(d.getHours())}-${dois(d.getMinutes())}-${dois(d.getSeconds())}`;
  const w = window as unknown as { __playtest: Record<string, unknown>[]; __playtestSessao: string };
  w.__playtest = [];
  w.__playtestSessao = sessao;
  let n = 0;
  let avisou = false;
  const perdeu = (linha: Record<string, unknown>, motivo: unknown): void => {
    w.__playtest.push(linha);
    if (avisou) return;
    avisou = true;
    console.warn('[playtest] a linha não chegou ao disco (fica em window.__playtest):', motivo);
  };
  return {
    sessao,
    enviar(dados) {
      const linha = { n: n++, em: new Date().toISOString(), ...dados };
      fetch('/__playtest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessao, linha }),
        keepalive: true,
      })
        .then((r) => {
          if (!r.ok) perdeu(linha, r.status);
        })
        .catch((e: unknown) => perdeu(linha, e));
    },
  };
}
