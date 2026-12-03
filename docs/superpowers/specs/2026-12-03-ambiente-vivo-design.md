# O ambiente vivo e a mistura que deixa ouvir — 03/12

> Ele, 03/12, sobre as vozes dos chefões: *"consegui escutar de forma mais nítida quando toquei os sons individuais, no conjunto tudo fica muito
> apagado ou baixo demais [...] de novo, temos um som de 'estudio' sem conseguir distinguir sons e efeitos e ruídos"*. Depois, já com as vozes
> audíveis: *"já percebi que melhorou muito"*. E: *"o meu problema não é apenas nos chefões, é também no ambiente [...] sei que já temos isso, mas
> preciso saber se conseguimos deixar mais imersivo ao ponto de sumir essa minha sensação...para isso, podemos criar novos sons. E utilizar o 5174 como
> base de testes"*. Os quatro pilares dele: **atmosfera espacial, vida da nave, atividade distante, identidade de cada fase.**

> **03/12, à tarde, depois de ouvir:** *"Essas novas levas já ficaram em outro nível"*; a F4 *"ficou bom do jeito que está"*. Pediu mais para F1, F2 e F3 e as vozes dos
> chefões no mesmo padrão: **§6**. Depois, *"vamos focar nas cutscenes, para que elas reflitam essa melhoria"*.

**Estado: APROVADO, NO PROJETO E COMMITADO em 03/12** (*"Pode manter tudo, aplique no projeto, commita"*). As folhas (só no disco dele): `folhas/2026-12-03/vozes-na-luta/`, `ambiente-vivo/`,
`segunda-leva/` e `volume/`. Onde se lê "a 5174" abaixo, é a cópia em que isto foi feito.

## 1. O que estava errado (medido)

**As vozes** (`_medir-vozes.mjs` + `.py`: a luta real, com a trilha, as cartas que se tem ali e o gatilho segurado): 6 a 13 dB **sob** o resto; o ouvido
alcançava 2 a 21 % delas. Eu as tinha calibrado com a nave sem cartas. ⚠️ **Som de mundo se calibra com a mão real e o tiro segurado.**

**O ambiente** (`_gravar-camadas.mjs`, sem a trilha, do começo ao chefão):

| | F1 | F2 | F3 | F4 |
|---|---|---|---|---|
| nada do lugar além do laço | 15 % | 40 % | **56 %** | 40 % (um vazio de 26 s) |
| sons do lugar diferentes | 9 | 6 | 5 | 6 |

- oito dos nove fundos são **mono na prática** (o lado 34 a 45 dB sob o meio): ficam no centro da cabeça;
- não se mexem (1 a 2 dB), e quase não têm nada acima de 1 kHz;
- **o que já existia no cenário não era ouvido**: com o tiro e a trilha, 10 a 18 % de cada som (o mesmo número vale sem a trilha).

## 2. A mistura

1. **A camada `voz`** não cede a ninguém; o resto abre espaço enquanto o chefão fala (`ABRE`: golpes −7, trilha −6, cenário/motor/leito −3, ataques
   −1 dB) e volta em 0,6 s, quando a fala termina **de ser dita** (`ateDito`: até 13 dB sob o máximo dela, não até o eco). A fala nunca é cortada por
   excesso de vozes. Os arquivos foram masterizados (`_mestrar-vozes.py`): mesma altura, consoantes e clareza.
2. **Um evento corta o que ela dizia** (`Som.falar`): raiva, morte, anel arrancado, cabeça morta. Antes, em 6 de 8 casos, duas falas soavam juntas
   por 1 a 4 s (`_varrer-falas.mjs`; a sugestão do teste veio do documento que ele trouxe).
3. **O lugar fala por cima do tiro** (`LUGAR`, `Som.seguirLugar`): o que acontece no cenário (`mundo.*` e os `fx.f1–f4.*` que ele já tinha aprovado)
   sobe até 6,5 dB conforme o que o cobre (tiros, explosões, ataques e, com menos peso, a trilha) e volta a ser discreto no silêncio. **O tiro não baixou.**
4. **A trilha não abaixa mais para o cenário.** Ela escutava o mundo inteiro, e cada evento distante lhe pedia 2 dB: no projeto de hoje ela passa
   61 / 55 / 34 / 27 % das fases abaixada (F1–F4). Agora escuta só golpes e ataques: 1 / 5 / 13 / 5 %. Depois de uma fala, volta a 9 dB/s.

