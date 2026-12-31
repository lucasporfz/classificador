# unified-multistage-spell-assignment Specification

## Purpose

Define como o motor Unified reconhece spells que produzem, a partir de um
único cast concreto, um blast inicial de potência integral e um estágio
atrasado que aterrissa depois do timestamp terminal do blast inicial —
consolidando os dois estágios sob a mesma ação/cast, sem ancorar ou deslocar
o próximo turno independente, e sem inventar hit ou dano virtual quando a
evidência mecânica não fecha. Duas spells multiestágio são conhecidas
atualmente: Death Echo (`exevo mort ora`, sorcerer) e Spiritual Outburst
(`exori gran mas nia`, monk), cada uma com seus próprios parâmetros
declarativos de delay(s) e potência(s) candidata(s).
## Requirements
### Requirement: Death Echo é uma única spell de área com dois estágios

O motor Unified SHALL tratar o cast concreto `exevo mort ora` de sorcerer como a ação ofensiva `Death Echo`, de elemento death e topologia de área, composta por um blast inicial de potência integral e um echo de potência 50%. Death Echo SHALL ser uma das spells multiestágio conhecidas pelo perfil declarativo; `exori gran mas nia` (Spiritual Outburst) é a segunda spell multiestágio conhecida, com parâmetros próprios (ver requisito "Spiritual Outburst declara delay e potência candidatos"). Os dois estágios de Death Echo MUST permanecer ligados ao mesmo cast e à mesma ação concreta, com delay candidato único `[1]` e potência candidata única `[1/2]`, em conformidade com R-001, M-005, M-011, M-012, M-013, M-015, T-003, T-004, N-003, N-007, N-008 e N-009.

#### Scenario: Dois estágios no mesmo turno observado
- **WHEN** o Unified classifica `death echo 11:06:20`, com cast `exevo mort ora` em `11:06:20`, AA de um hit, blast inicial em `:20` e hits de echo em `:21` com metade do dano do blast inicial para o mesmo mob e estado
- **THEN** o turno SHALL resolver como `A1 + Death Echo`, contendo os dois estágios sob a mesma ação e sem criar uma segunda spell

#### Scenario: Outras spells sem perfil declarado continuam single-stage
- **WHEN** o perfil da ação ofensiva não declara mecânica multiestágio, inclusive `exori gran mas pug` (Greater Flurry of Blows)
- **THEN** o Unified MUST manter a janela, a formação de turno e a atribuição single-stage atuais, sem inferir echo por mera queda de dano entre segundos adjacentes

### Requirement: O echo exige evidência mecânica conjunta

O motor SHALL atribuir um bloco atrasado ao estágio declarado somente quando houver cast concreto da spell multiestágio, um blast inicial já identificado, impacto atrasado em um dos segundos candidatos declarados no perfil (contados a partir do timestamp terminal do blast inicial, tentados em ordem — o primeiro segundo candidato com pelo menos um hit não-overkill é o único avaliado; o motor MUST NOT continuar tentando delays candidatos maiores depois de encontrar candidatos em um delay menor, mesmo que a prova falhe nesse segundo; a única exceção é a continuação da explosão já provada, descrita em "A segunda explosão do Death Echo pode cair em dois segundos"), compatibilidade de elemento/topologia/estado e potência demonstrada pela transformação discreta do dano entre hits comparáveis, usando uma dentre as frações candidatas declaradas no perfil daquela spell. A comparação MUST respeitar modificadores, crítico, overkill e arredondamento conforme D-001 a D-010c; ela MUST NOT usar média solta, tolerância nova, limiar arbitrário ou horário específico.

A avaliação de uma fração candidata SHALL classificar cada hit não-overkill do bloco candidato em exatamente uma destas categorias:

- **Casado** — existe no blast inicial um hit comparável (mesmo mob e mesmo estado de modificadores, com original elemental calculável nos dois lados) e a transformação discreta fecha sob a fração candidata.
- **Contraditório** — existe hit comparável no blast inicial, mas a transformação discreta **não** fecha sob a fração candidata.
- **Sem contraparte** — não existe hit comparável no blast inicial (o mob não aparece no blast, ou sua única presença ali é overkill, dodge de dano zero ou original não calculável).

Em sessão de sorcerer com estância conhecida (M-043), o **primeiro** hit da janela do blast (em ordem de `seq`) MUST NOT ser tratado como hit comparável quando os **demais** hits da janela têm um original comum a pelo menos dois mobs distintos no elemento previsto (nível do blast, com a tolerância de `elementalBlockTolerance`) e nenhum original desse primeiro hit fica dentro dessa tolerância do nível. Só o primeiro hit pode ser o auto ataque do ciclo (V-011, M-032), e um auto ataque não é hit do blast. Nenhum outro hit da janela é excluído: o mesmo mob pode aparecer no blast em mais de um nível observado (`alumnishocks` S0 `19:01:11`, `wardragon` 757 e 739 em energy), e cada um continua comparável.

Quando a avaliação acima não acha fração vencedora **e** nenhum hit não-overkill do segundo do eco tem hit comparável do mesmo mob e estado no blast, o motor SHALL repetir a avaliação, como último recurso, com o **par cross-mob pelo original comum do cast**: os hits da janela do blast (sem o primeiro hit excluído pelo parágrafo anterior) com original conhecido precisam ter um original comum (um único sorteio por cast, S-004; tolerância de `elementalBlockTolerance`; com um hit só, o dele), e então cada hit não-overkill do eco SHALL ser comparável a todo hit do blast no mesmo estado de crítico (tipo, crítico, Low Blow, Savage Blow, Onslaught), de qualquer mob. As três categorias, as frações e as demais cláusulas desta regra valem iguais, exceto a troca para o elemento alternativo, que depende de pares same-mob que fecham e por isso não é retestada no último recurso: a prova usa o elemento que a avaliação same-mob escolheu. Sem original comum no blast, o último recurso MUST NOT rodar; com a janela do blast no primeiro turno da sessão (`partialEdge`, T-007), também MUST NOT rodar, porque o blast pode estar cortado pelo início do log. Quando o último recurso prova o eco, o rótulo de blast SHALL seguir a ordem do log: todo hit da janela do blast, em ordem de `seq`, a partir do primeiro hit no nível comum — inclusive dodge e overkill — é blast; o primeiro hit excluído como auto ataque fica de fora. Ele também MUST NOT rodar quando algum hit do eco tem contraparte do mesmo mob e estado, de modo que um turno cuja prova same-mob hoje vence ou contradiz a fração não muda.

