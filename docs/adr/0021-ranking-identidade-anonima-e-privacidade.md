# Ranking: identidade anônima e privacidade

O ranking funciona sem login. O cliente gera um segredo local e o banco guarda só o hash; a identidade é **por personagem** (segredo + nome do personagem), não por navegador, porque sessões de personagens diferentes enviadas do mesmo navegador contavam como um jogador só e o grupo nunca chegava a 3. `owner_id` fica reservado para um login com Discord.

O nome do personagem só aparece com opt-in, escolhido **por sessão** (antes era por personagem, e enviar uma sessão nova mudava a escolha das antigas); sessões antigas herdaram a escolha vigente, então nada virou público sem querer.

## Consequências

- RLS sem nenhuma política: nada é acessível direto pela API pública. A escrita é só pela função de envio; a leitura, só por funções `security definer` que devolvem números.
- O par de logs tem `log_hash` único; reenviar o mesmo log devolve a sessão já guardada, e a consulta só confirma o hash que a pessoa já tem.
- O log cru vai para um bucket privado (`ranking-raw-logs`), comprimido (`.gz`, até 8 MB): anônimo só insere, sem ler, sobrescrever ou apagar; só o service role lê, para reprocessar o topo.
- Risco aceito no beta, sem senha e com link só para pessoas de confiança: qualquer um com o link pode enviar, e arquivo órfão se apaga pelo painel.
