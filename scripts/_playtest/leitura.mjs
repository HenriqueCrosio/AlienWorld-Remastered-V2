/**
 * THE PLAYTEST READING (05/12, spec 2026-12-05-playtest-registro §6), pure: the JSONL lines → the attempts → the
 * tables and the marks, in Markdown. No disk here (`ler.mjs` reads and writes; `scripts/test-playtest-leitura.mjs`).
 * The comparison with the measures that still hold (01/12, the real hand) is not here: it is done by hand, with sources.
 */

const num = (x, casas = 1) => (typeof x !== 'number' || Number.isNaN(x) ? '—' : x.toFixed(casas).replace('.', ','));
const pct = (x) => (typeof x === 'number' && !Number.isNaN(x) ? `${Math.round(x * 100)} %` : '—');
const tabela = (cab, linhas) =>
  [`| ${cab.join(' | ')} |`, `|${cab.map(() => '---').join('|')}|`, ...linhas.map((l) => `| ${l.join(' | ')} |`)].join('\n');
const somar = (alvo, fonte) => {
  for (const [k, v] of Object.entries(fonte ?? {})) alvo[k] = (alvo[k] ?? 0) + v;
};
/** The causes' key, as the fight recorder writes it (`src/dev/registro/contas.ts`). */
const chaveDaCausa = (g) => (g.quem ? `${g.causa}:${g.quem}` : g.causa);
/** The attempts grouped by stage, in stage order. */
const porFase = (lista) => {
  const m = new Map();
  for (const tt of lista) m.set(tt.inicio.fase, [...(m.get(tt.inicio.fase) ?? []), tt]);
  return [...m.entries()].sort((a, b) => a[0] - b[0]);
};

/** One file's lines, ordered by `n` (blank lines skipped, broken lines counted). */
export function lerJsonl(texto) {
  const linhas = [];
  let quebradas = 0;
  for (const bruta of texto.split(/\r?\n/)) {
    if (!bruta.trim()) continue;
    try {
      linhas.push(JSON.parse(bruta));
    } catch {
      quebradas++;
    }
  }
  linhas.sort((a, b) => (a.n ?? 0) - (b.n ?? 0));
  return { linhas, quebradas };
}

/** The numbers missing from 0..max(n): lines that never reached the disk. */
export function buracos(linhas) {
  const ns = new Set(linhas.map((l) => l.n));
  const max = Math.max(-1, ...ns);
  const faltam = [];
  for (let i = 0; i <= max; i++) if (!ns.has(i)) faltam.push(i);
  return faltam;
}

/** A session's attempts: from each `fase_inicio` to its `fase_fim` (`fim` null when the tab closed first). */
export function tentativas(linhas) {
  const lista = [];
  let atual = null;
  for (const l of linhas) {
    if (l.tipo === 'fase_inicio') {
      if (atual) lista.push(atual);
      atual = { inicio: l, golpes: [], chefes: [], fim: null };
    } else if (l.tipo === 'fase_fim') {
      if (atual) {
        atual.fim = l;
        lista.push(atual);
        atual = null;
      }
    } else if (l.tipo === 'golpe') atual?.golpes.push(l);
    else if (l.tipo === 'chefe') atual?.chefes.push(l);
  }
  if (atual) lista.push(atual);
  return lista;
}

export function resumoDaTentativa(tt) {
  return {
    fase: tt.inicio.fase,
    resultado: tt.fim?.resultado ?? 'sem fim',
    s: tt.fim ? (Date.parse(tt.fim.em) - Date.parse(tt.inicio.em)) / 1000 : null,
    vidasPerdidas: tt.golpes.filter((g) => !g.absorvido).length,
    casco: tt.golpes.filter((g) => g.absorvido).length,
    pegas: tt.fim?.pegas ?? null,
    mao: tt.inicio.mao ?? [],
    treino: !!tt.inicio.treino,
    atalho: !!tt.inicio.atalho,
    porta: !!tt.inicio.porta,
  };
}

