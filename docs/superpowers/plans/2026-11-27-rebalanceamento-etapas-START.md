# START — O REBALANCEAMENTO, A ORDEM NOVA (27/11)

> A frase de arranque: **"Leia o `docs/CONTEXTO-REBALANCEAMENTO.md`, o 🧭 do `docs/HANDOFF.md` e este START. Em 28/11 entraram a etapa 3 (o enxame de drones em nuvem e a
> escada de vida), o RUMO DO CHEFÃO e o CATÁLOGO ENXUTO (24 → 20 cartas). PRIMEIRO EU JOGO: me prepare a passada
> (as teclas, as mãos, o que olhar) e espere o meu retorno. Depois seguimos: as mesas e a rerrolagem, e o teto de
> dano por segundo nos chefões."**
>
> **A PRÓXIMA SESSÃO (28/11, pedido dele): ele joga PRIMEIRO.** Preparar a passada (§ "A passada dele" no fim deste
> arquivo), esperar o retorno, e só então seguir: as mesas e a rerrolagem (o draft), o teto de dano por segundo.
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
| 4 | **O draft e os números das cartas:** mesas por fase, a rerrolagem, a quantidade; o número do Drone, do Elétrico, o peso das cadeias | 🔶 28/11 o CATÁLOGO ENXUTO feito (24 → 20); falta **ele jogar**, depois as mesas e a rerrolagem, os números (§4) |
| 4b | **O rumo do chefão** (decisão dele, 28/11): o teto de dano por segundo, cada ato acontece, a vida com a mão real | ⬜ depois do draft (§ "O RUMO DO CHEFÃO") |
| 5 | **A passada geral dele pelas fases** (a vida dos chefões só se precisar) | ⬜ |

Depois: o commit do rebalanceamento → a calibragem do visual → o playtest de todas as fases → o placar → o deploy.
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
  **FEITO no código (28/11, sem commit):** o evento `enxame` (`StageDirector`; a nuvem em `src/systems/enxame.ts`; os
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
- 🐞 A luta da Serpente + enguia (F3): uma placa do casco logo à frente do rombo está numa camada À FRENTE da nave — ele
  "entra dentro" da placa (o print dele de 28/11). Ajustar a camada (fora do momento, mas registrado).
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

## O CATÁLOGO ENXUTO — feito em 28/11 (etapa 4, 1ª parte; sem commit)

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

## A passada dele (o começo da próxima sessão, pedido dele em 28/11)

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

## As leis de sempre

- Commits só no nome dele, SEM Co-Authored-By; nunca empurrar para o `legacy`; só commitar/empurrar quando ele pedir.
- Não editar `src` nem `.html` enquanto ele joga ou filma. Conversa em pt-br; código, prompts e raciocínio em inglês.
- Cada passo: plano, folha e a aprovação dele. O robô aponta, ele decide.
