# O registro do playtest — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Com `?registro`, tudo o que ele jogar na 5173 (fase, golpe, mesa, luta de chefão) vira, na hora, uma linha num
arquivo do disco; e um script lê esses arquivos e aponta o que pode estar muito fora.

**Architecture:** O jogo (só em dev, `src/dev/registro/`) manda cada acontecimento por `POST /__playtest`; um plugin do
Vite que só existe no servidor de dev (`scripts/_playtest/gravador.mjs`) acrescenta a linha ao arquivo da sessão em
`docs/superpowers/folhas/<data>/playtest/<hh-mm-ss>.jsonl`. O registro da luta de 26/11 (`RegistroLuta`) e o contador
`Medidas` seguem como estão; o `ligar.ts` passa a compô-los com as linhas novas. A mesa avisa por um gancho estático da
`CartasScene` (a mesa pode rodar no jogo da camada HD). A leitura (`scripts/_playtest/leitura.mjs`, pura) monta as
tabelas e as marcas em Markdown.

**Tech Stack:** TypeScript + Phaser 3.90 (o jogo), Vite 6 (o servidor e o plugin), Node (os scripts `.mjs`), Playwright (o
teste em jogo).

**Spec:** `docs/superpowers/specs/2026-12-05-playtest-registro-design.md`. **START:** `plans/2026-12-05-playtest-START.md`.

## Global Constraints

- Nada na tela do jogo; nada no build do jogador (`src/dev/` só por `import()` dentro de `if (import.meta.env.DEV)`; o
  plugin com `apply: 'serve'`).
- Os robôs (`navigator.webdriver`) não gravam; só com `?registro=playtest` (o teste em jogo), e a sessão sai marcada
  `teste: true`.
- Gravar na pasta `playtest/` NÃO pode recarregar o jogo (`server.watch.ignored: ['**/folhas/**/playtest/**']`).
- **Não editar `src`, `index.html` nem `vite.config.ts` enquanto ele joga na 5173** (o Vite recarrega). Perguntar antes
  da Task 2.
- **Sem commit** até ele pedir. Quando pedir: arquivo a arquivo (nunca `git add docs/`), autoria só dele, SEM
  Co-Authored-By. As folhas ficam fora do git.
- Comentários de código em inglês; a conversa com ele em pt-br.
- Testes puros que importam `.ts`: `node --experimental-transform-types scripts/<teste>.mjs`.

## File Structure

| Arquivo | O quê |
|---|---|
| Create `src/dev/registro/linhas.ts` | PURO: o resultado da fase, a linha do golpe, o montador da linha da mesa |
| Create `src/dev/registro/envio.ts` | o envio de cada linha ao servidor (`fetch` + `keepalive`), com o número de ordem e a reserva em `window.__playtest` |
| Modify `src/dev/registro/tipos.ts` | + `GanchoMesa` |
| Modify `src/dev/registro/RegistroLuta.ts` | + `comecouLuta`, `terminouLuta`, `ataqueAgora()` |
| Modify `src/dev/registro/ligar.ts` | compõe o registro de 26/11 com as linhas: `fase_inicio`, `golpe`, `chefe`, `fase_fim`, `mesa` |
| Modify `src/scenes/CartasScene.ts` | + `static registro: GanchoMesa \| null` e 3 chamadas (abriu, rerrolou, escolheu) |
| Create `scripts/_playtest/gravador.mjs` | o plugin do Vite (`/__playtest`) e as funções puras dele |
| Modify `vite.config.ts` | carrega o plugin se o arquivo existir; ignora a pasta `playtest/` |
| Create `scripts/_playtest/leitura.mjs` | PURO: linhas → tentativas → tabelas e marcas (Markdown) |
| Create `scripts/_playtest/ler.mjs` | o comando: lê os JSONL, escreve `leitura.md` |
| Create `scripts/test-playtest-linhas.mjs` | teste puro de `linhas.ts` |
| Create `scripts/test-playtest-gravador.mjs` | teste do plugin numa pasta temporária |
| Create `scripts/test-playtest-leitura.mjs` | teste puro da leitura |
| Create `scripts/test-playtest-jogo.mjs` | teste em jogo, de ponta a ponta |
| Modify `docs/superpowers/plans/2026-12-05-playtest-START.md`, `docs/HANDOFF.md` | como jogar o playtest e ler os dados |

---

### Task 1: As linhas puras (`linhas.ts`)

**Files:**
- Create: `src/dev/registro/linhas.ts`
- Test: `scripts/test-playtest-linhas.mjs`

**Interfaces:**
- Produces: `resultadoDaFase(over: boolean, vidas: number): 'venceu' | 'morreu' | 'saiu'`;
  `linhaDeGolpe(g: DadosGolpe): LinhaGolpe` (com `DadosGolpe = { t, fase, ataque: string | null, causa, quem, x, y, absorvido, vidas }`);
  `class MontadorDeMesa { abrir(titulo, opcoes, cenas, estrelas, mao): void; rerrolar(novas): void; escolher(id, estrelas): LinhaMesa | null }`.

- [ ] **Step 1: Write the failing test** — `scripts/test-playtest-linhas.mjs`

