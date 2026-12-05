# Etapa 5 — a passada geral dele pelas fases (04/12)

> ✅ **FECHADA 05/12** — as quatro rodadas aprovadas, commitadas e empurradas (`7ffcceae`), juntadas ao `main`
> (`060bf980`). Spec `specs/2026-12-04-passada-etapa5-design.md` (§10–11). O veredito e as sobras: o fim deste arquivo.
> A próxima sessão: o START `plans/2026-12-05-playtest-START.md`.

> *"Eu joguei, isso ficou absolute cinema. A história consegue ser contada durante as fases, até a chegada do final. Ótimo."*

## As palavras dele (não resumir, não corrigir)

> Alguns pontos de ajuste:
>
> - Na luta da serpente + enguia: Quando a serpente morre, ela simplesmente desce, quero preencher essa transição com mais efeitos de residuo, fumaça, gases, assim fica uma transição mais bem trabalhada. Até a chegada da
>   enguia, que vai sair do buraco através desses efeitos novos, dando aquele susto quando a enguia colossal sair do buraco. Na parte da luta da enguia, quando ela desce para o buraco, na raspada dela no buraco do lado
>   esquerdo, fica um aro transparente no final das faiscas, fumaça etc.
> - Na luta do gaurdião + besta: A mesma coisa acontece na transição da morte do guardiao na revelação da besta, esse momento precisa ser preenchido com efeitos que mascarem essa transição que está, fazendo com que o
>   jogador tenha a surpresa da revelação da besta. Pode ser algo do tipo: Quando o guardião epxlode, as luzes se apagam e luzes no teto vermelhas de aviso/emergencia ficam rodando, depois acendem quando a besta já
>   estiver na posição.
>
> Ajuste:
>
> - Percebi que os tiros passam da tela direita e acertam, muitas vezes, inimigos que nem entraram na tela. Quero que os tiros parem na "parede" da tela direita -> O jogador precisa acertar o que aparece na tela, isso
>   ocorreu com as portas (esfincters) antes do boss final da F4, mas causadas pelo mesmo motivo de continuarem fora da tela.
> - Outra coisa que será um ajuste importante... em muitas fases, arenas de boss, a nave consegue ficar muito colada nas bordas da tela de cima e de baixo, principalmente nas fases de gravidade zero (espaço), mas nas
>   arenas dos bosses isso também acontece. Quero que exista uma força que repulsa a nave para dentro da arena, como se fossem dois imãs de mesma carga se repelindo. A nave não vai ser repelida de forma extrema, mas terá
>   uma leve força que joga ela de novo para longe da borda (borda de cima e de baixo). Para as bordas laterais, esquerda e direita, não precisa ter uma força que empurra, a da direita o jogador nunca chega, a da esquerda
>   pode ajudar a fugir no ultimo px possível. Somnte as bordas de cima que podem beneficiar o jogador que foge de enxames etc....
> - O que eu percebi, que os enxames podem aumentar, mas os drones seguem sempre uma velocidade constante ou nem mexem, quem mexe é o cenário. Só que alguns enxames novos que entrarem nas fases (2 a 4) podem ter
>   velocidades mais rápidas na direção do jogador.
> - Queria fazer um teste de implementação nas fases, ai sim da F1 a F3 apenas, de naves que passam de cima para baixo atirando no jogador. Pode ser numa descida mais angulada, não vertical. Na F1 algumas apenas, para
>   ensinar o jogador. Na F2 e F3, nas partes com um gap de menos inimigos, assim, o jogador sempre vai precisar estar atento.
>
> Essa última ideia, precisa de criações no pixellab, de variações de naves e angulos diferentes. Veja esse print que desenhei possiveis rotas...[Image #7], veja que desenhei em vermelho uma ideia de ver a nave de longe
> chegar e passar pela camera e outras setas de naves que chegam de cima para baixo, com angulo mais inclinado. O que acha?

O desenho: `folhas/2026-12-04/passada/desenho-dele-rotas.png`.

## A 2ª rodada (04/12, à noite) — o retorno dele, letra por letra

> Vou dar meu feedback sobre cada item:
>
> A serpente + enguia: Eu gostei dos efeitos, ficaram muito bons. Mas quero exatamente o movimento e comportamento da enguia do video original, no novo video ela parou e depois continuou a subir, quero que ela saia do mesmo
> jeito do video original através dos novos efeitos e siga normalmente.
>
> Guardiao + besta: Perfeito
>
> O arco da enguia: Ficou bom
>
> Agora o ponto das naves:
>
> Geral -> As naves que vêm de frente, precisam ter a visão de frente da nave. Ou como foi construido na nave da F2 AQUI: [Image #8], mas esse modelo nao foi usado no exemplo da F2, eu escolhi os modelos, mas precisamos testar
> para ver se vão ficar bons.
>
> Naves que descem em todas as fases: Elas estão fazendo um movimento estranho, pensei em algo / / / em diagonal para baixo, mantendo a trajetoria e nao alternando para tentar pegar o jogador.
>
> Acrescimo, mas aqui somente visual, naves que passam por trás da camera e vao para longe, é o inverso das que chegam de longe e passam pela camera.
>
> Sobre as escolhas de modelo:
>
> f1a 2-1 · f2a frente 1-0 · f2a frente 1-1 · f2a frente 1-2 · f2a frente 1-3 · f2c 1-3 · f3a 1-3 · f3b 2-1 · f3c 2-1
>
> veja que peguei modelos que cabem na descida que indiquei, mas vamos gerar mais variações e outras para o de frente e de trás.
>
> 1- respondido acima
>
> 2- O imã está bom por não deixar a nave progredir para as bordas de cima e de baixo, percebi que se o jogador fica tentando subir ela fica com aspecto de freezada na borda de cima. Quero algo que, se o jogador forçar muito,
> jogue ele para baixo levemente
>
> 3 - Ajustar essas coisas primeiro

A imagem dele (as quatro frentes da `f2a`): `folhas/2026-12-04/passada/dele-frente-f2a.png`.

## A 3ª rodada — o retorno dele, letra por letra

> 1 - Estão otimos, perfeito. *(a Enguia e o ímã)*
> 2 - Eu gostei mais das naves que passam de costas (rumo de trás da camera para o longe do horizonte). Entao vamos tirar as que chegam. Deixar apenas o visual das naves dando um "rasante" na tela, quero que elas passem mais
> para cima, perto da borda de cima, para não atrapalhar muito. Elas vão ser seguidas por flybys, na f1 já existem diversos, alguns podem ser delas.
> 3 - Eu gostei da adição dos drones mais rápidos, traz um ar de mais desafiador e menos monótono.
>
> Sobre o numero 2: Retire entãoa s naves que se aproximam, não quero isso in-game. As que dão o rasante vão ser apenas visuais e som. Como se caças tivessem cruzado a tela.
>
> Agora sobre as naves que descem, ainda precisamos melhorar. Vamos facilitar, enxugar melhor. Cada fase terá 1 tipo de nave que desce atirando:
> F1: 2-1 (a primeira escolha). Para as que passam de costas: 1-1;
> F2: 1-3. Para as que passam de costas: refazer.
> F3: 1-3. Para as que passam de costas: testar a 2-1, refaça melhores variações.
>
> Os tiros quero que tenham um padrão diferente. menos "bolinha" e mais tiro a laser.
>
> Sobre os sons, os flybys de cada nave que passa de costas precisa fazer sentir o efeito de vir de trás da cabeça, passar e sujmir ao longe. As flybys das naves que descem, precisam seguir a mesma lógica. Foi o que disse, na
> F1 existem muitos flybys, caso queira reaproveitar alguns para não ficar em execesso, pode tambem.
>
> Quero animações para as naves escolhidas, se quiser aguardar ou já gerar das confirmadas, siga.

> *(no meio do trabalho)* mas os sons de flyby das naves precisam ser de naves, sem barulho de jatos, caças etc....algo mais puxado para star wars

> *(no meio do trabalho, jogando na 5173)* Verifique se todo o componente de som que decidimos na 5174 foi passado na íntegra para a 5173. Senti, principalmente, Nos finais de fases (logo após derrotar os bosses), na transição para as
> cutscenes, que os sons estão muito altos. Além disso, os efeitos da explosao das naves, quando eu perco a nave, muito altos tambem. Então me fez questionar se estou jogando naquela finesse que eu joguei na 5174.
> Testei a nave com tiro triplo, explosoes ao acertar etc, coisas que fazem muito barulho, junto com os tiros, quase não se ouve mais nada do restante dos efeitos do ambiente.
> Pergunto se, a 5173 já é a versao com todos os novos componentes. Caso ainda não seja 100%, fica explicado

> *(05/12, depois da resposta sobre o volume)* O problema foi que você não entendeu que eu queria retirar todos os escolhidos da primeira parte para apenas adicionar os ultimos que marquei e citei. Mas descobri que esse tipo de
> trabalho vai custar muito tempo, a implementação dos flybys visuais + os inimigos que descem atirando. Então tudo isso pode ser deixado de lado...o que mais me preocupa e, agora, quero uma explicação é: Tudo aquilo que pedi para
> ajustar, consertar antes de pedir a implementação desses novos inimigos foi jogado para o 5173? Os pormenores dos bosses, efeitos novos, borda repulsiva, drones mais rapidos, efeitos nas transições, sons nas cutscenes, nova
> estrutura de som para o jogo todo?

*(Não estavam: a estrutura de som, os 7 ajustes e as cutscenes sim; o resto da passada estava preso na 5174 atrás das naves. Ele: "Pode fazer agora" — as naves saíram e o resto foi para o projeto: spec §10.)*

## 4ª rodada (05/12, jogando a 5173 com tudo aplicado)

> Ajustes básicos:
>
> - O urro da besta precisa vir na hora do apagao. Para mostrar que surgiu algo.
> - Logo após a morte da torre da fase 1, vem a mini cutscene da subida da nave. Quero que essa transição seja melhor, visualmente falando. Além disso, quero que trave os comandos da nave, faça que ela siga uma trajetória marcada,
>   pode até haver uma tela preta para separar a fase 1 dessa mini cutscene.
> - Na batalha da serpente reparei que a skill da primeira cabeça de soltar o laser, se eu vou para baixo na direção do casco, a skill passa por trás do casco. Além disso, quero que aumente consideravelmente o tempo para explodir o
>   termometro na skill do gas e fogo.
> - Na luta da enguia, na skill onde ela usa o radar para seguir a nave e depois dispara as orbes, quero que as orbes tenham um raio maior de explosão, além disso, algumas orbes seguem o jogador, como se elas tivesse atraidas por sua
>   "orbita", o jogador desvia voando para longe dessa range.
> - Antes da morte da enguia, ela sobe o buraco e fica ali parada até descer para sua cabeça explodir e afundar morta no buraco, essa parte eu quero que ela faça algo como o último suspiro, para dar proposito a essa parte.
> - Depois que a enguia morre, o buraco fica lá, logo depois da morte, quero que apareça uma seta grande no buraco, que vai indicar para o jogador descer lá, assim a fase termina e aparece a cutscene de dentro do hangar. Coisa simples,
>   mas para dar proposito tambem.
>
> Faça esses ajustes, os sons melhoraram.

## O veredito (05/12)

> Todos ficaram ótimos, pode passar para o projeto

Depois: *"pode commitar e dar push"*. E as sobras da calibragem e a vida dos chefões, que eu tinha posto no roadmap:

> 1 - Deixe como está.
> 2 - Deixe como está, não incomoda.
> 3 - Está resolvido.

(1 = o hitstop de 150 ms na morte do chefão; 2 = os véus pretos; 3 = a vida dos chefões — as decisões dele de 01/12.
Os "~33 s da enguia" e o "alvo de 60–80 s" que eu citei estavam errados: o 33 era de antes do caminho A, o 60–80 era um
exemplo numa pergunta minha nunca feita.) Depois: *"Pode juntar o feat com a main"* — o merge `060bf980`.

