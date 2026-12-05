---
name: delete-comment
description: Varre os comentários que sobraram no código, classifica cada um e apaga, levando decisão para ADR e gambiarra para issue, sob a catraca de tools/no-comments.mjs.
disable-model-invocation: true
---

# Apagar comentários

O código não guarda comentário (ADR 0024). Cada comentário que sobrou sai por um de quatro caminhos, e a catraca (`tools/no-comments-baseline.json`) trava o progresso.

## 1. Escopo

`node tools/no-comments.mjs --list [arquivos]` mostra cada bloco que sobrou: `arquivo:linhas`, o texto e a primeira linha de código depois dele. Arquivo com trabalho não commitado (`git status --porcelain`) fica para depois, salvo pedido do usuário: o `--strip` levaria junto os comentários do trabalho em andamento.

Pronto quando: a lista de arquivos-alvo está fechada.

## 2. Classificar

Cada bloco recebe exatamente uma categoria, com uma linha no ledger `reports/comment-purge-ledger.md` (`| arquivo | linhas | categoria | nota |`):

- **Tautologia**: repete o que o código mostra (rótulo de seção, uso da CLI, o próprio passo) → apaga.
- **Obsoleto**: fala de código, arquivo, comportamento ou change que já não existe → apaga.
- **Desculpa**: sustenta uma gambiarra (TEMP, atalho que pula checagem, campo mantido por compatibilidade, limiar ajustado a um caso, sentinela, "deveria") → apaga e vira issue.
- **Decisão**: registra uma escolha não óbvia →
  - de código, arquitetura ou produto: ADR em `docs/adr/` (formato em `.agents/skills/domain-modeling/ADR-FORMAT.md`); tema que já tem ADR ganha o acréscimo no ADR existente;
  - regra de classificação com ID presente em `docs/CLASSIFICATION_RULES.md` (confira o ID no índice): apaga, as regras são a fonte única;
  - regra de classificação ausente das regras: o comentário fica e entra na lista de perguntas ao usuário, porque CLAUDE.md veta arquivo paralelo de regras e regra inventada.

Pronto quando: todo bloco do passo 1 tem linha no ledger.

## 3. Remover

`node tools/no-comments.mjs --strip <arquivos>` tira todos os comentários de cada arquivo e recusa quando o código mudaria. Recoloque à mão os comentários que ficam.

Pronto quando: o `--strip` listou cada arquivo-alvo.

## 4. Provar que o código não mudou

- `node .claude/skills/delete-comment/scripts/verify-strip.mjs <pasta-do-acorn> <arquivos>` compara com o HEAD a AST de cada JS e de cada `<script>` de HTML e acusa comentário sobrando (os mantidos no passo 2 aparecem aí de propósito). O acorn fica fora do repo: `npm i --prefix <pasta temporária> acorn`. CSS, SQL e shell saem listados para leitura do `git diff`, onde só linha de comentário e linha em branco somem.
- Arquivo do motor (`ENGINE_FILES` ou `js/unified-main.js`) mudou: `node tools/engine-version.mjs --write`, depois `node tools/run-unified-checks.mjs` em segundo plano, com `js/` intocado durante a rodada.
- `npm run check`, `npm test`, `npm run bench` e `npm run snapshot`.

Pronto quando: o verificador só acusa os comentários mantidos e nenhuma checagem tem falha nova.

## 5. Registrar

- Escreva os ADRs do passo 2.
- Uma issue por desculpa: `gh issue create --label needs-triage`, citando o comentário removido (sha do HEAD e linhas) e a direção do conserto. Com token do `gh` inválido, o usuário roda `gh auth login -h github.com` no terminal do VS Code; até lá os rascunhos ficam em `reports/`.
- Abaixe a catraca: `node tools/no-comments.mjs --write`.

Pronto quando: nenhum arquivo-alvo aparece no relatório de `node tools/no-comments.mjs` e cada desculpa tem issue ou rascunho.

## 6. Relatar

Linhas removidas por categoria, ADRs criados ou estendidos, issues, comentários mantidos com a pergunta de cada um, e o que resta na catraca.
