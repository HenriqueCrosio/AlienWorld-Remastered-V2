// THE DRONE CLOUD (28/11, rebalancing stage 3 — `src/systems/enxame.ts` and the `enxame` events of the phases).
// From the root: node --experimental-transform-types scripts/test-enxame.mjs
import { nuvemDeDrones, ENXAME_DIST_MIN } from '../src/systems/enxame.ts';
import { STAGE_1, STAGE_2, STAGE_3, STAGE_4 } from '../src/systems/StageDirector.ts';

const falhas = [];
const conferir = (ok, msg, visto) => {
  console.log(`${ok ? 'OK  ' : 'FALHA'} ${msg}${visto !== undefined ? ` → ${JSON.stringify(visto)}` : ''}`);
  if (!ok) falhas.push(msg);
};
const semente = (s) => () => {
  s = (s * 16807) % 2147483647;
  return s / 2147483647;
};

// ── the cloud, pure ──
// (01/12: the medium 16 → 20; the F4's second medium, in the 112 corridor's band 74–142)
for (const [count, dur, y0, y1, nome] of [[38, 2.5, 22, 186, 'a grande'], [25, 1.9, 22, 186, 'a média'], [34, 2.5, 22, 168, 'a grande sobre o casco'], [15, 1.9, 64, 152, 'a média da F4'], [15, 1.9, 74, 142, 'a média da F4 no corredor de 112']]) {
  let pior = Infinity, cheias = 0, dentro = true, emOrdem = true, noTempo = true;
  for (let s = 1; s <= 200; s++) {
    const n = nuvemDeDrones(count, dur, y0, y1, semente(s));
    if (n.length === count) cheias++;
    for (let i = 0; i < n.length; i++) {
      if (n[i].y < y0 || n[i].y > y1) dentro = false;
      if (n[i].dt < 0 || n[i].dt > dur) noTempo = false;
      if (i && n[i].dt < n[i - 1].dt) emOrdem = false;
      for (let j = 0; j < i; j++) pior = Math.min(pior, Math.hypot((n[i].dt - n[j].dt) * 70, n[i].y - n[j].y));
    }
  }
  conferir(cheias === 200, `${nome} (${count} em ${dur} s, y ${y0}–${y1}): sempre nascem todos`, { cheias });
  conferir(pior >= ENXAME_DIST_MIN, `${nome}: nunca a menos de ${ENXAME_DIST_MIN} px um do outro`, { pior: +pior.toFixed(1) });
  conferir(dentro && noTempo && emOrdem, `${nome}: dentro da faixa, dentro do tempo, em ordem`, { dentro, noTempo, emOrdem });
}

// ── the phases ──
const enxames = (st) => st.filter((e) => e.type === 'enxame');
const boss = (st) => st.find((e) => e.type === 'boss').t;
const ordenado = (st) => st.every((e, i) => i === 0 || e.t >= st[i - 1].t);
for (const [nome, st] of [['F1', STAGE_1], ['F2', STAGE_2], ['F3', STAGE_3], ['F4', STAGE_4]]) conferir(ordenado(st), `${nome}: o roteiro em ordem de tempo`);

conferir(enxames(STAGE_1).length === 0, 'F1: sem enxame (a fase do flap fica como está)');
// 01/12 (him: *"a partir da F2 até F4 (F4 em alguns lugares)"*): the mediums of the F2 and the F3 16 → 20; the F4 gets
// a second medium at 30 (the row of 6 it replaced), in the 112 corridor's band
// 01/12, later (him: *"depois popule as fases com os drones"*, the spots he chose from the sheet): the F2 a new medium
// at 62 in a +6 s stretch (everything after it +6); the F3 a new medium at 22.5 and the row of 57 → a medium; the F4 a
// new medium at 17 in a +5 s stretch (everything after it +5)
conferir(JSON.stringify(enxames(STAGE_2).map((e) => [e.t, e.count])) === JSON.stringify([[5, 25], [21, 25], [37, 25], [44, 38], [62, 25], [82, 38], [85.5, 38], [89, 38]]), 'F2 (04/12, a passada: um quarto maiores): as médias (25) em 5, 21, 37 e 62 (nova, +6 s), a grande (38) em 44 e a SEQUÊNCIA de três grandes em 82, 85,5 e 89', enxames(STAGE_2).map((e) => [e.t, e.count]));
conferir(JSON.stringify(enxames(STAGE_3).map((e) => [e.t, e.count, e.y1])) === JSON.stringify([[5, 25, undefined], [22.5, 25, undefined], [35, 25, undefined], [57, 25, 168], [72, 34, 168], [75.5, 34, 168], [79, 34, 168]]), 'F3: as médias (25) em 5, 22,5 (nova, sobre as águas-vivas), 35 e 57 (a fila do Ato 2, sobre o casco), a SEQUÊNCIA de três grandes (34, sobre o casco) em 72, 75,5 e 79', enxames(STAGE_3).map((e) => [e.t, e.count, e.y1]));
conferir(JSON.stringify(enxames(STAGE_4).map((e) => [e.t, e.count, e.y0, e.y1])) === JSON.stringify([[5, 15, 64, 152], [17, 15, 74, 142], [35, 15, 74, 142]]), 'F4: a média (15) em 5 (corredor de 126), a de 17 (nova, +5 s, com as minas sensoras) e a de 35 (corredor de 112)', enxames(STAGE_4));
conferir(boss(STAGE_2) === 116 && boss(STAGE_3) === 110 && boss(STAGE_4) === 123, 'os chefões: F2 em 116 (+6 da nuvem de 62), F3 em 110 (igual), F4 em 123 (+5 da nuvem de 17)', [boss(STAGE_2), boss(STAGE_3), boss(STAGE_4)]);

