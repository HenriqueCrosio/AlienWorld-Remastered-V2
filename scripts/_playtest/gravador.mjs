/**
 * THE PLAYTEST RECORDER (05/12, spec 2026-12-05-playtest-registro §5): a Vite plugin, dev server only. The game
 * (`src/dev/registro/envio.ts`) POSTs `{ sessao, linha }` to `/__playtest`; each line is appended, as it comes, to the
 * session's file `docs/superpowers/folhas/<date>/playtest/<sessao>.jsonl`. The date is the server's at the session's
 * first line (a session that crosses midnight stays in one file). The `sessao` line gets the git state.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { execSync } from 'node:child_process';

const dois = (n) => String(n).padStart(2, '0');

/** YYYY-MM-DD in local time (the folhas' folders are local dates). */
export function dataLocal(d) {
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}

/** The session's file, or null for a session id that is not a plain name (no paths from the page). */
export function caminhoDaSessao(raiz, d, sessao) {
  if (typeof sessao !== 'string' || !/^[\w-]{1,40}$/.test(sessao)) return null;
  return join(raiz, 'docs', 'superpowers', 'folhas', dataLocal(d), 'playtest', `${sessao}.jsonl`);
}

/**
 * The commit read from `.git` itself (HEAD → the branch's ref, loose or packed), for a server whose environment has no
 * `git` on the PATH (05/12: a dev server started by an earlier session wrote `commit: null`). Null when unreadable.
 */
export function commitPeloDisco(raiz) {
  try {
    const dir = join(raiz, '.git');
    const head = readFileSync(join(dir, 'HEAD'), 'utf8').trim();
    if (!head.startsWith('ref: ')) return head.slice(0, 8);
    const ref = head.slice(5);
    if (existsSync(join(dir, ref))) return readFileSync(join(dir, ref), 'utf8').trim().slice(0, 8);
    const linha = readFileSync(join(dir, 'packed-refs'), 'utf8').split(/\r?\n/).find((l) => l.endsWith(` ${ref}`));
    return linha ? linha.slice(0, 8) : null;
  } catch {
    return null;
  }
}

/**
 * The short commit and whether `src`/`index.html` have uncommitted changes. Without a working `git`: the commit from
 * the disk, and `mudancas` null (unknown).
 */
export function estadoDoGit(raiz) {
  try {
    const commit = execSync('git rev-parse --short HEAD', { cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    const mudancas = execSync('git status --porcelain -- src index.html', { cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().length > 0;
    return { commit, mudancas };
  } catch {
    return { commit: commitPeloDisco(raiz), mudancas: null };
  }
}

/** The line as written: the `sessao` line carries the git state; the others pass as they are. */
export function prepararLinha(linha, git) {
  return linha && linha.tipo === 'sessao' ? { ...linha, ...git } : linha;
}

export function pluginPlaytest({ raiz = process.cwd(), git = () => estadoDoGit(raiz), agora = () => new Date() } = {}) {
  /** sessao → its file, fixed at the first line */
  const arquivos = new Map();
  return {
    name: 'alienworld-playtest',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__playtest', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end();
          return;
        }
        let corpo = '';
        req.setEncoding('utf8');
        req.on('data', (c) => {
          corpo += c;
        });
        req.on('end', () => {
          try {
            const { sessao, linha } = JSON.parse(corpo);
            let arq = arquivos.get(sessao);
            if (!arq) {
              arq = caminhoDaSessao(raiz, agora(), sessao);
              if (!arq) throw new Error('sessão inválida');
              mkdirSync(dirname(arq), { recursive: true });
              arquivos.set(sessao, arq);
            }
            const saida = prepararLinha(linha, linha?.tipo === 'sessao' ? git() : null);
            appendFileSync(arq, `${JSON.stringify(saida)}\n`, 'utf8');
            res.statusCode = 204;
            res.end();
          } catch (e) {
            res.statusCode = 400;
            res.end(String(e));
          }
        });
      });
    },
  };
}
