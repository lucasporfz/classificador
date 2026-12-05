# Métricas por componente da tabela de rotação

- **"Dano médio sem crítico"** é a média do dano **exibido** nos hits sem crítico, normalizado só por prey e `utevo grav san` (a mesma limpeza dos buckets de `inferCritByComponent`). Onslaught, Expose Weakness, mitigação, armadura e mod elemental ficam de fora por decisão de produto, não por esquecimento. Hit crítico sai da média; não entra como zero.
- **Componente só com críticos** (nenhuma amostra sem crítico): a coluna usa o menor multiplicador de crítico inferido com confiança em **outro** componente da mesma sessão, para mostrar uma estimativa em vez de nada.
- **"Sem crítico / turno" é derivado** (`hitsMean × por hit`), não uma média independente: assim "hits méd × dano sem crítico/hit" sempre concilia com a célula do turno, e um turno todo crítico não muda a contagem de hits implícita.
- **Bônus do Terra Burst** vem do nível resolvido pelo motor em cada turno, não da razão entre médias dos tiers (o sorteio varia por cast, ex.: 1401 contra 876).
- **Turnos na borda do arquivo** (server log começou ou terminou no meio do turno) podem ser abertos, mas não entram nas médias por componente.
- **Grav san por (turno, componente)**: "em janela" é o bloco que o motor testou numa janela de tapete; "aproveitado" é o bloco em que a hipótese ativa venceu.