| acontecimentos do lugar ouvidos, atirando | antes | agora |
|---|---|---|
| sem a trilha | 12–14 % | 31–41 % |
| com a trilha | 14–20 % | 32–41 % |

## 3. O mundo vivo (`src/som/regrasMundo.ts`, puro; `MundoVivo.ts` toca)

1. **Atmosfera** — o *ar* e o *grave* de cada lugar, laços estéreo, cada um vagando ±3 a 4,5 dB no seu relógio: a soma nunca se repete. Os graves nascem
   de um som colossal esticado até virar lugar (um sino, um casco, as baleias-azuis da NOAA na nebulosa), **no tom da trilha dele** da fase.
2. **Vida da nave** — um laço e uma sacola de sons pequenos para cada uma (X-AELO leve e elétrica; TERMINUS óleo e peso; CHARYBDIS viva). A estrutura
   responde 0,9 s depois de um golpe. Na última vida ela falha, e o motor **tosse com a chama que se vê**. O motor segue o movimento da nave (+5 % no tom).
3. **Atividade distante** — CENAS, não sons: o combate e depois o prédio; a voz e depois só o sinal. Com um chefão na tela, elas prendem a respiração.
4. **Identidade** — o que só existe ali, mais perto. A F2 tem um sinal de socorro de três notas (sol, sol, ré), sempre as mesmas.

**O ritmo** (`RITMO`): uma coisa começa por vez (1,5 s de folga); nada começa sob uma explosão grande nem sobre a fala de um chefão; uma maré lenta de
52 s aproxima e afasta tudo; nunca mais de 7,5 s sem nada novo. Cada som toca uma vez antes de algum repetir.

**A regra de 18/11** (*efeito pontual precisa de causa visível*) **foi aberta por ele** no pilar 3: *"acontecimentos que não precisam de estar diretamente
relacionados com o jogador"*. Vale para o que é longe; o que é perto segue ligado ao lugar.

| depois | F1 | F2 | F3 | F4 |
|---|---|---|---|---|
| nada do lugar além do laço | 2 % | 4 % | 4 % | 2 % |
| sons do lugar diferentes | 33 | 27 | 26 | 27 |

**Memória e download:** 89 sons, 15 MB nos dois formatos. Não entram no carregamento inicial: cada fase traz os seus (`sobDemanda`, `Som.trazer`) e a cena
seguinte os solta.

## 4. O documento que ele trouxe (*Comparação de áudio — versões 5173 e 5174*)

| sugestão | veredito |
|---|---|
| testar duas falas juntas, morte e troca de fase durante a fala | **valeu**: achou o atropelo (§2.2) |
| a trilha voltar mais rápido depois da fala | **valeu** |
| o cenário ceder menos durante a fala | **valeu**: −3 no lugar de −6 custa 1 a 2 % da voz |
| mostrar os ganhos no diagnóstico | **valeu** (`Som.diagnostico()`: `fala`, `grupos`, `lugarVivo`) |
| um sidechain só de golpes | descartei no começo; **passou a valer** quando o cenário subiu (§2.4) |
| subir `PISO_AMBIENTE` / `PISO_PRESENCA` / `PISO_CHEFE` e raspar o `BURACO` | **não**: sem a trilha não fazem nada (os pisos só agem com ela), e com ela o fundo, 15 a 20 dB sob a música, sobe 4 e continua coberto; e foi pedido dele em 19/11 que a música viesse à frente |

## 6. A segunda leva (03/12, à tarde)

