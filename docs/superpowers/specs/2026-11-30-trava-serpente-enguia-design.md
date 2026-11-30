# A TRAVA POR FORMA NA SERPENTE E A ENGUIA COM BARRA PRÓPRIA (30/11)

> O caminho A do rebalanceamento do chefão, decidido por ele em 30/11 no retorno da letra B da passada de 29/11. O
> registro inteiro da conversa está no START `plans/2026-11-27-rebalanceamento-etapas-START.md`, § "A PASSADA DE 29/11",
> letra B.

## 1. O problema (as palavras dele, 30/11)

*"com a mão mediana … ainda os bosses estão sendo derretidos e não chegando em cada fase de mecanica. Isso faz com que o
jogador nem consiga ver todos os movimentos que os bosses fazem … a serpente, principalmente, não consegue usar as skills
pois as cabeças explodem rapido, a enguia só consegue dar o tubo de lava antes de morrer."* E: *"não senti muito esse
teto"*.

## 2. Os fatos (código e medidas de 30/11)

- **A mediana de dev** (Duplo + Cadência ×2) = 2 × 1,3² × 4,5 = **15,2 de dano/s**. O teto (29/11) da Serpente é 18 e
  o do Guardião/Besta 22,5: **da Serpente em diante, o teto fica acima da mediana e não corta nada** (só a cabeça, que
  vale 1,5, passa dele). O teto de 29/11 foi medido só com a mão forte e sem cartas.
- **A Serpente:** 100 de vida por forma (`LUTA.vida`), sem trava. A medição de 26/11 (antes da Cadência +30%): a mediana
  matou as formas em 6,6 / 9,0 / 10,8 s.
- **O ato de cada forma** (medido no jogo, `scripts/_serpente/_ciclo-formas.mjs`, a nave parada sem atirar):
  - A: pausa 2,4 → chuva 4,2 s → pausa → raio 15,1 s → pausa → gás 16,2 s = **45,7 s**;
  - B: pausa 2,4 → chuva 3,1 s → pausa → gás 16,3 s = **25,7 s**;
  - C: a rajada a cada 2,1 s e o leque a cada 3,4 s (`HAB.tiros.C`) = ~3,4 s.
- **O ciclo da enguia** (medido no motor dela, `scripts/_serpente/_ciclo-enguia.mjs`, sem dano): a fusão e o arco até
  8,5 s → os CANOS (o tubo de lava) 12,2–19,9 → o mergulho e a subida 20,5–26,4 → o ECO 28,8–33,3 → SOB O CASCO (os
  gêiseres) 37,6–42,3 → a volta ao posto em 45,4 (os canos do 2º ciclo em 47,9). A mordida dos 5 % abre a reta final, a
  única em que ela pode morrer. Com dano forte (`test-enguia-porte`), as três mordidas caem em 12,7 / 13,4 / 14,0 s —
  todas no primeiro tubo de lava, o que ele viu.
- **A enguia está fora do teto** (decisão de 29/11: *"as janelas dela já seguram"*): `destrocos` é `undefined` nela.
- **O modelo aprovado — o Guardião** (23/11, `BossNucleo`): a TRAVA POR DEGRAU (a vida não passa do degrau antes de o
  ataque novo aparecer), o dano a mais bate no CASCO (o brilho frio `0x7a8290`, sem dano), e o rodízio puxa o ataque que
  falta (a trava se encurta sozinha). A Besta (180 de vida, com trava) durou ~66 s com a mediana; a Serpente (420, sem
  trava) derrete: **o que decide se o chefão mostra os golpes é a estrutura**.

## 3. As decisões dele (30/11)

1. *"Perfeito, vamos de A"* — a trava por ato onde precisa (a Serpente, a enguia com a barra dela), a vida dos elites, o
   teto como está, a vida por último; os talentos por pontos descartados.
2. *"Vamos de a), mas fazendo com que o teto seja diminuido ou os bosses ganhem vida"* — a trava por FORMA (não por
   habilidade).
3. *"Segue pelo caminho A"* — a VIDA (não o teto): a vida da forma = a duração do ato × o dano da mão real; a trava é a
   rede de segurança (só a mão forte encosta nela).
4. *"Está bom assim, segue para spec e implemente"* — com as escolhas abaixo (liberar ao TERMINAR, as cores do Guardião,
   a enguia sob o teto, os 15/s).

## 4. O que entra

### 4.1 A trava por forma (as formas A, B e C)

