# SPEC — O DRAFT: A MESA QUE LÊ A MÃO, AS 9 MESAS E A REROLAGEM PELAS ESTRELAS (29/11)

> Etapa 4 do rebalanceamento, 2ª parte (a 1ª foi o catálogo enxuto de 28/11). START
> `plans/2026-11-27-rebalanceamento-etapas-START.md` · mapa `docs/CONTEXTO-REBALANCEAMENTO.md`.
> Ele pulou a passada de 29/11 (*"vamo seguir para as mesas e rerrolagem, depois eu verifico tudo junto"*): a passada do
> START (§ "A passada dele") fica para depois desta etapa, junto com o que esta spec mudar.

## 1. De onde vem

- **O documento dele** (`sistema_de_cartas_skills_shoot_em_up_v2.md`): §3 — 1–2 escolhas POR FASE além das recompensas de
  chefão, 6–10 cartas na campanha; §4 — 3 cartas, escolhe 1; §15 — a mesa do minichefe da F3 com *"cartas de
  efeito/sinergia"*, a do minichefe da F4 com *"cartas fortes relacionadas à build atual"*; §18 — sem *"moedas específicas
  para upgrades"*; §21 — *"simples de implementar, simples de explicar"*.
- **A decisão dele de 21/11:** *"aumentar o número de vezes que a mesa aparece. Fazer o sistema que existe em muitos jogos
  de cartas que é: rolar novamente a mesa para tentar a sorte com outras cartas"*. O custo nunca tinha sido decidido.
- **A conversa de 29/11** (o mesmo método da crítica do catálogo de 28/11: comparar com o gênero, o documento dele e o
  código, simular antes de opinar). Ele: *"Bem explicado, mantendo esse raciocínio"*; a estrela como moeda foi ideia DELE
  (*"a estrela pode ser a moeda de troca para o rerroll"*); a opção A e a pergunta da confusão visual, dele; *"Sim, seguem
  como propôs, pode escrever a spec"*.

## 2. Os fatos de hoje (código, 29/11)

- **7 mesas**: o meio da F1 (`MESA_NO_TEMPO`), a Torre (cutscene, garante incomum), o meio da F2 (t70), a Capitânia
  (Doca, garante rara), a aranha (F3, garante incomum), a Serpente (cutscene, garante rara, épica a peso 12), o golfinho
  (F4, garante rara). Cartas na mão: Torre 1 · Capitânia 3 · Serpente 5 · Núcleo 7 (a alien +1).
- **O sorteio** (`src/cartas.ts` `sortear`): peso por raridade de CADA carta (comum 50 · incomum 32 · rara 14 · épica 4),
  o garantido primeiro, sem olhar a mão além da elegibilidade (`max`, `requer`, `excluiSe`, `semF1`).
- **As estrelas** (`src/pecas.ts`): 3 por fase na F1, F2 e F3, de PORTADORES marcados a 25/50/75% do caminho até o
  chefão; tocadas, enchem as 3 casas do canto da HUD; 3 de 3 = +1 vida SÓ na fase seguinte (e nos retries dela). A F4 não
  tem.
- **As vidas** (`GameScene.ts:790`): cada fase começa com 3 + Vida Extra (carta, +1 em toda fase) + o 1-UP; perder todas
  repete a fase (cartas e placar da entrada), sem limite. Não há teto no código; o máximo na entrada é 5. O GDD §8 diz
  *"3 por run na campanha"* — desatualizado (são 3 por tentativa de fase).

## 3. A crítica (29/11, resumida — análise minha, aprovada por ele)

- A minha frase de 28/11 (*"o gargalo agora é o draft"*, 45% chegam ao topo de uma árvore) era de um robô que escolhe AO
  ACASO. Um jogador que monta build já chega ao topo de alguma árvore em **88%** das campanhas hoje. O raro é a ÉPICA do
  topo (Combustão, Sobrecarga ~24%) e IR ATRÁS de uma carta (quem caça a Combustão: 41%).
