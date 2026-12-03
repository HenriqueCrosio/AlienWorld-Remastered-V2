# A análise do som — 01/12 (START da revisão de som)

> O pedido dele (01/12, antes de sair): *"Você vai atuar como um sound design de prestígio senior do nicho do jogo e vai
> analisar cuidadosamente a estrutura, os conceitos e os sons, efeitos etc do jogo. Vai verificar possíveis melhorias,
> verificar se existe algo errado. Eu não vou estar presente, portanto quero que avance para essa análise detalhada de
> forma autonoma"*.
>
> **O que é isto:** uma análise, não uma mudança. **Nenhum som do jogo foi mexido.** O que mudei foram só ferramentas
> e testes que estavam desatualizados (lista no fim). Cada afirmação abaixo tem a fonte: **medido** (com o script que
> mediu), **código** (arquivo e linha) ou **registro** (a spec do som e as falas dele). O que é opinião minha está
> marcado como **proposta** — a decisão é dele, uma por vez, na ordem do fim.

## Como li e medi

- **Lido inteiro:** a spec do som (`specs/2026-11-15-bloco-som-design.md`, §0 a §10.13), o catálogo
  (`src/som/catalogoSons.ts`, 328 sons + 1 fluxo), o tocador (`Som.ts`), as vozes (`vozes.ts`), a mistura
  (`mixagem.ts`), a trilha (`trilha.ts`, `Music.ts`), o ambiente (`AmbienteDaFase.ts`, `regrasAmbiente.ts`).
- **Cruzado (estático):** cada nome do catálogo × o código que o toca × os arquivos em `public/sfx`
  (`scripts/_som/_cruzar-catalogo.mts`, novo).
- **Testado:** os 3 testes puros de som e os **11 testes de som no jogo** (`test-som-*-jogo.mjs`).
- **Medido no jogo** (scripts novos em `scripts/_som/`): o sussurro da Besta (`_medir-sussurro.mjs`), o Explosivo no
  chefão (`_medir-explosivo-chefe.mjs`), a sequência de nuvens da F2 (`_medir-enxame-som.mjs`), e todos os sons de
  chefão contra as referências que ele aprovou (`_medir-chefes.mjs`, que já existia).

## O veredito geral

**A arquitetura do som é de estúdio, acima do que se vê em jogo independente do gênero.** Um tocador único em Web
Audio com barramentos por camada; a acústica pelo lugar (atmosfera, caverna, cabine, interior, água) como par sonoro
da Atmosfera visual; quatro planos de distância que mexem volume, agudo, cauda e estéreo juntos; o LASTRO que cola as
cadeias; vozes com teto e prioridade; um limitador de segurança e um mestre em −1 dBFS; a trilha de frente com o bolso
de frequência e um abaixamento leve só no que é grande; cada nível medido em LUFS e em margem contra a trilha; cada
arquivo com licença conferida. **Os 11 testes de som no jogo passam (302 ✔)** depois de duas semanas de mudanças
grandes no jogo (nuvens, Guardião e Besta refeitos, draft, teto, Explosivo no chefão).

O que achei de errado é **pouco e localizado**: quase tudo vem da **Besta refeita (25–26/11)**, cujos sons entraram
sem a medida que o resto teve, e de **duas mudanças de hoje** (o Explosivo no chefão e as nuvens mais cheias), que
mudaram o quanto o jogo soa nos momentos densos.

## 1. O que está ERRADO (com prova)

### E1. Os sussurros da Besta: os dois pedidos dele não chegaram ao jogo como ele pediu ⚠️ o mais importante

- **Registro:** 25/11 *"os sussurros estão baixos demais, quero que o escuro seja amedrontador"* (0,5 → 1,4, anotado
  como +9 dB); 26/11 *"ainda não consigo escutar os sussurros direito... quero mais deles, pouca coisa"* (1,4 → 1,75).
- **Código:** a voz tem TETO de ganho 1 (`Som.voz`: `teto = chefeNoVacuo ? 1.5 : 1`); a F4 é o `interior`, não a
  cabine — então qualquer volume acima de 1 é cortado em silêncio.
