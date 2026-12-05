// THE LIFE LADDER OF THE COMMON ENEMIES (28/11, rebalancing stage 3 — `src/data/vidaInimigos.ts`).
// From the root: node --experimental-transform-types scripts/test-vida-inimigos.mjs
import { VIDA_POR_FASE, vidaNaFase } from '../src/data/vidaInimigos.ts';

const falhas = [];
const conferir = (ok, msg, visto) => {
  console.log(`${ok ? 'OK  ' : 'FALHA'} ${msg}${ok ? '' : ` — visto: ${JSON.stringify(visto)}`}`);
  if (!ok) falhas.push(msg);
};
const fases = (k, base) => [1, 2, 3, 4].map((f) => vidaNaFase(k, f, base));

conferir(JSON.stringify(fases('batedor', 2)) === '[2,3,4,5]', 'o batedor: 2 · 3 · 4 · 5', fases('batedor', 2));
conferir(JSON.stringify(fases('sonda', 2)) === '[2,3,4,5]', 'a sonda: 2 · 3 · 4 · 5', fases('sonda', 2));
conferir(JSON.stringify(fases('drone', 2)) === '[2,2,2,2]', 'o drone fica 2 (a cadeia mata de um golpe)', fases('drone', 2));
conferir(JSON.stringify(fases('kamikaze', 2)) === '[2,2,2,2]', 'o kamikaze fica 2 ("apelões")', fases('kamikaze', 2));
for (const [k, hp] of [['canhoneira', 6], ['aguaViva', 10], ['cargueiro', 24], ['sentinela', 18]]) {
  conferir(fases(k, hp).every((v) => v === hp), `${k}: a vida de sempre (${hp})`, fases(k, hp));
}
conferir(vidaNaFase('batedor', 0, 2) === 2 && vidaNaFase('batedor', 9, 2) === 2, 'fora de 1–4 (o sandbox): a vida de sempre');
conferir(JSON.stringify(Object.keys(VIDA_POR_FASE).sort()) === '["batedor","sonda"]', 'só o batedor e a sonda na escada', Object.keys(VIDA_POR_FASE));

console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo');
process.exitCode = falhas.length ? 1 : 0;
