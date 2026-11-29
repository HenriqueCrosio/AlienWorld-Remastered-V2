# CONTEXTO — o rebalanceamento (leia ANTES de propor qualquer coisa)

> Criado em 27/11 a pedido dele, depois de uma sessão em que propus coisas sem ler o histórico: *"Esse projeto tem meses,
> não horas"*; *"Não suponha nada, não invente nada, não seja meu puxa saco. Seja analítico"*. A porta de entrada da
> próxima sessão é o START `superpowers/plans/2026-11-27-rebalanceamento-etapas-START.md`; este arquivo é o mapa.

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
4. 🔶 **O draft e os números das cartas:** ✅ o CATÁLOGO ENXUTO (28/11, 24 → 20: sem Míssil, Flare e Propulsores; o Em
   Cadeia dentro da Combustão; os níveis II; árvores de 2 andares; a Cadência +30% máx. 2). ✅ **O DRAFT** (29/11,
   implementado e commitado — spec `specs/2026-11-29-draft-mesas-rerrolagem-design.md`): a mesa que lê a mão (×3), as 9
   mesas (F3 t50, F4 t88), a rerrolagem paga com estrelas (o estoque da campanha; o 1-UP intocado; ☆☆☆ → ♦ na HUD,
   `[R] REROLAR ★ N` na mesa). ⏭️ **O RETORNO DELE DA PASSADA DE 29/11 (as letras A a E, START § "A PASSADA DE 29/11 — TUDO JUNTO")**; depois o número do Drone, o
   1,2 s do Elétrico, o fogo (mais fraco que o elétrico na nuvem) — medidos no sandbox (`?sandbox`, painel M).
4b. **O rumo do chefão** (decisão dele, 28/11; ✅ o TETO implementado e commitado em 29/11 — spec
   `specs/2026-11-29-teto-de-dano-e-bomba-design.md`: janela de 3 s, ×2·×3·×4·×5, a bomba A′, a espoleta de proximidade, a
   de pânico fora): o TETO DE DANO POR SEGUNDO em cada chefão (o de Enter the Gungeon), cada
   ato acontece (a Torre e a Capitânia travam no limiar), a vida com a mão REAL de cada chefão (1·3·5·7 cartas) pelos
   robôs. Os fatos: só a arma chega ao chefão (`montarArma`); o teto de cartas é 7 (humana) / 8 (alien).
5. **A passada geral dele pelas fases** (a vida dos chefões só se precisar: a enguia dura ~33 s, o alvo da spec era 60–80).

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
| O teto de dano e a bomba (29/11) | `src/tetoDeDano.ts` · `GameScene.janelaDoChefe` · `bombaRegras.ts` (`proximidade`) · `Bombas.perto` · testes `test-teto-dano`, `test-bomba-regras`, `probe-bomba-queda`, `scripts/_teto/_probe-teto.mjs --chefe` |
| O draft (29/11): o sorteio, o estoque de estrelas, a rerrolagem | `src/draft.ts` · `src/estoqueEstrelas.ts` · `cartas.rerrolagemDa` · `CartasScene` (a linha do R) · `pecas.ts` (☆☆☆ → ♦) · testes `test-draft`, `test-estoque-estrelas`, `scripts/_draft/_probe-rerrolagem.mjs` · dev `?estrelas=N` |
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
