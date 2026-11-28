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
for (const [count, dur, y0, y1, nome] of [[30, 2, 22, 186, 'a grande'], [16, 1.5, 22, 186, 'a média'], [27, 2, 22, 168, 'a grande sobre o casco'], [12, 1.5, 64, 152, 'a média da F4']]) {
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
conferir(JSON.stringify(enxames(STAGE_2).map((e) => [e.t, e.count])) === JSON.stringify([[5, 16], [21, 16], [37, 16], [44, 30], [76, 30], [79.5, 30], [83, 30]]), 'F2: as médias (16) em 5, 21 e 37, a grande (30) em 44 e a SEQUÊNCIA de três grandes em 76, 79,5 e 83', enxames(STAGE_2).map((e) => [e.t, e.count]));
conferir(JSON.stringify(enxames(STAGE_3).map((e) => [e.t, e.count])) === JSON.stringify([[5, 16], [35, 16], [72, 27], [75.5, 27], [79, 27]]), 'F3: as médias (16) em 5 e 35, a SEQUÊNCIA de três grandes (27, sobre o casco) em 72, 75,5 e 79', enxames(STAGE_3).map((e) => [e.t, e.count]));
conferir(JSON.stringify(enxames(STAGE_4).map((e) => [e.t, e.count, e.y0, e.y1])) === JSON.stringify([[5, 12, 64, 152]]), 'F4: só a média em 5, na faixa sempre aberta do corredor de 126', enxames(STAGE_4));
conferir(boss(STAGE_2) === 110 && boss(STAGE_3) === 110 && boss(STAGE_4) === 118, 'os chefões: F2 e F3 em 110 (+8 da nuvem grande, +5 da sequência), F4 em 118 (igual)', [boss(STAGE_2), boss(STAGE_3), boss(STAGE_4)]);

// the trades: the drone waves the clouds took
const drones = (st) => st.filter((e) => e.type === 'wave' && e.kind === 'drone').map((e) => [e.t, e.count]);
conferir(drones(STAGE_2).length === 0, 'F2: todas as ondas de drone viraram nuvem (5, 21, 37) e a do pico (8) saiu', drones(STAGE_2));
conferir(!drones(STAGE_3).some(([t]) => t === 5 || t === 35 || t === 90 || t === 82), 'F3: as ondas de drone de 5, de 35 e do pico (8) saíram', drones(STAGE_3));
conferir(!drones(STAGE_4).some(([t]) => t === 5), 'F4: a onda de drone de 5 saiu', drones(STAGE_4));

// the stretches the script keeps empty on purpose stay empty of clouds
const nada = (st, a, b) => !enxames(st).some((e) => e.t + e.dur > a && e.t < b);
conferir(nada(STAGE_2, 13, 19) && nada(STAGE_2, 28, 36) && nada(STAGE_2, 52, 63) && nada(STAGE_2, 63, 76) && nada(STAGE_2, 105, 110), 'F2: nada nas apresentações sozinhas (o minerador 13–19, a mina sensora 28–36, a sentinela 63–76), no cargueiro (52–63) nem no silêncio antes da Capitânia');
conferir(nada(STAGE_3, 37.5, 63) && nada(STAGE_3, 63, 72) && nada(STAGE_3, 104, 110), 'F3: nada no quadro vazio do rabo, na virada, no respiro pós-aranha nem no silêncio');
conferir(nada(STAGE_4, 9, 118), 'F4: nada do tubo em diante');

// the F3 Act 2 shifted whole: the arena sky still in the silence before the Serpent
const ceu = STAGE_3.find((e) => e.type === 'ceu').t;
conferir(ceu === 104 && STAGE_3.filter((e) => e.type === 'terrain' && e.rate === 0).some((e) => e.t === 104), 'F3: o céu da arena e o fim dos lança-mísseis no silêncio (104)', { ceu });

console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\ntudo certo');
process.exitCode = falhas.length ? 1 : 0;
