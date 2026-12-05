# A trava por forma na Serpente e a enguia com barra própria — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
> 30/11: executed INLINE (he is away and asked to implement directly; no subagents).

**Goal:** every Serpent form shows all its skills before its head falls, the eel shows her whole first cycle before the
final stretch, both get the life of their act, the eel gets her own (layered) bar and the Serpent's damage ceiling.

**Architecture:** a pure lock rule (`src/entities/serpente/trava.ts`) read by `BossSerpente.damage` and its cycle (the
Guardian's model: the floor, the cold hull glow, the missing skill pulled now); the eel's floor in the pure `VidaEnguia`,
fed by a new `cicloInteiro` in the worker's state; the bar in layers as `BossNucleo`; the ceiling by a new
`StageBoss.quemTeto`.

**Tech Stack:** TypeScript, Phaser 3.90, node tests (`--experimental-transform-types`), Playwright probes.

## Global Constraints

- Spec: `docs/superpowers/specs/2026-11-30-trava-serpente-enguia-design.md`.
- Release on the skill's END (not its start). Cold glow `0x7a8290`, held while blocked hits keep landing (~120 ms after the
  last), no flicker. Bar colours: top `0x3f8fd8` border `0x8cc8ff`, bottom `COLORS.enemyBright`, background
  `COLORS.enemyDark`. Lives: A 700 · B 400 · C 100 · eel 400. The eel under the `serpente` ceiling.
- NO commit (only when he asks); commits are his alone, without Co-Authored-By. Code and comments in English, talk pt-br.

---

### Task 1: The pure lock rule + the new lives

**Files:**
- Create: `src/entities/serpente/trava.ts`
- Modify: `src/entities/numerosSerpente.ts` (`LUTA.vida`)
- Test: `scripts/test-serpente.mjs`

**Interfaces — Produces:**
- `exigidasDaForma(forma: FormaHab, ciclo: readonly string[]): string[]`
- `faltando(exigidas: readonly string[], vistas: ReadonlySet<string>): string | null`
- `pisoDaForma(exigidas: readonly string[], vistas: ReadonlySet<string>): number` (1 or 0)
- `cortaPeloPiso(hp: number, golpe: number, piso: number): number` (the life the hit takes, 0…golpe)

- [ ] Step 1: tests in `scripts/test-serpente.mjs`:

```js
import { exigidasDaForma, faltando, pisoDaForma, cortaPeloPiso } from '../src/entities/serpente/trava.ts';
ok(LUTA.vida.A === 700 && LUTA.vida.B === 400 && LUTA.vida.C === 100 && LUTA.vida.fusao === 400, 'a vida do ato (30/11)');
ok(exigidasDaForma('A', ['chuva', 'raio', 'gas']).join() === 'chuva,raio,gas', 'A: as três habilidades');
ok(exigidasDaForma('C', []).join() === 'rajada,leque', 'C: a rajada e o leque');
ok(exigidasDaForma('fusao', []).length === 0, 'a fusão: sem trava');
const v = new Set(['chuva']);
ok(faltando(['chuva', 'raio', 'gas'], v) === 'raio' && pisoDaForma(['chuva', 'raio', 'gas'], v) === 1, 'falta o raio: piso 1');
ok(pisoDaForma(['chuva'], v) === 0 && faltando(['chuva'], v) === null, 'tudo visto: sem piso');
ok(cortaPeloPiso(50, 10, 1) === 10 && cortaPeloPiso(5, 10, 1) === 4 && cortaPeloPiso(1, 10, 1) === 0, 'o piso corta o golpe');
ok(cortaPeloPiso(5, 10, 0) === 5, 'sem piso o golpe leva o que há');
```

- [ ] Step 2: run `node --experimental-transform-types scripts/test-serpente.mjs` → FAIL (no module).
- [ ] Step 3: write `trava.ts` (the four functions above; `exigidasDaForma`: C → `['rajada','leque']`, fusao → `[]`,
  A/B → a copy of `ciclo`) and set `LUTA.vida = { A: 700, B: 400, C: 100, fusao: 400 }`; the old "a vida dobrou" check
  in the test replaced by the one above.
