// THE SQUEEZE, the pure rules (23/11, step 4 — spec 2026-11-22 §7): the ring's profile, the phases, the push.
//   node --experimental-transform-types scripts/test-guardiao-aperto.mjs [pasta-do-src]
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { APERTO, VAOS_Y, Aperto, ApertoDuplo, anel, deslocamentos, empurrar } = await import(pathToFileURL(resolve(process.argv[2] ?? 'src', 'entities/guardiao/aperto.ts')).href);

const falhas = [];
const conferir = (ok, nome, info) => {
  console.log(`${ok ? 'OK  ' : 'FALHOU'} ${nome}${ok ? '' : ` → ${JSON.stringify(info)}`}`);
  if (!ok) falhas.push(nome);
};
const DT = 1 / 60;
// the arena's surfaces drift a couple of px with the plates (measured: 29–31 and 183–187)
const tetoEm = (x) => 29 + ((x >> 5) % 3);
const chaoEm = (x) => 183 + ((x >> 6) % 5);

// ── the profile ──
conferir(anel(100, 100) === 1 && anel(100 + APERTO.MEIA, 100) === 0 && anel(100 - APERTO.MEIA, 100) === 0, 'o anel: 1 no centro, 0 nas pontas', null);
{
  let menor = Infinity, inteiro = true, onde = null;
  for (const vaoY of VAOS_Y)
    for (let xc = -60; xc <= 420; xc += 3)
      for (let amp = 0; amp <= 1.0001; amp += 0.05)
        for (let x = 0; x < 384; x++) {
          const d = deslocamentos(x, tetoEm(x), chaoEm(x), xc, amp, vaoY);
          if (!Number.isInteger(d.teto) || !Number.isInteger(d.chao)) inteiro = false;
          const vao = chaoEm(x) - d.chao - (tetoEm(x) + d.teto);
          if (vao < menor) { menor = vao; onde = { vaoY, xc, amp, x }; }
        }
  conferir(menor >= APERTO.VAO, `o vão nunca fecha abaixo de ${APERTO.VAO} px`, { menor, onde });
  conferir(inteiro, 'cada coluna desloca um número INTEIRO de pixels', null);
  // at the peak the walls reach the gap lines (within the 1 px of the floor)
  for (const vaoY of VAOS_Y) {
    const x = 200, d = deslocamentos(x, tetoEm(x), chaoEm(x), x, 1, vaoY);
    const vao = chaoEm(x) - d.chao - (tetoEm(x) + d.teto);
    conferir(vao <= APERTO.VAO + 2 && Math.abs(tetoEm(x) + d.teto + vao / 2 - vaoY) <= 1.5, `no pico o vão é ~${APERTO.VAO} px centrado em y ${vaoY}`, { vao, d });
  }
  conferir(VAOS_Y[0] < 100 && VAOS_Y[1] > 120, 'os dois vãos: A alto, B baixo (a figura fixa que alterna)', VAOS_Y);
}

// ── the phases ──
{
  const a = new Aperto(VAOS_Y[0]);
  const fases = [];
  let t = 0, tCorre = null, tFim = null, xcAntes = a.xc, volta = false, ampNoAviso = 0;
  for (let i = 0; i < 60 * 10 && !a.acabou; i++) {
    a.passo(DT);
    t += DT;
    if (fases[fases.length - 1] !== a.fase) fases.push(a.fase);
    if (a.fase === 'aviso') ampNoAviso = Math.max(ampNoAviso, a.amp);
    if (a.fase === 'corre' && tCorre === null) tCorre = t;
    if (a.fase === 'corre' && a.xc > xcAntes + 1e-9) volta = true;
    xcAntes = a.xc;
    if (a.acabou) tFim = t;
  }
  conferir(fases.join('>') === 'aviso>cresce>corre>fim', 'as fases: aviso → cresce → corre → fim', fases);
  conferir(ampNoAviso === 0, 'no aviso a borda só estremece (o anel não incha)', ampNoAviso);
  conferir(Math.abs(tCorre - APERTO.AVISO - APERTO.CRESCE) < 2 * DT, 'o anel corre depois do aviso e de inchar no lugar', tCorre);
  conferir(Math.abs(tFim - tCorre - APERTO.TRAVESSIA) < 2 * DT, `atravessa a tela em ${APERTO.TRAVESSIA} s`, tFim - tCorre);
  conferir(!volta, 'corre só da direita para a esquerda', null);
  conferir(APERTO.X0 + APERTO.MEIA > 384 - 1 && APERTO.X1 + APERTO.MEIA <= 0, 'nasce na borda da direita e sai inteiro pela esquerda', { X0: APERTO.X0, X1: APERTO.X1 });
  conferir(Aperto.velocidade > 110 * 1.3, 'mais rápido que a nave (110 px/s): não dá para ficar à frente dele, só passar pelo vão', Aperto.velocidade);
}

