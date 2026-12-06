# A passada da etapa 5 (04/12)

As palavras dele, letra por letra: `plans/2026-12-04-etapa5-passada-START.md`; o desenho das rotas: `folhas/2026-12-04/passada/desenho-dele-rotas.png`.

**Estado (05/12): NO PROJETO, sem as naves (§10), com a 4ª rodada (§11); commitada e empurrada (`7ffcceae`, `856e7f1e`, `830ec73f`); juntada ao `main` (`060bf980`). FECHADA: o veredito no fim do START.** O Guardião → Besta (*"Perfeito"*), o aro (*"Ficou bom"*), a Enguia, o ímã e os enxames rápidos APROVADOS; o volume (§9) esperando o veredito. Folha:
`folhas/2026-12-04/passada/index.html`. Testes: `test-passada.mjs` e `test-passada-jogo.mjs`. (O `plans/2026-12-04-passada.patch` é de antes, com as naves: só registro.)

## 1. A Serpente → a Enguia (`serpente/cenaFusao.ts`)

Era: um escorregão de 0,9 s, 1 s de buraco vazio, três luzes em quadradinhos e a Enguia subindo à vista. Agora: **agonia** (0,55 s no lugar, gás e cinza das feridas), **queda** em 3 trancos presos na borda (1,5 s), **silêncio** sob a
fumaça (1 s), **luzes** dentro dela (0,5 s), **sucção** (0,5 s), **estouro**. A Enguia salta a 560 px/s pelo meio da fumaça e PARA rugindo por 0,85 s antes do arco (`roteiro.ts`, `bote`; a maquete do oráculo fica como era).

## 2. O Guardião → a Besta (`cenaBesta.ts`, `fx/luzEmergencia.ts`)

A partir do estouro: 0,1 s a energia cai em piscadas; 0,75 s dois olhos abrem e fecham; 1,3 s três luzes descem do teto e giram; 2,2 s a Besta nasce no escuro em **silhueta preta** e ruge, salta; ao **pousar no lugar**, a luz volta nela.
O escuro é uma lona MULTIPLICADA (`AMB` + vermelho × feixe): só existe o que o feixe toca, e em vermelho. A trilha fecha e abre junto.

## 3. A fumaça em pixel (`fx/nevoaPixel.ts`)

Os tufos são só DENSIDADE, somada na resolução nativa a 30/s; desenha-se a densidade em 5 tons do lugar, com relevo e luzes dentro, e o que é ralo rasga em farrapos pelo ruído. Nunca disco que desbota.
**O aro da raspada** era isso: discos desbotando. `desenho.ts` `fumaca` (só no jogo; o oráculo mantém o disco). Custo: p95 4 ms por passo.

## 4. As regras

- **A parede da direita** (`systems/telaVisivel.ts`): o tiro morre em x = 384 (era 392, e o corpo do inimigo entra antes dele); contato só vale com um pixel na tela; `intocavel` inclui quem está fora (bomba, cartas, teleguiado), e as construções e portas também.
- **O ímã** (`flight/repulsao.ts`): 30 px, 165 px/s na borda × (1 − d/30)²; com a tecla apertada para a 7 px. Só no voo livre, só em cima (a linha do placar) e embaixo; na arena da F4, as paredes. `?ima=forca,alcance` em dev.
- **Os enxames**: nuvens 20→25, 30→38, 27→34, 12→15 (mais longas, não mais coladas). ⚠️ `test-enxame.mjs` espera os números antigos: atualizar ao aplicar. **Investida** (`investida`): ponta de lança a 178 px/s na direção da nave.

## 5. As naves (`entities/rasante`, `data/numerosRasante.ts`)

`rasante`: marca vermelha no topo e assobio (0,8 s), desce por uma das 3 rotas do desenho (a curva passa pela ponta das setas, testado), atira em leque, sai pela esquerda. `passante`: vem de longe nos tamanhos dos losangos dele, atira
duas vezes, só pode ser acertada no plano do jogo, nunca encosta na nave, passa pela câmera. 108 desenhos do PixelLab a 128 px (`assets/raw/rasantes`, 270 gerações); todo ângulo e tamanho reduzido do MESMO desenho (`_assar-jogo.py`).
Provisórias: F1 `f1b` 1-1 / frente 1-3, F2 `f2b` 2-0 / 1-2, F3 `f3b` 2-1 / 1-0. Os horários estão na folha e em `StageDirector.ts`.

