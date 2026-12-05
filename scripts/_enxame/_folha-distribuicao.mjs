// THE SWARM DISTRIBUTION SHEET (rebalancing stage 3, 28/11): per phase, what is alive on screen second by second
// (`_ocupacao-fases.mjs`), today's drone waves, the stretches the script keeps empty ON PURPOSE (read in
// `StageDirector.ts`), and my proposal of where the cloud goes. Writes a self-contained HTML (data embedded: a page
// opened from disk cannot fetch a JSON).
//   node scripts/_enxame/_folha-distribuicao.mjs <ocupacao.json> <out.html>
import fs from 'node:fs';

const [ENTRADA, SAIDA] = process.argv.slice(2);
const dados = JSON.parse(fs.readFileSync(ENTRADA, 'utf8'));

const GRUPOS = [
  { id: 'drones', nome: 'Drones', kinds: ['drone'] },
  { id: 'semTiro', nome: 'Batedores, kamikazes e águas-vivas', kinds: ['batedor', 'kamikaze', 'aguaViva'] },
  { id: 'atiradores', nome: 'Sondas, canhoneiras e cargueiros', kinds: ['sonda', 'canhoneira', 'cargueiro'] },
  { id: 'elites', nome: 'Elites e a aranha', kinds: ['droneMineracao', 'sentinela', 'cacador', 'larva', 'tubo', 'pupa', 'mosca', 'aranha'] },
];

// read in StageDirector.ts (28/11): what each phase keeps empty or reserved, and why
const TRECHOS = {
  F2: [
    [13, 19, 'drone de mineração sozinho'],
    [28, 36, 'mina sensora sozinha'],
    [63, 76, 'sentinela sozinha · mesa 70'],
    [76, 92, 'pico “ENXAME”'],
    [92, 97, 'silêncio'],
  ],
  F3: [
    [10.5, 20, 'a lula'],
    [37.5, 57, 'quadro vazio · o rabo · a virada no escuro'],
    [62, 63, 'aranha'],
    [63, 72, 'respiro pós-aranha'],
    [72, 91, 'pico'],
    [91, 97, 'silêncio'],
  ],
  F4: [
    [9, 14, 'tubo sozinho'],
    [20, 26, 'larva sozinha'],
    [36, 50, 'água · golfinho (arena)'],
    [50, 68, 'o aperto (vão 76)'],
    [68, 106, 'o duto (paredes mordem, portas)'],
    [106, 118, 'silêncio · soleira'],
  ],
};
// today's drone waves (StageDirector.ts): [t, count]
const ONDAS = {
  F2: [[5, 4], [21, 5], [37, 6], [82, 8]],
  F3: [[5, 5], [35, 7], [42, 6], [57, 5], [82, 8]],
  F4: [[5, 4], [17, 5], [30, 6], [100, 7]],
};
// MY proposal: [t0, t1, label]
const PROPOSTA = {
  F2: [[21, 27, 'nuvem média']],
  F3: [[5, 10, 'nuvem média']],
  F4: [[5, 11, 'nuvem média']],
};
// MY proposal: a NEW stretch inserted at t (everything after it moves +s): [t, s, label]
const INSERE = {
  F2: [[76, 8, 'inserir 8 s aqui: nuvem grande (o resto anda +8)']],
  F3: [[72, 8, 'inserir 8 s aqui: nuvem grande (o resto anda +8)']],
  F4: [],
};

const fases = {};
for (const [f, r] of Object.entries(dados)) {
  fases[f] = {
    bossT: r.bossT,
    segurouS: r.segurouS,
    amostras: r.amostras.map((a) => ({
      t: a.t,
      g: GRUPOS.map((g) => g.kinds.reduce((s, k) => s + (a.inimigos[k] ?? 0), 0)),
      p: Object.values(a.perigos).reduce((s, x) => s + x, 0),
      tiros: a.tiros,
      golfinho: a.golfinho,
    })),
  };
}