Uma fração candidata SHALL ser rejeitada quando **qualquer** hit for classificado como contraditório. Hits **sem contraparte** MUST ser tratados como evidência ausente conforme D-006 e MUST NOT, por si sós, rejeitar a fração candidata — a ausência de um hit comparável no blast não é prova de que a relação de potência falhou. Todos os hits **casados** MUST fechar contra a MESMA fração candidata — um bloco não pode ser explicado por duas frações diferentes simultaneamente, pois uma única explosão tem uma única potência.

Os originais da prova SHALL ser reconstruídos no elemento efetivo previsto pela máquina de conversão de M-043. Quando, nesse elemento, algum par comparável não fecha (inclusive um par que seria desculpado por outro cast concreto no segundo do eco), e no elemento alternativo (nativo ou estância, nunca um terceiro) **todos** os pares comparáveis fecham, a prova SHALL usar o alternativo, mantendo o conjunto de hits comparáveis decidido no elemento previsto. Motivo medido: o eco sai cerca de 1 ponto de dano acima da metade exata, e a folga de 1 ponto de original de D-010a absorve isso em death (`darklight source` 1184 → 593: originais 1200 → 601) mas não em fire (1048 → 526), porque o passo de arredondamento depende do modificador do elemento. Sem estância conhecida, o elemento da prova SHALL ser o do perfil, como antes.

Uma fração candidata SHALL vencer somente quando houver pelo menos um hit casado e nenhum hit contraditório; a queda de dano de um bloco composto exclusivamente por hits sem contraparte MUST NOT confirmar estágio algum. Esta avaliação por categorias SHALL aplicar-se somente a perfis cuja confirmação declarada é elemental (M-016d-1); perfis cuja confirmação declarada é por cluster de leech (M-016e, Spiritual Outburst) MUST NOT ser confirmados por esta via elemental, permanecendo para o passe de correção posterior que usa o leech real.

Evidência insuficiente SHALL permanecer explícita como componente não resolvido e MUST NOT inventar hits, conforme R-001, R-003, D-006, S-004, S-005, S-012, S-013, H-001, H-002 e C-005.

#### Scenario: Relação de metade confirma o echo cross-turno
- **WHEN** o blast inicial de `death echo 11:06:08` produz, no mesmo estado comparável, danos `870` em roaming dread, `820` em cyclursus e `800` em crypt mage, e o bloco de `11:06:10` produz respectivamente `435`, `409/410` e `400` após a transformação discreta aplicável
- **THEN** o bloco de `:10` SHALL ser atribuído ao echo do cast `exevo mort ora` de `11:06:09`, e MUST NOT ser nomeado como Energy Wave nem como ação independente

#### Scenario: Hit de eco sem contraparte no blast não derruba a confirmação
- **WHEN** o cast `exevo mort ora` de `kim 16:22:16` produz blast `undertaker 1070` em `:16` e o segundo do eco `:17` contém `undertaker 535` (metade exata do blast, casado) e `stalking stalk 449`, cujo mob não possui hit comparável no blast (a única presença de outro mob no blast é um dodge de dano zero)
- **THEN** o `stalking stalk 449` SHALL ser tratado como evidência ausente (D-006), a fração `1/2` SHALL vencer pelo par casado do `undertaker`, os hits do segundo do eco SHALL receber o estágio atrasado do cast, e o turno MUST NOT terminar como `unresolved` por `same_mob_state_exact_original_mismatch`

#### Scenario: Hit comparável que não fecha continua rejeitando a fração
- **WHEN** um hit do segundo do eco possui hit comparável no blast inicial (mesmo mob, mesmo estado, originais calculáveis dos dois lados) e a transformação discreta não fecha sob a fração candidata
- **THEN** essa fração candidata MUST ser rejeitada, mesmo que outros pares do bloco fechem sob ela

#### Scenario: Bloco sem nenhum par casado não confirma estágio
- **WHEN** nenhum hit do segundo candidato possui contraparte comparável no blast inicial — nem do mesmo mob e estado, nem pelo original comum do cast no último recurso —, de modo que não existe par casado algum
- **THEN** o motor MUST NOT confirmar o estágio atrasado por ausência de contradição, e o bloco SHALL seguir pela classificação normativa ordinária

#### Scenario: Blast de um alvo prova o eco em outro mob pelo original comum
- **WHEN** `ms devoted` S0 (`20/Oct/2026`, estância `death`) tem o cast `exevo mort ora` de `02:40:03`, cujo único hit na janela do blast é `devoted radiant templar 1340` (original death `{1048,1049}`), e o eco de `02:40:04` traz `devoted radiant zealot 706` ×2 (original `{523,524}`), sem hit de `zealot` no blast
- **THEN** a fração `1/2` SHALL vencer pelo par cross-mob, o `1340` SHALL receber o rótulo de blast e os dois `706` o de eco, e o turno SHALL resolver `A0 + Death Echo 3`, sem auto ataque

#### Scenario: O blast do último recurso segue a ordem do log
- **WHEN** `kim` S0 (`14/Jul/2026`) tem o cast `exevo mort ora` de `16:17:37` com blast `nighthunter 993`, `sulphider` dodge (dano 0) e `nighthunter 993` em `:37`, e eco `stalking stalk 436`, `sulphider` dodge e `nighthunter 496 OK` em `:38`, sem `stalking stalk` no blast
- **THEN** o eco SHALL ser provado pelo par cross-mob, os 3 hits de `:37` SHALL receber o rótulo de blast e os 3 de `:38` o de eco, e o turno SHALL continuar `A0 + Death Echo 6`

#### Scenario: O último recurso não roda no turno de borda
- **WHEN** a janela do blast cai no primeiro turno da sessão, como `italian` S0 `18:49:00` (primeiro turno do log, blast visível `crypt mage 829`)
- **THEN** o par cross-mob MUST NOT ser consultado, e o turno SHALL ficar como sem esta regra

#### Scenario: O último recurso não roda quando existe par do mesmo mob
- **WHEN** algum hit não-overkill do segundo do eco tem hit comparável do mesmo mob e estado no blast
- **THEN** a prova SHALL ser decidida só pela comparação same-mob, e o par cross-mob MUST NOT ser consultado

#### Scenario: Tier candidato é escolhido pelo fechamento discreto, não por ordem de declaração
- **WHEN** o blast inicial de `exori gran mas nia` em `monk 2 07:19:35` produz danos como `1523` (chastener) e `1517` (chastener), e o bloco de `07:19:36` produz respectivamente `947` e `934`
- **THEN** o Unified SHALL testar as frações candidatas `[3/8, 1/2, 5/8]` do perfil e consolidar o bloco de `:36` como estágio atrasado somente sob a fração `5/8` (Stage 3), a única que fecha a transformação discreta para todos os hits comparáveis do bloco