## 6. Ao aplicar

Sons `passada` → `public/sfx/passada` (catálogo: folha 23, hoje em `../sfx-proposta/`), créditos no `docs/SONS.md`; folhas das naves → `public/sprites/rasantes`; `test-enxame.mjs`; rodar `test-enguia-porte` e `test-serpente-hab` no projeto (na
cópia faltam os dados deles). `test-besta-ritmo-jogo` (a bomba) oscila também no jogo de hoje: falhou 3 de 4 vezes no `d28c494a`.

## 7. A 2ª rodada (04/12, à noite) — vale sobre os §1, §4 e §5

- **A Enguia sai pelo movimento ORIGINAL** (*"quero exatamente o movimento e comportamento da enguia do vídeo original"*): o salto e a parada rugindo saíram. Mudou só a espera escondida, 1,6 → 1,06 s (`roteiro.ts` `espera`), para ela
  cruzar a fumaça do estouro; `test-passada` prova o caminho e a velocidade idênticos por 9 s. A boca do buraco segue soltando fumaça 0,9 s depois do estouro.
- **O ímã dá um coice** (*"fica com aspecto de freezada na borda [...] se o jogador forçar muito, jogue ele para baixo levemente"*): `CampoDaBorda`: 0,26 s forçando a menos de 13 px → 320 px/s que morre a 5,2/s, ~20 px. `?ima=forca,alcance,coice`.
- **A descida é uma reta de 45°**, todas paralelas (`/ / /`), no ângulo em que a arte foi desenhada (nunca girada), de cima a baixo da tela; atira uma vez. Marcas no topo em forma de seta diagonal.
- **As de frente são de frente** (`cara`: geradas com o desenho dele como assunto e a `f2a` 1-1 só como ângulo). **As que vão** (`Partintes`, evento `partem`): de costas, só visuais, em esquadrão, atrás de tudo.
- **Os modelos se alternam** por fase e vista: `scripts/_rasantes/escolha.json` → `_assar-jogo.py` (18 tamanhos, luz de cima na borda, exposição automática). As dele: `f1a 2-1 · f2a frente 1-0…1-3 · f2c 1-3 · f3a 1-3 · f3b 2-1 ·
  f3c 2-1`; o resto é provisório. Mais 160 desenhos (9 espécies novas na diagonal, 40 de frente, 48 de costas): `assets/raw/rasantes` (268).
- As de longe ainda atiram (2 vezes) e só podem ser acertadas no plano do jogo; as de frente que eu tinha posto em 3/4 saíram.

## 8. A 3ª rodada (04/12, noite) — vale sobre os §§ 4, 5 e 7

- A Enguia e o ímã APROVADOS (*"Estão otimos, perfeito"*); os enxames rápidos também (*"traz um ar de mais desafiador e menos monótono"*).
- **As naves que chegam de longe SAÍRAM** (`passante` e tudo dela). **Uma nave por fase** (`NAVES` em `folhas.ts`, de `escolha.json`): F1 `f1a 2-1`, F2 `f2c 1-3`, F3 `f3a 1-3`; as que vão: F1 `f1a costas 1-1` (dele), F3 `f3a costas 2-1` (em teste), F2 `f2x foge 2-0` (provisória).
- **As que vão** (`Partintes`): entram pela borda de cima e cruzam até um ponto do céu (nunca abaixo de ~55 px). O som vem antes da imagem (`somAntesS` 0,86).
- **Animadas** (PixMiniMax 128², `_animar.mjs` → `anim/` → `_assar-jogo.py`): todo quadro pela mesma caixa, paleta e exposição. F1 abre a garra e F2 abre as lâminas no tiro; F3 bate as asas o tempo todo.
- **Lasers** (`LASER`, `salva`, `desenhoDoLaser`): F1 dois canos que convergem, 2×; F2 linha de 4; F3 três agulhas. Desenhados em 48 ângulos (nunca girados pelo motor), não estouram com o tiro da nave, um som por salva.
- **As vozes das naves** (*"precisam ser de naves, sem barulho de jatos, caças [...] algo mais puxado para star wars"*): `scripts/_som/_voo-nave.py`. Uivo de bicho segurado + chiado de pneu no molhado + zumbido; a passagem é física (caminho em volta da cabeça, Doppler de
  uma oitava, escuro atrás e longe) e o HRTF do navegador a põe nos dois ouvidos (`_espaco.mjs`). No barramento do lugar (`mundo.rasante.*`), por fase (`Mundo.naves`). O laser é um cabo de aço batido.
