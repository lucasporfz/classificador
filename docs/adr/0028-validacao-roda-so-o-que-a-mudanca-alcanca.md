# Validação roda só o que a mudança alcança

A validação completa levava cerca de 48 minutos e rodou três vezes em 25/Dez/2026 para um único turno de knight. Decisão do usuário na mesma data: uma mudança desse tamanho não pode passar de 10 minutos do começo ao fim.

`tools/run-unified-checks.mjs` sem modo passou a trabalhar por item: cada sessão de `logs/`, cada envio de `logs-ranking/` e cada arquivo de teste. Ao rodar, o item grava em `reports/validation/` quais funções do motor usou para montar o setup e quais usou para resolver turnos, além dos textos e arquivos que leu. Na mudança seguinte, o motor guardado e o atual são comparados função por função:

| O item | O que acontece |
|---|---|
| não usou nenhuma função alterada | o resultado anterior vale |
| usou só no setup | o setup é montado nos dois motores; igual, o resultado anterior vale; diferente, roda |
| usou ao resolver turnos | roda |
| falhou da última vez, abre outro programa ou o navegador, ou teve log, teste ou ferramenta alterados | roda |

Constante alterada alcança as funções que a usam. Mob alterado alcança os logs que citam o mob. Mudança em `classifyUnified`, em `classifyUnifiedParsed` ou na ligação entre arquivos roda tudo. A cobertura não encolhe (D-017a): todo item termina com resultado provado para o motor atual, e as invariantes varrem o corpus inteiro.

## Medida

Mudança do Combat Mastery (`188e922`) sobre o motor anterior (`c89860a`), nos logs reais:

| | Itens rodados | Tempo |
|---|---|---|
| validação antiga | todos, em série | ~48 min |
| tudo de novo, com 9 processos | 408 de 444 | 14,1 min |
| só o que a mudança alcança | 31 de 444 | 4,8 min |
| de novo com o mesmo motor | 10 de 444 | 0,9 min |

As rodadas de 14,1 e 4,8 minutos deram o mesmo resultado nos 38.989 turnos de `logs/`, nos 133 envios do ranking e nos 125 testes.

## Considered Options

- **Escolher os logs pela vocação:** rejeitado como prova. O detector do Combat Mastery roda em toda sessão, e só a comparação do setup mostra que as outras vocações ficaram iguais. A vocação virou ordem de execução (`--vocation knight` responde primeiro).
- **Só mais processos em paralelo:** insuficiente. O corpus inteiro custa cerca de 6.300 s de processador, e 74% do tempo das sessões é de paladin.

## Consequências

- Mudança em função que todas as vocações usam ao resolver turnos ainda pede a rodada quase inteira. A base de leech do Bounty (`c89860a`) rodou 399 de 444 itens.
- `--from-scratch` ignora o registro. É o caminho quando houver dúvida sobre ele.
- `--engine-dir` copia só os arquivos do motor. Copiar o `js/` inteiro trazia a tela de um commit antigo e derrubava um teste de navegador.
- O registro e o cache ficam em `reports/`, fora do git. Um clone novo começa pela rodada inteira, de 16 minutos.