#### Scenario: Confirmação por cluster de leech não é preemptada pela via elemental
- **WHEN** o cast avaliado é `exori gran mas nia` (Spiritual Outburst), cujo perfil declara confirmação por cluster de leech, e algum par de hits coincidentemente fecharia uma fração candidata pela reversão elemental
- **THEN** a via elemental MUST NOT confirmar o estágio atrasado dessa spell, que SHALL permanecer para o passe de correção posterior baseado no leech real, preservando M-016e

#### Scenario: Queda de dano sem prova não cria echo
- **WHEN** hits em segundos adjacentes têm magnitudes aproximadamente diferentes, mas falta cast concreto de spell multiestágio, blast inicial compatível ou fechamento discreto de alguma fração candidata entre hits comparáveis
- **THEN** o Unified MUST NOT classificar o bloco posterior como echo e SHALL continuar pela classificação normativa ordinária ou retornar componente não resolvido

#### Scenario: Overkill não prova nem contradiz sozinho a potência
- **WHEN** um hit candidato do blast inicial ou do echo está marcado como overkill e seu dano exibido está truncado
- **THEN** esse hit MUST NOT ser usado sozinho para provar ou rejeitar a relação de potência de nenhuma das frações candidatas, preservando D-011, D-013, D-018, D-025 e D-026

#### Scenario: o auto ataque na janela do blast não derruba o eco

- **WHEN** `alumnishocks 2` S0 (`21/Sep/2026`, estância `energy`) tem, no segundo do cast `exevo mort ora` de `18:24:39`, o AA `wardragon 70` (seq 2300) antes do blast `dragolisk 790` ×3 e `mega dragon 868` (original 786 em energy nos dois mobs), e o eco de `18:24:40` traz `wardragon 414`
- **THEN** o `wardragon 70` MUST NOT ser comparável, a fração `1/2` SHALL vencer, e o turno SHALL resolver como `A1` (`wardragon 70`) `+ Death Echo 10` (blast de 5 em `:39` com o `dragolisk 337 OK`, eco de 5 em `:40`)

#### Scenario: o arredondamento do elemento convertido não quebra o eco

- **WHEN** `dlc ms` S0 (estância `fire`, Death Echo `converted`) tem o blast `darklight source 1184` e o eco `darklight source 593` em `21:37:23`/`:24`
- **THEN** a prova SHALL fechar pelo elemento alternativo (`death`) e o turno SHALL continuar `A0 + Death Echo 18`, como antes desta mudança

### Requirement: Echo atrasado não ancora nem desloca o próximo turno

Antes de escolher a âncora do próximo bloco mecânico de dois segundos, o motor SHALL consolidar qualquer bloco comprovado como estágio atrasado com o componente multiestágio originário, mesmo quando esse segundo também contém hits de um cast concreto diferente e legítimo landando na mesma janela. Os hits do estágio atrasado continuam observados, classificados e contabilizados na ação originária, mas MUST NOT iniciar um novo turno, deslocar a próxima âncora ou absorver AA/spell do ciclo seguinte — incluindo AA/spell de uma spell diferente que compartilhe o mesmo segundo. Esta exceção de efeito atrasado SHALL aplicar-se somente a estágios declarados no perfil multiestágio e preserva M-001, M-002, M-003, M-005, T-001, T-002, T-003 e T-004 para ações independentes.

#### Scenario: Echo em 11:06:10 não desloca o turno seguinte
- **WHEN** os hits de `death echo 11:06:10` são consolidados como o echo do Death Echo iniciado no turno `11:06:08`
- **THEN** a próxima âncora independente SHALL ser `11:06:11`, contendo um AA de `130` e os dez hits de `Energy Wave (exevo vis hur)`, em vez de um turno ancorado em `11:06:10`

#### Scenario: Estágio atrasado convive com um cast real diferente no mesmo segundo
- **WHEN** o cast `exori gran mas nia` de `monk 2 07:19:56` tem blast inicial em `:56` sem candidato em `:57` (delay `1` sem hits), o estágio atrasado é encontrado em `:58` (delay `2`) fechando a transformação discreta sob uma fração candidata, e o mesmo segundo `:58` também contém um cast concreto e distinto de `exori gran mas pug` (Greater Flurry of Blows)
- **THEN** os hits do estágio atrasado de Spiritual Outburst SHALL ser consolidados sob o cast de `:56`, os hits restantes de `:58` (AA e Greater Flurry of Blows) SHALL formar o turno independente `07:19:58` normalmente, e nenhum hit MUST pertencer a mais de um componente

#### Scenario: Echo permanece na ação originária
- **WHEN** um echo comprovado cai fora da janela mecânica de dois segundos que contém o blast inicial
- **THEN** todos os hits do echo SHALL permanecer associados ao componente e ao cast originários para trace, rotação, dano e cardinalidade, sem criar uma segunda execução da spell

### Requirement: Blast e estágio atrasado ficam no mesmo turno

O motor Unified SHALL consolidar o blast inicial e o estágio atrasado de um mesmo cast
multiestágio (M-016d) no **mesmo turno** — o turno do blast. Um cast multiestágio MUST NOT
produzir componentes em dois turnos distintos, mesmo quando o estágio atrasado aterrissa
num segundo pertencente ao bucket do turno seguinte (M-015/N-007/N-008, M-016d).

Quando o segundo candidato ao estágio atrasado contém **somente hits de overkill**, esse
segundo SHALL acompanhar a explosão e ser consolidado no turno do blast, em vez de ser
pulado. M-016d-1a já declara que "hits sem contraparte e overkills continuam acompanhando a
explosão"; o gate guloso de M-016d-1 — que avalia somente o primeiro segundo com pelo menos
um hit não-overkill — MUST NOT deixar um estágio atrasado só-overkill órfão num turno
separado, porque isso reutiliza o cast em dois turnos.

Dano de overkill truncado continua não provando nem contradizendo a transformação de
potência declarada, e a consolidação MUST NOT inventar hit nem dano virtual (D-006): nenhum
hit do bloco só-overkill recebe marcação de fração/tier. A exceção SHALL valer somente
quando o perfil declara uma **única** fração candidata — com duas ou mais haveria uma
escolha real a fazer sem evidência, e o motor continua não decidindo.

#### Scenario: Estágio atrasado só de overkill não vira turno separado

- **WHEN** um cast multiestágio tem seu blast num turno e o único segundo candidato ao
  estágio atrasado contém apenas hits de overkill do dono
