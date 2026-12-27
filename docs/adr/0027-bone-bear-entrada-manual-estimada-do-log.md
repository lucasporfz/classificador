# bone bear: entrada manual estimada do log

O bone bear é invocado pelo haunted hunter e não existe no bestiary do tibia-json nem na Cyclopedia. A entrada da tabela pós-cutoff é manual, como a do bloodjaw (ADR 0002): death 124%, mitigação 3,92 e classe Undead, estimados do log `zunino turnos errados` (22/Dez/2026). Decisão do usuário na mesma data.

A estimativa usa golpes de death no urso que dividem a magia com golpes em pelo menos dois outros mobs, que fixam o dano original. De 327 golpes, fecham:

| Hipótese | Golpes |
|---|---|
| **124%, 3,92, com o bônus Undead de 2,5%** | **293** |
| 124%, 3,90, com o bônus Undead | 246 |
| melhor sem o bônus Undead | 190 |

Os que não fecham incluem golpes cortados pela morte do urso (D-011e). A mesma varredura com o urso fora da tabela dava o mesmo primeiro lugar: 135 de 152, contra 108 do segundo.

## Considered Options

- **Só marcar a morte, sem números** (como a parasite): rejeitado. Sobravam 186 turnos sem classificação, contra 7.
- **Entrada só com death e mitigação:** rejeitado. Golpe de outro elemento ficaria sem original possível e o turno seria recusado.

## Consequências

- Gelo passou a 121% em 27/Dez/2026, medido em três envios de druid (`457885a3`, `59c09c32`, `76b51966`): 21 casts de gelo que acertam o urso e outra criatura fecham todos em 121%, com até 1 ponto de dano de diferença, e em nenhum outro valor de 80% a 140%.
- Os outros elementos, fora death e gelo, ficam em 100% e a armadura em 0. São palpites: um log com bone bear e outro elemento pede nova estimativa.
- A entrada não tem `hitpoints`, então o urso não serve de testemunha de charm.
- A medida depende do death pierce de 4% e do bônus Undead dessa sessão: sem um deles, o par resistência/mitigação seria outro.
