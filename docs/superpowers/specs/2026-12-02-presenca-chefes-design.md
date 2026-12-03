# A presença dos chefões — 02/12 (pesquisa, diagnóstico, conceito e o protótipo)

> Ele, 02/12: *"Preciso de uma revisão nos sons de cada boss....sinto que os efeitos de ataque estão bons, mas sinto falta de sons de
> bosses em cada luta. Eu joguei sem a trilha e me senti bem solitário, sem emoção, é um monte de efeito sendo usado. Quero que procure
> repositorios, conceitos e teorias de construção de cenário e ambiente, focado nos bosses, que vai dar o toque de jogo acabado que eu quero."*

**Estado:** a PRESENÇA (§1–§6) aprovada por ele (02/12: *"eu testei cada um dos aprimoramentos [...] gostei do resultado"*) e **no projeto, sem
commit**. As VOZES (§7) são um protótipo na 5174, esperando o ouvido dele. Os sons de ataque que ele aprovou não foram tocados. A folha para ouvir lado a lado: `folhas/2026-12-02/presenca-chefes/`.

## 1. O diagnóstico (medido: `scripts/_som/_varrer-luta.mjs`, 45 s de cada luta, MÚSICA em 0, sem atirar)

| luta | nada do chefão soando | o que ele emite |
|---|---|---|
| Torre 1 | **52 %** | um único som, 22 vezes |
| Capitânia 1 | **62 %**, 10 buracos de mais de 1 s | a bordada (30×) e o hangar |
| Serpente A / B / C | **40 / 38 / 56 %** | só habilidades; na C, o tiro 25× |
| Enguia | **37 %** | só habilidades |
| Guardião 1 / 3 | **35 / 37 %**, um buraco de 6,6 s | só habilidades |
| Besta 1 / 2 | **46 / 33 %** | ataques e os pousos |
| Besta 3 (o breu) | 13 % | o coração e os sussurros: a única luta com presença, e foi a que ele chamou de ótima |

Nos buracos sobra o motor da nave dele e o fundo, ~10 dB abaixo. **O chefão só existe quando ataca.** A emoção da luta morava inteira na
trilha; tirou a trilha, sobrou a lista de efeitos.

## 2. O que a pesquisa diz (as fontes no fim)

1. **Falta uma das quatro funções do som.** O modelo IEZA divide o áudio de jogo em interface, efeito (o que acontece), lugar (onde é) e
   afeto (o que se sente). Aqui, o afeto era só a trilha.
2. **Cabem cinco camadas, se forem de tipos diferentes** (Walter Murch, *Dense Clarity*). Sons do mesmo tipo embolam a partir de duas e
   meia. Os ataques são golpes; a presença tem de ser o oposto: contínua, tonal, lenta. E a densidade sobe e desce: *"a monotonously
   dense soundtrack is just as wearing as a monotonously loud film"*.
3. **O mesmo gesto soa diferente conforme o humor** (Monster Hunter Wilds): o bicho calmo e o bicho com raiva são duas vozes.
4. **O lugar reage ao predador**: no Wilds os animais pequenos se calam antes do perigo.
5. **Garganta é ressonância** (Returnal): a respiração dos gigantes é sopro real por um tubo, com as cavidades (a ressonância) por cima, e
   inspirações e expirações retimadas até virarem um corpo possível. E *"o ataque e a ameaça ao jogador ficam na frente"* (Anthem).
6. **Perigo é aspereza**: o tremor de 30 a 150 Hz de um grito ativa a amígdala (Arnal, 2015). Entra nos chamados, nunca nos leitos.
7. **O fundo que se repete é curto e neutro; o que dá vida são os sons pequenos sorteados por cima** (Dead Space, o *ambi-patch*).
8. **O silêncio é ferramenta**: a sala mais alta do Dead Space vem logo depois da mais quieta.

## 3. O sistema — quatro camadas, uma regra

`src/som/regrasPresenca.ts` (puro, `scripts/test-presenca.mjs`) e `PresencaDoChefe.ts`. Cada chefão só diz quem é e como está (`StageBoss.voz`).