- **THEN** o motor SHALL consolidar esses hits no turno do blast
- **AND** MUST NOT produzir um segundo turno cujo componente aponte para o mesmo cast

#### Scenario: Caso de validação kim 16:24:28

- **WHEN** o motor classifica `kim` (sessão salva `14/Jul/2026 16:43:45`), em que o dono
  casta `exevo mort ora` em `16:24:29`, com blast `889` em `stalking stalk` em `16:24:29` e
  um único hit `172` de **overkill** no mesmo mob em `16:24:30`
- **THEN** o turno `16:24:28` SHALL ser `A1 S2` — auto-ataque mais o blast e o estágio
  atrasado do cast de `16:24:29`
- **AND** MUST NOT existir um turno `16:24:30` carregando o mesmo cast

### Requirement: Casos-gabarito e regressões são verificáveis pelo Unified

O par de logs `logs/monk 2 server log.txt` / `logs/monk 2 local chat.txt` (sem cabeçalho de sessão/data) SHALL fazer parte do gabarito do Unified, validado pelo diagnóstico canônico `tools/diag-unified-turn.mjs`. A capability MUST permanecer no motor Unified, sem tocar UI (fora do reuso já precedente do mecanismo de sub-linhas de tier) ou motores legados, e MUST preservar os gabaritos existentes conforme R-004, C-002, C-011 e U-015. Os tiers `3/8` e `1/2` de Spiritual Outburst, sem evidência real de log até esta mudança, SHALL ter cobertura por teste sintético/unitário e SHALL estar documentados como risco residual em `docs/CLASSIFICATION_RULES.md`.

#### Scenario: Tríade obrigatória do Death Echo
- **WHEN** as avaliações rodam sobre `logs/death echo server log.txt` e `logs/death echo local chat.txt`, sessão salva em `10/Jul/2026`
- **THEN** `11:06:08` SHALL resolver como `A1 + Death Echo` com seu echo atrasado de `:10`, `11:06:11` SHALL resolver como `A1 + Energy Wave`, e `11:06:20` SHALL resolver como `A1 + Death Echo` com blasts integral e 50%

#### Scenario: Casos obrigatórios de Spiritual Outburst
- **WHEN** as avaliações rodam sobre `logs/monk 2 server log.txt` e `logs/monk 2 local chat.txt`
- **THEN** `07:19:35` SHALL resolver como `A1 + Spiritual Outburst` com blast inicial em `:35` e estágio atrasado (Stage 3, `5/8`) consolidado em `:36` no mesmo turno, e `07:19:56` SHALL resolver como `A1 + Spiritual Outburst` com blast inicial em `:56` e estágio atrasado (Stage 3, `5/8`) consolidado a partir de `:58` (delay `2`), preservando o turno independente `07:19:58` com seu próprio AA e `Greater Flurry of Blows`

#### Scenario: Suíte obrigatória permanece verde
- **WHEN** a implementação estiver completa
- **THEN** `python tools/run_classifier_evals.py` e `pytest tests/test_classifier_golden.py tests/test_classification_rules.py` MUST passar sem alterar expectativas não relacionadas para mascarar regressões

### Requirement: Spiritual Outburst declara delay e potência candidatos

O perfil canônico de `exori gran mas nia` (Spiritual Outburst, monk, holy, área) SHALL declarar um estágio atrasado com delay candidato `[1, 2]` segundos após o timestamp terminal do blast inicial e potência candidata `[3/8, 1/2, 5/8]` (Stage 1, Stage 2, Stage 3), reaproveitando a mesma estrutura declarativa `multiStage` de Death Echo — sem ramo por vocação, horário, dano ou fixture, e sem alterar os parâmetros de Death Echo.

#### Scenario: Delay tentado em ordem, primeiro segundo com candidatos vence
- **WHEN** o blast inicial de `exori gran mas nia` termina em um timestamp `T` e o segundo `T+1` não contém nenhum hit não-overkill do jogador
- **THEN** o motor SHALL avançar para o segundo `T+2` como único candidato a estágio atrasado para aquele cast, sem tentar `T+3` ou segundos posteriores

#### Scenario: Delay 1 é preferido quando tem candidatos
- **WHEN** o blast inicial de `exori gran mas nia` termina em um timestamp `T` e o segundo `T+1` contém hits não-overkill do jogador
- **THEN** o motor SHALL avaliar apenas `T+1` como candidato a estágio atrasado para aquele cast, sem considerar `T+2`, mesmo que a prova em `T+1` falhe

### Requirement: Sub-linhas de tier expõem o estágio resolvido do Spiritual Outburst

A tabela de rotação SHALL exibir o Spiritual Outburst com sub-linhas de blast inicial e estágio atrasado, reaproveitando o mecanismo de `row.tiers` já usado por Death Echo/Terra Burst/Ice Burst. A sub-linha do estágio atrasado MUST comunicar qual tier (Stage 1, Stage 2 ou Stage 3) foi resolvido para os turnos agregados nela, diferente do rótulo fixo único usado pelo echo de Death Echo.

#### Scenario: Sub-linha nomeia o tier resolvido
- **WHEN** um turno de Spiritual Outburst é classificado com estágio atrasado em Stage 3 (fração `5/8`)
- **THEN** a sub-linha correspondente na tabela de rotação SHALL indicar Stage 3, e não um rótulo genérico de "segunda explosão" sem tier

#### Scenario: Ausência de um dos estágios não cria sub-linha vazia
- **WHEN** um turno de Spiritual Outburst só tem blast inicial comprovado, sem estágio atrasado consolidado
- **THEN** a linha permanece única, sem sub-linhas, mesmo guard já usado por Terra Burst (`if (!baseHits.length || !bonusHits.length) return;`)

### Requirement: Declared multi-stage evidence can explain an apparent AA prefix

When a concrete cast of a declared multi-stage spell is in the normative cast window and the observed hits around the turn contain a valid stage relation under that spell's declared confirmation mechanism, the Unified engine SHALL allow that multi-stage evidence to explain an apparent first-hit AA prefix before finalizing an `A1 + spell` split. This requirement does not create a new spell rule: confirmation MUST use the spell's existing declared profile and proof path from `docs/CLASSIFICATION_RULES.md`.

For Death Echo, confirmation MUST use the existing death-element discrete reconstruction, the fixed `1/2` echo fraction, and the matched/contradictory/no-counterpart categories already defined for M-016d-1a. For Spiritual Outburst, this contract is intentionally not wired by this change: its confirmation is the later M-016e leech-cluster correction pass, and adding it safely requires a separate implementation with its own target case.

