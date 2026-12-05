# A versão do motor é o hash do conteúdo

A constante `VERSION` de `js/unified-formulas.js` vai para o ranking (`engine_version`). Escrita à mão, ela ficou parada de julho a novembro de 2026 enquanto o motor mudava. Agora ela é derivada por `tools/engine-version.mjs`: hash de `ENGINE_FILES` + `js/unified-main.js`, ignorando BOM, CRLF/LF e a própria linha da constante. O hook e o CI conferem; `--write` (ou `--write --staged` num commit parcial) atualiza.

## Consequências

- Qualquer mudança de bytes nesses arquivos muda a versão, inclusive uma que não muda comportamento (como apagar comentários).
