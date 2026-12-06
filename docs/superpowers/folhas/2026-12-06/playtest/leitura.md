# A leitura do playtest

## As sessões

- `14-13-00.jsonl` — commit 44fadd22
- `15-02-33.jsonl` — commit 44fadd22
- `15-02-38.jsonl` — commit 44fadd22
- `15-02-43.jsonl` — commit 44fadd22
- `15-02-56.jsonl` — commit 44fadd22

## As fases (cada tentativa, na ordem)

| # | Fase | Resultado | Tempo real (s) | Vidas perdidas | Golpes no casco | Estrelas pegas | Mão na entrada | Obs. |
|---|---|---|---|---|---|---|---|---|
| 1 | F1 | morreu | 59 | 3 | 0 | 1 | — |  |
| 2 | F1 | venceu | 123 | 2 | 0 | 2 | — |  |
| 3 | F2 | morreu | 53 | 3 | 0 | 1 | EFF_001, EFF_011 |  |
| 4 | F2 | morreu | 67 | 3 | 3 | 1 | EFF_004, DEF_001 | atalho de dev |
| 5 | F2 | morreu | 72 | 3 | 3 | 0 | EFF_001, DEF_001 | atalho de dev |
| 6 | F2 | morreu | 74 | 3 | 3 | 1 | EFF_001, DEF_001 | atalho de dev |
| 7 | F2 | morreu | 34 | 3 | 0 | 0 | EFF_011, WPN_001 | atalho de dev |
| 8 | F2 | morreu | 28 | 3 | 0 | 3 | EFF_001, WPN_001, WPN_002 | treino, atalho de dev |
| 9 | F2 | venceu | 24 | 1 | 0 | 3 | EFF_001, WPN_001, WPN_002 | treino, atalho de dev |
| 10 | F3 | morreu | 46 | 3 | 0 | 0 | WPN_001, EFF_004, WPN_002, EFF_001, EFF_002 | atalho de dev |
| 11 | F3 | morreu | 46 | 3 | 0 | 1 | WPN_001, EFF_004, WPN_002, EFF_001, EFF_002 | atalho de dev |
| 12 | F3 | venceu | 285 | 0 | 3 | 2 | WPN_001, EFF_004, WPN_002, EFF_001, EFF_002 | atalho de dev |
| 13 | F4 | morreu | 264 | 3 | 3 | 0 | WPN_001, EFF_004, WPN_002, EFF_001, EFF_002, WPN_007, DEF_001, WPN_004 | atalho de dev |
| 14 | F4 | morreu | 144 | 3 | 3 | 0 | WPN_004, WPN_001, WPN_002, WPN_004, EFF_001, EFF_002, WPN_008, DEF_001, DEF_002 | treino, atalho de dev |

## Os golpes por causa (por fase, todas as tentativas)

**F1**

| Causa | Golpes | Vidas | No chefão |
|---|---|---|---|
| inimigo:drone | 2 | 2 | 0 |
| inimigo:batedor | 1 | 1 | 0 |
| tiro:bolt2 | 1 | 1 | 0 |
| tiro:cometAnim0 | 1 | 1 | 1 |

**F2**

| Causa | Golpes | Vidas | No chefão |
|---|---|---|---|
| inimigo:drone | 7 | 5 | 0 |
| tiro:eliteTiroCristal | 3 | 1 | 0 |
| inimigo:sonda | 3 | 1 | 0 |
| tiro:tracer | 3 | 3 | 1 |
| cenario:asteroid | 2 | 1 | 0 |
| inimigo:kamikaze | 1 | 1 | 0 |
| tiro:bulletOrbAnim2 | 1 | 0 | 0 |
| cenario:mineravel | 1 | 1 | 0 |
| cenario:sensor | 1 | 1 | 0 |
| cenario:destroco | 1 | 1 | 0 |
| inimigo:droneMineracao | 1 | 0 | 0 |
| inimigo:cargueiro | 1 | 1 | 0 |
| tiro:eliteEstilhaco | 1 | 1 | 0 |
| tiro:bulletOrbAnim0 | 1 | 1 | 0 |
| tiro:estilhaco | 1 | 1 | 1 |

