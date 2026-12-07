# HANDOFF — estado do projeto (2026-12-05)

Documento de retomada. **Leia o 🧭 logo abaixo primeiro** — ele é o estado vivo e o roadmap
inteiro. Tudo depois dele é REGISTRO (histórico, lições, armadilhas) e segue valendo como
consulta. Depois: `GDD.md` → `TECH.md` → `ASSETS.md` → `MAPA_TECNICO_BALANCEAMENTO.md`.
As técnicas guardadas (pedido dele, para reusar): `CENARIO-VIVO.md` (um cenário pintado vivo) e `DESTROCOS.md` (um
sprite que se desfaz nos próprios pixels).

---

## 🧭 ONDE ESTAMOS E PARA ONDE VAMOS (2026-12-05) — O ESTADO VIVO

> ⚠️ **ESTA SEÇÃO JUNTOU TRÊS ROADMAPS QUE VIVIAM SEPARADOS** (23/09): a tabela de conteúdo de
> julho, a ordem fechada de 24/08 e as dívidas que cada fatia empurrou para depois. Se outra parte
> deste arquivo contradisser o 🧭, **vale o 🧭**. Atualize AQUI ao fechar cada etapa.

### A frase de arranque da próxima sessão

> **"Leia o 🧭 do `docs/HANDOFF.md`. Em 07/12 o roadmap 1–6 do Alien World FECHOU: o jogo está no ar pela Ginga
> (`https://ginga-jogos.vercel.app`, o jogo em `https://alien-world-remastered.pages.dev`). Do jogo sobram o fps numa GPU
> integrada fraca e as dívidas pequenas logo abaixo."**
>
> ⚠️ **O SITE (a Ginga) é OUTRA PASTA E OUTRO REPOSITÓRIO:** `C:\Users\Henrique\Documents\Projetos folder\ginga`. Para trabalhar no site, abra o Claude Code LÁ (não
> aqui): o `CLAUDE.md` de lá e o roadmap dele, `docs/ROADMAP.md`, dizem o estado e o que falta; os guias em Word ficam em
> `docs/guia/`. Aqui fica o JOGO.
>
> 📍 **07/12 — O ALIEN WORLD NO AR PELA GINGA, E O SITE GANHOU ROSTO.** A publicação (Vercel + Cloudflare Pages + o
> Supabase em São Paulo) e a conferência com uma partida real; ele jogou no ar com uma conta Google secundária e o admin
> entrou (*"O painel admin entrou perfeitamente"*). Do teste dele, 3 consertos: o teclado na tela cheia do site e a
> trilha que seguia pelo site depois de sair do jogo (os dois no site), e **a bomba padrão do SHIFT para o Q** (as Teclas
> de Aderência do Windows; ele: *"Pode deixar o padrão no Q"*; aqui, `29c1c59c`, publicado). Depois, no site: a mascote
> **Brasa** (uma raposa), o banner dela na casa, "Jogos" no lugar de "Loja", a crítica do site aplicada (o fim da
> partida no palco, o placar que puxa de volta, a busca) e o banner vivo pelo método do `CENARIO-VIVO.md` deste
> repositório (a luz aconchegante, mariposas, vaga-lumes, pétalas, a raposa que desperta sonolenta). Tudo no
> `docs/ROADMAP.md` da Ginga.
>
> ✅ **05/12, o commit do rebalanceamento: o `feat/cartas-preview` JUNTADO AO `main`** (ele: *"Pode juntar o feat com a
> main"*): o merge `060bf980` (`--no-ff`, como as Fatias 6–9; 332 commits de 28/09 a 05/12), os dois branches iguais e
> empurrados.
> ✅ ~~**A PRÓXIMA SESSÃO: O PLAYTEST HUMANO DE TODAS AS FASES**~~ (jogado em 06/12; linha 4 da tabela; a ordem dele de 27/11: *o commit do
> rebalanceamento → a calibragem do visual → o playtest de todas as fases → o placar → o deploy*; a calibragem foi
> absorvida em 01/12): ele joga a campanha de verdade, do menu, sem atalho; registrar o que ele disser, letra por letra,
> antes de propor. **05/12, definido com ele** (as respostas no START `plans/2026-12-05-playtest-START.md`): só ele, na
> 5173, as palavras dele e os números; nada se ajusta durante; no fim, a leitura dos dados para achar o que está MUITO
> fora. **Jogar em `localhost:5173/?registro`** — tudo vai para `folhas/<data>/playtest/`; ler com
> `node scripts/_playtest/ler.mjs <pasta>` (spec `specs/2026-12-05-playtest-registro-design.md`). ✅ Os checkpoints,
> decididos e feitos em 06/12 (o 📍 06/12 logo abaixo). Depois: **o placar** (🔒 a URL do
> Supabase e a chave pública são dele) → **o deploy** (o destino em aberto; o fps numa GPU fraca antes; o crédito da
> NASA na página).
> ✅ **05/12, ele fechou o que sobrava da etapa 5:** o hitstop de 150 ms na morte do chefão fica (*"Deixe como está"*); os
> véus pretos ficam lisos (*"Deixe como está, não incomoda"*); a vida dos chefões *"Está resolvido"* (as decisões dele de
> 01/12 sobre a medida do robô com a mão real: a Serpente + enguia como foi medida; o Guardião no teto ×4, a Besta no ×5).
> **Dívidas pequenas:** as sondas `probe-elites` e `probe-stage3`, quebradas desde 30/11; `test-controle-jogo` (as linhas
> RESTORE/ARCADE) e `test-guardiao-lava-jogo` (a nave parada em 60, 60) falham desde antes da etapa 5; o
> `mesa-24-cartas.png` solto na raiz (de 01/12, fora do git — perguntar a ele).
>
> 📍 **06/12 — O PLAYTEST JOGADO, OS CONSERTOS, O CHECKPOINT E A BUILD FINAL LIMPA (commitado: `7d40ecd4` + `f306fa13`,
> juntado ao `main` em `2be8965c` e empurrado; ele: *"Pode commitar e juntar com a main"*).** Ele jogou todas
> as fases e chefões em `?registro` (`folhas/2026-12-06/playtest/`).
> - **Os consertos** (spec da etapa 5 §12; `test-passada-jogo --so labio|besta|creditos`): o aro da enguia (*"O aro ficou
>   ótimo"*); a linha do ímã da Besta no MEIO da faixa de metal (*"Joguei e aprovei o desvio da besta"*); depois de zerar,
>   toda morte voltava aos créditos — o menu agora consome os dados que recebe (o ⚠️ de 20/11 mais abaixo, resolvido).
> - **O checkpoint** (spec `specs/2026-12-06-checkpoint-continuar-design.md`, `src/campanha.ts`; ele: *"pode fazer o
>   checkpoint na porta do chefão e o continuar, o placar conta as tentativas"*): a PORTA DO CHEFÃO (morrer no chefão →
>   TENTAR DO CHEFÃO, com a mão, as estrelas e os pontos de lá); o **CONTINUAR · FASE N** entre sessões, da F2 em diante
>   (a F1 fica sem, de propósito — ele: *"a fase 1 é relativamente curta e é inicio de jogo"*); as TENTATIVAS para o
>   placar. O 2º ponto na troca Guardião→Besta não foi escolhido. O treino (`[B]` etc.) não tem porta.
> - **A limpeza da build** (ele: *"Pode seguir para a limpeza e montagem da build"*): os atalhos de dev FICAM no código
>   (as sondas e os testes dirigem o jogo por eles) e NÃO entram na build do jogador — conferido no bundle: nenhuma
>   tecla de dev, nenhum `window.__*`, nenhum módulo de dev; a única leitura de URL é `?teclas` (o perfil do jogador).
>   Fechadas as 8 chaves de URL que vazavam: `?tranco`, `?lavaVel`, `?lavaEntre` (mudavam a luta do Guardião — e a luta
>   vai para o placar), `?vida`, `?chuva`, `?neblina`, `?neblinaDebug`, `?menu`. `npm run build` → `dist/` (207 MB; cada
>   som em ogg E m4a, o navegador baixa um), servida na 4173 (`vite preview`) e conferida: sem erro, sem 404, as teclas
>   de dev mudas. `public/audio/boss.mp3` e `stage1.mp3` (12 MB, as trilhas de julho, sem uso desde 19/11) APAGADOS
>   (ele: *"verifique se nada usa ele hoje em dia, caso não, desative ele. E exclua."*).
> - **As conduções** (ele, vendo o menu da build: *"O flap o jogo toda pode retirar completamente (Legacy); O de
>   condução livre pode deixar, não gosto da palavra diegética, ela pode se tornar legacy, pois a fase 1 representa e
>   homenageia o antigo jogo Alien World"*): o flap em tudo SAIU (o tipo, a lista, a tecla 2 do menu); a DIEGÉTICA se
>   chama **LEGACY** no menu (o id segue `diegetico` — os salvos, os recordes e as sondas o carregam); a LIVRE fica. Uma
>   escolha ou um CONTINUAR guardados com `'flap'` abrem na LEGACY (`test-passada-jogo --so continuar`, `probe-menu`).
>   O GDD §2/§3 atualizado.
> - **O site:** o AW final dentro dele (a build na 4173 em `localhost:3000/jogos/alien-world/jogar`) — ele: *"o jogo no
>   3000 ficou ótimo"*: **o subprojeto A FECHOU**. O nome do site virou **GINGA** (era Brasa; *"Vamos de ginga"*). A
>   ordem: o git do site → o B (contas) → o C (o placar) → **publicar no fim do C** (*"Publicar com o placar pronto"*).
>
> 📍 **06–07/12 (noite, DELEGADO — ele: *"Estruturar o backend, banco de dados, commits e pushs em meu nome apenas.
> Quando eu voltar apenas faço as ligações necessárias"*): A GINGA COM CONTAS E PLACAR, E O AW LIGADO A ELA.**
> - **No site** (`Projetos folder/ginga`, git próprio, sem remoto ainda): o B (login Google, perfil, privacidade, admin
>   com senha + TOTP) e o C (o placar e o contrato de partida, o SDK `ginga/1`) — specs `2026-12-06-b-contas` e
>   `2026-12-07-c-placar` de lá, com as decisões B1–B9 e C1–C7 MINHAS, a confirmar; o manual `docs/CONTRATO-DE-PARTIDA.md`.
> - **No AW** (`src/plataforma/`): `ginga.ts` (a CÓPIA do SDK do site — mudar lá e copiar de novo) e `partida.ts` (a cola):
>   `pronto()` no boot; uma partida por SESSÃO jogada (a 1ª fase de uma sessão abre; o progresso na entrada de cada fase;
>   `vitoria` ao vencer a F4; `abandono` em SAIR PARA O MENU, pela pausa ou pela nave perdida). A RUN ganhou um id
>   (`REG.run`, nasce no COMEÇAR, viaja no salvo; o CONTINUAR marca `continuou`) — `test-campanha` +9. Nunca o treino,
>   o sandbox nem os atalhos de dev. Fora do site o SDK não faz nada (5173, 4173 direto).
> - **Conferido com o build real** (4173 dentro da 3000, um jogador de teste): a partida abre na decolagem e a nave
>   perdida → SAIR a fecha como abandono (54 pontos, fase 1, humana, LEGACY, 0 tentativas); a faixa do site diz
>   "Partida registrada · 1º no placar"; o placar pinta a linha de verde.
>
>
> 📍 **03/12 — O SOM VIVO E OS AJUSTES DAS LUTAS, NO PROJETO E COMMITADOS (`223db6e7`; ele: *"Pode manter tudo, aplique no projeto, commita e iniciamos as cutscenes"*; empurrado em 04/12).**
> O que entrou, com as palavras dele, as medidas e as regras novas, em duas specs: **`specs/2026-12-03-ambiente-vivo-design.md`** (a mistura, as vozes ouvidas na luta real, o mundo vivo das
> quatro fases, a segunda leva, os volumes medidos **com e sem a trilha**) e **`specs/2026-12-03-ajustes-das-lutas-design.md`** (as falas que seguem o chefão no fone, as duas notas do Guardião, os
> tiros na câmera lenta da Besta, a Enguia ¼ viajando, a vida dos elites). Junto entraram a varredura de 01–02/12 e a presença dos chefões, que estavam sem commit.
> Os créditos: `docs/SONS.md`, refeito por `scripts/_som/_creditos-mundo.py`. O crédito da NASA / University of Iowa (CC BY 4.0, obrigatório) vai no `public/CREDITS.txt`, junto com o jogo; ⚠️ **no deploy, pôr a mesma linha na página do jogo, com o link** (aprovado por ele em 04/12: *"gostei da alternativa do link"*; ele perguntou se no código valia: só no código não, o
> jogador não vê).
> As folhas (123 MB de áudio) ficam só no disco dele: `folhas/2026-12-02/` e `folhas/2026-12-03/`.
> ⚠️ `test-guardiao-lava-jogo` tem 1 falha que **já existia no `0664781c`** (provado num checkout à parte): *"nave PARADA em (60, 60): a lava a acerta"*. Não é do som nem dos ajustes.
> 📍 **04/12 — AS CUTSCENES VIVAS NO PROJETO E COMMITADAS** (ele: *"Pode aplicar"*; empurradas no mesmo dia): `specs/2026-12-03-cutscenes-vivas-design.md`. As quatro com o lugar vivo enquanto ele escolhe a carta; os rádios (a Aurora
> limpa, a doca falhando, o hangar interceptado, os do fim se desfazendo); o hangar do Leviatã desabando em pedaços da própria pintura (*"ótimos e muito bem acabado"*) e sem os quadrados de sombra (⚠️ luz ADD sobre fundo
> não opaco: `test-fundo-opaco-jogo` confere todas as cenas). Folha `folhas/2026-12-03/cutscenes/`. No menu de dev: `I` a Aurora, `O` a doca, `P` o Leviatã, `F` o fim.
> 📍 **04/12–05/12 — A ETAPA 5: ele jogou tudo (*"isso ficou absolute cinema. A história consegue ser contada durante as fases"*) e pediu 7 pontos** (letra por letra em `plans/2026-12-04-etapa5-passada-START.md`). **05/12: NO PROJETO,
> COMMITADA E EMPURRADA** (`7ffcceae`, `856e7f1e`, `830ec73f`): a Serpente → Enguia pela fumaça, o apagão do Guardião → Besta, o aro da raspada, o tiro que para na borda, o ímã em cima e embaixo com o coice, os enxames maiores e os rápidos (todos aprovados),
> e o VOLUME dos finais, da nave e das armas (*"os sons melhoraram"*). **As naves alienígenas SAÍRAM** (*"tudo isso pode ser deixado de lado"*; desenhos em `assets/raw/rasantes`). Spec `specs/2026-12-04-passada-etapa5-design.md` (§10).
> **A 4ª rodada, APROVADA, commitada e empurrada (05/12)** (*"Todos ficaram ótimos"*): o urro da Besta no apagão, a subida da F1 travada atrás de um corte preto num caminho fixo, o laser da Serpente
> atravessando a crista, o termômetro mais lento, as orbes do Eco maiores e duas atraídas pela nave, o último suspiro da Enguia, e a seta no buraco (a F3 termina quando a nave desce). Spec §11.
>
> 📍 **02/12 (4) — A PRESENÇA APROVADA E NO PROJETO; AS VOZES DOS CHEFÕES (aplicadas e commitadas em 03/12, ver acima).** Ele: *"eu testei cada
> um dos aprimoramentos do 'presenca-chefoes', gostei do resultado"* → aplicada no `src` (`regrasPresenca.ts`, `PresencaDoChefe.ts`, a camada `presenca`,
> `StageBoss.voz`), 47 linhas no `SONS.md`, os sons em `public/sfx/presenca`. E pediu *"um pequeno conjunto de 'vozes'"*: a Torre (os tripods de 2005), a
> Serpente (dragões conversando), a Enguia (o rosnado do T-Rex), o Guardião (biomecânico), a Besta (fala numa língua desconhecida); a Capitânia já
> está boa. São 38 sons: a tabela, as regras e as fontes na **§7 de `specs/2026-12-02-presenca-chefes-design.md`**; **a folha
> `folhas/2026-12-02/vozes-chefes/index.html`**; o código foi aplicado em 03/12; os sons se refazem com
> `_sintetizar-vozes.py` + `_instalar-presenca.mjs` + `_calibrar-presenca.py`.
> Testes: `test-vozes-jogo.mjs --porta 5174` (21 ✔) e `test-presenca.mjs <src da cópia>`; ⚠️ os dois já esperam as vozes, então falham no projeto até elas entrarem.
> ⏭️ Ele ouve e diz o que fica; aplicar (`public/sfx/voz`, o catálogo sem `../sfx-proposta`, o `SONS.md`). Depois, perguntar se commita o som todo.
>
> 📍 **02/12 (3) — A PRESENÇA DOS CHEFÕES (aprovada depois, ver (4)) E A VARREDURA APLICADA (sem commit).**
> **Aplicado no `src`:** tudo da varredura (§9 do relatório) com as decisões dele: os sussurros +4,5 dB, congelar os sons na pausa E na
> mesa de cartas (`Som.congelar`), as explosões das cartas como estavam. Os 13 testes de som no jogo passam, e o `test-som` inteiro.
> **O pedido novo:** *"sinto falta de sons de bosses em cada luta. Eu joguei sem a trilha e me senti bem solitário, sem emoção, é um monte de
> efeito sendo usado [...] procure repositorios, conceitos e teorias"*. Medido (`_varrer-luta.mjs`): na 1ª fase de cada luta, **nada do chefão soa em
> 35–62 % do tempo**, e o que soa é ataque. A pesquisa, o conceito de cada um e as fontes: **`specs/2026-12-02-presenca-chefes-design.md`**.
> O protótipo: uma camada `presenca` (o leito, o chamado nos silêncios, a dor, o lugar que responde; cede quando um ataque é lido), 44 sons de
> gravações de domínio público (NPS, NOAA) e síntese, no tom da trilha de cada fase. **A folha para ouvir lado a lado:
> `folhas/2026-12-02/presenca-chefes/index.html`.** Os
> sons se refazem com `_sintetizar-presenca.py` + `_instalar-presenca.mjs`.
> ⏭️ Ele ouve e diz, por chefão, o que fica, o que muda e o que sai. Depois: aplicar (os arquivos em `public/sfx/presenca`, o catálogo, o `SONS.md`,
> `test-presenca` e um teste no jogo). Seguem abertas as oportunidades O1–O4 e o §7 do relatório.
>
> 📍 **02/12 (2) — A VARREDURA COMPLETA DO SOM, E A PROPOSTA DA 5174 AMPLIADA (esperando o ouvido dele; sem commit; nada no
> `src` do projeto).** Ele: *"Antes de testar, se nesses pontos foram achados pequenos erros de leitura ou regulagem, pode
> haver outros no sistema de som. Procure por mais desses, mas faça uma varredura completa."* Tudo na **§9 do
> `plans/2026-12-01-analise-som-START.md`** (12 erros provados, V1–V12, com o antes e o depois). Os que mais pesam:
> - **sair do breu da Besta deixava a trilha em −28 dB para sempre** (menu e fases seguintes);
> - **o LASTRO não é contínuo**: 2–3 s de ronco, 4 s de silêncio e um baque a cada volta de 7,5 s;
> - **o teto de vozes matava laços** (a broca do drone minerador) e cortava o laser, a enguia e a fornalha do cenário;
> - **12 sons "na escala" que não passavam da trilha**: a escala de 18/11 foi feita em LUFS e sem música, e LUFS conta o grave;
> - a trilha abria em cima do urro de morte; o GERAL mudava a mistura; 8 laços com clique na emenda.
>
> Corrigi duas leituras minhas de 01/12 (§9.2): o E2 estava 3 dB exagerado, e o R1 media energia, não som.
> (Aplicada no projeto em 02/12 (3).) Os sons se refazem com
> `scripts/_som/_clarear.mjs` e `_terminus-clareza.mjs`. Medidores novos: `scripts/_som/_varrer-*`.
> ⏭️ Ele ouve na 5174 (a 5173 = hoje; chaves no §8 e `?claro=0`) e escolhe a altura dos sussurros. Depois: aplicar o patch SEM
> as chaves, os arquivos em `public/sfx`, o `SONS.md`, os testes, medir de novo. As 4 decisões dele estão no §9.4 (a 1ª:
> a pausa e a mesa de cartas não congelam os sons).
> ⚠️ O `test-pausa-jogo` tem 1 falha que já existe hoje, sem relação com o som: *"and the menu has its keyboard back"*.
>
> 📍 **02/12 — O ABAFO, A TERMINUS E OS SUSSURROS: A PROPOSTA NA 5174, ESPERANDO O OUVIDO DELE.** Ele, sobre a análise:
> *"Muitas vezes sinto o som dos efeitos e do cenário muito abafados, por vezes não escuto direito o som do tiro da nave
> Terminus [...] Sobre os sussurros, é preciso rever então. Sobre as oportunidades, são bem vindas."* Medido
> (`scripts/_som/_medir-abafo.mjs`, `_medir-breu.mjs`; a seção 8 do relatório `plans/2026-12-01-analise-som-START.md`):
> nas F2/F4 o mundo fica 6–11 dB SOB a trilha em 1–4 kHz (a faixa da clareza) e 5–10 dB sobre ela no grave; a TERMINUS
> 12 dB sob a trilha em 1–4 kHz (a X-AELO, que ele ouve bem, 3–5) — o laço M2 nasceu com um corte de 1,8 kHz na
> síntese, e no espaço leva outro corte de 1,8 kHz; os `fx.*` do cenário nascem 11 dB mais escuros que o tiro da X-AELO
> e ainda levam o corte da distância; e **no breu a trilha cai −22/−28 dB mas o tocador seguia achando que ela tocava
> cheia** (a camada dos sussurros cedendo −6 dB e o buraco em 1,6 kHz para uma música que sumiu). **A proposta roda na
> cópia `scratchpad/clareza` na 5174** (a 5173 = hoje), com chaves na URL para ouvir parte por parte (o relatório §8
> lista). Medido na proposta: a TERMINUS 3 dB sob a trilha em 2–4 kHz (como a X-AELO), o mundo no nível da trilha na
> clareza, os sussurros +6 dB no mesmo volume (+9/+12 nas alturas 3 e 6). **NADA no `src` do projeto; sem commit.**
> ⏭️ Ele ouve, escolhe; aplicar no projeto do jeito certo (os arquivos da TERMINUS e dos sussurros de novo a partir dos
> originais, `_som-tratar`/`_som-renivelar`; o `Music.escuro` avisando o `Som`; a tabela de distâncias; o interior) com
> os testes de som; depois a Besta (E2) e as oportunidades (O1–O4, cada uma com folha).
>
> 📍 **01/12 (5) — A ANÁLISE DO SOM (ele fora: *"atuar como um sound design de prestígio senior... analisar
> cuidadosamente... verificar possíveis melhorias, verificar se existe algo errado"*).** O relatório inteiro:
> **`plans/2026-12-01-analise-som-START.md`**. Nenhum som mexido; só ferramentas e testes (sem commit). O resumo: a
> arquitetura é sólida e os **11 testes de som no jogo passam (302 ✔)**; o errado é localizado — **os sussurros da
> Besta** (os dois pedidos dele de 25–26/11 não chegaram: a voz tem teto 1 e o 1,75 toca a 1,0; e a camada `ambiente`
> cede −6 dB à trilha com um buraco em 1,6 kHz — medido −28,6 LUFS contra o coração a −4,8), **a Besta refeita nunca
> medida** (o coração que repete 6–7 dB acima da regra, picos acima de 0 dBFS), **3 fundos dele sem crédito** no
> `SONS.md`, órfãos (4 sons + 12 MB de MP3 de julho no `public/audio`); e o que mudou hoje — **o Explosivo no chefão
> deixa o LASTRO quase cheio a luta inteira** (5 explosões/s; a trilha não afunda), **as nuvens encostam nos tetos**
> (23/24 vozes, o limitador tirando 3,9 dB), e **o golpe na trava soa igual ao que fere**. ⏭️ As decisões dele, na
> ordem do §7 do relatório (1º os sussurros).
>
> 📍 **01/12 (4) — AS NOVE SONDAS DA F4 CONSERTADAS (sem commit; pedido dele: *"conserte as sondas da F4 que estão
> quebradas"*).** Causa por causa, provada antes de cada conserto (nenhum limite afrouxado, o jogo intocado):
> - **As MESAS que pausam a fase** (desde o draft, 29/11): a do golfinho na morte dele e a do meio em t93 (um salto
>   além dela a abre no 1º quadro). As sondas não respondiam a mesa: a fase ficava pausada e `getScenes(true)[0]` virava
>   a cena da mesa (os `undefined`, o "a fase não volta a andar", o esfíncter estourando o tempo). Conserto: cada sonda
>   desliga as mesas DA SUA PARTIDA, como o sandbox (`cartas.h.semMesas`) — `agua`, `golfinho`, `esfincter`, `atalho-g`,
>   `moldura`, `visual`, `stage4`.
> - **A `probe-stage4`**, atrás disso: o golpe de dev no Guardião era `damage(999)` — bastava com 800 de vida, e com 1.000
>   (30/11) parava no piso da trava por degrau → agora `damage(HP_GUARDIAO)`, lido da classe; as escalas da Besta
>   refeita (26/11: surge 1,0, luta 0,7 — eram 0,7/0,47 digitados) lidas da classe; o breu pela vida posta em 30% da vida
>   da classe (a trava por fase segurava o dano); o fim no MENU DO AMANHECER com o resultado (13/11; o `GameOver` ficou
>   para o treino).
> - **A `probe-f4-visual`** e a **`probe-f4-moldura`**: os instantes cravados andaram +5 s (a nuvem nova da F4 em t17).
>   A moldura ainda tinha três esperas na beira da faca: o degrau agora é medido PLACA A PLACA (`Moldura.placas`, n
>   com n−1; a leitura a leitura somava duas placas quando o headless engasgava — o "maior=16" nunca reproduzido em 3
>   corridas medidas); a mesa espera o par do regime velho sair (a virada 120 → 76 em t55); a pele C espera a troca
>   terminar (medido: 5,6 s depois do cenário de t73 — a sonda lia em 6 s).
>
> 📍 **01/12 (3) — A ETAPA 4 COMMITADA E EMPURRADA** para `origin/feat/cartas-preview`: `67002a5b` (o código) +
> `21db1c53` (os docs e as folhas; os GIFs das folhas ficam fora do git pelo `.gitignore`). Ele: *"pode commitar e
> empurrar"*.
>
> 📍 **01/12 (2) — AS LETRAS C, D, E DE 29/11 RESPONDIDAS, O REGISTRO CONFERIDO, E O EXPLOSIVO NO CHEFÃO FEITO (sem
> commit).** (START § "AS DECISÕES DELE DEPOIS DA CONFERÊNCIA" e § "O EXPLOSIVO NO CHEFÃO") Ele cobrou: *"muitas perguntas
> me parecem que já foram respondidas"* — conferido nas transcrições: C, D, E estavam abertas, mas o Drone (27/11), os
> efeitos no chefão (21/11) e o coração (29/11) já tinham decisão dele. As decisões: no chefão só a EXPLOSÃO DO TIRO
> (× 0,5; × 0,3 no Guardião e na Besta; uma vez por tiro, sob o teto, sem estilhaços) — feita e provada na tela nos seis
> chefões; medido pelo robô, **o teto do Guardião ×5 → ×4** (a luta voltou aos tempos aprovados); mais drones F2–F4 (a F4
> em alguns lugares, a F1 não); o Elétrico nos elites sem desfazer o escudo; o fogo fica; o símbolo da vida = o coração.
> Depois, o resto da etapa 4 (START § "OS NÚMEROS DA ETAPA 4 E A PERGUNTA DA TRAVA"): a Sobrecarga 30 → 40 px (sozinha
> não fazia nada), o Drone 1,2 → 0,8 s, a trava Combustão × Sobrecarga desaconselhada pela medida, as médias da F2/F3
> 16 → 20 e uma média nova na F4, o coração, os níveis II em três propostas (folha `folhas/2026-12-01/visual/`) — ele
> escolheu **A + C** (o selo "II" no canto de cima à direita do visor, onde a seta do desenho dele aponta, e "EVOLUI ·
> <mãe>" em dourado), aplicada de vez — e depois trocada pela **moldura de evolução** (a etiqueta "↑ EVOLUÇÃO II", as
> setas ^^ nas laterais, o brilho que passa na arte; *"A com o brilho que passa da B"*); a trava Combustão × Sobrecarga:
> **sem trava** (decisão dele).
> Depois, as fases populadas (os quatro lugares que ele marcou): F2 nuvem nova em t62 (+6 s, a Capitânia 116), F3 a
> fila de t57 → nuvem e uma nova em t22,5, F4 nuvem nova em t17 (+5 s, o Guardião 123).
> **APROVADO JOGANDO (01/12):** *"Ficou perfeito.... testei e as novas levas de drones ficaram boas, a luta com
> guardiao + besta ficou boa"* — a etapa 4 fechou (commitada e empurrada, 📍 01/12 (3) acima).
>
> 📍 **01/12 — O DRAFT DE DEV, DECIDIDO COM ELE E FEITO (sem commit).** (START § "O DRAFT DE DEV"; spec
> `specs/2026-12-01-draft-de-dev-design.md`, plano `plans/2026-12-01-draft-de-dev.md`) Os atalhos de fase e de chefão
> (`B V C M N L K`, `?fase=`) zeram a mão e abrem as mesas reais daquele ponto da campanha (1 · 2 · 3 · 4 · 5 · 6 · 7 · 9),
> com a rerrolagem livre (`★ ∞`); a mão escolhida volta em todo retry (até na F1); o treino não abre mais a mesa do meio na
> hora; `?mao=` e as teclas 7/8 iguais; os robôs (`navigator.webdriver`) não veem nada disto. Ele: *"sou o dev do jogo,
> posso rerrolar quantas vezes eu quiser"* — ferramenta de dev é simples. Os atalhos passam a servir à letra A.
>
> 📍 **30/11 (5) — TUDO COMMITADO E EMPURRADO** para `origin/feat/cartas-preview`: `5ee7d0e4` (o código: o caminho A, a
> aranha, a placa, a trava da cabeça que cai, o Incendiário no gás, os testes e as sondas) + o commit dos docs (as specs
> e o plano de 30/11, o START, o 🧭, o CONTEXTO). Ele: *"O restante, C, D e E estão ok. pode commitar e pushar tudo"* — a
> passada de 30/11 FECHOU (A a F) e com ela **a etapa 4b, o rumo do chefão**.
>
> 📍 **30/11 (2) — A ARANHA DO CASCO NA ARENA DO GOLFINHO, DECIDIDA COM ELE E FEITA (sem commit).** (START § "A ARANHA DO
> CASCO"; spec `specs/2026-11-30-aranha-arena-design.md`) A pendência de 10/11 (ela nunca saía, sobrava na Serpente) e
> *"está sendo obliterada em fração de segundos"* (a mediana de dev: 2,7 s; a mão real: 7,2 s, morria no pouso). Eu propus
> a fuga da lula; ele: *"a Lula não segura a mesa.... o golfinho é um elite que fica atacando até matá-lo"*. Feito: o
> relógio não passa de 71,5 enquanto ela viver (a nuvem de t72 espera), a barra curta do golfinho, a mesa sempre sai; o
> tranco do Tiro Pesado fica e ela volta ao lugar quando ele solta (nunca sai da tela); a vida 50 → 70 (a mão real a mata
> em t71,0, depois do salto com o anel); o atalho `?fase=aranha` (a F3 em t59). Sonda `_aranha-arena.mjs` TUDO OK.
>
> 📍 **30/11 (3) — ELE JOGOU (a aranha e a Serpente) e dois consertos** (registrados nas letras A, B e F da passada): a aranha
> *"indo muito para frente"* → depois do salto ela volta ao posto (x 306, ~2,6 s); a placa *"de péssima qualidade"* (a
> raspagem e o fogo dos canos atrás dela) → a cópia da placa da enguia empatava em profundidade com a da Serpente; agora
> acima dela e abaixo da nave, provado na tela contra o último commit. A Serpente: *"já melhorou"*. **Os dois APROVADOS
> por ele jogando** (*"Testado e aprovado os dois ajustes"*): as letras B e F fecharam; faltam A (o resto), C, D, E.
> Da letra A: a luta mais longa *"não ficou ruim"*; a trava virou da CABEÇA QUE CAI (a ciano cai logo depois do raio dela);
> o Incendiário não interrompe mais o gás (esquenta o termômetro ×2 — a opção 1 dele). Sem commit.
>
> 📍 **30/11 — O CAMINHO A, DECIDIDO POR ELE E FEITO SEM COMMIT (ele fora).** (START § "O CAMINHO A"; specs
> `specs/2026-11-30-trava-serpente-enguia-design.md` e `specs/2026-11-30-vida-dos-elites-design.md`)
> - **O retorno da letra B (29/11):** com a mediana, os chefões derretem antes das mecânicas (a Serpente perde as cabeças
>   antes das habilidades; a enguia só dá o tubo de lava) e ele não sentiu o teto. **A conta:** a mediana = 15,2 dano/s e o
>   teto da Serpente (18) e do Guardião/Besta (22,5) ficavam ACIMA dela. A Besta (180, com trava) durava ~66 s; a Serpente
>   (420, sem trava) derretia → o que decide é a ESTRUTURA. Os talentos por pontos foram descartados.
> - **A trava por forma** (a cabeça só cai depois de as habilidades da forma terminarem; o brilho frio; a pausa pulada) e
>   **a enguia** (a reta final só depois do 1º ciclo inteiro), com **a vida pelo ato** (A 700 · B 400 · C 100 · enguia 400),
>   **a barra em camadas** e **a enguia sob o teto**. O robô: a luta inteira em ~2,5 min com qualquer mão de verdade.
> - **A placa do rombo** (28/11): o lábio abaixo da nave; ela recortada pela forma dele (provado: 0 pixel diferente com a
>   nave longe).
> - **Os elites**, pela mão REAL da fase: drone 10 → 20, sentinela 18 → 32, lula 10 → 14, larva 12 → 16 — cada um fecha o
>   ciclo. **Os outros chefões**, pela mão REAL (`?mao=real`, 1 · 3 · 6 · 9 cartas): a Torre e a Capitânia ficam (mostram
>   tudo; o teto garante o mínimo — o passo 3 do rumo não é preciso), o Guardião 800 → 1.000, a Besta 180 → 240 (os tempos
>   da luta aprovada de 26/11).
> - ⚠️ Quebras antigas achadas (iguais antes de hoje): `probe-elites`, `probe-stage3`, `probe-stage4`.
>
> 📍 **29/11 (2ª parte) — O TETO DE DANO E A BOMBA, DECIDIDOS, IMPLEMENTADOS E COMMITADOS.** (spec
> `specs/2026-11-29-teto-de-dano-e-bomba-design.md`, START § "O TETO DE DANO E A BOMBA")
> - O teto duro numa janela de 3 s (o do Gungeon), que SOBE: Torre ×2 · Capitânia ×3 · Serpente ×4 · Guardião e Besta
>   ×5 do tiro base; invisível; a bomba entra inteira mas ocupa a janela (A′); o golfinho fora.
> - A bomba de pânico SAIU; a bomba de queda ganhou a ESPOLETA DE PROXIMIDADE (12 px) e explode na borda da tela.
> - Próximo: ele joga tudo junto (o draft, o teto, a bomba, a passada de 28/11); depois o passo 3 (os atos da Torre e da
>   Capitânia), o 4 (a vida com a mão real) e a folha do símbolo da vida (♦ / coração / a nave).
>
> 📍 **29/11 — O DRAFT DECIDIDO, IMPLEMENTADO E COMMITADO (ele joga tudo junto depois).** (spec
> `specs/2026-11-29-draft-mesas-rerrolagem-design.md`, plano `plans/2026-11-29-draft-mesas-rerrolagem.md`, START § "O
> DRAFT", folha `folhas/2026-11-29/draft/folha.html`)
> - **Ele pulou a passada** (*"depois eu verifico tudo junto"*) e pediu o raciocínio de game design sênior da crítica do
>   catálogo. A correção minha: o "gargalo do draft" de 28/11 era de um robô ao acaso; quem monta build já chegava ao
>   topo de uma árvore em 88% — o raro é a épica do topo e ir atrás de uma carta.
> - **A mesa que lê a mão** (×3 na continuação da árvore), **as 9 mesas** (+ o meio da F3 em t50 e da F4 em t88; as
>   mãos 1 · 3 · 6 · 9) e **a rerrolagem paga com ESTRELAS** (a ideia dele; a opção A: um estoque da campanha, 1 estrela
>   por rerrolagem, o 1-UP intocado). As vidas desvendadas (3 + Vida Extra + 1-UP, máx. 5, sem teto) e nada mudou nelas.
> - **A leitura visual** (a pergunta dele sobre a confusão estoque × 1-UP): ☆☆☆ → ♦ na HUD, `[R] REROLAR ★ N` só na
>   mesa, a linha do ensino uma vez.
> - Testes verdes (os novos `test-draft`, `test-estoque-estrelas`, `_draft/_probe-rerrolagem.mjs`); a simulação do repo
>   usa o sorteio do jogo. A "mais forte" chega ao Núcleo com ×6,0 (era ×5,1): o teto de dano segura.
>
> 📍 **28/11 — A ETAPA 3 FEITA (o enxame aprovado jogando), O RUMO DO CHEFÃO DECIDIDO, O CATÁLOGO ENXUTO FEITO; TUDO
> COMMITADO E EMPURRADO. A PRÓXIMA SESSÃO COMEÇA COM ELE JOGANDO.** (START `plans/2026-11-27-rebalanceamento-etapas-START.md`
> §3, §4, "O RUMO DO CHEFÃO", "O CATÁLOGO ENXUTO")
> - **O enxame:** nuvens de drones na F2/F3/F4, cheias (16/30) e em SEQUÊNCIAS de três; chefões da F2/F3 em 110 s. Ele:
>   *"foi um verdadeiro hack'n slash saudável"*; os drones podem ser ainda mais numerosos (*"o jogador sinta o poder de
>   hack'n slash na pele"*).
> - **A escada de vida:** batedor e sonda 2·3·4·5 (F1→F4); drone e kamikaze 2 sempre (*"eles são apelões"*).
> - **O rumo do chefão (*"concordo com o rumo"*):** o draft → um TETO DE DANO POR SEGUNDO em cada chefão → cada ato do
>   chefão acontece (a Torre e a Capitânia travam no limiar) → a vida com a mão real (1·3·5·7 cartas) → ele joga.
>   O teto de cartas: 7 na humana, 8 na alien.
> - **O catálogo enxuto (*"aproximar a alguma mecanica que já deu certo"*):** saíram o Míssil, o Flare e os Propulsores
>   (com as teclas F/Q/V; o menu de controles = TIRO · BOMBA · DASH); o Em Cadeia entrou na Combustão; o Triplo, a
>   Explosão Maior e a Recarga viraram NÍVEL II (Tiro Duplo II, Explosivo II, Casco II); a Sobrecarga exige só o
>   Elétrico; a Cadência +30%, máx. 2.
> - **Anotado da passada dele:** a placa do casco à frente do rombo, na luta da Serpente, está numa camada À FRENTE da
>   nave (ajustar).
>
> 📍 **27/11 — O REBALANCEAMENTO SIMPLIFICADO; AS ETAPAS 1 (AS CARTAS) E 2 (AS HITBOXES) FEITAS, APROVADAS, COMMITADAS E EMPURRADAS.** O mapa: `docs/CONTEXTO-REBALANCEAMENTO.md`. (START
> `plans/2026-11-27-rebalanceamento-etapas-START.md`; o START da frente 1 ficou como registro)
> - **A ordem nova (dele):** cartas → hitboxes → popular as fases → o draft → a passada dele. Os "alvos" e a medição
>   nova saíram; a folha-base de 26/11 é a medida do "antes".
> - **As cartas:** a raridade por IMPORTÂNCIA (o §8 do documento dele; *"a épica mostra a importância da carta. Não é um
>   item colecionável"*) = 6·9·5·4, o Tiro Pesado épico (a épica sem requisito; veem ≥ 1 épica 75% das campanhas, eram
>   55%); o Casco no máx. 3 golpes por fase (HUD `CASCO 3`); o Triplo exige o Duplo (o TIRO MÚLTIPLO); o Elétrico fica
>   1,2 s imune depois da trava (o conserto do "Elétrico + Pesado muito roubados"); o Drone incomum (a cadência na
>   etapa 4). Testes: `test-casco-teto-jogo`, `test-cartas-saidas-jogo` e os de sempre, verdes.
> - **A etapa 2 (as hitboxes), aprovada jogando ("Ficou bom assim"):** fora das lutas a nave colide pelo CASCO (2 px de perdão, a escolha
>   dele jogando) contra o DESENHO de inimigos, tiros, destroços e terreno, e a borda da F4 e a caverna mordem o casco; nas
>   lutas de chefão e do golfinho, tudo como antes (`emLuta`). Plano `plans/2026-11-27-hitbox-pelo-desenho.md`, folha
>   `folhas/2026-11-27/hitbox/folha.html`. A TORRE é a exceção pedida por ele: os 2 px também na luta dela (o círculo do cometa estava 3,8 px atrás da bola).
> - ⚠️ **A lição:** antes de propor, ler o histórico INTEIRO do tema — o documento de origem dele, as specs, os STARTs, a
>   memória, as transcrições; análise minha não é decisão dele (memória `ler-historico-antes-de-propor`).
>
> 📍 **26/11 — A MEDIÇÃO DAS LUTAS; A FRENTE 0 FECHOU; COMMITADO E EMPURRADO.** (spec
> `specs/2026-11-26-medicao-das-lutas-design.md`, planos `plans/2026-11-26-medicao-passo1-registro-canhao.md` e
> `-passo2-piloto.md`, a folha-base `folhas/2026-11-26/medicao/`)
> - **As escolhas dele:** os robôs avaliam primeiro e ele joga depois; os DOIS robôs; todos os chefões. O registro
>   da luta `?registro` (`src/dev/registro/`; a causa de cada golpe no `damageShip`, `StageBoss.devAtaque`/`devAvisos`,
>   `WeaponSystem.disparos`), o **canhão** (o tempo mínimo) e o **piloto** (toma dano, reage com atraso, prevê, lê os
>   avisos, fica no fundo; o flap na Torre). A régua na Capitânia mediana: o **experiente** (550 ms) perde ~1,8 vida
>   (a linha mais fácil, a escolha dele) e o **comum** (700 ms) é o "bem difícil" dele.
> - **O 1º achado virou mudança:** o core da Besta era intocável de lado (o desenho na frente segurava todo tiro;
>   a fase 1 dela levava até 404 s); ele escolheu a **A** — o tiro na linha do core aceso atravessa até ele
>   (`naLinhaDoAlvo`). A Besta passou a durar 40–70 s, presa às travas.
> - **A tabela** (vidas do experiente, mão mediana): Torre 0 · Capitânia 1,7 · Serpente 1,0 · Guardião e Besta 2,3
>   (morre em 2 de 3 lutas). Sem cartas, impossível da Capitânia em diante; com a forte, a Torre e a Capitânia somem
>   (4–5 s); a enguia tem piso de ~29 s. Os achados esperam os alvos da frente 1.
> - ⚠️ A mão "mediana" é a mesma nos 4 chefões: a 1ª tarefa da frente 1 é a mão de referência DE CADA chefão.
>
> 📍 **24–26/11 — A BESTA REFEITA FECHOU; COMMITADO E EMPURRADO.** (spec `specs/2026-11-24-besta-refeita-design.md`, a
> §10 com o registro inteiro; planos `plans/2026-11-24-besta-passo1-teclas-dev.md` e `plans/2026-11-25-besta-passo*.md`;
> folhas `folhas/2026-11-24/besta-bio/` (passo1 → passo11c) e as de som `folhas/2026-11-25/sons/18*-besta/`)
> - **A arte trocou** (24/11, decisão dele): a biomecânica E-7-1 (armadura grafite, o core aceso, o rabo), todos os
>   clipes no PixMiniMax em trechos presos, as folhas em `public/sprites/besta/` com a tabela por quadro
>   (`scripts/_f4/besta_folhas.py` → `src/entities/besta/quadros.ts`), a cor B.
> - **A luta:** a sede (fase 1: o anel bebe os tiros e devolve na forma deles), a volta (fase 2: meia volta pela FRENTE
>   pelo teto até o rasgo) e a parede lenta (a laje com o corredor, a trilha desacelerando como fita), o breu da fase 3
>   com os olhos (6 batidas, o vermelho só no pico dela, as brasas falsas que estouram com tiro, só visual) e o coração
>   que para (o campo congelado 4,5 s, a rota apagada em varredura). As travas por fase; o acerto pelo DESENHO
>   (`besta/mascara.ts`); nada a ataca por trás da nave. As teclas de dev `7` (a próxima fase do chefão) e `8` (a mão)
>   e o `?fase=besta3&mao=mediana` (`src/dev/`).
> - **O som:** a folha 18 (risada, sussurros G/F/E, olhos, sede, garras, coração), o batimento com corpo
>   (`besta.coracao.batida`: o sub-grave não tocava em notebook) e o urro de morte destapado. Medidores
>   `scripts/_som/_medir-besta-{escuro,batimento,morte}.mjs` (sempre também como alto-falante de notebook, 150 Hz).
> - Ele, jogando: *"agora sim chegamos num nível ótimo de gameplay"*. A vida dela (180) fica para a frente 5.
> - Os testes: `scripts/test-besta-{sede,volta,olhos,coracao,parede,mascara}.mjs` (puros), `scripts/_f4/_besta-*.mjs`
>   (em jogo; o `_besta-coracao-humano.mjs` joga como uma pessoa, reagindo em 0,8 s), `test-dev-*.mjs`. ⚠️ O
>   `coracao-bomba` do `_besta-coracao.mjs` falha às vezes por uma corrida do próprio teste (um tiro entra na pilha logo
>   antes da bomba); passa ao repetir.
>
> 📍 **23/11 (fim da sessão) — O GUARDIÃO FECHOU.** Os cabos-serpente (2 serpentes saindo do corpo dele, 2 botes cada
> nos dois degraus, a de baixo de trás da carcaça, as raízes acompanhando o corpo), o aperto (a borda redesenhada coluna
> a coluna, vão 50 alternando alto/baixo, a borda torcida com o fio aceso cobra 1 vida), o teto que sangra (o pulso nos
> cabos, 4 pontos por onda, colunas de gotas retas, a 2ª onda nos vãos), os 12 sons novos (folhas 15, 15b, 15c — a onda:
> o inchar diz o vão, uma nota distorcida por anel, com o fade dos flybys) e a vida (90 → 800, a trava, a barra azul
> sobre a vermelha). Ele jogou e aprovou: *"pronto, agora sim"*.
>
> 📍 **23/11 — O PASSO 3, RODADA 2: OS CABOS-SERPENTE NO JOGO, DO JEITO DO DESENHO DELE (não commitado).** De 66%: duas
> serpentes saem DO CORPO dele em arcos largos (por cima quase no teto, por baixo quase no chão) e as cabeças ficam postadas
> à frente dele (fixas; a rodada 1, correndo pela borda até a nave, foi recusada: *"as serpentes saem do próprio
> guardião"*); ensaiam, travam 0,4 s e dão o bote reto onde a nave estava; 33–0% três. Um bote por vez; só a cabeça e o
> trecho do bote ferem. O rodízio por degrau (`proximaAcao`). Medido: a nave parada leva todos os botes, a que sai da reta
> na trava, nenhum. Plano `plans/2026-11-23-guardiao-coleira-passo3.md`.
>
> 📍 **23/11 — O PASSO 2 FECHOU: as duas perguntas.** O bolsão colado nele FICA (*"é muito arriscado ir para esse spot
> pequeno"*); o último degrau IGUAL aos outros, 160 px/s · 0,4 s (*"exatamente por conta da dificuldade da parede. Mesmo do
> jeito que está hoje, está difícil desviar"*) — o 190/0,32 saiu de `BossNucleo.ts`. Typecheck e testes verdes.
>
> 📍 **22/11 (noite) — O PASSO 2 REFEITO COMO BULLET HELL: OS PULSOS ALTERNADOS; COMMITADO E EMPURRADO.** (a §5 da spec reescrita; o §1½ do START;
> folha `folhas/2026-11-22/guardiao/folha.html`, rodadas 2 e 3)
> - **A direção dele:** *"eu priorizo muito a perspectiva de bullet hell, ou seja, são formatos mais geométricos que
>   induzem o jogador a ler o ataque, cobra quem demora ou não percebe o padrão"*. O leque com vão sorteado saiu.
> - **Os pulsos:** raios retos em ângulos fixos, A 7 e B 8 (meio passo, nos vãos do A), 2/3/3 por degrau; ele **SEGURA**
>   na parada (a escolha dele, SEGURA × RECUA no GIF), um mini-tranco por pulso; **160 px/s e 0,4 s** (a velocidade dele,
>   jogando, pela URL `?lavaVel=&lavaEntre=`), o último degrau 190 e 0,32; a brasa no vermelho do miolo; a lava
>   **atravessa a parede** (a nave vai até a linha da tela) e respinga na borda.
> - **Em aberto (as 2 perguntas da próxima sessão):** colado nele (x ≥ 90) os cantos da tela ficam fora da figura —
>   deixar ou abrir para 9 raios; e o último degrau a 190 px/s · 0,32 s (decisão minha) — confirmar ou igualar aos outros.
>
> 📍 **22/11 — O GUARDIÃO NA COLEIRA: OS PASSOS 1 (APROVADO) E 2 (ESPERANDO O VEREDITO); COMMITADO E EMPURRADO.** (spec
> `specs/2026-11-22-guardiao-coleira-design.md`, planos `plans/2026-11-22-guardiao-coleira-passo1.md`/`-passo2.md`,
> folha `folhas/2026-11-22/guardiao/folha.html`)
> - **A ideia dele** no lugar do A/B/C: os cabos que prendem o Guardião são uma COLEIRA — a investida para no alcance
>   deles com um tranco, *"como se fosse um cachorro raivoso"*. E, jogando: *"o guardião é praticamente inútil"* → a luta
>   muda de estrutura (decisão dele): o leque de lava no tranco, a salva mirada, os cabos-serpente (66%), o aperto e o
>   teto que sangra (33%), uma camada por degrau.
> - **O passo 1:** os cabos recortados das 4 artes (prova: 0 pixels fora da máscara) e redesenhados em jogo como corda
>   com a textura amostrada da pintura (`src/entities/guardiao/`, `src/data/cordaGuardiao.ts`), a coleira retrátil, a
>   parada a ~1/3 da tela, o **tranco A (seco)**, a volta elástica. Duas correções dele: o glitch da entrada e os cabos
>   de trás (as pontas na borda do quadro viraram corda até o hospedeiro).
> - **O passo 2:** o leque de lava com UM vão sorteado (5/6/7 gotas, 26 px livres no vão, centrado na nave) e a salva
>   de glóbulos mirada na nave. **Falta o veredito dele.**
>
> 📍 **21/11 (3) — A FRENTE 0: A CAPITÂNIA APROVADA; COMMITADO E EMPURRADO.** (a §4.1 do START) Ele: *"é tranquilo até
> o momento do enfurecer"*. Medido em jogo (`scripts/_rebalance/medir-capitania.mjs`): a fúria tinha 18,8 ameaças na
> tela em média (pico 33) contra 4,8 da luta inteira — a 3ª cápsula do flak caía no ciclo seguinte e os 8 estilhaços
> cruzavam a tela por 3–4 s, e o silêncio sumia. **O que entrou** (`src/entities/BossCapitania.ts`): o ciclo da fúria
> 3,4 → 4,0 s; a 3ª cápsula 0,9 s depois das outras (no mesmo ciclo) e MAIS LENTA (voo 1,7–1,85 s, pedido dele); 6
> estilhaços que se apagam em 1,2 s (um estouro local; a marca `estilhaco`, apagada no `EnemySystem.release`); e — o
> problema de verdade, ele: *"são os kamikazes do estágio 2"* — **1 kamikaze por ciclo na fúria** (eram 3). O kamikaze
> segue com o comportamento global (o não abatido volta a caçar: ele vetou combustível e teto de caçadores). Ele: *"Agora
> ficou melhor. Já está menos punitivo, vai cobrar algumas tentativas, mas dentro da normalidade"*. **O Guardião:** a
> observação (a investida é a imagem inteira deslizando, o mesmo defeito da serpente de 29/10; ele é preso por tubos
> que hoje viajam com ele) e a pergunta A/B/C, no START.
>
> 📍 **21/11 (2) — O REBALANCEAMENTO ABRIU (nada de código).** A análise das cartas (a arma se multiplica até ×9, os
> inimigos com 2 de vida da F1 à F4, a raridade invertida, as cadeias de 3 mortas, o Elétrico crescendo com o volume de
> fogo), simulada em `scripts/_rebalance/sim-draft.mts`. As decisões dele: inimigos ganham vida ao longo da campanha,
> efeitos reduzidos contra chefão, mais mesas e a rerrolagem, enxames de batedores da F2 em diante, o Drone refeito.
> Os chefões: o que eles FAZEM antes (a fúria da Capitânia, a investida do Guardião, o bote da Besta), a vida depois.
> Tudo no START.
>
> 📍 **21/11 — O VEREDITO DO F: APROVADO; O NASCIMENTO SEM SOBREPOSIÇÃO E O CRISTAL DE ÂMBAR DA F3; COMMITADO E
> EMPURRADO.** (a §5 da spec dos asteroides; folha `folhas/2026-11-21/ambar/folha.html`)
> - **O veredito** (ele, jogando a F2 e a F3): *"O restante ficou bom"* — o tom das rochas, o campo menor e o drone no
>   âmbar ficam como estão.
> - **Um asteroide nascia em cima do outro** (sobretudo junto com a rocha do minerador): todo destroço nasce na mesma
>   coluna e rola à mesma velocidade; agora a travessia inteira (com a deriva) é conferida no nascimento
>   (`src/systems/vagaDosDestrocos.ts`): o asteroide sorteia outra altura, a rocha sai só o mínimo, e sem vaga cede quem
>   ainda está fora da tela. Testes `test-destrocos-vaga` (puro) e `test-destrocos-vaga-jogo` (0 sobreposições).
> - **O cristal de âmbar** (o pedido dele, *"sem pedra, só um aglomerado de cristal"*): o P17 (22 px) e o M2 (29×31),
>   só visuais, variantes do asteroide SÓ na F3 (um em quatro; `VARIANTES_DA_FASE`).
>
> 📍 **20–21/11 — OS ASTEROIDES NOVOS E A ROCHA DO MINERADOR (o 2º item do F); COMMITADO E EMPURRADO, SEM O VEREDITO
> DELE.** (spec `specs/2026-11-20-bloco-f-asteroides-design.md`; folha `folhas/2026-11-20/asteroides/folha.html`)
> - **A análise** (ele: *"alguns maiores têm angulos mais retos"*): os 3 de hoje eram blocos (o `asteroid-2` um cubo),
>   desenhados com sombra de chão, e os grandes eram a arte de 26 px AMPLIADA até ×1,9 (o blocado e os degraus).
> - **A família nova** (PixelLab, a paleta dos de hoje; as escolhas dele): os pequenos 28, 49, 61, os médios 4, 17, o
>   grande 5 com o TOM ajustado — 24 a 32 px, a escala 0,85–1,0 (NUNCA ampliada). Seis variantes (`asteroid`…`6`).
> - **A rocha do minerador**: a rachadura 2·a e o grande 1·âmbar a (com o cristal âmbar), redesenhadas a ~60 px (2× o
>   drone, MEDIDO: a de 32 ficava menor que ele; a de 80 era grande demais), sorteadas; o drone sobre o âmbar
>   (`DroneMineracao.ENCAIXE` por textura). Os antigos em `assets/raw/asteroides-antigos/`; as ferramentas, como
>   receita, em `scripts/_asteroides/`.
> - **Em aberto para o veredito**: o tom das rochas no cinturão (podem pedir mais escuras) e o campo menor (o maior de
>   49 px na tela para 32).
>
> 📍 **20/11 (3) — A SONDA, O INIMIGO NOVO DO F; APROVADA.** (spec `specs/2026-11-20-bloco-f-sonda-design.md`, plano
> `plans/2026-11-20-bloco-f-sonda.md`)
> - **O que era "batedor" nas anotações era o DARDO** (a pele do batedor na F2, ~32×10 px: difícil de acertar). Ele
>   gerou dois substitutos (tags "Batedor F2" e "Batedor F3"): a **sonda escura** entra nas 6 ondas dos dardos da F2
>   (3 por onda), a **de ferrugem** ganha 3 ondas próprias na F3 (18,5 · 78 · 89 s), ao lado dos batedores roxos, que
>   ficam como estão em todas as fases. Um `miudo` do `EnemySystem` (`src/entities/sonda/`, os números em
>   `src/data/numerosSonda.ts`), a pele pela fase (`CtxElite.fase`).
> - **O comportamento:** três caminhos sorteados (o mergulho até a altura da nave, o corte em diagonal, a DISPERSÃO em
>   leque), a fila colada, um BALANÇO leve (4 px; cada uma na sua fase), a esquiva de quem mira (uma vez, 0,25 s de
>   demora, só dentro da tela); o tiro: uma bolinha (a bola da canhoneira em escala 0,3) logo ao entrar e a cada 1,2 s,
>   até 3, com aviso de 0,3 s — e DESTRUTÍVEL: o tiro da nave a estoura numa onda de choque vermelha assada em pixel
>   (`Fx.estouroDoTiro`).
> - **A arte:** a dele, intocada; o voo A das duas (PixMiniMax limpo: fora do olho e das patas, pixel a pixel a arte
>   dele) e os clipes de inclinar (as duas pontas fixas). **A morte:** a escura METAL; a de ferrugem num material NOVO,
>   `ferrugem` (a escolha dele: a F1, crocante — lascas oxidadas, fagulhas secas, poeira de ferrugem).
> - **Saiu:** a pele do dardo (os PNGs ficam no disco). Os testes `test-sonda-regras`, `test-sonda-ondas`
>   (`--experimental-transform-types`), `test-sonda-jogo`; o GIF em jogo `scripts/_sonda/_gif-sonda-jogo.mjs`; o grupo
>   `sonda` no `_filmar-destrocos.mjs`. Folhas em `folhas/2026-11-20/sonda/`.
>
> 📍 **20/11 — A REVISÃO DO FIM E DO MENU; COMMITADO E EMPURRADO.** (a §10.13 da spec do som; o registro no START)
> - **O fim:** a trilha final entra na 1ª cena (a nave sugada); a 1ª cena e o impacto um pouco mais baixos; o fogo da
>   colônia já na queda, baixo; a superfície "A e C" juntas (o vento por baixo do fogo, à frente quando a lava esfria).
> - **As cutscenes ENTRE AS FASES sem música** (ele: *"É a pausa que o jogador precisa entre as fases para começar com
>   a música de cada fase"*): a trilha sai em 1,5 s ao abrir a cutscene 1, 2 ou 3; ficam os efeitos e o motor.
> - **Os FUNDOS DELE nas cutscenes 1–3** (os arquivos dele, `assets/raw/sons/ambiente-dele/`, laços por
>   `scripts/_som/_ambiente-cutscenes.mjs`): o espaço grave (`amb.cut.espaco`) na Aurora e na Doca; no hangar do Leviatã
>   os DOIS juntos — o biomecânico com o coração (`amb.cut.leviata`) sobre o complemento grave contínuo (`amb.cut.leviata2`),
>   4 dB acima dos fundos das fases (ele: *"pode ser mais presente"*). Medidos na escala (`_calibrar-escala.mjs --so
>   amb.cut`). E o ASSOBIO do alerta da cutscene 3 (um tom de 3,8 kHz) abafado por um passa-baixa próprio (1,8 kHz).
>   Aprovados por ele: *"perfeito"*.
> - ⚠️ **PARA A LIMPEZA DA BUILD FINAL (os atalhos de dev, os das cutscenes etc.) — anotado por ele em 20/11:** do menu
>   do amanhecer, ir a uma cutscene ou fase e voltar ao menu cai DE NOVO na tela de créditos; o resultado/os créditos
>   devem disparar UMA ÚNICA VEZ por zerada. **A causa (conferida):** o Phaser guarda os últimos dados de uma cena —
>   `Systems.start(data)` só troca `settings.data` quando vêm dados — e várias saídas fazem `scene.start('Menu')` sem
>   dados (a pausa, o GameOver, as cutscenes 2 e 3, o Boot), então o menu recebe outra vez o `{ resultado }` que a
>   `Interlude4Scene.terminar` deu. ⚠️ Não é só dos atalhos: um jogador que zera e depois sai de uma fase pela pausa
>   também cai nisso. O conserto: o menu consumir o `resultado` (limpar `this.sys.settings.data` ao usá-lo), ou toda
>   saída passar `{}`; e um teste que volta ao menu duas vezes.
>
> **O ROADMAP AGORA: … M, a MOLDURA ✅ (15/11) → o SOM ✅ (16–19/11: as 8 folhas, a trilha dele, o passe de mixagem, o
> fim do jogo) → a REVISÃO dele ✅ (20/11) → **F ✅ (20–21/11: a sonda, os asteroides, a rocha do minerador, o cristal de âmbar da F3; aprovado em 21/11)** → **o
> REBALANCEAMENTO, AGORA** (START `plans/2026-11-21-rebalanceamento-START.md`: frente 0 as lutas dos chefões —
> Capitânia ✅ 21/11 → Guardião (22/11: a coleira, START `plans/2026-11-22-guardiao-coleira-START.md`; passo 1 ✅, passo 2 esperando o veredito) → Besta —, depois os alvos, o draft, os inimigos, as cartas e a vida dos chefões; fora
> dele, depois: a saída da aranha do casco e o guardado do som, no fim de `plans/2026-11-18-som-mixagem-START.md`).**
>
> 📍 **19/11 (2) — A TRILHA FINAL DELE, O IMPACTO DO LEVIATÃ E OS FUNDOS DA CUTSCENE FINAL (folha 10, ESCOLHIDA) E O
> SOBREVOO QUE SE AFASTA; COMMITADO E EMPURRADO.** (a §10.12 da spec do som)
> - **A trilha final** (`final`, *"uma trilha mais melancolica para fechar o game"*): entra na FERIDA da cutscene final (a
>   nave expulsa, o rombo) e segue sem reiniciar até o resultado, os créditos e o menu; é a faixa do MENU DO AMANHECER
>   (`trilhaDoMenu`); a noite segue com a orquestra; o hangar continua a faixa do menu de onde veio.
> - **A folha 10** (`folhas/2026-11-19/sons/17-final`, grupo `final`): o IMPACTO no estouro (4 versões) e um FUNDO por
>   capítulo cruzando com o próximo — o interior da F4 (já aprovado), a ferida no vácuo, a queda, a superfície em
>   chamas (3+2+3 versões; as C são fundos que já estão no jogo). **As escolhas dele:** o impacto C, a ferida C (o casco
>   da F3), a queda A, a superfície *"A e C"* — a A do impacto, cruzando para a C (o vento do amanhecer) quando a lava
>   esfria, e a tela final abre no mesmo fundo.
> - **O sobrevoo que se afasta** (ele: *"o flyby da nave termina abruptamente quando ela sai do quadro à esquerda....quero
>   um fade que indica que ela se distanciou"*, nas 3 naves): o pico de cada take no meio da tela, o pan andando com ela,
>   o fade a partir de 1 s antes da saída (`Som.tocar({ some })`), e o MOTOR dela por baixo, entrando com ela e sumindo
>   depois; a Manta espelhada (o take dela ia da esquerda para a direita — `_sobrevoo-manta-espelhar.mjs`). Medido com
>   `_medir-sobrevoo-final.mjs`: as três caem aos poucos e chegam ao fundo ~1 s depois de saírem.
> - **Os batedores do F:** ele gerou dois substitutos no PixelLab (anotados no START do F).
>
> 📍 **19/11 — O PASSE DE MIXAGEM (A TRILHA DE FRENTE), A NEBLINA E A CHUVA DO MENU, O TROVÃO ATRASADO E O LEVIATÃ EM
> RETA; APROVADO; COMMITADO E EMPURRADO.** (as regras na §10.11 da spec do som; a spec nova
> `specs/2026-11-19-menu-neblina-chuva-design.md`; o registro no fim de `plans/2026-11-18-som-mixagem-START.md`)
> - **O passe de mixagem** (ele: *"a musica precisa ter um destaque [...] hoje, ela está 'apagada'"*; *"a musica pode
>   manter de frente o jogo todo"*; e quem joga SEM música precisa da mistura boa também): as camadas interface > ação
>   ≈ música > motor > ambiente; a trilha a −18 LUFS no menu e −19 nas fases e nas cenas (`src/som/trilha.ts`), o bolso
>   raso, o sidechain só no grande (limiar −15 dBFS, máx −4 dB; o tiro segurado não mexe; as explosões distantes da F1
>   saíram de `ABREM_ESPACO`); o AMBIENTE CEDE à música que está SOANDO (−6 dB + um buraco de −4 dB em 1,6 kHz; o motor
>   −3 dB — `src/som/mixagem.ts`, `Som.musicaSoando`): com MÚSICA 0 ou a trilha parada, o mundo volta exatamente ao
>   aprovado; um limitador MESTRE em −1 dBFS onde trilha e efeitos se juntam. Medido JUNTO com
>   `scripts/_som/_medir-mistura.mjs [porta] [--exigir]`: o menu +21 dB sobre a tempestade, o hangar +13, as fases
>   +8 a +10 sobre o fundo e −1 a −6 sob o jogo inteiro atirando.
> - **A neblina e a chuva do menu da noite** (o pedido dele: esconder as bordas da pintura gerada por IA, no quadro
>   inteiro, densa no pico a ponto de as luzes âmbar refletirem no véu; a chuva fina noutra camada): `src/menu/neblina.ts`
>   (um shader direto na câmera, ruído assado sem emenda, um mapa de fluxo em duas fases), `chuva.ts`,
>   `tempoDaTempestade.ts` (as duas presas ao arco da faixa da tempestade, 6min16); os mapas de
>   `scripts/_menu/_neblina-assar.mjs` em `public/sprites/menu/neblina/`. Ele: *"o movimento ficou fluido e natural"*,
>   *"a densidade do pico ficou exatamente como imaginei"*. Lições no `CENARIO-VIVO` e na memória.
> - **O trovão do raio visível** chega 0,9–1,15 s depois do clarão (`TROVAO.perto.atraso`): o raio está longe.
> - **O Leviatã do menu** (ele: *"cai pequenos degraus [...] faça uma rota retilínea e mais devagar ainda"*, e sem voltar
>   ao início): uma travessia só, numa reta, em 240 s; desenhado SEM o arredondamento da câmera (o canto do quadro
>   caía em px de tela — CENARIO-VIVO §9); medido com `scripts/_menu/_leviata-trilho.mjs`: o maior salto vertical de 1 px
>   para 0,07 px.
>
> 📍 **18/11 — A FOLHA 8 (O AMBIENTE E OS SONS DE CADA FASE), A ESCALA, OS MOTORES E A TRILHA DELE NO JOGO.** (a §10.10
> da spec do som)
> - **A folha 8** (15-ambiente, 15b-ambiente-novos): um FUNDO por lugar (o menu da noite e o amanhecer, o hangar, a F1
>   fora e a caverna, a F2, a F3 nebulosa e casco, a F4 interior e a câmara de água) e os EFEITOS presos ao que a tela
>   mostra — os trovões nos relâmpagos do menu, a invasão da F1 (três sobrevoos próprios das invasoras, a artilharia, o
>   flak, as explosões ao longe), a aranha da caverna, os rangidos, o cascalho, o laser e os martelos da F2, a enguia e o
>   rabo da F3, o vapor, as faíscas e a batalha do casco, o coração, a fornalha, a água e os golfinhos da F4
>   (`src/som/AmbienteDaFase.ts`, `regrasAmbiente.ts`, `somDaInvasao.ts`). A acústica da caverna e da água ligada.
> - **A PROFUNDIDADE** (`src/som/distancia.ts`: quatro planos; longe = mais baixo, escuro, com cauda, estreito e DEPOIS
>   da luz) e **A ESCALA** sem música (`scripts/_som/_calibrar-escala.mjs`, ancorada no que ele aprovou; os tiros −6 dB).
> - **O motor de cada nave** (folha 16-motores: a X-AELO C, a TERMINUS C, a Manta D) e **os arquivos dele** (a
>   tempestade de 6min16 do menu, a chuva do hangar, a tensão da F2/F3, o raio).
> - **A trilha dele** (`C:\Users\Henrique\Music\Trilha sonora Alienworld`: o menu e F1–F4) substituiu a de teste, em
>   streaming (`public/audio/trilha/`, `src/systems/Music.ts`). Sem faixa de chefão: a luta segue na da fase.
>
> 📍 **17/11 (2) — AS FOLHAS 6 (A INTERFACE) E 7 (AS CUTSCENES) NO JOGO; COMMITADO E EMPURRADO.** (as regras na §10.9 da
> spec do som; o registro no fim de `plans/2026-11-17-som-chefes-START.md`)
> - **A folha 6, a interface** (26 sons, 74 versões; grupo `interface`; Kenney A / PixelLab B / o TOQUE RETRÔ C
> sintetizado — ele escolheu a C em quase todos os estados): a navegação única de todas as listas (o menu, a pausa, as
> configurações, o Arquivo, o hangar), a PAUSA por uma regra pura (`src/pausa/somDaPausa.ts`), o remapear (esperando,
> aceita, a TROCA anunciada, recusada), o COMEÇAR próprio, a mesa de cartas (a mesa, mover, escolher + a RARIDADE por
> cima), as estrelas um degrau por estrela + o jingle das três, a vida extra na fase seguinte, a NAVE PERDIDA, a fase
> completa, o resultado do amanhecer (o contador, a medalha, o recorde — `sonsDoResultado`). O alerta dos letreiros: ele
> disse não. **Mudou no motor:** um toque de interface ATRAVESSA a troca de cena (é a tela). Teste `test-som-interface-jogo`.
> - **A folha 7, as cutscenes** (+ a rodada 2 da Manta; grupo `cutscenes`): o piloto automático, a Aurora subindo, o
> pouso (a descida, o toque), a partida, a Doca (o alarme, os cabos, a doca afundando A+B), o Leviatã (o alerta, a queda
> com o motor falhando, a derrapagem, o torpedo = o míssil da nave, a garganta desabando A+B, engolida, a boca selando) e
> a cutscene FINAL inteira (era muda: o rasgo, a descompressão, a ferida A+B, a queda, o sobrevoo, a lava A+B), a acústica
> andando com a câmera. **POR NAVE** (as escolhas dele): a saída da atmosfera, a descida, o toque, a partida e o sobrevoo
> — os FLYBYS DELE na X-AELO e na TERMINUS, a Manta com os próprios (a saída dela guardada: *"ela só aparece na doca"*).
> **A subida da F1 abre a acústica para o espaço.** As naves voam com o próprio motor nas cutscenes 1–3. Teste
> `test-som-cutscenes-jogo`. Os 10 testes do som (291 verificações) e o build verdes.
>
> 📍 **17/11 — A REGULAGEM DOS CHEFÕES, O LIMITADOR E A FOLHA 5c; APROVADO JOGANDO; COMMITADO.** (registro no START
> `plans/2026-11-17-som-chefes-START.md`; as regras na §10.8 da spec do som)
> - **A regulagem** (o pedido dele: *"alguns estão muito abafados"*; depois *"não podem perder o efeito do espaço"*):
>   medido com `scripts/_som/_medir-chefes.mjs` (cada som SOZINHO no lugar dele). As causas: os LAÇOS instalados no
>   nível de motor (o sopro do gás, a enguia sob o casco e o raspar, o motor da Torre — re-nivelados como ação com
>   `_som-renivelar.mjs`); a contenção do vácuo tirando 3–9 dB; volumes de catálogo baixos (a chuva 0,25, o pavio do flak,
>   o tiro da Serpente). A contenção ganhou presença (1,4 kHz +2 dB), volume 0,85 e um `ganhoNoVacuo` POR SOM medido
>   (`NO_VACUO`): cada chefe contido fica ~1,5 dB sob o mesmo som no ar. O espaço é o mesmo (2,2 kHz, a sala fechada).
>   E `Laco.volume()` deixou de perder a contenção no fade. Ele: *"melhorou, consegui escutar os sons que não conseguia"*.
> - **O LIMITADOR DE SEGURANÇA** (`LIMITADOR`, −3 dB, razão 20; o ganho automático do Chrome desfeito): a pilha dos mais
>   altos entrava a +7,7 dB e sai a ~−1; abaixo do limiar, idêntico. `test-som-jogo` cobra os dois.
> - **A análise do guia de áudio dele** (o documento colado em 17/11): o que já seguimos (variação, polifonia, acústica
>   por lugar, barramentos, desacoplamento), onde discordamos (o corte de 850 Hz em tudo, o compressor de −12/8 como
>   limitador, hitstop em ricochete, pan 0,8) e o que falta — o limitador (FEITO), e no passe de mixagem: a cola, o
>   abaixar dinâmico por prioridade, o grave do "chassi" no vácuo; depois: a base de ambiente (folha 8), as explosões em
>   camadas e o tremor ligado ao som. Resumo no START novo.
> - **A FOLHA 5c** (o núcleo da F4, 27 sons + a onda da chuva refeita; grupo `chefes-nucleo`; folhas
>   `.../2026-11-17/sons/12-nucleo` e `12b-urro-galope`): o Guardião (os glóbulos, o telégrafo + a trava, a investida, a
>   SERRA — o aviso, o lançar, o giro em laço que cala na cravada, a cravada, um tranco por tentativa —, a casca) e o
>   Predador (os pousos, a garra no teto, a carga, o GOLPE que erra virando o que ACERTA quando a nave é atingida, a
>   lava, a saída e o aviso, o rasgo + o metal, o breu e o PULSO — as duas versões sorteadas —, a morte, o galope D). O
>   URRO na rodada 2: a F na chegada, a E na fase 2, a D na saída, e a D e a E AO FUNDO no caminho até o núcleo (evento
>   de roteiro novo `urro`: 64 s, 88,5 s, 107 s, cada um mais perto). A ONDA DA CHUVA da Serpente (o apito que ele ouviu
>   como fogos) virou a E: um míssil no espaço, sem apito. Teste novo `test-som-nucleo-jogo` (30). Os 8 testes do som e
>   o build verdes. Ele jogou e aprovou.
>
> 📍 **16/11 (6) — AS FOLHAS 3, 4, 5a E 5b NO JOGO; COMMITADO E EMPURRADO.** Uma sessão longa (registro inteiro no START
> `plans/2026-11-16-som-folha3-START.md`, a ordem em que aconteceu; a §10.7 da spec do som tem as regras novas):
> - **Os originais em FLAC** (`scripts/_som/_original.mjs`, 31 → 16 MB, provados amostra a amostra).
> - **A folha 3** (os inimigos e os perigos, 20 sons, grupo `inimigos`) · **o RICOCHETE É DA NAVE** (a ideia dele:
>   `GameScene.ricochetear`, `nave.<nave>.ricochete*` sorteados; a TERMINUS e a X-AELO com os arquivos DELE, grupo
>   `dele`; a Manta com o PixelLab) · **a folha 4** (os 5 elites, 28 sons, grupo `elites`) · **a 5a** (a Torre e a
>   Capitânia, 13, `chefes-maquinas`) · **a 5b** (a Serpente e a enguia, 32, `chefes-serpente`: as habilidades pela
>   fachada `som?`; a enguia pelo worker, `vivos` + `raspa`).
> - **Os chefões no vácuo, contidos** (`CHEFE_NO_VACUO`: passa-baixa 2,2 kHz, 70 %, uma sala fechada curta) e o **bum
>   oco da Aurora** (`momento.aurora.fim`, grupo `momentos`).
> - **A aba dele estava velha** (não ouvia nada do novo): Ctrl+Shift+R resolveu — `__som.diagnostico().carregados` diz.
> - Testes novos em jogo: `test-som-inimigos-jogo` (24), `test-som-elites-jogo` (20), `test-som-chefes-jogo` (29).
>
> 📍 **16/11 (5) — OS DOCS PARA A PRÓXIMA SESSÃO.** O START da folha 3 (`plans/2026-11-16-som-folha3-START.md`); a
> spec do som ganhou a §10 "O que mudou na execução" (o lastro, a troca de cena e a ponte, o enxame, a TERMINUS
> rotativa, os campos novos do catálogo, as lições). Nada de código mudou depois de `241608d`.
>
> 📍 **16/11 (4) — A TERMINUS ROTATIVA NO JOGO; O SOM DA NAVE E DAS EXPLOSÕES FECHADO; COMMITADO E EMPURRADO.** A escolha
> dele na folha 7: *"f1 — segurado pico e toque pico; f2 — segurado e toque. Assim fechamos"*. E *"a forma do A1 depois de
> soltar o gatilho é proporcional à quantidade de tiro dado. Mas impor um limite"*.
> - **No jogo:** `WeaponSystem.somRotativo` (a TERMINUS, posto pela `GameScene`): apertar = o arranque do M2 + o laço
>   entrando em 220 ms; soltar = o laço para, a parada, e 80 ms depois a CHEGADA do A1 — o PICO na atmosfera, a rajada
>   pelo casco no espaço (`Som.lugarAgora`) —, do tamanho dos disparos da rajada até 12 (`chegadaDaRajada`: força 0,4→1 e
>   0,45→1 do comprimento, `Som.tocar({ fracao })`); a pausa e a morte calam sem chegada. No vácuo o M2 a 1,8 kHz
>   (`passaBaixaNoVacuo`, campo novo do `DefSom`). `nave.terminus.tiro` saiu do catálogo. Partes em
>   `public/sfx/terminus-rotativa/` (`assets/raw/sons/terminus-rotativa/`).
> - **Testes:** `test-som` (a chegada cresce e trava no teto) e `test-som-nave-jogo` (arranque + laço segurando, parada +
>   chegada ao soltar, o toque contando menos que a rajada); os 41 testes e o build verdes.
> - **O próximo:** a folha 3 do roadmap do som (os inimigos comuns e os perigos) ou o PASSE DE MIXAGEM proposto em 16/11
>   (a cola, o espaço comum, o abaixar dinâmico) — perguntar a ordem.
>
> 📍 **16/11 (3) — A COMPOSIÇÃO M2 + A1 (a ideia dele; folha 7, o teste).** *"O A-10 é característico porque o projétil
> viaja tão rápido que se ouve o barulho dos tiros em fragmentos, o ruído alto do final é o som chegando [...] mesclar o
> M2 e o A1 [...] o A1 entraria no meio do M2, para significar que o som está chegando depois"*; e *"o A1 pode ser até
> mais curto"*. `scripts/_som/_compor-terminus.mjs` (`CHEGADA`): o M2 na hora do gatilho (sem atraso de comando), o A1
> 0,35 s depois como rajada de chegada de até 0,6 s; na F1 os dois; no espaço o M2 abafado (900 Hz) e o A1 sem chegar
> OU só pelo casco (< 140 Hz) — as duas para ele comparar. Folha `.../2026-11-16/sons/7-composicao/folha.html`.
> - **RODADA 2 — o A1 SÓ AO SOLTAR** (ele: *"o A1 entra muito cedo, ele precisa aparecer no limiar do término do tiro.
>   mas isso só acontece se o player soltar o gatilho, se ele continuar com o dedo colado, continua apenas o efeito do
>   tiro normal"*; os toques eram o exemplo certo): segurando = só o M2; ao soltar, o A1 chega 0,08 s depois
>   (`CHEGADA.aposSoltarS`), nas duas formas (rajada + parada / pico); no espaço *"menos abafado, mas ainda com o
>   abafo"*: o M2 a 1,8 kHz, o A1 pelo casco abaixo de 300 Hz. Medido: segurando 12 disparos/s (o M2), depois de soltar o
>   zumbido de 8 ms (o A1). A folha 7 foi refeita com as 8 versões.
> - **+ a VERSÃO DO PICO** (ele: *"a rajada que chega depois, mas o som dela tem um pico e depois o fade acontece até
>   sumir — na vida real não é assim, mas talvez aqui fique melhor"*): o A1 sobe em 50 ms até o pico e some em 0,85 s
>   (`PICO`), nas mesmas situações (F1 segurado/toque, F2 pelo casco segurado/toque); as anteriores ficam na folha.
>
> 📍 **16/11 (2) — A TERMINUS COMO ARMA ROTATIVA: folha 6 (espera a escolha).** Ele mandou a referência
> (`C:/Users/Henrique/Music/myinstants.mp3`, o A-10 — só MEDIDA, nada dela entra no jogo: licença desconhecida) e pediu 6
> candidatos, 3 do A-10, *"pense numa minigun rodando"*. A medida: o zumbido de 8 ms (~125 disparos/s) e a energia abaixo
> de 600 Hz. O tiro vira ARRANQUE (canos acelerando + o assobio do motor) → LAÇO enquanto segura → PARADA ao soltar
> (`scripts/_som/_sintetizar-minigun.mjs`, partes em `assets/raw/sons/minigun/`). Folha 6:
> `.../2026-11-16/sons/6-minigun/folha.html` — A1 sintetizado da medida, A2 = o tiro F dele repetido a 125/s (o perfil
> mais próximo da referência), A3 laço do PixelLab (mais ronco que zumbido), M1 minigun leve, M2 rotativa lenta (o tiro I
> a 12/s), M3 rotativa de energia. Instalar = um modo novo no `WeaponSystem` (o tiro da nave como laço com arranque e
> parada, os números da arma iguais). A folha 5 (tiros únicos) segue valendo se ele preferir um deles.
>
> 📍 **16/11 — ELE JOGOU NO SANDBOX** (*"com muitos inimigos e sons ficaram realmente muito bons"*). Três pontos:
> - **O estrondo da F1 começa NA TELA PRETA** (*"quando chegar na fase, já estar acabando"*): o hangar o dispara quando o
>   véu começa a fechar (`TEMPO.veuFecha`) e baixa a música; ele ATRAVESSA a troca de cena — `ponte: true` no catálogo,
>   A ÚNICA EXCEÇÃO à regra de 15/11; a F1 não o toca de novo (`Som.tocando`), só espera o rabo (música volta em 1,2 s,
>   motor em 1,1 s). Por outros caminhos (o retry, as teclas de dev) a F1 o toca inteiro, como antes. `test-som-nave-jogo`
>   cobra o caminho do hangar (no véu, ainda soando na fase, um só).
> - **Mais uma leva para a TERMINUS:** folha 5 `.../2026-11-16/sons/5-terminus/folha.html` — G (o canhão do A-10, uma
>   rajada curta por disparo), I, J, K + a F do jogo para comparar (a H saiu muda e foi trocada pela K).
> - **"Sem trilha, os barulhos ainda estão isolados"** — ele: *"precisamos pensar o que estúdios fazem para trazer o
>   conjunto sonoro, mais imersão. Provavelmente até o número 8 isso vai melhorar"*. A proposta (a decidir com ele): um
>   PASSE DE MIXAGEM antes da folha 3 (compressão de cola no barramento do mundo, um espaço comum para todos, o abaixar
>   dinâmico nos eventos grandes) — ver a conversa de 16/11.
>
> 📍 **15/11 (9) — AS FOLHAS 1 E 2 FECHADAS, TUDO NO JOGO (espera ele jogar; nada commitado).** A rodada 3 escolhida
> (`assets/raw/sons/rodada3/_escolhas.txt`: o acerto G e a explosão G do drone, o metal pequeno G, o choque F, o arco F),
> instalada em `public/sfx/rodada3/` — nenhum som da nave e das explosões espera mais folha. `public/sfx` = 2,1 MB. Todos
> os testes e o build verdes. **O próximo:** ele joga (o retorno geral prometido) → a folha 3 do roadmap do som (os
> inimigos comuns e os perigos: o tiro de cada inimigo, as minas, os asteroides, as portas da F4).
>
> 📍 **15/11 (8) — A RODADA 3, NAS DIREÇÕES DELE (espera a escolha; nada commitado).** A 2b (o metal pequeno, o choque,
> o arco) e a 3b (o drone) voltaram INTEIRAS, sem nota. Em vez de uma 3ª rodada às cegas, a pergunta da direção (as
> rodadas iam todas para o "macio"): **o drone = matéria quebrando** (a casca rachando, seca, sem fogo e sem eco), **o
> metal pequeno = explosão curta e seca** (corpo grave, quase sem cauda), **o choque e o arco = estalo elétrico físico**
> (a faísca, sem zumbido; C3 sintetizada em `_sintetizar-estalo.mjs`, ~30 ms como uma faísca de verdade). Folha 4:
> `.../sons/4-rodada3/folha.html` (5 sons, 15 versões; origens em `assets/raw/sons/rodada3/`).
>
> 📍 **15/11 (7) — O SOM NÃO ATRAVESSA A TROCA DE CENA; os ajustes escolhidos (nada commitado).** O defeito dele: *"o som
> da explosão maior perde o efeito do espaço e entra na F2, esse tipo de coisa não pode acontecer em nenhuma troca de
> fase. O som da cutscene não avança para a fase posterior"*. Conserto: `Som.trocarDeCena(lugar)` — a 1ª linha do
> `create` das 7 cenas (Menu, Hangar, Game, as 4 Interludes): toda voz ainda soando sai em 250 ms, o LASTRO é drenado, e
> só então o lugar novo (a trilha não, ela é dele). `test-som-nave-jogo` cobra: o fechamento da Aurora tocando na troca,
> nada dele na F2 400 ms depois.
> - **Instalados** (`public/sfx/ajustes/`): o tiro F da TERMINUS (o balístico), a explosão A do drone (*"utilize a A para
>   testarmos"* — no catálogo a 0,9: é uma tomada baixa, RMS −25 dB) e o LASTRO A (a metalGrande C dele esticada).
> - **Folha 3b** (`.../sons/3b-drone/folha.html`): o ACERTO do drone refeito (D, E do PixelLab e C2 = um "tup" grave
>   sintetizado, `_sintetizar-tup.mjs`; "sem som" também é resposta) e duas explosões novas (D, E) com a A0 = a do jogo.
> - **Pendentes dele:** a folha 2b (o metal pequeno, o choque, o arco) e a 3b (o drone).
>
> 📍 **15/11 (6) — OS AJUSTES DEPOIS DE ELE JOGAR, E A COMPOSIÇÃO (nada commitado).** Ele: *"se os sons ficam isolados,
> fica estranho e desconfortável de ouvir"*. Feito:
> - **O LASTRO** (`mixagem.ts` + `Som.alimentarLastro`): um ronco grave em laço que cada explosão ENCHE (`lastro` no
>   catálogo, ×`forca`) e que esvazia com τ = 1,4 s — a cadeia rola por cima dele; uma explosão solta mal o levanta.
>   O som dele espera a escolha (folha de ajustes: A = a metalGrande C dele esticada 4× e só o grave; B = gerada).
> - **No vácuo** cada explosão sai a 60% (`forcaNoLugar`, perfil cabine); o lastro carrega a cadeia.
> - **A cadeia da Aurora (cutscene 1) COMPOSTA na cena:** os 14 estouros sem som próprio e, no lugar, a sequência de
>   `explosao.metalGrande` (a C dele) baixa, três sobrepostas, as grandes um pouco mais fortes; o fechamento grande no
>   fim (era o `chefeFim` cortando a si mesmo a cada 4 estouros). Não há implosão na cena desde 09/11.
> - **A F1 abre com o estrondo SOZINHO:** no 1º instante; a música do hangar abaixa sob ele (0,3) e volta em 1,8 s; o
>   motor entra aos 2 s, subindo em 1,5 s (`ESTRONDO` na `GameScene`).
> - **Os motores:** 0,35 → 0,17 e passa-baixa de 1,1 kHz nas três naves (`passaBaixa`, um campo novo do `DefSom`).
> - **O DRONE (o enxame, 25 ondas desde a F1) com categoria própria** (`DO_ENXAME` em `somDaExplosao.ts`): `acerto.drone`
>   e `explosao.drone`; a morte dele toca o próprio som e cala os estouros em pixel (`mudo` no `Destrocos.morrer`).
> - **O dash A2 e o casco A2** já estavam instalados. O tiro da TERMINUS foi para refazer (balístico, confortável).
> - **Folha de ajustes:** `.../sons/3-ajustes/folha.html` (o tiro C/E/F, o acerto e a explosão do drone, o lastro A/B).
>   Mais uma geração muda descartada (−43,7 dB): o piso do `_folha-montar` subiu para −30 dB.
> - Testes: `test-som` (o lastro, o vácuo, os motores, o enxame), `test-som-jogo` (o lastro liga com a cadeia e
>   desliga sozinho), `test-som-nave-jogo` (a abertura da F1 em ordem, a cadeia da Aurora composta); tudo verde + build.
>
> 📍 **15/11 (5) — A FOLHA 2 ESCOLHIDA: 15 NO JOGO, 3 NA FOLHA 2b (espera ele; nada commitado).** Escolhas em
> `assets/raw/sons/explosoes/_escolhas.txt`. Voltaram: o METAL pequeno (*"mais curta, no final tem uma fala ou voz"* →
> a A cortada em 0,55 s) e o CHOQUE e o ARCO (*"precisa ser algo gostoso de ouvir, está muito ruidoso e em sequência é uma
> tortura"* → PixelLab com prompts limpos + a limpeza do casco, e um ZING SINTETIZADO sem ruído, `_sintetizar-zing.mjs`;
> medido, o sintetizado é o mais limpo). Folha 2b: `.../sons/2b-refazer/folha.html`. Uma geração do PixelLab saiu MUDA
> (−72 dB): o `_folha-montar` agora descarta sozinho o que não passa de −45 dB.
> - **Onde soa:** `Fx.explosao` (TODA explosão do jogo; `somDaExplosao.ts` — o metal se divide pelo tamanho, ≥ 2 = metal
>   grande; `som = false` na chuva silenciosa da cena final, nas lascas de cada tiro e nas cartas, que tocam o seu);
>   `Fx.choque` (a luz; a Sobrecarga passa o seu); `Fx.abaloGrande` (o fim do chefão da F1, com a arte da queda);
>   `ExplosaoDoJogador.explodir` (carta / combustão); `CartasEmJogo.incendiar` (só quando PEGA fogo); `Eletrico`
>   (choque / arco, mudos até a 2b); os acertos em `bulletHitEnemy`, no chefão (`materialDoChefe`) e nas peças.
> - Testes: `test-som` (as regras da folha 2) e `test-som-nave-jogo` (o acerto em jogo, o Fx por tipo e tamanho, a chuva
>   muda) passando, com os do M e o build.
>
> 📍 **15/11 (4) — A FOLHA 2 (AS EXPLOSÕES) MONTADA, espera a escolha dele** (ele pediu para seguir antes do retorno da
> folha 1: *"depois eu dou meu feedback geral"*).
> `http://localhost:5173/docs/superpowers/folhas/2026-11-15/sons/2-explosoes/folha.html` — 18 sons, 43 versões (33
> PixelLab, 10 Kenney CC0), 0,7 MB, ~45 gerações: as 9 explosões do bloco I pelo material + o METAL GRANDE (cargueiro,
> canhoneira, elites de metal), os 5 efeitos das cartas (incendiar, combustão, choque, arco, sobrecarga) e o ACERTO do
> tiro em metal/carne/rocha. Origens em `assets/raw/sons/explosoes/_origem.json`. Na instalação, o gancho é o `Fx`
> (`explode` / `explodeBig` / `explosao` recebem o tipo) — um lugar só para todas; a batalha ao fundo da F3 usa o mesmo
> arquivo com `plano: 'fundo'`.
>
> 📍 **15/11 (3) — A FOLHA 1 (A NAVE) ESCOLHIDA E NO JOGO (espera ele jogar; nada commitado).** As escolhas dele em
> `assets/raw/sons/nave/_escolhas.txt`; dois ajustes pedidos viraram versões **A2** na folha (para comparar com a A): o
> DASH *"mais rápida e curta"* (1,6× sem mudar o tom, 0,32 s — o avanço dura 150 ms) e o CASCO QUEBRANDO *"menos ruído"*
> (redução de ruído + corte em 5,5 kHz: o chiado acima de 6 kHz caiu 11 dB). Instalado por
> `scripts/_som/_som-instalar.mjs` em `public/sfx/nave/` (26 sons, 1,2 MB) com as 26 linhas do `docs/SONS.md`; o
> catálogo (`catalogoSons.ts`, `FOLHA_1_NAVE`) tem os volumes de PARTIDA, para ele acertar jogando.
> - **Onde cada som entra:** o tiro em `WeaponSystem.update` (um por disparo, `somDoTiro` posto pela `GameScene` conforme
>   a nave — `src/som/somDaNave.ts`); o motor em laço na `GameScene` (para com a morte e com a cena); o golpe + a vida
>   em `damageShip` (o golpe que mata só tem a morte, em `gameOver`); a bomba em `useBomb`; o casco em
>   `CartasEmJogo` (absorver + quebrar no golpe, voltar na recarga e ao ganhar a carta); o míssil em `Lancadores` (o bip
>   de travar ao soltar, o foguete na ignição); o flare em `soltarFlare`; o drone em `DroneAuxiliar`; o dash em
>   `Dash.comecar`; o impulso em `FlapController`; o estrondo 600 ms depois da F1 abrir (`MOMENTO_ESTRONDO_MS`).
> - **Teste novo:** `test-som-nave-jogo.mjs` (os 26 carregados; cada nave com o SEU tiro e UM motor; golpe, bomba,
>   morte, o motor morrendo junto; o estrondo e o impulso na F1, na atmosfera). Todos os testes e o build passando.
> - **O próximo:** ele joga e diz os volumes/tempos → a folha 2 (as explosões).
>
> 📍 **15/11 (2) — O SOM ENTROU NO ROADMAP, ANTES DO F (decisão dele; nada commitado).** *"Vamos aproveitar que maioria
> está definida para introduzir som [...] A trilha sonora eu mesmo vou entregar, os efeitos ficam por sua conta."*
> Spec `specs/2026-11-15-bloco-som-design.md` (as 10 decisões dele, uma pergunta por vez), plano
> `plans/2026-11-15-bloco-som-fundacao.md`.
> - **As decisões:** cinematográfico/pesado predomina (a trilha dele é orquestra + metal, dark sci-fi), toques retrô só
>   onde ajudam a ler; quem joga sem trilha ainda tem atmosfera (o AMBIENTE entra no bloco, do lado dos efeitos);
>   GERAL · MÚSICA · EFEITOS sem controle novo, com o ajuste automático invisível (ambiente e motor baixos sob a trilha,
>   cheios sem ela); FOLHA DE SONS PARA TUDO antes de entrar no jogo; as 3 naves com tiro, motor e morte próprios;
>   sons exclusivos (o estrondo sônico na abertura da F1; os trovões presos aos relâmpagos do menu da noite); a
>   acústica pelo lugar (atmosfera abafada; espaço = cabine seca; e a DISTÂNCIA decide: o fundo no vácuo é só um grave
>   surdo).
> - **A fundação no jogo** (`src/som/`): `Som.ts` (o tocador único em Web Audio sobre o contexto do Phaser: vozes com
>   teto e prioridade, variação de tom/volume, laços, a pausa abafa, a NAVE PERDIDA cala a ação), `mixagem.ts`,
>   `vozes.ts`, `acustica.ts` (os perfis por lugar; cada cena declara o seu), `catalogoSons.ts` (vazio até as
>   escolhas), `docs/SONS.md` (créditos e licenças). Ligado em `aplicarPreferencias`, `BootScene`, `PausaScene` e no
>   `create` de cada cena. **Nenhum som toca ainda no jogo** (o catálogo está vazio).
> - **A armadilha do dia (Chrome):** `setTargetAtTime` num barramento SEM sinal congela (o Chrome só calcula essa curva
>   enquanto passa som) — o 1º tiro depois da NAVE PERDIDA saía cheio. Tudo virou rampa linear; o teste mede o SINAL
>   (`Som.picoDaAcao`), não o parâmetro.
> - **As ferramentas** (`scripts/_som/`): `_som-tratar.mjs` (ffmpeg: corte, pico −1 dB ou −24 LUFS no motor/ambiente,
>   a emenda do laço, `--max`), `_kenney-baixar.mjs` (os pacotes CC0 em `assets/raw/sons/_kenney/`), `_folha-montar.mjs`
>   (baixa as gerações do PixelLab e trata tudo), `_folha-dados.mjs`, `_folha-sons.mjs` (o HTML), `_folha-conferir.mjs`
>   (a folha no navegador automático). O molde da folha mora em `docs/superpowers/folhas/_sons/` (ouvir no lugar, ×8 com
>   a variação, trilha por baixo, o texto da escolha).
> - **A folha 1 (a nave):** 26 sons, 55 versões (33 PixelLab, 22 Kenney CC0), 0,9 MB; ~60 gerações gastas. As origens e
>   os prompts em `assets/raw/sons/nave/_origem.json`.
> - **Testes:** `test-som.mjs` (puro), `test-som-tratar.mjs`, `test-som-jogo.mjs` (navegador, com o sinal medido); os do
>   M (`test-pausa`, `test-preferencias`, `test-pausa-jogo`, `test-derrota-jogo`, `test-carregamento`,
>   `test-controle-jogo`) e o build passando.
>
> **Guardado para depois (pedidos dele, sem data):** a zona morta ajustável do analógico e um 2º controle (M2); a
> conta do usuário sincronizando as preferências entre navegadores (junto do placar online, etapa 5 — as preferências
> já são um objeto só, `alienworld:preferencias`); os ícones de botão nas outras telas (hoje só nas CONFIGURAÇÕES);
> o controle de Xbox de VERDADE ainda não foi testado (ele só tem o DualSense).
>
> 📍 **15/11 — O BLOCO M FECHOU.** O M3 (*"Boa, ficou ótimo"*) e o M4 (*"Ficou bom assim"*, depois do ajuste da nave
> da barra e do favicon) aprovados, commitados e empurrados em 15/11. **A próxima sessão abre no F** (a F2: a frota de
> batedores e a rocha do minerador); START `plans/2026-11-15-bloco-f-START.md`.
>
> 📍 **15/11 — O M4 IMPLEMENTADO E APROVADO.** Spec
> `specs/2026-11-15-bloco-m4-carregamento-design.md`; folha `folhas/2026-11-15/carregamento/carregamento.html`; para ver
> em movimento: `http://localhost:5173/?carregamento=20` (dev: segura a tela 20 s).
> - **A cena é dele:** a pintura `assets/raw/Hangar no Coração da Tempestade.png` (o hangar ao fundo, tomado pela
>   tempestade, a doca aparente pelas luzes) e a barra na faixa escura de baixo com a silhueta da nave indo da esquerda
>   para a direita. A nave grande do primeiro plano (do risco dele) SAIU: *"fica só a barra de nave"*. A atmosfera:
>   *"pesada"*, clarões atrás das nuvens em vários pontos SEM raio desenhado, fog, volumetria, a luz quente do hangar
>   na neblina.
> - **O formato:** ele propôs SVG; medido, a pintura em SVG de grade dá ~950 KB contra 20 KB do PNG assado em 384×216.
>   PNG para a pintura, SVG para a nave da barra e o favicon.
> - **Como ficou:** a tela mora no `index.html` (de pé antes do código do jogo), tudo o que se mexe é CSS;
>   `scripts/_m/_carregamento-assar.mjs` assa as 13 camadas em `public/carregamento/` (74 KB) e o favicon
>   (`public/favicon.svg` + `.png`, a TERMINUS laranja); `src/carregamento.ts` soma os dois carregadores (`BootScene`,
>   `BootHDScene`) e o `BootScene.create` só inicia o menu depois da saída da nave. "Reduzir clarões" acalma a
>   tempestade. O pontilhado ordenado foi testado e saiu (lia como tela de mosquiteiro).
> - **O 1º retorno dele (15/11):** o favicon com o fundo TRANSPARENTE, só a nave; a nave da barra *"muito grande e
>   grosseira, pensei em algo mais delicado, mais silhueta e menor"*, e a X-fighter no lugar (*"uma das naves mais
>   antigas"*). Feito: a X-AELO pela metade (22×13), num tom só, fogo de 2 px. Espera ele ver.
> - **Testes:** `test-carregamento.mjs` (a regra da barra + o navegador: segurada, na velocidade real, sem a camada HD,
>   com "reduzir clarões"); `test-derrota-jogo`, `test-pausa-jogo` (fase, menu, hangar) e o build seguem passando.
> - **O M3 foi APROVADO por ele em 15/11** (*"Boa, ficou ótimo"*), ainda sem commit. **Com o M4 aprovado, o bloco M
>   fecha e o próximo é o F** (a F2: a frota de batedores e a rocha do minerador).
>
> 📍 **15/11 — O M3 IMPLEMENTADO E APROVADO (nada commitado).** Spec
> `specs/2026-11-15-bloco-m3-nave-perdida-design.md`; folha `folhas/2026-11-15/nave-perdida/nave-perdida.html`.
> - **As decisões dele (uma pergunta por vez):** a NAVE PERDIDA é um placar sóbrio e rápido de "tente de novo"; o fundo
>   é o último quadro da fase, parado e escurecido como na pausa; a janela é pequena, os pontos já parados (sem
>   contagem); três linhas como na pausa (TENTAR DE NOVO · CONFIGURAÇÕES · SAIR PARA O MENU, o cursor na primeira); a
>   "FASE COMPLETA" fica como está — *"na build final tudo isso vai sumir"* (o treino são as teclas `B`/`C`/`N`/`K` do
>   menu, todas em `import.meta.env.DEV`). Os 2–3 conceitos do START foram dispensados: *"Pode escrever e implementar, é
>   algo mais simples. Eu analiso quando terminar tudo"*.
> - **Conferido no código:** as quatro fases declaram cutscene, então na campanha a única tela da `GameOverScene` que o
>   jogador via era a NAVE PERDIDA; a saída direta do `victory()` não é alcançada por fase nenhuma.
> - **Como ficou:** a janela é um TIPO NOVO DA PAUSA (`'derrota'`), não uma cena à parte — a `PausaScene` já tinha a
>   moldura, as linhas, as configurações, o controle e as dicas. `numerosPausa.ts` (as linhas, `rotuloDaAcao`,
>   `DERROTA`, `layoutDerrota`, e no `passo`: sem confirmação, `ESC` na lista = sair), `abrirPausa.ts` (os dados em
>   `OpcoesPausa.derrota`; `abrirPausa` devolve se abriu e aceita a `guarda` de 350 ms sem entrada),
>   `PausaScene.ts#desenharDerrota`, `painelResultado.ts` (a `texturaMedalha` só ganhou o `export`),
>   `GameScene.ts#gameOver` (grava o recorde e abre a janela no fim da morte; se uma pausa já estiver aberta, cai na tela
>   antiga). A `GameOverScene` não foi tocada. A música fica abafada, sem trocar de faixa. A janela tem 172 px (o
>   subtítulo na fonte de reserva, sem a camada HD, mede 148).
> - **Testes:** `test-pausa.mjs` (as regras da derrota) e `test-derrota-jogo.mjs` (27 conferências no navegador: a
>   janela, o tiro segurado, as configurações, sair, o controle simulado); `test-pausa-jogo` e `test-controle-jogo`
>   seguem passando (o `igual` oscilou uma vez pelo desalinhamento de carregamento já anotado, e passou repetido);
>   build ok. As fotos: `scripts/_m/_derrota-fotos.mjs` e `_derrota-folha.mjs`.
> - **O próximo, depois do retorno dele: M4, o carregamento e o favicon.**
>
> 📍 **14/11 — O ROADMAP MUDOU E O BLOCO J ABRIU ENXUTO (espera ele; nada commitado).** À pergunta 1 do START ele
> devolveu outra: *"o que falta para dar cara de jogo lançado [...] ao aspecto de polimento de um jogo terminado?"*. A
> resposta (conferida no código): pouco está no shader; o que denuncia protótipo é a MOLDURA do jogo — não existe pausa
> (o `ESC` na fase volta ao menu e perde a partida), a `GameOverScene` (fase completa / nave perdida) é texto solto, o
> boot não tem tela de carregamento nem a aba um favicon. Decisão dele: *"J enxuto e a moldura antes do F, mas agora é
> para ser bem enxuto mesmo"*.
> - **A ordem nova: J (só a calibragem dos perfis) → M, A MOLDURA DO JOGO (a pausa · a tela de fim de fase e de morte no
>   padrão da tela final · o carregamento e o favicon) → F.** Bloom novo e CRT ficam FORA do J (o CRT, se entrar, é uma
>   opção da 1.55).
> - **O J, a medição:** `scripts/_j/_perfis-fotos.mjs` (uma foto de cada pintura 5 s depois de ela chegar à tela, com a
>   claridade, os pontos de preto e de branco e a saturação) e `_perfis-folha.mjs` → a folha
>   `folhas/2026-11-14/perfis/perfis.html`. As 11 pinturas das 4 fases: 9 ficam numa faixa só (claridade 20–31, preto
>   2–6); saem a F3 Ato 1 (a nebulosa, 36) e a câmara B da F4 (a água, 41,6; preto 11,4) — as duas pela PINTURA e pela
>   água, não pelo perfil (névoa e grão iguais aos das vizinhas). **Nenhum perfil mudou.** Ele viu a folha: *"Boa, vamos
>   seguir então"* → **O J FECHOU sem tocar em shader.**
> - **O BLOCO M ABRIU e cresceu (decisões dele, uma pergunta por vez):** as CONFIGURAÇÕES entram na pausa e no menu
>   (volumes, teclas, tela cheia, reduzir clarões, o menu da noite ou do amanhecer), e ele quer também o remapear de
>   teclado e de controle e o jogo reconhecendo o aparelho ativo. O M absorve as etapas 1.55 e 1.6, em quatro peças:
>   **M1 a pausa + as CONFIGURAÇÕES → M2 os controles (Xbox/PS, o aviso do aparelho ativo, o remapear) → M3 a tela de
>   fim de fase e de morte → M4 o carregamento e o favicon.** Do M1: uma janela sobre o jogo parado no desenho da do
>   placar (PEQUENA na pausa, GRANDE nas configurações), abas ÁUDIO · CONTROLES · VÍDEO · JOGO, a pausa nas fases e nas
>   cutscenes (PULAR A CENA no lugar de REINICIAR), e as preferências num objeto só, com a ponta pronta para o perfil
>   do usuário (*"entrar em qualquer navegador ou mobiles (futuramente) e jogar com suas preferências"*). **Spec do M1:
>   `specs/2026-11-14-bloco-m1-pausa-configuracoes-design.md`; plano `plans/2026-11-14-bloco-m1-pausa-configuracoes.md`.**
> - **O M1 IMPLEMENTADO (14/11; espera ele ver a folha e jogar; nada commitado).** Folha
>   `folhas/2026-11-14/pausa/pausa.html`. No jogo: `src/preferencias.ts` (puro: o objeto versionado
>   `alienworld:preferencias`, espelha `aw.teclas` e, para quem zerou, `alienworld:menu`), `src/aplicarPreferencias.ts`
>   (`prefs()`, `mudarPref`, `forcaDosClaroes()`, `volumeEfeitos()`), `src/pausa/numerosPausa.ts` (puro: as linhas, as
>   abas, a navegação como `passo(estado, tecla)`), `src/pausa/abrirPausa.ts` (`ligarPausa(scene, opts)`, a pausa
>   automática no `blur`), `src/scenes/PausaScene.ts`, `src/ui/janela.ts` (a moldura do placar extraída; a textura da
>   tela final saiu IDÊNTICA: `scripts/_m/_resultado-foto.mjs`), `src/pausa/avancoRapido.ts`. `Music` ganhou `fator`,
>   `atualizarVolume` e `abafar` (a pausa baixa a música a 40%); o `InputReader` relê o mapa no evento `EVENTO_TECLAS`;
>   o menu tem 4 linhas (`lista: [168, 178, 188, 198]`; sem a camada HD o Arquivo sai e CONFIGURAÇÕES fica).
>   - **Duas decisões tomadas na implementação (dizer a ele):** PULAR A CENA = a cutscene corre a 12× (`avancoRapido`)
>     até a MESA de cartas e para lá — pular nunca custa uma carta; depois da escolha, corre até a fase seguinte (cortar
>     a cadeia de timers deixaria a cena pela metade). E no menu principal a cena NÃO é pausada (a pintura segue viva),
>     só o teclado dela cala.
>   - **As armadilhas:** dois jogos Phaser ouvem a mesma tecla (o ESC que fecha a pausa no mundo reabria a mesa na HD
>     um quadro depois): cada abrir/fechar guarda o `timeStamp` do evento e ignora o que é mais velho. Com a mesa
>     aberta numa cutscene, só a MESA abre a pausa (a cutscene roda por baixo e ouviria o mesmo ESC). A irmã HD da
>     pausa sobe ao topo da camada (`bringToTop`), senão a janela ficava atrás das cartas. O `ShipPanel` da Doca perdeu
>     o ESC = menu. A dica do hangar virou `[ESC] PAUSA`.
>   - **Testes:** `test-preferencias.mjs`, `test-pausa.mjs` (regras), `test-pausa-jogo.mjs` (no navegador: fase,
>     config, cutscene, hangar, menu, e `igual` — a mesma F2 com e sem pausa no meio chega ao mesmo estado). Build e os
>     33 testes ok; a `probe-menu` ajustada (4 linhas). ⚠️ O `igual` compara posição a posição só quando duas corridas
>     retas saem iguais entre si (às vezes o carregamento as desalinha; aí compara o relógio e as contagens).
>   - **O retorno dele (14/11):** *"O restante ficou ótimo e funciona bem"*; o defeito: em tela cheia, o 1º ESC saía da
>     tela cheia e só o 2º fechava a janela (o navegador é dono do ESC em tela cheia). Conserto: `src/telaCheia.ts`
>     pede a trava de teclado (`navigator.keyboard.lock(['Escape'])`) enquanto a tela cheia dura — o ESC chega ao jogo,
>     e o navegador só sai da tela cheia com o ESC SEGURADO. Só existe no Chrome, Edge e Opera; no Firefox e no Safari
>     não há o que fazer pela página, e a aba VÍDEO avisa. **Espera ele conferir** (o navegador automático não dá tela
>     cheia).
>   - **FECHADO (14/11):** *"boa, funcionou"* (a tela cheia conferida por ele, no navegador dele). **COMMITADO E
>     EMPURRADO a pedido dele** para `origin/feat/cartas-preview`: `0544f13` (o jogo), `7bf86c4` (a medição do J, os
>     testes, as ferramentas e as folhas) e `49c7bed` (os docs). **O próximo: o M2, os controles, por brainstorming.**
>   - **O M2 IMPLEMENTADO (14/11; espera ele testar com um controle de verdade; nada commitado).** Spec
>     `specs/2026-11-14-bloco-m2-controles-design.md` (decisões dele: perfis MODERNO e ARCADE + o remapear por ação com
>     troca; as dicas seguem o último aparelho usado; movimento e teclas de menu FIXOS; a vibração entra; zona morta e 2º
>     controle depois). Folha `folhas/2026-11-14/controles/controles.html` (fotos com controle SIMULADO).
>     - **No jogo, em `src/entrada/`:** `mapas.ts` (puro: os perfis, a troca, as proibidas, a família, os nomes),
>       `controle.ts` (o leitor único da Gamepad API, lido uma vez por quadro do jogo do MUNDO — `main.ts`, `PRE_STEP` —
>       e ouvido por `aoQuadro`; o aparelho ativo; a vibração), `menu.ts` (`controleNoMenu(scene, acoes)`: cada tela
>       mantém o seu teclado e entrega os MESMOS callbacks), `dicas.ts` (`DICA`, `dicaDaAcao`, `dicaViva`), `aviso.ts` (o
>       "CONTROLE CONECTADO"), `icones.ts` (os ícones). As preferências viraram `v: 2` (`mapaTeclado`, `controle`,
>       `mapaControle`, `vibracao`; um objeto v1 é lido e completado). A aba CONTROLES: `numerosPausa.ts` (o estado
>       `captura`, a coluna, RESTAURAR) e `PausaScene.ts`. `controles.ts#definirMapaTeclado` recebe o mapa do jogador.
>     - **Os ícones (pedido dele: *"pode retirar de acervo público"*):** "Input Prompts Pixel" da Kenney, CC0
>       (`assets/raw/kenney-input-prompts-pixel/` com a licença), assados em `public/sprites/botoes.png` por
>       `scripts/_m/_botoes-assar.mjs`. Os quatro botões de face do PlayStation foram desenhados sobre o botão em branco
>       do pacote (lá eles vêm partidos em dois tiles). **Hoje só a janela das CONFIGURAÇÕES usa os ícones** (o rodapé e
>       a tabela); as outras telas (hangar, mesa, placares, painel da Doca, Arquivo) mostram o NOME do botão em texto.
>     - **Armadilhas:** o leitor é por QUADRO (um toque mais curto que um quadro pode não ser visto; no navegador
>       automático, lento, isso derrubava o teste — os toques simulados agora esperam 2 quadros). Quem nasce num quadro
>       ignora as bordas dele (o START que abriu a pausa não a fecha). A captura de tecla usa o `keydown` genérico, que o
>       Phaser emite DEPOIS do `keydown-X`: as teclas de navegação se calam durante a captura, senão o Q trocava de aba
>       em vez de ser capturado. O Vite não viu duas reescritas inteiras de arquivo (`preferencias.ts`): um `touch`
>       resolveu.
>     - **Testes:** `test-mapas.mjs`, `test-preferencias.mjs` (v2), `test-controle-jogo.mjs` (controle simulado: menu,
>       nave, remapear, queda, PlayStation). Build e os 35 testes ok.
>     - **O RETORNO DELE COM O DUALSENSE (14/11):** *"funcionou muito bem [...] gostei do feeling do controle"*. Quatro
>       pontos, todos tratados (espera ele conferir de novo; nada commitado):
>       1. **O tiro no X também dava o impulso** (*"ele atira e pula"*): o impulso da F1 morava fixo no botão de face de
>          baixo. Agora ele mora no botão do DASH (`input.ts`): o impulso só existe no voo de flap da F1 e o dash só no
>          voo livre (`Dash.tick` pede `livre`), então os dois nunca coincidem. MODERNO: impulso no X/A; ARCADE: no
>          BOLA/B; personalizado: segue o dash. A aba CONTROLES explica na nota.
>       2. **A troca é anunciada** (pedido dele: *"um aviso que diz que a tecla está sendo usada para outra coisa"*): ao
>          capturar uma tecla que já tinha dona, a nota diz quais duas ações trocaram (`PausaScene.avisoDaTroca`). É um
>          aviso DEPOIS da troca, não uma pergunta antes.
>       3. **A vibração não apareceu** no DualSense: causa NÃO achada (no navegador automático, com o controle simulado,
>          a chamada sai certa). Entrou: um pulso de teste ao LIGAR a linha VIBRAÇÃO, a nota "este navegador não oferece
>          vibração para este controle" quando o navegador não a expõe, e a API alternativa do Firefox
>          (`hapticActuators[0].pulse`). **Perguntar a ele: qual navegador, e cabo ou Bluetooth.**
>       4. **Os três símbolos de aparelho** no canto de cima à esquerda (PS · XBOX · TECLADO, apagados/acesos):
>          `src/entrada/indicadores.ts`, no menu principal e na janela da pausa/configurações (não durante a fase: a
>          HUD mora naquele canto). O teclado fica sempre aceso (uma página não consegue detectá-lo).
>     - **O M2 FECHADO (14/11):** *"Gostei do que foi feito [...] Tudo confirmado"*. A vibração: *"o chrome não suporta
>       vibração para controle de ps. mas tudo bem"* (fica como está: funciona onde o navegador a oferece). Os símbolos
>       de aparelho ficam só no menu e na pausa (*"durante o jogo não precisa"*). **COMMITADO E EMPURRADO a pedido dele**
>       (`0959477` o jogo, `7e2ce93` os testes, as ferramentas, a folha e os ícones, `f247c99` os docs).
>       **O próximo: o M3, a tela de fim de fase e de morte no padrão da tela final.**
>     - **NÃO conferido (só ele consegue):** um controle DE VERDADE (Xbox e PlayStation: os botões no lugar, os
>       gatilhos, a vibração, o reconhecimento da família); as telas da mesa de cartas, do Arquivo e do painel da Doca
>       com o controle (ligadas, mas sem teste automático próprio).
>   - **Não conferido (do M1):** a tela cheia no navegador automático (ele conferiu à mão); o volume com som de verdade (sem áudio
>     no navegador automático: só o número gravado e o teto do volume); a pausa durante as lutas de chefão e a
>     cutscene final (a regra é a mesma, não foram filmadas). **O próximo: o olho dele na folha e jogando → o M2.**
>
> 📍 **13/11 (fim) — O BLOCO I FECHOU: COMMITADO E EMPURRADO a pedido dele** para `origin/feat/cartas-preview`, em três
> commits: `7bed58e` (o jogo), `a8cb98b` (as ferramentas, os testes e as folhas, sem os vídeos e os `q/`; as imagens
> grandes das folhas em JPEG — `scripts/_i/_folha-emagrecer.mjs` — porque em PNG o dia pesava 142 MB) e `9ddd87f` (os
> docs, com o START do J, `plans/2026-11-13-bloco-j-START.md`). As etapas 2 e 3 abaixo.
>
> 📍 **13/11 (2) — BLOCO I, ETAPA 3: A TELA FINAL = O MENU DO AMANHECER; A PARTE A INSTALADA (espera ele; nada
> commitado).** A ideia dele: a pintura nova do AMANHECER com o Leviatã caído (`assets/raw/Fortaleza em ruínas sob
> tempestade.png`, a mesma composição do menu) serve à tela final e vira o menu de quem zerou. Decidido: uma tela só
> (título, placar, crédito), em DOIS TEMPOS (o resultado; na tecla, o menu, sem corte); a troca do menu fica para
> sempre, e a escolha entre os dois entra nas OPÇÕES (1.55), só para quem já zerou; é a mesma colônia (o menu é a vista
> realista, as cutscenes a de pixel); o letreiro o mesmo, AVARIADO (uma letra falhando, "letreiro de motel"). Spec
> `specs/2026-11-13-bloco-i-tela-final-amanhecer-design.md`, plano `plans/2026-11-13-tela-final-parte-a.md`, folha
> `folhas/2026-11-13/tela-final/parte-a.html`. No jogo: `src/placar.ts`, `src/menu/qualMenu.ts` (`alienworld:zerou`,
> `alienworld:menu`), `src/menu/resultado.ts`, `src/menu/amanhecer/cenarioAmanhecer.ts`, `letraFalha` + `AVARIA` e
> `RESULTADO` (`numerosMenu.ts`), o `MenuScene` (`init({ resultado })`; dev: `[R]` ensaia, `[T]` troca, `?menu=`), a
> `Interlude4` abre o Menu. Teste `scripts/test-menu-amanhecer.mjs`; build e os 30 testes ok. **O próximo: as
> respostas dele à folha (o layout, a letra) → a PARTE B, a vida da pintura, um efeito por rodada** (fumaça, fogo,
> brasas, a lava quase apagada, os raios de sol, a bruma, a cinza). Não conferido: sem a camada HD, movimento reduzido.
> - **O retorno dele e a RODADA 2 (espera ele):** o letreiro (a letra O) e a pintura *"ficam como estão, está ótimo"*; o
>   crédito à DIREITA, menor, em duas linhas, *"uma fonte [...] mais sofisticada [...] como se fosse uma assinatura"*; o
>   placar *"muito simples, quero um visual baseado em grandes sucessos de snes"*. Folha
>   `folhas/2026-11-13/tela-final/rodada2.html`: 3 placares (A a janela, instalado · B o emblema · C o relatório —
>   `src/menu/painelResultado.ts`, `?res=A|B|C`), a medalha em pixel, os pontos CONTANDO (`pontosMostrados`), o rótulo
>   que vira "NOVO RECORDE"; 3 fontes de assinatura (Cormorant itálica, instalada · Cinzel · IM Fell —
>   `public/fonts/assinatura/`, OFL, `?ass=`).
> - **A PARTE A FECHADA (13/11):** *"placar A, Assinatura cinzel (pode diminuir um pouquinho só o tamanho da fonte)
>   [...] O placar pode ficar mais destacado do 'Leviatã caiu', desça ele mais um pouco"*. Ficaram a JANELA (10 px mais
>   baixa: `RESULTADO.layout.janela`) e a Cinzel 500 (`public/fonts/cinzel-500.woff2` + `OFL-cinzel.txt`; 4,4 e 7 px);
>   saíram os placares B e C, as outras duas fontes e os `?res=`/`?ass=`. Foto e vídeo em
>   `folhas/2026-11-13/tela-final/r3/`. Build e os 30 testes ok. **O próximo: a PARTE B.**
> - **A PARTE B, RODADA 1 (espera ele): a BRUMA e os RAIOS DE SOL.** Folha `folhas/2026-11-13/tela-final/vida1.html`
>   (cada efeito filmado sozinho: `scripts/_menu/_filmar-vida.mjs --vida bruma|raios|0`, o texto escondido). No jogo:
>   `src/menu/amanhecer/numerosAmanhecer.ts` (puro: `BRUMA`, `RAIOS`, `CARCACA`, as máscaras), `vidaAmanhecer.ts`
>   (`montarBruma`, `montarRaios`), o `CenarioAmanhecer` monta os de `?vida=` (sem o parâmetro, todos). Duas MÁSCARAS
>   assadas da pintura (`_camadas-amanhecer.mjs` → `luz.png`, `nevoa.png`): os raios não cobrem silhueta preta; a bruma
>   só anda sobre a névoa PINTADA (cinza, claridade média) e quase não passa na elipse da carcaça. **Lições:** a máscara
>   só de claridade lavava o osso e o fogo (a bruma por cima do herói); e o `sharp` devolve 3 canais de um desfoque de 1
>   canal (a máscara saía com as linhas trocadas — o script agora confere o tamanho).
> - **A PARTE B, RODADA 2 (espera ele): OS OUTROS CINCO + os ajustes.** Ele: os raios *"pode deixar"*; a bruma *"um pouco
>   mais densa, não muito"* (os picos +¼: 0,38 · 0,38 · 0,33 · 0,28); os outros *"pode fazer todos de uma vez e eu vejo
>   na folha um por um"*; a medalha do placar *"alguns pixels"* menor (13×17 → 11×14). Folha
>   `folhas/2026-11-13/tela-final/vida2.html` (cada efeito sozinho + tudo junto). No jogo (`vidaAmanhecer.ts`, os números
>   em `numerosAmanhecer.ts`): a FUMAÇA (6 colunas medidas com régua, baforadas escuras que sobem e se desfazem), o FOGO
>   (um clarão que tremula nos 40 maiores focos), as BRASAS (46, função pura do relógio, 30 da carcaça), a LAVA QUASE
>   APAGADA (a peça `lava-apagada.png` = a carcaça SEM a lava, por difusão dos vizinhos, só dentro da elipse; por cima da
>   pintura em 4 faixas que respiram entre 0,5 e 0,88), a CINZA (70 flocos caindo; a poeira do perfil `menuAmanhecer`
>   foi a zero). `_camadas-amanhecer.mjs` assa também `dados.json` (os 48 focos de fogo e os 19 de lava, `ehFogo`).
>   Build e os 30 testes ok. **O próximo: o ok dele efeito por efeito → fechar a etapa 3 (o START da próxima sessão, e o
>   commit quando ele pedir: as etapas 2 e 3 estão as duas fora do git).** Não conferido: sem a camada HD (k1) e o
>   movimento reduzido.
> - **A rodada 2 APROVADA (*"Boa, agora está ótimo"*) + O VÉU (espera ele):** o último ajuste dele — *"uma tela ou um
>   efeito de fumaça e neblina em todo o cenário, para mostrar que as fumaças e a neblina do amanhecer tornaram o
>   cenário num campo de batalha devastador"*. Feito o efeito `veu` (`VEU` + `montarVeu`): 4 lençóis largos da textura de
>   bruma sobre a tela INTEIRA, na frente de tudo (sem máscara; só a cinza passa na frente), 2 de fumaça escura e 2 de
>   neblina clara, cada um na sua velocidade, respirando em 19–31 s. Folha `folhas/2026-11-13/tela-final/vida3.html`.
>   Build e os 30 testes ok.
> - **O VÉU APROVADO (*"Ficou perfeito"*) — A ETAPA 3 FECHADA NO JOGO; e os dois modos de reserva CONFERIDOS**
>   (`scripts/_menu/_conferir-amanhecer.mjs`, fotos em `folhas/2026-11-13/tela-final/conferencia/`): sem a camada HD
>   (`?semhd`) e com o movimento reduzido, o menu do amanhecer abre com os 8 efeitos, o resultado aparece inteiro e a
>   tecla pousa o menu. **Um defeito achado e consertado:** sem a camada HD, ao REABRIR o menu (a volta do Arquivo, o
>   resultado) o cenário não montava e a tela ficava presa — o `COMPLETE` do `load` com a fila vazia dispara dentro do
>   `create`, e o `isActive()` é falso ali (o defeito já existia no menu da noite). Sem a camada HD o resultado é
>   legível mas mais tosco (o pontilhado encosta no rótulo do recorde, a assinatura fica borrada): é o modo de reserva.
>   **Nada commitado: as etapas 2 e 3 do bloco I esperam o pedido dele.**
>
> 📍 **13/11 — BLOCO I, ETAPA 2: OS CLARÕES NO LUGAR DOS FLASHES, INSTALADOS (espera ele jogar; nada commitado).** As
> respostas: uma forma por FAMÍLIA — impacto e sinal = clarão LOCAL na fonte (o sinal com a cor de sempre), golpe na nave
> = VINHETA (só dele), largada e o que não tem fonte = tela cheia a 28% — e o teto de 3 clarões por segundo (o resto
> atenuado); a opção de menu fica na 1.55 (`CLARAO.forca`). A cutscene final entrou (o clarão da queda vira local, os
> quadros de impacto ficam). Spec `specs/2026-11-13-bloco-i-flashes-design.md`, plano `plans/2026-11-13-bloco-i-flashes.md`,
> folhas `folhas/2026-11-13/flashes/` (`flashes.html` os conceitos aprovados, `instalado.html` o jogo). O módulo:
> `src/systems/clarao/` (`claraoDe(scene)`); nenhum `cameras.main.flash` sobra em `src/` (`scripts/test-claroes.mjs`
> falha se voltar). O detalhe e o que não foi filmado: o START da etapa 2. **O próximo: o ok dele → a etapa 3 (a tela final).**
>
> 📍 **10/11 (fim) — COMMITADO E EMPURRADO a pedido dele** para `origin/feat/cartas-preview`: `97afc59` (o jogo: o
> lança-mísseis refeito, o míssil novo, as chaminés fora, as antigas no backup), `d39047a` (as ferramentas e as folhas,
> sem os vídeos e os `q/`), `1353da1` (os docs) e o commit destes hashes com o START da etapa 2 atualizado.
>
> 📍 **10/11 — O RETORNO DELE:** *"Ok para a enguia escura"* (o H fechou de vez). A F3 com o cenário novo: *"gostei dela
> no geral, só as chaminés e torres de mísseis da parte do casco que eu to achando slopado demais"* → **as chaminés e as
> torres de mísseis do casco da F3 vão ser REFEITAS, JÁ** (*"Podemos fazer essa alteração da F3 agora"*; a etapa 2 do I
> espera). O defeito, nas palavras dele: *"Tudo me diz slop nelas, design, repetição [...] a chaminé [...] tinha a
> intenção de passar a sensação de um casco biomecanicamente vivo, mas não passa isso"*. E a 1ª resposta dos flashes: o
> alcance é o JOGO INTEIRO (os 21; registrada no START da etapa 2).
> - **A rodada 1 (conceitos, espera ele):** folha `folhas/2026-11-10/casco-pecas/casco-pecas.html`. 4 conceitos da torre
>   (craca · berço de costelas · espinho dorsal · feixe de tubos) e 4 do obstáculo (espiráculo · vértebras · cracas ·
>   brânquias), 3 candidatas cada, ampliadas e plantadas no jogo. A receita (`scripts/_casco/_gerar-pecas.mjs`): cada
>   peça descrita INTEIRA como algo que cresce do casco, SEM assunto, o `casco-costela2` de ESTILO com a paleta presa,
>   64×64 → 16 candidatas por 10 gerações, todas em perfil. A triagem `_escolhidas.mjs`; as fotos `_plantar.mjs` (a F3
>   real até 61,2 s, as peças pelo `terrain.spawn` vestidas com a candidata — o src não muda). Só a ARTE troca: vida,
>   pontos, cadência e plantio ficam.
> - **A resposta dele:** *"Sobre a chaminé, vamos descartá-las [...] quero que as chaminés saiam do jogo, fique só os
>   lançadores de mísseis com a variância da T2. Só que eu percebi pela folha que existe uma diferença de cor, quero que
>   você deixe os lança mísseis com a aparência que estão realmente conectados ao casco. Além disso, quero mudar o
>   projétil [...] hoje é um míssil de osso. Mas quero algo mais parecido com míssil, talvez com linhas verdes ou de
>   bronze. Os foguetes precisam sair certo das 4 bocas dos novos assets, com efeito de propulsor e rastro"*; e *"caso
>   queira criar uma base que case com o casco, fique à vontade. Já usamos essa técnica em outras partes do jogo"*.
> - **A rodada 2 (INSTALADA, espera ele):** folha `folhas/2026-11-10/casco-pecas/rodada2.html` (2 vídeos).
>   - **A torre** (`scripts/_casco/_torre-montar.mjs`): a paleta crua das candidatas JÁ era a do casco; o que destoava
>     era o MORRO que cada uma trouxe como chão (corte reto, os tons claros em área grande). Saiu; a base é um domo das
>     escamas do `casco-escama` (afina nas pontas, o pé se desfaz em Bayer), e as costelas, o casulo e os canos ficam
>     pixel por pixel na frente. 3 variantes (`lanca-misseis{,2,3}.png`, 64×56/57). O `PLANTIO.frente` 199 → 196 (a
>     peça é 3 px mais baixa; a coroa mínima segue 10).
>   - **As bocas:** `BOCAS_DA_ARTE` por TEXTURA no `TerrainSystem` (o centro de cada furo, lido com régua); a sonda
>     registra cada tiro e as 12 bocas batem.
>   - **O míssil** (`_missil-assar.mjs`, desenhado em pixel): a folha `missilCasco` (24×9, 4 quadros de chama, escala
>     1, a libré BRONZE instalada; a verde pronta: `--instalar verde`) e o rastro `rastroMissil` (6 quadros de 5×5: a
>     brasa que esfria no vapor do casco, uma vez por partícula — o `rastroFx`, só para o míssil do casco, marca
>     `rastroCasco`). O foguete nasce com o BOCAL na boca. Velocidade, dano e caixa iguais.
>   - **As chaminés:** o `respiradouro` saiu do `PropKind`, do `BootScene` e da `GameScene` (a carência também); a vaga
>     dele no sorteio ficou como `'vago'` (casco liso) para NÃO dobrar os atiradores.
>   - As antigas em `assets/raw/backup-casco-pecas/`. Filmagem: `_torre-filmar.mjs` (`--vel 8` mostra as 4 bocas).
>     Build, os 28 testes e a `probe-f3-visual` ajustada (não rodada inteira). Nada commitado.
> - **A rodada 3 (INSTALADA, espera ele):** a resposta à rodada 2 — BRONZE aprovado, o tom do OSSO aprovado, e a base:
>   *"A base não resolve, na verdade, destacou que não está bem posicionado. O certo será colocar ele quase na borda de
>   baixo da tela, para dar a impressão que ele está colado abaixo da linha da tela de baixo"*; e as três em fila eram
>   só demonstração (a distribuição é a do sorteio de sempre). Feito: `PLANTIO` do casco = pé em 224–228 (ABAIXO da
>   tela; a base some, as costelas e o casulo sobem do rodapé) e o prop de casco na FRENTE da tira `cascoFrente`
>   (`DEPTH_NO_CASCO` −0,1). A peça não quebra mais a crista (aceito com o pedido); as bocas descem ~30 px. Folha
>   `rodada3.html` (o Ato 2 REAL filmado, 83,5–93 s: nesta semente só nascem 2 torres, em 84 e 87 s). Build e os 28
>   testes ok; a `probe-f3-visual` ajustada (faixa do pé, sem o assert da coroa), não rodada inteira. Nada commitado.
> - **FECHADO (10/11):** *"A posição ficou boa"*. COMMITADO E EMPURRADO a pedido dele (o jogo, as ferramentas e as
>   folhas sem os vídeos e os `q/`, os docs). **A aranha e as torres:** ele perguntou se há regra de não nascer torre com
>   a aranha no casco — NÃO há (só o respiro por relógio, 63–72 s), e a aranha NUNCA sai sozinha (estaciona em x≈306,
>   salta entre x 150–300, fica até morrer, inclusive na luta da Serpente). Decisão dele: *"podemos deixar assim"*.
>   **Anotado para o REBALANCEAMENTO:** dar à aranha uma saída (ex.: ir embora aos ~85 s) para ela não sobrar na Serpente.
>   **O próximo: volta a etapa 2 do bloco I, os flashes — a pergunta 2 (a forma); o alcance já é o jogo inteiro.**
>
> 📍 **09/11 (fim) — COMMITADO E EMPURRADO a pedido dele** para `origin/feat/cartas-preview`: a etapa 1 do bloco I em três
> commits (`60bccee` o jogo; `d1f99ba` as ferramentas, o teste e as folhas, sem os vídeos e os `q/`; `c882db1` os docs, com o START da etapa 2,
> `plans/2026-11-09-bloco-i-etapa2-START.md`, que traz o inventário dos 21 flashes e as perguntas).
>
> 📍 **09/11 (7) — BLOCO I, ETAPA 1 APROVADA COM UM AJUSTE NA CUTSCENE 1 (feito).** Ele: *"Boa, eu gostei. só tome
> cuidado com a explosão da cutscene 1, eu quero ela maior, vi que no final do video existem duas implosões. Aquilo pode
> sair, quero a mesma mecanica, explosao grande e a nave saindo para baixo (como estava). Os efeitos e explosoes antigos
> você pode deixar numa pasta backup"*.
> - **A cutscene 1** (`InterludeScene.implosao`): a cadeia maior (`explode` 1,5 → 2, `explodeBig` 0,8 → 1,2) e o final =
>   UMA `explodeBig(…, 1.7, 26, 'chefeFim')` no meio do casco (no lugar das duas `implodeBig`), a Aurora afundando como
>   antes. Folha `jogo.html` (o vídeo `jogo/cutscene1-r2/`).
> - **As antigas no backup:** as 3 folhas para `assets/raw/backup-explosoes/` (com `LEIA.md`); saíram o registro no
>   `BootScene`, as anims antigas e todos os retornos a elas (`Fx`, `Destrocos`, `MorteDaNave`, `ExplosaoDoJogador`); a
>   `probe-fx` foi atualizada (passa). A `implodeBig` segue (a Serpente). Build, os 28 testes e o oráculo da enguia ok.
>   Nada commitado. **O próximo: a etapa 2, os flashes de tela cheia.**
>
> 📍 **09/11 (6) — BLOCO I, ETAPA 1: AS EXPLOSÕES NOVAS NO JOGO INTEIRO (aprovada acima).** Plano
> `plans/2026-11-09-bloco-i-explosoes.md` (Tasks 1–7 feitas); folha `folhas/2026-11-09/explosoes/jogo.html`.
> - **As respostas:** *"eu gostei de todos, portanto vamos usar todos. misturando alguns quando for conveniente"* → a
>   distribuição pelo MATERIAL (spec §4b), *"Boa, pode seguir"*.
> - **O motor:** o pixelfx saiu da enguia para `src/fx/pixelfx/` (o `git mv` foi barrado pelo Windows: cópia + `git rm`);
>   `test-enguia-porte` segue todo `ok`.
> - **As receitas** (`scripts/_i/explosoes/receitas.mjs`, puras): 4 partes (fumaça de bolhas, fogo, plasma, estilhaços) e 9
>   tipos (`perigo` A · `metal` D+fogo · `chefeFim` C sobre A+D · `luz`/`carta` B · `biomec` B→C · `carne` C de matéria +
>   um estouro de matéria sem fogo · `rocha` D em pedra · `implosao` o `implosion`), vácuo × atmosfera (só A, C e D na F1).
> - **Assadas** (`scripts/_i/_explosoes-assar.mjs`): 34 folhas cor + luz em `public/sprites/explosoes/` (4,8 MB, em GRADE
>   ≤ 4096 px — uma linha da grande teria ~11 000 px), 20 fps, até esvaziar; o manifesto GERADO
>   `src/systems/explosoes/folhasExplosao.ts` (`escolheFolha`: só reduz; `explodeBig(e)` = size 2e).
> - **No jogo:** `Fx.explosao(tipo, …)` (a cor + a luz em ADD, o lado alternando sem tocar no sorteio), `Fx.zona`
>   (`GameScene`: atm na F1 até o `breakAtmosphere`), `explode/explodeBig/implodeBig/sheetExplosion` com `tipo`;
>   `tipoDoMaterial` (`src/systems/explosoes/tipoExplosao.ts`) nos pontos de chamada (inimigo, peça, prop, porta,
>   chefões, Destrocos — a carne ganhou a sua —, MorteDaNave, cartas, cutscenes 1–3). As folhas antigas seguem
>   carregadas (retorno e as cartas aprovadas) até o ok dele.
> - **Ferramentas:** `scripts/_i/_explosoes-jogo.mjs` (filma uma fase matando um alvo na tela a cada `--matar` s;
>   `--chefe T` faz `spawnBoss` e `killBoss` — o `skipTo` descarta o evento do chefão), `scripts/_i/_cutscene-filmar.mjs`
>   (escolhe a 1ª carta da mesa pela própria `onEscolha` e esconde a camada HD), teste `scripts/test-explosoes.mjs`
>   (`process.exitCode`, não `exit`: no Windows o `exit` com o sharp aberto aborta no libuv). Build e os 28 testes ok.
>   Nada commitado.
>
> 📍 **09/11 (5) — O BLOCO I ABRIU: TRÊS ETAPAS, A 1ª NOS CONCEITOS (feita acima).** Spec
> `specs/2026-11-09-bloco-i-explosoes-design.md` (aprovada em conversa); folha `folhas/2026-11-09/explosoes/explosoes.html`.
> - **O I agora:** o 10 e o 16 já estavam feitos (17/10); o 15 (drones encavalados) SAIU de vez — ele: *"isso faz parte do
>   estilo do jogo. Eles andam em enxames"*. Sobram o 9, o 11, o 13 e o 14, em 3 etapas: **1 = as explosões** (o 9 e o 14
>   são a MESMA causa: as folhas `explosion*-sheet` usadas por todo estouro, anéis lisos + fumaça de bolinhas, e o `Fx` as
>   amplia até 1,4×), **2 = os flashes de tela cheia** (o 13; ~22 `cameras.main.flash`), **3 = a tela final** (o 11).
> - **A decisão dele:** trocar TODAS as explosões (pequena, média, grande, implosão), no jogo inteiro.
> - **O desenho:** o motor do pixelfx sai da enguia para `src/fx/pixelfx/` (o oráculo da enguia prova o idêntico); as
>   explosões ASSADAS em folhas (cor + luz aditiva) no formato de hoje, no maior tamanho em que aparecem; vácuo × atmosfera
>   pela zona; luz só onde há energia.
> - **Os conceitos** (`scripts/_i/_explosoes-conceitos.mjs`, todos no vácuo): A fogo e fumaça · B plasma · C fumaça densa ·
>   D estilhaços, nos 3 tamanhos ao lado da de hoje + a cadeia da cutscene 1. **Lição (3 tentativas na fumaça):** discos
>   soltos = bolinhas de novo; a massa iluminada por inteiro = pedra; o desfazer pelo Bayer = xadrez. Ficou a massa de
>   BOLHAS, cada uma com a sua tampa clara (a luz do puff que domina o pixel), contorno escuro, erosão + ruído no fim, e
>   desenhada ANTES do fogo. Nada no jogo ainda; nada commitado.
>
> 📍 **09/11 (4) — O BLOCO H, RODADA 3: OS GOLFINHOS FECHADOS, A ENGUIA ESCOLHIDA (espera o ok).** Ele: *"Os golfinhos
> ficaram ótimos, pode fechar assim. A enguia com a opção B, mas quero ela mais escura e passando mais rápido"*. Ficou só
> a B (`ENGUIA` em `src/f3/enguiaCilindro.ts`; A, C e a chave `?silF3=A|B|C` saíram, `=0` segue desligando), a paleta
> inteira ~0,7× (tons, aro e luzes juntos) e afundada para uma noite mais escura ([10,13,26]), a passagem em 2,6 s
> (~240 px/s, era 3,6). Folha: o topo da `silhuetas-r2.html` (vídeo e fotos em `r3/`). Build e os 27 testes ok. **COMMITADO E
> EMPURRADO a pedido dele** para `origin/feat/cartas-preview`: `38c0481` (o jogo), `9623bf9` (ferramentas, teste e folhas,
> sem os vídeos e os `q/`) e os docs.
>
> 📍 **09/11 (3) — O BLOCO H, RODADA 2 FEITA (espera ele).** Folha `folhas/2026-11-09/silhuetas/silhuetas-r2.html`.
> - **A resposta dele à rodada 1:** os golfinhos = *"o B (dois) só que eles vão chegar da extrema direita e cruzar a tela
>   em diagonal até a parte de baixo [...] vão sumir atrás dos assets do cenario, borda etc. mas quero a silhueta deles
>   nadando iguais a um golfinho e mais rápido do que está, faça pequenas bolhas de rastro"*. A enguia da arte reduzida
>   REPROVADA (*"muito engessada e feia, sem movimento"*) → *"crie um cilindro que 'nada' igual uma serpente [...] da borda
>   de baixo até diagonalmente sair no canto superior direito"*; se não servir, *"vamos descartá-la"*.
> - **Os golfinhos** (`src/f4/golfinhosFundo.ts` puro + `camadaGolfinhos.ts`; arte `scripts/_h/_golfinhos-fundo.mjs`): o
>   nado aprovado GIRADO de −75° a 15° (de 5 em 5) antes de reduzir a 15/20 px (`golfinho-fundo.png`, célula 26), o rabo
>   a 14 quadros/s, o caminho uma Bézier (entra alto pela direita, desce pelo claro até a borda de baixo, 3,8 s) com o
>   MERGULHO (onda perpendicular, o nariz na tangente), a dupla fora de fase; bolhas (`bolha-agua.png`: ponto e anel) do
>   rabo que SOBEM e somem em ~1,3 s. ⚠️ A metade direita da câmara B é ESCURA no jogo (23–41): a diagonal reta sumia; a
>   curva + o aro um tom mais claro (96,146,172) os fazem ler (busca do caminho: `scripts/_h/_golfinhos-caminho.mjs`).
> - **A enguia em cilindro** (`src/f3/enguiaCilindro.ts` puro + `camadaEnguia.ts`, redesenhada A CADA QUADRO na passagem):
>   um tubo sombreado em pixel (luz de cima, 5 tons pontilhados no espaço do CORPO, aro frio no topo), cabeça mais grossa
>   com olho ciano e goela laranja, cauda até a barbatana ciano; o nado = a cabeça na diagonal + uma onda lateral que
>   cresce para a cauda e corre para trás pelo corpo (o escorregar 0,72). A/B/C = o tubo liso / com anéis e o fio laranja
>   / maior (280×18). 19–22,6 s (C 22,9). Prévia fora do jogo: `scripts/_h/_enguia-previa.mjs` (`--zoom`, `--video`).
>   Lição: a 1ª prévia acendeu a barriga — a normal do tubo é a FÍSICA, só o lado aceso troca.
> - **Saíram** a enguia da rodada 1 (as folhas `enguia-longe-*`, `src/cenario/`, `_silhuetas-longe.mjs`) e o
>   `golfinho-longe`. Teste novo `scripts/test-h-silhuetas.mjs` (o antigo saiu); build e os 27 testes ok. Nada commitado.
>
> 📍 **09/11 (2) — O BLOCO H ABRIU: AS RESPOSTAS DELE E A RODADA 1 FEITA (substituída pela rodada 2 acima).** Folha
> `folhas/2026-11-09/silhuetas/silhuetas.html`.
> - **As respostas:** a F1 (*"não falta nada"*) e a F2 (*"está bom também"*) ficam como estão. A F3 = a silhueta da
>   ENGUIA no Ato 1, passando rápido; e logo: *"quero ela maior do que a silhueta do leviatã e do golfinho [...] vista e
>   de mais perto"*, *"cruze a tela de forma rápida, então ela pode ter um tamanho bom"*. A F4 = a silhueta do GOLFINHO
>   na câmara torácica (a B).
> - **A arte** (`scripts/_h/_silhuetas-longe.mjs`, a receita da do Leviatã: reduzida do quadro grande em cada largura,
>   aro frio de 1 px): a enguia da F1 aprovada em 150/190/240 px, 12 quadros de uma onda cabeça → cauda (cabeça firme),
>   `enguia-longe-aro` (sombra + as luzes dela: olho/cauda ciano, goela laranja) e `enguia-longe-afundada` (o corpo
>   escurecido para a nuvem, os anéis à mostra); o golfinho do nado aprovado de 10 a 30 px (`golfinho-longe`).
> - **No jogo:** `src/cenario/silhuetaPassante.ts` (puro: a pose, os conceitos A/B/C de cada fase) +
>   `camadaSilhueta.ts` (os sprites); a `GameScene` liga (`?silF3=` / `?silF4=`, `=0` desliga; sem chave, a A) e dá o
>   relógio: na F3 o da fase, só no Ato 1 sem chefão (e o `Parallax` corta fora do céu do Ato 1); na F4 o relógio do
>   DUELO (`relogioDoDuelo`, desde que o golfinho nasce — a fase fica presa em 49,5), com o alpha da água, porque a
>   câmara só tem água com ele vivo. A enguia cruza de 19 a 23 s, da esquerda para a direita (à frente, para onde ela
>   espera), em −88: a −91 a 1ª foto a mostrou apagada atrás da nuvem do meio e das rochas distantes; e aos 22 s os
>   batedores de 24 entravam na mesma faixa, escuros sobre ela. O golfinho em −95, no fundo do túnel de costelas, 7 s e
>   22 s depois de ele nascer, só no claro MEDIDO NO JOGO (x 100–255, y 70–120; a direita da pintura crua parecia clara
>   e no jogo é a faixa de veias, onde o corpo sumia). Teste `scripts/test-silhuetas-passantes.mjs`; sonda `scripts/_h/_filmar.mjs` (`--fase 4 --quadros`).
> - **Nada commitado.**
>
> 📍 **09/11 (fim) — COMMITADO E EMPURRADO a pedido dele** para `origin/feat/cartas-preview`: `6fe3825` (o jogo: `src/f3/`,
> `public/sprites/f3casco/`, o `Parallax`, a `GameScene`, o roteiro, os perfis, o getter do chefão), `d3eaf30` (as
> ferramentas, os testes e as folhas, sem os vídeos e o `cru/`) e os docs (este 🧭, a spec, os planos e o START novo do H,
> `plans/2026-11-09-bloco-h-START.md`). Pendente dele, sem pressa: jogar a F3 inteira com o cenário novo.
>
> 📍 **09/11 — O CENÁRIO DO CASCO E DA ARENA: A RODADA 4 FEITA, INSTALADO.** Plano
> `plans/2026-11-09-cenario-casco-rodada4.md`, folha `folhas/2026-11-08/cenario-casco/instalacao.html`.
> - **A virada:** o preto 500/1500/500 ms (`GameScene.escurecerParaOCasco`); no preto cheio os tiros inimigos somem; a
>   nave sem dano (`semDanoAte`, sem piscar) do escurecer até **1 s depois de clarear** (a sonda achou kamikazes do Ato 1,
>   já na tela antes do preto, acertando 0,03 s depois do clarear); o `STAGE_3` +2 s de t=55 em diante (17 eventos; a
>   Serpente 97, o `ceu` 91). Sonda `scripts/_cenario/_f3-virada-sonda.mjs` (a nave exposta no meio; `--antigo` força o
>   cenário velho): **VIRADA OK** (nada nasce no escuro, nenhum golpe na janela, Serpente em 97,0).
> - **A chave saiu:** quem liga o cenário novo é a `GameScene`, quando `stage.parallax === 'nebulosa'` (só a F3). O
>   `Parallax` nasce com ele DESLIGADO porque a `Interlude3Scene` também monta um `Parallax('nebulosa')` — conferida, sem
>   mudança. Ficaram as chaves de dev `&casco=0` e `&batalha=0`. O Ato 1 comparado com o modo antigo na mesma sorte: igual,
>   menos a pintura parada (a emenda). `npm run build` e todos os `scripts/test-*.mjs` ok.
> - **O desempenho no Chrome (RTX 5070), passo a passo:** as 3 cabeças 0,6/1,5 → 0,8/1,7 ms (mediana/p95); a enguia com o
>   cenário 0,6/1,0 (pior 4,3). **O tranco antigo** num navegador de verdade é de 23–54 ms, não ~1 s; a cópia do casco vivo
>   custa 0,5 ms (não é ela) — ele cai na irrupção dela do rombo (os pedaços explodindo), que é da luta: ficou como estava.
>   (Medir no Chrome desta máquina: a janela fica atrás e o rAF cai a ~1,5/s — avançar o jogo à mão com `loop.sleep` +
>   `game.step`, em blocos de ≤ 1.200 passos por chamada; o resultado não pode conter o `location.search`.)
>
> (O arranque anterior abria na rodada 4: feita acima.)
>
> 📍 **08/11 (noite) — O CENÁRIO DO CASCO E DA ARENA: DESENHADO COM ELE E A RODADA 1 FEITA (espera ele).**
> - **As decisões dele (brainstorming):** a F3 tem de seguir "dentro da nebulosa, na aproximação do Leviatã" depois do
>   casco. A sua pintura do Ato 1 FICA (escurecida) do preto da virada em diante, com nuvens à deriva e a luz da
>   nebulosa; o casco (arte final) ganha pulso nos traços de cobre, vapor, faíscas no rombo e um aro (sem tecido vivo);
>   ao fundo, os restos da frota caindo (clarões sempre, silhuetas só nos momentos calmos); o preto da virada vai a
>   ~2,5 s (500/1500/500) e o Ato 2 anda +2 s (a Serpente 95 → 97), sem dano às cegas; a luta final (3 cabeças + enguia)
>   MAIS LIMPA que o Ato 2. **Só visual: inimigos, aranha, cabeças e enguia não mudam.** O Ato 1 não muda.
> - **A rodada 1 (atrás da chave de dev `?cenario=novo&ceu=1|2|3`):** `scripts/_cenario/_f3-ceu-assar.mjs` assa
>   `public/sprites/f3casco/` (3 céus 384×216 e as nuvens recortadas pelo brilho, emenda cruzada sem espelho);
>   `src/f3/numerosCeuF3.ts` + `ceuDoCasco.ts`; o `Parallax` (`ligarCeuDoCasco` no preto e no treino, `regimeDoCeu`);
>   os perfis `faseF3Casco`/`faseF3Arena` + `MS_DA_TROCA`; o evento `ceu` (t=89). Testes: `scripts/test-f3-ceu.mjs`,
>   `test-atmosfera-perfis.mjs` (11 pinturas), `test-enguia-porte.mjs` (passa). Sonda: `scripts/_cenario/_f3-casco-filmar.mjs`
>   (`--real` a F3 do zero; sem ele, o atalho da Serpente); a da enguia ganhou `--q`.
> - **Correções do START (medidas):** os "blocos azuis" da arena eram os ASTEROIDES distantes (−90, ampliados 0,8–1,7×)
>   e a camada `nebula` (−98), não as `nebula3` (essas já apagam com a nuvem). Com a chave, eles, o planeta e as rochas de
>   primeiro plano (60, ampliadas até 2,6×) apagam no preto — continuam SORTEANDO (parar a emissão mudava os sorteios do
>   casco). O brilho dos destroços só escurece sobre céu transparente: com a pintura opaca, não aparece. ⚠️ CORRIGIDO na
>   rodada 2: o tranco do mundo parando (quadro 376 da sonda da enguia, 0,65–1,1 s, + um de ~0,2 s no 447) NÃO sumiu —
>   naquela filmagem só não apareceu; ele é antigo e fica para a rodada 4. A linha do jogo: +1,1 ms p95 na sonda da
>   rodada 1, +0,5 ms na da rodada 2 (GPU por software) — medir num navegador de verdade na rodada 4. O halo amostrado da pintura dava bege: ficou o laranja da F3.
> - **Achado da sonda:** as peças do casco e as ondas variam entre duas filmagens iguais (a ordem do carregamento), não
>   por causa do céu.
> - **✅ A RODADA 1 FECHADA (a resposta dele à folha `ceu.html`):** *"nivel 2"*, as nuvens *"mais lenta um pouco"*
>   (o vento ×0,7: −1,4 / −3,2 px/s), a luz *"Ficaram com cara"*, as rochas de primeiro plano *"podem ficar fora"*. Só o
>   nível 2 ficou (`f3casco/ceu.png`, `nuvem-longe.png`, `nuvem-perto.png`; a chave `&ceu=` saiu). **O apontamento dele,
>   a emenda de dois fundos no céu (~50 s), era do JOGO:** as duas cópias da pintura da F3 não casam na borda e ela rolava
>   a 1,7 px/s (a emenda em x≈295 aos 50 s; a névoa do Ato 1 escondia). Com a chave, a pintura da F3 fica PARADA (o
>   movimento é das nuvens). E as rochas ampliadas agora saem com a BRUMA (t=49, mesmo fade; o `/ 0,75` protege a afinada
>   de t=21), não só no preto. ⚠️ Sem a chave, a emenda continua no Ato 1 (escondida pela névoa) até a rodada 4.
> - **A RODADA 2 FEITA (espera ele):** uma camada de pixels só do casco (`src/f3/camadaCasco.ts` + a lógica pura
>   `efeitosCasco.ts` + `numerosCascoF3.ts`; 384×116 de y=100, `depth −74,8`, entre as peças −75 e o casco vivo da arena
>   −74,5; redesenho a 30 Hz): o PULSO nos traços de cobre (máscara `ehCobre` medida nas peças: placa 365 px … duto 671;
>   onda para a cabeça, λ 240, 55 px/s, pico [255,228,150] + brilho de 1 px), o ARO violeta na crista, o VAPOR (fio de
>   1 px no bocal → bolsão pontilhado com ruído; os respiros por peça em `RESPIROS`), as FAÍSCAS só na arena no rombo
>   aberto (`serpenteRombo`, o buraco achado na linha crista+4). A arena (o evento `ceu`) = pulso pela metade e vapor raro,
>   em 4 s; o treino entra seco. `&casco=0` desliga (o ANTES da folha). Teste `scripts/test-f3-casco.mjs` (o cobre bate
>   com as peças reais; o vapor nunca desce nem acelera; as faíscas retas; nada de vermelho de aviso nem branco-azulado).
>   **Lições:** a cor do pico tem de ser bem mais clara que o cobre (a 1ª, [255,190,105], não mudava nada); as peças se
>   SOBREPÕEM — sem o mapa de "quem está por cima" o pulso acendia o cobre escondido (anéis sobre chapa lisa); o Bayer
>   puro deixa o gás em tabuleiro de xadrez (o ruído quebra); ler as máscaras na hora dava trancos de ~135 ms a cada
>   peça nova — agora todas são lidas quando a camada nasce (atrás do preto). O custo: +0,5 ms p95 na sonda.
> - **✅ A RODADA 2 FECHADA (a resposta dele):** *"O pulso ficou bom, mas senti que ele vibra o treme muito"* → duas
>   causas medidas e corrigidas: a camada (30 Hz) escorregava 1 px atrás das peças (60 Hz) — agora ela segue a faixa entre
>   dois desenhos; e a onda era medida na tela (cruzava os traços a ~139 px/s com a rolagem) — agora anda 55 px/s sobre o
>   casco; o brilho acompanha a onda (sem o "liga" em 0,25). *"Não quero o aro, pode retirar de tudo"* → saiu.
>   Vapor e faíscas *"bom"*; o vapor *"pode sumir na luta final"* → `VAPOR.arena.porSeg = 0`.
> - **A RODADA 3 FEITA (espera ele):** `src/f3/silhuetasF3.ts` (4 naves + 4 criaturas em mapas de caracteres, 7–14 px;
>   o jogo usa A/A até ele escolher; folha `cru/r3-silhuetas.png` por `scripts/_cenario/_f3-silhuetas-folha.mjs`),
>   `batalhaFundo.ts` (puro: clarões raros sempre; na arena, passagens de ~4,5 s que saem e voltam para a névoa, na faixa
>   alta e nos 2/3 da esquerda, com tiros e uma nave abatida que gira na inércia e explode; nunca duas em < 8 s),
>   `camadaBatalha.ts` (384×128 de y=8, `depth −93`), `pixel.ts` (Bayer, ruído e o `pintor`, comuns ao casco). O chefão
>   ganhou `momentoCalmo` (só leitura: a enguia nos trechos mergulho/mergulho-cauda/volta-escondida/afunda; as cabeças na
>   pausa); a `GameScene` o repassa ao `Parallax`. `&batalha=0` desliga. Teste `scripts/test-f3-batalha.mjs`.
>   **Medido:** as janelas calmas das cabeças duram 2,4 s (9,3 / 16,8 / 35,5 s no atalho), as da enguia ~4 s — por isso a
>   passagem não atravessa a tela (~10 s). **Achado:** a nuvem distante (a pintura espelhada) nascia em x=0 → céu
>   simétrico no instante do preto; agora nasce em 137.
>   ⚠️ **Lição de novo:** editei `src/` com uma filmagem da enguia rodando — a filmagem foi descartada e refeita.
>   **Custo:** +0,2 ms p95; a camada da batalha não sobe para a GPU enquanto vazia. **Nenhum tranco novo:** o antigo
>   (~1 s) às vezes se parte em dois picos (~q340 e ~q380), com ou sem a batalha (medido 3× cada).
> - **✅ A RODADA 3 FECHADA (09/11, a resposta dele):** *"As silhuetas podem ser uma variedade das criadas. Ora passam
>   frotas de uma, outra"* → cada passagem sorteia um par nave/criatura (A–D) e a frota inteira voa esse par
>   (`OPCOES`, o `ESCOLHA` saiu); *"a frequencia pode ser aumentada ligeiramente [...] deixe discretas"* → chance 0,9 e
>   `minEntre` 6 s (4 passagens em 60 s nas cabeças); os clarões *"estão bons"*.
> - **Nada commitado** (ele pede quando quiser).
>
> (O arranque anterior abria nas perguntas do cenário, START `plans/2026-11-09-cenario-luta-serpente-START.md`: feito
> acima.)
>
> 📍 **08/11 (fim) — A ENGUIA APROVADA NO JOGO.** Ele viu a folha, jogou e: *"aprovo da forma que está"*. Ficam como
> estão a taxa 30 (o padrão), a reta final que segue até o posto e mergulha sem os canos, e o Eco final repetido. *"Sobre
> a vida, vai entrar para a parte de rebalanceamento"*: o item 8 do apêndice de `docs/MAPA_TECNICO_BALANCEAMENTO.md` (o
> passo 5 do plano mãe vira isso; o START `plans/2026-11-09-enguia-calibragem-START.md` ficou só como registro).
> **COMMITADO E EMPURRADO a pedido dele** para `origin/feat/cartas-preview`:
> - `c47b916`: o jogo — `src/entities/serpente/enguia/`, as 76 imagens em `public/sprites/enguia/`, o `BossSerpente`,
>   a `GameScene` e o `StageBoss.morteAcabou`;
> - `c415bec`: o oráculo, as sondas e a folha `folhas/2026-11-08/enguia-jogo/`, com as fotos da arena de hoje;
> - os docs.
>
> Os vídeos e o `cru/` ficaram fora. O `npm run build` empacota o worker (`enguia.worker-*.js`, 128 KB).
>
> 📍 **08/11 (noite) — O PASSO 4: A ENGUIA NO JOGO.** Plano `plans/2026-11-08-enguia-instalacao.md` (Tarefas 1–11 feitas;
> a 12 são estes registros). Ele mandou escrever o plano e já implementar.
> - **O porte:** cada arquivo da maquete virou um `.ts` em `src/entities/serpente/enguia/` (mesmo nome, mesma lógica). O
>   oráculo `scripts/test-enguia-porte.mjs` compara módulo a módulo com a maquete, e `scripts/_serpente/_enguia-porte.mjs`
>   roda a luta inteira pelo porte: **o md5 dos 3.300 quadros IGUAL ao da maquete** (`desvia` e `parado`; JSON igual).
> - **A arte** é calculada no carregamento a partir dos PNG aprovados (copiados para `public/sprites/enguia/` por
>   `_enguia-assets.mjs`), pelo mesmo código; o mapa 8× do RotSprite é feito na hora (`ampliado.ts`: 376 MB → nada).
> - **As lonas** (`alvos.ts` `AlvoLonas`): cima (ela, o lábio e o que cai neles, sobre a nave), luz (o aditivo puro
>   do pixelfx sobre o vazio) e baixo (sob a nave). Compostas sobre a foto: ≤ 2 de diferença da maquete.
> - **O desempenho:** o porte idêntico custa 11 ms / 24 ms (p50/p95) por passo; a fumaça da raspada (até 5.400
>   partículas) e o fogo dos canos pesam. **Escolha dele: o worker** (`enguia.worker.ts` + `motor.ts`). No navegador, a
>   linha do jogo fica em 0,5 / 1,0 ms; o worker, 12 / 26 ms por passo, a 30 passos/s (`?taxa=auto` = 60 quando dá).
>   Ele perguntou se 30 lê estranho: o vídeo lado a lado está na folha para ele escolher.
> - **A vida** (`vida.ts`): mordidas a 22 / 13 / 5 %, piso de 1 fora da pausa do Eco da reta final; a morte encenada
>   (`StageBoss.morteAcabou`, a cena só fecha). Decisões a confirmar com ele: na volta ao posto a reta final segue até o
>   posto e mergulha sem canos (não a meia-volta da spec); o Eco final se repete até ela morrer.
> - **O atalho:** `?serpente=fusao` (+ `&roteiro=maquete`, `&vida=<pct>`, `&taxa=30|auto`). A sonda:
>   `scripts/_serpente/_sonda-enguia.mjs` (`--filmar`, `--perfil <quadro>`).
> - **Achado fora do passo:** o `cascoVivo.copiar()` dá um tranco de ~0,6–0,8 s quando o mundo para (na sonda, GPU por
>   software). Já existia.
> - **Nada commitado** (ele pede quando quiser; vídeos e `cru/` fora).
>
> (O arranque anterior abria no passo 4, a instalação: feito em 08/11, acima.)
>
> 📍 **08/11 — A PARTE B PASSO 3 FECHADO: OS RESPIROS E OS EFEITOS DO PIXELFX, APROVADOS E COMMITADOS.** Tudo na
> MAQUETE; folha `folhas/2026-11-08/enguia-respiros/respiros.html` (3 rodadas):
> - **Os respiros com jato** (`scripts/_serpente/enguia/respiros.mjs`): fluxo de pixels na cor da luz de cada anel, o
>   gás herdando o bocal e nascendo na borda; nas curvas, arrancadas, no rolar, nos estalos da cabeça e numa onda de
>   repouso. Eles também escondem os pontos fracos medidos (`_enguia-respiros-medir.mjs`): o estalo da cabeça, o laço da
>   volta, a coluna do posto. Ele: *"ficou muito bom"*.
> - **A fumaça na girada do início** (pedido dele: esconder a esticada do desenho ao girar). Ele: *"Perfeito"*.
> - **Os 5 efeitos do pixelfx** (o ok dele às recomendações): o fogo dos canos (`flamethrower`, reto, sem ceder), as
>   sementes do Eco (`plasma-ball`), a implosão da fusão (`implosion`, as luzes chegam aos 0,8 s), o vapor dos gêiseres
>   (`poison-cloud`, rampa escura) e o estouro da cabeça (só o corpo do `big-explosion`, que é explosão de chão). O motor
>   foi COPIADO para `scripts/_serpente/enguia/pixelfx/` (MIT, com LICENSE/NOTICE/ORIGEM); as adaptações em
>   `enguia/efeitos.mjs`. O gêiser e o resto da morte ficaram como aprovados. Ele: *"Perfeito, todos ficaram ótimos"*.
> - **A prova do resto igual:** `md5=1` na maquete grava a impressão de cada quadro cru; só mudaram os trechos de cada
>   efeito, e os toques (0) e acertos (404 corpo, 48 cabeça) seguem iguais. Lição: ao trocar partículas por efeito novo,
>   manter os sorteios do dado comum (no-op), senão o resto da luta muda.
> - **O próximo:** o passo 4, a instalação no jogo, START `plans/2026-11-08-enguia-instalacao-START.md` (o inventário do
>   porte, as decisões que o plano tem de tomar: o pixelfx em TS, a camada de pixels, o corpo por pixel, o desempenho).
>
> 📍 **07/11 (noite, 3) — A ETAPA 3 FECHADA: AS 6 ANIMAÇÕES DA CABEÇA APROVADAS E COMMITADAS.** Ele, nos dois últimos
> (o grito e a agonia): *"Boa"*. A boca muda a cada momento: entreaberta (a E3), respirando ao nadar, fechada lendo a
> nave, escancarada no cuspe, abrindo na carga e batendo no fogo dos canos, o sibilo apagado na preparação, fechada nos
> mergulhos, o grito na mordida e a agonia na presa. Tudo
> instalado na MAQUETE (fora do jogo); a folha `folhas/2026-11-07/enguia-gestos/gestos.html` tem o registro de cada
> rodada, e o detalhe técnico está nos itens abaixo. O próximo é o START `plans/2026-11-07-enguia-parte-b-START.md`.
>
> 📍 **07/11 (noite, 2) — ETAPA 3, GESTO 1: O ECO ✅ APROVADO** (*"tudo está certo e bem feito"*). Folha
> `folhas/2026-11-07/enguia-gestos/gestos.html`:
> - **Medido:** TODO gesto cai de perfil (φ = 0, sem espelho; `scripts/_serpente/_enguia-gestos-medir.mjs`), então as
>   animações nunca disputam com as vistas do rolar (só o nadar tem 1,7 s de 24 s fora do perfil).
> - **O Eco:** a boca fecha ao ler a nave (dentes cerrados), ESTALA escancarada no cuspe e volta à E3. São 12 quadros
>   PixMiniMax (`enguia-gestos/eco/q00–q11` + `normais.png`, uma chamada `create_normal_map` lite; as normais da E3
>   saíram idênticas às aprovadas). O módulo é `scripts/_serpente/enguia/gestos.mjs` (`quadroEco`), o desenho é o
>   `s.gesto` no `cabecaArte`, e `gestos=0` na maquete volta à E3 parada. Medidor de clipe:
>   `_enguia-gesto-medir-clipe.mjs` (luz, junta, crânio, salto por quadro).
> - **Lição:** o intermediário com as 2 pontas fixas (fechada → escancarada) NÃO fez intermediário (71% num quadro); o
>   estalo saiu dos clipes reais encadeados (o fechar de trás para a frente até a E3, depois o escancarar).
> - **Rodada 2 (o apontamento dele):** o degrau no topo da cabeça na leitura. O gesto INCLINA a cabeça (fechar: focinho
>   −4,5 px, nuca −2,6), e a pele do pescoço fica na altura da E3. A correção recola cada quadro pela NUCA, rígido
>   (`scripts/_serpente/_enguia-gesto-junta.mjs <pasta> <n>`; os originais em `<pasta>/original/`). Puxar só a nuca
>   deu corcova.
> - **Gesto 2, OS CANOS (espera ele):** o ritmo inverso do Eco. No aviso a boca abre devagar e a goela clareia (a
>   carga); no fogo as mandíbulas BATEM fechadas (0,1 s) com um tranco de 0,12 rad; ela segura fechada e reabre na salva
>   seguinte. Pasta `enguia-gestos/canos/` (17 quadros: E3, carga 1–8, batida 9–10, o fechar do Eco 11–16),
>   `quadroCanos`/`chuteCanos`. A garganta da carga pendia 9–10 px (o pedido "neck swells") e deixava um corte reto
>   atrás da mandíbula: o mesmo script comprime a base até a E3 na junta (o Eco saiu idêntico byte a byte).
> - **✅ Os canos APROVADOS** (*"O restante ficou bom, podemos seguir"*), com um apontamento: **os vãos na junta, em
>   todas as gerações**. O fundo aparecia num bolsão entre a garganta e o pescoço: a garganta dos quadros não segue a
>   linha da E3, e o giro da cabeça contra o pescoço (o tranco, o giro do Eco) abre uma cunha. Com a E3 parada o vão
>   também existia, menor. A correção está no DESENHO (`selaJunta` no `desenho.mjs`): depois do crânio e da pele, todo
>   pixel do fundo a até 24 px da junta preso entre partes dela (a até 3 px de cada lado) recebe a cor mais escura
>   vizinha. Medido pela sonda `vaos=1` da maquete: de ~4.000 px para 67 px nos canos e no 1º Eco. A maquete também
>   ganhou `em=<t>,<t>` (fotos em instantes escolhidos + a junta em `-juntas.json`).
> - **Gesto 3, A PREPARAÇÃO (espera ele):** o SIBILO. Nos 0,6 s do recuo, a boca fica entreaberta e tensa, os dentes à
>   mostra e a brasa apagando (o estado que faltava: entreaberta e apagada); ao partir, volta à E3 em 0,35 s. Visível no
>   posto (antes do mergulho) e no rombo (antes do sob). Pasta `enguia-gestos/prepara/` (9 quadros), `quadroPrepara`.
>   Para emendar, a volta dos canos à E3 passou para os últimos 0,4 s da brasa da 3ª salva.
>   ✅ APROVADA (*"Podem servir"*).
> - **Gesto 4, O NADAR (espera ele):** a RESPIRAÇÃO, a mandíbula descendo e subindo pouco, a cabeça firme. Cada
>   respiração sai da E3 e volta a ela (o rolar e os outros gestos partem da E3) e só começa se couber (0,8–2,4 s) antes
>   da próxima virada/gesto: os trechos à vista e de perfil são curtos (o maior, 2,3 s); 11 respirações na luta. Pasta
>   `enguia-gestos/nadar/` (12 quadros), `quadroNadar` + `podeRespirar` na maquete. "Brasa pulsando" pintou pontinhos e
>   um anel no olho; "sem faíscas" pintou faíscas; ficou o pedido só da mandíbula, com uma estrela apagada em 2 quadros
>   (`_enguia-gesto-limpa.mjs`). Vídeo que segue a cabeça: `_enguia-segue-cabeca.mjs`.
>   ✅ A respiração APROVADA (*"A respiração está boa"*), com um pedido: **nos mergulhos em direção ao rombo, a boca
>   fecha** (*"pode fechar no meio das descidas"*). Feito (espera ele): no mergulho do posto, no afundar e no afundar da
>   morte, o sibilo se desfaz para a E3 e, a 45% do tempo da cabeça à vista, ela fecha com o fechar do Eco (0,4 s) e
>   entra fechada (`quadroMergulho`/`MERGULHOS`). O mergulho do posto ROLA no meio: os quadros do fechar (eco 1–6)
>   ganharam vistas do rolar próprias (`vistasCabeca` sobre cada quadro; o desenho usa `s.gesto.vistas`). Ir do sibilo
>   direto para a fechada era um salto de 74%, e gerar "sibilo → fecha" terminava noutra boca (66%): descartado.
>   ✅ APROVADO (*"Perfeito"*).
> - **Gestos 5 e 6 ✅ APROVADOS** (*"Boa"*): **a MORDIDA no crânio = o GRITO** (`quadroMordida`, pasta `dor/`: a boca explode
>   escancarada em 0,1 s, segura com tranco `chuteMordida` + tremor, volta pelo escancarar do Eco à E3 e emenda no
>   sibilo, então o mergulho sai igual) e **a PRESA = a AGONIA** (`quadroPresa`, pasta `agonia/`, que começa na boca
>   fechada do Eco: as mandíbulas caem frouxas em 0,7 s e a goela apaga até a explosão). Descartados: os riscos de
>   "ferimento" pintados no 1º quadro do grito (pulado) e a brasa derramando como líquido numa agonia. O
>   `_enguia-gesto-junta.mjs` agora usa a E3 aprovada como referência e recola todos os quadros (as 4 pastas aprovadas
>   saíram idênticas).
> - **Próximo:** a Parte B do plano (os efeitos do corpo, a instalação no jogo), START
>   `plans/2026-11-07-enguia-parte-b-START.md`.
>
> 📍 **07/11 (noite) — A GIRADA APROVADA: O DORSO DESENHADO.** Ele: *"O restante eu aprovo"* (com 2 ajustes, feitos).
> Folha `folhas/2026-11-07/enguia-girada/girada.html`:
> - **A causa do esticado:** a faixa é só o LADO; as costas não existiam desenhadas, então qualquer leitura esticava (nem
>   a curva da rodada 4 resolvia).
> - **A correção:** o DORSO gerado no PixelLab (`enguia-dorso/dorso-corpo.png`, sem a espinha a pedido dele;
>   `dorso-cabeca.png`) e o cilindro com DUAS fontes: o lado nos flancos, o dorso nas costas, crescendo com o rolar
>   (nada em repouso: parada, a arte aprovada intacta).
> - **A cabeça rola junto:** 19 vistas de 10° (E3 nos flancos + dorso no topo, as normais girando).
> - **A fenda no clarão** (pescoço × mandíbula) fechada.
> - As 8 direções do PixelLab (a folha `enguia-cabeca-8dir`) ficaram como registro: ele pediu o caminho procedural.
> - **A fumaça do rombo (rodada 3, pedido dele):** enquanto ela fica erguida no rombo (o Eco), o cruzamento com a
>   borda solta fumaça grossa e algumas faíscas, sem parar; quando ela sai, volta a raspada de sempre. *"aprovado"*.
> - **Commitado e empurrado.** O próximo: o START `plans/2026-11-07-enguia-animacoes-START.md` (a etapa 3, as
>   animações da cabeça, a boca variando).
>
> 📍 **07/11 (fim) — OS ANÉIS DA ENGUIA APROVADOS: A PELE CONTÍNUA.** Ele: *"Boa, agora ficou muito bom."* Folha
> `folhas/2026-11-07/enguia-aneis/aneis.html` (6 rodadas, registradas na seção B1 do plano):
> - **O corpo:** a pele contínua (a faixa da F1 endireitada e alongada pelas costelas, desde o pescoço; só o crânio
>   é rígido), reacesa pelas normais do PixelLab; a cabeça gira por RotSprite.
> - **O rolar à vista** em todas as viradas (*"muito natural, com o movimento de uma serpente mesmo"*).
> - **As mordidas e o rombo:** a cauda mordida rasgada, o crânio mordido como ferida; o rombo com faíscas e fumaça na
>   entrada (sem bordas acesas).
> - **Os gêiseres** saem da rachadura (*"ficou ótimo"*).
> - **A morte com gore:** a explosão da cabeça e o pescoço bombeando fluido.
>
> **Ficou para as gerações, a pedido dele:** a virada seca da cabeça e as costas esticando no rolar. Ele: *"no pixellab
> existe a expansão para 8 lados… assim você terá posição para a cabeça virar de forma mais natural"*.
>
> **Commitados junto com a girada** (07/11, noite).
>
> 📍 **07/11 — O PLANO E A MAQUETE EM BLOCOS DA ENGUIA.** Nada commitado ainda. O plano
> `plans/2026-11-07-serpente-grande-enguia.md` (Parte A feita, Parte B depois da aprovação). A maquete é uma ferramenta
> fora do jogo, sobre módulos puros em `scripts/_serpente/enguia/` (testes `node scripts/test-enguia.mjs`): a luta
> inteira em blocos cinzas medidos na arte aprovada, sobre a foto da arena, com duas sondas (quem desvia: 0 toques; a
> parada: pega pelo fogo, Eco, gêiseres e corpo). **A folha `folhas/2026-11-07/enguia-maquete/maquete.html` espera
> ele**, com três decisões: o ciclo de 36,8 s (spec ~27; recomendo 1 rodada de Eco), a folga do pior caso da 1ª salva
> (0,13 s; recomendo o aviso em 1,8 s) e as propostas da maquete (o aviso pontilhado das passagens, o arco da chegada, a
> cabeça inclinada no posto, as velocidades, a morte). O ▶️ de 07/11 do START tem o resto.
> **Rodada 2 no mesmo dia** (a folha refeita, espera ele): um Eco por ciclo, o 1º aviso em 1,8 s, o arco fica, sem
> pontilhado, o posto pelo truque DELE (o corpo sai pelo canto de cima e volta só a cabeça), gêiseres só com o corpo
> inteiro no rombo (a R3 do `cascoVivo.ts`), o corpo em tubo e mais fluido, o rombo ABERTO no fim (a entrada da nave no
> Leviatã). Ciclo 35,6 s. Ele: *"Ficou muito mais natural e fluido"*; o ajuste dele também feito — nos canos o corpo
> tampa a lateral direita inteira e a faixa de baixo tem cano mesmo depois das mordidas (o enrolamento de cima é
> elástico). O `patch-gg/pixelfx` (MIT) foi CLONADO em `Projetos folder/_referencias/pixelfx` e entra com o modelo da
> serpente (Parte B), a pedido dele. **✅ A MAQUETE ESTÁ APROVADA** (*"Boa, ficou ótimo assim."*). O próximo é a Parte B
> do plano: anéis + normais → gestos da cabeça no PixelLab → efeitos (pixelfx) → instalação no jogo. Commitado e
> empurrado (`475f9af`, `b9d3458`). **B1 (os anéis) feito no mesmo dia, sem commit:** a folha
> `folhas/2026-11-07/enguia-aneis/aneis.html` espera ele — A anéis rígidos × B pele contínua (recomendada).
>
> 📍 **04/11 — A ARTE DA ENGUIA COLOSSAL, APROVADA.** Commitada e empurrada. Os detalhes no ▶️ do START.
> - **A cabeça:** da 1ª rodada ele ficou com a B5 (*"mas com a cabeça maior e mais larga"*); da 2ª, com a **E3**
>   (*"me lembra a cabeça do Alien"*) + o pescoço levado até a borda pelas duas linhas que ele desenhou (inpaint só
>   entre elas, 0 px mudou fora). Folha `folhas/2026-11-04/enguia-b5/cabecas-b5.html`.
> - **O corpo:** a cabeça congelada e o inpaint pintando corpo + cauda; 4 conceitos; ele escolheu a **A2** (as costelas
>   acesas por dentro) com dois ajustes dele: o corpo subiu 6 px para encaixar no pescoço (N1) e a ponta da cauda ganhou
>   ranhuras e painel azuis, da serpente de cabeça azul (N2). **Aprovada a F1.** Folha
>   `folhas/2026-11-04/enguia-corpo/corpo.html`; a arte em `aprovada/enguia-f1.png` (384×80) e
>   `aprovada/cabeca-e3-pescoco.png` (96×64).
> - **A ordem mudou de propósito:** a spec punha a maquete antes da arte; ele pediu ver a cabeça (e depois o corpo)
>   antes. O próximo é o plano e a maquete em blocos; a arte já serve de medida para ela.
>
> 📍 **03/11 (2) — O BUG DOS TIROS, A SPEC DA ENGUIA COLOSSAL E AS CABEÇAS.** Commitado e empurrado.
> - **O bug** (`b38f2c7`, ele jogando: *"os tiros somem no início e não aparecem mais"*): os tiros da NAVE sumiam na boca
>   do canhão desde o começo da luta. A bala reusada do pool nascia com a caixa de colisão onde a anterior morreu, e o
>   acerto pelo desenho de 03/11 (`tirosNoCorpo`) a lia no mesmo quadro: a anterior tinha morrido no corpo dela, então a
>   nova "acertava" e sumia, em cadeia — e todo tiro acertava, mirado ou não. O `body.reset` no `shoot` e no `disparar`
>   (`WeaponSystem.ts`). Medido por sonda: 51 balas mortas em x 80 antes, nenhuma depois. ⚠️ A vida dobrada das formas
>   foi calibrada COM o bug: rever com ele jogando.
> - **A spec da serpente grande** (`4549868`), as perguntas do START respondidas uma a uma e as 7 partes aprovadas: a
>   grande é **outra criatura, a ENGUIA COLOSSAL** (*"dark sci-fi bio mecanica bem desenhada"*), em **passagens +
>   pausas**, **ondulação + jatos**, **cabeça animada no PixelLab + corpo em anéis** recortados da enguia inteira; a fusão
>   de hoje + a 1ª passagem; na ORDEM FIXA, os **canos de fogo** (o desenho DELE: 4 faixas de 54 px, uma livre
>   branco-azulada, salva de 3 com o aviso encurtando), **o Eco** (o rastro da nave + sementes que detonam na ordem do
>   caminho) e os **gêiseres** sob o casco (colunas que atravessam a crista); a **reta final** a 5% (ela só morre no
>   rombo — ele: *"ela precisa estar no buraco na hora da morte"*). Os caminhos são coerentes: *"ela só consegue entrar
>   para baixo do casco se ela estiver no buraco"*. A ordem de trabalho: o movimento em blocos, depois a arte.
> - **As cabeças antes da maquete** (ele: *"crie primeiro o modelo no pixellab para vermos como vai sair essa cabeça"*):
>   quatro conceitos no Pro, 9 candidatas cada (moreia, engolidora, lança, fusão das três), folha
>   **`folhas/2026-11-03/enguia-cabeca/cabecas.html` (espera ele)**; recomendada a **D4** (as três cores em três peças:
>   olho azul, guelras verdes, canhão laranja), a 2ª a B0. As escolhidas nativas e limpas em `escolhidas/` (no git).
>
> (O arranque de 27/10 apontava `plans/2026-10-21-bloco-h-START.md`: o retorno dele jogando, feito em 28/10, e o bloco
> H, que segue esperando. A ordem dele hoje: a Serpente grande → o CENÁRIO da luta → H → I → J → F.)
>
> 📍 **28/10 — O RETORNO DELE JOGANDO, E A LUTA DA SERPENTE.** Aprovados: o tamanho das marcas (tiro, bomba, explosão),
> o anel menor e o degradê da morte da nave, as lascas dos cascos, as rochas, a aranha (*"perfeita"*). A FUSÃO DA
> SERPENTE refeita e aprovada por ele na folha (*"ficaram ótimos"*; spec `specs/2026-10-28-serpente-fusao-mordidas-design.md`,
> plano `plans/2026-10-28-serpente-fusao-mordidas.md`, folha `folhas/2026-10-28/serpente/serpente.html`; SEM commit):
> sem a estrela, três pedaços orgânicos — pescoço → queixo → crânio — a 22/13/5%. **E um item NOVO, que não estava em
> nenhum roadmap — S, a luta da Serpente** (ele, 28/10: *"ela está muito central, sobrando pouco espaço para o player …
> a estrela não me agrada muito, o jogador precisa saber por outro método qual cabeça atacar … a avançada dela para
> frente não está fazendo muito sentido, quero deixar essa skill mais importante para a luta. É um dos bosses mais
> fáceis"*). Entra ANTES do H, como parte do retorno dele:
> 1. **a posição:** mais à direita (hoje o posto é x 252 de 384: o corpo vai de ~182 a ~322 nas cabeças e de 174 a 330
>    na fusão — o jogador fica com a metade da esquerda);
> 2. **a estrela sai de TODAS as formas** e a cabeça vulnerável ganha uma marca orgânica;
> 3. **a investida vira o centro da luta:** hoje ela recua 0,6 s piscando e avança na MESMA altura só até x 150, e só as
>    roscas (a metade de baixo) ferem por contato — passa longe de onde a nave luta;
> 4. **a luta mais difícil** (o círculo de acerto da cabeça, 33 px de raio, maior que a cabeça, esperava a decisão dele
>    desde 27/10: é uma das alavancas).
>
> Dividido em três (aprovado por ele): **S1** = a arena e a luta com a arte de hoje; **S2** = a FUSÃO NOVA (a união das
> três, a partir da de hoje, solta do casco, nadando; os pontos das mordidas medidos de novo); **S3** = os GESTOS das
> formas de cabeças no PixelLab. **O S1 está IMPLEMENTADO (28/10, à noite), SEM commit** — spec
> `specs/2026-10-28-serpente-luta-s1-design.md`, plano `plans/2026-10-28-serpente-luta-s1.md` (com os desvios no fim),
> folhas `folhas/2026-10-28/serpente-luta/rombo.html` (ele escolheu o **A, o rasgo**) e **`luta.html` (espera por ele)**:
> o casco freia e para com o rombo (uma peça da faixa do casco) no posto e ela sobe dele; o treino mostra o casco da
> proa; ela vive no terço direito (x ~300) em três postos; a investida em toda forma — mira, TRAVA branca, atravessa,
> recua até a cabeça ficar na frente da nave (a janela) — com a dupla da B e a rajada da C; o acerto do tamanho da cabeça
> (16,5 px); a estrela fora de todas as formas; as VEIAS acesas (sobreposições por quadro, `scripts/_serpente/_veias.mjs`)
> e o ACERTO QUE SANGRA. Medido: o jogador parado leva 5 de 5 investidas (hoje 0) e a luta vai de 24,9 s a ~40 s; o que
> desvia não leva nenhuma. Os números moram em `src/entities/numerosSerpente.ts`.
>
> 📍 **29/10 — A S1 VOLTOU: O MOVIMENTO CONTINUAVA O MESMO → S1b, "ELA VIVE NO CASCO"** (nada commitado). Ele:
> *"ainda estou achando as serpentes muito engessadas … o corpo todo se move para frente num movimento que antes, com a
> plataforma, justificava mais do que ela voar pelo casco sem nenhum tipo de movimento convincente"*, e *"Ficou a mesma
> coisa, só mudou a base e a distância da investida"*. Ele tem razão: na S1 todo deslocamento ainda era o DESENHO
> INTEIRO transladando. A visão dele: o casco EXPLODE e o buraco se abre, ela surge e a base fica ENCAIXADA nele; a
> investida rasga o casco até o jogador (o rasgo se regenera); quando a de 3 cabeças morre ela VOLTA para o buraco e a
> maior surge dele (a S2 a solta). **A escolha dele: a investida POR BAIXO DO CASCO** — ela mergulha no rombo, uma
> rachadura corre até embaixo da nave e trava (branca), ela rompe o casco ali e sobe em bote encaixada no rasgo (a
> esquiva vira para o LADO), a janela ao lado da nave, ela afunda, e o rasgo e a rachadura se fecham. Spec
> `specs/2026-10-29-serpente-luta-s1b-design.md`; **conceitos na folha `folhas/2026-10-29/serpente-casco/conceitos.html`
> (esperam ele)**: as maquetes da investida inteira com os dois gestos do PixMiniMax (**erguer**, recomendado, e
> **bote**; a cabeça laranja ganhou boca nos dois), e quatro visuais da rachadura (R1 lombada, R2 acesa, **R3 lombada +
> fissura escura**, recomendada, R4 carne). Ferramentas: `scripts/_serpente/_arena-foto.mjs`, `_rachadura-conceitos.mjs`,
> `_bote-maquete.mjs`.
>
> Na mesma tarde, as escolhas dele:
> - o **erguer**, a **R3**, a laranja com mandíbula;
> - **O CORTE:** *"o melhor é sair apenas a parte de cima de onde fiz o corte vermelho"*, ou seja, as roscas NUNCA saem do casco;
> - dois pedidos novos: a **CHUVA TRIPLA** (o ataque em conjunto: as cabeças vivas cospem para o alto e cai uma onda por cabeça, cada uma com um vão) e **uma cor por cabeça** (azul, verde, âmbar).
>
> **A S1b ESTÁ IMPLEMENTADA, SEM commit** (plano `plans/2026-10-29-serpente-luta-s1b.md`, com os desvios no fim):
> - a chegada que estoura;
> - o bote por baixo do casco (o casco vivo da arena, `src/entities/cascoVivo.ts`);
> - o erguer instalado nas três formas (`_erguer-instalar.mjs`, `gestoSerpente.ts`);
> - a chuva alternando com o bote;
> - a fusão surgindo do rombo, sem véu.
>
> Achados no caminho:
> - o círculo de acerto da S1 caía no PESCOÇO (agora fica no crânio);
> - os tiros dela sumiam ao reaproveitar a vaga do pool (`body.reset`).
>
> Medido: parado 42,0 s, com 7 contatos; desviando 41,7 s, com 0 contatos e 15 tiros. A folha é `folhas/2026-10-29/serpente-casco/luta.html`.
>
> 📍 **29/10 (noite) — ELE REVIU A S1b: "o restante ficou muito fraco e mal feito".**
>
> - **Ficam:** a explosão do casco, a chuva (*"adiciona uma mecânica que não tinha no jogo"*) e o erguer, como gesto de ataque NO ROMBO.
> - **O erro:** ele pediu o corpo escondido SÓ na aparição depois do bote. Eu cortei em todo lugar, e a "sombra" (a bacia escura + a faixa escura na largura dela) virou um quadrado feio: *"aquela sombra para cobrir parte do corpo ficou feio"*.
> - **A regra dele:** o jogador vive sempre À ESQUERDA dela, então tem que haver espaço para desviar.
>
> Revisei a luta inteira quadro a quadro. JÁ FEITO no código:
> - no rombo, ela inteira (os postos da S1, a respiração de 14 px);
> - o erguer como gesto de ataque no rombo;
> - a trava e a lombada mais visíveis;
> - a chuva mais justa (vão de 3 gotas que anda no máximo uma vaga, ondas a 0,55 s);
> - a trava a no mínimo x 60;
> - sem o flash rosa na troca de forma;
> - a fusão sem a estrela e sem os blocos vermelhos.
>
> FALTA, esperando a escolha dele na folha **`folhas/2026-10-29/serpente-casco/revisao/revisao.html`**: a aparição depois do bote. É uma saída do PixelLab já desenhada CORTADA na linha do casco: a E2 (subir ondulando) + o erguer, a recomendada, ou a E1. Ela sai de um buraco de casco rasgado de verdade (H1, recomendado), no lugar da sombra.
> Ferramenta: `scripts/_serpente/_aparicao-maquete.mjs`.
>
> 📍 **30/10 — A SERPENTE VAI SER REVISTA INTEIRA COM O CCGS (Claude Code Game Studios), TEMPORÁRIO.** Ele: *"Não
> estamos conseguindo chegar num acordo. Precisamos rever o boss da fase 3 inteiro. Dos modelos, animações, skills etc."*
> E: *"usá-la … somente para ela. Depois de finalizarmos, voltamos ao desenvolvimento normal"*.
> - **As escolhas dele:** instalar temporário (agentes, comandos, docs e o leitor de config; SEM os hooks dele) e a equipe completa (`team.size: small`).
> - **Onde está:** a lista do que foi copiado e de como remover em `docs/ccgs-serpente/INSTALADO.md`; tudo fora do git pelo `.git/info/exclude`.
> - **O ponto de partida dele:** `production/session-state/active.md`.
> - **O GUARDRAIL:** ele pediu que a sessão principal *"monitore qualquer coisa que afete o jogo todo"*. O `CLAUDE.md` temporário manda os agentes do CCGS pararem e avisarem antes de tocar em sistemas compartilhados (GameScene, BootScene, Parallax, `src/systems/`, outros chefões, cartas, nave, HUD, docs do projeto).
> - **A ordem sugerida:** reabrir o Claude Code na raiz → `/reverse-document` (a Serpente de hoje) → `/team-combat` → `/asset-spec` → ele joga → `/playtest-report`, `/balance-check`.
> - **No fim:** remover o CCGS e guardar `design/` + `production/` em `docs/ccgs-serpente/`.
>
> 📍 **31/10 — O CCGS SAIU.** A equipe fez o GDD, a arquitetura e o M1 (a forma A saindo de uma toca real), e ele
> reprovou: *"me entregam exatamente o que eu tinha antes"*, com os defeitos que circulou (o vão embaixo dela no rombo,
> a emenda do casco atravessando o buraco, ela atrás da camada do buraco) e *"nenhum me perguntou quais seriam as
> skills"*. A instalação foi removida, e o registro e o código do M1 estão em `docs/ccgs-serpente/` (restauráveis).
> A Serpente voltou à S1b, com o aviso de nave atingida e o teto de dano. **A DIREÇÃO NOVA, dele:**
> - a de 3 cabeças tem **tiros normais como os da primeira** (esparsos, mirados), agora na cor de cada cabeça;
> - **a investida SAI**, e a surpresa dela (o tiro depois do avanço, que dava sentido à da plataforma) vira um padrão de tiro;
> - **a chuva fica**;
> - mais habilidades **no estilo Cuphead**: ele quer ver em maquete o **cuspe quicante** e o **raio com carga**;
> - depois vem a serpente maior.
>
> E: perguntar a ele, com opções, antes de cada decisão de desenho.
>
> **31/10 (2) — as animações por habilidade.** A 1ª folha (`folhas/2026-10-31/serpente-habilidades/habilidades.html`)
> teve duas críticas dele: só as cabeças se mexiam (*"me refiro a ter um movimento tambem corporal"*) e a cor da primeira
> cabeça mudava a cada animação. As duas eram dos meus pedidos ao gerador (eu pedia o corpo parado e não dizia a cor das
> bocas). A 2ª rodada está em **`corpo-cor.html`**, esperando as respostas dele: os tiros normais (3 cuspes curtos), o
> cuspe quicante, a chuva e o raio (com o fechamento), todos com o corpo se movendo e a boca de cada cabeça na sua cor; o
> registro e os números em `PROGRESSO-corpo-cor.md`. As 3 perguntas: aprovar as 4; os rastros do gerador ficam ou saem;
> o desvio do raio (a maquete propõe o lugar seguro embaixo da mandíbula dela). Depois: o visual da bola e do raio.
>
> **31/10 (3) — sem gravidade.** Vendo a `corpo-cor.html`, ele: *"o quique e a chuva não condizem com gravidade zero"*
> (a F3 é vácuo). Antes de responder às 3 perguntas, ele quer acertar essas duas. A chuva vira **pequenos mísseis** que
> sobem e voltam empurrados pelos motores (ideia dele). A bola ganha **jatos como os do letreiro do menu** (ideia dele: *"é
> possível?"*): a mesma regra de `src/menu/abertura.ts`, o caminho primeiro e cada bocal pelo −a·u. A folha
> **`gravidade-zero.html`** tem três formas de pilotar (segura a altura, natural, mira), a chuva de mísseis e 3 perguntas:
> a forma de pilotar, a cor do fogo, os mísseis assim? Registro em `PROGRESSO-gravidade-zero.md`. As outras habilidades
> (tiros e raio) ele comenta depois.
> **Respostas:**
> - **Os mísseis estão APROVADOS;** o formato deles fica para depois.
> - **As 3 bolas foram reprovadas** (*"os propulsores ficaram desenhados na bola... jatos de propulsão de
>   estabilizadores mesmo. Algo mais natural"*).
> - Ele escolheu **bola de verdade + instável, brigando**, com **gás frio e branco**, e a soltura em degraus: a 1ª antes
>   e mais alta, a 2ª depois na metade da altura, e assim por diante.
> - A 4ª rodada está em **`bola-viva.html`** (brigando × mais calma), esperando as respostas dele.
> - **Depois, O QUIQUE SAIU** (*"precisamos adimitir que será dificil"*). Cada cabeça ganhou uma identidade: **azul = o
>   raio, verde = gás/veneno, laranja = a faísca**. A habilidade nova no lugar do quique: a verde solta gás em volta
>   delas e um pouco à frente, a laranja acende, e bolas de fogo com formato de plasma vão na direção da nave e se
>   fragmentam. A física e as decisões em aberto estão em `PROGRESSO-gravidade-zero.md`.
> - **As escolhas dele para o gás:**
>   - o tiro da nave também acende a nuvem e a explosão volta nela, mas leva alguns tiros: esquenta o LUGAR atingido e
>     um raio pequeno em volta, com uma dica sutil;
>   - com a carta INCENDIÁRIO, acende no primeiro toque;
>   - a laranja acende 2–3 vezes; as bolas se partem em leque legível; só o fogo machuca.
> - A maquete está em **`gas-faisca.html`**: a habilidade, o contra-ataque e a carta. Ela fica no idle, porque as
>   animações da verde soprando e da laranja faiscando vêm depois da aprovação.
> - **01/11 — a resposta dele à `gas-faisca.html`** (a rodada 6 está em **`geleia-plasma.html`**, esperando as
>   respostas):
>   - *"bolas maiores como se fossem geleias [...] o comportamento de algo viscoso, como se fosse liquido"* → as bolas
>     viraram **geleia de plasma**: balançam como gota, se desfazem por FIOS que afinam e arrebentam, e grudam no casco.
>     Há duas versões: A pinga gotas pelo caminho; B racha em três (o leque).
>   - *"precisa ficar claro que o jogador conseguiu quebrar isso [...] uma explosão apontando para a cara das
>     serpentes"* → o fogo corre de volta pelo sopro, e uma geleia explode na cara de cada cabeça e fica grudada
>     queimando. Ela leva o golpe, a tela treme, a verde para de soprar, e nada volta para a nave.
>   - *"não existe nada saindo da cabeça laranja"* → a boca dela carrega por 0,6 s (brilho e fagulhas) e um arco salta
>     até o gás.
>   - Perguntas: A ou B (ou mistura)? Agora dá para ver a quebra? E a faísca?
> - **01/11 (2) — a resposta dele à `geleia-plasma.html`**: *"B que depois pinga, o resto ficou bom"*, e três pedidos.
>   A rodada 7, em **`termometro-esquivas.html`**, foi **APROVADA no mesmo dia** (*"o padrão da faísca para saber a
>   esquiva ficou excepcional. O termômetro e ritmo ficaram ótimos"*; o vapor e o gás baixo também). **O gás + faísca
>   está fechado como mecânica**; faltam as animações (a verde soprando, a laranja carregando e faiscando) e a
>   instalação no jogo. O que entrou:
>   - *"os pingos pequenos ficam bem no espaço criado [...] 3 padrões, um para cada tiro"* → ele escolheu **as três
>     esquivas**: 1ª o leque (rasga atravessado; sair da linha), 2ª os trilhos (arco bifurcado, duas fileiras acima e
>     abaixo; ficar parado), 3ª a fila (três arcos, cada bola mirada onde a nave está; continuar andando). As gotas só
>     saem por TRÁS. Medido: esquiva certa = folga mínima de 12,7 px; esquiva errada = dano em todos os casos.
>   - *"um termômetro pequeno que sobe a temperatura [...] a vermelha vai carregar alguns segundos"* → o termômetro
>     fica à direita dela, sobe com tiro que atravessa o gás (~12 tiros no banco, 1,5 s) e **zera a cada faísca** (a
>     escolha dele). Cheio, o fogo volta pelo sopro até a boca da verde e respinga nas outras duas; com a carta, ele pega
>     fogo e estoura. A laranja carrega 2,5 s.
>   - *"o gás saia da boca ou do nariz como um vapor para baixo em forma de leque instável"* → sai da mandíbula da
>     verde, desce a ~50° por baixo do queixo da azul, balança, e vira um banco no casco. Consequência: o gás que a nave
>     alcança fica baixo (perguntado na folha).
> - **01/11 (3) — O RAIO DA AZUL, a varredura avisada** (a escolha dele; a rodada 8 está em **`raio-varredura.html`**,
>   esperando as respostas):
>   - o raio varre só uma FATIA, sempre na ordem cima → baixo → quase tudo (este com o seguro embaixo da mandíbula);
>   - na carga aparecem a linha de início, a de parada, a fatia em azul entre elas e pontos correndo no sentido do giro;
>   - carga de 1,6/1,6/2,0 s;
>   - medido: quem sai da fatia passa com 12–19 px de folga, quem fica no meio é atingido nas três;
>   - a animação da azul vai ter que girar a cabeça junto com o raio.
> - **01/11 (4) — a resposta dele à `raio-varredura.html`** (a rodada 9 está em **`raio-salva.html`**, esperando as
>   respostas):
>   - *"o raio-x pode sair dos olhos da serpente, o raio sai da boca"* → o olho da azul solta dois feixes finos até
>     as linhas da fatia. A fatia é desenhada EXATAMENTE onde o raio passa; conferido: 0 pontos fora;
>   - o 3º raio virou **a SALVA**, ideia dele: seis raios finos (6 px, *"cortar o cenário com menos largura"*), um a
>     cada 0,7 s, com o aviso do próximo já na tela;
>   - a salva é **sorteada a cada luta, com regra** (a escolha dele): cada fatia cobre a nave e deixa saída ≤ 25 px;
>   - medido em 4 sorteios: a nave sempre escapa, e parada é atingida.
> - **01/11 (5) — a resposta dele à `raio-salva.html`** (a rodada 10 está em **`raio-foco-faiscas.html`**, esperando as
>   respostas):
>   - *"O foco sai como um foco de verdade, não faz curva. Assim, a cabeça da serpente precisa mexer para cada ataque e
>     varredura"* → o feixe do olho que DOBRAVA saiu. Agora o foco é UMA linha reta do olho, que ensaia a varredura na
>     carga. A cabeça girando vem da animação;
>   - o caminho ficou bem suave;
>   - **faíscas elétricas** no raio e no plasma, só visuais, num sorteio separado: as medidas não mudaram;
>   - pergunta em aberto: a animação da azul agora ou junto com todas.
> - **01/11 (6) — a análise que ele trouxe** (radar pouco ameaçador, disparo sem antecipação, laser "uma linha", sem
>   conclusão). As respostas dele: a ameaça fica NA CABEÇA (seguir a nave, pulso no olho, olho trava; caminho segue
>   sutil, sem cone nem interferência); a preparação sai DE DENTRO do aviso de 1,6 s; a recuperação é SÓ RESPIRO
>   (~1,2 s, dano igual); a animação AGORA, antes dos efeitos. A rodada 11 está em **`raio-cabeca.html`**, esperando
>   as respostas:
>   - 4 gestos da azul no PixelLab (olhar 19 q, abrir 9, mirar 22, recuperar 13), em `cru3/cabeca-raio/` com
>     `pontos.json` (olho e boca por quadro). O gerador SOBE/DESCE a cabeça em vez de girar; o raio sai reto da goela
>     aberta (~100°);
>   - a maquete tem as fases: lê 0,35 / ensaia 0,45 / prepara 0,8 / dispara / recupera ~1,2;
>   - folgas 20,4 / 12,5 / salva ≥ 6,7 px; 0 ponto do raio fora do caminho;
>   - a seguir (combinado): brilho externo, frente de energia, impacto no casco, descargas e resíduo, energia entrando
>     na boca. O som fica para depois do balanceamento.
> - **01/11 (7) — "Gostei dos gestos, pode seguir para os efeitos"** (os gestos da rodada 11 APROVADOS). A rodada 12
>   está em **`raio-efeitos.html`**, esperando as respostas:
>   - energia entrando na boca + esfera; as luzes da cabeça acendem com a carga; o raio em camadas (núcleo branco, azul
>     elétrico, brilho ciano ondulando, no lugar da borda escura); a FRENTE de energia (0,09 s; salva 0,05) — só o que
>     está desenhado machuca; clarão + tranco de 2 px na tela; descargas nas mandíbulas e resíduo de vapor depois;
>   - a fatia de baixo agora COMEÇA no casco (150 → 172): o raio corta a chapa (branco-quente → laranja → esfria);
>   - folgas iguais (20,4 / 12,5 / salva ≥ 6,7 px); 0 ponto fora do caminho;
>   - perguntas: a força dos efeitos; a fatia sobre o casco fica?; seguir para as animações da verde e da laranja.
> - **02/11 — "Ficou bom, pode seguir para a verde e a laranja"** (os efeitos do raio APROVADOS, a fatia sobre o casco
>   FICA) + *"faça junto os efeitos e visuais também, depois eu vejo numa folha só"*. As escolhas dele: a verde ABRE E
>   DESPEJA (pescoço bombeando), a laranja RECUA E DÁ O BOTE, UM gesto para os três padrões (o arco avisa; na fila, 3
>   bicadas), no contra AS TRÊS SE ENCOLHEM. A rodada 13 está em **`gas-cabecas.html`**, esperando as respostas:
>   - 6 conjuntos no PixelLab em `cru3/cabeca-gas/` + `pontos.json` (as 3 bocas por quadro): abre 12, sopra 9, carga 9,
>     bote 3, fecha 9, encolhe 13. A laranja manteve o focinho de canhão (as bocarras trocavam a cabeça); o bote é uma
>     bicada curta (o longo cruzava na frente da verde);
>   - `gas pose=<dir>` na maquete (sem `pose=` ela é a rodada 7, idêntica quadro a quadro); o tranco de mola do contra
>     saiu (o encolher do PixelLab);
>   - efeitos: luzes da verde pulsando com as baforadas, luzes da laranja acendendo com a carga, arcos no focinho,
>     tranco de 1 px + fumaça + descargas a cada bicada, o último sopro ao fechar;
>   - folgas 15,6 / 14,5 / 17,1 px (eram 17,0 / 12,7 / 17,3), 0 toques; faíscas nos mesmos instantes;
>   - perguntas: os gestos; a força dos efeitos; a bicada curta fica?; o próximo (projéteis ou instalar no jogo).
> - **02/11 (2) — "Ficou bom, pode seguir para os projéteis"** (a rodada 13 APROVADA: gestos, efeitos, bicada curta). A
>   rodada 14 está em **`projeteis.html`**, esperando as respostas:
>   - os tiros normais e os mísseis (os dois provisórios) desenhados à mão em pixel por
>     `scripts/_serpente/_projeteis-assar.mjs` → `projeteis/` (grades de texto, a paleta da gota do jogo: borda quase
>     preta, miolo quase branco, a azul em azul FUNDO);
>   - tiros: A a gota de hoje em pixel · **B uma arma por cabeça** (agulha elétrica / gota de veneno que pinga / brasa
>     com fumaça; recomendada) · C orbe · D traçante fino;
>   - mísseis nas placas dela com a chama na cor da cabeça: A ferrão · B casulo · **C torpedo** (recomendado) · C curto
>     (9 px);
>   - a maquete gira o sprite como o `setRotation` do jogo (`tiros proj=`, `misseis forma=`); sem as opções, idêntica;
>   - corrigido: a onda AZUL da chuva nunca caía na maquete (arredondamento; a verde caía duas vezes), agora são três;
>   - perguntas: o tiro; o míssil e o tamanho; a chama na cor da cabeça; o próximo (instalar no jogo).
>   - **as respostas dele:** tiros **B**, míssil **B o casulo**, chama na cor da cabeça, e o próximo é **INSTALAR AS
>     HABILIDADES NO JOGO**. E o cuspe pintado pelo gerador na verde e na laranja era *"muito forte e grande"* → limpo da
>     animação (`ferramentas/hab14-cuspe.mjs` → `cru2/tirosK-limpo/`, o corpo reposto do quadro vizinho, o movimento
>     igual), no lugar um clarão de 3 px + fagulhas/gotinhas; a azul ficou como estava (oferecido). Corrigido também: os
>     tiros saíam da boca do idle (36 px fora na laranja), agora da boca no quadro do gesto. Seção nova no topo de
>     `projeteis.html`.
> - **02/11 (3) — A INSTALAÇÃO NO JOGO: a spec está escrita, esperando a revisão dele**
>   (`docs/superpowers/specs/2026-11-02-serpente-habilidades-instalacao-design.md`). As escolhas dele: as habilidades
>   MORREM COM A CABEÇA (A tudo; B sem o raio; C e fusão como hoje); o contra tira 15% da forma; a investida SAI de todas;
>   TUDO NUMA ENTREGA; na A o ciclo chuva → raio → gás com tiros comuns entre (mirado + **leque de veneno** + **cerco**,
>   as duplas se revezando); na B gestos NOVOS do gás, **feridas e furiosas** (verde sacode, laranja gira como torre e
>   recua como canhão, no contra se debatem); portar as maquetes com os efeitos numa camada de pixels.
> - **02/11 (4) — a spec APROVADA ("pode seguir para o plano"); o PLANO está escrito**
>   (`docs/superpowers/plans/2026-11-02-serpente-habilidades-instalacao.md`, 16 tarefas, esperando ele escolher como
>   executar). O método: a maquete é o ORÁCULO do porte (o raio e o gás rodados no Node a 30 quadros/s com as sementes
>   dela batem com o `rastreia=` dela quadro a quadro); cada tarefa tem a sua sonda (`_sonda-hab.mjs <modo>`). Seis
>   correções à spec, a mostrar para ele: duas lonas de pixels (a nave fica na profundidade 1, abaixo dela, então "acima
>   dela e abaixo da nave" pede duas, separadas pela máscara do corpo dela); os tiros e casulos dela desenhados na camada
>   com a bala do pool invisível (a caixa de hoje por construção); a salva do raio sorteada fatia a fatia com a nave
>   onde está; o vão da chuva sorteado (início e sentido); veias nos quadros novos; as bocas do idle da B só do quadro 0.
>
> 📍 **02–03/11 — AS HABILIDADES DA SERPENTE DE 3 CABEÇAS ESTÃO NO JOGO, APROVADAS, COMMITADAS E EMPURRADAS.** Ele
> escolheu executar o plano INLINE, com pausas para ver cada parte (as folhas em `folhas/2026-11-02/serpente-instalacao/`).
> As Tarefas 1–13 e 16 estão feitas; ficaram as 14 (a troca de forma no meio de uma habilidade e o desempenho, medidos)
> e 15 (os vídeos de tudo numa folha só), que não bloqueiam a próxima fase. Ele, ao fechar: *"Pronto, agora fechamos
> isso"*.
> - **O que entrou:** os tiros B (agulha, veneno, brasa) com o mirado, o leque de veneno e o cerco; a chuva de casulos;
>   o raio da azul (a varredura avisada + a salva); o gás + faísca (as 3 esquivas, o termômetro, o contra de 15%, a carta
>   INCENDIÁRIO); a arte nova do PixelLab (o cerco na A, o gás da B "feridas e furiosas"). A investida saiu de todas as
>   formas. O código mora em `src/entities/serpente/` (um módulo por habilidade + a camada de pixels em duas lonas); os
>   números em `numerosHab.ts`.
> - **O método:** a maquete aprovada é o ORÁCULO do porte (`scripts/_serpente/_oraculo.mjs`): o raio e o gás rodados
>   no Node batem com ela quadro a quadro (`node scripts/test-serpente-hab.mjs`). A sonda no jogo é
>   `scripts/_serpente/_sonda-hab.mjs <modo>`, e o atalho de dev é `?serpente=A&hab=raio`.
> - **A emenda da pausa 2 (ele jogando):** ela fica FIXA no posto baixo (y 142), só as animações a mexem; o CORPO
>   INTEIRO leva dano (a cabeça que vai cair vale 1,5×; a vida de cada forma dobrou, provisória).
> - **As pausas 3–5:** o cuspe pintado do gesto da chuva saiu; a boca de carne da laranja no erguer foi para a brasa;
>   a boca aberta conta como cabeça nos gestos; **a B ganhou a SUA sequência do gás** (rasteira → cortina → fila funda).
> - **A correção dele: o casco NÃO é chão** (*"A nave não bate no casco, então ela pode se esconder embaixo dele"*). Na
>   F3 a nave desce sobre o casco até ~211; a fila funda termina com dois leques que ATRAVESSAM a crista e pegam quem se
>   escondeu (a memória `casco-nao-e-chao`).
> - **Anotado, sem pedido dele:** a boca cor de pêssego no quadro 4 do `tiroC`; a garganta vermelho-escura da verde no
>   erguer da B; o erguer da A (rosa) que a luta não usa mais; a camada de brilho dos destroços que escurece as nuvens
>   semitransparentes (para o cenário).
> - **O próximo, nas palavras dele:** *"continuarmos com a fase 2 da luta da serpente, onde a serpente grande entra"*.
>   Depois da luta, ele quer o CENÁRIO da arena melhorado. O START é `plans/2026-11-03-serpente-grande-START.md`.
>
> 📍 **27/10 (2) — A DESTRUIÇÃO POR PIXEL NO JOGO TODO, E A ARANHA DA CAVERNA: COMMITADAS E EMPURRADAS** para
> `origin/feat/cartas-preview`:
> - `7132126`: a haste do motor da Terminus saiu da pintura do hangar (o pedido de 26/10 à noite);
> - `159646a`: os destroços (a 1ª e a 2ª rodada abaixo, as peças e a brecha);
> - `5b0d522`: a aranha da caverna da F1;
> - `a0e5708`: as ferramentas, os testes e as folhas, sem os vídeos. O `.gitignore` ganhou o material de trabalho das
>   folhas (vídeos, GIFs, `cru/`, os quadros soltos) e os concepts da raiz, que ficam no disco, como backup;
> - os docs, com a técnica inteira no **`docs/DESTROCOS.md`** (o mapa do motor no §15, a receita no §16) e a aranha no
>   §11 do **`docs/CENARIO-VIVO.md`**.
>
> O que entrou depois da 1ª rodada (abaixo):
> - **A marca come a BORDA** (ele: *"cada tiro tira 1 px da borda do asset, para começar a deformá-lo"*): o primeiro
>   pixel vivo na linha do golpe, refeito em cada quadro da animação (a cicatriz é uma história de golpes). O que fica
>   solto cai, e a fagulha acende no pixel comido. A mancha do Guardião, a Torre sem marca e a Serpente marcando o toco
>   tinham causa (o §14 do DESTROCOS). O círculo da cabeça da Serpente foi centrado nela.
> - **As peças destrutíveis:** o cinturão da F2 e os destroços de nave levam as marcas, pela dureza do material; o
>   destroço segue indestrutível. O asteroide quebra como rocha: R2 (esfarela) nos grandes, R3 (parte) nos pequenos,
>   com os pedaços sumindo rápido (a escolha dele).
> - **A bala passa pela brecha:** ela entra no que os tiros tiraram e atravessa um túnel; a nave segue batendo na forma
>   inteira. Os chefões ficam de fora.
> - **Os chefões de carne não guardam vermelho:** os pedaços da Serpente na fusão (a morte e as mordidas) e as bordas
>   das mordidas da Serpente e do Guardião escurecem na cor do bicho.
> - **No ar, os estilhaços caem direto** (ele: *"estilhaços já quebram e caem direto"*).
> - **A aranha da caverna** (folha `folhas/2026-10-27/aranha/aranha.html`), uma silhueta preta desenhada por código.
>   Na luz da abertura ela olha a nave, vira para a câmera, corre por trás das estalactites até o canto escuro, olha e
>   vira de novo, e some (o desenho dele). Sumir no escuro é de propósito: *"ela sai do lado mais luminoso e foge para
>   as sombras"*.
>
> **Pendente dele (jogando):** o tamanho das marcas; se o círculo da cabeça da Serpente encolhe até a cabeça; os arcos
> menores e o anel em degradê da nave; a lasca do casco.
>
> 📍 **27/10 — (COMMITADO em 27/10, ver o 📍 acima.) A ESCOLHA DOS DESTROÇOS, LIGADA E ESTENDIDA AOS CHEFÕES.** Ele: *"Vou com a sua
> recomendação: A1 e A3 misto, B1, C1, D1"*.
> - **Os comuns** ficam com a A1, e a canhoneira e o cargueiro com a A3 (`PADRAO_DO_TIPO`).
> - **A recomendação também estendia os destroços aos chefões e ao golfinho, que tinham ficado de fora.** A tabela é
>   `CHEFOES`:
>   - a Serpente ganhou a D1, com as mordidas na cabeça viva;
>   - o golfinho ganhou a C1;
>   - a Torre, o Guardião e o Predador ficam com as mortes aprovadas e só levam as mordidas;
>   - o Predador e o golfinho levam as mordidas sem buraco, porque mudam de pose demais.
> - **O motor ganhou:**
>   - `vigiar`, no lugar do `vigiarChefe`;
>   - `esquecer`, para quando a arte vira outra;
>   - `acima`, para a Serpente, que está na profundidade 30;
>   - a mordida sem buraco.
> - **O chefão diz quem é** pelo `StageBoss.destrocos` (que substituiu o `fracaoVida`).
> - **Os filmes da luta inteira** são `filme/capitania`, `torre`, `serpente`, `nucleo` e `golfinho`.
> - **As marcas (ideia dele, testando no sandbox):** o pedaço grande não acompanhava o corpo que se mexe, porque o
>   buraco mora no pixel do quadro e os filmes de 26/10 congelavam o movimento. Agora:
>   - todo golpe tira pixels da face de onde veio: tiro 1, explosão 3, bomba 4 (`marcar`);
>   - os pedaços grandes só perto da morte: elite 20%, mini 20 e 10%, chefão 15 e 6%.
>   - O filme é `filme/marcas`.
> - **A assinatura da nave do jogador:** a Terminus morria igual a um kamikaze. Cada nave mantém a sua morte, e entram
>   três camadas: a sobrecarga antes, o anel de choque e a cadeia de cacos (`MORTE.assinatura`). Os filmes são
>   `filme/nave-*`.
> - **Em aberto (§13 da folha):** o tamanho das marcas jogando, e se os arcos menores e o anel em degradê ficaram bons
>   (ajustados no retorno dele). Decidido: a pupa e a mosca ficam com o respingo de carne.
>
> 📍 **26/10 (noite) — (COMMITADO em 27/10, ver o 📍 de 27/10 (2).) OS DESTROÇOS DOS INIMIGOS, EM MESA.** Ele pediu a separação dos inimigos para
> aplicar *"efeitos de dano, explosões, derrotas decentes iguais ao das naves"* e saiu: *"vai trabalhar sozinho ... até
> criar uma folha com exemplos, quando eu voltar eu analiso e decidimos"*.
> - **A separação** (`SEPARACAO` em `src/systems/morte/numerosDestrocos.ts`):
>   - as classes são comum, elite, mini e chefão, e a classe decide quanto a morte pode durar;
>   - os materiais são metal, luz, carne e biomec, e decidem as cores (as rampas novas CARNE e MEDUSA, em `pedacos.ts`).
> - **O motor** `src/systems/morte/Destrocos.ts` é um por cena, com as telas compartilhadas:
>   - seis formas de morte;
>   - as lascas por limiar de vida, com buraco de verdade (uma cópia do quadro com os pixels mordidos transparentes) e o
>     aro por material;
>   - a Capitânia como exemplo de chefão, com a vida vigiada e a cadeia de mordidas.
> - **Na cena:** `matarInimigo` e `ferirInimigo` (com o lado do tiro), `atualizarDestrocos`, e o `killBoss` da
>   Capitânia.
> - **As variações:** A1, A2 e A3 (comuns), B1 e B2 (elites), C1 e C2 (mini) e D1 (chefão). O jogo está com A1, B1, C1
>   e D1 ligados. O registry `destrocosVariantes` troca a variação, e `'hoje'` volta à morte de antes.
> - **As provas:** os filmes de `scripts/_inimigos/_filmar-destrocos.mjs` e os testes novos em `test-morte.mjs`. A
>   técnica foi para o §14 de `docs/DESTROCOS.md`.
> - **Também nesta noite (não commitado):** a haste do motor da Terminus saiu da pintura do hangar, como a do jato (spec
>   do hangar §7).
>
> 📍 **25–26/10 — UMA NAVE POR LINHAGEM, O HANGAR E A MORTE DA NAVE: COMMITADOS E EMPURRADOS** para
> `origin/feat/cartas-preview`:
> - `5c61f1c`: o jogo (as naves, o hangar, os nomes, a morte e as lascas);
> - `7af4064`: as ferramentas, os testes e as folhas, sem os vídeos, os GIFs, o `cru/` e as capturas que as folhas não
>   usam. As duas pinturas de hangar que o jogo não usa (`assets/raw/Hangar Futurista Sob a Megacidade.png` e `Hangar
>   Orbital com Dois Caças Futuristas.png`) ficaram fora, como os concepts da raiz;
> - os docs, com a técnica nova em **`docs/DESTROCOS.md`** (pedido dele: *"faça o que fizemos com a técnica de cenário
>   vivo"*).
>
> O que entrou:
> - **25/10 — os tiers saíram** (*"ainda nao consegui gostar das evoluções ... retirar os tiers e trabalhar apenas com 1
>   tipo de nave"*). A humana é uma nave só, da F1 ao fim; a alien é a manta dos chifres abertos (a antiga T2), achada
>   na Doca. As peças viraram ESTRELAS: caem em toda F1–F3 e dão só o 1-UP, e o HUD mostra as 3 no canto superior
>   direito (ideia dele). Spec `specs/2026-10-25-escada-humana-conceito-design.md` (o topo diz o que valeu; a escada
>   da "a" fica de histórico em `folhas/2026-10-25/escada/`). As decisões A–D do START de 24/10 ficaram para trás.
> - **25/10, à noite — o hangar escolhe** (spec `specs/2026-10-25-naves-do-hangar-design.md`): 4 escolhas, só visual
>   (mesma hitbox, arma e cartas). A "a" no molde da PRETA, em laranja ou preta, e o jato (a T1 antiga), na pintura
>   dele ou de OSSO. Estão em `ESCOLHAS`/`naveEscolhida`/`escolherNave` (`src/ships.ts`), e as cutscenes seguem a
>   escolha.
> - **A cena do hangar** (spec `specs/2026-10-25-cena-do-hangar-design.md`, folha `folhas/2026-10-25/hangar/hangar.html`):
>   - `HangarScene` + `src/hangar/`, entre o COMEÇAR e a F1 (os atalhos 1/2/3 do menu seguem direto para a fase);
>   - a pintura DELE em camadas (`scripts/_hangar/_camadas.mjs`), com a técnica do cenário vivo;
>   - a seta ←→ entre as naves, ↑↓ repinta, ENTER decola. Ele gostou.
> - **26/10 — os nomes (dele):** X-AELO (o jato), TERMINUS (a "a"), CHARYBDIS (a manta). A X-Aelo anima só o fogo do
>   motor (as pontas das asas piscavam).
> - **26/10 — a morte da nave** (spec `specs/2026-10-26-morte-da-nave-design.md`, folha
>   `folhas/2026-10-26/morte/morte.html`, técnica em `docs/DESTROCOS.md`):
>   - os destroços são os pixels da própria nave;
>   - cada nave com a sua: a X-Aelo se rompe, a Terminus se estilhaça, a Charybdis se desintegra;
>   - câmera lenta, o mundo andando por baixo e 3,3–3,8 s até o GAME OVER (*"ficou cinemática a morte"*);
>   - as vidas do meio lascam o casco: 24 px fixos por golpe (a medida é o golpe, não as vidas), e a cicatriz dura só
>     os i-frames.
>
> - **26/10, à noite (ele revendo o hangar):** a ponta do nariz da nave apagada ficava acesa; ela tinha ficado fora do
>   recorte, na baia. O recorte foi corrigido de forma pontual (spec do hangar §7). E as pinturas ganharam os nomes
>   dele: **CLÁSSICA** (a laranja, nas duas), **REBELS** (o osso da X-Aelo) e **UNGOLIANT** (a preta da Terminus).
>
> **Pendente dele:**
> - jogar e sentir a lasca: o tamanho e a duração, em `MORTE.golpe`.
>
> 📍 **24/10 — (CUMPRIDO em 25/10: os tiers saíram e o hangar escolhe, ver acima.) AS NAVES GUARDADAS: COMMITADAS E
> EMPURRADAS** para `origin/feat/cartas-preview`:
> - `a246573`: o jogo (a humana T0→T2, peças só se a nave ainda evolui, a T0 33×15);
> - `bf18db6`: as ferramentas, os testes e as folhas de 22–23/10, sem o `cru/`;
> - os docs.
>
> As ferramentas de teste no jogo (`_plantar.mjs`, `_testar-tiers.mjs`, `_triagem.mjs`) passaram do scratchpad para
> `scripts/_naves/`. **A próxima sessão abre na folha `folhas/2026-10-22/naves-conceito.html`** com quatro decisões
> dele:
> - A. o concept é o caminho, e qual candidata;
> - B. onde entra (no lugar da T2 ou base da escada);
> - C. confirmar a T0 33×15 jogando;
> - D. como a preta entra.
>
> Depois, perguntar se a rodada 3 (as mantas menores) vem agora ou depois, e voltar ao **H**. O roteiro, com o que
> fazer em cada resposta, está no START de 24/10.
>
> 📍 **22/10 — AJUSTES DELE NO MENU (COMMITADOS E EMPURRADOS) E AS NAVES NOVAS (RODADA 1 ABERTA).** Uma sessão de
> pequenos ajustes, antes do H (folha `folhas/2026-10-22/menu.html`):
> - **as luzes que ele marcou** (*"corrija estritamente o que eu indiquei"*): a antena da torre da esquerda apagava
>   levando o mastro e a quina do topo (o halo trocado pelo céu) → o farol apaga perdendo só o VERMELHO
>   (`apagarFarolPelaTinta` em `scripts/_cenario/luzes.mjs`); duas "janelas" que eram a quina bege das torres deixaram de
>   apagar. Correção pontual (`CORRECOES` em `_camadas.mjs`); provado que só os pixels delas mudaram (k4 e k1);
> - **o Leviatã do menu**: os degraus e o "travado" eram o `roundPixels` do Phaser (arredonda a posição para o px de
>   JOGO antes do zoom da camada HD: saltos de 5 px em 1920) → a fração vai pela origem de desenho (`leviata.ts`; medido:
>   maior salto 5 px → 1 px); a travessia ONDULA e passou de 45 s para **120 s** (escolha dele), no mesmo lugar no título;
> - **o espaço na janela**: um véu frio de bruma entre o Leviatã/planeta e a colônia (`src/menu/espaco.ts`, `ESPACO`) —
>   das três variantes (véu, nebulosa, nebulosa iluminada) ele escolheu o véu, "levemente mais densa";
> - **as naves**: análise na folha (a hitbox é fixa 21×9, a T3 só PARECE maior: 41×22 de desenho; os cascos humanos
>   laranja-claro contra o dark sci-fi). Decisão dele: **naves humanas NOVAS** (T0–T3, casco grafite, âmbar só nos
>   motores/cabine/frisos, T3 ~36×15) e **as mantas redesenhadas menores** a partir da arte aprovada. A rodada 1 (3 direções,
>   a família inteira de perfil, no tamanho final, plantada na fase) abriu nesta sessão.
> - **23/10 — ele escolheu a GÓTICA**, mas *"não existe mudança quase nenhuma entre os tiers"*: os tiers tinham saído com
>   a T2 de ASSUNTO, e o Pro prende a forma nele. Refeita como ESCADA (folha `folhas/2026-10-22/naves-escada.html`,
>   `scripts/_naves/_gerar-goticas.mjs`): cada tier descrito inteiro, sem assunto, só estilo. Capela (1 torre) → Igreja
>   (2 torres, asa-lâmina, 2 janelas) → Abadia (3 torres, canhão, 4 janelas) → Catedral (motor DUPLO, topo de catedral);
>   a luz cresce com o tier. A T3 saiu com a T2 nova de ESTILO (na T0/T1 isso copiou a T2). **Ele RECUSOU:** *"a nave
>   humana atual tem mais detalhes, essa nave gótica fica muito aquém do que eu imaginava"* (medido: ~280 px de desenho
>   contra ~440 da de hoje, casco chapado; o estilo `ship-cinza` e o "low contrast" do pedido achatavam). Rodada 1c,
>   teste de DETALHE (folha `naves-detalhe.html`): **A** = as 4 de hoje editadas juntas (`_editar-hoje.mjs`,
>   /edit-images-v2), grafite com aresta clara e torrezinhas, o detalhe de hoje, mas a T3 cresceu para 24 px; **B** =
>   nova no estilo do gunship do cinturão (placas, rosácea, motor duplo), a mais gótica, família ainda incoerente, lembra
>   inimigo. Perguntei a ele a IMAGEM do que imaginava, A/B, e detalhe × tamanho. Nada instalado nem commitado.
> - **23/10 (2) — ele não gostou da 1c** e perguntou o que o jogador procura numa nave humana. A análise: se achar em
>   meio segundo (pilar 3), ler como flecha, a conquista na silhueta, ser da colônia, peso; e o CASCO GRAFITE era a
>   causa comum (contraste 1,06–1,7× com o fundo, os tons viram quase-preto e o detalhe some). Ele aprovou o **caminho
>   A, forma primeiro**, com referências de naves conhecidas (só referência). Rodada **2a** (folha
>   `folhas/2026-10-22/naves-silhuetas.html`): três escadas em BLOCOS de cor, desenhadas por peças sem PixelLab
>   (`scripts/_naves/_silhuetas.mjs` + `silhuetas-linhas.mjs`), com a hitbox e a boca do tiro desenhadas: **caça** (a de
>   hoje com a T1 na família e a T3 de prêmio), **gótica deitada** (as torres viram o nariz em garfo, a rosácea é a
>   cabine), **pesada** (motor em cápsula, canhão à vista). Tom do casco medido no jogo real (`_contraste-jogo.mjs`):
>   osso 4,0× (pior 1,75), âmbar 3,5×, aço 2,7×, grafite 1,7× (pior 1,06). Prévia do acabamento: uma passada do
>   `/edit-images-v2` por linha (`_acabamento-previa.mjs`, 60 gerações). Pendente dele: a LINHA, o TOM e a escada.
> - **23/10 (3) — FICA A NAVE DE HOJE, MENOR, E A T3 SAI.** Ele: *"ainda acho a nave humana que temos melhor"*, *"a
>   pintura preta [a da família A] ficou ótima"*, *"meu problema inicial era achar os tiers 2 e 3 grandes demais"*,
>   *"tirar o T3 da nave humana, ele é o mais grosseiro"* (os tiers são cosméticos). **No código (`a246573`, 24/10):** a humana
>   é T0→T1→T2 (`src/ships.ts`, `BootScene` não carrega mais a T3, `sandbox/config.ts`); **só há peças se a nave ainda
>   pode evoluir** (`podeEvoluir` em `src/pecas.ts`, `TIER_MAX.humana = 2`): a humana no T2 cruza a F3 sem peças, a
>   manta (T1 na Doca) segue para o T2 na F3 — ele: *"bem lembrado"*. Testado no jogo (peças e textura por fase/tier,
>   sem erro de carga). **Arte (folha `folhas/2026-10-22/naves-encolher.html`):** encolher SEM redesenho
>   (`scripts/_naves/_encolher.mjs`: tira costuras de pixel repetido, o mesmo corte nos 17 quadros). A T2 menor foi
>   testada e RECUSADA (*"a humana T2 está ok com o tamanho"*); em vez dela, **a T0 laranja leve 33×15 (era 35×16)
>   está INSTALADA** em `public/sprites/naves/humana-t0*` (a 32×14 ficou de alternativa). **A PINTURA PRETA é um EXTRA,
>   a laranja é a original** (ele): a da A levada aos quadros animados de T0/T1/T2 (`_pintar-preta.mjs`: pixel da A
>   onde o quadro não muda, tabela hoje→A no resto, chama azul intacta) + o vidro da T1 em âmbar em todos os quadros
>   (`_vidro-ambar-t1.mjs`; o jato balança 0–2 px e o vidro piscaria), guardada em `naves/encolher/preta/` (T0 em
>   `preta-t0-33x15/`), NÃO instalada; mede 1,3× na F3 (laranja 1,8×). Pendente dele: jogar a T0 leve e dizer COMO a
>   preta entra (guardada, opção de pintura, prêmio). Obs. dele guardada: da 2a, a **pesada T0/T1 ficou "muito boa"**;
>   a T2/T3 dela, estranhas com o motor embaixo.
> - **23/10 (4) — OS CONCEPTS DELE** (dois renders do mesmo caça num hangar, laranja e grafite com âmbar): *"será que
>   conseguiríamos recriar no pixellab?"*. Sim: `/generate-image-v2` com o recorte do concept de ASSUNTO e a T2 de hoje
>   de ESTILO, 48×32 (`scripts/_naves/_gerar-conceito.mjs`, 20 gerações) deu 72 candidatas de perfil, nariz à direita,
>   fiéis (nariz de agulha, cabine-bolha, asa varrida, 2 aletas), no tamanho da T2 (41×19–24). Folha
>   `folhas/2026-10-22/naves-conceito.html` (4 escolhidas por pintura + plantadas na F3): a laranja lê como a T2 de hoje
>   (1,5–1,75×); a preta saiu escura demais (1,03–1,13×), precisa clarear o casco. Concepts e candidatas em
>   `naves/cru/conceito/`. Pendente dele: se é o caminho, QUAL candidata e ONDE entra (no lugar da T2, ou base da
>   escada inteira). Depois: motor animado (8 quadros + azul) e encaixe no quadro 44×26.
>
> 📍 **21/10 (2) — A CAVERNA DA F1 FECHOU: COMMITADA E EMPURRADA** para `origin/feat/cartas-preview` — `9864f46` (o
> jogo e a limpeza das 52 peças antigas da F1 para `assets/raw/f1-original/`), `4476e9f` (ferramentas, testes e folhas,
> sem os vídeos) e os docs. A ideia é dele ("uma passagem da F1 por uma caverna… mais emoção"), com quatro pinturas
> dele em `assets/raw/` (a Parede, o fundo, o teto, a Moldura). O que está no jogo (spec
> `specs/2026-10-21-f1-caverna-design.md`; o caminho inteiro e as lições no fim de `plans/2026-10-21-f1-caverna-rodada1.md`;
> folhas `folhas/2026-10-21/caverna/`, a atual é `vida.html`):
> - **a rocha da frente** (`frente.html`): a Parede vira uma faixa com a boca dos dois lados que passa NA FRENTE da nave
>   (depth 61), sólida, 2,5× o mundo, e cobre a tela INTEIRA por um instante — o lado de fora sai antes de o salão
>   entrar, a troca de cena e de tom fica atrás dela; a nave aparece pela AURA (a rocha POR CIMA dela a 50%, anel a 75%);
>   a saída é a mesma rocha espelhada. Recusados no caminho: o desfazer, a cortina, os olhos no escuro, a íris, a faixa
>   atrás da nave. **Vale para toda troca de cenário nova:** a arte dele na frente, sólida, a nave pela aura, a tela
>   inteira coberta — nunca fade, dissolve ou máscara animada;
> - **o salão** (12 s à vista): o teto e o chão que mordem — e NADA mais (as rochas da rodada 2 liam flutuando e saíram:
>   "as bordas já dão dano"); **o salão vivo** (`vida.html`, `src/f1/salaoVivo.ts`): brasas, bruma em 3 faixas, fachos
>   frios da abertura, halos, poeira;
> - **o roteiro** +16 s (o chefão aos 84 s); as ondas perto da rocha mudaram de hora (nenhum inimigo escondido atrás
>   dela); a mesa de cartas do meio anda com a caverna (79 s — estava presa nos 63, no fogo cruzado).
> **Pendente dele:** jogar a F1 com a caverna (e, sem pressa, a F4 de 14/10 e a F3).
>
> 📍 **21/10 — O BLOCO G FECHOU**: ele aprovou a instalação das estruturas ("ficou perfeito") → `a364e2a` (o jogo),
> `906c07c` (ferramentas, testes, folhas sem vídeos), `6da8f91` (docs), em `origin/feat/cartas-preview`.
>
> 📍 **20/10 (4) — O RETORNO DELE E A RODADA 5** (`plans/2026-10-20-f1-rodada5-chao-morte.md`, spec §7.4, folha
> `rodada5.html`; NADA commitado). Ele aprovou a pintura viva, a bruma, a invasão ("perfeita") e o chefão; reprovou a
> cordilheira ("mal colada"), o chão e tudo que pisa nele ("colado", "slopado desde o início") e as peças da rodada 3
> ("claras demais, nem parece dark sci-fi"). Medido: a rocha da pintura tem brilho 11; as estruturas 37–70; o ladrilho
> 41 e liso; todos os pés em y 206. Ele PINTOU as duas camadas do chão (`assets/raw/Valle Industrial Devastado…png` e
> `…Paisagem Montanhosa Sombria com Brasas.png`) e escolheu a ordem: o Vale atrás, a Paisagem na frente dele, as duas
> atrás das estruturas. No jogo (`src/f1/chaoF1.ts`): as faixas sem emenda, o plantio das estruturas (y 204–213), o
> entulho da frente, o primeiro plano novo (saiu o pico de gelo tingido), as brasas tremulando e a fumaça das torres,
> a queda em parallax na saída; a cordilheira e o ladrilho saíram. A morte da Torre maior (`src/f1/morteChefeF1.ts`):
> a cadeia com a explosão da queda em 84 px, o estouro de 250 px, os estilhaços da própria arte, o incêndio.
> **5b (o retorno dele):** aprovou a rodada; pediu a CADÊNCIA DE TONS (o Vale e a Paisagem estavam mais claros que a
> pintura atrás: re-tonalizados no assado, checagem em `scripts/_g/_cadencia-chao.mjs`) e tirar a "parede" da fumaça
> da explosão (a folha da cena final é cortada na borda da tela: `scripts/_g/_explosao-fonte.mjs` desfaz a nuvem antes
> do corte, nas três explosões da Torre). ✅ **APROVADA por ele em 20/10** ("agora sim, ficou perfeito"); NADA commitado.
> **Rodada 6 — as estruturas no escuro, CONCEITOS** (`plans/2026-10-20-f1-rodada6-estruturas-escuras.md`, folha
> `rodada6.html`): ele escolheu MISTURAR as cúpulas da colônia com o gótico das pinturas dele; o estilo vem da cidadela
> da pintura dele (sem contorno), o tom medido e ajustado (mediana 30; obstáculos 26), tudo plantado no jogo de
> verdade (`scripts/_g/_plantar-pecas-f1.mjs`). 21/10: ele escolheu por peça e pediu as peças MENORES → **INSTALADA**
> (`scripts/_g/_instalar-pecas-f1.mjs` → `public/sprites/f1/pecas/` + `src/f1/pecasF1.dados.ts` GERADO, `src/f1/pecasF1.ts`):
> 75% das caixas (a torre 85%), as luzes assadas em quadros (`<chave>-luz`), o pilar em 5 alturas assadas (saiu o
> `setScale`), a boca medida por torre; e os AGLOMERADOS da colônia (ideia dele) numa camada de decoração entre a
> Paisagem e as estruturas (`AGLOMERADOS_F1`). As peças antigas seguem no disco, sem registro, até a limpeza. Os alvos
> ficaram menores (a antena virou agulha): anotado para o bloco F. **Próximo: o olho dele na folha `rodada6.html`.**
>
> 📍 **20/10 (3) — ELE SAIU E PEDIU PARA AVANÇAR** (*"avance com as fases e vá montando as folhas, assim que eu chegar
> verifico tudo"*). Feito, NADA commitado, tudo à espera do olho dele na página de entrada
> `folhas/2026-10-20/f1-cenario/index.html`:
> - **Rodada 2 — a invasão, no jogo** (`plans/2026-10-20-f1-rodada2-invasao.md`): as 249 janelas apagam de fora para
>   dentro (16–58 s), o magenta acende onde o âmbar morreu, 3 holofotes e 3 armas de traçantes até caírem (26–45 s),
>   5 naves invasoras descendo (somem na névoa — a máscara das colinas não fechou), 10 explosões ao longe (a folha da
>   queda do Leviatã reduzida) deixando fogo e fumaça, a ponta da cidadela magenta aos 55 s, silêncio aos 63 s.
>   `src/f1/invasao.ts`, `ritmosF1.ts` (testado em `scripts/test-f1-invasao.mjs`), `INVASAO` em `numerosF1.ts`.
> - **Rodada 3 — as peças do chão, CONCEITOS** (PixelLab Pro com as cúpulas da cena final como referência): folha
>   `rodada3.html` com 4 por peça no tamanho de jogo, plantadas na fase. A instalação espera a escolha dele.
> - **Rodada 4 — o chefão e a subida, no jogo** (`plans/2026-10-20-f1-rodada4-chefe-subida.md`): as plumas nos 3
>   bocais acesos, a poeira da queda na decolagem, a explosão da queda na morte (no lugar da fumaça em bolinhas, só na
>   F1), a nave travada a −45° do `breakAtmosphere` à vitória.
> - ⚠️ No TREINO a mesa de cartas do meio abre logo de cara e pausa o jogo (a mesa vive na camada HD): as sondas que
>   entram pelo treino precisam escolher uma carta (`scripts/_g/_filmar-chefe-f1.mjs` faz isso); a `probe-chefao-arte`
>   velha não faz, e para antes do chefão.
>
> 📍 **20/10 (2) — A ORDEM MUDOU (decisão dele): TODO O VISUAL PRIMEIRO, A JOGABILIDADE DEPOIS → G → H → I → J → F.**
> *"vamos tratar tudo que é visual primeiro. Depois jogabilidade… prefiro alternar a F com a G"*. As dívidas visuais
> órfãs da tabela da etapa 7 entram nos blocos: as chamas e o flash do chefão da F1 → G; o painel da cutscene 2, o
> acabamento da cutscene 3, a baia do cargueiro, os cabos do chefão da F4 e a arte da rocha do minerador + `asteroid`
> → I; a silhueta do batedor do cinturão fica com o F. (No I, o item 13 — os flashes — segue aberto; o 12 era o
> subtítulo do menu, resolvido no E.)
> - **O G ABRIU** (brainstorming → spec aprovada → plano da rodada 1 → executado). Spec
>   `specs/2026-10-20-f1-cenario-design.md`: a F1 é o **perímetro da colônia de cúpulas** (a mesma que a cena final
>   mostra destruída), **caindo, tomada pelos invasores**; **UMA pintura dele** (`assets/raw/Cidadela Gótica entre
>   Montanhas Nebulosas.png`), **inteira** (429×216 — a regra dele: *"todos os fundos das fases são no tamanho
>   original da pintura, exatamente para dar o aspecto de grandeza e profundidade"*); a invasão avança pela LUZ (o
>   âmbar apaga, o magenta acende) presa ao relógio da fase; as peças do chão viram uma família (o que tem magenta é do
>   invasor e quebra); a explosão da queda do Leviatã vira fonte das explosões; a nave a 45° na subida para o zero-G.
> - **A rodada 1 está no jogo, NÃO commitada** (plano `plans/2026-10-20-f1-rodada1-pintura-camadas.md`, a execução e
>   os desvios no fim dele): a pintura com 13 faróis piscando e a cachoeira, a cordilheira tirada da pintura (2
>   peças), a bruma, o chão recolorido, a Atmosfera da F1 recalculada. As regras de luz do menu foram para
>   `scripts/_cenario/luzes.mjs` (o menu sai idêntico, conferido pixel a pixel). Sonda `scripts/_g/_probe-f1.mjs`.
>   **Espera por ele:** a folha `rodada1.html` e as quatro decisões (cordilheira, bruma, chão, deriva). Depois: a
>   rodada 2 (a invasão), cada rodada com o próprio plano.
>
> 📍 **20/10 — O BLOCO E FECHOU: COMMITADO E EMPURRADO** para `origin/feat/cartas-preview` — `9ef1347` (código e
> arte), `390d481` (ferramentas, testes e folhas, sem os vídeos e os GIFs) e `911196b` (docs). O menu é a colônia de
> Kepler à noite, a pintura dele na resolução dela (a exceção aprovada à lei do 384×216), viva e tratada, com perigo no
> ar (a tempestade, os holofotes antiaéreos, a nave vasculhando), o Leviatã de 96 px em loop, o letreiro de neon que
> desce freando nos retrofoguetes e acende (os olhos por último) e a condução numa linha só (lembrada entre sessões).
> Spec `specs/2026-10-19-menu-refeito-design.md` (aprovada 19/10), plano `plans/2026-10-19-menu-refeito.md` (executado
> 20/10; os desvios no fim dele), folhas `folhas/2026-10-19/menu/` (rodadas 2–9 e `no-jogo.html`, o menu de verdade
> filmado). **A técnica do cenário vivo ficou documentada em `docs/CENARIO-VIVO.md`** (pedido dele: serve para os
> próximos menus, as fases e as cutscenes; use no G e no H).
> - O que mudou para quem testa: durante a abertura, QUALQUER tecla (Enter também) só pula para o menu pousado; o 1/2/3
>   começam direto. `?semhd` (dev) abre sem a camada HD (o plano B, em 384×216). A sonda é `scripts/probe-menu.mjs`.
> - A lua e o emblema antigos foram para `assets/raw/menu-moon-original.png` e `menu-logo-sheet-original.png`.
>
> 📍 **19/10 — O BLOCO D FECHOU: COMMITADO E EMPURRADO** para `origin/feat/cartas-preview` — `cbe78ff` (código e
> arte), `bd8359b` (ferramentas e folhas, sem os GIFs e sem as pastas `cru/`) e o dos docs. Os GIFs e as gerações
> cruas ficam fora, para o backup; os dois PNGs `concept art …` da raiz ficaram FORA a pedido dele. O registro está no
> START `plans/2026-10-18-leviata-novo-START.md` (passos 2f e 2g). O próximo é o **bloco E (o menu refeito)**. Folhas
> do dia: `folhas/2026-10-19/leviata/rodada5|6|7.html`.
> - ✅ o nado do menu (PixMiniMax 92) APROVADO (volta no bloco E); ✅ o jogo de câmeras do capítulo 5 aprovado.
> - ✅ **a rodada 5 APROVADA** (*"concordo com todas as suas escolhas"*): o capítulo 5 sem o corpo cravado (ele
>   desaba, a explosão assada cobre tudo e a fumaça revela a carcaça DEITADA, o quadro do cap. 6); a colônia do plano
>   largo como LUZES vistas de órbita (o **núcleo**); a dorsal **+4 rasgada**.
> - Ajuste dele, feito e esperando ele ver: a explosão nasce 70 ms ANTES do contato (o focinho ainda no ar).
> - ✅ **A silhueta APROVADA** (*"a silhueta mostra que tem algo se aproximando/espreitando"*): o ARO (só a sombra com
>   o contorno frio), assado em cada largura de 28 a 72px, F2 de 40 a 60px atrás dos cascos da frota, quase parado;
>   o vislumbre do fim da F1 na frente da galáxia; NADA na F3.
> - A carcaça 82 com a dorsal JÁ ESTÁ nos capítulos 5–7 (`_gerar-sobrevoo.mjs instalar <fonte> <json>`; antigos em
>   `assets/raw/f8-sobrevoo*-original.png`).
>
> 📍 **18/10 (fim da sessão) — (CUMPRIDO em 19/10: a rodada 4 foi avaliada.) BLOCO D EM ANDAMENTO, NADA COMMITADO. ▶️ A PRÓXIMA SESSÃO COMEÇA NA RODADA 4.**
> **Nada da rodada 4 está decidido**: ele vai avaliar a leva no começo da próxima sessão. Abra com ele a folha
> `folhas/2026-10-18/leviata/cenas/rodada4.html` (com `npm run dev`). O roteiro (o que ele decide em cada peça e o que
> vem depois) está no START `plans/2026-10-18-leviata-novo-START.md`, no bloco **▶️ COMEÇAR AQUI**, no topo.
> - **Esperam a decisão dele:**
>   1. o **capítulo 5 REFEITO**, no jogo: o plano largo espelhado, o corte para o plano baixo, os quadros de impacto,
>      a cortina de ejeção do vácuo e o corpo cravado. A versão antiga está no git;
>   2. a **carcaça 82 com a dorsal da base atrás das costelas**: rasgada ou inteira. O capítulo 6 ainda tem a antiga;
>   3. o **nado do menu (PixMiniMax 92)**, já no jogo e escolhido pela folha, ainda sem ele ver no jogo.
> - **Já aprovado e no jogo:**
>   - o corpo novo (a cabeça da mandíbula 31 no tubarão 31, 0,7, emenda 42);
>   - o capítulo 4 com o Leviatã novo (edit-73 contida) e a nave com metade do tamanho na saída da ferida;
>   - a reentrada 83 sem a mancha.
> - **Depois:** a silhueta da F2/F3, a instalação da carcaça, as sondas, os GIFs e o commit (só quando ele pedir).
> - **Lições:**
>   - a troca parte da ARTE DE HOJE de cada cena, mas sem herdar traços do bicho antigo;
>   - abrir cada geração AMPLIADA antes de mostrar;
>   - os GIFs por `game.step` precisam do `Date.now` falso, porque os tweens do Phaser têm relógio próprio.
>
> 📍 **17/10 (noite) — O BLOCO C DO POLIMENTO FECHOU; TUDO COMMITADO E EMPURRADO; O PRÓXIMO É O BLOCO D.**
> - Ele aprovou jogando o primeiro plano e o destroço da F4. Escolheu as raízes D nas portas (`RaizesPorta`) e a
>   ponte nativa em duas metades, e manteve o órgão e o maquinário antigos. O rabo da F3 foi para 45s (a serpente
>   em 95s), e os itens 10 e 16 do HUD entraram. O item 15 foi DESCARTADO: a fila de inimigos unida é de propósito
>   (a carta de reação em cadeia). Detalhe no bloco C abaixo e no START `plans/2026-10-15-polimento-START.md`.
> - **Commits** `63ca5f0` (código e arte), `f39747f` (ferramentas e folhas, sem GIFs) e `f6dfc15` (docs),
>   **empurrados** para `origin/feat/cartas-preview`. Os GIFs e as tiras cruas ficam fora, para o backup.
> - **O bloco D** começa pelo START `plans/2026-10-18-leviata-novo-START.md`. Lá estão o inventário de onde o bicho
>   aparece (o menu, a silhueta da F1/F2, a cena final; as cutscenes conferidas, sem Leviatã pintado), as leis que
>   valem, a ordem proposta e as perguntas para abrir a sessão.
>
> **🗺️ O ROADMAP EM BLOCOS (17/10, com as tarefas novas dele).** Cada arte nova segue a regra dele: 3–4 conceitos numa
> folha, aprovação, depois GIF em jogo. Nada aprovado se joga fora: o antigo vai para `assets/raw/*-original.png`.
>
> - **C — fechar o polimento já analisado** (✅ FECHADO 17/10, COMMITADO e EMPURRADO a pedido dele, sem os GIFs; START
>   `plans/2026-10-15-polimento-START.md`). O próximo é o D:
>   1. ✅ 17/10 no jogo, APROVADO jogando: o primeiro plano PRÓPRIO da F4 (orgânico, quase preto, sem cruzar a
>      superfície da borda);
>   2. ✅ 17/10 no jogo, APROVADO jogando (*"a variedade e perfeição nos assets gerados me surpreenderam
>      positivamente... são mais discretos"*): item 8, o destroço cinza da F2 que aparece na F4. Virou o CASCO ENGOLIDO
>      (pele `STAGE_4_SKIN` do `DebrisSystem`, escala 1), com o destroço da F4 caído para 2/3 (sensor e mina na cadência
>      de antes). Os ossos e coágulos da mesma rodada viraram a `DerivaF4`, reduzidos e sombreados nas camadas de trás
>      (regra dele: o que vai para trás DIMINUI). Folha `folhas/2026-10-17/destroco-f4/`;
>   2b. ✅ 17/10 no jogo (escolha dele: a **D**, *"preenche bem a base e a parte de cima da porta, além de ficar
>      interessante quando estoura"*): **as portas do duto ENRAIZADAS**. `src/systems/RaizesPorta.ts` prende o par
>      chão/teto a cada `porta` no `POST_UPDATE` (depois da física, senão treme 1,4px), relendo as duas superfícies da
>      borda; fica com a `portaLasca` e sai da tela sozinho depois que a porta é recolhida. A `probe-f4-frente` cobra
>      (3 portas, desvio 0px). Folha `folhas/2026-10-17/porta-raizes/` (GIF `gif/jogo-D.gif`);
>   3. ✅ 17/10, item 7 decidido por ele: **órgão e maquinário FICAM os de hoje** (*"a animação deles fica mais real,
>      as novas ficaram muito expandidas e grosseiras"*); **a ponte nativa está no jogo**: a versão `image-to-pixelart`
>      (a que ele escolheu, com lâmpada e detalhe), redesenhada a 1,55× em DUAS METADES costuradas por corte torto
>      (`_ponte-em-metades.mjs`; o gerador para em 320px), camada com escala 0,91–1 (= os 1,41–1,55× de antes em
>      tela, convés na mesma altura). Originais em `assets/raw/f4-ponte*-original.png`. Folha `folhas/2026-10-17/nativo-f4/`.
>      O `destroco` saiu da lista com o item 8; o `asteroid` da F2/F3 segue com o bloco F;
>   4. ✅ 17/10, decisão dele: **o rabo da F3 em 45s** (era 38). O roteiro do `hazard rate 0` em diante andou +7s (a
>      serpente de 88 para 95) e o ato 1 ganhou 3 ondas novas (batedor 37,5 · kamikaze 40 · drones 42), com a mesma
>      folga de quadro vazio antes do rabo. `probe-stage3` e `probe-f3-visual` ajustadas e verdes. Falta ele jogar.
> - **D — o Leviatã novo, o mesmo bicho em toda cena** (✅ FECHADO 19/10, COMMITADO e EMPURRADO: o menu, a silhueta da F1/F2 — fora da F3 —, os capítulos 4–7 com a queda nova e a carcaça 82; START `plans/2026-10-18-leviata-novo-START.md`). O próximo é o E. Arte do corpo inteiro a partir da M2 do rabo (a nadadeira de
>   tubarão manda no movimento: escorço lateral, não rotação). Criatura animada = gerar INTEIRA → vistas → animar no
>   PixelLab. Trocar onde ele aparece: o menu (`leviathanSwimSheet`, 116², 17 quadros), a silhueta distante da F1/F2
>   (`leviathan.png`, no `Parallax`), a cena final (`f8-leviata` + `f8-leviata-lava`) e conferir se ele está pintado
>   nos fundos das cutscenes 1 e 2. ⚠️ São DOIS Leviatãs canônicos (armored = vivo e forte; biomecânico =
>   enfraquecido, o do final): o final precisa da versão enfraquecida do desenho NOVO. Aprovar por GIF em cada cena.
> - **E — o menu refeito** (✅ FECHADO 20/10, COMMITADO e EMPURRADO: a colônia de Kepler à noite, viva, com perigo e o
>   letreiro de neon; spec `specs/2026-10-19-menu-refeito-design.md`; a técnica em `docs/CENARIO-VIVO.md`). O próximo é o F.
> - **F — Fase 2: a frota e o minerador** (⏭️ 20/10: passou para DEPOIS do J — o visual primeiro, decisão dele;
>   jogabilidade; ele testa jogando):
>   1. os **batedores da frota** (as naves finas da pele do cinturão): menos naves por frota, voo de NAVE (inclinar,
>      fazer curva, em vez da senóide), atirar contra o jogador, manobra de evasão, e passar pelo jogador e sair pela
>      esquerda se não forem abatidos. São difíceis de acertar por serem finas: avaliar a hitbox. ⚠️ O `batedor` também
>      voa na F3: decidir se a mudança vale só para a F2. Medir o tiro para pressionar sem punir;
>   2. a **rocha do elite minerador** destoa da F2 e é grande demais: diminuir, ou prendê-la a um canto ou a um
>      pedaço maior de asteroide (arte nova). Fazer junto com o `asteroid` do item 7.
> - **G — Fase 1: a arte do cenário** (✅ FECHADO 21/10, aprovado por ele — "ficou perfeito" — e COMMITADO + EMPURRADO:
>   `a364e2a` o jogo, `906c07c` as ferramentas/testes/folhas sem os vídeos, `6da8f91` os docs; rodadas 1–6 em
>   `plans/2026-10-20-f1-rodada*.md`, spec `specs/2026-10-20-f1-cenario-design.md`, folhas
>   `folhas/2026-10-20/f1-cenario/`. A LIMPEZA foi feita em 21/10, a pedido dele (commitada em `9864f46`): as 52 peças e
>   camadas antigas da F1 — `building*`, `silo*`, `radar`, `base*`, `turret*`, `wreck*`, `spire*`, os `*-anim-*` delas,
>   `paint-bg-f1`, `skyline*`, `comet-sky*`, `mtn-mid*`, `ground-tile` — foram com `git mv` para
>   `assets/raw/f1-original/`, e os registros mortos saíram do `BootScene`/`TerrainSystem`). Era: os pilares, torres, silos e cidades leem como gerados e mal colocados; e a
>   cordilheira não ficou como ele queria (perguntar a referência ANTES de gerar). Refazer arte E composição. A técnica
>   do menu (`docs/CENARIO-VIVO.md`) é o ponto de partida: camadas, luzes que apagam limpas, volume, perigo, tudo em
>   função do relógio.
> - **G+ — a caverna da F1** (✅ FECHADA 21/10, ideia dele, COMMITADA e EMPURRADA: `9864f46`, `4476e9f`; ver o 📍 de
>   21/10 (2) acima). Em 27/10 ganhou a aranha (✅ COMMITADA: `5b0d522`).
> - **Os extras de 22–27/10, fora dos blocos, pedidos por ele** (✅ todos COMMITADOS e EMPURRADOS, ver os 📍 do topo):
>   - as naves: uma por linhagem, a cena do hangar, os nomes;
>   - a morte da nave, a lasca do casco e a assinatura;
>   - a destruição por pixel no jogo todo: os inimigos, os chefões, as peças do cinturão e a bala pela brecha
>     (`docs/DESTROCOS.md`).
> - **S — a luta da Serpente** (28/10, do retorno dele jogando; ANTES do H; ver o 📍 de 28/10 no topo): a posição mais
>   à direita, a estrela trocada por uma marca orgânica da cabeça vulnerável, a investida como o centro da luta, e a
>   luta mais difícil (*"É um dos bosses mais fáceis"*). A fusão (as três mordidas, sem a estrela) já entrou em 28/10.
>   **S1** (a arena e a luta) implementado em 28/10, sem commit; ele reprovou o MOVIMENTO em 29/10 (o desenho ainda
>   deslizava) → **S1b** (ela vive no casco: a chegada que explode, o corte, o bote por baixo do casco com o erguer, a
>   chuva tripla e uma cor por cabeça, a fusão surgindo do rombo) implementada em 29/10, sem commit; ele REVIU à noite
>   (ficam a explosão, a chuva, o erguer no rombo; a sombra que escondia o corpo sai) → a aparição nova depois do bote,
>   esperando a escolha dele em `serpente-casco/revisao/revisao.html` → **S2** (a fusão nova, solta do casco) → **S3** (os outros gestos).
>   (02–03/11: a de 3 cabeças FECHADA no jogo. 03/11 (2): o S2 virou a **ENGUIA COLOSSAL**, spec
>   `specs/2026-11-03-serpente-grande-enguia-design.md`; a escolha da cabeça espera ele em
>   `folhas/2026-11-03/enguia-cabeca/cabecas.html` — ver o 📍 de 03/11 (2) no topo.)
> - **H — efeitos de imersão por fase** (✅ 09/11, commitado e empurrado: F1 e F2 ficaram como estavam, os golfinhos da
>   câmara B FECHADOS, a enguia em cilindro no Ato 1 da F3 — falta só o ok dele à versão escura e rápida; ver os 📍 de
>   09/11 no topo. O texto abaixo é o pedido original; START `plans/2026-11-09-bloco-h-START.md`, registro):
>   - F1: mísseis caindo do céu nas camadas de trás, e meteoros (⚠️ fora do salão da caverna, ~42–58 s: o que fica
>     abaixo do fundo do salão, −83, some atrás dele sozinho; o que ficar acima precisa da máscara inversa da caverna);
>   - F2: a silhueta do Leviatã NOVO passando ao fundo, distante (depende de D);
>   - F3: o verme descartado (ou outro inimigo) como silhueta entre as nebulosas. Só como cenário: o elite 63-3
>     continua cancelado;
>   - F4: o golfinho como silhueta em algumas câmaras.
>   Depois de G, porque os efeitos da F1 moram nas camadas que G vai refazer. Ele está aberto a mais ideias. A técnica
>   do menu (`docs/CENARIO-VIVO.md`) é o ponto de partida: camadas, luzes que apagam limpas, volume, perigo, tudo em
>   função do relógio.
> - **▶️ I — os itens 9 a 16 da análise de 14/10** — O ATUAL desde 09/11, em 3 etapas: **1 ✅ as explosões** (os itens 9 e
>   14, commitada e empurrada) → **2 ▶️ os flashes de tela cheia** (o 13; START `plans/2026-11-09-bloco-i-etapa2-START.md`)
>   → **3 a tela final** (o 11). O 15 saiu de vez em 09/11 (*"eles andam em enxames"*). Registro:
>   (✅ 17/10: o 10 e o 16 APROVADOS por ele; o 15 DESCARTADO por ele: a fila unida
>   é DE PROPÓSITO (*"pela card de reação em cadeia, além de ser mais prazeroso entrar em cadeia"*), testado e desfeito;
>   folha `folhas/2026-10-17/bloco-i/`; o 10 e o 16 foram COMMITADOS com o bloco C, em `63ca5f0`. Faltam o 9, 11, 13 e 14, que pedem arte ou decisão): a fumaça de bolinhas dos chefões, os rótulos "(LEGACY)/(NEW)" do HUD,
>   a tela final, o subtítulo do menu (✅ resolvido no E: o REMASTERED ficou como texto, acendendo depois do
>   letreiro), os flashes de tela cheia, a explosão chapada da cutscene 1, os
>   drones encavalados e as setas das dicas.
> - **J — o pós-processamento**, por último, porque ele trata toda a arte que os blocos acima vão trocar.
>
> **Pendente dele, sem pressa:** jogar a F4 da rodada de 14/10 e a F3 inteira (já com o rabo novo).
>
> 📍 **15/10 — (CUMPRIDO: empurrado em 17/10.) O POLIMENTO F1–F4: BLOCOS A E B APROVADOS E COMMITADOS (não empurrados).** Em 14/10 ele pediu uma análise
> do que polir em F1–F4 e nas cutscenes antes de um pós-processamento. São 16 itens com a causa medida:
> `folhas/2026-10-14/polimento/index.html`.
> - **Bloco A** (*"deu um ar de mais polido"*):
>   - as silhuetas `derelict` saíram da F4;
>   - a F3 perdeu os cascos e o cinturão da F2, e as pontas do `belt`/`belt-2` foram esfareladas;
>   - a `costela` ficou com os tendões recuados;
>   - as faixas C e B foram roladas meia peça, com a costura por inpaint. Os degraus do duto são jogo e não mudaram.
>   - Originais em `assets/raw/*-original.png`.
> - **Bloco B** (aprovado por GIF): o esfíncter nasce 80px depois do pilar da junta, que cortava o corpo dele, e
>   continua ATRÁS da borda (na frente foi testado e reprovado por ele). Ganhou raízes B à mão. O pilar da soleira
>   ganhou a trepadeira B, que pertence ao pilar (`juntaVestida`), e o tubo de gás sai de dentro dela (escolha dele).
> - **Rebalanceamento:** o rabo da F3 *"chegou rápido demais"*. Medido: 38,2s, igual ao roteiro desde 27/08. A opção é
>   ~45s com o ato 2 empurrado, para decidir junto com o rabo colossal.
> - **Commits:** `50ef5e9` (código e arte), `a3bca24` (ferramentas e folhas) e o dos docs. Os `jogo-*.gif` e as tiras
>   cruas ficaram fora, para o backup.
> - **Próximo, o bloco C:** o rabo colossal (item 6, *"um leviatã espacial que você consegue voar dentro"*), o
>   primeiro plano PRÓPRIO da F4 e os itens 7 e 8. Depois os itens 9–16 e o pós-processamento.
> - Porta: o START `plans/2026-10-15-polimento-START.md`. **Pendente dele, sem pressa:** jogar a rodada de 14/10 da F4
>   e a F3 inteira.
>
> 📍 **14/10 (2) — A RODADA NOVA DA F4 ESTÁ NO JOGO; ELE AINDA NÃO TESTOU.** Ele mandou implementar (*"pode
> implementar"*), e o plano `plans/2026-10-14-f4-rodada-esporos.md` foi executado inteiro no mesmo dia: o **Tubo de
> esporos** (o leque de 6 e 5 que freia, paira e anda com a parede; a nave a 60% do teto por 2,5s, renovando sem somar;
> os grãos verdes na nave; o tiro atravessa), o **pé de raízes** (afunda 5px), o **buraco só na borda ou numa mesa**
> (colunas 280–360 — não 250, porque o buraco anda com a superfície), a Larva com **tranco na chegada e na saída**, a
> **pupa P1 que treme**, a **mosca desorganizada**. De quebra, o teto dos Propulsores parou de prender o Dash. Tudo
> verde (regras, a sonda da F4 com 32 checagens, as sondas de sempre, o build). **Ele viu os GIFs e calibrou** (mesma
> sessão): a lentidão em **60%** (*"punitiva"*: a nave voa a 40% do teto) e a soltura dos esporos **orgânica,
> desorganizada e para cima** (desenho dele) — `esporosDoPulso`: cone de ±60°, velocidade/freada/atraso sorteados,
> param de rente à boca a ~70px e sobem devagar; os GIFs `jogo-tubo*-nuvem.gif` mostram. **Esperam por ele:** os GIFs
> (`folhas/2026-10-14/f4/jogo-*.gif`, ~8–11 MB cada, zoom 1), o sandbox e a F4. **Decididos por ele depois:** o Dash
> se livra da lentidão (*"pode deixar"*), e o buraco ganhou **rachaduras de lava** para destacar na câmara A
> (`folha-buraco-lava.png`, `jogo-larva-*-lava.gif`). A porta é o START
> `plans/2026-10-14-f4-rodada-START.md`. **Commitado e empurrado em 14/10** (`31b8fac`, `1f8fbfa`, `e697868`; os `jogo-*.gif` ficam fora, para o backup).
>
> 📍 **14/10 — (CUMPRIDO em 14/10 (2): a rodada foi implementada.) ELE TESTOU A F4; A RODADA NOVA ESTÁ DESENHADA (spec §9) E PLANEJADA, MAS NÃO IMPLEMENTADA** (ele: *"pode
> escrever a spec e o plano, implemente depois"*). O que ele decidiu: **o Tubo solta ESPOROS** (sem dano: a nave fica
> 40% mais lenta por 2,5s, renova sem somar; o tiro atravessa; eles freiam, pairam com balanço mínimo e andam com o
> cenário) e ganha um **pé de raízes à mão** que o prende à borda (fica NA BORDA, não nas mesas: *"deixando pouco
> espaço para desvios"*); **o buraco da Larva só abre na face da borda ou de uma mesa, nunca na pintura do fundo, nem
> no duto** (*"o verme tem que sair da borda"*), e ela chega e sai por um tranco; **a pupa é a P1** (crisálida em
> anéis, à mão) e treme antes de eclodir; **o esporo é o G4** (gerado); **a mosca** nasce num rumo sorteado e voa
> tremendo. Aprovados: a mecânica e a quantidade da Larva, as variações, o buraco e a cicatriz à mão. Folhas do dia:
> `folhas/2026-10-14/f4/` (`folha-`/`detalhe-` `pupas`/`esporos`). ⚠️ Decisão minha para ele confirmar jogando: o Dash
> não é freado pela lentidão. **Os GIFs de 13/10 (~146 MB) ficam**: não entram na produção, vão para um repositório de
> backup no GitHub, só no final de tudo. **Anotado no GDD (§4 Modos):** o MODO COMPETITIVO por níveis (ideia dele, de
> um teste no sandbox; *"só anote e continuamos na altura certa"*). NADA commitado (13/10 + 14/10 no disco).
>
> 📍 **13/10 — (CUMPRIDO em 14/10: ele testou e a rodada nova saiu dali.) A FATIA F4 ESTÁ NO JOGO, COM A ARTE E OS GESTOS; ELE AINDA NÃO TESTOU.** Ele escolheu nas folhas e nos
> GIFs encenados e ficou com **as DUAS variações de cada elite** (*"ficaram ótimos, podemos deixar as duas variações"*;
> da Larva: *"gostei dos dois… podemos usar a variação, como vamos fazer com o tubo"*): Larva **A** (do conceito) e
> **D** (a broca), Tubo **C** (coroa de dentes) e **D** (craca dupla) — alternam pela ordem de nascimento na fase. O
> plano (`plans/2026-10-13-frente-b-fatia-f4.md`, 9 tarefas) foi executado no mesmo dia: regras puras + números, os
> gestos crus do PixMiniMax instalados (201 quadros), `Larva.ts`/`Buraco.ts`/`Pupa.ts`/`Tubo.ts`, as 6 entradas no
> `STAGE_4` (cada uma no lugar de uma onda), `larva`/`tubo`/`mosca` no sandbox (a F4 do sandbox ganhou a borda de
> 16px). Verde: `test-elites-regras`, `probe-elites-f4` (25), `probe-elites`, `probe-elites-f3`, `probe-stage4`, build.
> ⚠️ `probe-f4-moldura` e `probe-f4-golfinho` JÁ quebravam antes (chamam API que não existe mais) — não são régua.
> **O buraco, a pupa, a mosca e o tiro do anel são RASCUNHO à mão** (`scripts/_elites/_mao-f4.mjs`).
> **Esperam por ele:** os 4 GIFs em jogo (`folhas/2026-10-13/elites/f4/jogo-*.gif`), o sandbox e a F4 inteira — e três
> perguntas: a densidade do anel do Tubo na fase, se 2 pupas × 3 paradas é mosca demais, e a arte das peças à mão.
> NADA commitado (ele pede). Detalhes e knobs: o START de 13/10.
>
> 📍 **12/10 (3) — (CUMPRIDO em 13/10: as folhas saíram, ele escolheu, o plano foi escrito e executado.) A FATIA F4 TEM O DESENHO APROVADO (só o desenho: nenhuma arte, nenhum código, nenhum plano).**
> Brainstorming de sete perguntas com ele; a spec é `specs/2026-10-12-frente-b-fatia-f4-design.md` e a porta é o START
> acima. **Larva Mecânica** (vida 12): abre um BURACO no fundo e sai dele, faz ziguezague na metade direita (3
> paradas), em cada parada PÕE 2 PUPAS, e sai perfurando outro buraco. A pupa (ideia dele) morre com um tiro — *"corta
> o ciclo"* — ou eclode em 2s numa MOSCA que voa na nave; não explode por proximidade. Aparece 1× na 1ª câmara e 2× no
> duto; **na caixa torácica (o lugar do golfinho) não entra**. **Tubo Pulsante** (vida 10): preso à parede, rola com
> ela (~4,6s na tela), incha e PULSA um meio-anel de 7 tiros com vãos, 2× por passagem — virou o atirador da fase e não
> solta inimigos. Aparece 1× na 1ª câmara e 2× no aperto da caixa torácica (t=50 a 68), chão e teto. Cada entrada toma
> o lugar de uma onda comum. **Próximo:** as folhas de candidatas (Larva COMPACTA ~40px do conceito nº 14; Tubo ~36×28
> do nº 12), em jogo → ele escolhe → o plano de implementação → comportamento → gestos → GIF. ⚠️ O conceito da Larva é
> um corpo longo, da família da serpente cancelada: ela é desenhada curta. A spec e o START estão commitados e empurrados (`243f931`).
> **Pendente dele, sem pressa:** jogar a F3 inteira (o ato 2 sem elite).
>
> 📍 **12/10 (2) — A LULA GANHOU GESTOS E A FUGA — APROVADOS (ele, depois de ver em jogo: *"boa, ficou ótimo"*).** Ele testou no sandbox: *"a primeira skill
> dela ficou ótima com o lock and shoot, mas precisamos fazer as animações de idle, ataque, stealth etc"*. Feito no
> PixMiniMax a partir do sprite aprovado (`_lula-base.mjs`: os 41×41 num quadro 80×80; 2 takes por gesto, 1 geração
> cada): **idle** (paira), **ataque** (os tentáculos abrem em estrela e fecham de golpe) e **foge** (afina e dispara
> para longe). `_instalar-lula-anims.mjs` assa os takes escolhidos por mim (idle-1, ataque-2, some-1 — trocar é a
> constante `CLIPES`) numa caixa 53×53, na paleta do sprite aprovado, com o pontilhado no fim do `foge` →
> `elite-cacador-{idle,ataque,foge}-N.png`. No jogo o quadro sai do relógio do estado (`cacadorQuadro` em
> `elitesRegras.ts`, filas esticadas pela duração de cada estado): SURGE = o `foge` ao contrário, MIRA = idle vai e
> volta, TRAVA = abre a estrela (o aviso), RAJADA = fecha, SOME = recolhe e foge sob a tinta. **A 3ª saída virou a
> FUGA** (ideia dele: *"ela pega impulso com os tentáculos e depois estica eles, fugindo … para marcar a terceira e
> última fuga"*): estado `fuga` (0,95s) — impulso de 0,35s enrolando os tentáculos (ainda atingível), depois solta a
> CORTINA e voa esticada para cima-esquerda a 320 px/s, SEM corpo (decisão minha; ele viu e não objetou), desfazendo-se; clipe
> `escapa` (take 1 de 4; `gif-fugas.gif` compara os quatro). Spec F3 §2.4. Aprovados os gestos, o pontilhado antigo (os 12
> `elite-cacador-{surge,some}-N.png`, as animações deles no `BootScene` e a seção deles no `_instalar-f3.mjs`) saiu. **Para ele ver:** `gif-lula-gestos.gif` (em jogo, velocidade real), `gif-takes.gif` (os 6 clipes
> lado a lado) e `instalada-conferencia.png`. **Também nesta sessão:** o `carregar()` do sandbox passou a descartar
> inimigo que saiu do jogo (a montagem salva dele tinha a serpente e não a lula); e a sonda `probe-elites-f3` passou a
> vigiar o 1º ciclo de DENTRO da página — a falsa falha das "6 agulhas" acabou (3 de 3).
>
> 📍 **12/10 — O ELITE DO CASCO FOI CANCELADO E RETIRADO; A F3 FICA SÓ COM A LULA.** Ele, antes de testar: *"não
> conseguimos chegar num inimigo interessante para ser acrescentado, a serpente saiu muito do que eu esperava. Ela mais
> parece um boss ou miniboss do que um novo inimigo, quero retirar completamente ela do jogo e da produção. A lula é
> mais interessante para a F3 … a fase 3 fica com 1 novo apenas"*. **A regra de 2 elites por fase tem agora uma
> exceção: a F3 tem 1.** ⚠️ É a ELITE (a 63-3, o posto `tentaculo`) — o CHEFÃO da F3, a Serpente do Casco
> (`BossSerpente`, `serpente-*.png`), e a Sentinela Orbital da F2 não foram tocados. **Saiu:** `Tentaculo.ts`,
> `tentaculoQuadros.ts`, as regras e os números dela (`elitesRegras.ts`, `numerosElites.ts`), os 51
> `elite-tentaculo-*.png` e o `elite-espinho.png`, o posto no sandbox, a metade dela em `probe-elites-f3` e
> `test-elites-regras`, a cena dela no `_gif.mjs`, os 14 scripts só dela (`_instalar-sentinela`, `_sentinela-*`,
> `_serpente-*`, `_tentaculo-v2..v5`, `_cena-casco`, `_folha-serpente-inteira`, `_folha-f3c`) e as receitas dela em
> `_gerar-f3`, `_mao-f3` e `_folha-f3`. Com ela saiu o que só ela usava: `corposElite` (o corpo que absorve tiro),
> `velChao` e o gancho `noChao`. **No roteiro da F3** as entradas de t=63,5 e t=75 saíram e **voltaram os batedores de
> t=64 e os kamikazes de t=67** (os que tinham cedido o lugar em 07/10). **Ficou como arquivo:** as folhas e os GIFs em
> `folhas/2026-10-05..11/elites/` e o que está na biblioteca do PixelLab. Conferido: typecheck, `test-elites-regras`,
> `probe-stage3` (F3 de ponta a ponta). `probe-elites-f3`: tudo verde menos a contagem da rajada, que falhou 2 vezes em
> 3 (contou as agulhas de dois ressurgimentos) — é a intermitência de tempo real já anotada em 11/10, não a lula; vale
> passar essa metade para o relógio manual. **Próximo:** ele joga a F3 inteira (a lula no ato 1; o ato 2 sem elite —
> ele diz se as ondas devolvidas bastam); os anotados da lula de 07/10 (a leitura no ato 1, a cor das agulhas, a tinta
> parada); a F3 fecha → **F4** (Larva Mecânica + Tubo Pulsante) → frente C. Tudo commitado e empurrado em 12/10 (`origin/feat/cartas-preview`), a pedido dele.
>
> 📍 **11/10 — (SUPERADO pelo 📍 de 12/10: ela foi cancelada antes do teste.) A SERPENTE DO CASCO ESTÁ NO JOGO, com a sequência inteira (ele ainda NÃO testou).** Ele viu os GIFs e
> decidiu: giro de **25°**, **o bote FERE**, e os espinhos em **2 trios com o vão no meio** (saiu o do meio; o 2º sai
> 0,33s depois — a nave parada fica no vão). A falha que ele circulou entre a beirada do casco e a criatura era o corte
> RETO do demo contra uma beirada de placa que varia 0–2px: ela passou para **TRÁS das placas** (depth −76) e é a placa
> que a corta. Os 51 quadros entram ASSADOS já girados e escurecidos (`scripts/_elites/_instalar-sentinela.mjs` →
> `src/data/tentaculoQuadros.ts`); o `Tentaculo.ts` foi reescrito (gomos, rachadura e meia-lua saíram), no posto
> `tentaculo` até ele escolher o nome. `probe-elites-f3 tentaculo` 10/10, `test-elites-regras` e typecheck verdes.
> **AS 3 COISAS PARA ELE OLHAR NO TESTE** (sandbox, fase 3, "serpente do casco"; GIF em
> `folhas/2026-10-11/elites/gif-serpente-casco.gif`): **(1) ela SOME no fundo escuro** — o corpo é quase preto e os
> demos a mostravam sobre a nebulosa laranja; a arte não foi mexida; **(2) ela fica PARADA na tela**, não rola com o
> casco — o ciclo inteiro (~5,9s) não cabe na travessia (o casco anda ~500px); **(3) um ciclo por aparição** — afunda
> e vai embora. Spec: §3.4 (em teste). Nada empurrado desde `2ccd49c` (07/10). Porta: o START de 11/10.
>
> 📍 **10/10 — O TENTÁCULO VIROU A SENTINELA DO CASCO (em avaliação; ele ainda não viu os últimos GIFs).** De 08 a
> 09/10 o Tentáculo virou a **SERPENTE 63-3** (Pro, gerada INTEIRA — o fluxo criatura inteira → vistas → animar) e
> passou por rodopio, giro amarrado, esticada e o "bote que se torce" (commits até `ff883ee`). Em 10/10 ele abandonou
> as trajetórias (*"a serpente da animação não tem nada a ver com a que eu escolhi"*) e pediu *"uma skill mais
> simples, que mostre o corpo dela inteiro"*: ela SOBE de trás da crista **metade escondida**, BALANÇA, os espinhos
> acendem (vermelho escurecido) e saem **3 trios retos na nave** com vãos, BALANÇA, dá o **BOTE** (ele gostou) e
> AFUNDA. Todo gesto é PixMiniMax da 63-3 no lugar. Último pedido: a criatura girada no sentido horário para o bote ir
> na nave — GIFs com **0°, 15° e 25°** em `folhas/2026-10-10/elites/sentinela/`. Spec: §3.4 (em avaliação) da
> `specs/2026-10-06-frente-b-fatia-f3-design.md`. No jogo nada mudou (o `Tentaculo.ts` de 07/10). Em aberto: ângulo,
> tamanho, se o bote fere, e a regra do casco para ela. Nada empurrado desde `2ccd49c` (07/10). Porta: o START de 10/10.
>
> 📍 **07/10 — A FATIA F3 ESTÁ JOGÁVEL.** Nenhuma arte de 06/10 ficou. O **Caçador virou a LULA** (Pro nº 15, 85%) que
> some soltando **TINTA** à mão, assada em quadros (sopro, sopro, e a CORTINA na saída; por cima dos inimigos, por
> baixo de todo tiro). O **Tentáculo ganhou a REGRA DO CASCO** (a pergunta dele: *"como ele surge do casco sem ser
> arrastado?"* — o que toca o casco anda com o chão; o que está solto anda na tela). Spec emendada, plano
> `plans/2026-10-07-frente-b-fatia-f3.md` (Tasks 1–7), `probe-elites-f3` 20/20, roteiro da F3 com os dois. Esperam o
> olho dele: os GIFs `folhas/2026-10-07/elites/gif-cacador.gif` e `gif-tentaculo.gif`, e a **leva nova do Tentáculo**
> (`folha-tentaculo-2.png` e `-inteiro.png` — o jogo usa a provisória à mão até ele escolher). Porta: o START de 07/10.
>
> 📍 **06/10 (fim) — O PONTO MARCADO: ELE ESCOLHE A ARTE DA F3.** Tudo commitado e EMPURRADO. Spec
> `specs/2026-10-06-frente-b-fatia-f3-design.md` (brainstorming com ele: o Caçador some DE VERDADE, a mira segue e
> TRAVA, ressurge só à direita; o Tentáculo é o desenho DELE — bote sob a nave, mergulho por trás do casco, volta longe
> e solta a MEIA-LUA; só a cabeça fere, corpo em gomos). As folhas `folhas/2026-10-06/elites/folha-cacador.png` e
> `folha-tentaculo.png` (na nebulosa e no casco reais) com MÃO × PRO × FLASH. Depois da escolha: a arte final → o
> plano → comportamento → GIF. A porta de entrada é o START de 06/10.
>
> 📍 **06/10 — A FATIA F2 DOS ELITES FECHOU (aprovada por ele).** Ele analisou o v3 e pediu menos punição: a rajada do
> drone espaçada, 5 estilhaços, o leque de 2; os canos da sentinela acompanhando o corpo (o instalador mede o
> deslocamento por quadro). Novidades dele: o **escudo com VIDA** (8 por ciclo, quebra e volta inteiro no próximo
> ABRIR) e os **TIROS DESENHADOS** (folha `folhas/2026-10-06/elites/tiros/`): a minigun M-C, um tiro de cada um dos
> DOIS canos; o balaço P-A do canhão de cima (provisório — ele não escolheu, aprovou no jogo); o cristal C-C do drone e
> os estilhaços em losango C-A; a varredura com ~7 tiros em 100°. GIFs finais: sentinela v7, drone v5. Regra nova na
> memória: *elite pressiona sem punir* (a fase já tem o resto). Próximo: a **fatia F3**.
>
> 📍 **05/10 (fim) — O PONTO MARCADO: ELE ANALISA O v3.** Tudo commitado e EMPURRADO (`feat/cartas-preview`, sem merge).
> Esperam o olho dele: `folhas/2026-10-05/elites/sentinela-orbital-v3.gif` (a luta nova: a bola pesada do canhão de
> cima alternando com o leque da minigun; a sobrecarga varrendo) e `drone-mineracao-v2.gif`; depois jogar o sandbox,
> a F1 e a F2. Os números em `src/data/numerosElites.ts`. A porta de entrada é o START de 05/10 (o ponto, a frente B
> em uma tela, o que a sessão fez, o anotado, como testar e as lições). Depois do aval: a fatia F3.
>
> 📍 **05/10 — a FRENTE B começou — a fatia F2 dos ELITES está jogável.**
> Brainstorming com as duas folhas de conceito dele (na raiz: `concept art Inimigos.png` e `concept art de Inimigos
> Sci‑Fi.png`) → spec-mãe `specs/2026-10-05-frente-b-elites-design.md`: **2 ELITES por fase** (F2–F4; a F1, fase do
> flap, só ganha ONDAS MAIORES), **mob elite NO FLUXO** (aparece 2–3×, a 1ª sozinho; nunca segura o relógio — *"o que
> eu procuro são mais inimigos atirando contra"*). Elenco: F2 **Drone de Mineração** (minera num asteroide → acorda →
> vem atirando → autodestrói; morto no pisca não explode) e **Sentinela Orbital** à la droideka (rola → abre com
> ESCUDO frontal → atira → fecha; 3 ciclos e vai embora) · F3 Caçador de Vácuo (nebulosa) e Tentáculo do casco · F4
> Larva Mecânica e Tubo Pulsante. (O Carrapato saiu: colado na nave ficaria com ~10px.) **Feito (plano
> `plans/2026-10-05-frente-b-fatia-f2.md`, Tasks 1–9):** as regras puras (`src/elitesRegras.ts`, `test-elites-regras`),
> os números num endereço (`src/data/numerosElites.ts`), os padrões de tiro (`PadroesDeTiro`), o **dano em inimigo por
> UM caminho** (`GameScene.ferirInimigo` — tiro, bomba e cartas perguntam ao escudo), a base de elite
> (`src/entities/elites/`), o asteroide minerável, os dois elites, o sandbox (eles entram na montagem; as medidas contam
> os BLOQUEIOS), a sonda `probe-elites` e o roteiro: a F2 vai a ~97s (drone 13s, sentinela 64s, os dois no ENXAME) e a
> F1 ganhou volume. **A ARTE (Task 10, escolhas dele):** drone C (reduzido a 70%), rocha D regerada maior (80×71) com
> a pedra ESCURECIDA por script (`_elites/_tratar.mjs`), o drone trabalhando DENTRO da cratera (o rabisco dele — a rocha
> deixa passar o tiro na faixa do drone, senão a janela de matar antes sumia), sentinela roda R3 + aberta A, o escudo
> desenhado à mão; animações PixMiniMax (minerar, alerta, voo, abrir/fechar). **2ª rodada (pedidos dele depois do 1º
> GIF):** a rocha refeita INTEIRA (a A encostava no quadro de 80px: corte reto + lasca) → a **rocha 1** (80×78, mais
> arredondada); o **alerta com o OLHO ACENDENDO** (pixel a pixel, e aceso no voo); a sentinela **S2 com PROPULSORES**
> (*"pernas no zero absoluto ficou slopado"*) com pairar / disparo / sobrecarga / abrir-fechar animados; e a
> **SOBRECARGA** (a 2ª janela vulnerável: o escudo cai e ela cospe uma espiral). GIFs `*-v2.gif`. **Pendente:** ele
> julgar os GIFs v2 e jogar. **Sugestão dele, anotada:** o tiro do drone virar CRISTAIS laranja (a cor que ele minera).
> **3ª rodada:** o primeiro plano ATENUA (25%) com elite em cena; as luzes da S2 acalmadas (canhão e minigun de volta ao
> metal — copiados do quadro parado —, o interior pela metade); e a LUTA da sentinela refeita como a do golfinho
> (*"está soltando muita coisa"*): o fogo ALTERNA a bola PESADA lenta do canhão de cima (a `bulletOrb`) e o LEQUE leve
> da minigun; a sobrecarga virou a minigun VARRENDO de cima para baixo — ~14 tiros por ciclo (eram ~50). GIF
> `sentinela-orbital-v3.gif`.
> **Rebalanceamento:** o elétrico desfazer o escudo (ADIADO por ele). As sondas `probe-stage2` (a nave parada morre aos
> 37s) e `probe-chain` (o chefão da F1 fica vivo) já falhavam em 04/10 — conferido na linha de base, não é da frente B.
>
> 📍 **04/10 — o ponto anterior: começar a FRENTE B.** Tudo da sessão está APROVADO, commitado e
> empurrado (`feat/cartas-preview`, sem merge) — nada pendente de olho dele. A porta de entrada é o START de 04/10
> (o que se sabe da frente B, o que a sessão fez, o anotado para o rebalanceamento, como testar e as lições). Além do
> abaixo, no fim da sessão: os **TIROS BASE das duas naves viraram LASER** 7×1 à mão, sem o halo (*"ficou perfeito"*;
> `folhas/2026-10-04/tiros/`); o **T1 humano ganhou EXAUSTÃO** (antes eram luzes piscando — `folhas/2026-10-04/exaustao/`);
> os **Propulsores deixam o jato AZUL**; e os clipes do Arquivo ficaram sem a rocha na frente.
>
> 📍 **04/10 — O 2º LOTE DAS PEÇAS + O MÍSSIL NA TECLA:** commitado e empurrado (`feat/cartas-preview`,
> sem merge). Os tamanhos dele: flare 75% · eletrificado 75% · queimando 75% (a faísca saiu). Em jogo: **elétrico =
> o raio em código estalando ~0,4s no corpo e DEPOIS o anel #29** (*"agora sim ficou ótimo"*); **queimando = a chama
> por cima, sem tint**; a explosão do míssil alien **repintada na manta**; a lata do flare animada. O **MÍSSIL deixou de
> ser automático** (*"apelão demais"*): tecla **Q** (clássico **V**), recarga 8s (×2: 5s), e a SAÍDA cai da barriga,
> estabiliza virando o nariz e acende rápido no alvo. Spec do catálogo §4.3 e §5.1e; GIFs em `folhas/2026-10-04/pecas/`.
> **E o TRANCO do tiro pesado** (pedido dele: *"o eletrificado pausa o movimento e o tiro pesado dá uma jogada para
> trás"*): ~8px por acerto, no máx. 1 a cada 0,25s por inimigo; a aranha recua metade, chefão não recua. Aprovado
> sozinho (*"retarda de uma forma boa"*); ⚠️ **elétrico + pesado juntos = "muito roubados"** → rebalanceamento.
> **E o ARQUIVO DE CARTAS** (a wiki das skills, pedido dele: *"como o LoL mostra as skills dos heróis"*; spec
> `specs/2026-10-04-arquivo-de-cartas-design.md`, plano `plans/2026-10-04-arquivo-de-cartas.md`): o menu virou lista
> (COMEÇAR / ARQUIVO DE CARTAS); a tela tem a grade dos 24 ícones, a ficha (descrição direta revisada por ele, os
> números lidos de `src/data/numerosCartas.ts` — o endereço único dos números das cartas — e a tecla) e um CLIPE em
> loop de 20 cartas, gravado em jogo (`node scripts/_gif-cartas.mjs --clipes`). No caminho: o **Perfurante perde
> força** (100/90/60/30% e o tiro acaba). Sonda `probe-arquivo`; folha `folhas/2026-10-04/arquivo/`.
> **Próximo:** a frente B (inimigos que atiram + ondas maiores).
>
> 📍 **03/10 — o ponto anterior:** tudo commitado e empurrado (`feat/cartas-preview`, sem merge).
> **Ele tem de OLHAR A FOLHA e escolher o tamanho** de quatro peças animadas antes de qualquer código:
> `folhas/2026-10-03/pecas/pecas-animadas-tamanhos.gif` (recomendado: flare 75% · faísca 50% · eletrificado 75% ·
> queimando 100%). O 1º lote das peças JÁ ENTROU (mísseis 16×5 e tiros 6×1 por linhagem, estilhaço D, drones
> animados — GIFs em jogo na mesma pasta). O 2º lote, a lista e as lições estão no START de 03/10.
>
> 📍 **02/10 — o ponto anterior:** tudo commitado e empurrado (`feat/cartas-preview`, sem merge). As **24 cartas**
> jogáveis: o catálogo, os 24 ícones aprovados na mesa, a explosão única com a arte aprovada (A + B), o Míssil (mira
> travada, inércia), o Flare (do jogador, tecla L provisória), o Drone (desvia de lado), a build elétrica, a aura do
> Casco, a Bomba Extra e o Dash (8s). E o **SANDBOX DE DEV** (`localhost:5173/?sandbox`): árvore WoW com os pontos
> reais (7/8), ondas, fundo, teclas de dev e o painel de medidas — a ferramenta da calibragem. A porta de entrada é
> o START de 02/10 (onde está, como testar, as decisões dele, os próximos passos e as lições). **Pendentes:** o MAPA
> DE TECLAS; a arte aprovada das peças (plano novo); a frente B (inimigos que atiram + ondas maiores) e a C.
>
> 📍 **03/10 — O MAPA DE TECLAS, fechado e implementado** (spec `specs/2026-10-03-mapa-de-teclas-design.md`, plano
> `plans/2026-10-03-mapa-de-teclas.md`): as ações na mão esquerda, iguais para WASD ou setas — **Espaço** tiro ·
> **Shift** bomba · **E** dash · **F** flare · W/↑ flap; o perfil **clássico** `?teclas=classico` (Z/X/C/F) é o gancho
> do futuro menu de controles. O **tiro da F1 virou manual** (a dificuldade da F1 volta para a calibragem). Dev em
> **1–6**. No caminho, dois defeitos antigos consertados: a mesa nunca via ← → / A D (o mundo bloqueava as teclas) e
> um toque rápido se perdia. **Próximo:** ele jogar a F1 e o sandbox com as teclas novas; depois a arte aprovada das
> peças. **Novo no roadmap:** o menu de OPÇÕES (controles com remapeamento + áudio), antes da 1.6.
>
> 📍 **03/10 (2) — A BOMBA DE QUEDA** (spec `specs/2026-10-03-bomba-de-queda-design.md`, plano
> `plans/2026-10-03-bomba-de-queda.md`): a bomba deixou de limpar a tela — na ATMOSFERA cai em parábola da barriga e
> explode no solo; no VÁCUO é arremessada reta e explode no pavio (1,5s); nos dois, explode no CONTATO e fere no raio
> (36px, 12) — inclusive as construções da F1. A de pânico ficou guardada (`BOMBA.modo = 'panico'`). No 2º teste
> dele: ela **RODA no vácuo**, na atmosfera **sai mais para a frente** (o arco aparece — *"ficou perfeito agora"*),
> **nenhuma bomba dá i-frames** (*"deixe isso para as cartas"*), e a arte é a **DESENHADA** pixel a pixel, 18×7
> (`public/sprites/bomba.png`; a gerada no PixelLab, `e0ca3929`, perdeu no aspecto). Folhas e GIF em
> `folhas/2026-10-03/bomba/`. **Próximo:** ele jogar.
>
> 📍 **03/10 (3) — A ARTE APROVADA DAS PEÇAS, 1º lote** (a §5 da spec do catálogo; as chaves das provisórias, então
> sem PNG a provisória volta): mísseis 16×5 e tiros de drone 6×1 POR LINHAGEM (`texturaDaLinhagem`, a chave
> `-alien`), o estilhaço D e os drones animados (esfera #26 humana / água-viva #60 alien, em vaivém) — montados por
> `scripts/_montar-pecas.mjs`. **Parou na folha de tamanhos** das animadas (ver o 📍 do topo). Faltam também: a
> explosão do míssil ALIEN repintada na manta (§5.1c) e a faísca/eletrificado/queimando saírem do TINT para efeitos
> por cima do inimigo.
>
> (29/09 — o ponto anterior: as três vozes e a mesa compacta; START em `plans/2026-09-29-vozes-retomada-START.md`.)

### O estado em uma linha

**O jogo está COMPLETO e encadeia sozinho** — 4 fases, 4 cutscenes, chefão final, do menu à
vitória (`probe-stage4` atravessa tudo). O que falta é **acabamento, ajuste e publicação**, não
construção. **A Fatia 8 fechou (26/09):** a cutscene final refeita nos sete capítulos, as baleias erradas fora do
jogo e a **Atmosfera** (o tratamento de imagem, GDD pilar 5) nas QUATRO cutscenes — aprovada e mergeada (`56f4842`).
**A Fatia 9 fechou (26/09):** a Atmosfera nas quatro fases e nos chefões, um tom por pintura (−25% nas abertas F1,
zero-G, F2; −15% nas densas F3 e F4 A–D), a pedido dele (*"vai trazer um acabamento e polimento mais
profissional"*). **O PASSE VISUAL ACABOU.**

**27–28/09 — ANTES da calibragem, o Henrique trocou o eixo das naves** (*"adicionei muitas naves e perdeu o
sentido"*): o róster de 8 naves saiu; entraram **duas linhagens** (humana T0→T3, manta alien T1→T2, escolhida só na
Doca), **um sistema de cartas** (3 na mesa, escolhe 1) e **3 peças por fase** (as "moedas-estrela": coleção completa
evolui a nave + 1-UP na fase seguinte). Tudo jogável como **PROTÓTIPO na `feat/cartas-preview`** (não mergeada).
Spec: `specs/2026-09-27-cartas-linhagens-pecas-design.md` · porta de entrada: `plans/2026-09-28-cartas-retomada-START.md`.
**A frente agora é fechar esse protótipo (etapa 1.5); a calibragem vem depois.**
**25–26/10:** os tiers saíram (uma nave por linhagem; as peças viraram estrelas que dão só o 1-UP), a humana é
escolhida no hangar antes da F1 (4 escolhas, só visual) e cada nave morre do seu jeito (`docs/DESTROCOS.md`).
**14/11 — a MOLDURA do jogo (bloco M):** o `ESC` (e o START do controle) PAUSA em vez de derrubar a partida; as
CONFIGURAÇÕES (áudio, controles, vídeo, jogo) abrem da pausa e do menu; o jogo lê controle de Xbox e de PlayStation,
com remapear de teclado e de controle; as preferências do jogador vivem num objeto só (`alienworld:preferencias`).
O M fechou em 15/11 (M3 a NAVE PERDIDA, M4 o carregamento e o favicon).
**15–16/11 — o SOM (efeitos):** um tocador próprio em Web Audio (`src/som/`), a acústica pelo lugar, o lastro que cola
as cadeias; a nave e as explosões no jogo (folhas 1 e 2). Créditos e licenças em `docs/SONS.md`.

```
MENU → HANGAR DA ESCOLHA → F1 → Aurora → F2 → Doca → F3 → HANGAR → F4 → GUARDIÃO → PREDADOR → O AFASTAMENTO → vitória
```

### O ROADMAP — a ordem fechada em 24/08, com o estado de hoje

**A regra que decidiu a ordem:** nada que dependa do olho do Henrique vem antes de a arte parar
de mudar. Balancear contra arte provisória é pagar duas vezes — a Fase 2 já cobrou isso uma vez.

| # | Etapa | Estado |
|---|---|---|
| 1 | **Passe visual por fatias** (0–9) | ✅ **0–9 fechadas e mergeadas** (a 8 e a 9 em 26/09: a Atmosfera nas cutscenes e nas fases) |
| 1.5 | **Cartas + linhagens + peças** (27–28/09, decisão dele) | ✅ **Virou o jogo** (o registro abaixo vai de 29/09 a 13/10; o que veio depois está nas linhas 3 e 7) — protótipo jogável na `feat/cartas-preview`. ✅ 29/09: layout da mesa = **COMPACTO** e o texto nas **TRÊS VOZES** numa camada HD (spec `specs/2026-09-29-tres-vozes-camada-hd-design.md`, implementada — falta ele jogar). ✅ 01/10: a **spec 2 = a arte nova do compacto** (`specs/2026-09-30-mesa-compacta-arte-design.md`) — moldura M2+M3, raridade P1, a mesa no grid fino, texto pelos encaixes e a `probe-mesa-texto` (Tasks 1–3 do plano `plans/2026-10-01-mesa-compacta-arte.md`); **os ícones esperam o catálogo**. 🟠 **AGORA (01/10, ordem dele): A = o catálogo de cartas (até 25) → B = inimigos novos que atiram + ondas maiores → C = calibragem.** ✅ 02/10: o catálogo de 24 JOGÁVEL + o sandbox. ✅ 03/10: o mapa de teclas, a bomba de queda e o 1º lote da arte das peças. ✅ 04/10: o 2º lote das peças (tamanhos dele; elétrico = raio + anel; queimando = chama) e o míssil na tecla Q. ✅ 04/10: o tranco do tiro pesado, o ARQUIVO DE CARTAS (a wiki no menu; os números das cartas num endereço só), os tiros LASER, a exaustão do T1 e o jato azul dos Propulsores. 🟠 **AGORA: frente B** — ✅ 05/10 a spec-mãe (2 elites por fase) e a fatia F2 jogável COM A ARTE DELE e animada (drone de mineração + sentinela com propulsores; luta refeita como a do golfinho). ✅ 06/10 a fatia F2 APROVADA (escudo com vida, tiros desenhados). 🟠 AGORA: fatia F3 — ✅ spec + folhas de arte (à mão e PixelLab); ✅ 07/10 JOGÁVEL (a lula com a tinta, o Tentáculo com a regra do casco; arte do Tentáculo provisória); ✅ 08–10/10 o Tentáculo virou a serpente 63-3 e, depois de três dias de trajetórias abandonadas, a Sentinela do casco (gestos no lugar); ✅ 11/10 ela está NO JOGO com a sequência inteira (25°, o bote fere, 2 trios com o vão); ❌ 12/10 ELA FOI CANCELADA e retirada do jogo e da produção antes do teste (decisão dele) — **a F3 fica só com a lula (1 elite, a exceção à regra de 2)**, ✅ 12/10 com gestos e a FUGA aprovados; falta ele jogar a F3 inteira (sem pressa). 🟠 AGORA: **fatia F4** — ✅ 12/10 o desenho aprovado (Larva Mecânica com pupas e moscas + Tubo Pulsante com o pulso em anel; spec `specs/2026-10-12-frente-b-fatia-f4-design.md`, START `plans/2026-10-12-fatia-f4-START.md`); ✅ 13/10 as folhas, a escolha dele (as DUAS variações de cada elite), o plano (`plans/2026-10-13-frente-b-fatia-f4.md`) e os dois JOGÁVEIS no roteiro e no sandbox; falta: ele ver os GIFs em jogo e jogar a F4 (a densidade do anel, as pupas, as peças à mão) → frente C. Falta ainda: arte da peça, tier nas cutscenes do meio, e o que a F4 dá |
| 1.55 | **Menu de OPÇÕES — controles (remapear) + áudio** (03/10, pedido dele) | ✅ **14/11, dentro do bloco M** (M1 a tela de CONFIGURAÇÕES com os volumes; M2 o remapear por ação, teclado e controle). Falta só o som em si (depois do balanceamento). Registro de antes: spec própria. O mapa de teclas de 03/10 já deixou o gancho: o menu só grava o perfil em `localStorage['aw.teclas']` (`src/controles.ts`) |
| 1.6 | **Controle de Xbox e PS** (29/09, pedido dele) | ✅ **14/11, o M2 do bloco M** (spec `specs/2026-11-14-bloco-m2-controles-design.md`): perfis MODERNO e ARCADE, as dicas pelo aparelho em uso, a vibração onde o navegador a oferece; testado por ele no DualSense, o de Xbox de verdade ainda não. Registro de antes: spec própria, depois de ele aprovar o texto (junto ou logo após a spec 2). O Phaser já lê gamepad pela API do navegador — Xbox e PS com os botões mapeados, sem driver. Falta: mapear os botões para as intenções no `src/input.ts` (ele já nasceu para "plugar gamepad depois"); uma camada de AÇÕES comum para menu e mesa (hoje cada tela escuta teclas próprias); os botões certos na tela ("Ⓐ confirmar" / "✕ confirmar" conforme o controle); vibração opcional |
| 2 | **Calibragem** do passe visual | ✅ **ABSORVIDA (01/12, decisão dele)** — nunca rodou como etapa própria; a lista dela foi feita dentro de outros blocos: o halo dos tiros (julho, a armadilha 35), a Atmosfera no menu (bloco E, 20/10, `9ef1347c`), os fades e pulsos do menu (o menu refeito nos blocos E, G e I), as explosões (refeitas no bloco I, 09–13/11), as bordas da F4 (os testes jogados da Fatia 7 e do polimento). **As sobras:** o hitstop de 150 ms e os véus pretos ficam como estão (ele, 05/12: *"não incomoda"*); o fps numa GPU integrada fraca → antes do deploy (6) |
| 3 | **Balanceamento** (colisões, explosões, armas e naves) | ✅ **O REBALANCEAMENTO FECHOU (21/11–05/12, START `plans/2026-11-21-rebalanceamento-START.md`), frentes 0–5.** Frente 0, as lutas dos chefões: ✅ FECHOU 26/11 — a Capitânia (21/11), o Guardião na coleira (23/11), a Besta refeita (26/11), a medição das lutas (26/11, a folha-base `folhas/2026-11-26/medicao/`); o K sem cartas em pausa. **27/11, a ordem nova dele** (START `plans/2026-11-27-rebalanceamento-etapas-START.md`): ✅ 1 as cartas → ✅ 2 as hitboxes → ✅ 3 popular as fases (28/11) → ✅ 4 o draft e os números (o catálogo enxuto 28/11, o draft 29/11; 01/12: o draft de dev, o Explosivo no chefão, a Sobrecarga e o Drone, o coração, a moldura de evolução, as fases populadas — aprovada jogando, `67002a5b`) → ✅ 4b o rumo do chefão (o teto 29/11; o caminho A, a aranha na arena do golfinho 30/11) → ✅ 5 a passada dele (04–05/12, quatro rodadas, aprovada jogando; `7ffcceae`, spec `specs/2026-12-04-passada-etapa5-design.md`). ✅ o commit do rebalanceamento: o branch juntado ao `main` (`060bf980`, 05/12) |
| 4 | **Playtest humano de TODAS as fases** | ✅ **06/12, JOGADO** (`folhas/2026-12-06/playtest/`) e, do que ele achou, os consertos (o aro, a Besta, os créditos), o CHECKPOINT (a porta do chefão, o CONTINUAR, as tentativas), a LIMPEZA da build final, as conduções (LEGACY e LIVRE; o flap em tudo saiu) e os 2 mp3 de julho apagados — o 📍 06/12 do topo. Commitado e juntado ao `main` (`2be8965c`, empurrado) |
| 5 | **Placar online** | ✅ ~~**NO AR (07/12) — virou a GINGA**~~ (o site estilo Steam dele; chamou-se Brasa até 06/12 — ele: *"Vamos de ginga"*; pasta `Projetos folder/ginga`, repositório próprio): Next.js + Supabase + Prisma; os cinco subprojetos A fundação, B contas, C placar + o contrato da partida (o SDK `ginga/1`; o AW ligado em `src/plataforma/`), D avaliações e E admin, prontos e publicados. As decisões B–E de lá seguem esperando o veredito dele. O estado vivo do site: o `docs/ROADMAP.md` da Ginga |
| 6 | **Deploy** | ✅ ~~**NO AR (07/12)** pela Ginga~~: o jogo em `https://alien-world-remastered.pages.dev` (Cloudflare Pages, deste branch `feat/cartas-preview`, com o `public/_headers` — só a Ginga o emoldura), o site em `https://ginga-jogos.vercel.app`, o banco em São Paulo. ✅ ~~A partida jogada por ele no ar~~ (07/12, uma conta Google secundária; os consertos do teste dele: a tela cheia, a trilha, a bomba no Q `29c1c59c`). **Sobra:** medir o fps numa GPU integrada fraca (a sobra da calibragem: o halo da Atmosfera lê 49 amostras por pixel em todo quadro de jogo). Para republicar o jogo: `npm run build` e `npx wrangler pages deploy dist --project-name alien-world-remastered --branch main` |
| 7 | **Polimento e dívidas** (lista abaixo) | ✅ **Os blocos A–J, S e M; o SOM (as 8 folhas, a trilha dele, o passe de mixagem, o fim do jogo); a REVISÃO dele (20/11); o F (21/11); depois, o som vivo (03/12) e as cutscenes vivas (04/12).** Sobram as dívidas pequenas do topo do 🧭. Registro: **adiantado a pedido dele (14/10):** a análise de F1–F4 + cutscenes tem 16 itens (`folhas/2026-10-14/polimento/`). ✅ 15/10 os blocos A (itens 1, 2, 3, 5 e a costela) e B (o esfíncter preso ao tecido + o item 4). ✅ 17/10 o bloco C (o rabo colossal, o primeiro plano da F4, os itens 7, 8 e 2b, o rabo em 45s, os itens 10 e 16; o 15 descartado), commitado e empurrado. Segue o roadmap em blocos D–J do 🧭 (D ✅ 19/10, E ✅ 20/10; próximo: F, START `plans/2026-10-19-blocos-f-a-j-START.md`). Registro do C: `plans/2026-10-15-polimento-START.md` |
| — | Modo Sobrevivência (Legacy) · Mobile/touch | 💤 depois de tudo, ou nunca (mobile: decisão *desktop primeiro*) |

### O que mora em cada etapa

**1 · A FATIA 8 — a cutscene final (`Interlude4Scene`, "O AFASTAMENTO", ~42s).** O veredito dele
de julho: *"interessante no conceito, fraca no visual e design"*. Carrega a **troca das baleias
erradas** pelo Leviatã certo — e ⚠️ **a dívida é SÓ desta cena** (conferido no código em 25/08 e
de novo em 23/09: `leviathanWhale*` só aparece na `Interlude4Scene`; a F3 e a F4 NÃO têm baleia
errada). Pela regra dos dois Leviatãs, o da cena final é o **biomecânico sem armadura**
(`f397793a`, o ENFRAQUECIDO). Sem spec: abre por brainstorming. Porta de entrada: o START acima.
> 🟠 **25/09 — CONSTRUÍDA.** Spec `specs/2026-09-23-fatia8-cutscene-final-design.md` (a §8 registra o que mudou na
> execução), plano `plans/2026-09-23-fatia8-cutscene-final.md` (Tasks 1–9 feitas), e a porta de entrada agora é
> `plans/2026-09-25-fatia8-retomada-START.md`. A dívida das baleias erradas foi **paga** (`4cc116b`).

**2 · A calibragem** — ✅ **ABSORVIDA em 01/12** (a decisão dele, ao ver que a lista abaixo já tinha sido feita dentro de
outros blocos — ver a linha 2 da tabela; das sobras, o hitstop e os véus ficam como estão — ele, 05/12 — e o fps vai
para antes do deploy). A
lista original — os números visuais que ficaram no chute, de propósito, até as fatias acabarem:
- o hitstop de 150ms na morte de chefão; os fps das explosões (18/13/12);
- o halo dos tiros (`lifespan/scale/alpha` do `halo` no `WeaponSystem`); os fades e pulsos do menu;
- a espessura das bordas por trecho da Fase 4 (`Moldura`, `ESPESSURA_MAX` 54 — só até 70).

**3 · O balanceamento** — ✅ **FECHADO pelo rebalanceamento (21/11–05/12)**, juntado ao `main` (`060bf980`): o mapa
`CONTEXTO-REBALANCEAMENTO.md`. A lista abaixo é o registro de setembro (os números dela mudaram quase todos).
> ⚠️ **28/09:** os itens sobre as NAVES/ARMAS abaixo (o ENXAME, "a nave é a arma", a Lança, o Dispersor) ficaram
> OBSOLETOS com a etapa 1.5 — as naves não dão mais arma; o poder vem das cartas. Os das FASES e CHEFÕES continuam.
- **Fase 4:** os vãos `110 → 96 → 76 → 84`; o guardião (`INVESTIDA_CADA` 6s, HP 90); o predador (HP 180,
  knobs no topo de `src/entities/Predador.ts`). ⚠️ A arena do golfinho foi APROVADA em 23/09 (`rate 2.6`).
- **Fases 1–3:** a vida da Capitânia (150) e do cargueiro (24), o dano 3 da Lança, o alcance 110 do Dispersor.
- **O ENXAME** (arma do Arauto) **nunca foi jogado por humano**. A causa estrutural da dificuldade:
  `src/ships.ts` tem UM eixo só (a nave É a arma). Teste barato: para cada arma, saber dizer em que
  ela é RUIM. Ferramenta: `node scripts/probe-armas.mjs`.
- **FECHADO, não mexer sem motivo novo:** a dificuldade da Fase 1 e da Fase 2 (validada em 14/07)
  e a HMG (giro e calor — rodar `probe-hmg.mjs` antes de tocar).

**4 · O playtest de todas as fases**, só depois de 2 e 3. A F4 já foi jogada várias vezes, mas
contra arte que mudava — o playtest de balanço é este. ⏭️ **05/12: A PRÓXIMA** — START `plans/2026-12-05-playtest-START.md`.

**5 · O placar:** tabela `scores` (name, score, handling, stage, ship, victory, created_at) + RLS
(insert anônimo, select público); submit via fetch REST na `GameOverScene`, sem SDK; tela de ranking.
⚠️ O CORS do Supabase precisa do DOMÍNIO FINAL — configurar depois do 1º deploy.

**7 · As dívidas registradas pelas fatias** (nenhuma bloqueia nada; cada uma diz onde nasceu):

| de onde | a dívida |
|---|---|
| Fatia 1 (F1 inimigos) | o **batedor** não virou o dardo magro — quase não se distingue do drone à distância |
| Fatia 1 | as **chamas dos propulsores** do chefão aéreo são colunas chapadas, não fogo |
| Fatia 1 | conferir a **duração do flash magenta** da decolagem do chefão da F1 |
| Fatia 3 (F2) | a baia do cargueiro camufla na F4; o batedor do cinturão é a silhueta mais frágil do róster |
| Fatia 4 (Cutscene 2) | o **painel de escolha de nave tapa a cena inteira** |
| Fatia 4 | apagar a `doca.png` antiga (fallback; a nova está aprovada e mergeada) |
| Fatia 6 (Cutscene 3) | acabamento geral |
| chefão F4 | cabos desenhados ancorando as formas ao chão/teto (receita da catenária da doca) |
| Fatia 8 (Atmosfera) | ✅ 26/09 — as cutscenes 1, 2 e 3 na Atmosfera (`aurora`, `doca`, `hangar`; `69a1704`). As QUATRO cutscenes têm tratamento |
| Atmosfera (revisão final, 26/09) | nada bloqueia; polimento opcional: (a) o fade final escurece 3× (a câmera limpa já cobre tudo — fazer fade SÓ nela e aposentar o `uEscuro`, que hoje só vale para fade de SAÍDA); (b) flash QUENTE (Fx 255,190,110 e os da Cutscene 3) passa no teste de "quente" e acende o halo na tela inteira; (c) a triagem da câmera limpa roda no `update` da cena — mover para o `PRE_RENDER`; (d) o halo amostra 7×7 passo 2 (~6px) e perde linha de 1px em pixel alternado |
| Atmosfera nas fases (revisão final da 9) | ~~para a CALIBRAGEM~~ (01/12: a (b) para antes do deploy; 05/12: a (a) fica como está — ele: *"Deixe como está, não incomoda"*), com ele jogando: (a) os véus pretos (profundidade 90: `pretoDoCasco`, `veuDaFusao`) recebem névoa e grão — o "preto total" fica levemente enevoado; (b) medir o fps numa GPU integrada fraca (o halo lê 49 amostras por pixel em todo quadro de jogo); (c) `Parallax.setPintura(k, 0)` síncrono não cancela um fade em curso de uma troca anterior (nenhum chamador faz isso hoje) |
| GDD pilar 5 (26/09) | *"nenhuma imagem vai crua para a tela"* — avaliar a Atmosfera no **menu** e em cada **fase jogável** (só onde não custar a leitura do pilar 3), com o olho dele. As fases e chefões viraram a **FATIA 9**; o menu entra na CALIBRAGEM — ✅ feito no bloco E (20/10, `9ef1347c`: o menu sob a Atmosfera `menu`) |
| ferramenta | **a sonda de VÍDEO**: as sondas fotografam, e beat de explosão só se julga em movimento. Molde em `scripts/_ver-cargueiro-mov.mjs` |
| ferramenta | ✅ 01/12 consertada — a `probe-f4-moldura` pisca ~1 em 3 — o conserto é a AMOSTRAGEM, nunca afrouxar o número (diagnóstico no START da Fatia 7). ⚠️ 15/10: hoje ela QUEBRA em t≈50 (`s.terrain` undefined em `lerMesas`), igual no código anterior ao bloco B do polimento — a sonda precisa de conserto. (01/12: a quebra era a mesa do golfinho pausando a fase; o degrau passou a ser medido placa a placa — ver o 📍 01/12 (4)) |
| ferramenta | ✅ 01/12 consertada — a `probe-f4-visual` tem 4 falhas de sonda velha (as trocas de cenário leem `undefined`, a amostragem roda 0 quadros) — conferido em 15/10. (01/12: era a mesa do golfinho pausando a fase; e os instantes andaram +5 s) |
| repositório | ✅ 26/09 — todas as `feat/*` apagadas (as 8 locais e a do `origin`); só resta a `main` |
| Fatia 8 | tirar o `?pulso=17` de `src/scenes/final/dentro.ts` e o `f8-pulso-17.png` se ele ficar com a seed 3 (é código de comparação) |

### As fatias do passe visual

| Fatia | O quê | Estado | Porta de entrada / registro (em `docs/superpowers/`) |
|---|---|---|---|
| 0 | Menu "O Despertar" | ✅ | `specs/2026-07-21-menu-visual-design.md` (tem o mapa original das fatias) |
| 1 | Fase 1 — leva 1 (cenário) + leva 2 (inimigos e chefão) | ✅ | `plans/2026-07-22-fase1-cenario-visual.md` · `plans/2026-07-22-fase1-inimigos-chefao-START.md` |
| 2 | Cutscene 1 (a Aurora) | ✅ | `plans/2026-07-24-cutscene1-visual-START.md` |
| 3 | Fase 2 — frota morta | ✅ `138acf7` | `plans/2026-08-05-fase2-visual-START.md` |
| 4 | Cutscene 2 — a doca | ✅ `ee4e2a0` | `plans/2026-08-25-cutscene2-visual-START.md` |
| 5 | Fase 3 — o casco (+ a fusão da serpente) | ✅ `a28dd07` | `plans/2026-08-25-fase3-visual-START.md` |
| 6 | Cutscene 3 — a queda no hangar | ✅ `f29c46d` | `plans/2026-09-01-cutscene3-visual-START.md` |
| 7 | Fase 4 — o interior | ✅ `5be4b2a` (23/09) | `plans/2026-09-08-fatia7-moldura-START.md` |
| 8 | Cutscene final + o Leviatã certo + a Atmosfera nas 4 cutscenes | ✅ `56f4842` (26/09) | `plans/2026-09-25-fatia8-retomada-START.md` · spec `specs/2026-09-23-fatia8-cutscene-final-design.md` · Atmosfera `specs/2026-09-25-atmosfera-engine-design.md` |
| 9 | A Atmosfera nas fases e chefões (um tom por pintura: −25% nas abertas, −15% nas densas) | ✅ 26/09 | spec `specs/2026-09-26-fatia9-atmosfera-fases-design.md` · plano `plans/2026-09-26-fatia9-atmosfera-fases.md` · folha `folhas/2026-09-26/atmos-fases-real.png` |

O fluxo de cada fatia, regra dele: **brainstorming → spec (`docs/superpowers/specs/`) → plano
(`docs/superpowers/plans/`) → implementação → teste jogado por ele → merge `--no-ff`**.

### 🟠 O que as sessões de 27–28/09 fizeram — a etapa 1.5 (cartas, linhagens, peças)

- **Brainstorming com o doc dele** (`sistema_de_cartas_skills_shoot_em_up_v2.md`) → protótipo jogável na
  `feat/cartas-preview`: 13 cartas, mesas no meio da fase e nas 3 conquistas, reset da alien na Doca.
- **Naves:** as 8 saíram; ficaram duas linhagens com **todos os tiers animados** (motor nos humanos; nado nas mantas —
  a T2 herdou o movimento da T1 pelo `/transfer-outfit-v2`). **Hitbox fixa 21×9**, quadros padronizados em 44×26.
- **Peças:** 3 portadores por fase (F1–F3) → evolução + 1-UP na fase seguinte; HMG/Shotgun não caem mais.
- **Mesa de cartas:** o cartucho foi reprovado (*"muito grande e estourado"*); pesquisa de referência (Deep Rock
  Galactic: Survivor, 20 Minutes Till Dawn, Nova Drift) e **dois layouts novos implementados** para comparar
  (`L` em dev). Folha: `superpowers/folhas/2026-09-28/mockups-cartas.png`.
- **Correções de caminho:** o Arauto verde saiu dos atalhos de dev e da vaga da Doca (a manta ficou no lugar); a
  elipse do Casco virou texto na HUD; a boca branca da manta T2 ficou transparente.
- **Parou em:** escolher o layout da mesa — ver o START de 28/09.

### 🟠 O que a sessão de 29/09 fez — o texto nítido e a mesa compacta

- **A causa do texto borrado, medida:** a monospace do sistema espremida em 7–8px no canvas 384×216 (o canvas sempre
  suaviza a borda; o `setResolution(3)` antigo não ajudava). Folha: `superpowers/folhas/2026-09-29/fontes-pixel.png`.
- **A resolução mista:** o mundo continua 384×216 (arte e Atmosfera intocadas); o texto e a mesa moram numa **camada
  HD** — 2º canvas na resolução da tela (384·s × 216·s, `s` inteiro), com uma cena IRMÃ por cena do mundo. Folhas
  `mista-*.png`.
- **As TRÊS VOZES (ideia dele):** JOGO = Silkscreen (menu, fim de fase — o W *"parece uma carinha alien"*) · NAVE =
  **Chivo Mono** (HUD, alertas, cutscenes; a JetBrains caiu porque o zero marcado deixava o placar *"estranho"* — só 3
  de 18 monos livres têm zero limpo) · PILOTO = Chakra Petch (a mesa, o painel da Doca). Folhas `vozes-*.png`.
- **A mesa = o COMPACTO** (*"traz mais foco no conteúdo, deixa mais o background do jogo à vista"*); cartucho e lista
  saíram do código. "0G LIVRE" → "ZERO-G LIVRE".
- **Spec** `specs/2026-09-29-tres-vozes-camada-hd-design.md` (spec 1 de 2) · **plano**
  `plans/2026-09-29-tres-vozes-camada-hd.md` · sonda `scripts/probe-vozes.mjs` (duas escalas, mouse, fade, janela).
- **Um bug achado e consertado no caminho:** o reset da alien (mesas encadeadas) abria a mesa nova antes do `stop`
  pendente da anterior entre os dois jogos — a `CartasScene` agora enfileira o `start` (`queueOp`).
- **Parou em:** ele jogar para aprovar. Depois: a **spec 2** (a arte nova do compacto — a lista de peças e a divisão
  dele × PixelLab ANTES de gerar).

### 🟠 O que a sessão de 23–25/09 (a 2ª) fez — a Fatia 8

- **Brainstorming → spec → plano → execução** da cutscene final, capítulo a capítulo, com ele julgando cada um.
- **A cena velha saiu inteira**; a nova tem sete capítulos em ~42s: o núcleo da câmara D pulsa → a parede estoura →
  a descompressão arranca a nave → a ferida sobre a lua → a queda em perspectiva, batendo NA colônia → o sobrevoo da
  colônia da F1 em ruínas → a lava da carcaça se apaga. A costura com a luta é uma **fotografia do último quadro**.
- **As baleias erradas saíram do jogo** — a última dívida do Leviatã canônico.
- **O método que funcionou:** partir da arte aprovada (recorte e inpaint sobre os conceitos), animar só distância
  pequena, assar em vez de escalar no motor, nunca deixar corte reto. As lições estão no START da retomada.
- **Parou no feedback dos capítulos 6–7.** A branch foi empurrada para o V2, sem merge.

### ✅ O que a sessão de 25–26/09 fez — a Fatia 8 fechada

- **Os vereditos:** capítulos 5–7 aprovados, sem o corte do M4, o pulso é a seed 3 (a 17 saiu).
- **A Atmosfera** (spec `specs/2026-09-25-atmosfera-engine-design.md`, plano `plans/2026-09-25-atmosfera-engine.md`):
  névoa em dither, halo lido da imagem, cor, vinheta e grão — a curva dramática na cutscene final e um perfil em
  cada uma das outras três. Virou o **pilar 5 do GDD** (*"nenhuma imagem vai crua para a tela"*).
- **Dois ajustes na cena:** o abismo da queda deriva no ritmo do espaço da Cutscene 1; as luzes do morro não apagam
  mais com a carcaça.
- **Merge `--no-ff` em `main` (`56f4842`) e push.** Todas as `feat/*` apagadas (locais e a do `origin`): o
  repositório tem só a `main`.

### ✅ O que a sessão de 23/09 fez

- **Rejogo da Fase 4 inteira: aprovado.** *"a arena do golfinho está com a dificuldade certa"* ·
  *"tudo ok para as perguntas, tá fechado"*. O esfíncter: *"o sangue ficou muito bom"* · a mangueira
  *"na posição correta e seu aspecto melhorou"* · o gore *"justamente o que a cena representa"*.
- **A câmera lenta do estouro ganhou quatro tempos** a pedido dele (`86771fd`): o baque em tempo
  NORMAL (200ms) → desce (120ms) → SEGURA no piso 0,3 (1100ms, para ver os pedaços) → volta (600ms,
  para mostrar o tamanho). `LENTA_*` no topo do `GameScene`. *"ficou perfeito"*.
- **Fatia 7 mergeada `--no-ff` em `main` (`5be4b2a`)** e empurrada para o V2.
- **Este 🧭** — os três roadmaps juntados, e quatro registros velhos corrigidos: as baleias erradas
  (só na cutscene final), o menu com moldura nova (feito na Fatia 0), o score entre fases (já passa
  pelas interludes via `data.score`) e a numeração das fatias (a tabela antiga partia a F1 em duas
  fatias e sumia com a Fase 2; vale o mapa da spec do menu: 1 = F1, 2 = C1, 3 = F2).
- **O START da Fatia 8** preparado.

---

## 🎬 PASSE VISUAL — FATIA 0: MENU "O DESPERTAR" (2026-07-22)

A primeira fatia do passe visual da campanha (spec/plano em `docs/superpowers/`). O menu deixou
de ser um quadro parado (a key art com a baleia ERRADA pintada dentro) e virou um **DIORAMA vivo
com cinemática de abertura**:

- **Leviatã canônico eleito.** O menu antigo e a cutscene final usavam DUAS baleias erradas (o
  agente trocou os assets no PixelLab). O verdadeiro é o objeto biomecânico com a lava das
  costelas: PixelLab `f397793a-0e59-49e2-9853-848b674b3fd7`. Gerei a animação **VIVO/idle** dele
  (anim group `9b548573`) → `public/sprites/leviathan-alive-sheet.png` (9 frames 116×116) →
  anim `leviathan-alive` (registrada na `MenuScene`). ⚠️ **As baleias erradas ainda estão DENTRO
  da cutscene final — e SÓ nela** (a nota original dizia "Fase 3/4 — fatias 7/8" e estava errada;
  conferido em 25/08 e 23/09). É a Fatia 8.
- **Fundo COMPOSTO em camadas** (não uma placa pintada): o PixelLab só gera cena 384×216
  EMOLDURADA (`create_ui_asset` = painel com bezel), e o higgsfield exige plano pago. Então o
  fundo é montado com a arte do jogo — estrelas, nebulosa, **lua morta nova** (`menu-moon.png`,
  PixelLab object `77acaa1d`) e duas bandas de montanha em profundidade. Parallax real, estilo
  coeso.
- **Cinemática "O DESPERTAR"**: um véu preto revela o diorama, o Leviatã desliza entrando, o
  título BATE, a UI surge; aos ~3.3s assenta e liga os pulsos. **Qualquer tecla pula.**
  `prefers-reduced-motion` vai direto ao repouso, sem partículas.
- **Atmosfera**: brasas aditivas subindo à volta do Leviatã, névoa baixa, a nave cruzando ao longe.
- **Sondas**: `probe-menu.mjs` (reescrita: diorama + Leviatã + reduced-motion) e
  `probe-menu-intro.mjs` (nova: a abertura roda e a tecla pula). `npm run build` OK.
- Branch `feat/menu-despertar`. **Calibragem visual e a escolha final da arte esperam o olho do
  Henrique** (a lua/escala do Leviatã/tons são chutes calibrados por sonda A/B, não por dedo humano).

---

## 📜 REGISTRO — O "ONDE PARAMOS" ANTIGO (até 23/09 · o estado vivo é o 🧭 do topo)

### 🏁 A CAMPANHA INTEIRA EXISTE E ENCADEIA SOZINHA (2026-07-19/20)

```
F1 → Aurora → F2 → Doca → F3 → HANGAR → F4 → GUARDIÃO → CORAÇÃO → O AFASTAMENTO → vitória
```

Não há mais buraco no arco: as 4 fases, as 4 cutscenes e o chefão final estão de pé, e a
`probe-stage4` fecha a corrente de ponta a ponta (atravessando a cutscene final até o
GameOver). **O que falta não é construir — é PLAYTEST HUMANO, placar online e deploy.**

> ⚠️ **ESTE BLOCO FOI REORDENADO EM 2026-08-24.** A versão anterior mandava playtestar a Fase 4
> PRIMEIRO. Não é mais assim — ver a ordem fechada logo abaixo.

**A ORDEM FECHADA (2026-08-24):** a ÚNICA frente aberta é o **passe visual por fatias**. Tudo o
que depende do olho do Henrique foi deliberadamente empurrado para DEPOIS dele — playtestar e
balancear contra arte que ainda vai mudar é pagar duas vezes, e a Fase 2 já cobrou isso uma vez.

1. **PASSE VISUAL INTEIRO** — falta só a fatia 8. **As fatias 0 a 7 estão FECHADAS E MERGEADAS** (a 4 =
   Cutscene 2 em `ee4e2a0`; a 5 = Fase 3 em `a28dd07`; a 6 = Cutscene 3 em `f29c46d`; a 7 = Fase 4,
   mergeada `--no-ff` em 23/09, `5be4b2a`).

   🟢 **A FATIA 7 (Fase 4, o interior) FECHOU EM 23/09, no REJOGO DA FASE INTEIRA.** Ele jogou do
   zero e aprovou tudo: *"a arena do golfinho está com a dificuldade certa"* (o item parado desde
   15/09 — o `rate 2.6` do `corredor` de t=38,5 fica) · *"tudo ok para as perguntas, tá fechado"*
   (as emendas B/C, as 3 portas, o chefão depois da câmera lenta). No esfíncter: *"o sangue ficou
   muito bom"* · a mangueira *"na posição correta e seu aspecto melhorou"* · o gore *"não achei
   demais, achei gore e justamente o que a cena representa"*. A câmera lenta MUDOU DE FORMA no
   mesmo rejogo, a pedido dele — o baque sai em tempo NORMAL (200ms), o mundo mergulha para 0,3,
   SEGURA 1100ms para os pedaços serem vistos e volta em 600ms para mostrar o tamanho da explosão
   (`LENTA_*` no `GameScene`, `86771fd`): *"ficou perfeito"*. Sonda `probe-f4-esfincter` 50/50.

   🔵 **A PRÓXIMA FRENTE É A FATIA 8 — a cutscene final e as baleias erradas** (SÓ na cutscene
   final). Porta de entrada: `docs/superpowers/plans/2026-09-23-fatia8-cutscene-final-START.md`. O START da Fatia 7
   (`docs/superpowers/plans/2026-09-08-fatia7-moldura-START.md`) vira registro.

   O registro da Fatia 7, como estava antes do rejogo:

   **Estado em 2026-09-22 (histórico — ver o 🟢 acima): as TRÊS peças do M4 foram jogadas e aprovadas, e o gore, a câmera lenta e o sangue na borda fecharam. A fatia não tem mais arte nem código — ela espera o REJOGO da fase inteira, e depois o merge.** A branch está em dia
   com o `origin` (V2). ✅ **As 3 PORTAS foram jogadas e APROVADAS em 21/09, sem um único ajuste
   pedido** (`94f84cf` + `6fc3ac3`): *"é visível que você tem que atirar nela, se o jogador não
   perceber no começo, vai cobrar com a vida"* · *"dá pra ver que você ganhou"* · *"não chama muita
   atenção e serve para o propósito"* · *"as lascas que sobram depois da explosão indicam exatamente
   o que queremos, passagem livre"*. Tudo abaixo também foi jogado e aprovado:

   - o **Bloco A** (os 4 fundos dele) e a **MOLDURA** (M1, M1.5: o duto, as 3 portas provisórias);
   - o **GOLFINHO**, o mini-chefão da câmara B — e a dificuldade da arena, aprovada em 19/09;
   - o **M2** (as bordas A/B/D, o cenário respirando, as colunas, o pilar nas costuras, a maré), a
     entrada do núcleo pela emenda e o contorno da borda B;
   - o **B1 — o guardião**: a arte nova dele, a morte composta no motor, e a **LUTA REDESENHADA**
     em 19/09 (a SERRA num cabo que crava nas bordas e é a janela de dano, com `DANO_CRAVADA` ×2;
     a salva cobrindo as bordas a 150px/s; a escala em 3 degraus de vida). Fechada em 20/09 com a
     **leitura**: o rastro do glóbulo, o aviso da investida — que deixou de falar a língua do
     flash de dano — e a **trava da mira** aos 62% de uma carga de 1,15s, que dá 450ms de janela
     de fuga e transforma "atrair a investida e desviar" numa jogada de verdade;
   - o **B3 — o predador**: a 2ª forma deixou de ser o coração e virou o bicho que sai de dentro
     do guardião (`src/entities/Predador.ts`). **Oito rodadas, seis testes jogados (16–19/09)**,
     incluindo a volta que ataca (rasgo do chão + metal incandescente) e o **fim da morte**
     (`src/entities/fimDoPredador.ts`: o piso racha, estoura, a lava sobe e o corpo afunda);
   - o **B2 — a posição do chefão**: fechado em 20/09 **sem uma linha de código**, porque a
     posição de hoje já era a certa — os cabos encontram a borda de cima, e é ela que esconde o
     corte do sprite de 256²;
   - o **M4 · a BORDA C e o PILAR DA COSTURA**, jogados e aprovados em 20/09 (`28b0a14`): *"ficou
     bem melhor e dá mais sensação de lugar fechado… a coluna que separa a mudança das bordas
     ficou de boa, barato e eficiente"*. A faixa grossa (128×80) da câmara C entrou depois de a
     `Moldura` aprender a ler a altura da PEÇA em vez de um literal 64, e o `cenario` de t=68
     ganhou `junta: 'mesa3'` — a costura B→C era a única das três sem pilar, porque até então não
     havia costura ali.

   ⚠️ **A LEI MAIS CARA DESTA FATIA:** efeito de cenário se **assa em pixel** na resolução nativa,
   com a paleta do vizinho. A 1ª versão do fim da morte foi feita com `Graphics` em tempo de jogo
   e **reprovada na hora** (*"ficou gerado e sem custos"*); foi refeita assada
   (`scripts/_f4/_assar-fim-f4.mjs`). O código de cena só toca a arte assada.

   **✅ AS 3 PORTAS FORAM JOGADAS E APROVADAS (21/09), SEM AJUSTE.** Arte final (a fenda acesa dentro de
   um soquete de anéis blindados, escolhida por ele entre 8 candidatas), o pulso da fenda em 8
   quadros **assados** e a morte em dois tempos: a luz apaga, a peça PARTE AO MEIO, e a lasca FICA
   no duto para a nave atravessar. O núcleo não engrossou, os 150ms ficaram, o pulso não foi reassado.
   ⚠️ **E a desconfiança de que esconder as pontas tivesse enfraquecido o *"eu abri isso"* estava
   ERRADA, ao contrário:** as pontas de baixo eram ângulos RETOS — a parte da peça que menos parecia
   destroço — e tirá-las de vista deixou sobrar só o que comunica passagem livre. **Esconder o que a
   arte tem de menos orgânico foi ganho duplo: encaixe E leitura.**

   **🟢 O ESFÍNCTER PASSOU NO TESTE JOGADO (22/09), nas cinco perguntas** — *"a explosão e o arrombamento
   da criatura ficou muito boa"* — **e o gore fechou no mesmo dia**: *"mantém a carcaça que já temos e
   segue, gostei das gerações de pedaços e sangue"*. As 14 placas de casco e as 11 vísceras do PixelLab
   saem JUNTAS, com o sangue dela no ar e grudado na cena. Mais três pedidos dele fecharam no mesmo
   dia: a mangueira foi para trás do layer da borda (*"para parecer que ele está cravado lá"*), o
   estouro passou a abrir em CÂMERA LENTA e terminar no tempo normal, e o sangue que gruda deixou de
   flutuar — ele nasce NA borda, *"como se tivesse jorrado lá"*. Sonda `probe-f4-esfincter` 49/49.
   ⚠️ **A `probe-f4-moldura` pisca ~1 em 3**, num assert de AMOSTRAGEM que não é defeito do jogo nem
   veio desta volta — rode de novo antes de investigar; o diagnóstico está no ⏸️ do START.
   **🔵 A FATIA 7 NÃO TEM MAIS ARTE NEM CÓDIGO PENDENTE** — falta rejogar a fase, atualizar este arquivo
   e fazer o merge `--no-ff` em `main`.
   ⚠️ **Ele jogou a 1ª versão e pediu três coisas, todas feitas:** (1) o gore passou a vir do PixelLab
   A PARTIR DA ORIGINAL — 7 cacos de 26 a 53px no lugar dos meus recortes de 24×24, que liam como
   estilhaço genérico; (2) o cano virou **mangueiras soltas vazando**, na língua dos cabos do
   guardião, animadas, reduzidas pela metade e enterradas 5px na parede; (3) a `garganta-morta`
   (11 quadros de amolecer) saiu, e a criatura vira uma **carcaça arrombada** numa troca de
   textura SECA, como a `portaLasca` — *"quero que o player sinta que explodiu a criatura e rompeu
   o obstáculo rumo ao núcleo"*.
   ⚠️ **E A PAREDE PASSOU A SEGURAR EM 26 ATÉ t=114,5**, o que mudou sem ele pedir: a varredura da
   sonda achou que a criatura abria até **14px de fresta**, porque ela tem 171px e o corredor
   chegava a 184 — ela era MENOR que o vão, e o corpo da nave tem 6px. Ampliar é proibido, então
   cedeu a parede. De carona, a câmara passou a abrir **depois** do arrombamento, não antes.
   A peça MUDOU DE TRABALHO por decisão dele: o `f4VivoC` da spec de 08/09 era decoração de parede e
   herdava o argumento que riscou as irmãs A e B em 19/09. O que o salvou foi uma dívida do próprio
   jogo — o banner de t=88 prometia *ESFÍNCTER FINAL* desde antes das portas existirem, e o que
   chegava em t=94 era a terceira comporta rebitada. Hoje ele diz *A ÚLTIMA COMPORTA*.
   - **A criatura é a GARGANTA do hangar** (PixelLab `15f111fd`), reusada por escolha dele. ⚠️ **E a
     descrição com que ele a gerou é, palavra por palavra, a spec do esfíncter:** *"o anel de dentes
     contrai e relaxa lentamente"*. A peça que faltava já estava no disco.
   - **Nenhuma geração no PixelLab.** O cano (`f4-cano2`) entrou sem tocar; o gás, o cone e o gore são
     **assados**, e o gore sai RECORTADO dos pixels dela — a paleta sai de graça.
   - **A cena:** o cano quebrado vaza → a nuvem engrossa por 1,5s → **qualquer tiro** acende → cone
     para dentro do núcleo + gore. A criatura vira `inerte` NA IGNIÇÃO, não no fim da animação.
   - **O chefão atrasou de t=113 para t=118**, autorizado: a cena não cabia em 3s. A `probe-stage4`
     segue fechando a corrente de ponta a ponta.
   - ⚠️ **AS ANIMAÇÕES DELA ESTOURAVAM EM BRANCO** (0,8% de px claros no estático contra 10,2% no
     idle e 18,2% na morte) — o defeito que o `_assar-porta-nucleo` existe para impedir. Assadas
     cópias corrigidas em chaves NOVAS; as originais ficam intocadas porque a **cutscene 3** as usa.

   ⚠️ **DUAS PEÇAS DO M4 DEIXARAM O MESMO AVISO, e ele vale direto para o esfíncter:** arte com uma
   LINHA FORTE impõe geometria à fase. A veia acesa da borda C obrigou o duto a mudar o ritmo da
   curva (o patamar do `SEGURA OU ANDA`); o núcleo aceso da porta obrigou a peça a ir para trás do
   layer da borda. O esfíncter ABRE E FECHA numa parede que rola — vale perguntar o que ele impõe
   ANTES de gerar.

   ⚠️ **E A PORTA DEIXOU UM AVISO DE CÓDIGO:** a arte final expôs dois defeitos que nenhuma sonda
   pegava — o estouro saindo 56px acima da peça (ela é o único prop de origem `(0.5, 0.5)`) e um
   `body.enable` desligado que teria congelado a lasca no ar, porque prop é movido por velocidade.
   **Peça nova nesta fase mexe no motor mais do que parece.**

   ⚠️ **E UM AVISO DE SONDA, o mais caro da sessão:** o assert *"a nave atravessa a lasca sem
   dano"* passou sozinho e quase foi dado como prova. Com o par — a porta VIVA TEM de cobrar vida,
   mesma nave, mesmo lugar — ele começou a FALHAR, porque **a nave parada no meio do duto leva de
   onda, de bala e de parede**. Um "não aconteceu nada" só vale com o discriminador do lado.

   **Depois do M4:** rejogar a fase inteira, atualizar este HANDOFF e fechar a fatia com merge
   `--no-ff` em `main`. O mapa inteiro está na seção "🧭 O MAPA PARA FECHAR A FATIA 7" do START.
   Specs, em ordem: `2026-09-06-fatia7-fase4-design.md` (a fatia),
   `2026-09-08-fatia7-moldura-fase4-design.md`, `2026-09-10-fatia7-duto-portas-design.md`,
   `2026-09-11-fatia7-golfinho-miniboss-design.md`, `2026-09-16-fatia7-b3-predador-design.md` e
   `2026-09-19-fase4-luta-guardiao-design.md` (a luta do guardião, com a seção 10 da leitura).

   O histórico da Fatia 6: ela **foi APROVADA no teste jogado de 2026-09-05** — *"Agora sim. Podemos fechar essa etapa."* Ela
   levou duas voltas: a 1ª caiu em dois blocos (a nadadeira e o portão) e a 2ª passou por cinco
   rodadas de ajuste com ele jogando. A branch `feat/cutscene3-visual` está empurrada para
   `origin`. **A PRÓXIMA FRENTE É A FATIA 7 (Fase 4, o interior)** — e ela é diferente das
   anteriores: ⚠️ **mexe em GEOMETRIA, não só em pintura**, e é a primeira que pode tocar o
   `hangar.png` que seis fatias protegeram.
2. **CALIBRAGEM do passe visual**: hitstop de 150ms na morte de chefão, fps das explosões
   (18/13/12), brilho do halo dos tiros (`lifespan/scale/alpha` do `halo` no `WeaponSystem`),
   fades e pulsos do menu. E a CUTSCENE FINAL (`[F]` no menu) — o tom (vitória AMARGA) e os ~42s.
3. **BALANCEAMENTO**: colisões, explosões, e então **armas e naves**. É onde o **ENXAME** (a arma
   do Arauto, nunca jogada por humano) finalmente é revisto.
4. **PLAYTEST HUMANO DE TODAS AS FASES**, só então.

⚠️ **A Fase 4 JÁ FOI JOGADA** pelo Henrique (2026-08-24): veredicto *"bem jogável"*. Ela **não**
está pendente por esquecimento. Os números abaixo seguem sendo chute calibrado até o playtest
final do passo 4 — não os mexa antes disso:
   - vãos dos corredores: **110 → 96 → 76 (o aperto) → 84** (evento `corredor` no `STAGE_4`)
   - o guardião: `INVESTIDA_CADA` (6s), `TELEGRAFO_DUR` (0.55s), HP 90
   - ~~o coração~~ **saiu em 16/09** — a 2ª forma é o PREDADOR (`src/entities/Predador.ts`, HP 180); os knobs dele
     estão na tabela "O que ajustar" do START, e esses SIM estão em ajuste com ele jogando

⚠️ **A Fatia 7 (Fase 4) mexe em GEOMETRIA, não só em pintura.** As colunas dos corredores são
props COM hitbox. Instalar arte recortada mais justa no lugar da atual ENCOLHE o vão sem nada no
roteiro mudar — é a armadilha do cargueiro (Task 5 da Fatia 3) aplicada a level design. **Medir
os vãos ANTES e DEPOIS**, como a regressão da Task 6 fez com as hitboxes.

**As frentes abaixo seguem abertas, mas DEPOIS do que está acima:**

5. **PLACAR ONLINE (Supabase)** — a próxima frente. **BLOQUEADA: falta o Henrique passar a
   URL do projeto + a anon/public key** (Settings → API no painel do Supabase). Plano: tabela
   `scores` (name, score, handling, stage, ship, victory, created_at) + RLS (insert anônimo,
   select público); submit via fetch REST na GameOverScene (sem SDK); tela de ranking (top
   por condução + melhores runs).
6. **DEPLOY (Vercel)** — depois do placar: `npm run build` é estático (vite → `dist/`).
   ⚠️ O CORS do Supabase precisa do DOMÍNIO FINAL — configurar depois do primeiro deploy.
7. **Polimento menor**: cabos desenhados ancorando as duas formas do chefão a chão/teto
   (receita da catenária da doca); acabamento da cutscene 3. Modo Sobrevivência (roadmap 10)
   fica para depois dessas frentes.

**Estado do repositório (2026-09-23):** a **Fatia 7 foi mergeada `--no-ff` em `main`** e empurrada
para o `origin` (V2). A branch `feat/fase4-visual` fica no `origin` e pode ser apagada quando ele quiser.
Os blocos abaixo são histórico.

**Estado do repositório (2026-09-17):** a **Fatia 7 corre em `feat/fase4-visual`**, com o B3 (o predador) em três
rodadas commitadas localmente — ⚠️ **NÃO empurradas** (o `origin` da branch ficou em `6c2fe4f`, de 15/09); empurrar
quando ele pedir. O resto abaixo é o estado de 15/09 e segue valendo.

**Estado do repositório (2026-09-15, fim de sessão):** `main` está em **`f417c0e`**, com a
**Fatia 6 mergeada `--no-ff`** e empurrada; a **Fatia 7 corre em `feat/fase4-visual`**, com tudo o
que está acima commitado e empurrado — a branch `feat/cutscene3-visual` também está em `origin` e pode ser
apagada quando ele quiser. O remoto é `origin`
(github.com/HenriqueCrosio/AlienWorld-Remastered-V2 — ⚠️ o remoto `legacy` é o repositório
ANTIGO, **não empurre nada para lá**). Verificado ANTES do merge, não de memória: `npm run build`
limpo, `_cut3/probe-cut3-visual` (50 asserts), `probe-interlude3` e `probe-stage4` verdes.

⚠️ **A SESSÃO DE 05/09 CAIU NO MEIO DO FECHAMENTO** (cmd fechado à força). Os commits de código
estavam salvos, mas os docs e o push não — foram refeitos em 06/09. Ficou uma lição de higiene: o
HANDOFF chegou a AFIRMAR "empurrada para `origin`" antes do push existir. **Documento escrito na
frente do fato vira mentira se a sessão cair.**

⚠️ **UM ASSERT BARULHENTO CONHECIDO, NÃO O AFROUXE:** o risco de emenda na faixa do casco
(`probe-f3-visual`) reprova ~1 em 4 execuções. O ruído já existia antes das sombras novas —
medido no código de `HEAD` sem o plantio. **Rode de novo antes de concluir.** Os outros dois do
mesmo tipo são o rodapé do casco e a contagem de lança-mísseis (varia de 2 a 6 — e em
2026-09-02 deu **8**, então a faixa real é mais larga do que este doc registrava; três execuções
seguidas deram 8, 4 e 3). **Rode de novo antes de concluir; não afrouxe o assert.**

**Saldo PixelLab: 1271 GERAÇÕES + $0.398 de crédito** (2026-07-20). Descoberta da sessão:
no Tier 2, **animação v3 e key art pixflux custam 1 GERAÇÃO cada** (não USD) — animar é
barato. Pipeline novo: `scripts/gerar.mjs` (cria objeto; schema StyleReferenceImage) +
`scripts/anim-sheet.mjs` (animação → sheet sem jitter). A API teve uma instabilidade de
~4h hoje (500 em tudo; sem-auth continuava 401 — diagnóstico: problema DELES, não da chave).

**Atalhos de dev:** `[M]`=F3, `[N]`=serpente, `[P]`=cutscene 3, `[L]`=F4, `[K]`=chefão final,
`[F]`=cutscene final.

### 🆕 Sessão 2026-07-20 (parte 4) — MENU COM A KEY ART + HUD + PROJÉTEIS LEGÍVEIS

A leva do "passe visual" da interface: a primeira impressão (menu), a leitura em combate
(HUD) e a dos próprios tiros.

- **O MENU agora é a KEY ART** (`menu-keyart.png`, 384×216 = a resolução exata do jogo —
  o Leviatã-baleia sobre a lua morta com a nave de rastro azul; já estava commitada,
  carregada no BootScene como `menuKeyart` com a guarda de sempre: sem o PNG, o menu cai
  no layout antigo de parallax + véu, INTACTO como `layoutFallback()`). A arte já conta a
  história, então nada a cobre: ela ACORDA com um fade-in de 1s; o título (20px, gelo
  `playerGlow`) pousa no céu livre entre a nave e o horizonte com fade atrasado + pulso
  sutil; o CTA `ENTER · COMEÇAR` (NOVO atalho — ENTER/ESPAÇO = diegética, o recomendado)
  é o que pulsa de verdade; as 3 conduções viraram UMA LINHA cada no terço de baixo,
  sobre uma faixa escura de alpha 0.45 (a régua: legibilidade sem assassinar a arte); 12
  estrelas CINTILAM em pontos fixos escolhidos a dedo no céu livre (a arte é um quadro
  parado — o "vivo" vem de fora dela); os hints de DEV subiram para o topo. A escolha de
  condução, os atalhos e TODOS os corta-caminhos de dev continuam os mesmos.
- **HUD: a faixa de progresso da fase AGORA EXISTE.** O andamento até o chefão só existia
  no relógio do diretor e na aproximação do parallax — não era desenhado em lugar nenhum
  (o diagnóstico falava de "faixa de losangos de progresso"; os losangos do HUD são as
  VIDAS, e ficaram como estão). Ela é 1px no rodapé da faixa escura do topo: trilho
  estático quase invisível + preenchimento ciano crescendo com `elapsed/bossTime`; quando
  o chefão entra, completa e pulsa em VERMELHO (`enemyBright`, seno por `time.now` —
  tween pausaria no hitstop, e a barra é a única coisa que deve continuar viva no
  freeze). Os **banners de ato** ganharam entrada com fade+slide curto (6px em 220ms) e
  uma faixa escura discreta atrás (o aviso cai no meio da luta — a legibilidade não pode
  depender do que explode atrás).
- **Os projéteis do jogador ganharam HALO aditivo** (dois emissores ÚNICOS no
  `WeaponSystem`, ciano e quente — nunca um por tiro): o bolt de 11×6px se perdia no
  ruído. O traçante e o fogo da shotgun são QUENTES por design (munição de canhão, não
  raio — `makeTracerRound`); o resto é ciano, a cor do jogador; teleguiado não ganha (o
  rastro teal já desenha a curva). Calibragem MEDIDA em A/B de screenshot (armadilha 35):
  vida 40ms, escala 1.4, alpha 0.28 — a 1ª versão (50ms/2.2/0.4) fundiu a rajada da HMG
  num feixe contínuo. Tiros inimigos INTOCADOS: a separação ciano/laranja × magenta fica
  ainda mais clara de relance.
- **Sonda `probe-menu.mjs` reescrita com asserts** (era só um print): key art na cena em
  384×216 com o fade terminado, título visível (assert no PISO do pulso — armadilha 36),
  CTA, as 3 conduções no terço de baixo, as estrelas de cintilação. Regressão inteira
  verde de novo + typecheck limpo.

### 🆕 Sessão 2026-07-20 (parte 3) — O PASSE VISUAL DAS EXPLOSÕES (sheets animadas + hitstop)

O veredito do Henrique sobre a cutscene final ("interessante no conceito, fraca no visual e
design") virou uma leva inteira de efeitos. As 3 sheets do PixelLab (`explosion-sheet` 13f 64²,
`explosion-big-sheet` 13f 128², `leviathan-dying-sheet` 9f 116² — **1 geração cada**, ~$0.015 no
total, aprovadas antes do código) entraram como SPRITESHEET no BootScene (mapa `SHEETS`, com a
guarda de sempre: sem o PNG, a textura não existe e o jogo cai nas partículas — arte entra
asset por asset).

- **`Fx` reescrito**: as animações `explosion` (18fps), `explosion-big` (13fps — massa grande
  explode devagar) e `implosion-big` (os MESMOS quadros ao contrário: fumaça→chama→núcleo =
  matéria SUGADA) são registradas uma vez. `explode()` = sheet + as fagulhas de sempre (a sheet
  dá o CORPO, a partícula dá a energia — sozinhas, nenhuma das duas bastava) + shake, e ganhou
  um 4º parâmetro `depth` (armadilha 30). Sprites one-shot com `once('animationcomplete',
  destroy)` — sem pool. `explodeBig()` (shake longo + flash), `implodeBig()`, `sheetExplosion()`
  (sem shake: os impactos da chuva de meteoros caem em SILÊNCIO).
- **HITSTOP na morte de chefão (150ms) — a técnica:** pausa-se o MUNDO (`physics.world.pause()`
  + `tweens.pauseAll()` + `anims.pauseAll()`) e **NUNCA o relógio da cena**. `hitstopAte` é um
  instante do `time` do update (que nada pausa): enquanto ele não passa, o update devolve no
  1º frame (freeze-frame); quando passa, o próprio update rearma tudo. Nenhum `delayedCall`
  participa do descongelar — é a armadilha clássica do hitstop (congelar o timer que
  descongela) evitada por construção. Os `delayedCall` da cadeia de explosões seguem correndo,
  e a 1ª explosão estoura DENTRO do quadro pregado: cinematográfico, não bug. Morte de chefão
  = hitstop + cadeia de 8 + `explodeBig` final antes do destroy. **A BOMBA (K)** ganhou a
  `explosion-big` ×1.7 no centro da tela.
- **Cutscene 1**: o final da Aurora agora é IMPLOSÃO VISUAL — duas `implosion-big` no casco
  (era um `explode(4)` de partícula) + grandes na cadeia do convés. **Cutscene 2**: a cadeia da
  doca tem `explode-big` a cada 3 estouros e o estouro final é a sheet grande — TUDO com depth
  na frente da doca (ver armadilha 30: estourava ATRÁS da estação).
- **Cutscene 4 (a prioridade)**: o beat 3 trocou o sprite ESTÁTICO pela animação
  `leviathan-dying` em pingpong (dura o beat sem congelar; o estático virou fallback), com a
  cópia aditiva laranja AGORA ANIMADA JUNTO; a cadeia na espinha é de explosões da sheet (com
  grandes a cada 5), depth corrigido; a partição ganhou o rasgo em `explosion-big` + 8
  fragmentos; as estelas dos meteoros foram afuniladas em duas camadas (armadilha 31) e os
  impactos ganham a sheet pequena SEM shake; a lua subiu para depth 61 (armadilha 32). **Os
  beats, a fiação e os ~42s NÃO mudaram** — o trabalho foi visual. `probe-interlude4` cobre a
  animação viva (textura da sheet + `isPlaying` + o quadro AVANÇANDO entre duas amostras).
- **Sonda nova `probe-fx.mjs`**: mata um inimigo pela via REAL (alinha a nave e segura o J)
  e prova que a morte dispara um sprite da sheet, que ele toca e que se destrói ao completar.
- Regressão: stage2, stage3, stage4, chain, interlude, doca, interlude4, bomba, fx — todas
  verdes; `npm run typecheck` limpo. Revisão visual quadro a quadro de TODOS os beats (a régua
  era "cara de AAA pixel art").

### 🆕 Sessão 2026-07-20 (parte 2) — A CUTSCENE FINAL (O AFASTAMENTO) construída

A última peça narrativa do jogo existe: `src/scenes/Interlude4Scene.ts`, ~42s medidos,
**sem painel, sem escolha, sem tecla de pular** — o jogador assiste ao que causou.

- **Decisões fechadas** (as 3 pendentes da proposta): (1) **vitória AMARGA** — a chuva de
  meteoros cai sobre a colônia morta e **a música CALA** na chuva (`Music.stop`); (2) **arte
  nova já existia** — `leviathan-dying.png` e `leviathan-split.png` foram geradas no PixelLab
  no início da sessão (commits anteriores), sem gasto novo; (3) **crédito mínimo**: a cena
  desemboca no GameOver normal, que ganha o rodapé `UM JOGO DE HENRIQUE CROSIO` **só** quando
  `victory && stage === 4`.
- **Os 6 beats** (tempos em ms): DE DENTRO (nave fugindo para a ESQUERDA, entulho do
  `selarBoca` em posições fixas) → RUPTURA 8200 (corte no clarão) → AFASTAMENTO
  (o Leviatã MORRENDO — desde a parte 3 é a ANIMAÇÃO `leviathan-dying` 9f em pingpong, com a
  cópia ADD pulsante animada junto + explosões da SHEET em cadeia na espinha; o estático
  `leviathanDying` virou fallback) →
  PARTIÇÃO 16200 (`leviathanSplit` em container de **2 crops**, metades separam com rotação
  oposta enquanto o conjunto encolhe para (92,56) escala 1.2 — o `setApproach()` invertido) →
  RETORNO 19400 (a lua cresce para escala 2.1 em (316,106), tint 0x9aa4c4 + brilho ADD
  0xff8c1a; banner `KEPLER · A COLÔNIA MORTA`) → CHUVA 23400 (4 meteoros a cada 700ms, depois
  38 a cada 210ms, container rocha+trilha ADD, impactos **sem shake**) → BEAT 6 35800 (a nave
  que ELE escolheu, pequena, contra a lua) → fadeOut 41800 → GameOver.
- **Fiação**: `STAGES[4].interlude = 'Interlude4'`; `GameScene.victory()` testa `interlude`
  **PRIMEIRO** (mesmo com `next` null); BootScene carrega as duas texturas; Parallax ganhou
  `setMoonVisible()` (espelho do `setLeviathanVisible`).
- **Sonda**: `node scripts/probe-interlude4.mjs` — 20 asserts verde (usa `[F]`, tira um
  screenshot por beat, mede a duração). A `probe-stage4` agora **atravessa** a cutscene depois
  de matar o NÚCLEO (poll de 55s até o GameOver, sem tecla de pular).
- **Lições visuais pagas nesta cena** (detalhe nas armadilhas 28/29): `setCrop` não reancora
  a origem; o modo `nebulosa` do Parallax acende a banda `casco` com qualquer densidade < 1
  (por isso a cena roda em modo `espaco` com lua e leviatã escondidos); a lua placeholder fica
  feia acima de ~2.2 de escala; aditivo sobre o disco inteiro clareia em vez de aquecer.

### 🆕 Sessão 2026-07-19/20 — F3 APROVADA, CUTSCENE 3 e a FASE 4 INTEIRA (a campanha fechou)

**O Henrique jogou a F3 pós-correções e APROVOU**: "gostei da fase com a aranha, o pulo
agregou; a serpente ficou muito boa, as fases ficaram divertidas". Balanceamento da F3
FECHADO até motivo novo. Em seguida planejamos juntos a transição F3→F4. **Decisões dele:**

1. **CUTSCENE 3 (`Interlude3`)**: a nave do jogador sai DANIFICADA da luta com a serpente e
   **cai num hangar DENTRO do Leviatã** (é engolida — a "ponte queimada" desta vez é a saída:
   a única direção é para dentro). Pouso SUJO: derrapa no convés com fagulhas, não o pouso
   limpo das outras. **O dano é por CÓDIGO, não arte gerada** (fumaça/fagulhas/thrust falhando/
   wobble — funciona para as 8 naves; arte por nave estouraria o saldo). Painel de escolha no
   hangar; **narrativa: o hangar guarda carcaças da frota engolida** (a Frota Morta da F2 —
   você salva uma nave irmã).
2. **A F4 É A FASE FINAL** → o hangar usa **`ROSTER_FINAL`** (entra a BATERIA de 4 canos;
   ShipPanel precisa aceitar 8 slots). Chefão = o desfecho (coração/núcleo do Leviatã — design
   ainda aberto).
3. **A F4 NÃO tem flap** (decisão do Henrique, REVERTE o "flap volta" antigo). A regra
   diegética fica INTACTA: o interior do Leviatã é **zero-G** (`zone: 'vacuo'`), voo livre.
   O eixo de dificuldade é **PRECISÃO DE VOO**: corredores apertados com chão E TETO
   (referência dele: corredores industriais tipo Metroid). Verbos da campanha: F1 desviar →
   F2 abater → F3 anatomia → **F4 precisão**. Engenharia: `TerrainSystem` só ancora no chão
   (`GROUND_Y`) — precisa de âncora de TETO (extensão, não sistema novo). Visual: modo
   **`interior`** no Parallax (parede industrial + JANELÕES mostrando o espaço/nebulosa,
   tubulações, vigas — referência dark sci-fi industrial do Henrique).
4. **Ordem de ataque**: arte do hangar (a peça que trava a cena; ORÇAR antes — saldo $0.91) →
   `Interlude3Scene` + `probe-interlude3.mjs` + atalho dev `[P]` → só ligar `next: 4` quando
   `STAGES[4]` existir (armadilha da rede `STAGES[x] ?? STAGES[1]`) → Parallax `interior` →
   teto no TerrainSystem → `STAGE_4` → chefão final.

**✅ EXECUTADO NA MESMA SESSÃO — a cutscene 3 está PRONTA:**

- **Arte**: 2 lotes de 160px (~$0.24). O Henrique escolheu a ARTE do lote 1 e pediu as janelas
  SEM FUNDO → `scripts/vazar-janelas.mjs` vaza por COR (teal+estrelas, faixa medida y=38..92)
  com despeckle de ilhas; reservas guardadas no PixelLab (`f3043c44` lote 1, `95b8b334` lote 2).
- **`Interlude3Scene`**: convés MEDIDO (DECK_ROW=138, faixa vermelha de largura total;
  `find-pad.mjs hangar 80` — y=96..113 são luminárias da PAREDE, não pista). Nave entra
  CAMBALEANDO (senoide y/ângulo no update + `anims.timeScale` sorteado a cada 240ms + fumaça
  `puff` sem ADD), CAI (Quad.easeIn — cair ≠ pousar), QUICA uma vez e DERRAPA com fagulhas até
  x=240 (entre as carcaças da arte). Fumaça APAGA na troca de nave (a nova está inteira, e a
  sonda cobra isso). Colapso = só a metade ESQUERDA explode (a boca): o lugar sobrevive, a
  ENTRADA morre — 1ª cutscene em que a ponte queimada é a saída.
- **Fundo**: parallax `nebulosa` com `setNebulaDensity(0.45)` (borda da nuvem da F3 — `espaco`
  mostrava a Lua/cinturão da F2, o fundo mentindo) e **`setLeviathanVisible(false)`** (método
  novo no Parallax): dentro do Leviatã, a silhueta distante dele pelas janelas seria mentira.
- **ShipPanel**: NADA mudou — já era adaptativo (passo=largura/contagem, teclas até EIGHT);
  com 8 naves o passo fica 46px. Verificado pela sonda.
- **Fiação**: `STAGES[3] = { next: 4, interlude: 'Interlude3' }`; a guarda da cena fecha na
  VITÓRIA enquanto `STAGES[4]` não existir. `probe-stage3` atualizada: matar a fusão agora
  entrega o HANGAR (não mais o GameOver) — e passou de ponta a ponta.
- **REVISÃO VISUAL QUADRO A QUADRO** (pedido do Henrique: "você mesmo visualize"): a sonda
  passava e a cena tinha defeitos que SÓ imagem mostra — (1) touchdown/parada DENTRO do monte
  de carcaças (nave sumia no metal cinza) → toca em x=144 (sob o portão), para no vão x=258;
  (2) fumaça tímida → alpha/escala maiores; (3) colapso SEM CICATRIZ (a cena ficava idêntica
  depois) → `selarBoca()`: entulho escuro cai e MURA a metade esquerda, de baixo p/ cima, na
  FRENTE das janelas (DEPTH_ENTULHO 72 > arte 70); (4) **BUG LATENTE**: a tela de vitória
  tinha "FASE 1 COMPLETA" FIXO da era de fase única → GameOver agora recebe `stage` (+ gancho
  por fase: "engolido · O INTERIOR aguarda") e TODOS os remetentes passam (GameScene,
  Interlude2, Interlude3). Lição: sonda que passa não prova que a cena está BOA; beat visual
  se revisa com OLHO.
**✅ A FASE 4 FOI CONSTRUÍDA NA MESMA SESSÃO (corredores; chefão em ANDAIME):**

- **`STAGES[4]` existe** (O INTERIOR, `zone: 'vacuo'`, fase FINAL, `next: null`) e a campanha
  encadeia INTEIRA: F1→I→F2→I2→F3→I3→**F4**→vitória ("FASE 4 · o Leviatã caiu" já no gancho).
- **Parallax modo `interior`**: a PAREDE de fundo é a arte do hangar repetida (mesma família
  da cutscene — as janelas vazadas mostram a nebulosa de graça), bandas contínuas de `derelict`
  no chão E NO TETO (flag `teto` nova no ScatterLayer: origem no topo + flipY), vigas
  horizontais no primeiro plano (com `faixa` — giradas viravam BORRÃO preto, revisão visual).
- **TETO no TerrainSystem**: `TETO_Y` + `spawn(kind, { anchor: 'teto', alturaPx, tint })`.
  Guarda dura: prop de teto NÃO atira (a boca do cano é medida para a torre de pé). Tint de
  interior nas colunas (0x6b7894 — a rocha branco-gelo da lua gritava dentro do bicho).
- **Evento `corredor`** (rate + gap): pares chão+teto ATÔMICOS com vão garantido, altura do
  vão sorteada com margem de 24px das bordas — alturas independentes somariam parede
  impassável, e impassável não é difícil, é roubado. Arco do roteiro (~86s): vão 110
  (aprender o teto) → 96+sensores → kamikazes no duto → respiro → **O APERTO (76px)** +
  cargueiro → pico 84px → silêncio → NÚCLEO.
- **✅ O CHEFÃO FINAL EXISTE EM DUAS FORMAS (`src/entities/BossNucleo.ts`).** O Henrique
  CRIOU a 1ª forma na interface do PixelLab (`03ef8c07` → `guardiao.png`) e propôs a
  estrutura: **GUARDIÃO → CORAÇÃO** ("primeiro encontro da luta, depois surge o coração e as
  camadas") — a estrutura da serpente aplicada ao fim.
  1. **GUARDIÃO** (HP 90, móvel): a besta enrolada em volta da massa viva. PARADO = a barriga
     vermelha é alvo (e brilha); ao INVESTIR (telegrafado a cada 6s, mirado no passado — dá
     para reagir) o corpo FECHA inteiro e a bala morre no casco. Mover = sístole dito de outro
     jeito: as duas formas falam o mesmo idioma.
  2. **CORAÇÃO** (HP 180): a casca morre em convulsão (o beat pré-fusão da serpente), estoura,
     e o coração SURGE fechado. Sístole (parede + glóbulos `bolt3` laranja + anticorpos) e
     diástole (a ferida BRILHA e ele fica quieto — a janela é a recompensa). Fases 66%/33%;
     PAREDES de corredor na luta da fase 2 em diante (gap 92→84). UMA barra para as duas
     formas (270 total): a luta é uma só e a barra é a promessa do tamanho dela.
  Geometria MEDIDA nos dois PNGs (`find-pad`): massa x=106..197 y=105..186 (G_CORE_OFF
  +27,+31); ferida x=52..91 y=56..87 (C_CORE_OFF +10,+10). Corpo-absorvedor = SÓ o domo
  superior nas duas formas (a armadilha da cabeça laranja, não paga três vezes).
  `probe-stage4`: **18 asserts**, com BALA REAL nas três situações (guardião parado fere /
  coração fechado segura / aberto fere), a TROCA de forma com arte junto, paredes em luta e
  vitória. **Polimento pendente: cabos desenhados ancorando as formas a chão/teto (catenária
  da doca); cotos da arte terminam no ar.** `probe-stage4.mjs`: 9 asserts (modo interior, pares com vão EXATO de 110px, o teto
  MATA por overlap real, andaime fecha na vitória). `probe-interlude3` atualizada: o hangar
  agora ENTREGA a F4 (não mais a vitória).

- **O INTERIOR PREENCHE A TELA INTEIRA** (feedback do Henrique: "metade da tela não tem nada").
  A "boca aberta para o espaço" na metade esquerda lia como fim do desenho. Correção: a arte
  ENTRA DUAS VEZES — `[espelhada | arte]`, o truque do chão da F1 (emenda de espelho é
  invisível) — e o anel da arte vira um PORTÃO DUPLO central, o ponto focal da cena. A faixa
  do convés, o teto e as lâmpadas continuam sozinhos (a viga e a linha de pista desenhadas à
  mão foram REMOVIDAS). O placar ganhou FAIXA ESCURA própria (não existe mais canto de céu
  limpo — mesma regra do ShipPanel: legibilidade não depende da arte atrás). A entrada fica
  implícita fora da tela à esquerda — e é aquela metade que o entulho mura no colapso.

### Sessão 2026-07-18 (parte 2) — FASE 3 + correções do 1º playtest dela

- **A ORDEM DAS CABEÇAS É AZUL → VERDE → LARANJA, E ISSO É ESTRUTURAL.** No 1º playtest a
  vulnerável era a laranja (fundo direito): o jogador chega pela ESQUERDA, o corpo ABSORVE
  tiro, e a bala morria no casco antes de alcançá-la — chefão invencível, campanha travada.
  Correção tripla: (1) estados REGERADOS na ordem nova (`serpente-2c` = sem a ciano,
  `serpente-1c` = só a laranja erguida — os PNGs antigos foram substituídos, mesmas chaves);
  (2) o corpo-absorvedor agora cobre SÓ AS ROSCAS (metade de baixo — `ajustarCorpo()`), com a
  faixa das cabeças de corredor livre; (3) `probe-stage3` ganhou o teste que faltava:
  **alcançabilidade por BALA REAL em cada fase** (a 1ª sonda dava dano via `boss.damage()` e
  por isso não pegou o bug — armadilha 19 em versão nova: sonda que pula a balística não
  testa a luta). Verbos por cor mantidos: ciano=investida, verde=leque, laranja=rajada.
- **A serpente EMERGE do Leviatã** (pedido do playtest): mais central (STATION_X 252), mais
  baixa (BASE_Y 124, ondulação 14), com a BRECHA — 3 placas `derelict` escuras na frente da
  base dela (depth 35, viajam junto) escondendo a parte de baixo do corpo.
- **A aranha PULA** (pedido do playtest): ciclo andar/atirar + a cada ~7s telegrafa (agacha
  piscando), SALTA num arco mirado no lado do jogador (anim `aranha-jump`, mesma caixa do
  walk — sem salto de sprite) e aterrissa com ANEL radial de 6 tiros + shake. O leque de 3 e
  o anel são o combo dela.
- F3 completa da sessão: modo `nebulosa` (3 camadas + véus, `setNebulaDensity` — sair da
  nuvem e revelar a banda `casco` são o MESMO fade), `STAGE_3` em dois atos, aranha como
  `EnemyKind` roteirizado (`miniboss`), contrato `StageBoss.targets[]`, `BossSerpente` com
  4 fases de anatomia (50+50+50+60), cotos fumegando, cadeias de explosão, convulsão →
  FUSÃO 15% maior. `[M]`/`[N]` no menu dev. `find-cabecas.mjs` mede as cabeças por COR.

### Sessão 2026-07-17/18 (parte 1) — RÓSTER v2, 7 ARMAS, EFEITOS e PASSE VISUAL

A maior sessão do projeto. Tudo validado por sonda e aprovado em partes pelo Henrique ao longo
do caminho; commit único no fim.

- **RÓSTER v2 (src/ships.ts).** SETE naves novas, todas de PERFIL (arte PixelLab instalada +
  animação de propulsão cada): o **JATO** (X-wing 40px, 38×22 em jogo) é a nave INICIAL da
  campanha (`DEFAULT_SHIP`); a Aurora libera **verde/creme/cinza** (`ROSTER_AURORA`, 4 com o
  jato); a Doca soma **branca/alien2/Arauto** (`ROSTER_DOCA`, 7); a **canhoes** (4 canos) está
  em `ROSTER_FINAL` e SÓ entra quando a fase final existir. As 3 naves antigas viraram legado
  (defs mantidos, fora dos rósters). A **cinza (FANTASMA)** usa a arte ORIGINAL da 1ª nave
  (anim de 7 quadros — o `FRAMES` dela é 7, não 9). O ShipPanel ganhou fileira ADAPTATIVA
  (passo encolhe p/ caber 7 slots) e a barra de DANO subiu o teto para 5 (o obus).
- **7 ARMAS-BASE novas (WeaponSystem).** tracer (DUPLO CADENCIADO do jato: 2 canos paralelos,
  munição TRAÇANTE vermelha/laranja `tracerRound` 8×1 desenhada no Boot — spec do Henrique),
  obus (dano 5 lento), agulha (6/s fina), salva (rajada 3×dano 2 + pausa 0.8s — dano 2 porque
  a 1 a média caía p/ 3.1 dps), perfurante (ATRAVESSA inimigos, 1 hit por inimigo por
  projétil, morre em rocha), bateria (4 canos ±2°), lamina (onda TEAL alta). Extensões
  opcionais no `WeaponDef`: `muzzles`/`burst`/`pierce`/`bulletScaleY`/`tint` +
  `stretchX`/`glow`/`muzzleFlash` (peso visual, hitbox compensada). Hitbox de bala tem PISO de
  3px (o traçante de 1px de arte atravessava sem tocar). **`scripts/probe-armas.mjs`** mede
  as 7 em jogo (13 asserts) — ela já pegou a si mesma coletando pickup no meio da medição.
- **EFEITOS.** Cometa da Torre girado no vetor de voo (arte aponta +40°; corpo virou CÍRCULO
  r=4.5 na bola, não na cauda); traçante da Capitânia com ADD+trilha+flash; **torres de solo
  atiram MÍSSEIS** (chave `missile`, arte PixelLab 30×11 a escala 0.8, hitbox e velocidade
  FECHADAS compensadas); tiro de drone com glow; estilhaços de mina/flak com ADD; **Enxame com
  trail teal** (a curva finalmente é visível); Lança esticada 1.8× (dano 3 aparece); obus pulsa.
- **FLAK EM DOIS TEMPOS** (pedido do Henrique): a salva da fúria lança **2 cápsulas + a 3ª
  após 3s** (`lancarCapsulas`), com guarda contra chefão morto. `probe-flak.mjs` conta no
  lugar certo agora.
- **CUTSCENES.** A nave que CHEGA em cada cutscene é a REAL (o jato na Aurora; a escolhida na
  Doca). O `deckRim` da Aurora cobre SÓ o vão opaco do convés (arte x=19..102 — media 384px e
  flutuava sobre a lua: a "linha estranha"). A doca ganhou PLATAFORMA de rocha na base da cena
  + feather do topo esquerdo (passe 4 do `feather-doca.mjs`).
- **PARALLAX / passe visual.** Primeiro plano de `0x05070f` → `0x121a2e` (era mancha preta);
  camadas aceitam `tints[]` por sprite (nebulosa azul/violeta/petróleo; cinturão com
  ferrugem); **tráfego distante** da colônia na F1 (silhuetas de batedor, faixa alta, fator
  0.08); `setForegroundDimmed()` apaga o primeiro plano nas lutas de chefão (fica nas fases —
  é dificuldade; nos chefões tapava a leitura). Camadas novas de fundo: **skyline da colônia**
  (F1) e **casco morto** (F2) + **cometa raro** (ver ART/Parallax).
- **CHÃO DA F1** (pedido final da sessão): o "trilho" de rebites virou **rocha rachada** —
  `ground-tile.png` novo é `[arte | arte espelhada]` (128×48, emenda invisível por espelho;
  só ~10px aparecem: GROUND_Y = 216−10, então a banda escolhida da arte é a de rachaduras
  densas e o tile vai SEM tint). Camada de **entulho** no solo (asteroid pequeno, factor 1.0,
  tint do chão) quebra a repetição. E a fumaça dos mísseis das torres trocou `spark` (quadrado
  2×2 — aparecia como CAIXAS na boca do cano) pela partícula **`puff`** redonda do Boot.
- **SONDAS.** `probe-interlude.mjs` estava APODRECIDA (lia campos extintos e nunca confirmava
  a escolha — não media nada) → modernizada com asserts reais. `probe-doca` escolhe o Arauto na
  tecla **7**. Fase 1 abre com TRAÇANTE no HUD.
- **PixelLab:** lições novas **16 e 17** no `assets/raw/prompts.json` — a vista lateral
  FUNCIONA com `view: sidescroller`, e a REFERÊNCIA dita câmera E tamanho (a maior style_image
  define o tamanho da saída; p/ 32px a referência tem que ter 32px).

### O que mudou na sessão anterior (2026-07-15)

Correção de um mal-entendido da sessão anterior + acabamento da cutscene da Doca:

- **A arte da DOCA foi TROCADA.** O agente havia instalado o objeto errado (`d3f448af`); o Henrique
  tinha escolhido o **`2de00dd3`** (o outpost LARGO e denso). Agora é esse. A **pista foi
  remedida** — nesta arte ela não "salta para o vazio", está EMBUTIDA no centro-direita, e só se
  acha pela COR (as marcações são VERMELHAS): `PAD_ROW=90`, `PAD_X0=94`, `PAD_X1=144`, arte 160×160,
  `SCALE=1.5`. Ferramenta nova: `node scripts/find-pad.mjs doca 80`.
- **BORDA RETA esfumada.** A arte nova é densa e a rocha vai até as bordas do quadro → parada contra
  o vazio, os cortes retos liam como "caixa de PNG". `node scripts/feather-doca.mjs` esfuma SÓ a
  rocha nas bordas (nunca as estruturas nem a pista). ⚠️ **É obrigatório rodar depois de reinstalar
  a doca.**
- **PLANETA EXPLODINDO no fundo** (`33a331de` → `planet-shattered.png`): o Henrique pediu asteroides
  ao fundo da cutscene. É o mundo partido com o núcleo em lava — a causa do cinturão, vista de
  perto. Entra na `Interlude2Scene` (depth −85, `setFlipX`, tint escuro), no céu à direita.
- Verificado com `node scripts/probe-doca.mjs`: pousa NA PISTA (x=209,y=144), róster com o Arauto,
  cabos arrebentam, textura da nave troca certo. `npm run typecheck` limpo.
- **PixelLab: nada gerado** (só instalei objetos que já existiam). Saldo intacto **~$5.43**.

**A Fase 2 foi jogada e APROVADA pelo Henrique** depois do rebalanceamento: *"a fase 2 tomou outra
dimensão, tanto visual quanto de dificuldade; as minas de aproximação casaram com a progressão; o
chefão ficou ótimo"*. O flak da Capitânia também foi confirmado em jogo. **Não mexa nesses números
sem um motivo novo.**

### O PRÓXIMO PASSO É A FASE 3 — e a ordem já está decidida

1. **A NEBULOSA primeiro** (o Henrique pediu o impacto visual antes de tudo): a fase abre *dentro*
   de uma nebulosa. É o que tira o jogo do tom monótono que ele arrasta desde a Fase 1.
2. **Regerar a ARANHA de lado** (ela veio de frente e com moldura pintada no PNG) — usando a atual
   como `style_images`.
3. **Fazer os ATAQUES da serpente** (o idle dela já está pronto e bom).
4. Montar `STAGES[3]` com os **dois atos** e ligar a `Interlude2Scene` nela.

Tudo isso está detalhado em **"A FASE 3 — O CASCO"**, mais abaixo. **Leia aquela seção antes de
gerar qualquer arte** — ela explica por que a serpente é o chefão e a aranha é o mini-boss, e a
razão não é estética, é física (a aranha ANDA, e precisa de chão).

⚠️ **A REDE `STAGES[x] ?? STAGES[1]` CONTINUA ARMADA** (histórico: este aviso existia porque a
Fase 3 não existia). Hoje as 4 fases existem, mas a regra permanece para quem for criar a 5ª:
uma cutscene que chame a `GameScene` com uma fase inexistente despeja o jogador na **Fase 1**,
sem aviso, depois de ele ter vencido a anterior. **Por isso toda interlude checa `STAGES[proxima]`
antes** e cai na tela de vitória se a fase não existir (ver `avancar()` nas três).

**Saldo PixelLab: ~$0.67** (2026-07-19, após os 2 lotes do hangar da cutscene 3 a ~$0.12
cada — as gerações da assinatura ACABARAM: tudo sai do crédito. O que resta é para o
TILESET/props do interior da F4 e o chefão final. Orce antes de gerar; dano de nave e
efeitos saem por CÓDIGO, não por arte).

---

## O que é o projeto

Remaster de *Alien World v2* (Unity, 2024). **O projeto Unity original está PERDIDO** — sobrou só
o build compilado em `AlienWorld_v2/`. Portanto isto é um **rebuild**, não um port.

**Stack:** TypeScript + Phaser 3 + Vite. `npm run dev` → http://localhost:5173

---

## ROADMAP

### 📜 O PASSE VISUAL POR FATIAS — registro (o roadmap vivo e a numeração certa estão no 🧭 do topo)

O conteúdo do jogo está todo de pé (tabela abaixo). O que corre agora é o passe visual, fatia a
fatia, cada uma com spec → plano → implementação → **teste jogado pelo Henrique** → merge.

| Fatia | O quê | Estado |
|---|---|---|
| 0 | Menu "O Despertar" | ✅ mergeada |
| 1 | Fase 1 — cenário | ✅ mergeada |
| 2 | Fase 1 — inimigos e chefão | ✅ mergeada |
| 3 | Cutscene 1 | ✅ mergeada |
| 4 | Cutscene 2 — a doca do cinturão | ✅ mergeada (`ee4e2a0`) |
| 5 | **Fase 3 — o casco do Leviatã** | ✅ **mergeada (`a28dd07`), 5 testes jogados** |
| — | *a fusão da serpente (o último item da 5)* | ✅ fechada em `4848820`, aprovada por ele |
| 6 | **Cutscene 3 — a queda no hangar** | ✅ **mergeada (`f29c46d`), aprovada no teste jogado de 2026-09-05** |
| 7 | **Fase 4 — o interior** | ✅ **mergeada `--no-ff` em 23/09, aprovada no rejogo da fase inteira** — lugar, moldura, golfinho, bordas, o guardião (arte + luta + leitura), o predador, a posição do chefão e a **borda C do duto com o pilar da costura** — **todos jogados e aprovados**. As **3 portas** e o **esfíncter** foram jogados e aprovados (21–22/09); o **gore**, a câmera lenta do estouro e o sangue na borda fecharam em 22/09. O rejogo inteiro passou em 23/09, com a câmera lenta em quatro tempos |
| 8 | Cutscene final + as baleias erradas | ⬜ **PRÓXIMA** — as baleias erradas estão SÓ na cutscene final |

Depois das fatias, na ordem já fechada: **calibragem** do passe visual → **balanceamento**
(armas e naves, o ENXAME) → **playtest humano de todas as fases** → placar (Supabase) → deploy.

### O CONTEÚDO DO JOGO (revisada em 23/09)

| # | O quê | Estado |
|---|---|---|
| 1 | **Fase 1 — A Decolagem** | ✅ jogável, arte e música finais |
| 2 | **Interlude** (pouso + escolha de nave) | ✅ jogável, arte final |
| 3 | **Fase 2 — Frota Morta** | ✅ jogável, arte final |
| 4 | **BALANCEAMENTO por humano** | 🔶 **1ª rodada aplicada — ver abaixo** |
| 5 | Menu inicial com a moldura nova | ✅ (Fatia 0, "O Despertar") |
| 6 | Animações dos sprites da Fase 2 | ✅ |
| 6b | **2ª cutscene** (Doca Kepler-9) + **nave ALIENÍGENA** | ✅ jogável (`[O]` no menu) |
| 6c | **RÓSTER v2** (7 naves de perfil + 7 armas-base) | ✅ (2026-07-18) |
| 6d | **Efeitos de projétil + passe visual** das Fases 1-2 | ✅ (2026-07-18) |
| 7 | **Fase 3 — O Casco** | ✅ jogável e **APROVADA pelo Henrique** (2026-07-19) |
| 7b | **3ª cutscene** (queda no hangar do Leviatã) | ✅ jogável (`[P]` no menu, 2026-07-19) |
| 8 | **Fase 4 — O Interior** (voo LIVRE + corredores; é a fase FINAL) | ✅ jogada e aprovada no rejogo de 23/09 (Fatia 7); o playtest de BALANÇO é a etapa 4 do 🧭 |
| 8b | **4ª cutscene** (a FINAL — o afastamento) | ✅ implementada e assistida (*"fraca no visual e design"*) — é a Fatia 8 |
| 9 | Score acumulado entre fases | ✅ (as interludes passam `data.score` adiante) |
| 10 | Modo Sobrevivência (Legacy) | ⬜ |
| 11 | Deploy (build estático; destino em aberto: itch.io ou Vercel) | ⬜ |
| 12 | Mobile/touch | ⬜ (decisão: desktop primeiro) |

### 🔶 1ª RODADA DE BALANCEAMENTO — o que mudou, e por quê

Veio do **primeiro playtest humano da Fase 2** (Henrique). O diagnóstico dele, e a resposta:

| O que ele achou | O que foi feito |
|---|---|
| A Fase 1 está difícil, mas passável | **Não mexi.** "Difícil mas passável" é o alvo — mexer nisso é estragar o que funciona. |
| O chefão da Fase 1 é fácil **com a mini-gun** | A HMG ganhou **cano giratório + superaquecimento** (abaixo). A Torre subiu só de 130 → **150** de vida. |
| A Fase 2 ficou **mais fácil** que a Fase 1 | Entrou a **MINA SENSORA** — o perigo que faltava. E o roteiro ficou mais denso. |
| O flak da Capitânia | Refeito: ela **arremessa uma cápsula num ponto sorteado**, e é o **estouro** que cospe os estilhaços. |
| Os destroços do cemitério têm **base de chão** | Arte nova: casco **rasgado à deriva** (`destroco`), não a nave caída da Fase 1. |
| O parallax do fundo é **igual ao da Fase 1** | Fundo novo: **faixa do cinturão** + **planeta partido** (a causa do lugar). |

### ✅ VALIDADO EM JOGO (playtest do Henrique, 2026-07-14)

*"A Fase 2 tomou outra dimensão, tanto visual quanto de dificuldade. As minas de aproximação
casaram muito bem com a progressão de dificuldade esperada. O chefão da Fase 2 ficou ótimo."*
O flak novo (cápsula → estilhaços) também foi confirmado em jogo.

**Estes números estão FECHADOS até haver um motivo novo.** Não os mexa "para melhorar".

O que **ainda** é chute calibrado no olho: a vida da Capitânia (150), a do cargueiro (24), o dano 3
da Lança e o alcance 110 do Dispersor. E o **ENXAME** (a arma alienígena, nova) **nunca foi jogado
por um humano** — a curva de 150°/s é a trava dele, e é exatamente o tipo de número que só se
descobre errado jogando.

### O flak é conteúdo de FIM DE LUTA — e isso é uma escolha, não um bug

O Henrique relatou que a barragem "nunca aparecia". Ela aparece: o flak só existe na **fúria
(<50% de vida)**, e ele ainda não tinha levado a luta até lá. Uma sonda confirmou o mecanismo na
luta real (5 salvas, 15 cápsulas, 12 estouros, nenhuma perdida).

Mas isso expõe uma consequência: **quem morre na 1ª metade da luta nunca vê um padrão inteiro da
Capitânia.** Se um dia isso incomodar, o ajuste é **subir o limiar da fúria** (50% → ~60%) —
**nunca** antecipar o flak para a fase inteira: dois padrões competindo por atenção desde o
primeiro segundo não é difícil, é **ilegível**.

### A MINI-GUN: giro e calor (`src/systems/WeaponSystem.ts`)

**O problema nunca foi o dano dela — foi ela não COBRAR nada.** 18 tiros/s, de graça, no frame em
que o dedo desce. Não havia decisão: havia um botão de vencer. Baixar o dano só a transformaria
numa Pulse pior, e aí ninguém a pegaria.

Agora ela cobra duas coisas: o cano **GIRA** (custo de abrir fogo) e ele **ESQUENTA** (custo de
manter). O DPS de pico continua brutal — ele só não é mais grátis nem eterno.

⚠️ **O `cool` (dissipação do calor) É A TRAVA DO EXPLOIT, e o número foi MEDIDO.** A defesa óbvia
contra superaquecer é metralhar em toques curtos. Com `cool: 0.28`, a sonda mostrou que
tamborilar o gatilho (0.4s liga / 0.4s desliga) subia o calor só **+0.026 por ciclo** — a munição
acabava antes de a arma travar, e **o nerf existia no papel e não existia em jogo**. A 0.15 o
mesmo tamborilar acumula ~+0.08 e trava em ~10s.

**A promessa da arma é uma só: tamborilar ADIA o travamento, nunca o evita.** Quem mexer nesses
números **roda `node scripts/probe-hmg.mjs`** — ele faz exatamente o que o jogador faria para
trapacear, e diz se o furo voltou. *Não dá para verificar isso lendo o código:* o calor sobe por
TIRO e cai por SEGUNDO, e quem decide o resultado é a razão entre as duas taxas no ritmo real.

No **FLAP o gatilho é automático** — lá ela entra girando e esquenta sozinha. É uma arma que se
GASTA, e é assim que tem que ser.

### A MINA SENSORA: a peça que faltava na Fase 2 (`src/systems/DebrisSystem.ts`)

A Fase 2 era mais fácil que a Fase 1 por um motivo **estrutural**: o espaço dela é ABERTO. Sem
chão, o corredor não aperta, e todo perigo dela **vem até você** (drone, kamikaze, cargueiro) —
coisas que se resolvem apontando para a frente e atirando.

Faltava um perigo que **punisse o CAMINHO**. A mina sensora não persegue nem atira: ela fica
parada e cobra pedágio do espaço em volta. Ao passar perto ela ACORDA, pisca 0.7s e **estilhaça em
leque**.

- **A resposta certa é atirar ANTES.** O pavio é curto de propósito: é tempo de MATAR a mina, não
  de fugir dela. Um pavio longo daria a saída errada (recuar) e ela viraria mais um estorvo a
  contornar — que é o que a fase já tem demais.
- **Ela NÃO estilhaça quando é abatida.** Se atirar nela também cuspisse o leque, atirar e não
  atirar dariam no mesmo, e a única decisão que a peça oferece deixaria de existir.
- Os estilhaços são **tiros inimigos de verdade** (saem do pool do `EnemySystem`): eles morrem na
  rocha pelo mesmo overlap, então **um destroço entre você e a mina te protege** — de graça.

### O FLAK DA CAPITÂNIA: a cápsula vai a um PONTO, não numa direção

A 1ª versão cuspia 4 granadas num leque fixo a partir da proa, e isso tinha um defeito fatal para
um ataque de área: **era um padrão decorável**. Sempre os mesmos ângulos → depois de dois ciclos o
jogador sabia de cor onde ficavam os corredores vazios, e "desviar do futuro" virava "lembrar do
passado".

Agora ela **escolhe um ponto da tela e ARREMESSA a cápsula até lá** — a velocidade é calculada a
partir do destino (`(alvo − boca) / tempo`), e não o contrário. O ponto é sorteado a cada tiro, com
um **viés parcial** para a metade em que o jogador está: pontos puramente aleatórios cairiam no
vazio quase sempre e o jogador aprenderia a ignorar a barragem inteira. **Viés, nunca mira** — uma
cápsula que persegue não se desvia, ela se sofre.

A cápsula **não fere ninguém**: ela é o telégrafo viajando. Quem mata é o **anel de estilhaços que
nasce onde ela estoura** — e o anel é rodado por um ângulo sorteado, senão os buracos dele também
seriam decoráveis.

---

## Estado atual: AS 4 FASES + as 3 cutscenes, encadeadas

**Fase 1 — A DECOLAGEM** (~75s). Rasante na lua → colônia → torres de solo → fogo cruzado →
**TORRE DE DEFESA** → atmosfera rompe → zero-G.

**Fase 2 — FROTA MORTA** (~78s). O vácuo: cinturão de asteroides e os destroços da sua própria
frota. Voo **LIVRE** do começo ao fim — o jogador herda a zero-G que acabou de ganhar.
Asteroides → destroços → **minas sensoras** → kamikazes → cargueiro → enxame → **CANHONEIRA-CAPITÂNIA**.

**Fase 3 — O CASCO** (~88s). Dois atos: dentro da NEBULOSA → sair dela revela o casco do
Leviatã como chão → aranha (mini-boss) → **SERPENTE** em 4 formas.

**Fase 4 — O INTERIOR** (~86s). Dentro do bicho, zero-G, **corredores com chão E TETO**:
o verbo é PRECISÃO. → **GUARDIÃO → CORAÇÃO** (o chefão final em duas formas).

A campanha **encadeia sozinha**, sem passar pela tela de fim:

```
matar a Torre → atmosfera rompe → o jogador VOA na zero-G (controle NA MÃO dele)
              → placar da fase
              → CUTSCENE 1 — assistida, SEM tecla de pular:
                  "PILOTO AUTOMÁTICO · ENGATADO"  ← explica o controle travado
                  a nave voa sozinha → POUSA no convés da AURORA
                  ESCOLHA DE NAVE (3 naves humanas)  ← o único input da cena
                  a Aurora IMPLODE → a nave decola → FASE 2

matar a Capitânia
              → placar da fase
              → CUTSCENE 2 — a DOCA KEPLER-9 (mineração encravada na rocha):
                  a doca entra grande, cabos segurando asteroides
                  a nave POUSA NA PISTA
                  ESCOLHA DE NAVE (7 — entra o ARAUTO, a nave ALIENÍGENA)
                  a doca EXPLODE, os cabos arrebentam → FASE 3

matar a Serpente
              → placar da fase
              → CUTSCENE 3 — o HANGAR DO LEVIATÃ (a nave sai DANIFICADA da luta):
                  entra cambaleando, fumegando, o motor tossindo
                  CAI e DERRAPA no convés, entre as carcaças da frota engolida
                  ESCOLHA DE NAVE (8 — ROSTER_FINAL, entra a BATERIA)
                  a ENTRADA colapsa e é MURADA por entulho → FASE 4

matar o CORAÇÃO → placar da fase
              → CUTSCENE 4 — O AFASTAMENTO (✅, ver a seção dela) → vitória
```

**Cada cutscene queima a ponte por onde o jogador veio.** A Aurora implode e vira o cinturão da
Fase 2 (a Frota Morta é o cadáver da sua própria frota). A Doca cai depois que você tira dela a
única coisa que importava — a nave alienígena. É o mesmo verbo, com causas diferentes: a Aurora
cai por dano de batalha; a Doca cai porque você já pegou o que foi buscar. **A 3ª inverte o
verbo:** o hangar não cai — ele se FECHA, e a ponte queimada é a SAÍDA.

**O fundo conta a história** (GDD §7): na Fase 2 a Lua de Kepler **encolhe** (1.25 → 0.45) e o
Leviatã **cresce** (0.5 → 1.15). É `Parallax.setApproach()`, alimentado com `elapsed / bossTime`.
Vender ESCALA é o mais difícil em pixel art, e estes dois sprites fazem isso sozinhos.

### Decisões de design fechadas (NÃO reabrir)

1. **A condução é DIEGÉTICA.** Não é opção de menu, é física do lugar: atmosfera tem gravidade →
   **FLAP**; vácuo não tem → **LIVRE**. O jogador não escolhe o flap, a gravidade o impõe.
   O menu pergunta *quem decide*: `diegetico` (padrão), `flap` (Legacy, ×1.25) ou `free`.
   ⚠️ **O FLAP É SÓ A ABERTURA** (decisão do Henrique, 2026-08-24). Ele existe na Fase 1 como a
   homenagem ao *Alien World v2*; da Fase 2 em diante o jogo **é um shmup até o fim**, e o flap
   **NÃO volta na Fase 4** — nos corredores ele é injogável, e é punitivo demais em boa parte do
   jogo. `STAGES[4].zone` já é `'vacuo'`, então **o código sempre esteve certo**; era o GDD que
   ainda prometia o retorno do flap (corrigido em `docs/GDD.md` §3 e §7).
   O **Legacy** continua de pé e na Fase 4 é quase injogável: custo ACEITO de um modificador
   hardcore opcional, não bug.
2. **A campanha é uma aproximação:** superfície da lua → espaço → casco do Leviatã → interior dele.
3. **A zero-G é a RECOMPENSA por matar o chefão**, não um evento no meio da fase.
   ⚠️ **A cutscene NÃO a atropela:** o jogador voa na zero-G com o controle na mão, e só DEPOIS a
   interlude assume o manche. A cutscene **continua** o voo — a nave nunca para no ar.
4. **Tiro automático no Flap** (`FlightController.autoFire`). Não dá para atirar e flapear ao mesmo
   tempo; o sabor Metal Slug vem da variedade de armas e do volume de inimigos, não do gatilho.
5. **Armas modelo Metal Slug:** base infinita + especiais com munição limitada; perde ao morrer.

---

## O PASSE VISUAL (2026-07-21) — explosões por caso, tiros em código, interior ORGÂNICO

Pedido do Henrique, quatro frentes. Tudo verificado por sonda + revisão de screenshot.

**Explosões POR CASO.** Uma explosão única servia para tudo e era desproporcional (drone de
15px morria numa bola de fogo de 64). Agora há 3 sheets e o `Fx.explode()` escolhe por
tamanho: `explosionSmallSheet` 32² (≤1.25), a média 64² (≤2.0), a grande 128² (>2.0), com
fallback para a anterior se a sheet não existir.

**Tiros são CÓDIGO, não sprite** (decisão do Henrique: sprite de tiro chega grande demais).
`BootScene.makeShots()` desenha um projétil por arma (`shotPulse`, `shotLance`, `shotSpread`,
`shotEnxame`, `shotHmg`, `shotObus`, `shotAgulha`, `shotSalva`, `shotPerfurante`, `shotBateria`,
`shotLamina`) — núcleo branco-quente + corpo saturado + halo baixo, o jeito laser.
⚠️ **As dimensões são as dos PNGs antigos** (bolt 11×6, bolt2 13×9, bolt3 12×5): a hitbox
deriva da textura e o balanceamento está fechado. A LÂMINA é a exceção consciente: nasce
alta (11×19, o mundo que o stretchY 3.2 entregava) e o `bulletScaleY` foi aposentado.
`tracerRound` e `blast` (a shotgun ardendo) já eram código/animação e ficaram. Mísseis e
detonadores seguem sprite — é permitido e o da torre já é. Halos quentes por família:
lança/dispersor/HMG/obus entraram no `glowWarm`.
Revisão visual: `node scripts/probe-shots.mjs` (foto por arma).

**Nave avariada por código.** Na última vida a nave fumega e o motor TOSSE (a técnica da
Interlude3: `puff` escuro seguindo o casco + `anims.timeScale` sorteado a cada 240ms, com
cusparada de fagulha). Sem wobble em y/ângulo: na GameScene a nave está sob o comando do
jogador, e tremer o sprite briga com a mão dele. Verificado em `probe-avaria.png`.

**A Fase 4 é ORGÂNICA de verdade.** O Henrique pediu túneis estreitos de interior vivo —
costelas, órgãos, maquinário — e o que havia era pico de rocha tingido. Três peças novas
(ids em `assets/raw/prompts.json`):

- `costela.png` (256×237), `orgao.png` (121×118), `maquinario.png` (112×121) — PixelLab.
- **Corredores** (`GameScene.spawnCorredores` + `BossNucleo.parede`): as colunas agora são
  o mix orgânico (62% costela) com **angle de funil** (±6–13° na direção do scroll — a caixa
  torácica fechando à frente). Sem a arte, cai no spire tingido de sempre (fallback).
  ⚠️ Prop orgânico escala UNIFORME no `alturaPx` (o esticão só-Y do spire deformaria); o
  Arcade não gira hitbox — funil pequeno de propósito.
- **Parallax interior**: 5 camadas novas (costela longe/chão, costela teto, costela próxima,
  órgãos à deriva, maquinário pendurado) — tints ESCUROS (perspectiva aérea) para o cenário
  nunca se confundir com as colunas jogáveis, que nascem claras.
- O estreitamento real continua no roteiro (gap 110 → 76 no APERTO) — agora ele SE VÊ.

**Bosses animados.** Guardião RESPIRA (`guardiao-idle`, 6fps yoyo) e o coração BATE
(`nucleo-beat`, 7fps yoyo) — anims PixelLab sobre as artes aprovadas. `corpoDomo`/
`corpoInteiro` usam dimensões CONSTANTES (a sheet inflaria a hitbox). O Arauto ganhou a
propulsão que faltava (`ship-arauto-thrust`). A Capitânia ganhou a SALVA das baterias
(`capitania-fire`, 9f não-loop, toca no primeiro burst da onda e volta para o idle) — e a
instalação vale como receita: objeto em review NÃO aceita `/animations` (promova antes com
`POST /objects/{id}/select-frames`), `frame_count` do v3 é PAR, e as duas anims + o estático
foram re-recortados pela MESMA caixa união (`scripts/_recrop-capitania.mjs`, lição 5).
⚠️ **O padrão de nome é `<file>-<i>.png`** (`ship-arauto-anim-0.png`): instalar como
`ship-arauto-0.png` vira `Failed to process file` no console e a anim morre em silêncio.

---

## A FATIA 4 (2026-08-25) — a Cutscene 2, e as lições que ela comprou

Detalhe completo em `docs/superpowers/plans/2026-08-25-cutscene2-visual-START.md`.
⚠️ O spec e o plano dela (`2026-08-24-*`) são ARQUEOLOGIA — a direção mudou seis vezes durante a
execução e eles descrevem uma cena que não existe. Estão marcados como tal.

**⚠️ NÃO GERE A ARTE DO CENÁRIO A PARTIR DA PRÓPRIA PINTURA DE FUNDO.** A 1ª doca foi gerada no
PixelLab usando a pintura do céu como referência, e o resultado foi uma cópia competente da mesma
composição. **Uma cópia da coisa que já está ATRÁS não funciona como camada da FRENTE** — o
diagnóstico do Henrique foi "usar duas imagens sobrepostas e parecidas causa estranheza". Custou
três rodadas tratando sintoma (esfumar, corrigir tom, esconder a lua, centralizar) antes de alguém
perceber que o defeito era de conceito. A saída foi arte GENUINAMENTE diferente: uma DOCA contra um
CÉU, não uma imagem contra a cópia dela.

**Feather é remédio para CORTE, não acabamento padrão.** Ele serve quando a arte é um recorte
retangular arrancado do meio de uma cena maior — ali a borda reta denuncia. Arte que já vem com
cutout e silhueta próprios NÃO leva: a rampa de alpha só come as pontas de antenas, cabos e
conveses, que é o detalhe que dá vida à silhueta.

**DERIVAR PAGA DIVIDENDO, e coordenada de tela escrita à mão é dívida com juros.** O ponto de pouso
da Cutscene 2 sempre saiu da pista medida, nunca de um número. Por isso mover a doca para o centro,
e depois colá-la à esquerda, moveu o pouso junto — cada troca custou UMA constante. No mesmo
arquivo, a cadeia de explosões TINHA números chumbados (`x` de 344 a 60) e, com a doca nova,
passou a detonar 88px fora dela, em céu vazio. **As sondas não pegam isso.**

**Objeto criado em `create()` tem que MORRER com o que ele decora.** As 31 luzes da doca não
guardavam referência: a estação afundava e sumia, e as lâmpadas seguiam piscando no vazio. A sonda
não pegou porque ela não avançava até a destruição.

**Pintura QUADRADA numa tela 16:9 só tem três saídas:** cortar, deixar barra vazia, ou alargar.
`scripts/alargar-16x9.mjs` faz a terceira, e diz na própria cabeça que **não é outpainting** — é
espelho borrado, e as laterais são mancha, não arte. O caminho bom é a pintura já nascer 16:9.
⚠️ O outpaint pago do Higgsfield está fora: plano free, 1,9 créditos, custa 2.

**O PADRÃO DA VAGA — vale para TODAS as cutscenes.** Toda cutscene deve mostrar, pousada em algum
canto, **a nave que ela desbloqueia** (pedido do Henrique). Faz sentido narrativo e fecha de graça
o buraco que a Cutscene 2 tinha: o jogador escolhia uma nave alienígena num menu sem nunca ter
visto de onde ela veio. Como o róster ainda vai ser rebalanceado e enxugado, a vaga da Cutscene 2
ficou PARAMETRIZADA (`NAVE_DA_VAGA` / `VAGA_AX` / `VAGA_AY`) — **trocar a nave é editar uma linha.**
O que viaja para outra interlude: a constante da nave, uma posição MEDIDA na arte daquela cena, um
`Image` (nunca `Sprite`, para não tocar animação por engano), o sumiço em `escolher()` quando o
jogador leva a nave, e a morte junto com o cenário quando ele não leva.

---

## A FATIA 6 — a Cutscene 3, ✅ APROVADA NO TESTE JOGADO (2026-09-05)

✅ **O Henrique jogou e fechou: *"Agora sim. Podemos fechar essa etapa."*** **Mergeada em
`main` (`f29c46d`, `--no-ff`) e empurrada em 2026-09-06.** **Retome por
`docs/superpowers/plans/2026-09-01-cutscene3-visual-START.md`**.

### O QUE A FATIA ENTREGOU, no estado final

| bloco | o que ficou |
|---|---|
| A garganta | a arte do Henrique (`15f111fd`), face **`east` espelhada em disco**, com as **animações que ELE fez** (11 quadros cada). Ampliada no arquivo para **97×171**, do topo da tela ao convés, traseira cortada 14px pela borda direita. **Cor CRUA** — média 34,1 / pico 207. |
| O beat final | a nave pousa em x=200, sobe **reto**, dispara um **torpedo próprio** (`torpedoCut3`, 15×7 em código), a criatura morre em 1,04s, a cadeia corre 333→8 e a nave entra na boca **em tamanho cheio**, encolhendo só nos 220ms finais — e passa **com a boca ainda aberta**. |
| O entulho | 4 peças biomecânicas (`entulho1..4`, 53 a 67px), tamanho e cor **assados no arquivo**, escala 1 e zero `setTint`. Média 30,0 / pico 91–97. |
| As luzes | as 17 lâmpadas pintadas ganharam brilho aditivo na cor própria de cada uma; 14 respiram, 3 falham, e no colapso todas viram alarme. 3 emissores de faísca nas junções medidas. |
| O portão | **saiu** — do disco, do `BootScene` e da cena. |
| A nadadeira | **saiu**, depois de três versões reprovadas. Veredicto de ESCOPO, não de qualidade. |
| A 3ª carcaça | **saiu**: ficava 100% atrás da criatura. O assert baixou de `>= 3` para `>= 2`. |

**Sondas, todas verdes:** `probe-cut3-visual` (50 asserts), `probe-interlude3`, `probe-stage4`,
`probe-f3-visual`, `probe-menu`. `npm run build` limpo. **A fronteira intacta:** `hangar.png`
160×160 sem uma alteração, e os `destroco` das Fases 2/3 idem.

**PixelLab:** ~107 gerações de 5.000 no ciclo (que vira em 2026-10-04). As animações finais são
dele e custaram **zero**.

### O 1º TESTE JOGADO DA 2ª VOLTA (2026-09-05) — o que ele mandou mudar

O Henrique jogou a cena e reportou três coisas. Nenhuma delas era o que a sonda media.

**1. A nadadeira saiu da árvore.** *"Retire completamente a nadadeira, de novo ficou horrível e não
quero ficar dias resolvendo algo desse porte. Isso não faz diferença no final das contas."* Ela
passou por TRÊS versões (arte original, arte refeita com o `leviathan-swim-sheet` como estilo, e o
movimento trocado de travessia por pivô) e as três foram reprovadas jogando. **O veredicto foi de
ESCOPO, não de qualidade** — uma peça que só aparece por um buraco de 116×89 durante 4 segundos não
paga três rodadas de julgamento. Saíram a textura, a chave no `BootScene`, o método, as constantes
do pivô e o bloco de assert. ⚠️ Ficou um comentário no lugar da chave: **antes de repor qualquer
coisa "do lado de fora das janelas", pergunte a ele se vale a rodada.**

**2. A cor da criatura era minha, não dele.** *"Por que o modelo que eu criei no PixelLab está
estranho e sem cor no cenário?"* Medido: **52% dos pixels com o matiz girado** de azul-petróleo
para lodo, saturação −23%, pico de 207 para 105. A lei de cor do spec de 03/09 fazia isso, e o
motivo escrito nela — *"teal é `player 0x17a6bd`, a cor do jogador"* — **não se sustentava nesta
peça**: o ciano do jogador é matiz 188° e o casco dela está em 220–260°. Pior, em 04/09 eu alarguei
a faixa de 215 para 265 para matar um "halo azul" que era a cor da peça. Decisão dele: *"quero a
cor que foi criada, a original, sem tint"* — a garganta entra **crua**, média 31,8 / pico 207.
A lição inteira está em `docs/ASSETS.md`.

**3. As animações EAST dele entraram.** *"Quero testar minhas criações"* — ele fez duas animações
novas no objeto `15f111fd`, face `east`, 11 quadros cada. Instaladas e **espelhadas em disco**
(`--flip` no instalador, antes da limpeza e da caixa união; nunca `setFlipX` na cena). A criatura
passou de frontal (136×137) para **perfil (78×138)** e encara a ESQUERDA, de onde a nave vem. ⚠️ E
a BOCA deixou de ser o centro da peça: medida no miolo magenta, ela cai em **(326, 100)** com o
corpo em x=340 — o torpedo, a cadeia e a nave engolida miram nela, não no centro. Zero geração.

**4. A morte não estava quebrada, estava escondida.** *"A animação de idle está funcionando na
criatura. O da morte, não."* `scripts/_cut3/_diag-morte.mjs` pegou os 7 quadros passando — em
**480ms**, a 12fps, debaixo de um `explodeBig` de ~141px centrado na criatura de 136×137. Conserto:
frameRate 12 → 5 (**1.040ms** medidos), explosão movida para o ponto de impacto com escala 0,7,
flash de 220 → 140ms. ⚠️ **Um assert de "a animação ENTROU" não prova que ela é VISTA** — a sonda
estava verde o tempo todo.

**5. A coreografia da nave, em três pedidos.** *"Quero que a nave pouse um pouco antes (...) a nave
voa para trás um pouco antes de atirar"* — ela parava em x=258 (número de julho, do tempo em que o
vão era entre os montes de entulho) e por isso precisava RECUAR para o tiro ler. Pousando em **200**
a decolagem é **vertical** e o recuo sumiu. *"A nave está ficando pequena cedo demais"* — posição,
escala e alpha estavam num tween só, então ela encolhia a viagem inteira e lia como se AFASTANDO.
Viraram **dois** tweens: a viagem em tamanho 1, o encolhimento nos 220ms finais. E *"quero que a
nave passe antes da criatura fechar a boca"* — medindo a abertura quadro a quadro, a goela fecha no
**8º de 11** (84px de altura caem para 28px), o que a 5fps é 1.600ms; a nave chegava em 2.400ms e
atravessava dentes cerrados. O atraso virou **derivado**: `bocaFechaEm − margem − viagem`.

**6. O tamanho, em duas rodadas.** *"Consegue expandir a criatura para que ela ocupe todo o lado da
tela da direita? Assim dá a sensação que a nave precisa atravessar aquela estrutura."* A arte tem
138px contra os 216 da tela, então isso exige AMPLIAR — e ampliar cobra. Mostrei as quatro opções
na cena e a grade em zoom 6×; ele escolheu a coluna cheia (122×216), testou, e voltou para a
**97×171**: *"o que melhor vai combinar sem perder muita resolução é a letra C"*.

⚠️ **É A PRIMEIRA VEZ QUE A LEI "1px de arte = 1px de jogo" CEDE NESTA CAMPANHA**, e foi decisão
dele com o custo na mesa: o fator 1,239 não é inteiro, então a grade fica irregular. As
alternativas eram 2× inteiro (grade uniforme, pixels o dobro dos da pintura) ou regerar no PixelLab
(pixel-perfeito, ~80 gerações, e ele PERDERIA as animações que fez). **Mas continua assado no
arquivo** (`--altura` no instalador): a cena desenha em escala 1, e o assert que impede `setScale`
segue de pé.

⚠️ **E A ÂNCORA FOI PARA O CANTO INFERIOR DIREITO**, por causa do `roundPixels: true`. A peça ficou
com largura ÍMPAR (97): ancorada pelo centro, o x precisaria ser `X,5` para as bordas caírem em
pixels inteiros, e o arredondamento deixaria uma coluna de artefato na borda. Ancorada pela
traseira, o x **é** a borda direita (398) — sempre inteiro. **Largura ímpar + `roundPixels` = âncora
no canto, nunca no centro.**

### ⚠️ A CORREÇÃO DE RUMO QUE CUSTOU 40 GERAÇÕES — leia antes de gerar arte "melhor"

O spec da 2ª volta mandava **regerar** a criatura em 191px, porque o enquadramento aprovado pedia
altura inteira e a arte do Henrique tem 131px de conteúdo — esticar quebraria a grade de pixel. Eu
segui o spec e gerei duas versões novas (40 gerações), sem perguntar.

O Henrique cortou no meio: *"eu disse para usar o `15f111fd` exatamente porque ele já estava feito
(...) era para animar o que eu já fiz"*. Ele tinha razão, e a saída era simples — **o enquadramento
é que devia ceder para a arte, não o contrário**. A criatura entrou em 136×137 nativos, pisando no
convés, e o número 191 do spec morreu.

**A lição:** quando o spec manda REGERAR arte que o Henrique já fez, isso é uma decisão dele, não
uma consequência técnica. Pergunte antes de gastar. O custo aqui foi baixo (40 de 5.000), mas a
regra vale para o caso em que não for.

⚠️ **E a morte perdeu dois quadros por defeito do gerador:** os índices 7 e 8 vieram com uma cruz
marrom no meio da boca, e como a anim não repete ela CONGELAVA nesse quadro — a cruz ficava na tela
do impacto até o fim da cena. Cortados no disco (`gargantaMorteAnim: 7`). A caixa foi calculada com
os 19 quadros originais, então apagar arquivos não desalinha nada.

- Spec da 1ª volta: `docs/superpowers/specs/2026-09-01-cutscene3-visual-design.md`
- Plano da 1ª volta: `docs/superpowers/plans/2026-09-01-cutscene3-visual.md` (5 tarefas)
- **Spec da 2ª volta: `docs/superpowers/specs/2026-09-03-cutscene3-garganta-design.md`**

**O que entrou:** a pintura do Henrique no lugar do azulejo repetido (`3f2cd3a`), o convés
re-medido (`2fe0d8c`), a nadadeira peitoral atravessando as janelas (`f616bc1`), as três carcaças
da frota engolida (`ad0496d`) e o portão que sela a boca (`06dbe68`). 15 arquivos, +501/−70, e 60
gerações do PixelLab em três lotes.

⚠️ **A FRONTEIRA FOI RESPEITADA, e conferida por quatro caminhos a cada rodada:** o `hangar.png`
continua **160×160**, com `git status` limpo, `usamHangar: 0` na sonda da fatia e `probe-stage4`
verde de ponta a ponta. Ele é a parede de fundo da FASE 4, que é a Fatia 7; a pintura entrou como
asset NOVO (`paintBgCut3`).

### O CONVÉS FOI RE-MEDIDO, E O NÚMERO ANTIGO ERA DE OUTRA ARTE

`DECK_ROW = 138` e `DECK_Y = 150` descreviam o azulejo de 160px. Na pintura, a faixa de perigo
amarela e preta está em **y = 171..173** (152/152/161px quentes na largura, contra 12 e 5 nas
vizinhas): **`DECK_Y = 171`**, e a nave passou a assentar em 164. `ART_W`, `ART_H`, `SCALE`,
`HANGAR_X`, `WALL_ROW`, `DECK_ROW`, o getter `hangarY` e o `DEPTH_PISO` saíram todos — quem os
usava foi apontado pelo **typecheck**, não pela memória.

⚠️ **E a `probe-interlude3` acusou na hora**, porque cobrava `y≈143`. Foi **corrigida para o número
medido, não afrouxada** (`23c804b`): a tolerância continua sendo 4px. Sonda existente que encosta
na mudança se confere; afrouxar o limite para o verde voltar é o que transforma sonda em enfeite.

### A LIÇÃO NOVA DESTA SESSÃO — o tamanho do sprite mora no ARQUIVO, não no `setScale()`

O PixelLab entrega 128px num jogo de 216px de altura. As carcaças em tamanho nativo **tapavam as
janelas** — justamente por onde a nadadeira precisa aparecer, que é o efeito que sustenta a cena.
O plano não previa escala nenhuma.

O tamanho saiu de medição: as janelas acabam em **y=132** (medido no alpha da pintura) e o plantio
mais ao fundo põe o pé em 161, então sobram **29px**; a carcaça mais alta tinha 77px, e 29/77 =
0,376 — daí o fator **0,36**.

⚠️ **Mas `setScale(0,36)` seria a resposta errada**, e essa é a lição: 128px de arte espremidos a
cada quadro fazem a grade de pixel do sprite parar de casar com a da tela, contra a lei de **1px de
arte = 1px de jogo** que o `paint-bg.mjs` já documentava para as pinturas. Nasceu o
`scripts/reduzir-sprite.mjs`, que assa o tamanho no arquivo e **relimiariza o alpha** — a franja
que o lanczos cria na borda vira contorno fantasma sobre fundo escuro. A cena voltou a desenhar em
escala 1. ⚠️ **Reinstalar do PixelLab refaz o arquivo em 128px: reduzir de novo depois.**

### DUAS ARMADILHAS DE SONDA QUE ESTA CENA COBROU

**1. O colapso não acontece sozinho.** Ele só dispara depois de o jogador ESCOLHER uma nave no
painel. Uma sonda que apenas espera nunca vê o portão, e o assert ficaria vermelho para sempre por
um motivo que não é o defeito — a sonda tem de **jogar** a cena. E a espera passou a ser pelo
**estado** (o painel aberto), não pelo relógio: espera cega é a receita de falha intermitente.

**2. O portão nasce em alpha 0 e entra por tween de 260ms.** Lido no instante em que o objeto
aparece, ele foi flagrado **no meio do fade** (0,32 numa execução) e reprovou uma cena correta. O
assert julga o estado FINAL, então a sonda espera o tween fechar antes de medir.

### O PLANO ERROU SETE PONTOS, E TODOS FORAM RESOLVIDOS MEDINDO

Além dos quatro acima: o limiar de amarelo que ele sugeria **não achava a faixa de perigo** (a
pintura é mais escura do que ele supunha — o limiar passou a ser derivado do pixel mais quente da
própria arte), e o retângulo de amostra `PAREDE` acusava 15,3% de vazamento porque **ele próprio
invadia a janela 2** (trocado por 5 patches de parede real, todos 0,0%, mais um teste forte: zero
pixel transparente fora das cinco janelas medidas).

⚠️ **A lição por trás das duas é a mesma:** número que vem escrito no plano também é número
herdado. Ele vale tanto quanto o do código antigo — **confira medindo antes de usar**.

### O VEREDICTO CHEGOU (teste jogado, 2026-09-03)

O Henrique jogou a cena inteira, incluindo a escolha da nave. **Três blocos passaram, dois foram
reprovados.**

| bloco | veredicto |
|---|---|
| 1 · A cena inteira | ✅ *"O cenário está ótimo, o mais escuro passa a sensação exata de dark sci-fi."* |
| 2 · A nadadeira | ❌ **"Ficou péssima."** Arte errada **e** movimento errado |
| 3 · As carcaças | ✅ *"Bem criado e combinou com o conjunto"* |
| 4 · O portão | ❌ **Descartado.** *"Totalmente sem nexo, sem contexto"* |

Os **quatro pontos que esperavam julgamento ficam todos como estão** — os blocos 1 e 3 passaram
inteiros, e o portão, dono do 4º ponto, saiu da cena.

#### A NADADEIRA FALHOU POR DUAS CAUSAS SEPARADAS, e só uma era de arte

**A arte foi gerada SEM REFERÊNCIA.** Lado a lado com o `rabo-leviata.png` (canônico, aprovado
depois de quatro reprovações), ela não compartilha **um único traço**: o rabo é placa escura
segmentada com costura de energia laranja; o que entrou é **asa de morcego**, com membrana e dedos
ósseos. Não é o mesmo bicho.

**O movimento estava errado por conta própria, e isso é código.** Ela **atravessava a tela** como
um asteroide. Nadadeira presa num corpo **não viaja — ela PIVOTA** em torno de um ombro. Daí a
leitura exata do Henrique: *"passou desgarrada, apenas passando como se fosse um objeto perdido no
espaço"*.

⚠️ **A referência certa já existe na árvore e é canônica:** o **`leviathan-swim-sheet` quadro 0**
— o Leviatã do key art do Menu — já traz a peitoral desenhada **lisa, escura, ardósia, sem
membrana e sem dedos**. Gerar arte de Leviatã sem passar esse quadro como referência é repetir o
erro.

#### O PORTÃO FALHOU POR SEM MOLDURA E SEM CAUSA

*"Apenas surge um asset sem relação nenhuma com a arte, direção do jogo, e as pedras caem sobre
ele."* Duas falhas somadas: **sem moldura**, colado sobre parede pintada; e **sem causa**, porque
o entulho caía só porque um banner dizia que estava caindo.

⚠️ **A lição, e ela vale para a Fatia 7:** um asset novo sobre a pintura precisa de **moldura**
(um buraco que o emoldure, ou estar declaradamente NA FRENTE da parede ocluindo-a) **e de causa
visível na tela**. Sem as duas, ele lê como colagem por mais bem gerado que seja.

### A 2ª VOLTA — o que foi especificado em 2026-09-03

Spec completo em **`docs/superpowers/specs/2026-09-03-cutscene3-garganta-design.md`**. Em resumo:

- **Entra A GARGANTA** — o objeto PixelLab `15f111fd` (a boca com miolo em espiral) como criatura
  viva ocupando o terço direito, **altura inteira, dentro do hangar e na frente da parede**. A
  nave escolhida atira nela, ela explode, e a nave **entra na boca e some** — a Fase 4, que é o
  interior, começa exatamente onde ela sumiu.
- **A cadeia de explosões inverte**: nasce na criatura e corre **direita → esquerda**. O entulho
  deixa de ser causa e vira **consequência do que você viu acontecer**.
- **Os destroços viram biomecânicos** (4 peças novas), nas **mesmas 9 posições medidas** — só a
  ordem de queda inverte, acompanhando a onda.
- **A nadadeira volta**, com a referência canônica e com **pivô no lugar de travessia**.
- **As 17 lâmpadas pintadas passam a respirar** (14), a falhar (3) e a virar alarme no colapso —
  100% código, zero arte.
- **Sai** `portao-hangar.png`, a entrada `portaoHangar` do loader e o bloco do portão em
  `selarBoca()`.

⚠️ **AS LUZES DO HANGAR JÁ ESTÃO PINTADAS NA ARTE.** São **17 aglomerados, 186 pixels no total**
— toda a energia elétrica do quadro. Fazer piscar não é arte nova: é medir por cor e pôr brilho
aditivo em cima das posições medidas, cada um tingido com a cor própria daquela lâmpada.

⚠️ **A CRIATURA PRECISA DE CORREÇÃO DE PALETA, e ela é assada no ARQUIVO.** Como veio, tem casco
**teal** — que é a cor do JOGADOR (`player 0x17a6bd`) — e **pico de luminância 207**, num quadro
cuja média é **13,1** e onde **só 31 pixels passam de 110**. Corrigida (teal → ferrugem, realces
comprimidos), fica em **média 30,6 / pico 132**: a média mal se move, sai só o grito. O miolo rosa
**fica** — é `enemyBright`, paleta de inimigo.

⚠️ **O MÍSSIL DO BEAT FINAL NÃO PODE SER O `bolt2` TINGIDO.** É o padrão que o Henrique já
reprovou duas vezes (*"um tiro magenta igual, sem característica nenhuma"*), o mesmo defeito
anotado em `BossCapitania.ts:578`.

---

## A FATIA 5 — a Fase 3, FECHADA E MERGEADA (2026-08-31)

🟢 **Mergeada em `main` (`a28dd07`, `--no-ff`), com push.** A branch `feat/fase3-visual` levou
29 commits e cinco rodadas de teste jogado. O histórico da fatia — os cinco testes, o rabo em
cinco tentativas, as lições — está nas seções abaixo, e o mapa de retomada em
`docs/superpowers/plans/2026-08-25-fase3-visual-START.md`.

### O FECHAMENTO (2026-08-31) — a revisão ampla, os 5 veredictos, e a arte da Fase 1

**A REVISÃO AMPLA, que nunca tinha acontecido em nenhuma das cinco rodadas.** Zero Critical. Dois
achados, os dois consertados antes do merge (`8d95fd2`):

⚠️ **UM TWEEN INFINITO SOBREVIVIA AO DONO, E NENHUMA SONDA PEGAVA.** O brilho da água-viva é um
`preFX.addGlow` animado por um tween `repeat: -1`, e o alvo do tween é o CONTROLADOR do glow, não
o sprite. O Phaser leva o `preFX` junto no `destroy()` do dono, mas **nada avisa o
`TweenManager`**. Medido com a sonda nova (`_f3/probe-tween-agua-viva.mjs`), que conta tweens
tocando contra águas-vivas VIVAS:

```
t=29,6s   0 vivas    9 tweens tocando
t=34,6s   0 vivas    7 tweens tocando   ← as duas ondas soltam 3+4 = 7
```

Sete bichos, sete tweens órfãos por partida, contra uma linha de base de 0. O gancho do conserto
é o `destroy` do DONO e nunca o culling, porque são dois caminhos de morte em arquivos
diferentes — a mesma solução que a sombra do prop de casco já usava.

⚠️ **E UM COMENTÁRIO QUE MENTIA A CONTA**: o `spawn` documentava a faixa de depth do plantio como
`−0.5` a `−0.536`; a conta é `13px × 0,002` = `−0.526`, e a sonda já media `−0.506..−0.524` sem
ninguém ter comparado. Comentário que erra número envelhece pior que código errado.

**OS 5 PONTOS QUE ENTRARAM SEM ELE VER — todos julgados (2026-08-31):**

| | veredicto dele | o que ficou |
|---|---|---|
| A cadeia de montanhas do meio, de volta na F1 | ✅ *"ficou boa"* + ofereceu melhorar a arte | arte nova gerada, ver abaixo |
| A munição própria da torre da F1 | ✅ *"simples, mas melhor que compartilhar"* | mantida |
| O míssil que explodia na boca do cano | ✅ *"até onde joguei não explodiu"* | resolvido |
| Os canhões que não atiravam | ✅ *"não consegui perceber bem, mas melhorou"* | resolvido |
| As pinturas da F2 e do Zero-G em 384×216 | 🔴 **o Zero-G reprovado** | revertido (`bc19bf9`) |

⚠️ **A REVERSÃO DO ZERO-G, E POR QUE ELA NÃO CONTRADIZ A FASE 2.** A conta da resolução estava
certa (uma placa 480×270 numa janela 384×216 mostra 64% da pintura, recortada nas quatro bordas)
e ele reprovou o resultado assim mesmo: *"o fundo da zero G pode ser como estava antes, reverta
ele para eu verificar de novo"*. **A diferença entre as duas não é de conta, é de ORIGEM.** A da
F2 foi refeita do original de 1672×941 — reduzir devolve a cena inteira com detalhe de sobra. Do
Zero-G não há original guardado, então a redução saiu do próprio 480×270: um passo de
reamostragem a mais em cima de arte que já era pequena. **O recorte custava enquadramento; a
redução custava DETALHE**, e naquele quadro (o limbo do planeta, a faixa de atmosfera) era o
detalhe que segurava a cena. A F2 fica em 384×216; o Zero-G volta para 480×270 em `y=−27`.

**A ARTE DA FASE 1 QUE OS VEREDICTOS PEDIRAM** (`66898a2`), as duas escolhas dele:

⚠️ **A CADEIA DO MEIO, AS TRÊS CRISTAS COMO CONJUNTO.** Ele aprovou a cadeia jogando e ofereceu
melhorar a arte. O único defeito apontável com o dedo era a variante 2: ela não é uma cordilheira,
é um BLOCO cortado reto na borda. Medida a altura da coluna nas bordas, em % da altura do pico:

```
mtn-mid-2 (antiga)   esquerda 84%   direita 96%   ← cortada quase inteira
picos     (nova)     esquerda 42%   direita 26%
maciço    (nova)     esquerda 13%   direita 11%
agulhas   (nova)     esquerda 25%   direita 25%
```

Uma crista que chega à borda em 96% da altura do pico emenda com a vizinha numa **parede
vertical**. As três novas são conjunto e isso também se mede: luminância média 33 / 34 / 35.

⚠️ **A ALTURA APROVADA NÃO PODE MUDAR DE CARONA, E O QUE A DEFINE É A CAIXA OPACA.** O que aparece
na tela é a caixa OPACA × a escala da camada, nunca o quadro do PNG. A média das três vai de
84,0px para 83,3px (−0,8%), então o `scale` do `buildSurface` ficou como estava. E a arte antiga
tinha folga ZERO embaixo, então recortar pela caixa opaca não move nada — a camada ancora em
`setOrigin(0.5, 1)`.

⚠️ **O MÍSSIL DA CIDADELA — A QUARTA VEZ QUE DUAS COISAS DIVIDIAM UM PROJÉTIL.** *"A segunda fase
do boss da Fase 1 está atirando o mesmo míssel que o canhão do casco."* O `Boss.launchMissile`
vestia `missile`, o foguete do lança-mísseis do casco da Fase 3. **A terceira vez em que quem
achou foi ele, jogando.** A separação é de FICÇÃO antes de ser de arte: o Leviatã dispara
ordenança do bicho (corpo OSSO, chama laranja), a colônia dispara ordenança industrial (corpo
gunmetal, chama FRIA — a família do `shotTorre`). **Dois eixos ao mesmo tempo** (valor do corpo e
temperatura da chama), porque um eixo só se perde quando o projétil está a 27px voando.

⚠️ **O CORPO DO PROJÉTIL TEM A ALTURA DA HITBOX — a regra que a arte antiga cumpria sem ninguém
ter escrito.** Medido linha a linha:

```
missile.png         25×12   corpo  7 linhas × 0,9 =  6,3px  ≈ hitbox 7   ✔
missil-colonia.png  30×20   corpo 12 linhas × 0,9 = 10,8px  contra 7     ✘
missil-colonia.png  30×20   corpo 12 linhas × 0,6 =  7,2px  ≈ hitbox 7   ✔
```

Daí a escala 0,6. **E o divisor da hitbox virou a constante da escala**: cravado em `0.9` ele
daria 10,7px de mundo em vez de 16 no dia em que a escala mudasse — e a troca de figurino teria
mexido no peso de uma fase FECHADA sem ninguém pedir.

### ⚠️ AS LIÇÕES DO FECHAMENTO

⚠️ **ASSERT QUE ERRA A UNIDADE ACUSA INOCENTE.** A primeira versão do
`_f1/probe-missil-colonia.mjs` multiplicava `body.width` pela escala do sprite — mas **o Arcade já
entrega esse número em px de MUNDO**. Ela mediu 17,6 e cobrou 16, reprovando código certo. É o
irmão gêmeo do assert verde em cima do defeito (o da direção do rabo): os dois medem a coisa
errada com confiança total. Conferir a UNIDADE antes de acreditar na reprovação.

⚠️ **UM QUADRO SÓ NÃO JULGA UM SORTEIO.** Olhando UMA captura da cadeia nova eu escrevi que ela
tinha virado "campo de agulhas" e quase a descartei. Aquele quadro tinha sorteado várias agulhas
juntas — no A/B honesto (duas alturas da fase, antiga contra nova) a cadeia nova lê melhor e o
platô de topo chato sumiu. É a irmã da regra "captura parada não julga movimento": **captura
única não julga variante sorteada.**

⚠️ **O GERADOR DEVOLVE O PRÓPRIO DEFEITO QUE VOCÊ FOI CONSERTAR.** Das quatro cristas da primeira
leva, uma subia até a borda direita e era cortada reta — exatamente a peça que eu tinha ido
substituir. Descartada, e o maciço regerado com a restrição escrita por extenso ("as colunas das
duas bordas têm que ficar VAZIAS"). Prompt que descreve o que se quer não basta; **tem que proibir
o defeito pelo nome.**

⚠️ **MEDIR A COR ANTES DE ARGUMENTAR COM ELA, DE NOVO.** Eu ia escolher o míssil `[16]` "porque
tem uma faixa azul no corpo" — a medição mostrou que os três finalistas têm a MESMA cor dominante
(`#4f595b`) e que o azul é a **chama**, presente em todos os 64. A escolha passou a ser por
contraste contra o céu real da fase (dois candidatos mediam 3,7× e 3,8× e sumiam no fundo; o
escolhido mede 4,9×), pela regra que a Fase 2 já tinha escrito: *um tiro que não se vê não é
dificuldade, é injustiça*.

### A FUSÃO DA SERPENTE — o último item da Fatia 5, fechado (2026-09-01, `4848820`)

Spec em `docs/superpowers/specs/2026-09-01-fusao-serpente-design.md`. Pedido dele, com liberdade
total: *"quero que a transição da fusão seja repensada, algo mais explosivo misturado com bio
mecânico"*. Aprovado por ele vendo a cena: *"ficou muito bom"*.

⚠️ **"OESTE" É "PARA A NAVE" — E ESTE DOCUMENTO REGISTRAVA O CONTRÁRIO.** A anotação anterior
dizia que as duas animações do objeto eram *"o MESMO gesto (virar a cabeça para oeste), então a
nova tem que ser outra coisa"*. Num sidescroller o jogador está à **esquerda**: uma cabeça virada
para oeste está **encarando o jogador**. A anotação mediu o gesto sem perguntar para onde ele
apontava, e por isso descartou a animação certa. Quem viu foi o Henrique. **Antes de anotar um
gesto como inútil, pergunte para onde ele aponta.**

- **A arte nova SUBSTITUIU a fusão azul.** A antiga era CLARA e encarava a CÂMERA; a nova é
  escura, blindada e virada para a nave, com a mandíbula ABERTA nos 9 quadros.
- **A BOCA virou um offset próprio** (`FaseSerpente.boca`, ausente = cai na `cabeca`). Até aqui
  `posCabeca()` era alvo E origem dos tiros; nesta arte os dois pontos ficam **29px afastados**.
  Mexe em ORIGEM, nunca em peso — o ciclo de fúria é o mesmo.
- **A cena:** silêncio → as três cicatrizes acendem na cor de cada cabeça morta → os fios
  convergem para o núcleo com arcos elétricos e a espiral apertando → implosão e escuro →
  **180ms de preto cheio, onde a troca acontece** → detonação BRANCA (rosa é a cor de dano).
- **Só o NÚCLEO virou arte gerada.** Anel que cresce, fio que percorre caminho e implosão são
  geometria, e geometria não vai bem para quadros gerados (o v3 leu "bater para cima e para
  baixo" como GIRAR). Textura é o que código não faz.

⚠️ **DUAS COISAS ESCREVENDO A MESMA PROPRIEDADE É UM DEFEITO, E O TWEEN GANHA.** O tween que
aperta a espiral e o `setScale` da troca mexem os dois na escala do sprite, e o tween termina
DEPOIS: ele repunha 0,506 por cima dos 0,63 e o "boss maior" nascia **menor** que a forma
anterior. Guardar o tween e matá-lo na troca é o primo do `anims.stop()` antes do `setTexture`
(armadilha 26) — **quem anima uma propriedade solta o volante antes de outro assumir.**

⚠️ **UM VÉU SEM HOLD NÃO ESCONDE NADA.** A 1ª versão levava o véu a alpha 1,0 e começava a
clarear no MESMO frame: a troca virava um piscar em vez de acontecer atrás do escuro. Os 180ms de
preto cheio são a mesma receita dos 420ms do casco — que já estava escrita e não foi lida.

⚠️ **O SEGUNDO ASSERT DA SESSÃO A REPROVAR CÓDIGO CERTO POR UNIDADE.** `sprite.texture.key` num
sprite ANIMADO devolve o **quadro** (`serpenteFusaoAnim1`), nunca a chave da arte. O primeiro foi
o `body.width` do míssil (que já vem em px de mundo). **Dois na mesma sessão — antes de acreditar
numa reprovação, confira a UNIDADE do que o assert leu.**

⚠️ **O MEDIDOR DA CASA NÃO SERVIA PARA ESTA ARTE, E ISSO SÓ APARECEU MEDINDO.** A
`find-cabecas.mjs` procura ciano/verde/laranja; a fusão nova só tem laranja (18px de visor), e o
laranja das costuras do CORPO contamina o centroide. Os offsets saíram de medir o osso e a
cavidade **dentro da região do crânio** — e o primeiro ponto de boca que eu cravei caiu **fora da
silhueta**, o que só apareceu porque o marcador foi desenhado na arte antes de o número entrar no
código. **Medir, marcar, olhar — nessa ordem.**

### O QUE FICOU ABERTO DA FATIA 5

- **Os dois projéteis da Capitânia (Fase 2)**, achados na auditoria e NÃO tocados por serem de
  fase fechada. `BossCapitania.ts:578` usa `bolt2` × 0,9 tingido de laranja — **mesma forma e
  quase a mesma escala do tiro comum**, só muda o tint, que é o padrão que o Henrique já reprovou
  duas vezes (*"um tiro magenta igual, sem característica nenhuma"*). `BossCapitania.ts:378` usa
  `bolt2` esticado 2,4×1,3, mais defensável porque a silhueta difere. **Para a fatia da Fase 2.**
- **`paint-bg-f1.png` ainda é 768×394** — a última pintura fora da resolução do jogo. Fase
  fechada; para a fatia dela.
- **Os pontos finos** (calibragem) ficam para a **revisão final**, por decisão dele.

### O PRIMEIRO TESTE JOGADO (2026-08-27) — o que ele aprovou, mudou e REVERTEU

O Henrique jogou a fase pela primeira vez. **Aprovados jogando, e agora fora de escopo:** a
pintura e a névoa do Ato 1 (*"bem imersivo, o cenário ficou muito bem montado"*), o lança-mísseis
e os projéteis, a faixa que planta os props, o piso e as emendas do casco, e a batida assimétrica
do rabo. Spec: `docs/superpowers/specs/2026-08-27-fase3-ajustes-teste-design.md`.

#### ⚠️ A INSINUAÇÃO DO CASCO EM t=21 FOI REVERTIDA — NÃO A REIMPLEMENTE

**Este documento pedia**, desde a Fatia 0, *"na metade do tempo, o Leviatã começa a aparecer"*. A
sessão de 26/08 finalmente implementou (`nebula density 0.75` em t=21, que subia o casco a alpha
0,25). **O Henrique jogou e reprovou**: *"o casco está com aquele gradiente de transparência
estranho antes mesmo da cauda aparecer"*.

**O teste jogado vence o documento.** O casco agora fica em alpha 0 até o rabo afundar. Se você
está lendo este arquivo e achando que a insinuação foi esquecida, **ela não foi: foi construída,
vista e rejeitada.**

A causa técnica era um acoplamento: o alpha do casco era `1 − nebulaDim`, então afinar a nuvem
OBRIGAVA o casco a aparecer. Agora existe `Parallax.cascoReveal`, separado, e quem o chama é o
mergulho do rabo — não o roteiro.

#### ⚠️ "COLOSSAL TEM TETO" TAMBÉM MORREU, E PELO MESMO MOTIVO

A sessão de 26/08 escreveu que 2,4 era o teto do rabo *"porque o arco inteiro da batida tem que
caber na tela"*. A regra existia porque **sair do quadro era tratado como defeito**. O Henrique
pediu o contrário: *"precisa ser maior, talvez fazer com que ele saia do frame da tela"*. Escala
**3,4** (364×248 numa tela de 384×216), sangrando ~20px em cima e ~12px embaixo.

O arco caiu de ±8° para **±6°** — e isso PRESERVA a batida em vez de enfraquecê-la: a alavanca
foi de 236 para 335px, então ±8° varreria 93px (contra os ~66 aprovados) e ±6° varre ~70.

#### O TOCO DA CAUDA: o mergulho é ROTAÇÃO, não translação

O pedido foi *"sai por baixo, deixando apenas o toco da cauda... quando a cauda abaixa, o casco se
inicia"*. Girar **−38°** em torno do pedúnculo (origem 0.92) manda a nadadeira 206px para baixo e
para fora do rodapé, enquanto o toco, que está EM CIMA do pivô, fica. O casco nasce dali.

⚠️ **DESCER EM LINHA RETA NÃO SERVIRIA**, e só a medição mostrou por quê: a arte é uma **cunha
contínua** (nadadeira alta em x≈27..40, cintura em x=45, corpo engrossando até a direita — ver
`scripts/_medir-rabo.mjs`). Não existe coluna onde a nadadeira "acabe", então uma translação
deixaria à mostra a borda de cima do desenho inteiro.

⚠️ **O SINAL DO GIRO CUSTOU UMA RODADA.** Com y para baixo, ângulo POSITIVO joga um ponto à
esquerda do pivô para CIMA. `+38` mandava a nadadeira atravessar o topo do quadro — e o assert
`angulo > 20` **passava verde**, porque media o tamanho do giro e não o lado. Quem reprovou foi a
captura de tela. **Assert de movimento que não olha a direção não mede movimento.**

#### OS RESPIRADOUROS: cortar sem mexer em quem atira

`rate` é INTERVALO em segundos, não taxa. A cadência caiu pela metade (1,6 → 3,0s) e a mistura
dobrou a favor do lança (1:3 → 1:1): os dois **se cancelam** na conta de atiradores. Medido, 4
lança-mísseis antes e 3–6 depois (a variância é a mesma de antes, e sempre existiu). Respiradouros
caíram de ~13 para ~3.

⚠️ **O ESPAÇAMENTO VEM DE UMA CARÊNCIA, NÃO DO SORTEIO** — `GetRandom` é uniforme e pode dar dois
seguidos. É a mesma lição do `pickVariant`. A vaga bloqueada **MORRE em vez de virar
lança-mísseis**: substituir dobraria os atiradores. O botão de ajuste é a carência
(`RESPIRADOURO_CARENCIA`), nunca a mistura.

#### A ÁGUA-VIVA: onde a arte gerada acaba e o código começa

Inimigo novo do Ato 1 (`aguaViva`), a partir de um objeto que o Henrique criou. É a **única coisa
lenta** da nebulosa — o ato inteiro era rápido, e nada ficava no quadro.

⚠️ **A DIVISÃO DE TRABALHO É A LIÇÃO DA HÉLICE, APLICADA A TEMPO.** Aos quadros gerados foi só o
que código não faz (o sino deformando, os tentáculos arrastando); o pulso elétrico é um tween.
Pedir *"pulsa com eletricidade"* ao v3 devolveria uma hélice azul, como o rabo. Desta vez a
animação voltou certa de primeira.

⚠️ **GLOW INTERNO, NUNCA EXTERNO.** O `outerStrength` desenha além da silhueta, a quad do sprite é
a arte recortada justa, e o vazamento é ceifado nela: o que aparece é um **retângulo azul** em
volta do bicho. No tamanho do jogo passava por brilho; quem entregou foi a captura ampliada.

⚠️ **ELA NASCE EM `GAME_WIDTH + 16`, NÃO EM `GAME_WIDTH`.** A 28px/s são 400px, ou **14,3s** de
travessia — não os 13,7 que a largura da tela sugere. A primeira colocação das ondas errou por
esses 0,6s e deixou uma viva na tela quando o rabo entrava.

### O SEGUNDO TESTE JOGADO (2026-08-27) — a cor, e o que a medição desmentiu

O Henrique jogou de novo. **A água-viva agradou como visual e foi reprovada como MOVIMENTO**
(*"elas sobem e descem verticalmente... quero que elas subam ou desçam e SAIAM da tela também,
como se estivessem de passagem"*): agora ela atravessa na vertical, entrando por baixo subindo ou
de ponta-cabeça por cima descendo.

#### ⚠️ O CASCO ERA A ÚNICA PEÇA QUENTE DA FASE — E A MEDIÇÃO É QUE MOSTROU

A reclamação foi *"o rabo fica quebrado... e depois já entra o casco que está de outra cor"*, o
que soa como duas peças que precisam se acertar entre si. **A medição contou outra história:**

| | realce da placa | R−B |
|---|---|---|
| modelo original (`assets/raw/ref-leviata-armored.png`) | `#24323b` | −23 |
| rabo | `#24323b` | −23 |
| respiradouro | `#24323b` | −23 |
| lança-mísseis | `#3c445c` | −32 |
| **casco** | `#423f38` | **+10** ← o único |

O rabo e os props já estavam **na cor canônica exata**. O casco destoava do rabo, dos props E do
modelo original ao mesmo tempo. **A pergunta deixou de ser "qual dos dois cede" e virou "há uma
peça fora do canon".** Tint `0x84c0ff`, calculado e não escolhido a olho — para levar `#423f38` a
`#24323b` é preciso (0.52, 0.75, 1.0) por canal, e como **tint multiplicativo só escurece**,
normaliza-se pelo canal maior. Entrega `#222f38`: o canônico a menos de 3 por canal.

⚠️ **MEÇA A PALETA ANTES DE DISCUTIR COR.** Relato de cor é impressão; a paleta é número, e o
número reenquadrou o problema inteiro. A hipótese que caiu de brinde: o respiradouro era uma peça
FRIA pousada num chão QUENTE — nunca pertenceu ao material, e isso pode ser parte do "falta algo"
que o Henrique sentiu neles.

⚠️ **AS COSTURAS DO CASCO FICAM ESCURAS, por decisão dele** — *"deixe a costura acesa para o rabo,
é uma licença de design"*. O casco é blindagem morta; a junta do rabo é articulação viva. É a
regra de sempre: luz só onde há energia.

#### ⚠️ O CULLING DO RÓSTER SÓ OLHA A BORDA ESQUERDA

Nada no jogo saía por cima ou por baixo até a água-viva atravessar. Quem cruza na vertical precisa
do culling próprio — senão sai da tela e continua vivo para sempre, contado por toda sonda e todo
overlap.

E o par disso: **um eixo é física, o outro é escrito à mão, e eles não podem se misturar.** A
senóide escreve posição, e escrever posição todo frame apaga a velocidade daquele eixo. No róster
é física no x e senóide no y; na travessia vertical é o espelho exato.

#### ⚠️ ASSERT DE MOVIMENTO QUE NÃO OLHA A DIREÇÃO NÃO MEDE MOVIMENTO — DE NOVO

Depois do mergulho invertido, a segunda ocorrência na mesma fatia: a água-viva era medida por
`vx > -40`, que é verdadeiro **até num bicho parado**. Ele passava verde em qualquer coisa que não
voasse para a esquerda. Agora mede o EIXO e o sentido casando com o `flipY`.

#### O que ficou ABERTO nesta rodada

1. 🔴 **O alinhamento do toco com o casco.** O Henrique desenhou linhas vermelhas numa segunda
   imagem que **não chegou** na sessão. A cor casou; a FORMA não (o rabo termina numa aresta
   diagonal, o casco é faixa horizontal). **Pedir a imagem — não chutar geometria.**
   → A imagem chegou em 28/08. Ver o TERCEIRO TESTE, abaixo.
2. 🔴 **Os respiradouros ("falta algo").** Sem resposta, e vale rejogar com o casco já frio antes
   de propor qualquer coisa. → **Continua sem resposta depois do 3º teste.**

### O TERCEIRO TESTE JOGADO (2026-08-28) — a arte nova do casco, e o rabo que ainda não passa

O Henrique jogou a rodada anterior e trouxe **seis tiles novos de casco gerados por ele**, a
imagem com as linhas vermelhas que faltava, e o pedido do choque da água-viva. Commit `69da3e8`.

#### ⚠️ O TINT DO CASCO SAIU — E A RÉGUA DE PALETA ESTAVA MEDINDO A COISA ERRADA

A rodada de 27/08 tingiu o casco de `0x84c0ff` para levá-lo ao canon. O Henrique jogou e **a cor
continuava destoando**. O motivo é a segunda metade de uma frase que já estava escrita aqui:
*tint multiplicativo só escurece*. Levar `#423f38` a `#24323b` custava ~28% de luminância — o
casco chegava ao canon **frio E apagado**, ao lado de um rabo frio e vivo. Cor certa, matéria
morta.

⚠️ **E A RÉGUA ANTIGA NÃO SERVE MAIS PARA ESTA FAMÍLIA.** A tabela do 2º teste mede "realce = a
média dos 8% mais claros". Funcionava enquanto as peças eram chapa lisa. Os tiles novos têm OSSO
quase branco e COBRE saturado: os 8% mais claros passam a medir o osso (`#b8b19b`, R−B +29) e
diriam "quente" de um material azul-frio. **A cor de um material é a cor que ele REPETE.** A régua
nova é `scripts/_medir-paleta.mjs`: a cor MODAL dos pixels opacos, descartando o quase-preto do
contorno e o quase-branco do realce.

| | cor modal do material | R−B |
|---|---|---|
| `ref-leviata-armored` | `#0c121a` / `#1f2932` | −14 / −19 |
| rabo | `#19222a` (39% dos pixels) | −17 |
| casco **antigo** | `#32312b` (44%) | **+7** ← o intruso |
| casco **novo** (os seis) | `#19222a` / `#2e3b44` | −17 / −22 |

Os tiles novos nascem no canon. **O tint sumiu inteiro** — tingir arte já correta é escurecê-la de
graça — e a faixa da frente foi junto (`0x6390bf` → `0xb0b0b0`, multiplicador neutro a 69%).

#### O CASCO DEIXOU DE SER SORTEIO E VIROU PERCURSO

Pedido literal: *"use a composição do casco com sabedoria, utilize uma métrica, exemplo: o cenário
do casco tem X blocos, então no meio da composição você pode colocar tiles que têm a costela, para
'parecer' que o jogador está +- no meio do leviatã."*

`Parallax.familiaDoCasco()` escolhe a peça pela **distância já percorrida sobre o bicho**
(`cascoDist`, que zera no mergulho do rabo), não por sorteio: blindagem e couro na cauda, **caixa
torácica** no meio, dutos perto da cabeça. Contra a linha do tempo: a aranha (t=53) cai na cauda,
o miolo da fase (t=63–78) nas costelas, a serpente (t=88) na proa.

⚠️ **UMA CAMADA, NÃO DUAS.** As sete peças velhas se dividiam em "lisas" e "detalhe" e a proporção
saía do `gap`. As novas são seis faixas COMPLETAS de 114×66 — sobrepor duas camadas opacas de
altura cheia só faz a de cima cobrir a de baixo em pedaços sorteados.

⚠️ **A FAIXA CRESCEU DE 53 PARA 66px** (crista de y=165 → y=150). Em 53 linhas as costelas saíam
decapitadas. Os props têm 57–62px e ainda coroam acima dela, que é o que mantém a silhueta deles
legível. **Não foi pedido — é uma decisão da sessão, e ela ainda não foi aprovada jogando.**

⚠️ **O QUADRO AGORA É A FAIXA.** As peças velhas tinham 13px de padding transparente embaixo, e o
`baseY` vinha compensando isso às cegas (a versão `+6` deixou 7px de rodapé aberto). O
`instalar-casco.mjs` recorta na faixa: `baseY = GAME_HEIGHT`, cravado, e a sonda cobra o número.

⚠️ **ARTE DE FUNDO NÃO PODE ADIANTAR O DADO DO JOGO.** A primeira versão de `familiaDoCasco` usava
`Phaser.Math.RND`, que é o MESMO fluxo que `Phaser.Math.Between` consome no espaçamento das ondas
e na altura dos inimigos. Uma decisão de cenário deslocava o sorteio da fase inteira. `pickVariant`
sempre usou `Math.random` por isso; agora esta também.

⚠️ **SULCO DE 1px NO MIOLO É TÃO RUIM QUANTO CONTORNO NA BORDA.** A tira da frente (`casco-frente`)
saía das linhas 48..65 da placa — a altura "natural", a que corresponde ao lugar dela na tela. Elas
caem em cima dos sulcos entre as placas hexagonais: quatro colunas quase pretas num tile que
repete a cada 228px, ou seja um risco atravessando o chão da fase. 44..61 é a janela mais baixa
sem nenhuma, e o script agora **reprova na fonte**. A sonda tinha pegado; o script é quem impede.

#### O RABO: a imagem chegou, e o mergulho ainda não é o movimento certo

A instrução foi *"o rabo precisa ficar mais encostado na quina inferior direita da tela, para que
ao abaixar o rabo no movimento de nado para baixo, o toco fique alinhado com o chão."* Ele estava
**CENTRADO**: sobrava ~50px de vazio entre a barriga dele e a borda de baixo, e era nesse vazio que
o chão aparecia depois. Agora ele deita (y 104 → 158, x 368 → 374), com o topo dentro do quadro e
66px sangrando pelo rodapé; o mergulho para em y=190 e o afundamento saiu de 9,3s para 10,8s.

⚠️ **MEDIR O QUE ESTÁ NA TELA POR DIFERENÇA, NÃO A OLHO.** A quina inferior direita da Fase 3 tem
`derelict` pálido do parallax passando o tempo todo, e numa captura ele é **indistinguível do
toco**. Esta sessão quase calibrou a pose em cima de um destroço. `scripts/_f3/ver-toco.mjs`
congela a cena, fotografa com e sem o rabo e pinta a diferença: em y=200 o toco assomava 22
colunas quase invisíveis; em y=190 são 79 (x 301..379, até y=109).

⚠️ **A ORDEM DOS TWEENS EXPLICAVA METADE DO RELATO.** *"O rabo cai do nada e só depois vem o
piso"*: a remada acaba em 8,5s e é ela que chama `revealCasco(1, 1500)`, então o chão só fica
sólido em 10,0s — e o toco começava a afundar em 9,3s. Ele ia embora com o casco em ~50% de alpha,
e o jogador via três eventos em fila.

#### A ÁGUA-VIVA: o choque

*"Gostei do mini caos que elas trazem... só preciso do efeito de choque que não vi ainda, algo que
pareça que ela dá choque, ao morrer o efeito de explosão de choque."* Duas coisas, e a distinção
importa: **luz é estado, arco é EVENTO**. O glow pulsando já dizia "está carregada"; o que ensina o
jogador a não encostar é o arco.

- `Fx.estalo` — um raio atravessando o sino a cada 1,1–2,3s, 90ms de vida.
- `Fx.choque` — a morte: 7 raios, um anel de frente de choque, e fagulha **FRIA**.

⚠️ **A MORTE DELA NÃO USA A SHEET DE EXPLOSÃO.** As sheets do jogo são FOGO — núcleo branco-quente,
chama, fumaça. Água-viva no vácuo **descarrega**, não pega fogo. Usar a mestra apagaria a única
criatura da campanha que mata por contato elétrico.

⚠️ **HAVIA DOIS CAMINHOS DE MORTE DE INIMIGO, COM A MESMA CÓPIA DAS QUATRO LINHAS** — a bala e a
BOMBA. Deixar assim faria a água-viva **pegar fogo quando morresse de bomba**, e ninguém
descobriria a não ser jogando com a bomba na hora certa. Viraram `GameScene.matarInimigo()`.

⚠️ **DUAS CALIBRAGENS SAÍRAM DA CAPTURA AMPLIADA, NÃO DO OLHO** — e é a terceira vez nesta fatia
que o zoom desmente o tamanho do jogo (a primeira foi o glow-retângulo, a segunda o míssil). O arco
saía quase RETO (desvio de ~3px numa criatura de 15px: lia como arranhão, não como raio) e a
descarga era do tamanho da criatura, sumindo junto com ela. Caos 0,45 → 0,85 do raio, 4 → 5
segmentos, e o alcance ganhou um PISO (`16 + 22 × escala`) em vez de ser proporcional puro.

#### ⚠️ ASSERT QUE MEDE UM EFEITO DE 90ms SE MEDE POR CHAMADA, NÃO POR FOTO

É a lição do rodapé outra vez, num caso novo. O estalo é contado envelopando `Fx.estalo` e
esperando 5s; e a morte cobra `choque == 1` **E** `explode == 0` — perguntar só "o choque foi
chamado?" passaria numa implementação que chamasse os DOIS, e no tamanho do jogo a bola de fogo
esconderia os arcos.

#### ⚠️ ASSERT QUE ENCOSTA NA MUDANÇA PODE FICAR MAIS EXIGENTE, NÃO SÓ MUDAR DE CRITÉRIO

O assert do sangramento do rabo pedia *"sangra em cima E embaixo"*, o que era certo com o rabo
centrado. Ele **inverteu de lado**: agora exige topo DENTRO do quadro e 40px+ pelo rodapé. Um rabo
centrado reprova, e um rabo que encolheu também. Trocar o critério é legítimo quando o critério
mudou; o teste é se a versão nova reprova mais coisas do que a antiga.

#### O que ficou ABERTO depois do 3º teste

1. 🔴 **O RABO AINDA SE DESPRENDE.** Ver o START — é o ponto bloqueado da próxima sessão, e ele
   derruba a coreografia do toco inteira.
2. 🔴 **Os respiradouros ("falta algo")** — a pergunta segue sem resposta, agora com o casco já
   trocado por inteiro. Vale rejogar antes de propor qualquer coisa.
3. ⚠️ **A faixa de 66px** (a crista subiu 15px) foi decisão da sessão, não pedido — precisa de
   veredicto jogado.

**A SESSÃO DE 26/08** entrou depois do primeiro teste do Henrique e mexeu em cinco frentes: o
piso e as emendas do casco, a colônia da Fase 1 que saiu de cima dele, o RABO do Leviatã como
transição, o míssil e as quatro bocas do lança-mísseis, e **a pintura de fundo em resolução
real**. Nada foi jogado ainda — o teste humano é a próxima sessão.

### O 4º E O 5º TESTES JOGADOS (2026-08-29 e 30) — o rabo em CINCO tentativas, e a lição de processo que elas compraram

**A Fatia 5 fechou o conteúdo.** Cinco rodadas de teste jogado, e a mais cara delas foi um único
plano de 10 segundos.

#### O RABO: as cinco tentativas, e por que quatro falharam

| # | o que foi feito | o veredicto do Henrique |
|---|---|---|
| 1 | rabo centrado, girando ±8° | *"precisa ser maior, que ele saia do frame"* |
| 2 | o MERGULHO: gira −38°, desce em `y`, apaga o `alpha` | *"efeito de desprender"* |
| 3 | o mergulho de novo, com o TOCO ficando e o casco nascendo dele | mesma reclamação |
| 4 | a TRAVESSIA para a ESQUERDA, saindo pela borda oposta | *"como se o rabo tivesse se partido"* |
| 5 | **puxado para a DIREITA + a tela escurece** | ✅ *"agora ficou interessante"* |

⚠️ **A REGRA QUE FALTAVA, E QUE EU NUNCA PERGUNTEI EM QUATRO RODADAS.** Palavras dele:

> *"Se o jogo é um sidescroller, o estar atrás do Leviatã é estar atrás dele lateralmente:
> `player =)----> Leviatã`. A nadadeira aparece e é puxada para a direita, como se o Leviatã
> estivesse nadando na mesma direção da nave do player."*

O CORPO do bicho está fora do quadro à DIREITA (origem 0.92). Qualquer saída para a esquerda é o
rabo se afastando do próprio corpo, indo na direção do jogador — não existe leitura disso que não
seja "ele se partiu". **E eu tinha essa geometria certa no código e escolhi a opção que a
contradiz**, porque inventei uma narrativa que ele nunca disse ("a gente ultrapassa ele") e depois
escrevi o menu de opções em cima dela, com a esquerda já marcada como recomendada. Ele escolheu
dentro de um menu errado.

⚠️ **A SAÍDA É UMA LINHA SÓ: O `x`.** Sem `y`, sem `angle`, sem `alpha`. Cada eixo extra que
entrou nas tentativas anteriores foi lido como o corpo se deformando ou se soltando — a 4ª ainda
descia 38px enquanto andava. A única coisa que se mexe além do `x` é a batida da ponta, que é
literalmente o pedido: *"somente o final da cauda que mexe"*.

#### O ESCURECIMENTO MATOU UM PROBLEMA INTEIRO, e essa é a lição mais barata da fatia

Pedido dele: *"Ao sair, faça com que a tela escureça por milissegundos, suficientes para aparecer
o nome 'Casco do leviatã' e os tiles do casco aparecerem."*

Por **quatro rodadas** o casco subiu num fade de 1500ms na frente do jogador, e cada uma delas
gastou uma sessão discutindo em que instante exato o fade podia começar sem virar corte. O
escurecimento dissolve a pergunta: **atrás do preto não existe "meio transparente"**. O casco
nasce PRONTO (`revealCasco(1, 60)`) e não há emenda nenhuma para acertar.

⚠️ `depth 90` no retângulo preto: acima de todo o jogo, **abaixo** do banner e do HUD (99/100). Um
preto por cima do banner apagaria justamente o que ele veio mostrar. E o banner SAIU do `STAGE_3`
(era `t: 48.5` fixo): quem o dispara é o instante em que a tela fica preta.

#### O QUE MAIS ENTROU, e o veredicto de cada um

- **Os props do casco deixaram de ser uma fila de adesivos.** *"Ainda estão com sensação de
  colados"* — a 4ª vez que os respiradouros voltavam, e a 1ª em que a palavra foi útil: não era
  falta de vida, era falta de **assentamento**. Medido: todo prop nascia com o pé em `GROUND_Y`
  (206) contra uma faixa de casco de 150 a 216 — **90% de sobreposição, 6px coroando, todos no
  mesmo `y`**. Agora o pé é sorteado em 186..199 com salto mínimo garantido entre vizinhos, a
  profundidade acompanha o plantio, e uma sombra de contato ancora a base. ✅ **"estão ok"**.
- **Cada chefe passou a atirar a coisa dele.** *"É um tiro magenta igual, sem característica
  nenhuma"* — a aranha e a serpente cuspiam o `bolt2` (o traço da NAVE DO JOGADOR) tingido do
  mesmo `0xff3a78`. Aranha → munição de cobre; serpente → gota de veneno. ✅ **"estão bons"**.
- **A faixa de casco de 66px** ✅ *"está boa, para esse estágio da fase ficou perfeito"*.
- **O casco novo, a métrica das zonas e o choque da água-viva** ✅ aprovados.

### ⚠️ AS LIÇÕES QUE ESTAS DUAS RODADAS COMPRARAM

⚠️ **UM ASSERT SÓ PROTEGE A DECISÃO QUE ELE CODIFICA — E PODE FICAR VERDE EM CIMA DO DEFEITO.** O
assert da direção do rabo cobrava `x2 < x1`. Ele estava **verde** na versão que o Henrique
reprovou, porque media a direção que EU tinha escolhido em vez da que o desenho exige. Sonda não
descobre premissa errada; ela só defende a premissa que você escreveu nela.

⚠️ **CAPTURA PARADA NÃO JULGA MOVIMENTO, E APRESENTÁ-LA COMO CONFIRMAÇÃO É PIOR QUE NÃO TER.**
Uma tira de 11 quadros e uma tabela de `x` confirmam que o construído bate com o pretendido —
inútil exatamente quando o pretendido está errado. Foi apresentado como prova quatro vezes.

⚠️ **A ORDEM É: ANALISAR → DISCUTIR → PERGUNTAR → EXECUTAR.** Diretriz explícita do Henrique
depois da 4ª tentativa. O padrão que falhou: converter a frase dele em geometria cedo demais e
passar a defender a geometria. Desenhar a cena **em palavras** e esperar confirmação antes de
escrever a primeira linha foi o que fez a 5ª tentativa acertar — a frase de duas linhas dele sobre
o sidescroller valeu mais que três horas de trabalho.

⚠️ **CONSERTO EM CÓDIGO COMPARTILHADO NÃO ATRAVESSA A FRONTEIRA DE UMA FASE FECHADA.** O conserto
do cooldown dos canhões mora no `TerrainSystem`, e mudou o peso da torre da **Fase 1** — mergeada,
revisada e aprovada jogando — sem ninguém pedir. Foi desfeito e escopado por `PROPS[kind].casco`.
O mesmo defeito continua na Fase 1 e está **anotado no código** para a fatia dela, onde pode ser
consertado e TESTADO junto.

⚠️ **A JANELA DE TIRO DE UM CANHÃO DEPENDE DE ONDE O JOGADOR VOA, E ISSO NÃO ERA ÓBVIO.**
*"Alguns canhões não estão atirando."* A janela é `(374 − x_do_jogador) / SCROLL_SPEED`, então ela
ENCOLHE conforme o jogador avança — mas o cooldown inicial era sorteado em 1,6–2,8s e corria desde
o nascimento, gastando a janela inteira. Medido em quatro posições:

```
x=70   janela 3,62s   4/4        x=240  janela 1,60s   2/4
x=160  janela 2,55s   7/7        x=300  janela 0,88s   0/7
```

**Rodar a fase com a sonda parada em x=70 passa verde no código defeituoso** — foi assim que o bug
sobreviveu até um teste jogado. O `probe-canhao.mjs` novo PRENDE a nave em quatro posições.

⚠️ **O CANO COMIA O PRÓPRIO TIRO.** *"O canhão está soltando o míssil e explodindo antes de
tudo."* O projétil nasce DENTRO da hitbox de quem o dispara (a boca fica a 7–23px do centro de uma
peça de 35px). A carência de 16px do `enemyBulletHitCover` existia para isso, mas não dá conta
quando o tiro sai em diagonal: 2 de cada 4 mísseis morriam com 16–17px andados, comidos pelo MESMO
prop. **Aumentar a carência "resolveria" fazendo o projétil atravessar rochas vizinhas de graça** —
o que estava errado é o dono absorver, e só isso mudou.

⚠️ **O `Body` DO ARCADE APLICA A ESCALA DO FRAME ANTERIOR.** Uma versão da gota de veneno nasceu
16×12 e cravava a caixa com `setSize(13, 9)`: media **10×7** em vez de 12×8, porque o slot vinha de
um tiro da aranha (escala 0,8). **A hitbox passava a depender de quem tinha usado o slot antes.**
A cura é não ter conta de escala: projétil novo nasce no MESMO quadro do `bolt2` que ele
substitui, e o corpo que o `release` devolve já é o certo.

⚠️ **DUAS COISAS DIFERENTES DIVIDINDO UM PROJÉTIL SÓ ACONTECEU TRÊS VEZES NESTA FATIA.** Aranha e
serpente; e a torre da Fase 1 com o lança-mísseis do casco (esta anterior à branch, commit
`0b23c55`). `TerrainSystem.fireAt` é compartilhado por todo prop que atira e vestia `missile` em
todos. A separação é de FICÇÃO antes de ser de arte: um lança-mísseis dispara ordenança, uma torre
de colônia dispara munição de canhão.

⚠️ **UM PROJÉTIL NÃO PODE DEPENDER DA COR PARA SER VISTO — E O DONO É O PIOR FUNDO POSSÍVEL.** A
gota de veneno nasceu só verde e SUMIA dentro da própria serpente, que é verde e ciano. É o
defeito que a bola da Fase 2 já documentava (*"um tiro que não se vê não é dificuldade, é
injustiça"*), e a solução é a mesma: contraste de **luminância** — borda quase preta, núcleo quase
branco.

⚠️ **O CIANO ESTÁ PROIBIDO PARA TIRO INIMIGO.** O acento medido da serpente é `#48e8f0`, que é
praticamente o `playerBright` (`#3ee0f0`) da nave. Um tiro ciano leria como o próprio tiro do
jogador voltando contra ele. Foi pego ANTES de custar uma rodada, medindo a paleta.

⚠️ **REMOÇÃO EM BLOCO LEVA INOCENTE JUNTO.** O `cbf40fe` removeu CINCO camadas da Fase 1 com uma
justificativa só ("fonte do deslize do solo"), e o Henrique cobrou a cadeia do meio de volta um mês
depois, jogando por acaso. Olhando as cinco definições lado a lado, só UMA podia causar deslize:

```
mtnFar   baseY GROUND_Y − 4   base VISÍVEL, correndo a 0,12 contra um chão a 1,0
mtnMid   baseY GROUND_Y + 2   base ENTERRADA
mtnMid   baseY GROUND_Y + 4   base ENTERRADA
```

**Deslize é uma aresta COMPARTILHADA entre duas camadas de velocidade diferente.** As duas `mtnMid`
nunca tiveram essa aresta — é o mesmo truque que mantém o `skyline` (GROUND_Y + 2) funcionando
desde sempre. Voltaram; a `mtnFar` continua fora, porque o fundo pintado já entrega a cordilheira
distante.

⚠️ **A CONTA QUE DESMENTIU O COMENTÁRIO: 480×270 NÃO CABE EM 384×216.** As pinturas da Fase 2 e do
Zero-G eram placas de 480×270 em `y = −27`, e o comentário do código defendia isso como
enquadramento ("só 25% maior, o quadro INTEIRO cabe na janela"). 384/480 e 216/270 dão **80% de
cada eixo** — a janela mostrava 64% da pintura, recortada nas quatro bordas, com zoom de 1,25×.
As duas foram para 384×216 em `y = 0`. O parágrafo antigo não foi apagado: ficou marcado como o
raciocínio anterior, com a metade certa separada da metade que era a armadilha.

### ⚠️ A PINTURA DE FUNDO ESTAVA AMPLIADA — DESDE A FASE 1

O erro que o Henrique reclamou três vezes, finalmente com número. A receita repetida em toda a
campanha era reduzir a pintura para **480×270** e pôr em `y=−27`. A tela é **384×216**. Numa
janela de 384×216, uma placa de 480×270 mostra 80% de cada eixo — ou seja **64% da pintura, com
zoom de 1,25×**. A arte chegava AMPLIADA e cortada pelas beiradas.

O `scripts/paint-bg.mjs` sempre fez a coisa certa: o cabeçalho dele diz *"1 px da arte = 1 px do
jogo"*. **Ele vinha sendo CHAMADO com os números errados.** Em 384×216 aparece a largura
INTEIRA e 94,4% da altura, um pixel da pintura por pixel de tela.

⚠️ **A `paintBgF2` e a `paintBgZeroG` continuam 480×270 em `y=−27`** — o mesmo defeito, em fases
já mergeadas. Não foram tocadas nesta sessão (a Fatia 4 está fechada e revisada); corrigir é uma
linha de comando por pintura, e a decisão é do Henrique. A `probe-f3-visual` agora tem um assert
que impede a receita errada de voltar na Fase 3.

### ⚠️ O v3 DO PIXELLAB LÊ "BATER PARA CIMA E PARA BAIXO" COMO "GIRAR"

A animação do rabo voltou com os quadros 4 a 8 rodando a nadadeira em torno do próprio eixo — o
bicho virava uma HÉLICE. Foi descartada inteira. A batida vive em **código**, como rotação em
torno do pedúnculo (`tweens.chain`, ±8°), que é o movimento real de uma baleia e não tem como dar
a volta. **Movimento que se descreve numa frase de geometria não precisa de quadros gerados.**

E a batida é **assimétrica** de propósito: sobe devagar (1,5s, `easeInOut`) e desce com tudo
(0,55s, `easeIn`). Um `yoyo` simples dá as duas metades com a mesma pressa e o peso some.

### ⚠️ COLOSSAL TEM UM TETO: O QUE NÃO CABE NÃO SE VÊ

O rabo foi a escala 3,0 a pedido ("precisa ser colossal") e ficou PIOR: a nadadeira sozinha
media 219px numa tela de 216, e a batida a varria para fora em cima e embaixo. Sobrava a lombada
atravessando o quadro, e o rabo — que é a coisa toda — nunca aparecia inteiro. **2,4 é o maior
tamanho em que o ARCO INTEIRO da batida ainda cabe.** Quem limita é a ponta do braço mais longo,
não o corpo.

### ⚠️ A ARMADILHA DA FATIA 4 SE REPETIU, E FOI PAGA DE NOVO

O primeiro lote do lança-mísseis pedia *"missile launcher mounted on a WHALE HULL"* com a baleia
de referência. As 16 candidatas voltaram sendo **A BALEIA com um canhão nas costas**. Arte gerada
a partir da coisa em que ela se apoia volta como cópia dessa coisa — é a mesma lição da doca, em
escala menor e 20 gerações mais barata. O lote que funcionou não menciona baleia em lugar nenhum
e usa o prefixo de estilo da casa, sem referência.

### ⚠️ PROP SEM FAIXA DA FRENTE PARECE COLADO — A FASE 1 JÁ SABIA DISSO

O respiradouro parecia *"um asset colado no outro, sem base"*. A causa não era a arte: um prop
ancorado na linha do solo termina numa BORDA RETA, e a Fase 1 esconde isso desde sempre com o
`groundFront` em `depth −0.2` (à frente dos props em −0.5, atrás da nave em 0). **A Fase 3 nunca
ganhou o equivalente** — a faixa do casco vive em −75/−74, longe demais para cobrir pé de
ninguém. O `scripts/casco-frente.mjs` corta o tile que faltava.

### ⚠️ ASSERT QUE AMOSTRA UMA LINHA SÓ NÃO MEDE O QUE DIZ MEDIR

O assert do rodapé sorteava duas linhas e reprovou por um motivo falso: uma delas caiu numa
JUNTA DE PLACA do tile, arte legítima e escura de propósito. Virou média das 6 últimas linhas —
sobrevive a uma junta e ainda despenca num vazio de verdade.

O irmão dele, o das emendas verticais, tinha o defeito gêmeo: contava toda coluna escura e
acusava 11, que eram as SILHUETAS dos respiradouros. A diferença entre um risco e um prop é a
LARGURA — um risco é 1px com vizinhos claros dos dois lados; um prop é uma mancha de dezenas de
colunas. **Quando um assert visual reprova, confira se ele está medindo a coisa antes de mexer
na coisa.**

### ⚠️ TRÊS SONDAS CONCORRENTES CONTRA UM DEV SERVER DÃO FLAKE

A `probe-stage3` quebrou uma vez em `matarCabeca` com três browsers headless disputando o mesmo
Vite. Passou sozinha, sem nenhuma mudança. **Sonda de tempo real se roda uma por vez.**

**⚠️ A/B VISUAL SEM CONGELAR A CENA NÃO É A/B.** Três tiros a 400ms de intervalo com o jogo
andando são três MOMENTOS, não três versões do mesmo quadro — e um deles pegou um flash de dano
que tingiu a tela inteira. Congele (`scene.pause()`) e limpe (`cameras.main.resetFX()`) antes de
cada tiro. ⚠️ Depois do `pause()` a cena SAI do `getScenes(true)`: busque por chave
(`getScene('Game')`), senão o script quebra na segunda iteração.

**⚠️ EMPATE DE PROFUNDIDADE RENDERIZA CERTO POR ACIDENTE.** A pintura da Fase 3 entrou no mesmo
depth da camada do planeta; funcionava só por ordem de inserção, e qualquer reordenação futura a
viraria para trás sem nenhuma sonda pegar. Profundidade nova precisa ser DISTINTA e comentada.

**⚠️ PINTURA DE FUNDO É 100% OPACA e esconde tudo atrás dela** (medido: 0 pixels não-opacos em
129.600). Na Fase 3 isso esconde o planeta no Ato 1 — aceito, e com efeito bom: quando a nuvem
abre, o planeta reaparece JUNTO com o casco, e a virada revela duas coisas.

**Pintura QUASE 16:9 não leva alargamento.** A da Fase 3 (1625×968) perde 5,6% num recorte
central. O `alargar-16x9.mjs` existe para pinturas QUADRADAS (a da Cutscene 2 perdia 44%) e as
laterais que ele inventa são mancha, não arte.

**O `pickVariant` sorteia UNIFORME.** Quando a proporção entre variantes importa, ela vem da
GEOMETRIA, não dele: duas camadas, uma com `gap` menor que a largura (contínua) e outra com `gap`
grande (pontuação). Foi assim que o casco ficou com os trechos LISOS sendo maioria — e isso é
contraintuitivo: um casco em que cada metro tem uma engrenagem lê como brinquedo. São os trechos
vazios que fazem o maquinário significar alguma coisa (mesma lógica do SILÊNCIO da Capitânia).

**O PixelLab desenha SUJEITOS, não superfícies.** Pedir "textura emendável" faz ele desenhar um
objeto e repeti-lo. As artes de casco que funcionaram têm a frase *"Seamless horizontally
repeating"* no COMEÇO do prompt, onde ele pesa mais.

**⚠️ Sonda existente que encosta na mudança se CONFERE, não se afrouxa.** Duas vezes nesta fatia
um subagente ajustou a `probe-stage3`. As duas foram legítimas (os números contavam a arquitetura
antiga) — mas só se sabe isso conferindo, e uma delas ficou mais ESTRITA, não menos.

---

## Atalhos de DEV (só em `import.meta.env.DEV`)

| Tecla | Onde | O quê |
|---|---|---|
| `B` | menu | treino do chefão da FASE 1 (pula os 68s de fase) |
| `C` | menu | treino da **CANHONEIRA-CAPITÂNIA** |
| `N` | menu | treino da **SERPENTE** (as 4 formas + fúria) |
| `V` | menu | entra direto na **FASE 2** |
| `M` | menu | entra direto na **FASE 3** (nebulosa → casco → serpente) |
| `I` | menu | entra direto na **CUTSCENE 1** (Aurora: pouso + escolha de nave) |
| `O` | menu | entra direto na **CUTSCENE 2** (Doca Kepler-9 + a nave ALIENÍGENA) |
| `P` | menu | entra direto na **CUTSCENE 3** (queda no hangar do Leviatã + róster COMPLETO) |
| `L` | menu | entra direto na **FASE 4** (corredores chão+teto → o NÚCLEO) |
| `K` | menu | treino do chefão final (**GUARDIÃO → CORAÇÃO**, as duas formas) |
| `F` | menu | entra direto na **CUTSCENE FINAL** (O AFASTAMENTO, ~42s → crédito) |
| `1`–`4` | jogo, só no `?sandbox` | onda · limpar · invulnerável · painel de medidas (desde 03/10; as armas 1–4 de antes saíram) |
| `5` | jogo | pula da fase atual direto para o chefão dela (era o `G` até 03/10) |
| `6` | jogo | abre uma mesa de cartas |
| `7` | jogo | **a próxima fase do chefão** (24/11): `torre1/2`, `capitania1/2`, `serpenteA/B/C` → `enguia` (pela cena da fusão), `guardiao1/2/3` → `besta1/2/3` (pela troca). A trava da fase anterior conta como cumprida |
| `8` | jogo | **escolher a mão** (24/11): sem cartas / mediana / forte / a do sandbox (1–4 ou clique, ESC fecha); a fase reinicia no mesmo ponto da luta com a mão nova |
| URL | — | `?fase=besta3&mao=mediana` abre direto naquela fase do chefão, com aquela mão (spec `2026-11-24-besta-refeita` §7). A mediana e a forte são PROVISÓRIAS: a frente 1 do rebalanceamento as calibra |
| URL | — | `?registro` liga o registro da luta (26/11, spec `2026-11-26-medicao-das-lutas` §3): `window.__registro.resumo()` dá o tempo por fase, o dano, os tiros, os golpes na nave com a causa e a densidade de ameaças. Os robôs `scripts/_rebalance/robo/` o usam |

⚠️ **São CORTA-CAMINHOS, e NUNCA entram na build do jogador** (06/12, a limpeza da build final): ficam no código de
dev porque as sondas e os testes dirigem o jogo por eles; todo atalho novo (tecla, chave de URL, `window.__*`) nasce
atrás do `import.meta.env.DEV` (nos módulos que os testes puros importam, `import.meta.env?.DEV`). Para conferir uma
build: `npm run build` e procurar no `dist/assets/index-*.js` — nenhum `"keydown-"` de dev, nenhum `__game`, e o único
`URLSearchParams` é o do `?teclas`.

**O treino (`B`) SEGUE a campanha ao vencer.** Antes ele caía na tela de fim — e como é o único
jeito rápido de chegar ao chefão, **a cutscene ficava inalcançável**. Vencer segue a campanha;
**morrer** continua repetindo a luta.

---

## ⚠️ FERRAMENTA MAIS IMPORTANTE: o probe

```bash
npm run probe                    # Fase 1: joga, devolve estado + screenshot
node scripts/probe-armas.mjs     # as 7 ARMAS-BASE do róster v2: cadência real + assinatura de cada uma
node scripts/probe-stage2.mjs    # Fase 2: cinturão, inimigos novos, Capitânia
node scripts/probe-stage3.mjs    # FASE 3 inteira: nebulosa → casco+aranha → as 4 FORMAS da serpente → vitória
node scripts/find-cabecas.mjs    # os offsets das CABEÇAS da serpente, por COR (a fonte dos números do boss)
node scripts/probe-capitania.mjs # o chefão da Fase 2 nas DUAS fases (salva rolante / flak)
node scripts/probe-interlude.mjs # a cutscene: placar → pouso → escolha → implosão → Fase 2
node scripts/probe-chain.mjs     # a CORRENTE: Fase 1 → atmosfera rompe → zero-G → Interlude
node scripts/probe-menu.mjs      # o MENU sobre a key art: arte presente? título visível? CTA + as 3 conduções?
node scripts/probe-hmg.mjs       # a MINI-GUN: giro, calor e o exploit do tamborilar
node scripts/probe-mina.mjs      # a MINA SENSORA: passar perto dói / atirar nela é seguro
node scripts/probe-flak.mjs      # o FLAK na luta REAL: nasceu / estourou / foi absorvido?
node scripts/probe-fundo.mjs     # o que EXATAMENTE está desenhado no fundo, e onde
node scripts/probe-doca.mjs      # a 2ª cutscene: pousa NA PISTA? o Arauto está no róster?
node scripts/probe-interlude3.mjs # a 3ª cutscene: derrapa NO CONVÉS? róster de 8? entrega a F4?
node scripts/probe-stage4.mjs    # FASE 4: modo interior? pares com vão garantido? o TETO mata? (+ atravessa a cutscene final)
node scripts/probe-interlude4.mjs # a CUTSCENE FINAL: os 6 beats batem? dura ~42s? a animação do Leviatã está VIVA?
node scripts/probe-fx.mjs        # as EXPLOSÕES ANIMADAS: matar um inimigo dispara a sheet? ela toca e se destrói?
node scripts/vazar-janelas.mjs     # vaza as janelas do hangar (rode DEPOIS de reinstalar a arte)
node scripts/find-pad.mjs doca 80  # acha a PISTA na doca pela COR (marcações vermelhas)
node scripts/feather-doca.mjs      # esfuma as bordas cortadas da doca (rode DEPOIS do install)
node scripts/sheet.mjs <id> <saida.png> <índices...>   # amplia candidatos do PixelLab
```

Ele expõe o jogo em `window.__game` (só em dev). **Use o probe antes de teorizar** — os bugs
sérios do projeto foram todos achados por ele, e nenhum teria sido achado lendo código.

### ⚠️ A LIÇÃO MAIS CARA: a sonda NÃO é um jogador

A cutscene **não tem tecla de pular**, e isso é de propósito. A primeira versão tinha
`[ESPAÇO] pular` — e o ESPAÇO **comeu a cutscene inteira** na primeira vez que um humano jogou.

O ESPAÇO é a tecla mais martelada do jogo e é usada **sem parar nesta transição**: na Fase 1
(flap) é o impulso; depois que a atmosfera rompe (voo livre) vira o **gatilho**. O jogador chega
na interlude com o dedo no espaço, a cena é pulada no primeiro frame, e ele cai na Fase 2 sem
ver nada.

**Duas tentativas de conserto FALHARAM:** um *delay* de 1s (ele continua martelando depois de 1s)
e exigir um `keyup` (quem flapa **tecla e solta** dez vezes por segundo). O erro não era a trava —
era **existir a tecla**.

**A moral:** eu tinha documentado este risco *para a sonda* e **não liguei ao jogador humano**,
que faz a mesma coisa. Uma sonda que "passa" não prova que a cena é jogável, só que ela roda.
**Quando uma cena depende de INPUT, pergunte o que o jogador está apertando no frame em que ela
abre.**

### A sonda não sabe jogar

No flap, parar de flapar é cair e morrer — a sonda morria, o `ESPAÇO` reiniciava pela tela de fim,
e o teste virava um teste do GameOver. Em `probe-chain.mjs` toda espera é feita **flapando** e as
vidas são forçadas para cima: testa-se a TRANSIÇÃO, não a habilidade de quem está no controle.
Lembre que **a morte devolve a arma base** — uma sonda que bate nos picos volta para a PULSE.

E no MENU, `1` `2` `3` **iniciam a partida** (diegético/flap/free) — `ESPAÇO` ali não faz nada.

---

## Como uma FASE é montada (leia antes de fazer a Fase 3)

A `GameScene` **não conhece fase nenhuma**: ela recebe uma `StageDef` e a executa. Acrescentar uma
fase é acrescentar uma entrada em `STAGES` (`src/systems/StageDirector.ts`) — não há
`if (fase === 2)` na cena.

```ts
STAGES[2] = { id, name, script: STAGE_2, zone: 'vacuo', music, next: null, interlude: null }
```

- **`zone`** decide a condução no modo diegético (`atmosfera` → flap, `vacuo` → livre).
- **Obstáculos são DOIS sistemas, porque são duas físicas:**
  - `TerrainSystem` — ancorado no chão (origem na base, `y = GROUND_Y`). Evento `terrain`.
  - `DebrisSystem` — **flutua**: nasce em qualquer altura, gira e deriva. Evento `hazard`.
  Os dois existem sempre; o roteiro decide qual é alimentado. Grupo vazio não custa frame.
- **`Parallax`** tem dois modos: `superficie` (montanhas + solo + picos na frente) e `espaco`
  (sem chão; pedra à deriva nas duas camadas, lua e Leviatã).
- **O chefão é da fase.** Ambos cumprem `StageBoss` (`src/entities/Boss.ts`) — é tudo o que a cena
  precisa saber.
- **`interlude`** é a cena que roda ENTRE esta fase e a próxima. É o encaixe da cutscene: nem a
  fase que sai nem a que entra sabem que ela existe.

### O verbo muda entre as fases

Na superfície o obstáculo se **DESVIA** (o `spire` é indestrutível). No vácuo ele se **ABATE**
(o `asteroid` morre; o `destroco` não). É o que diferencia as fases sem inventar mecânica nova.

### O cenário é COBERTURA — nos dois lugares

Tiro inimigo morre na rocha. Na Fase 1 é o relevo; na Fase 2 o destroço é a **única** cobertura
que existe. Sem isto, várias torres somadas viram uma parede de balas impossível de desviar.
Há uma **carência de 16px**: o projétil só é absorvido depois de andar — senão uma torre colada
numa rocha tem o tiro destruído no frame em que ele nasce ("às vezes o tiro não sai").

---

## A CANHONEIRA-CAPITÂNIA (chefão da Fase 2) — leia antes de mexer

**Ela não ensina nada novo: ela COBRA o que a fase ensinou.** Os kamikazes que perseguiram o
jogador a fase inteira **saem de dentro dela** — ela é o hangar deles. O inimigo ganha procedência,
e o faseamento vira preparação para a luta.

**O ritmo é a identidade.** A Torre da Fase 1 é um METRÔNOMO (um leque a cada 1.9s, sempre igual).
Copiar essa gramática daria dois chefões com o mesmo verbo, só que um maior. A Capitânia é um
NAVIO: **salva e silêncio**.

| | Ciclo | O que faz |
|---|---|---|
| **inteira** (100–50%) | 4.2s | larga 2 kamikazes → **salva rolante** (proa→ventral→ponte, rajadas de 3) → **2.8s de silêncio** |
| **fúria** (<50%) | 3.4s | larga 3 → onda apertada → **BARRAGEM DE FLAK** → rajada mirada → 1.3s |

- **O SILÊNCIO NÃO É GENEROSIDADE, É ESTRUTURA.** É nele que o jogador caça os interceptadores.
  Sem pausa, largar kamikazes no meio de fogo contínuo é ruído injusto e a mecânica morre.
  **Se for reequilibrar, encurte a pausa — nunca a elimine.**
- **O flak só existe na fúria**, de propósito. Ele pergunta "onde você VAI estar" (a granada
  estoura num ponto); a onda pergunta "de que lado do casco você está". Dois padrões competindo
  por atenção desde o primeiro segundo não é difícil, é **ilegível**. Ele entra quando o jogador
  já sabe ler a onda.
- **O projétil é metade da identidade de um chefão.** Ela atira **traçantes magenta** (`bolt2`),
  não a bola de fogo `comet-burn` — essa é a assinatura da Torre.
- **Teto de 5 kamikazes** (`MAX_KAMIKAZES`). Sem ele o acúmulo mata o jogador, não a luta.
- Ao morrer ela **apaga as granadas no ar**: uma barragem que estoura depois do chefão morto mata
  o jogador na tela de vitória.

---

## A 2ª CUTSCENE — a DOCA KEPLER-9 (e a nave alienígena)

Entre a Fase 2 e a Fase 3. Atalho de dev: **`[O]`** no menu. Sonda: `node scripts/probe-doca.mjs`.

**A 1ª interlude era uma PERDA** (a sua frota implode). **Esta é um ACHADO:** uma mina encravada
na rocha, viva, com pistas acesas — e um **caça alienígena encalhado na doca**. É a primeira vez
que o jogador põe a mão na tecnologia do inimigo, e é o arco de quem vai caçar o Leviatã. A doca
explodir depois não repete a Aurora: *a Aurora caiu por dano de batalha; esta some porque você
tirou dela a única coisa que importava.* A campanha é uma queima de pontes.

- **A doca é o CHÃO** — o mesmo truque da Aurora. E a **linha da pista é MEDIDA** no PNG. A arte
  ATUAL (`2de00dd3`, 160×160, a que o Henrique escolheu) é densa e a pista está EMBUTIDA no
  centro-direita — não dá para achá-la pelo perfil de opacos como na arte antiga; acha-se pela COR
  (marcações VERMELHAS): `PAD_ROW = 90`, `PAD_X0 = 94`, `PAD_X1 = 144`. **Remedir se a arte trocar:**
  `node scripts/find-pad.mjs doca 80`.
- ⚠️ **A doca precisa do FEATHER** (`node scripts/feather-doca.mjs`) depois de instalada. A arte vai
  até as bordas do quadro; parada contra o vazio, o corte reto lê como caixa de PNG ("borda reta é
  veneno"). O feather esfuma só a rocha nas bordas. **Rode-o toda vez que reinstalar a doca.**
- **O planeta explodindo** (`planet-shattered`, `33a331de`) é o grande fundo dramático da cena
  (depth −85, no céu à direita). É a causa do cinturão, vista de perto.
- **Os cabos são DESENHADOS, não sprites.** Um cabo liga duas coisas que se mexem (a doca desliza,
  a rocha balança): um PNG esticado entre elas seria uma barra rígida. Eles têm **barriga**
  (catenária), 3px de corpo e 1px de luz — reta perfeita lê como viga, não como cabo.
- ⚠️ **A doca fica ACIMA do primeiro plano do parallax (depth 60).** Numa fase, aquelas pedras
  quase pretas na frente da nave vendem profundidade; numa cutscene elas **tapam a pista**, que é
  a única coisa que a cena existe para mostrar (a sonda pegou duas cobrindo metade da plataforma).

### ⚠️ A ANIMAÇÃO SOBRESCREVE A TEXTURA — e isso escondia um bug nas DUAS cutscenes

Ao confirmar a nave, o `setTexture()` durava até o próximo quadro de `ship-thrust`, e o Phaser
repunha `shipAnim*` por cima. **O jogador escolhia o Arauto, lia "ARMADA", e decolava no
Interceptor.** A escolha *funcionava* (a nave certa ia para a fase) — só a **imagem mentia**, e
mentia exatamente no beat que existe para mostrar o que ele acabou de armar. Bug silencioso, vivo
desde a 1ª interlude; ninguém pega isso a olho num sprite de 30px que decola em 1,7s. Achado pela
sonda, que compara a textura DEPOIS da escolha. **Pare a animação antes de trocar a textura.**

## A NAVE ALIENÍGENA — o ARAUTO (arma `enxame`)

⚠️ **Mira automática é a mecânica mais perigosa de um shmup**: se o tiro sempre acerta, MIRAR
deixa de ser habilidade — e mirar é metade do que o jogador faz. Uma arma que nunca erra não é uma
escolha, é um modo fácil disfarçado.

**A trava é a CURVA, e ela é lenta de propósito** (`HomingDef.turn = 150°/s`). O projétil não
persegue: ele **corrige**.

| | as outras 3 armas | o ENXAME |
|---|---|---|
| alvo GRANDE e LENTO (cargueiro, mina, chefão) | fácil | **impossível de errar** |
| alvo PEQUENO e RÁPIDO (batedor, kamikaze) | difícil | **quase sempre erra** |

É o eixo invertido — por isso ela é um **sidegrade**, e não um upgrade. Somada ao dano 1 e à
cadência 4, ela é péssima para limpar enxame (o que a Fase 2 mais cobra) e ótima para derreter
casco enquanto você desvia: a mão fica livre.

Ela persegue **inimigo e chefão, nunca rocha** (`GameScene.homingTargets`) — um teleguiado que se
joga no primeiro asteroide da frente seria uma arma que se sabota sozinha.

**O róster cresce com a campanha** (`src/ships.ts`): a Fase 1 é sempre o JATO, a Aurora oferece
4 naves, a Doca oferece 7 (róster v2). O Arauto não existe no hangar humano porque ele não teria
de onde ter vindo.

## A FASE 3 — O CASCO (✅ CONSTRUÍDA em 2026-07-18; pendente: playtest humano)

`STAGES[3]` existe: dois atos (`STAGE_3`), modo `nebulosa` no Parallax (com `setNebulaDensity`
— sair da nuvem e revelar a banda do `casco` são o MESMO fade), a ARANHA como `EnemyKind`
roteirizado (`miniboss`, 50 HP, estaciona no casco e cospe leques de 3), e a **BossSerpente**
(`src/entities/BossSerpente.ts`): contrato `StageBoss.targets[]` (multi-parte), 4 fases de
ANATOMIA (laranja/rajada → ciano/investida → verde/metrônomo → FUSÃO com os 3 verbos),
50+50+50+60 de HP, corpo que ABSORVE tiro (só a cabeça que BRILHA fere), cotos fumegando
('puff'), morte de cabeça em cadeia de explosões e CONVULSÃO pré-fusão (a referência Metal
Slug do Henrique). Os offsets das cabeças são MEDIDOS por cor (`find-cabecas.mjs`).
⚠️ No TREINO o `skipTo` pula o evento de saída da nebulosa — o `spawnBoss` re-garante o céu
limpo (`setNebulaDensity(0)`); se mexer ali, confira as duas rotas.

O projeto original, decidido com o Henrique:

1. **Impacto visual primeiro.** A fase abre DENTRO de uma nebulosa (sair do tom monótono das duas
   primeiras). Referências dele: nebulosa quente/dourada e azul-profunda, com a sensação de estar
   *voando dentro dela*.
2. **Dois atos.** Ato 1 = a nebulosa. Na METADE do tempo, o **Leviatã começa a aparecer** → Ato 2.
3. **Os chefões — DESIGN FECHADO com o Henrique (2026-07-18), arte JÁ GERADA:**
   - 🐍 **SERPENTE de 3 cabeças** (`b5943a3c`, 256px) = **CHEFÃO**, e a luta é por **ANATOMIA**:
     cada fase tem UMA cabeça vulnerável (as outras absorvem tiro sem dano — invulnerável é
     telégrafo). Ordem fixa ESQUERDA→DIREITA (estrutural — ver bloco da sessão), com TROCA DE
     ARTE a cada cabeça morta:
     1. **CIANO** (crânio, esquerda — a alcançável) — padrão: INVESTIDA telegrafada. Morre →
        estado **`41adfd52`** (sem a ciano, coto faiscando).
     2. **VERDE** (centro) — leque em metrônomo acelerando. Morre → **`260d8727`**
        (só a laranja erguida, dois cotos).
     3. **LARANJA** (visor, direita) — rajada mirada. Morre → convulsão →
     4. **FUSÃO** (`efdb21d0`, cabeça ÚNICA gigante com as feições das três, corpo mais grosso,
        exibir ~1.15×): a FÚRIA — os três verbos em ciclo denso com silêncio curto. Pedido
        literal do Henrique: "depois da terceira, surge um boss maior com uma cabeça só, que é a
        junção das 3". HP sugerido pela auditoria: ~50/cabeça + ~60 na fusão (teto ~210).
     As cabeças são ZONAS medidas no PNG sobre UM sprite (lição 13: medir, não chutar); exige o
     contrato StageBoss multi-parte (targets[]), o risco ALTO que a auditoria apontou.
     Idles prontos: base (2 anims 9f legadas), 2-cabeças e 1-cabeça (idle 8f cada), fusão (fury
     8f). **Ataques por CÓDIGO** (movimento + projéteis) — economia deliberada de saldo.
   - 🕷️ **ARANHA mecânica** = **MINI-BOSS do Ato 2**, REGERADA DE LADO (`e5a4f2fd`, 128px, domo
     escuro, olho vermelho, vapor; reserva `35d99174`) com anim de ANDAR (8f). Ela anda no casco
     do Leviatã (~50 HP, abertura do Ato 2, 8-10s de respiro depois dela).
   - 🌌 **NEBULOSA**: 3 variantes instaladas (`nebula3`, `nebula3-2`, `nebula3-3` — núcleo
     dourado em azul-profundo, a referência do Henrique).

## A CUTSCENE FINAL — O AFASTAMENTO (✅ IMPLEMENTADA em 2026-07-20)

Existe e está verde: `src/scenes/Interlude4Scene.ts`, sonda `probe-interlude4.mjs` (20
asserts), atalho `[F]` no menu. Matar o CORAÇÃO → placar → **a cena (~42s)** → GameOver com
o crédito `UM JOGO DE HENRIQUE CROSIO`. Abaixo ficam a proposta original (a gramática que
ela segue) e, ao final, **as decisões fechadas** — não reabrir sem o Henrique.

### O padrão das três primeiras — e por que a final tem que QUEBRÁ-LO

As três cutscenes existentes têm a mesma gramática: **chegar → ESCOLHER a nave → o lugar
morre**. A escolha é o coração delas, e ela existe por um motivo estrutural: *havia uma
próxima fase para armar*.

**A final não pode ter escolha de nave, e isso não é uma falta — é o ponto.** Não há mais o
que armar. Repetir o painel ali seria a cena mentindo sobre haver futuro. O beat que ocupa o
lugar da escolha é outro: **a nave que ele escolheu, sozinha, contra o que sobrou.**

### O arco inteiro foi uma APROXIMAÇÃO. A final é a primeira vez que a câmera RECUA.

Superfície da lua → espaço → casco → interior: a campanha foi um mergulho, e a escala contou
isso sozinha (`Parallax.setApproach()`: a Lua ENCOLHE, o Leviatã CRESCE). A cutscene final é
esse número **rodando ao contrário** — e é o fecho mais barato e mais forte que existe, porque
os dois sprites já estão no jogo há três fases.

```
matar o CORAÇÃO → placar da fase
              → CUTSCENE 4 — O AFASTAMENTO:
                  1. DE DENTRO: o interior cede. Cadeia de explosões, o corredor
                     desabando atrás (reusa o entulho do `selarBoca` da cutscene 3),
                     a nave FUGINDO para a esquerda — a única cena do jogo em que
                     ela voa para TRÁS. Sair é desfazer o caminho.
                  2. A RUPTURA: o casco rompe. É o beat da "atmosfera rompe" da F1
                     citado de novo — a mesma promessa: romper uma casca é ganhar o céu.
                  3. O AFASTAMENTO: o Leviatã INTEIRO na tela (`leviathan.png`, que
                     sempre foi silhueta distante, agora perto e MORRENDO): rachaduras
                     de luz laranja correndo pelo casco, explosões em cadeia, e ele
                     PARTE. Enquanto isso ele ENCOLHE — setApproach() invertido.
                  4. O RETORNO: a LUA DE KEPLER cresce à frente. É de onde o jogador
                     decolou no primeiro segundo do jogo. O círculo fecha.
                  5. A ÚLTIMA IMAGEM: a nave que ELE escolheu, pequena, contra a lua.
                     Sem painel, sem escolha. → tela de vitória / créditos
```

### Por que ISSO, e não uma fuga jogável

O impulso óbvio é fazer a fuga ser gameplay (o corredor desabando, timer correndo). **Não:**
a campanha inteira já cobrou reflexo do jogador por ~5 minutos, e a última coisa que ele fez
foi matar o chefão final. Cobrar mais uma prova DEPOIS do clímax rouba a vitória — o beat
certo depois do esforço máximo é **assistir ao que você causou**. O jogo já tem o precedente:
a zero-G da F1 é recompensa, não desafio.

### Decisões FECHADAS (2026-07-20 — não reabrir sem o Henrique)

1. **O tom do fim: vitória AMARGA.** Os fragmentos do Leviatã entram na atmosfera da lua como
   chuva de meteoros sobre a colônia que já estava morta — e **a música CALA** na chuva
   (`Music.stop` no beat 5). Você matou o bicho; o cadáver dele cai sobre Kepler.
2. **A arte: duas texturas novas do PixelLab** (`leviathan-dying`, `leviathan-split`), geradas
   na mesma sessão. A PARTIÇÃO é um container com **2 crops** da textura partida — as metades
   separam com rotação oposta enquanto o conjunto encolhe. O resto reusa o que existia
   (`moon`, `derelict`, partículas).
3. **Créditos: mínimo e diegético.** A cena desemboca na tela de vitória atual, que ganha o
   rodapé `UM JOGO DE HENRIQUE CROSIO` **só** quando `victory && stage === 4`. Tela de
   créditos própria fica para o roadmap 5/9, se um dia existir.

## A INTERLUDE

### A Aurora não é um sprite — ela é o CHÃO

Uma nave capital que **cabe** na tela parece um brinquedo. A Aurora entra por BAIXO, em escala
×3.2 (= 384px = a largura exata da tela), e o **convés dela vira o horizonte**: as torres sobem
acima da linha, o casco desce para fora da tela. A nave arqueia e pousa numa SUPERFÍCIE — pousar
num convés é mirar num alvo, não acertar um buraco.

É o mesmo truque de escala da campanha inteira: o Leviatã cresce até virar o chão da Fase 3.

⚠️ **A linha do convés é MEDIDA, não chutada** (`DECK_ROW = 15` de 49 — onde a largura do casco
salta de 38px para 84px). Ancorada pelo centro, a linha caía 30px ABAIXO da tela e a nave pousava
no vazio. **Recalcular se a arte trocar.** Uma **aresta de luz** de 1px marca o convés — sem ela,
casco escuro contra espaço escuro viram uma massa só (é o `groundRim` do solo da Fase 1).

### O painel de escolha — um terminal de hangar

Layout do Henrique: **nome + ficha à esquerda, o MODELO grande num VISOR ÂMBAR à direita, os slots
embaixo.** O visor é a peça central — sem ele a nave era um ícone de 30px perdido numa linha, e
**a silhueta É a informação** (o nariz de lança, o delta largo anunciam como a nave atira). Âmbar
de propósito: é a cor de um CRT técnico, e não compete com o ciano do jogador nem com o magenta do
inimigo.

- **As barras da ficha são RETÂNGULOS, não texto.** A 1ª versão usava `█████░░` com glifos Unicode:
  a fonte monospace do jogo não os tem, e saíram **caixas vazias**.
- **A ficha sai da `WeaponDef`** — ela é a FONTE. Números escritos à mão fariam a UI mentir no dia
  em que alguém rebalanceasse uma arma, e mentir sobre a única coisa que o jogador tem para decidir
  é o pior bug possível num menu de escolha.
- **O preview usa escala INTEIRA** (×3). Fracionária caberia com folga — e borraria a grade de
  pixel, que é a única coisa que o visor existe para mostrar.

### A escolha de nave — a nave É a arma

**⚠️ RÓSTER v2 (2026-07-18):** a tabela abaixo é a do róster ATUAL — as 3 naves antigas
(Interceptor/Lança/Dispersor) viraram LEGADO (defs mantidos em `SHIPS`, fora dos rósters). A
única coisa que muda entre naves continua sendo a arma BASE (`src/ships.ts`): sem atributo de
casco, vida ou velocidade — num run'n'gun a arma é a personagem, e um eixo só já é uma escolha.

| Nave | Arma base | O trade-off |
|---|---|---|
| JATO DE ATAQUE (inicial) | `tracer` | traçante duplo: DPS 8 no casco, 4 no alvo pequeno |
| BOMBARDEIRA (verde) | `obus` | dano 5 lento — derrete o que não desvia, erra o que anda |
| CORSÁRIA (creme) | `agulha` | 6/s quase-instantânea — nunca chega tarde, rala no casco |
| FANTASMA (cinza) | `salva` | rajada 3×2 + pausa 0.8s — dano adiantado, a pausa expõe |
| PERFURADORA (branca) | `perfurante` | atravessa a fila inteira — fraca no um-a-um |
| BATERIA (canhoes, fase final) | `bateria` | 4 canos que abrem com a distância |
| ESPECTRO (alien2) | `lamina` | onda teal ALTA — perdoa a mira, DPS baixo |
| ARAUTO (alien) | `enxame` | teleguiado de curva lenta (inalterado) |

⚠️ **São SIDEGRADES, não upgrades.** Se uma nave for simplesmente melhor, a escolha vira a resposta
certa e o menu é inútil. O `range: 110` do Dispersor **não é sabor, é a trava de balanceamento**:
3 projéteis somados num chefão à distância dariam DPS de boss melter — foi o bug da shotgun, e a
correção foi a mesma (alcance curto).

⚠️ A arma da nave é a arma **BASE** (infinita e fraca). Volta-se para ela com
`WeaponSystem.equipBase()` — **nunca** `equip('pulse')`: devolver o jogador à Pulse apagaria a
escolha dele justamente quando ela mais importa. A escolha **viaja junto** na troca de fase
(`ship` no `scene.start`).

---

## Armadilhas já pagas (NÃO repita)

### Phaser

1. **`overlap(grupo, sprite)` INVERTE os argumentos do callback.** O Phaser roteia para
   spriteVsGroup e o primeiro parâmetro vira o SPRITE. Escrito ao contrário, `bulletHitBoss`
   recebia o boss e o devolvia ao pool de projéteis — o chefão sumia. **Sprite PRIMEIRO.**
2. **Nunca mova um corpo Arcade por TWEEN de posição.** O corpo sobrescreve a posição no mesmo
   frame. Mova por **velocidade**.
3. **`body.reset(x, y)`, nunca `updateFromGameObject()`** depois de trocar a origem. O segundo
   reposiciona o corpo mas não a posição-anterior, e o Arcade lê a diferença como *movimento* —
   era isso que fazia picos, torres e prédios **flutuarem**.
4. **`setTint`, NUNCA `setTintFill`** para flash de dano. `tintFill` pinta o sprite de branco
   sólido e apaga a arte — a torre virava um **quadrado branco**.
5. **Um emissor de partículas por objeto, criado no construtor.** `scene.add.particles()` a cada
   tiro vaza memória (já cometido duas vezes).
6. **`getChildren()` devolve o array VIVO.** O cargueiro ACRESCENTA ao grupo (cospe drones) e o
   culling REMOVE dele, os dois no meio do `for`. Percorrer o array vivo enquanto ele muda de
   tamanho **pula elementos**. Itere sobre um snapshot: `[...grupo.getChildren()]`.

### Campanha

7. **Nada que seja "da fase" pode ser `static`.** `StageDirector.bossTime` era um getter estático
   que lia `STAGE_1` direto. Com uma fase só, acertava por acidente; com duas, o treino da Fase 2
   saltaria para o relógio do chefão da **Fase 1**. Hoje é de instância.
8. **Placeholder gerado tem que passar pela guarda `!textures.exists(key)`.** `makeAsteroid()` era
   chamado incondicionalmente (quando ninguém usava o asteroide). Assim que a Fase 2 passou a usá-lo
   — e com arte do PixelLab a caminho — ele colidiria com o PNG carregado. Todo placeholder de algo
   que um dia terá arte entra no mapa `fallback`.

### Balanceamento e sondas

19. **⚠️ UMA SONDA QUE PASSA PODE ESTAR MEDINDO OUTRA COISA.** A 1ª sonda da mina sensora segurava
    o `D` até a nave BATER na mina, via a vida cair e cantava vitória: *"estilhaçou e acertou"*.
    Ela tinha provado que **bater numa mina dói** — o que nunca esteve em dúvida — e não tinha
    testado o leque, que era a coisa toda. O log denunciou: a vida caía no instante em que a mina
    ACORDAVA, **antes de existir um único estilhaço**.
    **Ao medir dano, elimine as OUTRAS fontes de dano** — hoje a sonda entra no raio e PARA fora do
    alcance do casco, e aborta o teste se encostar.

20. **Número de balanceamento é MEDIDO, não escolhido.** O `cool` da HMG (dissipação do calor)
    parecia razoável a 0.28/s. A sonda mostrou que, tamborilando o gatilho, o calor subia
    **+0.026 por ciclo**: a munição acabava antes de a arma travar, e **o nerf existia no papel e
    não existia em jogo**. O calor sobe por TIRO e cai por SEGUNDO — quem decide o resultado é a
    razão entre as duas taxas no ritmo real, e isso **não se enxerga lendo o código**.
    Mexeu na HMG? `node scripts/probe-hmg.mjs`.

21. **E o teste tem que rodar TEMPO SUFICIENTE.** A mesma sonda, com 12 ciclos, parava **um ciclo
    antes** do travamento e gritava "exploit aberto" com o exploit já fechado. Um teste que erra
    por chegar cedo demais é pior que teste nenhum: ele manda consertar o que não está quebrado.

22. **⚠️ UMA SONDA QUE NÃO ALCANÇA A CONDIÇÃO SEMPRE "CONFIRMA" O BUG.** O Henrique relatou que a
    barragem de flak nunca aparecia. A 1ª `probe-flak.mjs` batia no chefão por 3s fixos, parava em
    **68% de vida** e ia medir o flak numa luta que **nunca tinha entrado em fúria** — e o flak só
    existe abaixo de 50%. Ela reportou zero cápsulas e teria mandado caçar um bug inexistente.
    (A causa real era a mesma: ele ainda não tinha levado a luta até a fúria. **O flak funciona** —
    5 salvas, 15 cápsulas, 12 estouros, nenhuma absorvida.)
    **Toda sonda de estado condicional AFIRMA que chegou no estado, e ABORTA se não chegou.**
    `probe-flak.mjs` e `probe-mina.mjs` fazem isso hoje.

    **Consequência de design que ficou exposta:** o flak é conteúdo de **fim de luta**. Quem morre
    na 1ª metade **nunca vê um padrão inteiro da Capitânia**. Se um dia isso incomodar, o ajuste é
    subir o limiar da fúria (50% → ~60%) — **não** mexer no flak nem antecipá-lo para a fase
    inteira (dois padrões competindo desde o 1º segundo não é difícil, é ilegível).

### PixelLab

9. **⚠️ PARE DE PEDIR PERFIL LATERAL PARA NAVES — o jogo não usa, e nunca usou.**

   A `ship.png` do jogador foi gerada com `STRICT SIDE VIEW PROFILE` e **não é um perfil**: é uma
   nave **vista de cima**, rodada para o nariz apontar à direita (asas simétricas para cima e para
   baixo). O prompt nunca foi obedecido — e ninguém notou, porque a 30×16px ela **lê perfeitamente**
   num shmup horizontal. É a convenção do Vic Viper (Gradius).

   **O modelo obedece** nariz-à-direita, cor, motor aceso e silhueta. **Ele NÃO obedece o eixo da
   CÂMERA.** Provado em 3 lotes (~$0.36): o prompt minimalista deu 12/12 vista de cima; o prompt
   curto ancorado acertou nariz, cor e motor — e mesmo assim **rotacionou uma planta**.

   **Por que o prior vence:** (1) pixel art de nave vem de shmup VERTICAL (Raiden, 1942, Xevious) —
   top-down é o que "sprite de nave" *significa* para o modelo; (2) nave não tem "cima" canônico
   como pessoa ou casa; (3) **o perfil é DEGENERADO** — asas, barbatanas e motores duplos (as
   features que provam que aquilo é uma nave) somem de perfil, e o modelo volta para a vista onde o
   objeto é legível; (4) simetria bilateral é um atrator barato, perfil é assimétrico.

   **Adjetivo não vence prior.** Peça a planform (100% de acerto) e ancore só o que importa:
   nariz à direita, motor aceso à esquerda, silhueta legível.

10. **`style_images` é a alavanca mais forte — e por isso a mais perigosa.** Passar a `ship.png`
    como referência produz uma FAMÍLIA coerente (mesma linguagem, orientação e motor) — foi o que
    fez o roster de naves funcionar. Mas ela copia a referência **fielmente, inclusive os defeitos**:
    foi assim que pedi "perfil", passei uma referência top-down e recebi top-down.
    **Escolha a referência olhando-a AMPLIADA** (`node scripts/sheet.mjs`), nunca de memória.

11. **`create_ui_asset` PINTA TEXTO NA ARTE.** A 1ª tentativa devolveu um menu completo e bonito —
    com `VYPER-7 INTERCEPTOR` e botões `CONTROLS/SETTINGS/QUIT` **embutidos no PNG**. Isso não é UI:
    não muda, não acompanha o conteúdo, e briga com o texto desenhado por cima. A 2ª veio limpa mas
    com **dois slots pintados**, e nós temos **três** naves.
    **O que funciona:** pedir só a **MOLDURA OCA** (um `piece` único, miolo vazio) e desenhar o
    conteúdo em código. Peça no **tamanho exato da tela** (384×216) — assim é desenhada 1:1 e não
    precisa ser reescalada.

12. **NÃO gerar arte de jogo no Higgsfield.** Ele produz imagem com *estética* de pixel art, não
    pixel art de verdade: bordas suavizadas, milhares de cores, sem grade. O jogo roda a 384×216 com
    `pixelArt: true` — reduzir uma imagem grande mata a grade, e ela denuncia que veio de outro
    lugar. Higgsfield serve para o que está **fora** do canvas: capa, itch.io, trailer.

13. **Offsets de arte se MEDEM no PNG, nunca se chutam.** Vale para bocas de canhão (chefões) e para
    a linha do convés (Aurora). Chutar custou dois bugs: tiros nascendo no meio da torre, e a nave
    pousando no vazio 30px abaixo da tela.

14. **O gerador às vezes desenha DUAS artes empilhadas no MESMO quadro.** A Aurora veio com dois
    navios separados por 10 linhas vazias. `install-sprite.mjs --banda alta|baixa` corta na faixa
    vazia do **meio** — cuidado: a MAIOR faixa vazia é quase sempre a sobra do canvas embaixo, e
    cortar por ela decepa a nave. A faixa válida tem arte **dos dois lados**.

15. **Os PNGs vêm num canvas quadrado com transparência de sobra.** `mtn-far` era 128×128 mas a arte
    ocupava 128×**39**. Todo sprite ancorado passa por recorte.

16. **Colunas de borda 100% opacas** viram um **risco vertical** na tela. Cheque a coluna 0 e a W-1.
    **Voltam a cada instalação nova** — os quadros vêm do gerador, não do disco já corrigido.

17. **Às vezes o gerador DESENHA o xadrez de transparência dentro do PNG** (quadrados cinza opacos).

    → As lições 14–17 já estão TODAS resolvidas dentro de `scripts/install-sprite.mjs`.

18. **Animações do mesmo objeto precisam da MESMA caixa de recorte.** Recortar cada animação pela
    sua própria caixa faz o sprite **saltar** ao trocar de animação. `scripts/install-anim.mjs` usa
    a caixa união.

23. **A LIMPEZA VEM ANTES DA CAIXA UNIÃO.** Os quadros de animação saem do mesmo gerador que os
    estáticos e trazem as mesmas sujeiras (xadrez desenhado, bordas opacas) — mas só o
    `install-sprite.mjs` limpava. E aqui é **pior**: uma borda opaca está em TODOS os quadros,
    então ela entra na **caixa união** e infla o recorte do sprite **inteiro**, dando uma margem
    morta que nenhuma inspeção de um quadro só explica. Hoje o `install-anim.mjs` limpa **cada
    quadro antes** de medir a união. Na instalação desta sessão ele achou 20px de xadrez só na mina.

24. **A COR TEM DONO.** A 1ª mina sensora foi pedida com *"glowing cyan scanner eye"* e voltou
    linda — com um olho **CIANO**, que é a cor do **JOGADOR**. Um perigo pintado com a cor do
    aliado **mente sobre o que ele é**, e num shmup a cor é lida antes da forma. E **não dá para
    consertar com `setTint`**: o tint MULTIPLICA, então uma lente ciana tingida de magenta vira
    **preta**. Foi regerada. **Ao pedir um objeto com luz, DIGA A COR** — e confira contra a paleta
    (docs/ASSETS.md) antes de instalar.

25. **A folha de contato mentia sobre a silhueta.** O `sheet.mjs` dimensionava todas as células
    pela caixa do **primeiro** candidato, mas cada candidato volta com um tamanho próprio — os
    maiores **vazavam para a célula vizinha**. A folha existe para julgar a SILHUETA, e era
    justamente sobre ela que estava mentindo. Hoje a célula é a caixa do MAIOR, e cada candidato
    entra centrado.

26. **⚠️ A ANIMAÇÃO SOBRESCREVE A TEXTURA.** `setTexture()` num sprite que está tocando uma animação
    dura até o próximo quadro — o Phaser repõe o quadro da anim por cima, e a troca some. Foi assim
    que **as DUAS cutscenes mentiram durante meses**: o jogador escolhia a Lança (ou o Arauto), lia
    "ARMADA", e decolava no Interceptor. A escolha *funcionava* (a nave certa ia para a fase); só a
    **imagem** estava errada, e justamente no beat que existe para mostrar o que ele armou.
    **Pare a animação (`anims.stop()`) ANTES de trocar a textura.** É a mesma briga das variantes
    de arte (`src/art.ts`): animação e textura disputam o mesmo campo, e quem escreve por último
    ganha.

27. **A REFERÊNCIA VISUAL DO HENRIQUE ENTRA COMO `style_images` — e funciona melhor que o prompt.**
    A Doca Kepler-9 foi gerada a partir de uma **foto de referência dele** (um render 3D, nem pixel
    art era) e saiu muito melhor do que o prompt sozinho: o modelo copiou a **paleta e a luz** (a
    rocha escura, as lâmpadas laranja, as marcações vermelhas na pista) e desenhou pixel art de
    verdade em cima. E a referência pode ser **comprimida a sério** (JPEG, 160px de lado, 4KB) —
    ela transfere **estilo, não detalhe**. **Sempre que ele mandar uma referência, use-a.**

### Cutscene final

28. **`setCrop` MASCARA, mas NÃO reancora a origem.** Na PARTIÇÃO, os dois crops da textura
    `leviathanSplit` nasceram com a origem na borda do crop — e cada metade apareceu deslocada
    **±58px para fora** do lugar. A metade esquerda mostrava o pedaço certo **no lugar errado**.
    Correção: `setOrigin(0.5)` nas duas metades e posicionar pelo **centro do conjunto**, não
    pela borda do crop.
29. **O modo `nebulosa` do Parallax acende a banda `casco` com QUALQUER densidade < 1.** A
    cutscene final começou em modo `nebulosa` com densidade caindo — e o rodapé da tela
    ganhou o chão de casco da Fase 3 no meio do espaço. A cena roda em modo `espaco` com
    `setLeviathanVisible(false)` + `setMoonVisible(false)`, e desenha lua/leviatã próprios.
    Bônus da revisão visual: a lua **placeholder** (círculo gerado) fica feia acima de ~2.2
    de escala, e um sprite ADD cobrindo o disco inteiro **clareia** em vez de aquecer — o
    brilho quente (0xff8c1a) tem que ficar só no contorno/metade iluminada.

### Efeitos e explosões (passe visual 2026-07-20, parte 3)

30. **⚠️ OS EMISSORES DO Fx VIVEM NO DEPTH 50 — e as CUTSCENES desenham acima disso.** A
    doca (70), o entulho da Interlude4 (72) e o Leviatã morrendo (66) são todos mais altos:
    as explosões de partícula estouravam ATRÁS do objeto que deviam estar destruindo, e era
    metade do "visual fraco" dos set-pieces (a outra metade era não ter sheet). `fx.explode/
    explodeBig/implodeBig` ganharam o parâmetro `depth` — numa cena com cenário acima de 50,
    PASSAR SEMPRE. Sonda nenhuma pega: a explosão EXISTE, só está escondida. Olho, nos
    screenshots.
31. **Estela de meteoro em barra uniforme lê como LASER.** Um sprite único esticado
    (`spark` 22×3, alpha alto) virou um bastão laranja flutuando. Trilha boa AFUNILA: rastro
    longo fosco (alpha ~0.45, cor escura) + núcleo curto quente colado na rocha (alpha ~0.9).
    O mesmo vale para qualquer "trilha" feita de um sprite retangular.
32. **Protagonista de cutscene não divide depth com o primeiro plano do parallax.** A lua da
    Interlude4 nasceu em 58, ABAIXO do foreground do parallax (60) — e uma pedra à deriva
    cruzou o disco bem no quadro-final ("a nave contra a lua"). Quando um astro vira
    protagonista (escala 2.1, beats inteiros olhando para ele), ele sobe acima do 60.
33. **Sheet de canvas QUADRADO tem âncora DIFERENTE do sprite recortado da mesma arte.** O
    `leviathanDying` estático é 115×47 recortado: o centro do sprite É o centro do bicho. A
    `leviathan-dying-sheet` é 116×116 com o bicho centralizado SOBRANDO canvas: o centro
    visual dele no quadro é ~(57.5, 61.5) — medido pelo bbox do alfa, média de vários quadros
    (a criatura se move entre eles). Trocar um pelo outro sem compensar desloca o corpo ~9px.
    `Interlude4Scene.leviatanPos` faz a conta; medir de novo se a sheet trocar.
34. **HITSTOP: pause o MUNDO, nunca o RELÓGIO.** Quem congela o `time` congela junto o timer
    que descongela (a armadilha clássica). A técnica do jogo: `hitstopAte = time.now + ms` +
    `physics.world.pause()` + `tweens.pauseAll()` + `anims.pauseAll()`, e o UPDATE devolve no
    primeiro frame enquanto `time < hitstopAte` — o `time` do update não é pausado por nada
    disso, então ele mesmo destrava. Sem `delayedCall` no caminho do descongelar.

### Interface — menu, HUD e projéteis (passe visual 2026-07-20, parte 4)

35. **Halo de projétil por partícula: a calibragem se mede contra a RAJADA MAIS DENSA, não
    contra o tiro solto.** A 1 emissão/frame por projétil, as partículas formam uma cadeia
    contínua a cada `velocidade/60` px (~6px na HMG) — com alpha 0.4 e vida 50ms elas se
    sobrepõem em blend ADD e a rajada inteira lê como FEIXE/laser (a armadilha 31 de novo,
    agora em tiro). A calibragem que fecha: vida 40ms, escala 1.4, alpha 0.28 — e o A/B
    obrigatório é o screenshot da HMG em cadência cheia, não da Pulse (7 tiros/s perdoa
    qualquer exagero; 18/s não perdoa nada).
36. **Sonda não asserta alpha de objeto que PULSA.** Um tween yoyo faz o alpha oscilar —
    medir `=== 1` pega um instante aleatório do ciclo e falha à toa (o título do menu em
    0.88). Asserta o PISO do pulso (≥ 0.8), e se o pulso for por seno em `time.now`,
    ESPERA entre duas amostras (duas leituras coladas leem a mesma fase e o "pulsa"
    passa falso-negativo).

### Ambiente Windows desta máquina (pago em 2026-07-20)

37. **`pkill` NÃO EXISTE neste Git Bash — e o `ps` mostra o PID MSYS, não o WINPID.** O
    padrão antigo das sondas (`...; pkill -f "vite"`) falhava em silêncio e DEIXAVA O DEV
    SERVER VIVO. O que funciona: `ps -W` (a 4ª coluna é o WINPID) e
    `taskkill //PID <winpid> //T //F` (o `//T` derruba a árvore: npm → node vite → esbuild).
    Antes de matar, confirmar que o processo é SEU (`cat /proc/<pid_msys>/cmdline`): o
    Kimi Work sobe o PRÓPRIO `npm run dev` de preview neste workspace — matar o dele
    quebra o preview do Henrique. E dois detalhes de sempre: node/npm só entram com
    `export PATH="/c/Program Files/nodejs:$PATH"`; o `/tmp` do Git Bash NÃO é o `/tmp` do
    Python Windows (o managed python lê `/tmp` como `C:\tmp` — para trocar arquivo entre
    os dois, usar o workspace ou `%TEMP%`).
---

## Convenções do código

- **Variantes:** `spire`, `spire2`, `spire3` — `src/art.ts` (`pickVariant`) descobre e sorteia
  sozinho. Acrescentar variante = copiar PNG + registrar no `ART` do `BootScene`. **A animação só
  toca na variante BASE** (numa variante ela substituiria a textura e a variedade sumiria).
- **Animações:** cada quadro é um PNG solto (`boss-anim-0.png`, …). A contagem é **declarada** em
  `FRAMES`, no `BootScene` — ao instalar uma animação nova, **atualize o número ali**.
- **Arte entra asset por asset:** faltou o PNG → cai no placeholder desenhado em runtime. O jogo
  nunca quebra no meio da produção.
  ⚠️ **Todo placeholder passa pela guarda `!textures.exists(key)`** — `generateTexture` grava por
  CHAVE, então um placeholder gerado incondicionalmente **sobrescreve o PNG recém-carregado**. A
  arte entra no disco, o jogo a carrega, e a tela continua mostrando o desenho velho. Já quase
  custou a arte do Leviatã.
- **Texto:** tudo por `pixelText()` (`src/ui.ts`), com contorno preto. Contorno dá legibilidade
  sobre parallax — **mas não salva cor apagada** (use `metalLight`, não `metalMid`).
- **O painel de escolha de nave é UM SÓ** (`src/ui/ShipPanel.ts`), usado pelas duas cutscenes. Ele
  recebe QUAIS naves mostrar (`ROSTER_AURORA` = 3 · `ROSTER_DOCA` = 4). **Nunca duplique o
  painel:** duas fichas técnicas divergem no dia em que alguém rebalancear uma arma, e uma delas
  passa a mentir sobre a única informação que o jogador usa para decidir.
- **A ficha do painel sai da `WeaponDef`** — ela é a FONTE. Número escrito à mão na UI é um bug
  esperando a próxima mudança de balanceamento.

---

## Parallax

`nebula` (3% da velocidade) · `planet` (6%) · `mtnFar` (12%) · `mtnMid` (35%) · solo (100%) ·
**primeiro plano a 150%, NA FRENTE da nave** — é ele que mais vende profundidade.

- Montanhas são **sprites espalhados**, não TileSprite (tile mostra a emenda).
- **Gap MENOR que a largura**: a arte encosta na borda do canvas, então cada sprite termina numa
  parede vertical reta. Espaçados, esse corte fica exposto contra o céu. Sobrepostos, some.
- **Alpha 1 nas montanhas**; a profundidade vem do TINT. Com alpha < 1, duas sobrepostas somam o
  escuro e aparece uma banda vertical.
- Na superfície o primeiro plano usa **`spire`, não `mtnMid`**: em silhueta preta a montanha vira
  um retângulo chapado; o pico é o que ainda tem FORMA reduzido a uma cor só.
- No vácuo (`espaco`) o primeiro plano é **pedra à deriva** — um pico subindo do nada, no espaço,
  denunciaria que a camada é a mesma da Fase 1 com outra cor.
- Ao romper a atmosfera **só o terreno cai**. Nebulosa e planeta ficam — eles são o espaço.

### O fundo da Fase 2 tem que dizer CINTURÃO

Ele não dizia. A Fase 2 herdava o céu da Fase 1 **inteiro** (a mesma nebulosa, o mesmo planeta
anelado **intacto**) e só punha pedras na frente. O jogador saía da lua, atravessava uma cutscene,
e caía num lugar cujo horizonte era **idêntico** ao que ele acabara de deixar — o fundo **desmentia
a viagem**. (Queixa do Henrique, e ele estava certo.)

A correção não é "mais rochas":

- **`belt`** — uma **FAIXA** densa de escombros atravessando o céu. É assim que um cinturão se
  parece **visto de dentro**: uma banda, não pedras avulsas. A camada tem `faixa: [70, 150]` (ela
  se prende à altura do meio) e **NÃO gira** — uma faixa rodada em ângulo aleatório vira cascalho
  picado, e a banda, que é a coisa toda, some.
- **`planetBroken`** — o planeta **partido**, rachado até o núcleo. Ele responde **de onde veio**
  o cinturão: o mundo se quebrou, e a poeira dele é o cemitério em que você voa. O fundo passa a
  ter uma **causa**.
- **`leviathan`** leva **TINT escuro**. Sem ele, o placeholder (preenchido com `bgMid`, que é mais
  CLARO que o vazio do espaço) aparecia como uma **laje azul-clara de bordas retas** cortando o
  céu: um objeto "distante" desenhado mais claro que o fundo lê como uma **parede na frente**.
  Mesma perspectiva aérea das montanhas — **o que está longe é ESCURO**.

⚠️ **Sprite de parallax com BORDA RETA é veneno.** Dois dos quatro candidatos da faixa vieram com o
cascalho cortado num quadrado; numa camada de sprites espalhados, essa borda vira o **risco
vertical** contra o céu (a mesma armadilha das montanhas). Escolha os de **borda irregular**.

---

## Música

⚠️ **06/12: a trilha é a DELE, em `public/audio/trilha/` (ogg + m4a; a tabela em `src/som/trilha.ts`).** As duas faixas
de julho, `public/audio/stage1.mp3` (Neon Void) e `boss.mp3` (Void Walker), não tocavam mais desde 19/11 e foram
APAGADAS a pedido dele (as sondas de som `_medir-ambiente`/`_diagnostico-ambiente` medem agora contra a `trilha/f1`).
O texto abaixo é o de julho. `src/systems/Music.ts` faz
**transição cruzada**. A faixa da fase toca **desde o menu e atravessa a troca de cena sem
reiniciar**. A do chefão entra **antes** de ele aparecer — a música é o primeiro aviso.
Navegadores bloqueiam áudio até a primeira interação; o Phaser destrava sozinho.

---

## PixelLab

- **Neste repositório (V2) a integração é REST v2 pura** — `https://api.pixellab.ai/v2`, Bearer
  token em `.env.pixellab` (NA RAIZ do workspace, gitignored — `PIXELLAB_SECRET=...`). O spec
  OpenAPI baixado fica em `scripts/_openapi.json` (gitignored). A nota antiga de MCP
  (`~/.claude.json`) era do repositório legado.
- **Saldo: 1271 gerações + $0.398 de crédito** (2026-07-20, plano Tier 2 ativo). No plano,
  TUDO cobra em gerações, não em USD: objeto = 1, **animação v3 = 1**, key art pixflux = 1.
  `select-frames` e `states` não cobraram nada nas chamadas medidas. **Não economize em
  animação: economize em lote.**
- **Pipeline REST deste repo:**
  1. **Gerar objeto:** `node scripts/gerar.mjs "<desc>" <size> <view> [ref.png ...]` — imprime
     o OBJECT_ID e salva a resposta em `scripts/_gen-resp.json` (job não se perde em timeout).
     ⚠️ `style_images` é uma lista de OBJETOS `{type:'base64', base64:'data:...', format:'png'}`,
     e **não pode vir junto de `size`** (a maior ref define o tamanho de saída — lição 17).
  2. **Julgar AMPLIADO:** `node scripts/sheet.mjs <id> <saida.png> <índices...>` — a 32px a
     silhueta é um borrão.
  3. **Promover (review → completed):** REST
     `POST /v2/objects/{id}/select-frames` com `{"indices":[i],"common_tag":"nome"}` — devolve
     `created_object_ids` (objeto NOVO). **Objeto em `review` não anima** (armadilha antiga).
  4. **Sprite estático:** `node scripts/install-sprite.mjs <object-id> <frame|-> <nome> [--flip]`
     (recorte + xadrez + bordas; `-` lê `unknown.png` do objeto promovido).
  5. **Estado/variante de um objeto:** `POST /v2/objects/{id}/states`
     (`{"edit_description":"..."}`) — foi assim que nasceu o `leviathan-split` a partir do
     `leviathan-dying`, mesma paleta.
  6. **Animar (v3, 1 geração):** `POST /v2/objects/{id}/animations`
     (`{"mode":"v3","animation_description":"...","frame_count":N,"keep_first_frame":true}` —
     N par de 4 a 16; NUNCA passar `directions` em objeto de 1 direção, dá 400).
     Poll do `background_job_id` em `GET /v2/background-jobs/{id}` até `completed`.
  7. **Sheet da animação:** `node scripts/anim-sheet.mjs <object-id> <animation-id> <nome>` —
     baixa os quadros e monta `public/sprites/<nome>-sheet.png` SEM recorte por quadro (âncora
     estável = jitter zero) + `scripts/_anim-<nome>-review.png` ampliada para julgar.
  8. **Key art / imagem com fundo:** `POST /v2/create-image-pixflux` (síncrono, até 400×400 —
     384×216 é a resolução nativa do jogo). O modelo às vezes assina um canto (artefato
     "FPLk" na key art do menu — conferir os cantos e apagar com remendo de vizinhança).
- **A API cai de verdade às vezes:** em 2026-07-20 ficou ~4h respondendo 500 em TODOS os
  endpoints autenticados (sem-auth seguia 401). Diagnóstico: sem-auth 401 + com-auth 500 =
  problema DELES (ou chave rotacionada), não do client. Esperar e retentar antes de mexer
  em qualquer coisa.
- **Todo prompt e cada escolha estão em `assets/raw/prompts.json`** — leia as `_licao_*` antes
  de gerar qualquer coisa.