```js
// THE PLAYTEST'S LINES (spec 2026-12-05-playtest-registro §4): the stage's end, the blow line, the table line.
//   node --experimental-transform-types scripts/test-playtest-linhas.mjs
import { MontadorDeMesa, linhaDeGolpe, resultadoDaFase } from '../src/dev/registro/linhas.ts';

const falhas = [];
const conferir = (ok, nome, info) => { console.log(`${ok ? 'OK  ' : 'FALHOU'} ${nome}${ok ? '' : ` → ${JSON.stringify(info)}`}`); if (!ok) falhas.push(nome); };

conferir(resultadoDaFase(true, 2) === 'venceu', 'over com vidas = venceu');
conferir(resultadoDaFase(true, 0) === 'morreu', 'over sem vidas = morreu');
conferir(resultadoDaFase(false, 3) === 'saiu', 'sem over = saiu');
conferir(resultadoDaFase(false, 0) === 'saiu', 'sem over, mesmo a 0 = saiu');

const fora = linhaDeGolpe({ t: 1234.6, fase: 2, ataque: null, causa: 'inimigo', quem: 'kamikaze', x: 50, y: 90, absorvido: false, vidas: 2 });
conferir(fora.tipo === 'golpe' && fora.luta === false && fora.t === 1235 && fora.quem === 'kamikaze', 'golpe na fase: luta false, t inteiro', fora);
const dentro = linhaDeGolpe({ t: 10, fase: 2, ataque: 'furia', causa: 'tiro', quem: 'flak', x: 1, y: 2, absorvido: true, vidas: 3 });
conferir(dentro.luta === true && dentro.ataque === 'furia' && dentro.absorvido === true, 'golpe no chefão: luta true, com o ataque', dentro);

const m = new MontadorDeMesa();
conferir(m.escolher('X', 0) === null, 'escolher sem mesa aberta: nada');
m.abrir('SUPRIMENTO ENCONTRADO', ['A', 'B', 'C'], ['Game'], 3, ['WPN_001']);
m.rerrolar(['D', 'E', 'F']);
const l = m.escolher('E', 2);
conferir(l?.tipo === 'mesa' && l.titulo === 'SUPRIMENTO ENCONTRADO', 'a linha da mesa', l);
conferir(JSON.stringify(l?.rolagens) === JSON.stringify([['A', 'B', 'C'], ['D', 'E', 'F']]) && l?.rerrolagens === 1, 'as duas rolagens, 1 rerrolagem', l?.rolagens);
conferir(l?.estrelasAntes === 3 && l?.estrelasDepois === 2, 'as estrelas antes e depois', [l?.estrelasAntes, l?.estrelasDepois]);
conferir(JSON.stringify(l?.maoDepois) === JSON.stringify(['WPN_001', 'E']) && JSON.stringify(l?.cenas) === '["Game"]', 'a mão depois e as cenas', l);
conferir(m.escolher('E', 2) === null, 'a mesa fecha uma vez só');
m.abrir('A', ['1', '2', '3'], [], 0, []);
m.abrir('B', ['4', '5', '6'], [], 0, []);
conferir(m.escolher('4', 0)?.titulo === 'B', 'uma mesa largada (o SAIR da pausa) é trocada pela próxima');

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
```

- [ ] **Step 2: Run it to see it fail**

Run: `node --experimental-transform-types scripts/test-playtest-linhas.mjs`
Expected: FAIL — `Cannot find module '…/src/dev/registro/linhas.ts'`.

- [ ] **Step 3: Write `src/dev/registro/linhas.ts`**

```ts
/**
 * THE PLAYTEST'S LINES (05/12, spec 2026-12-05-playtest-registro §4), pure: how a stage ended, the blow line, and the
 * table line (built across the open, the rerolls and the choice). No Phaser (`scripts/test-playtest-linhas.mjs`).
 */

export type Resultado = 'venceu' | 'morreu' | 'saiu';

/**
 * How the stage left the screen: `over` with lives = the victory (`GameScene.victory`); `over` without lives = the
 * death (`gameOver` runs only at 0 lives); not `over` = he left (the menu, a retry from the pause, a dev restart).
 */
export function resultadoDaFase(over: boolean, vidas: number): Resultado {
  if (!over) return 'saiu';
  return vidas > 0 ? 'venceu' : 'morreu';
}

export interface DadosGolpe {
  t: number;
  fase: number;
  /** the boss's attack then; null = out of the boss fight */
  ataque: string | null;
  causa: string;
  quem: string;
  x: number;
  y: number;
  absorvido: boolean;
  /** the lives after the blow */
  vidas: number;
}

export interface LinhaGolpe extends Omit<DadosGolpe, 't'> {
  tipo: 'golpe';
  t: number;
  luta: boolean;
}

/** A blow, in the stage or in the fight. */
export function linhaDeGolpe(g: DadosGolpe): LinhaGolpe {
  return {
    tipo: 'golpe',
    t: Math.round(g.t),
    fase: g.fase,
    luta: g.ataque !== null,
    ataque: g.ataque,
    causa: g.causa,
    quem: g.quem,
    x: g.x,
    y: g.y,
    absorvido: g.absorvido,
    vidas: g.vidas,
  };
}

export interface LinhaMesa {
  tipo: 'mesa';
  titulo: string;
  /** the scenes alive under the table (the stage or the cutscene that opened it) */
  cenas: string[];
  /** every set of offers: the first and each reroll */
  rolagens: string[][];
  rerrolagens: number;
  escolhida: string;
  estrelasAntes: number;
  estrelasDepois: number;
  maoDepois: string[];
}

/**
 * One table at a time: opened, rerolled 0..n times, closed by a choice. A table left by the pause's QUIT never closes:
 * the next open replaces it.
 */
export class MontadorDeMesa {
  private aberta: { titulo: string; cenas: string[]; rolagens: string[][]; estrelas: number; mao: string[] } | null = null;

  abrir(titulo: string, opcoes: readonly string[], cenas: readonly string[], estrelas: number, mao: readonly string[]): void {
    this.aberta = { titulo, cenas: [...cenas], rolagens: [[...opcoes]], estrelas, mao: [...mao] };
  }

  rerrolar(novas: readonly string[]): void {
    this.aberta?.rolagens.push([...novas]);
  }

  escolher(id: string, estrelas: number): LinhaMesa | null {
    const a = this.aberta;
    if (!a) return null;
    this.aberta = null;
    return {
      tipo: 'mesa',
      titulo: a.titulo,
      cenas: a.cenas,
      rolagens: a.rolagens,
      rerrolagens: a.rolagens.length - 1,
      escolhida: id,
      estrelasAntes: a.estrelas,
      estrelasDepois: estrelas,
      maoDepois: [...a.mao, id],
    };
  }
}
```

- [ ] **Step 4: Run the test to see it pass**

Run: `node --experimental-transform-types scripts/test-playtest-linhas.mjs`
Expected: todas as linhas `OK`, e `tudo certo`.

- [ ] **Step 5: Typecheck**

Run: `npx tsc --noEmit`
Expected: sem erros.

---

### Task 2: O gravador (o plugin do Vite) e o `vite.config.ts`

**Files:**
- Create: `scripts/_playtest/gravador.mjs`
- Modify: `vite.config.ts` (o arquivo inteiro)
- Test: `scripts/test-playtest-gravador.mjs`

