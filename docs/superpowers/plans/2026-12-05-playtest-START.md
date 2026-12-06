# START — o playtest humano de todas as fases (a partir de 05/12)

> A frase de arranque: **"Leia o 🧭 do `docs/HANDOFF.md`, o `docs/CONTEXTO-REBALANCEAMENTO.md` (as leis de trabalho, §1)
> e este START. Em 05/12 o rebalanceamento fechou com a etapa 5 e foi juntado ao `main`. Agora: o playtest humano de
> todas as fases."**

## Onde estamos (05/12)

- **O git:** `main` = `feat/cartas-preview` = `984bd247` (o commit deste START), empurrados (`origin` = AlienWorld-Remastered-**V2**; o
  `legacy` nunca). O merge `060bf980` juntou 332 commits (28/09–05/12): as cartas e linhagens, os elites, o polimento
  (blocos A–J, S, M), o som, o rebalanceamento (etapas 0–5), o som vivo, as cutscenes vivas e a passada da etapa 5.
  Nada sem commit, além das folhas (ficam no disco dele), do `mesa-24-cartas.png` solto na raiz e de um `__pycache__`.
- **A ordem dele (27/11):** *o commit do rebalanceamento → a calibragem do visual → o playtest de todas as fases → o
  placar → o deploy*. ✅ o commit (o merge); ✅ a calibragem, absorvida em 01/12; ⏭️ **o playtest**; depois o placar e o
  deploy (abaixo).
- **O caminho que se joga** (do menu, sem atalho): a F1 e a Torre → a subida travada atrás de um corte preto → a
  cutscene da Aurora (mesa) → a F2 e a Capitânia → a cutscene da doca → a F3, a aranha na arena do golfinho, a
  Serpente → a Enguia pela fumaça → a seta no buraco (a fase só termina quando a nave desce) → o hangar do Leviatã →
  a F4, o Guardião → a Besta pelo apagão → a cutscene final → o menu do amanhecer. As mesas de cartas da campanha: a
  tabela do CONTEXTO §2½.

## O que está decidido por ele e não se reabre sem ele pedir