const html = `<!doctype html>
<html lang="pt-br">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Onde cabe o enxame</title>
<style>
  :root {
    --fundo: #111318; --painel: #0b0c10; --texto: #d8dce4; --fraco: #8a91a0; --linha: #2a2f3a; --grade: #1c1f27;
    --trecho: #171a22; --s1: #338ced; --s2: #e76624; --s3: #00a888; --s4: #d28e05; --proposta: #e8ecf2;
  }
  body { background: var(--fundo); color: var(--texto); font: 15px/1.55 system-ui, sans-serif; margin: 0; padding: 24px 16px 64px; }
  main { max-width: 1040px; margin: 0 auto; }
  h1 { font-size: 30px; margin: 0 0 4px; }
  h2 { font-size: 20px; margin: 40px 0 8px; border-bottom: 1px solid var(--linha); padding-bottom: 6px; }
  .sub, .nota { color: var(--fraco); }
  .sub { margin: 0 0 20px; }
  .nota { font-size: 14px; margin: 0 0 12px; }
  .legenda { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; margin: 0 0 12px; }
  .legenda span { display: inline-flex; align-items: center; gap: 6px; }
  .chip { width: 12px; height: 12px; border-radius: 2px; display: inline-block; }
  .grafico { position: relative; background: var(--painel); border: 1px solid var(--linha); padding: 8px 8px 4px; }
  .grafico svg { display: block; width: 100%; height: auto; overflow: visible; }
  .legenda svg { display: inline-block; width: 12px; height: 10px; }
  svg text { font: 11px system-ui, sans-serif; fill: var(--fraco); }
  .dica { position: absolute; pointer-events: none; background: #1b1e27; border: 1px solid var(--linha); border-radius: 4px; padding: 6px 8px; font-size: 12px; line-height: 1.45; color: var(--texto); display: none; white-space: nowrap; }
  table { border-collapse: collapse; width: 100%; font-size: 14px; margin-top: 12px; }
  th, td { border-bottom: 1px solid var(--linha); padding: 6px 8px; text-align: left; vertical-align: top; }
  th { color: var(--fraco); font-weight: 600; }
  td.n { font-variant-numeric: tabular-nums; white-space: nowrap; }
  .minha { color: var(--fraco); font-style: italic; }
  details { margin-top: 8px; font-size: 13px; color: var(--fraco); }
</style>
</head>
<body>
<main>
<h1>Onde cabe o enxame</h1>
<p class="sub">28/11/2026 · o rebalanceamento, etapa 3 · a sua regra: o enxame grande vai onde a fase não está cheia de outros inimigos, <i>"mesmo que tenhamos que aumentar o tempo das fases"</i>. Nada mudou no jogo.</p>
<p class="nota"><b>Como foi medido:</b> cada fase jogada inteira, do começo ao alarme do chefão, pela nave encenada do GIF (a mão mediana, intocável, atirando sempre, subindo e descendo devagar). A cada 0,5 s, o que estava vivo na tela, somado por grupo e suavizado em 2 s. Quem joga com menos cartas mata mais devagar e vê mais coisas na tela ao mesmo tempo. As faixas cinzas são os trechos que o roteiro guarda de propósito (lidos no <code>StageDirector.ts</code>), os triângulos azuis são as ondas de drone de hoje e os tracejados são a minha proposta (o retângulo: a onda de hoje vira nuvem; a linha: um trecho novo entra ali e empurra o resto).</p>
<div class="legenda" id="legenda"></div>
<div id="fases"></div>

<h2>A proposta (minha, para você decidir)</h2>
<table>
  <tr><th>Fase</th><th>Onde</th><th>O que muda</th><th>Por que ali</th></tr>
  <tr><td>F2</td><td class="n">t 21</td><td>A onda de 5 drones vira uma <b>nuvem média</b> (~12).</td><td>Medido: no máximo 2 inimigos na tela de 11,5 a 22 s. Só entram os destroços da frota (que não se abatem).</td></tr>
  <tr><td>F2</td><td class="n">t 76, +8 s</td><td><b>Trecho novo</b> com a <b>nuvem grande</b> (~22), só com asteroides. O pico "ENXAME" e tudo depois andam 8 s (o chefão vai de 97 para 105). A onda de 8 drones do pico sai, e é essa a troca.</td><td>Logo depois da sentinela sozinha e da mesa (70): é o vão mais limpo da fase, e o letreiro "ENXAME" já está ali.</td></tr>
  <tr><td>F3</td><td class="n">t 5</td><td>A onda de 5 drones vira uma <b>nuvem média</b> (~12), dentro da névoa.</td><td>Medido: vazio até 9,5 s. A névoa curta faz o enxame aparecer de repente. Logo depois vêm a água-viva (8) e os batedores (9).</td></tr>
  <tr><td>F3</td><td class="n">t 72, +8 s</td><td><b>Trecho novo</b> com a <b>nuvem grande</b> (~22) sobre o casco, com os lança-mísseis ainda desligados. O pico e a Serpente andam 8 s (97 para 105). A onda de 8 drones do pico sai.</td><td>Entre o respiro pós-aranha (que fica intacto) e o pico, que já é o trecho mais cheio da fase (9 na tela).</td></tr>
  <tr><td>F4</td><td class="n">t 5</td><td>A onda de 4 drones vira uma <b>nuvem média</b> (~12). Sem nuvem grande, porque a F4 vai com menos.</td><td>O corredor mais largo da fase (vão 126) e vazio até o tubo (9). Do aperto em diante, o vão de 68–84 px não comporta enxame.</td></tr>
</table>
<p class="nota" style="margin-top:12px"><span class="minha">Os tamanhos (~22 a grande, como no GIF; ~12 a média) são chute meu, para ajustar jogando.</span> Andar o roteiro 8 s mexe no que depende do relógio. Na F2, só o chefão vem depois. Na F3 vêm o céu da arena (91), o letreiro (93) e a Serpente. Tudo isso é conferido nos testes antes de você jogar.</p>
<p class="sub" style="margin-top:20px">Dados: <code>scripts/_enxame/_ocupacao-fases.mjs</code> · folha: <code>scripts/_enxame/_folha-distribuicao.mjs</code></p>
</main>
<script>
const GRUPOS = ${JSON.stringify(GRUPOS.map((g) => g.nome))};
const CORES = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)'];
const FASES = ${JSON.stringify(fases)};
const TRECHOS = ${JSON.stringify(TRECHOS)};
const ONDAS = ${JSON.stringify(ONDAS)};
const PROPOSTA = ${JSON.stringify(PROPOSTA)};
const INSERE = ${JSON.stringify(INSERE)};
const NOMES = { F2: 'F2 · Frota morta', F3: 'F3 · O casco', F4: 'F4 · O interior' };

document.getElementById('legenda').innerHTML = GRUPOS.map((n, i) => '<span><i class="chip" style="background:' + CORES[i] + '"></i>' + n + '</span>').join('')
  + '<span><i class="chip" style="background:var(--trecho);outline:1px solid var(--linha)"></i>trecho guardado pelo roteiro</span>'
  + '<span><svg width="12" height="10" viewBox="0 0 12 10"><path d="M6 0 L12 10 L0 10 Z" fill="var(--s1)"/></svg>onda de drone de hoje (o número = quantos)</span>'
  + '<span><i class="chip" style="border:1.5px dashed var(--proposta)"></i>proposta: a onda vira nuvem</span>'
  + '<span><svg width="12" height="10" viewBox="0 0 12 10"><line x1="6" x2="6" y1="0" y2="10" stroke="var(--proposta)" stroke-width="2" stroke-dasharray="3 2"/></svg>proposta: trecho novo inserido</span>';

const W = 1000, H = 244, ML = 34, MR = 10, MT = 46, MB = 40;
const YMAX = 12;
const ns = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, pai) => { const e = document.createElementNS(ns, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (pai) pai.appendChild(e); return e; };

for (const f of Object.keys(FASES)) {
  const d = FASES[f];
  const tMax = d.bossT;
  const sec = document.createElement('section');
  sec.innerHTML = '<h2>' + NOMES[f] + '</h2>' + (d.segurouS > 0 ? '<p class="nota">O golfinho segurou o relógio da fase por ' + d.segurouS.toFixed(0) + ' s (a arena): no gráfico, esse tempo aparece comprimido em t 40–50.</p>' : '');
  const box = document.createElement('div');
  box.className = 'grafico';
  sec.appendChild(box);
  document.getElementById('fases').appendChild(sec);
  const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'inimigos na tela ao longo da ' + f });
  box.appendChild(svg);
  const x = (t) => ML + (t / tMax) * (W - ML - MR);
  const y = (v) => MT + (1 - v / YMAX) * (H - MT - MB);

  // the reserved stretches (behind everything)
  let fimLinha = [-1e9, -1e9];
  for (const [a, b, nome] of TRECHOS[f]) {
    el('rect', { x: x(a), y: MT, width: Math.max(1, x(b) - x(a)), height: H - MT - MB, fill: 'var(--trecho)' }, svg);
    const x0 = x(a) + 3;
    const linha = x0 > fimLinha[0] + 8 ? 0 : 1;
    const tx = el('text', { x: x0, y: MT - 6 - linha * 13 }, svg);
    tx.textContent = nome;
    fimLinha[linha] = x0 + nome.length * 5.6;
  }
  // the grid
  for (let v = 0; v <= YMAX; v += 4) {
    el('line', { x1: ML, x2: W - MR, y1: y(v), y2: y(v), stroke: 'var(--grade)', 'stroke-width': 1 }, svg);
    const tx = el('text', { x: ML - 6, y: y(v) + 4, 'text-anchor': 'end' }, svg);
    tx.textContent = v;
  }
  for (let t = 0; t <= tMax; t += 10) {
    const tx = el('text', { x: x(t), y: H - MB + 30, 'text-anchor': 'middle' }, svg);
    tx.textContent = t + ' s';
  }
  // smoothed, stacked
  const A = d.amostras;
  const suave = A.map((a, i) => {
    const viz = A.filter((b) => Math.abs(b.t - a.t) <= 1);
    return a.g.map((_, k) => viz.reduce((s, b) => s + b.g[k], 0) / viz.length);
  });
  let base = A.map(() => 0);
  suave[0].forEach((_, k) => {
    const topo = base.map((b0, i) => b0 + suave[i][k]);
    let p = 'M' + x(A[0].t) + ',' + y(topo[0]);
    for (let i = 1; i < A.length; i++) p += ' L' + x(A[i].t) + ',' + y(topo[i]);
    for (let i = A.length - 1; i >= 0; i--) p += ' L' + x(A[i].t) + ',' + y(base[i]);
    el('path', { d: p + ' Z', fill: CORES[k], stroke: 'var(--painel)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, svg);
    base = topo;
  });
  // the proposal
  for (const [a, b, nome] of PROPOSTA[f]) {
    el('rect', { x: x(a), y: MT + 14, width: x(b) - x(a), height: H - MT - MB - 14, fill: 'none', stroke: 'var(--proposta)', 'stroke-width': 1.5, 'stroke-dasharray': '4 3', rx: 3 }, svg);
    const tx = el('text', { x: x(a) + 4, y: MT + 27 }, svg);
    tx.textContent = nome;
    tx.style.fill = 'var(--proposta)';
  }
  // the insertions: a dashed line where the new stretch goes in
  for (const [t, sx, nome] of INSERE[f]) {
    el('line', { x1: x(t), x2: x(t), y1: MT + 14, y2: H - MB, stroke: 'var(--proposta)', 'stroke-width': 2, 'stroke-dasharray': '5 3' }, svg);
    const tx = el('text', { x: x(t) - 4, y: MT + 27, 'text-anchor': 'end' }, svg);
    tx.textContent = nome;
    tx.style.fill = 'var(--proposta)';
  }
  // today's drone waves
  for (const [t, n] of ONDAS[f]) {
    const cx = x(t), cy = H - MB + 4;
    el('path', { d: 'M' + cx + ',' + cy + ' l5,9 l-10,0 Z', fill: 'var(--s1)' }, svg);
    const tx = el('text', { x: cx + 7, y: cy + 9 }, svg);
    tx.textContent = n;
    tx.style.fill = 'var(--texto)';
  }
  el('line', { x1: ML, x2: W - MR, y1: y(0), y2: y(0), stroke: 'var(--linha)', 'stroke-width': 1 }, svg);

  // the hover: a crosshair and the counts at that moment
  const mira = el('line', { y1: MT, y2: H - MB, stroke: 'var(--fraco)', 'stroke-width': 1, visibility: 'hidden' }, svg);
  const dica = document.createElement('div');
  dica.className = 'dica';
  box.appendChild(dica);
  const alvo = el('rect', { x: ML, y: 0, width: W - ML - MR, height: H, fill: 'transparent' }, svg);
  alvo.addEventListener('mousemove', (ev) => {
    const r = svg.getBoundingClientRect();
    const vx = ((ev.clientX - r.left) / r.width) * W;
    const t = ((vx - ML) / (W - ML - MR)) * tMax;
    let i = 0;
    for (let k = 0; k < A.length; k++) if (Math.abs(A[k].t - t) < Math.abs(A[i].t - t)) i = k;
    const a = A[i];
    mira.setAttribute('x1', x(a.t));
    mira.setAttribute('x2', x(a.t));
    mira.setAttribute('visibility', 'visible');
    const tot = a.g.reduce((s, v) => s + v, 0);
    dica.innerHTML = '<b>t ' + a.t.toFixed(1) + ' s</b> · ' + tot + ' inimigos<br>' + GRUPOS.map((n, k) => '<i class="chip" style="background:' + CORES[k] + ';width:9px;height:9px"></i> ' + n + ': ' + a.g[k]).join('<br>') + '<br>perigos (asteroides, minas, destroços): ' + a.p + '<br>tiros inimigos: ' + a.tiros;
    dica.style.display = 'block';
    const px = ((x(a.t)) / W) * r.width;
    dica.style.left = Math.min(px + 14, r.width - dica.offsetWidth - 4) + 'px';
    dica.style.top = '8px';
  });
  alvo.addEventListener('mouseleave', () => { dica.style.display = 'none'; mira.setAttribute('visibility', 'hidden'); });

  // the table view
  const det = document.createElement('details');
  det.innerHTML = '<summary>ver os números (a cada 2 s)</summary><table><tr><th>t</th>' + GRUPOS.map((n) => '<th>' + n + '</th>').join('') + '<th>perigos</th><th>tiros</th></tr>'
    + A.filter((_, i) => i % 4 === 0).map((a) => '<tr><td class="n">' + a.t.toFixed(1) + '</td>' + a.g.map((v) => '<td class="n">' + v + '</td>').join('') + '<td class="n">' + a.p + '</td><td class="n">' + a.tiros + '</td></tr>').join('') + '</table>';
  sec.appendChild(det);
}
</script>
</body>
</html>
`;
fs.writeFileSync(SAIDA, html);
console.log(SAIDA, (html.length / 1024).toFixed(0), 'KB');
