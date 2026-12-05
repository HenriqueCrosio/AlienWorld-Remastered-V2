// THE SOUND CATALOGUE × THE CODE (01/12, the sound review): which catalogue names the code never plays (orphans — dead
// weight in the boot), which names the code plays that the catalogue lacks (silence at runtime), and which sound files
// in public/sfx no catalogue entry uses. Static: the literal names in `Som.tocar/laco/fluxo/calar/tocando/emSequencia`
// and in the rule modules that return names; names built at runtime (`${…}`) are listed apart, by their fixed prefix.
// node --experimental-transform-types scripts/_som/_cruzar-catalogo.mts
import fs from 'node:fs';
import path from 'node:path';
import { SONS, FLUXOS } from '../../src/som/catalogoSons.ts';

const RAIZ = 'src';
const arquivos: string[] = [];
const andar = (d: string) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) andar(p);
    else if (/\.ts$/.test(e.name)) arquivos.push(p);
  }
};
andar(RAIZ);

const nomes = new Set([...Object.keys(SONS), ...Object.keys(FLUXOS)]);
const NOME = /^[a-z][a-z0-9]*(\.[a-z][a-zA-Z0-9]*){1,3}$/;
const literais = new Map<string, Set<string>>(); // name → files
const dinamicos = new Map<string, Set<string>>(); // `${prefix}` → files
for (const a of arquivos) {
  if (a.endsWith('catalogoSons.ts')) continue;
  const txt = fs.readFileSync(a, 'utf8');
  // every quoted string that looks like a sound name
  for (const m of txt.matchAll(/'([a-z][a-z0-9]*(?:\.[a-z][a-zA-Z0-9]*){1,3})'/g)) {
    const n = m[1];
    if (!NOME.test(n)) continue;
    // only names whose first segment is a catalogue group (skips 'Phaser.Math'-like noise and data keys)
    const grupo = n.split('.')[0];
    if (![...nomes].some((k) => k.startsWith(`${grupo}.`))) continue;
    if (!literais.has(n)) literais.set(n, new Set());
    literais.get(n)!.add(a.replace(/\\/g, '/'));
  }
  for (const m of txt.matchAll(/`([a-z][a-z0-9]*(?:\.[a-zA-Z0-9]*)*\.?)\$\{/g)) {
    const pre = m[1];
    const grupo = pre.split('.')[0];
    if (![...nomes].some((k) => k.startsWith(`${grupo}.`))) continue;
    if (!dinamicos.has(pre)) dinamicos.set(pre, new Set());
    dinamicos.get(pre)!.add(a.replace(/\\/g, '/'));
  }
}

const tocadosDinamicamente = (n: string) => [...dinamicos.keys()].some((pre) => n.startsWith(pre));
const orfaos = [...nomes].filter((n) => !literais.has(n) && !tocadosDinamicamente(n)).sort();
const faltam = [...literais.keys()].filter((n) => !nomes.has(n)).sort();

// files on disk no catalogue entry points to
const usados = new Set(Object.values(SONS).map((d) => d.arquivo));
const soltos: string[] = [];
const andarSfx = (d: string, rel = '') => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) andarSfx(p, r);
    else if (e.name.endsWith('.ogg')) {
      const sem = r.replace(/\.ogg$/, '');
      if (!usados.has(sem)) soltos.push(sem);
    }
  }
};
andarSfx('public/sfx');

console.log(`catálogo: ${nomes.size} nomes (${Object.keys(SONS).length} sons + ${Object.keys(FLUXOS).length} fluxos)`);
console.log(`\nÓRFÃOS — no catálogo, nenhum código toca (${orfaos.length}):`);
for (const n of orfaos) console.log(`  ${n}  → ${SONS[n]?.arquivo ?? '(fluxo)'}`);
console.log(`\nFALTAM — o código cita, o catálogo não tem (${faltam.length}):`);
for (const n of faltam) console.log(`  ${n}  ← ${[...literais.get(n)!].join(', ')}`);
console.log(`\nDINÂMICOS — nomes montados no código (prefixos):`);
for (const [p, fs_] of dinamicos) console.log(`  ${p}…  ← ${[...fs_].join(', ')}`);
console.log(`\nARQUIVOS SOLTOS em public/sfx, sem entrada no catálogo (${soltos.length}):`);
for (const s of soltos) console.log(`  ${s}`);
