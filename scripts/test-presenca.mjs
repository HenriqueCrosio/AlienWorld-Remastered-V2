// 02/12 — THE BOSS IS THERE (`src/som/regrasPresenca.ts`), the pure rules: the bed always there and giving way to the attacks; the call only
// in a silence, never twice the same; the pain once per mark, apart; a head that dies takes her breath with it; the silence when nobody speaks.
//   node --experimental-transform-types scripts/test-presenca.mjs [pasta-do-src]
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const src = process.argv[2] ?? 'src';
const { DENTRO, FALA, FalaDoChefe, PRESENCAS } = await import(pathToFileURL(resolve(src, 'som/regrasPresenca.ts')).href);
const { SONS } = await import(pathToFileURL(resolve(src, 'som/catalogoSons.ts')).href);
const { ABRE, VOZ_DB, ganhoAberto, ganhoDaCamada } = await import(pathToFileURL(resolve(src, 'som/mixagem.ts')).href);
const { DUCK, reducaoDaTrilha } = await import(pathToFileURL(resolve(src, 'som/trilha.ts')).href);
let falhas = 0;
const ok = (c, m, e) => { console.log(`${c ? '✔' : '✘'} ${m}${!c && e !== undefined ? `  ${JSON.stringify(e)}` : ''}`); if (!c) falhas++; };
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const voz = (o = {}) => ({ quem: 'capitania', x: 300, vida: 1, livre: true, ...o });
const DT = 1 / 60;
/** runs `s` seconds; `ataque(t)` says when an attack sounds; returns [t, name] of what was said, and the last order */
const corre = (f, s, v, ataque = () => false) => { const d = []; let o; for (let t = 0; t < s; t += DT) { o = f.passo(DT, typeof v === 'function' ? v(t) : v, ataque(t)); for (const n of o.tocar) d.push([t, n]); } return { d, o }; };