- **O piso:** a vida da forma não desce abaixo de **1** enquanto houver uma habilidade da forma que ainda não TERMINOU
  nesta forma: A = chuva, raio e gás; B = chuva e gás; C = a rajada e o leque (cada um saiu uma vez). Com o atalho de dev
  que força uma habilidade (`?serpente=A&hab=raio`), só ela conta; com `hab=tiros`, nenhuma (sem trava).
- **Liberar ao TERMINAR, não ao começar** (diferente do Guardião): a habilidade da cabeça que cai se desfaz em 0,5 s
  (`HAB.aborta`) — liberar no começo deixaria a mão forte matar no primeiro segundo do gás sem que o jogador o visse.
- **O dano a mais bate no casco:** o golpe que o piso segura não tira vida e acende o brilho FRIO do Guardião
  (`0x7a8290`) — aceso enquanto os golpes seguem batendo (some ~120 ms depois do último; sem pisca-pisca, a lição de
  03/11), no lugar do clarão rosa da cabeça.
- **A trava se encurta sozinha:** com a vida no piso, a pausa entre as habilidades (2,4 s com dois tiros comuns) é pulada
  e a próxima é a que falta.
- Um golpe maior que a vida inteira da forma (só os scripts de dev) atravessa a trava, como no Guardião; a tecla `7` de
  dev (`devProximaFase`) também.

### 4.2 A enguia: a trava da reta final

- A mordida dos **5 %** (o crânio, que liga a reta final) só acontece depois do **primeiro ciclo inteiro** dela — os
  canos, o mergulho e a subida, o Eco e a corrida sob o casco (`LutaEnguia.cicloInteiro`: o 2º ciclo já foi pedido, na
  volta do 1º, ~42 s). Até lá a vida para logo acima dos 5 %. As mordidas dos 22 e dos 13 % seguem livres.
- O estado do worker ganha `cicloInteiro`; a `VidaEnguia.fere` recebe-o (ausente = livre, para os testes velhos).

### 4.3 A vida (conta minha: a duração do ato × 15 de dano/s — o ritmo da mediana na forma A em 26/11, com a folga de
quem desvia; a conferir com o robô)

| | Antes | Agora | A mediana leva (conta) |
|---|---|---|---|
| Forma A | 100 | **700** | ~46 s |
| Forma B | 100 | **400** | ~26 s |
| Forma C | 100 | **100** | ~7 s |
| A enguia | 120 | **400** | ~45 s até os 5 % (ela é atingível ~55 % do tempo), mais a reta final |

O contra do gás (15 % da forma) cresce junto. O teto por golpe (1/3 da forma) também; a bomba (12) cabe sempre.

### 4.4 A barra em camadas (as cores do Guardião)

A da Serpente (A + B + C = 1.200; azul `0x3f8fd8`, a borda `0x8cc8ff`) POR CIMA da da enguia (vermelha
`COLORS.enemyBright`, cheia); acabada a Serpente, a borda fica vermelha e a barra é a da enguia. O fundo
`COLORS.enemyDark`. Sem a enguia (o worker falhou: a fusão de antes), a barra de baixo é a da fusão.

### 4.5 A enguia sob o teto da Serpente

O teto (×4, 18/s) passa a valer na enguia: o `StageBoss` ganha `quemTeto` (a Serpente responde `'serpente'` a luta
inteira) e o `GameScene.janelaDoChefe` o lê antes do `destrocos.quem`.

## 5. O que NÃO entra (e o risco que fica à vista)

- **A mão sem cartas de arma** (casco, efeitos, bomba, drone) chega à Serpente no tiro base (os efeitos não chegam ao
  chefão): levaria ~4 min nesta luta. O remédio já decidido por ele em 21/11 e nunca feito — *os efeitos contam contra o
  chefão, reduzidos* — fica para depois de ele jogar.
- A vida dos elites e a dos outros chefões (o passo 4 do rumo): specs próprias, em seguida.
- O treino abre a mesa do meio da fase na hora (achado de 30/11): fica como está até ele decidir.

## 6. Os testes

- **Puros:** a regra da trava (`src/entities/serpente/trava.ts`: o piso, o golpe cortado, a que falta) em
  `scripts/test-serpente.mjs`; a vida nova (`LUTA.vida`); a `VidaEnguia` com a trava dos 5 %; o `test-enguia-porte`
  (a enguia com dano forte: a mordida dos 5 % depois do ciclo inteiro); o `test-teto-dano` (a enguia sob o teto).
