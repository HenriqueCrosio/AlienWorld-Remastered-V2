# Alien World: Remastered — Game Design Document

> Remaster de *Alien World v2* (Unity, 2024). O projeto Unity original foi perdido; sobreviveu
> apenas o build compilado. Portanto **este projeto é um rebuild**, não um port. O que herdamos
> do v2 é o *design*: a física de flap, a curva de dificuldade progressiva, os obstáculos
> procedurais, as medalhas e o recorde persistente.

---

## 1. Pitch

Um run'n'gun espacial pixelado e sombrio. Você pilota a última nave de uma frota destruída
através de destroços, estações abandonadas e da colmeia de uma espécie alienígena. Desvia,
atira, coleta armas e mata o que estiver no caminho.

**Referências:** Metal Slug (peso, exagero, explosões, sistema de armas) + R-Type / Gradius
(shmup horizontal, bosses de padrão) + estética dark sci-fi (Alien, Dead Space, Hyper Light Drifter).

---

## 2. Pilares de design

1. **Peso e impacto.** Todo tiro sacode a tela, todo inimigo morre explodindo. Juice acima de realismo.
2. **Duas conduções, um jogo.** O flap não é um modo secundário nem um minigame — é a ABERTURA, a física do Alien World antigo; depois dela, o voo livre. *(06/12: o flap na campanha inteira saiu do jogo; o nome LEGACY passou ao modo em que o mundo decide — §3.)*
3. **Leitura clara no escuro.** Cenário escuro e dessaturado; inimigos, projéteis e itens brilham. O jogador nunca morre por não ter enxergado.
4. **Sessão curta.** Uma fase dura 3-5 minutos. A campanha inteira, ~20 minutos. É um jogo de navegador.
5. **Nenhuma imagem vai crua para a tela.** Toda cena ou sequência de imagens passa por um TRATAMENTO de atmosfera
   — névoa, luz, cor, vinheta, grão — pensado para o momento dela, e não só pela arte bruta. A arte pintada é a
   matéria-prima; o tratamento é o que a faz ler como UM filme, com UM tom, e dá peso ao momento. Registrado pelo
   Henrique em 26/09/2026, depois de ver a cutscene final tratada: *"é um forte indicativo que é necessário sempre
   fazer um tratamento na imagem ou sequencia delas"*. Na prática:
   - o tratamento é o motor **Atmosfera** (`src/systems/atmosfera/`, ver `TECH.md`) — cada cena escolhe um
     **perfil** (quanto de névoa, que cor, quanto grão) e, numa sequência, a **curva** dos perfis acompanha a
     dramaturgia (mais denso no que é pesado, sem nunca zerar onde o momento pede peso);
   - **toda cutscene tem tratamento** (a final desde 25/09; as outras três na Task 5 do plano da Atmosfera). Cena
     nova já nasce com o seu perfil;
   - o texto e a UI ficam FORA do tratamento — a legibilidade não depende da atmosfera;
   - nas FASES JOGÁVEIS o pilar 3 manda: o tratamento só entra se não custar leitura (inimigo, tiro e item continuam
     brilhando). Avaliar fase a fase, com o olho dele.

---

## 3. Condução — DIEGÉTICA (o pilar do jogo; no menu, desde 06/12, LEGACY)

**A condução não é uma opção de menu. É uma propriedade física do lugar onde a nave está.**

| Onde | Física | Condução |
|---|---|---|
| **Atmosfera** (superfície da lua) | Há gravidade → a nave cai | **FLAP** — você impulsiona para não cair |
| **Vácuo** (espaço aberto) | Não há gravidade → a nave flutua | **LIVRE** — voo em 8 direções |
| **Interior do Leviatã** | Zero-G (é o vácuo do bicho) | **LIVRE** — shmup até o fim |

O jogador não escolhe o flap: **a gravidade o impõe.**

### O que isso faz com a campanha

```
FASE 1  atmosfera ──[rompe a atmosfera EM PLENO VOO]──▶ vácuo
        FLAP                                            LIVRE
FASE 2  vácuo · LIVRE
FASE 3  vácuo · LIVRE
FASE 4  dentro do Leviatã · zero-G · LIVRE
```

O flap é a **ABERTURA**, e só ela. Ele existe para que quem jogou o *Alien World v2* reconheça o
jogo nos primeiros 30 segundos — é a homenagem ao original, no ambiente onde ela nasceu. Depois
que a atmosfera rompe, o jogo **é um shmup até o fim**.

### ⚠️ O flap NÃO volta na Fase 4 (decisão do Henrique, 2026-08-24 — não reabrir)