// ── 03/12: the TWO NOTES (him: *"ele solta uma e logo solta a outra ... o jogador precisa se desviar de duas na sequência"*) ──
/** can a ship at `x`, flying at `v` px/s up and down, cross the two rings without touching? (every height it may be at, frame by frame) */
function atravessa(vaos, x, v) {
  const a = new ApertoDuplo(vaos);
  const Y0 = 20, N = 190;
  let pode = new Uint8Array(N).fill(1);
  for (let i = 0; i < 60 * 8 && !a.acabou; i++) {
    a.passo(DT);
    let teto = -Infinity, chao = Infinity;
    for (let c = Math.round(x - 10.5); c <= Math.round(x + 10.5); c++) { const d = a.deslocar(c, tetoEm(c), chaoEm(c)); teto = Math.max(teto, tetoEm(c) + d.teto); chao = Math.min(chao, chaoEm(c) - d.chao); }
    // (heights in tenths of a frame's travel would be exact; a whole px every 60/v frames is the same speed)
    const passos = Math.floor((i + 1) * v * DT) - Math.floor(i * v * DT);
    for (let k = 0; k < passos; k++) { const q = pode.slice(); for (let y = 0; y < N; y++) if (pode[y]) { if (y) q[y - 1] = 1; if (y < N - 1) q[y + 1] = 1; } pode = q; }
    for (let y = 0; y < N; y++) if (Y0 + y - 4.5 < teto || Y0 + y + 4.5 > chao) pode[y] = 0;
    if (!pode.includes(1)) return false;
  }
  return true;
}
for (const vaos of [[VAOS_Y[0], VAOS_Y[1]], [VAOS_Y[1], VAOS_Y[0]]]) {
  const a = new ApertoDuplo(vaos);
  let t = 0, menor = Infinity, mostrou = null;
  const inicio = [null, null];
  for (; t < 10 && !a.acabou; t += DT) {
    a.passo(DT);
    a.aneis.forEach((r, i) => { if (r.fase === 'corre' && inicio[i] === null) inicio[i] = t; });
    if (a.mostrou && mostrou === null) mostrou = t;
    for (let x = 0; x < 384; x += 2) { const d = a.deslocar(x, tetoEm(x), chaoEm(x)); menor = Math.min(menor, chaoEm(x) - d.chao - tetoEm(x) - d.teto); }
  }
  const nome = vaos[0] < vaos[1] ? 'alta → baixa' : 'baixa → alta';
  conferir(Math.abs(inicio[1] - inicio[0] - APERTO.ENTRE) < 2 * DT, `${nome}: o 2º anel corre ${APERTO.ENTRE} s atrás do 1º`, inicio);
  conferir(mostrou !== null && Math.abs(mostrou - inicio[1]) < 2 * DT, `${nome}: só conta como visto com os dois na tela`, { mostrou, inicio });
  conferir(menor >= APERTO.VAO, `${nome}: com os dois juntos o vão também nunca fecha abaixo de ${APERTO.VAO} px`, menor);
  let pior = 0;
  for (const x of [30, 60, 90, 130, 180, 230]) { let v = 5; while (v <= 200 && !atravessa(vaos, x, v)) v += 5; pior = Math.max(pior, v); }
  conferir(pior <= 110 * 0.6, `${nome}: dá para trocar de vão entre os dois a no máximo 60 % da velocidade da nave (precisa de ${pior} px/s de 110)`, pior);
  conferir(!atravessa(vaos, 90, 10), `${nome}: e ficar parado num vão não passa pelos dois`, null);
}

// ── the push ──
{
  const W = 21, H = 9;
  const vaoY = VAOS_Y[0];
  const xc = 120;
  const parede = (amp) => ({
    teto: (x) => tetoEm(x) + deslocamentos(x, tetoEm(x), chaoEm(x), xc, amp, vaoY).teto,
    chao: (x) => chaoEm(x) - deslocamentos(x, tetoEm(x), chaoEm(x), xc, amp, vaoY).chao,
  });
  const p = parede(1);
  // in the gap: untouched
  const noVao = empurrar({ x: xc, y: vaoY }, W, H, p.teto, p.chao);
  conferir(noVao.x === xc && noVao.y === vaoY, 'no vão: nada encosta', noVao);
  // in the middle of the bottom wall at the ring's center: pushed up, into the gap, straight
  const dentro = empurrar({ x: xc, y: 150 }, W, H, p.teto, p.chao);
  conferir(dentro.y + H / 2 <= p.chao(xc) + 1e-6 && Math.abs(dentro.x - xc) < 1.5, 'dentro da parede: sai para o vão', dentro);
  // on the ring's FRONT flank (left of the center): pushed up AND left, with it
  const flanco = empurrar({ x: xc - 25, y: 160 }, W, H, p.teto, p.chao);
  conferir(flanco.y < 160 && flanco.x < xc - 25, 'no flanco da frente: a parede leva a nave para a esquerda', flanco);
  // away from the ring: untouched
  const longe = empurrar({ x: xc - 80, y: 160 }, W, H, p.teto, p.chao);
  conferir(longe.x === xc - 80 && longe.y === 160, 'longe do anel: nada', longe);
  // the gap fits the ship with room
  conferir(APERTO.VAO >= H + 30, 'o vão cabe a nave com folga', { VAO: APERTO.VAO, H });
}

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTODOS OK');
process.exit(falhas.length ? 1 : 0);
