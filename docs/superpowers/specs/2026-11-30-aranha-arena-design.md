# A ARANHA DO CASCO NA ARENA DO GOLFINHO (30/11)

> A pendência de 10/11 (*"a aranha NUNCA sai sozinha … fica até morrer, inclusive na luta da Serpente"*; ele: *"podemos
> deixar assim"*, anotado para o rebalanceamento: dar-lhe uma saída) e a queixa de 30/11: *"como elite, está sendo
> obliterada em fração de segundos"*. Eu propus uma fuga (como a da lula); ele corrigiu: *"a Lula não segura a mesa....
> o golfinho é um elite que fica atacando até matá-lo, certo? Pode ser que fique melhor assim com a aranha"*. Decisões
> dele, 30/11: **o modelo do golfinho** (*"pode ser o modelo do golfinho"*); **o tranco do Tiro Pesado fica, e ela volta
> ao lugar dela** (*"faça com que ela se movimente para o lugar dela, além de manter o comportamento atual"*); **a vida
> 50 → 70** (*"pode ser"*).

## 1. A medida (antes, `scripts/_elites/_ttk-aranha.mjs`)

O sandbox com a aranha sozinha na F3, a nave parada na linha dela, atirando sempre. O ciclo dela: entra andando
(estaciona aos 3,2 s), leque de 3 a cada 2,6 s, aos 6,1 s avisa o salto, aos 7,7 s pousa com o anel de 6; o próximo
salto 6–8 s depois.

| Mão | Vive (do 1º golpe) | O que ela faz |
|---|---|---|
| sem cartas | 11,9 s | 4 leques, 1 salto |
| a real na hora dela (Duplo, Duplo II, Cadência, Explosivo, Casco) | 7,2 s | 2 leques, o salto e o anel; morre logo depois do pouso |
| a real da Serpente (+ Incendiário) | 6,4 s | morre no pouso |
| a mediana de dev | 2,7 s | 1 leque; morre ao estacionar, sem salto |
| a forte | 3,1 s | 1 leque; nem estaciona |

O "fração de segundos" é a mediana de dev (uma mão de fim de F4). Com a mão real ela mostra tudo uma vez, sem folga.

## 2. O que entra

### 2.1 A arena (o modelo do golfinho)
- O evento `miniboss` da F3 ganha `seguraEm: 71.5`: enquanto ela viver, o relógio da fase não passa de 71,5 (a 1ª nuvem
  de drones é em t72). O mundo segue rolando (o casco, a física, as armas); só o roteiro, a aproximação, a barra de
  progresso e os pontos por tempo esperam — a mesma linha do golfinho (`GameScene`, a arena dele).
- O respiro (t63–72) já é vazio: a trava só age se ela passar dele viva. Ela nunca mais chega às nuvens nem à Serpente.
- A mesa "DESTROÇOS DA ARANHA" (garante incomum) não muda: abre na morte, e agora toda campanha a tem.
- A tecla 5 de dev (pular para o chefão) encerra a aranha antes, como encerra o golfinho (a arena nunca prende a fase).

### 2.2 A volta ao lugar
- O lugar dela é o posto da chegada (x ≤ 306). ⚠️ 30/11, noite — ele: *"ela está indo muito para frente, deixando o
  jogador um pouco encurralado no canto esquerdo"*: até ali ela ficava onde pousava (x 150–300); agora, depois do pouso,
  ela volta ao posto, de costas, a 58 px/s (as pernas na mesma proporção), ~2,6 s — o salto é um bote, não uma mudança de
  lugar.
- O tranco do Tiro Pesado continua igual (empurra a posição, metade do de um inimigo comum). Empurrada para a direita do
  lugar dela, ela volta andando (a velocidade dela, 30), e para ao chegar.
- A volta não atrasa o salto: se o salto vence durante a volta, ela para, avisa e salta (antes o salto esperava ela
  estar parada). Sem isto, o relógio preso + uma mão com Tiro Pesado podiam empurrá-la para fora da tela: inacertável,
  e a fase presa.

### 2.3 A barra curta
A do golfinho (*"a cara da do chefão, mais curta: a promessa de que esta luta é menor que a final"*): 100 px, na altura
da barra do chefão, as cores do inimigo. Aparece quando ela nasce (pelo roteiro; no sandbox não), some na morte. É o que
diz ao jogador que a fase espera por ela.

### 2.4 A vida: 50 → 70
Sem fuga, a vida sobe sem castigar a mão fraca (ela só leva mais tempo; a mesa sai igual). Conta minha, sobre a medida:
a mão real na hora dela (~7/s) a mata perto do fim do respiro (t72) — a entrada, os leques, o salto com o anel e o
começo do 2º ciclo; sem carta de arma ~17 s (dois saltos); a mediana ainda antes do salto (esperado: não é a régua).

### 2.5 O atalho de dev: `?fase=aranha&mao=real`
A F3 em t59 (2 s antes do nome, 3 s antes dela), fora do treino: o casco já à vista no ponto do percurso do Ato 2 (não
na proa), o céu do casco, o som do casco; a mesa do meio da F3 (t50) conta como tirada (a mão é a de dev). A mão `real`
aqui é a da hora dela: a da Serpente sem o Incendiário (a carta da mesa dela) — 5 cartas. A tecla 8 reabre no mesmo
salto.

## 3. Os testes
- `test-dev-atalhos`: `?fase=aranha` (estágio 3, o salto), a mão real da aranha legal e com 5 cartas.
- `_ttk-aranha.mjs` (sandbox): a mão real — ela solta o anel antes de morrer; com o Tiro Pesado ela nunca passa da borda
  e volta ao lugar.
- `_aranha-arena.mjs` (o jogo de verdade, pelo atalho): sem atirar, o relógio para em 71,5 enquanto ela vive e nenhum
  drone da nuvem nasce; a barra visível; ela morta → a mesa abre, o relógio anda e a nuvem chega.
- O typecheck.

## 4. O que foi feito (30/11; aprovado jogando e commitado em `5ee7d0e4`)

⚠️ Depois que ele jogou (30/11, noite): o posto deixou de mudar no pouso — ela volta a ele (`ARANHA_VOLTA_VEL` 58,
`andarAranha`/`pararAranha`); `_aranha-arena.mjs` mede as voltas (2,6 s) e o tempo perto da nave (19 %). TUDO OK.

- `src/systems/EnemySystem.ts`: a vida 70; o lugar dela (`aranhaPosto`: a chegada em x ≤ 306 ou o pouso); a volta quando o
  tranco solta (`ARANHA_VOLTA_MS` 600) ou já perto da borda (`ARANHA_X_MAX` 340); o salto não espera mais ela estar parada;
  `empurrar` marca `empurradaEm`.
- `src/systems/StageDirector.ts`: `{ t: 62, type: 'miniboss', seguraEm: 71.5 }`.
- `src/scenes/GameScene.ts`: a aranha do roteiro guardada; o relógio preso por ela como pelo golfinho; a `BarraCurta`
  (`src/systems/BarraCurta.ts`, a do golfinho); a tecla 5 a retira calada; o salto de dev (`devSalto`) com o casco à vista
  no ponto do percurso (`Parallax.cascoJaAVista`, que o `cascoNaProa` passou a usar) e o céu do casco; a tecla 8 reabre no
  mesmo salto. `CartasEmJogo.saltouPara`: a mesa do meio que ficou para trás conta como tirada.
- `src/dev/`: `MOMENTOS_DEV.aranha` (t59), `MAO_REAL_ARANHA`, `maoPorNome(…, naAranha)`, o painel da tecla 8 com "a real na
  aranha".

Medido:

| | Antes (vida 50) | Agora (vida 70) |
|---|---|---|
| a mão real na hora dela (sandbox) | 7,2 s, morre no pouso | 8,45 s: o anel e mais 1,65 s (3 leques) |
| sem cartas | 11,9 s, 1 salto | 16,8 s, 2 saltos (6 leques) |
| a mediana de dev | 2,7 s, sem salto | 3,9 s, sem salto (esperado) |
| a mão real, no jogo (`?fase=aranha`) | — | morre em t71,0 (o relógio não chegou a prender) |
| Tiro Pesado, no jogo | — | empurrada até 24 px, volta ao parar o tiro, x máx 329 |

`_aranha-arena.mjs` TUDO OK; `test-dev-atalhos`, `test-dev-teclas-jogo` (consertado: 5 botões, e o ESC esperando o quadro
que retoma a fase), `test-som-inimigos-jogo` (o salto da aranha) e os testes puros verdes (o `test-som` falha no catálogo
e nos volumes da Besta — antigo, os arquivos de som não mudaram); typecheck limpo.