**Interfaces:**
- Produces: `pluginPlaytest({ raiz?, git?, agora? })` (plugin Vite, rota `POST /__playtest` com corpo
  `{ sessao: string, linha: object }`, responde 204 / 400 / 405); `dataLocal(d)`, `caminhoDaSessao(raiz, d, sessao)`,
  `estadoDoGit(raiz)`, `prepararLinha(linha, git)`.

> ⚠️ Antes do Step 5 (o `vite.config.ts`): confirmar que ele NÃO está jogando na 5173 — mudar a config reinicia o servidor.

- [ ] **Step 1: Write the failing test** — `scripts/test-playtest-gravador.mjs`

```js
// THE PLAYTEST RECORDER (spec 2026-12-05-playtest-registro §5): the paths, the git line, and the plugin's middleware
// writing into a temporary folder.
//   node scripts/test-playtest-gravador.mjs
import { EventEmitter } from 'node:events';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { caminhoDaSessao, dataLocal, pluginPlaytest, prepararLinha } from './_playtest/gravador.mjs';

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

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
```

- [ ] **Step 2: Run it to see it fail**

Run: `node scripts/test-playtest-gravador.mjs`
Expected: FAIL — `Cannot find module '…/scripts/_playtest/gravador.mjs'`.

- [ ] **Step 3: Write `scripts/_playtest/gravador.mjs`**

```js
/**
 * THE PLAYTEST RECORDER (05/12, spec 2026-12-05-playtest-registro §5): a Vite plugin, dev server only. The game
 * (`src/dev/registro/envio.ts`) POSTs `{ sessao, linha }` to `/__playtest`; each line is appended, as it comes, to the
 * session's file `docs/superpowers/folhas/<date>/playtest/<sessao>.jsonl`. The date is the server's at the session's
 * first line (a session that crosses midnight stays in one file). The `sessao` line gets the git state.
 */
import { appendFileSync, mkdirSync } from 'node:fs';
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

/** The short commit and whether `src`/`index.html` have uncommitted changes; nulls without git. */
export function estadoDoGit(raiz) {
  try {
    const commit = execSync('git rev-parse --short HEAD', { cwd: raiz, encoding: 'utf8' }).trim();
    const mudancas = execSync('git status --porcelain -- src index.html', { cwd: raiz, encoding: 'utf8' }).trim().length > 0;
    return { commit, mudancas };
  } catch {
    return { commit: null, mudancas: null };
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
```

- [ ] **Step 4: Run the test to see it pass**

Run: `node scripts/test-playtest-gravador.mjs`
Expected: todas `OK`, `tudo certo`.

- [ ] **Step 5: Rewrite `vite.config.ts`** (confirmar antes que ele não está jogando)

```ts
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineConfig, type PluginOption } from 'vite';

export default defineConfig(async ({ command }) => {
  // THE PLAYTEST RECORDER (05/12, spec 2026-12-05-playtest-registro §5): dev server only. Loaded by path, and only if
  // the file is there: a copy of the game without `scripts/` (the 5174 copies, `git archive HEAD src index.html …`)
  // still starts — there the game keeps its lines in `window.__playtest`.
  const plugins: PluginOption[] = [];
  const gravador = resolve('scripts/_playtest/gravador.mjs');
  if (command === 'serve' && existsSync(gravador)) {
    const { pluginPlaytest } = await import(pathToFileURL(gravador).href);
    plugins.push(pluginPlaytest());
  }
  return {
    base: './',
    plugins,
    server: {
      port: 5173,
      open: true,
      // the playtest's lines are written while he plays: the watcher must not see them
      watch: { ignored: ['**/folhas/**/playtest/**'] },
    },
    build: {
      target: 'es2022',
      assetsInlineLimit: 0,
    },
  };
});
```

- [ ] **Step 6: Check the server takes the route**

Com a 5173 no ar (o Vite reinicia sozinho ao mudar a config; se não estiver no ar, `npm run dev` em segundo plano —
ele abre uma aba no navegador):

Run: `curl -s -o /dev/null -w "%{http_code}" -X POST -H "Content-Type: application/json" --data "{\"sessao\":\"teste-curl\",\"linha\":{\"n\":0,\"tipo\":\"sessao\",\"teste\":true}}" http://localhost:5173/__playtest`
Expected: `204`, e o arquivo `docs/superpowers/folhas/<hoje>/playtest/teste-curl.jsonl` com uma linha que tem `commit`.
Depois apagar o `teste-curl.jsonl` (e a pasta `playtest/` se ficar vazia).

---

### Task 3: O jogo manda as linhas (o envio, os ganchos, o `ligar.ts`) e o teste em jogo

**Files:**
- Create: `src/dev/registro/envio.ts`
- Modify: `src/dev/registro/tipos.ts` (acrescentar no fim)
- Modify: `src/dev/registro/RegistroLuta.ts` (acrescentar 3 membros na classe, depois de `golpe(…)`)
- Modify: `src/dev/registro/ligar.ts` (o arquivo inteiro)
- Modify: `src/scenes/CartasScene.ts` (um import, um campo estático, 3 chamadas)
- Test: `scripts/test-playtest-jogo.mjs`

**Interfaces:**
- Consumes: Task 1 (`resultadoDaFase`, `linhaDeGolpe`, `MontadorDeMesa`); Task 2 (a rota `POST /__playtest`).
- Produces: `criarEnvio(): Envio` (`{ sessao: string; enviar(linha: Record<string, unknown>): void }`);
  `window.__playtestSessao` (o id da sessão), `window.__playtest` (as linhas que não chegaram); `GanchoMesa`
  (`abriu(titulo, opcoes)`, `rerrolou(novas)`, `escolheu(id)`); `CartasScene.registro`;
  `RegistroLuta.comecouLuta`, `.terminouLuta`, `.ataqueAgora(): string | null`.

> ⚠️ Esta task mexe no `src`: confirmar que ele não está jogando na 5173.

- [ ] **Step 1: Write the failing in-game test** — `scripts/test-playtest-jogo.mjs`

