// THE CAMPAIGN (06/12, spec 2026-12-06-checkpoint-continuar): the attempts, the boss door, the CONTINUE save — pure.
//   node --experimental-transform-types scripts/test-campanha.mjs
import fs from 'node:fs';
import {
  REG, CHAVE_SALVO, FASE_MIN_SALVO, tentativas, novaJogada, tentarDeNovo, guardarPorta, portaDa, esquecerPorta,
  salvoDaEntrada, gravarSalvo, lerSalvo, apagarSalvo, reporSalvo, runId, sessaoContinuou,
} from '../src/campanha.ts';
import { estoque, entrarNaFaseEstoque } from '../src/estoqueEstrelas.ts';
import { naveEscolhida, ESCOLHAS } from '../src/ships.ts';

let falhas = 0;
const ok = (c, m, e) => { console.log(`${c ? '✔' : '✘'} ${m}${!c && e !== undefined ? `  ${JSON.stringify(e)}` : ''}`); if (!c) falhas++; };
const registro = () => { const m = new Map(); return { get: (k) => m.get(k), set: (k, v) => void m.set(k, v), m }; };
const guarda = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), m }; };

// the keys are the run's own: the same strings the modules that own them use
const fonte = (p) => fs.readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8');
ok(fonte('cartas.ts').includes(`const CHAVE = '${REG.mao}'`) && fonte('cartas.ts').includes(`const CHAVE_CHECKPOINT = '${REG.maoEntrada}'`), 'the hand keys are cartas.ts\'s');
ok(fonte('pecas.ts').includes(`const CHAVE_UMUP = '${REG.umUp}'`), 'the 1-UP key is pecas.ts\'s');
ok(fonte('estoqueEstrelas.ts').includes(`'${REG.estoque}'`) && fonte('estoqueEstrelas.ts').includes(`'${REG.estoqueEntrada}'`) && fonte('estoqueEstrelas.ts').includes(`'${REG.ensinou}'`), 'the star keys are estoqueEstrelas.ts\'s');
ok(fonte('ships.ts').includes(`'${REG.modelo}'`) && fonte('ships.ts').includes(`'${REG.pintura}'`), 'the ship-choice keys are ships.ts\'s');

