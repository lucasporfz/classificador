# O cache do corpus guarda motivo e evidência, e a rodada fria lê o mesmo resumo da quente

`UnifiedCorpus.classify` (`tools/unified-corpus.mjs`) guarda no cache em disco um resumo do resultado
(`compactUnifiedValidationResult`). Até 08/Dez/2026 o resumo descartava o motivo de cada componente
(`reason`) e a evidência de cada golpe (`evidence`), e a rodada fria guardava na memória o resultado
completo. Resultado: a mesma conferência do gabarito via esses campos na primeira rodada depois de uma
mudança no motor e não via da segunda rodada em diante. Por isso o canal de um corte e o estado por
golpe só podiam ser afirmados em testes à parte (#58).

Decisão do mantenedor (08/Dez/2026): o resumo guarda os dois campos, e com cache em disco ligado a rodada
fria devolve o mesmo resumo que a quente lê. Quem precisa do resultado completo (setups da sessão,
diagnóstico) classifica sem cache em disco.

## Consequências

- Medido nas 164 sessões do corpus, serializado como o cache guarda: resultado completo 907 MB, resumo
  anterior 281 MB, motivo +0,9 MB, evidência +213 MB (+76%). O cache em disco cresce nessa proporção
  por versão do motor.
- Pico de memória do gabarito + invariantes com cache frio, num processo só: 14,1 GB antes, 9,0 GB
  depois, porque a rodada fria deixou de reter o resultado completo de cada sessão. Mesmas falhas nos
  dois (gabarito 531/532, invariantes 1); dump completo idêntico.
- O gabarito e os invariantes podem afirmar `reason` do componente e `evidence` do golpe, e a resposta
  é a mesma com cache frio ou quente.
- Campos fora do resumo (setups como bestiário, BM, crítico) continuam ausentes do cache: com cache em
  disco eles dão `null` na rodada fria também, em vez de só na quente.
