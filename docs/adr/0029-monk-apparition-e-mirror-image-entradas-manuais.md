# monk's apparition e mirror image: valores manuais

O tibia-json dá 110% de fogo ao monk's apparition, e o jogo usa 111%. A mirror image não está no bestiary do tibia-json. A tabela a partir de 16/Jun/2026 leva os dois valores à mão, como o bloodjaw (ADR 0002) e o bone bear (ADR 0027). Decisão do usuário em 26/Dez/2026, que confirmou os 111%.

## Medida

Log `italian turnos errados` (25/Dez/2026). O enflame no monk's apparition dá 1320 (11 vezes) e 1399 (3 vezes, com omega de 6%):

| Fogo | Normal | Com omega |
|---|---|---|
| 110% | 1308 | 1386 |
| **111%** | **1320** | **1399** |
| 112% | 1331 | 1411 |

A mirror image toma o mesmo que sorcerer's e druid's apparition no mesmo golpe: 2210 nos três às 19:11:35. A entrada copia a do sorcerer's apparition.

## Considered Options

- **Mitigação de 4% no monk's apparition, com fogo em 110%:** rejeitado. Fecha o charm, mas o mesmo Death Echo dá 959 no monk's e no knight's apparition, e a mitigação do knight, 4,87%, sai do divine wrath nele.
- **Mirror image só com death e mitigação:** rejeitado, pelo mesmo motivo do bone bear.

## Consequências

- Regravar a tabela pelo tibia-json apaga os dois valores: eles precisam ser postos de volta.
- Na mirror image só death e mitigação têm log que confira. Um log com outro elemento nela pede nova medida.
- A entrada da mirror image não tem `hitpoints`, então ela não serve de testemunha de charm.