**F3**

| Causa | Golpes | Vidas | No chefão |
|---|---|---|---|
| morde | 3 | 0 | 3 |
| inimigo:kamikaze | 2 | 2 | 0 |
| tiro:bolt2 | 1 | 1 | 0 |
| tiro:bulletOrbAnim6 | 1 | 1 | 0 |
| inimigo:batedor | 1 | 1 | 0 |
| inimigo:drone | 1 | 1 | 0 |

**F4**

| Causa | Golpes | Vidas | No chefão |
|---|---|---|---|
| corpo | 4 | 2 | 3 |
| inimigo:kamikaze | 2 | 2 | 0 |
| tiro:globuloGuardiao | 2 | 0 | 2 |
| tiro:lava | 2 | 2 | 2 |
| cenario:mesa | 1 | 0 | 0 |
| tiro:lavaGuardiao | 1 | 0 | 1 |


## O dano por fonte e os abates (por fase, todas as tentativas)

**F1**

| Fonte | Dano | Parte |
|---|---|---|
| tiro | 165 | 47 % |
| tiro (chefão) | 113 | 32 % |
| explosão (chefão) | 57 | 16 % |
| bomba | 15 | 4 % |

Abates: drone 59 · batedor 16 · canhoneira 2

**F2**

| Fonte | Dano | Parte |
|---|---|---|
| tiro | 531 | 52 % |
| tiro (chefão) | 208 | 20 % |
| explosão (chefão) | 104 | 10 % |
| bomba | 80 | 8 % |
| explosão (explosivo) | 64 | 6 % |
| cortado pelo teto | 23 | 2 % |
| queima | 13 | 1 % |

Abates: drone 192 · kamikaze 43 · sonda 21 · droneMineracao 1

**F3**

| Fonte | Dano | Parte |
|---|---|---|
| tiro (chefão) | 1278 | 35 % |
| tiro | 900 | 25 % |
| explosão (chefão) | 503 | 14 % |
| cortado pelo teto | 353 | 10 % |
| explosão (explosivo) | 334 | 9 % |
| queima | 197 | 5 % |
| bomba (chefão) | 24 | 1 % |
| bomba | 12 | 0 % |

Abates: drone 348 · batedor 44 · kamikaze 37 · aguaViva 13 · sonda 12 · cacador 4 · cargueiro 3 · aranha 1 · canhoneira 1

**F4**

| Fonte | Dano | Parte |
|---|---|---|
| tiro (chefão) | 2093 | 57 % |
| cortado pelo teto | 750 | 20 % |
| explosão (chefão) | 419 | 11 % |
| tiro | 221 | 6 % |
| explosão (explosivo) | 80 | 2 % |
| bomba (chefão) | 72 | 2 % |
| queima | 46 | 1 % |
| explosão (combustao) | 21 | 1 % |

Abates: drone 67 · kamikaze 16 · pupa 11 · mosca 5 · batedor 5 · cargueiro 1 · canhoneira 1 · larva 1


## Os chefões (cada tentativa, por fase do chefão)

