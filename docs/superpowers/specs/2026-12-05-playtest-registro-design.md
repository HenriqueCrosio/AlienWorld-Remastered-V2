# O PLAYTEST — o registro que grava sozinho o que ele joga na 5173

> 05/12. START: `plans/2026-12-05-playtest-START.md` (as quatro respostas dele, letra por letra). Parte do registro de
> 26/11 (`specs/2026-11-26-medicao-das-lutas-design.md` §3) e o estende para a fase inteira, as mesas e o disco.

## 1. Por quê (as palavras dele)

*"O playtest vai consistir em coletar os dados que eu jogar no 5173, pode ser a campanha, fase por fase, boss por boss.
Importante é cobrir o máximo de informação possível, depois quero a leitura dos dados, só para verificar se algo está
muito fora. [...] vamos deixar o playtest simples e rápido."* Só ele joga, na 5173; registrar as palavras dele e os
números do registro; nada se ajusta durante.

## 2. O que já existe (o código de 05/12)

- `?registro` (só em dev, `src/dev/registro/ligar.ts`) monta, a cada início da cena `Game`, um `RegistroLuta` e — fora
  do sandbox — um `Medidas` (`src/systems/Medidas.ts`). Os dois só contam; nenhum muda o jogo (as chamadas da cena são
  `medidas?.…` e `registro?.golpe`).
- O `RegistroLuta` cobre só a luta de chefão (do fim da entrada à morte): por fase do chefão, o tempo, o dano, os
  tiros e acertos, cada golpe (causa, ataque, quem, posição, absorvido), as ameaças a cada 100 ms. Golpes fora da luta
  são ignorados (`golpe` sai se não há trecho aberto).
- O `Medidas` conta a fase inteira: o dano efetivo por fonte, os abates por tipo, os golpes, o casco, as vidas, as bombas.
- **Nada sai da memória do navegador.** A *"tecla que baixa o JSON"* da spec de 26/11 (§3) nunca foi feita. A cada
  novo início da cena (fase nova, retry) o registro anterior se perde.
- Ninguém registra: o tempo da fase, os golpes fora do chefão com a causa, as mesas (ofertas, rerrolagens, escolha),
  as estrelas, a pontuação, a saída da fase (vitória, morte, desistência).

## 3. A escolha dele

Três formas propostas (A: o servidor do Vite grava no disco; B: guardar no navegador e baixar com uma tecla; C: ler ao
vivo pelo Chrome). Ele: *"sim, aprovo a A, pode seguir"*.

## 4. O que se grava

Um arquivo JSONL por carregamento da página (uma linha = um acontecimento, gravada na hora), em
`docs/superpowers/folhas/<data>/playtest/<hh-mm-ss>.jsonl`. Toda linha leva `tipo`, um número de ordem (`n`, 0, 1,
2… — os envios podem chegar fora de ordem; a leitura ordena por ele e um buraco mostra uma linha perdida), a hora real
(`em`, ISO) e o relógio da cena quando houver (`t`, ms). Os tipos:

| `tipo` | Quando | O que leva |
|---|---|---|
| `sessao` | a 1ª linha (o jogo a manda, o servidor junta o git) | a URL, se é teste (`teste`: um robô), o commit de `HEAD` e se o `src` tem mudanças sem commit |
| `fase_inicio` | o `create` da cena `Game` | a fase, o treino (`practice`), a condução, a nave, a mão, as vidas, as bombas, as estrelas, a pontuação de entrada, se entrou por atalho de dev (`devFase`, `devMao`, `devSalto`) |
| `golpe` | cada golpe que passa no `damageShip`, na fase OU no chefão | a fase, se é luta de chefão (e o ataque), a causa, quem, a posição, se o casco absorveu, as vidas depois |
| `mesa` | cada mesa de cartas que fecha (nas fases e nas cutscenes) | onde (a cena que a abriu, o título da mesa), as ofertas de cada rolagem, as rerrolagens, a escolhida, as estrelas antes e depois, a mão depois |
| `chefe` | a luta termina — o chefão morre OU a cena sai antes (morte, retry, menu) | o `resumo()` do `RegistroLuta` (as fases do chefão e o total) e a lista de golpes; `terminou` diz se o chefão morreu |
| `fase_fim` | a cena `Game` sai | o resultado (`venceu`, `morreu`, `saiu`), o tempo da fase, o `Medidas.resumo()` (dano por fonte, abates, recebidos), as vidas, as bombas, as estrelas, a pontuação |

O que NÃO se grava: as amostras cruas de 100 ms (o `resumo()` já as resume em média, pico e respiro), vídeo, foto.

## 5. Como chega ao disco

