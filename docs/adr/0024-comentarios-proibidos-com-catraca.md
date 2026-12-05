# Comentários são proibidos no código, com catraca por arquivo

Comentário no código envelhece sem aviso e serviu de desculpa para gambiarra que depois se espalhava. Por isso o código não tem comentários, e cada tipo de conhecimento tem casa própria:

- decisão de arquitetura ou produto → ADR em `docs/adr/`;
- regra de classificação → `docs/CLASSIFICATION_RULES.md` (fonte única);
- gambiarra → issue no GitHub;
- o que o código já diz → nenhum lugar.

`tools/no-comments.mjs` conta as linhas de comentário de cada arquivo rastreado (JS, HTML, CSS, SQL, shell, YAML, PowerShell, cmd) contra `tools/no-comments-baseline.json`. Arquivo acima do limite é comentário novo e falha; arquivo abaixo também falha até o limite ser abaixado com `--write`, para o progresso não voltar. O hook de pre-commit confere o conteúdo staged e o CI, o checkout.

## Considered Options

- **ESLint** (`no-warning-comments`, `no-inline-comments`): rejeitado. O repositório não usa ESLint, o CI não instala dependências e a regra não cobre HTML, CSS nem SQL.
- **Proibir tudo de uma vez**: rejeitado. Os arquivos com trabalho não commitado ficaram com os comentários sob a catraca, e uma decisão de domínio sem casa nas regras ficou comentada até ser decidida.

## Consequências

- Apagar comentários de arquivo do motor muda `engine_version` (ADR 0008).
- `--list` mostra os comentários restantes; `--strip <arquivos>` remove todos de um arquivo e recusa se o código mudaria.
