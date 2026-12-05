# O DRAFT DE DEV — os atalhos abrem as mesas (01/12)

> A origem (ele, 01/12): *"O nosso proprio sistema dev complicou um pouco nossos testes… Os atalho continuam iguais, mas a
> lógica das cartas muda. Quando utilizarmos o atalho para qualquer fase ou boss, antes de iniciar o estágio escolhido,
> vai abrir a mesa e vamos poder escolher quantas cartas aquele estágio nos daria no game normal. Assim fica mais fiel a
> uma mão de um jogo que outra pessoa jogaria."* — a rerrolagem: *"eu sou o dev do jogo, eu posso rerrolar quantas vezes
> eu quiser durante os testes de dev"* — e o zerar: *"sempre que eu sair ou estiver no menu e for para algum estágio com
> as teclas, zere qualquer carta… Simples"*.

## 1. O que é

Uma ferramenta SÓ DE DEV, que vai ser apagada antes da build final: tudo sob `import.meta.env.DEV` (o Vite tira da
build). Apagar = remover `src/dev/draftDev.ts` e as chamadas dele.

O problema de hoje (código): os atalhos entram com uma mão PRONTA (`src/dev/maos.ts`: a `mediana` é uma mão de fim de
F4; a `real` é UMA média da simulação) ou com a mão que sobrou na sessão (o registro guarda `cartas` e
`cartasCheckpoint` até o refresh; numa F2+ o `entrarNaFase` devolve o checkpoint velho). E no treino a mesa do meio da
fase abre na hora (o achado de 30/11).

## 2. As regras

1. **Zerar.** Todo atalho de estágio (as teclas do menu e o `?fase=`) zera `cartas` e `cartasCheckpoint` antes de
   qualquer coisa. Nada de uma partida anterior passa.
2. **As mesas antes do estágio**, quantas aquele ponto daria na campanha (a tabela §2½ do
   `docs/CONTEXTO-REBALANCEAMENTO.md`, o código de 30/11):

   | Atalho | Estágio | Mesas |
   |---|---|---|
   | `B`, `?fase=torre1/torre2` | a Torre (treino) | 1 |
   | `V` | a F2 do começo | 2 |
   | `C`, `?fase=capitania1/capitania2` | a Capitânia (treino) | 3 |
   | `M` | a F3 do começo | 4 |
   | `?fase=aranha` | a F3 em t59 | 5 |
   | `N`, `?fase=serpenteA/B/C`, `?fase=enguia` | a Serpente (treino) | 6 |
   | `L` | a F4 do começo | 7 |
   | `K`, `?fase=guardiao1/2/3`, `?fase=besta1/2/3` | o Guardião e a Besta (treino) | 9 |

3. **Cada mesa é a real daquele ponto**, na ordem da campanha, com o título, a fase, a garantia e os pesos do código
   (`CartasEmJogo.abrirMesa`, `aoMorrer`, `aoMorrerGuardiao`; `mesaDaCutscene` nas interludes), e o sorteio do jogo
   (`sortearDaMao`: a mesa que lê a mão, ×3 na continuação). O título ganha o contador (`· 3/6`).

   | # | Título | Mesa |
   |---|---|---|
   | 1 | SUPRIMENTO ENCONTRADO | fase 1 |
   | 2 | CONQUISTA · A TORRE | fase 2, garante incomum |
   | 3 | SUPRIMENTO ENCONTRADO | fase 2 |
   | 4 | CONQUISTA · A CAPITÂNIA | fase 3, garante rara |
   | 5 | SUPRIMENTO ENCONTRADO | fase 3 |
   | 6 | DESTROÇOS DA ARANHA | fase 3, garante incomum |
   | 7 | CONQUISTA · A SERPENTE | fase 4, garante rara, épica peso 12 |
   | 8 | O NÚCLEO DO GUARDIÃO | fase 4, garante rara |
   | 9 | SUPRIMENTO ENCONTRADO | fase 4 |