- **O céu da F1 não ficou mais cheio** (`RelogioDoMundo.cede`): 14,2 passagens antes; agora 5,2 só ouvidas + 9 vistas.

## 9. O volume dos finais, da nave e das armas (04/12, jogando a 5173)

Ele: *"Nos finais de fases [...] na transição para as cutscenes, que os sons estão muito altos [...] a explosao das naves, quando eu perco a nave [...] tiro triplo, explosoes [...] quase não se ouve mais nada"*, e perguntou se a 5173 era a versão completa.
**É:** os 631 sons são idênticos nas duas portas, arquivo e regra. O defeito era do som: **duas escalas**. O mundo de 03/12 vive perto de −20 LUFS (os 400 ms mais altos) e os momentos de novembro ainda estavam em −9…−12.

- `_calibrar-momentos.py` (a tabela `ALVO`): mortes, pousos e decolagens, saída da F1, o fim; a ordem entre eles mantida, o hangar que desaba é o que menos desceu. `_medir-finais.mjs` + `_ler-finais.py` gravam o caminho inteiro (luta → morte → cutscene).
- `ARMAS` (`mixagem.ts`, `Som.seguirArmas`): as armas têm barramento próprio e um regulador. O primeiro segundo é inteiro; o que é segurado recua 0,85 dB por dB acima de −23 dBFS, no máximo 8. Medido: a arma sem carta roda em −20 (recua 2,5), a mão barulhenta em −14
  (recua 7). O lugar passa a se ouvir em 50 % do tempo na F2 (era 38) e 83 % na F3 (era 66).
- O que NÃO mudou: os ataques e as vozes dos chefões, a trilha, o mundo.

## 10. As naves SAÍRAM; o resto foi para o projeto (05/12) — vale sobre os §§ 5, 7 e 8

Ele: *"descobri que esse tipo de trabalho vai custar muito tempo, a implementação dos flybys visuais + os inimigos que descem atirando. Então tudo isso pode ser deixado de lado"*. E perguntou se o que ele tinha pedido ANTES delas já
estava na 5173: não estava. Eu tinha prendido os itens aprovados atrás das naves, esperando fechar a rodada inteira. **Item aprovado vai para o projeto na hora, sem esperar o resto da rodada.**

- Saíram do código: `entities/rasante/` (`Rasante`, `Partintes`, `folhas.ts`, `regras.ts`), `data/numerosRasante.ts`, o inimigo `rasante`, os eventos `rasante`/`partem`, as folhas no `BootScene`, o `cede` do céu (`AmbienteDaFase.cedeOCeu`,
  `MundoVivo.cede`, `RelogioDoMundo.cede`, `Mundo.naves`), os sons `mundo.rasante.*` e `rasante.laser*`. Os desenhos ficam em `assets/raw/rasantes`, as tomadas em `assets/raw/sons/passada`, as ferramentas em `scripts/_rasantes`.
- **Os enxames rápidos ficaram**: `data/numerosInvestida.ts` (`INVESTIDA`) e `entities/investida.ts` (`pontaDeLanca`), nos mesmos horários.
- No projeto: os 13 sons da folha 23 em `public/sfx/passada` (créditos no `docs/SONS.md`, pelo `_creditos-mundo.py`); `test-enxame.mjs` com os números novos.
- **Testes:** 62 puros e 40 de 42 no jogo passam; os 2 que falham (`test-controle-jogo`: as linhas RESTAURAR e ARCADE da configuração; `test-guardiao-lava-jogo`: a nave parada em (60, 60)) falham IGUAL no `d28c494a`.
  Ajustados à passada: `test-som-chefes` (a morte nova da Serpente; sem mesas de cartas: a de suprimento da F3, aos 50 s, caía no 1º jato da Enguia e pausava o jogo), `test-som-nucleo` (a Besta pousa depois do apagão) e
  `test-som-trilha` (abaixo).
- **Consequência do §9 na trilha:** o fim do chefão abaixa a trilha ~1 dB por ~3 s (era −4): ele desceu 5,9 dB e a trilha só abre espaço para o que passa de −15 dBFS. As medidas do §9 já foram feitas com a trilha. Se o fim ficar fraco
  contra a música, o remédio é devolver o espaço na trilha (`abreEspaco`), não subir a explosão.

