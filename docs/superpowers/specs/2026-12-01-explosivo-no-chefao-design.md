# O EXPLOSIVO NO CHEFÃO — o único efeito que chega ao chefão (01/12)

> A origem: a decisão dele de 21/11, respondendo à análise das cartas (*"os efeitos não valem contra chefão… o draft tem
> resposta certa"*): *"2 - Os efeitos entram com efeito reduzido, coomo citou."* — nunca feita. Confirmada em 01/12,
> depois da conferência do registro: *"confirmo, efeitos reduzidos, só dano, sob o teto"*. Proposto o caminho A (todo
> efeito no chefão como no inimigo, menos o controle), ele estreitou: *"Melhor ainda, só quero que os efeitos de tiro que
> peguem nos chefoes.... que são os tiros explosivos. Os outros efeitos não pegam"*; e o Fragmentado: *"Vamos de a)"*
> (a explosão no chefão não solta estilhaços).

## 1. A regra

**O que o tiro faz, o chefão sente; o que se espalha é para a multidão.** No chefão entra só a EXPLOSÃO DO TIRO — o
Explosivo (`EFF_001`) e o Explosivo II (`EFF_002`, o raio maior) —, reduzida e sob o teto de dano. A queima, o choque, o
Arco, a Combustão, a Sobrecarga, os estilhaços do Fragmentado e a explosão do Casco Reativo continuam só nos inimigos.

O código de hoje: o acerto no chefão (`GameScene.bulletHitBoss`) não chama nenhum efeito; os efeitos só procuram vítimas
no grupo dos inimigos (`CartasEmJogo.aoAcertar`, `ExplosaoDoJogador.explodir` → `noRaio`). Contra o chefão só chegam o
tiro (pela janela do teto) e a bomba (inteira, ocupando a janela — A′).

## 2. O que acontece quando um tiro da nave acerta o chefão, com o Explosivo na mão

1. **Quem:** só o tiro da NAVE (`origem` nula) — como no inimigo, o tiro do drone e o estilhaço não explodem. Um tiro
   que o chefão bebe (`boss.beber`) não chega ao acerto e não explode.
2. **Onde:** no pixel da borda que o tiro tocou (o `onde` da `marcarChefe`, o mesmo da fagulha).
3. **O desenho e o som:** os da explosão do Explosivo de hoje (`ExplosaoDoJogador.explodir('explosivo', …)`), com o raio
   do Explosivo II se a mão tiver.
4. **Os inimigos no raio** levam o dano cheio da explosão, como hoje no inimigo (os drones e kamikazes que o chefão solta,
   por exemplo).
5. **O chefão leva a explosão UMA vez por tiro**, mesmo com várias partes no raio (a regra da bomba, `Bombas.ts:119`):
   `NUMEROS.explosao.explosivo.dano × NUMEROS.explosivoNoChefe.fator` = 1 × **0,5**, na mesma zona do tiro (`alvo` ou `corpo`:
   a trava por forma da Serpente e a trava por degrau do Guardião valem igual), **pela janela do teto** (`janela.tiro`:
   o que não cabe se perde, como o tiro). O fator não leva o `vale` da cabeça da Serpente: o bônus da cabeça é do
   projétil.
6. **Sem estilhaços** no chefão (a escolha dele, a (a)): eles nasceriam no ponto do acerto voando para dentro do
   próprio chefão — 5 tiros a mais por acerto, um multiplicador escondido.
7. **O teto é invisível:** quando a janela está cheia, a explosão aparece e soa do mesmo jeito; só a vida não desce.
8. **As medidas:** `explosão (chefão)` e o `cortado pelo teto` no painel M do sandbox.

A conta (minha, de papel): o tiro base dá 1 de dano; a explosão soma +0,5 por acerto (+50%); com o Tiro Pesado (×2) a
explosão segue 0,5 (+25%). Sob o teto, a mão forte não ganha nada além do teto; quem ganha é a mão média com o Explosivo.

## 3. A camada (a lição da placa de 30/11)

A explosão das cartas é desenhada na profundidade 50; há partes de chefão em 50 ou acima (a Torre e a Capitânia em 50, o
Núcleo em 51–52). **A explosão tem de aparecer por cima da parte acertada em todo chefão** (a Torre, a Capitânia, a
Serpente com a enguia, o Guardião, a Besta) — provado NA TELA, chefão por chefão, contra uma cópia do último commit
(porta 5174), e não por empate de profundidade. Onde ela sumir, a explosão nascida no chefão ganha a profundidade logo
acima da parte mais alta dele — e a prova mostra que a nave, a HUD e o resto da tela ficaram iguais.

