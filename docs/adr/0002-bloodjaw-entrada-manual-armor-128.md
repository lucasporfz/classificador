# bloodjaw: entrada manual com armor 128

O bloodjaw não está no bestiary do tibia-json, então a entrada da tabela pós-cutoff é manual: armor 128 e mitigation 5,60, tirados de varredura que minimiza turnos sem classificação, não de fonte externa.

A varredura de 20/Set/2026 (`tools/sweep-bloodjaw-armor.mjs`, 34 sessões com hit em bloodjaw, 15 fixtures, 7.533 turnos) dá: armor 100 → 236 turnos sem classificação, 112 → 54, **128 → 23**, 145 → 48. 128 é mínimo estrito; quem discrimina é `15 sept` (AA físico, plateau [124, 130]), não `mazzerinbarrage` (plateau [112, 145]).

## Considered Options

- **Armor 100 do tibiatools** (`creatures.json`): rejeitado. Lá a entrada também é manual (sem bestiaryClass, charmPoints 0), ou seja, palpite, e com 100 o intervalo físico do bloodjaw fica disjunto dos blockmates por ~7–12 de original.

## Consequências

- O sorteio de armor é `[floor(a/2), floor(a/2)·2−1]`: 2k e 2k+1 são indistinguíveis, então a medida fixa `floor(armor/2) = 64`, não o 128 exato.
- O pierce físico de arma (M-040) e o omega entraram depois da calibração de julho e não moveram a resposta: o valor não compensa modelo faltando. A entrada segue sob suspeita de calibração (CLAUDE.md); nova peça de modelo físico pede nova varredura.
