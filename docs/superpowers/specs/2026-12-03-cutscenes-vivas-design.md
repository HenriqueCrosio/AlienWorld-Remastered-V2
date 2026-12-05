# As cutscenes vivas (03/12, à noite)

> Ele: *"Ao finalizarmos essas adições e ajustes, vamos focar nas cutscenes, para que elas reflitam essa melhoria que implementamos"*, e, com o som das fases aprovado, *"iniciamos as cutscenes"*.

**Estado: NO PROJETO (04/12).** 03/12: ele ouviu e aprovou (*"o restante ficou ótimo"*) menos quatro pontos (§6). 04/12: os destroços e a explosão do hangar (*"ótimos e muito bem acabado"*) e os rádios do
fim (*"ficou bem melhor"*) aprovados; os de chegada refeitos das vozes originais (§7), e *"pode aplicar"*. Folha, com imagem e som: `folhas/2026-12-03/cutscenes/` (só no disco dele).

## 1. As decisões dele que valem aqui (não reabrir)

As cutscenes **entre as fases não têm música** (20/11: *"É a pausa que o jogador precisa"*); os fundos `amb.cut.*` são arquivos dele; a trilha final entra na 1ª cena do fim e fica na frente; a
ferida é "quase nada"; nenhum som atravessa a troca de cena; cada cena compõe a própria sequência; os flybys e as naves são por nave.

## 2. O que estava errado (medido, `_gravar-cena.mjs`: imagem, som e cada som que começou)

| | 1 Aurora | 2 Doca | 3 Leviatã | 4 Fim |
|---|---|---|---|---|
| só o fundo toca (9 s de mesa) | 51 % | 62 % | 59 % | 30 % |
| sons pontuais mono | 20 de 20 | 23 de 23 | 28 de 28 | 8 de 9 |

- **A mesa de cartas era o pior trecho**, e é onde o jogador fica mais tempo: um ronco a −31 LUFS sem nada acima de 1 kHz.
- **O que se vê e era mudo:** a garganta do Leviatã enche de luz a cada 1,8 s; o casco da Aurora sobe; os cabos seguram as rochas; a carcaça vai passando; a onda do impacto.

## 3. O que entrou (53 sons, `assets/raw/sons/cena`, 227 gerações)

- **`CENAS` e `CenaViva`** (`regrasMundo.ts`, `MundoVivo.ts`): cada cutscene tem o caminho de entrada (`.voo`: o ar, e o que o roteiro diz) e **o lugar enquanto o jogador escolhe**, que continua sozinho
  pelo tempo que ele levar (o mesmo relógio do mundo das fases). Na destruição, o lugar cala.
- **1:** o controle de voo, o casco subindo, as travas, o convés trabalhando na nave dele; e o mesmo rádio gritando, ela se partindo, os destroços no casco, o ar fugindo. A cadeia de explosões 2 dB mais baixa
  (o casco carrega o peso agora).
- **2:** o computador da doca e o minerador; cabos, gerador, guindaste, holofote; **a nave viva respira na laje** (x dela) e acorda se ele a levar; a sobrecarga, os mineradores, a laje se soltando.
- **3:** a nave morrendo (manca: `avariada`), o socorro sem resposta; **a garganta pulsa no quadro em que a luz cresce** (`QUADRO_DA_LUZ`); faíscas nas junções (uma ouvida a cada 2,6 s); as carcaças, algo na
  parede; ela grita, a boca bate no quadro em que fecha, o hangar desaba; cada peça do entulho soa onde cai.
- **4 (com a trilha na frente):** o gemido, os pedaços passando, a queda crescendo até o impacto, a onda, um prédio cedendo, a carcaça esfriando, as primeiras vozes depois da guerra, as costelas, o último sopro, a
  última voz sob o fade.
- **Os sons dele/aprovados:** os mesmos, no mesmo volume, só **abertos em estéreo** (`_montar-cena.py --abrir`); o pouso e a decolagem andam com a nave.
- **Rádio nunca é palavra** (`troca`). **Sob demanda:** cada cutscene traz os seus (`Som.trazer`), e a luta do chefão anterior já os busca no cache (`Som.aquecer`).