- **Em jogo:** a sonda da trava (a forma A com dano forte: a cabeça não cai antes do gás terminar; a pausa pulada; a
  vida parada em 1); o robô da medição com a mediana na Serpente (o tempo de cada forma perto do ato); o typecheck; os
  testes da Serpente e da enguia de sempre.

## 7. O que foi feito (30/11; aprovado jogando e commitado em `5ee7d0e4`; plano `plans/2026-11-30-trava-serpente-enguia.md`, executado em linha)

- **A regra pura** `src/entities/serpente/trava.ts` (`exigidasDaForma`, `faltando`, `pisoDaForma`, `cortaPeloPiso`),
  testada em `scripts/test-serpente.mjs`; as vidas novas em `LUTA.vida` (A 700 · B 400 · C 100 · a enguia 400).
- **A trava na luta** (`BossSerpente`): `vistasForma` (a habilidade conta ao TERMINAR; a C, a rajada e o leque depois
  de voarem 1 s — `vistoDepoisDoVoo`, porque a fusão apaga os tiros em voo: contados no disparo, a mão forte matava a C em
  0,6 s); o golpe segurado acende o brilho frio `0x7a8290` (~120 ms depois do último); travada, a pausa é pulada e vem a
  que falta (na C, o padrão que falta e não está no ar).
- **A enguia:** `LutaEnguia.cicloInteiro` → `EstadoEnguia.cicloInteiro` → `VidaEnguia.fere` (o piso logo acima dos 5 %).
- **A barra em camadas** (`atualizarBarra`, as cores do Guardião) e **a enguia sob o teto** (`StageBoss.quemTeto`,
  `GameScene.janelaDoChefe`).
- **As medidas:**
  - `_trava-forma.mjs` (a mão forte simulada, 3 de dano por quadro): A no piso aos 3,9 s, as pausas puladas, a cabeça cai
    aos 40,32 s (o gás terminou aos 40,30); B no piso aos 2,2 s, cai aos 23,28 (o gás aos 23,27); C cai aos 2,85 s
    (antes da correção do voo: 0,58).
  - `test-enguia-porte` ("dano forte"): a mordida dos 5 % aos 42,8 s (era 14,0).
  - O robô piloto (550 ms) na luta inteira: **mediana** A 50,0 · B 26,8 · C 8,5 · enguia 66,4 = **2 min 32 s**;
    **forte** 48,2 · 27,5 · 8,2 · 64,8 = 2 min 29 s. A mediana chega ao piso mais ou menos quando o ato acaba (o
    desenho); a forte encosta na trava. Os 13–14 golpes no robô foram TODOS de contato ("morde") — o robô se alinha com a
    cabeça e encosta nela, e não lê a enguia como ameaça (0 ameaças na fase dela): falha do robô, não das habilidades.
- **Os testes:** `test-serpente`, `test-serpente-hab`, `test-enguia`, `test-enguia-porte`, `test-dev-atalhos`, o
  typecheck — verdes.
- ⏳ **Ele jogar:** a luta inteira (`N` no menu de dev, ou `?fase=serpenteA&mao=real`); o brilho frio se lê como "segurou"?
  a luta de ~2,5 min cansa? a barra azul por cima da vermelha.
- ⚠️ **30/11, noite — a placa REPROVADA por ele e consertada** (*"o efeito do raspar da borda quando a enguia entra no
  buraco desaparecesse ou ficasse atrás da placa … na fase do cano que joga lava, a placa ficou na frente"*): a cópia da
  placa que a enguia compõe (`enguiaLabio`) empatava em 0,97 com o desenho da placa da Serpente, que era desenhado por cima
  e tapava a fumaça, as faíscas e o fogo. Agora `camadaEnguia.PROF_LABIO` = 0,978. Provado na tela contra o último commit
  (cópia na 5174, `scripts/_serpente/_comparar-labio.mjs`): a raspagem, o mergulho, o afundar e os canos iguais aos de
  antes; a nave por cima da placa.
- ⚠️ **30/11, noite — a trava passou a ser da CABEÇA QUE CAI** (ele: *"o ciclo da primeira cabeça é quando ela termina sua
  skill, o gás e fogo são das duas ultimas"*): `trava.ts` `DA_CABECA_QUE_CAI` — A (a ciano) a chuva e o raio; B (a verde)
  a chuva e o gás; C igual. A ciano cai em 23,35 s, logo depois do raio (antes 40,3 s, depois do gás). E **o Incendiário**
  não acende mais o gás no primeiro toque: esquenta o termômetro ×2 (a opção 1 dele).
