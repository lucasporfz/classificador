# Ranking: a prévia é limitada no servidor

Antes de entrar no ranking, a prévia recebe só os números do resumo (nada é gravado) e devolve **somente** a melhor métrica da sessão (posição e tier) e contagens. Tier geral, rank por métrica, faixa dos outros e "faltam X para passar" só existem depois do envio. O corte é feito no servidor para que o inspetor do navegador não mostre o que está travado.

## Consequências

- A comparação da prévia é mesma vocação + mesma hunt, todas as sessões; a melhor métrica é a de menor top% entre as que têm 3+ jogadores. Sem grupo comparável, só as contagens.
- A prévia recebe a chave do jogador para não contar a pessoa duas vezes, e devolve `entries` para o "/ N" da tela bater com o ranking completo.
