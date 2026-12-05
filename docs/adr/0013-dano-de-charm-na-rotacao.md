# Dano de charm na rotação: opcional, desligado por padrão e reversível

`js/session-summary.js` é camada de exibição: lê o resultado do motor e não toma decisão de classificação. A única escrita é o fold-in opcional do dano de charm nas linhas da rotação, feito antes de `app.js` montar tabelas e gráficos (assim donut, composição, rotação e séries saem coerentes) e reversível a partir de um snapshot: com o switch desligado, `res.rows` volta byte a byte ao que o adaptador entregou. Desligado é o padrão porque a tabela de rotação é a mesma que valida o motor, e o número padrão tem de ser o do motor.

Só o dano **efetivo** recebe o charm: o dano base não muda (charm não passa por reversão, não crita nem sofre pierce) e os hits médios não mudam (um proc não é um hit a mais). A série por turno recebe o charm rateado pelo perfil de dano da linha.

## Consequências

- Atribuição pelo formato do log: um proc vem de **um** hit, e o servidor grava a linha do charm imediatamente **antes** da linha do hit que o disparou (mesmo mob, mesmo segundo). Quando o proc mata o alvo, quem nomeia o componente é o hit virtual de dano zero criado por charm-kill (S-014e). Medido: `tom` 92/92 e `uhax 2` 420/420 procs atribuídos.
- Proc sem hit correspondente aparece como "charm sem hit correspondente" em vez de sumir da soma.
- O nome do charm fica dentro do parêntese, mas nem sempre no começo (`(active prey bonus, overflux charm, increased damage by Expose Weakness)`): o parser ancora no separador anterior. Low Blow e Savage Blow não têm linha própria; saem das flags do hit.
