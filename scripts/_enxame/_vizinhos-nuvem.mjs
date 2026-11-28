// CAN THE CHAIN CARDS JUMP INSIDE THE CLOUD? (28/11). The clouds the game makes (`nuvemDeDrones`, 1000 draws each) as
// they sit on screen once all are born (x = the drone's 70 px/s × the birth delay), against each effect's radius
// (centre to centre, as `CartasEmJogo.noRaio` measures; `numerosCartas.ts`). Per radius: the mean neighbours a drone
// has inside it, the share of drones with at least one, and the share of the cloud one kill can reach by jumping
// neighbour to neighbour (the connected group of the first drone hit). Compared with today's glued row (6 drones,
// 0.25 s apart). Ignores that drones move (they all fly at the same speed, so the cloud keeps its shape) and damage.
//   node --experimental-transform-types scripts/_enxame/_vizinhos-nuvem.mjs
import { nuvemDeDrones } from '../../src/systems/enxame.ts';

const RAIOS = [
  ['Explosivo', 18],
  ['Combustão', 26],
  ['Explosivo + Maior', 27],
  ['Sobrecarga', 30],
  ['Combustão + Maior', 39],
  ['Arco (salto)', 50],
];
const pontos = (n) => n.map(({ dt, y }) => ({ x: dt * 70, y }));
const fila = (k, esp) => Array.from({ length: k }, (_, i) => ({ x: i * esp * 70, y: 100 }));

function medir(conjuntos, r) {
  let viz = 0, comUm = 0, total = 0, alcance = 0;
  for (const p of conjuntos) {
    const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    for (const a of p) {
      const v = p.filter((b) => b !== a && d(a, b) <= r).length;
      viz += v;
      if (v > 0) comUm++;
      total++;
    }
    // the group one kill reaches, from a random first hit
    const ini = p[Math.floor(Math.random() * p.length)];
    const visto = new Set([ini]);
    const fila2 = [ini];
    while (fila2.length) {
      const a = fila2.pop();
      for (const b of p) if (!visto.has(b) && d(a, b) <= r) { visto.add(b); fila2.push(b); }
    }
    alcance += visto.size / p.length;
  }
  return { viz: viz / total, comUm: comUm / total, alcance: alcance / conjuntos.length };
}

// VARIANTS (only here, nothing in src): the cloud with a smaller minimum distance, and a cloud of CLUMPS (small glued
// groups of 3–4, like today's row, scattered over the height) — his rule of 17/10: glued enemies are on purpose.
function nuvemMin(count, dur, y0, y1, dmin) {
  const out = [];
  let t = 0;
  while (out.length < count && t++ < 5000) {
    const dt = Math.random() * dur, y = y0 + Math.random() * (y1 - y0);
    if (out.every((n) => Math.hypot((dt - n.dt) * 70, y - n.y) >= dmin)) out.push({ dt, y });
  }
  return out;
}
function nuvemCachos(count, dur, y0, y1) {
  const out = [];
  let t = 0;
  while (out.length < count && t++ < 5000) {
    const k = Math.min(count - out.length, 3 + Math.floor(Math.random() * 2));
    const dt0 = Math.random() * dur, yc = y0 + Math.random() * (y1 - y0);
    // a clump: k drones glued (0.22 s ≈ 15 px apart), slightly staggered in height
    const cacho = Array.from({ length: k }, (_, i) => ({ dt: dt0 + i * 0.22, y: Math.min(y1, Math.max(y0, yc + (Math.random() - 0.5) * 10)) }));
    if (out.every((n) => cacho.every((c) => Math.hypot((c.dt - n.dt) * 70, c.y - n.y) >= 26))) out.push(...cacho);
  }
  return out;
}
const CASOS = [
  ['VARIANTE: nuvem grande com distância mínima 14', Array.from({ length: 1000 }, () => pontos(nuvemMin(22, 2, 22, 186, 14)))],
  ['VARIANTE: nuvem grande de CACHOS (3–4 colados, 0,22 s)', Array.from({ length: 1000 }, () => pontos(nuvemCachos(22, 2, 22, 186)))],
  ['VARIANTE: nuvem média de CACHOS', Array.from({ length: 1000 }, () => pontos(nuvemCachos(12, 1.5, 22, 186)))],
  ['nuvem grande (22 em 2 s, y 22–186)', Array.from({ length: 1000 }, () => pontos(nuvemDeDrones(22, 2, 22, 186)))],
  ['nuvem média (12 em 1,5 s, y 22–186)', Array.from({ length: 1000 }, () => pontos(nuvemDeDrones(12, 1.5, 22, 186)))],
  ['nuvem média da F4 (12 em 1,5 s, y 64–152)', Array.from({ length: 1000 }, () => pontos(nuvemDeDrones(12, 1.5, 64, 152)))],
  ['a fila de antes (6 drones, 0,25 s)', [fila(6, 0.25)]],
];
for (const [nome, cj] of CASOS) {
  console.log(`\n${nome}`);
  for (const [carta, r] of RAIOS) {
    const m = medir(cj, r);
    console.log(`  ${carta.padEnd(18)} r ${String(r).padStart(2)}: ${m.viz.toFixed(1).padStart(4)} vizinhos em média · ${(m.comUm * 100).toFixed(0).padStart(3)}% têm ≥1 · um abate alcança ${(m.alcance * 100).toFixed(0).padStart(3)}% da formação`);
  }
}