- **Medido (`_medir-sussurro.mjs`):** o catálogo pede 1,75; **a voz recebe 1,0**. O 1º pedido rendeu +6 dB (não 9);
  o 2º **não mudou nada**.
- **E ainda há um segundo motivo:** o sussurro está na camada `ambiente`, que CEDE à trilha — com a trilha tocando o
  barramento cai a **0,5 (−6 dB)** e abre um **buraco de −4 dB em 1,6 kHz**, que é justamente a faixa da voz
  sussurrada. Medido sozinho no jogo: **−28,5 dBFS com a trilha, −25,3 sem**.
- **Medido contra os outros sons da Besta (`_medir-chefes.mjs`, LUFS do trecho mais alto):** o sussurro fica em
  **−28,6**; o coração em **−4,8**, a risada em −6,4. **24 dB** entre eles — o escuro tem o coração estourando e o
  sussurro sumido.
- A mesma regra corta outros três sons da Besta: `besta.risada` 1,15, `besta.murmurio.olhos` 1,1,
  `besta.murmurio.saida` 1,2 (o `test-som` acusa os quatro: volume fora de (0, 1]).

**Proposta:** (a) o sussurro sai da camada `ambiente` (que cede à música e tem o buraco na faixa dele) para a de
`acao` — ele é um evento da luta, não o recheio do lugar; (b) o arquivo é re-nivelado do original
(`_som-renivelar.mjs`, que já existe) até o volume do catálogo voltar a caber em ≤ 1; (c) o nível final se escolhe
de ouvido numa folha curta, contra a trilha da F4 tocando, com 2–3 alturas. Idem para a risada e os outros dois.

### E2. A Besta refeita nunca foi medida — os sons dela fogem da escala do jogo

- **Registro:** o catálogo da folha 18 diz *"The volumes are still the first guess (to measure in the fight)"*. A
  regra da F4 (spec §10.8): *"os avisos ficam ~−10 LUFS, o que repete ~−11/−12"*.
- **Medido:** `besta.coracao.batida` **−4,8 LUFS, pico +1,6 dBFS** (e ela REPETE: a cada pulso no escuro e a cada
  batida dos olhos); `besta.coracao.volta` −3,9 (pico +2,8); `besta.coracao.aperta` −6,0; `besta.risada` −6,4;
  `besta.sede.tranco` −6,7. A referência dele mais alta, a explosão grande de metal, mede −10,2 / −9,4. **O coração
  que repete está 6–7 dB acima da regra do que repete**, e os picos passam de 0 dBFS — é o limitador de segurança que
  os segura.
- A coleira do Guardião (folha 15), medida igual, está **dentro** das faixas (−8,7 a −18,6) — ela foi regulada.

