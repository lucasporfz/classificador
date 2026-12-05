# Princípios dos testes

- **O esperado vem do log e da regra, nunca da saída do motor.** Um teste que copia a saída atual só trava o comportamento de hoje, certo ou errado.
- **Arrays que voltam do `vm` são de outro realm**: `deepEqual` contra um literal falha mesmo com conteúdo igual. Compare por string.
- **Teste de UI que precisa de navegador pula** quando o Playwright não tem browser instalado, em vez de falhar.