## 4. Depois (LUFS, só os efeitos)

| | antes | agora |
|---|---|---|
| só o fundo toca | 51 / 62 / 59 / 30 % | 10 / 6 / 2 / 11 % |
| a mesa de cartas | −31 (1 e 2), −24 (3) | −21 a −25, −19 a −21 |
| a cena inteira | −13,2 / −11,8 / −16,2 | −14,7 / −14,9 / −15,2 |
| o fim, com a trilha | −15,0 | −14,9 |

Testes: `test-cenas-vivas-jogo --porta 5174` (novo), `test-som-cutscenes-jogo --porta 5174`, `test-mundo <src>`, `test-mundo-jogo --porta 5174`.

## 5. Como entrou no projeto

Os 53 sons novos em `public/sfx/cena` (takes e pedidos em `assets/raw/sons/cena`); os 30 abertos em estéreo por cima dos seus em `public/sfx/{cutscenes,momentos,final}`. O `momento.f1.estrondo.xaelo` usa um deles (o flyby): de 0,74
para 0,715, para soar igual. Os destroços em `public/sprites/cut3` (`_assar-destrocos.py public/sprites/cut3 src/systems/destrocosHangar.ts sprites/cut3/`); saíram `entulho-1..4.png` e `_instalar-destrocos.mjs`.
O crédito: `docs/SONS.md` (o `_creditos-mundo.py` já conhece a lista `cena`) e `public/CREDITS.txt`, que vai junto com o jogo.

Não mexi: a saída da atmosfera da F1 (`momento.f1.*`, já estéreo), a cena do hangar da escolha e a tela do amanhecer.

## 6. Os quatro pontos dele (03/12, 2ª rodada)

> *"Os radios de chegada na aurora, doca e hangar são muito similares, pode ser diferente e com a falha ficando maior na cutscene da doca e quase imperceptivel no hangar do leviatã. O rádio da cutscene final
> [...] podem ser mais baixos, e falhos, mas ir dissipando antes da cena fechar. [...] Os destroços que caem quando explode tudo são totalmente fora do que o visual do jogo representa, além disso a explosao que
> cruza o cenario deixa quadrados de sombra. Ajuste isso, tome a liberdade para criar os destroços certos. o restante ficou ótimo."*

**Os rádios** (⚠️ as vozes novas da Aurora, da doca e do hangar foram trocadas no §7; valem só os do fim). Eram iguais porque os sete passavam pela mesma banda, no mesmo nível, com o chiado já dentro do take. Agora o take é uma voz SECA de uma pessoa diferente, e a falha é feita em `_montar-cena.py`:

| | quem | a falha | LUFS | quanto se ouve na cena, por ½ s |
|---|---|---|---|---|
| Aurora | controladora jovem; oficial | nenhuma (`nitido`): voz inteira, duas notas abrem e fecham o canal | −23 | 99 99 100 88 88 90 40 |
| Doca, computador | voz de máquina | digital (`emperra`): engasga, perde bits, morre como motor sem força | −22,5 | 100 100 86 60 95 89 44 |
| Doca, mineiro | velho, voz grave | analógica (`fora_de_sintonia`): a voz desafina, o chiado come de 20 % a 72 % | −22,5 | 98 96 98 96 97 72 71 48 63 47 |
| Hangar | uma mulher chamando | engolido (`engolido`): duas sombras de voz no chiado surdo | −31 | 0 82 88 37 0 0 0 |
| Fim | os mesmos takes | levados (`levado`): menos pedaços, mais estreitos, mais baixos, até nada | −29 e −31 (eram −25,5) | 92 98 95 82 75 88 90 53 0 · 62 47 11 0 |

No fim, os tempos: 30,8 s e 36,0 s; o último acaba aos 39,6 s, um segundo antes do escurecer (40,6). `silabas` troca as sílabas de lugar cortando onde a voz está quieta: continua nunca sendo palavra, e sai limpo.