| Tent. | Fase | Chefão morreu | Fase do chefão | s | Acerto | Golpes | Vidas | Ameaças méd / pico | Respiro máx (s) |
|---|---|---|---|---|---|---|---|---|---|
| 2 | F1 | sim | torre1 | 11,4 | 98 % | 0 | 0 | 4,7 / 8 | 2,1 |
| 2 | F1 | sim | torre2 | 13,9 | 89 % | 1 | 1 | 5,2 / 10 | 2,4 |
| 8 | F2 | sim | capitania1 | 6,9 | 60 % | 0 | 0 | 4,9 / 9 | 2,6 |
| 8 | F2 | sim | capitania2 | 10,3 | 36 % | 2 | 2 | 13,3 / 19 | 1,2 |
| 9 | F2 | sim | capitania1 | 6,2 | 68 % | 0 | 0 | 4,2 / 9 | 2,6 |
| 9 | F2 | sim | capitania2 | 10,2 | 39 % | 0 | 0 | 13,6 / 23 | 1,3 |
| 12 | F3 | sim | serpenteA | 48,4 | 77 % | 0 | 0 | 1,5 / 28 | 18,8 |
| 12 | F3 | sim | serpenteB | 22,6 | 82 % | 0 | 0 | 4,0 / 21 | 9,3 |
| 12 | F3 | sim | serpenteC | 10,6 | 66 % | 0 | 0 | 1,8 / 7 | 4,2 |
| 12 | F3 | sim | enguia | 72,0 | 71 % | 3 | 0 | 0,0 / 0 | 72,0 |
| 13 | F4 | não | guardiao1 | 23,7 | 55 % | 1 | 0 | 2,1 / 15 | 4,3 |
| 13 | F4 | não | guardiao2 | 36,1 | 38 % | 0 | 0 | 5,0 / 30 | 4,8 |
| 13 | F4 | não | guardiao3 | 36,2 | 48 % | 0 | 0 | 5,8 / 32 | 4,9 |
| 13 | F4 | não | troca | 3,2 | 0 % | 0 | 0 | 0,0 / 0 | 3,2 |
| 13 | F4 | não | besta1 | 13,4 | 28 % | 1 | 1 | 1,6 / 15 | 7,3 |
| 14 | F4 | não | guardiao1 | 19,3 | 53 % | 1 | 0 | 2,4 / 15 | 4,9 |
| 14 | F4 | não | guardiao2 | 17,3 | 57 % | 0 | 0 | 4,7 / 34 | 4,1 |
| 14 | F4 | não | guardiao3 | 27,4 | 47 % | 1 | 0 | 5,4 / 31 | 5,2 |
| 14 | F4 | não | troca | 3,2 | 0 % | 0 | 0 | 1,3 / 5 | 3,2 |
| 14 | F4 | não | besta1 | 10,4 | 21 % | 0 | 0 | 2,0 / 15 | 5,0 |
| 14 | F4 | não | besta2 | 25,6 | 18 % | 1 | 0 | 11,3 / 52 | 13,0 |
| 14 | F4 | não | besta3 | 31,0 | 29 % | 3 | 3 | 3,7 / 22 | 24,8 |

## As mesas