```js
// THE PLAYTEST ON DISK (spec 2026-12-05-playtest-registro §8): `?fase=besta3&mao=nenhuma&registro=playtest` — two
// blows forced through `damageShip`, a table opened and chosen with the key 1, the Beast killed, the stage won. The
// session's file must hold sessao → fase_inicio → golpe ×2 → mesa → chefe → fase_fim, numbered without a gap. The file
// is deleted at the end (a test session never stays in his playtest folder).
//   node scripts/test-playtest-jogo.mjs [porta=5173]      (with `npm run dev` up — and him NOT playing)
import { chromium } from 'playwright';
import { existsSync, readFileSync, readdirSync, rmSync, rmdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const PORTA = process.argv[2] ?? '5173';
const FOLHAS = join('docs', 'superpowers', 'folhas');
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
const falhas = [];
const conferir = (ok, nome, info) => {
  console.log(`${ok ? 'OK  ' : 'FALHOU'} ${nome}${info !== undefined ? ` → ${JSON.stringify(info)}` : ''}`);
  if (!ok) falhas.push(nome);
};
/** The session's file: `folhas/<any date>/playtest/<sessao>.jsonl`. */
const arquivoDa = (sessao) => {
  for (const d of readdirSync(FOLHAS)) {
    const a = join(FOLHAS, d, 'playtest', `${sessao}.jsonl`);
    if (existsSync(a)) return a;
  }
  return null;
};
const lerLinhas = (a) => readFileSync(a, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).sort((x, y) => x.n - y.n);

await page.goto(`http://localhost:${PORTA}/?fase=besta3&mao=nenhuma&registro=playtest`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => {
  const g = window.__game?.scene;
  if (!g) return false;
  if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); }
  const sc = g.getScene('Game');
  return g.isActive('Game') && sc?.boss?.predador && window.__registro && window.__playtestSessao;
}, null, { timeout: 240000, polling: 100 });
const sessao = await page.evaluate(() => window.__playtestSessao);
// the fight has begun (the recorder opened its first phase): the blows are fight blows
await page.waitForFunction(() => { const p = window.__game.scene.getScene('Game').boss.predador; return p.breu && p.estado === 'chao'; }, null, { timeout: 90000, polling: 50 });
// two blows BEFORE the table (a drawn card could make the ship untouchable)
await page.evaluate(() => {
  const sc = window.__game.scene.getScene('Game');
  for (let i = 0; i < 2; i++) {
    sc.invulnerableUntil = 0;
    sc.semDanoAte = 0;
    sc.damageShip(undefined, undefined, 'teste');
  }
  sc.invulnerableUntil = Number.MAX_SAFE_INTEGER;
});
// a table, chosen with the key 1 (the real path: CartasScene.confirmar)
await page.evaluate(() => window.__game.scene.getScene('Game').cartas.abrirMesa('teste-playtest', 'MESA DE TESTE'));
await page.waitForFunction(() => window.__game.scene.isActive('Cartas'), null, { timeout: 10000, polling: 50 });
await page.waitForTimeout(600); // the HD table is born a frame later
await page.keyboard.press('1');
await page.waitForFunction(() => !window.__game.scene.isActive('Cartas') && window.__game.scene.isActive('Game'), null, { timeout: 10000, polling: 50 });
// the Beast dies; the stage is won (→ the final cutscene: the Game scene shuts down)
await page.evaluate(() => {
  const sc = window.__game.scene.getScene('Game');
  sc.invulnerableUntil = Number.MAX_SAFE_INTEGER;
  sc.boss.predador.vistas.add('coracao');
  sc.boss.damage(99999);
});
let arq = null;
let linhas = [];
const limite = Date.now() + 60000;
while (Date.now() < limite) {
  arq = arquivoDa(sessao);
  if (arq) {
    linhas = lerLinhas(arq);
    if (linhas.some((l) => l.tipo === 'fase_fim')) break;
  }
  await new Promise((r) => setTimeout(r, 250));
}
conferir(!!arq, 'o arquivo da sessão existe', sessao);
conferir(linhas.every((l, i) => l.n === i), 'numeradas sem buraco', linhas.map((l) => l.n));
// the dev shortcut may start the Game scene more than once before the fight: read from the LAST stage start
const iIni = linhas.map((l) => l.tipo).lastIndexOf('fase_inicio');
const daLuta = [linhas[0], ...linhas.slice(iIni)];
const tipos = daLuta.map((l) => l.tipo);
conferir(JSON.stringify(tipos) === JSON.stringify(['sessao', 'fase_inicio', 'golpe', 'golpe', 'mesa', 'chefe', 'fase_fim']), 'as linhas, na ordem', linhas.map((l) => l.tipo));
const [s, ini, g1, g2, mesa, chefe, ff] = daLuta;
conferir(s?.teste === true && typeof s?.commit === 'string', 'a sessão: marcada como teste, com o commit', s);
conferir(ini?.fase === 4 && Array.isArray(ini?.mao) && ini?.vidas >= 1, 'o início da F4', ini);
conferir(g1?.causa === 'teste' && g1?.luta === true && g2?.causa === 'teste', 'os dois golpes, na luta, com a causa', [g1, g2]);
conferir(mesa?.titulo === 'MESA DE TESTE' && mesa?.escolhida === mesa?.rolagens?.[0]?.[0] && mesa?.rerrolagens === 0, 'a mesa: a 1ª carta, sem rerrolagem', mesa);
conferir(chefe?.terminou === true && !!chefe?.fases?.some((f) => f.fase === 'besta3') && chefe?.golpes?.length === 2, 'o chefão: terminou, a fase besta3, os 2 golpes', chefe && { terminou: chefe.terminou, fases: chefe.fases?.map((f) => f.fase), golpes: chefe.golpes?.length });
conferir(ff?.resultado === 'venceu' && typeof ff?.medidas?.dano === 'number', 'o fim: venceu, com as medidas', ff && { resultado: ff.resultado, medidas: !!ff.medidas });
conferir(erros.length === 0, 'nenhum erro no console', erros.slice(0, 5));
if (arq) {
  rmSync(arq);
  for (const p of [dirname(arq), dirname(dirname(arq))]) {
    try { rmdirSync(p); } catch { /* not empty: his files stay */ }
  }
}
console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\ntudo certo');
await browser.close();
process.exit(falhas.length ? 1 : 0);
```

- [ ] **Step 2: Run it to see it fail**

Run (com a 5173 no ar): `node scripts/test-playtest-jogo.mjs`
Expected: FAIL — a espera estoura (`window.__playtestSessao` não existe), ou `o arquivo da sessão existe` FALHOU.

- [ ] **Step 3: Write `src/dev/registro/envio.ts`**

```ts
/**
 * THE PLAYTEST'S WAY TO THE DISK (05/12, spec 2026-12-05-playtest-registro §5): every line is POSTed, the moment it
 * happens, to the dev server's `/__playtest` (the `scripts/_playtest/gravador.mjs` plugin), which appends it to this
 * page load's file. Each line carries its order number `n` (the requests may land out of order) and the real time
 * `em`. A line that does not get there stays in `window.__playtest`, with one warning in the console.
 */
