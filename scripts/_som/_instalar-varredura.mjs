// 02/12 — installs in public/sfx the sounds of the sweep he approved, each rebuilt from its ORIGINAL take: the TERMINUS (D), the
// ones that did not come through (`_clarear.mjs`), the Beast's whispers with the peak at −1 dBFS (they were installed at the
// ambience level and the player's ceiling ate what he asked for) and her beat, clean.   node scripts/_som/_instalar-varredura.mjs
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { CLAREAR, clarear } from './_clarear.mjs';
import { tratar } from './_som-tratar.mjs';
import { SONS } from '../../src/som/catalogoSons.ts';
const so = process.argv[2] ?? '';
if (!so) execFileSync('node', ['scripts/_som/_terminus-clareza.mjs', 'public/sfx/terminus-rotativa', '-5', '9', '2800', '-4'], { stdio: 'inherit' });
if (!so) for (const n of Object.keys(CLAREAR)) console.log(n.padEnd(26), JSON.stringify(clarear(n, join('public/sfx', SONS[n].arquivo))));
const B = 'assets/raw/sons/besta';
for (const [n, de, op] of [['besta.murmurio', 'besta.murmurio-G.flac', { laco: true, estereo: true }], ['besta.murmurio.olhos', 'besta.murmurio-F.flac', { laco: true, estereo: true }], ['besta.murmurio.saida', 'besta.murmurio-E.flac', { estereo: true }], ['besta.coracao.batida', 'besta.coracao.batida-P.wav', {}]])
  console.log(n.padEnd(26), JSON.stringify(tratar(join(B, de), join('public/sfx/besta', n), { camada: n.includes('murmurio') ? 'ambiente' : 'acao', aoPico: true, ...op })));