/** What may be far off, each with its source (spec §6): his marks of 26/11, and mine, said as mine. */
export function marcas(lista) {
  const out = [];
  // spec 2026-11-26 §6 (his): a boss phase with no breathing room; a boss phase that passes in under 2 s
  for (const tt of lista)
    for (const c of tt.chefes)
      (c.fases ?? []).forEach((f, i) => {
        // the attempt ended inside this phase (death, quit): its time says nothing about the phase
        const cortada = !c.terminou && i === c.fases.length - 1;
        if (f.s >= 2 && f.respiroMax < 1)
          out.push({ fonte: 'spec 26/11 §6', texto: `F${c.fase} · ${f.fase}: sem respiro (o maior intervalo sem ameaça nova: ${num(f.respiroMax, 2)} s em ${num(f.s)} s)` });
        if (f.s < 2 && !cortada) out.push({ fonte: 'spec 26/11 §6', texto: `F${c.fase} · ${f.fase}: passou em ${num(f.s)} s` });
      });
  // mine: an attack that hit in EVERY attempt of a fight (2 attempts or more)
  const porChefe = new Map();
  for (const tt of lista) for (const c of tt.chefes) porChefe.set(c.fase, [...(porChefe.get(c.fase) ?? []), c]);
  for (const [f, cs] of porChefe) {
    if (cs.length < 2) continue;
    for (const a of Object.keys(cs[0].total?.porAtaque ?? {}))
      if (cs.every((c) => (c.total?.porAtaque?.[a] ?? 0) > 0))
        out.push({ fonte: 'minha', texto: `F${f}: o ataque "${a}" acertou em todas as ${cs.length} tentativas` });
  }
  // mine: where the lives fell, per stage (the cause that took the most)
  const vidas = new Map();
  for (const tt of lista)
    for (const g of tt.golpes) {
      if (g.absorvido) continue;
      const m = vidas.get(tt.inicio.fase) ?? new Map();
      m.set(chaveDaCausa(g), (m.get(chaveDaCausa(g)) ?? 0) + 1);
      vidas.set(tt.inicio.fase, m);
    }
  for (const [f, m] of [...vidas.entries()].sort((a, b) => a[0] - b[0])) {
    const total = [...m.values()].reduce((a, b) => a + b, 0);
    const [causa, n] = [...m.entries()].sort((a, b) => b[1] - a[1])[0];
    out.push({ fonte: 'minha', texto: `F${f}: ${n} de ${total} vida(s) perdida(s) por ${causa}` });
  }
  return out;
}

