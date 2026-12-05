// THE PLAYTEST READING, the command (spec 2026-12-05-playtest-registro §6).
//   node scripts/_playtest/ler.mjs <arquivo.jsonl | pasta> [mais…]
// Writes `leitura.md` next to the first input and prints it. Sessions marked `teste` (the in-game test) are skipped.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { lerJsonl, montarLeitura } from './leitura.mjs';

const entradas = process.argv.slice(2);
if (!entradas.length) {
  console.error('uso: node scripts/_playtest/ler.mjs <arquivo.jsonl | pasta> [mais…]');
  process.exit(2);
}
const arquivos = entradas.flatMap((e) =>
  statSync(e).isDirectory() ? readdirSync(e).filter((f) => f.endsWith('.jsonl')).sort().map((f) => join(e, f)) : [e],
);
const sessoes = [];
for (const a of arquivos) {
  const { linhas, quebradas } = lerJsonl(readFileSync(a, 'utf8'));
  if (linhas.find((l) => l.tipo === 'sessao')?.teste) continue;
  sessoes.push({ arquivo: basename(a), linhas, quebradas });
}
const md = montarLeitura(sessoes);
const destino = join(statSync(entradas[0]).isDirectory() ? entradas[0] : dirname(entradas[0]), 'leitura.md');
writeFileSync(destino, md, 'utf8');
console.log(md);
console.log(`\n(gravado em ${destino})`);