| # | Mesa | Ofertas (cada rolagem) | Rerrolagens | Escolhida | Estrelas |
|---|---|---|---|---|---|
| 1 | SUPRIMENTO ENCONTRADO | DEF_005, EFF_001, WPN_010 | 0 | EFF_001 | 2 → 2 |
| 2 | CONQUISTA · A TORRE | DEF_005, EFF_011, DEF_003 | 0 | EFF_011 | 2 → 2 |
| 3 | SUPRIMENTO ENCONTRADO · 1/2 | DEF_005, WPN_007, EFF_004 | 0 | EFF_004 | 3 → 3 |
| 4 | CONQUISTA · A TORRE · 2/2 | DEF_005, WPN_007, DEF_001 | 0 | DEF_001 | 3 → 3 |
| 5 | SUPRIMENTO ENCONTRADO · 1/2 | WPN_004, DEF_005, EFF_001 | 0 | EFF_001 | 3 → 3 |
| 6 | CONQUISTA · A TORRE · 2/2 | DEF_003, WPN_004, DEF_001 | 0 | DEF_001 | 3 → 3 |
| 7 | SUPRIMENTO ENCONTRADO · 1/2 | EFF_011, DEF_003, WPN_010 | 0 | EFF_011 | 3 → 3 |
| 8 | CONQUISTA · A TORRE · 2/2 | EFF_012, DEF_001, WPN_001 | 0 | WPN_001 | 3 → 3 |
| 9 | SUPRIMENTO ENCONTRADO · 1/3 | DEF_003, EFF_001, WPN_004 | 0 | EFF_001 | 2 → 2 |
| 10 | CONQUISTA · A TORRE · 2/3 | WPN_001, EFF_003, WPN_004 | 0 | WPN_001 | 2 → 2 |
| 11 | SUPRIMENTO ENCONTRADO · 3/3 | WPN_007, EFF_003, WPN_002 | 0 | WPN_002 | 2 → 2 |
| 12 | RECONFIGURAÇÃO ALIEN · 1/5 | WPN_010, EFF_011, WPN_001 | 0 | WPN_001 | 5 → 5 |
| 13 | RECONFIGURAÇÃO ALIEN · 2/5 | DEF_003, WPN_004, EFF_004 | 0 | EFF_004 | 5 → 5 |
| 14 | RECONFIGURAÇÃO ALIEN · 3/5 | EFF_001, DEF_003, WPN_002 | 0 | WPN_002 | 5 → 5 |
| 15 | RECONFIGURAÇÃO ALIEN · 4/5 | WPN_004, EFF_001, DEF_003 | 0 | EFF_001 | 5 → 5 |
| 16 | RECONFIGURAÇÃO ALIEN · 5/5 | EFF_003, DEF_003, EFF_002 | 0 | EFF_002 | 5 → 5 |
| 17 | SUPRIMENTO ENCONTRADO | DEF_005, WPN_007, DEF_003 | 0 | WPN_007 | 5 → 5 |
| 18 | DESTROÇOS DA ARANHA | WPN_010, DEF_001, WPN_004 | 0 | DEF_001 | 6 → 6 |
| 19 | CONQUISTA · A SERPENTE | EFF_003, DEF_004, WPN_004 | 0 | WPN_004 | 7 → 7 |
| 20 | O NÚCLEO DO GUARDIÃO | EFF_006, EFF_011, DEF_002 | 0 | EFF_006 | 7 → 7 |
| 21 | SUPRIMENTO ENCONTRADO | DEF_003, WPN_004, DEF_002 | 0 | DEF_002 | 7 → 7 |
| 22 | SUPRIMENTO ENCONTRADO · 1/9 | DEF_003, WPN_004, DEF_005 | 0 | WPN_004 | 7 → 7 |
| 23 | CONQUISTA · A TORRE · 2/9 | EFF_001, WPN_001, MOV_003 | 0 | WPN_001 | 7 → 7 |
| 24 | SUPRIMENTO ENCONTRADO · 3/9 | WPN_002, EFF_011, EFF_001 | 0 | WPN_002 | 7 → 7 |
| 25 | CONQUISTA · A CAPITÂNIA · 4/9 | DEF_003, WPN_004, MOV_003 | 0 | WPN_004 | 7 → 7 |
| 26 | SUPRIMENTO ENCONTRADO · 5/9 | MOV_003, DEF_003, EFF_001 | 0 | EFF_001 | 7 → 7 |
| 27 | DESTROÇOS DA ARANHA · 6/9 | WPN_010, DEF_003, EFF_002 | 0 | EFF_002 | 7 → 7 |
| 28 | CONQUISTA · A SERPENTE · 7/9 | WPN_007, WPN_008, DEF_001 | 0 | WPN_008 | 7 → 7 |
| 29 | O NÚCLEO DO GUARDIÃO · 8/9 | EFF_003, MOV_003, EFF_004 → EFF_011, EFF_003, DEF_005 → MOV_003, DEF_003, DEF_001 | 2 | DEF_001 | 7 → 7 |
| 30 | SUPRIMENTO ENCONTRADO · 9/9 | DEF_004, EFF_011, DEF_002 | 0 | DEF_002 | 7 → 7 |

## As marcas (o que pode estar muito fora)

- [minha] F4: o ataque "slash" acertou em todas as 2 tentativas
- [minha] F1: 2 de 5 vida(s) perdida(s) por inimigo:drone
- [minha] F2: 5 de 19 vida(s) perdida(s) por inimigo:drone
- [minha] F3: 2 de 6 vida(s) perdida(s) por inimigo:kamikaze
- [minha] F4: 2 de 6 vida(s) perdida(s) por inimigo:kamikaze

> A leitura aponta; ele decide. A comparação com as medidas de 01/12 (a mão real) é feita à mão, com a fonte (spec §6).
