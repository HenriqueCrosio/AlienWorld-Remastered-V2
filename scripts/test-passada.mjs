// STAGE 5's RULES (04/12), pure: only what is on the screen is hit; the edges push back, and kick who insists; the fast pack; the hand does not make the game louder; and the eel's way out of the breach is the original one.
// The 4th round (05/12): the F1's climb on its marked path, the echo's seeds that come for the ship, the eel's last breath.
// (The alien ships were dropped on 05/12; their drawings stay in `assets/raw/rasantes`.)
//   node --experimental-transform-types scripts/test-passada.mjs [pasta-src]
import path from 'node:path'; import { pathToFileURL } from 'node:url';
const src = process.argv[2] ?? 'src', M = (p) => import(pathToFileURL(path.resolve(src, p)).href); let f = 0; const ok = (c, m, e) => { console.log(`${c ? '✔' : '✘'} ${m}${!c && e !== undefined ? `  ${JSON.stringify(e)}` : ''}`); if (!c) f++; };
const { contatoNaTela, foraDaTela } = await M('systems/telaVisivel.ts'); const { repele, REPULSAO, CampoDaBorda } = await M('flight/repulsao.ts'); const { pontaDeLanca } = await M('entities/investida.ts'); const { INVESTIDA } = await M('data/numerosInvestida.ts'); const cx = (l, t, w, h) => ({ left: l, right: l + w, top: t, bottom: t + h });
ok(foraDaTela(cx(384, 50, 20, 20)) && !foraDaTela(cx(383, 50, 20, 20)), 'what has not come in is off the screen; one pixel in, it is on');
ok(!contatoNaTela(cx(380, 50, 12, 4), cx(385, 45, 27, 20)) && contatoNaTela(cx(376, 50, 12, 4), cx(380, 45, 27, 20)), 'a shot past the edge does not touch what is still outside; it touches what shows');
ok(repele(100, 100) === 0 && repele(0, 200) > 110 && repele(200, 0) < -110, 'nothing far from the edges; at the very edge it is stronger than the ship'); ok(repele(15, 200) > 0 && repele(15, 200) < repele(5, 200) && repele(15, 200) < 60, 'light at half the way, and growing');
for (const [lado, nome] of [[-1, 'up'], [1, 'down']]) { // the key held: it presses, and is thrown back in, again and again
  const c = new CampoDaBorda(), Y = []; let d = 60, n = 0, antes = false; for (let t = 0; t < 4; t += 1 / 60) { const v = lado < 0 ? c.passo(1 / 60, d, 200 - d, -1) : -c.passo(1 / 60, 200 - d, d, 1); d = Math.max(0, d + (-110 + v) / 60); if (c.coiceando && !antes) n++; antes = c.coiceando; if (t > 0.8) Y.push(d); } const a = Math.max(...Y) - Math.min(...Y); let parado = 0, pior = 0; for (let i = 1; i < Y.length; i++) { parado = Math.abs(Y[i] - Y[i - 1]) < 0.08 ? parado + 1 : 0; pior = Math.max(pior, parado); }
  ok(n >= 3 && a > 10 && a < 34, `holding ${nome}: it throws the ship back in, ~${a.toFixed(0)} px, every time it insists`, { n, a }); ok(pior < 22, 'and it is never frozen there', pior); ok(Math.min(...Y) > 3, 'nor does it touch the edge', Math.min(...Y));
}
{ const c = new CampoDaBorda(); let d = 8; for (let t = 0; t < 1; t += 1 / 60) d += c.passo(1 / 60, d, 190, 0) / 60; ok(d > 20 && d < REPULSAO.alcance + 4 && !c.coiceando, 'let go: it slides back in, without a kick', d); }
{ // 06/12, THE BEAST'S FIGHT IS LOOSER (his dodge over her): holding the key, the ship rests by the wall — never kicked, never touching
  const { REPULSAO_BESTA } = await M('flight/repulsao.ts');
  for (const [lado, nome] of [[-1, 'up'], [1, 'down']]) { const c = new CampoDaBorda(), Y = []; let d = 60, chutes = 0; for (let t = 0; t < 4; t += 1 / 60) { const v = lado < 0 ? c.passo(1 / 60, d, 200 - d, -1, REPULSAO_BESTA) : -c.passo(1 / 60, 200 - d, d, 1, REPULSAO_BESTA); d = Math.max(0, d + (-110 + v) / 60); if (c.coiceando) chutes++; if (t > 1.5) Y.push(d); } ok(!chutes && Math.max(...Y) < 3 && Math.min(...Y) > 0.5, `the Beast, holding ${nome}: it rests ~2 px from the wall, no kick`, { chutes, min: Math.min(...Y), max: Math.max(...Y) }); }
  { const c = new CampoDaBorda(); let d = 2; for (let t = 0; t < 1; t += 1 / 60) d += c.passo(1 / 60, d, 190, 0, REPULSAO_BESTA) / 60; ok(d > 7 && d <= REPULSAO_BESTA.alcance + 0.5, 'the Beast, let go: a short cushion, ~10 px', d); }
}
{ const n = pontaDeLanca(7, { x: 70, y: 150 }, 90), v = Math.hypot(n[0].vx, n[0].vy), t = (n[0].x - 70) / -n[0].vx; ok(Math.abs(v - INVESTIDA.vel) < 0.1 && n.every((p) => p.vx === n[0].vx && p.vy === n[0].vy), 'the pack flies as one, fast'); ok(Math.abs(n[0].y + n[0].vy * t - 150) < 1, 'and its point goes to where the ship is'); ok(n[0].x < n[1].x && n[1].x === n[2].x && new Set(n.map((p) => `${p.x}:${p.y}`)).size === 7, 'in an arrowhead'); }
{ // THE HAND DOES NOT MAKE THE GAME LOUDER
  const { ARMAS, recuoDasArmas, mediaDasArmas } = await M('som/mixagem.ts'); const roda = (db, seg) => { let m = 0; for (let t = 0; t < seg; t += ARMAS.cada) m = mediaDasArmas(m, 10 ** (db / 10), ARMAS.cada); return 10 * Math.log10(m); }, fica = (db) => db - recuoDasArmas(roda(db, 12)); ok(recuoDasArmas(roda(-20, 0.3)) < 0.1 && recuoDasArmas(roda(-20, 8)) > 2 && recuoDasArmas(roda(-20, 8)) < 3.2, 'the first shots are whole; held, the plain gun recedes 2 to 3 dB'); ok(Math.abs(fica(-20) - fica(-14)) < 1.3, 'the loud hand ends where the plain gun does', [fica(-20), fica(-14)]); let m = 10 ** -1.4; for (let t = 0; t < 1.6; t += ARMAS.cada) m = mediaDasArmas(m, 0, ARMAS.cada); ok(recuoDasArmas(10 * Math.log10(m + 1e-9)) === 0, 'let go, it is whole again'); }
{ // THE EEL'S WAY OUT (2nd round: *"quero exatamente o movimento e comportamento da enguia do vídeo original"*): only the hidden wait changed
  const { RoteiroVivo } = await M('entities/serpente/enguia/roteiro.ts'), { N } = await M('entities/serpente/enguia/numeros.ts'); const med = { raioU: (u) => Math.max(2, 22 - u / 40) }, novo = (o) => { const r = new RoteiroVivo(N, med, { aneisNoPosto: () => 20, ...o }); r.chegada(); return r; }, a = novo({}), b = novo({ espera: 1.06 }); let pior = 0; for (let t = 0; t < 9; t += 1 / 30) { const p = a.caminho.ponto(a.estado(1.6 + t).s), q = b.caminho.ponto(b.estado(1.06 + t).s); pior = Math.max(pior, Math.hypot(p.x - q.x, p.y - q.y)); } ok(pior < 0.01 && a.trechos.length === b.trechos.length, 'the eel: the same path, at the same pace, as in the original', pior); }
