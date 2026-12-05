# O teto de dano por segundo nos chefões e a bomba (29/11/2026)

> O passo 2 do RUMO DO CHEFÃO (decisão dele, 28/11: *"concordo com o rumo"*; START 2026-11-27 § "O RUMO DO CHEFÃO").
> Decidido em 29/11, uma pergunta de cada vez, e ele: *"pode implementar tudo"*. Junto, a bomba (as três coisas mexem
> na mesma peça): a bomba de pânico sai, e a espoleta de proximidade.

## 1. As decisões dele (29/11)

| Pergunta | A escolha dele |
|---|---|
| A forma do teto | **A — o teto DURO numa JANELA** (o de Enter the Gungeon), não o macio, nem só o tempo mínimo por ato |
| O valor | **2 — o teto que SOBE** com a campanha: Torre ×2 · Capitânia ×3 · Serpente ×4 · Guardião e Besta ×5 (× o tiro base) |
| A bomba no teto | **A′ — a bomba SEMPRE entra inteira, mas OCUPA a janela** (ele tinha escolhido "fora do teto"; a crítica mostrou o furo: 5 bombas × 12 por vida, o estoque cheio a cada vida, matava a Capitânia só de bomba) |
| A bomba de pânico | **sai inteira** (*"ela poderia ser usada caso desse errado, mas deu certo"*) |
| O pavio que passa dos inimigos | **A — a ESPOLETA DE PROXIMIDADE**, na mesma spec |
| Os padrões (propostos, sem objeção dele) | a janela de 3 s; invisível; o golfinho fora |

## 2. O teto de dano

**Os fatos que o sustentam:**
- O Gungeon (fonte: `enterthegungeon.wiki.gg/wiki/Bosses`): *"Every boss has a DPS cap"*, numa janela de 3 s; o teto
  sobe por andar (30 → 80), +70% no cooperativo; algumas armas especiais o ignoram. A página não fala de aviso ao jogador.
- A janela é o que faz o teto virar LIBERDADE, não lentidão: a mão forte enche o teto em 1 s de tiro e desvia nos
  outros 2 (a frase da decisão de 28/11: *"quem tem muito vence por ficar vivo e se posicionar"*).
- As duas naves têm a mesma arma base: 1 de dano × 4,5 tiros/s = **4,5 de dano por segundo** (`WeaponSystem.ts`,
  `baseHumana`/`baseAlien`). O teto, em dano/s: **Torre 9 · Capitânia 13,5 · Serpente 18 · Guardião e Besta 22,5**.
- A mão real (`sim-draft.mts`, 29/11, o draft novo; a política "a mais forte"): mediana ×1,3 · ×2,6 · ×3,9 · ×5,1, p90
  ×2,0 · ×3,9 · ×7,8 · ×10,1; quem monta build ×1,0 · ×1,3 · ×3,0 · ×3,0. O teto fica acima da build, encosta na
  mediana da forte e corta o p90. Na Torre ele não morde (com 1 carta o máximo é ×2) — entra pela regra única.
- A enguia já é a prova no jogo de que segurar o dano não estraga a luta: 29 s com a mão mediana e com a forte
  (`folhas/2026-11-26/medicao/dados.json`) — as janelas dela já seguram.

**A regra:** a cada golpe, `cabe = max(0, min(golpe, teto × 3 s − soma dos últimos 3 s))`. Só o que cabe desce a vida.

- **Invisível:** o golpe cortado continua com a fagulha, o som, o respingo e a marca de pixel (`marcarChefe` recebe o
  dano cheio). Só a vida não desce. O golpe que não cabe NADA não chama o `boss.damage` — senão o Guardião acenderia o
  brilho frio da trava, que quer dizer outra coisa (a trava do ato).
- **A bomba (A′):** entra sempre inteira (12) e soma na janela; o tiro logo depois é que é cortado.
- **Onde:** um ponto só, no `GameScene` — o `bulletHitBoss` (o tiro, o drone, a cabeça e o corpo da Serpente) e o
  `ferirChefe` da bomba. As travas próprias dos chefões continuam por baixo, intocadas: o teto por golpe da Serpente
  (`golpeMax`), a trava por degrau do Guardião, as travas da Besta, a cravada ×2 do Guardião, a recuperação da Besta
  (os multiplicadores do chefão valem SOBRE o que o teto deixou passar — a janela de dano da luta continua pagando).
