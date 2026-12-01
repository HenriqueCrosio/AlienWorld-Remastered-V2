# O DRAFT DE DEV — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** every dev stage shortcut (the menu keys `B V C M N L K` and `?fase=`) zeroes the hand and opens, before the stage, the real tables the campaign would have opened by then, with a free, unlimited reroll.

**Architecture:** a pure module (`src/dev/draftDevRegras.ts`: the 9 tables, how many each shortcut opens, the registry of a "shortcut run", the dev entry hand) + a Phaser module (`src/dev/draftDev.ts`: the gate and `comDraft`, which chains the tables over the paused menu like `resetDaAlien`, then starts the stage through today's `devMao` path). The reroll goes free in `rerrolagemDa` when the run is a shortcut's. `GameScene` keeps the dev hand on retries and marks the mid-stage table taken in a shortcut's practice.

**Tech Stack:** TypeScript, Phaser 3.90, Vite 6; tests are plain node scripts (`node --experimental-transform-types`) and Playwright probes against `npm run dev`.

**Spec:** `docs/superpowers/specs/2026-12-01-draft-de-dev-design.md`

## Global Constraints

- DEV ONLY: everything behind `import.meta.env.DEV`; deleting it later = `src/dev/draftDev.ts`, `src/dev/draftDevRegras.ts` and their call sites.
- Under a robot (`navigator.webdriver`) nothing of this happens, unless the URL has `?draft=1`.
- `?mao=` skips the tables; keys 7 and 8 unchanged; `?serpente=`, the sandbox (`X`), the dev cutscenes (`I O P F`) and the alien ship are out.
- The free reroll shows `[R] REROLAR ★ ∞`, never reads nor spends the star stock, and holds in every table of a shortcut run; the campaign from ENTER keeps paying stars.
- Code, comments and identifiers in English (the project's Portuguese domain names stay); the conversation in pt-br.
- NO COMMIT in this plan: commits only when he asks, only in his name, without Co-Authored-By.
- Don't edit `src`/`.html` while he plays (the Vite reloads) — warn before Task 2.

---

### Task 1: The pure rules

**Files:**
- Create: `src/dev/draftDevRegras.ts`
- Test: `scripts/test-draft-dev.mjs`

**Interfaces:**
- Consumes: `Mesa` (`src/draft.ts`), `Reg` (`src/estoqueEstrelas.ts`), `Estagio` (`src/dev/fasesDev.ts`).
- Produces: `MesaDev { titulo: string; mesa: Mesa }`, `MESAS_DA_CAMPANHA: readonly MesaDev[]`, `AlvoDraft { stage: Estagio; practice: boolean; salto?: number; mao?: readonly string[] }`, `quantasMesas(alvo: AlvoDraft): number`, `mesasDoAtalho(alvo: AlvoDraft): readonly MesaDev[]`, `CHAVE_ATALHO = 'devAtalho'`, `CHAVE_MAO_DEV = 'devMaoEntrada'`, `zerarParaAtalho(reg: Reg): void`, `esquecerAtalho(reg: Reg): void`, `ehPartidaDeAtalho(reg: Reg): boolean`, `maoDeEntradaDev(reg: Reg, stage: number, devMao?: readonly string[]): string[] | undefined`.

- [ ] **Step 1: Write the failing test** — `scripts/test-draft-dev.mjs`:

```js
// THE DEV DRAFT, the pure rules (01/12, spec 2026-12-01-draft-de-dev): how many tables each shortcut opens, which ones,
// the registry of a shortcut run and the dev entry hand.
//   node --experimental-transform-types scripts/test-draft-dev.mjs
import {
  CHAVE_MAO_DEV, MESAS_DA_CAMPANHA, ehPartidaDeAtalho, esquecerAtalho, maoDeEntradaDev, mesasDoAtalho, quantasMesas, zerarParaAtalho,
} from '../src/dev/draftDevRegras.ts';
import { elegivel, sortearDaMao } from '../src/draft.ts';
import { CARTAS } from '../src/data/catalogoCartas.ts';

const falhas = [];
const conferir = (ok, nome, info) => {
  console.log(`${ok ? 'OK  ' : 'FALHOU'} ${nome}${ok ? '' : ` → ${JSON.stringify(info)}`}`);
  if (!ok) falhas.push(nome);
};

// ── how many tables each shortcut opens (CONTEXTO §2½) ──
const casos = [
  ['B a Torre', { stage: 1, practice: true }, 1],
  ['V a F2 do começo', { stage: 2, practice: false }, 2],
  ['C a Capitânia', { stage: 2, practice: true }, 3],
  ['M a F3 do começo', { stage: 3, practice: false }, 4],
  ['?fase=aranha (t59)', { stage: 3, practice: false, salto: 59 }, 5],
  ['N a Serpente', { stage: 3, practice: true }, 6],
  ['L a F4 do começo', { stage: 4, practice: false }, 7],
  ['K o Guardião e a Besta', { stage: 4, practice: true }, 9],
];
for (const [nome, alvo, n] of casos) conferir(quantasMesas(alvo) === n, `${nome}: ${n} mesas`, quantasMesas(alvo));
conferir(
  mesasDoAtalho({ stage: 3, practice: true }).map((m) => m.titulo).join('|') === MESAS_DA_CAMPANHA.slice(0, 6).map((m) => m.titulo).join('|'),
  'as mesas de um atalho são as primeiras da campanha, na ordem',
  mesasDoAtalho({ stage: 3, practice: true }),
);

// ── the 9 tables of the campaign, each the real one (CartasEmJogo, the interludes) ──
const esperado = [
  ['SUPRIMENTO ENCONTRADO', { fase: 1 }],
  ['CONQUISTA · A TORRE', { fase: 2, garante: 'incomum' }],
  ['SUPRIMENTO ENCONTRADO', { fase: 2 }],
  ['CONQUISTA · A CAPITÂNIA', { fase: 3, garante: 'rara' }],
  ['SUPRIMENTO ENCONTRADO', { fase: 3 }],
  ['DESTROÇOS DA ARANHA', { fase: 3, garante: 'incomum' }],
  ['CONQUISTA · A SERPENTE', { fase: 4, garante: 'rara', pesos: { epica: 12 } }],
  ['O NÚCLEO DO GUARDIÃO', { fase: 4, garante: 'rara' }],
  ['SUPRIMENTO ENCONTRADO', { fase: 4 }],
];
conferir(MESAS_DA_CAMPANHA.length === 9, 'a campanha tem 9 mesas', MESAS_DA_CAMPANHA.length);
esperado.forEach(([titulo, mesa], i) => {
  const m = MESAS_DA_CAMPANHA[i];
  conferir(m?.titulo === titulo && JSON.stringify(m.mesa) === JSON.stringify(mesa), `mesa ${i + 1}: ${titulo} ${JSON.stringify(mesa)}`, m);
});

// ── a whole draft (the game's draw, a random pick per table, 500 runs) gives a legal hand ──
{
  let seca = 0, ilegal = 0;
  for (let r = 0; r < 500; r++) {
    const mao = [];
    for (const { mesa } of MESAS_DA_CAMPANHA) {
      const op = sortearDaMao(mao, mesa);
      if (!op.length) { seca++; break; }
      const id = op[Math.floor(Math.random() * op.length)];
      if (!elegivel(mao, CARTAS[id], mesa.fase)) ilegal++;
      mao.push(id);
    }
  }
  conferir(seca === 0, 'em 500 drafts inteiros, toda mesa tem cartas', seca);
  conferir(ilegal === 0, 'e toda carta oferecida é elegível para a mão daquela hora', ilegal);
}

// ── the registry of a shortcut run ──
const novoReg = () => {
  const m = new Map();
  return { get: (k) => m.get(k), set: (k, v) => m.set(k, v) };
};
{
  const reg = novoReg();
  reg.set('cartas', ['WPN_001']);
  reg.set('cartasCheckpoint', { 2: ['WPN_001'], 3: ['WPN_001', 'WPN_004'] });
  zerarParaAtalho(reg);
  conferir(reg.get('cartas').length === 0 && Object.keys(reg.get('cartasCheckpoint')).length === 0, 'o atalho zera a mão e todos os checkpoints', [reg.get('cartas'), reg.get('cartasCheckpoint')]);
  conferir(ehPartidaDeAtalho(reg), 'e marca a partida como de atalho', null);
  esquecerAtalho(reg);
  conferir(!ehPartidaDeAtalho(reg) && reg.get(CHAVE_MAO_DEV) === null, 'o menu esquece o atalho e a mão de dev', null);
}

// ── the dev entry hand ──
{
  const reg = novoReg();
  conferir(maoDeEntradaDev(reg, 2, undefined) === undefined, 'fora de atalho, sem mão: nada (o caminho de hoje)', null);
  const dada = ['WPN_001'];
  const r = maoDeEntradaDev(reg, 2, dada);
  conferir(r.join() === 'WPN_001' && r !== dada && reg.get(CHAVE_MAO_DEV) === undefined, 'fora de atalho, com mão: a mesma (cópia), nada guardado', reg.get(CHAVE_MAO_DEV));
  zerarParaAtalho(reg);
  const d = ['WPN_004'];
  const e = maoDeEntradaDev(reg, 1, d);
  conferir(e.join() === 'WPN_004' && e !== d, 'num atalho: a mão dada é a de entrada (cópia)', e);
  conferir(maoDeEntradaDev(reg, 1, undefined)?.join() === 'WPN_004', 'o retry do mesmo estágio (a F1 zera a mão) devolve a mão guardada', maoDeEntradaDev(reg, 1, undefined));
  conferir(maoDeEntradaDev(reg, 2, undefined) === undefined, 'o estágio seguinte não herda a mão guardada (vale o checkpoint)', null);
  maoDeEntradaDev(reg, 1, ['WPN_001']);
  conferir(maoDeEntradaDev(reg, 1, undefined)?.join() === 'WPN_001', 'a tecla 8 troca a mão guardada', null);
}

console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO OK');
process.exit(falhas.length ? 1 : 0);
```

- [ ] **Step 2: Run it to see it fail**

Run: `node --experimental-transform-types scripts/test-draft-dev.mjs`
Expected: FAIL — `Cannot find module '.../src/dev/draftDevRegras.ts'`.

- [ ] **Step 3: Write the module** — `src/dev/draftDevRegras.ts`:

```ts
// With the extension: the test (`scripts/test-draft-dev.mjs`) imports this module in node.
import type { Mesa } from '../draft.ts';
import type { Reg } from '../estoqueEstrelas.ts';
import type { Estagio } from './fasesDev.ts';

/**
 * THE DEV DRAFT — the pure rules (01/12, spec `2026-12-01-draft-de-dev-design`). A dev stage shortcut (the menu keys,
 * `?fase=`) zeroes the hand and opens, before the stage, the tables a campaign would have opened by then — each the
 * real one of that point, in campaign order — so the hand is one somebody else could be playing. DEV ONLY: it goes
 * before the final build (with `draftDev.ts` and the call sites).
 */
export interface MesaDev {
  titulo: string;
  mesa: Mesa;
}

/**
 * The campaign's 9 tables, in order (`docs/CONTEXTO-REBALANCEAMENTO.md` §2½), each as the game opens it: the middle of
 * a stage (`CartasEmJogo.abrirMesa`), the spider (`aoMorrer`), the dolphin (`aoMorrerGuardiao`), the conquests
 * (`mesaDaCutscene` in the interludes).
 */
export const MESAS_DA_CAMPANHA: readonly MesaDev[] = [
  { titulo: 'SUPRIMENTO ENCONTRADO', mesa: { fase: 1 } },
  { titulo: 'CONQUISTA · A TORRE', mesa: { fase: 2, garante: 'incomum' } },
  { titulo: 'SUPRIMENTO ENCONTRADO', mesa: { fase: 2 } },
  { titulo: 'CONQUISTA · A CAPITÂNIA', mesa: { fase: 3, garante: 'rara' } },
  { titulo: 'SUPRIMENTO ENCONTRADO', mesa: { fase: 3 } },
  { titulo: 'DESTROÇOS DA ARANHA', mesa: { fase: 3, garante: 'incomum' } },
  { titulo: 'CONQUISTA · A SERPENTE', mesa: { fase: 4, garante: 'rara', pesos: { epica: 12 } } },
  { titulo: 'O NÚCLEO DO GUARDIÃO', mesa: { fase: 4, garante: 'rara' } },
  { titulo: 'SUPRIMENTO ENCONTRADO', mesa: { fase: 4 } },
];

/** How many of them a run has picked at a stage's START, and at its BOSS (the practice). */
const NO_INICIO: Record<Estagio, number> = { 1: 0, 2: 2, 3: 4, 4: 7 };
const NO_CHEFAO: Record<Estagio, number> = { 1: 1, 2: 3, 3: 6, 4: 9 };

export interface AlvoDraft {
  stage: Estagio;
  /** the practice: the stage's boss */
  practice: boolean;
  /** a stage MOMENT (`?fase=aranha`): the clock jumps here */
  salto?: number;
  /** a hand already given (`?mao=`): no tables */
  mao?: readonly string[];
}

export function quantasMesas(alvo: AlvoDraft): number {
  if (alvo.practice) return NO_CHEFAO[alvo.stage];
  // the only moment there is (`?fase=aranha`, the F3 at t59) is past the stage's mid-stage table (t50)
  if (alvo.salto !== undefined) return NO_INICIO[alvo.stage] + 1;
  return NO_INICIO[alvo.stage];
}

export function mesasDoAtalho(alvo: AlvoDraft): readonly MesaDev[] {
  return MESAS_DA_CAMPANHA.slice(0, quantasMesas(alvo));
}

// ─── THE REGISTRY OF A SHORTCUT RUN ────────────────────────────────────────────────────────────

/** This run was born from a dev shortcut (the free reroll, the kept hand, the practice's mid-stage table). */
export const CHAVE_ATALHO = 'devAtalho';
/** The dev hand of the stage's entry: `{ stage, cartas }`. */
export const CHAVE_MAO_DEV = 'devMaoEntrada';

/**
 * A shortcut starts: no card of an earlier run passes — the hand and every stage's checkpoint (the keys of
 * `cartas.ts`) — and the run is marked.
 */
export function zerarParaAtalho(reg: Reg): void {
  reg.set('cartas', []);
  reg.set('cartasCheckpoint', {});
  reg.set(CHAVE_MAO_DEV, null);
  reg.set(CHAVE_ATALHO, true);
}

/** The menu opened: whatever comes next is a run of its own (the campaign, or a new shortcut). */
export function esquecerAtalho(reg: Reg): void {
  reg.set(CHAVE_ATALHO, false);
  reg.set(CHAVE_MAO_DEV, null);
}

export function ehPartidaDeAtalho(reg: Reg): boolean {
  return reg.get(CHAVE_ATALHO) === true;
}

/**
 * The stage's dev entry hand (`GameScene.create`). Out of a shortcut run: `devMao` as given (today's path). In one, a
 * given hand (the draft's, `?mao=`, key 8) is kept for this stage; with none — a retry: the F1 zeroes the hand at
 * every entry (`entrarNaFase`) — the kept one comes back, if it is this stage's.
 */
export function maoDeEntradaDev(reg: Reg, stage: number, devMao?: readonly string[]): string[] | undefined {
  if (!ehPartidaDeAtalho(reg)) return devMao ? [...devMao] : undefined;
  if (devMao) {
    reg.set(CHAVE_MAO_DEV, { stage, cartas: [...devMao] });
    return [...devMao];
  }
  const guardada = reg.get(CHAVE_MAO_DEV) as { stage: number; cartas: string[] } | null | undefined;
  return guardada && guardada.stage === stage ? [...guardada.cartas] : undefined;
}
```

- [ ] **Step 4: Run it to see it pass**

Run: `node --experimental-transform-types scripts/test-draft-dev.mjs`
Expected: every line `OK`, ending in `TUDO OK`.

- [ ] **Step 5: No commit** (he asks).

---

### Task 2: The free reroll

**Files:**
- Modify: `src/cartas.ts` (`rerrolagemDa`, ~line 96)
- Modify: `src/scenes/CartasScene.ts` (`pintarEstoque`, ~line 279)

**Interfaces:**
- Consumes: `ehPartidaDeAtalho(reg)` (Task 1).
- Produces: in a shortcut run `rerrolagemDa(reg, mesa)` returns `{ estoque: () => Infinity, rerrolar, ensinar: false }`, `rerrolar` never touching the stock.

- [ ] **Step 1: The reroll** — in `src/cartas.ts`, add the import and change `rerrolagemDa`:

```ts
import { ehPartidaDeAtalho } from './dev/draftDevRegras';
```

```ts
export function rerrolagemDa(reg: Phaser.Data.DataManager, mesa: Mesa): Rerrolagem {
  // DEV (spec 2026-12-01-draft-de-dev §2.4): a run born from a dev shortcut rerolls for free, without limit
  if (import.meta.env.DEV && ehPartidaDeAtalho(reg)) return rerrolagemLivre(reg, mesa);
  return {
    // (unchanged)
  };
}

/** DEV: the free reroll — the same draw, never a star (the stock is not read: the table shows ∞). */
function rerrolagemLivre(reg: Phaser.Data.DataManager, mesa: Mesa): Rerrolagem {
  return {
    estoque: () => Infinity,
    rerrolar: (atuais) => {
      const novas = sortear(reg, mesa, atuais);
      if (!novas.length || (novas.length === atuais.length && novas.every((id) => atuais.includes(id)))) return null;
      return novas;
    },
    ensinar: false,
  };
}
```

- [ ] **Step 2: The ∞** — in `CartasScene.pintarEstoque`:

```ts
    this.rerrolarNumero.setText(Number.isFinite(n) ? String(n) : '∞');
```

- [ ] **Step 3: Typecheck** — `npx tsc --noEmit`, expected exit 0. (The in-game proof is Task 5.)

- [ ] **Step 4: No commit.**

---

### Task 3: The draft before the stage (the menu keys and `?fase=`)

**Files:**
- Create: `src/dev/draftDev.ts`
- Modify: `src/scenes/MenuScene.ts` (the DEV key block ~line 424; `create`)
- Modify: `src/dev/atalhoFase.ts`

**Interfaces:**
- Consumes: `mesasDoAtalho`, `zerarParaAtalho`, `esquecerAtalho`, `AlvoDraft` (Task 1); `mao`, `mesaDaCutscene` (`src/cartas.ts`).
- Produces: `draftLigado(): boolean`; `comDraft(scene: Phaser.Scene, alvo: AlvoDraft, iniciar: (devMao: string[] | undefined) => void): void`.

- [ ] **Step 1: `src/dev/draftDev.ts`:**

```ts
import type Phaser from 'phaser';
import { mao, mesaDaCutscene } from '../cartas';
import { mesasDoAtalho, zerarParaAtalho, type AlvoDraft } from './draftDevRegras';

/**
 * THE DEV DRAFT (01/12, spec `2026-12-01-draft-de-dev-design`): the tables before a shortcut's stage. DEV ONLY.
 *
 * On for a person; off under a robot (`navigator.webdriver`, the Playwright) unless the URL has `?draft=1` — the ~50
 * scripts that press the menu keys or open `?fase=` stay as they were.
 */
export function draftLigado(): boolean {
  if (!import.meta.env.DEV) return false;
  return !navigator.webdriver || new URLSearchParams(location.search).has('draft');
}

/**
 * How every dev stage shortcut starts. Off: `iniciar` right away with the given hand (today's path). On: the hand and
 * the checkpoints zeroed, the run marked; with a given hand (`?mao=`) no tables; otherwise the tables of this point of
 * the campaign, one after the other over the paused `scene` (the alien reset's way, `resetDaAlien`), then `iniciar`
 * with the hand picked. SAIR from a table's pause gives the menu back, with no stage.
 */
export function comDraft(scene: Phaser.Scene, alvo: AlvoDraft, iniciar: (devMao: string[] | undefined) => void): void {
  if (!draftLigado()) {
    iniciar(alvo.mao ? [...alvo.mao] : undefined);
    return;
  }
  zerarParaAtalho(scene.registry);
  if (alvo.mao) {
    iniciar([...alvo.mao]);
    return;
  }
  const mesas = mesasDoAtalho(alvo);
  if (!mesas.length) {
    iniciar([]);
    return;
  }
  // the menu stops while the tables are open: its ENTER must not start a campaign under the table
  scene.scene.pause();
  const proxima = (i: number): void => {
    if (i >= mesas.length) {
      iniciar(mao(scene.registry));
      return;
    }
    const { titulo, mesa } = mesas[i];
    mesaDaCutscene(scene, `${titulo} · ${i + 1}/${mesas.length}`, mesa, () => proxima(i + 1), () => {
      scene.input.keyboard?.resetKeys();
      scene.scene.resume();
    });
  };
  proxima(0);
}
```

- [ ] **Step 2: The menu keys** — in `MenuScene`, import and route the seven stage keys through `comDraft` (the others stay):

```ts
import { comDraft } from '../dev/draftDev';
import { esquecerAtalho, type AlvoDraft } from '../dev/draftDevRegras';
```

```ts
    if (import.meta.env.DEV) {
      // THE DEV DRAFT (spec 2026-12-01): every stage key zeroes the hand and opens the tables of that point first
      const atalho = (alvo: AlvoDraft, dados: Record<string, unknown>): void =>
        comDraft(this, alvo, (devMao) => this.scene.start('Game', { ...dados, devMao }));
      kb.on('keydown-B', () => atalho({ stage: 1, practice: true }, { handling: 'diegetico', practice: true }));
      // O SANDBOX de dev (`src/sandbox/`): monte a build, os inimigos e o fundo, e jogue.
      kb.on('keydown-X', () => this.game.events.emit('sandbox:montagem'));
      kb.on('keydown-V', () => atalho({ stage: 2, practice: false }, { stage: 2, handling: 'diegetico' }));
      kb.on('keydown-C', () => atalho({ stage: 2, practice: true }, { stage: 2, handling: 'diegetico', practice: true }));
      kb.on('keydown-M', () => atalho({ stage: 3, practice: false }, { stage: 3, handling: 'diegetico' }));
      kb.on('keydown-N', () => atalho({ stage: 3, practice: true }, { stage: 3, handling: 'diegetico', practice: true }));
      // (I, O unchanged)
      kb.on('keydown-L', () => atalho({ stage: 4, practice: false }, { stage: 4, handling: 'diegetico', ship: 'humana' }));
      kb.on('keydown-K', () => atalho({ stage: 4, practice: true }, { stage: 4, handling: 'diegetico', practice: true }));
```

and, at the top of `create` (after the registry is in reach):

```ts
    // DEV (spec 2026-12-01 §2.1): the menu opened — whatever comes next is a run of its own
    if (import.meta.env.DEV) esquecerAtalho(this.registry);
```

- [ ] **Step 3: `?fase=`** — `src/dev/atalhoFase.ts`, inside `tentar` once the menu is active:

```ts
    const devMao = a.mao ? maoPorNome(a.mao, carregar().niveis, a.stage, a.fase === 'aranha') : undefined;
    // THE DEV DRAFT (spec 2026-12-01): without `?mao=`, the tables of this point of the campaign open over the menu
    comDraft(game.scene.getScene('Menu'), { stage: a.stage, practice: a.salto === undefined, salto: a.salto, mao: devMao }, (mao) => {
      game.scene.getScenes(true).forEach((s) => s.scene.stop());
      // (the menu is PAUSED under the tables — `getScenes(true)` does not list it)
      game.scene.stop('Menu');
      if (a.salto !== undefined) {
        game.scene.start('Game', { stage: a.stage, ship: 'humana', handling: 'diegetico', practice: false, devSalto: a.salto, devMao: mao });
        return;
      }
      game.scene.start('Game', { stage: a.stage, ship: a.stage === 1 ? undefined : 'humana', handling: 'diegetico', practice: true, devFase: a.fase, devMao: mao });
    });
```

- [ ] **Step 4: Typecheck** — `npx tsc --noEmit`, exit 0; `node --experimental-transform-types scripts/test-dev-atalhos.mjs` still `TUDO OK`.

- [ ] **Step 5: No commit.**

---

### Task 4: The stage keeps the dev hand, and the practice's mid-stage table

**Files:**
- Modify: `src/scenes/GameScene.ts` (~line 741, the `devMao` block; ~line 776, after `new CartasEmJogo`)

**Interfaces:**
- Consumes: `maoDeEntradaDev`, `ehPartidaDeAtalho` (Task 1); `CartasEmJogo.saltouPara(t)`.

- [ ] **Step 1: The entry hand** — replace the `devMao` block:

```ts
    // DEV (key 8, `?mao=`, the dev draft): the chosen hand IS this stage's entry hand — a death-retry gives it back too
    // (in a shortcut run even in the F1, which zeroes the hand at every entry — spec 2026-12-01 §2.5)
    const devMao = import.meta.env.DEV ? maoDeEntradaDev(this.registry, this.stage.id, data.devMao) : undefined;
    if (devMao) {
      const cps = (this.registry.get('cartasCheckpoint') as Record<number, string[]> | undefined) ?? {};
      this.registry.set('cartas', [...devMao]);
      this.registry.set('cartasCheckpoint', { ...cps, [this.stage.id]: [...devMao] });
    }
```

- [ ] **Step 2: The practice's mid-stage table** — after `new CartasEmJogo(...)`:

```ts
    // (the dev jump past the mid-stage table: the dev hand is already the one after it)
    if (this.devSalto !== null) this.cartas.saltouPara(this.devSalto);
    // DEV (spec 2026-12-01 §2.6): a shortcut's practice — the mid-stage table is among the draft's (and in `?mao=real`)
    else if (import.meta.env.DEV && this.practice && ehPartidaDeAtalho(this.registry)) this.cartas.saltouPara(this.elapsed);
```

- [ ] **Step 3: Typecheck** — `npx tsc --noEmit`, exit 0.

- [ ] **Step 4: No commit.**

---

### Task 5: The proof in the game, and nothing else moved

**Files:**
- Create: `scripts/_dev/_probe-draft-dev.mjs`

- [ ] **Step 1: The probe** (Playwright, `?draft=1`; the pattern of `scripts/_draft/_probe-rerrolagem.mjs`). It checks:
  1. a stale hand in the registry (`cartas`, `cartasCheckpoint`), then the menu key `N`: the table opens over the paused menu, titled `… · 1/6`, the stale hand gone; the reroll line reads `∞`; `R` brings a new table and the star stock does not move; picking 6 times starts the Serpent's practice with 6 cards; no mid-stage table opens in 3 s;
  2. back to the menu, `B`: 1 table, the Tower's practice with 1 card; a REINICIAR (`scene.start('Game', { stage: 1, practice: true, … })`, no `devMao`) gives the same card back;
  3. `?fase=capitania1&draft=1`: the table titled `… · 1/3`;
  4. `?fase=capitania1&mao=real&draft=1`: no table, the fight with the 3 cards of `MAO_REAL[2]`;
  5. without `?draft=1` (the robot): `C` goes straight to the fight, no table (today's path).

- [ ] **Step 2: Run it** — `node scripts/_dev/_probe-draft-dev.mjs` (with `npm run dev` up): `TUDO OK`.

- [ ] **Step 3: Nothing else moved** — the pure `test-draft-dev`, `test-dev-atalhos`, `test-draft`, `test-estoque-estrelas`, `test-cartas-regras`, the typecheck; in the game `test-dev-teclas-jogo`, `scripts/_draft/_probe-rerrolagem.mjs`, `test-cartas-saidas-jogo`. Expected: as before (the known old failures listed in the CONTEXTO §4 stay the same).

- [ ] **Step 4: The docs** — a line in the START (§ "O DRAFT DE DEV"), the 🧭 and the CONTEXTO §3 (where it lives). No commit.
