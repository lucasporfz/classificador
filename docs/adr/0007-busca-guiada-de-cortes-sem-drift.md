# A busca guiada de cortes é só desempenho e nunca decide sozinha

Validar toda posição de corte custa C(n−1, k−1) candidatos por shape (666 para k=3 num turno RP-pack de 38 hits). Para turnos com 6+ hits, o motor propõe primeiro só os cortes perto de uma ruptura em sinais baratos (magnitude no mesmo mob, estado de crítico, razão de leech, timing de ação concreta, vizinhança de overkill), com folga ±1, antes do `validateCandidate` caro.

A garantia é zero drift: se **nenhum** shape produzir candidato válido com os cortes guiados, o turno inteiro é refeito com a enumeração completa e o `rejected` de um turno `unresolved` sai idêntico (conteúdo e ordem) ao do caminho sem otimização. Uma segunda rede refaz o turno quando o melhor candidato guiado carrega contradição de leech ou capped-low (fronteira visível só pela cardinalidade, ex.: `barrage` S0 19:03:02). `valCache` reaproveita as validações da passada guiada.

## Considered Options

- **Rede de segurança por shape**: rejeitada. Shape sem partição válida é o caso comum e legítimo; reenumerar cada um pagaria guiada + completa quase sempre e inverteria o ganho.

## Consequências

- Poda só entra se for comportamentalmente neutra: cortes que o validador rejeitaria de qualquer forma (granada sem cast, fora de [cast+2, cast+4] ou da forma temporal de M-024), com o mesmo `chooseActionForComponent`. Podas mais agressivas já deram drift.
- Em turno resolvido, `rejected` pode ficar menor; `best`/`second` não dependem da ordem porque `compareValidated` tem desempate total (shapeKey/cutKey).