// the trades: the drone waves the clouds took
const drones = (st) => st.filter((e) => e.type === 'wave' && e.kind === 'drone').map((e) => [e.t, e.count]);
conferir(drones(STAGE_2).length === 0, 'F2: todas as ondas de drone viraram nuvem (5, 21, 37) e a do pico (8) saiu', drones(STAGE_2));
conferir(!drones(STAGE_3).some(([t]) => t === 5 || t === 35 || t === 90 || t === 82), 'F3: as ondas de drone de 5, de 35 e do pico (8) saíram', drones(STAGE_3));
conferir(!drones(STAGE_3).some(([t]) => t === 57), 'F3: a fila de 57 (a abertura do Ato 2) virou nuvem', drones(STAGE_3));
conferir(!drones(STAGE_4).some(([t]) => t === 5 || t === 35), 'F4: as ondas de drone de 5 e de 30 (hoje 35) saíram', drones(STAGE_4));
conferir(drones(STAGE_3).some(([t]) => t === 42) && drones(STAGE_4).some(([t]) => t === 22) && drones(STAGE_4).some(([t]) => t === 105), 'as filas que ficam: F3 42 (o quadro vazio do rabo), F4 22 (antes da larva sozinha) e 105 (com a larva)', [drones(STAGE_3), drones(STAGE_4)]);

// the stretches the script keeps empty on purpose stay empty of clouds
const nada = (st, a, b) => !enxames(st).some((e) => e.t + e.dur > a && e.t < b);
conferir(nada(STAGE_2, 13, 19) && nada(STAGE_2, 28, 36) && nada(STAGE_2, 52, 62) && nada(STAGE_2, 69, 82) && nada(STAGE_2, 111, 116), 'F2: nada nas apresentações sozinhas (o minerador 13–19, a mina sensora 28–36, a sentinela e a mesa 69–82), no cargueiro (52–62) nem no silêncio antes da Capitânia');
conferir(nada(STAGE_3, 37.5, 57) && nada(STAGE_3, 63, 72) && nada(STAGE_3, 104, 110), 'F3: nada no quadro vazio do rabo, na virada, no respiro pós-aranha nem no silêncio');
conferir(nada(STAGE_4, 9, 17) && nada(STAGE_4, 19, 35) && nada(STAGE_4, 37, 123), 'F4: nada no tubo sozinho, na larva sozinha, na água, no golfinho nem do meio em diante — só as médias de 5, 17 e 35');
// the F2's middle card table and the F4's moved with their stretches (the lone sentinel stays before it)
// (read from the source: `CartasEmJogo` pulls Phaser in, so it is not importable here)
const { readFileSync } = await import('node:fs');
const mesas = readFileSync(new URL('../src/systems/CartasEmJogo.ts', import.meta.url), 'utf8').match(/const MESA_NO_TEMPO[^=]*= \{([^}]*)\}/)?.[1] ?? '';
conferir(/\b2: 76\b/.test(mesas) && /\b4: 93\b/.test(mesas), 'as mesas do meio andaram junto: F2 70 → 76, F4 88 → 93', mesas.trim());

// the F3 Act 2 shifted whole: the arena sky still in the silence before the Serpent
const ceu = STAGE_3.find((e) => e.type === 'ceu').t;
conferir(ceu === 104 && STAGE_3.filter((e) => e.type === 'terrain' && e.rate === 0).some((e) => e.t === 104), 'F3: o céu da arena e o fim dos lança-mísseis no silêncio (104)', { ceu });

console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo');
process.exitCode = falhas.length ? 1 : 0;
