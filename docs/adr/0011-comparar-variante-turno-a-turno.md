# Comparar variantes turno a turno e setup por valor

"0 perdidos" sozinho não prova nada: um turno pode trocar de partição sem sair de `resolved`, e a sessão pode mudar de setup sem mudar nenhum turno. `tools/compare-variant.mjs` compara duas medições de `tools/audit-tolerance-residuals.mjs` turno a turno (perdido, ganho, trocado por partição/rótulo/só omega, novo) e setup pelos campos que decidem, e aborta (saída 2) se um lado tem par que o outro não tem, salvo `--allow-partial`.
