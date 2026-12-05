# Relatório de sem classificação separa exclusão de corpus de escopo de investigação

`tools/report-unified-unclassified.mjs` lê as exclusões em dois níveis que não se misturam.

**Exclusão de corpus** (`CORPUS_EXCLUSIONS`, em `tools/unified-corpus.mjs`): o par ou a sessão não é classificado por ferramenta nenhuma. É o catálogo canônico, citado pelas regras e pelo hash de identidade do dump. O relatório o consome em vez de manter cópia própria: a cópia divergiu, deixou `drome` inteiro entrar no relatório e sair do dump, e inflou o total em 25 turnos que eram duplicata de `bakra`.

**Escopo de investigação** (no próprio relatório): a sessão é classificada, mas os `unresolved` dela não contam como pendência acionável. Não vai para `CORPUS_EXCLUSIONS` porque isso apagaria a sessão do dump aceito e perderia classificações válidas.

## Consequências

- `--post-cutoff-only` (decisão do usuário, 12/Jul/2026) derruba todo o pré-corte de 16/Jun/2026, que tinha uma mecânica de bônus de leech que não existe mais no jogo.
- A sessão de `mazzerinbarrage` salva em 28/Jun/2026 23:02:16 tem mais de um setup de leech (troca de arma no meio da caçada, conferida pelo usuário em 12/Jul/2026). O motor infere um setup por sessão (C-006), então ela é pulada sempre, e o total de sessões puladas sai no cabeçalho.
- Turno sem classificação por causa de leech no regime pré-corte só é **contado** numa coluna, nunca excluído. O filtro que o excluía por padrão escondia metade do resíduo e foi revogado em 11/Ago/2026; a família fechou por S-014f.
