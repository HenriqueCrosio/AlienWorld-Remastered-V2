# CONTEXTO — o rebalanceamento (leia ANTES de propor qualquer coisa)

> Criado em 27/11 a pedido dele, depois de uma sessão em que propus coisas sem ler o histórico: *"Esse projeto tem meses,
> não horas"*; *"Não suponha nada, não invente nada, não seja meu puxa saco. Seja analítico"*. O START das etapas é
> `superpowers/plans/2026-11-27-rebalanceamento-etapas-START.md`; este arquivo é o mapa. **05/12: o rebalanceamento
> FECHOU (etapas 0–5)** e foi juntado ao `main`; a próxima sessão começa pelo 🧭 do `HANDOFF.md` e pelo START
> `superpowers/plans/2026-12-05-playtest-START.md`. As leis de trabalho (§1) seguem valendo para tudo.

## 1. As leis de trabalho (a lição de 27/11)

1. **Antes de propor sobre um tema, ler o histórico inteiro dele:** o documento de ORIGEM dele (as cartas:
   `sistema_de_cartas_skills_shoot_em_up_v2.md` na raiz; o jogo: `docs/GDD.md`), as specs, os STARTs, as memórias e as
   transcrições (`~/.claude/projects/C--Users-Henrique-Documents-Projetos-folder-AlienWorld-resmater/*.jsonl`; a do
   rebalanceamento de 21/11 é a `9b2bd212…`). Conferir o código de hoje.
2. **Análise minha não é decisão dele.** Toda afirmação com a fonte: medido / código / conta de papel / decisão dele.
   Número sem medida é marcado como meu. Nunca inventar alvos.
3. **Medir antes de mostrar, e conferir a medida contra outra independente.** Em 27/11 mostrei números errados porque
   `body.reset` deixa a caixa Arcade no canto do quadro até o próximo passo da física (use `updateFromGameObject()`), e o
   Arcade ARREDONDA a metade de um corpo circular (`halfWidth`).
4. **Rodar o barato antes de aplicar** (testes, `scripts/_rebalance/sim-draft.mts` em segundos) para ver efeito colateral.
5. **Ir de leve, uma mudança por vez.** Ele: *"O que temos hoje já é bom, não estou fazendo rebalanceamento porque está
   quebrado"*. Nada de medição grande sem ele pedir.
6. **O que ele aprovou não se mexe sem mostrar o registro e perguntar** (as lutas dos chefões, os corredores da F4).
7. As de sempre: commits só no nome dele, SEM Co-Authored-By; nunca empurrar para o `legacy`; não editar `src`/`.html`
   enquanto ele joga; conversa em pt-br, código e raciocínio em inglês.

## 2. A ordem do rebalanceamento (dele, 27/11)

1. ✅ **As cartas** (27/11): a raridade por IMPORTÂNCIA (6 comuns · 9 incomuns · 5 raras · 4 épicas; o Tiro Pesado é a
   épica sem requisito), o Casco com no máx. 3 golpes por fase, o Triplo exige o Duplo, o Elétrico 1,2 s imune depois da
   trava, o Drone incomum.
2. ✅ **As hitboxes** (27/11, ele aprovou jogando: *"Ficou bom assim"*): a nave colide pelo DESENHO do casco, 2 px de perdão,
   contra o desenho de inimigos, tiros, destroços e terreno; a borda da F4 e a caverna mordem o casco. **As lutas de chefão
   ficam como estavam** (`GameScene.emLuta`), **menos a Torre**, que ele pediu com os 2 px (o círculo do cometa foi para
   cima da bola).
3. ✅ **Popular as fases** (28/11, aprovado jogando): o ENXAME de drones em NUVEM na F2/F3/F4, cheio e em sequências de
   três; a escada de vida (batedor e sonda 2·3·4·5, drone e kamikaze 2 sempre, pesados e elites iguais; o que o chefão
   solta fica como está).