{
  const nomes = Object.values(PRESENCAS).flatMap((p) => [...p.leito.map((l) => l.nome), ...(p.chama?.nomes ?? []), ...(p.dor ?? []), ...(p.chega ?? []).flatMap((c) => c.nome), ...(p.conversas ?? []).flat().map((f) => f.nome), ...(p.lugar?.nomes ?? [])]).concat(DENTRO.nome);
  ok(nomes.every((n) => SONS[n]), 'every sound the rules name is in the catalogue', nomes.filter((n) => !SONS[n]));
  ok(Object.values(PRESENCAS).flatMap((p) => p.leito).every((l) => SONS[l.nome].laco && SONS[l.nome].camada === 'presenca'), 'every bed is a loop on the presence layer');
  ok(Object.values(PRESENCAS).flatMap((p) => p.chama?.nomes ?? []).every((n) => !SONS[n].laco && SONS[n].prioridade === 'chefe'), 'every call is a one-shot with the boss\'s priority');
}
{
  const f = new FalaDoChefe(rnd); const o = f.passo(DT, voz(), false);
  ok(o.leitos.length === 1 && o.cede === 1, 'her bed is there from the first frame');
  ok(f.passo(DT, voz(), true).cede === FALA.cede, 'and gives way while an attack of hers is read');
  ok(f.passo(DT, null, false).leitos.length === 0, 'nobody to speak (dead, inside a scene): nothing sounds');
}
{
  // an attack of 0.9 s every 2 s: the gaps are 1.1 s long
  const f = new FalaDoChefe(rnd); const atq = (t) => t % 2 < 0.9; const { d } = corre(f, 120, voz(), atq);
  const ch = d.filter(([, n]) => PRESENCAS.capitania.chama.nomes.includes(n));
  ok(ch.length >= 7 && ch.length <= 14, `she speaks now and then (${ch.length} calls in 2 min)`);
  ok(ch.every(([t]) => !atq(t) && t % 2 >= 0.9 + FALA.silencio - 0.05), 'always inside a silence, never over an attack', ch.filter(([t]) => atq(t)));
  ok(ch.every(([, n], i) => !i || n !== ch[i - 1][1]), 'never the same one twice in a row');
  ok(corre(new FalaDoChefe(rnd), 60, voz(), () => true).d.every(([, n]) => !PRESENCAS.capitania.chama.nomes.includes(n) || PRESENCAS.capitania.chega.some((c) => [c.nome].flat().includes(n))), 'an attack that never ends: not a word over it');
  ok(corre(new FalaDoChefe(rnd), 40, voz({ livre: false })).d.every(([, n]) => !PRESENCAS.capitania.chama.nomes.includes(n) || PRESENCAS.capitania.chega.some((c) => [c.nome].flat().includes(n))), 'a scripted beat has the floor: she says nothing new');
}
{
  const f = new FalaDoChefe(rnd); const { d } = corre(f, 40, (t) => voz({ vida: t < 10 ? 1 : t < 20 ? 0.7 : t < 30 ? 0.45 : 0.2 })); const dor = d.filter(([, n]) => n.includes('.dor'));
  ok(dor.length === 3, 'one pain per mark (75, 50, 25 %)', dor);
  const g = new FalaDoChefe(rnd); const j = corre(g, 10, (t) => voz({ vida: Math.max(0.1, 1 - t * 2) })).d.filter(([, n]) => n.includes('.dor'));
  ok(j.every(([t], i) => !i || t - j[i - 1][0] >= FALA.entreDores - 0.05), 'a life that falls at once does not pile them up', j);
  ok(corre(new FalaDoChefe(rnd), 5, voz({ vida: 0.4 })).d.every(([, n]) => !n.includes('.dor')), 'a form that begins already hurt does not cry for it');
}
{
  const f = new FalaDoChefe(rnd); const leitos = (o) => o.leitos.map((l) => l.nome.split('.').at(-1)).join();
  const a = corre(f, 3, voz({ quem: 'serpente3' })).o; const b = corre(f, 4, voz({ quem: 'serpente2' })); const c = corre(f, 4, voz({ quem: 'serpente1' }));
  ok(leitos(a) === 'ciano,verde,laranja' && leitos(b.o) === 'verde,laranja' && leitos(c.o) === 'laranja', 'the Serpent: a head that dies takes her breath with it', [leitos(a), leitos(b.o), leitos(c.o)]);
  ok(b.d.some(([, n]) => n.endsWith('luto')) && c.d.some(([, n]) => n.endsWith('luto')), 'and the others mourn her');
}
{
  const v = (vida) => new FalaDoChefe(rnd).passo(DT, voz({ vida }), false).leitos[0];
  ok(v(0.2).taxa > v(1).taxa && v(0.2).nivel > v(1).nivel, 'the last stretch: her bed faster and louder');
  ok(corre(new FalaDoChefe(rnd), 200, voz({ quem: 'guardiao', vida: 0.4 })).d.some(([, n]) => n === DENTRO.nome) && !corre(new FalaDoChefe(rnd), 200, voz({ quem: 'guardiao' })).d.some(([, n]) => n === DENTRO.nome), 'the Guardian near his end: what is inside him is heard, and only then');
}
{
  // the conversation (02/12): attacks of 1.5 s every 3 s — the gaps are shorter than a whole talk, and it is said anyway, in order
  const f = new FalaDoChefe(rnd); const atq = (t) => t % 3 < 1.5; const { d } = corre(f, 240, voz({ quem: 'serpente3' }), atq); const C = PRESENCAS.serpente3.conversas; const falas = d.filter(([t, n]) => C.flat().some((x) => x.nome === n) && t > 8);
  const inteiras = C.filter((c) => falas.some(([, n], i) => n === c[0].nome && c.every((x, k) => falas[i + k]?.[1] === x.nome)));
  ok(inteiras.length === C.length, 'every conversation is heard whole, its lines in order, in the gaps', { inteiras: inteiras.length, falas: falas.map(([t, n]) => `${t.toFixed(0)} ${n.slice(13)}`) });
  ok(falas.every(([t]) => !atq(t)), 'and never over an attack');
}
{
  const f = new FalaDoChefe(rnd); const { d } = corre(f, 200, voz({ quem: 'besta' })); const N = PRESENCAS.besta.chama.nomes; const ch = d.map(([, n]) => n).filter((n) => N.includes(n)).slice(0, N.length);
  ok(new Set(ch).size === N.length, 'the calls come out of a bag: all are heard before one comes back', ch);
  ok(!corre(new FalaDoChefe(rnd), 0.9, voz()).d.length, 'nothing in the first second');
  const g = new FalaDoChefe(rnd); let disse = 0; for (let t = 0; t < 60; t += DT) disse += g.passo(DT, voz({ quem: 'besta' }), false, true).tocar.filter((n) => N.includes(n)).length;
  ok(disse === 0, 'while a line is still being said, no other covers it');
}
{
  // THE FLOOR IS HERS (03/12): what she says is on the layer that yields to nobody, and the rest steps down for it
  const dita = (n) => n.startsWith('voz.') || /^presenca[.].*[.](chama|gemido|dor|canto|espreita|cabo|dentro|buzina|luto)[A-Za-z]*[0-9]?$/.test(n) && !n.endsWith('Longe');
  const ditas = Object.entries(SONS).filter(([n]) => dita(n));
  ok(ditas.length > 70 && ditas.every(([, d]) => d.camada === 'voz' && !d.laco), `every line, call and pain is on the voice's layer (${ditas.length})`, ditas.filter(([, d]) => d.camada !== 'voz').map(([n]) => n));
  ok(Object.entries(SONS).every(([n, d]) => d.camada !== 'voz' || dita(n)), 'and nothing else is');
  // (03/12, at night, him without the track: *"a capitania está muito alta, além do guardião"* — with nothing to stand over, she says it lower)
  const vz = (musica) => 20 * Math.log10(ganhoDaCamada('voz', { geral: 0.5, efeitos: 0.8, musica }) / 0.4); ok(Math.abs(vz(1) - VOZ_DB.comTrilha) < 0.01 && Math.abs(vz(0) - VOZ_DB.semTrilha) < 0.01 && vz(0) < vz(0.5) && vz(0.5) < vz(1) && vz(1) <= 0, `her voice is said over the track (${vz(1).toFixed(1)} dB), and lower without it (${vz(0).toFixed(1)})`);
  const G = ABRE.db; ok(G.golpes < -4 && G.golpes >= -9 && G.ataque >= 0 && G.ataque <= 3, 'the hits step down, her attacks come up a little (they are read over her words)', G);
  ok(ganhoAberto('golpes', 0) === 1 && ganhoAberto('golpes', 1) < ganhoAberto('golpes', 0.5) && ganhoAberto('golpes', 5) === ganhoAberto('golpes', 1), 'a call asks for less of the floor than a line, and nobody for more than all');
  ok(reducaoDaTrilha(-60, false, 0) === 0 && reducaoDaTrilha(-60, false, 1) === G.trilha && reducaoDaTrilha(0, true, 1) === Math.min(DUCK.maximo, G.trilha), 'the track steps down for a line too');
  const usadas = new Set([...Object.values(PRESENCAS).flatMap((p) => [...(p.chama?.nomes ?? []), ...(p.chega ?? []).flatMap((c) => c.nome), ...(p.conversas ?? []).flat().map((f) => f.nome)])]);
  const geradas = ['torre.anuncio2', 'torre.anuncio3', 'serpente.conversa', 'serpente.grito', 'enguia.rosnado4', 'guardiao.corpo4', 'guardiao.urro2', 'besta.provoca5'].map((n) => `voz.${n}`);
  ok(geradas.every((n) => usadas.has(n)), 'the generated takes have their moments (the eel\'s second roar is at her rings)', geradas.filter((n) => !usadas.has(n)));
}
console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo'); process.exitCode = falhas ? 1 : 0;