/** The whole reading, in Markdown. `sessoes` = [{ arquivo, linhas, quebradas }]. */
export function montarLeitura(sessoes) {
  const p = ['# A leitura do playtest', '', '## As sessões', ''];
  const lista = [];
  const mesas = [];
  for (const s of sessoes) {
    const cab = s.linhas.find((l) => l.tipo === 'sessao');
    const faltam = buracos(s.linhas);
    p.push(
      `- \`${s.arquivo}\` — commit ${cab?.commit ?? '?'}${cab?.mudancas ? ' (com mudanças sem commit no src)' : ''}` +
        `${s.quebradas ? ` · ${s.quebradas} linha(s) quebrada(s)` : ''}` +
        `${faltam.length ? ` · ⚠️ linhas que não chegaram: ${faltam.join(', ')}` : ''}`,
    );
    lista.push(...tentativas(s.linhas));
    mesas.push(...s.linhas.filter((l) => l.tipo === 'mesa'));
  }

  p.push('', '## As fases (cada tentativa, na ordem)', '');
  p.push(
    tabela(
      ['#', 'Fase', 'Resultado', 'Tempo real (s)', 'Vidas perdidas', 'Golpes no casco', 'Estrelas pegas', 'Mão na entrada', 'Obs.'],
      lista.map((tt, i) => {
        const r = resumoDaTentativa(tt);
        const obs = [r.porta && 'do chefão', r.treino && 'treino', r.atalho && 'atalho de dev'].filter(Boolean).join(', ');
        return [i + 1, `F${r.fase}`, r.resultado, num(r.s, 0), r.vidasPerdidas, r.casco, r.pegas ?? '—', r.mao.join(', ') || '—', obs];
      }),
    ),
  );

  p.push('', '## Os golpes por causa (por fase, todas as tentativas)', '');
  for (const [f, tts] of porFase(lista)) {
    const m = new Map();
    for (const tt of tts)
      for (const g of tt.golpes) {
        const e = m.get(chaveDaCausa(g)) ?? { n: 0, vidas: 0, luta: 0 };
        e.n++;
        if (!g.absorvido) e.vidas++;
        if (g.luta) e.luta++;
        m.set(chaveDaCausa(g), e);
      }
    if (!m.size) continue;
    p.push(`**F${f}**`, '', tabela(['Causa', 'Golpes', 'Vidas', 'No chefão'], [...m.entries()].sort((a, b) => b[1].n - a[1].n).map(([k, e]) => [k, e.n, e.vidas, e.luta])), '');
  }

  p.push('', '## O dano por fonte e os abates (por fase, todas as tentativas)', '');
  for (const [f, tts] of porFase(lista)) {
    const dano = {};
    const abates = {};
    for (const tt of tts) {
      somar(dano, tt.fim?.medidas?.dano_por_fonte);
      somar(abates, tt.fim?.medidas?.abates);
    }
    const total = Object.values(dano).reduce((a, b) => a + b, 0);
    if (!total && !Object.keys(abates).length) continue;
    p.push(`**F${f}**`, '', tabela(['Fonte', 'Dano', 'Parte'], Object.entries(dano).sort((a, b) => b[1] - a[1]).map(([k, d]) => [k, Math.round(d), pct(total ? d / total : 0)])), '');
    p.push(`Abates: ${Object.entries(abates).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(' · ') || '—'}`, '');
  }

  p.push('', '## Os chefões (cada tentativa, por fase do chefão)', '');
  const linhasChefe = [];
  lista.forEach((tt, i) =>
    tt.chefes.forEach((c) =>
      (c.fases ?? []).forEach((f) =>
        linhasChefe.push([i + 1, `F${c.fase}`, c.terminou ? 'sim' : 'não', f.fase, num(f.s), pct(f.acerto), f.golpes, f.vidas, `${num(f.ameacasMedia)} / ${f.ameacasPico}`, num(f.respiroMax)]),
      ),
    ),
  );
  p.push(
    linhasChefe.length
      ? tabela(['Tent.', 'Fase', 'Chefão morreu', 'Fase do chefão', 's', 'Acerto', 'Golpes', 'Vidas', 'Ameaças méd / pico', 'Respiro máx (s)'], linhasChefe)
      : 'Nenhuma luta de chefão registrada.',
  );

  p.push('', '## As mesas', '');
  p.push(
    mesas.length
      ? tabela(
          ['#', 'Mesa', 'Ofertas (cada rolagem)', 'Rerrolagens', 'Escolhida', 'Estrelas'],
          mesas.map((m, i) => [i + 1, m.titulo, (m.rolagens ?? []).map((r) => r.join(', ')).join(' → '), m.rerrolagens, m.escolhida, `${m.estrelasAntes} → ${m.estrelasDepois}`]),
        )
      : 'Nenhuma mesa registrada.',
  );

  const ms = marcas(lista);
  p.push('', '## As marcas (o que pode estar muito fora)', '');
  p.push(ms.length ? ms.map((m) => `- [${m.fonte}] ${m.texto}`).join('\n') : 'Nenhuma.');
  p.push('', '> A leitura aponta; ele decide. A comparação com as medidas de 01/12 (a mão real) é feita à mão, com a fonte (spec §6).', '');
  return p.join('\n');
}
