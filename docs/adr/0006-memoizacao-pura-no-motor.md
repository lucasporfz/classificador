# Memoização no motor é memo puro, chaveado por impressão digital

O motor memoiza em dois pontos, e nenhum deles pode mudar resultado: despejar, errar ou desligar um cache só custa tempo.

**Validação de bloco.** O mesmo bloco era validado 10–26× entre as partições do mesmo turno (3,2 M chamadas em `15 sept`), porque bloco e resultado eram o mesmo objeto. Agora o pedido (bloco + elemento + ambiente, resumido por `blockValidationKey`) é separado do resultado, que é congelado e compartilhado; `applyBlockResult` é o único lugar que aplica um resultado num bloco. Rótulos por hit escritos por validadores (`terraBurstBonus*`, `beamSide`, `beamMastery*`) viram efeitos registrados (`recordHitStamp`) e são reaplicados na ordem de execução, no acerto e na falta.

**Reversão por hit.** Uma camada 1 chaveada pelas entradas (objeto hit + setup + escopo do hit) fica na frente do `_revCache` (camada 2, chaveada pelos escalares já resolvidos) e guarda o objeto que a camada 2 devolveu: acerto devolve `===`, drift zero por construção. Há um memo por instância de `_revCache` (WeakMap), porque `weaponPierceEvaluateTier` troca o `_revCache` temporariamente.

## Considered Options

- **Chavear por `epoch`**: rejeitado. Todo probe de hipótese faz save/restore e o restore cria um record novo com o mesmo conteúdo e `epoch` maior (130 numa sessão de 161 turnos em `murcion`); o cache morreria a cada probe. A impressão digital dos 11 campos do setup volta a ser igual no restore.
- **Zerar o cache a cada turno**: rejeitado. O mesmo turno é resolvido várias vezes (bootstrap, refino de crit, passada final, sonda de granada, passada relaxada). Em `15 sept` S3: 61,7% de acerto zerando por turno, 79,1% vivendo a varredura e chaveando pelo conteúdo de `turn.actions`.

## Consequências

- A chave do bloco leva a **identidade** do turno (o assignment de granada clona turnos com hits concatenados; `(turn.ts, start, end)` colidiu e quebrou 90 turnos) e o **conteúdo** de `turn.actions`, não a identidade do objeto.
- Os caches vivem a varredura e morrem juntos em `invalidateReversalCache` (4–6× por sessão). O teto de 50.000 entradas é de memória, não de reuso (sem teto o dump do corpus passa de 8 GB; com 20.000 o acerto cai de 84,1% para 72,4% em `15 sept` S0) e despeja a metade mais antiga.
- Contexto montado à mão (teste, ferramenta) ou com campo derivado do HitScope já armado desliga a memoização. Provas pré-formação usam um contexto derivado com cache de reversão próprio, para não povoar o da sessão. Entrada que só vale dentro de uma prova entra pela mesma derivação (`deriveWithFreshReversalCache(context, proofInputs)`), nunca num contexto compartilhado, porque é fixa para aquele cache. Hoje a única é `bountyUnknownAsShown`, da prova de estágio do Death Echo (M-016d-1a item 13). O mesmo campo também é derivado do HitScope: a conferência elemental (D-010g-2) o arma com `withHitScopeField` dentro de escopos já armados (`_activeCritKey`, omega), que a cópia congelaria, e por isso ele tem um bit na chave da camada 1 (`bountyUnknownAsShown && hit.bountyTalisman`).
- A camada 1 da reversão chaveia toda entrada que muda o resultado: os campos do hit, a impressão digital do setup, o efeito **resolvido** de grav san, o bit de omega (mutável entre passadas), a chave de crítico (só em hit `realCrit`), o multiplicador de Terra Burst pedido, o +20 do Perfect Shot e a leitura pelo dano mostrado do golpe com Bounty (D-010g-2). Fora da chave ficam só os fatos fixos por contexto desde o topo de `buildContext`: tabelas de mob, `sessionDateKey`, `useFloat16Mitigation`, `armorPenetration` e `transcendenceWindows`. Campo esquecido faz hits colidirem: sem o Perfect Shot na chave, dois hits de mesmo dano no mesmo mob, um marcado e outro não, recebiam o mesmo original (`thunder arrow` 18:57:18).
- A pertinência de um `ts` às janelas de grav san é memoizada por array de janelas. As janelas nunca são mutadas: um `gravSanSetup` novo traz array novo, e com ele memo novo.