{ // THE ATTEMPTS
  const r = registro();
  ok(tentativas(r) === 0, 'a fresh registry: no attempt');
  tentarDeNovo(r); tentarDeNovo(r);
  ok(tentativas(r) === 2, 'each retry counts one');
  guardarPorta(r, { fase: 2, pontos: 900, mao: ['A'], estoque: 1, pegas: 2, semDano: false });
  novaJogada(r);
  ok(tentativas(r) === 0 && portaDa(r, 2) === null, 'a new run: no attempt, no door');
}
{ // THE DOOR
  const r = registro();
  const p = { fase: 3, pontos: 1234, mao: ['WPN_001', 'EFF_004'], estoque: 2, pegas: 3, semDano: true };
  guardarPorta(r, p);
  const q = portaDa(r, 3);
  ok(q && q.pontos === 1234 && q.mao.join() === 'WPN_001,EFF_004' && q.estoque === 2 && q.pegas === 3 && q.semDano === true, 'the door keeps the stage as it was there', q);
  p.mao.push('X');
  ok(portaDa(r, 3).mao.length === 2, 'and it is a copy: what changes after does not reach it');
  ok(portaDa(r, 4) === null, 'it is the door of ITS stage only');
  esquecerPorta(r);
  ok(portaDa(r, 3) === null, 'forgotten, it is gone');
}
{ // THE SAVE: the stage's ENTRY, whatever was won after it
  const r = registro();
  r.set(REG.maoEntrada, { 2: ['WPN_001'], 3: ['WPN_001', 'EFF_004'] });
  r.set(REG.mao, ['WPN_001', 'EFF_004', 'DEF_001']); // a card won inside the stage: not the entry's
  r.set(REG.estoqueEntrada, { 1: 0, 2: 1, 3: 2 });
  r.set(REG.estoque, 5);
  r.set(REG.ensinou, true);
  r.set(REG.umUp, 3);
  r.set(REG.modelo, ESCOLHAS[1].modelo); r.set(REG.pintura, ESCOLHAS[1].pintura);
  tentarDeNovo(r); tentarDeNovo(r); tentarDeNovo(r);
  const s = salvoDaEntrada(r, { fase: 3, conducao: 'free', nave: 'humana', pontos: 4820 });
  ok(s.fase === 3 && s.conducao === 'free' && s.nave === 'humana' && s.pontos === 4820 && s.tentativas === 3, 'the save: the stage, the handling, the ship, the entry score, the attempts', s);
  ok(s.mao.join() === 'WPN_001,EFF_004' && s.estoque === 2, 'the entry hand and the entry stock, not what was won after', s);
  ok(s.ensinou === true && s.umUp === 3, 'the table already taught, the pending 1-UP', s);

  const g = guarda();
  gravarSalvo(g, s);
  const lido = lerSalvo(g);
  ok(lido && JSON.stringify(lido) === JSON.stringify(s), 'written and read back the same', lido);

  const r2 = registro();
  reporSalvo(r2, lido);
  entrarNaFaseEstoque(r2, 3); // what the stage entry does: the stock checkpoint of THIS stage is the saved one
  ok(estoque(r2) === 2, 'put back, the stage entry gives the saved stock');
  ok((r2.get(REG.maoEntrada) ?? {})[3]?.join() === 'WPN_001,EFF_004' && r2.get(REG.mao).join() === 'WPN_001,EFF_004', 'and the saved hand, as the entry hand of its stage');
  ok(naveEscolhida(r2).modelo === ESCOLHAS[1].modelo && naveEscolhida(r2).pintura === ESCOLHAS[1].pintura, 'the hangar choice comes back');
  ok(tentativas(r2) === 3 && r2.get(REG.umUp) === 3 && r2.get(REG.ensinou) === true && portaDa(r2, 3) === null, 'the attempts, the 1-UP, the teaching; no door');

  apagarSalvo(g);
  ok(lerSalvo(g) === null, 'erased: no save');
}
{ // GARBAGE IS NO SAVE
  const g = guarda();
  ok(lerSalvo(g) === null, 'nothing written: no save');
  for (const lixo of ['', '{', 'null', '[]', '{"v":2,"fase":3}', JSON.stringify({ v: 1, fase: 1, conducao: 'free', nave: 'humana', pontos: 0, mao: [], estoque: 0, ensinou: false, umUp: 0, modelo: 'a', pintura: null, tentativas: 0 }),
    JSON.stringify({ v: 1, fase: 9, conducao: 'free', nave: 'humana', pontos: 0, mao: [], estoque: 0, ensinou: false, umUp: 0, modelo: 'a', pintura: null, tentativas: 0 }),
    JSON.stringify({ v: 1, fase: 3, conducao: 'free', nave: 'humana', pontos: -5, mao: [], estoque: 0, ensinou: false, umUp: 0, modelo: 'a', pintura: null, tentativas: 0 }),
    JSON.stringify({ v: 1, fase: 3, conducao: 'free', nave: 'humana', pontos: 10, mao: [7], estoque: 0, ensinou: false, umUp: 0, modelo: 'a', pintura: null, tentativas: 0 })]) {
    g.setItem(CHAVE_SALVO, lixo);
    ok(lerSalvo(g) === null, `garbage is no save: ${lixo.slice(0, 40) || '(empty)'}`);
  }
  ok(FASE_MIN_SALVO === 2, 'the F1 is never saved: it is the START');
}
{ // A guard that refuses (private mode, an iframe): writing never throws
  const g = { getItem: () => { throw new Error('no'); }, setItem: () => { throw new Error('no'); } };
  let lancou = false;
  try { gravarSalvo(g, salvoDaEntrada(registro(), { fase: 2, conducao: 'diegetico', nave: 'humana', pontos: 0 })); apagarSalvo(g); ok(lerSalvo(g) === null, 'a refusing guard: no save, no error'); } catch { lancou = true; }
  ok(!lancou, 'and nothing thrown');
}
{ // GINGA (07/12, the site's spec C, C1): the run's id ties its sessions on the leaderboard
  const r = registro();
  novaJogada(r);
  const id = r.get(REG.run);
  ok(typeof id === 'string' && id.length >= 8 && sessaoContinuou(r) === false, 'a START makes a run id, not continued', id);
  novaJogada(r);
  ok(r.get(REG.run) !== id, 'each START a new run');
  const s = salvoDaEntrada(r, { fase: 3, conducao: 'free', nave: 'humana', pontos: 900 });
  ok(s.run === r.get(REG.run), 'the save carries the run id', s.run);
  const g = guarda();
  gravarSalvo(g, s);
  ok(lerSalvo(g)?.run === s.run, 'and reads it back');
  const outro = registro();
  reporSalvo(outro, lerSalvo(g));
  ok(runId(outro) === s.run && sessaoContinuou(outro) === true, 'the CONTINUE: the same run, a session that continued');
  // a save from before the ids (none written): still a save, and its CONTINUE starts a run of its own
  const { run: _sem, ...antigo } = s;
  g.setItem(CHAVE_SALVO, JSON.stringify(antigo));
  const lido = lerSalvo(g);
  ok(lido !== null && !('run' in lido), 'a save without the id is still a save');
  const terceiro = registro();
  reporSalvo(terceiro, lido);
  ok(typeof runId(terceiro) === 'string' && runId(terceiro) !== s.run && sessaoContinuou(terceiro), 'and its CONTINUE gets a new id');
  g.setItem(CHAVE_SALVO, JSON.stringify({ ...s, run: 'x'.repeat(65) }));
  ok(lerSalvo(g) !== null && !('run' in lerSalvo(g)), 'an absurd id is dropped, the save kept');
  ok(runId(registro()).length >= 8, 'a run with no id (from before the ids) gets one on the spot');
}
console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo'); process.exitCode = falhas ? 1 : 0;
