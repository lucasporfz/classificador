# Validação é "não piorar", comparada por assinatura de caso

O critério do `run-unified-checks` é: as mesmas falhas de antes e nenhuma nova. Comparar por alvo não basta, porque o alvo gabarito + invariantes já falha no baseline (`bakradrone 09:57:20`) e uma falha nova dentro dele ficaria invisível. Por isso `tools/known-failures.mjs` compara por **assinatura**: `FAIL <caso>` no gabarito e nos invariantes, `✖ <nome>` nos testes, e `<alvo> (falha sem caso identificado)` quando não há marca. Uma entrada de `tools/known-failures.json` casa por prefixo, para fixar só o começo estável da linha.