O plano original era devolver o flap no clímax, nos corredores apertados, quando o jogador já o
tivesse desaprendido. Bonito no papel; **injogável na mão.** O Henrique jogou a Fase 4 e a
constatação foi direta: nos corredores o flap não dá — e o flap já é **punitivo demais em boa
parte do jogo** para ainda pagar o aperto da fase final.

O que se perde é uma simetria de documento. O que se ganha é a fase final ser jogável, e o flap
ficar sendo exatamente o que ele é bom sendo: o **sabor do jogo antigo na abertura**.

⚠️ **06/12 — o flap em tudo (o antigo Legacy, ×1.25) SAIU DO JOGO.** Ele: *"O flap o jogo toda pode retirar
completamente (Legacy); O de condução livre pode deixar, não gosto da palavra diegética, ela pode se tornar legacy, pois
a fase 1 representa e homenageia o antigo jogo Alien World."* O menu tem duas conduções: **LEGACY** (o mundo decide; o id
no código segue `diegetico`) e **LIVRE**. Uma escolha ou um CONTINUAR guardados com o flap de antes abrem na LEGACY.

O momento em que a atmosfera rompe e **os controles se transformam na sua mão, em pleno voo**, é o
momento-assinatura do jogo.

> **Consequência de implementação:** na transição em voo o **momento é preservado**
> (`resetBody(body, keepVelocity=true)`). A física muda; a nave não para no ar. Zerar a velocidade
> ali daria um solavanco que denuncia a troca de controller.

### A escolha do jogador vira MODIFICADOR

O menu não pergunta mais "qual condução?" — pergunta "quem decide a condução?":

| Opção | Efeito |
|---|---|
| **Legacy** (padrão; até 06/12 "Diegética") | O mundo decide: o flap na F1 (a homenagem ao Alien World antigo), livre depois. É a campanha como projetada. |
| **Livre** | Voo livre em tudo. Acessibilidade. |
| ~~Flap em tudo~~ | Saiu em 06/12 (era o "Legacy" de antes: flap inclusive no vácuo, ×1.25). |

Travada durante a partida — se desse para trocar em jogo, o jogador farmaria o ×1.25 do Flap nas
partes fáceis e fugiria para o Livre nas difíceis, e o placar perderia sentido. (O `TAB`/`G` de
troca em jogo existe **apenas em build de dev**, como ferramenta de playtest.)

### Flap (a F1 da LEGACY)
A física do v2 original: gravidade constante puxa a nave para baixo, o input aplica um impulso
vertical (`AddForce` → no rebuild, um `setVelocityY` negativo). A nave nunca para no ar.

- Input: `Espaço` / `Clique` / `W` — impulso. Movimento horizontal reduzido.
- **Mais difícil por natureza.** Compensações: hitbox mais generosa, +25% no multiplicador de score, e o dano de contato com o cenário é o mesmo (não perdoa).

#### ✅ TIRO AUTOMÁTICO — decidido no playtest do M1

**Constatação:** não dá para atirar e flapear ao mesmo tempo. Exigir o gatilho no Flap mata o
run'n'gun — a mão está 100% ocupada com a altitude.

**Decisão:** no Flap **a nave atira sozinha**, sem parar. O jogador gasta todo o orçamento de
atenção na posição.

**Por que isso NÃO perde o estilo Metal Slug:** o gênero não vem de segurar o gatilho — vem da
**variedade de armas, do volume de inimigos e das explosões**. Nada disso depende do gatilho manual.
O que o Flap perde é o botão, não o tiro.

Implementado como `FlightController.autoFire` — é uma propriedade da *condução*, não um caso
especial na cena. As armas não sabem a diferença.

### Livre (New)
Voo em 8 direções, sem gravidade. Controle direto, estilo shmup clássico.

- Input: `WASD` / setas / analógico — movimento. `J` / `Espaço` — atirar. `K` — arma especial / bomba.
- É a condução "padrão", onde o level design é calibrado.

> **Implicação técnica:** o level design é calibrado no **LIVRE**, que é a condução da campanha
> da Fase 2 em diante. Só a **Fase 1** precisa passar no flap — e ela é o berço dele, então passa
> por construção. (O flap em tudo, que voava por cima dessa régua, saiu em 06/12.)

---

## 4. Modos

### Campanha
4 fases lineares com waves desenhadas à mão, mini-boss no meio e boss no fim. Estrutura de cada fase:

