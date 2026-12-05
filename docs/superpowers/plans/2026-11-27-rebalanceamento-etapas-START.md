# START — O REBALANCEAMENTO, A ORDEM NOVA (27/11)

> **05/12 — O REBALANCEAMENTO FECHOU** (a etapa 5, a passada geral dele, aprovada, commitada e empurrada: `7ffcceae`).
> Este START fica como registro; a próxima sessão começa pelo 🧭 do `docs/HANDOFF.md`.
>
> A frase de arranque de 30/11 (registro): **"Leia o `docs/CONTEXTO-REBALANCEAMENTO.md`, o 🧭 do `docs/HANDOFF.md` e este START. Em 30/11
> o rumo do chefão fechou: o caminho A, a aranha na arena do golfinho e os consertos da passada de 30/11 foram aprovados
> jogando, commitados e empurrados. Agora seguimos a etapa 4: o que ficou da passada de 29/11 e os números das cartas."**
>
> **A SESSÃO DE 01/12 COMEÇOU AQUI (fim de 30/11): a etapa 4 — o que ficou da passada de 29/11** (§ "A PASSADA DE 29/11 —
> TUDO JUNTO": a letra B virou o caminho A; **A** o draft na campanha — as 9 mesas, a mesa que lê a mão, ☆☆☆ → ♦, a
> rerrolagem com estrelas e o preço dela; **C** a bomba; **D** a lista de 28/11; **E** o ♦). Perguntar se ele já sentiu
> essas coisas nas partidas de 30/11 (ele jogou a F3 inteira) ou se quer uma passada pela campanha sem atalho. Ouvir letra
> por letra, registrar na própria seção, só então propor — uma pergunta de cada vez. Depois, na ordem: **os números** (o
> Drone, o 1,2 s do Elétrico, o fogo mais fraco que o elétrico na nuvem — medidos no sandbox, `?sandbox`, painel M), **os
> efeitos contra o chefão, reduzidos** (a decisão dele de 21/11 nunca feita: uma mão sem carta de arma leva ~4 min na
> Serpente), **a folha do símbolo da vida** (♦ / coração / nave), e a etapa 5 (a passada geral dele pelas fases).
>
> Substitui o `plans/2026-11-27-rebalanceamento-frente1-START.md` (as frentes 1–5 de 21/11 e os "alvos"), que fica como
> registro. A análise das cartas de 21/11 e as decisões dele daquele dia continuam em
> `plans/2026-11-21-rebalanceamento-START.md` (§1, §2). A folha-base de 26/11 (`folhas/2026-11-26/medicao/`) é a medida
> do "ANTES"; os golpes por minuto dela deixam de valer quando a hitbox mudar.

## ⚠️ Antes de propor qualquer coisa (a lição de 27/11)

Ler o histórico INTEIRO do tema: o documento de origem dele (cartas: `sistema_de_cartas_skills_shoot_em_up_v2.md` na
raiz; o jogo: `docs/GDD.md`), as specs, os STARTs, as memórias, e o código de hoje. Análise ou plano escrito por mim não
é decisão dele; número sem medida é marcado como meu. As conversas antigas estão nas transcrições
(`~/.claude/projects/C--Users-Henrique-Documents-Projetos-folder-AlienWorld-resmater/*.jsonl`; a de 21/11 é a
`9b2bd212…`). Memória `ler-historico-antes-de-propor`.

## A ordem (dele, 27/11)

| # | Etapa | Estado |
|---|---|---|
| 0 | Registrar a ordem (este START, o 🧭) | ✅ 27/11 |
| 1 | **As cartas:** a raridade, mudar ou tirar | ✅ 27/11, testado e commitado (§1) |
| 2 | **As hitboxes:** a da NAVE primeiro (*"às vezes relam e não tomam dano, ou não relam e tomam dano"*), depois inimigos, destroços, peças das fases | ✅ 27/11, **aprovado jogando** (*"Ficou bom assim"*) e commitado — a colisão pelo DESENHO fora das lutas, 2 px de perdão; os chefões como estão, menos a Torre (plano `plans/2026-11-27-hitbox-pelo-desenho.md`) |
| 3 | **Popular as fases:** mais inimigos e mais vida para os inimigos comuns | ✅ 28/11 — o ENXAME de drones em nuvem, aprovado jogando; a escada de vida; commitado e empurrado (§3) |
| 4 | **O draft e os números das cartas:** mesas por fase, a rerrolagem, a quantidade; o número do Drone, do Elétrico, o peso das cadeias | ✅ **FECHOU 01/12**, aprovada jogando, `67002a5b`. Registro: 28/11 o CATÁLOGO ENXUTO feito (24 → 20); 29/11 ele pulou a passada (*"depois eu verifico tudo junto"*) e decidiu o DRAFT: a mesa que lê a mão (×3 na continuação), as 9 mesas (+ o meio da F3 e da F4), a rerrolagem paga com ESTRELAS (o estoque; o 1-UP não muda; ☆☆☆ → ♦ na HUD, ★ N só na mesa) — spec `specs/2026-11-29-draft-mesas-rerrolagem-design.md`; ✅ **IMPLEMENTADO 29/11** (§ "O DRAFT"), commitado 29/11; 01/12 as letras C, D, E, os números, o Explosivo no chefão, o coração, a moldura de evolução e as fases populadas |
| 4b | **O rumo do chefão** (decisão dele, 28/11): o teto de dano por segundo, cada ato acontece, a vida com a mão real | ✅ **FECHOU 30/11** — 29/11 o TETO; 30/11 o CAMINHO A (a trava da cabeça que cai na Serpente, a enguia com o 1º ciclo inteiro e barra própria, a vida pela mão REAL: Serpente 700/400/100 + enguia 400, Guardião 1.000, Besta 240; Torre e Capitânia ficam), a vida dos elites, a ARANHA na arena do golfinho e o Incendiário no gás ×2; a passada de 30/11 aprovada jogando (A a F); **commitado e empurrado** (`5ee7d0e4`) |
| 5 | **A passada geral dele pelas fases** (a vida dos chefões só se precisar) | ✅ **FECHOU 05/12** — quatro rodadas (04–05/12), aprovadas jogando, commitadas e empurradas (`7ffcceae`); START `plans/2026-12-04-etapa5-passada-START.md`, spec `specs/2026-12-04-passada-etapa5-design.md`. A vida dos chefões: *"Está resolvido"* (as decisões de 01/12); o hitstop e os véus pretos ficam como estão |

Depois: o commit do rebalanceamento → a calibragem do visual → o playtest de todas as fases → o placar → o deploy.
**05/12: o rebalanceamento fechou.** ⏭️ O commit do rebalanceamento (cada etapa já está commitada; o `feat/cartas-preview`
está 330 commits à frente do `main` — perguntar a ele o que falta); a calibragem foi absorvida em 01/12; depois o playtest.
A hitbox antes de popular as fases foi recomendação minha (com mais inimigos e a colisão errada, não se sabe se a fase
está difícil pelos inimigos ou pela caixa); ele respondeu "ok" à lista.

## 1. As cartas — feito em 27/11 (commitado)

**As decisões dele:**
- **A raridade por IMPORTÂNCIA** (o §8 do documento dele: comum = melhoria básica, incomum = muda o comportamento do
  tiro, rara = forte ou combina, épica = transforma a build). *"Não quero que seja tão difícil assim tirar uma épica, a
  épica mostra a importância da carta. Não é um item colecionável"*. A troca de raridade já tinha sido combinada em
  21/11 (o plano de ataque, *"Perfeito"*) e deixada para agora.
- **O Casco:** *"com 3 ou 2 regens fica justo"* → o teto de 3 por fase.
- **O Drone: incomum** e ganha cadência (o número na etapa 4). Muda a decisão de 21/11 ("outro papel").
- **Mudar:** as duas saídas da análise de 21/11, *"Sim"*.

**O que entrou no código:**

| | O quê | Onde |
|---|---|---|
| Raridade | comum: Duplo, Cadência, Propulsores, Bomba Extra, Míssil, Flare · incomum: Triplo, Perfurante, Explosivo, Incendiário, Elétrico, Recarga, Casco, Vida Extra, Drone · rara: Explosão Maior, Fragmentado, Arco, Casco Reativo, Dash · **épica: Tiro Pesado** (a sem requisito), Combustão, Em Cadeia, Sobrecarga = 6·9·5·4 | `src/data/catalogoCartas.ts` |
| O Casco | absorve no máx. **3 golpes por fase** (`NUMEROS.casco.porFase`); a HUD mostra `CASCO 3/2/1`; a ficha "até 3 por fase" | `CartasEmJogo.ts`, `GameScene.ts` (HUD), `numerosCartas.ts` |
| TIRO MÚLTIPLO | o Triplo **exige o Duplo** (`requer`); Duplo + Triplo = 3 tiros; o `excluiSe` do Duplo saiu (contradizia) | `catalogoCartas.ts` |
| O Elétrico | depois da trava, o mesmo inimigo fica **1,2 s imune** (`NUMEROS.eletrico.imuneMs`), nem tiro nem arco; o arco pula o imune | `cartas/Eletrico.ts`, `EnemySystem.ts` (zera no nascimento) |
| A mão forte de dev | ganhou o Duplo (a arma é a mesma) | `src/dev/maos.ts` |

**A simulação do draft** (`sim-draft.mts`, 50.000 campanhas): veem ≥ 1 épica 74,8% (ao acaso) / 65,3% (a mais forte) —
antes 55%; o Triplo na mão no fim cai de 36% / 77% para 8% / 42%; o Núcleo de quem escolhe a mais forte, ×4,56 → ×3,45.
⚠️ A métrica "Triplo por cima do Duplo (pick gasto)" da simulação não vale mais: ela conta como desperdício o caminho
certo (Duplo → Triplo).

**Os testes:** `test-catalogo-cartas`, `test-numeros-cartas`, `test-sandbox-arvore`, `test-cartas-regras`,
`test-dev-atalhos`, o typecheck; em jogo, os novos `test-casco-teto-jogo` e `test-cartas-saidas-jogo`, e
`probe-cartas-novas` e `probe-cartas` — todos passando em 27/11.

**Fica para depois:** o número do Drone (a cadência), a medida do 1,2 s do Elétrico, o peso das cadeias (etapa 4); o
Elétrico nos ELITES — (a) só interrompe o tiro, ou (b) desfaz o escudo da Sentinela, a ideia de 05/10 — na passada dele.

## 2. As hitboxes — FEITO e APROVADO em 27/11 (commitado; o registro inteiro no plano `plans/2026-11-27-hitbox-pelo-desenho.md`)

