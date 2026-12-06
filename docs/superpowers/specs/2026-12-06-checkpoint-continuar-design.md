# O checkpoint na porta do chefão, o CONTINUAR e as tentativas (06/12)

> Decidido por ele, antes da build final: *"pode fazer o checkpoint na porta do chefão e o continuar, o placar conta as
> tentativas"*. A pergunta dele: *"Como um game design e gameplay senior, o checkpoint é uma boa pedida? [...] Caso o
> jogador deslogue e volte depois para jogar, ele vai voltar no progresso dele ou vai ter que iniciar do inicio?"*.
> A recomendação (na conversa de 06/12) partiu do registro dele: na F4, cada nova tentativa na Besta custava ~4,4 min
> (2,5 de fase + 1,6 de Guardião). O 2º ponto na troca Guardião → Besta ficou DE FORA (não escolhido).

## 1. Como era

- 3 vidas por fase (+ Vida Extra, + 1-UP das estrelas; até 5). Perder todas → NAVE PERDIDA → TENTAR DE NOVO reinicia a
  FASE, com a mão, o estoque de estrelas e o placar da ENTRADA (`entrarNaFase`, `cartasCheckpoint`, `estrelasCheckpoint`,
  `scoreBase`). Sem limite; nunca volta à F1.
- Entre sessões nada da run ficava: sair ou fechar a aba → COMEÇAR na F1. (O GDD §8 citava "fases desbloqueadas", que
  nunca existiram no código.)

## 2. A porta do chefão (o checkpoint)

- **Onde:** no instante em que o relógio da fase passa de `bossTime − 1` — o mesmo ponto em que o treino começa. Uma por
  fase, em toda fase (F1–F4). Só numa partida de verdade (nunca no treino nem no sandbox).
- **O que guarda** (`registry`, `portaDoChefe`): a fase; os pontos ganhos na fase até ali, já com o multiplicador da
  condução; a mão; o estoque de estrelas; as estrelas pegas na fase; se a fase ainda está sem dano.
- **NAVE PERDIDA depois da porta:** as linhas viram **TENTAR DO CHEFÃO** (o cursor nela) · **TENTAR A FASE** ·
  CONFIGURAÇÕES · SAIR PARA O MENU. Antes da porta, como era (TENTAR DE NOVO).
- **TENTAR DO CHEFÃO:** a fase recomeça a 1 s do chefão (o salto do treino: o relógio, o cenário, o corredor e a borda
  que o roteiro deixaria), com as **vidas cheias da fase** (3 + extras — um checkpoint com 1 vida seria parede), as bombas
  cheias, a arma da nave, e a mão, o estoque, as estrelas pegas, o "sem dano" e os pontos **da porta**. A mesa do meio da
  fase não reabre; as estrelas da fase não caem de novo.
- **TENTAR A FASE:** como o TENTAR DE NOVO de sempre (a entrada da fase); a porta é esquecida até ser alcançada de novo.
- A porta vive só na sessão; qualquer começo de fase que não seja o dela a esquece.

## 3. O CONTINUAR (entre sessões)

- **O que salva** (`localStorage`, `alienworld:continuar`): a ENTRADA da fase alcançada — fase, condução, nave (e o modelo
  e a pintura do hangar), o placar da entrada, a mão e o estoque de estrelas da entrada, o 1-UP pendente, o ensino da mesa
  já dado, e as tentativas. Gravado a cada começo de fase de uma partida de verdade da **F2 em diante** (a F1 é o COMEÇAR).
  Partida de atalho de dev não grava. Confirmado por ele (06/12), depois de perguntar onde aparecia o CONTINUAR: *"Acho que
  fica bom assim, a fase 1 é relativamente curta e é inicio de jogo, quem morrer volta para o inicio (como já é)"* — a F1
  fica sem salvo, de propósito.
- **O menu:** com um salvo, a lista ganha **CONTINUAR · FASE N** no alto (o cursor nela); sem salvo, a lista é a de
  sempre, nos mesmos lugares. CONTINUAR vai direto à fase (sem hangar), com a condução da run.
- **Quando some:** quando a F4 é vencida (a campanha acabou). Um COMEÇAR não o apaga: uma jogada nova o substitui quando
  chega à F2 (um COMEÇAR sem querer não perde nada).

## 4. As tentativas (para o placar)

- Toda volta depois de uma derrota ou de um REINICIAR conta 1: TENTAR DO CHEFÃO, TENTAR A FASE / DE NOVO, o REINICIAR A
  FASE da pausa. Zeram numa jogada nova (COMEÇAR, ou as teclas 1/2/3 do menu); seguem no salvo do CONTINUAR.
- O placar continua honesto: tentar de novo devolve os pontos da entrada ou da porta, então nunca soma pontos.
- **Na Brasa** (spec da plataforma §8): o `dados` do Alien World ganha `tentativas`; o 1CC é um `placares` com filtro
  `tentativas = 0`. O SDK (que ainda não está no jogo) lê `tentativas` do registry no fim da run. ⚠️ Para a spec B: uma run
  que atravessa sessões (CONTINUAR) não cabe no "duração ≤ o tempo real entre abrir e fechar" de uma partida só.
- O registro do playtest (`?registro`) marca a tentativa que começa na porta (`porta`) e leva as tentativas.

## 5. Onde mora

- `src/campanha.ts` (puro, `scripts/test-campanha.mjs`): as tentativas, a porta, o salvo (gravar, ler com validação —
  lixo = sem salvo —, repor no registry).
- `GameScene`: o salto à porta (o do treino, sem ser treino), a porta guardada no relógio, a janela de derrota, o salvo a
  cada começo de fase, o apagar na vitória da F4.
- `numerosPausa`/`PausaScene`: as linhas da derrota dependem de haver porta.
- `MenuScene`/`numerosMenu`: o item CONTINUAR (a lista de 5 posições: a nova, 158, acima das 4 de sempre).
- Em jogo: `test-passada-jogo --so porta|continuar`.
