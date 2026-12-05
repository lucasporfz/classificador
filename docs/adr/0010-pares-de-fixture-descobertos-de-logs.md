# Pares de fixture são descobertos de logs/, nunca listados à mão

`tools/fixture-pairs.mjs` varre `logs/` e pareia cada server log com seu local chat pela chave do nome do arquivo. Largar o par em `logs/` basta.

As listas fixas que cada ferramenta carregava divergiam: par novo não entrava em lugar nenhum (`death echo` existia no report e não no dump), e entrada de arquivo removido virava MISSING silencioso dos dois lados do diff, que então saía vazio enquanto a cobertura caía. Uma delas tinha ficado 14 fixtures atrás do corpus e apontava para `highwin`/`uhax`, que já não existiam, e escopava baseline no lugar errado.