export interface Envio {
  readonly sessao: string;
  enviar(linha: Record<string, unknown>): void;
}

const dois = (n: number): string => String(n).padStart(2, '0');

export function criarEnvio(): Envio {
  const d = new Date();
  const sessao = `${dois(d.getHours())}-${dois(d.getMinutes())}-${dois(d.getSeconds())}`;
  const w = window as unknown as { __playtest: Record<string, unknown>[]; __playtestSessao: string };
  w.__playtest = [];
  w.__playtestSessao = sessao;
  let n = 0;
  let avisou = false;
  const perdeu = (linha: Record<string, unknown>, motivo: unknown): void => {
    w.__playtest.push(linha);
    if (avisou) return;
    avisou = true;
    console.warn('[playtest] a linha não chegou ao disco (fica em window.__playtest):', motivo);
  };
  return {
    sessao,
    enviar(dados) {
      const linha = { n: n++, em: new Date().toISOString(), ...dados };
      fetch('/__playtest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessao, linha }),
        keepalive: true,
      })
        .then((r) => {
          if (!r.ok) perdeu(linha, r.status);
        })
        .catch((e: unknown) => perdeu(linha, e));
    },
  };
}
```

- [ ] **Step 4: Add `GanchoMesa` at the end of `src/dev/registro/tipos.ts`**

```ts

/**
 * What the cards' table tells the playtest (05/12, spec 2026-12-05-playtest-registro §4). DEV only: `CartasScene`
 * holds it as a static `registro: GanchoMesa | null` (null outside `?registro`) and imports this file with `import type`.
 */
export interface GanchoMesa {
  /** the table is on screen with these offers */
  abriu(titulo: string, opcoes: readonly string[]): void;
  /** a reroll gave these */
  rerrolou(novas: readonly string[]): void;
  /** the card taken (before the hand gets it) */
  escolheu(id: string): void;
}
```

- [ ] **Step 5: Add three members to `RegistroLuta`** (`src/dev/registro/RegistroLuta.ts`, logo depois do método `golpe(…) { … }`)

```ts
  /** The fight began (the boss out of its entrance). */
  get comecouLuta(): boolean {
    return this.comecou;
  }

  /** The fight is over (the boss died or left the scene). */
  get terminouLuta(): boolean {
    return this.terminou;
  }

  /** The boss's attack now, or null out of the fight (05/12, the playtest's blow line). */
  ataqueAgora(): string | null {
    return this.atual && !this.terminou ? this.ataque() : null;
  }