## 11. A 4ª rodada (05/12, jogando a 5173 com tudo aplicado) — APROVADA, NO PROJETO, commitada e empurrada (05/12)

Ele: *"Faça esses ajustes, os sons melhoraram"* (o volume do §9 passou). Folha `folhas/2026-12-05/passada-r4/index.html` (antes e agora, com som). Filmagem: `scripts/_transicao/_filmar-roteiro.mjs`.

- **O urro no apagão** (`cenaBesta.ts`, `CENA_BESTA.urro` 0,46 s, com tremor): ela urrava só ao nascer (2,2 s). Ao aparecer em silhueta, só o eco (`predador.urro2` a 0,6; `Predador` `noEscuro`).
- **A subida da F1** (`scenes/subidaF1.ts`, `Parallax.saltarParaOEspaco`, `GameScene.piloto`): a decisão nº 3 (zero-G com o controle na mão) caiu por pedido dele. Na última
  explosão os comandos travam (`piloto`, corpo desligado, `semDanoAte`); 0,9 s depois um CORTE PRETO; atrás dele o espaço de uma vez e some o que a luta deixou (tudo o que nasceu depois de
  a Torre começar a morrer, e as estrelas soltas); a nave entra por baixo a 45° num caminho fixo (Bézier), acelera e nivela, ar queimando no bico e riscos na diagonal; na metade, o clarão e o
  letreiro; sai pelo alto. 5,8 s da explosão à cutscene. O som da saída começa no preto.
- **O laser da ciano atravessa a crista** (`geometriaRaio.feixe`: vai até a borda da tela, `xc` = onde cruza a crista e a queima).
- **O termômetro** (`HAB.gas`): `termoTiro` 1/30 (era 1/12), `termoCarta` 1,5 (era 2), a faísca só esfria `termoFaisca` 0,2 (zerava). Medido parado atirando: forte 2,4 → 6,7 s; com Incendiário
  ~0,9 → 2,9 s. `REGRAS_JOGO` (em `numerosHab.ts`) liga as regras novas; o oráculo da maquete (`test-serpente-hab`) as desliga para comparar o resto quadro a quadro.
- **As orbes do Eco** (`ECO_JOGO` em `enguia/numeros.ts`, `Eco.segue`): explosão 15 → 24 px; as sementes 1 e 3 são atraídas pela nave dentro de 60 px (até 55 px/s; fora, freiam), anel pontilhado
  violeta mostrando o alcance. Só no jogo: a maquete (`maquete`) segue a aprovada.
- **O último suspiro** (`SUSPIRO` em `gestos.ts`, `RoteiroVivo.suspiro`, hab `suspiro`): o golpe que a mata vira 2,6 s onde ela está — a boca abre (`dor` 0–3), segura no grito (`voz.enguia.morte`),
  gás escuro e brasas para a frente, a brasa apaga (`agonia` 0–8), a cabeça cai; depois a morte de sempre. Empinar a cabeça a tirava da tela (ela está no alto): o suspiro é de frente para a nave.
- **A seta no buraco** (`fx/descidaRombo.ts`, `BossSerpente.soltarRombo`, `GameScene.abrirRombo`/`entrarNoRombo`): o mundo não volta a rolar depois da morte (`saidaPeloRombo`: o buraco saía da
  tela); 0,7 s depois, uma seta grande em pixel (27×31, cores da nave) balançando sobre o buraco e setinhas descendo para dentro; a fase espera; a nave no buraco → comandos travados, ela afunda
  atrás do lábio, menor e mais escura, preto, a cutscene do hangar. Sem tempo-limite.
- Testes novos: `test-passada.mjs` (o caminho da subida, o Eco do jogo, o suspiro), `test-passada-jogo.mjs --so urro|subida|rombo`, e `test-serpente-hab` com as regras do jogo.
  `test-som-cutscenes-jogo` espera o corte preto (`pretoDaSubida`) para ouvir a saída da F1.
- **Veredito (05/12):** *"Todos ficaram ótimos, pode passar para o projeto"*. Os seis no projeto no mesmo dia.


## 12. O playtest (06/12, jogando a 5173 com `?registro`) — o aro (APROVADO), a Besta e os créditos, NO PROJETO