A first hit that participates in a confirmed declared primary blast MUST NOT be consumed as AA merely because it lands one second before the remaining primary hits or because its leech is compatible with `N=1`, when the same hit is mechanically explained by the concrete multi-stage cast. For Death Echo, hits in the candidate echo second that have no comparable primary hit remain evidence absent and MUST NOT reject a `1/2` fraction that has at least one matched pair and no contradictory pair.

#### Scenario: Kim Death Echo half-power pair blocks leech-forced AA

- **WHEN** the Unified engine classifies `kim` session `14/Jul/2026 16:43:45`, turn `16:30:47`, with cast `exevo mort ora` at `16:30:47`, primary hit `undertaker 566` at `:47`, and echo-second hits `undertaker 282` and `sulphider 378` at `:48`
- **THEN** the `undertaker 566 -> 282` matched `1/2` pair SHALL confirm the Death Echo relation, the `sulphider 378` no-counterpart hit SHALL NOT reject it, and the turn SHALL classify as `A0 + Death Echo` with 3 spell hits

#### Scenario: DLC MS primary blast crossing timestamp boundary blocks timestamp-forced AA

- **WHEN** the Unified engine classifies `dlc ms` session `17/Jul/2026 21:45:48`, turn `21:41:33`, with cast `exevo mort ora` at `21:41:34`, primary hit `walking pillar 1481` at `:33`, additional primary hits at `:34`, and echo hits at `:35`
- **THEN** the Death Echo primary/echo evidence SHALL be evaluated before accepting the `:33 -> :34` timestamp edge as independent AA evidence, and the turn SHALL classify as `A0 + Death Echo` with all observed Death Echo hits in the spell component

#### Scenario: Existing true Death Echo AA controls remain valid

- **WHEN** the Unified engine classifies the existing `death echo` fixture turns `11:06:08`, `11:06:11`, and `11:06:20`
- **THEN** their current gabarito classifications SHALL remain valid, including real AA prefixes where the first hit is not explained away by the Death Echo stage relation

#### Scenario: Spiritual Outburst remains future work in this change

- **WHEN** a future turn with `Spiritual Outburst (exori gran mas nia)` shows the same apparent AA-prefix pattern
- **THEN** this generic requirement SHALL be satisfied only after a separate implementation wires the M-016e leech-cluster confirmation pass into the AA evidence gate; this Death Echo change MUST NOT infer Spiritual Outburst stages by Death Echo's elemental proof

### Requirement: Outro cast concreto no segundo do estágio atrasado dissolve a contradição

T-002 declara que o segundo do estágio atrasado PODE conter, legitimamente, hits de um cast concreto diferente. A categorização de M-016d-1a SHALL considerar esse fato ao decidir se um hit que não fecha sob a fração candidata é **contradição**.

Quando existe outro cast ofensivo concreto do dono cuja janela normativa (M-012/M-013)
cobre o segundo do estágio atrasado, um hit comparável que não fecha sob a fração SHALL ser
tratado como evidência **daquele** cast e MUST NOT rejeitar a fração. Uso de runa do dono
(`Using one of N … runes`, M-017/M-018a) a até 1 s do segundo do estágio atrasado SHALL contar
como outro cast concreto, igual a uma spell falada. Quando não existe outro cast assim, nada
além do estágio atrasado poderia ter produzido aquele hit e a contradição MUST permanecer real.

A fração continua exigindo pelo menos um par casado, e todos os pares casados continuam
tendo de fechar sob a **mesma** fração.

Nesse segundo compartilhado, a consolidação SHALL restringir-se aos pares **casados**. Hits
sem contraparte e overkills, que num segundo exclusivo do estágio atrasado acompanham a
explosão, passam a ser ambíguos entre as duas explosões, e evidência ausente MUST NOT
decidir dono (D-006).

#### Scenario: eco divide o segundo com outra spell de área

- **GIVEN** `dlc ms` S0, cast `exevo mort ora` em `21:35:27` com blast
  `source 1167`, `matter 1578`, `pillar 1468`, e cast `exevo gran flam hur` em `21:35:29`
- **WHEN** o motor avalia a fração `1/2` no segundo `21:35:29`, que contém tanto o eco
  (`583`, `788`, `733`) quanto o bloco do Great Fire Wave (`1546`, `2092`, `1947`)
- **THEN** os hits do Great Fire Wave MUST NOT rejeitar a fração
- **AND** o estágio atrasado SHALL consolidar os cinco hits casados no turno de `21:35:27`
- **AND** `21:35:29` SHALL resolver como o bloco de `Great Fire Wave` com os 7 hits
  restantes

#### Scenario: AA do ciclo seguinte no segundo do eco, com runa no segundo seguinte

- **GIVEN** `ranking sorcerer nov24` S0 (24/Nov/2026), `exevo mort ora` em `11:43:18`, eco em
  `11:43:20` (`crape man 387`, `harpy 394`) e o AA `crape man 127` no mesmo segundo
- **AND** `Using one of 710 great fireball runes...` em `11:43:21`
- **WHEN** o `crape man 127` não fecha `1/2` com o blast
- **THEN** ele MUST NOT rejeitar a fração
- **AND** `11:43:20` SHALL resolver como `A1 + Great Fireball 10`

#### Scenario: segundo exclusivo do eco mantém a contradição

- **GIVEN** um segundo de estágio atrasado sem nenhum outro cast ofensivo concreto do dono
  (spell ou runa) cuja janela o cubra
- **WHEN** um hit comparável não fecha sob a fração candidata
- **THEN** a fração MUST ser rejeitada, como hoje

### Requirement: Confirmação por cluster de leech pertence a quem a declara

A passada de correção que confirma estágio atrasado por **cluster de razão de leech** (M-016e) SHALL rodar somente para perfis cuja confirmação declarada é `leech_cluster` — hoje apenas Spiritual Outburst. É o espelho do guard que a via elemental já possui (M-016d-1b).

Um perfil que declara confirmação **elemental** MUST NOT ter seu estágio atrasado
consolidado por magnitude de cluster quando a via elemental não fecha. Consolidar por essa
via produz atribuição **parcial** — o cluster de leech separa mobs com e sem prey, e só
parte do estágio atrasado é movida —, deixando o restante no turno seguinte com o mesmo mob
em dois níveis e matando esse turno no veto same-mob de S-004a.

#### Scenario: Death Echo não é consolidado por cluster de leech

- **WHEN** a via elemental não confirma o estágio atrasado de um cast de `exevo mort ora`
- **THEN** a passada de cluster de leech MUST NOT consolidá-lo
- **AND** o cast SHALL permanecer sem estágio atrasado consolidado, com todos os hits
  preservados e auditáveis

