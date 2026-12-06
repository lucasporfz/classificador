# O motor é um conjunto de scripts clássicos em camadas, numa ordem única de carga

Os arquivos do motor são IIFEs sobre `globalThis`, sem `import`/`export`, carregados por `<script src>` em `index.html`, por `importScripts` no Worker e por `vm` nas ferramentas e testes Node — sempre na mesma ordem: `ENGINE_FILES` (`tools/unified-corpus.mjs`) e, por último, `js/unified-main.js`. Assim o mesmo código roda no navegador (inclusive em `file:`), no Worker e no Node sem build.

As camadas, na ordem de carga:

- `unified-parsing.js`: server log + local chat → hits, casts e turnos de 2 s. Mecânica e determinística; não infere setup nem valida.
- `unified-setup-inference.js`: valores da sessão inteira a partir de turnos-ouro (leech, minor charms, BM/pierce).
- `unified-validation.js`: confere bloco e candidato contra a evidência (reversão exata, cardinalidade de leech, homogeneidade de crítico). Consome o setup; não infere.
- `unified-turn-resolution.js`: gera partições candidatas, valida e escolhe o vencedor ou marca `unresolved`/`partial-edge`; `aggregateRows` monta as linhas.
- `unified-classification-engine.js`: orquestra; o bootstrap de crítico por componente e o grav san moram aqui.
- `unified-main.js`: adapta o resultado ao formato que a UI consome.

## Consequências

- Mudar a ordem de carga quebra o motor sem erro de sintaxe; `tools/unified-corpus.mjs` é a fonte da ordem.
- Nenhuma camada lê `root.UnifiedValidation` de uma camada carregada antes dela. Os helpers puros que fórmulas e parsing usam (`isBeamAction`, `elementalBlockTolerance`, `componentCritState`) moram em `unified-formulas.js`. A inferência de setup recebe os validadores por injeção: `unified-validation.js`, ao carregar, chama `UnifiedSetupInference.bindValidation(API)`.
