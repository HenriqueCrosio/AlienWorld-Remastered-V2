# Os ajustes das lutas (03/12, à noite)

> Ele, depois de ouvir a folha dos volumes e jogar algumas lutas na cópia (5174). **APROVADO, NO PROJETO E COMMITADO em 03/12** (*"Pode manter tudo"*). Folha: `folhas/2026-12-03/ajustes-das-lutas/`
> (14 MB, só no disco dele).

## 1. Os pedidos, letra por letra, e o que entrou

**Besta, a fala.** *"Entre 18 a 19s [...] a besta diz algo 'YOU/WILL DIE', soa como ingles e a voz foge um pouco das outras falas guturais e sem referencia com linguas comuns. Além disso,
as falas são tocadas como efeitos ou algo do ambiente, quero que a fala 'siga' a besta, se ela sai falando da esquerda para a direita, o som precisa fazer esse acompanhamento no fone."*

- Era a `voz.besta.provoca8` (gerada; achada por casamento de espectro na gravação, 18,2 s). Saiu. No lugar, a `provoca9`: mais uma frase da língua dela, *Schorrgath! Choruum... goorsch*, com
  palavras das gravações que já existiam (`_sintetizar-vozes.py`, `frase()`).
- **A boca do chefão fica onde ele está:** `Som.acompanhar(x)`, a cada quadro (`PresencaDoChefe`), leva as falas e o leito com ele; a abertura é 0,85 (a dos efeitos é 0,4) e o volume
  não muda de um lado para o outro (`nivelDoPan`). O caminho é o mesmo para todos os chefões, então vale para todos. Medido na saída: +11 dB no ouvido esquerdo → −13.

**Torre.** *"no segundo 35 até 36s, a buzina/sino, pode ser mais grave e em velocidade 0.5"*: a `presenca.torre.chama1` (o sino de três notas), a 0,5 da velocidade e uma oitava abaixo.

**Guardião.** *"uma skill que ele dobra as bordas com notas de guitarra [...] Dependendo das cartas, o guardiao nao solta essas duas notas. Quero que essa skill seja uma skill que combine as duas
notas, ele solta uma e logo solta a outra. Isso dá mais complexidade à skill, pois o jogador precisa se desviar de duas na sequência."*

- Cada aperto são **dois anéis** (`ApertoDuplo`), o 2º 0,8 s atrás, com o outro vão; qual vem primeiro alterna. A ação passa de 3,6 para 4,4 s.
- A trava por degrau só dá o aperto por visto quando o **2º** anel corre: antes bastava ele começar, e a mão forte o matava com uma nota só.
- Provado: o vão nunca fecha abaixo de 50 px com os dois juntos; de um vão ao outro a nave precisa de 25 px/s pela beira (de centro a centro, 73 de 110); parado num vão ninguém passa pelos dois.

**Besta, a parede lenta.** *"Na skill da coluna que a música/som fica em slowmotion, é possível fazer com que os tiros da nave, suas cartas, bomba fiquem em slowmotion tambem?"*

- `StageBoss.ritmoDoTiro()`: 0,45 enquanto a parede atravessa, em 0,9 s de ida e de volta, junto com a trilha. Pega os tiros no ar e os novos, a cadência, o giro e o calor, a perseguição, o tiro do
  drone, as explosões das cartas, a bomba e o pavio dela. Os sons deles descem com a fita (× 0,6). **A nave não:** o corredor foi feito para os 110 px/s dela. (418 → 188 px/s; 22,5 → 10,1 tiros/s.)

**Enguia.** *"Reduzir o dano que ela toma enquanto ela está voando de um lugar ao outro, é um momento de muita vulnerabilidade, como ela é colossal, demora-se um bom tempo até ela cruzar o cenário,
levando muito dano nesses pontos. Eu reduziria bem o dano que ela toma nesses estágios."*

- Medido (`_serpente/_dano-enguia.mjs`, mão real, gatilho segurado): **62 %** da vida dela saía nos deslocamentos (249 de 400).
- `LUTA.enguiaViajando = 0.25` em todo trecho em que ela se move; parada (os canos, o Eco, o recuo antes de sair) o dano é inteiro. Agora são 27 %.
- A luta com a mão real: 55,8 → 59,6 s (quem segura a duração é a trava do 1º ciclo). ⚠️ **Sem carta nenhuma: 91,6 → 144,4 s.** Se ele achar longa, o remédio é a vida dela (400), não o fator.

**Elites.** *"Aumentaria mais um pouco da vida deles, para aguentarem mais. Especialmente a Larva da F4, ela mal consegue colocar os ovos, o jogador raramente vai ver as moscas."*

| Elite | Vida | Do 1º golpe à morte (mão real da fase) |
|---|---|---|
| Drone de mineração | 20 → 28 | 2,4 → 3,2 s |
| Sentinela | 32 → 40 | 3,6 → 6,5 s (abre e atira pela 2ª vez) |
| Lula | 14 → 20 | 3,5 → 4,6 s (a 2ª rajada sai) |
| Tubo | 10 → 14 | 0,8 → 1,1 s |
| Larva | 16 → 26 | as 3 posturas (4,5 → 6 ovos) |
| Ovo da Larva | 1 → 4 | **a vida da Larva sozinha não mostrava as moscas**: os ovos param na linha do tiro. 0 a 0,2 → 1,5 mosca por Larva |

## 2. Testes

`test-guardiao-aperto` (aceita a pasta do `src`), `-aperto-jogo`, `test-som-coleira-jogo`, `test-besta-ritmo-jogo` (novo), `test-voz-segue-jogo` (novo), `test-vozes-jogo`, `test-elites-regras`,
`test-enguia`, `test-enguia-porte`, `test-serpente`, `test-teto-dano`, `test-presenca`, `test-mundo`. Os do jogo levam `--porta 5174`.

## 3. Ao aplicar

`voz.besta.provoca8` não vai (nem o `.ogg`/`.m4a`); entra `voz.besta.provoca9` (crédito igual ao das outras falas da Besta) e a `presenca.torre.chama1` nova.