- **05/12:** o hitstop de 150 ms na morte do chefão fica (*"Deixe como está"*); os véus pretos ficam lisos (*"Deixe como
  está, não incomoda"*); a vida dos chefões *"Está resolvido"* — as decisões de 01/12 sobre a medida do robô com a mão
  real: a Serpente + enguia como foi medida (*"a serpente pode ser como foi medida agora"*), o Guardião no teto ×4 e a
  Besta no ×5 (*"Guardiao e besta sao os ultimos, a luta precisa durar mais, independente de build"*).
- **As naves alienígenas que passam atirando SAÍRAM** (*"tudo isso pode ser deixado de lado"*). Os desenhos estão em
  `assets/raw/rasantes`, as tomadas em `assets/raw/sons/passada`, as ferramentas em `scripts/_rasantes`, o código no
  `plans/2026-12-04-passada.patch` — só registro.
- **Tudo o que a etapa 5 aprovou** (START `plans/2026-12-04-etapa5-passada-START.md`, spec
  `specs/2026-12-04-passada-etapa5-design.md` §10–11): as trocas de chefão mascaradas, o tiro que para na borda, o ímã
  com o coice, os enxames rápidos, o volume, a subida travada da F1, o laser que cruza a crista, o termômetro lento, as
  orbes atraídas, o último suspiro da Enguia, a seta no buraco.
- O resto: as specs de cada tema (o CONTEXTO §3 diz onde está cada coisa).

## ⏭️ A primeira coisa da sessão: perguntar, uma de cada vez (não supor)

O playtest nunca foi definido além do nome. A HANDOFF (§ "O que mora em cada etapa", 4) só diz que ele vem depois de a
arte parar de mudar e do balanceamento — *"o playtest de balanço é este"*. Antes de qualquer proposta:

1. **Quem joga:** ele sozinho, ou outras pessoas também (amigos, jogadores de fora)? Se outras pessoas: como elas
   recebem o jogo (a 5173 dele? um build?) e o que ele quer saber delas.
2. **O que registrar:** as palavras dele, letra por letra (como na etapa 5), e/ou números do `?registro` — a
   ferramenta de medição de 26/11 (a folha-base `folhas/2026-11-26/medicao/`; conferir no código o que ela grava hoje).
3. **O formato:** a campanha inteira de uma vez, ou fase a fase; com qual nave e qual condução; quantas partidas.
4. **O que vale ajustar dentro do playtest:** ajustes em rodadas como na etapa 5, ou só anotar e decidir no fim.

As respostas dele entram neste START, numa seção própria, antes de qualquer plano.

## As respostas dele (05/12, letra por letra)

1. **Quem joga:** *"O playtest só eu pela 5173"*.
2. **O que registrar:** *"b, minhas palavras e os números do registro"* (a opção b: as palavras dele, letra por letra, e
   os números do `?registro` nas lutas de chefão). O que o `?registro` grava hoje (código, `src/dev/registro/`): só as
   lutas de chefão (do fim da entrada à morte), por fase do chefão — o tempo, o dano, os tiros e acertos, cada golpe na
   nave (causa, ataque, quem, posição, se o Casco absorveu), as ameaças a cada 100 ms; a mão lida no início da cena. Fica
   só em `window.__registro.resumo()`, sem arquivo, e recomeça a cada início da cena do jogo (fase nova ou retry) — falta
   decidir como guardar cada luta antes de ela se perder (vai para o plano, depois das quatro respostas).
3. **O formato:** *"campanha inteira eu posso demorar muito para passar, mas acho mais real, diegética, humana, uma
   partida"* — a campanha inteira do menu, sem atalho; a condução DIEGÉTICA; a linhagem humana na Doca; uma partida.
4. **O que vale ajustar (e o que o playtest é):** *"O playtest vai consistir em coletar os dados que eu jogar no 5173,
   pode ser a campanha, fase por fase, boss por boss. Importante é cobrir o máximo de informação possível, depois quero
   a leitura dos dados, só para verificar se algo está muito fora. Eu já joguei diversas vezes hoje, ontem e outros
   dias, tudo foi sendo ajustado com base na gameplay, então, vamos deixar o playtest simples e rápido."* — nada se
   ajusta durante; o registro cobre o que ele jogar (a campanha, uma fase, um chefão — alarga a resposta 3); no fim, a
   leitura dos dados para achar o que está MUITO fora.
5. **Como coletar:** três formas propostas (A: o servidor do Vite grava no disco sozinho; B: guardar no navegador e
   baixar com uma tecla; C: ler ao vivo pelo Chrome). Ele: *"sim, aprovo a A, pode seguir"*. A spec:
   `specs/2026-12-05-playtest-registro-design.md`. E perguntou: *"mas o playtest vai servir efetivamente para o que?"*
6. **A seguir:** *"pode seguir para o plano, anote que precisamos decidir sobre possiveis checkpoints."* O plano:
   `plans/2026-12-05-playtest-registro.md` (5 tasks).

## ⏳ A decidir com ele: os checkpoints

Ele, 05/12: *"anote que precisamos decidir sobre possiveis checkpoints."* Ainda não conversado — perguntar o que ele
quer antes de propor. O fato de hoje (código, `GameScene.gameOver`): a nave perdida abre a janela TENTAR DE NOVO ·
CONFIGURAÇÕES · SAIR, e o retry é **da FASE inteira**, com a mesma nave e a pontuação de ENTRADA dela (GDD §8). Ligado à
resposta 3 dele (*"campanha inteira eu posso demorar muito para passar"*).

## Como jogar o playtest e ler os dados (05/12, spec `specs/2026-12-05-playtest-registro-design.md`)

1. `npm run dev` e abrir **`http://localhost:5173/?registro`** — nada muda na tela. Jogar o que quiser: a campanha do
   menu, uma fase, um chefão (os atalhos de dev também gravam, marcados como atalho).
2. Cada acontecimento vai na hora para `docs/superpowers/folhas/<data>/playtest/<hh-mm-ss>.jsonl` (um arquivo por
   carregamento da página): o início e o fim de cada fase, cada golpe, cada mesa, cada luta de chefão (as que falham
   também). Se o navegador fechar, o que já aconteceu está no disco.
3. No fim: `node scripts/_playtest/ler.mjs docs/superpowers/folhas/<data>/playtest` → `leitura.md` na mesma pasta (as
   tabelas e as marcas). A comparação com as medidas de 01/12 eu faço à mão, com a fonte.
- Os robôs não gravam (só com `?registro=playtest`, o teste em jogo, que apaga o que grava). As cópias da 5174 não têm
  o gravador (as linhas ficam em `window.__playtest`).
- O commit de cada sessão vem do git; num servidor sem `git` no PATH, vem do `.git` (e as `mudancas` ficam `null`).
- Testes: `test-playtest-linhas` (`--experimental-transform-types`), `test-playtest-gravador`, `test-playtest-leitura`,
  e em jogo `test-playtest-jogo`.

## O método que funcionou na etapa 5 (repetir)

1. As palavras dele numa seção deste START, sem resumir nem corrigir; o desenho dele vence a frase.
2. Ler o histórico do tema antes de propor (o CONTEXTO §1; as memórias; a spec do tema; o código de hoje). Todo número
   com a fonte: medido, código, decisão dele, ou meu.
3. Protótipo numa **cópia na 5174** enquanto ele joga a 5173 — nunca editar o `src` nem o `.html` do projeto com ele
   jogando (o Vite recarrega). A cópia: `git archive HEAD src index.html tsconfig.json vite.config.ts package.json` numa
   pasta + junções de `public` e `node_modules` para o projeto; `npx vite --port 5174`.
4. Mostrar gravado do jogo, com som, antes e agora (a folha em `docs/superpowers/folhas/<data>/`; filmar com
   `scripts/_transicao/_filmar-roteiro.mjs`). Ele avalia vendo o jogo.
5. **Item aprovado vai para o projeto NA HORA** (e avisar que foi), sem esperar fechar a rodada.
6. No projeto: os testes do tema e o build (`npm run build`); `node --experimental-transform-types` nos testes puros
   que importam `.ts` (o cabeçalho de cada teste diz como rodar).
7. Commit e push só quando ele pedir; autoria SÓ dele, sem Co-Authored-By; nunca `git add docs/` (adicionar arquivo a
   arquivo; as folhas ficam no disco dele).

## As ferramentas

- **O jogo:** `npm run dev` (5173). Teclas de dev 1–8 (7 = a próxima fase do chefão, 8 = a mão), `?fase=<nome>&mao=<mão>`
  (ex.: `?fase=serpenteA&mao=forte`, `?fase=aranha&mao=real`), `?sandbox` (as cartas), `?registro` (a medição); no
  menu de dev, `I` `O` `P` `F` abrem as cutscenes.
- **Os testes no jogo** (com o servidor no ar): `test-passada-jogo.mjs` (`--so tiro|ima|investida|serpente|guardiao|urro|subida|rombo`),
  `test-som-chefes-jogo`, `test-som-nucleo-jogo`, `test-som-trilha-jogo`, `test-som-cutscenes-jogo`,
  `test-cenas-vivas-jogo`, `test-dev-fases-jogo`, `test-guardiao-serpente-jogo`, `test-mundo-jogo`; os puros:
  `test-passada.mjs`, `test-enxame.mjs`, `test-serpente-hab.mjs`, `test-enguia-porte.mjs`. A lista do rebalanceamento: o
  CONTEXTO §4.

## Dívidas pequenas (nenhuma bloqueia o playtest)

- `test-controle-jogo` (as linhas RESTORE/ARCADE) e `test-guardiao-lava-jogo` (*"nave PARADA em (60, 60): a lava a
  acerta"*) falham desde antes da etapa 5 (iguais em `d28c494a`; a da lava já no `0664781c`).
- As sondas `probe-elites` e `probe-stage3`, quebradas desde 30/11 (iguais no código de antes).
- O `mesa-24-cartas.png` (01/12) solto na raiz, fora do git — perguntar a ele o que é.

## Depois do playtest

- **O placar online (Supabase):** 🔒 falta a URL do projeto e a chave pública (anon) — são dele. A tabela `scores`
  (name, score, handling, stage, ship, victory, created_at) + RLS (insert anônimo, select público); submit por fetch REST
  na `GameOverScene`, sem SDK; a tela de ranking. O CORS precisa do domínio final (configurar depois do 1º deploy).
- **O deploy (build estático):** o destino em aberto (a HANDOFF cita Vercel num ponto e itch.io noutro — decidir com
  ele). Antes: medir o fps numa GPU integrada fraca (o halo da Atmosfera lê 49 amostras por pixel em todo quadro). Na
  página do jogo: a linha de crédito da NASA / University of Iowa (CC BY 4.0) com o link, como no `public/CREDITS.txt`.