1. **O LEITO** — a respiração, o motor. Sempre, enquanto ele está na tela.
2. **O CHAMADO** — o que ele diz nos silêncios. Nunca sobre um ataque, nunca o mesmo duas vezes seguidas.
3. **A DOR** — aos 75, 50 e 25 % da vida de cada forma: a luta se ouve virando.
4. **O LUGAR** — o que responde de longe; e o fundo da fase recua quando o chefão chega.

**A regra:** o ataque é dono do momento; o chefão é dono do silêncio. Quando um ataque dele soa, a presença cai pela metade em 0,12 s e
volta em 0,7 s. No último terço da vida o leito acelera, sobe e os chamados ficam mais próximos. Com a trilha tocando, a camada cede 4 dB.

**No tom da trilha dele** (medido nos arquivos): F1 ré menor, F2 sol menor, F3 dó menor, F4 fá menor. Os leitos tonais e as ressonâncias
de cada chefão usam essas notas, então podem tocar COM a música ou no lugar dela.

## 4. Quem é cada um

| chefão | a ideia | o leito | o que diz | o que responde |
|---|---|---|---|---|
| **Torre** (F1) | uma máquina que conta | o gerador em ré e um relé no compasso do leque dela (1,9 s) | o sonar que procura você; o servo girando | a sirene da colônia, ao longe |
| **Capitânia** (F2) | um navio de guerra: salva e silêncio | os pistões e o casco | o casco gemendo; **no silêncio, os trilhos carregando a próxima salva** | a buzina dela, e **um navio da frota morta respondendo** |
| **Serpente** (F3) | três gargantas | **uma respiração por cabeça**, fora de compasso | cada cabeça com a sua voz | o casco. **Cabeça que morre leva a respiração dela, e as outras choram**: a luta se esvazia de ouvido |
| **Enguia** (F3) | uma canção debaixo do casco | duas notas de baleia e a corrente elétrica | o canto | o casco |
| **Guardião** (F4) | alguém sofrendo dentro de uma armadura, na coleira | a respiração pelas placas, o coração, os cabos | gemidos e o cabo esticando; **abaixo de 45 % da vida, o que está DENTRO dele arranha para sair** | a fornalha |
| **Besta** (F4) | solta, caçando | a respiração molhada com o rosnado embaixo | o que espreita entre um ataque e outro | fora da tela, a respiração fica nas paredes. No breu, só a respiração, perto: ele é dos sussurros e do coração. Com o coração parado, **silêncio total** |

## 5. De onde vêm os sons

- **National Park Service (EUA), domínio público**: bisão, jacaré, alce, urso-pardo, lobo, orca, rã-porco, sirene, fumarolas e poças de lama de
  Yellowstone.
- **NOAA PMEL (EUA), informação pública de uso livre, citar a fonte**: a baleia-azul, o tremor harmônico de um iceberg, o gelo quebrando.
- **Kenney (CC0)**, que já usamos: as batidas de metal.
- O resto é sintetizado aqui (`scripts/_som/_sintetizar-presenca.py`): os tons, a buzina, o sonar. Os originais em `assets/raw/sons/publico/`
  (11 MB; decidir se entram no git).

Outros repositórios que valem para o futuro: **Sonniss GameAudioGDC** (royalty-free, sem crédito; não pode treinar IA), **Freesound com filtro
CC0**, **Universidade de Iowa / NASA** (ondas de plasma do espaço, CC BY), e o acervo inteiro do NPS.

## 6. O que não está resolvido

- Nenhum som passou pelo ouvido dele ainda; eu confiro por espectro e nível. Os que mais podem precisar de outra versão: o sonar da
  Torre, a buzina, as dores.
- A fúria da Capitânia e a Torre no ar já eram cheias (6 e 14 % de vazio): ali a presença quase não aparece, de propósito.
- O peso: 4,9 MB de OGG + M4A (o navegador baixa um dos dois).

## 7. As vozes (02/12 à noite)

> **03/12:** elas não eram ouvidas na luta real (6 a 13 dB sob o resto). A camada `voz`, a masterização e os 9 sons gerados entraram: `2026-12-03-ambiente-vivo-design.md` §2.

> Ele: *"Quero que faça um pequeno conjunto de 'vozes' para os chefoes [...] não são necessariamente vozes, mas sons caracteristicos de cada chefão"*.