```

- [ ] **Step 6: Add the table hook to `src/scenes/CartasScene.ts`**

(a) No bloco de imports do topo, acrescentar:

```ts
import type { GanchoMesa } from '../dev/registro/tipos.ts';
```

(b) Dentro de `export class CartasScene extends Phaser.Scene {`, antes de `private opcoes: CartaDef[] = [];`:

```ts
  /**
   * DEV (`?registro`, 05/12 — spec 2026-12-05-playtest-registro §4): the playtest's table hook, set by
   * `src/dev/registro/ligar.ts`; null otherwise. Static: the table may run in the HD game, and the hook is one.
   */
  static registro: GanchoMesa | null = null;
```

(c) Em `create(data)`, trocar:

```ts
    this.opcoes = data.opcoes.map((id) => CARTAS[id]).filter(Boolean);
    this.onEscolha = data.onEscolha;
```

por:

```ts
    this.opcoes = data.opcoes.map((id) => CARTAS[id]).filter(Boolean);
    // (after the HD hand-over above: only the table that shows calls it)
    CartasScene.registro?.abriu(data.titulo, this.opcoes.map((c) => c.id));
    this.onEscolha = data.onEscolha;
```

(d) Em `rerrolar()`, trocar:

```ts
    if (!novas) {
      Som.tocar('ui.negar');
      return;
    }
```

por:

```ts
    if (!novas) {
      Som.tocar('ui.negar');
      return;
    }
    CartasScene.registro?.rerrolou(novas);
```

(e) Em `confirmar(i)`, trocar:

```ts
    const escolhida = this.opcoes[i];
```

por:

```ts
    const escolhida = this.opcoes[i];
    CartasScene.registro?.escolheu(escolhida.id);
```

- [ ] **Step 7: Rewrite `src/dev/registro/ligar.ts`**

```ts
import Phaser from 'phaser';
import { Medidas } from '../../systems/Medidas.ts';
import { CartasScene } from '../../scenes/CartasScene.ts';
import { mao } from '../../cartas.ts';
import { estoque } from '../../estoqueEstrelas.ts';
import { ehPartidaDeAtalho } from '../draftDevRegras.ts';
import { RegistroLuta, rotuloDe, type CenaVista } from './RegistroLuta.ts';
import { criarEnvio, type Envio } from './envio.ts';
import { MontadorDeMesa, linhaDeGolpe, resultadoDaFase } from './linhas.ts';
import type { GanchoRegistro } from './tipos.ts';

/**
 * `?registro` (DEV — spec 2026-11-26-medicao-das-lutas §3): every start of the Game scene gets a fresh fight recorder.
 * The scene's `Medidas` (the sandbox's counter, which the scene already feeds with the effective damage per source) is
 * created when the scene has none of its own; the sandbox keeps its own. `window.__registro` = the current recorder.
 *
 * THE PLAYTEST (05/12, spec 2026-12-05-playtest-registro): the same `?registro` also writes to the disk, the moment
 * each thing happens (`envio.ts` → the dev server): the stage's start and end, every blow (in the stage or the fight),
 * every boss fight (finished or not), every cards' table. A person always writes; a robot (`navigator.webdriver`) only
 * with `?registro=playtest` (the in-game test) — the robots' fights stay out of his folder. The sandbox never writes.
 */
export function ligarRegistro(game: Phaser.Game): void {
  const params = new URLSearchParams(location.search);
  if (!params.has('registro')) return;
  const robo = navigator.webdriver === true;
  const envio = !robo || params.get('registro') === 'playtest' ? criarEnvio() : null;
  if (envio) {
    envio.enviar({ tipo: 'sessao', url: location.href, teste: robo });
    ligarMesas(game, envio);
  }
  const tentar = (): void => {
    const sc = game.scene.getScene('Game');
    if (!sc) {
      setTimeout(tentar, 100);
      return;
    }
    sc.events.on(Phaser.Scenes.Events.CREATE, () => montar(sc, envio));
    if (game.scene.isActive('Game')) montar(sc, envio);
  };
  tentar();
}

/** The Game scene as the playtest reads it (GameScene's fields are private: a structural view). */
interface CenaPlaytest extends CenaVista {
  registro: GanchoRegistro | null;
  sandbox: unknown;
  practice: boolean;
  handling: string;
  shipId: string;
  lives: number;
  bombs: number;
  over: boolean;
  pecas?: { pegas: number };
  totalScore(): number;
}

function montar(sc: Phaser.Scene, envio: Envio | null): void {
  const v = sc as unknown as CenaPlaytest;
  if (!v.sandbox) v.medidas = new Medidas(() => sc.time.now);
  const r = new RegistroLuta(v, [...mao(sc.registry)]);
  (window as unknown as { __registro: RegistroLuta }).__registro = r;
  const gravar = envio && !v.sandbox ? envio : null;
  const fase = v.stage.id;
  const estado = (): Record<string, unknown> => ({
    vidas: v.lives,
    bombas: v.bombs,
    estrelas: estoque(sc.registry),
    pegas: v.pecas?.pegas ?? 0,
    pontos: v.totalScore(),
    mao: [...mao(sc.registry)],
  });
  gravar?.enviar({
    tipo: 'fase_inicio',
    t: Math.round(sc.time.now),
    fase,
    treino: v.practice,
    conducao: v.handling,
    nave: v.shipId,
    atalho: ehPartidaDeAtalho(sc.registry),
    ...estado(),
  });
  v.registro = !gravar
    ? r
    : {
        golpe: (causa, absorvido, quem) => {
          r.golpe(causa, absorvido, quem);
          gravar.enviar({
            ...linhaDeGolpe({
              t: sc.time.now,
              fase,
              ataque: r.ataqueAgora(),
              causa,
              quem: rotuloDe(quem),
              x: Math.round(v.ship.x),
              y: Math.round(v.ship.y),
              absorvido,
              vidas: v.lives,
            }),
          });
        },
      };
  // the boss fight: written when the boss dies, or when the scene leaves with the fight unfinished
  let chefeGravado = false;
  const gravarChefe = (): void => {
    if (!gravar || chefeGravado || !r.comecouLuta) return;
    chefeGravado = true;
    gravar.enviar({ tipo: 'chefe', t: Math.round(sc.time.now), fase, ...r.resumo(), golpes: r.golpes() });
  };
  const vigiar = (): void => {
    if (r.terminouLuta) gravarChefe();
  };
  sc.events.on(Phaser.Scenes.Events.POST_UPDATE, r.quadro);
  sc.events.on(Phaser.Scenes.Events.POST_UPDATE, vigiar);
  sc.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    sc.events.off(Phaser.Scenes.Events.POST_UPDATE, r.quadro);
    sc.events.off(Phaser.Scenes.Events.POST_UPDATE, vigiar);
    gravarChefe();
    gravar?.enviar({
      tipo: 'fase_fim',
      t: Math.round(sc.time.now),
      fase,
      resultado: resultadoDaFase(v.over, v.lives),
      medidas: v.medidas?.resumo() ?? null,
      ...estado(),
    });
  });
}

