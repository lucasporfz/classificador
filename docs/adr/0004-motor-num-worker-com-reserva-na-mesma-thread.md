# O motor roda num Worker, com reserva na mesma thread

A UI classifica por `ClassifyPort.classify(serverText, localText, opts, { onProgress }) → { promise, cancel() }`. Antes ela chamava o motor na mesma tick do clique: a thread travava antes de o navegador pintar o status, por 25 a 40 s numa sessão de `15 sept`, sem progresso e sem cancelar.

Duas implementações atrás da mesma interface: **Worker** (padrão; a aba continua respondendo e `cancel()` mata o trabalho com `terminate`) e **mesma thread** (reserva para quando não há Worker: `file:` no Chrome bloqueia worker de script clássico, e uma CSP também pode bloquear). Falha de carga do Worker cai na reserva em vez de deixar a tela pendurada; na reserva, `cancel()` só vale antes de o motor começar.

## Consequências

- Nenhum arquivo `js/unified-*.js` muda por causa do Worker (ver ADR 0003).
- O `_context` do resultado tem 42 campos e megabytes (cache de reversão, fatos do log inteiro); só os dois que a UI lê atravessam o Worker. A lista é travada por `tests/ui-worker-port.test.mjs`: um terceiro campo lido pela UI falha o teste em vez de deixar a tela vazia.
