// 03/12 — THE LIVING WORLD (`src/som/regrasMundo.ts`), the pure rules: every sound it names exists and is brought by its stage; one thing starts at a time;
// nothing under a blast; the far scenes whole and in order, and silent around a boss; all heard before one comes back; the ship answers a blow and limps on
// the last life; another place leaves the old one's events behind; and no stage has the holes it had.
//   node --experimental-transform-types scripts/test-mundo.mjs [pasta-do-src]
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const src = process.argv[2] ?? 'src'; const imp = (f) => import(pathToFileURL(resolve(src, f)).href);
const { CENAS, CENA_DEPOIS, LUGARES_DA_FASE, MUNDOS, NAVE, RITMO, RelogioDoMundo, deriva, motorTosse, motorVivo, sonsDaCena, sonsDoMundo } = await imp('som/regrasMundo.ts'); const { SONS } = await imp('som/catalogoSons.ts');
let falhas = 0; const ok = (c, m, e) => { console.log(`${c ? '✔' : '✘'} ${m}${!c && e !== undefined ? `  ${JSON.stringify(e)}` : ''}`); if (!c) falhas++; };
const semente = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647; const DT = 1 / 60;
const q = (o = {}) => ({ lugar: 'f2', nave: 'xaelo', chefe: false, ocupado: false, cheio: false, avariada: false, golpe: false, ...o });
const corre = (r, s, f) => { const d = []; for (let t = 0; t < s; t += DT) for (const x of r.passo(DT, q(typeof f === 'function' ? f(t) : f))) d.push({ t, ...x }); return d; };
{
  const todos = Object.keys(MUNDOS).flatMap((l) => sonsDoMundo([l], 'xaelo')).concat(sonsDoMundo([], 'terminus'), sonsDoMundo([], 'charybdis'));
  ok(todos.every((n) => SONS[n]?.sobDemanda), 'every sound of the world is in the catalogue, brought by its stage', [...new Set(todos.filter((n) => !SONS[n]?.sobDemanda))]);
  for (const c of Object.keys(CENAS)) todos.push(...sonsDaCena(c, 'xaelo')); const usados = new Set(todos); ok(Object.keys(SONS).filter((n) => n.startsWith('mundo.')).every((n) => usados.has(n)), 'and none was made for nothing', Object.keys(SONS).filter((n) => n.startsWith('mundo.') && !usados.has(n)));
  ok(Object.values(MUNDOS).flatMap((m) => m.camadas).every((c) => SONS[c.nome].laco && SONS[c.nome].camada === 'ambiente') && Object.values(NAVE).every((n) => SONS[n.laco].laco && SONS[n.laco].camada === 'motor'), 'the layers are loops of the place, the ship\'s of the engine\'s');
  const das = [...Object.values(LUGARES_DA_FASE).flat(), ...Object.values(CENAS).flatMap((c) => c.lugares), 'cut.doca.vazia']; ok(das.length === Object.keys(MUNDOS).length && das.every((l) => MUNDOS[l]), 'every place belongs to a stage or to a cutscene', Object.keys(MUNDOS).filter((l) => !das.includes(l)));
  ok([1, 2, 3, 4].every((f) => CENA_DEPOIS[f] && sonsDaCena(CENA_DEPOIS[f], 'charybdis').every((n) => SONS[n])), 'and each stage knows the cutscene after it');
}
// (the way in of a cutscene, `.voo`, is the script's: the place has only its air there)
for (const lugar of Object.keys(MUNDOS).filter((l) => !l.endsWith('.voo'))) {
  const d = corre(new RelogioDoMundo(semente(11)), 240, { lugar }); const t = d.map((x) => x.t); const curto = lugar === 'f1.caverna' || lugar === 'f4.agua';
  let maior = 0; for (let i = 1; i < t.length; i++) maior = Math.max(maior, t[i] - t[i - 1]);
  const min = d.length / 4; ok(min >= 12 && min <= (curto ? 42 : 34) && maior < (MUNDOS[lugar].ritmo?.vazio ?? RITMO.vazio) + 2, `${lugar}: ${min.toFixed(0)} things a minute, the longest wait ${maior.toFixed(1)} s`);
  const M = MUNDOS[lugar]; const seg = [...M.longe, ...(M.extra ?? []).flatMap((x) => x.cenas)].filter((c) => c.length > 1); ok(seg.every((c) => d.some((x, i) => x.nome === c[0].nome && d.slice(i + 1).some((y) => y.nome === c[1].nome && Math.abs(y.t - x.t - c[1].em) < 0.1))), `${lugar}: its far scenes are told whole, each part in its time`);
}
{
  const d = corre(new RelogioDoMundo(semente(5)), 300, {}); const cenas = new Set([...MUNDOS.f2.longe, ...MUNDOS.f2.extra.flatMap((x) => x.cenas)].flatMap((c) => c.slice(1).map((x) => x.nome)));
  const ini = d.filter((x) => !cenas.has(x.nome)).map((x) => x.t); ok(ini.every((t, i) => !i || t - ini[i - 1] >= MUNDOS.f2.ritmo.folga - 0.05), 'one thing starts at a time');
  // (03/12, at night: *"a fase 2 está muito barulhenta"*, and the siren *"não tem nada a ver com a fase"*)
  const porMin = (lugar) => corre(new RelogioDoMundo(semente(7)), 300, { lugar }).length / 5; ok(porMin('f2') < 0.75 * Math.min(porMin('f1.fora'), porMin('f3.nebulosa')), 'the dead fleet is the emptiest of the stages', porMin('f2'));
  ok(!Object.keys(SONS).some((n) => /^mundo.f2.*(buzina|explode|sirene)/i.test(n)) && Object.entries(SONS).filter(([n]) => n.startsWith('mundo.f2.min')).every(([, s]) => s.distancia === 'muitoLonge'), 'its rigs are very far, with no siren and no horn');
  ok(new Set(d.map((x) => x.nome)).size >= 18, 'and it is never the same few', new Set(d.map((x) => x.nome)).size);
  const ocupado = (t) => t % 5 < 2; const e = corre(new RelogioDoMundo(semente(5)), 200, (t) => ({ ocupado: ocupado(t) })); const c1 = e.filter((x) => !cenas.has(x.nome)); ok(c1.length > 20 && c1.every((x) => !ocupado(x.t)), 'nothing starts under a blast or the line of a boss');
  const cheio = (t) => t % 9 < 5; const h = corre(new RelogioDoMundo(semente(5)), 200, (t) => ({ cheio: cheio(t) })).filter((x) => !cenas.has(x.nome)); ok(h.length > 15 && h.every((x) => !cheio(x.t)), 'nor while two things are still at their height');
  const b = corre(new RelogioDoMundo(semente(5)), 200, { chefe: true }); const longe = new Set(MUNDOS.f2.longe.flat().map((x) => x.nome)); const soLonge = [...longe].filter((n) => ![...MUNDOS.f2.perto, ...MUNDOS.f2.extra.flatMap((x) => x.cenas)].flat().some((x) => x.nome === n)); ok(!b.some((x) => soLonge.includes(x.nome)) && b.length < d.length * 0.55, 'around a boss the far scenes hold their breath, the rest is rarer', [b.length, d.length]);
}
{
  const r = new RelogioDoMundo(semente(9)); corre(r, 20, {}); const d = corre(r, 6, (t) => ({ golpe: t < DT })); const a = d.find((x) => NAVE.xaelo.dano.includes(x.nome)); ok(a && Math.abs(a.t - RITMO.danoEm) < 0.1, 'a blow: the frame answers a moment later', a);
  const v = corre(new RelogioDoMundo(semente(9)), 60, { avariada: true }); ok(v.filter((x) => NAVE.xaelo.falha.includes(x.nome)).length >= 4 && !corre(new RelogioDoMundo(semente(9)), 60, {}).some((x) => NAVE.xaelo.falha.includes(x.nome)), 'on the last life the ship limps, and only then');
  const c = corre(new RelogioDoMundo(semente(9)), 90, { nave: 'charybdis' }); ok(c.some((x) => x.nome.includes('manta')) && !c.some((x) => /rele|servo|bomba/.test(x.nome)), 'the living ship has no relays');
}
{
  const r = new RelogioDoMundo(semente(21)); corre(r, 30, { lugar: 'f3.nebulosa' }); const d = corre(r, 40, { lugar: 'f3.casco' }); const M = MUNDOS['f3.casco']; const dela = new Set([...M.longe, ...M.perto, ...M.extra.flatMap((x) => x.cenas)].flat().map((x) => x.nome)); ok(d.length > 8 && d.every((x) => dela.has(x.nome) || x.nome.startsWith('mundo.nave')), 'another place: what the old one still had to say stays there', d.filter((x) => !dela.has(x.nome)));
  const s = corre(new RelogioDoMundo(semente(21)), 60, { lugar: null }); ok(s.length > 3 && s.every((x) => x.nome.startsWith('mundo.nave')), 'with the air gone, only the ship lives');
  const passa = corre(new RelogioDoMundo(semente(3)), 200, { lugar: 'f1.fora' }); ok(passa.filter((x) => x.xFim !== undefined).every((x) => Math.abs(x.xFim - x.x) > 120) && passa.some((x) => x.xFim !== undefined) && passa.some((x) => x.x < 192) && passa.some((x) => x.x > 192), 'what passes crosses the ship; things happen on both sides');
}
{
  const l = MUNDOS.f2.camadas[0]; const k = Array.from({ length: 200 }, (_, i) => deriva(semente(i + 1), l)); ok(k.every((x) => Math.abs(20 * Math.log10(x.nivel)) <= l.deriva + 1e-9 && x.ms >= l.cada[0] * 1000 && x.ms <= l.cada[1] * 1000), 'a layer wanders inside its range, at its own pace');
  ok(motorVivo(0).taxa === 1 && motorVivo(999).taxa <= 1.05 && motorVivo(999).volume > 1 && motorTosse(0.35, true).volume < motorTosse(1.6, false).volume, 'the engine leans into the movement, and coughs with its flame');
}
{
  const { LUGAR, realceDoLugar } = await imp('som/mixagem.ts'); const r = (c, m) => realceDoLugar(c, m); ok(r(LUGAR.piso, 1) === 0 && r(0, 1) === LUGAR.max && r(-20, 0) < 0.7 * r(-20, 1) && r(-20, 0) > 1, 'the place climbs over the gun and the track, and less over the gun alone');
}
console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo'); process.exitCode = falhas ? 1 : 0;