/** The cards' tables (a stage's or a cutscene's, in the world or in the HD game): one `mesa` line per table chosen. */
function ligarMesas(game: Phaser.Game, envio: Envio): void {
  const montador = new MontadorDeMesa();
  const cenas = (): string[] =>
    game.scene.scenes
      .filter((s) => s.scene.key !== 'Cartas' && (s.sys.isActive() || s.sys.isPaused()))
      .map((s) => s.scene.key);
  CartasScene.registro = {
    abriu: (titulo, opcoes) => montador.abrir(titulo, opcoes, cenas(), estoque(game.registry), mao(game.registry)),
    rerrolou: (novas) => montador.rerrolar(novas),
    escolheu: (id) => {
      const linha = montador.escolher(id, estoque(game.registry));
      if (linha) envio.enviar({ ...linha });
    },
  };
}
```

- [ ] **Step 8: Typecheck**

Run: `npx tsc --noEmit`
Expected: sem erros. (Se o `estoque`/`ehPartidaDeAtalho` reclamarem do tipo do `registry`: os dois pedem o `Reg` de
`estoqueEstrelas.ts`, que o `Phaser.Data.DataManager` cumpre — o `cartas.ts` já os chama com `scene.registry`.)

- [ ] **Step 9: Run the in-game test**

Run (5173 no ar): `node scripts/test-playtest-jogo.mjs`
Expected: todas `OK`, `tudo certo`; o arquivo de teste apagado (`ls docs/superpowers/folhas/*/playtest/` não mostra a sessão).

- [ ] **Step 10: The 26/11 recorder still passes**

Run: `node scripts/test-registro-jogo.mjs` e `node --experimental-transform-types scripts/test-registro-contas.mjs`
Expected: `tudo certo` nos dois (o robô não grava: `navigator.webdriver` sem `=playtest`).

---

### Task 4: A leitura (`leitura.mjs`, `ler.mjs`)

**Files:**
- Create: `scripts/_playtest/leitura.mjs`
- Create: `scripts/_playtest/ler.mjs`
- Test: `scripts/test-playtest-leitura.mjs`

**Interfaces:**
- Consumes: o formato das linhas (Tasks 1 e 3): `sessao`, `fase_inicio`, `golpe`, `mesa`, `chefe` (o `ResumoLuta` de
  `RegistroLuta.resumo()` + `golpes`), `fase_fim` (com `medidas` = `Medidas.resumo()`).
- Produces: `lerJsonl(texto) → { linhas, quebradas }`, `buracos(linhas) → number[]`, `tentativas(linhas)`,
  `resumoDaTentativa(tt)`, `marcas(lista) → { fonte, texto }[]`, `montarLeitura(sessoes) → string`.

- [ ] **Step 1: Write the failing test** — `scripts/test-playtest-leitura.mjs`

```js
// THE PLAYTEST READING (spec 2026-12-05-playtest-registro §6): the lines → the attempts → the tables and the marks.
//   node scripts/test-playtest-leitura.mjs
import { buracos, lerJsonl, marcas, montarLeitura, resumoDaTentativa, tentativas } from './_playtest/leitura.mjs';

const falhas = [];
const conferir = (ok, nome, info) => { console.log(`${ok ? 'OK  ' : 'FALHOU'} ${nome}${ok ? '' : ` → ${JSON.stringify(info)}`}`); if (!ok) falhas.push(nome); };

const fase = (o) => ({ fase: 'fase1', s: 10, acerto: 0.5, golpes: 0, vidas: 0, ameacasMedia: 5, ameacasPico: 9, respiroMax: 2, ...o });
const L = (o) => JSON.stringify(o);
const texto = [
  L({ n: 0, tipo: 'sessao', em: '2026-12-05T20:00:00.000Z', commit: 'abc1234', mudancas: false }),
  L({ n: 1, tipo: 'fase_inicio', em: '2026-12-05T20:00:01.000Z', t: 0, fase: 2, treino: false, atalho: false, mao: ['WPN_001'], vidas: 3 }),
  L({ n: 2, tipo: 'golpe', em: '2026-12-05T20:00:30.000Z', t: 29000, fase: 2, luta: false, ataque: null, causa: 'inimigo', quem: 'kamikaze', absorvido: false, vidas: 2 }),
  L({ n: 3, tipo: 'golpe', em: '2026-12-05T20:01:30.000Z', t: 89000, fase: 2, luta: true, ataque: 'furia', causa: 'tiro', quem: 'flak', absorvido: true, vidas: 2 }),
  L({ n: 4, tipo: 'chefe', fase: 2, comecou: true, terminou: false, fases: [fase({ respiroMax: 0.5 }), fase({ fase: 'furia', s: 1.2, respiroMax: 1.2 })], total: { porAtaque: { furia: 1 } } }),
  L({ n: 5, tipo: 'fase_fim', em: '2026-12-05T20:02:01.000Z', fase: 2, resultado: 'morreu', vidas: 0, pegas: 1, medidas: { dano: 400, dano_por_fonte: { tiro: 300, 'tiro (chefão)': 100 }, abates: { drone: 10 } } }),
  'isto não é json',
  L({ n: 6, tipo: 'fase_inicio', em: '2026-12-05T20:02:05.000Z', t: 0, fase: 2, mao: ['WPN_001'], vidas: 3 }),
  L({ n: 7, tipo: 'chefe', fase: 2, comecou: true, terminou: true, fases: [fase({ s: 8 }), fase({ fase: 'furia', s: 1.5, respiroMax: 1.5 })], total: { porAtaque: { furia: 2 } } }),
  L({ n: 8, tipo: 'fase_fim', em: '2026-12-05T20:03:05.000Z', fase: 2, resultado: 'venceu', vidas: 3, pegas: 3, medidas: { dano: 500, dano_por_fonte: { tiro: 500 }, abates: { drone: 12, batedor: 2 } } }),
  L({ n: 9, tipo: 'mesa', titulo: 'CONQUISTA · A CAPITÂNIA', rolagens: [['A', 'B', 'C'], ['D', 'E', 'F']], rerrolagens: 1, escolhida: 'E', estrelasAntes: 3, estrelasDepois: 2 }),
].join('\n');

const { linhas, quebradas } = lerJsonl(texto);
conferir(linhas.length === 10 && quebradas === 1, 'as linhas lidas e a quebrada contada', { n: linhas.length, quebradas });
conferir(linhas.every((l, i) => l.n === i), 'ordenadas por n');
conferir(JSON.stringify(buracos([{ n: 0 }, { n: 2 }, { n: 3 }])) === '[1]' && buracos(linhas).length === 0, 'os buracos na numeração');

const lista = tentativas(linhas);
conferir(lista.length === 2, 'duas tentativas', lista.length);
const r1 = resumoDaTentativa(lista[0]);
conferir(r1.resultado === 'morreu' && r1.s === 120 && r1.vidasPerdidas === 1 && r1.casco === 1 && r1.pegas === 1, 'a 1ª: morreu em 120 s, 1 vida, 1 no casco', r1);
conferir(resumoDaTentativa(lista[1]).resultado === 'venceu', 'a 2ª: venceu');

const ms = marcas(lista).map((m) => `[${m.fonte}] ${m.texto}`);
conferir(ms.some((m) => m.startsWith('[spec 26/11 §6] F2 · fase1: sem respiro')), 'marca: a fase sem respiro', ms);
conferir(ms.includes('[spec 26/11 §6] F2 · furia: passou em 1,5 s'), 'marca: a fase que passa em menos de 2 s', ms);
conferir(!ms.some((m) => m.includes('passou em 1,2')), 'a fase em que a tentativa acabou não é marcada', ms);
conferir(ms.includes('[minha] F2: o ataque "furia" acertou em todas as 2 tentativas'), 'marca minha: o ataque de toda tentativa', ms);
conferir(ms.includes('[minha] F2: 1 de 1 vida(s) perdida(s) por inimigo:kamikaze'), 'marca minha: onde caíram as vidas', ms);

const md = montarLeitura([{ arquivo: '20-00-00.jsonl', linhas, quebradas }]);
conferir(md.includes('abc1234') && md.includes('1 linha(s) quebrada(s)'), 'a sessão no topo, com a linha quebrada', md.slice(0, 300));
conferir(md.includes('| 1 | F2 | morreu | 120 | 1 | 1 |'), 'a tabela das fases', md);
conferir(md.includes('| tiro | 800 | 89 % |'), 'o dano por fonte somado nas tentativas', md);
conferir(md.includes('A, B, C → D, E, F') && md.includes('## As marcas'), 'as mesas e as marcas', md);

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\ntudo certo');
process.exit(falhas.length ? 1 : 0);
```

- [ ] **Step 2: Run it to see it fail**

Run: `node scripts/test-playtest-leitura.mjs`
Expected: FAIL — `Cannot find module '…/scripts/_playtest/leitura.mjs'`.

- [ ] **Step 3: Write `scripts/_playtest/leitura.mjs`**

```js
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
        const obs = [r.treino && 'treino', r.atalho && 'atalho de dev'].filter(Boolean).join(', ');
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
```

- [ ] **Step 4: Write `scripts/_playtest/ler.mjs`**

```js
// THE PLAYTEST READING, the command (spec 2026-12-05-playtest-registro §6).
//   node scripts/_playtest/ler.mjs <arquivo.jsonl | pasta> [mais…]
// Writes `leitura.md` next to the first input and prints it. Sessions marked `teste` (the in-game test) are skipped.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { lerJsonl, montarLeitura } from './leitura.mjs';

const entradas = process.argv.slice(2);
if (!entradas.length) {
  console.error('uso: node scripts/_playtest/ler.mjs <arquivo.jsonl | pasta> [mais…]');
  process.exit(2);
}
const arquivos = entradas.flatMap((e) =>
  statSync(e).isDirectory() ? readdirSync(e).filter((f) => f.endsWith('.jsonl')).sort().map((f) => join(e, f)) : [e],
);
const sessoes = [];
for (const a of arquivos) {
  const { linhas, quebradas } = lerJsonl(readFileSync(a, 'utf8'));
  if (linhas.find((l) => l.tipo === 'sessao')?.teste) continue;
  sessoes.push({ arquivo: basename(a), linhas, quebradas });
}
const md = montarLeitura(sessoes);
const destino = join(statSync(entradas[0]).isDirectory() ? entradas[0] : dirname(entradas[0]), 'leitura.md');
writeFileSync(destino, md, 'utf8');
console.log(md);
console.log(`\n(gravado em ${destino})`);
```

- [ ] **Step 5: Run the test to see it pass**

Run: `node scripts/test-playtest-leitura.mjs`
Expected: todas `OK`, `tudo certo`.

- [ ] **Step 6: Run the command on a real session**

Gerar uma sessão de verdade pelo navegador (não pelo Playwright): abrir `http://localhost:5173/?registro` na aba do
Chrome, jogar ~20 s da F1, voltar ao menu. Depois:

Run: `node scripts/_playtest/ler.mjs docs/superpowers/folhas/<hoje>/playtest`
Expected: a leitura impressa com a sessão, a tentativa da F1 (`saiu`), e `leitura.md` gravado na pasta. Apagar essa
sessão de conferência e o `leitura.md` antes de ele jogar (a pasta dele começa limpa).

---

### Task 5: O build limpo e os docs

**Files:**
- Modify: `docs/superpowers/plans/2026-12-05-playtest-START.md` (nova seção depois de "⏳ A decidir com ele: os checkpoints")
- Modify: `docs/HANDOFF.md` (o parágrafo ⏭️ do 🧭, linha 26–33)

- [ ] **Step 1: Build and check nothing leaked**

Run: `npm run build` e depois `grep -rl "__playtest\|playtestSessao" dist/ || echo "limpo"`
Expected: o build passa; `limpo`.

- [ ] **Step 2: Add the how-to to the START** (depois da seção "⏳ A decidir com ele: os checkpoints")

```markdown
## Como jogar o playtest e ler os dados (05/12, spec `specs/2026-12-05-playtest-registro-design.md`)

1. `npm run dev` e abrir **`http://localhost:5173/?registro`** — nada muda na tela. Jogar o que quiser: a campanha do
   menu, uma fase, um chefão (os atalhos de dev também gravam, marcados como atalho).
2. Cada acontecimento vai na hora para `docs/superpowers/folhas/<data>/playtest/<hh-mm-ss>.jsonl` (um arquivo por
   carregamento da página): o início e o fim de cada fase, cada golpe, cada mesa, cada luta de chefão (as que falham
   também). Se o navegador fechar, o que já aconteceu está no disco.
3. No fim: `node scripts/_playtest/ler.mjs docs/superpowers/folhas/<data>/playtest` → `leitura.md` na mesma pasta (as
   tabelas e as marcas). A comparação com as medidas de 01/12 eu faço à mão, com a fonte.
- Os robôs não gravam (só com `?registro=playtest`, o teste em jogo, que apaga o que grava). As cópias da 5174 não têm
  o gravador (as linhas ficam em `window.__playtest`).
- Testes: `test-playtest-linhas` (`--experimental-transform-types`), `test-playtest-gravador`, `test-playtest-leitura`,
  e em jogo `test-playtest-jogo`.
```

- [ ] **Step 3: Point the HANDOFF to it** — no 🧭 (`docs/HANDOFF.md`), no parágrafo que começa com
  `> ⏭️ **A PRÓXIMA SESSÃO: O PLAYTEST HUMANO DE TODAS AS FASES**`, trocar o trecho:

```markdown
> antes de propor. **O playtest nunca foi definido além do nome: a sessão começa perguntando a ele, uma de cada vez,
> quem joga, o que registrar, o formato e o que vale ajustar** (o START `plans/2026-12-05-playtest-START.md`, que tem
> também o estado, o que não se reabre, o método da etapa 5 e as ferramentas). Depois: **o placar** (🔒 a URL do
```

por:

```markdown
> antes de propor. **05/12, definido com ele** (as respostas no START `plans/2026-12-05-playtest-START.md`): só ele, na
> 5173, as palavras dele e os números; nada se ajusta durante; no fim, a leitura dos dados para achar o que está MUITO
> fora. **Jogar em `localhost:5173/?registro`** — tudo vai para `folhas/<data>/playtest/`; ler com
> `node scripts/_playtest/ler.mjs <pasta>` (spec `specs/2026-12-05-playtest-registro-design.md`). ⏳ A decidir: os
> checkpoints (ele: *"precisamos decidir sobre possiveis checkpoints"*). Depois: **o placar** (🔒 a URL do
```

- [ ] **Step 4: Run every test of this plan once more**

Run:
`node --experimental-transform-types scripts/test-playtest-linhas.mjs && node scripts/test-playtest-gravador.mjs && node scripts/test-playtest-leitura.mjs && node scripts/test-playtest-jogo.mjs && node scripts/test-registro-jogo.mjs`
Expected: `tudo certo` em todos.

- [ ] **Step 5: Tell him** — pronto para jogar em `localhost:5173/?registro`; sem commit (perguntar se commita, e
  listar os arquivos: os 4 de `src/dev/registro/`, `CartasScene.ts`, `vite.config.ts`, `scripts/_playtest/*`, os 4
  testes, a spec, o plano, o START, o HANDOFF).
