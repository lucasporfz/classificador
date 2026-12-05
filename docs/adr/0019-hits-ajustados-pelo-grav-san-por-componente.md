# Hits ajustados pelo grav san usam o peso de cada componente

`ajustado_c = hits méd_c × (1 + bônus × share_c)`, com `share_c` = hits do componente sob tapete ÷ hits totais do mesmo componente. É derivação pura sobre saídas que o motor já publica: não relê hits, não reclassifica e não modifica `res.rows`. Componente que nunca caiu sob tapete tem share 0 e repete o hits méd.

## Considered Options

- **Uptime global da sessão**, igual em toda linha: rejeitado. Em `barrage`, a Divine Grenade tem 7 de 9 turnos sob tapete (77,8%, 5,1× o uptime global de 15,2%) e recebia o **menor** ganho da tabela (+1,8%); com o share recebe o maior (+9,2%). Os ganhos das quatro linhas ficavam entre +1,8% e +2,4% enquanto a exposição real ia de 9,3% a 77,8%.

## Consequências

- O uptime global continua exibido como métrica da sessão (é a média dos uptimes por componente ponderada por turnos), mas não entra na coluna. Turnos, hits méd e bônus ficam na tela, então a coluna é reconstruível.
- Protótipo: `prototypes/grav-san-share-hits.prototype.html`.