## 4. O número

O 0,5 é proposta minha. Depois de entrar, os robôs (`scripts/_rebalance/robo/piloto.mjs --mao real`) medem a luta de
cada chefão antes e depois, com a mão real (a da Serpente e a do Núcleo têm o Explosivo) — e o número só muda com a
medida na frente dele.

**Medido (01/12, uma luta de cada lado, a mão real; o "antes" numa cópia do último commit na 5174):** a Serpente + enguia
153,1 → 147,8 s (−3,5%: a forma A igual, presa à trava); o Guardião + Besta 140,5 → 126,0 s (−10%: o degrau 2 do Guardião
21,7 → 14,4 s; a Besta igual, presa às travas). **A decisão dele:** o Guardião e a Besta com **0,3** (*"Guardiao e besta
sao os ultimos, a luta precisa durar mais, independente de build"*; a faixa dele: *"se encurtar muito, o multiplicador
pode ficar nos 0,3 ou 0,25"*); a Serpente fica no 0,5 (*"a serpente pode ser como foi medida agora"*); a Torre e a
Capitânia também no 0,5 (a mão real delas não tem o Explosivo). No código: `NUMEROS.explosivoNoChefe.porChefe`
(`guardiao`, `predador`), pela `destrocos.quem` / `quemTeto`.

**O 0,3 não mudou o Guardião** (duas lutas: 125,1 e 126,0 s, contra 126,0 com 0,5): no degrau 2 a mão real com a explosão
colava no TETO ×5 (20,6–21,8 de dano/s contra 22,5; o mínimo do degrau = 333 ÷ 22,5 = 14,8 s) — o fator só conta abaixo
do teto. O botão do "durar mais, independente de build" era o teto. **Medido numa cópia (5175) com o Guardião ×4** (duas
lutas): 141,3 e 141,1 s, os degraus 21,2/22,3/33,0 e 21,5/21,3/33,2 s (os aprovados de 30/11: 20,4/22,7/33,4), a Besta
igual, 5 vidas perdidas (6 antes). Ele: *"Isso, pode aplicar"* — **o teto do Guardião ×5 → ×4** (`tetoDeDano.ts`); a
Besta fica ×5. A mão sem o Explosivo não foi medida com o ×4: ela só pode ficar igual ou um pouco mais longa.

## 5. Fora

- Os outros efeitos no chefão (a regra do §1).
- **O golfinho** (F4) fica como hoje: o acerto nele (`bulletHitGolfinho`) também não chama efeito nenhum, e ele não tem
  teto. A aranha (F3) é inimigo do grupo e já leva todos os efeitos cheios.
- A ficha do Arquivo não muda.

## 6. Onde

| O quê | Onde |
|---|---|
| O fator `explosivoNoChefe.fator: 0.5` | `src/data/numerosCartas.ts` (chave própria: dentro de `explosao` quebraria o `Record<FonteExplosao, …>`) |
| O gancho do acerto no chefão (só a nave, só com o Explosivo) | `CartasEmJogo.aoAcertarChefe` (novo) |
| A explosão sem estilhaços e sem quem excluir | `ExplosaoDoJogador.explodir` (uma opção: `noChefe`) |
| O dano no chefão pela janela, uma vez, na zona do tiro | `GameScene.bulletHitBoss` (o host novo `ferirChefePelaExplosao`) |
| A profundidade, se a prova pedir | `ExplosaoDoJogador.desenhar` |

## 7. Os testes

- **Em jogo (nova sonda):** na luta da Capitânia, com a mão só do Explosivo, cada tiro tira 1 + 0,5; sem ele, só 1; com
  o Fragmentado, nenhum estilhaço nasce do acerto no chefão; com o Incendiário, o chefão não queima; com a janela cheia, a
  explosão aparece e a vida não desce (a soma em 3 s nunca passa de 40,5); a Serpente leva a explosão uma vez por tiro.
- **A camada:** fotos da explosão sobre cada chefão, antes × depois, na mesma hora do relógio.
- **Sem mudança:** `test-teto-dano`, `scripts/_teto/_probe-teto.mjs --chefe`, `test-cartas-saidas-jogo`,
  `probe-cartas-novas`, `test-serpente` (a trava por forma), o typecheck.