4. ✅ **O draft e os números das cartas** (fechou 01/12, aprovada jogando, `67002a5b`)**:** ✅ o CATÁLOGO ENXUTO (28/11, 24 → 20: sem Míssil, Flare e Propulsores; o Em
   Cadeia dentro da Combustão; os níveis II; árvores de 2 andares; a Cadência +30% máx. 2). ✅ **O DRAFT** (29/11,
   implementado e commitado — spec `specs/2026-11-29-draft-mesas-rerrolagem-design.md`): a mesa que lê a mão (×3), as 9
   mesas (F3 t50, F4 t88), a rerrolagem paga com estrelas (o estoque da campanha; o 1-UP intocado; ☆☆☆ → ♦ na HUD,
   `[R] REROLAR ★ N` na mesa). ⏭️ **A AGORA: as letras A, C, D, E da passada de 29/11** (START § "A PASSADA DE 29/11 —
   TUDO JUNTO"; a B virou o caminho A); depois o número do Drone, o 1,2 s do Elétrico, o fogo (mais fraco que o elétrico
   na nuvem) — medidos no sandbox (`?sandbox`, painel M); os efeitos contra o chefão, reduzidos (a decisão dele de 21/11
   nunca feita); a folha do símbolo da vida (♦ / coração / nave).
   ✅ **01/12 — as letras C, D, E respondidas e o registro conferido** (START § "AS DECISÕES DELE DEPOIS DA CONFERÊNCIA"):
   os efeitos contra o chefão **confirmados** (reduzidos, só dano, sob o teto); mais drones **F2–F4** (a F4 em alguns
   lugares, a F1 não); o Elétrico nos elites **sem desfazer o escudo**; o fogo fica; o símbolo da vida = **o coração**.
   Tarefas: os efeitos no chefão, os drones, a cadência do Drone (27/11, nunca aplicada), a Sobrecarga sem o Arco (medir),
   a marca dos níveis II, o coração.
   ✅ **01/12 — O EXPLOSIVO NO CHEFÃO FEITO** (sem commit; spec `specs/2026-12-01-explosivo-no-chefao-design.md`): só a
   explosão do tiro chega ao chefão, uma vez por tiro, sem estilhaços, sob o teto — ×0,5 (Torre, Capitânia, Serpente) e
   ×0,3 (Guardião, Besta); e, medido pelo robô, **o teto do Guardião ×5 → ×4** (a mão real colava no ×5; com ×4 a luta
   volta aos tempos aprovados).
   ✅ **01/12 — O RESTO DA ETAPA 4 FEITO** (sem commit; START § "OS NÚMEROS DA ETAPA 4 E A PERGUNTA DA TRAVA"): a
   Sobrecarga sozinha não fazia nada na nuvem → o pulso 30 → 40 px (sozinha = a Combustão sozinha); o Drone 1,2 → 0,8 s;
   a trava Combustão × Sobrecarga medida e desaconselhada (as cadeias disputam os mesmos drones); as médias da F2/F3
   16 → 20 e uma média nova na F4 (t30); o coração no lugar do ♦; os níveis II em três propostas (`?nivelII=a|b|c`).
   ✅ **01/12 — a marca dos níveis II: ele escolheu A + C** (o selo "II" no canto de cima à direita do visor, onde a
   seta do desenho dele aponta — fora da arte —, e a linha "EVOLUI · <mãe>" em dourado) — aplicada de vez, a chave saiu.
   Depois, ainda em 01/12, **a MOLDURA DE EVOLUÇÃO** no lugar do selo (ele: *"Vamos de A com o brilho que passa da B"*):
   a etiqueta "↑ EVOLUÇÃO II" entre o visor e a plaqueta, as setas ^^ douradas nas bordas laterais, um brilho que passa
   pela arte a cada ~3 s; o "EVOLUI" fica.
   ✅ **01/12 — a trava Combustão × Sobrecarga: ele decidiu SEM TRAVA** (*"não vamos travar então"*).
   ✅ **01/12 — AS FASES POPULADAS** (sem commit; START § "AS FASES POPULADAS"; os quatro lugares que ele marcou): F2
   nuvem média nova em t62 (+6 s: a mesa do meio 76, a Capitânia 116); F3 a fila de t57 → nuvem média e uma nova em
   t22,5 (sem mudar tempo); F4 nuvem média nova em t17 (+5 s: a mesa do meio 93, o Guardião 123).
   ✅ **01/12 — APROVADO JOGANDO** (*"Ficou perfeito.... testei e as novas levas de drones ficaram boas, a luta com
   guardiao + besta ficou boa"*): a moldura de evolução, as fases populadas, o Guardião e a Besta. A etapa 4 FECHOU —
   commitada e empurrada: `67002a5b` (código) + `21db1c53` (docs).
4b. ✅ **O rumo do chefão — FECHOU 30/11** (decisão dele, 28/11; ✅ o TETO implementado e commitado em 29/11 — spec
   `specs/2026-11-29-teto-de-dano-e-bomba-design.md`: janela de 3 s, ×2·×3·×4·×5, a bomba A′, a espoleta de proximidade, a
   de pânico fora): o TETO DE DANO POR SEGUNDO em cada chefão (o de Enter the Gungeon), cada
   ato acontece (a Torre e a Capitânia travam no limiar), a vida com a mão REAL de cada chefão (1·3·5·7 cartas) pelos
   robôs. Os fatos: só a arma chega ao chefão (`montarArma`); o teto de cartas é 7 (humana) / 8 (alien).
4c. ✅ **O CAMINHO A** (30/11, decidido por ele, feito enquanto ele estava fora, aprovado jogando e commitado `5ee7d0e4` — START § "O CAMINHO A"): a
   TRAVA POR FORMA na Serpente (a cabeça só cai depois de as habilidades da forma terminarem) e na enguia (a reta final só
   depois do 1º ciclo), as vidas pelo ATO e pela MÃO REAL (Serpente A 700 · B 400 · C 100, enguia 400, Guardião 1.000,
   Besta 240; a Torre e a Capitânia ficam em 150), a enguia com barra própria e sob o teto, a vida dos ELITES (drone 20,
   sentinela 32, lula 14, larva 16), a mão `real` de dev (`?mao=real`, a 5ª da tecla 8). A lição: o teto de 29/11 nunca
   tocou a mediana (15,2/s contra 18 e 22,5) — some o caso do meio antes de dizer "segura"; e a mediana de dev é uma mão
   de fim de F4, não serve de régua na Torre, na Capitânia nem nos elites da F2/F3. ✅ **A passada de 30/11 aprovada
   jogando (A a F)**, com três consertos dele: a trava virou da CABEÇA QUE CAI (a ciano cai logo depois do raio dela — o
   gás é da verde e da laranja); a placa do rombo (a cópia da placa da enguia empatava em profundidade com a da Serpente e
   sumia com a raspagem e o fogo dos canos — provado na TELA contra o último commit); o Incendiário não acende mais o gás
   no 1º toque (esquenta o termômetro ×2).
4d. ✅ **A ARANHA DO CASCO NA ARENA DO GOLFINHO** (30/11, com ele; spec `specs/2026-11-30-aranha-arena-design.md`; a
   pendência de 10/11): o relógio não passa de 71,5 enquanto ela vive, a barra curta do golfinho, a mesa sempre sai; o
   tranco do Tiro Pesado fica e ela volta ao posto; depois do salto volta ao posto; vida 50 → 70; `?fase=aranha&mao=real`.
   A lição dele: minichefe que segura MESA não foge (a lula não segura; o golfinho sim).
5. ✅ **A passada geral dele pelas fases — FECHOU 05/12** (START `plans/2026-12-04-etapa5-passada-START.md`, spec
   `specs/2026-12-04-passada-etapa5-design.md`): quatro rodadas, aprovadas jogando, commitadas e empurradas
   (`7ffcceae`). As trocas de chefão mascaradas (a fumaça, o apagão), as bordas (o tiro que para nelas, o ímã com o
   coice), os enxames rápidos, o volume, e a 4ª rodada (a subida da F1 travada, o laser que cruza a crista, o termômetro
   lento, as orbes atraídas, o último suspiro, a seta no buraco). As naves alienígenas saíram. O que sobrava, ele em
   05/12: o hitstop de 150 ms e os véus pretos ficam como estão; a vida dos chefões *"Está resolvido"* (as decisões de
   01/12 sobre a medida do robô, item 4).

**O REBALANCEAMENTO FECHOU (05/12)** e foi juntado ao `main` no mesmo dia (`060bf980` — o commit do rebalanceamento da
ordem dele). Depois: o playtest de todas as fases → o placar → o deploy (a calibragem visual foi absorvida em 01/12).

## 2½. As mesas da campanha (o código de 30/11; cada mesa = 3 cartas, escolhe 1)

| # | Quando | A mesa | Garante | Mão depois |
|---|---|---|---|---|
| 1 | F1, meio (t 79) | SUPRIMENTO ENCONTRADO | — | 1 → **a Torre com 1** |
| 2 | Cutscene 1 | CONQUISTA · A TORRE | incomum | 2 |
| 3 | F2, meio (t 70) | SUPRIMENTO ENCONTRADO | — | 3 → **a Capitânia com 3** |
| 4 | Cutscene 2 (a Doca) | CONQUISTA · A CAPITÂNIA | rara | 4 (a alien: refaz a mão em 3 + 1 + 1 extra = 5 mesas) |
| 5 | F3, meio (t 50) | SUPRIMENTO ENCONTRADO | — | 5 |
| 6 | F3, a aranha (30/11: a fase espera a morte dela — sai sempre) | DESTROÇOS DA ARANHA | incomum | 6 → **a Serpente + enguia com 6** |
| 7 | Cutscene 3 | CONQUISTA · A SERPENTE | rara (épica peso 12) | 7 |
| 8 | F4, o golfinho | O NÚCLEO DO GUARDIÃO | rara | 8 |
| 9 | F4, meio (t 88) | SUPRIMENTO ENCONTRADO | — | 9 → **o Guardião e a Besta com 9** |

O teto: 9 na humana, 10 na alien. As estrelas: 3 por fase na F1–F3 (a F4 não tem) = até 9 rerrolagens. A mediana de
dev (7 cartas) é quase a mão real da Serpente; no Guardião a campanha chega com 9. ⚠️ No treino a mesa do meio da fase
abre na hora (o relógio pula para 1 s antes do chefão) — ✅ 01/12, não mais nos atalhos de quem joga (o draft de dev:
os atalhos abrem estas mesas antes do estágio, esta tabela é a régua de quantas); com os robôs segue igual.

## 3. Onde está cada coisa

| O quê | Onde |
|---|---|
| A ordem, o feito, o que vem | `superpowers/plans/2026-11-27-rebalanceamento-etapas-START.md` |
| A análise das cartas (21/11) e as decisões dele daquele dia | `superpowers/plans/2026-11-21-rebalanceamento-START.md` §1–§3 |
| A hitbox: o plano e o registro inteiro | `superpowers/plans/2026-11-27-hitbox-pelo-desenho.md` |
| A folha da hitbox (as naves, as opções, as medidas) | `superpowers/folhas/2026-11-27/hitbox/folha.html` |
| A medição das lutas (o "antes" dos chefões, 108 lutas) | `superpowers/folhas/2026-11-26/medicao/` · spec `specs/2026-11-26-medicao-das-lutas-design.md` |
| O código da colisão | `src/systems/colisao/` · `GameScene.colisoesPeloDesenho` / `emLuta` / `naveMorde` |
| Os números das cartas | `src/data/numerosCartas.ts` · o catálogo `src/data/catalogoCartas.ts` |
| A trava por forma e a enguia (30/11) | `src/entities/serpente/trava.ts` · `BossSerpente` (`cortarPeloLabio`, `pisoForma`, `atualizarBarra`, `quemTeto`) · `enguia/vida.ts` (`cicloInteiro`) · testes `test-serpente`, `test-enguia-porte` · sondas `scripts/_serpente/_trava-forma.mjs`, `_ciclo-formas.mjs`, `_ciclo-enguia.mjs`, `_labio-camada.mjs` · o robô `scripts/_rebalance/robo/piloto.mjs --mao real` |
| A vida dos elites e a mão real (30/11) | `src/data/numerosElites.ts` · `src/dev/maos.ts` (`MAO_REAL`) · a sonda `scripts/_elites/_ttk.mjs` |
| A aranha na arena do golfinho (30/11) | `EnemySystem.updateAranha` (o posto, `ARANHA_VOLTA_*`, `ARANHA_X_MAX`) · `STAGE_3` (`miniboss` `seguraEm: 71.5`) · `GameScene` (`aranha`, `barraAranha`, `encerrarAranha`, `devSalto`) · `src/systems/BarraCurta.ts` · `src/dev/fasesDev.ts` (`MOMENTOS_DEV`) · `maos.ts` (`MAO_REAL_ARANHA`) · sondas `scripts/_elites/_aranha-arena.mjs`, `_ttk-aranha.mjs` |
| A prova de CAMADA na tela (30/11, a placa) | uma cópia do último commit na porta 5174 (`git archive HEAD src index.html tsconfig.json vite.config.ts package.json` + junções de `public` e `node_modules`) · `scripts/_serpente/_comparar-labio.mjs <porta> <saída>` (as mesmas horas do relógio da enguia) · `_quem-cobre.mjs` (quem cobre um ponto da tela) |
| O gás e o Incendiário (30/11) | `src/entities/serpente/gas.ts` (`esquentar`) · `HAB.gas.termoCarta` · o teste da carta no `test-serpente-hab` |
| O teto de dano e a bomba (29/11) | `src/tetoDeDano.ts` · `GameScene.janelaDoChefe` · `bombaRegras.ts` (`proximidade`) · `Bombas.perto` · testes `test-teto-dano`, `test-bomba-regras`, `probe-bomba-queda`, `scripts/_teto/_probe-teto.mjs --chefe` |
| O draft (29/11): o sorteio, o estoque de estrelas, a rerrolagem | `src/draft.ts` · `src/estoqueEstrelas.ts` · `cartas.rerrolagemDa` · `CartasScene` (a linha do R) · `pecas.ts` (☆☆☆ → ♦) · testes `test-draft`, `test-estoque-estrelas`, `scripts/_draft/_probe-rerrolagem.mjs` · dev `?estrelas=N` |
| O explosivo no chefão (01/12): o único efeito que chega ao chefão | `NUMEROS.explosivoNoChefe` · `CartasEmJogo.aoAcertarChefe` · `GameScene.bulletHitBoss` · `ExplosaoDoJogador.explodir` (`noChefe`: sem estilhaços) · sonda `scripts/_explosivo/_probe-explosivo-chefe.mjs` (`--fotos`) · folha `folhas/2026-12-01/explosivo/camada.png` |
| O draft de dev (01/12): os atalhos abrem as mesas reais, a rerrolagem livre, a mão no retry | `src/dev/draftDevRegras.ts` (puro) · `src/dev/draftDev.ts` (`comDraft`, `draftLigado`) · `MenuScene` (as teclas) · `atalhoFase.ts` · `cartas.rerrolagemDa` · `GameScene` (`maoDeEntradaDev`) · testes `test-draft-dev`, `scripts/_dev/_probe-draft-dev.mjs` (`?draft=1`; os robôs não veem o draft) |
| O catálogo enxuto, o rumo do chefão (28/11) | o START §4, "O RUMO DO CHEFÃO", "O CATÁLOGO ENXUTO" · as fotos `scripts/_cartas/_probe-telas.mjs` · a simulação `scripts/_rebalance/sim-draft.mts` (`CATALOGO=`, `CADENCIA=`) |
| O enxame (a nuvem de drones) e a escada de vida (28/11) | `src/systems/enxame.ts` · o evento `enxame` do `StageDirector` · `src/data/vidaInimigos.ts` · as medidas em `scripts/_enxame/` |
| As leis dos inimigos | memórias `elites-pressionam-sem-punir`, `inimigos-unidos-de-proposito`, `ataque-bullet-hell-geometrico`, `nada-atras-da-nave` |

## 4. Os testes desta frente (rodar com `npm run dev` no ar)

Puros: `test-catalogo-cartas`, `test-numeros-cartas`, `test-sandbox-arvore`, `test-cartas-regras`,
`node --experimental-transform-types scripts/test-mascara-pixel.mjs`, `test-dev-atalhos` (idem).
`test-enxame`, `test-sonda-ondas`, `test-vida-inimigos` (28/11; os três com `--experimental-transform-types`).
Em jogo (um navegador por vez): `test-casco-teto-jogo`, `test-cartas-saidas-jogo`, `test-colisao-desenho-jogo`,
`test-colisao-cenario-jogo`, `test-casco-morde-jogo`, `test-torre-cometa-jogo`, `test-colisao-furo-jogo` (28/11).
Dos controles (28/11, sem o flare e o míssil): `test-controles`, `test-mapas`, `test-preferencias`, `test-pausa`; em jogo
`probe-arquivo`, `probe-sandbox`, `probe-teclas`, `probe-cartas-novas`.
⚠️ `test-guardiao-lava-jogo` falha em (60, 60) **desde antes** (conferido no commit `b16b2d34`): não é regressão.
⚠️ `test-pausa-jogo` falha em "the menu has its keyboard back" **desde antes** do catálogo enxuto (conferido em 28/11).
⚠️ `test-som` falha no catálogo (linhas que faltam no `docs/SONS.md`, volumes da Besta acima de 1) **desde antes** de 30/11
(os arquivos de som não mudaram). `probe-elites`, `probe-stage3`, `probe-stage4` quebrados desde antes (conferido com
`git stash` em 30/11). Em jogo, de 30/11: `scripts/_elites/_aranha-arena.mjs`, `test-dev-teclas-jogo` (consertado).
