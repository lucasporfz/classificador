# A tabela de rotação não pode mudar de layout por troca de modo

Trocar Hits ↔ Turno ou ligar o switch de charm não pode mover nada de posição. Por isso:

- as larguras são travadas por um `colgroup` emitido em `app.js` (a troca muda o sufixo do cabeçalho de dano, "/ hit" ↔ "/ turno", e refluiria a tabela inteira);
- a coluna de nome é a única automática, absorve a sobra e tem piso de largura: nome incomum quebra em duas linhas em vez de virar reticências, e quando nem o piso cabe quem rola é o container;
- o rótulo do cabeçalho numérico pode quebrar, com o slot da % ancorado embaixo, no eixo dos números do corpo; as colunas são dimensionadas pelo conteúdo, não pelo rótulo;
- o percentual e o "+N" do charm têm slot de largura fixa, emitido sempre (vazio quando não há valor, inclusive no `<th>`): sem isso o número termina num ponto diferente por linha ("0,3%" a "100,0%") e o span que aparece empurra a coluna;
- a nota do switch é emitida sempre, vazia quando desligado.

Coberto por `tests/ui-session-summary.test.mjs`.