// ─── THE 4th ROUND (05/12) ───
{ // THE F1's CLIMB: a marked path, from under the bottom-left at 45°, levelling off, out by the top-right, faster and faster
  const { SUBIDA, naSubida, avancoDaSubida } = await M('scenes/subidaF1.ts'); const a = naSubida(0), z = naSubida(1), m = naSubida(0.5);
  ok(a.x < 0 && a.y > 216 && Math.abs(a.ang + 45) < 0.5, 'the climb starts under the bottom-left corner, nose up at 45°', a); ok(z.x > 384 && z.y < 20 && z.ang > -20 && z.ang < 0, 'and leaves by the top-right, levelled off', z);
  let sobe = true; for (let u = 0.02; u <= 1; u += 0.02) { const p = naSubida(u), q = naSubida(u - 0.02); if (!(p.x > q.x && p.y <= q.y + 1e-9)) sobe = false; } ok(sobe && m.ang < -20, 'always up and to the right, steep in the middle', m);
  const v = (t) => avancoDaSubida(t + 0.01) - avancoDaSubida(t); ok(avancoDaSubida(0) === 0 && avancoDaSubida(1) === 1 && v(0.9) > v(0.1) * 2, 'it accelerates'); const k = (SUBIDA.travaMs + SUBIDA.pretoMs + SUBIDA.vooMs + SUBIDA.respiroMs) / 1000; ok(k > 5 && k < 6.6, `from the last blast to the cutscene: ${k.toFixed(1)} s (it was 6.5)`);
}
{ // THE ECHO IN THE GAME: a bigger blast; two of the seeds come for the ship while it is in their reach, and wait when it leaves
  const { Eco, Trilha } = await M('entities/serpente/enguia/eco.ts'), { N, ECO_JOGO } = await M('entities/serpente/enguia/numeros.ts');
  const roda = (jogo, nave) => { const E = new Eco(0, N, false, jogo), T = new Trilha(); for (let t = 0; t <= 3; t += 1 / 60) T.grava(t, 80, 60 + t * 20); const r = E.rodadas[0]; for (let t = 0; t < r.fim; t += 1 / 60) { E.atualiza(t, T, { x: 300, y: 60 }); E.segue(t, 1 / 60, nave(t)); } return { E, r }; };
  const perto = roda(ECO_JOGO, () => ({ x: 90, y: 100 })), longe = roda(ECO_JOGO, () => ({ x: 360, y: 200 })), maq = roda(null, () => ({ x: 90, y: 100 }));
  const anda = (q) => q.r.sementes.map((s) => Math.hypot(s.dx ?? 0, s.dy ?? 0));
  ok(perto.r.sementes.filter((s) => s.atraida).length === 2 && anda(perto).filter((d) => d > 3).length === 2 && anda(longe).every((d) => d < 0.01), 'two seeds come for the ship in their reach; out of it they wait', anda(perto));
  const ex = (q) => { const s = q.r.sementes[1]; return q.E.estado(s.tDetona + 0.01).explosoes.find((x) => x.k < 0.1); };
  ok(ex(perto).r === ECO_JOGO.raio && ECO_JOGO.raio > N.eco.raio * 1.5 && ex(maq).r === N.eco.raio, `the blast is bigger in the game (${ECO_JOGO.raio} px, the mock ${N.eco.raio})`);
  const s1 = perto.r.sementes[1], e1 = ex(perto); ok(Math.hypot(e1.x - 90, e1.y - 100) < Math.hypot(s1.x - 90, s1.y - 100), 'and it blows where it went, nearer the ship');
  ok(maq.r.sementes.every((s) => !s.atraida), 'the mock keeps its echo');
}
{ // THE EEL'S LAST BREATH: the jaws open, held through the cry, then the ember dies and the jaw goes slack
  const { SUSPIRO, quadroSuspiro } = await M('entities/serpente/enguia/gestos.ts'); const tr = { hab: 'suspiro', t0: 10 }, q = (d) => quadroSuspiro(10 + d, tr);
  ok(q(0)[0] === 'dor' && q(0)[1] === 0 && q(SUSPIRO.abre - 0.01)[1] === 3 && q(SUSPIRO.grita - 0.01).join() === 'dor,3' && q(SUSPIRO.grita + 0.01)[0] === 'agonia' && q(SUSPIRO.dur).join() === 'agonia,8' && quadroSuspiro(11, { hab: 'presa', t0: 10 }) === null, 'the last breath: open, the cry held, the ember dies');
}
console.log(f ? `\n${f} falha(s)` : '\ntudo certo'); process.exitCode = f ? 1 : 0;