**Proposta:** regular a folha 18 como as outras foram: medir, trazer cada som à faixa do `interior` e ele confirma
de ouvido na luta. ⚠️ O coração foi feito mais encorpado DE PROPÓSITO (26/11: os takes antigos *"eram 95–98 % abaixo de
80 Hz, inaudíveis num notebook"*) — o corpo fica; o que desce é o nível, e o pico deixa de depender do limitador.

### E3. Três fundos dele sem a linha de crédito

- **Medido (`test-som`):** `amb.cut.espaco`, `amb.cut.leviata`, `amb.cut.leviata2` (os fundos DELE das cutscenes,
  20/11) estão no jogo **sem linha em `docs/SONS.md`** — a regra do bloco: *"Nada sem licença conferida. Cada arquivo
  do jogo tem uma linha em `docs/SONS.md`"*. É o único motivo de o `test-som` falhar além do E1.
- **Proposta:** três linhas (fonte: os arquivos dele; licença: próprio, *"feito por ele e entregue"*; o que foi feito:
  o trecho estável cortado num vale, a emenda cruzada, −24 LUFS — `_ambiente-cutscenes.mjs`). Sem gosto envolvido.

### E4. O que sobrou de sons que saíram do jogo (peso morto)

- **Cruzado (`_cruzar-catalogo.mts`):** quatro sons do catálogo que **nenhum código toca**: `nave.missil.travar` e
  `nave.flare.soltar` (as cartas Míssil e Flare saíram em 28/11) e `predador.pulso` / `pulso2` (a batida do breu,
  trocada pela `besta.coracao.batida` em 26/11). Carregados no boot à toa (~120 KB). O `nave.missil.lancar` **fica** — o
  torpedo da cutscene 3 o usa.
- **Arquivos soltos:** os motores antigos em `public/sfx/nave/nave.*.motor.*` (436 KB; o catálogo usa os de
  `motores/`), e **`public/audio/boss.mp3` + `stage1.mp3` (12 MB, de julho, nenhum código cita)** — vão para o build à
  toa.
- **Proposta:** tirar do catálogo e do `public/` (os originais seguem em `assets/raw/`). Sem gosto envolvido.

## 2. O que as mudanças de jogo desde 20/11 fizeram com o som (medido)

### R1. O Explosivo no chefão (de hoje) mantém o LASTRO quase cheio a luta inteira

- **Código:** cada tiro que acerta o chefão com o Explosivo toca `explosao.carta`, e toda explosão ENCHE o lastro
  (`lastro: 0.3`). O lastro foi feito para as CADEIAS (*"uma explosão solta mal o levanta"*, §10.1).
- **Medido (`_medir-explosivo-chefe.mjs`, 15 s de tiro segurado):** ~**5 explosões por segundo** no chefão; a energia
  do lastro média **1,8–1,9** (ganho ≈ **0,83**, picos no teto) contra **0,08–0,14** sem a carta — na Capitânia e no
  Guardião. **A trilha NÃO afunda** (média −0,7/−0,8 dB, contra −0,5 sem a carta): o abaixamento leve de 19/11 segura.
- **O efeito:** uma luta de 1–2,5 min com um ronco grave quase cheio por baixo de tudo — os graves do chefão e o grave
  da trilha (que já cede −3 dB no bolso) brigam com ele o tempo todo.
- **Proposta:** a explosão que acerta o CHEFÃO não enche o lastro (ou enche ¼); se ainda pesar, uma versão mais curta
  dela só para o chefão. Medir de novo e ele ouve.

### R2. As nuvens mais cheias: o momento mais denso encosta nos tetos

- **Medido (`_medir-enxame-som.mjs`, a sequência de três nuvens da F2, t82–91, com fogo + Explosivo):** vozes média
  16,4, **máximo 23 de 24**; 5 explosões de drone por segundo (cada uma 0,73 s — as 4 vozes dela bastam, as caudas NÃO
  são cortadas); a trilha abaixa −1,3 dB em média (leve); **o limitador de segurança tira 3,9 dB** (o pico sai em
  −2,8 dBFS).
- **Cada drone que morre na mão de fogo + Explosivo dispara até 5 sons** (o acerto, a explosão da carta, a morte, o
  incendiar, a combustão — contados: `acerto.drone` 66, `explosao.carta` 66, `explosao.drone` 55, `efeito.incendiar`
  28, `efeito.combustao` 26 em 11 s).
- **Proposta:** (a) a COMPRESSÃO DE COLA no barramento do mundo — a proposta de 16/11 (§10.6) que nunca foi feita: um
  compressor leve antes do limitador, para o limitador voltar a ser só segurança; (b) quando o mesmo tiro mata, o
  acerto e a explosão da carta não tocam os dois (o que mata já diz tudo).

### R3. O golpe que bate na TRAVA soa igual ao golpe que fere

- **Código:** `GameScene.bulletHitBoss` toca o mesmo `acerto.*` em todo tiro; a trava (o Guardião por degrau, a
  Serpente por forma, a Besta por fase — *"o brilho frio"*) acontece depois, dentro de `boss.damage`, sem som próprio.
- **O efeito:** o olho vê "bloqueado" (o brilho frio) e o ouvido ouve "dano". Em jogo de chefão com fases travadas, o
  som de "não está entrando" é o que ensina o jogador a trocar de alvo ou esperar o ataque que falta.
- **Proposta:** quando o golpe para na trava, o som é outro — e a ideia já é DELE: o **ricochete da nave**
  (`nave.<nave>.ricochete*`, 16/11: *"o tiro do jogador no que é DURO e não morre"*), mais contido. Precisa só de o
  `damage` dizer que segurou (hoje ele devolve só "morreu ou não").

## 3. Oportunidades (propostas de design sonoro — nada disso é defeito)

- **O1. A última vida soa avariada.** A nave na última vida solta FUMAÇA (`GameScene`, "a nave avariada"), mas o som
  não muda. Uma camada de motor engasgando por baixo do motor, só enquanto a fumaça existe — causa visível, a regra
  dele da folha 8.
- **O2. A carta de nível II tem brilho, mas não tem som.** A moldura de evolução de hoje passa uma luz pela arte a cada
  3 s; um toque curto e raro quando uma carta de evolução aparece na mesa (ou na escolha) fecharia o par imagem/som.
- **O3. A nuvem de drones chega muda.** O enxame da larva tem o zumbido que cresce com as moscas (`mosca.zumbido`); a
  nuvem de drones, que é o momento mais forte da F2/F3, só soa quando é atingida. Um sopro de enxame que entra com ela
  (um laço que sobe com o número de drones na tela) — com cuidado, porque ela já é o momento mais cheio (R2).
- **O4. A rerrolagem** toca de novo a entrada da mesa (`cartas.mesa`, de propósito, 29/11). Um toque de "estrela
  gasta" junto diria o custo — opcional.
- **O5. Higiene do tocador:** quando uma voz termina, só o `ganho` é desligado; o pan e os filtros (distância, chefão)
  ficam ligados ao barramento até o coletor de lixo os soltar. Não medi vazamento — é só o capricho de desligar a
  cadeia inteira no fim.

## 4. O peso do som no download (para o deploy)

- **Medido:** `public/sfx` = 40 MB (OGG + M4A). O navegador baixa UM formato, e o `BootScene` carrega os 328 sons do
  catálogo de uma vez: **o Chrome 12,8 MB de OGG no carregamento**, o Safari 15,7 MB de M4A (os 4,6 MB da tempestade
  do menu são FLUXO, tocados aos poucos, fora do boot).
  A meta da spec (§3.4) era *"< 6 MB no total; medir na folha 1 e decidir"* — ficou para trás.
- Mais os 12 MB dos MP3 de julho (E4) que nem tocam.
- **Proposta (para antes do deploy, não agora):** carregar os sons de cada fase na entrada dela (o boot só com menu,
  interface e nave), e os fundos longos num OGG de taxa menor. Medir o tempo de carregamento numa conexão comum.

## 5. O que está certo e não deve mexer

- A trilha de frente e o abaixamento leve (medido hoje: mesmo nos momentos mais cheios a trilha desce só 1–3 dB).
- A acústica pelo lugar, os planos de distância, a interface (fora do mundo, atravessa as cenas), as cutscenes, os
  fundos das fases e as regras do ambiente (elas andam por ESTADO — as fases mais longas de hoje não as afetam).
- Os sons do Guardião na coleira (folha 15), dentro da escala.
- O lastro nas CADEIAS (é o que ele aprovou: *"Ele traz satisfação em explodir os inimigos"*).

## 6. O que eu já consertei nesta análise (ferramentas e testes — nenhum som)

- `test-som-nucleo-jogo` estava quebrado desde 26/11–30/11 por quatro motivos de TESTE, não de som: o golpe de dev no
  Guardião (`damage(999)` com 1.000 de vida → `damage(HP_GUARDIAO)`), a batida do breu (`predador.pulso` →
  `besta.coracao.batida`), a saída da Besta (`p.sair()` não existe mais → a `volta` de 25/11, a rota inteira em 16 s) e
  a morte dela (o golpe inteiro, `damage(p.constructor.HP)`). Agora **30 ✔**.
- `_medir-chefes.mjs` media os sons `besta.*` na CABINE (com a contenção do vácuo); agora no `interior`, como a luta.
- Novos: `_cruzar-catalogo.mts`, `_medir-sussurro.mjs`, `_medir-explosivo-chefe.mjs`, `_medir-enxame-som.mjs`.
- **Sem commit.**

## 8. 02/12 — o abafo, a Terminus e os sussurros (medido; a proposta na 5174)

> Ele, sobre a análise: *"Ele é de estudio, mas as vezes não acho que seja. Muitas vezes sinto o som dos efeitos e do
> cenário muito abafados, por vezes não escuto direito o som do tiro da nave Terminus. Algumas coisas ainda não estão
> totalmente ajustadas ou reguladas. Sobre os sussurros, é preciso rever então. Sobre as oportunidades, são bem vindas."*

**Medido (`scripts/_som/_medir-abafo.mjs`, partes 1–5).** Ele tem razão, e o abafo não está onde parecia:

- **O lugar abafa pouco.** A atmosfera, a caverna e o interior só tiram o "ar" (−4 a −10 dB em 8 kHz); a faixa da
  clareza, 1–4 kHz, passa inteira. Só a água corta forte (a escolha dele, 18/11).
- **A Terminus é um ronco, não uma arma.** O laço M2 tem 7 dB a menos que o tiro da X-AELO em 1–4 kHz: nasceu com um
  passa-baixa de 1,8 kHz na síntese (`_sintetizar-minigun.mjs --corte`, o padrão). No espaço leva OUTRO corte de
  1,8 kHz (`passaBaixaNoVacuo`: −12 dB em 4 kHz, −26 em 8 kHz). E é contínuo, sem o ataque de cada tiro. Sozinho
  contra a trilha de cada fase:
  - **em 1–4 kHz:** a Terminus fica 12 dB SOB a trilha na atmosfera e no interior, e 10–18 dB no espaço. A X-AELO, que
    ele ouve bem, fica 3–5 dB sob ela;
  - **no grave:** a Terminus só passa da trilha abaixo de 250 Hz. É o maior grave contínuo da mistura: embola o resto
    E não se ouve como tiro.
- **O cenário nasce escuro e ainda escurece.** Os `fx.*` (35 sons) nascem 11 dB mais escuros que o tiro da X-AELO
  (presença 1–4 kHz − corpo 63–250 Hz: mediana −21 contra −10). Depois levam o corte da distância: `longe` tira −6 dB
  em 4 kHz no ar e −17 no vácuo; `muitoLonge`, −18 e −25.
- **A mistura jogada (atirando, a trilha tocando).** Nas F2 e F4 o mundo fica **6–11 dB sob a trilha em 1–4 kHz** e
  5–10 dB sobre ela abaixo de 250 Hz. A trilha é dona da clareza; os efeitos são donos do grave. O ouvido lê isso
  como "os efeitos abafados".
- **Os sussurros (`_medir-breu.mjs`):** no breu, `Music.escuro` derruba a trilha −22/−28 dB, mas **não avisa o
  `Som`**. A camada `ambiente` seguia cedendo −6 dB e o buraco de −4 dB em 1,6 kHz para uma trilha que sumiu. Esse é o
  terceiro motivo, além do teto 1 e da camada. Medido no breu: os sussurros em −34,7 dBFS, uma batida do coração
  24 dB acima deles.

**A proposta, numa cópia (`scratchpad/clareza`, servida na 5174; a 5173 = hoje).** Cada parte tem uma chave na URL,
para ele ouvir parte por parte:

| parte | o que muda | chave para ouvir como hoje |
|---|---|---|
| a Terminus | o M2 refeito dos originais com o peso mantido e o estalo da culatra à frente (`_terminus-clareza.mjs`: prateleira −5 dB em 160 Hz, −4 em 280, +9 em 2,8 kHz, nada acima de 6 kHz), o laço em 0,4 (antes 0,25 com um arquivo mais escuro), o corte do vácuo 1800 → 3500 (o espaço segue abafado acima de 4 kHz) | `?t=a` (b e c = versões intermediárias) |
| a distância | os cortes sobem ~1,6×: ar 4200/2400/1300 → 6000/3800/2200, vácuo 3000/1400/900 → 4500/2400/1500 (longe segue mais escuro, mais estreito e com cauda) | `?dist=0` |
| o interior (F4) | o passa-baixa 4500 → 6500, o realce em 300 Hz +2 → +1 (menos "caixa") | `?lugar=0` |
| o breu | `Music.escuro` diz ao `Som` quanto a trilha ainda soa (−22 dB → 0,08): a camada dos sussurros para de ceder a ela | `?breu=0` |
| os sussurros | o arquivo re-nivelado a −1 dBFS (estava em −9) e o volume honesto ≤ 1; três alturas | `?sus=hoje`; `?sus=0` (padrão: o nível que toca hoje), `3`, `6` (dB acima) |

**Medido na proposta (a mesma régua):**
- a Terminus fica 3 dB sob a trilha em 2–4 kHz (a X-AELO, 3–5); no total, no nível da X-AELO (−22,6 contra −21,9
  dBFS); o grave em 250 Hz, +1,7 dB sobre hoje;
- jogando, a clareza (1–4 kHz) do mundo fica **no nível da trilha**: na F4, em 4 kHz, de −11,2 para +0,5 dB; na F2,
  de −6,2 para +2,9;
- o grave do mundo continua 4–13 dB sobre a trilha: é o lastro, as explosões e o leito da F4. Fica para depois, se ele
  ainda ouvir embolado;
- no breu, os sussurros sobem +6,4 dB no mesmo volume de hoje (`sus=0`): é quase a soma do que ele pediu em 25 e
  26/11 (~+5). Com `sus=3` sobem +9,4; com `sus=6`, +12,4. A batida passa a ficar 18/15/12 dB acima deles, contra 24
  hoje. Regular o coração (E2) fecha o resto.

**O que falta, quando ele escolher:** aplicar no projeto do jeito certo:
- os arquivos da Terminus e dos sussurros refeitos dos ORIGINAIS (a cópia re-codificou o OGG, o que basta para ouvir);
- as linhas no `SONS.md`;
- a chave do `Music.escuro` sem o protótipo;
- os testes de som (`test-som`, `test-som-*-jogo`) e a medida de novo.

## 9. 02/12 — A VARREDURA COMPLETA (antes de ele testar)

> Ele: *"Antes de testar, se nesses pontos foram achados pequenos erros de leitura ou regulagem, pode haver outros no
> sistema de som. Procure por mais desses, mas faça uma varredura completa."*

**Como.** Sete medidores novos (`scripts/_som/`): `_varrer-estados` (o que o som guarda ao sair de cada situação),
`_varrer-arquivos.py` (os 328 arquivos: atraso, cortes, clipe, fase, estéreo, OGG × M4A), `_varrer-emendas` (a emenda de
cada laço como o navegador toca), `_varrer-jogando` (as 4 fases e 11 fases de chefão jogadas: todo som que falta, é
recusado, cortado ou preso), `_varrer-niveis` (cada som, no lugar e na força em que toca, por oitava, contra a trilha
daquela fase), `_varrer-mistura` (os volumes do jogador) e `_varrer-pular` (pular a cutscene). Mais a leitura inteira do
tocador, da trilha, do ambiente e das ~330 chamadas.

### 9.1 Erros provados (todos já corrigidos na cópia da 5174)

| # | O erro | Medido hoje (5173) | Na proposta (5174) |
|---|---|---|---|
| V1 ⚠️ | **Sair do breu da Besta deixava a trilha quase muda PARA SEMPRE**: `Music.escuro` não voltava ao sair para o menu nem ao morrer e tentar de novo; só o próximo breu desfazia | o menu e a F4 recomeçada com a trilha em **−28 dB, cortada em 180 Hz** | aberta em 1,4 s (toda troca de cena limpa os efeitos da trilha, num lugar só) |
| V2 | **A trilha abria em cima do urro de morte da Besta**: o `destroy` dela, 1,2 s depois do golpe, atropelava a regra de 26/11 (*"o urro abre sozinho"*, 1,9 s). O medidor da época batia direto no chefão e não passava por essa limpeza | aberta em 1,4 s | em 2,3 s, depois do urro |
| V3 ⚠️ | **O LASTRO não é um ronco contínuo**: o arquivo em laço é a explosão esticada, que cai de **−15 a −76 dB em 7 s** e volta de uma vez. Numa cadeia longa, 2–3 s de ronco, silêncio, e um baque a cada volta | 36 % do laço mudo | refeito da mesma tomada dele, sem a queda: contínuo, no nível de antes |
| V4 | **O teto de 24 vozes matava LAÇOS** (que não voltam) e cortava primeiro os sons LONGOS do cenário, por serem os mais velhos | a broca do drone minerador morta por um acerto num drone; o laser das sondas, a enguia, a fornalha e o coração da F4 cortados no meio | os laços fora do teto; a vítima é a voz mais perto do fim: 0 cortes em 125 s de F2 |
| V5 | **A escala de 18/11 foi feita em LUFS, sem a trilha; a trilha subiu 8 dB em 19/11.** LUFS conta o grave: 12 sons estavam "no nível" e não tinham nada acima de 250 Hz que passasse da trilha | a explosão GRANDE de metal (−78 dB em 1 kHz no arquivo), o tiro inimigo, o tiro da Manta, o tiro do drone minerador, o acerto e a morte de ROCHA (a morte em −28 LUFS), a roda da Sentinela, as moscas, a pupa, o coração da F4, o baque da F3 | refeitos da tomada que ele escolheu (`_clarear.mjs`): o próprio grave saturado por cima (o que ele aprovou no batimento de 26/11), ou a presença; na explosão grande, um estalo por baixo |
| V6 | **Os laços dos elites instalados no nível de MOTOR** (−24 LUFS) por padrão: o erro que os laços de chefão tinham em 17/11, consertado só neles | moscas em −34,5 LUFS, a roda só grave | junto com V5 |
| V7 | **8 laços com clique na emenda**: o codec e a conversão para 48 kHz mexem nas pontas | o zumbido do Leviatã 26 dB acima do que o cerca (nas cutscenes sem música), o lastro, a nebulosa, o 2º fundo da F4, o motor da Manta, a caverna, a F2, o espaço | costurados no tocador: −62 a −78 dBFS (eram −44 a −61), 12 a 22 dB abaixo |
| V8 | **O volume GERAL mudava a mistura**: o abaixamento da trilha lê o mundo DEPOIS do GERAL, com um limiar fixo | com GERAL em 4 a maior explosão abaixa a trilha 0,3 dB (em 10, 3,8) | 3,8–4,0 em qualquer GERAL |
| V9 | **Fechar a NAVE PERDIDA (ou sair da pausa) devolvia o som da luta velha** por um instante, e o mundo e a trilha voltavam num salto | −13 dBFS no intervalo | −25 dBFS por 25 ms; a volta em 180 ms |
| V10 | **Pular uma cutscene empilhava os sons dela** em ~1 s (a cena corre 12×) | pico +1,2 dB antes do limitador | o mundo se cala enquanto corre e volta na escolha (sem pilha: o limitador não trabalha) |
| V11 | Vozes de menos: os estilhaços da lava ouvidos 0,14 s de 0,73; as explosões biomecânicas, 0,4 de 1,6. E o corte de voz em 30 ms, audível na explosão das cartas (3 de cada 4 são cortadas) | — | 4 e 5 vozes; o corte em 90 ms |
| V12 | O batimento da Besta com o arquivo estourado (117 amostras no teto) | o limitador trabalhando 32 % da 3ª fase | arquivo limpo, 2 dB abaixo: 24 % |

### 9.2 Duas leituras MINHAS que estavam erradas (01/12)

- **E2 estava 3 dB exagerado.** O `_medir-chefes.mjs` toca os sons SEM posição na tela; o jogo toca COM, e o pan de um
  som mono no centro tira 3 dB. O coração da Besta é **−8 a −9 LUFS no jogo, não −4,8**, e não passa de 0 dBFS. Ele ainda é o que
  mais repete alto, mas não é o estouro que eu descrevi. Como ele aprovou a luta jogando, só o arquivo foi limpo.
- **R1 era energia, não som.** Eu medi a ENERGIA do lastro no chefão (1,8) e concluí *"um ronco quase cheio a luta
  inteira"*. Com o arquivo de hoje (V3) o que soava era um baque a cada 7 s. Com o lastro consertado o R1 passaria a ser
  verdade: por isso a explosão das cartas enche 1/3 do que enchia (0,3 → 0,1).

### 9.3 O que está certo (varrido, nada a mexer)

Nenhum nome tocado que o catálogo não tenha, em 4 fases e 11 fases de chefão. Nenhum arquivo com estéreo torto ou que suma
em mono; OGG e M4A iguais em nível e duração. Os ataques dos tiros e das telas na hora. A aba escondida e de volta: os
fundos, o motor e a trilha retomam. A água da F4 e as trocas de lugar voltam ao normal ao sair (a parede lenta da Besta, só conferida no código). EFEITOS,
MÚSICA e GERAL em 0 calam de verdade.

### 9.4 O que é decisão dele (não é erro; não mexi)

1. **A pausa e a mesa de cartas não congelam os sons.** O jogo para, mas um aviso de ataque que já começou continua e
   acaba; ao voltar, o ataque vem sem o resto do aviso. A spec (15/11) decidiu só ABAFAR na pausa; na mesa, nem isso
   (medido: o motor e os fundos seguem cheios). Proposta: congelar e retomar de onde parou, nos dois.
2. **As explosões das cartas não descem no vácuo.** A regra dele de 15/11 (*"no espaço não se ouve bem ruídos de
   explosão"*, 60 %) vale para a morte dos inimigos, mas não para `explosao.carta`, `efeito.combustao` e a descarga
   (`Fx.choque`): elas tocam 4,4 dB acima das outras na F2 e na F3.
3. **Os controles de volume são lineares**: de 10 a 5 cai só 6 dB, e quase toda a mudança que se ouve está entre 3 e 0.
4. Do §7, seguem: E3 (3 créditos), E4 (órfãos + 12 MB de MP3), R2a, R3, O1–O4, o peso do download.

**Com tudo junto, jogando (`_medir-abafo --so 2`, a TERMINUS atirando):** na faixa de 2–4 kHz o mundo fica +3 dB sobre a trilha na F1 e na
F2 e −1 na F4. O grave da F4 (63–250 Hz) ainda fica 8–12 dB sobre ela: é o próximo suspeito se ele ainda ouvir embolado. Os testes de
som no jogo passam na 5174.

### 9.5 Na 5174

As chaves do §8 seguem valendo; a nova é **`?claro=0`** (V3, V5, V6, V11 e a parte do R1 como hoje). V1, V2, V4, V7–V10 não têm chave:
são defeito. 
**✅ 02/12 à noite — APLICADO NO PROJETO (sem commit).** As decisões dele: os sussurros entre 3 e 6 (**+4,5 dB**); **congelar** os sons na pausa e
na mesa (`Som.congelar`, `test-som-congelar-jogo.mjs`); as explosões das cartas ficam como estão. Os arquivos foram refeitos dos originais
(`_instalar-varredura.mjs`), as chaves saíram, os créditos estão no `SONS.md` (o E3 também). O `test-som` passa inteiro pela 1ª vez.

## 7. O que preciso que ele decida — na ordem que eu recomendo

1. **Os sussurros (E1):** a camada de ação + re-nivelar o arquivo + escolher o nível de ouvido numa folha. É a queixa
   dele que ficou sem resposta duas vezes.
2. **Regular a Besta (E2):** medir e trazer à escala, ele confirma na luta.
3. **O lastro no chefão com o Explosivo (R1):** a explosão no chefão não enche o lastro (ou ¼).
4. **Os créditos e a limpeza (E3, E4):** as três linhas e os órfãos — posso fazer direto quando ele disser.
5. **A compressão de cola (R2a)** e **o som da trava (R3)** — os dois mexem em como a luta SE SENTE; com folha.
6. **As oportunidades (O1–O4)** — uma de cada vez, se ele quiser; e **o peso do download (§4)** antes do deploy.
