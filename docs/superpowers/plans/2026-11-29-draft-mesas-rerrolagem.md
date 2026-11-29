# O Draft (a mesa que lê a mão, as 9 mesas, a rerrolagem pelas estrelas) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.
> 29/11: executado INLINE nesta sessão (ele: *"siga e implemente tudo"*; *"revise quando terminar, verifique se tudo
> foi feito corretamente"*).

**Goal:** a spec `specs/2026-11-29-draft-mesas-rerrolagem-design.md` no jogo: o sorteio que pesa ×3 a continuação, as
mesas do meio da F3 (t50) e da F4 (t88), o estoque de estrelas que paga a rerrolagem na mesa, e a leitura visual
(☆☆☆ → ♦ na HUD, ★ N na mesa, a linha do ensino).

**Architecture:** o sorteio sai de `cartas.ts` para um módulo PURO (`src/draft.ts`, testável em node e usado pela
simulação); o estoque é outro módulo puro (`src/estoqueEstrelas.ts`) sobre o `registry`; `cartas.ts` monta a
`Rerrolagem` de uma mesa e as duas portas de mesa (`CartasEmJogo.abrirMesa` e `mesaDaCutscene`) passam ela à
`CartasScene`, que desenha o contador e responde ao R / botão Y.

**Tech Stack:** TypeScript, Phaser 3, Vite; testes puros `node --experimental-transform-types scripts/test-*.mjs`; em
jogo, Playwright contra `npm run dev` (5173).

## Global Constraints

- Commits só no nome dele, SEM Co-Authored-By; nunca empurrar para o `legacy`; **só commitar quando ele pedir**.
- Não editar `src`/`.html` enquanto ele joga. Conversa em pt-br; código e comentários novos em inglês.
- `NUMEROS.draft.continuacao = 3` (o número mora em `numerosCartas.ts`). Rerrolar custa 1 estrela.
- Mesas novas: `MESA_NO_TEMPO[3] = 50`, `MESA_NO_TEMPO[4] = 88` (a ocupação de 28/11: F3 49–56 s sem nenhum inimigo,
  antes da aranha de t62; F4 88–92 s só destroços, depois do golfinho, antes da larva de t97).
- A fonte da mesa não tem ★ nem ♦: a estrela do contador é a TEXTURA `estrela-cheia` de `pecas.ts`; a seta e a vida da
  HUD são texturas de pixel desenhadas no código (peça ≲8 px se desenha à mão).
- Edição com Edit (CRLF; sed/node -e falham em silêncio aqui).

---

### Task 1: O sorteio puro, com a continuação e o `evitar`

**Files:**
- Create: `src/draft.ts`
- Modify: `src/cartas.ts` (o `sortear` vira uma casca sobre o puro; `Mesa` reexportada)
- Modify: `src/data/numerosCartas.ts` (`draft: { continuacao: 3 }`)
- Test: `scripts/test-draft.mjs` (novo)

**Interfaces — Produces:**
```ts
// src/draft.ts
export interface Mesa { fase: number; garante?: Raridade; pesos?: Partial<Record<Raridade, number>> }
export const PESOS_PADRAO: Record<Raridade, number>;
export function elegivel(mao: readonly string[], c: CartaDef, fase: number): boolean;
export interface OpcoesSorteio {
  evitar?: readonly string[];               // the cards on the table being rerolled
  rng?: () => number;                       // Math.random by default
  catalogo?: Record<string, CartaDef>;      // CARTAS by default (the simulation passes another)
  continuacao?: number;                     // NUMEROS.draft.continuacao by default
}
export function sortearDaMao(mao: readonly string[], mesa: Mesa, o?: OpcoesSorteio): string[];
// src/cartas.ts
export function sortear(reg, mesa: Mesa, evitar?: readonly string[]): string[];
```

- [x] Step 1: `scripts/test-draft.mjs` — com um `rng` de semente fixa, 20.000 sorteios numa mão `['EFF_004']`:
  a frequência da Combustão (épica, `requer` EFF_004) com `continuacao: 3` ÷ a com `continuacao: 1` fica entre 2,3 e
  3,5 (medido: 2,90 — não dá 3 cheio porque as outras cartas da mesa competem); `evitar` com as 3 de uma mesa nunca devolve nenhuma delas (1.000 sorteios); a mesa `garante: 'rara'` com
  `evitar` ainda traz ≥ 1 rara ou épica; com um catálogo de 4 cartas e `evitar` de 3, a mesa sai com 3 (a 1 nova + 2 das
  evitadas); `elegivel` respeita `max`, `requer`, `semF1`.
- [x] Step 2: rodar, ver falhar (o módulo não existe).
- [x] Step 3: escrever `src/draft.ts` — a mesma regra do `sortear` de hoje (o garantido primeiro, depois o resto,
  embaralhado), com o peso `pesos[raridade] × (c.requer ? continuacao : 1)`, e a ordem de candidatas: primeiro as
  elegíveis fora do `evitar`; só quando elas acabam, as do `evitar`.
- [x] Step 4: `cartas.ts` — `sortear(reg, mesa, evitar)` = `sortearDaMao(mao(reg), mesa, { evitar })`; o tipo `Mesa`, o
  `elegivel` e os pesos saem de lá (reexporta `Mesa`).
- [x] Step 5: rodar `test-draft`, `test-cartas-regras`, `test-catalogo-cartas`, `test-numeros-cartas`, o typecheck
  (`npx tsc --noEmit`). Todos verdes.

### Task 2: A simulação do repo com as 9 mesas, a continuação e a rerrolagem

**Files:** Modify `scripts/_rebalance/sim-draft.mts`.

- [x] Step 1: trocar o `sortear` reimplementado pelo `sortearDaMao` de `src/draft.ts` (com `catalogo` do `CATALOGO=`).
- [x] Step 2: `MESAS` = as 9 (o meio da F3 entre a Capitânia e a aranha; o da F4 entre a Serpente e o golfinho);
  `MESAS=7` volta às de antes; `CONTINUACAO=` sobrepõe o número; `ESTRELAS=` dá o estoque da campanha (rerrola quando a
  mesa não tem continuação nem épica). Os chefões passam a contar 1 · 3 · 6 · 9.
- [x] Step 3: a política "monta build" (continuação → épica → pé de árvore) ao lado das duas de hoje; e a linha "quem
  caça a Combustão".
- [x] Step 4: rodar com `MESAS=7 CONTINUACAO=1` (deve bater com o de hoje: topo ao acaso ~45%) e com o padrão novo
  (o "monta build" ~98% de topo, a Combustão ~42%) — as medidas do §5 da spec, agora do repo.

### Task 3: As mesas do meio da F3 e da F4

**Files:** Modify `src/systems/CartasEmJogo.ts` (`MESA_NO_TEMPO`).

- [x] Step 1: `MESA_NO_TEMPO = { 1: 63 + CAVERNA_F1.empurra, 2: 70, 3: 50, 4: 88 }`, com o comentário da medida.
- [x] Step 2: verificar em jogo (Task 6): a mesa da F3 abre em t50 e a da F4 em t88, sem chefão nem aranha na tela.

### Task 4: O estoque de estrelas

**Files:**
- Create: `src/estoqueEstrelas.ts`
- Modify: `src/cartas.ts` (`entrarNaFase` chama o checkpoint do estoque), `src/pecas.ts` (`pegar` guarda),
  `src/scenes/GameScene.ts` (`?estrelas=N` em dev)
- Test: `scripts/test-estoque-estrelas.mjs` (novo)

**Interfaces — Produces:**
```ts
export interface Reg { get(chave: string): unknown; set(chave: string, valor: unknown): unknown }
export function estoque(reg: Reg): number;
export function guardarEstrela(reg: Reg): void;
export function gastarEstrela(reg: Reg): boolean;          // false with 0
export function entrarNaFaseEstoque(reg: Reg, fase: number): void; // F1 zeroes (and the teaching); else checkpoint
export function definirEstoque(reg: Reg, n: number, fase: number): void; // dev: the entry value of this phase too
export function ensinarAgora(reg: Reg): boolean;           // true once per campaign, only with stock > 0
```

- [x] Step 1: o teste — F1 zera; guardar 2, entrar na F2 (cp = 2), guardar 3 (5), gastar 1 (4), entrar de novo na F2
  (o retry) → 2; entrar na F3 pela 1ª vez grava o cp dela; `gastarEstrela` com 0 → false e fica 0; `ensinarAgora` com 0
  → false; com 1 → true uma vez, depois false; a F1 nova volta a ensinar; `definirEstoque(reg, 4, 2)` e o retry da F2 → 4.
- [x] Step 2: rodar, ver falhar.
- [x] Step 3: escrever o módulo (chaves `estrelasEstoque`, `estrelasCheckpoint`, `estrelasEnsinou`).
- [x] Step 4: `entrarNaFase` (cartas.ts) chama `entrarNaFaseEstoque`; `PecasEmJogo.pegar` chama `guardarEstrela`;
  `GameScene`, logo depois do `entrarNaFase`: em DEV, `?estrelas=N` → `definirEstoque(reg, N, fase)`.
- [x] Step 5: rodar o teste e o typecheck.

### Task 5: A rerrolagem na mesa e a leitura visual

**Files:**
- Modify: `src/cartas.ts` (`Rerrolagem`, `rerrolagemDa`; `mesaDaCutscene` passa), `src/systems/CartasEmJogo.ts`
  (`abrirMesa` passa), `src/scenes/CartasScene.ts` (o contador, o R / Y, refazer as cartas, a linha do ensino),
  `src/entrada/dicas.ts` (`DICA.rerrolar`), `src/pecas.ts` (as texturas exportadas; ☆☆☆ → ♦ na HUD)

**Interfaces — Produces:**
```ts
// src/cartas.ts
export interface Rerrolagem {
  estoque: () => number;
  /** New options for the table, spending 1 star; null when there is no star or nothing new to offer. */
  rerrolar: (atuais: readonly string[]) => string[] | null;
  /** Show the one-time teaching line on this table. */
  ensinar: boolean;
}
export function rerrolagemDa(reg: Phaser.Data.DataManager, mesa: Mesa): Rerrolagem;
// src/pecas.ts
export function texturasDaEstrela(scene: Phaser.Scene): void; // 'peca', 'estrela-cheia', 'estrela-vazia', 'seta-vida', 'vida-apagada', 'vida-acesa'
// CartasData (CartasScene.ts) ganha: rerrolagem?: Rerrolagem
```

- [x] Step 1: `rerrolagemDa` — sem estoque → null; sorteia com `evitar = atuais`; se veio o mesmo conjunto → null (não
  gasta); senão gasta 1 e devolve. `ensinar` = `ensinarAgora(reg)` na hora de abrir.
- [x] Step 2: as duas portas passam `rerrolagem: rerrolagemDa(reg, mesaCompleta)` (a do meio com `fase` da cena; a da
  cutscene com a `Mesa` dela; o reset da alien herda por `mesaDaCutscene`).
- [x] Step 3: `CartasScene` — com `rerrolagem`: a linha `[R] REROLAR` + a textura `estrela-cheia` + o número, centrada
  acima da ajuda (metalMid; apagada com 0: metalDark e a estrela a 35%); `keydown-R` (só toque novo) e o `cimaFace` do
  controle → rerrolar: null → `ui.negar`; senão destrói as cartas, realces e zonas, monta as novas, `posicionar`,
  `marcar`, a entrada das cartas e `cartas.mesa`, e o número cai com um estalo. A linha do ensino, uma vez, logo abaixo
  da faixa do título. `dicaViva` troca `R` pelo botão do controle.
- [x] Step 4: `pecas.ts` — as texturas viram `texturasDaEstrela(scene)` exportada (a `CartasScene` chama: a camada HD é
  outro jogo); a HUD: as 3 casas andam 14 px para a esquerda e entram a seta (3×5) e a vida (7×7) no canto; a 3ª estrela
  troca `vida-apagada` por `vida-acesa` com um estalo. `hudEsquerda` segue a margem nova (o medidor da mini-gun encosta).
- [x] Step 5: typecheck; `probe-mesa-texto`, `probe-teclas`, `test-cartas-saidas-jogo`.

### Task 6: A sonda em jogo, as fotos e a folha

**Files:** Create `scripts/_draft/_probe-rerrolagem.mjs`, `scripts/_draft/_fotos.mjs`; folha
`docs/superpowers/folhas/2026-11-29/draft/folha.html`.

- [x] Step 1: a sonda (Playwright, 5173): `?estrelas=2` na F2 → a mesa do meio abre (t70) com o contador 2; R troca as
  3 cartas (nenhuma repetida) e o contador vai a 1; R, 0; R com 0 não muda nada; escolher fecha a mesa; a linha do
  ensino aparece na 1ª mesa e não na 2ª; o retry da fase volta o estoque a 2; F3 abre a mesa em t50 e a F4 em t88.
- [x] Step 2: as fotos (a mesa com o contador e a linha; a mesa com 0; a HUD com 0/3, 2/3 e 3/3 com a ♦ acesa), no
  tamanho do jogo e ampliadas; conferir AMPLIADO antes de mostrar.
- [x] Step 3: a folha com as fotos e as medidas da simulação.

### Task 7: Revisão final (o pedido dele)

- [x] A spec item por item contra o código (o §4 inteiro), os testes todos (puros e em jogo), o typecheck, o
  `git diff` relido; o START, o 🧭, o CONTEXTO e a memória atualizados; o GDD §8 (a frase das vidas).
