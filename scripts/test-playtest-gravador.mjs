// THE PLAYTEST RECORDER (spec 2026-12-05-playtest-registro §5): the paths, the git line, and the plugin's middleware
// writing into a temporary folder.
//   node scripts/test-playtest-gravador.mjs
import { EventEmitter } from 'node:events';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { caminhoDaSessao, commitPeloDisco, dataLocal, estadoDoGit, pluginPlaytest, prepararLinha } from './_playtest/gravador.mjs';

const falhas = [];
const conferir = (ok, nome, info) => { console.log(`${ok ? 'OK  ' : 'FALHOU'} ${nome}${ok ? '' : ` → ${JSON.stringify(info)}`}`); if (!ok) falhas.push(nome); };

const d = new Date(2026, 11, 5, 23, 59, 30);
conferir(dataLocal(d) === '2026-12-05', 'a data local', dataLocal(d));
const c = caminhoDaSessao('/raiz', d, '20-01-02');
conferir(c === join('/raiz', 'docs', 'superpowers', 'folhas', '2026-12-05', 'playtest', '20-01-02.jsonl'), 'o arquivo da sessão', c);
conferir(caminhoDaSessao('/raiz', d, '../fora') === null && caminhoDaSessao('/raiz', d, 'a/b') === null && caminhoDaSessao('/raiz', d, 7) === null, 'sessão que não é um nome simples: recusada');
conferir(JSON.stringify(prepararLinha({ tipo: 'sessao', url: 'u' }, { commit: 'abc', mudancas: false })) === JSON.stringify({ tipo: 'sessao', url: 'u', commit: 'abc', mudancas: false }), 'a linha sessão leva o git');
conferir(JSON.stringify(prepararLinha({ tipo: 'golpe' }, null)) === '{"tipo":"golpe"}', 'as outras passam iguais');

// the middleware, for real, into a temporary root
const raiz = mkdtempSync(join(tmpdir(), 'playtest-'));
let rota = null;
let fn = null;
const plugin = pluginPlaytest({ raiz, git: () => ({ commit: 'abc1234', mudancas: true }), agora: () => d });
conferir(plugin.apply === 'serve', 'só no servidor de dev', plugin.apply);
plugin.configureServer({ middlewares: { use: (r, f) => { rota = r; fn = f; } } });
conferir(rota === '/__playtest', 'a rota', rota);
const post = (corpo, method = 'POST') => new Promise((resolve) => {
  const req = Object.assign(new EventEmitter(), { method, setEncoding() {} });
  const res = { statusCode: 0, end() { resolve(this.statusCode); } };
  fn(req, res, () => resolve('next'));
  req.emit('data', corpo);
  req.emit('end');
});
conferir(await post(JSON.stringify({ sessao: '20-01-02', linha: { n: 0, tipo: 'sessao' } })) === 204, 'a 1ª linha gravada');
conferir(await post(JSON.stringify({ sessao: '20-01-02', linha: { n: 1, tipo: 'golpe' } })) === 204, 'a 2ª linha gravada');
conferir(await post('não é json') === 400, 'corpo quebrado: 400');
conferir(await post(JSON.stringify({ sessao: '../x', linha: {} })) === 400, 'sessão perigosa: 400');
conferir(await post('', 'GET') === 405, 'só POST');
const linhas = readFileSync(caminhoDaSessao(raiz, d, '20-01-02'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
conferir(linhas.length === 2 && linhas[0].commit === 'abc1234' && linhas[0].mudancas === true && linhas[1].tipo === 'golpe', 'o arquivo: a sessão com o git, depois o golpe', linhas);
rmSync(raiz, { recursive: true, force: true });

// the commit without git on the PATH: read from `.git` (a fake one in a folder that is not a repository)
const falso = mkdtempSync(join(tmpdir(), 'playtest-git-'));
mkdirSync(join(falso, '.git', 'refs', 'heads', 'feat'), { recursive: true });
writeFileSync(join(falso, '.git', 'HEAD'), 'ref: refs/heads/feat/x\n');
writeFileSync(join(falso, '.git', 'refs', 'heads', 'feat', 'x'), '984bd247c718225787c1b17420515942b9cc0e90\n');
conferir(commitPeloDisco(falso) === '984bd247', 'o commit pelo disco (ref solta)', commitPeloDisco(falso));
rmSync(join(falso, '.git', 'refs', 'heads', 'feat', 'x'));
writeFileSync(join(falso, '.git', 'packed-refs'), '# pack-refs with: peeled\nabcdef0123456789abcdef0123456789abcdef01 refs/heads/feat/x\n');
conferir(commitPeloDisco(falso) === 'abcdef01', 'o commit pelo disco (packed-refs)', commitPeloDisco(falso));
const g = estadoDoGit(falso);
conferir(g.commit === 'abcdef01' && g.mudancas === null, 'sem repositório de verdade: o commit do disco, mudanças desconhecidas', g);
rmSync(falso, { recursive: true, force: true });

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