**O que entrou:** `src/systems/colisao/` (a máscara pura + a parte do Phaser) e `GameScene.colisoesPeloDesenho`: fora das
lutas, a nave colide pelo CASCO (sem o fogo do motor, 2 px de perdão — ele jogou `?perdao=2`: *"Achei justo, está bem mais
preciso"*) contra o DESENHO dos inimigos, dos tiros, dos destroços (com a rotação) e do terreno; a borda da F4 e a caverna
mordem o casco em faixas (`cascoMorde`). **Durante uma luta de chefão ou do golfinho (`emLuta`), tudo como antes** (ele:
*"manter os chefões como estão… aplicar apenas onde a dificuldade vai ser de destreza"*) — **menos a TORRE (F1)**, que ele
pediu com os 2 px depois de jogar: o círculo do cometa foi para cima da bola (estava 3,8 px atrás) e fere o casco. Testes `test-mascara-pixel`,
`test-colisao-desenho-jogo`, `test-colisao-cenario-jogo`, `test-casco-morde-jogo`. ⚠️ `test-guardiao-lava-jogo` falha em
(60, 60) — JÁ falhava no código do commit `b16b2d34` (conferido com `git stash`), não é desta etapa.

### O registro de antes

**O que se sabe (lido no código e nos docs em 27/11):**
- **A nave: 21×9, fixa e centrada** (`GameScene.HITBOX_NAVE`, `setSize` no `create`). Nasceu em 27/09 como *"a do jato,
  com que F1/F2 foram validadas"*, fixa de propósito para a arte não mudar a dificuldade. As naves foram redesenhadas
  depois (23–25/10: menores, a Terminus, a X-Aelo, as pinturas) e ninguém conferiu a caixa contra o desenho novo. A
  queixa dele de 27/11 é o primeiro registro do problema. O GDD §3 previa *"hitbox mais generosa"* no flap — não existe
  no código.
- **Os inimigos:** 60% × 55% do quadro (`EnemySystem.ts`, no `spawn`). O batedor fino tem "avaliar a hitbox" anotado em
  19/10 e 15/11, nunca feito.
- **Os destroços/asteroides:** 70% × 70% (`DebrisSystem.ts`); as peças do terreno: 60% da largura × a altura inteira
  (`TerrainSystem.ts`); a caixa do Arcade NÃO gira (os asteroides giram até ±40°/s).
- **Os chefões** já acertam pelo desenho (a Besta pela máscara) ou por círculo (a cabeça da Serpente, 16,5 px).

**O caminho proposto:** a nave primeiro — cada nave e pintura de hoje com a caixa 21×9 desenhada por cima, ampliada, numa
folha; onde a caixa sobra (encosta e não toma dano) ou falta (toma sem encostar) → a correção dele.

## 3. Popular as fases (o que já está decidido)

- **28/11 — O ENXAME É DE DRONES (substitui o "enxame de batedores" de 21/11).** Com a folha dos inimigos na frente
  (`folhas/2026-11-28/inimigos/folha.html`), ele: *"como o poder de fogo vai aumentar por causa das cartas (mesmo com o
  aumento gradual da vida dos inimigos), quero que o drone aumente a quantidade. Quero que ele tome boa parte da tela, um
  verdadeiro enxame deles… o jogador precisará 'abrir caminho' entre eles. Já que os drones não atiram e só causam dano
  quando relam na nave, vai ser divertido. Vai ser um estilo hack and slash"*. (A folha mostrou que o batedor não existe
  na F2 desde 20/11.)
  As respostas dele (28/11): **F2, F3 e F4** (a F1 do flap fica como está); o enxame **TROCA algumas ondas de drone** de
  hoje (a duração e o ritmo da fase ficam; os picos enchem). **A F4 com menos** (ele: *"a F4 pode ter menos um
  pouco"* — lá o corredor já cobra a posição). Os batedores ficam como estão. O caminho: uma formação NOVA
  (hoje toda onda é uma fila numa altura só) → três formas em GIF jogando (cortina, nuvem, filas paralelas), ele escolhe
  → medir o desempenho com muitos drones → espalhar pelas fases → a escada de vida.
  **As três formas gravadas (28/11):** `folhas/2026-11-28/enxame/folha.html` (o GIF por `scripts/_enxame/_gif-enxame.mjs`,
  só no script, nada no `src`): cortina 21, nuvem 22, filas 25 drones; com a mão mediana, 0–1 encostou na nave.
  **A ESCOLHA DELE (28/11): a NUVEM** (*"a nuvem fica mais parecida com o padrão que temos hoje"*; perguntado, confirmou
  que é a escolha, não "muda pouco"): drones espalhados pela altura ao longo de ~2 s, nunca a < 18 px um do outro,
  densidade irregular.
  **O custo (28/11):** com muitos drones atingidos a colisão pelo desenho custava ~6 ms/quadro — a cópia furada relida
  longe da nave; consertado com o ok dele (o registro no plano da hitbox), ~0,03 ms com 66 drones.
  **Onde (28/11, a regra dele: *"o enxame maior em partes da fase que não fiquem sobrecarregados de outros inimigos,
  mesmo que tenhamos que aumentar o tempo das fases"*):** a ocupação medida fase a fase (`scripts/_enxame/_ocupacao-fases.mjs`:
  o pico hoje é de 11 inimigos na tela na F2, 9 na F3, 8 na F4, com a mão mediana) e a folha
  `folhas/2026-11-28/enxame/distribuicao.html` com os trechos que o roteiro guarda de propósito. A proposta MINHA: F2 t21
  e F3 t5 e F4 t5 → nuvem média (~12); F2 e F3 ganham um trecho NOVO de +8 s com a nuvem grande (~22) — F2 em t76 (depois
  da sentinela e da mesa), F3 em t72 (depois do respiro pós-aranha) — e a onda de 8 drones do pico de cada uma sai; os
  chefões 97 → 105. Ele: *"Boa, pode seguir"*.
  **FEITO no código (28/11, commitado):** o evento `enxame` (`StageDirector`; a nuvem em `src/systems/enxame.ts`; os
  nascimentos no `GameScene.spawnWaves`, na borda direita, na altura exata), o roteiro da F2/F3/F4 como acima (a F3
  grande nasce até y 168, acima do casco; a F4 em y 64–152, a faixa que o corredor de 126 sempre deixa aberta). Medido
  no jogo (`ocupacao-depois.json`): os picos de drones na tela 10/17 (F2), 9/16 (F3), 10 (F4); as fases rodam até o
  chefão. Testes: `test-enxame` (novo, puro), `test-sonda-ondas` (os tempos novos), `test-cartas-saidas-jogo`,
  `test-destrocos-vaga-jogo`, `test-dev-atalhos` — passando. ⚠️ `test-pausa-jogo` OSCILA desde antes (o sorteio sem
  semente: duas corridas sem pausa já saem diferentes; no código de antes falhou "o menu recupera o teclado"; com o novo
  passou numa rodada e falhou na outra) — não é desta etapa. ⏳ ele jogar (menu dev: V = F2, M = F3, L = F4; 8 = a mão).
  **A F2 mais cheia (28/11, ele: *"Na F2, pode popular mais com os drones, no intervalo dos 21s até os 76, existem gaps
  que suportam a nuvem média a grande tranquilo… se quiser, até antes dos 20s"*):** t5 e t37 viraram nuvem média (no
  lugar das ondas de 4 e de 6), e uma nuvem grande NOVA em t44 (o vão mais vazio: 43–47); a F2 não tem mais nenhuma
  onda de drone, só nuvens (5, 21, 37 médias; 44, 76 grandes). Ficaram intocadas as apresentações SOZINHAS (o minerador
  13–19, a mina sensora 28–36, a sentinela 63–76) e o cargueiro (52–63). Medido: picos de 9/10/8 drones nas médias e
  19/19 nas grandes; o pico da fase, 20 na tela (era 11). ⚠️ Visto na medida: a sentinela de t64 ainda está viva quando
  a nuvem de t76 chega, se o jogador não a matar — para ele olhar jogando.
  **APROVADO JOGANDO (28/11):** *"Agora sim, percebi que as fases precisavam desse preenchimento. Ele traz satisfação
  em explodir os inimigos"*. (Sem commit ainda.)

  **As cadeias pulam na nuvem? (28/11, ele: *"Mas no espaço das nuvens atuais, os efeitos conseguem pular?"*)** A
  minha 1ª resposta, pela distância com a nuvem PARADA (`scripts/_enxame/_vizinhos-nuvem.mjs`), disse que quase não —
  e estava ERRADA: no jogo a cadeia anda no tempo (o incendiado queima, anda e explode ao lado de outros). O GIF lado a
  lado (`_gif-cadeia-nuvens.mjs`, `folhas/2026-11-28/enxame/cadeia-fogo.gif` e `cadeia-eletrico.gif`, ~23 MB, fora do
  git) com a nuvem de hoje × uma de CACHOS (3–4 colados): a de hoje abateu mais (fogo 28 × 22 de 44; elétrica 29 × 21)
  — os cachos deixam faixas vazias e o da frente protege os de trás. A nuvem ficou como estava.
  **AS NUVENS MAIS CHEIAS E EM SEQUÊNCIA (28/11, ele, depois do GIF de duas nuvens seguidas: *"deixar esses enxames
  seguidos, como se fossem nuvens mesmo de drones. Mas popular mais essas nuvens, assim eles ficam mais juntos e o
  efeito melhora ainda mais. Quero que faça isso na F3 também, aumente os momentos de enxames, popule, mesmo que
  extenda mais o tempo de cada fase"*):** a média 12 → 16 em 1,5 s, a grande 22 → 30 em 2 s (27 na faixa do casco), a
  mesma distância mínima de 18 px (sempre nascem todos, 500/500). F2: o trecho de t76 virou uma SEQUÊNCIA de três
  grandes (76, 79,5, 83; 1,5 s entre elas), +5 s, a Capitânia 105 → 110; a grande de t44 ficou UMA (uma sequência ali
  empurraria a sentinela sozinha para cima da mesa do meio, fixa em 70 — `CartasEmJogo.MESA_NO_TEMPO`). F3: a fila de
  7 drones de t35 virou nuvem média (medido: 1–2 inimigos na tela de 27 a 38), t72 virou a sequência de três (72, 75,5,
  79), +5 s, a Serpente 105 → 110. Medido em jogo (`_ocupacao-fases.mjs` → `ocupacao-sequencias.json`): a sequência
  ocupa 77–90 na F2 (até 40 drones, nenhum outro inimigo) e 73–86 na F3 (até 36, 1 outro); o passo do quadro ~2–3 ms
  como antes; com a mão de fogo 67 de 90 abatidos e nenhum encostou na nave parada; com a nave SEM cartas, 16 de 90
  encostaram (o robô não desvia — para ele olhar jogando). A F4 não mudou. (Sem commit ainda.)
  **Para depois de popular (ele, 28/11):** *"pensar sobre quando o jogador vai conseguir ter a combustao, arco etc."*
  — QUANDO as cartas da cadeia chegam na campanha (o draft, etapa 4).

  **A ESCADA DE VIDA (28/11, etapa 3, 2ª parte).** Lido antes: a decisão de 21/11 (*"Acho interessante que os inimigos
  ganhem vida ao longo da campanha"*), o "gradual" de 28/11, a pendência de 21/11 sobre o que o chefão solta, o §20 do
  documento dele (a build cresce fase a fase) e o código (drone, batedor, kamikaze e sonda com 2 da F1 à F4; canhoneira
  6, água-viva 10, cargueiro 24; elites com a vida da frente B). O ponto mostrado a ele: a cadeia só anda se o golpe
  MATA (Combustão e Sobrecarga dão 2; com o drone em 3, a elétrica para no 1º vizinho). As respostas dele às opções
  (todas propostas minhas): **o drone fica 2 sempre**; **o batedor e a sonda sobem 2 · 3 · 4 · 5** (F1 a F4); **o
  kamikaze fica 2 sempre** (ele: *"Só os kamikazes que eu acho que têm que manter em todas, pq eles são apelões"* — o
  que a Capitânia solta fica igual por consequência; o Núcleo não solta drones no código de hoje); **os pesados e os
  elites ficam** (a passada dele decide). No código: `src/data/vidaInimigos.ts` (`VIDA_POR_FASE`, `vidaNaFase`), lido no
  `EnemySystem.spawn` (a `hp` e a `hpMax`). Testes: `test-vida-inimigos` (novo, puro); em jogo
  `scripts/_enxame/_probe-vida.mjs` (F1–F4: batedor/sonda 2/3/4/5, o resto igual), `test-cartas-saidas-jogo`,
  `test-destrocos-vaga-jogo`, `test-colisao-furo-jogo` e o typecheck passando. ⏳ ele jogar. (Sem commit ainda.)

- Os inimigos ganham vida ao longo da campanha (21/11); os batedores em **enxames que tomam a altura da tela**, da F2 em
  diante, para o jogador abrir a passagem atirando (21/11); *"desde o começo eu acho que existem poucos inimigos"*.
- As leis: a fila colada é de propósito (a reação em cadeia); pressionar sem punir (vão > tiro); o comportamento global
  do inimigo fica, muda a dose; o elite no fluxo; a F3 só com a lula.
- Em aberto: o que o chefão solta (os kamikazes da Capitânia, os drones do Núcleo) sobe de vida junto ou não.

## 4. O draft e os números (o que já está decidido)

- **28/11 — o enxame dá sentido às cadeias** (ele, depois de jogar a F2 com as nuvens: *"Isso traz sentido também às
  cartas de combustão, eletricidade. Que fazem o efeito em cadeia parecer mais recompensador"*). A Combustão, o Em
  Cadeia, o Arco e a Sobrecarga só rendem com inimigos próximos; com as ondas de antes a cadeia quase não tinha em quem
  pular (o mesmo motivo da fila colada, 17/10). ⚠️ Ao calibrar essas cartas, medir NO ENXAME (a nuvem do jogo), não
  num alvo só nem numa fila — o valor delas mudou com a etapa 3.

- Mais mesas por campanha e a **rerrolagem** (21/11). O seu documento: 6–10 cartas por campanha (hoje no máx. 7 na
  humana, 8 na alien).
- Os efeitos contam contra chefão, **reduzidos** (21/11). As cadeias com peso maior para a continuação (a análise de
  21/11, ×3 por exemplo).
- A regra registrada: *"Número de carta: medir no sandbox antes de opinar"* (`?sandbox`, painel M).
- Os anotados: a recarga do Míssil (8 s / 5 s, o ×2 pode virar 2 cargas); a espera do Dash segura o Dash + Casco.

## Anotado depois da passada geral dele (28/11)

- As populações: *"são muito necessárias… foi um verdadeiro hack'n slash saudável"*; *"poderiam ser mais populosos em
  algumas partes ainda"* — a passada dele aponta onde.
- ✅ **30/11 CONSERTADO (sem commit):** a placa era o LÁBIO do rombo (`serpente-rombo-labio.png`), na camada 35 (acima
  dela, 30, e da nave, 1) nas formas, e pintado DENTRO da lona `cima` (36) na enguia. O lábio é o casco: desceu para
  baixo da nave (`HAB.profundidade.labio` = 0,97), e o que é DELA e passava atrás dele é RECORTADO pela forma dele (stencil
  invertido, `BossSerpente.cortarPeloLabio`; a lona das habilidades ganhou a tela do que cai sobre o lábio; a enguia, a
  lona `lonaLabio`). Provado: com a nave longe, 0 pixel diferente em 8 fotos (`scripts/_serpente/_labio-camada.mjs`,
  antes × depois; o controle sem o recorte muda ~2.100 pixels); a enguia composta = a maquete em 40/40
  (`test-enguia-porte`); no jogo a nave aparece por cima da placa nas duas lutas (`_labio-enguia.mjs`). Muda de
  propósito: o que não é dela (os tiros, os inimigos, os destroços, as explosões) passa POR CIMA da placa, como a nave.
  ~~A luta da Serpente + enguia (F3): uma placa do casco logo à frente do rombo está numa camada À FRENTE da nave — ele
  "entra dentro" da placa (o print dele de 28/11).~~
- 🔎 **Achado de 30/11:** no TREINO (`B`/`C`/`N`/`K`, `?fase=`, `?serpente=`), o relógio pula para 1 s antes do chefão e a
  mesa do meio da fase (`MESA_NO_TEMPO`) ABRE NA HORA — a luta de treino começa com uma carta a mais. As sondas já a
  fechavam à mão. ✅ **01/12, resolvido para quem joga pelo DRAFT DE DEV** (§ abaixo): a mesa do meio está entre as do
  draft e não abre mais; com os robôs (e o `?serpente=`) segue como era.
- 🔺 Os DRONES podem ficar ainda mais numerosos (ele, 28/11): *"o aumento de população de drones pode aumentar mesmo,
  pois se eles não têm aumento de vida, a ideia é fazer com que o jogador sinta o poder de hack'n slash na pele"*.

## O RUMO DO CHEFÃO — decisão dele (28/11: *"concordo com o rumo"*)

A pergunta dele: *"Será que somente a vida nos bosses já tira essa minha impressão?"* — quer o jogador com recursos
para os enxames, elites e inimigos, sem que os chefões *"que deram tanto trabalho"* morram ridiculamente fácil.

**Os fatos (28/11, do código e da folha-base de 26/11):**
- O teto de cartas: **7 na humana, 8 na alien** — uma por mesa (o meio da F1, a Torre, o meio da F2, a Capitânia, a
  aranha, a Serpente, o golfinho). Chega-se à Torre com 1, à Capitânia com 3, à Serpente com 5, ao Núcleo com 7. A
  mão FORTE de dev (12) não existe no jogo; a MEDIANA (7) é a mão do fim da F4.
- Contra o chefão só a ARMA conta (`montarArma`: tiro múltiplo × Cadência 1,15ⁿ × Pesado 2) mais o míssil, o flare,
  o drone e a bomba; os efeitos (Incendiário, Explosivo, Elétrico, as cadeias) não chegam ao chefão
  (`GameScene` → `aoAcertarChefe`). A conta minha: mediana ≈ 2,6× o tiro base, forte ≈ 9× — os robôs batem
  (Capitânia 40 s → 15 s → 4 s).
- Só a vida não fecha (conta minha): para a forte durar 12 s na Capitânia a vida ×3, e a mediana vai a 45 s e a sem
  cartas a ~2 min.

**O rumo, na ordem:**
1. O **draft** (a etapa 4) primeiro: as mesas, a rerrolagem, as cartas → a **mão real de cada chefão** (1·3·5·7).
2. Um **teto de dano por segundo** em cada chefão (o de Enter the Gungeon): invisível, as cartas iguais nas fases;
   quem tem pouco dano nem chega perto, quem tem muito vence por ficar vivo e se posicionar.
3. **Cada ato do chefão acontece**: a Torre e a Capitânia travam no limiar até o ato mostrar o padrão (o Guardião já
   tem a trava por degrau, a Serpente o teto por golpe).
4. Só então a **vida** de cada chefão, com a mão real dele, medida pelos robôs.
5. Ele joga tudo.

O princípio: os EFEITOS são o poder contra a multidão (o hack'n slash das fases); a ARMA é o que chega ao chefão, e o
teto a segura. A decisão de 21/11 (os efeitos contam contra o chefão, reduzidos) entra sem medo, sob o teto.

## O CATÁLOGO ENXUTO — feito em 28/11 (etapa 4, 1ª parte; commitado `a6b28dbd`)

**A pergunta dele:** *"de forma critica, quais cartas são fora do padrao da industria e poderiam ser substituidas"*. A
crítica (minha, 28/11): 24 cartas para 7 escolhas, várias de "+X%" que não se sentem, e árvores de 3 andares que não
fecham. **A decisão dele:** *"Perfeito, pode fazer direto. Isso é exatamente o rebalanceamento que o jogo precisava,
sair do meio do caminho e aproximar a alguma mecanica que já deu certo"*; e o míssil também: *"Até o missel eu acho um
pouco fora de contexto… já temos a bomba desde o começo, o missel é algo que soma pouco"*.

**O que entrou (24 → 20 cartas, 3·9·5·3):**

| | O quê |
|---|---|
| Saíram | o MÍSSIL (WPN_009), o FLARE (EFF_010), os PROPULSORES (MOV_001) — com o código (`Lancadores.ts` apagado, o jato azul), as ações `flare`/`missil` dos controles (F, Q/V, os botões; o menu de config mostra TIRO · BOMBA · DASH; um mapa salvo antigo continua valendo) e a HUD |
| Entrou em outra | o EM CADEIA (EFF_007) dentro da COMBUSTÃO: a explosão do queimado incendeia quem pega (`ExplosaoDoJogador`); a do Explosivo não incendeia mais |
| Nível II | TIRO DUPLO II (era o Triplo), EXPLOSIVO II (a Explosão Maior), CASCO II (a Recarga) — o campo `nivel` no catálogo, o nome com "II"; os ids e os ícones são os mesmos |
| Árvores de 2 andares | a SOBRECARGA exige só o Elétrico (o Arco OU a Sobrecarga em cima); nenhuma carta passa de 2 andares (o teste confere) |
| Número | a CADÊNCIA +30%, no máx. 2 (era +15%, máx. 3) |
| Dev | a mão mediana troca os Propulsores pelo Explosivo; a forte fica com Cadência ×2 (11 cartas) |

**As medidas:**
- A simulação do draft (`sim-draft.mts`, agora com `CATALOGO=`/`CADENCIA=` para comparar), ao acaso: chega ao topo de
  uma árvore em 45% das campanhas (era 33%); a Sobrecarga 6,9% (era 1,1%), a Combustão 8,7% (era 6,9%), o Arco 14%
  (era 12%). ⚠️ As cartas de topo ainda são raras: o gargalo agora é o DRAFT (7 mesas de 3, a épica com peso 4) — as
  mais mesas e a rerrolagem de 21/11 são a próxima parte.
- ⚠️ O dano no chefão SUBIU com a Cadência nova: o "escolhe a mais forte" chega ao Núcleo com ×5,1 na mediana (era
  ×3,5), o máximo ×10,1 (era ×9,1). Esperado: quem segura é o TETO DE DANO POR SEGUNDO do rumo do chefão.
- A Combustão na nuvem (`_gif-cadeia-nuvens.mjs`, a sequência de 3×30, 14 s): com a árvore de fogo, 54–58 abatidos;
  sem a Combustão, 46; o elétrico (Elétrico, Arco, Sobrecarga), 68. Com o Em Cadeia de antes eram 67 (a Cadência
  velha) — o fogo ficou mais fraco que o elétrico; o número (a chance do Incendiário, o raio) se mede no sandbox.

**Os testes:** `test-catalogo-cartas`, `test-numeros-cartas`, `test-sandbox-arvore`, `test-controles`, `test-mapas`,
`test-preferencias`, `test-dev-atalhos`, `test-pausa`, o typecheck; em jogo `test-cartas-saidas-jogo`,
`test-casco-teto-jogo`, `probe-arquivo`, `probe-sandbox`, `probe-teclas`, `probe-cartas-novas` — passando em 28/11.
⚠️ `test-pausa-jogo` falha em "the menu has its keyboard back" — falhava igual ANTES da mudança (conferido com as
edições guardadas), não é dela. As fotos: `scripts/_cartas/_probe-telas.mjs` (o menu de controles, o Arquivo, a mesa
com os níveis II).

## O DRAFT — decidido e implementado em 29/11 (etapa 4, 2ª parte; commitado 29/11)

**O caminho (29/11):** ele pulou a passada (*"vamo seguir para as mesas e rerrolagem, depois eu verifico tudo junto"*)
e pediu o mesmo raciocínio da crítica do catálogo (*"seja um desenvolvedor e game design senior"*). A crítica (minha,
aprovada): a minha frase de 28/11 (*"o gargalo é o draft"*) era de um robô AO ACASO — quem monta build já chegava ao topo
de uma árvore em 88%; o raro é a ÉPICA do topo e ir atrás de uma carta; o sorteio não sabia o que se monta (o §15 do
documento dele pedia isso nos minichefes). **As decisões dele:**
- **A mesa que lê a mão** (×3 na carta cuja árvore ele tem o pé) e **as 9 mesas** (+ o meio da F3 e da F4) — *"Sim,
  seguem como propôs"*.
- **A rerrolagem paga com ESTRELAS** — a ideia dele (*"a estrela pode ser a moeda de troca para o rerroll"*), a opção A:
  cada estrela pega vai a um ESTOQUE da campanha e paga 1 rerrolagem; o 1-UP continua contando as 3 PEGAS NA FASE
  (gastar nunca o desfaz). O drop do portador fica.
- **As vidas** (a pergunta dele: *"o cap de vidas ainda é três?"*) — desvendado: 3 por fase + Vida Extra + 1-UP, máx. 5
  na entrada, sem teto no código, a repetição sem limite; nada muda (o GDD §8 corrigido).
- **A leitura visual** (*"o jogador tem em estoque 4 estrelas, mas na fase atual pegou apenas duas, ele vai achar que…
  tem direito ao up"*): um significado, uma forma, e cada conta só onde é usada — ☆☆☆ → ♦ na HUD (casas que montam uma
  vida), `[R] REROLAR ★ N` só na mesa, e a linha do ensino uma vez.

**O que entrou** (o registro inteiro na §6½ da spec): `src/draft.ts`, `src/estoqueEstrelas.ts`,
`NUMEROS.draft.continuacao`, `MESA_NO_TEMPO` F3 50 / F4 88 (os vãos medidos em 28/11), a rerrolagem nas duas portas da
mesa (o meio da fase, a cutscene e o reset da alien), a `CartasScene` (R / botão Y), a HUD (`pecas.ts`), `?estrelas=N`
(dev). A simulação do repo usa o sorteio do jogo. Folha `folhas/2026-11-29/draft/folha.html`.

**Os testes (29/11):** `test-draft`, `test-estoque-estrelas` (novos), `scripts/_draft/_probe-rerrolagem.mjs` (em jogo,
21 conferências), `test-cartas-regras`, `test-catalogo-cartas`, `test-numeros-cartas` (diz TUDO OK; o código de saída
127 vem de antes, igual no HEAD), `test-sandbox-arvore`, `test-dev-atalhos`, `test-controles`, `test-mapas`,
`test-preferencias`, `test-pausa`, `test-vida-inimigos`, `test-enxame`, `test-sonda-ondas`, `test-mascara-pixel`,
`test-texto-encaixe`, o typecheck; em jogo `test-cartas-saidas-jogo`, `test-casco-teto-jogo`, `probe-teclas`,
`probe-cartas-novas`, `probe-sandbox`, `probe-arquivo`, `test-colisao-furo-jogo`, `probe-mesa-texto` (a contagem
passou a seguir o catálogo de hoje). ⚠️ `test-pausa-jogo`: só a falha antiga do sorteio sem semente; as partes da mesa
passam.

**Para ele olhar jogando:** a HUD ☆☆☆ → ♦ (lê como "3 = uma vida"?); a mesa com estrelas (o R, o número que cai, o
ensino na 1ª); as mesas novas da F3 (t50, antes da aranha) e da F4 (t88); as épicas do topo aparecendo mais; se a
rerrolagem fica generosa demais (o preço pode ir a 2 estrelas). `?estrelas=5` põe 5 no estoque na entrada da fase.

## A passada de 28/11 (ele a pulou: *"depois eu verifico tudo junto"* — entrou na de 29/11 como a letra D)

Ele joga ANTES de qualquer mudança. Não editar `src` nem `.html` enquanto ele joga (o Vite recarrega). Subir o
`npm run dev` e entregar a lista abaixo; depois, ouvir e registrar o que ele disser aqui.

**Como chegar:** no menu de dev, `V` a F2, `M` a F3, `L` a F4; `B` a Torre, `C` a Capitânia, `N` a Serpente, `K` o
Núcleo; `8` escolhe a mão (nenhuma · mediana · forte · sandbox); `?sandbox` monta a árvore à mão (painel M).

**O que olhar:**
1. **A campanha de verdade** (do menu, sem atalho): as mesas oferecem as cartas novas? Os NÍVEIS II (Tiro Duplo II,
   Explosivo II, Casco II) se leem como evolução?
2. **O fogo no enxame** (sandbox: Incendiário + Combustão + Explosivo): o fogo corre pela nuvem? Na medida ele ficou
   mais fraco que o elétrico (54–58 contra 68 abatidos na sequência) — se parecer fraco, a chance do Incendiário ou o
   raio da Combustão.
3. **A árvore elétrica** (Elétrico → Arco OU Sobrecarga): a Sobrecarga sem o Arco vale a escolha?
4. **A Cadência +30%** se sente ao pegar?
5. **O menu de controles** (CONFIGURAÇÕES → CONTROLES): só TIRO · BOMBA · DASH; o F e o Q não fazem mais nada.
6. **Os chefões com a mão mediana**: ficaram mais fáceis com a Cadência nova (o esperado — o teto de dano vem depois)?
7. **A população de drones**: onde ainda pode ser mais cheia (*"poderiam ser mais populosos em algumas partes ainda"*).

**Depois da passada:** as mesas e a rerrolagem (o draft), os números (Drone, Elétrico, fogo), o teto de dano por segundo
e os atos dos chefões, a vida com a mão real; a placa do casco na luta da Serpente.

## A PASSADA DE 29/11 — TUDO JUNTO (o draft, o teto, a bomba e a lista de 28/11 acima) — o retorno da letra B veio em 30/11 (o caminho A, abaixo); ⏭️ AS LETRAS A, C, D, E SÃO A PRÓXIMA SESSÃO

Entregue a ele em 29/11 (*"me prepare a passada para eu jogar tudo junto"*), tudo commitado e empurrado antes. Nada em
`src` enquanto ele joga. **O retorno dele:** registrar aqui, embaixo de cada letra, o que ele disser (entre aspas),
antes de propor qualquer mudança.

**A. A campanha do menu, sem atalho (a peça principal):** as 9 mesas (o meio da F3 antes da aranha, o meio da F4 depois
do golfinho); a mesa oferece a continuação do que ele já tem?; as estrelas ☆☆☆ → ♦ na HUD (lê como "3 = uma vida"?); a
mesa com `[R] REROLAR ★ N` (o número cai, a linha do ensino só na 1ª vez); a rerrolagem generosa demais (o preço pode ir
a 2)?; as épicas do topo aparecem?
**B. Os chefões com a mão que ele montou:** o chefão ainda some rápido? a mão forte se sente forte (folga para desviar)
ou "as cartas pararam"? o teto é invisível? A régua: Torre ×2 · Capitânia ×3 · Serpente ×4 · Guardião e Besta ×5.
> **O RETORNO DELE (30/11, jogou com a mão MEDIANA de dev):** *"com a mão mediana … ainda os bosses estão sendo
> derretidos e não chegando em cada fase de mecanica. Isso faz com que o jogador nem consiga ver todos os movimentos que
> os bosses fazem. A torre e a capitania chegam pois estão marcados pela vida e não têm segundos bosses. Mas a serpente,
> principalmente, não consegue usar as skills pois as cabeças explodem rapido, a enguia só consegue dar o tubo de lava
> antes de morrer. O guardiao já está aguentando mais, a besta também. Mesmo morrendo rápido."* — a ideia dele: *"Talvez
> a serpente + enguia precisem ter o esquema dos dois ultimos bosses -> uma barra extra, assim os dois tipos de bosses
> lutam com barra individual."* — o teto: *"não senti muito esse teto, a mediana derreteu os bosses de forma fácil."*
> Os ELITES: *"com a carta mediana, os elites são dizimados, então até podem receber vida a mais."* — e uma ideia maior:
> *"As cartas viram pontos que você consegue distribuir numa chave de talentos (antigas cartas) e vai montando a arvore
> que você quiser … Ou manter as cartas, se elas não forem o problema."* Pediu a análise crítica de game design sênior
> (*"não complacente … de desenvolvedor para desenvolvedor"*); aceita adiar a build final por um jogo balanceado.
> **A conta (30/11, código + a folha-base de 26/11):** a mediana (Duplo + Cadência ×2) = 2 × 1,3² = 3,38 × o tiro base
> = **15,2 de dano/s**; os tetos = Torre 9 · Capitânia 13,5 · **Serpente 18 · Guardião/Besta 22,5** → da Serpente em
> diante o teto fica ACIMA da mediana e não corta nada (só a cabeça, que vale 1,5, passa dele). A forma da Serpente tem
> 100 de vida (`LUTA.vida`), a A tem 3 habilidades com 2,4 s de pausa entre elas (`HAB.pausa`); a mediana matou as formas
> em 6,6 / 9,0 / 10,8 s em 26/11, antes da Cadência nova (+28% desde então). Os elites: 10–18 de vida
> (`numerosElites.ts`) → ~1 s com a mediana. A enguia (`test-enguia-porte`, "dano forte"): as três mordidas (22/13/5 %)
> caem em 12,7 / 13,4 / 14,0 s, TODAS no primeiro tubo de lava (`canos`) — o que ele viu.
> **A análise (minha, 30/11):** o que decide se o chefão mostra os golpes é a ESTRUTURA, não as cartas: a Besta (180 de
> vida, com trava por fase) durou ~66 s com a mediana; a Serpente (420, sem trava) derrete. Três problemas, três botões: ver
> cada golpe → a TRAVA POR ATO; a mão forte não trivializar → o TETO; quanto dura → a VIDA. Os talentos por pontos não
> atacam a causa (montam a mesma arma, e a escolha livre otimiza mais); a barra própria da enguia é a cara da trava, não o
> remédio; os elites vivem ao menos um ciclo do próprio comportamento. E o passo 3 do rumo mirava a Torre e a Capitânia,
> que ele diz que chegam a todos os atos — o alvo é a Serpente e a enguia.
> **A DECISÃO DELE (30/11):** *"Perfeito, vamos de A"* — a trava por ato nos chefões que precisam (a Serpente, a enguia
> com a barra dela), a vida dos elites, o teto como está, a vida por último. Em aberto (a próxima pergunta): a trava da
> Serpente por FORMA (a cabeça só cai depois de as habilidades dela rodarem — recomendação minha) ou por HABILIDADE (uma
> fatia da barra para cada uma). **Ele (30/11): *"Vamos de a), mas fazendo com que o teto seja diminuido ou os bosses
> ganhem vida"*** — a trava por FORMA, e um dos dois botões junto (a pergunta seguinte: qual).
**C. A bomba:** explode em quem pega pela frente (o drone raspando)? nunca some fora da tela? a F1 (cai e explode perto
da construção)? 3 por vida basta? Contra o chefão, entra sempre (12), mas não fura o teto.
> ↳ **Ele (01/12):** *"Ela explode agora em quem pega, ela não some mais por que bate na parede, cai e explode na F1, 3 por
> vida bastam. Na capitania joguei a sequencia que eu tinha de 3 bombas e fez muito dano nele. Na torre da F1 é mais
> dificil por causa da gravidade"*. A conta: 3 × 12 = 36 cabem numa janela do teto da Capitânia (40,5 em 3 s) — valem
> ~3 s do teto, não o furam; a gravidade da F1 é a física do lugar (a bomba de queda cai na atmosfera, 03/10).
**D. A lista de 28/11** (acima): os níveis II, o fogo no enxame, a árvore elétrica, a Cadência, o menu de controles, os
drones.
> ↳ **Ele (01/12):** os níveis II *"Visualmente falando pode passar despercebido, não está tão claro. Talvez uma mudança
> visual para explicar essa evolução"* (no código a mesa não usa o `nivel`: só o "II" no nome); o fogo *"Não me parece
> fraco"*; a Sobrecarga: *"sua pergunta é se a sobrecarga sendo o arco funciona bem?"* (a pergunta não estava clara); a
> Cadência: *"aumenta o tiro por segundo?"* (sim: `rate` é tiros por segundo, ×1,3 por cópia); o menu *"está certo"*; os
> drones *"cabem em todas as fases"*.
**E. O símbolo da vida:** o ♦ incomoda? (a folha ♦ / coração / nave vem depois.)
> ↳ **Ele (01/12):** *"O símbolo da vida incomoda, pois nao parece que você ganhou uma vida. Quem lê na tela sabe, quem
> perdeu o aviso, pode se confundir"* — e a escolha: *"Escolheria o coração, é universal"* (em 29/11 ele já tinha dito
> *"talvez seja melhor um coração"*).

**AS DECISÕES DELE DEPOIS DA CONFERÊNCIA DO REGISTRO (01/12)** — conferi nas transcrições o que já estava decidido e
mostrei as frases dele com data; ele:
1. **Os efeitos contra o chefão:** *"confirmo, efeitos reduzidos, só dano, sob o teto"* (a decisão de 21/11, *"Os efeitos
   entram com efeito reduzido"*, nunca feita; no código só o tiro e a bomba chegam ao chefão). Só DANO: nada de trava,
   lentidão nem tranco no chefão. **Depois, mais estreito (01/12):** eu propus o caminho A (todo efeito no chefão como no
   inimigo, menos o controle); ele: *"Vamos de A"*, perguntou se o visual aparece, e então: *"Melhor ainda, só quero que
   os efeitos de tiro que peguem nos chefoes.... que são os tiros explosivos. Os outros efeitos não pegam"* — no chefão
   só a EXPLOSÃO DO TIRO (o Explosivo, o Explosivo II); queima, choque, Arco, Combustão, Sobrecarga e Casco Reativo não.
   O Fragmentado: *"Vamos de a)"* (a explosão no chefão não solta estilhaços). O custo (a mão sem carta de arma segue
   lenta no chefão), ele: *"a pessoa que nao pega cartas de armas num jogo onde existem cartas de melhoria de dano e tiro,
   é punido natruralmente com lutas longas nos bosses"* — aceito de propósito. Spec
   `specs/2026-12-01-explosivo-no-chefao-design.md`, plano `plans/2026-12-01-explosivo-no-chefao.md`.
2. **Mais drones:** *"No F1 não.... a partir da F2 até F4 (F4 em alguns lugares)"*.
3. **O Elétrico nos elites:** *"Sem desfazer"* — fica como está (a trava com a imunidade de 1,2 s; o escudo da Sentinela
   segura o choque como segura o tiro). A pendência de 05/10 fechou.
- Fecharam também (01/12): a bomba (C), o fogo (*"não me parece fraco"*: a chance e o raio ficam), o menu de controles, a
  imunidade de 1,2 s (*"é válida"*; a cadeia já não tem imunidade: a Combustão e a Sobrecarga nunca tiveram, e o Arco pula
  o imune), o símbolo da vida = **o coração**.
- Viraram tarefa: a marca visual dos NÍVEIS II na carta (a mesa não usa o `nivel`), a cadência do Drone (decidida 27/11,
  *"aumentar um pouco… a cadência de tiro"*, nunca aplicada: `esperaS` 1,2 desde 04/10), a medida da Sobrecarga sem o Arco
  (o GIF na nuvem), o coração em pixel nos dois lugares do ♦.

**Atalhos:** os de 28/11 (acima) + `?estrelas=5` (5 no estoque ao entrar na fase) + `?fase=capitania1&mao=forte` (direto
na luta) + o `?sandbox` com o painel M (a linha `cortado pelo teto`).

## O CAMINHO A — decidido e feito em 30/11 (ele estava fora: *"Vou estar fora e você vai fazer enquanto isso"*); aprovado jogando e COMMITADO 30/11 (`5ee7d0e4`)

A partir do retorno dele na letra B (acima). As decisões, na ordem: *"Perfeito, vamos de A"* (a trava por ato, os elites, a
vida por último; os talentos por pontos descartados) → *"Vamos de a), mas fazendo com que o teto seja diminuido ou os
bosses ganhem vida"* (a trava por FORMA) → *"Segue pelo caminho A"* (a VIDA, não o teto) → *"Está bom assim, segue para spec
e implemente. Depois faça a vida dos elites, outros chefoes na sequencia"*.

**1. A trava por forma na Serpente e a enguia com barra própria** (spec `specs/2026-11-30-trava-serpente-enguia-design.md`,
plano `plans/2026-11-30-trava-serpente-enguia.md`): a cabeça só cai depois de cada habilidade da forma TERMINAR (A: chuva,
raio, gás; B: chuva, gás; C: a rajada e o leque, depois de voarem 1 s); o golpe segurado acende o brilho frio do Guardião;
travada, a pausa é pulada. A enguia: a mordida dos 5 % (a reta final) só depois do 1º ciclo inteiro (os canos, o
mergulho, o Eco, a corrida sob o casco). As vidas pelo ato: A 700 · B 400 · C 100 · a enguia 400. A barra em camadas
(azul da Serpente sobre a vermelha da enguia). A enguia SOB o teto da Serpente (`quemTeto`). Medido (o robô piloto, a
luta inteira): mediana 2 min 32 s, forte 2 min 29 s, a mão real (6 cartas) 2 min 34 s — cada forma perto do ato.
**2. A placa do rombo** (acima, "Anotado depois da passada geral"): o lábio abaixo da nave, ela recortada por ele.
**3. A vida dos elites** (spec `specs/2026-11-30-vida-dos-elites-design.md`): medida contra a MÃO REAL DA FASE (a mediana
de dev é uma mão de fim de F4) — drone de mineração 10 → 20, sentinela 18 → 32, lula 10 → 14, larva 12 → 16, tubo 10;
cada um fecha o ciclo dele (o drone solta a rajada, a sentinela faz a sobrecarga, a lula a 1ª aparição, a larva duas
paradas).
**4. Os outros chefões com a mão real** (o passo 4 do rumo): a mão `real` de dev (a 5ª da tecla 8, `?mao=real`; `MAO_REAL`
em `src/dev/maos.ts`: 1 · 3 · 6 · 9 cartas, a arma ×1,3 · ×2,6 · ×3,9 · ×5,1 das medianas da simulação). Medido:
- **A Torre** (29,4 s) e **a Capitânia** (17,1 s; o compasso dela é de 4,2/4,0 s): ficam (150). Mostram tudo, e o teto já
  garante o mínimo por fase a qualquer mão (75 ÷ 9 = 8,3 s; 75 ÷ 13,5 = 5,6 s). O passo 3 do rumo ("a Torre e a
  Capitânia travam no limiar") não é preciso.
- **O Guardião** 800 → **1.000**: os degraus ficam no rodízio (20,4 / 22,7 / 33,4 s contra 16,7 / 27,3 / 36,8).
- **A Besta** 180 → **240** (80 por fase: o que a mão real causa enquanto a sede e o coração tocam; a volta segue com a
  trava): 17,5 / 24,9 / 22,6 s — os MESMOS tempos da mediana de 26/11, a luta que ele aprovou. (290, a média, foi medida:
  a fase 3 ia a 30 s e o robô perdia 9 vidas em vez de 6.)

**O que ele olha jogando** (a lista para a próxima sessão, A PASSADA DE 30/11, abaixo).

## A PASSADA DE 30/11 (o caminho A) — FECHADA 30/11: as letras A a F aprovadas jogando, commitado e empurrado (`5ee7d0e4`)

Nada em `src` enquanto ele joga. O retorno dele: registrar aqui, embaixo de cada letra, antes de propor.

**A. A Serpente com a enguia** (`N` no menu de dev, ou `?fase=serpenteA&mao=real`): ela mostra as três habilidades da A e as
duas da B? o brilho frio se lê como "o casco segurou" (e não como bug)? a luta de ~2,5 min cansa ou cabe? a barra azul por
cima da vermelha (a mesma do Guardião) se lê como duas criaturas? a enguia mostra os canos, o Eco e a corrida sob o casco?
> ↳ **Ele (30/11, noite):** *"segui até a luta da serpente que já melhorou...."* (o resto da letra A ainda não comentado).
> ↳ **Ele (30/11, noite, a trava):** *"mesmo sabendo que a cabeça já teria explodido, ela fica um ciclo inutilizada mas ali
> ainda. Por exemplo, depois que a primeira cabeça passa o radar e atira os raios, ela normalmente cairia. Agora ela se
> 'cala' e entra a segunda e terceira cabeça com o gás e o fogo. Mas o ciclo da primeira cabeça é quando ela termina sua
> skill, o gás e fogo são das duas ultimas"*; *"A luta não ficou ruim mais longa, pelo menos conseguimos ver as mecanicas
> todas."* **Feito:** a trava passou a ser da CABEÇA QUE CAI — ela espera só as habilidades de que participa: A (cai a ciano)
> a chuva e o raio dela; B (cai a verde) a chuva e o gás (igual); C (a laranja) igual. Medido (`_trava-forma.mjs A`, mão
> forte): a ciano cai em 23,35 s, logo depois do raio (23,33); antes, em 40,3 s, depois do gás.
> ↳ **Ele (30/11, noite, o Incendiário):** *"percebi que deixar o queimar interromper a skill do gas e do fogo da serpente é
> injusto para quem nao segue essa carta."* O registro: o acender no primeiro toque foi desenho DELE na rodada 7 do gás
> (*"Caso tenha incendiar, a barrinha de termometro pega fogo e explode"*, `termometro.ts`); e com a trava por cabeça um
> tiro só "terminava" o gás e liberava a queda da verde. Ele escolheu a opção 1 (*"vamos de 1 entao"*): **o Incendiário só
> esquenta o termômetro mais rápido** — cada tiro pelo gás vale ×2 (`HAB.gas.termoCarta`; ~6 tiros em vez de 12), nada
> acende no primeiro toque; cheio, o contragolpe é o de todos, e com a carta o vidro ainda pega fogo e estoura (o visual da
> rodada 7). Medido (o oráculo do gás, a mesma rajada da maquete): o contragolpe com a carta em 7,2 s, sem ela em 9,8 s (a
> regra velha: 1,7 s). O oráculo da carta (a maquete velha) saiu do `test-serpente-hab`, trocado pelo teste da regra nova.
**B. A placa do rombo:** a nave passa por cima dela, nas duas lutas.
> ↳ **Ele (30/11, noite):** *"O conserto da placa do casco ficou de péssima qualidade, pois o layer que essa placa ficou
> fez com que o efeito do raspar da borda quando a enguia entra no buraco desaparecesse ou ficasse atrás da placa. Quando a
> enguia entra na fase do cano que joga lava, a placa ficou na frente, causando um efeito estranho."* **A causa (medida):** a
> cópia da placa que a ENGUIA compõe (com a fumaça, as faíscas e o fogo dos canos por cima) ficou na MESMA profundidade
> (0,97) do desenho da placa da Serpente (`serpenteRomboLabio`), e no empate a da Serpente, criada depois, era desenhada por
> cima e tapava tudo — inclusive um retângulo de 318×100 (a arte da placa) sobre a lava de baixo. Antes de 30/11 a cópia da
> enguia vivia em 36, acima da placa (35). **O conserto:** a cópia dela em 0,978 (acima da placa e da camada das
> habilidades, 0,975; abaixo da nave, 1). **Provado na TELA contra o código de antes** (uma cópia do último commit na porta
> 5174, `scripts/_serpente/_comparar-labio.mjs`, as mesmas horas do relógio dela nas duas): a raspagem da entrada, o mergulho,
> o afundar e os canos voltaram a ser os de antes; a nave segue por cima da placa. A minha falha: em 30/11 eu tinha
> conferido o quadro composto da enguia (40/40 iguais), não a tela inteira contra a versão de antes.
> ↳ **APROVADO por ele jogando (30/11, noite):** *"Testado e aprovado os dois ajustes"*. **A letra B fechou.**
**C. Os elites** (a campanha, ou o `?sandbox`): a sentinela faz a sobrecarga? o drone de mineração atira? a lula aparece
mais de uma vez? — e a sentinela de t64 da F2 viva quando chega a sequência de nuvens de t76.
**D. O Guardião e a Besta** (`K`, ou `?fase=guardiao1&mao=real`): a barra parada menos tempo; a Besta como a de 26/11.
**E. A mão real** (a tecla 8, a 5ª): ela parece a mão de verdade daquele ponto da campanha?
> ↳ **Ele (30/11, noite):** *"O restante, C, D e E estão ok. pode commitar e pushar tudo"* — as letras C, D e E fecharam.
**F. A aranha do casco** (`?fase=aranha&mao=real` — a F3 em t59; a tecla 8 reabre no mesmo ponto): a fase espera por ela
(a barra curta do golfinho no alto) e a nuvem de t72 só vem depois da morte? ela salta e solta o anel antes de morrer? com o
Tiro Pesado ela é jogada para trás e volta ao lugar quando o tiro para? (§ "A ARANHA DO CASCO", abaixo)
> ↳ **Ele (30/11, noite):** *"A aranha ficou melhor assim, ela está indo muito para frente, deixando o jogador um pouco
> encurralado no canto esquerdo."* **A causa:** ela ficava onde pousava (x 150–300); com a vida 70 e a fase esperando, dois
> saltos a deixavam parada a ~80 px da nave. **O conserto:** o salto segue mirando quem acampa na esquerda, mas depois do pouso
> ela volta ao posto da chegada (x 306), de costas, a 58 px/s (as pernas na mesma proporção) — ~2,6 s, antes do próximo salto
> (6–8 s). Medido (`_aranha-arena.mjs`, sem atirar): duas voltas de 2,6 s; ela passa 19 % do tempo perto da nave (x < 230).
> ↳ **APROVADO por ele jogando (30/11, noite):** *"Testado e aprovado os dois ajustes"*. **A letra F fechou** (a aranha na
> arena do golfinho, a volta ao posto, a vida 70).
**Em aberto, para depois dele jogar:** os efeitos contam contra o chefão, reduzidos (a decisão de 21/11 nunca feita — a mão
sem cartas de arma leva ~4 min na Serpente); a mesa do meio que abre na hora no treino; o robô que encosta no corpo (os
golpes "morde") e não lê a enguia.
⚠️ Quebras ANTIGAS achadas em 30/11 (iguais no código de antes, conferido com `git stash`): `probe-elites` (o drone some
antes do "pisca"), `probe-stage3` (`layers`), `probe-stage4` (`forma`).

## A ARANHA DO CASCO — decidida e feita em 30/11, com ele (spec `specs/2026-11-30-aranha-arena-design.md`); aprovada jogando e COMMITADA 30/11 (`5ee7d0e4`)

A pendência de 10/11 (ela nunca saía sozinha e sobrava até na Serpente) e a queixa dele de 30/11 (*"como elite, está sendo
obliterada em fração de segundos"*). Medido (`scripts/_elites/_ttk-aranha.mjs`): com a mão real na hora dela (5 cartas) ela
vivia 7,2 s e morria no pouso do salto; com a mediana de dev (mão de fim de F4) 2,7 s, sem saltar. Eu propus uma fuga (a
da lula); ele corrigiu: *"a Lula não segura a mesa.... o golfinho é um elite que fica atacando até matá-lo, certo? Pode ser
que fique melhor assim com a aranha"*. As decisões dele, uma de cada vez:
1. **O modelo do golfinho** (*"pode ser o modelo do golfinho"*): o relógio da fase não passa de 71,5 enquanto ela viver (a
   1ª nuvem é em t72); a barra curta do golfinho; a mesa "DESTROÇOS DA ARANHA" sempre sai (a mão fraca só leva mais tempo).
2. **O tranco do Tiro Pesado fica, e ela volta ao lugar** (*"faça com que ela se movimente para o lugar dela, além de manter
   o comportamento atual"*): o lugar = onde ela parou por último (o posto da chegada ou o ponto do pouso); ela volta quando
   o tranco solta (0,6 s sem tranco) ou já, perto da borda (x > 340). Sem isto, o relógio preso + o Tiro Pesado podiam
   empurrá-la para fora da tela e prender a fase.
3. **A vida 50 → 70** (*"pode ser"*).

Feito e medido: o atalho `?fase=aranha&mao=real` (a F3 em t59, fora do treino; a mão real ali = a da Serpente sem o
Incendiário, 5 cartas); `_aranha-arena.mjs` TUDO OK no jogo de verdade — sem atirar, o relógio para em 71,5 e nenhum drone
nasce, a barra cheia, ela na tela; morta, a mesa abre, o relógio anda e a nuvem chega; a mão real a mata em t71,0, depois
do salto com o anel; com o Tiro Pesado ela é empurrada até 24 px e volta ao lugar ao parar o tiro, nunca passando de x 329.
No sandbox (vida 70): a mão real 8,45 s (o anel e mais 1,65 s), sem cartas 16,8 s (dois saltos), a mediana 3,9 s (antes
do salto — esperado). O `test-dev-teclas-jogo` estava quebrado pela mão `real` de hoje cedo (4 botões; e o ESC conferido
antes do quadro que retoma a fase) — consertado, TODOS OK.

## O TETO DE DANO E A BOMBA — decidido e implementado em 29/11 (o passo 2 do rumo do chefão; commitado 29/11)

Spec `specs/2026-11-29-teto-de-dano-e-bomba-design.md`. Uma pergunta de cada vez, e ele: *"pode implementar tudo"*.

| Pergunta | A escolha dele |
|---|---|
| A forma | o teto DURO numa JANELA de 3 s (o de Enter the Gungeon; fonte `enterthegungeon.wiki.gg/wiki/Bosses`) |
| O valor | o teto que SOBE: Torre ×2 · Capitânia ×3 · Serpente ×4 · Guardião e Besta ×5 do tiro base (4,5/s) |
| A bomba | A′ — entra sempre inteira, mas OCUPA a janela (a crítica: fora do teto, 5 bombas × 12 por vida furavam o teto) |
| A bomba de pânico | SAI inteira (*"ela poderia ser usada caso desse errado, mas deu certo"*) |
| O pavio que passava dos inimigos | a ESPOLETA DE PROXIMIDADE (12 px até a borda do corpo) + explode na borda da tela em vez de sumir |

A quantidade de bombas fica (3 por vida + Bomba Extra, reposta a cada fase e vida, sem acumular — o modelo das granadas
do Metal Slug). O ♦ da vida: vem da HUD de 15/07 (`fb05dcee`), não de outro jogo; ele pensa num coração — a folha com ♦,
coração e a nave miniatura (nos dois lugares juntos) vem depois.

**Onde:** `src/tetoDeDano.ts` (puro) · `GameScene.janelaDoChefe` / `bulletHitBoss` / `ferirChefe` · `bombaRegras.ts`
(`proximidade`, `distanciaAoCorpo`) · `Bombas.ts` (`perto`, a borda). **Testes:** `test-teto-dano`, `test-bomba-regras`,
`probe-bomba-queda` (o drone raspando, a borda), `probe-bomba`, `scripts/_teto/_probe-teto.mjs` (em jogo, `--chefe`).
**Medido (a sonda, a mão forte de dev, a nave parada na linha):** a Capitânia nunca perde mais que 40,5 em 3 s; a mão
forte perde ~metade do dano; sem cartas nada é cortado; a bomba com a janela cheia tira os 12 e ocupa a janela.

## O DRAFT DE DEV — decidido e feito em 01/12 (sem commit; spec `specs/2026-12-01-draft-de-dev-design.md`, plano `plans/2026-12-01-draft-de-dev.md`)

Ele: *"O nosso proprio sistema dev complicou um pouco nossos testes… Quando utilizarmos o atalho para qualquer fase ou
boss, antes de iniciar o estágio escolhido, vai abrir a mesa e vamos poder escolher quantas cartas aquele estágio nos
daria no game normal"*; a rerrolagem: *"eu sou o dev do jogo, eu posso rerrolar quantas vezes eu quiser"*; o zerar:
*"sempre que eu sair ou estiver no menu e for para algum estágio com as teclas, zere qualquer carta… Simples"*.

- **Os atalhos** (`B V C M N L K`, `?fase=`) zeram a mão e os checkpoints e abrem as mesas REAIS daquele ponto, na ordem da
  campanha, com o contador (`· 3/6`): B 1 · V 2 · C 3 · M 4 · `?fase=aranha` 5 · N 6 · L 7 · K 9. A rerrolagem é livre e
  infinita (`★ ∞`) em toda mesa de uma partida de atalho; a campanha pelo ENTER segue pagando estrela.
- A mão escolhida é a de entrada; morrer devolve a mesma, **até na F1** (o `entrarNaFase` a zerava — o `?mao=` da Torre
  também perdia a carta). No treino de atalho a mesa do meio não abre mais na hora (o achado de 30/11, para quem joga).
- Iguais: `?mao=` pula as mesas, as teclas 7 e 8. **Com o Playwright (`navigator.webdriver`) nada disto acontece** — os
  ~50 scripts seguem iguais; `?draft=1` liga para a sonda. Fora: `?serpente=`, o sandbox, as cutscenes de dev.
- Onde: `src/dev/draftDevRegras.ts` (puro) e `src/dev/draftDev.ts` (`comDraft`), `MenuScene`, `atalhoFase.ts`,
  `cartas.rerrolagemDa` (a livre), `CartasScene` (o ∞), `GameScene` (a mão no retry, a mesa do meio). Só em DEV: a build
  conferida sem nenhum traço. Apagar = os dois arquivos e as chamadas.
- Testes: `test-draft-dev` (novo, puro) e `scripts/_dev/_probe-draft-dev.mjs` (novo, em jogo) TUDO OK; `test-dev-atalhos`,
  `test-draft`, `test-estoque-estrelas`, `test-cartas-regras`, `test-catalogo-cartas`, `test-numeros-cartas` (o 127 de
  antes), `test-dev-teclas-jogo`, `_draft/_probe-rerrolagem.mjs`, `test-cartas-saidas-jogo`, o typecheck — passando.

## O EXPLOSIVO NO CHEFÃO — decidido e feito em 01/12 (sem commit; spec `specs/2026-12-01-explosivo-no-chefao-design.md`, plano `plans/2026-12-01-explosivo-no-chefao.md`)

A decisão de 21/11 (*"Os efeitos entram com efeito reduzido"*), estreitada por ele em 01/12 (§ "AS DECISÕES DELE DEPOIS
DA CONFERÊNCIA"): no chefão só a explosão do TIRO. **O que entrou:** com o Explosivo, o tiro da nave que acerta o chefão
explode no pixel do acerto (o desenho e o som de hoje, o raio do Explosivo II); os inimigos no raio levam o dano cheio; o
chefão leva a explosão UMA vez por tiro, × 0,5 (`NUMEROS.explosivoNoChefe.fator`, número meu), na zona do tiro (as travas
valem igual), pela MESMA janela do teto; sem estilhaços (`explodir(…, { noChefe })`); nada mais chega ao chefão. O
número, ele: *"se encurtar muito, o multiplicador pode ficar nos 0,3 ou 0,25"* (a faixa dele, decidida pela medida).
Medido pelo robô (a mão real, uma luta de cada lado): a Serpente + enguia 153,1 → 147,8 s (−3,5%); o Guardião + Besta
140,5 → 126,0 s (−10%; o degrau 2 21,7 → 14,4 s). Ele: **o Guardião e a Besta com 0,3** (*"Guardiao e besta sao os
ultimos, a luta precisa durar mais, independente de build"*), **a Serpente no 0,5** (*"a serpente pode ser como foi
medida agora"*); `NUMEROS.explosivoNoChefe.porChefe`. **O 0,3 não mudou nada** (125,1 / 126,0 s): a mão real colava
no teto ×5 do Guardião. Medido numa cópia com o **teto do Guardião ×4**: 141,3 / 141,1 s, os degraus nos tempos
aprovados (21/22/33 s), a Besta igual. Ele: *"Isso, pode aplicar"* — **Guardião ×4, Besta ×5** (`tetoDeDano.ts`,
`test-teto-dano` e `_probe-teto.mjs --chefe guardiao1` passando). Onde:
`CartasEmJogo.aoAcertarChefe`, `GameScene.bulletHitBoss`, `ExplosaoDoJogador.explodir`. O golfinho fica como era.
**Medido** (`scripts/_explosivo/_probe-explosivo-chefe.mjs`, TUDO OK): na Capitânia, só o Explosivo = 24 tiros e 24
explosões de 0,5; sem cartas, nenhuma; com o Fragmentado e o Incendiário, no chefão só o tiro e a explosão; a mão forte
nunca passa de 40,5 em 3 s (o teto corta tiro e explosão); a Serpente, 25 tiros e 25 explosões. **A camada provada na
tela** nos seis (Torre, Capitânia, Serpente, enguia, Guardião, Besta): a cena pausada no instante da explosão, foto com e
sem ela — 356 a 399 px do jogo mudam; a folha `folhas/2026-12-01/explosivo/camada.png` (`_folha-camada.mjs`). Sem
mudança: `test-teto-dano`, `_teto/_probe-teto.mjs --chefe capitania1`, `test-cartas-saidas-jogo`, `probe-cartas-novas`,
`test-serpente`, `test-numeros-cartas` (o 127 de antes), o typecheck.

## OS NÚMEROS DA ETAPA 4 E A PERGUNTA DA TRAVA — medidos e aplicados em 01/12 (sem commit)

Medido na nuvem (a sequência de 3 × 30 drones da F2, 14 s, o sorteio fixo — `scripts/_enxame/_gif-cadeia-nuvens.mjs`,
`SO_CONTA=1 FORMAS=2`; as mãos com Duplo + Cadência ×2), abatidos de 90:

| mão | abatidos |
|---|---|
| a base | 46 |
| + Elétrico / + Elétrico + Arco / + Elétrico + Sobrecarga | 46 / 46 / **46** |
| + Elétrico + Arco + Sobrecarga | 57 |
| + Incendiário + Combustão | 56 |
| + fogo + Elétrico + Sobrecarga | 54 (menos que o fogo sozinho) |
| + fogo + Elétrico + Arco + Sobrecarga (8 cartas) | 61 |

- **A Sobrecarga sem o Arco (a letra D):** sozinha não fazia NADA (46 = 46): o choque cai no drone da linha do tiro, e o
  pulso pegava vizinhos que o tiro já ia matar. Testados no script (nada no `src`): o pulso que ELETRIFICA (o espelho da
  Combustão) — a árvore inteira CAIU 57 → 51 (a imunidade fazia o Arco pular), descartado; o RAIO do pulso 30 → 45: 54 /
  65; **30 → 40: sozinha 56 (= a Combustão sozinha), a árvore inteira 66** — aplicado (`NUMEROS.sobrecarga.raio` 40).
- **O Drone:** a decisão dele de 27/11 (*"aumentar um pouco… a cadência de tiro"*), nunca aplicada: medidos 1,2 / 1,0 /
  0,8 s → o dano do drone 10 / 10 / 13, os abatidos 47 / 48 / 48 — **0,8 s aplicado** (ajuda, não decide). O
  `probe-cartas-novas` fixava a cadência velha (≤ 3 tiros em 2,6 s): o limite foi a 4, o motivo escrito.
- **A pergunta dele (01/12): *"Será que é prudente colocar uma trava… quem escolher combustão não pode escolher
  sobrecarga?"*** A medida diz que não precisa: as duas cadeias DISPUTAM os mesmos drones (cada um morre uma vez) — a
  Combustão com a Sobrecarga abate menos que a Combustão sozinha (54 × 56), e as duas árvores inteiras, 8 cartas, só +4–5
  sobre cada uma. O documento dele: a Regra 4 (*"As combinações devem acontecer naturalmente"*), a Build 5 (*"O sistema
  não deve obrigar o jogador a seguir um arquétipo"*), o §14 (incompatível só o que dá *"comportamento confuso"*, a mesma
  propriedade). A simulação do draft: as duas juntas em 1,5% (ao acaso), 13,2% (quem monta build), 20,9% (quem caça a
  Combustão). E nenhuma das duas chega ao chefão: quem gasta 4 cartas em duas cadeias paga nas lutas longas (o princípio
  dele de hoje). Recomendação minha: sem trava.
  > ↳ **Ele (01/12): *"E não vamos travar então"*** — SEM TRAVA, decidido. E o próximo pedido: *"depois popule as fases
  > com os drones"*.
- **AS FASES POPULADAS (01/12, o pedido acima; o de 28/11: *"aumente os momentos de enxames, popule, mesmo que extenda
  mais o tempo de cada fase"*).** Lido o roteiro inteiro e a ocupação medida: quase todo trecho calmo tem dono — as
  apresentações sozinhas (o minerador, a mina sensora, o kamikaze, a sentinela; a lula; o tubo, a larva), o cargueiro
  (ele CUSPE um drone a cada 1,5 s, `EnemySystem` — o trecho dele já é de drone), a virada da F3, as arenas (a aranha, o
  golfinho) e os silêncios. Mostrei a ele os lugares que sobram, com o custo de cada um; **ele marcou os quatro:**
  - **F2 — nuvem média NOVA em t62, num trecho de +6 s** inserido entre o cargueiro e a sentinela (medido ali 1–3 na
    tela): tudo depois andou +6 — a sentinela sozinha 64 → 70 (a nuvem sai até ~69), **a mesa do meio 70 → 76**
    (`CartasEmJogo.MESA_NO_TEMPO`), a sequência 76 → 82, o pico 89 → 95, **a Capitânia 110 → 116**.
  - **F3 — a fila de 5 de t57** (a abertura do Ato 2) **→ nuvem média de 20** sobre o casco (`y1` 168); nada andou.
  - **F3 — nuvem média NOVA em t22,5**, a onda rápida sobre as águas-vivas que o comentário delas pede, entre a 1ª
    passada da lula (até ~20) e a volta dela (27,5); nada andou (medido ali 4–9 antes).
  - **F4 — nuvem média NOVA em t17, num trecho de +5 s** — oferecida em t13,5, foi para 17 porque o tubo SOZINHO fica na
    tela até ~16 (medido): a pressão aérea JUNTO com as minas sensoras (15,5), no corredor de 112 (y 74–142). Só a
    1ª câmara cabe nuvem: depois do golfinho o vão aperta a 68–84 e a faixa sempre aberta cai a 4–20 px. Tudo depois
    andou +5 — a fila 17 → 22, a larva sozinha 21 → 26, a água 36 → 41, o golfinho 40 → 45 (`seguraEm` 49,5 → 54,5),
    as portas 72/82/94 → 77/87/99, **a mesa do meio 88 → 93**, o esfíncter 110 → 115, **o Guardião 118 → 123**. A
    corrente água → cenário → golfinho andou inteira (as folgas dela iguais).
  Os eventos andaram por script (`{ t: N` ≥ o ponto, +6/+5; 17 na F2, 56 na F4) e conferidos um a um; os comentários do
  roteiro citam os tempos velhos, com o aviso no ponto de cada trecho novo. Testes: `test-enxame` (as nuvens novas, os
  chefões 116/110/123, os trechos vazios nos tempos novos, as mesas do meio lidas do fonte) e `test-sonda-ondas` (a sonda
  do pico da F2 97 → 103) atualizados e passando; o typecheck limpo; as sondas da F4 que fixam horário (`probe-f4-agua`,
  `-golfinho`, `-esfincter`, `-atalho-g`) andaram +5. ⚠️ **Essas quatro sondas JÁ FALHAVAM no último commit** (rodadas
  as do commit contra a cópia dele na 5174): as mesmas 70 ✔ e 5 ✘ antes e depois (a água que não drena e a fase que
  não volta a andar depois do golfinho morto *na sonda*, o esfíncter que estoura o tempo, o `G` que lê `moldura`
  indefinida) — quebras antigas, como a `probe-stage4`; não são das nuvens.
  **Medido** (`_ocupacao-fases.mjs` → `folhas/2026-12-01/enxame/ocupacao-populada.json`, a mediana): as fases rodam até
  o alarme (F2 116, F3 110, F4 123). Na tela, nos trechos novos: F2 t62–69 de 0–2 → 3–16 (a nuvem sai até ~69; a
  sentinela entra sozinha em 70); F3 t23–28 de 3–6 → 11–18; F3 t57–63 de 0–5 → 7–15; F4 t17–23 de 2–5 → 3–5 (a faixa de
  112 é estreita e a mediana colhe a nuvem ao entrar, como a de t35 — no jogo de verdade ela chega cheia). O pico da F2
  35 → 44 é na MESMA sequência de três (82–89, sem mudança): o sorteio da medida não tem semente. A aranha segurou o
  relógio da F3 79 s (antes 49–50): o robô parado não mira o casco e a nuvem nova de 57 fica na linha do tiro dele —
  para ele olhar jogando.
- **Mais drones F2–F4** (*"a partir da F2 até F4 (F4 em alguns lugares)"*; proposta minha, aplicada, ele aprova jogando):
  a ocupação de hoje medida (`folhas/2026-12-01/enxame/ocupacao-antes.json`; o `_ocupacao-fases.mjs` ainda tinha os
  Propulsores na mão mediana — consertado) e o roteiro lido: os "vãos" da F4 36–50 (a arena do golfinho) e da F2 90–100 /
  F3 86–98 (cheios no roteiro; a mediana só mata rápido) NÃO são vãos. O caminho de 28/11: mais drone onde já há drone.
  **As médias da F2 (5, 21, 37) e da F3 (5, 35) 16 → 20** (todas nascem a 18 px); **a fila de 6 da F4 em t30 → uma média
  de 12** na faixa do corredor de 112 (y 74–142; a conta [chão − vão, teto + vão] = 70–146). Ficam FILAS de propósito: a
  F3 t42 (o quadro vazio antes do rabo), a F4 t17 (antes da larva SOZINHA) e t100 (com a larva). O `test-enxame`
  atualizado. Medido (`ocupacao-depois.json`, a mediana): nas janelas das médias, F2 11 → 17 / 17 → 18 / 14 → 17, F3
  14 → 17 / 15 → 17, F4 t28–36 7 → 7 (a nuvem se espalha e a mediana a colhe ao entrar); o pico das fases igual (35–37 F2,
  30–32 F3, 10 F4 — o das sequências) e a duração igual.
- **As folhas visuais** (`folhas/2026-12-01/visual/folha.html`, `scripts/_cartas/_folha-nivel-coracao.mjs`): **o
  coração** entrou (o 7 × 6 da coleção em `pecas.ts`, o ♥ na linha da HUD, o glifo na `fonte.ts`) — lado a lado com o ♦
  do último commit; **os níveis II** em três propostas na chave de dev `?nivelII=a|b|c` (`CartasScene`): A o selo "II"
  dourado no ícone, B o ícone da carta-mãe + o selo (perde informação), C a linha "EVOLUI · <mãe>" em dourado —
  recomendação minha **A + C**; a escolha é dele, e a chave sai depois.
  > ↳ **Ele (01/12): *"Quero o A + C, mas a marca dourada com o II precisa estar mais centrada… o II perto da imagem
  > pode sobrepor ela, a intenção é que fique naquela posição que desenhei com a seta"*** — o desenho (sobre a foto da
  > B): um círculo no II de hoje e uma SETA dele para cima e para o lado. ⚠️ Eu li errado na 1ª vez (colei o II na arte);
  > ele: *"eu pedi exatamente para nao centrar o II, pedi para levar ele mais para cima e para o lado. Como fiz o
  > desenho"*. A ponta da seta, medida no desenho (os pixels vermelhos, mapeados pelo filete verde do visor), cai no
  > MESMO ponto das três cartas: x 78–80, y 32–35 em unidades da carta (a carta 105 × 141, o visor 13–91 × 20–87).
  > **Aplicado de vez, a chave `?nivelII` saiu:** a carta de nível II diz "EVOLUI · <mãe>" em dourado (`textoRequer`,
  > que entra na conta do tamanho único) e leva o selo num lugar FIXO (`seloNivelII`): o canto de cima à direita do
  > visor, a tinta centrada a 12 da borda direita do visor e começando FOLGA abaixo da tinta do EVOLUI — fora da arte,
  > sem contorno (como todo texto da moldura). Conferido: o II cai nas três pontas de seta a 1–2 px. Foto:
  > `nivel-escolhida.png` (as `nivel-hoje/a/b/c.png` ficam como registro das propostas).
  > ↳ **Ele, depois (01/12, jogando): *"Sobre a estrutura do tier II, ainda não consegui gostar. Pensei em adotar um pouco
  > do padrão evolution frame, mantendo a moldura, Pequena etiqueta dourada ↑ EVOLUÇÃO II, Dois pequenos detalhes
  > dourados nas laterais da moldura, Um brilho discreto na arte"*.** Protótipo numa CÓPIA do código de hoje (ele jogando
  > na 5173; a cópia na 5174, `?evo=a|b`), tudo em pixel: a etiqueta (a seta desenhada — a fonte da carta não tem "↑") na
  > faixa de metal entre o visor e a plaqueta (y 91–99), no lugar do selo "II"; o "EVOLUI · <mãe>" fica. A = setas duplas
  > (^^) nas bordas laterais + um halo de 3 px na silhueta da arte que respira (2,4 s); B = grampos com rebite nas bordas
  > + uma faixa de luz que passa na diagonal pela arte a cada ~3 s. Animação sem tween (a `probe-mesa-texto` espera os
  > tweens acabarem): o halo no `update`, o brilho por animação de quadros. Achado: `textures.getPixelAlpha` desenha um
  > canvas por chamada — ler os pixels do ícone UMA vez (`getImageData`). Folha na cópia (copiar para
  > `folhas/2026-12-01/visual/` quando ele não estiver jogando).
  > ↳ **Ele: *"Vamos de A com o brilho que passa da B"*** — e, perguntado antes de mexer na 5173 (ele jogando), *"Pode
  > aplicar agora"*. **APLICADO** (`CartasScene.molduraDeEvolucao`, a paleta `OURO_EVOLUCAO`, o `texturaPixel`): a
  > etiqueta "↑ EVOLUÇÃO II" (no lugar do selo "II", que saiu com o `seloNivelII`), as setas ^^ nas bordas laterais e o
  > brilho que passa (30 quadros/s, depois ~2,6 s parado); o halo e os grampos ficaram no protótipo. O brilho entra no
  > GRUPO do ícone (a `probe-mesa-texto` esconde os grupos para isolar a tinta de cada um — um brilho solto seria lido como
  > tinta). Testado na cópia e depois no jogo: o typecheck limpo; a `probe-mesa-texto` 88 grupos × 3 janelas, TUDO OK (na
  > 5174 e na 5173). Folha: `folhas/2026-12-01/visual/folha.html` § 0 e `visual/evolucao/` (a escolhida parada e em GIF,
  > as duas propostas); `nivel-evolucao.png` tirada pelo `_folha-nivel-coracao.mjs`.
  > ↳ **APROVADO JOGANDO (01/12): *"Ficou perfeito.... testei e as novas levas de drones ficaram boas, a luta com
  > guardiao + besta ficou boa"*** — a moldura de evolução, as fases populadas e as lutas do Guardião (teto ×4, o
  > Explosivo ×0,3) e da Besta (×0,3), aprovados.

## As leis de sempre

- Commits só no nome dele, SEM Co-Authored-By; nunca empurrar para o `legacy`; só commitar/empurrar quando ele pedir.
- Não editar `src` nem `.html` enquanto ele joga ou filma. Conversa em pt-br; código, prompts e raciocínio em inglês.
- Cada passo: plano, folha e a aprovação dele. O robô aponta, ele decide.