```
Intro (nave entra) → Wave A → Wave B → [Mini-boss] → Wave C (mais densa) → Corredor/gimmick da fase → [BOSS] → Outro
```

### Sobrevivência (Legacy)
Recriação direta do v2, com a arte nova. Obstáculos procedurais infinitos, dificuldade interpolada
por tempo (`lerp` entre `tempoFacil` e `tempoDificil`), pontuação por obstáculo ultrapassado,
medalhas de **bronze / prata / ouro** ao morrer, recorde salvo em `localStorage`.
Sem combate — é o jogo antigo, preservado.

### Competitivo — escalada por níveis (IDEIA, anotada em 14/10/2026 — não desenhada ainda)
> Pedido do Henrique: *"só anote e continuamos na altura certa"*. Não abrir antes de a campanha fechar.

A ideia, nas palavras dele: o jogador sobe por **níveis**. O nível 1 é uma leva de inimigos comuns. No nível 2
entram mais inimigos e **1 elite**. No nível 3, mais bichos, e assim por diante, até chegar a um nível **insano** de
inimigos e de skills para desviar.

- **De onde veio:** um teste dele no `?sandbox` (14/10), montando à mão os inimigos por onda: sentinela orbital ×1,
  lula ×2, larva mecânica ×1 e tubo pulsante ×2, todos juntos na mesma onda. Ele achou *"muito divertido"*. O
  sandbox já é o protótipo dessa escalada.
- **O núcleo:** cada nível soma inimigos comuns e elites de todas as fases, misturados. A graça está em desviar das
  skills sobrepostas.
- **Para lapidar depois** (ele: *"depois podemos lapidar para deixar ainda mais atrativo"*): a curva de cada nível,
  como as cartas entram, a pontuação/placar e o que conta como vitória. Ainda nada disso foi decidido.
- ⚠️ Toca o §9: hoje "leaderboard online" está fora de escopo da v1. Se o competitivo pedir placar, a decisão é dele.

---

## 5. Armas (modelo Metal Slug)

> ⚠️ **EM REVISÃO (27–28/09):** o protótipo `feat/cartas-preview` troca este modelo — as naves não dão mais arma
> (duas linhagens com o mesmo tiro base), o poder vem de **cartas** (3 na mesa, escolhe 1) e as cápsulas de
> HMG/Shotgun deram lugar às **peças** (coleção de 3 por fase). Ver
> `superpowers/specs/2026-09-27-cartas-linhagens-pecas-design.md`. Esta seção vale até o protótipo ser fechado.

Arma base infinita e fraca. Pickups dão armas especiais com **munição limitada**; ao esgotar,
volta para a base. **Ao morrer, perde a arma.** Só uma arma especial equipada por vez —
pegar outra descarta a atual.

| Arma | Sigla | Munição | Comportamento |
|---|---|---|---|
| Pulse Cannon | — | ∞ | Tiro base. Fraco, cadência média. Sempre disponível. |
| Heavy Machine Gun | **H** | 200 | Cadência altíssima. **CANO GIRATÓRIO + CALOR** (abaixo). |
| Shotgun | **S** | 60 | Cone de 5 projéteis, alto dano de perto, curto alcance. |
| Laser | **L** | 30 | Feixe perfurante, atravessa toda a fileira de inimigos. |
| Rockets | **R** | 40 | Teleguiado, dano em área, cadência lenta. |
| Plasma Torch | **F** | 120 | Jato curto e contínuo, DPS brutal, obriga a chegar perto. |
| Drone | **D** | 30s | Companheiro que espelha seus tiros. Temporário, não é arma — acumula com a atual. |

Bombas: recurso separado — 3 por vida (+1 por Bomba Extra, máx. 2), repostas cheias a cada fase e a cada vida perdida,
sem acumular. Desde 03/10 é a BOMBA DE QUEDA (cai na atmosfera, é arremessada no vácuo; raio 36, dano 12; não limpa
tiros nem dá i-frames); desde 29/11 explode PERTO de quem pega pela frente (a espoleta de proximidade, 12 px) e na borda
da tela em vez de sumir. A limpa-tela antiga (a de pânico) saiu em 29/11. Contra o chefão ela entra sempre inteira, mas
ocupa a janela do teto de dano (spec `superpowers/specs/2026-11-29-teto-de-dano-e-bomba-design.md`).

### A mini-gun COBRA — giro e calor

No 1º playtest ela **matou o chefão da Fase 1 sozinha**. O problema não era o dano: era ela não
cobrar **nada** — 18 tiros/s, de graça, no frame em que o dedo desce. Não havia decisão, havia um
botão de vencer. E baixar o dano só a transformaria numa Pulse pior, que ninguém pegaria.