`scripts/_som/_sintetizar-vozes.py`; a folha: `folhas/2026-12-02/vozes-chefes/`. **38 sons.**

| chefão | o pedido dele | o que foi feito | quando soa |
|---|---|---|---|
| **Torre** | *"parecido com o som dos tripods do filme war of the worlds de 2005. Algo anunciando. Depois, algumas variações [...] a luta, o rage e a morte"* | um instrumento só, como no filme (um didgeridoo por processadores): os lábios, o tubo, a boca que se move e a voz cantada dentro dele, em ré | o anúncio na chegada; 3 na luta; a raiva na decolagem; a morte, perdendo o ar |
| **Capitânia** | *"Ela já está boa"* | **nada** | — |
| **Serpente** | *"Sons de dragoes, algo se comunicando entre eles, algo que marque quem escuta"* | falas por cabeça (grou e alce; jacaré, corvo e estalos; bisão e a fonte Dragon's Mouth) e **o SELO: três notas caindo, dó, lá bemol, fá, as três juntas** | conversas: uma pergunta, outra responde, outra manda. Cada fala espera a brecha dos ataques. Com duas cabeças, faltam as da ciano; com uma, ela chama e ninguém responde |
| **Enguia** | *"pode ter algum rosnado extra, como o T-Rex"* | jacaré no grave, urso no meio, o guincho de um alce por cima, o gorgolejo | 3 rosnados entre os cantos; o rugido na chegada e a cada anel arrancado; o último termina na nota da baleia |
| **Guardião** | *"barulhos bio mecanicos, sons de algo grande"* | pistões, catracas, vapor e lama; um urro batido contra um tom, num cano de aço | o corpo entre os ataques; o urro na chegada; a raiva a cada degrau da vida |
| **Besta** | *"que ela grite ou fale coisas [...] numa lingua desconhecida [...] como alguns chefoes falam com os jogadores em jogos arcade"* | uma língua inventada (`assets/raw/sons/voz-besta/_frases.json`), lida por uma voz CC0 com raiva e sussurro, e a **boca dessa fala posta no rosnado** do bisão e do jacaré; uma 2ª voz uma quinta abaixo | provocações nos silêncios; a chegada; a virada de fase; no breu, sussurrando. **Frases presas ao ataque**: a sede, o bote, os olhos e o coração têm sempre a mesma palavra |

Regras novas em `regrasPresenca.ts`: a conversa (fila que espera a brecha), o saco (todas tocam antes de alguma repetir) e *duas falas nunca se cobrem*.

A voz-fonte da Besta: `rhasspy/piper-voices`, `de_DE-thorsten_emotional` (dataset Thorsten-Voice, **CC0**).

## Fontes

- IEZA: https://en.wikipedia.org/wiki/IEZA_Framework
- Murch, *Dense Clarity – Clear Density*: https://rompus-public.pages.dev/portfolio/dense_clarity_by_walter_murch.pdf
- Returnal: https://www.asoundeffect.com/returnal-game-audio/ · Anthem: https://www.boomlibrary.com/blog/interview-bioware/
- Monster Hunter Wilds: https://www.theesa.com/behind-the-scenes/designing-the-wilds-how-hideki-hosoi-created-the-soundscape-for-monster-hunter/
- Dead Space: https://gameinformer.com/b/features/archive/2009/12/11/feature-noises-in-the-dark-exploring-the-sounds-of-dead-space.aspx
- A trombeta dos tripods (Richard King): https://www.btlnews.com/crafts/post-production/pp-sound-on-war-of-the-worlds/ · o rugido do T-Rex (Gary Rydstrom):
  https://slashfilm.com/1310511/jurassic-park-got-t-rex-roar-from-combination-of-three-different-animals · os dragões de Game of Thrones (Paula Fairfield):
  https://asoundeffect.com/creating-the-fantastical-sound-of-game-of-thrones/
- Arnal 2015, a aspereza do grito: https://pmc.ncbi.nlm.nih.gov/articles/PMC4562283
- NPS: https://www.nps.gov/yell/learn/photosmultimedia/soundlibrary.htm · https://www.nps.gov/subjects/sound/gallery.htm
- NOAA PMEL: https://www.pmel.noaa.gov/acoustics/sounds.html