#### Scenario: Spiritual Outburst continua usando a via que declara

- **WHEN** o cast é `exori gran mas nia`, cujo perfil declara `confirmation: 'leech_cluster'`
- **THEN** a passada de correção por cluster de leech SHALL continuar consolidando seu
  estágio atrasado exatamente como antes

### Requirement: A primeira explosão rotula o blast inteiro

Quando a prova de estágio de M-016d-1a confirma a fração por potência, em sessão de sorcerer com estância conhecida, o rótulo de primeira explosão (`primary`) SHALL cobrir, além dos hits casados, todo hit não-overkill da janela do blast que seja idêntico a um hit casado: mesmo mob, mesmo estado de modificadores (`elementalStateKey`) e mesmo dano exibido. O primeiro hit excluído como possível auto ataque MUST NOT receber o rótulo. Overkill MUST NOT receber o rótulo por esta via: ele herda o bloco contíguo (D-012), e rotulá-lo poderia puxar um auto ataque em overkill para dentro da spell (`kim` `16:25:13`, `nighthunter 61 OK`, que o leech declara `N = 1`).

#### Scenario: blast inteiro rotulado

- **WHEN** `alumnishocks 2` S0 classifica o Death Echo de `18:25:47`, com `dragolisk 790` ×2 e `wardragon 828` ×3 no blast
- **THEN** os 5 hits do blast SHALL receber o rótulo `primary`, e os 10 do eco o rótulo `echo`

#### Scenario: AA em overkill não é puxado para a spell

- **WHEN** `kim` S0 classifica `16:25:13`, cujo primeiro hit é `nighthunter 61 CRIT OK` (leech declara `N = 1`)
- **THEN** esse hit MUST NOT receber o rótulo `primary`, e o turno SHALL continuar `A1 + Death Echo 9`

### Requirement: No segundo compartilhado, o eco não leva hits do bloco do outro cast

A consolidação SHALL tirar do estágio atrasado os hits que a ordem do log ou a magnitude põem no bloco de outro cast, quando o segundo do eco também é coberto por outro cast ofensivo concreto do dono
(T-002, M-016d-1a), a prova achou pares casados e ao menos um comparável que não fechou ficou com o
outro cast. Isso vale além dos comparáveis que não fecham, que já ficam com o outro cast:

- **Contiguidade (D-012).** A explosão de cada cast sai contígua no Server Log. Se todos os pares
  casados do eco vêm antes do primeiro hit atribuído ao outro cast (ordem de `seq`), todo hit
  posterior a esse primeiro hit MUST NOT ser eco; se todos vêm depois do último hit atribuído ao outro
  cast, todo hit anterior a esse último hit MUST NOT ser eco. Com pares casados e hits do outro cast
  intercalados, a ordem não decide e nada sai por este item.
- **Piso do overkill (D-011, D-025; o mesmo princípio de M-035b item 4).** Um hit overkill no
  crit-state de componente da explosão cujo **menor** original possível, revertido como eco do cast no
  elemento da prova (com o candidato de omega quando a sessão tem omega), passa do maior original dos
  pares casados mais `elementalBlockTolerance` MUST NOT ser eco. O piso só exclui; nunca confirma
  nível.

Os hits que saem do eco continuam no segundo em que aterrissaram e são classificados no turno dele,
com o outro cast. Nenhum hit é criado nem removido (T-003).

#### Scenario: Overkill depois do bloco do Hell's Core não é eco
- **WHEN** `ms devoted` S1 (`20/Oct/2026`) tem o eco do `exevo mort ora` de `03:05:02` em `03:05:04` (8 hits, `712`/`561`/`674`), seguido no log pelo Hell's Core do cast de `03:05:03` (`templar 3041` ×3, `zealot 3210` ×4, `inquisitor 2529`) e por último o `templar 3041` de seq 786 marcado overkill
- **THEN** o seq 786 MUST NOT ser eco, `03:05:02` SHALL resolver `A0 + Death Echo 15` (blast 7, eco 8) e `03:05:04` SHALL resolver `A0 + Hell's Core 9`