| o pedido dele | o que entrou |
|---|---|
| F1: *"mais flybys de avioes e naves"* | 10 passagens (caças, bombardeiros, transporte, míssil, drones, naves invasoras, uma perseguição), com relógio próprio (a cada 5,5–9,5 s), cruzando a tela; às vezes uma atrás da outra |
| F1: o rádio *"um pouco mais frenético"* | 6 transmissões em pânico, a bordo; a antiga 14 % mais rápida |
| F2: *"mais desespero, pois é onde a frota está sendo dizimada"*, mantendo as antigas | 6 novas, no rádio da nave; as três antigas continuam longe |
| F2: *"mineradoras colossais de asteroides, já temos algo marcante deles?"* | **não tínhamos** (três sons raros e distantes). Agora a plataforma da pintura trabalha por turnos (buzina → feixe → a montanha desaba; broca; sirene e detonação; garra e guindaste; britador; esteira), soa **de onde está na tela** (x ≈ 250) e há a obra ao fundo |
| F3: *"rádios com bastante interferência, frases irreconheciveis e picadas"* | 5, picados por código (`picado()`): buracos, quantização, um assobio que deriva, e a tempestade real da Polar nos buracos |
| F3: *"sons mais sombrios e cósmicos"* | 7 gerados e 6 **reais**: ondas de plasma das sondas Polar, Van Allen e Juno (Universidade de Iowa, CC BY 4.0, `assets/raw/sons/espaco`), 2 a 3,5 vezes mais lentas; um coro delas é a 3ª camada do lugar |
| as vozes dos chefões *"neste padrão"* | eram audíveis (60–85 %; a Capitânia 41–49 %), mas **mono, com leitos parados e repetindo cedo**. Abertas em estéreo (`abre()`: a palavra no meio, o corpo dos lados), os leitos respiram ±3 dB, 20 sons novos; a Capitânia ganhou ponte, alarme e torres |

Regras novas: **nunca mais de dois sons do mundo no auge ao mesmo tempo** (`RITMO.juntos`; sem ele, três ou mais em 74 % da F1); o horizonte da F1 fica no nível aprovado (não sobe
com o tiro); rádio nunca vira palavra (`troca()`: as sílabas trocam de lugar, para a frente, e o medo fica); as vozes e a presença também vêm com a fase (em estéreo seriam ~100 MB no
carregamento); um som estéreo com `x` leva −3 dB (o panner do navegador deixa passar inteiro); e, enquanto o chefão fala, **os ataques dele sobem 2 dB**.

Folha: `folhas/2026-12-03/segunda-leva/` (`_folha-segunda-leva.py`). Pedidos e ids: `assets/raw/sons/mundo/_lista.json` e `voz-gerada/_lista.json`.

**Créditos a pôr no `SONS.md` ao aplicar:** NASA / University of Iowa, CC BY 4.0, nos 6 `mundo.f3.neb{Cosmo,Assobio1,Assobio2,Pires,CoroReal,OndaReal}` e nos 5 rádios da F3.

## 7. Os volumes, sem a trilha (03/12, à noite)

> Ele, tendo jogado tudo **só com os efeitos**, *"exatamente para sentir como estava todo o mundo por trás da trilha"*: *"A fase 2 está muito barulhenta, muito mesmo. Alguns sons podem
> vir mais distantes e mais baixos, principalmente as de mineiração [...] a da sirene seguida da explosão não tem nada a ver com a fase. pode ser retirada [...] A capitania está muito
> alta, além do guardião. Aliás, todos os sons agora estão muito altos [...] O cuidado maior é na F2 que ficou muito poluída."*

**O que estava errado:**

1. **Eu calibrei contra a trilha e nunca medi sem ela.** Com a MÚSICA em 0, nada cobre o mundo, e ele seguia subindo: o lugar estava a −16,5 LUFS na F2, **acima do tiro dele** (−18), 65 %
   do tempo. ⚠️ Todo som de mundo se mede **nas duas condições**.
2. **A ferramenta estava contaminada.** O trovão do menu entrava no meio de `_medir-mundo` (vem de um temporizador próprio): os sons das duas levas ficaram a até 15 dB uns dos outros.
   Agora só toca o que se mede, e duas medidas seguidas dão o mesmo número (±0,1 dB). A F4 e a nave **não** foram recalibradas (ele aprovou a F4 como está).
   Sobra disso: o laço da X-AELO está a −46 LUFS, mudo na prática.

**O que mudou:** `LUGAR` sobe menos (0,4 por dB, até 5) e, sem a trilha, só 60 % disso · `VOZ_DB`: a fala do chefão a −0,5 dB com a trilha e −3,5 sem · `ABRE.golpes` −7 → −9 (a clareza
paga com espaço, não com volume) · Guardião: ataques −2, investida e tranco −4, avisos −1 · Capitânia: tiros −2, buzina −3,5, ponte e alarme −2 a −2,5 · Torre no ar e Enguia: −1 a −2,5 ·
`acerto.carne` −1,5 · F1 e F3: o teto de cada acontecimento 2,5 dB mais baixo.