4. **A rerrolagem é livre**: `R` rerrola sem custo e sem limite (a linha mostra `[R] REROLAR ★ ∞`); o estoque de
   estrelas não é lido nem gasto. Vale em TODA mesa de uma partida que nasceu de um atalho (com ou sem `?mao=`) — as do
   draft e as que abrem depois, dentro da fase ou na cutscene (o meio da fase, a aranha, o golfinho, a conquista). A campanha pelo ENTER fica
   como o jogo (é nela que a letra A da passada de 29/11 testa o preço da rerrolagem).
5. **A mão escolhida é a mão de entrada** do estágio (o caminho do `devMao` de hoje, `GameScene.create`). Morrer devolve
   a mesma mão; o draft não recomeça. ⚠️ Na F1 o `entrarNaFase` zera a mão em todo retry (`src/cartas.ts:62`) — hoje a
   Torre de treino já perde a carta do `?mao=` ao morrer. O retry passa a levar a mão de dev junto (as três saídas:
   REINICIAR da pausa, TENTAR DE NOVO da derrota, a `GameOverScene`).
6. **No treino a mesa do meio da fase conta como tirada** (ela já está entre as do draft) — como o `saltouPara` do
   `?fase=aranha`. Nos estágios do começo (`V`, `M`, `L`) ela abre no tempo dela, como no jogo.
7. **Enquanto as mesas do draft estão abertas, o menu fica pausado** (as teclas dele param: o ENTER da mesa não pode
   começar uma campanha). O ESC numa mesa abre a pausa dela; SAIR volta ao menu, sem estágio.

## 3. O que fica igual

- **`?mao=` na URL pula o draft**: a mão é a da URL, como hoje.
- **A tecla 8** (troca a mão e reinicia na mesma fase do chefão, sem draft) e **a tecla 7**.
- **Os robôs**: com `navigator.webdriver` (o Playwright) nada desta spec acontece — nem o zerar, nem as mesas, nem a
  rerrolagem livre. Os ~50 scripts que apertam as teclas do menu ou abrem `?fase=` seguem iguais. A sonda desta spec
  liga o draft com `?draft=1`.
- Fora do escopo: o `?serpente=` (o cenário da enguia e da fusão, das sondas), o sandbox (`X`), as cutscenes de dev
  (`I`, `O`, `P`, `F`), a nave alien (os atalhos são da humana).

## 4. Onde

| O quê | Onde |
|---|---|
| A lista das 9 mesas e quantas cada atalho abre (puro, testável no node) | `src/dev/draftDev.ts` |
| As mesas encadeadas sobre o menu, e depois o `scene.start('Game', { devMao })` | `src/dev/draftDev.ts` (o padrão do `resetDaAlien`, `src/cartas.ts:190`) |
| As teclas do menu passam pelo draft | `MenuScene` (o bloco `import.meta.env.DEV`) |
| O `?fase=` passa pelo draft (sem `?mao=`) | `src/dev/atalhoFase.ts` |
| A marca "partida de atalho" e a rerrolagem livre | o registro (`devAtalho`), lido em `rerrolagemDa` (`src/cartas.ts:96`); apagada quando a campanha começa pelo menu |
| O `★ ∞` | `CartasScene` (a linha do R) |
| A mesa do meio tirada no treino | `CartasEmJogo` (como o `saltouPara`) |
| O retry com a mão de dev | `GameScene` (as três saídas do retry) |

## 5. Os testes

- **Puro (novo):** quantas mesas cada atalho abre (1 · 2 · 3 · 4 · 5 · 6 · 7 · 9) e que são as certas, na ordem, com a
  garantia e os pesos de cada uma.
- **Em jogo (nova sonda, `?draft=1`):** o atalho zera uma mão deixada no registro; abre o número certo de mesas; a
  rerrolagem não gasta estrela; o estágio começa com a mão escolhida; morrer na Torre devolve a carta; no treino a mesa
  do meio não abre.
- **Sem mudança:** `test-dev-atalhos`, `test-dev-teclas-jogo`, `test-casco-teto-jogo`, `_elites/_aranha-arena.mjs`, o
  typecheck.
