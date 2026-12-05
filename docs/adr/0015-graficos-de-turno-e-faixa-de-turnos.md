# Gráficos de turno e faixa de turnos

**Hover pela coluna.** Os gráficos de turno usam `interaction` em modo `index` com `intersect: false`: o hover casa pelo turno, com o mouse em qualquer altura, e um crosshair vertical mostra qual turno está sendo lido. O clique abre o mesmo turno que o tooltip mostra. O tooltip é HTML externo, porque o nativo do canvas em modo `index` lista todas as séries, grande e fora de ordem. Histogramas continuam em `nearest`/intersect.

**Faixa de turnos é visão, não classificação.** A janela da faixa governa o eixo X dos quatro gráficos; arrastar não reclassifica nada. Classificar a faixa é ação separada, com botão: recorta o log pelos timestamps e roda o motor de novo, que então infere o setup só daquele trecho.

## Consequências

- O recorte preserva sempre as linhas sem `HH:MM:SS` (o cabeçalho `Channel ... saved ...` dá a data da sessão e, com ela, o regime da tabela de mobs).
- O local chat recebe folga para trás (o cast do primeiro turno pode estar segundos antes; a granada explode em [cast+2, cast+4]); o server log não, porque a folga criaria turnos fora da faixa.
- O turno 1 da faixa cai na mesma coluna de pixels do turno 1 dos gráficos lendo o `chartArea` de um gráfico vivo, não repetindo medidas que sairiam de sincronia. Os labels são strings de propósito: com labels numéricos o CategoryScale procuraria o valor e a faixa sairia deslocada de um.
- Cortar mora nas bordas da janela (lâmina de altura cheia); mover é o corpo da janela.
