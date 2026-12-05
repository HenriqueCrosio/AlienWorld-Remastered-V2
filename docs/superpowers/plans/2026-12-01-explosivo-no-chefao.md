# O EXPLOSIVO NO CHEFÃO — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** the ship's explosive shot explodes on the boss too: the boss takes the explosion once per shot, ×0.5, through the damage ceiling's window; no shards; every other effect stays off the boss.

**Architecture:** `GameScene.bulletHitBoss` asks `CartasEmJogo.aoAcertarChefe` after the bullet's own damage; the cards draw the explosion (enemies in the radius take it whole, no shards) and return the boss's share, which the scene puts through `janela.tiro` and `boss.damage` in the shot's zone.

**Tech Stack:** TypeScript, Phaser 3.90; Playwright probes against `npm run dev`.

**Spec:** `docs/superpowers/specs/2026-12-01-explosivo-no-chefao-design.md`

## Global Constraints

- Only the SHIP's shot (`origem` null); only with `EFF_001`; the factor lives in `NUMEROS.explosivoNoChefe.fator` = 0.5.
- The boss takes it ONCE per shot, in the shot's zone, through the ceiling's window, never × the head's `vale`.
- No shards from a boss hit (`EFF_003`); no burn, shock, arc, combustion, overload or reactive hull on the boss.
- The explosion must show OVER the hit part of every boss — proven on screen, boss by boss.
- No commit (he asks). Code/comments in English.

---

### Task 1: The explosion on the boss

**Files:**
- Modify: `src/data/numerosCartas.ts` (`NUMEROS`)
- Modify: `src/systems/cartas/ExplosaoDoJogador.ts` (`explodir`: an option `noChefe`)
- Modify: `src/systems/CartasEmJogo.ts` (new `aoAcertarChefe`)
- Modify: `src/scenes/GameScene.ts` (`bulletHitBoss`)

- [ ] **Step 1:** `NUMEROS.explosivoNoChefe = { fator: 0.5 }`.
- [ ] **Step 2:** `explodir(fonte, x, y, angulo, exceto, opcoes: { noChefe?: boolean } = {})` — with `noChefe`, no shards.
- [ ] **Step 3:** `CartasEmJogo.aoAcertarChefe(x, y, angulo): number` — without `EFF_001`, 0; with it, `explodir('explosivo', x, y, deg(angulo), null, { noChefe: true })` and returns `NUMEROS.explosao.explosivo.dano × NUMEROS.explosivoNoChefe.fator`.
- [ ] **Step 4:** in `bulletHitBoss`, after the bullet's damage and only if the boss still lives and `origem` is null: `const e = this.cartas.aoAcertarChefe(onde.x, onde.y, atan2(rumo))`; `cabe = janela ? janela.tiro(e, now) : e`; the measures `explosão (chefão)` / `cortado pelo teto`; `boss.damage(cabe, zone)` → `killBoss`.
- [ ] **Step 5:** `npx tsc --noEmit`, exit 0.

### Task 2: The proof in the game

**Files:**
- Create: `scripts/_explosivo/_probe-explosivo-chefe.mjs`

- [ ] **Step 1:** the probe (the setup of `scripts/_teto/_probe-teto.mjs`: the Capitânia practice, the ship parked in line, the gun held), the boss's `damage` spied:
  1. hand `['EFF_001']`: hits of 1 and of 0.5 — as many explosions as shots (±1);
  2. hand `[]`: no 0.5;
  3. hand `['EFF_001', 'EFF_003', 'EFF_004']`: no shard born from a boss hit, the boss never takes the burn (only 1 and 0.5);
  4. the strong hand + `EFF_001`: no 3 s window above the cap (40.5);
  5. the Serpent (`serpenteA`): no more explosions than shots.
- [ ] **Step 2:** the layer — a photo of the explosion over each boss (Torre, Capitânia, Serpente, enguia, Guardião, Besta), looked at enlarged; where it hides, raise only the boss-born explosion's depth and prove the rest of the screen unchanged.
- [ ] **Step 3:** nothing else moved: `test-teto-dano`, `scripts/_teto/_probe-teto.mjs --chefe capitania1`, `test-cartas-saidas-jogo`, `probe-cartas-novas`, `test-serpente`, the typecheck.
- [ ] **Step 4:** the docs (START, 🧭, CONTEXTO). No commit.