#### Scenario: Overkills dentro do bloco do outro cast saem do eco
- **WHEN** `italian` S0 (`02/Oct/2026`) tem o eco crítico do `exevo mort ora` de `18:50:01` em `18:50:03` (`1058`, `1017` ×2, `961` ×2, `993`) e, no mesmo segundo, o Hell's Core do cast de `18:50:03`, com `roaming dread 3486 OK` e `crypt mage 1023 OK` entre os `3501`/`3984` do Hell's Core
- **THEN** os dois overkills SHALL ficar com o Hell's Core: `18:50:01` → `A1 + Death Echo 15` e `18:50:03` → `A0 + Hell's Core 11`

#### Scenario: Ordem e piso decidem juntos o fim do eco
- **WHEN** `italian` S0 tem o eco do `exevo mort ora` de `18:53:29` em `18:53:31` (`482`, `429` ×2, `455` ×3) seguido do Great Death Beam do cast de `18:53:31`, com `roaming dread 1019 OK`, `crypt mage 2138 OK` e `roaming dread 1209 OK` antes do primeiro hit não-overkill do beam e `cyclursus 11 OK` e `crypt mage 1241 OK` depois dele
- **THEN** os três primeiros SHALL sair do eco pelo piso, os dois últimos pela ordem, e `18:53:29` → `A1 + Death Echo 14`, `18:53:31` → `A0 + Great Death Beam 12`

#### Scenario: Pares casados e outro cast intercalados não mudam nada
- **WHEN** `alumnishocks` S0 tem, no segundo do eco do cast de `19:01:52`, o hit excluído como do outro cast no meio dos pares casados
- **THEN** a contiguidade MUST NOT tirar hit algum do eco, e o turno SHALL continuar `A1 + Death Echo 16`

### Requirement: Hit com a marca de mana do AA fica fora da prova do Death Echo

A prova de estágio do Death Echo SHALL excluir do blast e do segundo do eco todo hit não-overkill
cuja segunda linha `You gained N mana.` (logo depois da linha de mana do leech desse hit, no mesmo
segundo) tem o valor modal dessa segunda linha na sessão. Esse hit MUST permanecer no segundo em
que aterrissou, para o resolvedor de turno.

#### Scenario: AA no segundo do eco sem outro cast

- **GIVEN** `ranking sorcerer nov23 a` S0 (23/Nov/2026), `exevo mort ora` em `22:48:43`, eco em
  `22:48:45` e o `ogre ruffian 106` seguido de `You gained N mana.` e `You gained 10 mana.`
- **WHEN** a prova avalia o eco
- **THEN** o `ogre ruffian 106` MUST NOT contradizer a fração
- **AND** `22:48:43` SHALL resolver como `A0 + Death Echo 9` e `22:48:45` como `A1`

#### Scenario: AA no começo do blast com um mob só no nível

- **GIVEN** `ranking sorcerer nov23 a` S0 `22:41:00`, primeiro hit `lamassu 130` com a marca, blast
  `sphinx 540` ×2 e eco `lamassu 272`, `sphinx 270`
- **THEN** `22:41:00` SHALL resolver como `A1 + Death Echo 5`

### Requirement: Bônus total do charm reverte mob sempre marcado com Bounty desconhecido

A reversão de hit marcado com Bounty SHALL usar o bônus total do charm quando o nível de dano do
Bounty Talisman é desconhecido (D-010g) e a linha de charm do mob só tem procs marcados, com a
âncora de HP admitindo mais de um par (bônus de classe, nível): todo hit marcado desse mob usa o
primeiro par admitido, e todos reproduzem o mesmo total medido pelo charm. Os demais hits com
Bounty SHALL continuar sem original, e o bônus de classe da sessão MUST NOT mudar.

#### Scenario: Harpy no mesmo nível dos outros mobs do cast

- **GIVEN** `ranking sorcerer nov24` S0 (24/Nov/2026), freeze charm do harpy sempre marcado (471,
  base por HP 425/426)
- **WHEN** `11:46:56` reverte o Death Echo
- **THEN** `harpy 802` e `crape man 788` SHALL dar o mesmo original death 686

### Requirement: A prova do eco usa o crítico da própria magia

Quando a sessão já tem crítico inferido para uma spell multiestágio confirmada por reversão elemental (M-016d-1), o motor SHALL provar o estágio atrasado com esse crítico, e não com o chute global do bootstrap. Para isso SHALL remontar os turnos uma única vez, depois do primeiro refino do crítico por componente e antes das inferências de sessão que dependem dos turnos resolvidos. A fração, os delays e a tolerância da prova MUST NOT mudar.

#### Scenario: eco crítico em mob com pouca vida fica no Death Echo

- **WHEN** o motor classifica `abzythomas` S3 (20/Dez/2026) 19:02:12, com explosão `roaming dread 2495` e eco `roaming dread 1326` crítico com omega
- **THEN** o turno SHALL ser auto ataque com 1 hit e Death Echo com 16, e o turno de 19:02:15 SHALL ser auto ataque com 1 hit e Great Death Beam com 8

#### Scenario: eco crítico não vira auto ataque da magia seguinte

- **WHEN** o motor classifica `abzythomas` S3 19:29:06 e 19:29:09
- **THEN** o Death Echo SHALL ter 17 hits, com o `roaming dread 1326`, e o Great Death Beam SHALL ter 7 hits sem auto ataque

#### Scenario: crítico da magia desconhecido

- **WHEN** a sessão não tem crítico inferido para a spell multiestágio
- **THEN** o motor MUST NOT remontar os turnos

#### Scenario: separação igual não muda nada

- **WHEN** a remontagem produz os mesmos turnos, estágios e golpes finais da primeira montagem
- **THEN** o motor SHALL seguir com o resultado da primeira passada

### Requirement: A remontagem parte de hits sem marcas da passada anterior

Antes de remontar os turnos, o motor SHALL desfazer nos hits as marcas deixadas pela primeira passada: omega ativo, estágio, cast e tier do multiestágio, e o overkill que a prova do eco tiver desfeito.

#### Scenario: omega da primeira passada não contamina a segunda

- **WHEN** o motor classifica `abzythomas` S4 (20/Dez/2026) 20:27:40 e 20:27:42
- **THEN** os turnos SHALL ser auto ataque com 1 hit e Death Echo com 18, e auto ataque com 1 hit e Hell's Core com 9

### Requirement: A segunda explosão do Death Echo pode cair em dois segundos

Depois que a potência é provada no primeiro segundo candidato, e quando o segundo seguinte também é um delay declarado no perfil (M-016d-1: `1` ou `2`), o motor SHALL levar para a mesma explosão os hits que abrem esse segundo seguinte, em ordem de log, enquanto cada hit avaliável fechar contra a primeira explosão na mesma fração, com a mesma conta de originais, omega incluído (M-016d-1a).

Quando o hit avaliável não tem na primeira explosão nenhum hit do mesmo mob e estado, o motor SHALL compará-lo com os outros mobs dela que têm o mesmo estado de crítico (crítico, Low Blow, Savage Blow e Onslaught), pelos originais e na mesma fração. Havendo hit do mesmo mob e estado, o motor MUST comparar só com ele. Hit cujo original não é conhecido SHALL contar como hit que não fecha.

A continuação SHALL parar no primeiro hit avaliável que não fecha, que tem a marca de mana do auto ataque ou que tem outro estado de crítico. Overkill SHALL acompanhar quando está entre hits da explosão, ou quando nada avaliável de outro ataque vem depois dele no mesmo segundo. Sem nenhum hit avaliável que feche, o motor MUST NOT levar nada.

A continuação MUST NOT rodar quando o primeiro segundo do eco já contém hits de outro cast, porque ali a explosão já terminou. Ela MUST NOT valer para perfil confirmado por cluster de leech (M-016e).

#### Scenario: o eco se divide entre dois segundos

- **WHEN** o Death Echo de `abzythomas` S2 15:16:32 tem sete golpes na primeira explosão, quatro metades às 15:16:33 e quatro às 15:16:34
- **THEN** o turno SHALL ser Death Echo 15, e a Energy Wave seguinte SHALL ser 15:16:35 com 5 golpes

#### Scenario: o auto ataque depois do eco não entra

- **WHEN** o Death Echo de `abzythomas` S2 15:05:56 tem o último eco (530) às 15:05:58, seguido do auto ataque de 121 no mesmo segundo
- **THEN** o 530 SHALL ficar no Death Echo, que soma 18 golpes, e o 121 SHALL abrir o turno seguinte

#### Scenario: a explosão crítica dividida continua inteira

- **WHEN** o Death Echo de `abzythomas` S1 13:12:06 tem uma metade crítica às 13:12:07 e cinco às 13:12:08
- **THEN** o turno SHALL ser AA 1 + Death Echo 16

#### Scenario: o segundo pedaço começa num mob que a primeira explosão não acertou

- **GIVEN** `abzythomas` (20/Dez/2026) 13:01:26, com nove golpes na primeira explosão, nenhum em omega bulwark, um eco às 13:01:27 e oito às 13:01:28, o primeiro deles omega bulwark 539
- **WHEN** a sessão é classificada
- **THEN** o turno SHALL ser AA 1 + Death Echo 18
- **AND** o Great Death Beam seguinte SHALL ser 13:01:29 com 8 golpes

#### Scenario: o único golpe do segundo é num mob novo

- **WHEN** o Death Echo de `ingol 3 uptime` 16:57:34 tem um carnivostrich 441 às 16:57:36, mob ausente da primeira explosão
- **THEN** o turno SHALL ser Death Echo 6, e 16:57:36 SHALL NOT ser um turno próprio

#### Scenario: golpe de outra magia em mob novo não entra

- **GIVEN** `abzythomas` (20/Dez/2026) 13:06:56, seguido às 13:06:58 de um omega bulwark 1936, que não é a metade da primeira explosão
- **WHEN** a sessão é classificada
- **THEN** o 1936 SHALL NOT entrar no Death Echo

### Requirement: Dano na mesma criatura SHALL provar o estágio atrasado quando o leech não basta

Para spell com confirmação por cluster de leech, quando essa prova não encontra o estágio atrasado, o motor SHALL aceitar pelo menos 2 golpes que não matam, no segundo avaliado, cada um com a mesma fração declarada do dano de um golpe da primeira explosão na mesma criatura e estado, com tolerância de `±1`. Os golpes principais entre o primeiro e o último provados, em ordem de log, SHALL acompanhar o estágio, inclusive os que matam. A prova por leech SHALL continuar rodando primeiro.

#### Scenario: Vida cheia esconde o leech da segunda explosão

- **GIVEN** `56d2bb5f` (08/Dez/2026) `19:55:52`, com `crypt fiend` 2543 na primeira explosão e 1273 um segundo depois
- **WHEN** a sessão é classificada
- **THEN** `19:55:52` resolve como AA 432 + Spiritual Outburst de 16 golpes
- **AND** `19:55:54` resolve como AA 715 + Greater Flurry of Blows de 3 golpes

#### Scenario: Golpe que mata acompanha a explosão

- **GIVEN** `56d2bb5f` `19:38:19`, com três golpes de 2166 provados, e entre eles 1428, que mata, e 2116
- **WHEN** a sessão é classificada
- **THEN** o Spiritual Outburst fica com 13 golpes
- **AND** `19:38:21` resolve como Greater Flurry of Blows de 5 golpes, sem AA

#### Scenario: Prova por leech preservada

- **WHEN** `monk 2` S0 `07:19:35` e `07:19:56` são classificados
- **THEN** as contagens continuam AA 1 + 10 golpes e AA 1 + 11 golpes

### Requirement: A segunda explosão do Death Echo SHALL poder começar no segundo da fala

Quando a primeira explosão tem golpes no segundo anterior à fala, o motor SHALL aceitar o começo da segunda no segundo da fala, desde que ela tenha pelo menos dois golpes inteiros e todos valham a metade do dano de um golpe do mesmo mob e estado da primeira.

#### Scenario: a explosão atravessa a virada do segundo

- **WHEN** o motor classifica `4faa5e8c` 09:40:07 e `c0676ff2` 17:44:06
- **THEN** os turnos SHALL ser AA 1 + Death Echo 16 e Death Echo 10

### Requirement: O auto ataque que abre a janela MUST NOT recusar eco provado

Quando o único par de um golpe do eco na primeira explosão é o golpe que abre a janela, e esse golpe não provou eco algum, o golpe SHALL ficar na segunda explosão se tem o mesmo estado de crítico e o mesmo original de um golpe já provado dela.

#### Scenario: auto ataque sem marca no mesmo mob do eco

- **WHEN** o motor classifica `zunino turnos errados` S1 07:51:21, com auto ataque `walking dread 110`, eco `556`, `464` e `430` e original 435 nos três
- **THEN** o turno SHALL ser AA 1 + Death Echo 6, e 07:51:23 SHALL ser AA 1 + Great Death Beam 4

### Requirement: A prova do eco SHALL considerar omega, golpe cortado e marca retirada

O nível comum da primeira explosão SHALL aceitar a leitura com omega. Golpe que o leech prova cortado MUST NOT votar na comparação das explosões. Quando a prova falha e D-011c retira uma marca de morte, o motor SHALL tentar a mesma fala mais uma vez, e só uma.

#### Scenario: golpes com +6% nas duas explosões

- **WHEN** o motor classifica `abzythomas` S4 20:26:48
- **THEN** o turno SHALL ser AA 1 + Death Echo 13

#### Scenario: marca de morte retirada

- **WHEN** o motor classifica `db1ae26a` 07:31:02 e 07:40:55
- **THEN** os turnos SHALL ser Death Echo 4 e Death Echo 9

### Requirement: O primeiro golpe sem etiqueta SHALL ser comparado com a primeira explosão

Ao decidir se o primeiro golpe do turno é auto ataque, o motor SHALL compará-lo com o mesmo mob da primeira explosão no mesmo segundo, como se fosse dela.

#### Scenario: auto ataque no mesmo mob da explosão

- **WHEN** o motor classifica `8c982fe4` 07:12:57, com `crypt construct 117` e `crypt construct 872`
- **THEN** o turno SHALL ser AA 1 + Death Echo 5

### Requirement: O leech dos golpes provados SHALL definir o tamanho da segunda explosão do Spiritual Outburst

Depois de provar a segunda explosão por leech ou por dano, o motor SHALL testar os trechos contíguos do mesmo segundo que contêm todos os golpes provados. Quando um único trecho tem o tamanho que o leech dos provados aceita como número de alvos, todos os seus golpes SHALL ficar na explosão, inclusive os que matam, os sem leech e os de criatura que a primeira explosão não acertou. Com nenhum ou mais de um trecho, a explosão MUST ficar só com os golpes provados. A regra MUST NOT valer para spell de confirmação elemental.

#### Scenario: parte da explosão ficava no turno seguinte

- **WHEN** o motor classifica `a017eefa` 23:42:13 e 23:42:15
- **THEN** 23:42:13 SHALL ser AA 1 + Spiritual Outburst 16
- **AND** 23:42:15 SHALL ser AA 1 + Greater Flurry of Blows 6

#### Scenario: auto ataque engolido volta ao turno seguinte

- **WHEN** o motor classifica `5b699d54` 23:02:46 e 23:02:48
- **THEN** os turnos SHALL ser AA 1 + Spiritual Outburst 16 e AA 1 + Thousand Fist Blows 9