- **Quem tem teto:** o chefão pelo `destrocos.quem` (`torre`, `capitania`, `serpente`, `guardiao`, `predador`). O
  golfinho (o evento do meio da F4) fica de fora; o dano que o chefão faz em si mesmo (o contra da Serpente) também.
- **A janela é do chefão em luta:** zera quando o chefão nasce (a tentativa nova, o treino).
- **O ponto fraco aceito:** um golpe que o chefão ignora (imune na transição, a trava segurando) ainda ocupa a janela.
  Some em 3 s e só acontece quando o golpe não faria nada.
- **O sandbox:** o painel de medidas ganha a linha `cortado pelo teto` (o dano que a mão perdeu).

## 3. A bomba

**A de pânico sai inteira:** o modo `'panico'` e o tipo `ModoBomba` (`bombaRegras.ts`), o `bombaModo` e o
`bombaDePanico()` (`GameScene.ts`), a parte dela em `probe-bomba-queda.mjs` e em `probe-bomba.mjs` (que fica com o score
em cadeia), a comparação em `scripts/_f4/_besta-sede.mjs`; o GDD §5 (*"limpa a tela e dá i-frames"*, errado desde 03/10).

**A quantidade fica como está** (a crítica de 29/11): 3 por vida + 1 por Bomba Extra (máx. 2), o estoque reposto cheio
a cada fase e a cada vida perdida, sem acumular. É o modelo das granadas do Metal Slug (recurso de ataque, reposto por
vida), coerente com a bomba de queda, que desde 03/10 não limpa tiros nem dá invencibilidade; e o "sem acumular" evita
guardar o recurso para depois e nunca usar. Ninguém mediu o gasto (os robôs não bombardeiam); ele joga com 3 desde 03/10.

**A espoleta de proximidade** (a reclamação dele: *"muitas vezes ela passa os inimigos e explode fora da tela, ou muito
para frente"*). Os dois defeitos do código:
1. O contato era o CENTRO da bomba dentro do corpo (folga 3 × 2 px), e o desenho dela tem 18 × 7: ela passava
   visivelmente por cima de um drone sem detonar — a explosão alcança 36 px, mas disparar pedia acerto em cheio.
2. No vácuo ela anda com a nave + 120 px/s (180 px no pavio com a nave parada, ~345 px com a nave indo para a frente,
   numa tela de 384) e, ao SAIR DA TELA, era retirada SEM explodir — a bomba gasta à toa.

**A regra nova:** a bomba explode quando um alvo (inimigo, construção sólida, parte do chefão) chega a **12 px** dela,
medidos até a BORDA do corpo, como a explosão já mede (bem dentro do raio de 36: quem dispara leva o dano inteiro). O
pavio (1,5 s no vácuo) e o solo (a F1) continuam para a bomba que não achou ninguém. **Na borda da tela ela explode**
em vez de sumir. Vale na atmosfera e no vácuo.

## 4. Os testes

- `scripts/test-teto-dano.mjs` (puro): a janela enche e corta, esvazia com o tempo, a bomba entra inteira e ocupa, os
  valores por chefão, o golfinho sem teto.
- `scripts/test-bomba-regras.mjs`: a distância até a borda do corpo (a conta da espoleta).
- `scripts/probe-bomba-queda.mjs`: o drone RASPANDO (fora da linha do centro) detona; a bomba na borda da tela explode
  (não some); sem a parte da pânico.
- `scripts/_teto/_probe-teto.mjs` (em jogo): a mão forte na Capitânia, atirando alinhada, não tira mais que o teto em
  nenhuma janela de 3 s; sem cartas, o tiro não é cortado; a bomba entra inteira com a janela cheia.

## 5. Depois

O passo 3 do rumo (cada ato acontece: as travas da Torre e da Capitânia), o passo 4 (a vida com a mão real, pelos
robôs, agora com o teto), a troca do símbolo da vida (♦ → coração ou a nave miniatura, nos dois lugares juntos; a folha
antes), e ele joga tudo.