- O problema é que **o sorteio não sabe o que você está montando** — o Hades puxa o deus em que você investiu, o Vampire
  Survivors pesa o que você tem, e o §15 dele já pedia isso nos minichefes.
- Ficaram de fora, com o porquê: **pular a mesa** (aqui toda carta só soma, não há baralho a diluir); **banir carta** (20
  cartas, 9 mesas); **sortear a raridade primeiro** (testado: o Pesado sai mais e o dano no Núcleo dobra, ×3 → ×6); **a
  10ª mesa na F2** (a F2 já tem a dela, e cada mesa pausa o hack'n slash); **a estrela que troca a vida pela rerrolagem**
  (opções B e C de 29/11: um dilema que pune, ou o 1-UP aprovado sumindo).

## 4. O que entra

### 4.1 A mesa que lê a mão

No `sortear`, toda carta elegível com `requer` (a continuação de uma árvore cujo pé o jogador tem — elegível já garante
que ele tem) pesa **×3** sobre o peso da raridade. Vale em todas as mesas, no tirar do garantido e no resto. O número
mora em `numerosCartas.ts` (`NUMEROS.draft.continuacao = 3`), não no código do sorteio.

### 4.2 As 9 mesas

Uma mesa a mais no **meio da F3** e no **meio da F4** (`MESA_NO_TEMPO[3]`, `[4]`, título "SUPRIMENTO ENCONTRADO", como
as do meio da F1 e da F2). O segundo de cada uma sai da ocupação medida das fases (`scripts/_enxame/_ocupacao-fases.mjs`):
um vão do roteiro, longe das sequências de nuvens, das apresentações sozinhas e da aranha/do golfinho — como a da F2 em
t70. As mãos passam a 1 · 3 · 6 · 9 (a alien 10); o teto de cartas fica 9 na humana e 10 na alien.

### 4.3 A rerrolagem, paga com estrelas (a opção A dele)

- **O ESTOQUE:** toda estrela pega entra num estoque da campanha (no `registry`, sem teto; até 9 numa campanha). Zera na
  entrada da F1 (jogada nova), junto com o 1-UP (`reiniciarJogada`).
- **O 1-UP NÃO MUDA:** continua contando as estrelas PEGAS NA FASE (as 3 casas). Gastar do estoque nunca desfaz o 1-UP —
  as duas contas são independentes; nada a decidir entre "guardar" e "usar".
- **Na mesa:** rerrolar custa **1 estrela** do estoque e sorteia a mesa INTEIRA de novo (a mesma `Mesa`, a mesma garantia
  e os mesmos pesos), sem devolver nenhuma das 3 que estavam na mesa quando o baralho elegível tem 3 ou mais outras (com
  menos, completa com as que estavam). Pode rerrolar de novo enquanto houver estoque. Vale em todas as mesas: as do meio,
  as dos chefões, as dos minichefes e as do reset da alien.
- **O CHECKPOINT:** o estoque entra no checkpoint da fase (`entrarNaFase`), como a mão: o retry da fase devolve o estoque
  da ENTRADA (as estrelas da tentativa que morreu não ficam; as gastas nela voltam).
- **Treino e sandbox:** sem estrelas (a fase 0 não tem peças); o estoque fica como está no registry. Dev: `?estrelas=N`
  põe N no estoque na entrada, para testar a mesa.
- **A tecla:** `R` no teclado (livre na mesa) e o botão de CIMA do controle (Y/△). Só toque novo (o filtro `novo` da
  mesa), como o confirmar.

### 4.4 A leitura visual (o pedido dele: *"o que é a saída para isso se tornar natural e fácil de entender?"*)

O princípio: **um significado, uma forma, e cada conta só onde é usada.** Casas que enchem = "junte todas e ganhe algo"
(as peças de coração do Zelda, os fragmentos de máscara do Hollow Knight); ícone com número = "isto se gasta" (as moedas
do Mario); a rerrolagem só na tela de escolha (o Hades).

- **Na fase (a HUD):** as 3 casas das estrelas ficam onde estão e ganham, à direita, **uma seta e uma vida apagada:
  ☆☆☆ → ♦**. A 3ª estrela acende a ♦, junto com o aviso que já existe ("3 ESTRELAS · +1 VIDA NA PRÓXIMA FASE") e o som
  da folha 6. **O estoque NÃO aparece na HUD.** A F4 segue sem as casas.
- **Na mesa:** a linha **`[R] REROLAR ★ N`** logo acima da ajuda (a estrela é a textura `estrela-cheia`: a fonte não tem
  ★); com N = 0, apagada (a estrela a 35%, e a tecla só dá o som de "não"). O custo se lê onde é pago: a cada rerrolagem
  o número cai e pisca em ouro. (Na implementação, 29/11, o `−1★` da 1ª versão desta spec virou isso: uma linha mais
  curta, e o número que cai ensina o preço.) As casas da fase não aparecem na mesa.
- **O ensino:** na PRIMEIRA mesa com estoque > 0 da campanha, uma linha só, uma vez: *"AS ESTRELAS QUE VOCÊ PEGA PAGAM A
  REROLAGEM"*.
- O desenho (a seta, a ♦, o contador, a linha, as três vozes da tipografia) vai numa FOLHA com a HUD e a mesa de verdade,
  no tamanho do jogo, para ele aprovar ANTES do código. A medir na folha: se a faixa do topo (14 px) comporta a seta e a ♦
  ao lado das estrelas, com o medidor da mini-gun encostado nelas (`PecasEmJogo.hudEsquerda`).

### 4.5 O que fica igual

A estrela no ar, o portador (o drop dos inimigos: *"Manter o drop de inimigos?"* — mantém, é a cápsula do Gradius), o som
de cada estrela e o aviso das 3; as vidas por fase e o teto de 5 na entrada; 3 cartas, escolhe 1; os pesos de raridade;
as garantias das mesas de chefão.

## 5. As medidas (simulação de papel, 29/11 — robôs e políticas definidos por mim)

`scratchpad/sim-estrutura.mts` (40.000 campanhas; o "monta build" pega a continuação, depois a épica, depois o pé de uma
árvore; o "caçador" vai atrás da Combustão e rerrola enquanto ela não aparece):

| Estrutura | Topo de alguma árvore | Combustão / Sobrecarga (monta build) | Caça a Combustão |
|---|---|---|---|
| Hoje (7) | 88% | 24% / 23% | 41% |
| 9 mesas + lê a mão | 98% | 42% / 40% | 70% |
| + 2 rerrolagens | 98% | 42% / 39% | 82% |
| + 6 / + 9 rerrolagens | — | ~41% / ~38% | 93% / 96% |

O dano no chefão de quem monta build não muda (mediana ×3,0 no Núcleo); cresce o número de cartas — o teto de dano por
segundo (o rumo do chefão, 28/11) segura. ⚠️ Quantas estrelas um jogador pega de verdade ninguém mediu (os robôs de
26/11 não coletam). Se a rerrolagem ficar generosa demais jogando, o preço pode ir a 2 estrelas — número meu, a decidir
depois de ele jogar.

## 6. Os testes

- **Puros:** o `sortear` com o peso da continuação (a frequência da continuação ~×3 numa mão fixa) e o `evitar` da
  rerrolagem (nunca devolve as 3 quando há outras; mantém a garantia; com baralho curto, completa); o estoque no
  checkpoint (entrar, morrer, repetir; a F1 zera); `test-cartas-regras`, `test-catalogo-cartas`, `test-numeros-cartas`.
- **A simulação** `scripts/_rebalance/sim-draft.mts` passa a ter as 9 mesas, a continuação e a rerrolagem (as medidas do
  §5 a partir do repo, não do scratchpad).
- **Em jogo:** uma sonda da mesa (rerrolar com e sem estoque, a tecla e o botão, o contador, a linha do ensino uma vez só,
  o checkpoint do estoque no retry), as mesas novas da F3 e da F4 abrindo no segundo escolhido sem pegar nuvem nem
  minichefe, a HUD com ☆☆☆ → ♦ acendendo; `test-cartas-saidas-jogo`, `probe-teclas`, `probe-mesa-texto`.
- **Os de sempre:** o typecheck; ⚠️ `test-pausa-jogo` e `test-guardiao-lava-jogo` falham desde antes (não são desta etapa).

## 6½. O que foi feito (29/11, implementado inline; plano `plans/2026-11-29-draft-mesas-rerrolagem.md`)

- **O código:** `src/draft.ts` (o sorteio puro, com a continuação e o `evitar`; `cartas.sortear` é a casca),
  `src/estoqueEstrelas.ts` (o estoque, o checkpoint, o ensino), `NUMEROS.draft.continuacao = 3`, `MESA_NO_TEMPO` com
  F3 50 e F4 88, `rerrolagemDa` nas duas portas da mesa (o meio da fase e a cutscene, o reset da alien junto), a linha
  `[R] REROLAR ★ N` e o ensino na `CartasScene` (R e o botão Y; a linha se recentra quando o aparelho ou o número
  muda), ☆☆☆ → ♦ na HUD (`pecas.ts`, as texturas exportadas em `texturasDaEstrela`), `DICA.rerrolar`, `?estrelas=N`.
- **A simulação do repo** (`sim-draft.mts`) usa o sorteio do jogo: `MESAS=7 CONTINUACAO=1` reproduz a de antes (ao
  acaso 44,5% de topo, o Núcleo ×2,6); o padrão novo com `ESTRELAS=3` dá ao acaso 70,4%, "monta build" 97,5% (Combustão
  41,3%, Sobrecarga 39,7%), "caça a Combustão" 85,7%; a mão 1 · 3 · 6 · 9; "a mais forte" chega ao Núcleo com ×6,0 (era
  ×5,1) — o teto de dano por segundo segura.
- **Os testes:** `test-draft` e `test-estoque-estrelas` (novos, puros); `scripts/_draft/_probe-rerrolagem.mjs` (em
  jogo, 21 conferências); os de sempre verdes (a lista no START). O `probe-mesa-texto` cobrava "≥ 96 grupos" (24
  cartas): passou a contar pelo catálogo de hoje (20 → 88).
- **Não testado em jogo:** o botão Y de um controle de verdade (o Playwright não tem controle); o rótulo troca pelo
  mesmo `dicaViva` das outras dicas.
- **A folha:** `folhas/2026-11-29/draft/folha.html` (a HUD ampliada, a faixa do topo, a mesa com 2 e com 0, a linha em
  1920 e 2560, a tabela da simulação).
- **A mini-gun:** o medidor dela encostava nas estrelas e andou 14 px para a esquerda — mas a HMG não cai mais em lugar
  nenhum (`PickupSystem.maybeDrop` não tem quem chame), então ele nunca aparece.

## 7. A ordem

1. A folha visual (a HUD com ☆☆☆ → ♦, a mesa com ★ ×N e a linha do ensino) → a aprovação dele.
2. O sorteio (a continuação e o `evitar`) e a simulação do repo.
3. As mesas da F3 e da F4 (o segundo medido).
4. O estoque, a rerrolagem na mesa, a HUD.
5. Os testes; ele joga tudo junto (esta etapa + a passada de 28/11).

Depois: os números (Drone, Elétrico, o fogo na nuvem), o teto de dano por segundo e os atos dos chefões, a vida com a mão
real (agora 1 · 3 · 6 · 9), a placa do casco na luta da Serpente, a frase das vidas no GDD §8.