- [ ] Step 4: run again → `tudo ok`.

### Task 2: The lock in the fight (`BossSerpente`)

**Files:** Modify `src/entities/BossSerpente.ts`, `src/entities/Boss.ts` (StageBoss `quemTeto`), `src/scenes/GameScene.ts`
(`janelaDoChefe`).

**Interfaces — Consumes:** Task 1. **Produces:** `BossSerpente.quemTeto = 'serpente'`; `StageBoss.quemTeto?: string`.

- [ ] Step 1: `listaDoCiclo()` (the dev-filtered list `atacar` builds today), `vistasForma: Set<string>` (cleared in
  `vestirFase`), `pisoForma` = `pisoDaForma(exigidasDaForma(fase.luta, listaDoCiclo()), vistasForma)`, `travada` = piso
  > 0 and `hpFase <= piso`.
- [ ] Step 2: `atacar`: in `'hab'`, when the skill ends, `vistasForma.add(c.hab)`; in `'pausa'`, if `travada` jump the
  clock to `HAB.pausa.dur` (no common shots) and take `faltando(...)` instead of the rotation. `atacarC`: add `'rajada'`
  / `'leque'` when each fires.
- [ ] Step 3: `damage`: `golpe = min(amount, golpeMax(hp))`; `tirado = cortaPeloPiso(hpFase, golpe, amount >= fase.hp ?
  0 : pisoForma)`; `tirado <= 0` → the cold glow (`frioAte = now + 120`, tint `0x7a8290`) and return; else take `tirado`.
  The glow cleared in `update` once `now >= frioAte`.
- [ ] Step 4: the layered bar: `barFim` (red, under), `bar` (blue, over), `barBorda`; `atualizarBarra()` replaces every
  `this.bar.width = 160 * …hpTotal / maxHpTotal`: top = what is left of A+B+C, bottom = the eel's (or the fusion's) life.
- [ ] Step 5: `quemTeto` in `StageBoss` and `BossSerpente`; `janelaDoChefe` reads `b.quemTeto ?? b.destrocos?.quem`.
- [ ] Step 6: `npx tsc --noEmit -p .` clean.

### Task 3: The eel's final-stretch lock

**Files:** Modify `src/entities/serpente/enguia/vida.ts`, `luta.ts` (`cicloInteiro`), `motor.ts` (`EstadoEnguia`),
`BossSerpente.danoEnguia`; Test: `scripts/test-enguia-porte.mjs` (section `motor`).

- [ ] Step 1: in the `motor` section's "dano forte" run, pass `cicloInteiro: e.cicloInteiro` to `v.fere` and assert the
  5 % bite lands at t ≥ 42 s (the first cycle's return) while 22/13 may land earlier.
- [ ] Step 2: run → FAIL (the 5 % lands at 14.0 s).
- [ ] Step 3: `LutaEnguia.cicloInteiro = this.ciclo >= 2 || this.final`; `EstadoEnguia.cicloInteiro`; `VidaEnguia.fere`
  takes `cicloInteiro?: boolean` — when `false`, the floor is just above 5 % of max (never pulling a lower life back);
  `danoEnguia` passes it.
- [ ] Step 4: run the whole `test-enguia-porte` → `tudo ok`.

### Task 4: Proof in the game

- [ ] `scripts/_serpente/_trava-forma.mjs` (deterministic, form A then B, a strong hit every frame): the head never falls
  before the last skill ENDS, the life sits at 1 meanwhile, the pauses are skipped while locked.
- [ ] The pilot robot with the median and the strong hand: `node scripts/_rebalance/robo/piloto.mjs --chefe serpente
  --mao mediana` (and `forte`): each form's time near its act; the eel to the end.
- [ ] `test-serpente`, `test-serpente-hab`, `test-enguia`, `test-enguia-porte`, `test-teto-dano`, typecheck.
- [ ] Record in the spec (§7, what was done), the START, the 🧭 and the CONTEXTO.
