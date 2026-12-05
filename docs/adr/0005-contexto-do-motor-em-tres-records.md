# O contexto do motor tem três records com lifetime declarado

O `context` continua um objeto só, passado nas mesmas assinaturas, mas 21 dos seus 40 campos viraram accessors sobre três records (`js/unified-session-context.js`); os outros 19 são fatos da sessão e opções, imutáveis depois de `buildContext`.

- **SessionSetup**: o que a reversão e o leech leem como configuração do personagem. Congelado e substituído inteiro (nunca mutado no lugar), com `epoch` incrementado a cada troca.
- **ResolutionState**: vive uma varredura (ações consumidas, mapa cast→turno, cache de reversão) e começa explicitamente em `beginResolutionPass`.
- **HitScope**: escopo dinâmico por bloco/hit, com um construtor nomeado por campo.

A divisão existe porque a primeira tentativa de cache de validação de bloco quebrou 90 turnos: não havia nenhum valor que dissesse "o setup mudou". A divisão não move aritmética nem regra.

## Consequências

- No HitScope, `gravSanHitOverride` é a única **entrada** do validador; `_activeCritKey`, `_omegaAssignment` e `_omegaCrossStateTolerance` são derivados de dentro da validação. A separação está na estrutura (`HIT_SCOPE_INPUT_FIELDS` × `HIT_SCOPE_DERIVED_FIELDS`): chave de cache pode conter a entrada, nunca os derivados.
- Os records são instalados no **topo** de `buildContext`, porque as inferências que rodam dentro dele (grav san, Bounty, omega) fazem save/restore de setup e já validam blocos.
- O `_revCache` não é chaveado por `epoch` de propósito: os probes de BM trocam `bmPierce` sem limpar o cache, ao contrário dos outros probes de setup, e chavear por `epoch` mudaria resultado. A camada de memo da ADR 0006 mantém essa inconsistência inofensiva.