As palavras dele: *"Na build de registro e na 5173 (mais atualizada) o problema do aro voltou na fase da enguia"* (o print: a fumaça da raspada na borda esquerda do buraco, um aro fino atravessando) e
*"Na luta com a besta, a borda que repulsa (cima e baixo) não estão deixando a nave fazer aquele desvio de passar por cima da besta no avanço dela com o slash + pulo no final...talvez seja interessante
ser mais permissivo na parte da besta"*.

- **O aro desta vez NÃO era a fumaça** (a do §3 continua se desfazendo em farrapos). Era uma COSTURA de 1 px: a freada para a faixa do rombo onde o passo do quadro deixar (299,6 na medida), o
  `roundPixels` desenha o lábio do jogo (`serpenteRomboLabio`, 0,97) no pixel arredondado (141), e a enguia desenha a cópia dela do lábio sempre em `N.rombo.labio.x` = 140. Na borda esquerda do
  buraco sobrava uma coluna do lábio do jogo fora da cópia; a fumaça que cai ali vai para a lona de baixo (0,9), DEBAIXO dele — o contorno do lábio aparecia atravessando a fumaça. Intermitente: com a
  freada parando abaixo de 299,5 não acontece (por isso "voltou"). Medido: 69 px do lábio fora da cópia, 60 com fumaça por baixo. **O conserto** (`BossSerpente.assentarRombo`): quando o mundo para, o
  casco inteiro anda o que falta (< 1 px) até o lábio cair no pixel da cópia (faixa em x 299), antes de o casco vivo copiar a faixa. Depois: 0 px fora da cópia. `test-passada-jogo --so labio`.
- **A Besta** (`REPULSAO_BESTA` em `flight/repulsao.ts`, `StageBoss.ima`, `BossNucleo.ima`): o desvio é DELE (25/11, *"consigo passar para trás do boss, assim ele rasga a frente e eu escapo"*); o ímã
  do §4 (30 px, o coice de 20 px para baixo) o fechou — os 3 golpes de slash do registro de hoje pegaram a nave no alto (y 50, 62, 63). Na luta dela o campo é uma almofada: alcance 10 px, SEM coice.
  Medido segurando para cima: a nave encosta a 1,8–3,8 px do teto (era 6,8–29,6, com os coices), inclusive no agacha e no slash; a parede só morde com 3 px dentro. O Guardião segue com o ímã da fase.
  `test-passada.mjs` (o perfil puro) e `test-passada-jogo --so besta`.
- A leitura do playtest: `folhas/2026-12-06/playtest/leitura.md` (a marca "F4: o slash acertou em todas as 2 tentativas" é este ponto). Os arquivos `15-02-*.jsonl` (só o cabeçalho) são a aba
  dele recarregando quando o `src` mudou, não partidas.
- **2ª volta, jogada (06/12).** Ele: *"O aro ficou ótimo"*. E da Besta: *"o problema é que você tá considerando a linha da borda de metal, pode colocar essa linha para o meio da borda de metal que
  já funciona"*. Na luta dela a linha do ímã é o MEIO da faixa de metal visível (`Ima.meio`): no teto, entre a linha do HUD (`REPULSAO.topo`, 14) e a face (~29–35) → ~9 px dentro do metal; no chão,
  entre a face (~182–190) e o pé da tela → ~15 px. A parede dela NÃO morde (sem duto: `Placa.letal` 0), então o metal é só desenho sob a nave. Medido segurando: 7,7 px dentro do metal no teto, 12,2 no
  chão, sem coice (`test-passada-jogo --so besta`). O Guardião e as fases seguem com a linha na face.
- **Os créditos depois de zerar** (ele: *"quando o jogador zera o jogo e vai para a tela de créditos... e dá 'espaço' para continuar para o menu e depois inicia um jogo, quando ele morre, sempre volta
  para a tela de créditos"*). A causa: o `scene.start('Menu')` SEM dados do Phaser 3.90 devolve à cena os ÚLTIMOS dados dela (`Systems.start` só troca `settings.data` quando recebe algo), e nove
  lugares voltam ao Menu sem dados (a janela de derrota, a pausa, as interludes…) — depois do fim, todos reabriam o `resultado` da campanha. **O conserto** (`MenuScene.init`): o payload é lido uma vez e
  esquecido (`settings.data = {}`). `test-passada-jogo --so creditos` (o caminho real: o resultado, a tecla, um jogo novo, a morte, o [ESC] MENU da janela).