- **Um plugin do Vite só para o servidor de dev** (`apply: 'serve'`, no `vite.config.ts`): recebe `POST /__playtest`
  com uma linha JSON e a acrescenta ao arquivo da sessão (a sessão é um id que o cliente gera ao carregar a página). Na
  1ª linha de cada sessão, escreve a linha `sessao` (o commit lido do git).
- **O Vite não olha a pasta `playtest/`** (`server.watch.ignored`): gravar nela não recarrega o jogo.
- **O cliente** (`src/dev/registro/`, carregado só com `?registro`, como hoje): cada acontecimento vira um `fetch`
  com `keepalive` (a linha `fase_fim` sai mesmo com a aba fechando). Se o envio falhar, um aviso no console uma vez e a
  linha fica em `window.__playtest` (nada some em silêncio, nada trava o jogo).
- **Os robôs não gravam** (`navigator.webdriver`, como no draft de dev): as lutas deles ficam fora da pasta dele. Só o
  teste em jogo grava, pedindo (`?registro=playtest`), marca a sessão como `teste` e apaga o arquivo no fim.
- **As cópias da 5174** (`git archive HEAD src index.html …`, sem `scripts/`) sobem sem o plugin: o `vite.config.ts` só
  o carrega se o arquivo existir; lá as linhas ficam em `window.__playtest`.
- Nada na tela do jogo. Nada no build do jogador: `src/dev/` não entra no `dist/`, e o plugin só existe no `serve`.

## 6. A leitura (no fim)

Um script (`scripts/_playtest/ler.mjs <arquivo ou pasta>`) que lê os JSONL e escreve uma folha curta
(`folhas/<data>/playtest/leitura.md`):

- **Por fase:** cada tentativa (resultado, tempo, vidas perdidas), os golpes por causa e por quem, o dano por fonte (a
  parte de cada carta), os abates.
- **Por chefão:** cada tentativa, por fase do chefão: o tempo, o acerto, os golpes por ataque, as ameaças (média e
  pico), o respiro máximo.
- **As mesas:** o que saiu, o que ele escolheu, as rerrolagens.
- **As marcas** (o que pode estar "muito fora"), cada uma com a fonte:
  - da spec de 26/11 §6 (aprovada por ele): uma fase do chefão **sem respiro** (o maior intervalo sem ameaça nova
    < 1 s); uma fase do chefão que **passa em menos de 2 s**;
  - adaptadas por mim (marcadas como minhas): um ataque que acerta em **toda** tentativa da luta; um lugar da fase
    onde caem as **vidas** (a causa e o trecho que mais tiram);
- **A comparação** com as medidas que ainda valem (as da mão real de 01/12) não é do script: eu a faço à mão na
  leitura, com a fonte de cada número. A folha-base dos robôs de 26/11 é de antes das vidas de 30/11: entra marcada
  como velha, nunca como régua.

A leitura aponta; ele decide. Nenhum alvo novo é inventado.

## 7. Fora do escopo

Robôs novos; vídeo; mudar o jogo durante o playtest; o placar (etapa 5) — os dados do playtest são de dev e ficam no
disco dele, nunca vão ao Supabase.

## 8. Os testes

- **Puro:** a leitura sobre um JSONL de exemplo (as tabelas e as marcas certas).
- **Em jogo** (com o servidor no ar): com `?registro`, entrar numa fase curta por atalho, tomar um golpe, abrir e fechar
  uma mesa, sair; conferir no arquivo as linhas `sessao`, `fase_inicio`, `golpe`, `mesa`, `fase_fim` (e `chefe` numa
  luta curta), na ordem.
- **Os testes de hoje do registro** seguem passando: `test-registro-contas.mjs`, `test-registro-jogo.mjs`.
- **O build:** `npm run build` e conferir que o `dist/` não tem `__playtest` nem o registro.

## 9. Registro

- **05/12, a spec.** As quatro respostas dele (START); a forma A aprovada (*"sim, aprovo a A, pode seguir"*).
- **05/12, feito** (plano `plans/2026-12-05-playtest-registro.md`, ele: *"Vamos de 1, Nesta sessão"*; sem commit). Três
  achados no caminho: (1) o servidor da 5173 aberto por uma sessão anterior (01/12) não acha o `git` no PATH — a linha
  `sessao` saía com `commit: null`; agora o commit vem do `.git` quando o `git` falha (`commitPeloDisco`), e as
  `mudancas` ficam `null`; (2) o Node guarda o plugin em cache pela URL — o `vite.config.ts` o carrega com a hora do
  arquivo na URL, senão um servidor reiniciado seguiria com o gravador velho; (3) no teste em jogo, `boss.damage()`
  sozinho não mata (quem roda a morte é a cena: `if (damage) killBoss()`, como no `bulletHitBoss`). E uma conferência:
  com robô, a mesa do meio abre na hora no treino e pausa a fase (CONTEXTO §2½) — uma sonda parada nela não vê luta.
