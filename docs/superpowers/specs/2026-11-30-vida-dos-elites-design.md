# A VIDA DOS ELITES (30/11)

> O caminho A, a segunda parte (decisão dele, 30/11: *"Depois faça a vida dos elites, outros chefoes na sequencia"*). A
> queixa: *"com a carta mediana, os elites são dizimados, então até podem receber vida a mais"*. O critério (aprovado no
> desenho do caminho A): **cada elite vive pelo menos um ciclo do próprio comportamento** — o mesmo princípio do chefão
> (o jogador vê o que o elite faz), em escala pequena. As leis de sempre seguem: o elite pressiona sem punir
> (memória `elites-pressionam-sem-punir`).

## 1. A medida (30/11, `scripts/_elites/_ttk.mjs`)

O sandbox com UM elite, na fase dele; a nave sempre na altura dele e sempre atirando; a sequência dos estados
(`getData('elite').fase`) e o tempo do primeiro golpe que tirou vida até a morte.

**A mão:** a mediana de dev (Duplo, Cadência ×2, Casco, Incendiário, Bomba Extra, Explosivo) é uma mão de FIM DE F4 — na
F2 ninguém tem 7 cartas. A vida se mede contra a **mão real da fase** (conta minha, a partir das medianas da simulação
do draft de 29/11, ×1,3 · ×2,6 · ×3,9 · ×5,1 da arma nos chefões): F2 = Duplo + Explosivo (2 cartas); F3 = Duplo,
Duplo II, Cadência, Explosivo, Casco (5); F4 = Duplo, Duplo II, Cadência ×2, Explosivo, Incendiário, Casco, Bomba Extra
(8).

| Elite (fase, vida) | A mediana de dev | A mão real da fase | O ciclo dele (`numerosElites.ts`) |
|---|---|---|---|
| Drone de mineração (F2, 10) | morre 0,67 s depois do 1º golpe, no começo do ataque | 1,15 s: morre 0,5 s dentro do ataque, **sem atirar** | alerta 0,65 → ataque → a 1ª rajada aos 0,7 s, 3 tiros a 0,3 s (~2 s) |
| Sentinela (F2, 18 + escudo 8) | 0,87 s: **ainda rolando** | 3,85 s: abriu e atirou, morre no começo da **sobrecarga** | rolando → abrir 0,5 → fogo 2,5 → sobrecarga 1,6 (a varredura, o tempo vulnerável que ele pediu em 05/10) → fechar 0,5 |
| Lula (F3, 10) | 0,53 s: morre na mira, **sem a rajada** | 1,67 s: surge, mira, trava, a rajada, morre sumindo (0,2 s de folga) | surge 0,3 → mira 0,6 → trava 0,3 → rajada 0,25 → some 0,4; ×3 |
| Larva (F4, 12) | 1,43 s: na 1ª postura (as pupas saíram) | 1,92 s: uma parada inteira, morre na 2ª postura | sai 0,4 → põe 0,9 → tranco 0,35; ×3 paradas |
| Tubo (F4, 10) | — (preso à parede, a sonda não o acerta) | — | incha 0,6 → pulsa 0,35, ×2 — soltou os dois pulsos |

## 2. O que entra (conta minha, sobre a medida)

A vida que leva a mão real da fase até o FIM do ciclo, com folga (o ritmo medido × o tempo que falta):

| Elite | Antes | Agora | Por quê |
|---|---|---|---|
| Drone de mineração | 10 | **20** | a 1ª rajada sai (~2 s de ataque; o ritmo medido ~9/s) |
| Sentinela | 18 | **32** | a sobrecarga (1,6 s, a varredura) acontece; o escudo (8) fica |
| Lula | 10 | **14** | a 1ª aparição inteira com folga (com 10, 0,2 s) |
| Larva | 12 | **16** | a 1ª parada inteira com folga |
| Tubo | 10 | 10 | já mostra os dois pulsos (é cenário, preso à parede) |

O que o elite solta (as pupas, as moscas) e o asteroide minerável não mudam.

## 3. Os testes

`scripts/_elites/_ttk.mjs` de novo, com a mão real de cada fase: cada elite chega ao fim do ciclo (o drone atira, a
sentinela entra na sobrecarga e sai dela, a lula termina a 1ª aparição, a larva termina a 1ª parada); o
`test-elites-regras` e o typecheck.

## 4. O que foi feito (30/11; aprovado jogando — a letra C — e commitado em `5ee7d0e4`)

As vidas da §2 em `src/data/numerosElites.ts` (com a nota de cada uma). Medido de novo (`_ttk.mjs`, a mão real da fase):

| Elite | Antes | Agora | O que ele faz antes de morrer, agora |
|---|---|---|---|
| Drone de mineração (F2) | 1,15 s, sem atirar | 2,18 s | acorda, ataca e solta a rajada INTEIRA (3 tiros) |
| Sentinela (F2) | 3,85 s, morre ao entrar na sobrecarga | 5,48 s | rola, abre, atira, a sobrecarga inteira; morre fechando |
| Lula (F3) | 1,67 s, morre sumindo | 3,57 s | a 1ª aparição inteira, esconde, ressurge e morre na 2ª mira |
| Larva (F4) | 1,92 s, a 1ª parada | 2,47 s | duas paradas com as pupas |

Com a mediana de dev (uma mão de fim de F4, que não existe na F2 nem na F3) eles ainda morrem antes: a sentinela no fogo,
a lula na mira, o drone no começo do ataque — esperado. `test-elites-regras` verde.
⏳ Ele jogar: a sentinela de t64 da F2 ainda viva quando chega a sequência de nuvens de t76 (já anotado em 28/11) fica mais
provável com 32 de vida — olhar.