**A F2:** saíram a sirene com a detonação, a buzina da plataforma (a única buzina da F2 é a da Capitânia, e ela a anuncia) e a "obra" ao fundo (−43 LUFS, ninguém ouvia). A mineração
está em `muitoLonge`, uma cena a cada 22–34 s, e não sobe com o tiro (nem os três `fx.f2` antigos dela); é o que ele tinha pedido em 18/11 (*"O laser e batidas do cinturao ficam muito
distantes"*). O lugar tem ritmo próprio (`Mundo.ritmo`: uma coisa por vez, 3,5 s de folga, até 12 s sem nada): 36 → 23 sons por minuto.

| só os efeitos (LUFS) | projeto | o que ele ouviu | agora |
|---|---|---|---|
| F1 / F2 / F3 / F4 | −17,8 / −17,8 / −15,9 / −16,2 | −15,2 / −14,4 / −14,5 / −14,5 | −16,5 / −16,9 / −15,0 / −15,3 |
| Capitânia 1 / 2 | −15,7 / −14,6 | −13,3 / −12,7 | −15,9 / −15,3 |
| Guardião 1 / 3 | −14,0 / −13,9 | −13,1 / −13,3 | −14,8 / −14,8 |
| Torre 1 / 2 | −17,2 / −14,6 | −13,9 / −13,0 | −16,0 / −14,3 |
| Serpente / Enguia / Besta 1 | −14,3 / −13,8 / −15,0 | −13,3 / −12,7 / −13,6 | −15,5 / −13,9 / −15,1 |

**O preço, medido (o quanto se ouve com o gatilho segurado):** falas com a trilha 50–66 % (a Capitânia 43 % no conjunto; a ponte, o alarme e as torres 58–75 %), sem a trilha 27–52 %; o lugar com a trilha
~34 % (F1 e F3), sem ela ~25 %.

Folha: `folhas/2026-12-03/volume/` (`_folha-volume.py`; 18 MB, não vai ao git assim).

## 5. Como se refaz

1. `node scripts/_som/_gerar-sons.mjs assets/raw/sons/mundo/_lista.json` (só o que falta; 272 gerações no total; os pedidos e ids em `_origem.json`);
2. `python scripts/_som/_montar-mundo.py <wav>` → `node scripts/_som/_instalar-presenca.mjs <wav> <saida> mundo`;
3. `node scripts/_som/_medir-mundo.mjs --saida n.json` → `python scripts/_som/_calibrar-mundo.py n.json <catalogoSons.ts>`;
4. as vozes: `_sintetizar-vozes.py` → `_mestrar-vozes.py` (os 9 gerados com `--de`, de `assets/raw/sons/voz-gerada`) → `_instalar-presenca.mjs`;
5. conferir: `test-mundo.mjs <src>`, `test-presenca.mjs <src>`, `test-mundo-jogo.mjs --porta`, `test-vozes-jogo.mjs --porta`, `_medir-duck.mjs --fase N --porta`.

**Aplicado em 03/12:** os sons em `public/sfx/{voz,mundo,presenca}`, os créditos no `SONS.md` (`_creditos-mundo.py`), o `test-som-trilha-jogo` na regra nova, os originais em FLAC (172 → 75 MB, idênticos).

## Fontes

- Camas + sons sorteados por cima (Eon Altar): https://www.gamedeveloper.com/audio/video-game-audio-under-the-hood-eon-altar-ambience-system
- Inícios sorteados e volume que vaga: https://www.wayline.io/blog/game-audio-ambiance-walkthrough
- Elite Dangerous, a nave que se conhece de ouvido (Jose Castro, Joe Hogan): https://forums.frontier.co.uk/threads/meet-the-team-joe-hogan.185244/
- Alien: Isolation, o fundo que recua: https://www.pcgamer.com/uk/the-audio-of-alien-isolation
- Cooke (2006), o quanto de um som o ouvido alcança (*glimpses*): a régua usada aqui.
- A pesquisa de 02/12 (IEZA, Murch, Dead Space, Monster Hunter Wilds): `2026-12-02-presenca-chefes-design.md`.