Ela cobra duas coisas, e cada uma fecha um buraco:

- **GIRO** — o cano precisa girar até a cadência cheia (~0.55s). É o custo de **ABRIR** fogo: a
  HMG deixa de ser a resposta instantânea para tudo e passa a exigir que o jogador decida **antes**
  o que quer matar. O giro cai rápido ao soltar — ele pune quem **alterna de alvo**.
- **CALOR** — atirar esquenta; ~3s de fogo cheio **TRAVA** a arma por 1.6s. É o custo de **MANTER**.

⚠️ **O calor NÃO zera ao soltar o gatilho, e é isso que fecha o exploit.** A defesa óbvia contra o
superaquecimento é metralhar em toques curtos; se o calor caísse a pique fora do gatilho, quem
tamborilasse o dedo **jamais** esquentaria e a mecânica inteira seria enfeite. Ele dissipa
**devagar** — bem mais devagar do que sobe. **Tamborilar ADIA o travamento, nunca o evita.**

O DPS de pico continua brutal. Ele só não é mais grátis nem eterno. E no **FLAP** (tiro automático)
ela entra girando e esquenta sozinha: ali é uma arma que se **gasta**.

---

## 6. Inimigos

| Inimigo | Papel |
|---|---|
| **Asteroide** | Obstáculo destrutível. Sem IA. Ensina o jogador a atirar. |
| **Drone** | Trivial. Voa reto. Serve de alvo e de decoração de wave. |
| **Batedor** | Voa em senóide. Ensina a mirar em movimento. |
| **Torre** | Fixa em parede/asteroide. Atira mirado. Pune quem fica parado. |
| **Mina** | Estática, explode em raio ao contato. Puro controle de espaço. |
| **Mina sensora** | **Acorda quando você passa perto e ESTILHAÇA.** A resposta é atirar ANTES. |
| **Kamikaze** | Acelera na direção do jogador. Força reação. |
| **Canhoneira** | Blindada, atira em rajada de 3. O inimigo "sério". |
| **Cargueiro** | Grande, lento, cospe drones. Prioridade de alvo. |

### A mina sensora — o perigo que pune o CAMINHO

A Fase 2 saiu **mais fácil que a Fase 1**, e por um motivo estrutural: o espaço dela é **aberto**.
Sem chão, o corredor não aperta, e todo perigo dela **vem até você** — coisas que se resolvem
apontando para a frente e atirando.

Faltava um perigo que punisse o **caminho**. A mina sensora não persegue nem atira: fica parada e
cobra **pedágio do espaço em volta dela**. Passou perto, ela acorda, pisca, e estilhaça em leque.

Ela obriga o jogador a **limpar a frente** em vez de só reagir ao que entra na tela — e assim
transforma o espaço aberto, que era a **fraqueza** da fase, no problema a resolver. É o que o chão
fazia na Fase 1, sem chão nenhum.

⚠️ **Ela não estilhaça quando é abatida.** Se atirar nela também cuspisse o leque, atirar e não
atirar dariam no mesmo — e a única decisão que a peça oferece deixaria de existir.

### A SILHUETA é o primeiro canal, a cor é o segundo

Cada inimigo tem a **sua forma**, e ela anuncia o **verbo**: o kamikaze tem um **espeto** na proa,
o cargueiro tem um **hangar aberto** na barriga. Num shmup o jogador não *lê* a tela — ele
reconhece formas na periferia enquanto olha para o que está atirando nele. Dois inimigos que pedem
reações opostas **não podem ter o mesmo contorno**, por mais diferentes que sejam as cores deles
(ver `docs/ASSETS.md`).

### Bosses (um por fase)
1. **Escavadeira Órbita-7** — mineradora abandonada. Ataca com brocas e detritos. Padrão simples, ensina a leitura de boss.
2. **Núcleo AXIOM** — a IA da estação. Luta em ambiente fechado, com torres nas paredes e laser giratório.
3. **Behemoth** — criatura orgânica na superfície. Multi-parte (destruir as garras antes do núcleo).
4. **A Rainha** — boss final, 3 fases, junta os padrões de todos os anteriores.

---

## 7. Fases — o arco da aproximação

**A campanha é uma jornada só: da superfície de uma lua até o interior de uma nave colossal.**
O "Leviatã" está visível ao fundo desde que você sai da atmosfera, e cresce a cada fase.

O arco **respira**: fechado → **aberto** → fechando → fechado. Um jogo que só aperta, cansa;
um que abre antes de apertar, tem clímax.