**Os quadrados de sombra.** A causa não era a folha da explosão (alfa 0 ou 255, limpa). O ADD do Phaser é (ONE, DST_ALPHA): sobre um fundo que não é opaco, o quadro INTEIRO da luz multiplica o que está atrás, a
parte vazia também. O céu das janelas era semitransparente. Conserto: um retângulo opaco da cor do vazio embaixo de tudo (`fundoOpacoCut3`, −200). `test-fundo-opaco-jogo.mjs` põe uma luz VAZIA em 3 profundidades em todas
as cenas e fases: só esta tinha o defeito (13 mil pixels, até 78 níveis somando as três cores); agora nenhuma. Parado, o céu das janelas muda no máximo 7 de 255 níveis.

**A cadeia** estava na profundidade 50, ATRÁS da parede (70): estourava do lado de fora e só as janelas mostravam. Agora corre na frente, carne nos dois primeiros (saem da garganta) e fogo nos outros oito (é o hangar que
estoura), nos tamanhos em que as folhas foram assadas. O volume do trecho é o mesmo (±0,3 dB nos segundos da cadeia).

**Os destroços** (`_assar-destrocos.py`) são pedaços da pintura dele, do original de 1672 px: a coluna entre as janelas, o arco com a lâmpada, o mastro, a raiz, os nervos do teto, a máscara, o convés com a faixa, o peitoril, a
viga. A borda da janela fica como foi pintada; o resto quebra em células. Cada um gira em 5 quadros assados (nunca `setAngle`), tem sombra no que está atrás, pontas de cabo e brasas; poeira e tremor quando bate; as lâmpadas piscam
e morrem. Mais 64 cascalhos que quicam e ficam no convés. As leis de 2026-07-19 e 2026-09-04 (fiadas de baixo para cima, da direita para a esquerda, depois da cadeia; as janelas #1 e #2 muradas) continuam.

Testes: `probe-cut3-visual.mjs --porta 5174` (a única falha, o painel de naves, é antiga e existe no `3a6b7759`), `test-cenas-vivas-jogo`, `test-som-cutscenes-jogo`, `test-mundo`, `test-fundo-opaco-jogo`.

## 7. Os rádios de chegada, com as vozes originais (04/12)

> *"A aurora estava boa, então pode manter a controladora e oficial que estavam mesmo, ela ainda está proxima do planeta, da frota, então o radio pega bem. A doca - os sons antigos estavam bons, quero que aplique
> falha e estática nos originais antigos. O hangar do Leviatã - O som original do radio bem falhado e estático, com o novo som no final, indicando que o que tinha ali foi interceptado pelo som. [...] O fim - ficou bem melhor!"*

- **Aurora:** o arquivo, o volume e o tempo de antes (0,9 s e 5,3 s).
- **Doca (`falha`):** os dois originais; 37 % da fala se perde (de 16–20 % no começo a 50–54 % no fim), a tempestade entra nos buracos, estalos, e o rádio escorrega da sintonia e volta. Os buracos são distribuídos sobre a FALA:
  sorteados no relógio, caíam nas pausas e a voz saía inteira.
- **Hangar (`interceptado`):** o chamado original com a falha mais forte (de 38 % a 70 %); no fim a voz é arrastada para baixo, o chiado se fecha, e aos 3,5 s outra coisa chama no mesmo canal (o take seco `l.longe2`, por
  `engolido`). Começa aos 0,7 s (era 3,3 s) para a segunda voz ser ouvida antes da queda (5,2 s).
- **Medido no jogo (04/12):** os três a −22,5 LUFS, como os originais; na cena ouvem-se de 73 a 100 % (o computador), 76 a 99 % (o mineiro falando), 69 a 99 % (o hangar, até a queda). Cenas inteiras: −14,7 / −14,9 / −15,4 LUFS.
- Testes no projeto: todos os de som e de cutscene, `test-fundo-opaco-jogo`, o build.