| # | Nome | Ambiente | Fundo | Espaço de manobra | Boss |
|---|---|---|---|---|---|
| 1 | **A Decolagem** | Rasante à superfície de uma lua → rompe a atmosfera → espaço | O céu vira vazio | Fechado (chão abaixo) → **abre** | Torre de Defesa da Colônia |
| 2 | **Frota Morta** | Cinturão de asteroides e destroços da sua frota | A lua **encolhe**, o Leviatã **cresce** | Aberto. Liberdade total. | Canhoneira-Capitânia |
| 3 | **O Casco** | Rente à superfície externa do Leviatã | Ele **virou o chão** | Corredor amplo, teto aberto | Portão de Doca (arrombá-lo = entrar) |
| 4 | **O Interior** | Dentro dele. Corredores, escuridão. | Você está no fundo | Fechado. | O Núcleo |

### A abertura é o Alien World v2

**A Fase 1 começa como o jogo antigo:** chão embaixo, obstáculos vindo, voando de flap. Quem jogou
o original reconhece nos primeiros 30 segundos — e então a nave rompe a atmosfera e o jogo **se
revela ser outra coisa**. É o remaster dizendo "eu era aquilo, agora sou isto". Custa zero: é só
ordenar as fases direito.

Bônus mecânico: a superfície é o **habitat natural do Flap**. O jogo ensina a condução mais difícil
no ambiente onde ela nasceu, antes de exigir dela num run'n'gun.

### Por que o arco funciona

- **Narrativo:** depois da decolagem, o alvo está à vista o jogo inteiro. A tensão é ele ficando maior.
- **Mecânico:** o espaço de manobra fecha progressivamente. Curva de dificuldade que não depende de
  empilhar mais inimigos na tela.
- **Visual:** vender *escala* é o mais difícil em pixel art. Dois fundos contam a história inteira —
  a lua encolhendo e o Leviatã crescendo. "Aquilo que era um ponto agora é o chão."
- **Custo:** lua + Leviatã = **2 assets gerados**, reaproveitados em escalas diferentes. É o maior
  elemento de coesão do jogo e custa duas gerações.

### ⚠️ Restrição de level design

**REVISTA em 2026-08-24.** A regra antiga era "nenhum corredor mais estreito que o arco de um
flap", e ela existia porque o flap voltava na Fase 4. **Ele não volta mais** (ver §3). A régua
agora é o **voo LIVRE**, e os corredores da Fase 4 podem apertar até onde o shmup aguentar.

O que **continua valendo**: a **Fase 1** é jogada no flap e todo obstáculo dela precisa passar no
arco de um flap antes de ser aprovado. Ali a regra é a mesma de sempre — se não passa no flap, o
obstáculo está errado, não a condução.

---

## 8. Progressão e feedback

- **Vidas:** 3 por FASE (cada fase, e cada repetição dela, começa com 3), + 1 com a carta Vida Extra, + 1 na fase
  seguinte a uma coleção de 3 estrelas (o 1-UP) — no máximo 5 na entrada. Perder todas reinicia a fase (não a campanha),
  sem limite de repetições. (Corrigido em 29/11: dizia "3 por run".)
- **A porta do chefão (06/12):** depois de chegar a 1 s do chefão, a NAVE PERDIDA oferece TENTAR DO CHEFÃO (vidas
  cheias; a mão, as estrelas e os pontos da porta) ao lado de TENTAR A FASE. Spec `2026-12-06-checkpoint-continuar`.
- **As tentativas (06/12):** toda volta depois de uma derrota ou de um reiniciar conta 1; o placar (a Brasa) as lê —
  0 = a run sem tentar de novo (1CC).
- **Score:** por inimigo + bônus de no-hit + multiplicador de condução (Flap = ×1.25).
- **Medalhas:** preservadas do v2 — bronze/prata/ouro por faixa de score, na tela de fim.
- **Persistência:** `localStorage` (recorde por modo e por condução, opções, o menu de quem zerou) e, desde 06/12, o
  **CONTINUAR**: a entrada da última fase alcançada (F2–F4), com a mão, as estrelas, o placar e as tentativas — some quando
  a F4 é vencida. ("Fases desbloqueadas", que estava aqui, nunca existiu no código.)

---

## 9. Fora de escopo (v1)

Multiplayer, meta-progressão/upgrades permanentes, história com diálogos, loja, conquistas,
leaderboard online, mais de 4 fases. Nada disso entra antes do jogo estar jogável de ponta a ponta.
