# Regras do classificador

<!-- rule-index:start -->
## Índice de regras

Índice de navegação, gerado a partir das definições abaixo; não é regra. Toda regra com ID
aparece uma vez. Linha = linha da definição neste arquivo. `M-031` tem duas definições
(Divine Grenade e Cardinalidade por vocação) e aparece com as duas.

| ID | Tema | Seção | Linha |
|---|---|---|---|
| R-001 | Dados observados | [1. Finalidade do classificador](#1-finalidade-do-classificador) | 337 |
| R-002 | Fontes | [1. Finalidade do classificador](#1-finalidade-do-classificador) | 338 |
| R-003 | Fatos e inferências | [1. Finalidade do classificador](#1-finalidade-do-classificador) | 339 |
| R-004 | Regra normativa | [1. Finalidade do classificador](#1-finalidade-do-classificador) | 340 |
| R-005 | Vocabulário | [1. Finalidade do classificador](#1-finalidade-do-classificador) | 341 |
| M-001 | Duração | [Ciclo de ataque](#ciclo-de-ataque) | 347 |
| M-002 | Um AA por ciclo | [Ciclo de ataque](#ciclo-de-ataque) | 348 |
| M-003 | Cooldown | [Ciclo de ataque](#ciclo-de-ataque) | 349 |
| M-004 | Ordem | [Ciclo de ataque](#ciclo-de-ataque) | 350 |
| M-005 | Timestamp | [Ciclo de ataque](#ciclo-de-ataque) | 351 |
| M-006 | Single-target | [Topologia das ações](#topologia-das-ações) | 355 |
| M-007 | Área | [Topologia das ações](#topologia-das-ações) | 356 |
| M-008 | Área unitária | [Topologia das ações](#topologia-das-ações) | 357 |
| M-009 | Boss único | [Topologia das ações](#topologia-das-ações) | 358 |
| M-009a | Detecção de boss por-mob via ausência de artigo | [Topologia das ações](#topologia-das-ações) | 359 |
| M-010 | Cardinalidade | [Topologia das ações](#topologia-das-ações) | 384 |
| M-011 | Cast concreto | [Spells](#spells) | 388 |
| M-011a | Chat salvo mais de uma vez | [Spells](#spells) | 389 |
| M-012 | Momento do impacto | [Spells](#spells) | 393 |
| M-013 | Janela | [Spells](#spells) | 394 |
| M-013a | A ação é escolhida sobre os hits DO COMPONENTE | [Spells](#spells) | 395 |
| M-013b | Desempate entre partições quando a ação é posterior a TODOS os seus hits | [Spells](#spells) | 396 |
| M-013c | Falsificado: a folga de +1 s NÃO pode restringir a escolha da ação. | [Spells](#spells) | 397 |
| M-014 | Empate | [Spells](#spells) | 398 |
| M-015 | Um cast, um componente | [Spells](#spells) | 399 |
| M-016 | Cura e suporte | [Spells](#spells) | 400 |
| M-016a | Shared Conservation e dono do log | [Spells](#spells) | 401 |
| M-016b | Cura de poção não é evidência de cast | [Spells](#spells) | 402 |
| M-016b-1 | Dono do log pela proporção de acerto | [Spells](#spells) | 403 |
| M-016c | Incantações `adori` ignoradas | [Spells](#spells) | 404 |
| M-016d | Spells multiestágio (mecanismo geral) | [Spells](#spells) | 405 |
| M-016d-1 | Death Echo | [Spells](#spells) | 407 |
| M-016d-1a | Contradição × evidência ausente na confirmação do estágio | [Spells](#spells) | 437 |
| M-016d-1b | A via elemental pertence a quem declara confirmação elemental | [Spells](#spells) | 652 |
| M-016d-1c | Segundo candidato só de overkill | [Spells](#spells) | 435 |
| M-016e | Spiritual Outburst multiestágio | [Spells](#spells) | 654 |
| M-016e-gate | Isenção do veto same-mob para estágio ainda não atribuído | [Spells](#spells) | 685 |
| M-016f | Sweeping Takedown bate duas vezes | [Spells](#spells) | 704 |
| M-017 | Sinal de execução | [Runas](#runas) | 2498 |
| M-017a | Runa cuja contagem não baixou é só tentativa | [Runas](#runas) | 2499 |
| M-017b | Runa em log sem linha de uso | [Runas](#runas) | 2500 |
| M-018 | Dano confirmado | [Runas](#runas) | 2501 |
| M-018a | Precedência do `Using` | [Runas](#runas) | 2502 |
| M-019 | Conflito com spell | [Runas](#runas) | 2503 |
| M-020 | Tentativa sem dano | [Runas](#runas) | 2504 |
| M-021 | Runas ignoradas | [Runas](#runas) | 2505 |
| M-022 | Runa desconhecida | [Runas](#runas) | 2527 |
| M-023 | Janela de explosão | [Divine Grenade](#divine-grenade) | 2542 |
| M-024 | Um impacto | [Divine Grenade](#divine-grenade) | 2543 |
| M-025 | Uma atribuição | [Divine Grenade](#divine-grenade) | 2544 |
| M-026 | Boss | [Divine Grenade](#divine-grenade) | 2545 |
| M-027 | Cast sem dano | [Divine Grenade](#divine-grenade) | 2546 |
| M-028 | Chat prioritário | [Divine Grenade](#divine-grenade) | 2547 |
| M-029 | Turno do cast | [Divine Grenade](#divine-grenade) | 2548 |
| M-030 | Bloco contíguo | [Divine Grenade](#divine-grenade) | 2549 |
| M-031 | Granada distinta do spell (mesmo original = mesmo componente) / Topologia do AA por vocação | [Divine Grenade](#divine-grenade) / [Cardinalidade por vocação e por turno](#cardinalidade-por-vocação-e-por-turno) | 2551, 2558 |
| M-032 | Cardinalidade de AA por turno | [Cardinalidade por vocação e por turno](#cardinalidade-por-vocação-e-por-turno) | 2559 |
| M-033 | Runa single-target por turno | [Cardinalidade por vocação e por turno](#cardinalidade-por-vocação-e-por-turno) | 2560 |
| M-034 | Tiers de bônus do Executioner's Throw | [Spells](#spells) | 731 |
| M-034a | O tier de mastery do Executioner's Throw é cravado pelo TETO DE ALVOS do cast | [Spells](#spells) | 739 |
| M-034b | Tier pelo leech, teto de alvos como veto e o turno todo overkill (21/Set/2026, decisão … | [Spells](#spells) | 759 |
| M-034c |  | [Spells](#spells) | 779 |
| M-035 | Sub-linhas central/side de beams de sorcerer | [Spells](#spells) | 809 |
| M-035a | A isenção de beam vale só dentro da fração declarada | [Spells](#spells) | 831 |
| M-035b | O dano real de overkill provado pelo leech põe o overkill no nível da sua sub-linha | [Spells](#spells) | 837 |
| M-036 | Bônus de dano do player contra classe de bestiário | [Spells](#spells) | 945 |
| M-036a | O bônus de classe infla o dano exibido, não o leech | [Spells](#spells) | 1053 |
| M-036b | Bônus de classe pelos hits com prey | [Spells](#spells) | 1097 |
| M-036c | Os candidatos do bônus de classe vêm das armas e do reshape | [Spells](#spells) | 1145 |
| M-037 | Decay de cadeia de Chained Penance (mecânica declarada, não reconstruída) | [Spells](#spells) | 1190 |
| M-037a | Lightning é magia em cadeia | [Spells](#spells) | 1220 |
| M-038 | Dano de field/DoT não é hit principal | [Runas](#runas) | 2506 |
| M-038a | Leech maior que o próprio dano não é evidência de hit real | [Runas](#runas) | 2513 |
| M-038b | Fogo no chão sem uso de runa no log | [Runas](#runas) | 2514 |
| M-038c | Fogo do fire elemental | [Runas](#runas) | 2519 |
| M-039 | Perk omega (bônus de dano por vida baixa do alvo) | [Spells](#spells) | 1236 |
| M-039a |  | [Spells](#spells) | 1398 |
| M-039b |  | [Spells](#spells) | 1433 |
| M-039c |  | [Spells](#spells) | 1471 |
| M-039d | O valor do omega é da arma e do reshape, cravado por sessão | [Spells](#spells) | 1509 |
| M-039e | Omega dentro do beam: cada sub-linha tem o seu nível | [Spells](#spells) | 1555 |
| M-039f | Omega de paladin pelo dano em área | [Spells](#spells) | 1604 |
| M-040 | Perk de pierce físico da arma (invisível ao dano de charm) | [Spells](#spells) | 1629 |
| M-040-nota | O eixo holy fica fora, e por quê. | [Spells](#spells) | 1730 |
| M-040a | Perk de death pierce da arma (invisível ao dano de charm) | [Spells](#spells) | 1751 |
| M-040b | Pierce elemental de wand e rod pelos valores das armas | [Spells](#spells) | 1806 |
| M-040c | Pierce holy da arma do paladin | [Spells](#spells) | 1735 |
| M-041 | Postura de knight: três estados de dano, dirigidos por cast | [Spells](#spells) | 1856 |
| M-041-nota | Pendências declaradas. | [Spells](#spells) | 1955 |
| M-042 | Combat Mastery: escada de dano por vida faltante do alvo (declarada, não revertida) | [Spells](#spells) | 1969 |
| M-042a |  | [Spells](#spells) | 2071 |
| M-042b | Sob escada, o perk omega só é provável acima do TETO SUPERIOR. | [Spells](#spells) | 2113 |
| M-042c | Combat Mastery fica fora da base do leech; o leech diz o degrau de cada hit. | [Spells](#spells) | 2144 |
| M-042d | Degraus entre golpes iguais | [Spells](#spells) | 2184 |
| M-043 | Estância elemental de sorcerer e conversão do próximo cast | [Spells](#spells) | 2191 |
| M-043a | Estância inferida pelo dano, sem herança | [Spells](#spells) | 2272 |
| M-044 | Bônus do Terra/Ice Burst: nível por sessão | [Spells](#spells) | 2335 |
| M-045 | Perk alpha: mais dano contra alvo com vida alta, detectado por sessão | [Spells](#spells) | 2357 |
| M-046 | Teto de alvos das magias de área do EK | [Spells](#spells) | 2468 |
| M-046a | Forked Glacier | [Spells](#spells) | 2490 |
| M-047 | Perk de +3% contra Sinister Embraced, detectado por sessão | [Spells](#spells) | 2444 |
| M-048 | Bônus do monk na party, Virtue of Justice | [Spells](#spells) | 2420 |
| M-049 | Swift Foot reduz o dano do paladin | [Spells](#spells) | 2430 |
| D-001 | Dano efetivo | [Glossário de leech](#glossário-de-leech) | 2572 |
| D-002 | Dano original | [Glossário de leech](#glossário-de-leech) | 2573 |
| D-003 | Elemental | [Glossário de leech](#glossário-de-leech) | 2574 |
| D-004 | Físico | [Glossário de leech](#glossário-de-leech) | 2575 |
| D-005 | Comparabilidade | [Glossário de leech](#glossário-de-leech) | 2576 |
| D-006 | Evidência ausente | [Glossário de leech](#glossário-de-leech) | 2577 |
| D-007 | Crit-state | [Glossário de leech](#glossário-de-leech) | 2578 |
| D-008 | Low Blow | [Glossário de leech](#glossário-de-leech) | 2579 |
| D-008a | Savage Blow | [Glossário de leech](#glossário-de-leech) | 2580 |
| D-008b | Bônus do Savage Blow no crítico | [Glossário de leech](#glossário-de-leech) | 2581 |
| D-009 | Onslaught | [Glossário de leech](#glossário-de-leech) | 2586 |
| D-009a | Reversão de Onslaught | [Glossário de leech](#glossário-de-leech) | 2587 |
| D-010 | Modificadores | [Glossário de leech](#glossário-de-leech) | 2588 |
| D-010a | Pipeline discreto de dano elemental | [Glossário de leech](#glossário-de-leech) | 2590 |
| D-010b | Pipeline discreto de dano físico | [Glossário de leech](#glossário-de-leech) | 2649 |
| D-010c | Modificador efetivo por pierce/Expose Weakness | [Glossário de leech](#glossário-de-leech) | 2691 |
| D-010c-nota | Limitação conhecida e aceita: `active elemental amplification` bugada no jogo (pierce 0%). | [Glossário de leech](#glossário-de-leech) | 2712 |
| D-010d | Originais pós-crítico e dano base normalizado | [Glossário de leech](#glossário-de-leech) | 2714 |
| D-010e | Proibição de média física para hit individual | [Glossário de leech](#glossário-de-leech) | 2716 |
| D-010f | Reversão de Perfect Shot (vale nos DOIS eixos) | [Glossário de leech](#glossário-de-leech) | 2718 |
| D-010g | Bounty Talisman: fato, grade e bônus de dano pós-mitigation | [Glossário de leech](#glossário-de-leech) | 2726 |
| D-010g-1 | Teto de mana e ramo de Mana Leech do fallback (emenda de 21/Set/2026, change … | [Glossário de leech](#glossário-de-leech) | 2889 |
| D-010g-2 | Conferência pelo dano mostrado com Bounty de nível desconhecido | [Glossário de leech](#glossário-de-leech) | 2917 |
| D-010g-3 | Bounty elite: −25% de dano no mob da bounty | [Glossário de leech](#glossário-de-leech) | 2949 |
| D-010g-4 | Bounty elite sem a marca e nível pelo dano em área | [Glossário de leech](#glossário-de-leech) | 2981 |
| D-010h | Crítico de AA single-target é rolagem alta, não multiplicador (21/Set/2026, fato de … | [Glossário de leech](#glossário-de-leech) | 3016 |
| D-010i | Multiplicadores finais em sequência | [Glossário de leech](#glossário-de-leech) | 3024 |
| D-010j | Passo do crítico no eixo elemental: CEIL com multiplicador por componente | [Glossário de leech](#glossário-de-leech) | 3053 |
| D-010k | Crítico do auto ataque de paladin medido em golpes com Low Blow | [Glossário de leech](#glossário-de-leech) | 3114 |
| D-011 | Overkill | [Glossário de leech](#glossário-de-leech) | 3135 |
| D-011a | Atribuição de XP exige continuidade causal | [Glossário de leech](#glossário-de-leech) | 3136 |
| D-011b | Charm que mata fica com a XP (emenda de D-011a, 21/Set/2026, decisão do usuário) | [Glossário de leech](#glossário-de-leech) | 3211 |
| D-011c |  | [Glossário de leech](#glossário-de-leech) | 3224 |
| D-011d | Morte de criatura que não dá XP | [Glossário de leech](#glossário-de-leech) | 3268 |
| D-011e | Morte escondida como último recurso do turno | [Glossário de leech](#glossário-de-leech) | 3294 |
| D-011f | Morte sem leech no meio da explosão do Death Echo | [Glossário de leech](#glossário-de-leech) | 3335 |
| D-011g | Leech impossível prova a morte em log sem XP | [Glossário de leech](#glossário-de-leech) | 3310 |
| D-012 | Herança de overkill | [Glossário de leech](#glossário-de-leech) | 3345 |
| D-012a | Turno 100% overkill não admite fronteira sem evidência independente | [Glossário de leech](#glossário-de-leech) | 3346 |
| D-012b | Nota de implementação: por que a invalidação NÃO vai no teste de leech. | [Glossário de leech](#glossário-de-leech) | 3356 |
| D-013 | Leech | [Glossário de leech](#glossário-de-leech) | 3372 |
| D-014 | Leech secundário | [Glossário de leech](#glossário-de-leech) | 3373 |
| D-015 | Associação | [Glossário de leech](#glossário-de-leech) | 3374 |
| D-016 | Regime temporal de modificadores | [Glossário de leech](#glossário-de-leech) | 3375 |
| D-016a | A última visita ao jogo corrige o cabeçalho | [Glossário de leech](#glossário-de-leech) | 3377 |
| D-017 | Escopo transitório de revisão (CONDIÇÃO EXPIRADA em 09/Ago/2026) | [Glossário de leech](#glossário-de-leech) | 3379 |
| D-017a | D-017 nunca foi gate de invariante mecânico | [Glossário de leech](#glossário-de-leech) | 3383 |
| D-017b | D-016 é auditada nos dois sentidos | [Glossário de leech](#glossário-de-leech) | 3387 |
| D-018 | Desempate entre AA single-target e spell | [Glossário de leech](#glossário-de-leech) | 3388 |
| D-019 | Leech absoluto sob overkill | [Glossário de leech](#glossário-de-leech) | 3389 |
| D-020 | Fontes conhecidas de leech do personagem | [Glossário de leech](#glossário-de-leech) | 3391 |
| D-020a | Grade de imbuement restrita a Powerful (premissa de personagem, não regra de jogo) | [Glossário de leech](#glossário-de-leech) | 3397 |
| D-021 | Minor charms de leech por mob | [Glossário de leech](#glossário-de-leech) | 3399 |
| D-021a | Detecção de mob candidato a minor charm por evidência turn-local | [Glossário de leech](#glossário-de-leech) | 3401 |
| D-022 | Leech efetivo por hit | [Glossário de leech](#glossário-de-leech) | 3473 |
| D-022a | Perk pré-cutoff de Mana Leech em hits com Expose Weakness | [Glossário de leech](#glossário-de-leech) | 3486 |
| D-022b | Bounty Talisman: bônus aditivo de Life Leech por hit | [Glossário de leech](#glossário-de-leech) | 3554 |
| D-023 | Fórmula de diluição do leech por quantidade de hits | [Glossário de leech](#glossário-de-leech) | 3636 |
| D-024 | Candidato de cardinalidade por leech | [Glossário de leech](#glossário-de-leech) | 3675 |
| D-024a | Proibição de N por mob distinto | [Glossário de leech](#glossário-de-leech) | 3691 |
| D-024b | Alvo invisível | [Glossário de leech](#glossário-de-leech) | 3693 |
| D-025 | Reconstrução de dano real por leech | [Glossário de leech](#glossário-de-leech) | 3697 |
| D-026 | Proibição de razão sob overkill | [Glossário de leech](#glossário-de-leech) | 3733 |
| D-027 | Associação de leech ao hit ofensivo | [Glossário de leech](#glossário-de-leech) | 3735 |
| D-028 | Independência entre leech e mitigação física | [Glossário de leech](#glossário-de-leech) | 3737 |
| D-029 | Leech por cardinalidade é independente do tipo de componente | [Glossário de leech](#glossário-de-leech) | 3739 |
| D-030 | Fallback global de `utevo grav san` por dano/leech | [Glossário de leech](#glossário-de-leech) | 3741 |
| D-030a | `utevo grav san` de 30/Nov a 14/Dez/2026 | [Glossário de leech](#glossário-de-leech) | 3799 |
| D-030b | Prova de charm no regime antigo do tapete | [Glossário de leech](#glossário-de-leech) | 3894 |
| T-001 | Ordem | [4. Formação dos turnos](#4-formação-dos-turnos) | 3914 |
| T-001a |  | [4. Formação dos turnos](#4-formação-dos-turnos) | 3915 |
| T-002 | Janela mecânica | [4. Formação dos turnos](#4-formação-dos-turnos) | 3938 |
| T-002a | Rollover de spell/runa como último recurso | [4. Formação dos turnos](#4-formação-dos-turnos) | 3944 |
| T-002b | Turno com duas falas | [4. Formação dos turnos](#4-formação-dos-turnos) | 3955 |
| T-003 | Preservar linhas | [4. Formação dos turnos](#4-formação-dos-turnos) | 3969 |
| T-004 | Um componente por hit | [4. Formação dos turnos](#4-formação-dos-turnos) | 3970 |
| T-005 | Combinações permitidas | [4. Formação dos turnos](#4-formação-dos-turnos) | 3971 |
| T-006 | Combinação proibida | [4. Formação dos turnos](#4-formação-dos-turnos) | 3982 |
| T-007 | Turno parcial | [4. Formação dos turnos](#4-formação-dos-turnos) | 3983 |
| T-007a | Fim do chat | [4. Formação dos turnos](#4-formação-dos-turnos) | 3984 |
| S-001 | Objetivo | [Fase 1 — Segmentar](#fase-1--segmentar) | 3990 |
| S-002 | Independência | [Fase 1 — Segmentar](#fase-1--segmentar) | 3991 |
| S-003 | Todos os cortes | [Fase 1 — Segmentar](#fase-1--segmentar) | 3992 |
| S-004 | Interseção | [Fase 1 — Segmentar](#fase-1--segmentar) | 3993 |
| S-004a | Exatidão same-mob/same-estado | [Fase 1 — Segmentar](#fase-1--segmentar) | 3994 |
| S-004b | Classes de diagnóstico determinístico (contradição × evidência ausente) | [Fase 1 — Segmentar](#fase-1--segmentar) | 3995 |
| S-004c | Omega é estado do hit no gate de exatidão same-mob, e a folga é último recurso | [Fase 1 — Segmentar](#fase-1--segmentar) | 3996 |
| S-004c-nota | Limitação conhecida e aceita: o modelo de omega não é exato. | [Fase 1 — Segmentar](#fase-1--segmentar) | 3997 |
| S-005 | Fronteira obrigatória | [Fase 1 — Segmentar](#fase-1--segmentar) | 3998 |
| S-006 | Blocos unitários | [Fase 1 — Segmentar](#fase-1--segmentar) | 3999 |
| S-007 | Físico | [Fase 1 — Segmentar](#fase-1--segmentar) | 4000 |
| S-007a | Tolerância cross-hit na interseção física | [Fase 1 — Segmentar](#fase-1--segmentar) | 4024 |
| S-007b | Eixo do bloco de AA é inferido por sessão (munição de área elemental) | [Fase 1 — Segmentar](#fase-1--segmentar) | 4002 |
| S-007c | AA de sorcerer e druid não é conferido como físico | [Fase 1 — Segmentar](#fase-1--segmentar) | 4017 |
| S-008 | Crit-state misto | [Fase 1 — Segmentar](#fase-1--segmentar) | 4058 |
| S-009 | Cardinalidade | [Fase 1 — Segmentar](#fase-1--segmentar) | 4059 |
| S-010 | Cooldown | [Fase 1 — Segmentar](#fase-1--segmentar) | 4060 |
| S-011 | Resultado | [Fase 1 — Segmentar](#fase-1--segmentar) | 4061 |
| S-012 | Sem pontuação somada | [Escolha da partição](#escolha-da-partição) | 4117 |
| S-013 | Sem fallback legado | [Escolha da partição](#escolha-da-partição) | 4118 |
| S-014 | Cardinalidade por leech | [Escolha da partição](#escolha-da-partição) | 4119 |
| S-014a | Proibição de N por mob distinto na segmentação | [Escolha da partição](#escolha-da-partição) | 4131 |
| S-014b | Topologia não redefine N_leech | [Escolha da partição](#escolha-da-partição) | 4133 |
| S-014c | Cardinalidade por leech não tem gate de tamanho mínimo | [Escolha da partição](#escolha-da-partição) | 4135 |
| S-014d | Anomalia de leech deve ser demonstrada mecanicamente | [Escolha da partição](#escolha-da-partição) | 4144 |
| S-014e | N_leech é o maior N sem contradição; virtual-zero só até lá e só com kill real | [Escolha da partição](#escolha-da-partição) | 4146 |
| S-014f | Em turno integralmente de boss, a cardinalidade por leech é evidência … | [Escolha da partição](#escolha-da-partição) | 4237 |
| S-014g | Golpe que mata não é a única confirmação de uma magia que não é a dele | [Escolha da partição](#escolha-da-partição) | 4257 |
| S-014h | Um só golpe exato, como último recurso | [Escolha da partição](#escolha-da-partição) | 4276 |
| S-015 | Dano parecido com cardinalidade distinta | [Escolha da partição](#escolha-da-partição) | 4289 |
| S-016 | Limite do leech | [Escolha da partição](#escolha-da-partição) | 4291 |
| S-017 | Cardinalidade por leech quando originais físicos estão indisponíveis | [Escolha da partição](#escolha-da-partição) | 4297 |
| S-018 | Fronteira geral por leech em todos os resolvedores | [Escolha da partição](#escolha-da-partição) | 4309 |
| S-019 | Ausência de originais não desativa leech | [Escolha da partição](#escolha-da-partição) | 4323 |
| S-020 | Bracketing same-mob por leech absoluto, último desempate antes de declarar ambíguo | [Escolha da partição](#escolha-da-partição) | 4325 |
| S-020a | Fallback por núcleo estável de leech absoluto quando falta âncora same-mob | [Escolha da partição](#escolha-da-partição) | 4340 |
| S-020b | Só canal discriminante vota; canal sem poder de resolução se abstém | [Escolha da partição](#escolha-da-partição) | 4361 |
| H-001 | Homogeneidade determinística de componentes elementais não-overkill | [Homogeneidade determinística de componentes](#homogeneidade-determinística-de-componentes) | 4392 |
| H-002 | Cast concreto não vence contra contradição mecânica | [Homogeneidade determinística de componentes](#homogeneidade-determinística-de-componentes) | 4394 |
| H-003 | Invariante de bloco único grande | [Homogeneidade determinística de componentes](#homogeneidade-determinística-de-componentes) | 4396 |
| H-004 | Homogeneidade e leech são globais | [Homogeneidade determinística de componentes](#homogeneidade-determinística-de-componentes) | 4398 |
| H-005 | A ordem AA→spell desempata, não cria AA fantasma (converso de H-001/H-002) | [Homogeneidade determinística de componentes](#homogeneidade-determinística-de-componentes) | 4416 |
| H-005-nota |  | [Homogeneidade determinística de componentes](#homogeneidade-determinística-de-componentes) | 4456 |
| H-005a | alínea de H-005: separação de timing | [Homogeneidade determinística de componentes](#homogeneidade-determinística-de-componentes) | 4416 |
| H-005b | alínea de H-005: crit-state distinto | [Homogeneidade determinística de componentes](#homogeneidade-determinística-de-componentes) | 4416 |
| H-005c | alínea de H-005: dano original distinto | [Homogeneidade determinística de componentes](#homogeneidade-determinística-de-componentes) | 4416 |
| H-005d | alínea de H-005: salto de razão de leech | [Homogeneidade determinística de componentes](#homogeneidade-determinística-de-componentes) | 4416 |
| H-005e | O leech observado declara em quantos alvos o hit bateu (inversão de D-023) | [Homogeneidade determinística de componentes](#homogeneidade-determinística-de-componentes) | 4468 |
| H-005e-nota | Canal que não fala não anula o hit (21/Set/2026) | [Homogeneidade determinística de componentes](#homogeneidade-determinística-de-componentes) | 4564 |
| H-005f |  | [Homogeneidade determinística de componentes](#homogeneidade-determinística-de-componentes) | 4571 |
| H-005g | Low Blow misto no MESMO mob é fronteira de componente (último recurso) | [Homogeneidade determinística de componentes](#homogeneidade-determinística-de-componentes) | 4663 |
| N-001 | Segmentação imutável | [Fase 2 — Nomear](#fase-2--nomear) | 4754 |
| N-002 | AA | [Fase 2 — Nomear](#fase-2--nomear) | 4755 |
| N-003 | Spell | [Fase 2 — Nomear](#fase-2--nomear) | 4756 |
| N-004 | Granada | [Fase 2 — Nomear](#fase-2--nomear) | 4757 |
| N-005 | Runa | [Fase 2 — Nomear](#fase-2--nomear) | 4758 |
| N-006 | Não resolvido | [Fase 2 — Nomear](#fase-2--nomear) | 4759 |
| N-007 | Uma ação por componente | [Fase 2 — Nomear](#fase-2--nomear) | 4760 |
| N-008 | Um componente por ação | [Fase 2 — Nomear](#fase-2--nomear) | 4761 |
| N-008a | A exclusividade é cross-turno e vale para as três naturezas de ação | [Fase 2 — Nomear](#fase-2--nomear) | 4762 |
| N-009 | Nome concreto | [Fase 2 — Nomear](#fase-2--nomear) | 4763 |
| N-010 | Token genérico | [Fase 2 — Nomear](#fase-2--nomear) | 4764 |
| N-011 | Exclusividade | [Fase 2 — Nomear](#fase-2--nomear) | 4765 |
| V-001 | usar originais físicos para AA e Ethereal Barrage e originais holy/elementais para … | [RP em pack](#rp-em-pack) | 4774 |
| V-002 | variação física de AA entre mobs não cria novos componentes quando os intervalos ainda … | [RP em pack](#rp-em-pack) | 4775 |
| V-003 | spell ou runa podem coexistir com granada no mesmo turno, mas runa e spell não podem … | [RP em pack](#rp-em-pack) | 4776 |
| V-004 | all-arrow com cast próximo não vira automaticamente all-spell. | [RP em pack](#rp-em-pack) | 4777 |
| V-005 | prefixo fisicamente coerente permanece AA mesmo quando o sufixo é spell. | [RP em pack](#rp-em-pack) | 4778 |
| V-006 | cada ação concreta produz no máximo um hit no boss. | [Boss e alvo único](#boss-e-alvo-único) | 4782 |
| V-007 | dois hits no mesmo timestamp podem ser AA → spell, nunca dois hits da mesma ação … | [Boss e alvo único](#boss-e-alvo-único) | 4783 |
| V-008 | um terceiro hit compatível com granada pode formar AA → spell → granada. | [Boss e alvo único](#boss-e-alvo-único) | 4784 |
| V-009 | cooldown pode produzir turnos sem AA, como granada → spell. | [Boss e alvo único](#boss-e-alvo-único) | 4785 |
| V-010 | hit posterior não pode virar segundo AA por falta de outra ação conhecida. | [Boss e alvo único](#boss-e-alvo-único) | 4786 |
| V-011 | posição do primeiro hit é evidência primária de AA. | [Knight, sorcerer, druid e monk — AA por posição + cardinalidade de leech](#knight-sorcerer-druid-e-monk--aa-por-posição--cardinalidade-de-leech) | 4808 |
| V-012 | fronteira de crit-state é confirmação forte. | [Knight, sorcerer, druid e monk — AA por posição + cardinalidade de leech](#knight-sorcerer-druid-e-monk--aa-por-posição--cardinalidade-de-leech) | 4809 |
| V-013 | leech é confirmação ou contradição secundária. | [Knight, sorcerer, druid e monk — AA por posição + cardinalidade de leech](#knight-sorcerer-druid-e-monk--aa-por-posição--cardinalidade-de-leech) | 4810 |
| V-014 | overkill nunca cria contradição de leech. | [Knight, sorcerer, druid e monk — AA por posição + cardinalidade de leech](#knight-sorcerer-druid-e-monk--aa-por-posição--cardinalidade-de-leech) | 4811 |
| V-015 | evidência inconclusiva gera diagnóstico; não apaga silenciosamente o AA posicional. | [Knight, sorcerer, druid e monk — AA por posição + cardinalidade de leech](#knight-sorcerer-druid-e-monk--aa-por-posição--cardinalidade-de-leech) | 4812 |
| V-015a | Cardinalidade de leech como fronteira sob overkill | [Knight, sorcerer, druid e monk — AA por posição + cardinalidade de leech](#knight-sorcerer-druid-e-monk--aa-por-posição--cardinalidade-de-leech) | 4813 |
| V-015b | O bloco de spell não é validado por origem física/elemental comum | [Knight, sorcerer, druid e monk — AA por posição + cardinalidade de leech](#knight-sorcerer-druid-e-monk--aa-por-posição--cardinalidade-de-leech) | 4814 |
| V-015c | `exori mas amp pug` (Monk) | [Knight, sorcerer, druid e monk — AA por posição + cardinalidade de leech](#knight-sorcerer-druid-e-monk--aa-por-posição--cardinalidade-de-leech) | 4815 |
| V-015d | O bloco de runa também não é validado por origem física/elemental comum (extensão de … | [Knight, sorcerer, druid e monk — AA por posição + cardinalidade de leech](#knight-sorcerer-druid-e-monk--aa-por-posição--cardinalidade-de-leech) | 4816 |
| V-016 | AA de varinha pode ser intermitente e single-target. | [Mage/druid](#magedruid) | 4820 |
| V-016a | Teto de dano do AA de mage | [Mage/druid](#magedruid) | 4821 |
| V-017 | magnitude baixa isolada só indica AA quando também for física e temporalmente coerente. | [Mage/druid](#magedruid) | 4838 |
| V-018 | não é obrigatório haver AA em todo turno de área. | [Mage/druid](#magedruid) | 4839 |
| V-018a | AA mage/druid exige evidência positiva quando há ação concreta de área | [Mage/druid](#magedruid) | 4840 |
| V-018b | Marca de mana do AA de mage/druid | [Mage/druid](#magedruid) | 4854 |
| V-019 | AA e Ethereal Barrage são componentes físicos distintos. | [Ethereal Barrage](#ethereal-barrage) | 4888 |
| V-020 | separar os blocos por timestamp, crit-state, intervalos físicos e leech, nessa ordem. | [Ethereal Barrage](#ethereal-barrage) | 4889 |
| V-021 | intervalos físicos disjuntos criam fronteira mesmo quando as médias são próximas. | [Ethereal Barrage](#ethereal-barrage) | 4890 |
| V-022 | leech só desempata quando os intervalos se sobrepõem. | [Ethereal Barrage](#ethereal-barrage) | 4891 |
| V-023 | falso candidato a granada não pode quebrar um bloco físico coerente. | [Ethereal Barrage](#ethereal-barrage) | 4892 |
| V-024 | o sinal de alinhamento cast↔turno (proximidade entre o timestamp do | [Ethereal Barrage](#ethereal-barrage) | 4893 |
| V-025 |  | [Ethereal Barrage](#ethereal-barrage) | 4912 |
| A-001 | Resolvidos | [7. Agregação e métricas](#7-agregação-e-métricas) | 4959 |
| A-002 | Não resolvidos | [7. Agregação e métricas](#7-agregação-e-métricas) | 4960 |
| A-003 | Turno misto | [7. Agregação e métricas](#7-agregação-e-métricas) | 4961 |
| A-004 | Execução sem dano | [7. Agregação e métricas](#7-agregação-e-métricas) | 4962 |
| A-005 | Dano observado | [7. Agregação e métricas](#7-agregação-e-métricas) | 4963 |
| A-006 | Dano base | [7. Agregação e métricas](#7-agregação-e-métricas) | 4964 |
| A-007 | Dano efetivo | [7. Agregação e métricas](#7-agregação-e-métricas) | 4965 |
| A-008 | Overkill | [7. Agregação e métricas](#7-agregação-e-métricas) | 4966 |
| A-009 | Turno parcial | [7. Agregação e métricas](#7-agregação-e-métricas) | 4967 |
| A-010 | Linha por ação | [7. Agregação e métricas](#7-agregação-e-métricas) | 4968 |
| U-001 | Rotação | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4972 |
| U-002 | Rótulos | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4973 |
| U-003 | Sem rótulo cru | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4974 |
| U-004 | Spells por turno | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4975 |
| U-005 | Não resolvido | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4976 |
| U-006 | Diagnóstico | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4977 |
| U-007 | Gráficos | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4978 |
| U-008 | Componentes ausentes | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4979 |
| U-009 | Drill-down | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4980 |
| U-010 | Histograma | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4981 |
| U-011 | Low Blow | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4982 |
| U-011a | Savage Blow | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4983 |
| U-012 | Onslaught puro | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4984 |
| U-013 | Combinação | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4985 |
| U-014 | Overkill | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4986 |
| U-015 | Diagnóstico obrigatório | [8. Apresentação no classificador](#8-apresentação-no-classificador) | 4987 |
| C-001 | Documentos auxiliares não são fonte paralela | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5199 |
| C-002 | Comparação não substitui regra | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5200 |
| C-003 | Parser não classifica | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5201 |
| C-004 | Spell ofensiva por tabela | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5202 |
| C-005 | Bônus de ação não é ajuste livre | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5203 |
| C-006 | Inferência global antes de turno local | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5204 |
| C-006a | Setup de leech por fase da sessão | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5271 |
| C-006b | Abstenção de canal de leech não é taxa zero | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5411 |
| C-007 | Ausência de evidência não é contradição | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5474 |
| C-008 | Procs não são hits principais | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5482 |
| C-008-nota | Overpower como testemunha (21/Set/2026, decisão do usuário) | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5475 |
| C-009 | Runa confirmada preserva fronteira, não turno novo | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5483 |
| C-010 | Cluster genérico é fallback | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5484 |
| C-011 | UI e comparação usam Unified auditável | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5485 |
| C-012 | Inferência de BM usa evidência cross-mob holy E física, combinada | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5486 |
| C-012a | Testemunha de charm decide o BM sem classificar (caminho primário quando existe) | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5488 |
| C-012b | Sem testemunha de charm, o BM é decidido primeiro pelos blocos holy exatos | [Regras consolidadas a partir do histórico Unified](#regras-consolidadas-a-partir-do-histórico-unified) | 5498 |
<!-- rule-index:end -->

## 1. Finalidade do classificador

- **R-001 — Dados observados:** usar somente ações, hits e danos presentes nos logs. Não simular ataques, dano ou rotações.
- **R-002 — Fontes:** o Server Log fornece hits, dano, runas, modificadores e leech; o Local Chat fornece casts e identidade do jogador.
- **R-003 — Fatos e inferências:** distinguir fato observado, evidência mecânica, classificação inferida e caso não resolvido.
- **R-004 — Regra normativa:** uma implementação está errada quando viola este documento, mesmo que reproduza o classificador antigo.
- **R-005 — Vocabulário:** “deve”, “não deve” e “pode” possuem sentido normativo.

## 2. Mecânica do jogo

### Ciclo de ataque

- **M-001 — Duração:** o ciclo de auto ataque dura 2 segundos.
- **M-002 — Um AA por ciclo:** não pode haver duas instâncias de AA no mesmo ciclo.
- **M-003 — Cooldown:** após um AA confirmado, hits antes do próximo ciclo não podem ser outro AA.
- **M-004 — Ordem:** em alvo único, a ordem normal é AA → spell/runa → granada.
- **M-005 — Timestamp:** hits do mesmo turno podem aparecer em segundos diferentes.

### Topologia das ações

- **M-006 — Single-target:** uma instância single-target produz no máximo um hit.
- **M-007 — Área:** uma ação de área pode produzir um ou vários hits.
- **M-008 — Área unitária:** uma ação de área que atingiu somente um alvo continua válida.
- **M-009 — Boss único:** contra boss sem artigo, cada instância de ação produz no máximo um hit.
  - **M-009a — Detecção de boss por-mob via ausência de artigo:** um mob é "boss" (para fins de
    M-009/M-010, M-026 e M-030–M-033) quando **todas** as suas ocorrências como hit principal
    aparecem **sem artigo** (`a`/`an`/`the`) no Server Log — o sinal textual direto que o próprio
    M-009 já cita. A detecção é **por-mob**, não por contagem de mobs distintos na sessão: uma
    sessão pode conter vários bosses lutados em sequência (ex.: `Echo of Ichgahal` depois
    `Bakragore`) e/ou um boss com adds (ex.: `Murcion` com `an oozing corpus`), e cada boss é
    reconhecido individualmente; `context.bossMobs` pode conter mais de um nome. Critério
    conservador: uma única ocorrência com artigo exclui o mob. **Criatura do bestiário não é boss**
    (26/Dez/2026, change `fix-mirrored-nightmare-mob-data`, decisão do usuário): mob com classe de
    bestiário na tabela do regime da sessão fica fora de `context.bossMobs` mesmo sem artigo, porque
    o jogo escreve nome no plural sem artigo. Caso-prova: `italian turnos errados` (`25/Dez/2026`)
    `19:15:51`, Energy Wave com `1259 1335 1259 1259` só em `Many faces`. Em `logs/` e
    `logs-ranking/`, `many faces` é o único nome sempre sem artigo que está na tabela. Consequência de S-016: contra um
    boss, a cardinalidade por leech **não pode** aceitar um bloco de área com 2 hits no mesmo
    boss (`N_leech=2` no mesmo alvo único) — cada hit no boss pertence a uma ação concreta
    distinta (AA, spell, runa ou granada), casada 1-a-1 por cast na ordem M-004. Um turno cujos
    hits atingem criaturas **distintas** (uma delas com artigo) não é boss-turn e mantém a
    topologia de área normal (AoE com 1 hit por criatura). Consequência adicional, em `S-014f`:
    como essa mesma detecção já força todo bloco a ter 1 hit, num turno **integralmente** de boss
    a cardinalidade por leech passa a ser evidência não-discriminante e **não veta** partição.
    Caso-prova: `RPBOSS` `17/Jun/2026`
    (Royal Paladin × Murcion) — `09:01:14`/`09:01:48`/`09:03:05`/`09:00:51` resolvem
    `AA + spell + granada` (1 hit cada), enquanto `08:59:25`/`08:59:28` (Murcion + `an elder
    bloodjaw`) permanecem AoE multi-criatura. Generaliza para sessões multi-boss:
    `essence`/`mazzerinbarrage` (Echo of Ichgahal + Bakragore).
- **M-010 — Cardinalidade:** dois hits no mesmo boss não podem ser atribuídos à mesma ação single-target apenas para evitar um componente não resolvido.

### Spells

- **M-011 — Cast concreto:** toda spell classificada deve estar ligada a uma incantação ofensiva concreta.
  - **M-011a — Chat salvo mais de uma vez (31/Dez/2026, change `close-same-mob-mismatch-turns`):** num Local Chat com mais de um cabeçalho `Channel ... saved`, a linha
    idêntica a uma linha de um salvamento anterior é cópia e não conta de novo como fala. Repetição dentro do
    mesmo salvamento continua valendo. Caso-prova: `024ea24c` `21:03:48` → `A1 + Death Echo 21` e `21:04:00` →
    `A0 + Energy Wave 11`.
- **M-012 — Momento do impacto:** alinhar a spell pelo timestamp de seus hits, não pelo primeiro hit do turno.
- **M-013 — Janela:** procurar o cast em `[impacto-1, impacto+1]`.
  - **M-013a — A ação é escolhida sobre os hits DO COMPONENTE:** M-012 já diz que o alinhamento usa o timestamp dos hits da spell, não o primeiro hit do turno; a consequência operacional é que, depois de o resolvedor decidir o corte `AA + ação`, a ação precisa ser escolhida (ou reescolhida) sobre o **bloco final**, não sobre o turno inteiro. Com o AA ainda dentro do bloco, o primeiro `seq` é o do AA, a fronteira `Using` imediatamente anterior à runa (M-017/M-018a) fica invisível e a escolha cai no desempate por distância ao centro — que pode nomear a ação legítima do turno **seguinte** e deixar a do próprio turno sem dono (M-015/N-008). Casos-prova: `ms boss` `13/Jun/2026` `22:19:21` (a runa é a `Using` de `:21`, não a de `:23`, que é de `22:19:24`); `uhax 3 ed` `03/Jul/2026` `13:44:07` (runa de `:06`, não a de `:08`, que é de `13:44:09`).
  - **M-013b — Desempate entre partições quando a ação é posterior a TODOS os seus hits:** entre duas partições que empatam em toda a evidência determinística e de leech, vence a que não precisa de uma ação posterior a **todos** os hits que ela estaria explicando — nesse caso extremo a ação não explica hit nenhum, e a única coisa que a sustenta é a folga de relógio da janela. A comparação é contra o **último** hit do bloco, nunca o primeiro: uma spell de área atravessa segundos (`t-1`/`t`/`t+1`, M-031) e um cast em `impacto+1` para o bloco inteiro é uso **legítimo** da janela — ver `bakra` `09/Jun/2026` `09:23:20`, cujos 9 hits de `Divine Caldera` estão todos em `:20` com cast em `:21`. A granada é causal por construção (janela `[cast+2, cast+4]`, M-023) e nunca é penalizada. Caso-prova: `rpboss` `17/Jun/2026` `09:40:31` — o hit de `:32` é a granada castada em `:29` (impacto em `cast+3`, exato), não o `exori gran con` castado em `:33`, posterior ao próprio hit e pertencente ao turno `09:40:33`. **Limite conhecido:** este critério é o penúltimo desempate, depois de determinismo, leech, `timestampSplitPenalty` e rollover; ele não é evidência positiva, só recusa a folga quando há alternativa empatada que não precisa dela.
  - **M-013c — Falsificado: a folga de +1 s NÃO pode restringir a escolha da ação.** Foi testada e **rejeitada** a variante que, ao escolher a ação de um componente, restringisse os candidatos a `ts <= primeiro hit` sempre que algum existisse. Ela troca a ação certa por uma anterior e diferente: `serverlog8` `16/Jun/2026` `07:23:03` passa a ser nomeado por `exori mas res` (`:02`) em vez do `Sweeping Takedown (exori mas nia)` castado em `:04`, e `serverlog8` `07:22:57` perde o AA. A escolha da ação continua sendo por distância ao centro do bloco (M-012/M-013) com o desempate de M-014; a causalidade só atua como desempate ENTRE PARTIÇÕES (M-013b), nunca podando o conjunto de candidatos.
- **M-014 — Empate:** em igual distância, escolher o cast anterior. Vale igualmente para spell e para runa: preferir a ação posterior em empate não tem apoio em regra nenhuma.
- **M-015 — Um cast, um componente:** um cast não pode nomear dois componentes incompatíveis.
- **M-016 — Cura e suporte:** casts de cura ou suporte nunca explicam dano ofensivo.
- **M-016a — Shared Conservation e dono do log:** uma linha `You healed yourself ... (Shared Conservation)` no Server Log só aparece quando o dono daquela porção do log recebe cura por tabela como druida; para escolha do dono, a porção deve usar o Local Chat correspondente para identificar o speaker com evidência de spells de druida. Uma linha `You were healed by XXX ... (Shared Conservation)` identifica `XXX` como healer externo da tabela, não como dono do log por si só. Essa evidência continua sendo apenas identidade/suporte e nunca explica dano ofensivo (M-016).
- **M-016b — Cura de poção não é evidência de cast:** a linha `You healed yourself for N hitpoints.` também é emitida quando a cura vem de uma poção (ex.: ultimate spirit potion, que cura HP e mana no mesmo instante), não só de um cast de spell. Para escolha do dono do log, uma linha `You healed yourself` imediatamente precedida, no mesmo segundo, por `Using one of N ... potions...` é cura de poção e NÃO conta como evidência de self-heal por cast — nem no atalho determinístico de Shared Conservation, nem no scorer ordinário por coincidência de segundo. A linha continua existindo como fato observado (C-003); só a inferência de dono a ignora.
- **M-016b-1 — Dono do log pela proporção de acerto:** fora do atalho de Shared Conservation (M-016a), o dono do log é escolhido pela **proporção** das suas curas candidatas (feitiços `exura`, com `exura sio` só quando o alvo é o próprio speaker) que caem no **mesmo segundo** de uma linha `You healed yourself` que não seja de poção (M-016b), contadas entre a primeira e a última dessas linhas. Não vence quem soma mais coincidências: quem cura quase todo segundo coincide com as curas do dono por acaso. A proporção usada é o limite inferior de Wilson (95%), para que poucas curas não ganhem por sorte. A janela de ±1 s não entra na proporção, porque satura (86–100% para todos os curadores). Continua elegível só quem tem pontuação positiva no scorer de coincidência (curas próprias menos as linhas `You were healed by`). Caso-prova: `uhax wrong player` `08/Dez/2026` — Uhaacz acerta 79% (633 de 803) e Mazzeriin 58% (764 de 1327); pela soma vencia Mazzeriin. `uhax 2` (94% contra 46%) e `uhax 3` (95–98% contra 80–88%) continuam em Uhaacz.
- **M-016c — Incantações `adori` ignoradas:** incantações do Local Chat cujo texto comece com o prefixo `adori` não participam da classificação nem das métricas, de forma análoga a M-021 para runas (`wall`/`bomb`/`field`). `adori` não corresponde a nenhuma spell catalogada; quando um turno tem hits cuja reversão elemental bate exatamente com uma runa ou spell determinística concorrente, uma incantação `adori` concorrente não pode nomear o componente nem vencer a partição. Caso-prova: `logs/uhax 3 server log ed.txt` / `logs/uhax 3 local chat ed.txt`, sessão `30/Jun/2026`, turno `20:51:47` — 8 hits (darklight matter, darklight source ×2, bloodjaw ×2, walking pillar ×3) revertem exatamente contra o perfil fogo de Great Fireball, confirmada por `Using one of 3558 great fireball runes...` no mesmo segundo; o Local Chat também tem `adori mas frigo` do mesmo jogador em `20:51:48`. O resultado correto é `Great Fireball` (8 hits, sem prefixo AA), não `adori mas frigo`.
- **M-016d — Spells multiestágio (mecanismo geral):** algumas spells produzem, a partir de um único cast concreto, um blast inicial de potência integral e um estágio atrasado que aterrissa depois do timestamp terminal do blast inicial. Os dois estágios pertencem à mesma ação e ao mesmo cast; o cast pode explicar no máximo um blast inicial e um estágio atrasado e não pode ser reutilizado depois de ambos serem consolidados. Cada spell multiestágio declara seus próprios parâmetros (delay(s) candidato(s) e potência(s) candidata(s) do estágio atrasado); o estágio atrasado só é confirmado por evidência mecânica suficiente (timing dentro do(s) delay(s) candidato(s), elemento/topologia compatíveis quando aplicável, e a transformação de potência declarada entre hits comparáveis do mesmo mob/estado) — nunca por mera queda de dano entre segundos adjacentes. Dano overkill truncado não prova nem contradiz sozinho essa relação. Ausência de estágio atrasado observado não autoriza criar hit ou dano virtual. Duas spells multiestágio são conhecidas atualmente: Death Echo (M-016d-1) e Spiritual Outburst (M-016e). `Sweeping Takedown` também tem duas explosões, mas as duas saem no mesmo turno, sem estágio atrasado, e seguem M-016f. (R-001, M-011 a M-015, D-010a, D-025/D-026, T-003/T-004, N-007/N-008)

  - **M-016d-1 — Death Echo:** `Death Echo (exevo mort ora)` de sorcerer, elemento death, área. Delay candidato: `1` OU `2` segundos após o término do blast inicial — os delays candidatos são tentados em ordem, e o motor avalia somente o primeiro segundo com pelo menos um hit não-overkill do jogador (gate guloso: não cai para o próximo delay só porque a prova falhar nesse segundo). Potência candidata única: `1/2`. O estágio atrasado é confirmado pela transformação elemental discreta e exata (reversão determinística por-mob via a tabela de mitigação/modificador death), a mesma matemática usada em D-010a — não por média de bloco, tolerância nova ou limiar arbitrário.

    - **Continuação no segundo seguinte** (22/Dez/2026, change `omega-without-charm-and-pierce-tie`, decisão do
      usuário). A segunda explosão pode cair em dois segundos do log. Depois que a potência é provada no
      primeiro segundo avaliado, e se o segundo seguinte também é um delay declarado (`1` ou `2`), a
      explosão leva os hits que abrem esse segundo, em ordem de log, enquanto cada hit avaliável fechar
      contra o blast na mesma fração, com a mesma conta de originais (omega incluído). Para no primeiro
      hit avaliável que não fecha, que tem a marca de mana do auto ataque (`V-018b`) ou que tem outro
      estado de crítico. Overkill acompanha quando está entre hits da explosão, ou quando nada avaliável
      vem depois dele no mesmo segundo; sem nenhum hit avaliável que feche, nada é levado. Não roda quando
      o primeiro segundo do eco já tem hits de outro cast, nem em perfil confirmado por cluster de leech
      (`M-016e`). **Limite conhecido:** um auto ataque que mata o alvo logo depois do eco, no fim do
      segundo, não tem marca nem dano avaliável e seria levado junto. Casos-prova: `abzythomas` S2
      (`20/Dez/2026`) `15:16:32` → `A0 + Death Echo 15` (7 hits, 4 metades em `:33` e 4 em `:34`) e
      `15:16:35` → `A0 + Energy Wave 5`; S2 `15:05:56` → `A1 + Death Echo 18`, com o `530` de `:58` no
      eco e o `121` seguinte abrindo o próximo turno; S1 `13:08:22` → `A1 + Death Echo 17`;
      `ranking sorcerer nov24` S0 `11:56:17` → `A1 + Death Echo 10`.

      **Golpe sem contraparte na continuação** (29/Dez/2026, change `continue-death-echo-on-new-mob`):
      quando o hit avaliável não tem no blast nenhum hit do mesmo mob e estado, ele é comparado com os
      outros mobs do blast de mesmo estado de crítico (crítico, Low Blow, Savage Blow e Onslaught), pelos
      originais e na mesma fração. Havendo contraparte, vale só ela. Se não fecha, ou se o original do mob
      não é conhecido, a continuação para nele. Casos-prova: `abzythomas` (`20/Dez/2026`) `13:01:26` →
      `A1 + Death Echo 18`, com `omega bulwark 539` (original 462) contra `omega bastion 1060` (924), e
      `13:01:29` → `A0 + Great Death Beam 8`; `20:36:50` → `A0 + Death Echo 15`; `ingol 3 uptime`
      `16:57:34` → `A0 + Death Echo 6`; `523fc5b2` `20:55:48` → `A1 + Hell's Core 13`. Contraguarda: nas
      sete sessões medidas, 97 de 105 hits sem contraparte não fecham e ficam no turno seguinte.

    - **M-016d-1c — Segundo candidato só de overkill:** o gate guloso acima procura o primeiro segundo com pelo menos um hit **não-overkill** porque overkill não é avaliável: o dano exibido é truncado e, por D-011/D-012a, não prova nem contradiz a transformação de potência. Quando **nenhum** dos delays candidatos oferece segundo avaliável e existe um segundo composto **exclusivamente** de hits de overkill, esse segundo é o estágio atrasado e é consolidado no turno do blast. Justificativa: M-016d já declara que o cast explica um blast e um estágio atrasado e **não pode ser reutilizado depois de ambos serem consolidados**; deixar o segundo só-overkill de fora não é neutro — ele vira âncora de um turno independente (T-002) e o **mesmo** cast passa a nomear componentes em dois turnos consolidados, contradizendo M-015/N-007/N-008. Entre evidência ausente (D-006) e violação certa de invariante, a evidência ausente cede. A consolidação **não afirma potência alguma**: nenhum hit do bloco recebe marcação de fração/tier, nenhum dano ou hit virtual é criado (D-006/T-003), e a exceção só vale quando o perfil declara **uma única** fração candidata — com duas ou mais haveria uma escolha real a fazer sem evidência, e o motor continua não decidindo. Caso-prova: `kim` `14/Jul/2026` `16:24:28` — blast `stalking stalk 889` em `:29` e eco `172 overkill` em `:30`, do mesmo `exevo mort ora` de `16:24:29`, resolvem como um único turno `A1 S2`; antes o `:30` era um turno próprio nomeado pelo mesmo cast. Contraprova preservada: `kim 16:22:16` e `dlc ms 21:42:51`/`21:35:29` têm segundo avaliável e continuam decididos por M-016d-1a, sem passar por aqui.

    - **M-016d-1a — Contradição × evidência ausente na confirmação do estágio:** ao testar uma fração candidata, cada hit não-overkill do segundo do eco cai em **uma** de três categorias: **casado** (existe hit comparável no blast — mesmo mob e mesmo estado de modificadores, com original elemental calculável dos dois lados — e a transformação discreta fecha); **contraditório** (existe hit comparável e ele **não** fecha); **sem contraparte** (não existe hit comparável, ou o original não é calculável de algum dos lados). A fração é rejeitada **somente** por hit contraditório. Hit **sem contraparte** é evidência ausente (D-006) e **não** rejeita a fração — a ausência de um hit comparável no blast não prova que a relação de potência falhou. A fração vence quando há **ao menos um** par casado e **nenhum** contraditório; um bloco composto só de hits sem contraparte não confirma estágio algum. Exigir que *todos* os candidatos casem trata as duas categorias como iguais e derruba a confirmação inteira por um único mob que o blast não acertou — sem a marcação de estágio, blast e eco ficam fundidos no mesmo bloco elemental e o turno morre no veto same-mob de S-004a, com o mesmo mob em dois níveis (integral e `1/2`). Casos-prova: `kim 16:22:16` — blast `undertaker 1070` em `:16` e eco `undertaker 535` em `:17` (`1/2` exato) casam, mas o `stalking stalk 449` do mesmo segundo não tem contraparte (o único outro mob do blast entrou como dodge de dano zero); `dlc ms 21:42:51` — `walking pillar 1450→725`, `darklight matter 1557→778` e `bloodjaw 1001→500` confirmam `1/2`, e o `darklight striker 781` acompanha sem contraparte. **Segundo compartilhado com outro cast concreto:** T-002 já declara que o segundo do estágio atrasado pode conter, legitimamente, hits de um cast concreto diferente. Quando existe outro cast ofensivo concreto do dono cuja janela normativa (M-012/M-013) cobre esse segundo, um hit comparável que **não** fecha sob a fração é evidência **daquele** cast e **não** rejeita a fração: a alternativa existe e está declarada. Sem outro cast assim, nada além do estágio atrasado poderia ter produzido o hit, e a contradição continua real. Nesse segundo compartilhado, a consolidação exclui do estágio atrasado **somente** os hits com evidência contrária (os comparáveis que não fecham); hits sem contraparte e overkills continuam acompanhando a explosão, como no segundo exclusivo — retirá-los também deixa pedaços do eco soltos, que viram âncora de turno órfão (medido: 3 turnos novos sem classificação). **(Emendado em 20/Out/2026: saem também os hits que a ordem do log ou o piso do overkill põem no bloco do outro cast — itens 9 e 10 abaixo.)** ~~Contraexemplo preservado: `dlc ms 21:35:29`, cujos dois níveis têm razão ≈`0,377` (não `1/2`), permanece não resolvido — não é par blast/eco.~~ **Corrigido:** aquela razão `0,377` não compara dois níveis da mesma explosão — compara o **eco** com o bloco de **outra spell** que caiu no mesmo segundo. O par blast/eco existe e é exato entre `:27` e `:29`: `exevo mort ora` em `21:35:27` (`source 1167`, `matter 1578`, `pillar 1468`) reverte para `O` `1079`/`1169`/`1077`, cujo `1/2` reproduz `583`/`788`/`733` nos três mobs; os `1546`/`2092`/`1947` do mesmo segundo são o `exevo gran flam hur` castado em `21:35:29`. O turno resolve como `Great Fire Wave` e o eco completo fica com o cast de origem.

      **Emenda de 26/Set/2026 — sorcerer com estância conhecida (`M-043`, change
      `infer-sorcerer-stance-before-resolution`).** Três ajustes, todos só quando a estância do
      cast é conhecida; fora disso a prova é a de sempre.
      1. **Elemento da prova.** Os originais saem do elemento efetivo previsto pela máquina de
         conversão (um Death Echo convertido reverte em energy, não em death). Se nele algum par
         comparável não fecha — inclusive um par que o outro cast do segundo desculparia — e no
         elemento alternativo (nativo ou estância, nunca um terceiro) **todos** fecham, a prova usa
         o alternativo, com o mesmo conjunto de comparáveis. Motivo medido: o eco sai cerca de 1
         ponto de dano acima da metade exata, e a folga de 1 ponto de original absorve isso num
         modificador e não noutro. Em `dlc ms` S0 `21:37:23`, `darklight source` `1184 → 593` dá
         originais `1200 → 601` em death e `1048 → 526` em fire. Sem o alternativo, `21:37:23` e
         `21:43:07` ficavam sem classificação, e o eco `593` de `dlc ms` S1 `21:55:58` virava um AA
         falso.
      2. **O primeiro hit da janela não é comparável quando está fora do nível do blast.** "Nível do
         blast" é um original comum a pelo menos dois mobs distintos entre os **demais** hits da
         janela, no elemento previsto, com a tolerância de `elementalBlockTolerance`. Só o primeiro
         hit pode ser o auto ataque do ciclo (`V-011`, `M-032`), e um auto ataque não é hit do blast.
         Nenhum outro hit é excluído, porque o mesmo mob pode aparecer no blast em dois níveis
         observados sem causa conhecida (`alumnishocks` S0 `19:01:11`, `wardragon` `757 × 739` em
         energy; `19:02:06`, `dragolisk` `770 × 752`; razão `1,024` nos dois, não modelada), e cada
         um casa com a sua metade. Caso-prova: `alumnishocks 2` `18:24:39` → `A1` (`wardragon 70`)
         `+ Death Echo 10`. O AA derrubava a prova em qualquer elemento, e o turno morria em S-004a.
         Mesma forma: `alumnishocks` S0 `19:01:52` → `A1 + Death Echo 16` e `19:02:06` →
         `A1 + Death Echo 14`.
      3. **Primeira explosão completa.** O rótulo de primeira explosão cobre, além dos hits casados,
         todo hit não-overkill da janela **idêntico** a um casado (mesmo mob, estado e dano). Overkill
         não recebe o rótulo por aqui (`D-012`): em `kim` `16:25:13` o primeiro hit
         `nighthunter 61 OK` é o AA (o leech declara `N = 1`) e não pode ser puxado para a spell.
         Caso-prova: `alumnishocks 2` `18:25:47`, os 5 hits do blast (antes só 2).

      **Emenda de 03/Out/2026 — omega por hit e crit-state da explosão.** Duas cláusulas, ambas
      dentro da classificação casado/contraditório/sem contraparte acima, sem alargar janela nem
      confirmar eco por queda de dano.
      4. **Omega por hit na prova.** Em sessão com omega ativo (M-039), cada hit tem o segundo
         original candidato, e blast e eco são hits distintos: um pode ter o bônus e o outro não.
         O par é testado primeiro **sem** omega; só quando nenhum hit comparável do blast fecha
         assim, entra o segundo candidato de um lado, do outro ou dos dois. A transformação
         continua sendo a fração declarada, exata, e a atribuição final de omega é derivada
         depois, pelo nível de cada estágio (M-039b) — que também verifica que os pares casados
         continuam fechando sob ela. Caso-prova: `italian` `18:49:36` — o `crypt mage 837`
         (original `807`) e o `crypt mage 444` do eco (`428`, ou `403/404` com omega) só fecham
         `1/2` com o eco em omega; sem isso o par contradizia, o `444` saía do eco pelo segundo
         compartilhado e o turno morria em S-004a.
      5. **Crit-state da explosão.** O crítico rola uma vez por ataque e atinge todos os alvos
         igualmente (D-007/S-008), então todo hit não-overkill do segundo do eco é comparável com a
         explosão no crit-state de componente (Low Blow fica fora, por ser por mob, D-008). Um hit
         cujo crit-state difere do dos pares casados é **comparável que não fecha**: com outro cast
         concreto cobrindo o segundo (T-002), ele sai do estágio atrasado; sem outro cast, é
         contradição. Caso-prova: `italian` `18:49:31` → `A1 + Death Echo 17`. O eco não-crítico
         de `18:49:33` dividia o segundo com o `roaming dread 201 CRIT` (vida `101`, a razão `0,50`
         de `N = 1` por H-005e, contra `0,141` do eco), que é o auto ataque do ciclo seguinte:
         `18:49:33` → `A1 + Energy Wave 4` (cast `exevo vis hur` de `:34`). Sem a cláusula, o `201`
         ficava no eco e o turno morria em `mixed_crit_state`.
      6. **O eco herda o estado de Transcendence do cast** (decisão do usuário, 04/Out/2026). O
         estágio atrasado é o mesmo cast do blast; o bônus de crítico de Transcendence vale para ele
         se o **cast** caiu dentro da janela, mesmo que o eco aterrisse fora dela (e vice-versa). A
         prova de estágio reverte o candidato a eco como eco do cast em teste. Caso-prova:
         `italian` `18:51:52` — blast em `:52` dentro da janela (crit `2,235` = `2,085 + 0,15`, D-010j; era `2,15` com o crítico estimado), eco em `:53` fora,
         `roaming dread 1060 = 2120/2` exato → `A1 + Death Echo 11`.
      7. **S-004a dentro da explosão.** A explosão tem o nível dos pares casados. Um hit do
         segundo do eco fora desse nível, cujo par do **mesmo mob e estado** está no nível com
         outro original (sem omega que os reconcilie; entre estados de omega diferentes vale a
         folga de 1 ponto de S-004c), não fecha com a explosão: é evidência contrária, com o
         tratamento do comparável que não fecha. Hit sem par do mesmo mob e estado continua
         acompanhando. Caso-prova: `italian` `18:55:48` — eco crítico de `:50` no nível `542`
         (`crypt mage 1118` casado, `roaming dread 1216` ×2) e o `roaming dread 218 CRIT` (O `97`,
         vida `109` = `N = 1`), que é o AA do turno `18:55:50` do Great Death Beam de `:51` →
         `18:55:48` `A1 + Death Echo 15` e `18:55:50` `A1 + Great Death Beam 3`.

      **Emenda de 20/Out/2026 — par cross-mob pelo original comum e o segundo compartilhado**
      (change `fix-death-echo-cross-mob-echo-and-shared-second`, decisão do usuário). Três
      cláusulas, todas dentro da classificação casado/contraditório/sem contraparte acima; a fração
      continua exata e nenhuma janela é alargada.
      8. **Par cross-mob pelo original comum do cast, como último recurso.** Quando a prova acima
         não acha fração vencedora **e** nenhum hit não-overkill do segundo do eco tem hit
         comparável do mesmo mob e estado no blast, a prova é repetida com outro comparável. Os
         hits da janela do blast com original conhecido (sem o primeiro hit excluído pelo item 2)
         precisam ter um original comum — um sorteio por cast (S-004), na tolerância de
         `elementalBlockTolerance`; com um hit só, o dele. Então todo hit do blast no mesmo estado
         de crítico (tipo, crítico, Low Blow, Savage Blow, Onslaught) é comparável a cada hit do
         eco, de qualquer mob. Sem original comum no blast o último recurso não roda; com a janela
         do blast no primeiro bloco de 2 s da sessão também não (T-007: o blast pode estar cortado
         pelo início do log; `italian` S0 `18:49:00` fica como antes, sem rótulo de estágio). Como
         ele só roda sem par same-mob, nenhum turno cuja prova same-mob vence ou contradiz a
         fração muda. **Limite declarado:** o elemento da prova é o que o item 1 escolheu, e o
         alternativo não é retestado aqui, porque a escolha do item 1 depende de pares same-mob
         que fecham, e o último recurso só roda sem eles. Medido em 20/Out/2026: o último recurso
         roda em 12 casts das 8 fixtures com Death Echo do dono e prova 4; dos 8 que não provam, 2
         têm elemento alternativo (`kim` `16:20:51` e `16:22:20`, energy e death) e também não
         provariam nele. Provado o eco assim, o rótulo de blast segue a ordem do log: todo hit da
         janela do blast, em ordem de `seq`, a partir do primeiro hit no nível comum — inclusive
         dodge e overkill — é blast, e o primeiro hit excluído como auto ataque fica de fora.
         Caso-prova: `ms devoted` S0 (`20/Out/2026`) `02:40:03` → `A0 + Death Echo 3`. O blast de
         um alvo `devoted radiant templar 1340` (death `{1048,1049}`) e o eco
         `devoted radiant zealot 706` ×2 (`{523,524}`) são a metade exata do original comum, em
         outro mob; sem a prova, o canal multiestágio de AA single-target separava o `1340` como
         AA, numa sessão cujo AA de varinha dá 141–177. Só rótulo, mesma contagem: `kim`
         `16:17:37` (`A0 S6`, blast/eco 3/3: `nighthunter 993`, dodge e `nighthunter 993` em `:37`;
         `stalking stalk 436`, dodge e `nighthunter 496 OK` em `:38`), `kim` `16:29:56` (`A0 S3`,
         2/1) e `ms devoted` S1 `03:06:25` (`A0 S3`, 2/1). Neste último o `templar 1349` chega à
         prova marcado overkill (a XP só cai em `03:06:26`), e sem ele não há par same-mob; ele não
         é overkill pelo eco `templar 674` na metade exata (D-011c), mas a marca só sai depois da
         prova, e o rótulo 2/1 vem da prova feita antes da desmarcação.
      9. **Contiguidade no segundo compartilhado (D-012).** A explosão de cada cast sai contígua no
         Server Log. Quando o segundo do eco é coberto por outro cast concreto (T-002), a prova
         achou pares casados e algum comparável que não fechou ficou com o outro cast: se todos os
         pares casados vêm antes do primeiro hit que ficou com o outro cast, todo hit posterior a
         esse primeiro hit sai do eco; se todos vêm depois do último, todo hit anterior a ele sai.
         Intercalados, a ordem não decide e nada sai por aqui. Contraprova: `alumnishocks` S0
         `19:01:52`, em que o `dragolisk 383` excluído está dentro do próprio eco (o mesmo mob em
         dois níveis, M-043a), continua `A1 + Death Echo 16`.
      10. **Piso do overkill no segundo compartilhado (D-011/D-025; o princípio de M-035b item 4).**
          Nas mesmas condições do item 9, um overkill no crit-state de componente da explosão cujo
          **menor** original possível, revertido como eco do cast no elemento da prova (com o
          candidato de omega em sessão com omega), passa do maior original dos pares casados mais
          `elementalBlockTolerance` não é eco. O piso só exclui, nunca confirma nível.

      Os hits que saem do eco pelos itens 9 e 10 ficam no segundo em que aterrissaram e são
      classificados no turno dele, com o outro cast; nenhum hit é criado nem removido (T-003).
      Casos-prova. `ms devoted` S1 `03:05:02`/`03:05:04` → `A0 + Death Echo 15` (blast 7, eco 8) e
      `A0 + Hell's Core 9`: o último `templar 3041` (seq 786) vem no log depois dos 8 hits do
      Hell's Core e tem o leech dos templars dele (`N = 9` exato); a XP do inquisitor, de outro
      membro da party, chega depois de duas linhas de dano recebido, e desde a emenda de D-011a
      de 24/Out/2026 ele não é overkill (até lá o parser o marcava, e a contiguidade sozinha já o
      tirava do eco). `italian` S0 `18:50:01`/`18:50:03` → `A1 + Death Echo 15` e `A0 + Hell's Core 11`:
      `roaming dread 3486 OK` e `crypt mage 1023 OK` estão entre os `3501`/`3984` do Hell's Core.
      `italian` S0 `18:53:29`/`18:53:31` → `A1 + Death Echo 14` e `A0 + Great Death Beam 12`:
      `roaming dread 1019 OK`, `crypt mage 2138 OK` (original mínimo `1910` contra `421` do eco) e
      `roaming dread 1209 OK` estão antes do 1º hit não-overkill do beam, onde a ordem não decide,
      e saem pelo piso; `cyclursus 11 OK` (abaixo do nível) e `crypt mage 1241 OK`, depois dele,
      saem pela ordem. Só a contiguidade move 2 dos 5; só o piso move 4 e deixa o
      `crypt mage 1023 OK` no eco. Medido nas 8 fixtures em que o dono lança `exevo mort ora`
      (2.257 turnos): muda a contagem desses 7 turnos e só o rótulo dos 3 do item 8; as outras 41
      fixtures não têm Death Echo.

      **Emenda de 10/Dez/2026 — runa e marca de AA na prova (change
      `death-echo-rune-and-bounty-levels`).**
      11. **Runa é outro cast concreto.** O uso de runa do dono (`Using one of N … runes`, M-017/
          M-018a) a até 1 s do segundo do eco conta como outro cast concreto no segundo
          compartilhado, igual a uma spell falada. Vale o filtro de runa do resolvedor (`actionsNearTurn`):
          perfil e elemento conhecidos, alvo único ou área. Antes o motor só olhava o Local Chat, e o AA do
          ciclo seguinte, que cai no segundo do eco antes da runa, contradizia a fração. Caso-prova:
          `ranking sorcerer nov24` S0 (`24/Nov/2026`) `11:43:20` → `A1 + Great Fireball 10` (AA
          `crape man 127` no segundo do eco, runa em `11:43:21`). Mesma forma: `11:43:33`,
          `11:49:55` e `ranking sorcerer nov25` S0 `09:42:04`, `09:49:33`, `09:51:11`, `09:53:12`.
      12. **Hit com a marca de mana do AA (V-018b) fica fora do blast e do eco.** Hit, de overkill ou não,
          com a marca não entra na janela do blast nem no bloco do eco; fica no segundo em que
          aterrissou, para o resolvedor. Casos-prova: `ranking sorcerer nov23 a` S0
          (`23/Nov/2026`) `22:41:00` → `A1 + Death Echo 5` (o `lamassu 130` marcado era o
          primeiro hit, e o nível do blast tinha um mob só, então o item 2 não o excluía);
          `22:48:43` → `A0 + Death Echo 9` e `22:48:45` → `A1` (o `ogre ruffian 106` marcado
          contradizia o eco sem outro cast por perto); `ranking sorcerer nov24` S0 `11:46:56` →
          `A1 + Death Echo 9` e `11:46:58` → `A1 + Great Death Beam 7` (o `rhindeer 106` marcado
          não tinha par no blast e acompanharia a explosão).
      13. **Bounty de nível desconhecido: a prova usa o dano mostrado** (19/Dez/2026). Quando o
          nível de dano do Bounty Talisman é desconhecido (D-010g sem testemunha nem fallback), a
          reversão comum de golpe com a marca de Bounty não sai (`bounty_talisman_damage_level_unknown`).
          Dentro desta prova, esse golpe é revertido sobre o dano mostrado: o fator de Bounty fica
          fora, e os demais multiplicadores conhecidos continuam. Isso é seguro porque o par
          comparável exige o mesmo estado de modificadores, que inclui a marca de Bounty, então o
          fator ausente é o mesmo nos dois lados e a razão `1/2` se preserva. Fora da prova nada
          muda: o setup de Bounty continua desconhecido, e a reversão e o leech dos golpes marcados
          seguem como antes. **Limite conhecido:** o par cross-mob do item 8 compara pelo original
          comum do cast e não exige a mesma marca; um golpe marcado e outro sem marca dariam
          originais em escalas diferentes. Nenhum caso no corpus. Caso-prova: `ranking sorcerer
          dez19` S0 (`19/Dez/2026`), 2614 de 2633 golpes com Bounty e nenhum charm: antes, 14 dos
          1.061 golpes de Death Echo tinham estágio, e 7 segundos de eco morriam em
          `mixed_crit_state`; depois, `10:08:28` → `A1 + Death Echo 12` (`497c×6` e o eco
          `248c×6` em `:30`) e `10:08:31` → `A1 + Energy Wave 3`, e o mesmo em `10:10:14`,
          `10:12:20`, `10:13:40`, `10:19:27`, `10:21:49`, `10:25:38` e `10:26:47`.
      14. **A prova usa o crítico da própria magia** (21/Dez/2026, change
          `split-death-echo-with-session-crit`). Os turnos são montados antes de o crítico por
          componente (D-008) ser conhecido, e a primeira montagem só tem o chute global da sessão, que
          mistura todas as magias e para em `1.9`. Depois do primeiro refino do crítico por
          componente, se a spell multiestágio desta prova já tem crítico inferido, os turnos são
          montados **uma única vez** de novo com ele. Se a separação sair igual, vale a primeira
          passada; se o crítico da magia não for conhecido, não há remontagem. A fração, os delays e a
          tolerância não mudam. Antes de remontar, os golpes perdem as marcas da passada anterior: omega
          ativo, estágio, cast e tier do multiestágio, e o overkill que a prova do eco tinha
          desfeito volta. Motivo: o crítico errado se cancela entre explosão e eco, menos quando só um
          dos dois tem omega. Casos-prova: `abzythomas` (`20/Dez/2026`, Death Echo com crítico
          `2.295`). S3 `19:02:12`: `roaming dread 2495` crítico na explosão e `1326` crítico no
          eco, com o mob abaixo de 30% de vida; com `1.9` saem `1108` (metade `554`) e `556`, fora
          da tolerância; com `2.295`, `917` (metade `458,5`) e `459` → `A1 + Death Echo 16`, e
          `19:02:15` → `A1 + Great Death Beam 8`. S3 `19:29:06` → `A1 + Death Echo 17` e
          `19:29:09` → `A0 + Great Death Beam 7`. S4 `20:25:10` → `A0 + Death Echo 11` e
          `20:25:12` → `A1 + Hell's Core 11`. Contraprova da limpeza das marcas: S4 `20:27:40` →
          `A1 + Death Echo 18` e `20:27:42` → `A1 + Hell's Core 9`.
      15. **Eco no segundo da fala** (31/Dez/2026, change `close-same-mob-mismatch-turns`; vale também para os itens 16 a 19). Quando a primeira
          explosão começa no segundo anterior à fala, a segunda pode começar no segundo da fala. Exige pelo menos
          dois golpes, todos com a metade do dano de um golpe do mesmo mob e estado na primeira explosão.
      16. **Omega no nível comum.** O último recurso cross-mob procura o nível comum da primeira explosão também
          com a leitura omega de cada golpe.
      17. **Golpe cortado pela morte fica fora da comparação.** Um golpe que o leech prova cortado (mesmo mob,
          estado e segundo, mesmo leech e dano menor; ou, em criatura de D-011d, leech por dano acima de todos os
          outros golpes do segundo) não prova nem contradiz a fração.
      18. **Segunda tentativa depois de D-011c.** Se a prova falha e uma marca de morte da primeira explosão é
          retirada, a mesma fala é tentada mais uma vez, uma única. Caso-prova: `abzythomas` S4 `20:26:48` →
          `A1 + Death Echo 13`.
      19. **Auto ataque que abre a janela não recusa eco provado.** Se a única contraparte de um golpe do eco é o
          golpe que abre a janela, e esse golpe não provou nada, o golpe do eco fica quando tem o mesmo original de
          outro já provado. Caso-prova: `zunino turnos errados` S1 `07:51:21` → `A1 + Death Echo 6`: `556`,
          `464` e `430` têm original `435`, metade dos `870` da primeira explosão; a contraparte do `464` era o
          auto ataque de `110`. O primeiro golpe do bloco, sem etiqueta, é comparado com o mesmo mob da primeira
          explosão antes de entrar nela: `8c982fe4` `07:12:57`, crypt construct `117` e `872` → `A1 + Death Echo 5`.

      **Pendência declarada (20/Out/2026): rótulo de blast pela ordem no caminho same-mob.** O
      rótulo pela ordem do item 8 vale só no último recurso cross-mob. Levá-lo também à prova
      same-mob muda o rótulo de 314 turnos nas 8 fixtures (`ms devoted` 77, `dlc ms` 65, `kim` 64,
      `italian` 55, `alumnishocks 2` 35, `aquatic` 11, `death echo` 4, `alumnishocks` 3), nenhuma
      contagem, e revoga a exceção de overkill do item 3 e os asserts de estágio existentes. Fica
      para change própria.

    - **M-016d-1b — A via elemental pertence a quem declara confirmação elemental:** a confirmação por transformação elemental discreta SÓ se aplica a perfis cuja mecânica declarada é `confirmation: 'elemental'` (hoje, Death Echo). Spells multiestágio cuja confirmação declarada é por cluster de leech (M-016e, Spiritual Outburst) **não** podem ser confirmadas por esta via — elas permanecem para o passe de correção posterior, com o leech real já inferido. Sem essa reserva explícita, a separação depende do acaso de a reversão elemental nunca fechar (o que M-016e afirma, mas não garante hit a hit): sob o critério de M-016d-1a, um único par coincidente bastaria para a via elemental preemptar a via de leech. **A recíproca vale igual:** a via de **cluster de leech** também pertence só a quem a declara (`confirmation: 'leech_cluster'`). Um perfil de confirmação elemental cuja via falhe **não** pode ser consolidado por magnitude de cluster: o cluster de leech agrupa por razão vida/mana-por-dano, que separa mobs com e sem prey, então ele consolida **parte** do estágio atrasado e deixa o resto no turno seguinte — mesmo mob em dois níveis, morte por veto same-mob de S-004a. Caso-prova: `dlc ms 21:35:29`, em que só os dois `darklight source 583` viraram eco e os `788`/`788`/`733` ficaram para trás.

- **M-016e — Spiritual Outburst multiestágio:** `Spiritual Outburst (exori gran mas nia)` de monk é a segunda spell multiestágio conhecida. Delay candidato: `1` OU `2` segundos após o término do blast inicial — os delays candidatos são tentados em ordem, e o motor avalia somente o primeiro segundo com pelo menos um hit não-overkill do jogador (gate guloso: não cai para o próximo delay só porque a prova falhar nesse segundo). Potência candidata: uma dentre três tiers — Stage 1 `3/8`, Stage 2 `1/2`, Stage 3 `5/8` — inferida somente pela transformação discreta de dano observada, sem sinal externo (não há combo counter nem outro sinal de log disponível); todo o bloco do estágio atrasado precisa fechar sob a MESMA fração, sem mistura de tiers no mesmo estágio.

  O dano de Spiritual Outburst depende da arma do jogador e pode ter componente físico misturado ao elemental — não é uma reversão elemental pura e determinística como Death Echo, e a reversão via D-010a não fecha de forma confiável para esta spell (confirmado empiricamente: mesmo o par limpo `monk2 07:19:35`→`:36` só fecha 1 de 5 hits sob reversão holy pura). Por isso a confirmação do estágio atrasado usa evidência independente do elemento/arma: um cluster interno consistente de razão vida-por-dano e mana-por-dano (mesmo princípio de D-019/S-014, aplicado ao invés da reversão elemental), com pelo menos 2 hits comparáveis, cuja magnitude bruta média se aproxima (tolerância `20%`) de uma das três frações candidatas contra a magnitude bruta média do blast inicial. Essa prova por leech é necessária porque o candidato ao estágio atrasado pode compartilhar o segundo com um cast concreto diferente e real (ex.: Greater Flurry of Blows) — a prova precisa separar as duas coisas sem depender de elemento/arma.

  Como a prova por reversão elemental (D-010a) nunca fecha para esta spell, e o setup de leech real só é conhecido depois da 1ª passada de classificação (bootstrap sem leech), a consolidação do estágio atrasado de Spiritual Outburst acontece numa passada de correção após o leech real ser inferido: a 1ª passada (`buildTurns`) tenta a via elemental genérica de M-016d e legitimamente não encontra nada; a 2ª passada, com leech setup real disponível, aplica a prova por cluster de leech descrita acima e move os hits do estágio atrasado para o turno de origem quando confirmados. Nenhum hit muda de estágio ou de turno sem essa prova.

  **A segunda explosão inteira (31/Dez/2026, change `measure-aa-crit-and-whole-second-blast`).** Depois da prova, o
  leech dos golpes provados diz quantos alvos a explosão teve. O motor testa os trechos contíguos do mesmo segundo
  que contêm todos os provados; com um **único** trecho do tamanho que esse leech aceita, ele inteiro é a explosão,
  inclusive mortes, golpes sem leech e mob que o blast não acertou (fato do usuário, 30/Dez/2026: golpe no meio da
  explosão é dela). Com nenhum ou mais de um trecho, ficam só os provados. Não vale para spell de confirmação
  elemental (M-016d-1b). Casos-prova: `a017eefa` `23:42:13` → `A1 + Spiritual Outburst 16` e `5b699d54`
  `23:02:46` → `A1 + Spiritual Outburst 16`.

  **O dano é a segunda prova** (27/Dez/2026, change `fix-monk-second-strike-and-class-leech`, decisão do
  usuário). Com a vida cheia, o leech do estágio atrasado quase não aparece, e o cluster não se forma. Só quando
  a prova por leech não encontra nada, o estágio é aceito por dano: pelo menos 2 hits não-overkill do segundo
  avaliado, cada um com a mesma fração declarada do dano de um hit do blast inicial no mesmo mob e estado, com
  tolerância de `±1`. Os hits principais entre o primeiro e o último provados, em ordem de log, vão junto,
  inclusive overkill. Caso-prova: envio do ranking `56d2bb5f` (08/Dez/2026) `19:55:52`, `crypt fiend 2543` no
  blast e `1273` um segundo depois → `A1 + Spiritual Outburst 16`, e `19:55:54` → `A1 (715) + Greater Flurry
  of Blows 3`.

  **Risco residual documentado:** o tier Stage 1 (`3/8`) não tem evidência de log real. Stage 2 (`1/2`) tem o
  envio `56d2bb5f` acima, e Stage 3 (`5/8`) tem `monk2 07:19:35` e `07:19:56`/`07:19:58`. Se um log real com
  Stage 1 aparecer, adicionar como novo caso-prova.

  Casos-prova: `logs/monk 2 server log.txt` / `logs/monk 2 local chat.txt` (sem cabeçalho de sessão/data).
  - `07:19:35`: cast `exori gran mas nia` em `:35`; blast inicial em `:35` (5 hits, ~1400–1620) e estágio atrasado em `:36` (5 hits, ~850–950, Stage 3) — os dois estágios caem no MESMO turno mecânico (delay=1), sem precisar mover hits entre turnos. `A1 + Spiritual Outburst`, 10 hits no componente spell.
  - `07:19:56`/`07:19:58`: cast `exori gran mas nia` em `:56`; blast inicial em `:56` (8 hits). O segundo `:57` não tem nenhum hit do jogador (delay=1 sem candidatos), então o único delay avaliado é `:58` (delay=2). Em `:58`, o bloco de 9 candidatos não-overkill mistura o estágio atrasado (`906`, `907`, `907`, razão vida/dano uniforme `~0.208`) com um cast concreto e real de `exori gran mas pug` (Greater Flurry of Blows): o AA do turno `:58` (`781`, razão `~0.521`, claramente distinta) e os crits reais de Flurry of Blows (`1432`/`1448`/`1444`/`1555`/`1516` + `145` overkill, razão `~0.137`). O estágio atrasado (`906`/`907`/`907`) é consolidado de volta ao turno de origem `:56` (11 hits no componente spell); o turno `07:19:58` continua existindo como ciclo independente com seu próprio AA (`781`) e o `Greater Flurry of Blows` real (6 hits) — o estágio atrasado órfão NÃO ancora nem desloca esse turno seguinte (T-002).

  - **M-016e-gate — Isenção do veto same-mob para estágio ainda não atribuído:** a
    estratificação por estágio que o gate de exatidão same-mob (S-004a) usa só funciona
    depois que o rótulo de estágio foi atribuído ao hit. Para Spiritual Outburst, cuja
    confirmação é por cluster de leech numa passada de correção **posterior**, os hits
    ainda não têm rótulo de estágio no ponto em que a validação de partição roda: blast e
    eco do mesmo mob colidem e o gate os veria como contradição. Por isso, o veto duro
    `same_mob_state_exact_original_mismatch` **não se aplica** a uma ação que declara
    mecânica de múltiplos níveis por-mob cujos rótulos ainda não foram atribuídos —
    condicionado ao mecanismo **declarado** no perfil da ação (`multiStage.confirmation !==
    'elemental'`), nunca a uma spell/log/turno específico. Death Echo
    (`confirmation: 'elemental'`) NÃO é isento: seus estágios já estão atribuídos nesse
    ponto e a estratificação funciona. Esta isenção significa apenas **ausência de
    evidência negativa** (D-006), não aprovação: o bloco continua sujeito a leech,
    crit-homogeneidade, M-024/M-025 e demais validações. Uma mecânica que produz níveis
    distintos no mesmo mob **sem** estar declarada em `docs/CLASSIFICATION_RULES.md`
    permanece vetada — a isenção é por regra declarada, não por analogia. (Esta família de
    isenção por mecânica declarada é a mesma de M-035 para beams e M-037 para o decay de
    Chained Penance.)

- **M-016f — Sweeping Takedown bate duas vezes:** (27/Dez/2026, change
  `fix-monk-second-strike-and-class-leech`, decisão do usuário) `Sweeping Takedown (exori mas nia)`, de monk, bate
  duas vezes no mesmo uso e no mesmo turno: primeiro todos os hits da primeira batida, depois os da segunda, com
  `3/4` do dano. Um mob pode levar as duas. Cada batida é uma explosão para o leech: o `N_leech` é o número de
  alvos dela (D-023). As duas formam uma única spell concreta.

  **Corte.** Sai da ordem do log e do dano no mesmo mob e estado. Entre batidas, a razão fica mais perto de `3/4`
  que de `1`; dentro da batida, mais perto de `1`; a divisa é `√(3/4)`. É preciso ao menos um par que prove, e
  overkill não serve de par. O primeiro hit do turno não contradiz o corte, porque pode ser AA. Se mais de uma
  posição serve, vale a que tem mais pares e, no empate, a de maior queda de dano. Sem nenhum par no mesmo mob, a
  primeira batida tem um hit só quando todos os seguintes não-overkill, no mesmo estado, ficam na faixa da
  segunda. Sem corte provado, o turno segue as regras gerais. A ausência da segunda batida não cria hit.

  **AA.** A separação do AA compara o primeiro hit só com a primeira batida. Hit que é a primeira batida inteira,
  provado pela segunda, é da spell, mesmo com `N_leech = 1`: não é evidência de AA (H-005).

  Medido em 5 envios do ranking de dezembro/2026: 107 de 236 usos mostram a segunda batida. **Resíduo
  declarado:** em alguns mobs a razão é `0,73` ou `0,77`, um fator de cerca de `1,028` sem causa conhecida; por
  isso a razão exata não é exigida.

  Casos-prova: `da151228` (10/Dez/2026) `09:32:37`, `255` (N=1), `1062 ×3` (N=3) e `795` (N=1) →
  `A1 + Sweeping Takedown 4`; `09:33:55`, `1087` e `815`, os dois com N=1 → `A0 + Sweeping Takedown 2`;
  `ca45455a` (19/Dez/2026) `14:57:06`, `werelion 1102 → 805` e `werelioness 1102 → 827 ×2` →
  `A0 + Sweeping Takedown 5`; `56d2bb5f` (08/Dez/2026) `19:41:42`, `creepy crawler 4563`, `crypt fiend 3503` e
  um overkill → `A0 + Sweeping Takedown 3`. Trava: `tests/unified-monk-second-strike.test.mjs`.
  (D-019, D-023, D-024, H-005, S-004a, M-016d)

- **M-034 — Tiers de bônus do Executioner's Throw:** `Executioner's Throw (exori amp kor)` de knight (físico, área) tem um bônus de dano condicional por vida do alvo (execute): binário por-hit (um hit tem ou não o bônus) e um multiplicador **fixo por log** (a mastery do personagem), um dentre `2.0`/`2.25`/`2.5` (`+100/+125/+150%`; "bônus 100%" dobra o dano em relação ao hit sem bônus do mesmo alvo). Esta regra apenas **rotula por tier** os hits de um componente `Executioner's Throw` já isolado pela classificação de turno — ela roda como pós-passe de sessão, NÃO participa da pontuação/seleção de partição e NÃO reatribui hits (a segmentação e a cardinalidade por leech continuam por M-031/M-032 e casos 9b/9c). Do resultado, cada hit ganha `executionerBonusActive` e a linha de rotação ganha sub-linhas `base`/`amped` (mesmo encanamento do bônus condicional do Terra Burst).

  A decisão de tier é **leech-primário, por-canal, por-turno** — não por reversão física: um EK pode empunhar arma com 0% de ataque físico, o que torna a reversão física (armor + arma) não confiável, e além disso a maioria dos hits de amp kor é overkill (dano exibido truncado e inútil). O leech incide sobre o dano **real** (pré-truncamento) e é bimodal na razão `A` do bônus. Os canais são avaliados **separadamente**, com **mana leech como canal primário** (o life leech é capado pela vida faltante e subestima quando o jogador está quase cheio). A clusterização é **por turno** porque o valor de leech carrega o fator de área (`0.1 + 0.9/N`, D-023) que desliza entre casts de tamanhos diferentes; dentro de um mesmo cast o fator de área é constante e o gap `~A×` sai limpo. Como o multiplicador é fixo por log, um pass de sessão calibra os níveis de mana com os hits já confiantes e classifica os hits de casts de tier único (sem gap interno) por proximidade, deixando `null` (agrupado em `base`, conservador) apenas a zona ambígua e os hits sem leech nenhum. O multiplicador `A` exibido é escolhido entre os tiers que sobrevivem ao **piso de cardinalidade** de `M-034a`, usando a razão de dano dos hits limpos apenas para desempatar. **(Emendado em 27/Ago/2026 — a formulação anterior fazia a razão de dano decidir sozinha, o que produz o tier errado por censura de overkill; ver `M-034a`.)**

  Caso-prova: `logs/bastion server log ek.txt` / `logs/bastion local chat ek.txt` (`Sat Jun 13 2026`, personagem com bônus `+125%` ⇒ `A = 2.25`), turno `15:21:16` — componente `Executioner's Throw` de 4 hits raubritter: `1115` (life `184`, mana `65`) = base; `2243` (life `420`, mana `146`), `668 OK` (life `423`, mana `147`) e `340 OK` (life `431`, mana `128`, leech > dano exibido) = amped ⇒ **3 amped + 1 base**. Fixtures sem `exori amp kor` permanecem idênticos (o pós-passe encontra o conjunto vazio e retorna sem mutar nada).

  **Precedência do overkill (emenda de 21/Set/2026, decisão do usuário).** Depois dos passes de leech e da escolha de `A`, todo hit observado (não virtual) do componente `Executioner's Throw` com `overkill = true` termina `amped`, com multiplicador `A`, ou `null` quando `A` for indeterminado, mesmo que o leech aponte `base` ou esteja ausente. O bônus é de execução, e o leech de um hit fatal fica capado pela vida que falta ao jogador, então ele subestima. A promoção não alimenta a calibração de leech nem a escolha de `A`, e não move hit entre componentes. Risco aceito: um hit que matou sem o bônus sai `amped`. A promoção confia no marcador de overkill de D-011a, que desde 24/Out/2026 não herda a XP de proc em mob de outro nome nem a de outro membro da party (dano recebido no meio); as 4 promoções falsas medidas em 21/Set/2026 (`tom` `12:26:25` e `12:30:16`, `tom 2` `13:04:16`, `bastion` `15:23:18`) saíram, as três últimas por D-011b (o charm que mata fica com a XP) e `tom` `12:26:25` pela emenda de D-011a, com o tier então decidido por M-034c.

- **M-034a — O tier de mastery do Executioner's Throw é cravado pelo TETO DE ALVOS do cast:** `ESTADO: decidida e IMPLEMENTADA em 27/Ago/2026 (change `fix-amp-kor-tier-inference-and-h005g-cut-gate`). Emenda a M-034, cuja formulação original ("o `A` vem da razão de dano dos hits limpos") produzia o tier errado.`

  Fato de domínio: cada tier de mastery do `exori amp kor` aumenta o **número máximo de alvos** do cast, junto com o multiplicador:

  | tier | multiplicador | teto de alvos |
  |---|---|---|
  | sem bônus | `×2.00` | 3 |
  | primeiro bônus | `×2.25` | 4 |
  | bônus máximo | `×2.50` | 5 |

  A contrapositiva é a regra: **um cast observado com `k` alvos prova que o tier tem teto `≥ k`.** É evidência mecânica direta — não depende de dano nem de leech, e não tem tolerância. O maior cast da sessão elimina todo tier cujo teto seja menor, e o multiplicador é escolhido entre os sobreviventes.

  **Por que o piso é necessário.** A razão de dano dos hits limpos erra **sempre para baixo**, e por construção: um hit *amped* mata — é o propósito do bônus de execute —, logo aparece como **overkill**, com dano truncado. Os únicos hits amped não-overkill são os **rolls mais fracos**, então a amostra amped é censurada por cima. Medido em 27/Ago/2026, o viés persiste até no espaço físico revertido (`evidence.physical.interval`, que já normaliza crit/Low Blow, armadura e mitigação): `bastion` — o próprio caso-prova de M-034, com `A = 2.25` — mede `2.02`; `tom` mede `1.645`; `tom 2`, `2.117`. Como o erro tem direção conhecida, o piso de cardinalidade o bloqueia exatamente onde ele acontece.

  Casos-prova: `tom` (39 casts, maior com 4 alvos), `tom 2` (34 casts, maior com 4) e `bastion` (16 casts, maior com 4) ⇒ teto `≥ 4` nos três ⇒ tier `≥ ×2.25`, e nenhum cast de 5 impede a subida para `×2.50`. Todos fecham em `×2.25`, que é a mastery real dos personagens. Antes do piso, `tom` snapava em `×2.00` — um tier cujo teto de 3 alvos é contradito por 19 casts de 4 alvos da própria sessão. `tom` e `tom 2` são o **mesmo personagem** (`Kikaro`, level 1001 e 1002, sessões adjacentes do mesmo dia), então `A` tem de ser idêntico nos dois — e é.

  Quando nenhum tier sobrevive ao piso (bloco maior que todo teto conhecido), o motor não descarta a evidência de dano: volta a considerar os três níveis, para que um teto errado na tabela não trave a inferência.

  **Dependência declarada — o piso NÃO é independente da classificação de turno.** A contagem vem do **bloco já classificado**, não dos alvos do cast: o motor não observa "alvos", observa hits atribuídos a um componente. Um auto-ataque fundido por engano dentro do bloco de amp kor infla a contagem e empurra o tier **para cima**. Isso é o inverso do viés do dano (que empurra para baixo), então os dois erros **não se cancelam** — um turno mal cortado troca um erro sistemático por outro. Não é hipótese: o próprio `tom 2` `12:58:06` tinha 5 hits no bloco antes da correção da guarda de `H-005g` (na mesma change), e com aquela classificação o piso cravaria `×2.50`. Consequência aceita: o piso é tão confiável quanto a fronteira de componente da sessão, e uma sessão com fusão de AA não detectada produz tier alto sem sintoma visível.

- **M-034b — Tier pelo leech, teto de alvos como veto e o turno todo overkill (21/Set/2026, decisão do usuário):**
  1. **Tier pelo leech.** Num mesmo cast, um hit `base` (não overkill, porque overkill ⇒ `amped`) e um
     `amped` do mesmo mob e estado, ambos com dano real **exato** pelo leech (vida e mana concordam;
     canais capados são independentes, e dois caindo no mesmo dano é o caso a ignorar), têm razão
     `1/A`. O leech não sofre o truncamento do overkill nem o Combat Mastery (M-042c), então esse `A` vence a razão de
     dano e o piso de M-034a. Sem par desses na sessão, vale M-034a. Medido: `tom` `12:35:15` e
     `tom 3` `09:54:22` → 0,435 → `A = 2,25`.
  2. **Teto de alvos como veto.** Bloco de Executioner's Throw com mais hits que o teto do tier é
     mecanicamente impossível, e o corte AA + (k−1) fica. É o inverso da dependência declarada em
     M-034a (um AA fundido inflava o bloco e empurrava o tier para cima). O `A` vem de uma passada de
     resolução extra antes da final, só nas sessões com `exori amp kor`.
  3. **Turno todo overkill.** Hits do mesmo mob e estado com dano real exato cuja diferença passa da
     largura de armor × `F` refutam a fusão, **a menos** que a razão bata com `1/A` dentro dessa
     largura (diferença de tier, não de componente). O corte vale se todo par incompatível envolve o
     primeiro hit.
  Casos-prova (`tom 3` S0): `09:51:11` e `09:52:49`, os dois únicos blocos de 5 hits do corpus →
  A1 + Executioner's Throw 4; `10:01:24` (594 e 69 com dano real × F 641 e 1268, razão 0,505) → A1 + 2.
  Premissa medida em `reports/fix-tom3-d5-premise-prototype.md`: 18 grupos compatíveis; as 2 exceções
  são hits sem overkill com o tier rotulado errado, fora do domínio do item 3.

- **M-034c — Golpe sem linha de mana recebe o tier do golpe do mesmo mob e estado no mesmo cast
  (24/Out/2026, change `fix-xp-attribution-across-mobs`, decisão do usuário):** depois da precedência
  do overkill (M-034), um hit observado do componente `Executioner's Throw` que **não** é overkill e
  **não** tem linha de mana (`manaLeech = 0`: a mana estava cheia, e o canal primário de M-034 não
  diz nada) recebe o tier de outro hit do mesmo cast, do mesmo mob e estado (a chave de M-034b:
  mob, crítico, Expose Weakness, Bounty, prey), que tenha **dano real exato** pelo leech (vida e
  mana concordam) e tier já decidido. O dano real do hit sem mana é o dano mostrado (ele não é
  overkill), sem os multiplicadores que ficam fora da base de leech; os dois lados são comparados
  em dano real × `F` do bloco. Razão abaixo de `EXEC_LEECH_GAP` nos dois sentidos dá o mesmo tier;
  razão a partir do gap dá o outro tier, desde que o salto seja coerente (para cima contra um irmão
  `base`, para baixo contra um irmão `amped`). Um salto incoerente (o dobro de um irmão já `amped`, ou
  a metade de um irmão `base`) é contradição e impede a decisão, como dois irmãos votando tiers
  diferentes; sem nenhum irmão, também fica o resultado anterior. A vida do hit sem mana **não** decide contra esse par, porque ela é capada
  pela vida que falta ao jogador. A decisão não alimenta a calibração de mana nem a escolha de `A`
  (mesmo princípio da precedência do overkill) e não usa reversão física. Nenhuma constante nova:
  `EXEC_LEECH_GAP` já é a fronteira entre tiers. Caso-prova: `tom` S0 (sem data) `12:26:25`, bloco
  de 4 — `marksman 809 OK` e `marksman 1524 OK` (vida 423, mana 128 cada: dano real exato 2443–2446
  a `N = 4`), `skirmisher 2576` e `marksman 2681` (vida 190, sem linha de mana, sem overkill pela
  emenda de D-011a) — o `2681` fica `amped` ×2,25 (razão ≈ 1,10 contra os dois marksman cortados), e
  não `base` pela vida 190; o turno continua `A1 S4`. Medido nos 450 hits de Executioner das 7
  fixtures em que o dono lança `exori amp kor`: além dele, mudam só 4 rótulos, todos coerentes com
  o leech — `tom 2` `13:08:53` `chastener 2873` (amped, o nível do `2865` amped do mesmo cast),
  `tom 2` `13:05:14` `chastener 1293` (base: razão 0,47 contra o `1139 OK` de dano real 2725),
  `tom 3` `09:49:12` `skirmisher 2690` (amped, igual ao `2686`) e `tom 3` `09:52:49` `skirmisher
  2450` (amped, contra os três skirmishers cortados de dano real ≈ 2230). Irmão sem dano real
  exato não vota (`tom` `12:36:19`, `marksman 1230 OK` com vida 427 e mana 77: o `marksman 1105`
  conserva o tier). Fora desta regra (achado registrado): `tom` `12:35:15` `skirmisher 1185` e
  `tom 3` `09:57:37` `marksman 1213` saem `amped` pelo corte bimodal da mana capada, mas o par com
  os cortados do mesmo mob diz `base`.

- **M-035 — Sub-linhas central/side de beams de sorcerer:** os beams `Energy Beam (exevo vis lux)`, `Great Energy Beam (exevo gran vis lux)` e `Great Death Beam (exevo max mort)` viram reta de 3 com a mastery de beam (1 central + 2 laterais), e os laterais causam uma **fração** do dano do beam central. A Beam Mastery tem **três stages**, e cada um fixa **ao mesmo tempo** essa fração e o bônus de dano por alvo atingido — os dois são o mesmo eixo, não constantes independentes:

  | stage | fração lateral | bônus por alvo | teto do bônus |
  |---|---|---|---|
  | 1 | `0,25` | `+10%` | `+30%` (3 alvos) |
  | 2 | `0,40` | `+12%` | `+36%` (3 alvos) |
  | 3 | `0,70`; `0,80` em sessão salva até 07/Jul/2026 | `+14%` | `+42%` (3 alvos) |

  As frações admissíveis de sub-linha saem desses pares. É **proibido** combinar a fração de um stage com o bônus de outro: `0,70` com `+10%` descreve um personagem que não existe. Era exatamente o que o modelo antigo permitia — fração fixa em `0,70` (o valor do stage 3, tratado como se fosse a mecânica inteira) e taxa por alvo escolhida livre a cada cast —, e era o que sustentava `kim` `16:15:56` (`t = 0,10` com `F = 0,70`, na mesma sessão em que os outros 73 casts fecham em `t = 0,14`). Com os pares atrelados esse cast deixa de ter sub-linha; o turno continua resolvido como `Great Energy Beam` de 7 hits.

  **A fração do stage 3 segue a data da sessão** (emenda de 23/Dez/2026, change `date-beam-side-fraction-and-own-target-count`, fato do usuário): o lateral causava `0,80` do central e caiu para `0,70` depois de 7 de julho de 2026. Sessão salva até 07/Jul/2026 usa só `0,80`; de 08/Jul/2026 em diante, só `0,70`. Sessão sem data usa `0,70`, o valor atual do jogo: aqui quem pede data é o valor antigo, ao contrário dos regimes posteriores que `D-016` lista. Nos stages 1 e 2 não há mudança conhecida, nem log anterior ao corte. Medido nos beams sem crítico com dois níveis de dano, sem usar rótulo do motor: `ranking sorcerer jun17`, `jun18` e `jun22` fecham exato com `0,80` em 117 de 119, e nenhum com `0,70`; `kim` (14/Jul/2026) e `dlc ms` (17/Jul/2026) fecham 178 de 178 com `0,70`, e nenhum com `0,80`. Não há log de sorcerer entre 23/Jun e 09/Jul/2026: o dia do corte é o que o usuário informou.

  **Cada sub-linha conta os próprios alvos** (mesma emenda; resolve a ambiguidade que esta regra declarava). O bônus por alvo é contado em cada sub-linha, com teto de 3 alvos em cada: `razão = fração × (1 + bônus × alvos do lateral) / (1 + bônus × alvos do central)`. A leitura da tooltip ("for each target hit by **the central beam**") daria o mesmo bônus às duas, e a razão seria sempre a própria fração; ela **não** é admitida. Entre os beams em que as duas leituras preveem valores diferentes, 785 fecham exato só com a contagem própria e nenhum só com a outra (3 pareciam fechar: nos 3, um auto ataque que matou está contado dentro do beam). Os casts de `dlc ms` em `0,700` exato, que sustentavam a dúvida, têm contagens iguais depois do teto. Caso-prova: `kim` `16:12:55`, dois hits no mesmo mob e mesmo estado (`2011` e `1580`, razão `0,7857`), contra `0,7860` previsto por `0,70 × 1,28/1,14`.

  O alvo morto por charm durante o beam (hit virtual, `S-014e`) também é alvo dele, mas não aparece na lista de hits. A contagem de cada sub-linha vai dos hits visíveis dela até esse número mais os virtuais do bloco, e a soma dos virtuais contados nas duas não passa do total. Casos-prova: `dlc ms` S1 `21:56:30`, `5001 OK` central e `5303`, `3661` laterais, com um `walking pillar` morto por charm no lateral (`0,70 × 1,42/1,14 = 0,8719`); `ms devoted` S1 `03:07:51`, `3726` central e oito laterais, com um `devoted radiant templar` morto por charm no central (`0,70 × 1,42/1,28 = 0,7766`).

  **Níveis quase iguais só separam com a conta exata do jogo** (mesma emenda). Com `0,80`, o lateral de 3 alvos sobre o central de 1 dá `0,80 × 1,42/1,14 = 0,9965`, dentro da tolerância de cluster elemental: um beam de um nível só viraria central mais lateral por `±1` de arredondamento. Quando a diferença entre os dois níveis cabe nessa tolerância, a distribuição só vale se existir um dano-base inteiro `B` com `central = FLOOR(B × (100 + g × c) / 100)` e `lateral = ROUND(FLOOR(B × (100 + g × n) / 100) × fração)` em todos os hits não-overkill das duas, onde `g` é o bônus por alvo em pontos percentuais e `c` e `n` são os alvos de cada uma. O central provado pelo leech de um overkill (`M-035b`, item 2) não depende dessa conta: ali a prova é o leech. É o mesmo princípio daquele item, nunca supor um central sem prova, e não cria limiar: usa a tolerância que já existe. Controle: `0,80` aplicado de propósito a 1.444 beams de 08/Jul/2026 em diante, onde todo rótulo é falso, dá 15 centrais falsos sem a trava e 0 com ela. Caso-prova: `ranking sorcerer jun17` `20:41:17`, originais `2335` central e `2327 ×3` laterais (`B = 2049`). Contraprova: `Mrowdy 2` S0 e `ms boss` S14 `17:16:37` continuam sem sub-linha.

  **O stage é um só na sessão** (emenda de 27/Set/2026, change `model-sorcerer-beam-sublines`, decisão do usuário; substitui a pendência "o stage não é cravado por sessão"). O stage é propriedade do personagem, como o tier do Executioner em `M-034a`, logo é **setup da sessão**. Ele é inferido **antes da passada final**, a partir dos beams cujo bloco final valida na passada sem leech (ou na primeira passada, quando o setup de leech vem dado nas opções e essa passada não existe): contam só os **discriminantes**, os que um único stage explica. Se todos concordam, esse é o stage da sessão, e daí em diante o validador de sub-linhas só admite os pares dele. Sem beam discriminante, ou com discordância, o stage fica **desconhecido** (`D-006`) e os três continuam admitidos — **nunca** por maioria. O stage **não** é herdado de outra sessão. Medido: `alumnishocks` S0 e `alumnishocks 2` S0 (personagem `Alumni Shocks`) são **stage 1**, com 5 e 44 beams discriminantes, todos em stage 1; `kim`, `dlc ms` S0/S1, `aquatic` S0–S2 e `death echo` são stage 3; os sorcerers pré-cutoff não têm beam validado e ficam com o stage desconhecido. Com o elemento pela estância (abaixo), cada beam do corpus já só fecha num stage, então cravar o stage não muda turno nenhum hoje: ele existe porque é fato do personagem e barra, em logs futuros, um beam que só fecharia num stage por coincidência. `ranking sorcerer jun17`, `jun18` e `jun22` são stage 3. A primeira testemunha real do stage 2 é `ranking sorcerer dez20` S0 (20/Dez/2026): 61 de 64 beams com dois níveis fecham exato com `0,40` e `+12%`, e a sessão crava stage 2.

  O leech também é cardinal por sub-linha: um segmento central de 1 hit pode fechar `N_leech=1` sem ser AA. A sub-linha é bloco de spell concreta determinística, então vale para ela a mesma regra de leech esparso da spell concreta: é aceita com **ao menos uma confirmação e nenhuma contradição** (a regra que o motor chama de V27). Antes, com `k ≥ 4`, uma sub-linha com 1 confirmação era reprovada e uma com 0 confirmação passava como neutra. Caso-prova: `dlc ms` S0 `21:44:27` — o lateral de 5 hits tem uma confirmação e zero contradição, e o beam valida em fire, stage 3, fração `≈ 0,8721`, com `2420` central e `2111 ×2`, `2856`, `2865 ×2` laterais. Esta regra rotula por tier (`central`/`side`) os hits de um componente de beam; para classificação de turno, um beam validado por esses subníveis continua sendo **uma única spell concreta**, e a cardinalidade de leech de uma sub-linha não é evidência positiva de AA por si só. Cada hit ganha `beamSide` e a linha de rotação ganha sub-linhas `central`/`side` (mesmo encanamento do Terra Burst).

- **M-035a — A isenção de beam vale só dentro da fração declarada:** por M-035, dois níveis no mesmo mob e mesmo estado são mecânica declarada, e por isso não disparam o veto de exatidão same-mob (S-004a) nem podem virar evidência positiva de AA (H-005c). Essa isenção termina onde a mecânica termina: a fração observada vive na família de pares de `M-035` (fração do stage com o bônus contado em cada sub-linha), e o piso adotado é o lateral sem bônus contra o central saturado em 3 alvos, **minimizado sobre os três stages** — `0,25 / (1 + 0,10 × 3) ≈ 0,192`, logo abaixo do menor par possível (`0,25 × 1,10/1,30 ≈ 0,212`). O valor anterior (`0,70 / (1 + 0,14 × 3) ≈ 0,493`) era o mínimo do stage 3 tratado como se fosse o mínimo da mecânica inteira; com a tabela de stages ele deixa de ser o piso, e razões entre `0,192` e `0,493` passam a caber na mecânica declarada (território de stage 1/2; stage 1 tem testemunha em `Alumni Shocks`, `M-035`). Uma razão same-mob **abaixo** desse mínimo não é sub-linha nenhuma: nenhum tier de mastery a produz, e tratá-la como mecânica declarada apaga evidência real de fronteira. O limite é **derivado** das constantes já declaradas nesta regra, não um limiar novo. Caso-prova: `Mrowdy 2`/`ms boss` `17:16:37` — `roaming dread` com `112` e `2448` no mesmo estado (razão `0,046`, enquanto a sub-linha exigiria ≈`1958`, com o lateral de `0,80` daquela data); o `112` é o AA de varinha, confirmado pela distribuição de AA da própria sessão nesse mob (mediana `124` em `1020` hits), e o turno é `A1 + Great Energy Beam`. Contra-exemplo que permanece isento: `kim` `16:13:26`, `stalking stalk` `1155/1650 = 0,700` exato.

  Beam é 100% elemental determinístico, mas o **elemento efetivo depende da estância** do sorcerer (`M-043`), então o elemento não é assumido do perfil. **O elemento segue a ordem da máquina de conversão de `M-043`** (emenda de 27/Set/2026, change `model-sorcerer-beam-sublines`, decisão do usuário; substitui a escolha pelo menor desvio da fração, que punha oito beams do corpus no elemento errado): `converted` → [estância, nativo]; `arm`/`rearm` → [estância]; `native`/carga desconhecida → [nativo, estância]. O segundo elemento só entra como **último recurso**, quando nenhuma distribuição de central e lateral fecha no primeiro; um terceiro nunca é usado. Sessão anterior a 16/Jun/2026 (`not_applicable`) usa só o nativo. Com a **estância desconhecida**, o motor testa `{death, energy, fire}` (D-010a) e escolhe o elemento de **menor spread** dentro dos níveis, com o perfil só no empate, e **só as distribuições desse elemento** decidem o rótulo `central`/`side`. Um contexto montado à mão, sem setup de estância (teste, ferramenta), mantém a busca antiga (menor desvio da fração primeiro). Quando o validador de sub-linhas não fecha, o bloco genérico do beam é revertido no **primeiro** elemento da máquina. A reversão por-mob normaliza mitigação/modificador, então o split funciona com mobs de espécies diferentes no mesmo cast e cada cast é auto-suficiente. No espaço revertido, o nível alto = central e o baixo = side; cada cast é validado contra os pares finitos da tabela de stages, onde `bonus_*` vem da contagem de hits daquela sub-linha. Um hit que não bate em nenhum dos dois (contaminação por outra spell no mesmo canal elemental — ex.: `exevo mort ora`/Death Echo no canal death — ou dano de overkill truncado que nem a prova nem o piso de `M-035b` põem numa sub-linha só) fica sem tier (`null`, agrupado em `central` na exibição, conservador), nunca forçado num tier com `F` errado. Death Echo (`exevo mort ora`) e Energy Wave (`exevo vis hur`) NÃO são reclassificados como beam.

  Casos-prova: `logs/death echo server log.txt` / `logs/death echo local chat.txt` (`Fri Jul 10 2026`, sorcerer solo `Very Pog`, pós-cutoff), turno `11:06:22` — componente `Great Death Beam` (cast `rearm` na estância death, elemento `death`, `F = 0.70`): revertidos `cyclursus 1700`/`roaming dread 1805` → central (nível ~1600); `cyclursus 1189`/`roaming dread 1263 ×4` → side (nível ~1120 = `1600 × 0.70`); `504 OK` (overkill) → **central**, pelo dano real que o leech dele prova (vida `170` e mana `109`, iguais às do central `cyclursus 1700`; `M-035b`). O texto anterior deste caso-prova dizia `504 OK → null`; corrigido em 27/Set/2026 por decisão do usuário. Mais casos do elemento pela estância: `alumnishocks 2` `18:30:18` (Great Energy Beam `arm` → energy, stage 1, `1320` central e `389 ×2`, `121 OK` laterais; antes saía em fire), `aquatic` S2 `13:05:51` (`arm` → energy; antes death) e `dlc ms` S1 `21:52:46` (`converted` → fire primeiro; o dano fecha igual em death e em fire). `logs/dlc ms Server Log.txt` / `logs/dlc ms Local Chat.txt` (`Fri Jul 17 2026`, pós-cutoff), Great Death Beam com elemento efetivo `fire`: `21:36:49` fecha `side/central ≈ 0,7769`, explicado por `0,70 × 1,42 / 1,28` (side com ≥3 alvos, central com 2); `21:44:27` fecha `≈ 0,8721`, explicado por `0,70 × 1,42 / 1,14` (side com ≥3, central com 1); `21:41:16` fecha `≈ 0,5620`, explicado por `0,70 × 1,14 / 1,42` (side com 1, central com ≥3). Esses hits são spell de beam, não AA. `Great Energy Beam` em energy é exercitado por `alumnishocks`, `aquatic` e `kim`; `Energy Beam` (`exevo vis lux`) continua sem caso-prova. Fixtures sem ação de beam permanecem idênticos (o detector encontra o conjunto vazio e retorna sem mutar nada).

- **M-035b — O dano real de overkill provado pelo leech põe o overkill no nível da sua sub-linha:**
  `ESTADO: decidida e IMPLEMENTADA em 27/Set/2026 (change `model-sorcerer-beam-sublines`; os 70 turnos alterados foram aprovados pelo usuário no gate da Fase 4).`

  Quando o raio do meio de um beam mata o alvo, o log mostra só a vida que sobrava (`D-011`), e
  o nível do central fica invisível no dano exibido. O leech absoluto continua valendo
  (`D-019`/`D-025`) e reconstrói o dano real. Esta regra diz quando esse dano real é **prova**
  de nível e o que ele decide.

  1. **Prova do dano real.** O dano real de um overkill só fixa nível quando é **provado**, por
     uma de duas vias:
     - **vida e mana concordam**: os dois canais reconstroem um mesmo dano real, com a tolerância
       de leech de `D-024`. Os caps de vida e de mana são independentes, então dois canais
       concordando provam que nenhum foi cortado;
     - **a reserva não encheu**: num canal sozinho, **todo** hit principal seguinte do mesmo
       golpe (ao menos um; sem hit virtual nem dodge) ainda ganhou aquele recurso, e **nenhuma**
       perda desse recurso aparece no server log entre o overkill e esses hits — dano recebido na
       vida (`You lose N hitpoints`) ou mana perdida pelo magic shield (`You lose N mana`). Se a
       reserva tivesse enchido com o overkill, o hit seguinte não ganharia nada; uma perda no meio
       pode ter esvaziado a reserva, e desfaz a prova. O parser registra em cada evento quantas
       perdas de vida e de mana vieram antes dele (fato observado, no molde da época de barreira
       de `D-011a`).

     Fora disso o leech do overkill **não** fixa nível: dá só piso (item 4). Caso que a segunda
     via decide sozinha: `alumnishocks 2` `18:31:42`, `mega dragon 1334 OK` com vida `200` (igual
     ao dano que o personagem acabou de receber, portanto capada) e mana `297`; os três hits
     seguintes ganham mana `36`, `35`, `35`. Caso que ela recusa: `kim` `16:15:56`,
     `nighthunter 323 OK` com mana `261` — o hit seguinte ganha `176` e os demais não ganham
     mana, então a reserva encheu e o `323 OK` não tem dano real provado; o turno continua
     `A0 + Great Energy Beam 7`, sem sub-linha.

  2. **Forma A — central só em overkill.** Quando as âncoras (os hits não-overkill) formam **um
     nível só** no elemento do beam, todas são **laterais**. O nível do central sai do dano real
     provado dos overkills postos no central, revertido (`D-010a`) no elemento do beam; conta só
     overkill do **mesmo estado** de crítico, Low Blow, Savage Blow e Onslaught de alguma âncora.
     **Todo** overkill com leech desse estado posto no central tem de ter o dano real provado —
     um sem prova não pode ser central nessa distribuição (decisão do usuário, 27/Set/2026; o
     único turno do corpus em que isso decide é `dlc ms` S0 `21:42:47`, que fica sem sub-linha) —,
     e pelo menos um tem de estar lá: o motor nunca supõe um central sem prova. O central é a
     interseção dos intervalos de original desses overkills, com a tolerância de cluster
     elemental, e a fração do stage é testada contra o intervalo inteiro. Como qualquer
     sub-linha, a forma A exige ao menos 3 hits principais no bloco. Até esta regra, esses beams só fechavam num
     terceiro elemento, por coincidência, e com central e lateral invertidos. Casos-prova
     (`alumnishocks 2` S0, energy, stage 1): `18:26:16` — `175 OK` central (vida `699` e mana
     `422` reconstroem `≈ 2312` com `N = 1`), `91 OK`, `653 ×2`, `684 ×2` laterais, fração
     `≈ 0,2955`; `18:31:29` — `1560 OK` e `1622 OK` centrais (`N = 2`), `466`, `445`, `466`,
     `445` laterais, e o turno continua `A1 + Great Energy Beam 6`; mesma forma em `18:22:39`,
     `18:25:35`, `18:27:45`, `18:28:09`, `18:30:11`, `18:31:14` e `18:31:42`. Contraprova
     (forma E): `18:31:58` tem os quatro hits no mesmo nível e o `361 OK` com o leech dos `537`,
     logo não há central provado e o beam fica **sem** sub-linha.

  3. **Nível.** Toda distribuição candidata de central e lateral — a normal, de dois níveis de
     âncoras, e a da forma A — rejeita um overkill provado cujo intervalo de original não cruza o
     cluster da sub-linha em que foi posto (com a tolerância de cluster elemental). A comparação
     só vale quando a sub-linha tem âncora do **mesmo estado** de crítico, Low Blow, Savage Blow
     e Onslaught do overkill, e é feita contra o cluster dela (em espaço revertido). Sem âncora do
     mesmo estado, o overkill não vota: entre estados a reversão depende do multiplicador de
     crítico inferido, e Savage Blow sem nível conhecido só tem a normalização larga da união dos níveis (`D-008a`). Casos-prova: `aquatic` S2 `13:05:51` —
     `quara raider 763 OK` (vida `476`, mana `330`) tem o leech dos `4394` centrais, logo vai ao
     central (`N = 3`), e a cardinalidade que sobra põe `2376 OK`, `2509`, `2606 ×2`, `3077 ×2` no
     lateral; `alumnishocks 2` `18:25:16` — `20 OK` e `1156 OK` centrais, `145 OK`, `94 OK` e
     `235 OK` laterais; `aquatic` S0 `10:44:32` — a mana do `588 OK` é a do central `raider 3004`.
     Contraprova do estado: `aquatic` S0 `10:44:52`, âncoras não-críticas e overkills críticos com
     Low Blow; sem a restrição de estado, esse beam e o de `10:45:14` perdiam a validação.

  4. **Piso.** O dano exibido de um overkill (truncado) e o dano que o leech observado implica
     só podem **subestimar** o dano real (`D-011`/`D-025`; capped-low, `V-014`). O maior dos
     dois — o do leech calculado com a **maior** taxa admissível, isto é, o menor dano real
     possível —, revertido no elemento do beam, não pode passar do nível de uma sub-linha mais a
     tolerância: se passa, o overkill não está nela. O piso não exige prova e **nunca** confirma
     nível; ele só exclui. Vale a mesma restrição de estado do item 3. Casos-prova: `kim`
     `16:15:34` — `sulphider 1856 OK` reverte o dano exibido para `1537` em energy, acima do
     lateral `≈ 1500`, logo é central; `dlc ms` S1 `21:53:29` — `darklight striker 1971 OK` tem
     vida e mana que não concordam, mas a mana `420`, com o `N` do lateral, já implica dano real
     muito acima do lateral. Sem o piso, o leech esparso de `M-035` apagava 15 rótulos em 7
     beams, ao menos três certos (`kim` `16:15:34`, `dlc ms` S1 `21:52:37` e `21:58:41`).

  5. **O `N` da sub-linha conta o hit virtual.** Ao reconstruir o dano real de um overkill, o
     `N` de uma sub-linha vai da contagem dos hits dela até essa contagem mais os hits virtuais
     de charm-kill do bloco (`S-014e`): o hit virtual entra na cardinalidade do componente sem
     estar na lista de hits que o validador enxerga. Caso-prova: `dlc ms` S0 `21:37:37` — o
     lateral tem 8 hits visíveis e um `darklight striker` morto por charm; o
     `walking pillar 488 OK` tem mana `140`, igual à do `walking pillar 5060` lateral, e o nível só
     fecha com `N = 9`. Sem o virtual, esse beam e o de `dlc ms` S1 `21:54:37` perdiam a validação.

  Em sessão com omega, os itens 2 a 4 leem o overkill também com omega (`M-039e`).

  Rótulo final: como em `M-035`, cada hit recebe o tier unânime entre todas as distribuições
  válidas (do elemento escolhido), e o empate deixa o hit sem tier. Ambiguidade real aceita pelo
  usuário: `dlc ms` S0 `21:35:10` — central 4 e lateral 9 fecham com `2990 OK`, `3018 OK` ou o
  virtual no central, e os dois overkills ficam sem rótulo (antes tinham, pelo consenso que
  reprovava 1 confirmação).

  **Limites declarados.** (a) O teste de beam no turno inteiro, que decide `A0` na escada de
  `V-011`–`V-015` (`unified-turn-resolution.js`), não enxerga o hit virtual, que só entra no
  componente; medido, 3 turnos perdem o motivo "beam no turno inteiro" e continuam `A0` pelo
  default, com a mesma contagem (`dlc ms` S0 `21:37:37`, S1 `21:54:37`, `kim` `16:25:08`).
  (b) Carimbo de `beamSide` em AA continua quando o turno inteiro fecha com o AA dentro de uma
  lateral (`alumnishocks` `19:01:14`, `alumnishocks 2` `18:27:38` e `18:31:50`); a decisão A1
  vem da fronteira de tempo, acima na escada, e o rótulo em AA é indiferente por decisão do
  usuário. (c) Carimbos órfãos de dodge de dano zero na janela do beam (`kim` `16:14:08`,
  `16:18:55`, `16:23:43`, `16:25:31`; `alumnishocks 2` `18:24:35`) ficam para a change do AA de
  mage (`V-018a`).

  Medido no corpus (protótipo da Fase 3 e implementação): 0 contagens A/S mudadas nos 1.395
  turnos de sorcerer pós-cutoff; 69 turnos com mudança só de rótulo, elemento ou stage e 1 só de
  resolver; sorcerers pré-cutoff, druid e paladin sem mudança nenhuma.
  (M-035, M-035a, M-043, D-008a, D-011, D-019, D-024, D-025, S-014e, V-014)

- **M-036 — Bônus de dano do player contra classe de bestiário:** um perk de **proficiência de
  arma** dá ao personagem `+N%` de dano contra TODOS os mobs de uma classe de bestiário inteira
  (`bestiaryClass` em `js/mob-element-mods-post-2026-06-16.js`, mesclado do `bestiary.json`
  oficial). O perk é natural da arma (Bird `+5%` e `+6%` nas armas Falcon; Human `+3%`) ou vem de
  reshape (M-036b); corrigido em 03/Nov/2026 pelo usuário, porque a redação anterior o chamava de
  reward de bestiário. É fato do **personagem**, não do mob nem do
  elemento — entra como multiplicador pós-mitigação uniforme (`bestiaryClassMultiplierForHit`
  em `js/unified-formulas.js`, na fila de D-010i),
  afetando igualmente a reversão física (AA) e elemental (spell/runa/granada) contra mobs
  da classe detectada.

  Detectado por sessão (`inferBestiaryClassDamageBonus`, `js/unified-classification-engine.js`)
  usando o dano de charm ofensivo como testemunha (sem charm, ver M-036b): é FIXO por mob (sem sorteio), então
  `hitpoints × 0.05 × mitigação × effectiveMod(modElemento, pierce)` prevê o valor exato
  quando não há bônus. `pierce` usa a mesma fórmula do dano normal do player
  (`pierceForElement`/`effectiveMod`) e precisa somar **todas** as fontes observadas na
  própria linha do charm: `+0.08` de "increased damage by Expose Weakness", `+0.16` de
  "active elemental amplification" (D-010c), mais qualquer pierce já inferido pra sessão
  (`context.bmPierce`, holy/physical). **Reconstruir a testemunha com um hit sintético que
  omita uma dessas fontes é erro**: a fonte omitida vira resíduo sistemático em
  `observado/esperado` e é lida como bônus de classe. Pelo mesmo motivo, as testemunhas
  são agrupadas por `(mob, elemento, estado de pierce)` — linhas com e sem amplification
  nunca compartilham mediana. Caso-prova do erro: `uhax 3` S1, `darklight matter`,
  `enflame charm`; o log traz as quatro variantes e cada uma bate a sua conta
  (`1785` sem EW e sem amp, `1900` sem EW e com amp, `1842` com EW e sem amp, `1957` com
  EW e com amp). Com 251 linhas amplificadas contra 20 não amplificadas, a mediana caía na
  população amplificada e era comparada ao esperado da outra; a razão `1,33/1,25` era
  arredondada para um "bônus de 6% da classe `slime`" inexistente, que virava
  `postMultiplier` e derrubava o original da runa de `751` para `709` (valores sob o passo `CEIL` anterior; com `ROUND`, D-010a, o original comum do bloco é `752`).

  **Conta exata do charm (09/Nov/2026, aprovada pelo usuário).** O dano de charm ofensivo segue a
  cadeia discreta de D-010a: `O = ROUND(hitpoints × 0,05)`; com omega, `O' = ROUND(O × 1,06)`
  (D-010b, antes da resistência); `E = ROUND(O × m)` em double, com o empate de meio de D-010a, `m = effectiveMod(mod do elemento, pierce da
  linha)`; `A = FLOOR(E × M)`, `M` = mitigação da tabela, com a janela de D-010a: vale todo `A` entre os
  que saem de `mit − 0,005` e `mit + 0,005` ponto, quando `mit > 0` (22/Dez/2026, change
  `support-bone-bear-hidden-kill`, decisão do usuário; caso-prova `zunino turnos errados`: o `curse` no
  `haunted hunter`, mitigação `4,87`, mostra `1299`, e a mitigação exata dá `1300`; sem a janela a sessão
  perdia o bônus Undead de 2,5%). Sobre `A` incidem, um a um com `FLOOR`,
  os multiplicadores finais da linha (classe de bestiário, Bounty, postura). Uma linha de
  testemunha **bate** quando o valor observado é **igual** a um desses resultados; não há outra tolerância. O bônus
  de classe usado na conta é o candidato da grade mais próximo da mediana medida. Na razão entre
  dois níveis observados (omega sem âncora, M-039), o nível alto confirma omega quando está em
  `[FLOOR(base × 1,06); (base + 1) × 1,06)`. Protector (postura `×0,85`) fica sem conta exata: o
  valor fracionário continua candidato. Até 08/Nov/2026 valia a tolerância
  `max(2; esperado × 1,25%)`. Medição (09/Nov/2026, corpus inteiro): nenhum turno muda; `monk` e
  `monk 2` perdem o `+2%` falso (vida `51→50`/`53→52`, mana `16,25→16`).

  Procs dentro de uma janela de utevo grav san são excluídos (grav san
  também infla dano de charm, M-016/`inferGravSanSetup`). "due to active charm upgrade" no
  sufixo NÃO afeta dano (é só chance de ativação do charm) e é ignorado. Vota por CLASSE
  (não por mob) entre `BESTIARY_CLASS_DAMAGE_BONUS_CANDIDATES`, exigindo unanimidade entre
  todas as linhas testemunhas da classe — sem isso, ela fica sem bônus em vez de arriscar
  um valor por maioria.

  **Testemunha única é aceita.** Exigir mobs distintos foi implementado, medido e
  revertido: em `ingol ed` S0 a classe `bird` tem `harpy` como única testemunha e o bônus
  de 5% dali é real — com ele os 251 turnos fecham com zero violação de invariante, sem
  ele aparecem 166 violações `S-004/H-001/H-002`. A cardinalidade de testemunhas não
  distingue bônus real de artefato; o que distingue é o efeito sobre a coerência da
  reversão — bônus real fecha os blocos determinísticos, artefato os quebra.

  **Limitação conhecida e não trabalhada: a grade não tem hipótese nula.**
  `BESTIARY_CLASS_DAMAGE_BONUS_CANDIDATES` começa em `0,02`; não existe candidato `0`.
  Quando a única testemunha de uma classe fica dentro da tolerância dos dois lados, o
  detector é obrigado a escolher o menor candidato da grade em vez de concluir "sem
  bônus". Caso medido: `monk` S0, classe `extra dimensional`, uma linha só
  (`mitmah scout`, energy, n=4), observado `202` contra `200,19` sem bônus e `204,19` com
  `2%`, e a tolerância `max(2; esperado×1,25%)≈2,5` (até 08/Nov/2026; hoje vale a conta exata acima) aceita os dois.

  **Correção de 25/Out/2026 — nos logs de `monk` e `monk 2` o `+2%` não existe.** A redação
  anterior chamava o `2%` de `monk` S0 de artefato da grade e tratava o `+1,2%`–`+1,5%` de
  `monk 2` S0 (`chastener` earth `547`, `skirmisher` fire `617`, `marksman` physical `595`)
  como bônus real. Os dois logs não têm data e o motor os lê com a tabela pós-cutoff. Pela
  cadeia de D-010a, com a mitigação da tabela **pré**-cutoff as quatro testemunhas fecham
  exatas sem bônus nenhum: `mitmah scout` `197 → 207 → 202` (mitigação `2,02%`; com a pós,
  `3,22%`, dá `200`), `chastener` `547`, `skirmisher` `617` e `marksman` `595` (com a pós,
  `539`, `608` e `587`). A diferença que o detector lê como bônus de classe é a mitigação nova
  da tabela pós (`reports/radiant-fase1-2026-10-24/monk-charm-pre-vs-post.mjs`). O achado é
  desses dois logs; não foi medido em outra sessão sem data. Desde 11/Nov/2026 os dois logs têm a
  linha `saved` de 10/Jun/2026, e o motor os lê com a tabela pré.

  Impacto medido: **nenhum turno** de `monk` ou `monk 2` depende desse bônus — com e sem
  ele os dois logs dão 10 violações de invariante e zero turno com diagnóstico diferente.
  O efeito fica no dano base revertido (~2%) e, desde M-036a, na taxa de leech inferida
  (`monk` vida `50%` → `51%`, mana `16%` → `16,25%`; `monk 2` vida `52%` → `53%`, mana `16%` →
  `16,25%`), que sobe um degrau por causa do bônus falso. Aceito pelo usuário em 25/Out/2026
  como pendência declarada; nem a grade nem a tabela desses logs foram mudadas.

  Caso-prova (bônus real): `logs/ingol ed Server Log.txt` / `logs/ingol ed Local Chat.txt`
  (`Fri Jul 17 2026`, druid, sem utevo grav san — a spell é exclusiva de paladin) — harpy
  (`bestiaryClass: Bird`) diverge consistentemente `×1.05` do original de gelo revertido
  em 143 componentes da sessão (crape man/rhindeer, não-aves, batem exatos); confirmado
  pelo `freeze charm` da harpy: observado `431` vs esperado `411.05`
  (`7700 × 0.05 × 0.970596 × 1.10`), razão `1.0485`. Sem o multiplicador de classe, os 11
  turnos de `Ice Burst (exevo ulus frigo)` falhavam `validateTerraBurstBonusBlock`
  (`terra_burst_bonus_cluster_span_too_wide`) e a UI não mostrava sub-linhas
  base/bônus — com a classe `Bird = 0.05` aplicada, 10/11 turnos fecham o cluster no
  nível correto `1.4`.

  Caso-prova negativo (falso positivo evitado): `logs/mazzerinbarrage server log.txt`
  sessão salva `Sun Jun 28 23:02:16 2026` (paladin, `utevo grav san` ativo, `gravSanSetup.bonus
  = 0.12`, `bmPierce = 0.04` holy/physical) — sem descontar grav san/EW/bmPierce, 4 classes
  divergiam `~3–12%` da fórmula bruta (falso positivo "Construct +3%" via `walking pillar`);
  com os 3 descontos, as 8 combinações mob×EW fecham em razão `0.9995–1.0003`, nenhuma
  classe é confirmada (correto — este log não tem o reward). Fixtures sem charm elemental
  fora de janela de grav san permanecem idênticos (o detector retorna `bonus: 0` e o
  pós-passe é inerte).

  - **M-036a — O bônus de classe infla o dano exibido, não o leech:**
    **Exceção:** de 30/Nov a 14/Dez/2026 o leech segue o dano mostrado e o bônus fica na base (D-030a).

    `ESTADO: decidida em 20/Out/2026 (usuário) e IMPLEMENTADA em 25/Out/2026 (change
    `exclude-class-bonus-from-leech-basis`): `leechDamageBasis` (`js/unified-setup-inference.js`)
    divide pelo multiplicador de classe, no mesmo divisor de prey, Bounty, grav san e Protector.`

    O leech é creditado sobre o dano **antes** do bônus de classe de bestiário, como prey,
    Bounty e `utevo grav san` (D-030), e ao contrário de omega (M-039). Logo a base de leech
    (D-023/D-024) de um hit em mob da classe detectada divide o dano exibido por
    `1 + bônus`. Medição model-free em `ingol ed` S0 (Bird `+5%`): dentro de cada componente
    — mesmo cast, mesmo `N` e mesma taxa —, a mediana de `vida / dano` dos mobs Bird contra a
    dos não-Bird dá `0,9532` em 153 componentes mistos (`1/1,05 = 0,9524`; se o leech
    acompanhasse o bônus, seria `1`). Primeira medição em 01/Set/2026 (`0,9529`); re-medida
    em 20/Out/2026 com o motor vigente.

    Sessão em que **todos** os mobs são da classe não discrimina: o bônus fica uniforme e se
    confunde com a taxa da grade de D-020. Caso: `ms devoted` (20/Out/2026, três
    `devoted radiant` Human, `+3%`) fecha igual com o bônus dentro da base e vida `25%` ou
    fora dela e vida `25,75%`.

    **Caso-prova que discrimina: `radiant` S0** (`14/Oct/2026 06:59:08`, paladino `Mazzeriin`,
    Human `+3%`, todo mob da classe, vida `50%`, mana `16%`). Aqui a grade de D-020/D-020a não
    tem `48,5%` nem `15,53%` para absorver o `3%`: com o bônus dentro da base, o esperado de
    leech fica 3% acima do observado em todo golpe e a partição certa morre só por
    cardinalidade (21 de 25 turnos), empata com cortes errados (1) ou a granada vai para o turno
    de cast+4 (3). Com ele fora, a mana fecha
    exata no N do bloco em ~90% dos golpes, e o corte AA × Ethereal Barrage é o da razão
    vida/mana de cada golpe (`0,50/0,16 = 3,125` no AA, `0,60/0,16 = 3,75` no Barrage), que
    independe da base. Ex.: `06:51:26`, `zealot 1800 CRIT` no Barrage de 5, mana `79` =
    `CEIL((1800 / 1,03) × 0,16 × 0,28)` (com o bônus dentro, `81`) → `A6 + Ethereal Barrage 5`.
    Medido no corpus inteiro: 31 turnos mudam, todos do `radiant` (28 → 3 sem classificação;
    os 3 restantes começam por dano de fire bomb, M-038); nas 6 sessões com bônus de classe
    detectado, nenhum outro turno muda de componente, `N` aceito ou marca de golpe. A taxa
    inferida muda em `ms devoted` S0/S1 (vida `25%` → `25,75%`, mana `16%` → `16,5%`), `monk` S0
    e `monk 2` S0 (ver o bônus falso desses dois logs, acima); `ingol ed` S0 (classes mistas) e
    `radiant` S0 mantêm as taxas.

    **Resíduo declarado:** com a divisão real (a mesma aritmética de prey e grav san), a mana sai
    `1` acima do esperado em ~12% dos golpes do `radiant`, dentro da tolerância de D-024. Inverter
    os `FLOOR` sucessivos de D-010g (dano inteiro antes do bônus) dá a mesma classificação e só
    reduz o `+1` (23 → 12 golpes de AA); não adotado, porque valeria também para prey e grav san
    (decisão do usuário, 25/Out/2026).

  - **M-036b — Bônus de classe pelos hits com prey (03/Nov/2026, decisão do usuário):** o bônus de
    classe também é detectado sem charm, quando o charm não decidiu nada (fonte `no_...`: sem
    testemunha na sessão). Bônus ou ausência provados pelo charm prevalecem. Quando o prey é o último
    passo, `FLOOR(inteiro × 1,25)` nunca deixa resto 4 na divisão por 5; logo, um hit com prey e
    resto 4 prova um multiplicador depois do prey (D-010i).

    Por classe de bestiário e por sessão, usam-se os valores distintos de hits com prey, sem crítico,
    overkill, perfect shot, Bounty ou Onslaught, fora de janela de grav san e com dano de pelo menos
    20. Só se procura bônus se o prey sozinho for contrariado (pelo menos um valor com resto 4). Um
    candidato `b` é aceito quando `FLOOR(FLOOR(x × 1,25) × (1 + b))` alcança **todos** os valores,
    **e** ele é o único candidato assim, **e** o acaso deixaria pelo menos 3 valores de fora. Com mais
    de uma classe aprovada, nada é detectado (D-006). É o mesmo teste de alcançabilidade de M-040a:
    usa só o dano bruto, sem partição, então não depende do rótulo que ajuda a provar (C-006).

    **Candidatos.** A grade de M-036, os perks naturais de arma (`0,5`, `0,75`, `1`, `1,5`, `1,75`,
    `2`, `2,5`, `3`, `4`, `5`, `6`, `10` e `25%`, lista dos planejadores públicos
    `Tibia-Weapon-Proficiency-Helper` e `tibia-weapon-proficiency-planner`, dados do TibiaWiki BR de
    junho de 2026, com 41 entradas divergentes entre os dois) e os 10 níveis do perk de reshape:
    `0,5`, `0,9`, `1,1`, `1,3`, `1,5`, `1,7`, `1,9`, `2,1`, `2,3` e `2,5%`. Os níveis 1, 2, 3, 4, 7 e 10
    foram informados pelo usuário; os níveis 5, 6, 8 e 9 são dedução pelo passo de `0,2`.

    O bônus fica fora da base de leech (M-036a). Casos-prova: `aquatic` S0 (0 de 24 valores
    impossíveis, contra 5,3 por acaso) e S1 (0 de 22, contra 4,8) dão `+2,5%`; o dono do log declara 2
    perks de `2,5%` contra Aquatic e vida `27,75%`, e a sessão passa a fechar nessa vida (`quara raider
    1654`, vida `448`, `N = 1`: base `1613` × `0,2775`). `ms devoted` S0 e S1 confirmam o `+3%` que o
    charm já dava. Nenhuma outra das 80 sessões com prey do corpus é detectada.

    **Limites.** (a) Só um dos dois perks declarados aparece depois do prey; a posição do outro não foi
    medida, e o teste não enxerga bônus antes da mitigação. (b) `aquatic` S2 não tem hit com prey, e na
    leitura sem prey sobram cinco candidatos: fica sem o perk (vida `27,25%`) e não herda de S0 (C-006). (c) Retirado em 21/Dez/2026: dizia
    que o sinal não se aplica sem prey, por causa de `raider 450`, `raider 1434` e `plunderer 1352`. Os
    três fecham com o passo final em double (D-010i): `440`, `1400` e `1320` × `1,025`. (d) O dono declara mana `19%`, e o log mostra `18%` (`quara looter 1571`
    → `276`) e `19,2%` em `quara raider`; a regra segue o log. (e) Em sessão com poucos valores, o
    piso de 3 é a proteção contra acerto por sorte, e ele não elimina esse risco.

    **Leitura sem prey (21/Dez/2026, change `detect-class-bonus-from-final-floor`, decisão do usuário).**
    Quando nem o charm (fonte `no_...`) nem os hits com prey decidem, o mesmo teste roda nos hits **sem**
    prey: `FLOOR(x × (1 + b))` pula um valor a cada ~`1/b` (com `+2,5%`, `39 → 39` e `40 → 41`, e o `40`
    nunca aparece). A população é a mesma, só que sem prey; hit sob Protector (M-041) fica fora nas duas
    leituras. Sem prey não há a prova prévia do resto 4, então a exigência é maior: o candidato tem de ser o
    **único** da lista de M-036c que alcança **todos** os valores, e o acaso deixaria pelo menos 3 de fora.
    Caso-prova: `abzythomas` S0 (17/Dez/2026, quaras, sem charm elemental nem prey) tem 595 valores
    distintos, 0 impossíveis com `+2,5%` contra 14,4 por acaso; o usuário confirmou o perk em 21/Dez/2026.
    Fora da trava do charm, o teste dá `+5,5%` contra Human em `ranking druid dez11` S0 e `uhax 4` S0, o
    mesmo que o charm. A trava fica porque `uhax 3` S1 (slime `+1,7%`, acaso 3,1) e `ranking sorcerer
    nov23 b` S0 (magical `+2%`, acaso 4,6) têm charm inconclusivo e prova fraca. Nenhuma outra sessão do
    corpus é detectada.

  - **M-036c — Os candidatos do bônus de classe vêm das armas e do reshape (11/Nov/2026, fatos do
    usuário):** o bônus de classe de um personagem é a soma de um perk **natural** da arma com até
    **dois** perks de **reshape**, e os dois reshapes podem ser da mesma classe. Logo os candidatos de
    uma classe são `n + r1 + r2`, com `n ∈ {0} ∪ naturais da classe` e `r1, r2 ∈ {0} ∪ níveis de
    reshape` (`0,5`, `0,9`, `1,1`, `1,3`, `1,5`, `1,7`, `1,9`, `2,1`, `2,3` e `2,5%`, os mesmos de
    M-036b, confirmados pelo usuário em 11/Nov/2026). Esta lista por classe substitui a grade fixa de
    M-036 (`2` a `30%`, que tinha `8`, `12`, `15`, `20` e `30%`, valores que nenhuma arma dá) e a
    lista única de M-036b, em todos os lugares que enumeram o bônus: charm (M-036), escada (M-042),
    prey (M-036b), fallback de Bounty e a correção de classe do detector de BM.

    **Naturais por classe** (total de cada arma, somando perks de classe de níveis diferentes, porque
    só um perk fica ativo por nível): Amphibic `4`; Aquatic `0,5`, `1`, `1,5`, `2`, `3`; Bird `5`, `6`;
    Construct `1`, `2`, `3`; Demon `0,5`, `1`, `1,5`, `2`, `3`, `10`; Dragon `2`, `3`, `5`, `10`;
    Elemental `1,5`, `2`, `3`; Extra Dimensional `1`, `2`, `4`; Fey `2`, `2,5`; Giant `3`, `4`, `10`;
    Human `2`, `3`, `4`; Humanoid `2`, `3`; Inkborn `1`, `2`, `3`; Lycanthrope `0,75`, `1`, `1,75`,
    `2`, `2,5`, `3`, `3,25`, `4,25`, `5`; Magical `2`, `2,5`, `3`; Mammal `1` a `6` (passo `1`); Plant
    `1`, `1,5`, `3`; Reptile `1`, `2`, `3`; Slime `3`; Undead `1`, `2`, `2,5`, `3`, `6`, `10`; Vermin
    `1`, `3`, `10`, `25`, `35%`. Fonte: campo `Value` dos perks `Type 6` em
    `https://tibiapal.com/data/proficiency/weapon-proficiencies.json` (435 armas, versão de
    16/Ago/2026). O texto `sourceDescription` do mesmo arquivo diverge do `Value` em 23 perks e não é
    usado.

    **Hipótese nula no charm.** Com candidatos de `0,5%`, um charm pequeno não separa "sem bônus" de
    "bônus mínimo" (`FLOOR(199 × 1,005) = 199`). Por isso `0` entra na votação de M-036: quando `0`
    também é unânime na classe, a classe fica **sem** bônus (D-006). Isso encerra a "limitação
    conhecida" de M-036 (grade sem hipótese nula).

    **Consequências da lista densa.** (a) Sob escada de Combat Mastery (M-042) o teto é só limite
    superior: com candidatos a partir de `0,5%`, ele prova ausência apenas quando fica abaixo de
    `0,5%` e não crava mais um valor positivo — abaixo de qualquer teto acima disso sobrevive mais
    de um candidato, e a classe abstém (D-006). Caso: `picture`, `reptile` com teto `1,0095` sobra
    com 3 candidatos (`0,5`, `0,9%`…) e fica sem bônus, como antes, mas por abstenção e não por
    prova. (b) No fallback de Bounty, a leitura só pela âncora de HP, sem proc de controle sem
    marca, deixa de ter par único: classe e nível de Bounty trocam entre si de `0,5` em `0,5%`, e a
    leitura se abstém, como a própria regra manda quando o par não é único. A leitura pela base
    comum, com controle, não muda.

    Medição (11/Nov/2026, corpus inteiro, 23.059 turnos): nenhum turno ganho, perdido ou trocado
    depois que `monk` e `monk 2` passaram a ter data (abaixo). Antes da data, esses dois logs sem
    cabeçalho eram lidos com a tabela pós-cutoff e ganhavam Extra Dimensional `+1%` e Human `+1,5%`
    falsos, trocando 5 turnos. O usuário informou em 11/Nov/2026 que os dois logs são
    **pré-cutoff**; eles receberam a linha `Channel ... saved Wed Jun 10 ... 2026` (dia fictício,
    autorizado pelo usuário: só importa ser anterior a 16/Jun/2026) e voltaram à classificação de
    antes, sem bônus de classe.

- **M-037 — Decay de cadeia de Chained Penance (mecânica declarada, não reconstruída):**
  `Chained Penance (exori med pug)` de monk (holy, área) encadeia entre alvos e **perde
  uma fração fixa de dano a cada pulo da cadeia** — o dano cai monotonicamente ao longo
  da ordem de encadeamento, e o mesmo mob pode aparecer em posições diferentes de cadeia
  dentro do MESMO cast, com danos distintos. Consequência normativa: dois hits de um
  bloco de Chained Penance no mesmo mob e no mesmo estado de modificadores **podem
  legitimamente ter originais distintos**, e essa divergência **não é contradição**
  (D-006) — é o fenômeno que esta regra declara.

  Esta regra **declara** a mecânica; ela **não** especifica reversão. O classificador
  **não** infere, reconstrói nem compensa o fator de decay, exatamente como faz com os
  sub-tiers central/side de beam (M-035) enquanto o detector correspondente não existir.
  A fração observada nos fixtures é de aproximadamente `5%` por pulo, mas o valor **não
  é normativo** aqui: como nada é revertido a partir dele, cravar a constante gravaria na
  fonte da verdade um número medido num único personagem/log.

  **Limitação conhecida e aceita:** sem a reversão, o dano base agregado (A-006) da linha
  de rotação de Chained Penance é a média de hits em posições de cadeia diferentes, logo
  fica **enviesado para baixo** e não representa nenhum hit individual. A classificação
  em si permanece correta, porque o corte AA × spell nas vocações de AA single-target é
  decidido por posição do primeiro hit e cardinalidade de leech (V-011/V-013), que não
  dependem do decay. Modelar a reversão é melhoria de métrica, não pré-requisito de
  classificação.

  Evidência observada (`logs/monk server log.txt`, mesmo mob e mesmo estado dentro de um
  cast): razões de dano entre hits consecutivos da cadeia `0,9474 / 0,9481 / 0,9488 /
  0,9490 / 0,9493 / 0,9495 / 0,9503` (um pulo) e `0,9006 / 0,9003` (dois pulos, ≈ o
  quadrado do fator de um pulo). Casos-prova: `logs/serverlog6..9.txt`,
  `logs/monk server log.txt` e `logs/monk 2 server log.txt`.

  - **M-037a — Lightning é magia em cadeia (emenda de 19/Dez/2026):** `Lightning (exori amp vis)`
    de sorcerer (energy) também encadeia. Um cast acerta o primeiro alvo e pula para os
    seguintes no mesmo segundo, cada pulo com cerca de `75%` do golpe anterior. As **magias em
    cadeia** são Chained Penance e Lightning, e as duas seguem tudo o que M-037 declara: perfil
    de **área**, decaimento declarado e não revertido, golpes do mesmo cast no mesmo mob e estado
    com originais distintos sem contradição (D-006, S-004a), e o leech pelo fator de área com
    `N` igual ao número de alvos da cadeia. O `75%` não é normativo, pelo mesmo motivo do `5%`
    de M-037: nada é revertido a partir dele. Antes desta emenda, o perfil declarava alvo único,
    e todo cast com 2 ou 3 golpes ficava sem partição. Evidência (`ranking sorcerer dez19` S0,
    `19/Dez/2026`, mob único ravenous lava lurker): razões de um pulo de `0,746` a `0,753` em
    10 pares; `888c → 665c → 498c` às `10:27:10` (`498/888 = 0,561 ≈ 0,75²`); a mana de
    `457/341/256` às `10:12:58` é `37/28/21` = `CEIL(dano × 0,20 × F(3))`. Casos-prova: os 8
    casts em cadeia dessa sessão (`10:12:42` e `10:21:17` com o primeiro alvo morto) e
    `ranking sorcerer nov23 a` S0 (`23/Nov/2026`) `22:38:04` → `A1 + Lightning 2` (feral
    sphinx `469` e lamassu `188`, os dois mortos; a mana `78 → 59 = 0,756` mostra o pulo).

- **M-039 — Perk omega (bônus de dano por vida baixa do alvo):** existe um perk do
  **personagem** que multiplica o dano por **exatamente `1,06`** quando o alvo está com
  pouca vida. Ele é **binário por-hit** (um hit tem ou não tem o bônus), afeta igualmente a
  reversão física e a elemental e está **dentro** da base de leech.

  **O omega entra ANTES da resistência da criatura, com `ROUND`** (emenda de 14/Out/2026,
  change `omega-before-resistance-and-weapon-death-pierce`; fato de domínio trazido pelo Tom e
  confirmado pelo usuário). No hit com omega, `O' = ROUND(O × 1,06)` e só então
  `E = ROUND(O' × m)` (D-010a/D-010b); omega **não** é multiplicador pós-mitigação e não entra em
  `P`. A reversão desfaz o omega depois de desfazer o mod, com a mesma aritmética inteira:
  `O ∈ invRoundMeioParaCima(O', 1,06)`. O perk **alpha** (mais dano com vida alta, M-045) também arredonda com `ROUND`. A redação anterior ("multiplicador plano pós-mitigação",
  invertido com FLOOR ∪ CEIL) era a causa da inexatidão registrada em S-004c-nota. Medição
  (`reports/omega-before-resistance-2026-10-14.md`), pares de omega não-críticos do mesmo turno,
  componente, estágio, mob e estado, omega em `O` × em `E` × pós-mitigação: `crypt` 45/38/35 de 46;
  `15 sept` 93/82/62 de 100; `italian` 38/20/22 de 39 com o death pierce da arma (M-040a).

  **Omega NÃO é descontado da base de leech, e isso é a consequência direta da medição.**
  O desconto de `leechDamageBasis` existe para multiplicadores que inflam o dano exibido
  **sem** inflar o leech — é o que D-030 declara de `utevo grav san` e o que vale para prey
  e Bounty. Omega é o oposto: medido em `crypt` sobre pares de hits no mesmo segundo, mesmo
  mob e mesmo estado de crit cuja razão de dano é `1,060`, a razão de **life leech** é
  `1,0596` (n = 2.884) e a de **mana leech** `1,0541` (n = 2.908). O leech **acompanha** o
  dano inflado, logo o dano inflado **é** a base e nada é removido. Descontar `1,06` ali
  cobraria do hit uma taxa 6% menor que a real: medido, isso deixava o esperado
  sistematicamente ~6% **abaixo** do observado em **todos** os hits omega, com os vizinhos
  sem omega batendo exato — e o viés sobrevivia encostado na tolerância de D-024 (o canal
  de mana aceitava o hit pelo "e/ou"), aparecendo como dano base (A-006) enviesado em vez
  de turno quebrado. Caso-prova: `crypt` `07:30:10`, `cyclursus 815` omega no bloco de
  `Divine Caldera`, `N_leech = 8` — life observado `82`, previsto `82` sem desconto e `77`
  com desconto, enquanto os dois `cyclursus 768` sem omega do mesmo bloco fecham `77`
  exatos. Omega também **não** pertence à família do perk de dano contra boss, que infla o
  dano exibido sem inflar o leech.

  **Esta regra registra o valor, não o gatilho.** O classificador **não observa vida de
  criatura**, então a condição "alvo com pouca vida" não é normatizada aqui: gravar uma
  constante que o motor não pode verificar transformaria em regra algo que ele nunca
  poderá conferir. A evidência que sustenta a leitura por vida — frequência de `19,5%` dos
  hits (um gatilho de 20% de HP prevê `19,1%`), monotonia do estado (em blocos
  consecutivos sem morte entre eles: subiu 30, ficou igual 31, **caiu 4**), pico de
  correlação cruzada com mortes em **`+2s`** (`r = 0,272`, lags negativos ≈ 0) e
  dose-resposta (mortes por alvo nos 4s seguintes: `0,176 → 0,263 → 0,339 → 0,438`
  conforme a fração boostada do bloco) — está em `reports/crypt-omega-prototipo.md` e é
  **referência**, não norma.

  **Detecção por sessão, e só pelo dano de charm (a testemunha de M-036).** O dano de
  charm ofensivo é fixo por mob (sem sorteio) e vale
  `hitpoints × 0,05 × mitigação × effectiveMod(modElemento, pierce)`, então qualquer
  multiplicador oculto aparece como um **segundo nível exato**. Agrupando as testemunhas
  por `(mob, charm, elemento, estado de pierce)`, com o mesmo piso de `≥3` procs de M-036 e
  a mesma exclusão de procs dentro de janela de `utevo grav san`, uma sessão só é marcada
  com omega quando, na mesma linha de testemunha, existirem **os dois** níveis: um nível
  **ancorado** (bate exatamente com a conta exata do charm de M-036) e **outro**
  nível a `×1,06` do nível ancorado. A âncora é obrigatória porque sem ela o "nível
  previsto" seria só calculado, e um erro de tabela de ~6% se disfarçaria de omega; a razão
  é medida entre dois níveis **observados**, então qualquer multiplicador uniforme da
  sessão (bônus de classe de bestiário) cancela nela. O detector **não** pode usar os hits
  principais como testemunha — eles são justamente o que ele destrava, e usá-los fecharia
  laço com a classificação. Sessão sem charm ofensivo, ou cujas testemunhas não exibam a
  escada, **abstém-se** (D-006): omega fica inativo, nenhum hit ganha candidato adicional, e
  o resultado é idêntico ao anterior a esta regra. Ausência de testemunha não é prova de
  ausência do perk nem de presença dele.

  **Exceção: mage sem charm ancorado usa os pares do mesmo golpe** (22/Dez/2026, change
  `omega-without-charm-and-pierce-tie`, decisão do usuário). Vale só para sorcerer e druid, quando o
  charm não ancorou nenhuma linha e nem omega nem alpha foram detectados. O dano de magia de mage é um
  só por cast, então dois hits principais do mesmo mob, no mesmo segundo e com o mesmo estado de
  modificadores só diferem por um bônus por hit. A prova usa mob, segundo, estado e dano, sem partição
  nem rótulo, e por isso não fecha laço com a classificação. Entram pares de hits não-overkill com dano
  a partir de `200` e razão até `1,145`; o valor `v` explica o par quando
  `|maior − menor × (1 + v)| ≤ 1,5`. Os candidatos são os valores naturais de omega que não são também
  valores naturais de alpha (`2,5%`, `6%`, `6,5%`, `9%`): `4%` e `10%` ficam de fora porque os pares
  não separam os dois perks. O valor com mais pares só é adotado quando explica mais da metade de todos
  os pares, em ≥ 3 segundos distintos e ≥ 2 mobs; fora disso abstém-se (D-006). A fonte é
  `confirmed_by_same_cast_pairs`. Knight, monk e paladin não usam esta prova: neles o dano varia por
  hit. Caso-prova: `abzythomas` S1 e S2 (`20/Dez/2026`, sem charm) → `1,06`. Controle: nas 7 sessões
  de mage em que o charm confirma omega a prova dá o mesmo valor; o único sinal falso do corpus é
  `alumnishocks` S0 (8 de 14 pares em `2,5%`), e o charm ancorado o veta. **Atualização de 31/Dez/2026:**
  o veto vale só para os valores naturais; com os de reshape a mesma sessão fecha 14 de 14 em `2,3%` (M-039d).

  **Omega é um segundo original candidato, não um estado livre.** Em sessão com omega
  ativo, a reconstrução do original de um hit produz **dois** conjuntos candidatos — com e
  sem `÷1,06`. A escolha **não é livre por hit**: ela é derivada do **nível do próprio
  bloco**, do mesmo modo que os níveis de spell e granada já são derivados dos hits. Um hit
  é rotulado `omegaActive` somente quando o candidato com omega revertido é o que pertence
  ao nível do bloco. Omega **não entra** na chave de estado de modificadores
  (`elementalStateKey`): lá ele **desligaria** o gate de exatidão same-mob (S-004a) — hits
  com e sem omega deixariam de formar grupo de comparação e qualquer divergência passaria a
  ser "explicável" declarando um dos hits omega —, em vez de modelar a mecânica. Com omega
  como candidato, o gate continua exato: `982` vs `983` (`mazzerinbarrage 23:46:36`)
  continua sendo veto duro, porque `983/982` não é `1,06`. O rótulo `omegaActive` é exposto
  por hit no trace/diagnóstico e na coluna de estado do hit da tabela de dano detalhado,
  para que a decisão seja auditável turno a turno.

  **No eixo físico, omega é último recurso e mínimo.** No eixo elemental a separação é
  inequívoca (no caso-prova o spread do bloco cai de `48,1` para `1,5`). No físico não: a
  largura da banda de `O` de um hit é metade do armor (`60` para `roaming dread`) e o
  deslocamento de omega é ≈ `30`, então os dois intervalos candidatos do mesmo hit se
  sobrepõem e admiti-los livremente faria a interseção quase sempre fechar, esvaziando
  `physical_intersection_empty` como discriminador. Por isso a ordem é: avaliar o bloco
  **sem** omega; só na falha por interseção vazia, procurar a atribuição com o **menor
  número** de hits marcados; e **empate entre atribuições mínimas distintas mantém a
  rejeição** (D-006 — a evidência física sozinha não separa as duas). Bloco que já fecha sem
  omega não muda, inclusive dentro da própria sessão com omega ativo.

  **A contagem de `omegaActive` nunca desempata entre partições.** A preferência por
  atribuição mínima vale **dentro** da validação de um bloco; promovê-la a critério
  cross-partição poria "menos omega" à frente do leech como desempate não declarado. Em
  particular, as duas leituras de um hit de fronteira — `último hit do bloco anterior, com
  omega` e `primeiro hit do bloco seguinte` — devem chegar **empatadas** aos desempates
  existentes, para que `S-020`/`S-020a` decidam pelo leech absoluto do hit em disputa contra
  âncoras do mesmo mob. No caso do hit de fronteira, o que omega remove é apenas a morte
  prematura por `same_mob_state_exact_original_mismatch`; quem decide o lado é o leech.
  Quando `S-020`/`S-020a` não decidem, o turno permanece
  `unresolved/ambiguous_equal_best_partitions` (`S-013`).

  **A ordem de avaliação é a mesma nos dois eixos, e vale para o bloco inteiro.** Omega é um
  candidato de original, não um remendo de um veto específico: o bloco é sempre avaliado
  **sem** omega primeiro e, só quando essa avaliação falha, o motor procura a atribuição
  mínima e revalida o bloco **inteiro** sob ela — com todos os gates de sempre (exatidão
  same-mob, interseção, cluster, crit-homogeneidade, cardinalidade por leech). Um bloco que
  já fecha sem omega nunca é tocado, e um bloco que continua falhando sob a atribuição
  mantém a rejeição original. Empate entre atribuições mínimas distintas mantém a rejeição
  em **ambos** os eixos (D-006): duas leituras igualmente apoiadas deixam o nível do bloco
  indeterminado, e é o nível que deveria derivar o rótulo. Medido em `crypt`: **zero**
  empates em 151.634 atribuições elementais e 50.925 físicas — a cláusula é guarda, não
  caminho quente.

  **Raio medido: 1 fixture.** Varredura do canal de charm nos 36 pares de `logs/`: só
  `crypt` exibe a escada, e nos três mobs (`roaming dread`/curse `818 → 867`,
  `crypt mage`/freeze `665 → 705`, `cyclursus`/zap `659 → 699`, contra os previstos
  `817,94`/`665,91`/`659,65` com `pierce = 0`). Os outros 35 fixtures, somando ~5.000 procs
  de charm — de `mazzerinbarrage` com 1.102 e `ms boss` com 1.174 a `death echo` com 0 —
  não produzem **nenhuma** linha confirmada. O drift fora de `crypt` é zero por construção,
  e é verificável por diff.

  Caso-prova: `logs/Crypt Server Log.txt` / `logs/Crypt Local Chat.txt` (sem cabeçalho de
  sessão/data), turno `07:30:10` → `A8 + Divine Caldera 8 + Divine Grenade 7`. No bloco
  elemental de `Divine Caldera`, `cyclursus 815` contra os dois `cyclursus 768` do **mesmo
  mob e mesmo estado** está em razão `1,0612`: exatamente um hit é marcado, e os outros sete
  não. No bloco de AA físico, `cyclursus 968` contra `cyclursus 912` está em `1,0614`; a
  interseção de `O` do bloco é vazia por `7` e fecha marcando **exatamente um** hit
  (`O` do `968` desloca de `[587,632]` para `[555,601]`; sob a cadeia de 14/Out/2026, com o omega
  antes da resistência, de `[599,644]` para `[565,608]`, contra `[567,613]` do `912`). Os 7 hits de `:11` são a granada
  do `exevo tempo mas san` de `07:30:08` explodindo em `cast+3` (M-023); seis normalizam
  para o mesmo nível holy e o sétimo (`cyclursus 780`) é overkill e herda o bloco contíguo
  (D-012). Fixtures sem a escada permanecem idênticos (o detector encontra o conjunto vazio
  e retorna sem mutar nada) — mesmo padrão de M-035/M-036.

  **Limitações declaradas.** (a) O gatilho por vida não é modelado, então a fração de hits
  com omega num turno é observada, nunca prevista: ela varia de 0% a mais de 60% conforme o
  desgaste do pacote, e **nenhum gate pode limitá-la** a um múltiplo da taxa da sessão — os
  ~19% da sessão são média sobre pacotes inteiros, não o valor esperado de um turno
  (validado com sinal independente do ajuste: `corr(fração de omega exigida, mortes por hit
  nos 5s seguintes) = 0,460`, monotônica). (b) Omega é o **primeiro estado de hit não
  observado** a entrar na exatidão same-mob — todo o resto (`EW`, prey, amplification,
  Perfect Shot) vem de sufixo do Server Log. A contenção é o gate por sessão mais a
  restrição ao par exato `×1,06`; um falso positivo do detector afrouxaria S-004a na sessão
  inteira. (c) Em `crypt` o tier de `utevo grav san` mede `≈1,0990` contra o candidato
  `0,10` da grade de D-030, e os níveis `×1,10` do charm ficam `−1` do previsto; isso não
  afeta a detecção de omega (os níveis base e `×1,06` fecham com delta `0`), mas pode virar
  resíduo em blocos dentro de janela de grav san.

  - **M-039a — Testemunha de razão: `overpower charm` e `overflux charm` (decisão do usuário,
    03/Out/2026):** o dano desses dois charms escala com o **personagem** (vida máxima no
    `overpower`, mana máxima no `overflux`) e não fecha a fórmula absoluta de M-036, mas o proc
    sofre o mesmo ajuste por-hit de omega. Eles testemunham omega **pela razão entre dois níveis
    observados** da mesma linha, sem âncora — a extensão de `C-008-nota` ao `overflux`. A âncora
    de M-039 existe para que um erro de tabela de ~6% não se disfarce de omega; na testemunha de
    razão nada é previsto pela tabela, então esse risco não existe, e o multiplicador uniforme da
    sessão (classe de bestiário, mana/vida do personagem) cancela na razão. Por isso a testemunha
    de razão **não recebe elemento** e não entra em `CHARM_ELEMENT_MAP`: ela nunca alimenta
    M-036, C-012a nem D-010g, que precisam da fórmula.

    A linha de razão é agrupada pela mesma chave e com as mesmas exclusões das testemunhas de
    fórmula (`mob`, charm, Expose Weakness, amplification, postura; fora de janela de `utevo grav
    san`, sem prey, sem Bounty, postura conhecida), e cada nível exige o mesmo piso de `≥3` procs
    de valor idêntico. **Proc que mata o alvo (`killedTarget`) não vota**: o dano exibido é
    truncado pela vida restante (D-010g). A **base** é o **menor** nível da linha, porque omega
    só soma. Sem escada (M-042), a linha confirma omega quando outro nível está a `×1,06` da base
    pelo intervalo exato `[FLOOR(base × 1,06); (base + 1) × 1,06)` (conta exata do charm, M-036); sob escada vale M-042b, com a base no lugar do nível ancorado. Os hits principais
    continuam proibidos como testemunha.

    A mesma linha de razão alimenta a detecção de escada de M-042 (que já se declara por razão
    entre níveis), para que um knight cuja única testemunha seja `overflux` não exiba o sexto
    degrau da escada de `1%` como omega sem a proteção de M-042b.

    Caso-prova: `italian` S0 (`02/Out/2026`, sorcerer `Very Pog`): `crypt mage | overflux`, 28
    procs em `1022` e 5 em `1083` (razão `1,0597`), intercalados no tempo (não é subida de nível),
    mais dois kills truncados (`104`, `653`) que não votam. Sem esta cláusula a sessão abstinha
    (`no_elemental_charm_evidence_outside_grav_san`) e 93 turnos morriam em
    `same_mob_state_exact_original_mismatch` com pares exatos `×1,06` no mesmo mob e estado.
    **Raio medido:** varredura do setup nas 146 sessões do corpus — só `italian` S0 muda de omega;
    nenhuma linha de `overpower` (`tom`, `tom 2`, `tom 3`, `mazzerinbarrage`, …) exibe nível a
    `×1,06` da base fora de escada, e as quatro escadas medidas (`picture`, `tom`, `tom 2`, `tom 3`)
    ficam idênticas. `death echo` (o mesmo personagem, `10/Jul/2026`) tem `overflux` sem dois níveis
    repetidos e continua abstendo (D-006).

  - **M-039b — Omega em spell multiestágio: a atribuição é derivada do nível de CADA estágio
    (03/Out/2026):** num bloco de spell multiestágio de confirmação elemental (M-016d-1, Death
    Echo) não existe nível único do bloco — o blast e o eco estão, por construção, em níveis
    distintos (integral e `1/2`). A busca de M-039 roda então **por estágio comprovado** (estágio
    + cast de origem, os rótulos de M-016d-1a), e os hits sem estágio formam um grupo próprio —
    eles **não** são rotulados como blast por isso. Em cada grupo valem as disciplinas de M-039:
    o nível do grupo deriva a atribuição (zero marcados quando o grupo já tem nível sem omega),
    vence a atribuição **mínima**, e empate entre atribuições mínimas distintas mantém a
    rejeição (D-006). Um grupo **sem** nível comum entre mobs/estados e **sem** contradição
    same-mob sem omega é a dispersão que o bloco já aceita (S-004b) e não é tocado; **com**
    contradição, vale M-039c.

    **Coerência conjunta, parte da derivação** (emenda de 04/Out/2026, decisão do usuário).
    Estágios que fecham isolados não bastam: sob a união das atribuições, todo hit do eco que
    tenha contraparte comparável no blast do **mesmo cast** (mesmo mob e estado, M-016d-1a) tem
    de continuar fechando a fração declarada com ela, cada lado com o original que a atribuição
    lhe deu. Essa relação é declarada entre os estágios, então ela **escolhe** a atribuição, e
    não só a veta depois: cada unidade — o estágio com nível, ou o grupo `(mob, estado)` de
    M-039c — oferece **todas** as atribuições que o seu nível deriva, e a atribuição do bloco é a
    combinação com o **menor** número de marcados entre as que satisfazem a coerência. Empate
    entre combinações mínimas coerentes distintas mantém a rejeição (D-006), e nenhuma combinação
    coerente também. Quando a mínima de cada unidade já é coerente, ela é a combinação mínima
    coerente, única — o resultado não muda. Depois o bloco inteiro é revalidado sob a união; a
    dispersão entre estágios que sobra é evidência ausente (S-004b) e não rejeita — é o mesmo
    veredito que o bloco teria sem o par omega.

    Caso-prova: `italian` `18:49:09` → `A1 + Death Echo 19`. Blast em `:09` no nível `780` (death):
    `cyclursus 829/879` e `roaming dread 879/933` são pares `×1,06` no mesmo mob e estado (o `879`
    e o `933` marcados); eco em `:10` no nível `390`: `cyclursus 415/440`, `roaming dread
    440/466` e `crypt mage 429` (`429`, `440`, `466` marcados). Sem esta cláusula a busca exigia um
    nível comum ao blast e ao eco, que não existe, e o turno morria em
    `same_mob_state_exact_original_mismatch`.

    **Rótulo auditável.** O rótulo `omegaActive` da atribuição vencedora é gravado no hit também
    quando o turno é fechado pelo resolvedor de AA single-target (V-011–V-015), não só pela busca
    de partição — sem isso a sessão de sorcerer com omega resolvia o turno sem expor quais hits
    tinham o bônus (U-006).

  - **M-039c — Grupo sem nível comum: a atribuição é derivada por grupo de mesmo mob e estado
    (decisão do usuário, 04/Out/2026; último recurso):** quando o bloco (ou o estágio, M-039b) não
    tem nível comum entre mobs/estados — a dispersão cross-state que, sem omega, já é evidência
    ausente (S-004b) — **e** tem contradição same-mob sem omega, o único nível definido é o de cada
    grupo `(mob, estado)` de S-004a. Cada grupo deriva as próprias atribuições pelo seu nível, com
    as disciplinas de M-039 (mínima; zero marcados quando o grupo já fecha; empate mantém a
    rejeição, D-006). Num bloco multiestágio, a escolha entre elas é conjunta com o outro estágio
    do mesmo cast, pela coerência blast/eco de M-039b (a combinação mínima coerente); fora dele,
    é a mínima de cada grupo, e empate em qualquer grupo mantém a rejeição. A revalidação do bloco
    inteiro continua valendo, e a dispersão que sobra não rejeita (S-004b). Fora desse caso a
    derivação pelo nível do bloco não muda: um bloco que tem nível comum nunca chega aqui.

    O par omega continua exato (`×1,06` revertido no mesmo mob e estado), então a cláusula não
    afrouxa S-004a: ela só deixa de exigir que estados **não comparáveis** entre si caiam num nível
    só. Causas medidas no caso-prova: Savage Blow sem normalização (D-008a) e o crítico do Death
    Echo inferido em `2,00` contra `≈2,087` observado (`roaming dread 1834 / 879`), que põe o
    crítico com Low Blow a ~4% do não-crítico do mesmo cast. **Atualização de 04/Nov/2026:** D-010j
    mede `2,085` para esse crítico.

    Casos-prova (`italian` S0): `18:52:32` — blast com `cyclursus 850/901` (originais `799/848`,
    par omega) e `roaming dread 1880` CRIT-LB a `833`; `18:50:03` — Hell's Core convertido,
    `roaming dread 3501/3711` CRIT (par omega) e `cyclursus 3984` Savage Blow a `1886`;
    `18:52:39` e `18:54:24`, que já resolviam e só continuam resolvendo com esta cláusula depois
    que a prova de estágio passou a considerar omega (M-016d-1a, item 4). **Caso-prova da
    escolha conjunta (antes pendência):** `18:50:55` → `A1` (`crypt mage 147`, vida `74` = `N = 1`)
    `+ Death Echo 18` (blast 5 em `:55`, eco 12 em `:56`). No blast os dois `roaming dread 1945`
    CRIT-LB são idênticos (O `862`, ω `813`) e o grupo fecha **sem** marca, mas o eco `919` (O `407`)
    só fecha `1/2` com eles em omega (`813/2`), e o `973` do eco (ω `406`) também. A mínima
    isolada de cada grupo (5 marcados) não é coerente; a mínima coerente marca os dois
    `1945`, o `cyclursus 879` (par `×1,06` do `829`, nível `780`), os três `cyclursus 440` (par do
    `415`, nível `391`) e o `roaming dread 973` — 7 marcados, única. O `crypt mage 858`/`429`
    (`827`/`413`) fica sem marca: marcar os dois também é coerente, mas não é mínimo.
    **Atualização de 04/Nov/2026 (D-010j, decisão do usuário):** com `k = 2,085` o blast tem nível
    comum `780` entre mobs, e o turno sai desta cláusula para a derivação pelo nível do bloco
    (M-039). Um cast sorteia um dano só, então o `crypt mage 858` (`827`) só está no nível com
    omega (`780`), e o eco `429` (`413`) também (`390`): o turno fica com **9** marcados, mesma
    partição.

  - **M-039d — O valor do omega é da arma e do reshape, cravado por sessão (11/Nov/2026, fatos
    e decisão do usuário):** o `1,06` de M-039 é **um** dos valores possíveis, não uma constante.
    O omega da sessão é `1 + v`, com `v = n + r₁ + r₂`: `n` é o omega natural da arma, em
    `{0; 2,5; 4; 6; 6,5; 9}%` (soma dos perks de tipo omega da arma; `6%` é das armas moonsilver,
    `9%` das stellar moonsilver; fonte e campos como em M-036c), e `r₁`, `r₂` são até dois
    reshapes de omega, cada um em `{0; 0,5; 0,9; 1,1; 1,3; 1,5; 1,7; 1,9; 2,1; 2,3; 2,5}%`, podendo
    ser iguais. Toda a aritmética de M-039 vale com `1 + v` no lugar de `1,06`
    (`O' = ROUND(O × (1 + v))`, reversão por `invRoundMeioParaCima`, conta exata do charm).

    **Escolha do valor.** Cada linha de testemunha (M-039, M-039a) deixa o conjunto de valores `v`
    que leva o nível ancorado a outro nível observado dela, pela mesma conta da linha (a conta
    exata do charm na testemunha de fórmula, o intervalo `[FLOOR(base × (1 + v)); (base + 1) × (1 + v))`
    na de razão). O omega da sessão é a interseção desses conjuntos sobre as linhas que têm algum
    valor:
    1. interseção com **um** valor: esse é o omega da sessão;
    2. interseção com vários: vale o único dentre eles que é natural **sem reshape**
       (`{2,5; 4; 6; 6,5; 9}%`); com zero ou mais de um natural, a sessão fica **sem** omega
       (D-006);
    3. interseção vazia: sem omega (D-006).

    **Sob escada de Combat Mastery (M-042b)** só os valores naturais sem reshape entram na grade
    `(1 + degrau × n) × (1 + v)`: a grade com reshape é tão densa que todo nível acima do teto
    cai em algum ponto dela. Medido: `tom 3` (`raubritter skirmisher` 838 → 1006) ganharia omega
    de 1,7% (n = 9) ou 5,3% (n = 7) com reshape, e nenhum valor natural fecha. **Consequência
    aceita (usuário, 11/Nov/2026):** sob escada de 1% a grade também não separa os naturais entre
    si (base 800: o nível 899 fecha em degrau 6 × 6%, degrau 8 × 4% e degrau 3 × 9%), então ali a
    sessão quase sempre abstém (`omega_value_ambiguous`) — omega real sob escada de 1% deixa de
    ser detectado. Nenhuma sessão do corpus tem esse caso; os testes sintéticos de M-042b esperam
    a abstenção. O mesmo conjunto natural substitui o `1,06` no teste de nível ancorado do bônus
    de classe (M-036: o nível base vira o observado quando outro nível fica a um omega natural dele).

    Medição (sobre todas as sessões, conta das testemunhas): `crypt`, `15 sept` S0–S3 e
    `radiant` S1 fecham só em `6%`; `italian` S0 (testemunha de razão `crypt mage 1022 → 1083`)
    empata `5,9%` × `6%` e o natural decide `6%`; `bastion` S0 e `night harpy` S0 (knight,
    overflux `raubritter skirmisher 777 → 855`) empatam `9,9/10/10,1%`, nenhum natural, e
    continuam sem omega (desde M-045, alpha natural `10%`); `uhax 3` S1 não
    fecha em valor nenhum. Nenhuma sessão muda de omega com esta regra.

    **Omega de reshape pelos pares do mesmo golpe (31/Dez/2026, change `close-same-mob-mismatch-turns`, fato do usuário: reshape de 2,3%).** Em
    sorcerer e druid, quando a prova pelos pares do mesmo golpe com os valores naturais não decide, ela roda de
    novo com todos os valores desta regra até `14%`, menos os que também são de alpha. Os pisos não mudam (mais
    da metade dos pares, 3 segundos, 2 mobs) e empate no primeiro lugar não decide. Charm ancorado sem omega só
    veta a rodada dos naturais. Caso-prova: `alumnishocks` S0, `2,3%` fecha 14 de 14 pares (`2,25%` fecha 7,
    `2,35%` 11, `2,5%` 7); `19:01:42` → `A1 + Energy Wave 7`. Entre 351 sessões, só esta ganha omega. Druid: sem
    log real que confira.

  - **M-039e — Omega dentro do beam: cada sub-linha tem o seu nível (23/Dez/2026, change
    `count-omega-inside-beam`, decisão do usuário):** num beam com sub-linhas (`M-035`) não há nível
    único do bloco: central e lateral são dois níveis, presos um ao outro pela conta exata do stage.
    Em sessão com omega `v` (`M-039d`), cada hit inteiro está em um de **quatro valores**, todos do
    mesmo dano-base inteiro `B`, com `g`, `c` e `n` como em `M-035` (contagem com teto de 3):

    | | sem omega | com omega |
    |---|---|---|
    | central | `C = FLOOR(B × (100 + g × c) / 100)` | `ROUND(C × (1 + v))` |
    | lateral | `L = ROUND(FLOOR(B × (100 + g × n) / 100) × fração)` | `ROUND(L × (1 + v))` |

    A atribuição de omega sai desses níveis, com as disciplinas de `M-039`: primeiro o beam sem
    omega; só na falha, as atribuições, cada uma revalidada pelo beam inteiro de `M-035`/`M-035b`;
    vence a de **menos** hits marcados; empate entre mínimas distintas mantém a rejeição (`D-006`).
    Hit que cabe em `C` ou `L` sem omega não é marcado. Caso-prova: `AbzyThomas` S1 `13:31:04`, no
    `omega battler`, `B = 1416` — `1981 ×2` centrais (`1812`), `1386` lateral (`1268`) e `1469` lateral
    com omega (`1344 = 1268 × 1,06`). Entre mobs: `italian` S0 `18:49:38`, `B = 1320` — `1826` e `1783`
    centrais, `1419 ×2` e `1504` laterais, `1468` e `1595` laterais com omega.

    **Overkill.** A prova, o nível e o piso de `M-035b` são lidos primeiro sem omega; só quando o
    overkill não cabe na sub-linha, são lidos com omega. O que só cabe com omega é marcado e conta na
    atribuição mínima. Como em `M-035b` (item 3), só vota quem tem âncora do mesmo estado de crítico:
    quando o beam fecha por mais de um estado, cada overkill recebe a marca da distribuição ancorada
    no estado dele. Casos-prova: `AbzyThomas` S4 `20:38:17` — `roaming dread 2300 OK` tem mana `393`
    contra `371` do central no mesmo mob, e `cyclursus 3915 OK` `286` contra `270` do lateral: central e
    lateral, os dois com omega; S4 `20:28:57` — `2702 OK` tem vida `406` contra `383` do `4843` lateral,
    mesmo mob e mesmo estado; S2 `14:56:08` e `14:59:47` — `omega bastion 127` e `142` têm leech de
    `N = 1` e são o AA, e os overkills que os prendiam ao beam são centrais com omega.

    **Leech do hit inteiro.** Na avaliação com omega, a distribuição é rejeitada quando um hit
    não-overkill não aceita o `N` da própria sub-linha e aceita o da outra; hit que não aceita
    nenhum dos dois não vota. O `N` de cada sub-linha conta os hits virtuais como em `M-035b` (item 5).
    Sem omega o critério não é usado: aplicado a todo beam, 8 turnos de sessões sem o perk mudavam e
    2 perdiam a separação (`ranking sorcerer nov24` `11:41:35` e `nov25` `09:47:49`). Caso-prova:
    `AbzyThomas` S4 `20:29:57` — `crypt mage 5963` (vida `485`, mana `311`) só aceita `N = 4` e é
    central; o lateral tem 3.

    Medido em 28 sessões de sorcerer. Nas 12 com omega (`AbzyThomas` S0–S4, `zunino turnos errados`
    S0–S3, `italian` S0, `ranking sorcerer dez20` e `dez21`): beams com sub-linha `548 → 1.692` de
    2.085, hits com tier `5.408 → 11.136` de 12.810, e 3 turnos mudam de contagem, sempre com o AA
    saindo do beam. Nas 16 sem omega, nenhuma mudança. Controle: fingir omega de `6%` em 15 sessões
    sem o perk dá `979 → 980` beams de 1.283; em 5 sessões com o perk, `6%` fecha 730 de 853 e um
    valor errado fecha 206 (`4,5%`) ou 220 (`7,5%`), contra 208 sem esta regra.

    **Limites declarados.** (a) O overkill que cabe nos dois lados continua sem tier, como em
    `M-035b`. (b) `AbzyThomas` S3 `19:24:59`: `7278 OK` e `5516`, com Savage Blow, perdem o tier — o
    crítico desse estado sai 2,7% abaixo no `crypt mage`, e essa causa é outra.
    (M-035, M-035a, M-035b, M-039, M-039d, D-006, S-014e)

  - **M-039f — Omega de paladin pelo dano em área (01/Jan/2027, change
    `model-elite-without-mark-and-paladin-area-omega`, decisão do usuário: vale para runa e para magia
    holy):** em sessão de paladin sem omega, sem alpha e sem linha de charm ancorada, o omega é procurado
    nos segundos com um elemento só, não físico, de runa ou de magia holy de área do tipo ataque (Divine
    Caldera, Divine Barrage, Holy Flash). A granada não entra, porque explode depois do uso. Segundo com
    crítico não entra.

    **Bloco e golpe de prova.** O bloco é a sequência de golpes do segundo com **3** ou mais no mesmo dano
    original, e em que eles são mais da metade. O golpe de prova está **dentro** do bloco, fora desse
    original por mais de 1, num mob que aparece no bloco também no original sem bônus. Sem essa última
    exigência, a diferença fixa de um mob vira omega (`mazzerinbarrage` S1 e `darklight e vemiath` S1
    davam 0,5%).

    **Valor.** Primeiro os naturais de M-039d que não são de alpha; sem decisão, os com reshape até `14%`
    que não são de alpha. Vence o valor que explica mais da metade dos golpes de prova, em 3 segundos ou
    mais e 2 mobs ou mais; empate no primeiro lugar não decide (D-006). Fonte
    `confirmed_by_area_blocks`.

    Caso-prova: `logs-ranking` `4b8bccd0` (31/Dez/2026), `5%`, 18 de 19 golpes de prova (`4,8%` explica
    13); `16:51:13` → Thunderstorm 6. Nenhuma arma tem 5% natural: são dois reshapes de 2,5%, ou a arma de
    2,5% com um. Controle: nas 15 sessões de paladin em que o charm prova `6%`, a mesma conta acha `6%`
    (`crypt` S0, 413 de 415). Limite: paladin sem charm, sem runa de área e sem holy de área segue sem
    detecção.
    (M-039, M-039d, D-006, H-003)

- **M-040 — Perk de pierce físico da arma (invisível ao dano de charm):** existe um perk
  vindo da **arma** que soma pierce ao eixo **físico**, aditivo às demais fontes de
  `pierceForElement` — Expose Weakness (`+0,08`), elemental amplification (`+0,16`, D-010c) e
  Ballistic Mastery (`context.bmPierce`, C-012). Um hit com Expose Weakness numa sessão com o
  perk e com BM tem pierce físico total `0,09 + 0,04 + 0,08 = 0,21`, e o mod efetivo sai de
  `effectiveMod(physicalDmgMod, 0,21)` como qualquer outro pierce. É fato do **personagem por
  sessão**, no mesmo estilo de S-007b, C-012 e do setup de leech: a arma é escolha de
  equipamento, muda **entre** sessões e nunca dentro de uma.

  **O perk NÃO alcança o dano de charm, e é isso que o distingue do BM.** O charm ofensivo é
  a testemunha de M-036, C-012 e M-039 justamente por ser determinístico, e ele **enxerga** o
  BM — em `moonsilver` a detecção de BM fecha `confirmed_by_charm_damage` em `0,04`. Ele
  **não** enxerga este perk: com o pierce da arma aplicado também à testemunha, o charm
  `wound` (físico) do `mycobiontic beetle` sai de `0,9998` (com EW) e `1,0000` (sem EW) para
  `0,9559` a `+4%`, `0,9353` a `+6%` e `0,9156` a `+8%`. Como as duas populações batem exato
  em `+0%`, o pierce da arma **tem** de ficar fora da testemunha. Consequência de
  implementação: o perk entra em `pierceForElement` apenas para **hit real de dano**; as
  chamadas sintéticas das testemunhas de charm (literal `{exposeWeakness,
  elementalAmplification}`, sem `dmg`) não o recebem. Corolário: o mesmo dado que exclui o
  perk da testemunha **valida** `physicalDmgMod` e `mitigation` do mob a 0,02% — um bloco de
  AA que não fecha nessa sessão não é erro de tabela.

  **Detecção por sessão (`inferWeaponPhysicalPierce`), com canal próprio.** O charm é cego ao
  perk por definição, então o detector usa a **consistência da reversão física entre mobs**
  dentro de um bloco de AA: o bloco é um componente só, logo todos os seus hits vêm do mesmo
  `O`, e um pierce faltante desloca `d = f(dmg, physicalModEff, …)` de forma **diferente por
  mob**, porque `effectiveMod` é não-linear no `physicalDmgMod` base (enche 1:1 até `1,0` e
  conta metade do excedente). O teste físico canônico é `validatePhysicalBlock` sobre os hits
  não-overkill e não-prey; um tier contradiz a testemunha quando a interseção física não fecha
  em todos os modos admissíveis. Tiers avaliados: **`[0; 0,09]`**. O tier selecionado é aquele
  em que **nenhum** bloco testemunha fica vazio, e só é adotado se for o **único** a satisfazer
  isso. Um bloco testemunha precisa de **≥ 3 hits** não-overkill e não-virtual e **≥ 2 mobs
  distintos** (mesmo piso de H-003; sem mob distinto não há o que discriminar). O teste por tier
  é feito sobre as testemunhas selecionadas no
  caminho canônico; ele não adota uma classificação integral alternativa da sessão.

  **Seleção da testemunha antes do tier.** Para evitar circularidade com a resolução sob
  pierce `0`, o detector seleciona testemunhas nos turnos brutos: exige exatamente um cast
  ofensivo de spell do dono, sem runa nem granada disponível, e confirmação de leech em cada
  bloco candidato. Para cada fronteira `arrow → spell` apoiada, preserva somente o prefixo AA
  comum quando há mais de uma fronteira; modos admissíveis de grav san permanecem alternativas.
  Os modos admissíveis são os mesmos da resolução de turno: a prova de charm decide o modo pela
  regra do regime da sessão (D-030b até 29/Nov/2026, D-030a a partir de 30/Nov/2026), e os dois
  modos só ficam em aberto onde nenhuma prova decide (#62, 08/Dez/2026; medido em 59 sessões de
  RP com grav san: nenhuma muda de tier).
  A posse de granada é sondada nos dois tiers e só é congelada quando coincide entre eles.
  **Turno com hit de Low Blow não é testemunha (29/Dez/2026, decisão do usuário).** O Low Blow põe
  hits críticos num bloco que o resto do ataque não tem, e nessa fase o crítico físico ainda é
  estimativa: um erro de `0,06` nele já esvazia a interseção e, como o tier exige zero blocos vazios,
  derruba a sessão inteira. O turno sai inteiro da coleta; os turnos de crítico comum ficam.
  Caso-prova: `296d95b9` (`29/Dez/2026`, RP em `logs-ranking/`, crítico estimado em `1,54`). Com os
  turnos de Low Blow, 45 de 177 blocos vazios em `0` e 1 em `0,09` (18:57:43, que só fecha com crítico
  a partir de `1,60`), e a sessão ficava em `0` com 55 de 168 turnos sem classificação. Sem eles, 37
  de 146 e 0 de 146: seleciona `0,09` e sobram 3. Medido em 113 sessões de RP (68 de `logs/`, 45 de
  `logs-ranking/`): só duas mudam, esta e `1f2fc3d1`. **Resíduo:** `1f2fc3d1` adota `0,09` com 1 bloco
  destravado e `b539eaef` já adotava assim, abaixo do piso de corroboração desta regra, que o detector
  não cobra.
  O teste de cada tier usa `validatePhysicalBlock` com a mesma chave crítica e o mesmo conjunto
  de modos; um tier contradiz a testemunha apenas quando falha em todos os modos. A adoção de
  `0,09` continua exigindo corroboração de **≥ 3 blocos, ≥ 2 turnos e ≥ 2 mobs**.

  **Abstém-se (D-006) devolvendo `0`** quando mais de um tier satisfaz o critério, quando
  nenhum satisfaz, ou quando há menos de 3 blocos elegíveis. Mais de um tier significa que a
  sessão não discrimina, não que o perk existe; nenhum tier significa bloco contaminado. Nos
  dois casos o resultado é idêntico ao anterior a esta regra.

  O teste de cada tier aceita os dois lados do empate de meio (D-010a, 22/Dez/2026).

  **Gate obrigatório de vocação: só Royal Paladin.** O perk é equipamento de RP, então o
  detector não roda em sessão de outra vocação, e vocação indeterminada é abstenção (`D-006`),
  não liberação; o motivo devolvido é `vocation_not_paladin`. O gate de `aaElement` abaixo
  **não** protege as outras vocações: para quem não é paladino `inferAaElementForSession`
  devolve `physical` por **default** (`source: 'not_paladin'`, `eligible: 0`), e o gate passa
  sem ter medido nada. Caso-prova negativo: `alumnishocks 2` (sorcerer `Alumni Shocks`,
  `21/Set/2026`), onde o detector selecionava `0,09` com 8 de 9 blocos — e os 9 blocos são o
  **1º estágio do Death Echo** (`exevo mort ora`, multiestágio `M-016d-1`), não AA (sorcerer
  não tem AA de área física, `V-016`). Aqueles hits são elementais (revertidos, fecham exato no
  eixo energy, `≈773` nos três mobs); reverter no eixo físico só é consistente com `+0,09`,
  porque esse é justamente o pierce que alinha o único mob com `physicalDmgMod < 1,0`
  (`dragolisk`, `0,85`) aos mobs de `1,0`. Forçar o detector a `0` nessa sessão não muda
  nenhum dos 246 turnos: o efeito era só no dano base exibido e no fato de setup.

  **Gate obrigatório `aaElement === 'physical'` (S-007b).** Em sessão de munição de área
  elemental a métrica é ruído: em `thunder arrow` (`aaElement = energy`, evidência physical 28
  contra energy 61) o detector sem gate acusa **145 de 148** blocos vazios em *todo* tier, com
  margens de `−337` a `−225`.

  Casos-prova. `moonsilver` S0 (`26/Ago/2026`, RP em pack de 5 mobs) tinha **78 de 192 turnos**
  sem classificação, e em **77** deles existia uma partição candidata cuja única violação era
  do eixo físico — 71 na forma `arrow>spell`, 5 `arrow`, 1 `grenade>arrow>spell` —, com gap
  mediano de `37` (4,2%), ordem de grandeza de calibração e não de conflito mecânico. O
  detector mede **21 de 90** blocos vazios em `0` e **0 de 90** em `0,09`, seleciona `0,09`, e
  os 78 turnos resolvem; **113 dos 114** turnos já resolvidos ficam idênticos. Controle
  negativo `gloompillar` S0: os dois tiers dão **0 de 123** blocos vazios, o critério de
  unicidade falha e a sessão fica em `0`, byte-idêntica. A evidência de `moonsilver` é
  corroborada — os 21 blocos destravados estão em **21 turnos distintos e nos 5 mobs** —, e
  toda sessão que selecionar `0,09` deve exibir corroboração equivalente (≥3 blocos, ≥2 turnos,
  ≥2 mobs); seleção apoiada em menos que isso é pendência declarada, não drift aceito.
  Diagnóstico completo: `reports/moonsilver-fase2-pierce-fisico.md`.
  (S-004, S-005, S-007, S-007b, D-006, D-023, H-003, M-036, C-012)

  - **M-040-nota — O eixo holy segue M-040c (31/Dez/2026).** O texto anterior dizia que o pierce holy era
    indecidível e "sem consequência para classificação" quando todos os mobs têm `holyDmgMod ≥ 1`. Era conclusão
    de um log só, `moonsilver`. O pierce soma o mesmo valor a todos, mas a razão entre mobs de mod diferente muda, e
    em `50004aa3` a falta dele deixava turnos abertos e outros com a divisão errada.

  - **M-040c — Pierce holy da arma do paladin (31/Dez/2026, change
    `measure-aa-crit-and-whole-second-blast`):** os arcos e bestas dão `{2; 3; 4; 5; 7; 8; 10}%` de pierce holy
    (soma dos perks da arma, base de M-036c). É fato da sessão, soma-se aos outros pierces em `effectiveMod`, entra só
    em golpe real e é cego ao charm, como M-040.

    **Detecção.** Depois da classificação da sessão de paladin, cada valor é testado nos blocos holy com 2 mobs ou
    mais, pela interseção exata de C-012b e por cima do BM da sessão. O valor vence quando tem **2** blocos exatos
    a mais que cada um dos outros, inclusive `0`, e não mais falhas. Aí a sessão é classificada de novo com ele. Sem
    vencedor, o pierce é `0` (D-006).

    Caso-prova: `50004aa3` (envio do ranking, 31/Dez/2026), blocos exatos `0`: 34, `2%`: 28, `3%`: 32, `4%`: 32,
    `5%`: 79, `7%`: 92, `8%`: 92, **`10%`: 132**. O `crypt spine` dá `2% + 3% + 5%`. O charm divine wrath fecha sem
    pierce, então o BM é `0`. Controle: `crypt` S0 fica em `0` (807 blocos sem falha; `4%` tem 135 falhas). Medido em
    `logs/` e `logs-ranking/`: nenhuma outra sessão muda de turno.
    (C-012b, D-006, M-036c, M-040)

- **M-040a — Perk de death pierce da arma (invisível ao dano de charm):**
  `ESTADO: decidida e IMPLEMENTADA em 14/Out/2026 (change `omega-before-resistance-and-weapon-death-pierce`; fato do usuário).`

  Existe um perk de arma que soma **`+0,04`** de pierce ao eixo **death**, aditivo às demais fontes de
  `pierceForElement`. É o mesmo tipo de perk de M-040, em outro elemento: fato do **personagem por
  sessão** (a arma muda entre sessões), aplicado só a **hit real de dano** e **cego ao dano de charm**
  (decisão do usuário, 14/Out/2026) — as testemunhas de charm de M-036, C-012a, M-039 e D-010g não o
  recebem. Por D-010c, num mob com `deathDmgMod ≥ 1` ele vale `+0,02` no mod efetivo.

  **Detecção por sessão (`inferWeaponDeathPierce`), pela alcançabilidade exata.** O dano `F` de um
  hit death não-crítico, depois de desfeito o bônus final `P`, tem de vir de algum inteiro: existe `O'` com
  `FLOOR(ROUND(O' × m) × M) = F` (D-010a). Isso vale qualquer que seja o original (rolagem de AA,
  sub-linha de beam, eco `1/2`, omega, alpha), porque todos chegam ao passo do mod como inteiro; e com
  `m > 1` o `ROUND` pula valores de `E`, então um tier de pierce errado deixa hits observados **sem
  solução**. O teste é por hit, sem partição nem rótulo. Testemunhas: os hits principais brutos de
  `[cast, cast + 1]` de cada cast ofensivo do dono cujo elemento efetivo previsto pela máquina de
  estância (M-043) é `death`, sem o primeiro hit da janela (pode ser o auto ataque, como em M-043a),
  excluindo crítico, Onslaught, overkill, dano 0, prey, Bounty, Perfect Shot e `P` indeterminado. Hit
  com `P ≠ 1` (bônus de classe de bestiário, grav san, estância) é testemunha: o bônus é desfeito pela
  inversão sequencial da reversão elemental (`inverseFinalBonusIntervals`) e o hit é alcançável se algum
  valor dessa inversão for (emenda de 09/Dez/2026, change `detect-element-pierce-through-final-bonus`,
  decisão do usuário; antes `P ≠ 1` ficava fora, e uma hunt em que todo mob dá bônus de classe não tinha
  testemunha nenhuma; medido nas 165 sessões, só `uhax 4 ed` S0 muda de pierce, ver M-040b). Tiers:
  `[0; 0,04]`. Um hit contradiz o tier cujo mod efetivo não o alcança. Em hit com mitigação maior
  que 0, a inversão de `F` usa a janela de mitigação de D-010a (de `CEIL(F / (1 − (mit − 0,005)/100))`
  a `CEIL((F + 1) / (1 − (mit + 0,005)/100)) − 1`), a mesma da reversão; sem mitigação, `invFloor(F, M)`
  (emenda de 21/Nov/2026, change `fix-pierce-witness-mitigation-window`, decisão do usuário; antes a
  testemunha invertia a mitigação exata; medido nas 154 sessões, nenhuma muda de death pierce, e o
  caso-prova que a emenda decide é o de M-040b, `Nimmersatt Breeding Grounds` S0). O detector adota `0,04` só
  quando esse tier tem **zero** contradições e o tier `0` é contradito com a corroboração de M-040
  (≥ 3 hits, ≥ 2 mobs, ≥ 2 instantes distintos); fora disso **abstém-se** (`0`, D-006), com o motivo.
  Roda antes de `buildTurns` (a prova de estágio do Death Echo, M-016d-1a, já reverte em death),
  depois da estância, que é inferida com pierce `0` e não é reinferida.

  **Empate de meio (22/Dez/2026, change `omega-without-charm-and-pierce-tie`, decisão do usuário):** o hit
  também é alcançado quando fecha com a outra forma do empate (D-010a). Caso-prova: `abzythomas` S2
  (`20/Dez/2026`), em que o `omega bulwark 3305` era o único hit a contradizer `0,04`; com ele aceito,
  S2 ganha `0,04`. S1 ganha `0,04` porque os omega passaram a ter tabela.

  **Criatura que morre sem XP não testemunha (22/Dez/2026, change `support-bone-bear-hidden-kill`, decisão
  do usuário):** golpe em criatura da lista de D-011d fica fora, aqui e em M-040b. O golpe que a mata é
  cortado sem aviso, e um valor cortado contradiz o tier certo. Caso-prova: `zunino turnos errados` S0 a S3
  (`22/Dez/2026`): com o `bone bear` votando, `0,04` tinha de 1 a 3 contradições e o detector se abstinha;
  sem ele, nenhuma contra `0,04` e de 119 a 173 contra `0`.

  Caso-prova: `italian` S0 (02/Out/2026, sorcerer `Very Pog`, Decay): 1.465 testemunhas em 3 mobs;
  tier `0` contradito por 176 (3 mobs, 94 instantes), tier `0,04` por nenhum ⇒ `0,04`. Sem o perk, a
  própria cadeia sem omega não fechava (hits sem original inteiro em 6/83, 8/91 e 18/128 por mob,
  revertidos só pela tolerância intermediária), e os pares de omega não fechavam em posição nenhuma
  (M-039). Controles: `death echo` S0 (o mesmo personagem, 10/Jul/2026) contradiz os dois tiers e
  abstém; `alumnishocks 2` S0 contradiz `0,04` em um mob só e abstém; `kim`, `dlc ms`, `aquatic` e
  `alumnishocks` não discriminam. Sessão de sorcerer anterior a 16/Jun/2026 não tem estância e,
  portanto, não tem testemunha.
  (M-040, M-043, M-043a, D-010a, D-010c, D-006)

  - **M-040b — Pierce elemental de wand e rod pelos valores das armas (11/Nov/2026, fato e
    decisão do usuário):** o perk de M-040a existe em outros elementos, com os valores que as armas
    do jogo dão (soma dos perks de pierce do elemento na arma, base de M-036c, campos `Type = 31`,
    `ElementId`, `Value`). Para mago, o motor procura:
    - **sorcerer (wand):** death `{0; 4}%` (M-040a, inalterado), energy `{0; 2; 4; 6}%`, fire `{0; 4}%`;
    - **druid (rod):** earth `{0; 2; 4; 6}%`, ice `{0; 4}%`.

    A testemunha e os pisos são os de M-040a, elemento a elemento: hits principais não-críticos, com o
    bônus final `P` desfeito como em M-040a, na janela `[t; t + 1]` de um cast de ataque do dono cujo elemento efetivo é o elemento
    testado (estância de M-043 para o sorcerer, perfil da spell para o druid), sem o 1º hit da janela,
    com a mesma inversão de M-040a, inclusive a janela de mitigação em hit com mitigação maior que 0.
    O tier da sessão é o **único** tier com perk que não deixa nenhum hit inalcançável, desde que o
    tier `0` deixe hits inalcançáveis corroborados (≥ 3 hits, ≥ 2 mobs, ≥ 2 instantes). Dois tiers com
    perk sem contradição, ou nenhum, abstém (D-006). O pierce entra em `pierceForElement` só em hit
    real de dano, cego ao charm como M-040/M-040a.
    Os dois lados do empate de meio são aceitos em todos os elementos (D-010a, 22/Dez/2026).

    Medição (11/Nov/2026, todas as sessões de mago): nenhuma sessão tem o tier `0` corroborado em
    energy, fire, earth ou ice (o máximo é `dlc ms` S0/S1 em fire, 7 hits em **um** mob), então
    nenhuma sessão ganha pierce e nenhum turno muda. ~~A regra existe para logs com essas armas.~~
    **Atualização de 21/Nov/2026** (change `fix-pierce-witness-mitigation-window`): com a janela de
    mitigação na testemunha, `Nimmersatt Breeding Grounds` S0 (21/Nov/2026, druid `Dih Potter`, rod
    com earth `2%`, fato do usuário) ganha earth `0,02`. Com a mitigação exata, o tier `0,02` deixava
    27 hits inalcançáveis, todos `mega dragon 805` (mitigação `3,13%`; `F = 805` exige `E = 832`, que
    `ROUND(O × 1,11)` pula: `749 → 831`, `750 → 833`); pela janela, `E` começa em `831`, que `O = 749`
    alcança. O tier `0` fica contradito por 9 hits em 3 mobs e 4 instantes, e `0,04`/`0,06` por 144 e
    7. Com o mod de earth `1,11`, os hits com o bônus de `+14%` (dois perks alpha, `10% + 4%`, fato do
    usuário; a sessão os detectava como omega `×1,14` e, desde M-045, como alpha `×1,14`) fecham na conta de M-039, e os 33 turnos que o
    veto de S-004a matava ou que punham um hit da spell como AA resolvem como spell. Varredura de setup
    das 154 sessões do corpus: nenhuma outra sessão muda de pierce.

    **Atualização de 09/Dez/2026** (change `detect-element-pierce-through-final-bonus`): com a
    testemunha aceitando `P ≠ 1` (M-040a), `uhax 4 ed` S0 (08/Dez/2026, druid `Uhaacz`) ganha ice
    `0,04`. Todo mob da hunt (devoted radiant templar, zealot, inquisitor) é Human e a sessão tem o
    bônus de classe de `+5,5%` (M-036), então antes nenhum hit era testemunha e o detector abstinha
    (`no_witness`). Sem o pierce, o mod de gelo ficava `1,10`/`1,05` em vez de `1,12`/`1,07`, e os pares
    de omega do mesmo mob no mesmo golpe não fechavam num original único (no Avalanche de `00:14:41`,
    templar `971` → `885`, templar `1030` com omega → `886`, zealot `935` → `887`): 132 turnos
    ficavam sem classificação por S-004. Com ice `0,04` os 132 resolvem. Varredura de setup das 165
    sessões: só `uhax 4 ed` S0 muda de pierce.

    **Fora desta regra:** holy de RP (arco/besta) — detectado por blocos em M-040c. Pela janela do cast a
    testemunha é contaminada por flechas de AA (nenhuma sessão fecha um tier com zero contradição),
    `3%`/`4%` e `7%`/`8%` dão sempre o mesmo dano. `moonsilver` S0 pode ter holy `4%` (o moonsilver bow tem holy `4%` no
    nível 4 **e** no 6; o `9%` físico de M-040 ocupa só o 6): ali o menor número de contradições é
    em `3–4%` (34 contra 64 em `0`), indício sem prova. Físico de knight (`{6; 8; 14}%`) e monk
    (`{8; 12; 20}%`) fica para mudança própria, pelo canal de bloco de M-040. Pierce de arma de
    knight em elemento (espada/machado/clava) não tem testemunha de spell.
    (M-040, M-040a, M-043, D-006)

- **M-041 — Postura de knight: três estados de dano, dirigidos por cast:**
  `ESTADO: decidida e IMPLEMENTADA em 06/Set/2026 (change `model-knight-protector-stance`).`

  O knight alterna entre **três** posturas durante a caçada, e as três produzem níveis de dano
  diferentes:

  | postura | incantação | efeito declarado pelo jogo |
  |---|---|---|
  | **Protector** | `utamo tempo` | 30% de shielding; reduz dano recebido **e o dano causado em 15%** |
  | **Blood Rage** | `utito tempo` | **+25% de skill** de sword/axe/club; +15% de dano recebido |
  | neutra | — | nenhuma das duas |

  A postura é **fato observado**, não inferido por estatística: cada troca aparece como cast no
  Local Chat do dono do log. O dano é confirmação, nunca fonte.

  **Máquina de estados.** `utito tempo` leva sempre a Blood Rage. `utamo tempo` liga o
  Protector, **exceto** quando ele já está ligado — o recast desliga e cai na neutra. A postura
  **não expira por tempo**: fica ligada até o próximo cast (confirmado pelo usuário em
  06/Set/2026; o corpus não decide sozinho, o trecho mais longo medido é de `3min37s` após um
  `utamo tempo` e ali a predição de dano bateu).

  **O casamento da incantação é EXATO.** Só `utamo tempo` e `utito tempo`. `utamo tempo san` (M-049) e
  `utito tempo san` são spells de **paladino** e não participam: casamento por substring acusa
  **14** fixtures do corpus contra os **4** reais, e daria `−15%` de dano fantasma a um
  paladino. Os casts são os do **dono do log** (`playerCasts`, já filtrado por
  `selectedSpeaker`) — logs de pack mostram todo mundo falando no mesmo chat, e um knight da
  party não muda a postura do dono.

  **A troca vale a partir do segundo SEGUINTE ao cast.** Dentro de um mesmo segundo não existe
  ordem observável entre a fala do Local Chat e a linha do Server Log, então o hit que cai no
  segundo do cast pertence à postura **anterior**. As duas únicas observações do corpus que
  discriminam concordam: `picture` `20:47:37` (a última contradição da taxa vencedora vira
  capped-low e o canal fecha em zero) e `ek boss` `19:41:37` (o turno para de perder o
  auto-ataque).

  **Protector é `×0,85` pós-mitigação E sai do divisor da base de leech.** É o mesmo par que
  `D-030` já usa para `utevo grav san`: o multiplicador mexe no dano exibido sem mexer no
  leech, então ele sai da base. Medido em `picture`: charm Protector/neutra `0,850`, hits de
  arma `0,8365`, e razão leech/dano `1,1657` contra `1/0,85 = 1,1765` previsto. Ele atinge o
  dano de charm também.

  **Blood Rage é declarado e NÃO revertido.** O `+25%` vem da **skill**, logo o dano maior é o
  dano real e o leech sobe junto — não há multiplicador a remover (medido: razão leech/dano
  Blood Rage/neutra `0,9854`, e charm `1,00`, porque o charm é 5% do HP máximo do alvo e não
  usa skill). Mesma disciplina de `M-037` para o decay de Chained Penance: a regra declara a
  mecânica e o motor não reconstrói o fator. **Limitação aceita:** o dano base agregado
  (`A-006`) de um knight continua misturando postura neutra com Blood Rage — um intervalo de
  25%. Reverter o `+25%` foi rejeitado por medição: o observado é `+25,54%`, e a sobra de
  `0,4%` é da ordem da tolerância de exatidão same-mob (`S-004a`), que decide fronteira de
  componente.

  **Postura desconhecida é abstenção (`D-006`), nunca postura neutra assumida.** Antes do
  primeiro cast de postura observado na sessão o estado é `unknown`: o hit não recebe
  multiplicador, não vira testemunha de dano de charm (`M-036`/`M-039`/`C-012a`) e não vira
  observação-ouro de leech (`C-006`). Alcance medido: `bastion` S0, 3 hits de 1.492.

  **A postura é estado do proc de dano de charm** (acrescentado em 07/Set/2026, change
  `model-combat-mastery-ladder-and-fix-omega-false-positive`). O Protector alcança o charm, e
  postura conhecida não basta: as três leituras que usam o charm como testemunha
  (`M-036`, `M-039`, `C-012a`) DEVEM incluir a postura na **chave de agrupamento** das
  linhas-testemunha e multiplicar o valor previsto por `0,85` quando o proc estiver em Protector
  — exatamente como já fazem com Expose Weakness e `active elemental amplification`. Procs de
  posturas diferentes são populações distintas e nunca compartilham mediana ou nível. Blood Rage
  e a postura neutra não alteram o previsto (o charm é `5%` do HP máximo do alvo e não usa
  skill; medido, razão Blood Rage/neutra `1,00`).

  Medido em `picture`: com o desconto, `gorerilla | freeze | Protector` observa `728` contra
  `728,1` previstos; `hulking prehemoth | divine wrath | Protector` observa `971` contra `971,1`;
  `gore horn | enflame | Protector` observa `928` contra `928,9`. As linhas-testemunha vão de
  `5` para `11` e as ancoradas de `2` para `5`. **Sem essa separação, a escada de `M-042` é
  invisível:** a linha `sabretooth | wound` junta o `819` do Protector com os `927–973` do Blood
  Rage, e o conjunto não cai em grade nenhuma. Alcance: só `picture` — `ek boss` não tem
  nenhuma linha de charm no Server Log, e `bastion`/`night harpy` são de `13/Jun/2026`
  (pré-cutoff, tabela sem `hitpoints`, zero linhas ancoradas).

  **Detector inerte onde não há postura.** Sessão sem cast exato de postura do dono não muda em
  nada — mesmo padrão de `M-035`/`M-036`/`M-039`/`M-040`.

  **Por que isto é regra de classificação e não só de métrica.** A taxa de leech da sessão é
  votada contra o dano exibido; sem descontar o Protector ela vira meio-termo entre dois
  regimes que diferem `17,6%` na razão leech/dano. A prova é direta: **as contradições da taxa
  vencedora são todas de hits em Protector** — `4` de `4` no canal de vida do `picture`, `5` de
  `5` no de mana do `ek boss`. Com o desconto, as taxas caem em pontos limpos da grade de
  `D-020` (`0,25` e `0,50` de vida = 1 e 2 slots de Life Leech Powerful; `0,16` de mana = os 2
  slots no teto), contra `0,285`/`0,5875`/`0,19`/`0,185` de antes, e `N_leech`/`H-005e` passam
  a decidir com a taxa certa.

  **Raio medido: 4 sessões de 4 fixtures** (`bastion` S0, `ek boss` S0, `night harpy` S0,
  `picture` S0). `bastion` e `night harpy` só lançam `utito tempo` e, como Blood Rage não é
  revertido, ficam byte-idênticos. Drift: **14 turnos**, todos em `picture` e `ek boss` (mesmo
  personagem `Picture`), em 20.177 turnos de 41 pares.

  Casos-prova (todos por inversão do leech, `H-005e`): `picture` `20:46:15` → `A0 + Berserk 8`
  (o primeiro hit declara `N ≈ 8,4`, logo não é AA single-target); `20:49:11` → `A1 + Berserk 2`
  e `20:50:13` → `A1 + Front Sweep 3` (primeiro hit declara `N = 1` nos dois canais, sufixo
  declara `k−1`). `ek boss` `19:41:43`, `19:41:47`, `19:41:51`, `19:42:02`, `19:42:33`,
  `19:42:39`, `19:43:34`, `19:44:09`, `19:44:29` e `19:44:33` → todos `A1 + spell 3`, com a
  vida sugada do primeiro hit em **metade exata** do dano (a taxa base a `N = 1`).

  - **M-041-nota — Pendências declaradas.** (a) O modelo do Protector **não é exato**: a razão
    leech/dano medida é `1,1657` contra `1,1765` previsto por `1/0,85`, resíduo de `≈0,9%`.
    Nada é revertido a partir dessa diferença e nenhuma tolerância nova foi criada; ela fica
    registrada como limite conhecido, no mesmo estilo de `S-004c-nota`. (b) `ek boss`
    `19:39:12` passa de classificado para **sem classificação** com a taxa corrigida: é um hit
    único de `moonsilver sentinel` (`349`, mana `70`) cuja mana excede o esperado por **1
    ponto** além da tolerância. A causa é anterior a esta regra e está identificada: os **6**
    hits que contradizem a taxa de mana dessa sessão são todos do **mesmo** mob e todos pedem
    `≈0,1705` contra os `0,16` do personagem — a assinatura de um `Void's Call` de `+1,2%`
    (`D-021`) em `moonsilver sentinel`, que o gate turn-local de `D-021a` não encontra porque a
    caçada é de boss e quase não tem componente com 2 mobs distintos. Sob a taxa antiga,
    inflada, a contradição ficava mascarada. Pendência aceita pelo usuário em 06/Set/2026.
  (D-006, D-020, D-023, D-030, C-006, H-005e, M-036, M-037, M-039, S-004a, A-006)

- **M-042 — Combat Mastery: escada de dano por vida faltante do alvo (declarada, não revertida):**
  `ESTADO: decidida e IMPLEMENTADA em 07/Set/2026 (change `model-combat-mastery-ladder-and-fix-omega-false-positive`).`

  Existe um perk de **roda de habilidade**, exclusivo de **knight**, que soma dano conforme a
  vida **faltante do alvo**: `+1%` a cada `14/12/10%` de vida faltante nos níveis `1/2/3`, com o
  bônus **dobrado** enquanto o personagem empunha arma de duas mãos. Ele é **graduado** — o
  mesmo alvo passa por vários degraus ao longo da luta.

  **Ele NÃO é o perk omega, e confundi-los é o defeito que esta regra conserta.** Os dois
  respondem ao mesmo gatilho (vida baixa do alvo) e por isso o detector de `M-039` os misturava,
  mas as assinaturas são diferentes e mensuráveis:

  | | omega (`M-039`) | Combat Mastery (`M-042`) |
  |---|---|---|
  | origem | proficiência de **arma** | **roda** de habilidade |
  | vocação | todas | **só knight** |
  | forma | **binária** `×1,06`: dois níveis | **escada**: vários níveis, um por degrau |
  | no motor | segundo original candidato | **declarado, não revertido** |

  `M-039` foi calibrada em `crypt`, cujo dono é **paladino** — Combat Mastery está excluído ali,
  e o texto de `M-039` **permanece intacto**.

  **Declarada e não revertida.** O motor **não observa vida de criatura**, então ele não escolhe
  o degrau de um hit. Reverter exigiria admitir **oito** originais candidatos separados por `1%`,
  e `M-039` já declara o risco com apenas **dois** ("os dois intervalos candidatos do mesmo hit
  se sobrepõem e admiti-los livremente faria a interseção quase sempre fechar"). Com oito, o gate
  de exatidão same-mob de `S-004a` — que decide fronteira de componente — deixaria de
  discriminar. Mesma disciplina de `M-037` (decay de Chained Penance) e do `+25%` de Blood Rage
  em `M-041`. **Limitação declarada:** o dano base agregado (`A-006`) de um knight com o perk
  carrega `+0` a `+6%` sem correção (média medida `≈ +3%` em `picture`). A classificação não
  depende disso: medido, **72 de 73** pares same-espécie a 1–2 degraus já caem no mesmo
  componente, e a dispersão same-espécie **não** é maior nos turnos sem AA (`16,7%` acima de
  `1,04` contra `30,6%` nos turnos com AA).

  **Detecção por sessão, no canal de testemunha de charm.** Uma linha-testemunha — agrupada por
  `(mob, charm, elemento, Expose Weakness, amplification, postura)`, fora de janela de
  `utevo grav san` e com postura conhecida (`M-041`) — é **escada** quando **3 ou mais** dos seus
  níveis (piso de `≥3` procs de `M-036`, cada) caem sobre a grade `menorNível × (1 + s·n)`, com
  `s` entre `{1%; 2%}` e `n` inteiro em `[0; 9]`, dentro de `1` ponto de dano. Entre os dois
  degraus vence o que **explica mais níveis**; empate fica com o **maior** (emenda de 25/Dez/2026, abaixo). Quando linhas
  diferentes da mesma sessão elegem degraus diferentes, a sessão adota o **maior**: o degrau é
  fato do personagem (nível do perk + arma), logo único, e o maior produz o maior teto — a
  escolha conservadora, que minimiza a chance de acusar omega falso.

  **Danos que não se repetem (emenda de 25/Dez/2026, aprovada pelo usuário).** Quando nenhuma linha da
  sessão é escada pelos níveis com `≥3` procs cada, a linha com `≥3` procs é lida de novo com **todos**
  os danos distintos de procs que **não mataram** o alvo, com qualquer número de repetições, sob o mesmo
  piso de 3 níveis e o mesmo encaixe exato. O proc que mata fica fora porque o dano pode vir cortado
  pela vida que restava. Sessão que já tem escada pela leitura anterior não muda. No empate vence o
  passo **maior** porque todo degrau de `2%` é um degrau par de `1%`: os degraus `0, 1, 3, 4` de `2%`
  são os `0, 2, 6, 8` de `1%`. Caso-prova: envio `6e2bb091` do ranking (knight, Omega Rampart,
  24/Dez/2026), `omega moonbreaker | curse` com `1804`, `1840`, `1912` e `1948`; o turno `23:37:08`
  passa a AA `710` + Fierce Berserk 6. Medição (25/Dez/2026, `logs/` e `logs-ranking/`): nas linhas com
  3 ou mais danos distintos, 25 de 25 de knight são escada e 0 de 40 de sorcerer, druid e paladin; só
  2 sessões ganham escada (`6e2bb091` e `4629bc93`) e só o turno do caso-prova muda. Monk: sem log real
  que confira.

  **O piso de 3 níveis não é calibração.** Omega é **binário** e produz exatamente **dois**
  níveis; `3` é o mínimo que distingue um perk graduado de um binário. Com piso `2`, toda
  testemunha de omega viraria "escada".

  **Encaixe exato na grade (09/Nov/2026, aprovado pelo usuário; revoga a tolerância de 1 ponto
  aprovada em 07/Set/2026).** Um nível `v` cai no degrau `n` quando
  `v ∈ [FLOOR(b × f); (b + 1) × f)`, `f = 1 + s·n`, `b` = menor nível da linha: é o intervalo exato
  de `FLOOR` sobre uma base inteira. O mesmo vale para o encaixe do nível com omega sob escada
  (M-042b) e para o teto de classe (`FLOOR(esperado) ≤ menor nível`). Medição (09/Nov/2026,
  corpus inteiro): nenhum turno nem setup muda. Registro do texto revogado:

  **A tolerância de `1` ponto é constante nova, derivada de medição** — não é a folga de
  `S-004c`, que mede outra coisa (o resíduo do modelo de omega sobre originais revertidos).
  Dano de charm é determinístico e o modelo bate a `≤1` ponto nas linhas ancoradas: resíduos de
  encaixe `0,27` / `0,81` / `0,35` em `picture`, `0,1` a `0,8` em `tom`, `0,10` no `705` de
  `crypt`; o nível que precisa ser **rejeitado** (`1098` de `crypt`) erra por mais de `350`.
  Aprovada pelo usuário em 07/Set/2026.

  **O detector NÃO é gated por vocação, e isso é deliberado.** Combat Mastery é exclusivo de
  knight, mas a vocação é inferida **depois** deste detector em `buildContext`, e
  `stanceSetup.hasStanceCasts` não serve de proxy — `tom` é knight e não lança postura nenhuma.
  A contenção é a **forma**: duas populações não são escada, então uma testemunha de omega
  (binária) nunca é confundida com uma escada. Medido: `crypt` (paladino) tem `2` níveis em
  `roaming dread` e `cyclursus` e `2` níveis na grade em `crypt mage` — as três abaixo do piso
  de `3`, e a inércia **não** depende da contaminação do `1098`.

  **Os tetos são derivados, não calibrados:** no nível 3 cabem `floor(99/10) = 9` degraus, logo o
  teto é `1 + s·9` — `×1,09` com degrau de `1%` e `×1,18` com degrau de `2%`. O degrau é
  observável na escada; o nível do perk e a arma não são, então usa-se o **maior** teto
  compatível com o degrau observado (conservador: nunca acusa omega falso, pode perder um omega
  real). Decisão do usuário em 07/Set/2026.

  **Nível fora da grade é contaminação e é ignorado (`D-006`) — ele não desqualifica a linha.**
  Desqualificar reabre o falso positivo: sem escada, o detector de omega volta ao caminho legado
  e lê o sexto degrau (`×1,06`) como se fosse o perk. Caso-prova da forma: `crypt mage | freeze`
  exibe `665`, `705` e `1098`, e o `1098` está a `×1,6511` — fora de toda grade e de todo teto.
  Ignorado ele, sobram `2` níveis na grade, abaixo do piso de `3`, e a linha **não** é escada —
  que é o resultado correto, porque `crypt` é de paladino.

  **A linha NÃO precisa ancorar na fórmula de `M-036` para provar a escada.** A evidência é a
  **razão entre níveis observados**, que não depende de o previsto fechar. Caso-prova: `tom` e
  `tom 2` (o mesmo `Kikaro`) só têm a linha de `overpower charm`, cujo dano escala com a vida do
  **próprio personagem** e nunca fecha a fórmula (previsto `591,8`, observado `835–935`); ainda
  assim ela sofre o ajuste do perk, e os oito níveis espaçados de `2%` identificam a escada.

  - **M-042a — Sob escada, multiplicador uniforme da sessão é testado como TETO contra o menor
    nível.** O fato mecânico é que Combat Mastery **só soma, nunca subtrai**: o menor nível
    observado de uma linha é um **limite superior** do dano sem o perk. Portanto, para os
    multiplicadores uniformes da sessão que consomem esta testemunha — bônus de dano contra
    classe de bestiário (`M-036`) e pierce de Ballistic Mastery (`C-012a`) —, um candidato `b` é
    **eliminado** quando `previsto × (1 + b) > menorNível + 1`. O veredito da classe é a
    **interseção** dos candidatos sobreviventes de todas as suas linhas: conjunto vazio ⇒ a
    classe fica **sem bônus, por prova**; exatamente um ⇒ esse bônus; mais de um ⇒ a classe é
    não-discriminante e **abstém** (`D-006`), com o motivo registrado (`U-006`).

    A tolerância de `1` ponto é a mesma do encaixe na grade (constante nova, derivada de
    medição — ver acima). A tolerância larga que `M-036` usava até 08/Nov/2026 (`max(2; previsto × 1,25%)`) **não**
    serve aqui: num dano de `≈1000` ela vale `12,5` pontos, **mais** que o degrau de `1%`, e faz
    candidatos vizinhos sobreviverem juntos — o mesmo defeito que `C-006a`(2) já documentou para
    encaixe.

    **Por que o teto, e não abstenção do canal.** A primeira proposta abstinha o canal inteiro
    sob escada; o usuário a **rejeitou** em 07/Set/2026 porque um knight pode ter Combat Mastery
    **e** reward de bestiário ao mesmo tempo, e apagar o canal tornaria o segundo indetectável
    para sempre. Com o teto, a classe que exibir o **degrau zero** ainda crava o bônus.
    Caso-prova sintético: uma classe com `+2%` real cujo menor nível é `previsto × 1,02` deixa
    **só** o `+2%` sobreviver.

    **Medido em `picture`** (as três classes fecham **sem bônus, por prova**): `mammal` com tetos
    `0,9990` / `0,9999` / `1,0001`; `reptile` com `1,0095` / `1,0191`; `giant` com `0,9995` /
    `0,9999` — todos abaixo do menor candidato da grade (`+2%`). **Contraprova do que a regra
    evita:** com a postura corrigida mas **sem** o teto, a mediana infere `mammal +3,0%` e o
    menor nível com a tolerância larga infere `reptile +2,0%` — dois falsos, ambos medidos.

    **Limitação declarada:** o teto elimina só o que está acima dele, então um bônus grande
    (ex.: `+5%` real) deixa `2%`–`5%` todos abaixo e a classe **abstém**. É a mesma recusa de
    decidir de `D-021a` e `C-006a`(2). Caso do corpus: `tom`/`tom 2`, classe `human`, teto
    `1,411` — doze candidatos sobrevivem e a classe abstém.

    **A mesma limitação vale, e é mais apertada, no canal de `C-012a`.** Ali as duas hipóteses
    (`pierce 0` e `0,04`) diferem por poucos pontos percentuais, da ordem de um ou dois degraus
    da escada, então sob escada é comum as duas caberem abaixo do teto — e o canal devolve
    "não-discriminante", caindo no fallback de `C-012` como já faz quando não há testemunha. Ele
    só decide quando a hipótese alta estoura o teto, que é o caso de `picture`
    (`sabretooth | wound`: `926,9` cabe em `927`, `943,8` não). O canal nunca pode **confirmar**
    BM sob escada — só recusá-lo.

  - **M-042b — Sob escada, o perk omega só é provável acima do TETO SUPERIOR.** Um nível a
    `×1,06` do ancorado **não** confirma omega em sessão com escada: o sexto degrau da escada de
    `1%` **é** exatamente `×1,06`. O que confirma é um nível cuja razão ao ancorado esteja
    **acima do teto** de Combat Mastery para o degrau observado **e** sobre a grade estendida
    `(1 + s·n) × 1,06`, com `n` inteiro em `[0; 9]` — faixa que a escada sozinha não alcança em
    nenhum nível do perk nem com arma de duas mãos.

    O omega **não** é avaliado pelo teste de teto de `M-042a`: ele é **por-hit e binário**, não
    multiplicador uniforme, então hits sem omega continuam presentes, o menor nível continua
    sendo o nível sem omega, e aquele teste o eliminaria em toda sessão com escada. **A simetria
    é a regra:** multiplicador uniforme é limitado pelo **piso** da escada; multiplicador por-hit
    é revelado pelo **teto** dela.

    Caminho **declarado e sem caso no corpus atual** — nenhum knight dos 41 pares tem os dois
    perks. Coberto por teste sintético, no mesmo estilo do Override 2 de `M-031` e do risco de
    Stage 1/2 de `M-016e`.

  **Raio medido: 4 sessões de 3 fixtures, em 137 sessões de 41 pares**
  (varredura em `reports/proto-charm-ladder-corpus.txt`). Escada detectada em `picture` S0
  (degrau `1%`, span `1,0496`), `tom` S0 e `tom 2` S0 (degrau `2%`, spans `1,1198`/`1,1196`).
  `crypt` S0 **não** tem escada. Sessão sem escada é byte-idêntica — mesmo padrão de
  `M-035`/`M-036`/`M-039`/`M-040`/`M-041`.

  Casos-prova. **O falso positivo que a regra mata:** `picture` S0, linha
  `sabretooth | wound charm` em Blood Rage, níveis `927 · 936 · 954 · 973` (degraus `n = 0, 1, 3,
  5` da grade de `1%`, resíduos `0,27` / `0,81` / `0,35`). O detector de `M-039` ancorava em `927`
  e aceitava `973` por ele cair na janela de `×1,06` (`[970,3 ; 995,0]`) — razão real `1,0496`.
  Com `M-042`, a sessão fica **sem omega**. **O que a regra preserva:** `crypt` S0 continua com
  omega ativo por `cyclursus | zap charm` (`659 ×124` e `699 ×35`, razão `1,0607`, dois níveis).
  (D-006, M-036, M-037, M-039, M-041, S-004a, S-004c, C-012a, A-006, U-006)

  - **M-042c — Combat Mastery fica fora da base do leech; o leech diz o degrau de cada hit.**
    `ESTADO: decidida em 10/Nov/2026 (fato do usuário: o perk veio com o rebalanceamento de 16/Jun/2026).`

    O bônus de Combat Mastery aumenta o dano exibido mas **não** o leech, como Protector
    (`M-041`) e classe de bestiário (`M-036a`). Em sessão com escada detectada (`M-042`: passo
    `s`, teto `1 + s·nMax`), a base de leech de um hit é
    `CEIL(dano exibido ÷ (P × (1 + s·n)))`, com `P` de `D-023` e `n` inteiro em `[0; nMax]`.
    O degrau é do **hit** (a vida do alvo muda durante a luta) e o log não o mostra.

    **Encaixe.** O hit aceita `N_leech` quando **algum** `n` fecha a conta exata de `D-023` em
    todos os canais utilizáveis **com o mesmo `n`**: vida e mana não podem usar degraus
    diferentes. O degrau `0` continua com o encaixe de `D-024`/`C-006`; os degraus `n ≥ 1` só
    encaixam exatos, sem a folga de valor do leech. O degrau do hit é o conjunto dos `n` que
    fecham com o `N_leech` do componente final.

    **Dano base (`A-006`).** Hit com degrau único tem o dano dividido por `1 + s·n`. Hit com mais
    de um degrau usa a **média** dos fatores `1 + s·n` dos degraus que fecham (decisão do usuário
    em 10/Nov/2026: erra no máximo meio degrau). Hit sem leech utilizável (overkill, vida e mana
    cheias, sem leech) fica sem correção.

    **Não muda.** A reversão de dano nos eixos físico e elemental continua sem o degrau (`M-042`:
    declarado, não revertido). O voto da taxa de leech (`C-006`) não procura degrau: o hit com
    degrau acima de `0` segue *capped-low*, neutro. Sessão sem escada fica idêntica.

    **Medido (10/Nov/2026, `reports/tolerance-fronts-2026-11-03/scripts-sessao/cm-leech-steps.mjs`,
    `N_leech` do motor).** Controles sem escada fecham sem degrau: `crypt` (paladino) `1.268` de
    `1.273`; `bastion` `537` de `546` e `night harpy` `794` de `808`, o mesmo personagem de `tom`
    (`Kikaro`) em 13/Jun/2026, antes do rebalanceamento. Com escada, a maior parte dos hits só
    fecha com degrau: `tom 3` `650` de `831`, `tom` `1.073` de `1.408`, `tom 2` `894` de `1.183`,
    `picture` `358` de `439`. Com passo de `1%`, os degraus de `tom`, `tom 2` e `tom 3` são quase só
    pares (`0` a `12`), logo o passo real é `2%`, degraus `0` a `6`; `picture` fecha com `1%`,
    degraus `0` a `6`. Nos quatro, o passo bate com o da escada de charm de `M-042`, que não usa
    leech. Começo do box (0–3 s depois de 6 s sem hit, `tom 3`): degrau `0` em `13` de `21` hits; o
    degrau sobe ao longo da luta. Degrau único: `tom 3` `802` de `831`, `tom` `1.356` de `1.408`,
    `tom 2` `1.140` de `1.183`, `picture` `291` de `439` (os `138` ambíguos quase todos entre dois
    degraus vizinhos). Caso-prova: `tom 3` `09:48:47`, Berserk com `7` hits: skirmisher `767`
    (vida `83`, mana `27`) e `772` (vida `82`, mana `27`) fecham com `N = 7` nos degraus `3` e `4`;
    sem degrau, a mana pedia `N = 8` e a vida não fechava com nenhum `N`.
    (D-023, D-024, C-006, M-036a, M-041, M-042, A-006)

  - **M-042d — Degraus entre golpes iguais (31/Dez/2026, change `close-same-mob-mismatch-turns`, decisão do usuário):** em
    sessão de knight, quando a exatidão do mesmo mob e estado falha num bloco elemental, o grupo é aceito se cada
    dano é o menor deles com `0` a `9` degraus de Combat Mastery. O passo é o da escada detectada; sem escada,
    `2%`. O original continua sem o degrau (M-042). Caso-prova: `618dea0b` `03:04:14` e `03:04:16` →
    Thunderstorm 5, num log sem charm que prove a escada.
    (M-042, S-004)

- **M-043 — Estância elemental de sorcerer e conversão do próximo cast:** o update de
  **16/Jun/2026** (a mesma data do cutoff de regime de `D-016`) deu ao sorcerer três estâncias:

  | estância | incantação | elemento |
  |---|---|---|
  | Master of Flames | `uteta flam` | `fire` |
  | Master of Decay | `uteta mort` | `death` |
  | Master of Thunder | `uteta vis` | `energy` |

  Com a estância `E`, cada magia **ofensiva** de elemento `E` **arma** uma carga; a **próxima**
  magia ofensiva de elemento diferente sai com o dano convertido para `E` e **consome** a carga.
  Lançar outra magia de `E` com a carga armada **não perde nada** (`rearm`): a carga segue armada
  para a próxima magia de outro elemento. A conversão **perdida** é a magia de outro elemento
  lançada **sem** carga, que sai no próprio elemento. Auto ataque de varinha, runa e magia
  utilitária não armam nem consomem. A conversão vale para o dano inteiro da magia convertida,
  inclusive o estágio atrasado de uma spell multiestágio (`M-016d`).

  **A sequência decide a marca; o dano só reforça ou veta** (decisão do usuário, 25/Set/2026).
  Magia de outro elemento lançada com a carga armada é `aproveitada`; lançada sem carga é
  `perdida`. Magia do elemento da estância e cast em estado desconhecido não são marcados. Quando
  o bloco é mensurável (critério de `M-043a`), fechar no elemento previsto dá o selo **provada
  pelo dano**, e não fechar nele **veta** a marca. Casos que motivaram a regra: `kim` `16:13:35`,
  um Energy Wave com a carga armada, **não** é perda (a carga segue armada e o Death Echo de
  `16:13:37` converte, fechando em energy entre mobs distintos); `kim` `16:22:20`, um Death Echo
  logo após o Great Energy Beam de `16:22:18` que acertou **um mob só** — o dano não discrimina o
  elemento, e a sequência basta para marcá-lo como aproveitado.

  **Nem a estância nem a carga expiram** (decisão do usuário, 25/Set/2026): o jogador fica com a
  estância até lançar outra, e a carga só é consumida por uma conversão. O que acontece com uma
  carga armada quando a estância **troca** não foi declarado; o motor não supõe nada: depois de
  uma troca o estado da carga recomeça **desconhecido**, como no início do chat. Medido: em 131
  conversões confirmadas pelo dano, armar→converter vai de 2 s a 11 s.

  A estância é **fato do personagem, lido por cast**, no molde de `M-041`: linha do tempo de casts
  **exatos** do dono do log (`selectedSpeaker`); cast de outro jogador da party não troca nada.
  Sessão datada **antes** de 16/Jun/2026 tem estância `not_applicable` — é fato do regime, não
  abstenção. A máquina de conversão anda sobre **todos** os casts ofensivos do dono no local chat
  da sessão, inclusive os anteriores ao início do server log e os de turnos sem classificação,
  porque todos armam ou consomem a carga. Antes do primeiro cast de `E` observado o estado da carga
  é desconhecido; o primeiro cast de outro elemento nesse trecho é semeado pelo elemento observado
  do seu bloco (`M-043a`), e depois dele a carga fica conhecida.

  **O elemento efetivo reverte o dano das spells que não são beam** (emenda de 26/Set/2026,
  change `infer-sorcerer-stance-before-resolution`, decisão do usuário; substitui o "somente
  leitura" da primeira versão). A estância e o estado de cada cast são inferidos **antes** da
  resolução (`M-043a`), e o bloco de uma spell de sorcerer é revertido (`D-010a`) no elemento em
  que o dano saiu, na ordem da máquina:
  - `converted`: primeiro a estância, depois o nativo;
  - `arm`/`rearm`: só a estância, que é o próprio elemento da magia;
  - `native` ou carga desconhecida: primeiro o nativo, depois a estância.

  O segundo elemento é **último recurso**: só entra quando o primeiro não fecha entre mobs
  distintos do mesmo segundo (critério de `M-043a`) e o segundo fecha. Dano que não separa os dois,
  ou nenhum que feche, fica com o primeiro. Um terceiro elemento nunca é usado. Com estância
  `unknown`, sessão `not_applicable` ou vocação diferente de sorcerer, vale o elemento do perfil,
  como antes. **O beam segue a mesma ordem** (emenda de 27/Set/2026, change
  `model-sorcerer-beam-sublines`; a primeira versão deixava o beam de fora): o validador de
  sub-linhas de `M-035` testa o elemento do beam na ordem da máquina, com o segundo elemento só
  quando nenhuma distribuição de central e lateral fecha no primeiro — "fecha" ali é o critério
  de sub-linha, não o de mobs distintos de `M-043a`, porque central e lateral são dois níveis
  legítimos. O bloco genérico de um beam que não fecha é revertido no primeiro elemento. Restringir
  o elemento só não tira validação junto com `M-035b`: sem ela, os beams cujo central só aparece
  em overkill perdiam a validação (`alumnishocks 2` `18:31:29` virava `A0 S7`).

  Caso-prova: `alumnishocks 2` `18:25:47`, Death Echo `converted` — em death os originais saem
  `717`/`923` no blast e `359`/`462`/`510` no eco, sem fechar entre mobs; em energy, `786`/`788` e
  `393`/`394`. Consequência medida, aceita pelo usuário: em `aquatic` S0/S1 os Death Echo
  convertidos passam a fechar e viram observação-ouro de leech (`C-006`), e o setup das duas
  sessões do mesmo personagem passa a concordar (ver `C-006b`). **Pendência declarada:**
  `alumnishocks 2` `18:30:42` (Hell's Core convertido que atravessa o bloco provisório de 2 s)
  continua sem classificação; é outra mecânica (`M-005`, `M-031`, `T-002`).

  Casos-prova. `alumnishocks 2` S0 (`21/Set/2026`): Great Energy Beam `18:21:16` arma; Energy
  Wave `18:21:19` só rearma; Hell's Core `18:21:21` — no chat, antes do server log começar
  em `18:21:24` — converte; Death Echo `18:21:26` sai em **death**, nativo (**perdida**, provada).
  Energy Wave `18:30:38` arma; Hell's Core `18:30:42` converte; Death Echo `18:30:46` sai em death
  (**perdida**, provada). Agregado da sessão: 91 aproveitadas (86 provadas pelo dano) e 2 perdidas (2 provadas). `dlc ms`
  S0/S1: o dono casta `uteta flam` em `21:20:23`, e a inferência por dano, cega ao cast, também
  dá fire; as perdas provadas são todas Death Echo saindo em death.
  (D-006, D-010a, D-016, M-016d, M-035, M-041)

  - **M-043a — Estância inferida pelo dano, sem herança:** sem cast `uteta` do dono num trecho,
    a estância é **constante** nele (uma troca exigiria um cast, que apareceria no chat) e é
    inferida comparando, para cada candidata `E ∈ {fire, death, energy}`, a previsão da máquina
    de conversão com o **elemento observado** de cada bloco de spell: o elemento cuja reversão
    canônica (`D-010a`, tolerância de `elementalBlockTolerance`) faz **mobs distintos** do mesmo
    segundo fecharem num original só. Bloco com um mob só, ou em que todas as candidatas fecham,
    não vota; beam não vota (central e side são dois níveis legítimos, `M-035`). A estância é
    adotada quando uma única candidata tem zero contradições e todas as outras têm pelo menos
    uma; fora disso o trecho fica `unknown` (`D-006`). A estância **não** é herdada de outra
    sessão, nem do mesmo personagem no mesmo arquivo (decisão do usuário).

    Medido nas sessões pós-update do corpus: Thunder em `alumnishocks` S0, `alumnishocks 2` S0
    (0 contradições contra 86–96), `kim` S0 (0 contra 24–33) e `aquatic` S1/S2; Decay em
    `death echo` S0 (os Energy Wave saem em death; 0 contra 4–7). A tolerância importa: com 1,2%
    em vez das 2 unidades do motor, `kim` ganhava 28 contradições falsas e `death echo`
    empatava. E a tabela tem de ser a do regime da sessão: a tabela pós-cutoff aplicada a
    `mrowdy 2` (11/Jun/2026) fabricava "Energy Wave em death" pela mitigation do
    `roaming dread` (`2,75` → `4,39`).

    **Inferida pelos segundos brutos, antes da resolução** (emenda de 26/Set/2026, change
    `infer-sorcerer-stance-before-resolution`). O elemento observado de cada cast vem dos hits
    principais **brutos** do segundo do cast e do seguinte (`[cast, cast+1]`), sem partição nem
    turno resolvido. Isso é necessário porque o elemento efetivo já entra na reversão e na prova de
    estágio do Death Echo (`M-016d-1a`). Quando essa janela inteira não discrimina, a observação é
    repetida **sem o primeiro hit** em ordem de `seq`: só ele pode ser o auto ataque do ciclo
    (`V-011`, `M-032`), e nenhum outro hit é descartado. Caso-prova: `alumnishocks` S0, Hell's
    Core `19:01:38`. É o único cast discriminante da sessão, e o 1º hit do segundo é o AA
    `mega dragon 102`; sem a repetição a sessão caía para `unknown`. A estância e os estados são
    inferidos **uma vez**. Depois da resolução, o motor só sela a marca de cada cast (`proven` /
    vetada) com o elemento observado do bloco resolvido, sem reinferir nada. Medido: estância e
    estado de **cada** cast iguais aos da inferência pós-resolução anterior em 9 de 9 sessões
    (`alumnishocks` S0, `alumnishocks 2` S0, `kim` S0, `aquatic` S0–S2, `death echo` S0,
    `dlc ms` S0/S1; fotografia em `tests/fixtures/sorcerer-stance-states-2026-09-26.json`).
    **Observado e não modelado:** o mesmo mob pode aparecer num blast de Death Echo em dois níveis
    de original com razão `1,024` (`alumnishocks` S0 `19:01:11`, `wardragon` `757 × 739` em
    energy; `19:02:06`, `dragolisk` `770 × 752`), sem estado observado que os distinga. Por isso a
    prova de estágio de `M-016d-1a` só tira da comparação o **primeiro** hit da janela.

    **Bônus por vida do alvo (22/Dez/2026, change `accept-omega-in-stance-evidence`, decisão do usuário).** Em sessão com
    omega (M-039) ou alpha (M-045) ativo, o teste de mobs distintos usa **todos** os hits elegíveis de cada segundo, e cada
    hit vale com ou sem o bônus revertido: o segundo fecha quando existe um original que todos alcançam em uma das duas
    leituras. Em sessão sem o bônus o teste segue com o primeiro hit de cada mob e uma leitura só, porque lá o mesmo mob pode
    sair em dois níveis sem explicação (o caso de razão `1,024` acima). Vale também para a escolha entre estância e elemento
    nativo (M-043) e para o selo da conversão; a regra de adoção não muda. Caso-prova: `abzythomas` S0 (17/Dez/2026), Death
    Echo de `23:24:57`, `quara plunderer 1068` e `quara raider 1126`: em death saem `1107` e `1106`, em energy `952` e
    `1009 = ROUND(952 × 1,06)`. Medido: a estância de S0 passa de `unknown` (energy com 2 contradições) a `energy` (0 contra
    39), S3 e S4 seguem `death` com 0, e S0 vai de 103 para 4 turnos sem classificação; nenhuma outra sessão muda.

    **Savage Blow de nível desconhecido fora da evidência (23/Dez/2026, change `exclude-savage-blow-from-stance-evidence`,
    decisão do usuário).** Hit crítico com Savage Blow não entra no teste de mobs distintos enquanto o nível do charm não foi
    medido na sessão (D-008b). A estância é inferida com o crítico de partida: o erro dele se cancela entre dois críticos
    comuns, mas não contra um hit em que o charm soma um bônus ao multiplicador, e a união dos três níveis (D-008a) pode
    fechar no elemento errado por acaso. O charm fica numa criatura só, então tirar o hit equivale a comparar Savage Blow só
    com Savage Blow. Medido o nível, o hit volta a contar. Vale também para a escolha entre estância e elemento nativo (M-043)
    e para o selo da conversão; a regra de adoção não muda, e a comparação de D-008a na resolução do turno continua igual.
    Caso-prova: `ranking sorcerer dez21` S0 (21/Dez/2026), Death Echo de `14:30:56`, `omega battler 2744` com Savage Blow e
    `omega bulwark 2599` sem: com o crítico de partida `1,90`, fire dá `1378` (com o omega revertido) e `1380` e fechava por
    acaso; com os valores medidos (`2,235`, `+0,44` e death pierce `0,04`) são `938` e `994 = ROUND(938 × 1,06)`, em death.
    Medido: a estância passa de `unknown` (death com 1 contradição) a `death` (0 contra 460), o death pierce da arma (M-040a)
    de `0` a `0,04`, e a sessão vai de 203 para 0 turnos sem classificação; em 66 sessões de sorcerer nenhum outro turno muda
    de rotação. **Limite declarado:** Onslaught com crítico também soma ao multiplicador (D-009a) e continua na evidência;
    tirá-lo não muda a estância, o death pierce nem o nível do Savage Blow em nenhuma das 66 sessões.

- **M-044 — Bônus do Terra/Ice Burst: nível por sessão (08/Dez/2026, #47, fatos e decisão do
  usuário):** `Terra Burst (exevo ulus tera)` e `Ice Burst (exevo ulus frigo)` dão um bônus de
  dano condicional pela **vida do mob**: binário por hit (o hit tem ou não o bônus). O tamanho do
  bônus é um dentre `+20%`, `+40%` e `+60%` e é **o mesmo na sessão inteira**.
  - **Nível por voto da sessão.** Depois da primeira passada de resolução, cada bloco de
    Terra/Ice Burst válido vota em todos os níveis com que fecha. Vence o nível com mais votos; em
    empate, o **maior**. A passada final usa só esse nível em todos os turnos da sessão. Sessão sem
    bloco válido não fixa nível, e cada bloco testa os três.
  - **Por quê.** Um bloco em que todos os hits têm o bônus (ou nenhum tem) fecha em qualquer
    nível, porque o bônus só escala o dano. Só os blocos que misturam hits com e sem bônus separam
    os níveis. O desempate antigo, por turno, escolhia o maior nível e dava níveis diferentes na
    mesma sessão: `hakka` misturava `+40%` e `+60%` em 13 das 20 sessões, `ingol ed` S0 tinha 9 ×
    `+40%` e 2 × `+60%`, `nimmersatt breeding grounds` S0 tinha 7 × `+20%` e 1 × `+60%`.
  - **Arredondamento.** A inversão do bônus usa só `FLOOR`. Medido no corpus: só `FLOOR` fecha os
    mesmos blocos que `FLOOR` + `CEIL`, e só `CEIL` perde um bloco em `uhax 2`. O `CEIL` marcava hits
    sem bônus como bonificados. Exemplo: `uhax 2` S0 `21:42:57`, `darklight matter` `2103` e `1315` no
    mesmo cast (`2103 / 1315 = 1,60`): o `1315` é o hit sem bônus.
  - Casos-prova: `uhax 2` S0 e `uhax 3` S0/S1 votam `+60%` (o `darklight matter` `2497 ≈ 1561 ×
    1,6` de `uhax 2` `21:35:44`); `hakka` S0–S19 votam `+40%` nas 20 sessões; `ingol ed` S0 vota
    `+40%` (11 de 11 blocos); `nimmersatt breeding grounds` S0 vota `+20%` (8 de 8). Nenhum turno do
    corpus perde resolução com o nível fixo.

- **M-045 — Perk alpha: mais dano contra alvo com vida alta, detectado por sessão (11/Dez/2026,
  change `model-alpha-high-hp-damage-perk`, fatos e decisões do usuário):** o perk **alpha** da arma
  multiplica o dano por `1 + a` quando o alvo está com **mais de 95%** da vida. É o irmão do omega
  (M-039, alvo com menos de 30%): binário por hit, `ROUND` antes da resistência (prova do Tom) e
  **dentro** da base do leech (fato do usuário, 21/Nov/2026; medido abaixo).

  **Valores.** `a = n + r₁ + r₂`: `n` é o alpha natural da arma, em `{0; 4; 10; 14}%` (tipo 28 da
  base de M-036c; `10%` é o de Axe/Club/Sword); `r₁`, `r₂` são até dois reshapes de alpha, cada um em
  `{0; 2,0; 2,8; 3,6; 4,4; 5,2; 6,0; 6,8; 7,6; 8,4; 9,2; 10,0}%` (rank 0 = `2%`, rank 10 = `10%`,
  passos de `0,8%`), podendo ser iguais.

  **Detecção, nas linhas de testemunha de charm do omega (M-039, M-039a).** Em cada linha com base
  (o nível ancorado, ou o menor nível da testemunha de razão), cada nível acima da base é candidato
  quando fecha algum `a` pela conta da linha (o intervalo `[FLOOR(base × (1 + a)); (base + 1) ×
  (1 + a))` na de razão, a conta exata do charm na de fórmula). Sob escada de Combat Mastery (M-042),
  só nível acima do teto da escada: o alpha só existe no degrau `0`, vida acima de 95%.

  **Alpha × omega pela morte.** Os dois respondem à vida do alvo em lados opostos: o proc com omega
  vem logo antes de uma morte; o com alpha, longe dela. Para cada nível candidato, contam-se os procs
  do nível seguidos de ganho de experiência em até **2 s** (o pico de correlação com mortes de M-039)
  contra o resto dos procs da linha que não mataram o alvo, e aplica-se o teste exato de Fisher
  unilateral com significância de **5%** (decisão do usuário, 11/Dez/2026), só com o piso de procs
  de M-039 no nível (3) e algum proc no resto da linha: menos mortes ⇒ alpha;
  mais mortes ⇒ não é alpha. **Sem decisão**, o nível só é alpha se o valor for natural de alpha e
  não for natural de omega (`10%` e `14%`); o `4%`, natural nas duas listas, fica com o omega
  (decisões do usuário, 11/Dez/2026). O valor da sessão sai como em M-039d: cada linha junta os
  valores aceitos dos seus níveis, e o valor é a interseção entre as linhas; único ⇒ esse; vários ⇒
  o único natural; senão abstém (D-006).

  **O omega não usa os níveis do alpha.** Os níveis aceitos como alpha saem dos encaixes de M-039d
  antes da escolha do valor do omega; um valor de omega que também fecha num nível não reclamado da
  mesma linha continua encaixado.

  **No golpe, um bônus por-hit só.** O golpe usa o omega quando ele está ativo e, senão, o alpha, com
  toda a aritmética de M-039 (`O' = ROUND(O × (1 + a))`, reversão por `invRoundMeioParaCima`, atribuição mínima
  pelo nível do bloco). Com os dois ativos, o golpe usa o omega e o alpha fica só como fato de setup
  (limitação declarada, decisão do usuário, 11/Dez/2026): nenhuma sessão do corpus tem os dois. A
  folga cross-state de S-004c é só do omega: sessão só com alpha não tem a passada de último recurso.

  **O leech acompanha o alpha, em todas as datas medidas** (razão leech ÷ (dano × taxa) nos AA de
  alvo único não-overkill; com o alpha fora do leech apareceria um grupo em `1/(1 + a)`): `bastion`
  e `night harpy` (13/Jun/2026, alpha `10%`, grupo em `0,91` esperado com ~10 e ~30 golpes) têm 1 cada;
  `tom 3` (09/Set/2026, `20%`, `0,83`, ~35 esperados) tem 3; `ranking knight dez11` (11/Dez/2026,
  `20%`, ~48 esperados) tem 0.

  Casos-prova (varredura de setup do corpus inteiro: só estas sessões mudam):
  - `ranking knight dez11` S0 (knight `kikaro`, Bloodfire Gorge): `overpower` no `raubritter
    skirmisher`, escada de `2%` (880 … 985, degraus 0–6) e `1056 = 880 × 1,200`. 2 de 18 procs do
    `1056` precedem morte, contra 94% nos degraus 5–6 (`p = 0,0003`) ⇒ alpha `20%`. Antes desta regra a
    sessão lia omega `9%` sobre o degrau 5 (`1,10 × 1,09 ≈ 1,199`).
  - `tom 3` S0: `1006/1007` acima da escada de `838`; 1 de 9 precede morte (`p = 0,004`) ⇒ alpha `20%`.
  - `bastion` S0 e `night harpy` S0 (o mesmo Kikaro): `overflux` `777 → 855 = × 1,100`; a morte não
    decide (`p = 0,29` e `0,16`), `10%` é natural de alpha ⇒ alpha `10%` (antes, `omega_value_ambiguous`).
  - `nimmersatt breeding grounds` S0 (druid, dois perks alpha `10% + 4%`, fato do usuário) ⇒ alpha
    `14%`, antes lido como omega `14%`.
  - Controle: `15 sept` S1/S2 mantêm omega `6%` sem alpha (o `darklight matter 1756 = 1656 × 1,06`
    não difere na morte, 3/4 contra 4/5, e `6%` não é natural de alpha). Sem o corte de 5% esse nível
    virava alpha falso.

  Nenhum turno do corpus muda de classificação: o bônus por-hit dessas sessões só é procurado em bloco
  que falha sem ele (M-039), e nenhum bloco delas precisava dele.
  (M-036, M-036c, M-039, M-039a, M-039d, M-042, M-042c, H-005e, D-006)

- **M-048 — Bônus do monk na party, Virtue of Justice (27/Dez/2026, change `add-virtue-of-justice-bonus`, fato do usuário):** o monk com este perk dá a membros próximos da party `+6%` no dano de magia e runa do sorcerer e no AA do paladin; com Guiding Presence, `+8%`. Knight e druid recebem outros efeitos, que não mudam o dano causado. O dano mostrado é `ROUND(dano × fator)`, depois de toda a fila de D-010i. Charm e AA de mage não recebem.

  1. **Gatilho.** Outro personagem fala magia de ataque de monk no Local Chat. Sem isso, nada é testado.
  2. **Estado por segundo.** O monk entra e sai do alcance; o estado é o mesmo para todos os golpes do segundo, e a explosão e o eco de uma magia podem diferir. Decidem, nesta ordem: o original comum entre criaturas diferentes do mesmo golpe sem crítico; a fração entre explosão e eco na mesma criatura; o único estado com original exato; e o segundo decidido mais próximo, com explosão e eco juntos.
  3. **Piso.** O bônus vale na sessão com `3` segundos que só fecham com ele (H-003), e em número maior que os que não fecham em nenhum estado. O valor é o que deixa menos segundos sem fechar, testado com e sem o death pierce de M-040a.
  4. **Paladin.** Só em turno sem classificação: pelo menos `3` AAs seguidos no começo do turno, com leech que fecha com o bônus.

  A base do leech é o dano sem o bônus, exceto de 30/Nov a 14/Dez/2026 (D-030a). O estado não entra na chave de mesma criatura (S-004): golpes com e sem bônus são comparados pelo original. O dano base (A-006) sai dividido pelo fator. Casos-prova, `19a7bce4` (sorcerer, `03/Dez/2026`): `16:17:31` Death Echo 6, `867 → 459` e `934 → 495`; `16:22:22` Death Echo 14. Contraguardas, com monk no chat e nenhum golpe com bônus: `ingol 3 uptime`, `90b489fe`, `dc89a91c`, `95516b5a` e `0f621bdb`. `16:31:12` Thunderstorm, `668`, `677` e `656` só com o bônus. Sem log real que confira: `8%`, paladin e o leech fora de 30/Nov a 14/Dez/2026.
  (D-010i, D-030a, H-003, M-016d-1, M-040a, S-004)

- **M-049 — Swift Foot reduz o dano do paladin (31/Dez/2026, change `measure-aa-crit-and-whole-second-blast`, fato
  do usuário):** depois de `utamo tempo san`, o dano causado cai 30% por 10 segundos. O dano mostrado é
  `ROUND(dano × 0,70)`, depois de toda a fila de D-010i. Vale do segundo seguinte à fala até o 9º segundo depois
  dela; o golpe no 10º já é normal. Só conta a fala do dono do log, com o texto exato. Não é postura de knight: não
  entra na linha do tempo de M-041.

  A base do leech é o dano sem a redução. O charm também cai (`402 → 281`), e por isso charm e golpe com prey dentro
  da janela não servem de testemunha para BM, bônus de classe nem omega.

  Caso-prova: `50004aa3` `07:34:23`, 9 de 9 golpes da janela fecham com `ROUND` (8 de 9 com `FLOOR`), e `07:34:33`
  já é normal. É o único log com golpes nessa janela. **Sem log real que confira:** a ordem em relação ao bônus do
  monk na party (M-048) e o leech de 30/Nov a 14/Dez/2026 (D-030a).
  (D-010i, M-036b, M-041, C-012)

- **M-047 — Perk de +3% contra Sinister Embraced, detectado por sessão (24/Dez/2026, change
  `sinister-embrace-damage-perk`, fato do usuário):** há um perk de arma de `+3,00%` de dano contra bosses e
  criaturas "sinister embrace". Esta regra cobre só a metade "sinister embrace". A tag aparece apenas na linha de
  experiência, quando a criatura morre, então o bônus é lido no próprio golpe:

  1. **Par.** No mesmo segundo, no mesmo mob e no mesmo estado, o golpe maior é `FLOOR(menor × 1,03)`, os dois
     têm mana leech igual e o menor não mata. A mana igual separa o perk do omega, em que o leech acompanha o dano
     (M-039). A vida não serve: é cortada com o personagem quase cheio (`457885a3` `09:43:47`, `102` contra `69`).
  2. **Piso.** O perk vale na sessão com pares em **3** segundos distintos (o piso de H-003). Golpe abaixo de 200
     não forma par (`OMEGA_PAIR_MIN_DAMAGE`).
  3. **Só sorcerer e druid.** Em paladin a armadura varia por alvo e cria pares por acaso: `4b9a0225` tem 7 segundos
     com mana igual e 17 com mana diferente. Knight, paladin e monk ficam sem detecção.

  O golpe maior de cada par recebe `×1,03` como último passo da fila de D-010i, e a base do leech dele é o dano sem o
  fator. Charm não recebe. **Limites declarados:** a ordem em relação aos outros bônus finais não está medida, porque
  nenhum golpe marcado tem prey, Bounty ou grav san junto; quando todos os alvos vivos do golpe são "sinister embrace"
  não há par, e o golpe fica sem marca (`e016a29f`, 4 mortes com a tag e nenhum par).

  Casos-prova (envios do ranking, 20/Dez/2026): `457885a3` `09:43:47` → `A0 + Strong Ice Wave 8` (haunted hunter `1390`,
  `1390` e `1431`, todos com `54` de mana); `59c09c32` `07:16:33` → `A0 + Strong Ice Wave 5` (crypt construct `1087` e
  quatro de `1119`); `76b51966` `08:15:00` → `A0 + Terra Wave 6` (`889` vivo e `915` morto). As três sessões têm pares em 9,
  6 e 5 segundos e passam de 19 para 1 turno sem classificação. Nenhum golpe do corpus é marcado.
  (D-010i, M-036, M-039, H-003)

- **M-046 — Teto de alvos das magias de área do EK (11/Dez/2026, change
  `cap-ek-area-spell-targets`, fatos e decisões do usuário):** `Berserk (exori)` e `Fierce Berserk
  (exori gran)` acertam no máximo os **8** sqm em volta do EK; `Front Sweep (exori min)`, os **5** da
  frente. O teto fica no perfil da magia (`maxTargets`). Um bloco com mais hits que o teto é
  mecanicamente impossível, e o primeiro hit do turno é o AA do mesmo segundo: o turno corta em AA +
  magia, no mesmo canal e na mesma posição da escada do teto do tier do Executioner's Throw (M-034b,
  item 2).

  **Swap como último recurso.** Um mob que faz swap para o sqm do próprio EK leva o hit a mais (teto
  + 1), mas é raro e só existe em hunt com swap. O teto + 1 só vale quando, separado o primeiro hit, a
  magia ainda não cabe no teto: com teto + 1 hits o turno é AA + magia no teto, nunca a magia sozinha
  com teto + 1; com teto + 2 hits é AA + magia com teto + 1. Nenhum turno do corpus tem teto + 2, e
  esse caminho fica sem assert. Com teto + 3 ou mais, nem o corte de um AA cabe: o teto não decide e o
  turno segue a escada de M-034b sem ele (sem caso no corpus). O Executioner's Throw não tem o + 1
  (M-034b inalterada).

  Casos-prova, todos os blocos acima do teto no corpus, todos com teto + 1 hits:
  `ranking knight dez11` S0 (11/Dez/2026) `09:47:14`, `09:49:32`, `09:52:59`, `09:53:05`,
  `09:55:36` (A1 + Front Sweep 5) e `09:49:28` (A1 + Fierce Berserk 8); `picture` S0 `20:43:47` e
  `20:46:48` (A1 + Fierce Berserk 8), `20:44:25` (A1 + Front Sweep 5), `20:46:46` (A1 + Berserk 8).
  Em `picture` o hit separado é um `0` (AA que errou) nos quatro. (M-034a, M-034b)

  **M-046a — Forked Glacier (11/Dez/2026, fato do usuário):** `Forked Glacier (exevo fur frigo)`
  acerta no máximo **8** alvos, **sem** o + 1 de swap: o swap é para o sqm do próprio EK e só as três
  magias do EK o têm (`swappedMobTarget` no perfil). Bloco de 9 hits é A1 + Forked Glacier 8. No corpus
  há 280 blocos de 8 e 3 de 9: `ranking druid dez11` S0 `23:53:05` e `00:20:20`, `uhax 4` S0
  `00:23:36` (primeiro hit `123`, marcado como AA por V-018b).

### Runas

- **M-017 — Sinal de execução:** `Using one of N … runes` é sinal **primário** de classificação, no mesmo nível da mudança de crit-state (D-007). Comprova a execução da runa; não inventa dano onde não existe bloco determinístico compatível. Em log que não registra nenhum uso de item, a ausência da linha não prova nada, e vale M-017b.
  - **M-017a — Runa cuja contagem não baixou é só tentativa (fato do usuário, 24/Dez/2026):** `Using one of N` é tentativa, e não uso, quando a mesma runa volta a mostrar `N` **2 segundos ou mais** depois (o cooldown da runa) e em seguida a contagem **baixa**. Tentativa não explica golpe, não vota em setup e não conta como runa usada (A-004). Abstenções: (a) contagem que não baixa depois não prova nada, porque há lugar em que a runa não é gasta (`jaded`/`drome`/`bakra` S4, Tibiadrome: `1052` nos 58 usos, todos reais); (b) cliques dentro do cooldown (`ek boss` `19:41:20`: o golpe sai entre dois `249`); (c) os 2 primeiros segundos da sessão, porque o uso real pode ter ficado no save anterior (`Hakka` `21:42:42`). Casos-prova: `kim` `14/Jul/2026` `16:12:36` (`62`, e `16:13:20` ainda `62`: o `106` que mata é AA, V-018b) e `16:26:03` (`57` três vezes, e `16:29:25` ainda `57`: o golpe esquivado é AA); `16:31:09` (`56`, golpe `1238`, `55`) é runa usada.
  - **M-017b — Runa em log sem linha de uso (27/Dez/2026):** quando a sessão não tem nenhuma linha `Using one of` ou `Using the last`, de runa ou de poção, um turno que ficou sem classificação e não tem magia de ataque falada de 1 s antes a 1 s depois pode ser runa de área elemental: Avalanche, Great Fireball, Stone Shower ou Thunderstorm. A runa é provada quando o leech é utilizável e fecha com o número de alvos (D-023/D-024) e o dano original fecha no elemento dela (S-004/S-005), pelos golpes sem crítico quando há algum. Se a segunda explosão de uma magia pode cair no turno, o bloco não pode fechar também no elemento dessa magia. Quando mais de uma runa é provada, vale a única que outro turno da sessão provou sozinha; sem ela, o turno segue sem classificação. A regra não reabre turno resolvido e não vota em setup. Explosion fica fora. Casos-prova, `8ee6bd82` (sorcerer, `23/Dez/2026`): `11:24:33` Avalanche 9, só o gelo fecha; `11:29:39` AA 1 + Avalanche 10; `11:31:04` Avalanche 5, desempatado de Thunderstorm. Contraguardas: `10:42:55`, segunda explosão do Death Echo, e `523fc5b2` `20:52:23`, em que as quatro fecham. Sem log real que confira: as outras três runas e as outras vocações. **Runa de um alvo (28/Dez/2026):** no mesmo turno, sem runa de área que outro turno da sessão tenha provado e que feche nele, um golpe fora do AA vira Sudden Death quando o componente tem um golpe só (M-033) e o leech é utilizável e fecha com um alvo (D-023/D-024). Se a segunda explosão de uma magia pode cair no turno, ela é recusada. O nome é o mais provável, não provado: um golpe só não separa o elemento, e Icicle e Holy Missile fechariam igual. Casos-prova, `1bce36b3` (sorcerer, `28/Dez/2026`): `17:18:20` AA 1 + Sudden Death 1 (1694→136 de mana, 8% exatos); `17:18:50` Sudden Death 1; `17:20:25`, o golpe que matou. Contraguardas: `8ee6bd82` continua com Avalanche e `523fc5b2` `20:52:23`, de três golpes, segue sem classificação. Sem log real que confira: as outras vocações.
- **M-018 — Dano confirmado:** uma runa só recebe dano quando existe componente compatível em elemento, topologia, cardinalidade, ordem e timing.
- **M-018a — Precedência do `Using`:** quando uma execução de runa está confirmada por `Using` e existe um run contíguo de hits deterministicamente consistente com o elemento e a topologia dessa runa, esse run é classificado como runa, **com precedência sobre a leitura física coincidente** (D-005/V-002) — ainda que o original físico de algum desses hits caia dentro do intervalo do AA. Onde os hits forem fisicamente variáveis e não formarem bloco elemental compatível, o `Using` permanece apenas execução/uptime (A-004) e os hits seguem AA. Como `Using` é sinal primário, uma linha de runa observada dentro do turno também deve gerar a fronteira candidata imediatamente anterior à runa antes de podas por leech, desde que existam hits antes e depois dela no turno. Para essa fronteira, um charm-kill real seguido de XP e reconhecido por S-014e conta como hit virtual na posição original do evento: se ocorrer antes do `Using`, pode ocupar o único AA single-target; se ocorrer depois, pertence ao run compatível da runa. Esta precedência não conta repetições nem usa limiar numérico: o critério é a consistência determinística do original elemental e a ordem observada, não a quantidade de hits.
- **M-019 — Conflito com spell:** spell e runa não podem coexistir no mesmo turno. Quando uma spell ofensiva estiver confirmada, `Using` não pode retirar hits dela.
- **M-020 — Tentativa sem dano:** runa usada sem componente compatível deve ser registrada como tentativa sem dano.
- **M-021 — Runas ignoradas:** nomes contendo `wall`, `bomb` ou `field` não participam da classificação nem das métricas. A exclusão alcança também o **dano** do campo que a runa deixa no chão — ver M-038.
- **M-038 — Dano de field/DoT não é hit principal:** o dano causado por um campo deixado no chão por runa `wall`/`bomb`/`field` (M-021) — seja o tick da condição sobre a criatura, seja o dano por passo quando ela anda sobre o campo — é proc anexo, da mesma família de `damage reflection`, `wound charm` e `overpower charm` (C-008, D-027). Ele **não** é hit principal elegível: não incrementa `N_leech`, não consome cast, não vira componente e não entra nas métricas de rotação; permanece observável para diagnóstico. O Server Log não o distingue textualmente de um hit real (`A moonsilver sentinel loses 18 hitpoints due to your attack.`, sem sufixo), então a identificação é por **nível de field da sessão**, com quatro condições cumulativas e nenhum limiar absoluto de dano:
  1. **Gate por M-021** — a sessão contém ao menos uma execução de runa `wall|bomb|field`. Sem o gate, nenhum hit é marcado, em nenhuma sessão.
  2. **Candidato** — hit ofensivo do dono do log, **não crítico**, com life leech **e** mana leech zerados. Campo não dá leech; hit real dá, salvo vida/mana cheias.
  3. **Série** — o valor **exato** de dano se repete em ao menos **3** candidatos da sessão (mesmo piso de evidência de H-003 e M-036).
  4. **Nível** — o valor é distintamente **abaixo** da referência de dano real da sessão, sendo a referência a **mediana do dano dos hits com leech observado**. A referência precisa ser calculada só sobre hits com leech: numa sessão dominada por campo (41 % dos hits em `drome`) a mediana de todos os hits é o próprio campo e o teste se anula.
  
  A marcação final é por **pertencimento ao conjunto de níveis**, não por série: uma ocorrência avulsa de um nível já provado por outra criatura também é campo (`ek boss` `19:42:14`, `Maior Domus 15`, único). Sessão sem leech observável não tem referência e o detector **abstém-se** (D-006). As condições 2 e 3 sozinhas não bastam: dano determinístico de área repete o valor exato por construção e, sem a condição 4, blocos reais são marcados por engano (`serverlog8` `539` contra mediana `828`; `mazzerinbarrage` `1798` contra `891`). Variantes do mesmo campo — `Expose Weakness` (+8 % de pierce) e `utevo grav san` (+12 %) — produzem **outros valores exatos** e formam suas próprias séries; o detector não reverte multiplicador nenhum, porque o tier de grav san é inferido a partir dos mesmos hits e reverter fecharia um laço. Casos-prova: `ek boss` (5 execuções de `fire bomb`, 47 hits, níveis `{7,8,9,15,18,19}` contra referência `680`) e a hunt `Tue Jun 09 09:30:47 2026` (`drome`/`bakra` S4/`jaded`, 21 execuções, 4.442 hits, níveis `{9,19}` fora de janela e `{10,21}` dentro — todas as 79 ocorrências de `10` e as 105 de `21` caem dentro de janela de `utevo grav san` do dono do log, nenhuma fora).
  - **M-038a — Leech maior que o próprio dano não é evidência de hit real:** leech é fração do dano causado; nenhuma taxa produz mais leech do que o dano do próprio hit. Logo, um hit cujo dano pertence a um **nível de field já provado** da sessão e cuja soma `lifeLeech + manaLeech` **excede** o próprio dano continua sendo campo, mesmo tendo leech associado — esse leech pertence a outro fato do log, não ao hit. O caso concreto é o restauro de poção que o servidor emite **depois** do tick, situação que D-027 não cobre porque só barra `You gained mana` **precedida** por uso de poção: na hunt `Tue Jun 09 09:30:47 2026`, `Using one of 1148 ultimate spirit potions...` → `A murmillion loses 19 hitpoints due to your attack.` → `You gained 152 mana.` Os 215 hits só-mana desse resíduo têm mana/dano de mediana `11,05` e máximo `27,1`, contra `0,054` dos hits reais da mesma sessão. A relaxação vale **só na pertinência** ao conjunto de níveis, **nunca na detecção do nível**: a condição 2 acima (candidato sem leech nenhum) continua sendo a única fonte dos níveis, o que impede o critério de inventar nível novo — ele só reconhece ocorrência de nível já provado por candidatos limpos (4.386 deles na hunt). Hit **crítico** nunca entra por aqui, porque campo não crita. **Limite conhecido:** `leech > dano` é também a assinatura de overkill (dano truncado com leech do dano real) — `bastion 15:21:16`, hit `340 OK` com `life 431`, é o caso-prova citado por D-012b. É por isso que o critério é duplamente gated, pelo nível de field já provado e pelo gate de runa de M-021: medido sobre todo o corpus, nenhum hit fora desta hunt está num nível de field provado com leech maior que o próprio dano. M-038a **não** cria contradição de leech nem hit virtual (D-012b, T-003); apenas recusa o leech como prova de hit real. **Resíduo declarado:** `09:21:08` (`murmillion 9` com `mana 3`) não é alcançado — `3` não excede `9` — e o turno permanece sem classificação.
  - **M-038b — Fogo no chão sem uso de runa no log (31/Dez/2026, change `close-same-mob-mismatch-turns`, decisão do usuário):**
    a condição 1 de M-038 pede uma runa de campo no log. Quando o log não grava **nenhum** uso de runa, é campo o
    golpe sem crítico e sem leech, com até `10%` da mediana dos golpes com leech, quando outro golpe do mesmo
    segundo, ou dos dois segundos vizinhos, dá leech. Precisa de 3 na sessão. Casos-prova, `zunino turnos errados`
    S0: `07:38:31` → `A0 + Energy Wave 6` e `07:38:52` → `A1 + Hell's Core 10`.
  - **M-038c — Fogo do fire elemental (01/Jan/2027, change `recognize-summoned-fire-and-kills-without-xp`, fato do
    usuário):** o summon `utevo res "fire elemental"` deixa fogo no chão, e o dano sai no nome do dono. A fala do dono
    do log faz o papel da runa de campo da condição 1 de M-038, com ou sem uso de outra runa no log. Depois dela, é
    campo o golpe sem crítico, sem vida nem mana, com até `10%` da mediana dos golpes com leech (os números de
    M-038b). Precisa de 3 na sessão. Não há prazo: nas 9 sessões com a fala do dono, um prazo de 300 s marca os
    mesmos golpes. Fala de outro jogador não conta. Caso-prova, `55b17cc6` (31/Dez/2026), com 28 Sudden Death: 36
    golpes de `9` a `23`, de 2 a 80 s depois da fala, que fecham em fogo de base 20 e 10; `05:12:52` →
    `Eternal Winter 14` e `05:13:01` → `Terra Wave 5`. `05:54:01`, `19` com 87 de vida, é golpe real.
- **M-022 — Runa desconhecida:** runa sem perfil fica como `unknown_rune_topology` e não classifica dano.

| Runa | Topologia | Elemento |
|---|---|---|
| Sudden Death | single-target | death |
| Icicle | single-target | ice |
| Holy Missile | single-target | holy |
| Stone Shower | área | earth |
| Thunderstorm | área | energy |
| Great Fireball | área | fire |
| Avalanche | área | ice |
| Explosion | área | physical |

### Divine Grenade

- **M-023 — Janela de explosão:** a granada explode entre cast+2 e cast+4.
- **M-024 — Um impacto:** uma granada possui exatamente um **evento mecânico de impacto**. O evento pode ser observado em um timestamp ou em exatamente dois timestamps cronologicamente consecutivos quando o bloco combinado permanece dentro da janela M-023 e passa cumulativamente por contiguidade, homogeneidade determinística, crit-state, distinção do spell adjacente por M-031 e **cardinalidade de leech utilizável**. Para a forma excepcional de dois timestamps, ausência de setup/canal de leech utilizável é ausência de prova do rollover, não aprovação por falta de contradição; o turno pode continuar `unresolved` se nenhuma outra partição fechar. O caso de um timestamp permanece a forma-base: entre hipóteses cumulativamente válidas, a permissão de rollover não pode apagar uma fronteira spell→granada já sustentada por casts concretos e timestamps distintos apenas para reduzir a quantidade de componentes; a hipótese sem rollover prevalece antes dos desempates fracos de alinhamento e redundância. Mais de dois timestamps, uma lacuna temporal ou quebra de contiguidade são contradição e não provam o impacto. Caso-prova adicional do alcance geral da regra: `thunder arrow 18:55:49` (sessão `21/Jul/2026`) resolve `A7 + Divine Caldera 15 + Divine Grenade 13`, com o evento de granada observado em `:50/:51` e comprovado cumulativamente por leech. Contraguarda: `bakra 09:21:00` (sessão `09/Jun/2026`) permanece `unresolved`; sem setup de leech utilizável e com cast concreto de Divine Caldera em `:59`, o log não prova que os dois hits de `:00` e os dois de `:01` sejam uma única granada.
- **M-025 — Uma atribuição:** o mesmo cast não pode explicar hits em dois componentes ou turnos consolidados. Em particular, **cross-turno**: a janela de explosão `[cast+2, cast+4]` pode cruzar a fronteira provisória entre dois turnos (turnos de 2s); quando exatamente um prefixo contíguo do turno seguinte faz o bloco combinado satisfazer M-024 e a remoção desse mesmo prefixo faz o turno seguinte resolver sem reutilizar o cast, o prefixo pertence ao evento do turno originário. Fora dessa prova cumulativa, um cast cuja explosão já foi consolidada num turno **não** pode semear um componente de granada noutro turno da mesma janela. Todos os hits permanecem preservados por T-003/T-004. Caso-prova: `barrage` cast `exevo tempo mas san` `19:00:05` explode inteiro em `19:00:07` (6 hits, um timestamp de impacto); `19:00:09` (`c+4`) é `A4 S5` (Ethereal Barrage), sem granada fantasma de 1 hit e sem hit virtual por charm.
- **M-026 — Boss:** contra boss único, uma granada produz no máximo um hit.
- **M-027 — Cast sem dano:** uma granada lançada pode não causar dano; isso não autoriza inventar hits.
- **M-028 — Chat prioritário:** marcas heurísticas só são válidas quando compatíveis com um cast real.
- **M-029 — Turno do cast:** um turno all-arrow no instante do cast pode ser AA válido; a explosão pertence ao impacto posterior.
- **M-030 — Bloco contíguo:** granada não pode ser um hit isolado inventado no meio de um bloco coerente de AA.
  - **Granada de 1 hit fora do AA, só como último recurso:** fora de turno de boss, um bloco de granada de 1 hit num turno com outros componentes é recusado enquanto qualquer outra partição do turno validar. Só quando nenhuma passada (guiada, exaustiva e a de último recurso da ordem `AA → granada → spell`, T-005) produz partição válida, o turno é tentado de novo, nas ordens comuns, aceitando a granada de 1 hit cujo vizinho imediato não é um bloco de AA. Colada no AA, ela continua recusada em todas as passadas. Essa última tentativa não acrescenta rejeições ao diagnóstico. Liberar a granada de 1 hit em todas as passadas muda turnos que já resolvem: o hit único abre cortes novos, e o desempate por encaixe de leech escolhe entre eles. Casos-prova: `jaded` S8 `21:04:38` (sessão `10/Jun/2026`) resolve `AA 7 + Divine Caldera 9 + Divine Grenade 1` (originais holy 705 da Caldera e 801 da granada); `darklight server log rp.txt` `09:19:56` (sessão `04/Jun/2026`) resolve `AA 1 + Divine Caldera 1 + Divine Grenade 1`, com a granada de `09:19:54` no crítico de 1341 às `:57` (original holy 903 contra 635 da Caldera), e `09:19:58` fica `AA 1`, porque o cast já explodiu (M-025). Guardas que já resolvem sem granada de 1 hit e não mudam: `bakra` `09:20:59` (`AA 1 + Divine Caldera 3 + Divine Grenade 2`) e `09:23:41` (`AA 1 + Divine Caldera 7 + Divine Grenade 3`), sessão `09/Jun/2026`, resultado de hoje numa sessão sem leech modelado e não prova do log; `bakradrone` `09:20:37` (sessão `13/Jun/2026`, `Great Fireball 4`).
- **M-031 — Granada distinta do spell (mesmo original = mesmo componente):** um bloco de granada só é válido se seu **dano original holy** for **distinto** do bloco de spell adjacente do mesmo turno. Hits que compartilham o dano original do spell **pertencem ao spell**, mesmo que caiam em outro timestamp — uma spell de área pode atravessar segundos (`t-1`/`t`/`t+1`). O classificador **não** pode fatiar uma spell que atravessa timestamp em `spell + granada` só porque há um cast de granada na janela; a granada só reivindica hits no **nível de original da granada**, distinto do spell. Caso-prova: `mk 05:42:01` — o "bloco de granada" (O_holy 1390) tem o mesmo original da Divine Caldera (O_holy 1390) e é o mesmo Caldera atravessando `:01→:02`; a granada real está em `05:42:03` (O_holy ≈ 861). Rotular os hits de 1390 como granada cria 2 timestamps de impacto no cast (viola M-024).
  - **Override 1 — cast+timestamp distintos:** o veto é liberado quando `spell.action.ts !== grenade.action.ts` (dois casts concretos e diferentes, já resolvidos por `chooseActionForComponent`) **e** nenhum hit do bloco `spell` compartilha `ts` com nenhum hit do bloco `grenade`. Sem travessia de segundo entre os blocos, não há o que M-031 foi desenhado para proteger — a sobreposição no original revertido (dentro da tolerância `±2` de `intersectSets`, calibrada para ruído de arredondamento entre mobs/mitigação, não para distinguir duas ações de potência parecida) deixa de ser motivo de rejeição. Caso-prova: `barrage 19:02:09` (sessão `16/Jun/2026`) — Divine Caldera (cast `exevo mas san` `19:02:09`, 11 hits, todos em `:09`) e Divine Grenade (cast `exevo tempo mas san` `19:02:07`, janela `[19:02:09,19:02:11]`, 9 hits, todos em `:10`) têm originais holy [771,772] e [772,773] (overlap só em 772, dentro da tolerância), mas os casts e os timestamps dos hits são inteiramente distintos entre os dois blocos → M-031 não veta, turno resolve como `AA 7 / Divine Caldera 11 / Divine Grenade 9`.
  - **Override 2 — dano final por mob+estado, só quando o Override 1 não se aplica (blocos compartilham `ts`):** agrupar hits não-overkill de cada bloco pela mesma chave de `same_mob_state_exact_original_mismatch` (`normalizeName(mob) + EW + prey + amplification + tipo + crit + Low Blow + Onslaught`). Sem nenhuma chave presente nos dois blocos, não há dado para comparar e o veto permanece (fail-safe). Com pelo menos uma chave compartilhada, o veto só é liberado se **todas** as chaves compartilhadas tiverem dano final diferente entre `spell` e `grenade` — uma única coincidência exata é evidência de que é o mesmo evento (o mesmo princípio que protege `mk 05:42:01`) e mantém o veto, mesmo que outras chaves divirjam. **Sem caso-prova isolado no corpus atual** — nos turnos "mesmo segundo" ainda não resolvidos por esta via (`darklight e vemiath 22:22:18`; `jaded 20:05:17`, `20:58:56`, `20:59:54`) M-031 nunca é a única violação (concorre com `physical_intersection_empty`, `elemental_cluster_span_too_wide` ou `leech_cardinality_failed`), então este override é defensivo/estrutural, não uma correção comprovada para esses 4 turnos hoje. `jaded 21:01:52` deixou de integrar essa lista porque M-024 agora reconhece cumulativamente o bloco de granada em `:52/:53`; ele não depende deste override isoladamente.
  - **Granada antes de spell do mesmo elemento:** na ordem `AA → granada → spell` (T-005, último recurso), a partição é recusada quando a spell tem o elemento da granada (`grenade_before_spell_same_element_undecidable`). Com dois blocos holy no mesmo segundo, a ordem sozinha não distingue qual bloco é a spell e qual é a granada, e trocaria os rótulos. Contraguarda: `jaded` S8 `21:04:38` (sessão `10/Jun/2026`) não resolve nessa ordem. Os originais holy da sessão separam Divine Caldera (357–739) de Divine Grenade (787–1004), então o bloco de 9 hits (705) é Caldera e o hit isolado (801) é granada. Nessa ordem o turno sairia com os rótulos trocados (granada 9 + Caldera 1). Ele resolve na ordem `AA → spell → granada`, como `AA 7 + Divine Caldera 9 + Divine Grenade 1`, pela granada de 1 hit como último recurso (M-030).

### Cardinalidade por vocação e por turno

- **M-031 — Topologia do AA por vocação:** knight, druid, sorcerer e monk possuem auto ataque exclusivamente single-target. Royal Paladin (RP) é a única vocação cujo auto ataque pode ser de área ou single-target.
- **M-032 — Cardinalidade de AA por turno:** para knight, druid, sorcerer e monk, um turno válido deve conter zero ou um hit classificado como AA. Dois ou mais hits classificados como AA no mesmo turno são inválidos para essas vocações. Para RP, permanece válida uma única instância de AA por ciclo, que pode produzir um hit quando single-target ou vários hits quando for de área.
- **M-033 — Runa single-target por turno:** Sudden Death e qualquer outra runa single-target podem receber no máximo um hit classificado por turno, de modo equivalente às spells single-stage das vocações. Um turno com dois ou mais hits atribuídos a runa single-target é uma classificação inválida, ainda que existam múltiplas linhas `Using`.

## 3. Dano e sinais auxiliares

### Glossário de leech

- **Hit principal elegível:** linha ofensiva real do jogador que pode pertencer a AA, spell, runa ou granada. Não inclui `damage reflection`, `wound charm`, `overpower charm`, **dano de field/DoT (M-038)** ou outros procs anexos.
- **Dodge de Hazard:** linha `dodged your attack. (Hazard)` é tentativa ofensiva observada do jogador e conta como hit principal elegível de dano `0` para cardinalidade/`N_leech`; ela não possui leech, não prova dano original e não inventa dano virtual. **Também não tem estado de crítico** (emenda de 23/Nov/2026, change `fix-mage-false-aa`): o dodge não entra na comparação de crit-state entre o primeiro hit e o resto do turno, que confirma AA posicional. Um sufixo feito só de dodge não forma fronteira. Casos-prova: `kim` S0 `16:26:05`, `exevo gran vis lux` em `:05` com `nighthunter 2856` crítico e dodge do `sulphur spouter`, fica `A0 + Great Energy Beam 2` (antes, o crítico virava AA); `picture` `20:49:27` (knight), `exori min` com dodge do `sabretooth` e `gore horn` `2281`/`2240` críticos, fica `A0 + Front Sweep 3` (antes, o dodge virava AA).
- **N_leech:** quantidade de hits principais elegíveis produzidos pelo mesmo componente. `N_leech` **não** significa quantidade de mobs distintos, quantidade de nomes únicos de mob, quantidade de criaturas diferentes, nem quantidade de alvos únicos.
- **Mesmo mob repetido:** se um componente produz duas ou mais linhas de dano no mesmo mob, cada linha principal incrementa `N_leech`. Exemplo: dois hits principais no mesmo `night harpy` dentro do mesmo componente significam `N_leech = 2`.
- **Mob alvo:** é contexto do hit e pode afetar resistência/modificadores e bônus de minor charm, mas não reduz `N_leech`. O nome do mob não deve ser usado para transformar `N_leech` em contagem de mobs distintos.

- **D-001 — Dano efetivo:** dano bruto exibido no Server Log.
- **D-002 — Dano original:** conjunto de valores que poderia gerar o dano observado após resistências, armadura, mitigação, crit, prey e demais modificadores.
- **D-003 — Elemental:** representar dano elemental determinístico por um conjunto discreto de originais possíveis.
- **D-004 — Físico:** representar dano físico por intervalo de originais possíveis devido ao roll de armadura.
- **D-005 — Comparabilidade:** dois hits só são incompatíveis quando ambos possuem evidência calculável para o mesmo tipo de dano.
- **D-006 — Evidência ausente:** mob sem modificadores conhecidos gera evidência desconhecida, não contradição.
- **D-007 — Crit-state:** hits críticos e não críticos não pertencem ao mesmo bloco determinístico quando a normalização não explicar a diferença. O crit-state de bloco é o estado crítico observado da ação/componente; efeitos de charm que disparam **por mob/hit** não transformam sozinhos o restante do componente em contradição. Um Low Blow em um mob não torna hits não-Low-Blow de outros mobs incompatíveis por `mixed_crit_state` apenas por não terem o charm.
- **D-008 — Low Blow:** Low Blow é fonte de crítico **por mob/hit**: a linha afetada deve permanecer marcada como crítica e como Low Blow, mas Low Blow adiciona chance de crítico, não um multiplicador próprio de dano. Portanto ele deve ser separado de crítico normal nas chaves de estado determinístico e na apresentação, sem ser tratado como crit-state global do componente.
- **D-008a — Savage Blow:** Savage Blow é diferente de Low Blow. Ele aparece em linha de `critical attack` e representa aumento de dano crítico **por mob/hit**; deve permanecer marcado como `savageBlow`, nunca como `lowBlow`. Enquanto não houver normalização canônica do bônus de Savage Blow, hits com e sem Savage Blow pertencem a estados determinísticos distintos para comparações same-mob/same-estado e buckets de inferência de crítico. A normalização existe desde 07/Nov/2026 nas sessões em que o nível do charm é conhecido (D-008b). **Emenda de 04/Dez/2026** (change `savage-blow-unknown-level-union`): sem nível conhecido, o hit crítico com Savage Blow não é revertido com o `k` puro do componente: a reversão física devolve o casco dos intervalos e a elemental a união dos originais candidatos dos três níveis de D-008b. É uma normalização mais fraca, mas canônica, e o hit volta a comparar com crítico comum de outro mob no mesmo cast (S-004). Savage × Savage do mesmo mob continua comparável, porque a união é a mesma nos dois. Caso-prova: ranking `f46aaadb` (`rp weeper`, 02/Dez/2026) `08:35:51` — `weeper 1070` (Savage) e `lost berserker 602` (sem Savage) do mesmo `exori dir moe`; com o `k` puro, os 19 turnos desse padrão caíam e a sessão nunca votava o nível.
- **D-008b — Bônus do Savage Blow no crítico (07/Nov/2026, fato do usuário, ticket #30):** Savage Blow soma ao multiplicador crítico do componente o valor do nível do charm: nível 1 `+0,20`, nível 2 `+0,40`, nível 3 `+0,44`. A soma é como a de Transcendence (D-010j): `C = CEIL(E × (k + Transcendence + Savage))`.

  O nível é medido por sessão, na varredura final de `k` (D-010j), com a divisão de turnos da passada anterior. Votam os estágios de bloco crítico elemental, com as mesmas exclusões do voto de `k`, que têm hit crítico com Savage Blow e hit crítico sem ele. O hit sem Savage fixa o sorteio do cast, que é o mesmo para todos os mobs (S-004). Cada nível é testado sem folga, com o `k` do componente, e vence o que fecha mais estágios. Empate ou nenhum estágio que feche deixa o nível desconhecido (D-006). Sem nível conhecido vale D-008a: Savage Blow é estado separado, normalizado pela união dos três níveis (emenda de 04/Dez/2026). O nível não é herdado de outra sessão (C-006). Caso-prova do voto destravado pela união: `rp weeper` S0 mede `+0,40`.

  Prova: `italian` S0, sorcerer `Very Pog`, Death Echo, `cyclursus` com Savage contra `roaming dread` e `crypt mage` sem Savage, no mesmo golpe. `18:51:07`, `k = 2,085`, `O = 767`: `cyclursus` `E 874 → C 2172 → A 2060` com `k + 0,40`, e `roaming dread` `E 920 → 1919 → 1834` com `k`. `18:52:28`, `k = 2,235` (Transcendence): `O = 786`, `cyclursus` `896 → 2361 → 2240`. `18:49:05`, `O = 780`: `cyclursus` `889 → 2210 → 2096`. Na grade de `0` a `1` em passos de `0,005` (201 valores), só `+0,40` fecha cada golpe; multiplicar o `k` em vez de somar não fecha nenhum; com `k` deslocado em `±0,005`, `±0,01` ou `±0,02`, só 1 de 36 blocos fecha. Na sessão, medido fora do motor com omega e Transcendence livres, 13 de 13 estágios que discriminam fecham com `+0,40`, nenhum com `+0,20` ou `+0,44`: nível 2. No motor, com os rótulos de omega da passada anterior, votam 9 estágios, os 9 em `+0,40`. Nenhuma outra sessão do corpus tem estágio que vote. Medido contra o motor de `3c3fa69`, com o bloco crítico sem folga (D-010j) e a folga de omega em 0 (S-004c): 0 perdidos, 0 ganhos, 1 trocado só de omega (`italian` 18:54:56); o mesmo resultado de `+0,40` fixo em todas as sessões.
- **D-009 — Onslaught:** manter Onslaught separado de crítico real.
- **D-009a — Reversão de Onslaught:** Onslaught adiciona `+60%` fixo ao dano, ADITIVO com o multiplicador de crítico (não multiplicativo, mesmo modelo do bônus de Transcendence). Ao reconstruir originais físicos ou elementais (D-010a a D-010c) de qualquer hit marcado com Onslaught, em qualquer componente (AA, spell, runa, granada) e qualquer vocação, o classificador deve desfazer esse bônus no mesmo passo em que desfaz o crítico: hit com Onslaught e sem crítico real usa fator `1,6`; hit com Onslaught e crítico real usa `multiplicadorDeCrítico + 0,6`. Omitir essa reversão infla o dano em até 60% antes da comparação de originais, o que pode esvaziar interseções físicas (S-004/S-007) que seriam válidas e vetar partições corretas indicadas pela fronteira de crit-state (D-007/S-008).
- **D-010 — Modificadores:** reverter Expose Weakness, prey e demais modificadores antes de comparar originais.

- **D-010a — Pipeline discreto de dano elemental:** para reconstruir originais elementais a partir do dano observado, o classificador deve usar a ordem discreta abaixo. É proibido reconstruir original elemental por divisão simples, porque `ROUND`, `FLOOR`, mitigation, prey e demais multiplicadores podem alterar o conjunto de originais possíveis em 1 ou mais pontos. Hits marcados com `perfect shot` exigem, além desta cadeia, a reversão de **D-010f**.

  **O passo da resistência da criatura é `ROUND`** (emenda de 08/Out/2026, change `round-creature-resistance-step`, decisão do usuário). Fato de domínio trazido pelo Tom: na resistência elemental do alvo, o jogo arredonda com "floor for players, round for creatures"; dano do jogador em criatura passa por `E = ROUND(O × m)`. O produto `O × m` é uma conta em ponto flutuante de 64 bits (double), e o empate de meio segue o resultado dela, não o `.5` exato (ver "Empate de meio", abaixo). Medição que sustenta a troca (`reports/round-creature-resistance-2026-10-08.md`, corpus inteiro): o fechamento exato cross-mob (S-004) dos blocos elementais resolvidos sobe de 52% para 81% dos blocos, e o uso da tolerância intermediária nesses hits cai 69%.

  **Empate de meio (21/Dez/2026, change `fix-creature-resistance-tie-rounding`, decisão do usuário; substitui a premissa ".5 sempre para cima").** Quando `O × m` cai no meio exato na conta de papel, o double pode ficar um fio abaixo ou acima dele, e o `ROUND` segue esse fio. Por isso importa como `m` é montado:

```text
m = (base% + ganho da criatura%) / 100 + ganho do perk% / 100      (em double, nesta ordem)
E = Math.round(O × m)
```

  Os ganhos são os pontos de `m` que saem de D-010c, já com o preenchimento até o neutro e a metade acima dele; a divisão entre criatura e perk também está em D-010c. Exemplos: `crypt mage` 109% com Expose Weakness (+4) e death pierce da arma (+2), `1710 × (113/100 + 2/100) = 1966,4999999999998`, vira `1966` e o log mostra 1870; `cyclursus` 112% com a mesma arma (+2), `1725 × (112/100 + 2/100) = 1966,5000000000002`, vira `1967` e o log mostra 1866.

  **Prova:** 8 danos de charm medidos em jogo, com original conhecido (`5%` da vida) e empate de meio: `sparkion` Zap 13, `ancient scarab` Freeze 52, `demon outcast` Curse 234, `hellspawn` Divine Wrath 119 e 127 (com Ballistic Mastery), `mean lost soul` Wound 108 e 118 (com Ballistic Mastery) e `hellspawn` Freeze com Expose Weakness 194. Os 8 fecham com esta forma; ".5 para cima" erra 3 deles e `1 + bônus/100` erra outros 3. **Premissa registrada:** a parcela do perk somada à parte se apoia em um hit só, o `cyclursus` 1866; os 8 charms não separam essa forma de `(base + criatura + perk)/100`.

  **Contraprova da premissa (22/Dez/2026, change `omega-without-charm-and-pierce-tie`).** O `omega bulwark` 3305 de `abzythomas` S2 `15:27:02` (death 112%, mitigação 3,73, conferidos na Cyclopedia pelo usuário) só fecha com a outra forma: `2925 × 114/100 = 3334,5` vira `3334`, e a parcela à parte daria `3335`. Os dois hits têm os mesmos 112% + 2%, e nenhuma forma única conhecida fecha o 1866 e o 3305. A reversão continua usando só a parcela à parte.

  **Todo detector de pierce de perk aceita os dois lados do empate** (22/Dez/2026, decisão do usuário). Ao testar um tier, o hit é aceito quando fecha com `m` em pelo menos uma das duas formas em double, `criatura/100 + perk/100` ou `(criatura + perk)/100`. As duas só diferem em empate de meio, então um hit que não é empate continua contradizendo o tier, com os mesmos pisos. Vale para M-040, M-040a, M-040b, C-012 (e C-012b) e C-012a, e detector de pierce novo usa a mesma função. Fora dos detectores a tolerância não existe: o `cyclursus` 1866 reverte só em `1725`, e um resultado calculado sob a tolerância não pode ser reaproveitado pela classificação.

  O omega (M-039) e o alpha (M-045) não entram nesta emenda: `ROUND(O × 1,06)` continua com o `.5` para cima, em inteiros.

```text
F = dano final exibido no Server Log
O = dano original antes da resistência elemental
m = elementModEfetivo, já incorporando pierce, Expose Weakness e demais alterações de resistência conhecidas
M = mitigationMultiplier = 1 - mitigation / 100
P = fila de bônus finais conhecidos (D-010i); se ausente, P = 1

O' = ROUND(O × 1,06) no hit com omega (M-039); sem omega, O' = O
E = ROUND(O' × m)       (em double; empate de meio como descrito acima)
C = CEIL(E × k) no hit crítico (D-010j); sem crítico, C = E
A = FLOOR(C × M)
F = A depois da fila P, com FLOOR em cada passo (D-010i)
```

A inversão deve ser feita por intervalos discretos:

```text
invFloor(y, q) = [CEIL(y / q), CEIL((y + 1) / q) - 1]
invCeil(y, q)  = [FLOOR((y - 1) / q) + 1, FLOOR(y / q)]
invRound(y, q) = todos os O inteiros com Math.round(O × q) = y, com q em double
invRoundMeioParaCima(y, q) = [CEIL((100y - 50) / q100), FLOOR((100y + 49) / q100)],  q100 = ROUND(q × 100)
```

Para dano elemental puro:

```text
A_candidates = inversão da fila P sobre F (D-010i)
E_candidates = união de invFloor(A, M) para cada A em A_candidates
O_candidates = união de invRound(E, m) para cada E em E_candidates
                (no hit com omega, cada O' resultante vira invRoundMeioParaCima(O', 1,06))
```

No hit crítico, cada `C` de `invFloor(A, M)` passa por `invCeil(C, k)` antes de `invRound` (D-010j).

**Janela de mitigação (04/Nov/2026, decisão do usuário):** a tabela dá a mitigação com 2 casas, e o valor real pode estar a ±0,005 ponto dele. Em todo hit com mitigação maior que 0, elemental ou físico, a inversão de `A` vai de `CEIL(A / (1 − (mit − 0,005)/100))` a `CEIL((A + 1) / (1 − (mit + 0,005)/100)) − 1`, com `mit` em pontos percentuais, no lugar de `invFloor(A, M)`. Sem mitigação, vale `invFloor`. No eixo físico, `A` é o valor depois de desfeitos os bônus finais, e a janela vale antes da armadura (08/Nov/2026, decisão do usuário: a janela vale para todos os hits). Medido sobre o motor com C-012b: 0 perdidos, 0 ganhos, 1 trocado só de omega (`15 sept` S1 03:33:10).

O resultado elemental é um conjunto discreto de originais possíveis. Se `m`, `M` ou `P` forem desconhecidos, a evidência de original desse eixo é desconhecida, não contradição (D-006).

- **D-010b — Pipeline discreto de dano físico:** para reconstruir originais físicos a partir do dano observado, o classificador deve gerar intervalo de originais possíveis, porque o armor roll varia. A média física usada por calculadoras de DPT não deve ser usada para reverter um hit individual do Server Log. Hits marcados com `perfect shot` exigem, além desta cadeia, a reversão de **D-010f**.

```text
F = dano final exibido no Server Log
O = dano original físico antes de physicalMod
m = physicalModEfetivo, já incorporando physical pierce, Expose Weakness e demais alterações físicas conhecidas
M = mitigationMultiplier = 1 - mitigation / 100
P = fila de bônus finais conhecidos (D-010i); se ausente, P = 1

armorEff = ROUND(armor × (1 - armorPenetration))
armorLow = MAX(FLOOR(armorEff / 2), 0)
armorHigh = MAX(FLOOR(armorEff / 2) × 2 - 1, 0)

O' = ROUND(O × 1,06) no hit com omega (M-039); sem omega, O' = O
E = ROUND(O' × m)       (em double, empate de meio como em D-010a)
R = armorRoll, com R ∈ [armorLow, armorHigh]
A = MAX(E - R, 0)
B = FLOOR(A × M)
F = B depois da fila P, com FLOOR em cada passo (D-010i)
```

Para hits positivos em que `A > 0`, a inversão física deve usar:

```text
B_candidates = inversão da fila P sobre F (D-010i)
A_candidates = união de invFloor(B, M) para cada B em B_candidates

A_min = menor valor em A_candidates
A_max = maior valor em A_candidates

E_min = A_min + armorLow
E_max = A_max + armorHigh

O_min = menor O com Math.round(O × m) >= E_min
O_max = maior O com Math.round(O × m) <= E_max
```

No hit com omega, `[O_min, O_max]` acima é o intervalo de `O'`, e o original é a inversão de
`ROUND(O × 1,06)` sobre ele, com o `.5` para cima (`invRoundMeioParaCima`, D-010a).

O resultado físico é o intervalo `[O_min, O_max]`. Para hits zerados ou quase zerados, o caso `A = 0` deve ser tratado separadamente, porque a armadura pode absorver todo o dano físico antes da mitigação.

- **D-010c — Modificador efetivo por pierce/Expose Weakness:** pierce e Expose Weakness não devem ser aplicados como bônus final direto de dano. Eles alteram o modificador efetivo `m` usado em `ROUND(O × m)`. Quando o modificador base do mob e o pierce forem conhecidos, usar:

```text
effectiveMod(baseMod, pierce):
    se baseMod <= 0:
        return baseMod

    toNeutral = MAX(0, 1 - baseMod)
    first = MIN(toNeutral, pierce)
    remaining = pierce - first
    second = CEIL(ROUND(remaining × 100) / 2) / 100

    return MIN(baseMod + first + second, baseMod × 2)
```

Expose Weakness adiciona `0,08` de pierce a todos os elementos e ao físico antes de calcular `effectiveMod`.

**Parcela da criatura e parcela do perk (21/Dez/2026, D-010a).** O valor de `m` é o acima; o que muda é a ordem da soma em double. `ganho da criatura = effectiveMod(baseMod, pierce sem os perks) − baseMod` e `ganho do perk = effectiveMod(baseMod, pierce total) − effectiveMod(baseMod, pierce sem os perks)`. São da criatura: a resistência base, Expose Weakness e `active elemental amplification` (esta por premissa, sem teste). São de perk: o pierce da arma (M-040, M-040a, M-040b) e Ballistic Mastery (C-006; este também por premissa, porque os charms dão o mesmo valor nas duas formas).

`active elemental amplification`, quando aparece no sufixo de uma linha de dano do Server Log, é um fato observado daquele hit e adiciona `0,16` de pierce antes de calcular `effectiveMod`. Esse bônus se aplica tanto aos eixos elementais quanto ao eixo físico, e não é multiplicador final de dano. Ele deve ser somado às demais fontes conhecidas de pierce do hit, como Expose Weakness e BM (Ballistic Mastery), antes da inversão discreta de D-010a ou D-010b. A presença desse sufixo não prova BM; quando ambos forem possíveis, o classificador deve comparar a hipótese com `active elemental amplification` isolado contra `active elemental amplification + BM` usando a coerência global de originais.

- **D-010c-nota — Limitação conhecida e aceita: `active elemental amplification` bugada no jogo (pierce 0%).** Observação do domínio (usuário, 13/Jul/2026): a mecânica `active elemental amplification` está **bugada no cliente do jogo e concede 0% de pierce**, não os `0,16` que a spec acima modela. A spec permanece **inalterada** de propósito: `0,16` é o comportamento pretendido da mecânica, e modelar o valor bugado (`0`) acoplaria o classificador a um bug transitório do jogo — exigiria, quando o bug for corrigido, uma troca por data no estilo pré/pós-cutoff do bestiário, que o usuário **decidiu explicitamente não introduzir**. A discrepância é invisível em mobs neutros/vulneráveis (`holyDmgMod ≥ 1`, que deslocam juntos e permanecem auto-consistentes) e só quebra a reconstrução quando um mob **resistente** (`holyDmgMod < 1`, ex.: `darklight striker` = 0,9) com amplification cai num bloco holy: o `+0,16` infla o `effectiveMod` do mob resistente (conversão 1:1 até neutralidade, C-012) e derruba seu original ~30 abaixo do cluster, esvaziando a homogeneidade holy (S-004a). **Turnos afetados, marcados como comportamento conhecido e escolhido não trabalhar** (permanecem `unresolved`, não são regressão nem alvo de correção): `mazzerinbarrage` sessão salva `Thu Jul 09 01:26:16 2026` — turnos `01:25:57` e `01:26:06` (Divine Caldera com `darklight striker` amplificado). Prova de que a causa é a amplification: fixando EW/BM e zerando só o pierce da amplification, os dois blocos ficam homogêneos (`01:26:06` → holy O comum `[829–832]`; `01:25:57` → `[865–868]`), strikers reintegrados; com `0,16` o striker fica isolado ~30 abaixo. Nenhum outro turno do corpus pós-cutoff depende dessa combinação.

- **D-010d — Originais pós-crítico e dano base normalizado:** o classificador deve distinguir dois níveis de comparação. Para segmentar blocos com o mesmo crit-state, comparar o original reconstruído compatível com o estado observado do hit. Para comparar hits de crit-state diferente, remover o multiplicador de crítico, Onslaught, fatal, prey e demais multiplicadores conhecidos antes da interseção; Low Blow usa o mesmo multiplicador de crítico do componente porque é chance de crítico por mob/hit, não dano extra próprio. A normalização não pode apagar a diferença de estado: hits críticos, Low Blow, Savage Blow e Onslaught permanecem marcados separadamente conforme D-007, D-008, D-008a, D-009 e U-011 a U-013. Savage Blow só pode ser comparado com crítico normal depois de normalização canônica do seu bônus: o nível medido da sessão (D-008b) ou, sem ele, a união dos três níveis do charm (D-008a, emenda de 04/Dez/2026). O estado continua marcado separadamente.

- **D-010e — Proibição de média física para hit individual:** funções de dano físico médio esperado, úteis para DPT, não são evidência válida para reverter um hit individual. Em hit observado, o eixo físico deve ser representado por intervalo gerado por `armorRoll ∈ [armorLow, armorHigh]`, nunca por média de armor.

- **D-010f — Reversão de Perfect Shot (vale nos DOIS eixos):** `perfect shot`, no sufixo de uma linha de dano do Server Log, é um fato observado daquele hit e soma um bônus **aditivo de 20** ao dano exibido (`PERFECT_SHOT_BONUS`). O bônus é o **último passo da cadeia discreta**: entra depois do crítico, da mitigation e de toda a fila de bônus finais (D-010i), e nenhum deles o multiplica. Ao reconstruir o original de um hit marcado, o classificador subtrai 20 do dano exibido **antes** de qualquer outra inversão, nos eixos físico (D-010b) e elemental (D-010a). O bônus não é multiplicador e não entra em D-009a. (Emenda de 03/Nov/2026, ticket #29, decisão do usuário; a posição anterior era antes da mitigation.)

  Toda memoização de reversão deve distinguir hits com e sem o bônus. Dois hits de mesmo dano exibido, mesmo mob e mesmo estado de modificadores — um marcado e outro não — têm originais **diferentes** e não podem compartilhar entrada de cache.

  Casos-prova: `drone bounty` 07:01:25 (converter 953 com Bounty ×1,125: nenhum inteiro dá 953, e 933 = ⌊830 × 1,125⌋) e `radiant` 06:56:16 (templar 1026 com classe ×1,03 e grav san ×1,12). `thunder arrow` 18:54:03, 18:56:00 e 18:56:35 provam que o crítico não multiplica o bônus. `thunder arrow` 18:57:18: o hit `oozing corpus 615 (perfect shot, increased damage by Expose Weakness)` reverte como `595`, o mesmo dano e o mesmo original dos dois `oozing corpus 595` do **mesmo mob e mesmo estado**, sem violação de S-004a.

  Limite da prova: só o caso do `drone bounty` independe do grav san. Dentro de janela de grav san, 8 valores distintos pedem esta posição e 1 pede a contrária (`moonsilver` 05:19:16, bloodjaw 1709 crítico), registrado como ataque em que o grav san não pegou. Sem bônus final, nada no corpus separa esta posição da anterior à mitigation. A posição relativa ao Protector é inerte (perfect shot marca AA de distância, Protector é de knight).

- **D-010g — Bounty Talisman: fato, grade e bônus de dano pós-mitigation:** o
  sufixo observado `Bounty Talisman Effect: More Damage Dealt` é um fato
  próprio do hit e NÃO é `active prey bonus`. `isPrey` continua significando
  somente Prey; o Bounty deve possuir flag separado e não pode ativar o
  multiplicador fixo `1,25` de Prey.

  O efeito `Bonus Damage Against Task Creatures` usa nível inteiro `L >= 0` e
  a grade oficial abaixo. O nível 0 já concede `2,5%`; não existe candidato de
  Bounty ativo com bônus zero.

```text
bountyBonus(L) =
    0,025
    + 0,005 × MIN(L, 15)
    + 0,0025 × MAX(L - 15, 0)

L=0  -> 2,5%
L=14 -> 9,5%
L=15 -> 10%
L=16 -> 10,25%
L=25 -> 12,5%
L=26 -> 12,75%
```

  O nível de dano é inferido por sessão antes da classificação local. A
  testemunha primária é o **dano de charm ofensivo**, que é fixo por mob (sem
  sorteio): `hitpoints × 0,05` passa pela cadeia discreta de D-010a com
  `m = effectiveMod(mod do elemento, pierce da linha)` e a mitigation do mob, e
  produz a base pós-mitigation `A`. Sobre `A` incidem, em `FLOOR` sucessivos, os
  multiplicadores pós-mitigation conhecidos da linha: bônus de classe (M-036),
  Bounty e `utevo grav san`. Por isso a testemunha **não exige controle sem
  Bounty no mesmo estado**: Expose Weakness, amplification e grav san entram como
  termos conhecidos da conta, e cada estado observado é mais uma linha da mesma
  equação. Há duas leituras, e as duas precisam concordar quando existirem:

  1. **Base comum no mesmo mob:** para cada `(mob, charm, estado de pierce)`, o
     candidato precisa admitir um `A` inteiro que reproduza exatamente os procs
     **modais** da linha — marcados e sem marca, fora e dentro de janela de grav san
     cujo tier já esteja resolvido. Basta **um** proc sem marca do mesmo mob e
     estado, porque o bônus de classe está dentro de `A` e cancela; o piso de
     `>=3` procs não se aplica a esta leitura.
  2. **Âncora de HP:** o `A` previsto por `hitpoints` precisa estar entre os `A`
     admitidos, aceitando `CEIL` e `FLOOR` no estágio `E` (V15). Como bônus de
     classe e Bounty multiplicam o mesmo proc, esta leitura só vota quando o
     bônus da classe do mob estiver conhecido — inclusive ausência provada — ou
     quando a enumeração conjunta `({0} ∪ grade de M-036) × nível` tiver um único
     par compatível. Fora disso, um mob sempre marcado confunde classe com
     Bounty e a leitura se abstém.

  **Só o valor modal vota** (decisão do usuário em `14/Sep/2026`): dentro de cada
  estado da linha — marcado ou não, em janela de grav san ou não —, vota apenas o
  valor mais repetido; empate no topo deixa o estado sem voto. Valor minoritário
  **abaixo** do modal é truncamento por vida restante; **acima** dele é nível não
  modelado. Os dois ficam fora da conta e aparecem no diagnóstico. O critério é
  por estado e não depende do nível testado — comparar entre estados deixaria um
  nível errado descartar justamente o controle que o refuta. Proc que mata o alvo
  (`killedTarget`) não vota. Caso do nível não modelado: `uhax 3` S1,
  `walking pillar | poison | EW`, 39 procs sem marca em `2161` e 2 em `3891`
  (`×1,80`, `13:45:30` e `13:45:41`, sem `critical` na linha); sem esta cláusula
  os dois derrubavam o nível 26. Prey+Bounty continua excluído dessa prova enquanto sua composição não
  estiver comprovada. Proc em janela de `utevo grav san` com tier ainda não
  resolvido não vota.

  O veredito exige vencedor único e unanimidade entre todas as linhas
  discriminantes. Se não existir testemunha de charm suficiente, o fallback
  pode usar somente componentes determinísticos ou Mana Leech cujo `N_leech`
  já esteja congelado por evidência independente do candidato. Componente do
  fallback só vota quando seus hits **sem marca** já compartilham original sem
  nenhum candidato aplicado; o original desconhecido dos hits marcados não o
  desqualifica. Como a partição foi congelada com o nível desconhecido — quando o
  original dos marcados era evidência ausente —, um hit marcado pode ter caído no
  bloco errado. Por isso, dentro do componente, vota só o **valor modal repetido**
  (≥2 procs idênticos) de cada `(mob, estado)` marcado, e esse critério não depende
  do nível: minoritário **abaixo** do modal é capped-low ou hit de outro componente e
  não vota; minoritário **acima** do modal ou empate no topo deixa o componente sem
  voto; marcado sem repetição não vota. A comparação marcado × controle é entre mobs
  distintos e aceita o resíduo de arredondamento por hit de S-004a
  (`ELEMENTAL_INTERMEDIATE_TOLERANCE`, 1 ponto de original). **Hit crítico não vota**, nem
  como marcado nem como controle (emenda de 08/Out/2026, change `round-creature-resistance-step`,
  decisão do usuário): o multiplicador de crítico é inferido, não exato, e o erro dele passa
  desse resíduo de 1 ponto entre mobs distintos. Caso-prova: `drone ingol` `18:34:05`, Divine
  Caldera crítica, `boar man 1811` ×2 marcado contra `carnivostrich 1762` ×4. Com o crítico
  inferido `1,92`, o marcado reverte a 2 pontos do controle no nível 25 e contradiz; com o
  crítico livre, só o nível 25 reproduz os dois danos. **Controle sozinho na divisa não
  vota** (26/Dez/2026, change `fix-paladin-leech-setup-votes`, decisão do usuário): o golpe sem marca
  corre o mesmo risco de ter caído no bloco errado. Fica fora do voto o componente cujo único golpe sem
  marca é o primeiro, com outro componente antes no turno, ou o último, com outro depois. Controle
  sozinho em outra posição, ou dois ou mais controles, continuam votando. Caso-prova: envio do ranking
  `41ef46db` (23/Jun/2026) `18:58:55`, `quara looter 713` sem marca (auto ataque) na ponta da Caldera de
  quatro `quara raider 661` marcados; era a única contradição do nível 15, que tem 56 encaixes. Exigir dois
  controles foi medido e descartado: baixava `drone ingol` de 45 para 42 encaixes. Aplicar um nível
  não pode mover fronteira, alterar cardinalidade ou promover a própria
  observação a “ouro” para depois votar nesse mesmo nível. Capped-low e
  overkill não fixam nível. A grade não recebe teto arbitrário: somente níveis
  contidos num intervalo finito imposto por evidência limpa podem ser
  enumerados. Empate, conflito, ausência de intervalo finito ou evidência
  insuficiente deixam o nível `unknown`.

  Com nível conhecido, o multiplicador `1 + bountyBonus(L)` entra em `P` de
  D-010a/D-010b somente para o hit marcado. O mesmo multiplicador é removido do
  dano exibido antes de usar esse dano como base de D-023/D-024: o bônus
  aumenta o dano final, não a taxa base de leech. Exceção: em sessão de 30/Nov a
  14/Dez/2026 o leech segue o dano mostrado e nada é removido (D-030a). Hit sem o sufixo não recebe o
  efeito, ainda que seja do mesmo mob de hits marcados. Se o nível estiver
  `unknown`, o original que depende dessa reversão é evidência ausente
  (D-006), nunca calculado silenciosamente com `P=1` ou `P=1,25`.

  Prey e Bounty simultâneos devem permanecer como dois fatos observados, mas,
  enquanto não houver regra de composição comprovada, esses hits não podem
  fixar o nível do Bounty nem sustentar veto determinístico baseado na
  composição dos dois multiplicadores.

  Decisão de domínio confirmada pelo usuário em `04/Aug/2026`. Caso-prova:
  `uhax 3` S1, salva em `03/Jul/2026`, infere dano nível 26 (`+12,75%`):
  poison charm sem EW `2089 -> 2355` e com EW `2161 -> 2436`; níveis
  25 e 27 não reproduzem nenhum dos dois pares. O Terra Wave `13:39:15`
  confirma o mesmo nível por original comum 1290. S0, salva em `30/Jun/2026`,
  não contém Bounty e não herda esse setup.

  Caso-prova da testemunha sem controle comparável (emenda confirmada pelo
  usuário em `14/Sep/2026`): `drone bounty` S0, salva em `14/Sep/2026`, Bounty
  só em `converter` (613 de 644 hits; `hitpoints 29600`, mitigation 5,31, físico
  1,2). Wound charm observado: marcado `1891` (sem EW, 8×) e `1954` (EW, 12×);
  marcado com grav san `2117` e `2188`; **sem marca, todos dentro de janela de
  grav san**, `1882` e `1945` (3 procs no total). A regra anterior abstinha,
  porque os controles sem marca eram só 3, divididos por EW e todos em janela.
  Pela base comum, `F = FLOOR(FLOOR(A × Bounty) × 1,12)` reproduz os seis valores
  apenas com **nível 25** (`+12,5%`), com `A = 1681` sem EW e `A = 1737` com EW,
  para qualquer bônus de classe. Pela âncora de HP, só com os procs marcados fora
  de grav san, a enumeração de 13 classes × níveis 0–80 admite um único par:
  classe 0, nível 25 (`1681,69 × 1,125 = 1891,9 → 1891`;
  `1737,75 × 1,125 = 1954,97 → 1954`; nível 24 prevê 1887/1950, nível 26
  1896/1959). As duas leituras concordam.

  Caso-prova do fallback por componentes congelados (`18/Sep/2026`): `drone ingol`
  S0, salva em `18/Sep/2026`, Bounty só em `boar man`, cujo único charm é
  `overpower` (escala com o jogador, não testemunha). BM `+4%` e a tabela do
  `boar man` são confirmados sem Bounty pelo cast `18:34:58` (Caldera em janela de
  grav san, `boar man 885` sem marca, `liodile 927`, `carnivostrich 969`,
  `harpy 810` ⇒ original comum 744). Sob a comparação exata antiga, o nível 25 tinha
  18 encaixes e 24 contradições: as contradições eram hits variáveis de AA colados à
  Caldera pela partição congelada (`18:28:23`: `708` ao lado de `831 ×3`) e o
  resíduo de 1 ponto entre mobs. Com o valor modal repetido e a folga de S-004a, o
  nível 25 (`+12,5%`) fecha **30 componentes com 0 contradições**; 24 tem 5
  contradições e 26 tem 16. Com o passo do mod em `ROUND` (D-010a) e sem hit crítico
  (08/Out/2026), o nível 25 fecha **36 componentes com 0 contradições**; 24 tem 3 e 26 tem 20. Com o dano conhecido, a Life de D-022b cai no nível 0 (`+2,5%`; era nível 5 na forma multiplicativa anterior a 27/Nov/2026).
  **Emenda de 10/Dez/2026 — bônus total do charm com o nível desconhecido (decisão do usuário,
  change `death-echo-rune-and-bounty-levels`).** Quando o nível fica desconhecido e a linha de
  charm de um mob só tem procs **marcados**, com a âncora de HP se abstendo entre vários pares
  (bônus de classe, nível), classe e Bounty não se separam, mas todos os pares reproduzem o
  **mesmo total** medido pelo charm. Como todo hit marcado desse mob leva as duas marcas, o total
  basta para revertê-lo: a reversão de hit com Bounty desse mob usa o primeiro par admitido, em
  `FLOOR` sucessivos (classe, depois Bounty). O par não vira fato de sessão: o bônus de classe da
  sessão (M-036) não muda, outro mob da mesma classe continua como antes, e hit com Bounty de
  outro mob continua sem original. Caso-prova: `ranking sorcerer nov24` e `nov25` S0
  (`24` e `25/Nov/2026`), freeze charm do `harpy` sempre marcado, `471` sobre a base `425/426`
  por HP (≈`+10,7%`; pares `8% × nível 0`, `7,6% × nível 1`, …). Com o total, o harpy dá o mesmo
  original dos outros mobs no mesmo cast: `11:46:56` `harpy 802 → 686` e `crape man 788 → 686`;
  `11:54:43` `harpy 796 → 680` e `rhindeer 683 → 680`. O primeiro e o último par dão a mesma
  classificação. Sem isso, nenhum golpe em harpy tinha original: o eco do Death Echo não casava
  (M-016d-1a) e 25 AA de `nov24` ficavam dentro do Great Death Beam. Medido em `10/Dez/2026`: só
  `nov24`, `nov25` e `drone darklight` S0 (`darklight emitter`, sem mudança) caem nesta emenda.

- **D-010g-1 — Teto de mana e ramo de Mana Leech do fallback (emenda de 21/Set/2026, change `fix-tom3-bounty-mana-and-aa-evidence`):**
  com o nível de Bounty Damage desconhecido, o canal de **mana** de um hit marcado não é evidência
  ausente por inteiro: o Bounty (>= +2,5% no nível 0) só **divide** a base de leech, e o Bounty Life
  não mexe na mana. Então a mana tem um **teto** por `N`, calculado com o menor multiplicador
  admissível: `CEIL(dano / 1,025 × taxaMana × areaFactor(N))`. Mana acima do teto (fora da
  tolerância de D-023) **refuta** `N`; abaixo dele o canal é neutro. O teto **só refuta, nunca
  aprova**: ele não conta como encaixe de `N`. Como o teto decresce com `N`, refutar `N = 2`
  refuta todo `N >= 2`, e H-005e declara `N = 1` (desde que `N = 1` não seja refutado também).
  Overkill continua abstendo, e a vida continua abstendo (D-022b).

  **Ramo de Mana Leech do fallback** (já previsto acima, agora com critério): sem charm testemunha e
  sem componente determinístico, o nível sai da mana dos hits marcados cujo `N = 1` foi provado
  pelo teto, o que não depende do nível nem de partição. A taxa de mana é a dos hits **sem** marca.
  Por hit e por nível, a fila de D-010i (classe, Bounty em `L`, grav san, postura) é desfeita corte a
  corte e dá a faixa inteira `[a, b]` do dano antes dos bônus; nível de faixa vazia não vota (emenda de
  21/Dez/2026, change `detect-class-bonus-from-final-floor`: dividir o dano pelo produto dos bônus deixava
  o teto 1 ponto baixo). O maior nível `L` com `CEIL(b × taxa) >= mana` (CEIL exato, sem
  tolerância) é um limite **superior** do nível real, e o encaixe exato pede também `CEIL(a × taxa) <= mana`, porque Combat Mastery (M-042c) e mana capada só baixam a mana
  frente ao dano. **Teto** = o menor desses limites; **nível** = o `L <= teto` com mais encaixes
  exatos (empate → o `L` mais alto), com piso de 3 encaixes (H-003); senão `unknown`. Com o nível
  cravado por este ramo, a passada sem leech é refeita e o leech reinferido, para o Bounty Life ser
  medido com o Damage conhecido. Caso-prova `tom 3` S0 (09/Sep/2026): teto 18, encaixes
  L16/L17/L18 = 8/12/17 → **L18**; Bounty Life sai L13 (+9%), com 72
  evidências e 0 contradições. Caso-prova `abzythomas` S0 (17/Dez/2026): `quara raider 133` com mana `20` sai
  de `119 → 121` (×1,025) `→ 133` (×1,105), e `CEIL(119 × 0,16) = 20`; a divisão dava `19` e recusava o nível
  17. Teto 17 e **L17**. O teto e este ramo **não rodam** em sessão de 30/Nov a 14/Dez/2026: ali o leech não é
  dividido pelo Bounty (D-030a), e a mana não diz nada sobre o nível.

- **D-010g-2 — Conferência pelo dano mostrado com Bounty de nível desconhecido (20/Dez/2026, change `check-bounty-unknown-by-shown-damage`, decisão do usuário):**
  com o nível de dano do Bounty Talisman desconhecido (D-010g sem testemunha nem fallback), a
  reversão comum de golpe com a marca de Bounty não sai (`bounty_talisman_damage_level_unknown`), e
  a conferência determinística elemental (S-004/S-005/H-001) ficava cega: bloco sem golpe conferível
  passava como `ok`. Na conferência, esse golpe é revertido sobre o **dano mostrado**, com o fator de
  Bounty fora e os demais multiplicadores conhecidos mantidos. O fator ausente é o mesmo em todos os
  golpes marcados (D-010g: o bônus é um nível por sessão), então golpes marcados do mesmo cast ainda
  têm de caber num só sorteio entre si.
  1. **Grupos por Bounty.** Os golpes do bloco se dividem em dois grupos: os marcados lidos pelo dano
     mostrado e os demais, revertidos como antes. O julgamento de sempre (exatidão same-mob S-004a,
     interseção de candidatos, cluster de ação concreta) roda em cada grupo separado, e um grupo que
     falha recusa o bloco. Golpe marcado **nunca** é comparado com golpe sem marca: os originais
     deles estão em escalas diferentes.
  2. **Só na conferência.** Fora da validação elemental, nada muda: o setup de Bounty continua
     desconhecido, e a reversão do leech, o AA físico e o dano exibido dos golpes marcados seguem
     como antes. Os golpes conferidos contam em `known` como qualquer golpe conferido, mas o veredito aprovado
     não leva interseção nem cluster na escala do dano mostrado: com golpe revertido, sai o do grupo
     revertido; só com golpes marcados, sai vazio como antes. Assim a sobreposição holy de magia e
     granada (M-031) e a inferência de BM nunca comparam escalas diferentes.
  3. **Fora do alcance:** a sub-linha do beam (M-035/M-035a) não usa a leitura mostrada, porque ela
     carimbaria central/lateral e mudaria as sub-linhas da UI. O beam com Bounty desconhecido cai no
     julgamento genérico, e as recusas de exatidão entre central e lateral ficam com a isenção de
     nível declarado.

  Caso-prova `ranking sorcerer dez19` S0 (`19/Dez/2026`): antes, 0 das 463 magias com Bounty em todos
  os golpes tinham golpe conferível; depois, 463. O Energy Wave `690 690` de `10:10:23` com os ecos
  `164 164 164` do Death Echo de `10:10:21` é recusado, e o Hell's Core de `10:26:55` (`1009×3`
  marcados, `1252×3` sem marca) passa, com cada grupo fechando entre si. Nenhum turno muda em
  `ranking sorcerer dez19`, `ranking knight dez11`, `drone ingol`, `tom 3`, `ranking sorcerer nov24`
  e `nov25`. No fallback por partição congelada do `drone ingol`, 4 Divine Caldera passam a votar
  (41 → 45 encaixes, todos no nível 25).

- **D-010g-3 — Bounty elite: −25% de dano no mob da bounty (23/Dez/2026, change `model-bounty-elite`, fato do usuário):**
  na bounty elite, o jogador recebe +75% de dano do mob da bounty e bate nele com −25%. O log não
  diz que a bounty é elite. O −25% vale em todo golpe no mob enquanto a bounty está ativa, com ou sem o
  talisman equipado; só o bônus pede o talisman (fato do usuário, 01/Jan/2027; golpe sem marca em
  D-010g-4). O golpe marcado sai de dois passos finais (D-010i), nesta ordem:
  `FLOOR(FLOOR(x × 0,75) × (1 + bônus))`, com o bônus na grade de D-010g. O leech é creditado sobre
  `x`, sem o −25% e sem o bônus. A base de D-023 desfaz os dois passos em ordem:
  `CEIL(CEIL(dano ÷ (1 + bônus)) ÷ 0,75)` (321 → 415; a divisão única por 0,77625 daria 414, que não
  gera 321).

  **Detecção.** Vale só no ramo de Mana Leech do fallback (D-010g-1), com a taxa de mana dos golpes
  sem marca. Na bounty comum, a mana nunca passa do teto de `N = 1` com o nível 0. Golpe marcado
  acima desse teto é impossível na bounty comum. O teto usa o Void's Call que os golpes sem marca
  provaram; sem prova de Void's Call na sessão, supõe no mob o maior da grade.
  Com **3** desses golpes (piso de H-003), a sessão é elite: os tetos de `N` e a escolha do nível de
  D-010g-1 passam a usar `0,75 × (1 + bônus)`. Isso vale também quando o nível fica desconhecido.
  Menos de 3, bounty comum, como antes. Golpe com postura de knight desconhecida (Protector pode estar
  ligado) não conta como prova. Medido nas 25 sessões com bounty de `logs/` e `logs-ranking/`: nas 22
  comuns com taxa de mana conhecida, nenhum golpe marcado passa do teto; na `31e621c1`, 25 passam.

  **Fora do alcance, por declaração:** sessão de 30/Nov a 14/Dez/2026 (D-030a), em que o leech segue
  o dano mostrado e não denuncia o −25%; sessão sem taxa de mana conhecida; sessão cujo nível já saiu
  do charm ou da partição congelada, em que o teste de elite não roda (não se sabe se o −25% vale para
  o dano do charm, e nenhum log mostra o caso); bounty elite que começa
  ou termina com outra bounty comum no mesmo log.

  Caso-prova `logs-ranking` `31e621c1` (Book World, 19/Dez/2026, `lion hydra`): 25 golpes de
  `N = 1`, encaixes L0/L1/L2 = 5/17/23 → elite **L2**. `14:25:44`, Caldera: `bluebeak 357` e
  `hydra 321` saem do mesmo original, e a hydra dá `22` de mana contra `19` do bluebeak. Sem a regra, o
  `N = 2` da hydra passava do teto, virava `N = 1` e o fallback inventava L131 (+39%). Conta conferida por
  fora do motor no `1087c99c` (lava lurker, 19/Dez/2026, L10): 2.397 de 2.402 golpes exatos.

- **D-010g-4 — Bounty elite sem a marca e nível pelo dano em área (01/Jan/2027, change `model-elite-without-mark-and-paladin-area-omega`, fato do usuário):**
  golpe **sem** a marca no mob da bounty elite, dentro do intervalo dela, leva só o passo
  `FLOOR(x × 0,75)`. A base do leech (D-023) desfaz o mesmo passo, menos na janela de D-030a, em que o
  leech segue o dano mostrado.

  **Segundo usado.** As duas provas abaixo só leem segundo com **um** elemento, não físico, de magia de
  ataque de sorcerer ou druid, de magia holy de área do tipo ataque de paladin ou de runa. Comparam o
  dano original de dois golpes seguidos no log, em mobs diferentes, sem prey, sem overkill, com dano de
  150 ou mais: um cast tem um sorteio só.

  1. **Elite pelos golpes sem marca.** Os dois golpes não têm marca e têm o mesmo estado de crítico. O
     mob é o da bounty elite quando sai em 0,75 (± 0,008) do vizinho em mais da metade dos pares dele,
     em **3** segundos ou mais (piso de H-003), e é o único mob assim.
  2. **Nível pelos golpes marcados.** Só roda quando o nível de dano ainda é desconhecido depois de
     D-010g, D-010g-1 e D-010g-3. Cada nível da grade é testado como elite e como comum nos pares de
     golpe marcado com golpe sem marca, sem crítico. O par conta quando os dois saem do mesmo original,
     sem folga. Vence a elite que explica mais da metade dos pares, em 3 segundos ou mais, sem empate;
     fora disso o nível segue desconhecido (D-006).

  **Intervalo.** Com a prova 1, vai do primeiro ao último golpe do mob que tem marca ou sai em 0,75, e se
  estende até a ponta do log quando não há, daquele lado, golpe no mob com o dano igual ao do vizinho. Só
  com a prova 2, vai da primeira à última marca.

  A prova 1 roda antes dos detectores de pierce; a prova 2, depois.

  Casos-prova em `logs-ranking` (31/Dez/2026, `omega bastion`, nível 30): `67ee0989`, `25791f03`,
  `58f3e83a` e `45ac3f7c`. No `58f3e83a`, `16:12:33` e `16:12:34` são um Forked Glacier 7: `bastion
  813` sem marca e `bulwark 1096` saem do mesmo sorteio, e o bulwark dá `63` de vida nos dois segundos,
  leech de 7 alvos. No `67ee0989` a bounty acaba às 17:12, e o −25% para ali. Segundo caminho: a prova 2
  dá nível 2 no `31e621c1` e 26 no `6add0fc9`, os mesmos do leech. `b0d0d493` continua comum, nível 13.

  **Fora do alcance, por declaração:** knight e monk, em que só o leech prova a elite (D-010g-3); elite e
  bounty comum no mesmo mob e log. Prova 1 em sorcerer e paladin: sem log real que confira.
  (D-006, D-010g, D-010g-1, D-010g-3, D-010i, D-023, D-030a, H-003)

- **D-010h — Crítico de AA single-target é rolagem alta, não multiplicador (21/Set/2026, fato de domínio do usuário):**
  no AA single-target de knight, monk e Royal Paladin, o crítico é o dano de uma rolagem forçada nos
  66% superiores do range não crítico, não `dano × multiplicador`. Estimar um `critMultiplier`
  "physical" para o AA não tem sentido. **Pendência declarada:** a reversão física atual do AA-crit
  (D-010b aplicando `critMultiplier`, e o requisito "o crítico correto por-componente destrava a
  reversão física do AA-crit") contradiz esta regra e não foi alterada; a implementação fica em
  issue própria.

- **D-010i — Multiplicadores finais em sequência (03/Nov/2026, tickets #27 e #29, decisão do usuário):**
  depois da mitigação, o dano passa pelos bônus finais um por um, nesta ordem: prey (×1,25), bônus de
  classe de bestiário (M-036), Bounty Talisman (D-010g), `utevo grav san` (D-030), Protector (×0,85,
  M-041), perk contra Sinister Embraced (×1,03, M-047). O bônus do monk na party (M-048) e o Swift Foot (M-049) vêm
  depois de todos e são os únicos passos com `ROUND`. Cada um dos outros passos é `FLOOR(valor inteiro × fator)`, com o produto em double (emenda de 21/Dez/2026, change
  `detect-class-bonus-from-final-floor`; antes era em inteiros, fator × 10⁶), sem folga. Não há
  hipótese de `CEIL`. A inversão percorre a fila de trás para a frente e devolve o intervalo exato de
  inteiros, depois de subtrair o Perfect Shot (D-010f). `P` em D-010a e D-010b é esta fila, não um
  produto único arredondado uma vez.

  Casos-prova: `15 sept` 04:51–04:54 (Bounty antes de grav san) e `drone bounty` (o resíduo 8 mod 9 de
  ×1,125 some fora de grav san). `ms devoted` prova prey antes de classe: dos 568 valores distintos com
  prey, 0 ficam impossíveis com prey → ×1,03, 131 com ×1,03 → prey e 135 com o produto único, contra
  cerca de 127 por acaso. O corte depois do prey está nos logs sem outro bônus: `dlc ms`, `kim`,
  `ms boss`, `Mrowdy` (2) e `Hakka`, 7.171 hits sem nenhum resto 4 na divisão por 5.

  Prova do double: `440 × 1,025` é `451` em inteiros e `450,99…` em double, e o log mostra `quara raider 450`
  três vezes (`aquatic` S0, 10:45:02). Em `abzythomas` S0 e `aquatic` S0, S1 e S2, os valores impossíveis com
  `+2,5%` são 14 em inteiros e 0 em double. Float32 cai em `ranking druid dez11` S0 (6) e `uhax 4` S0 (5), com
  `+5,5%`. Com os bônus finais detectados no corpus, nenhum valor fecha em inteiros e deixa de fechar em double.

  Quando um passo da fila não alcança o valor, vale nesse passo a tolerância intermediária de 1 ponto
  (`ELEMENTAL_INTERMEDIATE_TOLERANCE`). Não é hipótese de `CEIL`: ela só age quando a inversão exata dá
  vazio. Cada uso aponta um parâmetro errado ou não modelado, como o bônus falso de `monk` e `monk 2` (M-036). Pendência declarada: é uma
  folga, e ainda falta contar quantos hits a usam.

  Limite: a posição do Protector não foi medida, porque nenhum hit do corpus combina Protector com
  outro bônus. A Blood Rage não entra na fila (é skill, M-041).

- **D-010j — Passo do crítico no eixo elemental: CEIL com multiplicador por componente (04/Nov/2026, ticket #30, decisão do usuário):**
  o crítico entra depois da resistência e antes da mitigação, e arredonda para cima, em inteiros:
  `E = ROUND(O' × m)`, `C = CEIL(E × k)`, `A = FLOOR(C × M)`. A inversão é `invCeil(C, k)`, sem a
  hipótese de `FLOOR`. Vale em todo hit crítico elemental da passada final; o eixo físico continua
  como está (D-010h).

  `k` é medido por componente (a chave de crítico: cada spell, cada granada) em cada sessão. Nos
  valores de `1,300` a `2,600`, em passos de `0,005`, vence o que faz mais blocos fecharem sem
  folga. Um bloco vota por estágio, com pelo menos 2 hits distintos e ao menos 1 crítico. Não votam:
  overkill, dodge, Savage Blow, físico, beam, Chained Penance, Executioner's Throw e Terra/Ice
  Burst. Em empate, vale primeiro o valor já forte em outro componente da sessão (3 ou mais blocos,
  até 3 valores empatados) e depois o mais próximo da estimativa por razão. Componente sem bloco
  votante fica com a estimativa por razão. Transcendence soma `+0,15` e Onslaught `+0,6` ao `k`
  (D-009a). Toda reversão de hit crítico usa o `k` do próprio componente, inclusive na busca de
  omega.

  `k` depende da divisão de turnos da passada anterior, como já acontecia com a estimativa por
  razão (C-006). As passadas até o refino usam a inversão antiga; uma varredura fixa `k`, e só a
  passada final usa esta conta.

  Prova mínima: `uhax 2 ed` 21:34:01, great fireball, `k = 1,65`, `O = 823`: matter
  `E 1029 → 1698 → 1642`; pillar `E 946 → 1561 → 1518`. `FLOOR` daria `1641` e `1517`. Blocos
  exatos, sem folga: CEIL com `k` em validação cruzada 83,5%; o mesmo CEIL com `k` de outro grupo
  (controle) 28,4%; FLOOR 24,4%; ROUND 27,5%.

  Medido sobre o motor de `7d10d60`, com a janela de mitigação (D-010a) e as folgas mantidas: 0
  perdidos, 5 ganhos (`15 sept` S0 03:26:50; `crypt` 07:35:27, 07:52:37, 07:53:27, 07:56:02), 10
  trocados só de omega, 0 de partição. Controle, `k` aleatório com o bloco crítico em 0: 28
  perdidos, 4 ganhos. Só o `k` muda no setup, em 119 sessões. A folga de omega (S-004c) cai de 38
  para 0 turnos em `crypt`; com ela desligada em `crypt`, `15 sept`, `italian` e `radiant`, só
  `italian` 18:49:04 sai de classificação, um turno com Savage Blow (D-008a).

  **Limites.** Sobram 8,6% dos blocos sem fechar (suspeita de pierce, sem prova); `kim` Death Echo
  não tem causa conhecida.

  **Bloco crítico sem folga (07/Nov/2026, decisão do usuário).** Na passada final, a interseção de
  originais (S-004) de um bloco elemental com algum hit crítico não tem folga entre mobs:
  tolerância `0`, no lugar de `2` (`4` na runa). As passadas anteriores mantêm a folga. Com o
  Savage Blow normalizado (D-008b), nenhum turno do corpus precisa dela. Medido contra o motor de
  `3c3fa69`: só a folga zero perde `italian` 18:49:04; com D-008b e a folga de omega também em zero
  (S-004c), 0 perdidos, 0 ganhos, 1 trocado só de omega (`italian` 18:54:56, que passa a marcar
  omega no `crypt mage 1967` e no `roaming dread 2136`, como a conta exata prevê). Controle, `k`
  aleatório com o bloco crítico em 0: 29 perdidos.

  **Bloco sem crítico sem folga (08/Nov/2026, decisão do usuário).** Em todas as passadas, a
  interseção de originais (S-004) de um bloco elemental sem nenhum hit crítico também não tem folga
  entre mobs: tolerância `0`, no lugar de `2` (`4` na runa). O cluster elemental continua valendo:
  bloco com ação concreta que não fecha exato ainda pode ser aceito por ele. Medido sobre o motor
  com C-012b e a janela no físico: 0 perdidos, 0 ganhos, 0 trocados. A folga não some, muda de
  lugar: os componentes sem crítico que passam pelo cluster sobem de 434 para 1.827. Tirar o cluster
  desses blocos perde 261 turnos (`moonsilver` S0 96, `mazzerinbarrage` S1 52, `darklight e vemiath`
  S1 52, `italian` S0 49, `mazzerinbarrage` S13 12). A sobra no cluster tem cara de erro de tabela
  por mob (ex.: `walking pillar` e `darklight source` −3 no fogo; `bloodjaw` +1/+2), em
  investigação. Antes do C-012b, a folga zero perdia `barrage` S0 19:03:39 e 19:05:08 e `jaded` S7
  20:01:19 e 20:06:10.

  **Magia sem crítico medido (emenda de 31/Dez/2026, change `close-same-mob-mismatch-turns`).** Depois da varredura final de `k`,
  a magia que a sessão não mediu usa o **menor** `k` medido entre as magias da sessão, no lugar do palpite inicial de
  `1,9`. Sem nenhuma medida, segue o palpite. Caso-prova: `zunino turnos errados` S2 `08:03:08`, Hell's Core com
  `1,785` → `A1 + Hell's Core 9`.

- **D-010k — Crítico do auto ataque de paladin medido em golpes com Low Blow (31/Dez/2026, change
  `measure-aa-crit-and-whole-second-blast`, decisão do usuário):** em sessão de paladin com auto ataque físico,
  o crítico do auto ataque é medido no próprio golpe. Low Blow deixa crítico só o mob do charm; no mesmo auto
  ataque os outros saem normais, e a conta entre eles mostra o multiplicador. Só importa o valor que fecha os
  danos; o motor não procura qual perk o produz.

  1. **Ataque que serve.** Do começo do turno até o último crítico com Low Blow do mob M, quando M aparece depois
     em outro estado (começou outro ataque), M não apareceu antes, há golpe visível sem crítico e nenhum crítico
     sem Low Blow.
  2. **Valor.** Grade de D-010j (`1,300` a `2,600`, passo `0,005`). Um ataque fecha com pelo menos 2 golpes
     conhecidos e sem folga; vence o valor que fecha mais. No empate, primeiro o que já é o crítico de outro
     componente da sessão, depois o mais próximo da estimativa por razão.
  3. **Trava.** O valor medido só substitui a estimativa quando fecha pelo menos **3** ataques a mais (H-003).

  D-010h trata do auto ataque de um alvo só, em que o crítico é uma rolagem alta. Aqui o ataque é em área e a
  rolagem é a mesma em todos os alvos. Caso-prova: `cb77407a` (envio do ranking), estimativa `1,82` com 1 de 13
  ataques, `1,67` a `1,705` com 13 de 13, escolhido `1,70`: `18:26:46` → `A7 + Divine Caldera 6`. Sem troca:
  `aee51235` (5 → 6 de 6), `296d95b9` (8 → 9 de 10) e `f46aaadb` (9 = 9 de 10). Sem log real que confira:
  outras vocações.
  (D-010h, D-010j, H-003, M-040)

- **D-011 — Overkill:** não participa de interseções, médias, magnitude ou comparação de leech. A proibição de leech aqui se refere à *razão* leech/dano; o leech **absoluto** permanece válido em overkill conforme D-019.
- **D-011a — Atribuição de XP exige continuidade causal:** uma linha de XP só
  prova overkill do hit anterior quando a relação permanece contínua na ordem
  integral das linhas timestampadas do Server Log. Para `hit → XP`, podem ser
  transparentes as sublinhas já pertencentes à cadeia do ataque
  (`life/mana leech`, charm que não mata, e reflection ou field no **mesmo** mob);
  para `charm → XP`, `life/mana leech` e field no mesmo mob. Outra ação explícita
  do jogador que esteja ausente do vetor de eventos do passe — atualmente o uso de
  poção, já reconhecido pelo `potionUsePattern` canônico — rompe a continuidade e
  torna a autoria do XP desconhecida. Uma notificação de estado do mundo pode ser
  intercalada pelo servidor e, sozinha, não prova uma nova autoria; fatos já
  modelados continuam bloqueando pelo próprio critério de “próximo evento
  relevante”. Evidência ausente não pode virar `overkill` nem `killedTarget`
  (D-006/C-003). A janela temporal vigente de até um segundo permanece
  necessária, mas não substitui a continuidade.

  **Emenda de 24/Out/2026 (change `fix-xp-attribution-across-mobs`, decisão do usuário).** Duas
  quebras novas, as duas para `hit → XP` e para `charm → XP`:
  1. **Dano recebido** (`You lose N hitpoints` ou `You lose N mana`, com ou sem atacante nomeado)
     entre o candidato e a XP rompe a continuidade, em qualquer log, solo ou party. Em party é o
     kill de outro membro caindo depois de um hit nosso; em sessão solo o dano recebido nunca
     aparece entre o hit e a XP (medido no corpus inteiro, pendência abaixo). Caso-prova:
     `jaded` S7 (`10/Jun/2026`) `19:59:49`, `sopping corpus 208` (vida 21, mana 7), duas linhas
     `You lose N hitpoints due to an attack by an oozing corpus` e a XP: o `208` não é overkill e
     é AA pelo leech dos AAs no mesmo mob → `A10 S11` (caso 6 do apêndice). Para o charm:
     `hakka` S15 (`11/Jun/2026`) `22:17:35`, curse charm `639` no `bug tracker`, `You lose 338
     mana` e XP: o charm não matou, não há auto ataque invisível (S-014e/C-008) e o turno é
     `A0 R14`.
  2. **Reflection ou field em mob de outro nome** normalizado entre o hit e a XP interrompe a busca
     do próximo evento: o hit fica sem XP. Entre o charm e a XP, field em mob de outro nome
     interrompe do mesmo jeito (reflection já não era transparente para o charm). O proc não ganha
     `killedTarget` nem hit virtual. Com o mesmo nome, nada muda, sem inferir identidade de
     instância. Caso-prova: `picture` S0 (sem data, party) `20:43:54`, `emerald tortoise 252`
     (vida 70, mana 45), reflection em `gore horn`, dano recebido e XP: o `252` declara `N = 1`
     pelo leech (H-005e) e o turno é `A1 S5`; `tom 3` S0 `09:49:06`, `skirmisher 1741` com a
     reflection no `chastener` antes da XP, `A0 S8`.
  O golpe desmarcado volta a interseção, magnitude e leech (D-011) e entra na taxa da sessão
  (C-006), o que muda a mana de `gloompillar` S0 e `moonsilver` S0 de 16% para 16,25%:
  `gloompillar` `08:35:28`/`08:35:50` e `moonsilver` `05:18:59`/`05:25:14` passam a ter
  classificação, e `gloompillar` `08:36:36` (`A9 S8`) e `moonsilver` `05:21:11` (`A8 S2`) e
  `05:24:59` (`A8 S9`) vão ao corte em que a vida, que não muda, fecha exata. Dependentes do voto de mana 16% × 16,25% (decisão pendente, nem alvo nem
  regressão): `mk` S0 (`10/Jun/2026`) `19:50:41`, `19:52:57` e `19:53:18` (ficam sem
  classificação, com a mana da sessão caindo para 16%) e `19:53:10`; `mazzerinbarrage` S4
  `23:25:45` (o `darklight striker 2404 CRIT` deixa de ser overkill; a 16% fica sem
  classificação, a 16,25% o leech 391 fecha exato); `moonsilver` S0 `05:22:05` (vira
  `A13 S10`, mas pelo log o `mycobiontic beetle 723 OK` sugou o nível dos besouros do auto
  ataque e é AA, `A14 S9`: anotação para quem mexer na taxa ou na escolha do corte desse turno).
  Caso-prova: `jaded S7`, sessão salva em `10/Jun/2026`, turno `21:01:52`.
  Depois do hit `seq 3894` (`mycobiontic beetle 825`) existe uso de poção antes
  do XP de `21:01:53`; portanto o hit permanece
  na Divine Caldera com `overkill=false`, e o turno continua `A8 S7 G7`.
  Controle positivo: `kim 16:23:25`, onde `divine wrath charm` é seguido pela
  notificação `One or more primal pods have spawned.` e então por XP no mesmo
  segundo; a notificação não é nova ação do jogador, o charm mantém
  `killedTarget=true` e Energy Wave continua com 5 hits.

  **Pendência declarada (20/Out/2026, change `fix-death-echo-cross-mob-echo-and-shared-second`):
  em log de party, a frase "dano recebido intercalado ... não prova nova autoria" está contradita
  pela medição.** No corpus inteiro, sessão solo nunca tem dano recebido entre o hit e a XP
  (embora ele apareça entre dois hits em 15% dos pares de hits) e a XP fixa por mob tem pureza
  `1,000`; em party há 664 hits com dano recebido entre o hit e a XP, e a XP aponta outro mob em
  446 (pureza `0,78`–`0,96`): é o kill de outro membro da party caindo depois de um hit nosso. A
  variante "dano recebido como barreira" desfaz 657 de 12.849 overkills e muda **24 turnos em 10
  fixtures**: resolve 4 pendências (`gloompillar` `08:35:28`/`08:35:50`, que viram o `A3 S4`/
  `A4 S4` do gabarito, e `moonsilver` S0 `05:18:59`/`05:25:14`), mas regride o caso 6 do apêndice
  (`jaded` `19:59:49`, `A9 S12` → `A10 S11`) e tira 4 turnos de classificação
  (`mazzerinbarrage` S4 `23:25:45`, `mk` S0 `19:50:41`, `19:52:57` e `19:53:18`). A XP fixa por
  mob não serve de prova sem dado novo: em party o mapa XP→mob só sai por maioria, e a tabela de
  mobs não tem XP de bestiário. O comportamento não muda aqui; a autoria da XP em log de party vai
  para a change `fix-xp-attribution-across-mobs` (diff da variante em
  `reports/fix-death-echo-cross-mob-echo-and-shared-second/variante-a1-diff.txt`).
  **Resolvida em 24/Out/2026** pela emenda acima: a frase saiu, e o dano recebido rompe a
  continuidade. O caso 6 do apêndice estava errado e passou a `A10 S11` (o `208` é AA pelo leech);
  dos 4 turnos que saíam de classificação, `mazzerinbarrage` S4 `23:25:45` e `mk` S0 `19:50:41`,
  `19:52:57` e `19:53:18` ficaram como dependentes do voto de mana, listados na emenda. A XP do
  bestiary continua sendo só pista, não prova de autoria.
- **D-011b — Charm que mata fica com a XP (emenda de D-011a, 21/Set/2026, decisão do usuário):**
  o charm entra no log **antes** do hit do ataque que o disparou. Logo `hit → charm → XP` quer dizer
  que o charm matou o próprio alvo (`killedTarget`), e a XP é dele, com **qualquer** nome de mob; o
  hit anterior **não** é overkill. Charm que não mata continua transparente para `hit → XP`, com
  qualquer nome. Reflection e field seguem D-011a: transparentes no mesmo mob, e, desde a emenda de
  24/Out/2026, rompem a ligação em mob de outro nome (entre o charm e a XP, o field em outro mob
  quer dizer que o charm não matou). Caso-prova (asserts restaurados em 24/Out/2026): `tom 2` S0
  `13:04:16`, `chastener 1260`
  (seq 6103) → overpower no `skirmisher` → XP: o overpower matou e fica com a XP, o `1260` não é
  overkill e não é promovido a amped (M-034), `A1 S4` com o virtual do skirmisher. Prova independente pela XP fixa por mob, no corpus inteiro: dos
  casos em que a XP separa os dois mobs, 343 batem com o mob do charm e 0 com o do hit. Caso-prova
  `tom 3` `10:00:15` (skirmisher 837 → overpower 4 em outro skirmisher → XP): o 837 não é overkill,
  declara N=1 e é o AA.
- **D-011c — Golpe do blast com eco na metade exata não é overkill (24/Out/2026, change
  `fix-xp-attribution-across-mobs`, decisão do usuário):** na prova de estágio do Death Echo
  (M-016d-1), um hit da janela do blast marcado overkill perde a marca quando o primeiro segundo
  candidato do eco que tem hit não-overkill traz, depois dele na ordem do log, um hit do **mesmo**
  mob normalizado e do mesmo estado elemental cujo original revertido é `FLOOR` ou `CEIL` da metade
  do original revertido do golpe do blast (o golpe e o eco são revertidos mesmo marcados overkill, no elemento
  previsto do cast). Até 08/Nov/2026 a comparação era pelo dano mostrado, com diferença de no
  máximo 1 (conta exata aprovada pelo usuário em 09/Nov/2026; medição: nenhum turno muda). O eco prova que aquele monstro sobreviveu ao blast: a XP que
  veio logo depois do golpe é de outro mob. O eco pode estar marcado overkill e continua marcado.
  "A XP caiu entre o blast e o eco" sozinho não desmarca nada (`alumnishocks 2` `18:21:52`,
  `wardragon 68`, sem eco na metade exata, continua overkill).

  **Quando a marca sai (decisão do usuário, por enquanto):** ao fim da prova de estágio do mesmo
  cast. A prova e o rótulo blast/eco desse cast saem das marcas de antes (como até aqui), e a marca
  cai logo depois, ainda dentro da formação de turnos. Toda inferência de sessão que roda depois da
  formação de turnos vê o hit desmarcado: a taxa de leech e os minor charms (C-006), o crítico por
  componente, o tier do Executioner. As que rodam antes, porque a própria prova de estágio depende
  delas (estância de sorcerer, death pierce da arma, omega, crítico de partida) ou porque saem de
  charm e postura, não veem a desmarcação: desmarcar antes delas seria desmarcar antes da prova. Medido nas 12 sessões das 8 fixtures com Death Echo do
  dono: 57 golpes perdem a marca (`ms devoted` 28, `dlc ms` 20, `kim` 8, `italian` 1), nenhum
  turno muda de contagem e nenhum rótulo de estágio muda por esta regra. Desmarcar **antes** da
  prova punha o golpe na comparação same-mob e mudava o rótulo de 60 turnos (em `ms devoted` S1
  `03:06:25` o `zealot 1424` perdia o rótulo de blast); as formas que consertam isso no caminho
  same-mob são a pendência do rótulo pela ordem do log (M-016d-1a) e estão medidas em
  `reports/fix-xp-attribution-fase3.md`, seção 5, pergunta 1, para revisão futura. Caso-prova:
  `ms devoted` S1 (`20/Out/2026`) `03:06:25`, blast `devoted radiant zealot 1424` e
  `devoted radiant templar 1349` (seguido de XP em `03:06:26`) e eco `templar 674`: o `1349` (seq
  1832) não é overkill, e o turno é `A0 + Death Echo 3`, blast 2 / eco 1.

  **Emenda de 23/Nov/2026 (change `fix-mage-false-aa`, decisão do usuário): blast só de
  overkill.** A janela do blast que entra na prova é feita só de hits não-overkill, e quando ela
  fica vazia a prova não roda. Se **todo** golpe da janela é overkill, entra nela o golpe overkill
  que tem, 1 ou 2 s depois e depois dele no log, um hit não-overkill e não-dodge do mesmo mob
  normalizado e do mesmo estado elemental com dano mostrado a no máximo 1 da metade do dele. É o
  filtro de entrada. A prova (M-016d-1) e a desmarcação deste item (pela conta exata sobre o
  original revertido) seguem iguais e ao fim da prova. Com hit não-overkill na janela nada é
  acrescentado, então `ms devoted` S1 `03:06:25` continua como acima. Caso-prova: `ingol 3
  uptime` S0 (`23/Nov/2026`) `16:54:17`: `exevo mort ora` em `:17`, explosão de um alvo
  `rhindeer 905` com XP logo depois e eco `rhindeer 453` ×2 em `:18`. Sem a emenda a janela
  ficava vazia, e o `905` virava AA por `N = 1` de leech, que é o mesmo `N` de uma explosão de um
  alvo, numa sessão cuja varinha bate `108`. Com a emenda o turno fica `A0 + Death Echo 3`. Medido no
  corpus inteiro: o único outro golpe com o mesmo formato é `ms devoted` S1 `03:07:37` (`templar
  1340` em overkill e eco `669`). Ele passa a ter rótulo de blast e perde a marca, e a contagem
  (Death Echo 2) não muda.
- **D-011d — Morte de criatura que não dá XP (emenda de D-011a, 19/Dez/2026, change
  `fix-parasite-kill-without-xp`, decisão do usuário):** algumas criaturas morrem sem linha de XP
  nem de loot, então a XP de D-011a nunca prova a morte delas. Elas ficam numa lista de dados do
  motor, com a vida cheia de cada uma quando conhecida (`NO_XP_CREATURE_HITPOINTS`: `parasite: 550` e,
  desde 22/Dez/2026, `bone bear` sem vida conhecida, em que só (b) vale). Um
  golpe do dono do log numa criatura da lista é overkill, com o mesmo tratamento de um golpe seguido
  de XP (D-011, D-019, D-025), quando (a) o dano mostrado é a vida cheia da criatura, ou (b)
  `lifeLeech + manaLeech` do golpe passa do dano mostrado: nenhuma taxa produz mais leech do que o
  dano (M-038a), então o dano real foi maior e o mostrado foi cortado pela morte. A marca nasce no
  mesmo ponto da XP, antes de toda inferência de sessão, e por isso (b) usa a soma e não o limite de
  1 alvo pela taxa, que ainda não existe ali. Criatura fora da lista continua dependendo só da XP.
  A vida cheia é dado, não é aprendida em runtime, e golpes parciais não são somados por criatura
  (seria ambíguo com várias vivas). Nova criatura com o mesmo comportamento entra com uma linha na
  lista. Casos-prova: `ranking rp dez02 b` S0 (`02/Dez/2026`), cópia em `rp weeper`, leech vida 50 %
  e mana 16 %. A parasite morre 14 vezes, dez com `550` mostrados e quatro com o golpe que completa
  550 (`468+82`, `540+10`, `464+86`, `505+45`), e nenhum golpe passa de 550. `08:33:28`: o `550`
  cura 192 de vida, acima do que 550 dá com 2 alvos (152) e abaixo de 1 alvo (275), e sem a marca
  nenhum `N` fechava; com ela o turno é `A2 + Ethereal Barrage 2`. Também `08:33:31` (`A2 + Divine
  Barrage 1`), `08:36:45` (`A2 + Divine Barrage 3`) e `08:39:32` (`A2 + Ethereal Barrage 2`, o `86`
  cura 129 de vida e 42 de mana). Os golpes que não matam (`468`, `540`, `464`, `505`) seguem sem
  marca, e os 8 turnos com parasite morta que já resolviam não mudam. **Limites conhecidos:** (b)
  não tem o gate de nível de field de M-038a, então uma linha de mana de poção logo depois de um
  golpe que não mata, numa criatura da lista, marcaria uma morte falsa (nenhum caso nos dois logs:
  os quatro golpes que não matam somam menos que o próprio dano). A desmarcação do golpe do blast
  do Death Echo (D-011c) também pode tirar uma marca desta regra; ela não alcança sessão sem Death
  Echo do dono, e a parasite só aparece em sessões de RP.
- **D-011e — Morte escondida como último recurso do turno (22/Dez/2026, change
  `support-bone-bear-hidden-kill`, decisão do usuário):** o golpe que mata uma criatura da lista de D-011d
  aparece cortado, mas rouba vida e mana pelo dano inteiro. Só quando o turno não resolve, o motor tenta de
  novo tratando golpes principais do dono nessas criaturas como overkill: primeiro cada um sozinho, do maior
  leech por dano ao menor, depois em pares, e assim por diante. A tentativa vale só se o turno resolve **e**
  cada golpe marcado, dentro do seu componente e no mesmo segundo, tem leech ÷ dano-base maior que o de
  **todos** os outros golpes não-overkill, em mana ou em vida. Sem outro golpe com leech no canal, não há
  prova naquele canal (em log sem XP, ver D-011g). Turno que já resolve não muda, e tentativa recusada não consome cast.
  A comparação é dentro do componente porque a diluição do leech (D-023) é a mesma para todos os alvos do
  mesmo ataque; entre ataques diferentes do mesmo segundo ela é falsa (o auto ataque num urso vivo rouba 9%
  e a magia em área rouba 2%).
  Casos-prova, `zunino turnos errados` (`22/Dez/2026`): S1 `07:50:11`, `bone bear 821` com 38 de mana contra
  `1607` com 36 (AA 1 + Energy Wave 6); S3 `08:25:20`, `424` e `595` com 10 cada (AA 1 + Death Echo 23);
  S3 `08:25:42`, `231` com 36 contra `2387` com 34 (AA 1 + Hell's Core 15). **Limite conhecido:** corte
  pequeno pode não aparecer, porque o leech é inteiro.
  (D-011, D-011d, D-019, D-023)
- **D-011g — Leech impossível prova a morte em log sem XP (01/Jan/2027, change
  `recognize-summoned-fire-and-kills-without-xp`, decisão do usuário):** na sessão sem nenhuma linha de XP, o golpe
  que mata nunca é marcado por D-011a. Quando o turno não resolve, os golpes com vida ou mana acima do máximo que a taxa
  da sessão dá para 1 alvo são tratados como overkill, todos juntos, e o turno é tentado de novo. A marca fica só se o
  turno resolver. É o critério (b) de D-011d com o limite da taxa no lugar da soma. Ele dispensa o golpe de comparação
  de D-011e, porque a prova é contra a taxa, e vem antes dele. Turno que já resolve não muda, e sessão com alguma linha
  de XP fica de fora. Casos-prova, `7e62aaf2` (14/Dez/2026, tibiadrome, vida 50% e mana 16%): `08:17:18`,
  `mearidion 344` com 1368 de vida e 438 de mana (dano real ~2737) → `Executioner's Throw 1`; `08:20:28`,
  `08:23:25`, `08:25:43` e `08:27:42` → `A1`. **Limite conhecido:** em `ms boss` S25 `22:18:47`, `elder
  bloodjaw 2130` passa do máximo em 3% e vira `Great Energy Beam 1`; a magia está no chat, mas a morte não tem
  outra prova. (D-011, D-011d, D-011e)
  **Emenda (31/Dez/2026, change `close-same-mob-mismatch-turns`, decisão do usuário).**
  - **Com quem comparar:** o mesmo mob e estado no mesmo segundo do componente; sem ele, os outros golpes do
    segundo; sem eles, o mesmo mob e estado em outro segundo do componente com o mesmo número de golpes. Boss não
    serve de comparação.
  - **Arredondamento:** a prova usa o leech menos 1, porque ele é inteiro.
  - **`You lose` entre o golpe e a XP** (D-011a) torna o golpe suspeito, não morto; só o leech decide.
  - **Mob fora da lista de D-011d** só é testado quando o turno falhou por mesmo mob com danos diferentes, e
    sozinho: por ter `You lose` antes da XP, ou por ter menos dano que outro golpe do mesmo mob e estado no
    segundo sem ter menos leech.
  Casos-prova: `523fc5b2` `20:36:28` → `A0 + Death Echo 9`; `673989fe` `20:32:22` → `A1 + Hell's Core 17`;
  `8ee6bd82` `11:33:31` → `A0 + Hell's Core 13`.
  **Emenda (01/Jan/2027, change `fix-mob-armor-and-kill-aware-block-cache`, decisão do usuário).** A conferência
  guardada de um bloco distingue golpe marcado como morte: uma recusa de antes da marca não vale depois dela.
  Caso-prova: `e924fac3` (`31/Dez/2026`), em que 10 turnos só fecham assim.
- **D-011f — Morte sem leech no meio da explosão do Death Echo (31/Dez/2026, change `close-same-mob-mismatch-turns`, fato do
  usuário):** quando nenhum golpe do segundo tem leech, D-011e não tem o que comparar. Para criatura da lista de
  D-011d, em turno que não resolve, cada golpe desses segundos é testado sozinho como morte. A marca vale só se
  **um único** golpe fecha o turno no Death Echo, com o mesmo mob e estado inteiro na outra explosão, **e** esse golpe
  vem, na ordem do log, entre dois golpes inteiros da mesma explosão. Na borda da explosão o turno segue sem
  classificação. A posição confirma o escolhido e não elimina candidato. A etiqueta de estágio posta no golpe
  marcado sai junto com a marca e só volta se a morte for escolhida de novo.
  Caso-prova: `19a7bce4` `16:29:07` → `A0 + Death Echo 13`, com o `1023` morto. Medição: escondidas 2.467 mortes
  que a XP prova, em 138 sessões, a regra marca 378, todas certas, e se abstém no resto.
  (D-011d, D-011e, M-016d-1)
- **D-012 — Herança de overkill:** recebe o componente do bloco contíguo definido pelos outros hits; nunca cria fronteira.
  - **D-012a — Turno 100% overkill não admite fronteira sem evidência independente:** quando
    **todos** os hits principais elegíveis de um turno são overkill, não existe "outro hit"
    para definir bloco algum, e a cláusula "nunca cria fronteira" de D-012 passa a valer para
    a partição inteira. Nesse cenário, uma partição com dois ou mais componentes só é
    admissível se a fronteira tiver apoio **independente do overkill**: mudança de segundo
    (M-005/M-012), mudança de crit-state (D-007/S-008), linha `Using` de runa (M-017) ou
    janela de explosão de granada (M-023). Sem nenhum desses, apenas hipóteses de componente
    único permanecem candidatas. Caso-prova: `barrage 19:04:08` — 4 hits, todos críticos e
    todos overkill, no mesmo segundo, com `exevo mas san` como único cast: o corte `A3|S1`
    era criado exclusivamente entre overkills, e o resultado correto é `A0 S4`.
  - **D-012b — Nota de implementação: por que a invalidação NÃO vai no teste de leech.** A
    leitura literal de D-019/D-025 sugere invalidar a hipótese de `N` sempre que
    `danoMostrado > Dreal_max` num hit de overkill — e ela é logicamente correta (o dano
    exibido é piso do real; o comentário "V27" em `js/unified-validation.js`, que afirma o
    contrário, é refutado por `bastion 15:21:16`, onde o hit `340 OK` tem `life 431`, leech
    **maior** que o dano exibido). Essa versão foi **implementada e medida em 22/Jul/2026, e
    revogada**: transformar aquele ramo em contradição não faz o motor rejeitar a partição —
    faz ele **escapar** para um `N` maior inserindo hit virtual (S-014e), fabricando hits que
    não existem no log. Medição no escopo `bastion`/`essence`/`bakradrone`/`barrage`/
    `mazzerinbarrage`: **42 turnos ganharam hit virtual** contra 5 reclassificações reais, e o
    caso normativo `barrage 18:59:58` quebrou (`A4 S5` → `A4 S6` virtual; **corrigido em
    25/Out/2026:** `A4 S6` é o correto, o `overpower charm` mata o `cyclursus` dentro da Caldera,
    ver a emenda de S-014e). Nem o gabarito nem
    a varredura de invariantes detectaram 41 das 42 fabricações. A invalidação correta é a de
    D-012a, no ponto onde a fronteira é decidida (validação de partição), não onde a
    contradição é medida.
- **D-013 — Leech:** usar `(lifeLeech + manaLeech) / dano` somente em hits não-overkill. Esta restrição vale para a *razão*; o leech **absoluto** (`lifeLeech + manaLeech`, sem dividir pelo dano) é tratado por D-019.
- **D-014 — Leech secundário:** confirma ou desempata; não substitui dano, ordem ou cooldown.
- **D-015 — Associação:** leech só pode ser ligado ao último hit ofensivo elegível do mesmo timestamp.
- **D-016 — Regime temporal de modificadores:** logs com data anterior a 16 de junho de 2026 devem usar os modificadores de mob atuais, preservados em `js/mob-element-mods.js`. Logs de 16 de junho de 2026 em diante devem usar exclusivamente `js/mob-element-mods-post-2026-06-16.js`. Enquanto o conjunto pós-corte não estiver preenchido, seus modificadores são evidência ausente conforme D-006; é proibido aplicar silenciosamente os valores pré-corte. **Sessão sem data é pós-corte** (decisão do usuário, 05/Dez/2026): usa a tabela de 16/Jun/2026 e o relatório diz `post-2026-06-16`. Os regimes datados que vieram depois, os patches de mob de 25/Ago/2026 e 27/Out/2026 e D-030a (30/Nov/2026), pedem data e não valem para ela. Log pré-corte precisa da linha `Channel ... saved` para cair na tabela pré: os logs `monk` e `monk 2` a têm, com 10/Jun/2026. O app não classifica log sem essa linha, então a regra vale para o corpus e as ferramentas.
  **Patch ou correção (01/Jan/2027, decisão do usuário).** Só mudança com anúncio oficial vale a partir de uma data: 25/Ago/2026 (darklight matter e striker, fogo 125 → 120) e 27/Out/2026 (darklight striker, fogo 120 → 115; darklight source, fogo 115 → 110; oozing corpus, energia 125 → 115; mycobiontic beetle, energia 115 → 110). Valor corrigido na fonte sem anúncio vale em todas as datas, nas duas tabelas. A mitigação fica fora disso: a de antes de 16/Jun/2026 era outra.
  - **D-016a — A última visita ao jogo corrige o cabeçalho (23/Dez/2026, change `model-bounty-elite`):** a data da sessão é a da linha `Channel ... saved`, exceto quando o Server Log traz `Your last visit in Tibia: <data>` mais de um dia **depois** dela. A sessão não pode ser anterior à visita que ela mesma cita, então vale a data da última visita (a mais recente, se houver várias, até o próximo cabeçalho `Channel ... saved` do mesmo texto). Um dia de diferença é fuso (a linha usa CET) e não muda nada. Caso-prova `logs-ranking` `31e621c1`: cabeçalho 07/Dez/2026, última visita 19/Dez/2026; com a data do cabeçalho a sessão cairia na janela de D-030a.

- **D-017 — Escopo transitório de revisão (CONDIÇÃO EXPIRADA em 09/Ago/2026):** enquanto o conjunto pós-16 de junho não estiver preenchido, as avaliações normativas **de mitigação** devem revisar somente sessões anteriores a 16 de junho de 2026 e registrar sessões posteriores ou sem data como fora do escopo, sem tratá-las como aprovadas pelo regime antigo.

  **A condição desta regra já não vale.** `js/mob-element-mods-post-2026-06-16.js` está preenchido (813 entradas, com `hitpoints` e `bestiaryClass`) e é a base de M-036, C-012a, D-010g e da reversão pós-corte inteira. Logo a restrição transitória acima está **encerrada**: nenhuma avaliação normativa pode mais recusar uma sessão pós-corte alegando D-017.

  - **D-017a — D-017 nunca foi gate de invariante mecânico:** o escopo transitório acima é sobre **avaliação de mitigação** — não sobre M-009, M-012/M-013, M-015, M-024, M-025, T-003/T-004, T-006, cardinalidade ou rótulos concretos, que não dependem da tabela de mods e valem em **qualquer** regime. A varredura de invariantes mecânicos (`tools/unified-invariants.mjs`) DEVE cobrir **todas** as sessões de **todos** os pares descobertos, em qualquer regime e inclusive sessões sem data. As **únicas** exclusões admitidas são as canônicas de `CORPUS_EXCLUSIONS` (`tools/unified-corpus.mjs`), aplicadas em `corpus.sessionsFor`. É proibido reintroduzir recorte por data na varredura, e um fixture só pode aparecer como `SKIP` por ausência de arquivo ou por não ter nenhuma sessão classificável — nunca por regime.

    Motivo registrado: até 09/Ago/2026 a varredura aplicava D-017 como gate cego de data e pulava **17 dos 34 fixtures**, deixando o regime pós-cutoff inteiro sem cobertura de invariante. Isso escondia **5 quebras em turnos resolvidos**: `kim` `14/Jul/2026 16:24:30`, `rpboss` `17/Jun/2026 09:40:33`, `uhax 3 ed` `03/Jul/2026 13:43:55` (duas: M-012/M-013 e M-015) e `13:44:09`. A cobertura é travada por teste em `tests/unified-invariants.test.mjs`.

  - **D-017b — D-016 é auditada nos dois sentidos:** a violação de seleção de regime é **D-016**, não `D-016/D-017` — sessão datada antes de 16/Jun/2026 deve usar a tabela pré-corte e sessão datada de 16/Jun/2026 em diante deve usar exclusivamente a pós-corte. Sessão **sem data** é pós-corte (D-016) e é auditada como tal: rótulo ou tabela pré nela é violação.
- **D-018 — Desempate entre AA single-target e spell:** quando um hit candidato a AA single-target e um hit candidato a spell tiverem o mesmo valor de dano no mesmo turno e as evidências anteriores não resolverem a atribuição, usar a razão de leech definida em D-013 como desempate: o hit com maior leech por dano deve ser classificado como AA. Hits de overkill são obrigatoriamente excluídos desse desempate, pois distorcem a razão de leech por dano.
- **D-019 — Leech absoluto sob overkill:** o leech é creditado sobre o dano cheio que o hit causaria com o alvo em vida plena, não necessariamente sobre o dano truncado por overkill exibido no Server Log. Por isso, em overkill, a razão `leech / danoMostrado` é inválida, mas o leech absoluto permanece válido. O uso preferencial do leech absoluto é separado por vida e mana, aplicando D-020 a D-027. A soma `lifeLeech + manaLeech` pode ser usada apenas como fallback diagnóstico quando vida e mana isoladas não forem suficientes. O outlier de leech absoluto é um caso particular da cardinalidade por leech: ele separa um bloco `N = 1` de um cluster em área `N = k` quando o overkill impede comparação por dano exibido. Em um turno dominado por overkill, no qual a razão de leech não pode desempatar por faltarem hits não-overkill suficientes, os hits de uma mesma ação de área tendem a formar um cluster coeso de dano real reconstruído por leech, enquanto um AA single-target tende a aceitar `N = 1` e ficar fora do bloco em área. Essa evidência nunca cria segundo AA (M-032), nunca sobrepõe evidência determinística mais forte e nunca autoriza violar ordem, cooldown, topologia ou casts concretos.

- **D-020 — Fontes conhecidas de leech do personagem:** o leech base do personagem deve ser inferido ou validado somente a partir de fontes mecânicas conhecidas, cada uma limitada ao seu teto real de stacks:
  - **Imbuement** (até 2 slots de equipamento, cada slot Basic/Intricate/Powerful, combináveis entre si): Life Leech Basic 5%, Intricate 10%, Powerful 25% (teto 2×25% = 50%); Mana Leech Basic 3%, Intricate 5%, Powerful 8% (teto 2×8% = 16%).
  - **Conviction Perk** (Wheel of Destiny, até 4 stacks): Life Leech +0,75% por stack (teto 4×0,75% = 3%); Mana Leech +0,25% por stack (teto 4×0,25% = 1%).
  - **Perk de arma** (até 10 stacks para Life Leech, até 4 stacks para Mana Leech): +1% por stack em ambos os canais (teto Life 10×1% = 10%; teto Mana 4×1% = 4%).
  É proibido ajustar livremente um percentual arbitrário de leech apenas para fazer um turno fechar. O setup de leech deve ser uma combinação plausível dessas fontes, testando todo o espaço de stacks de cada uma (imbuement × Conviction Perk × perk de arma), não apenas 0 ou 1 stack de Conviction/perk de arma.

- **D-020a — Grade de imbuement restrita a Powerful (premissa de personagem, não regra de jogo):** para os personagens analisados neste projeto, a grade de candidatos de imbuement de leech usada em D-020 considera somente o tier Powerful por slot (`Life Leech Powerful 25%`, `Mana Leech Powerful 8%`), excluindo Basic e Intricate do espaço de busca. Isso é uma premissa confirmada sobre esses personagens específicos (nunca usam imbuement Basic/Intricate de leech) — D-020 continua descrevendo os 3 tiers como mecânica real de jogo, válida em geral. Limitação conhecida e aceita: essa restrição pode custar turnos que só fecham com uma combinação de base usando Basic/Intricate — caso confirmado na sessão `jaded` (corpus pós-cutoff), onde restringir a Powerful-only custa 8 turnos que resolviam corretamente com a grade completa. Se um novo personagem/log exigir Basic/Intricate real, esta constante (`LIFE_IMBUEMENT_SLOTS`/`MANA_IMBUEMENT_SLOTS` em `js/unified-classification-engine.js`) precisa ser revisitada.

- **D-021 — Minor charms de leech por mob:** bônus de leech a nível de mob só pode vir de `Vampiric Embrace` ou `Void’s Call`. `Vampiric Embrace` aumenta Life Leech em +1,6%, +2,4% ou +3,2%. `Void’s Call` aumenta Mana Leech em +0,8%, +1,2% ou +1,6%. Somente um mob pode possuir bônus de Life Leech e somente um mob pode possuir bônus de Mana Leech. O mesmo mob nunca pode possuir os dois bônus ao mesmo tempo: se um mob tem `Vampiric Embrace`, ele não tem `Void’s Call`; se tem `Void’s Call`, ele não tem `Vampiric Embrace`. Uma hipótese que exige os dois bônus no mesmo mob é mecanicamente inválida.

- **D-021a — Detecção de mob candidato a minor charm por evidência turn-local:** qual mob é candidato a minor charm (D-021) deve ser determinado por evidência turn-local, não por uma varredura cega a mob na sessão inteira: para cada turno já resolvido sem depender de leech (turno-ouro) cujo componente atinge 2 ou mais mobs distintos, comparar a razão `leech / leechDamageBasis(hit)` de cada mob contra a mediana dessa razão nos demais mobs do MESMO turno/componente (leave-one-mob-out — dentro do mesmo turno/componente, `N_leech` e a taxa base do personagem são idênticos para todos os hits por construção, então qualquer desvio só pode vir de um bônus de mob real). A razão DEVE usar `leechDamageBasis` (que já divide por Prey Bonus e `utevo grav san`), nunca o dano exibido bruto — um mob com Prey Bonus ativo na maioria dos hits produz um desvio de razão que não é minor charm se comparado por dano bruto. Um mob cujo desvio agregado (mediana dos deltas turno-a-turno, com evidência mínima de hits e turnos distintos) é consistentemente positivo e destacado num canal é candidato a minor charm daquele canal; a busca de base×bônus (D-020/D-021) testa bônus apenas nos mobs candidatos identificados, não em todo mob presente na sessão. **Uma vez satisfeito esse gate turn-local, a busca conjunta de C-006 deve avaliar o candidato na grade oficial de base×bônus contra a sessão inteira; ela não pode reaplicar um segundo piso fixo de quantidade de contradições corrigidas para descartar o candidato.** Quando nenhum mob atende ao limiar mínimo de evidência (incluindo sessões sem turnos co-localizados possíveis, como boss único), o resultado é ausência de `vampiricMob`/`voidsMob`, não um candidato forçado. Um mob só é elegível como candidato se estiver presente na tabela de mods do regime da sessão (D-016) — isso exclui bosses (nunca presentes nessas tabelas, D-006) — e `bloodjaw` é excluído explicitamente mesmo estando presente na tabela pós-cutoff (entrada manual, não vem do bestiário real). Casos-prova do gate único: em `serverlog6 07:11:12`, `Vampiric Embrace +3,2%` no raubritter skirmisher faz `724`/Life `400` fechar `N=1`; em `serverlog8 07:22:57`, o mesmo charm faz `813`/Life `449` fechar `N=1`.

  **Candidato aprovado no gate não pode ser descartado por falta de observação-ouro
  própria.** O gate turn-local e a observação-ouro com `N` conhecido são canais de evidência
  distintos e de densidades muito diferentes: o primeiro consome qualquer componente
  co-localizado de turno resolvido; o segundo exige turno-ouro. Uma sessão pobre em
  turnos-ouro pode aprovar um mob no gate e mesmo assim não ter nenhuma observação-ouro
  daquele mob — e nesse caso a busca conjunta é **cega**, porque todo bônus da grade empata
  em zero melhoria. O motor não pode cruzar os candidatos do gate com os mobs observados e
  deixar o candidato cair silenciosamente. Quando o mob candidato não tem observação-ouro, o
  nível do bônus vem do próprio delta turn-local, convertido **por observação** —
  `bônus ≈ delta_i / areaFactor(N_i)`, agregado pela mediana, nunca com um `N` fixo, porque
  `areaFactor` varia de `0,25` (N=4) a `0,136` (N=25) dentro da mesma sessão e um `N` único
  desloca a estimativa em um degrau inteiro da grade. A estimativa só fixa nível quando está
  a no máximo metade da distância até a fronteira de decisão entre os dois valores vizinhos
  da grade (`|b − g₁| ≤ |g₁ − g₂| / 4`); fora disso o nível fica **indeterminado** e nenhum
  charm é fixado. Ausência de charm deve registrar qual dos dois motivos ocorreu: candidato
  ausente ou nível indeterminado. Caso-prova: `uhax 3` tem duas sessões do mesmo personagem
  na mesma hunt; S0 (226 turnos-ouro) infere `Vampiric Embrace +3,2%` em `darklight matter`
  por pontuação, e S1 (46 turnos-ouro) aprova o mesmo mob no gate (delta `0,00606` contra
  `0,00616` de S0) mas não tem observação-ouro dele. A conversão por observação dá `0,03176`
  em S0 e `0,03197` em S1 — ambas a menos de `0,0003` do valor `0,032` da grade, contra
  `0,008` até o vizinho `+2,4%`. Sem esta regra, S1 reportava ausência de charm e subestimava
  o Life Leech de `darklight matter` em 3,2 pontos percentuais.

  Duas hipóteses foram levantadas e **refutadas** nessa investigação; não repetir. (1)
  `manaBase = 0,1725` em vez de `0,17` para `uhax 3`, que faria um turno isolado fechar sem
  o `+1` de mana: o ranking do próprio pipeline mostra `0,17` com **1507 exatos / 73
  contradições** em S0 (1714 observações) contra `0,1725` com **664 exatos / 49
  contradições**, e em S1 `0,17` com 199 exatos / 0 contradições contra 77 exatos — era
  overfit de um turno contra 1941 observações. (2) Medir o efeito de um setup injetando
  `options.leechSetup` no motor: **método inválido**, porque essa opção desliga o pipeline de
  leech-ouro (`shouldGoldInferLeech`), mudando duas coisas ao mesmo tempo e reportando
  falsamente "zero turnos alterados".

  **Golpe marcado por Bounty no gate (22/Nov/2026, change `fix-bounty-mob-mana-charm-detection`).**
  O gate turn-local consome os golpes marcados por Bounty Talisman (D-010g/D-022b) **no canal de
  mana**, com a razão `mana / leechDamageBasis(hit)`, que já divide pelo multiplicador de Bounty
  Damage. Enquanto esse nível é `unknown`, a base do golpe marcado é 0 e ele fica fora da mana; em
  sessão de 30/Nov a 14/Dez/2026 a base é o dano mostrado e ele entra (D-030a). No
  canal de **vida** o golpe marcado continua fora do gate, porque o Bounty Life infla a vida e
  viraria um Vampiric Embrace falso (D-022b). Antes, o golpe marcado saía dos dois canais, e um mob
  com 100% dos golpes marcados sumia do gate (`no_turn_local_candidate`). Caso-prova: `drone
  darklight` S0 (`05/Out/2026`, log do ranking `2021672d`, Bounty Damage forte), onde o `darklight
  emitter` é a criatura do Bounty e tem `Void's Call +1,6%`. Sem o golpe marcado no gate, o voto
  compensava subindo a mana de todos para 17,5% (504 exatos, 1765 abaixo e 104 acima), e 10 turnos
  ficavam sem classificação. Com ele, o setup é mana 16% + `Void's Call +1,6%` no emitter, a mana da
  sessão fecha 2420 exatos, 61 abaixo e 2 acima, e os 10 turnos resolvem.

  **Desempate do nível do charm (22/Nov/2026, decisão do usuário).** Na busca conjunta de C-006,
  para cada taxa base, o nível do charm de cada mob candidato é escolhido nesta ordem: mais
  contradições corrigidas, depois mais encaixes dentro da tolerância, depois **mais encaixes
  exatos** (D-023/D-024). Se dois níveis do mesmo mob empatam também em exatos, vence o **nível mais
  alto** da grade (`+3,2%` de Vampiric Embrace, `+1,6%` de Void's Call), que é o mais provável no
  jogo (fato do usuário). Empate entre mobs diferentes mantém o mob já escolhido. É a mesma ordem
  que o voto de C-006 (08/Nov/2026) já usa para a taxa base: a tolerância só declara contradição.
  Antes, a escolha parava nos encaixes e vencia o primeiro nível da grade. No `drone darklight`
  S0, `+1,2%` e `+1,6%` empatavam em 98 contradições corrigidas e 99 encaixes, e ganhava `+1,2%`
  com 33 exatos contra 99. O desempate muda 26 canais em 302 sessões do corpus, quase sempre para
  o nível de mais exatos, e o empate total não ocorre no corpus nem nos 19 logs do ranking: a
  última cláusula é guarda. Efeito registrado como pendência: em `ms boss` S19 (`11/Jun/2026`,
  pré-cutoff) a mana vai para 9%. Com o charm a `+1,6%` em toda base, o voto da taxa base, que
  ordena primeiro por encaixes, prefere 9% (80 encaixes, 106 acima). A causa é a ordem do voto da
  base, não o desempate do nível.

  **Exatos antes da folga (28/Dez/2026, change `prefer-exact-leech-over-near-fits`, decisão do
  usuário).** Emenda a ordem do parágrafo anterior: mais contradições corrigidas, depois mais encaixes
  **exatos**, depois mais encaixes dentro da tolerância e, no mesmo mob, o nível mais alto. Errar por 1
  é o efeito esperado de um nível vizinho na grade, então a tolerância não separa os níveis. Caso-prova:
  envio `7e70398e` (`ranking rp dez07`), Void's Call do converter: `+1,6%` com 627 exatos vence `+1,2%`
  com 537, que ganhava por encaixes na tolerância.

- **D-022 — Leech efetivo por hit:** para cada hit, o classificador deve calcular separadamente `lifeLeechEfetivo` e `manaLeechEfetivo`. O `lifeLeechEfetivo` é igual ao Life Leech base do personagem somado ao bônus de `Vampiric Embrace` apenas se o mob atingido for o mob marcado por esse minor charm. O `manaLeechEfetivo` é igual ao Mana Leech base do personagem somado ao bônus de `Void’s Call` apenas se o mob atingido for o mob marcado por esse minor charm. Vida e mana devem ser avaliadas separadamente; a soma `lifeLeech + manaLeech` pode ser usada apenas como fallback diagnóstico, pois os bônus de mob podem afetar vida e mana em mobs diferentes.

```text
lifeLeechEfetivo(hit) = lifeLeechPersonagem + bonusVampiricEmbrace(mobDoHit)
manaLeechEfetivo(hit) = manaLeechPersonagem + bonusVoidsCall(mobDoHit)

se bonusVampiricEmbrace(mob) > 0:
    bonusVoidsCall(mob) = 0

se bonusVoidsCall(mob) > 0:
    bonusVampiricEmbrace(mob) = 0
```

- **D-022a — Perk pré-cutoff de Mana Leech em hits com Expose Weakness:** existe
  um perk **opcional** que, em sessões anteriores a `16/Jun/2026`, dá `+2` pontos
  percentuais na taxa efetiva de Mana Leech de cada hit marcado no Server Log com
  `increased damage by Expose Weakness`. O bônus é somado depois da base do
  personagem e do eventual `Void's Call`, antes da diluição por
  `areaFactor(N_leech)`. Ele não altera Life Leech e não existe em `16/Jun/2026`
  ou depois.

  **O perk é opcional, então sua presença é INFERIDA por sessão**, junto com a
  base e o minor charm, na mesma busca conjunta e com o mesmo comparador
  (o voto de C-006: mais exatos entre as hipóteses sem mais contradições que a
  vencedora por encaixe dentro da tolerância) — nunca por data, vocação, fixture ou limiar
  próprio. As duas hipóteses (`com perk` e `sem perk`) são pontuadas contra as
  observações-ouro da sessão e a melhor vence. A **hipótese neutra é `sem perk`**:
  leech observado pode ser truncado para baixo, nunca para cima, portanto só
  "observado ACIMA do esperado pela base" é prova positiva do perk, e empate exato
  mantém o perk desligado. Setup desconhecido implica `sem perk`.

  A base inferida e a validação por hit precisam usar **o mesmo modelo de taxa**:
  se a inferência escolhe `com perk`, a validação cobra o bônus; se escolhe
  `sem perk`, não cobra. Inferir a base sem o bônus e cobrá-lo na validação faz a
  base absorver o efeito do perk e o hit ser cobrado duas vezes.

```text
se dataSessao < 16/Jun/2026 e sessao.perkManaLeechEW e hit.exposeWeakness:
    manaLeechEfetivo(hit) =
        manaLeechPersonagem + bonusVoidsCall(mobDoHit) + 0.02
senão:
    manaLeechEfetivo(hit) =
        manaLeechPersonagem + bonusVoidsCall(mobDoHit)
```

  Decisão de domínio confirmada pelo usuário em `31/Jul/2026` (existência do
  bônus) e em `06/Ago/2026` (o bônus vem de perk opcional e precisa ser
  inferido). Casos-prova do **perk presente**: `essence` S0, onde `com perk`
  vence com base `20,25%`, `ok=211` e `high=34`, contra `ok=96` e `high=152` de
  `sem perk`. Casos-prova do **perk ausente**: `bakradrone` S0, onde `sem perk`
  vence com base `16,50%`, `ok=396`/`exact=290`, contra `ok=150`/`exact=101` de
  `com perk`; e `jaded` S6, `ok=698` contra `ok=356`. Note que em `bakradrone` a
  hipótese `com perk` produz MENOS contradições (`high=0` contra `15`) e ainda
  assim perde: contradição não é o critério, confirmação positiva é.

  Casos-prova de classificação: `ms boss` S14 `17:10:31` permanece
  `A0 + Great Fireball 8` e S22 `19:00:26` permanece `A0 + Great Fireball 6`;
  S14 `17:10:33` continua `A1 + Great Fireball 7`, porque o primeiro hit sem EW
  confirma `N_leech=1` por mana (`18` observado/esperado) e contradiz
  `N_leech=8`, enquanto o sufixo confirma `N_leech=7`. Em `uhax 3` S1
  `13:36:13`, o AA marcado tem EW; a taxa efetiva de Mana só é 19% se o perk
  tiver sido inferido nessa sessão, e Mana 24 observado é capped-low de qualquer
  forma, portanto não discrimina nível de Bounty.

  **Origem do perk: Drain Body (passiva pré-cutoff; declarado em 07/Out/2026, decisão do
  usuário).** Drain Body I/II/III soma, por criatura, **+1/+2/+3 pp de Mana Leech** em
  criatura com Expose Weakness e **+3/+4/+5 pp de Life Leech** em criatura com
  **Sap Strength**. A metade de mana é o que esta regra modela (o `+2` é o tier II).
  **A metade de vida é declarada e NÃO modelada:** o Server Log só mostra Sap pelo ataque
  recebido (`... damage reduction by Sap Strength`), por nome de mob e não por indivíduo, então
  a vida da sessão tem dois patamares reais e nenhuma taxa única de C-006 fecha os dois.
  Medido em `mazzerinbarrage` S0/S1/S3 e `mk` S2 (pré-cutoff): 0,5075 e 0,5475 (+4 pp, tier
  II), com mana idêntica no mesmo hit. Os hits do patamar alto têm Sap visível no mesmo nome
  em ±10 s em 332/342 e 487/489 casos. `mazzerinbarrage` S13 (09/Jul, pós-cutoff) não tem Sap
  e tem um patamar só. Turnos que quebram por isso ficam **sem classificação ou errados por
  mecânica legada**, não viram alvo. Exemplo: com a mana a 16,25% (change
  `fix-leech-base-vote-exact-fit`), `mazzerinbarrage` `07/Jun/2026` `22:22:18` fica sem
  classificação e `22:22:20` herda uma granada falsa
  (`reports/fix-leech-base-vote-exact-fit/3.2-patamares-de-vida.md`). Antes de suspeitar de
  outra causa para vida acima do esperado em sessão pré-cutoff, procurar linhas de Sap.

- **D-022b — Bounty Talisman: bônus aditivo de Life Leech por hit:** o efeito
  `Life Leech From Task Creatures` usa a mesma grade discreta de D-010g, mas
  possui nível de sessão próprio. O nível de Life Leech NÃO é copiado,
  restringido nem desempatado pelo nível de dano.

  Para hit marcado com Bounty e nível de Life Leech conhecido, o bônus **soma**
  à taxa de vida, depois da base e do eventual `Vampiric Embrace`, antes de
  `areaFactor(N_leech)` e do `CEIL`. Ele não multiplica a base nem o charm:

```text
lifeLeechEfetivo(hit marcado) =
    lifeLeechPersonagem + bonusVampiricEmbrace(mobDoHit) + bountyLifeBonus

lifeLeechEfetivo(hit sem marca) =
    lifeLeechPersonagem + bonusVampiricEmbrace(mobDoHit)
```

  **Medição que fixou a forma aditiva (27/Nov/2026, change
  `bounty-life-leech-additive`).** Até essa data esta regra era multiplicativa,
  `(lifeLeechPersonagem + bonusVampiricEmbrace) × (1 + bountyLifeBonus)`. O dono do log
  `drone bounty` informou o nível de Life do talisman: **2,5% (nível 0)**. Com life 50%,
  mana 16,25%, `Vampiric Embrace +3,2%` em `converter` e Damage 25, os 421 hits marcados de
  `converter` com linha de vida e mana (base `CEIL(dano / 1,125)`, `N_leech` tirado da mana)
  dão:

| forma | taxa | exatos (421) | vida acima do previsto | exatos com `N_leech ≤ 4` (73) |
|---|---|---|---|---|
| sem bônus | 0,532 | 8 | 400 | 1 |
| multiplicativa | 0,5453 | 22 | 374 | 0 |
| **aditiva** | **0,557** | **280** | 103 | **53** |

  A varredura da taxa de 0,500 a 0,560 tem o pico exato em 0,557. A forma multiplicativa só
  fecharia 0,557 com `Vampiric Embrace` de 4,34%, que não está na grade. Ressalva: a medição
  depende do `+3,2%` em `converter` (D-021a, voto apertado), porque os hits sem marca desse mob
  não chegam ao piso. Corroboração: em `drone ingol` a forma multiplicativa cravava Life nível 5
  (`0,50 × 1,05 = 0,525`); a mesma taxa na forma aditiva é `0,50 + 0,025`, o nível 0 informado.

  O efeito não altera `lifeBase`, `manaBase`, `Void's Call`, Mana Leech nem o
  bônus pré-cutoff de EW. A inferência global deve avaliar conjuntamente
  `(lifeBase, Vampiric por mob, bountyLifeLevel)` sobre dano já normalizado por
  D-010g (em sessão de 30/Nov a 14/Dez/2026, sobre o dano mostrado e sem esperar o
  nível de Bounty Damage, D-030a); o gate turn-local de D-021a deve consumir razões normalizadas ou
  excluir temporariamente hits marcados, para não converter Bounty em minor
  charm falso.

  Quando o mob candidato a `Vampiric Embrace` é o mesmo mob que carrega a marca,
  bônus de charm e Bounty Life somam no mesmo leech e a avaliação conjunta não
  os separa só com hits marcados: na forma aditiva `v + t` é colinear (em `drone bounty`,
  `+3,2% + nível 0` e `+1,2% + nível 4` dão a mesma taxa 0,557). Somente hits **sem marca**
  desse mob medem o charm. Eles só discriminam acima do mesmo piso de evidência de D-021a (≥20
  observações de vida sem marca do mob, em ≥3 turnos distintos); abaixo dele o
  nível de Life fica `unknown`, e com ele o canal de **vida** dos hits marcados
  se abstém na validação (o de mana continua valendo). Caso medido: `drone
  bounty` S0, com Damage 25: `converter` tem 3 hits de vida sem marca, abaixo do piso, e o
  motor não crava o nível de Life mesmo com o nível 0 conhecido pelo dono do log (o motor não
  recebe o nível do usuário). Histórico: na forma multiplicativa o ranking chegou a cravar L44
  e L52 (`+19,25%`), níveis refutados pelo dono do log; esta trava nasceu disso.

  Empate, evidência apenas capped-low/overkill ou ausência de intervalo finito
  deixam o nível `unknown`. Nesse estado o Bounty não pode ser usado como veto
  duro de cardinalidade. Caso-prova: depois de fixar Damage nível 26,
  `uhax 3` S1 infere Life nível 1 (`+3%`) pelos quatro AAs unitários
  `(dano, vida) = (155,47), (246,75), (136,42), (218,66)`. Com a base inteira de D-023
  (`CEIL(dano / 1,1275)` = 138, 219, 121, 194) e life 31%, a taxa precisa cair em
  `(0,3388; 0,3402]`, e só `0,31 + 0,03 = 0,34` está nesse intervalo. (Na forma
  multiplicativa o mesmo caso cravava nível 14, `0,31 × 1,095 = 0,33945`; os dois modelos
  fecham os quatro AAs, então este caso não separa as formas, só fixa o nível de cada uma.)
  O Terra Wave marcado `13:39:15` (dano 1598, `N_leech = 7`) fecha vida 111 nas duas formas.
  O restante do setup permanece `lifeBase=31%`, `manaBase=17%`,
  `Void's Call +1,6%` em `darklight striker` e `Vampiric Embrace +3,2%` em
  `darklight matter`. O mob marcado por Bounty, `walking pillar`, **não** tem
  minor charm algum — é isso que este caso-prova fixa, e não a ausência de
  `Vampiric Embrace` na sessão. (A redação anterior dizia apenas "nenhum
  `Vampiric Embrace` em `walking pillar`" e foi lida por engano como se S1 não
  tivesse o charm em mob nenhum; ver D-021a.) O AA
  marcado `13:36:13`, dano exibido 155, fecha
  `CEIL(CEIL(155/1,1275) × (0,31 + 0,03))=CEIL(138 × 0,34)=47` de vida. O hit possui EW, então a Mana
  efetiva é 19% se o perk de D-022a tiver sido inferido nessa sessão e 17% caso
  contrário; nos dois casos Mana 24 observado é capped-low
  (`CEIL((155/1,1275) × 0,19)=27` e `CEIL((155/1,1275) × 0,17)=24`), portanto
  compatível mas não discriminante de nível de Bounty.

- **D-023 — Fórmula de diluição do leech por quantidade de hits:** para um componente que produziu `N_leech` hits principais elegíveis, o leech de cada hit deve ser calculado com o fator `areaFactor(N_leech) = (0,1 × N_leech + 0,9) / N_leech`, equivalente a `0,1 + 0,9 / N_leech`. O leech é arredondado para cima **duas vezes**: primeiro o leech cheio do hit (`CEIL(base × taxa)`), depois a diluição pela área (`CEIL(cheio × areaFactor(N_leech))`). A base é inteira: quando o dano exibido carrega multiplicadores finais que não entram no leech (prey, `utevo grav san` e Bounty fora da janela de 30/Nov a 14/Dez/2026 (D-030a), Protector, classe de bestiário), `base = CEIL(dano exibido ÷ produto desses multiplicadores)`; sem nenhum deles, a base é o próprio dano. Para `N_leech = 1`, o fator é `1`. `N_leech` é a quantidade de hits principais elegíveis do componente, independentemente de esses hits estarem em mobs diferentes ou no mesmo mob. É proibido interpretar `N_leech` como quantidade de mobs distintos.

```text
areaFactor(N_leech) = (0.1 × N_leech + 0.9) / N_leech
areaFactor(N_leech) = 0.1 + 0.9 / N_leech

base = danoReal                         (sem multiplicador fora do leech)
base = CEIL(danoReal / P)               (P = produto dos multiplicadores fora do leech)

vidaObservada = CEIL(CEIL(base × lifeLeechEfetivo) × areaFactor(N_leech))
manaObservada = CEIL(CEIL(base × manaLeechEfetivo) × areaFactor(N_leech))

N_leech = 1  → 1.000000
N_leech = 2  → 0.550000
N_leech = 3  → 0.400000
N_leech = 4  → 0.325000
N_leech = 5  → 0.280000
N_leech = 6  → 0.250000
N_leech = 7  → 0.228571
N_leech = 8  → 0.212500
N_leech = 9  → 0.200000
N_leech = 10 → 0.190000
```

  **Os dois arredondamentos são medidos (08/Nov/2026, decisão do usuário).** O TibiaWiki
  (seção *Mana Leech* de *Formulae*) dá um arredondamento só,
  `CEIL(dano × taxa × (0,1N + 0,9) / N)`; o fator de área e o arredondamento por criatura
  coincidem com esta regra, falta o arredondamento do leech cheio. Exemplo: `15 sept` S0
  `03:23:39`, `darklight source` 1218, vida 50,75%, Divine Caldera em 4 alvos: leech cheio
  `618,135`; um arredondamento dá `CEIL(618,135 × 0,325) = 201`; dois dão
  `CEIL(619 × 0,325) = 202`; o log mostra **202**. Contagem hit a hit nas sessões de
  `16/Jun/2026` em diante sem mais de um setup (C-006a), `N ≥ 2`, sem overkill nem Bounty, só
  onde as duas contas divergem: vida **2.216** acertos dos dois arredondamentos contra **0** do
  arredondamento único; mana **3.194** contra **24**, com a taxa escolhida pelo voto de C-006.
  A medição favorecia o arredondamento único (`N` e taxas vinham do motor que o usava). Com a
  conta de dois passos, todo encaixe dentro da folga vira exato: `crypt` vida 51,5% 3.450 de
  3.450 (antes 3.110) e mana 16,25% 3.528 de 3.562 (antes 3.253); `mazzerinbarrage` S13 vida
  378 de 378 (antes 340) e mana 344 de 344 (antes 316).

- **D-024 — Candidato de cardinalidade por leech:** para cada hit com leech associado, o classificador deve testar candidatos inteiros de `N_leech`. Um hit aceita determinado `N_leech` quando o leech observado de vida e/ou mana é compatível com a conta de D-023, `CEIL(CEIL(danoReal × leechEfetivo) × areaFactor(N_leech))`. Quando não há overkill, `danoReal` pode ser o dano exibido no Server Log. Quando há overkill, o dano exibido não deve ser usado como limite superior; deve-se reconstruir o intervalo de dano real por D-025. `N_leech` nunca deve ser calculado por contagem de mobs distintos.

```text
para N_leech em 1..Nmax:
    F = 0.1 + 0.9 / N_leech

    vidaEsperada = CEIL(CEIL(dano × lifeLeechEfetivo) × F)
    manaEsperada = CEIL(CEIL(dano × manaLeechEfetivo) × F)

    se vidaEsperada == vidaObservada:
        hit aceita N_leech por vida

    se manaEsperada == manaObservada:
        hit aceita N_leech por mana
```

- **D-024a — Proibição de N por mob distinto:** é mecanicamente inválido reduzir `N_leech` porque dois ou mais hits do componente possuem o mesmo nome de mob, parecem atingir o mesmo alvo, ou pertencem à mesma criatura. O classificador não deve contar mobs distintos para o cálculo de leech; deve contar hits principais elegíveis do componente. Uma implementação ou revisão que rejeite `N_leech = k` com o argumento “os hits são no mesmo mob” viola esta regra.

- **D-024b — Alvo invisível (10/Nov/2026, aprovada pelo usuário):** uma criatura que não toma dano (ex.: o mushroom invocado pelo Bakragore, o decaying totem da hunt de jaded roots) entra na diluição do leech por área (D-023) sem aparecer no Server Log. Ela só é reconhecida **depois** da escolha da partição: um bloco de área da partição escolhida cujos hits fecham vida e mana exatas (D-024) com `N_leech = hits visíveis + 1`, e não com `N_leech = hits visíveis`, é marcado como diluído por alvo invisível. A marcação explica a diferença do leech e **nunca** muda partição, rótulo nem cardinalidade; na busca de partição, `N_leech` maior que os hits visíveis continua exigindo charm que matou (S-014e).

  Por que só depois da escolha (medido em 10/Nov/2026, variante `invisibleTarget` do audit, sobre o encaixe exato): aceitar `hits + 1` dentro da busca faz uma partição errada, em que um bloco perdeu um hit para outro componente, fechar exata como se houvesse um alvo invisível. A hipótese foi aceita centenas de vezes por sessão em **todas** as sessões (`crypt` 3.202, `15 sept` S0 869, contra 685 em `thunder arrow`) e custou 7 turnos perdidos e 16 trocados no recorte pós-16/Jun. Sobre a partição final, só `thunder arrow` S0 (15 blocos, `18:51`–`18:57`) e `moonsilver` S0 (7 blocos, `05:21`–`05:23`) concentram blocos que fecham apenas com `+1`. Caso-prova: `thunder arrow` S0 `18:55:38`, Divine Barrage de 4 hits, `769` com vida `108` e mana `35` fecha exato com `N_leech = 5` (com 4 daria `126`/`41`).

- **D-025 — Reconstrução de dano real por leech:** em hits de overkill, o dano exibido no Server Log pode ser menor que o dano real usado no cálculo de leech. Nesses casos, o leech absoluto deve reconstruir um intervalo possível de dano real. A hipótese de `N_leech`, componente e setup de leech só é válida se o intervalo reconstruído existir e se o dano exibido for menor ou igual ao máximo possível desse intervalo.

```text
R = leech observado
Dreal = dano real usado no cálculo
L = leech efetivo
F = areaFactor(N_leech)

R = CEIL(Y × F),  Y = CEIL(Dreal × L)     (Y = leech cheio, inteiro; D-023)

Y_min = FLOOR((R - 1) / F) + 1
Y_max = FLOOR(R / F)
(sem Y inteiro em [Y_min, Y_max] ⇒ hipótese inválida)

Dreal_min = FLOOR((Y_min - 1) / L) + 1
Dreal_max = FLOOR(Y_max / L)
```

Se houver vida e mana:

```text
intervaloVida = [Dvida_min, Dvida_max]
intervaloMana = [Dmana_min, Dmana_max]

intervaloFinal = interseção(intervaloVida, intervaloMana)
```

Validação:

```text
hit válido se intervaloFinal não estiver vazio
hit inválido se danoMostrado > Dreal_max
hit overkill provável se Dreal_min > danoMostrado
overkillMinimo = Dreal_min - danoMostrado
```

- **D-026 — Proibição de razão sob overkill:** em hits de overkill, é proibido usar `leech / danoMostrado` como razão comparativa, porque o denominador está truncado. Nesses casos, somente o leech absoluto e os intervalos de dano real reconstruídos por D-025 são válidos. Esta regra preserva D-011, D-013 e D-018, mas amplia D-019: o leech absoluto não serve apenas para detectar outlier de AA; ele também serve para validar a cardinalidade `N_leech` de blocos candidatos.

- **D-027 — Associação de leech ao hit ofensivo:** linhas `You were healed for X hitpoints` e `You gained Y mana` só podem ser associadas ao último hit ofensivo principal elegível do mesmo timestamp ou da sequência imediata compatível. `You healed yourself` não é Life Leech ofensivo. `You gained mana` precedido por uso de mana potion não é Mana Leech ofensivo. `damage reflection`, `wound charm`, `overpower charm` e dano de field/DoT (M-038) não são hits principais para cardinalidade de componente e não devem consumir o pareamento de leech do hit principal.

- **D-028 — Independência entre leech e mitigação física:** a análise de cardinalidade por leech não depende da reversão de armor, mitigation ou physicalDmgMod. Esses dados podem ajudar a comparar originais físicos, mas não são pré-condição para testar `areaFactor(N_leech)`, CEIL, vida e mana observadas e reconstrução de `Dreal` em overkill. A ausência de armor, mitigation, physicalDmgMod ou originais físicos (inclusive no regime pós-16 de junho de 2026, D-016) **não desativa** a cardinalidade por leech: ela apenas remove o eixo físico como evidência adicional. `N_leech` é a quantidade de hits principais elegíveis do componente; não depende de armor, mitigation ou physicalDmgMod e não é quantidade de mobs distintos (D-024a/S-014a/S-014b).

- **D-029 — Leech por cardinalidade é independente do tipo de componente:** a fórmula de leech por `N_leech` (D-023/D-024) e a consistência de leech como fronteira (S-014/S-018) devem ser aplicáveis a **qualquer** componente que produza hits principais elegíveis: AA single-target, AA de área, spell, runa ou granada. A topologia e o nome da ação podem validar ou invalidar uma hipótese posteriormente (Fase 2), mas **não podem impedir** o teste de leech do bloco candidato. Em particular, a **consistência do canal de vida** (life-leech) é evidência de segmentação como qualquer outra: um componente tem comportamento de life-leech coerente, então a transição onde o life-leech **liga** — um prefixo contíguo de hits principais não-overkill sem life-leech seguido de um sufixo com life-leech presente e consistente — é uma fronteira entre dois componentes, mesmo quando o mesmo mob aparece nos dois lados (mob alvo igual com comportamento de leech diferente **reforça** a fronteira, D-024a). O cap de HP (life-leech zera no fim do sufixo porque a vida já está cheia) não cria fronteira: só a transição `0 → presente` no prefixo conta.

- **D-030 — Fallback global de `utevo grav san` por dano/leech:** o tier de dano
  de `utevo grav san` é único por sessão e pertence à grade finita `+8%`, `+10%`
  ou `+12%`. O fallback desta regra e a remoção de `(1+b)` da base de leech valem
  só para sessão datada até 29/Nov/2026 ou sem data; a partir de 30/Nov/2026 vale
  D-030a. Override explícito tem precedência; sem override, dano de charm
  comparável dentro/fora das janelas `cast..cast+5s` permanece a testemunha
  primária. O fallback desta regra só pode rodar quando existe ao menos um cast
  e **zero** procs internos com baseline externo comparável para a mesma chave
  `mob × prey-state × charm`; testemunha comparável que empata, conflita ou não
  fecha tier mantém o setup desconhecido e não pode ser encoberta pelo fallback.

  Na ausência real de testemunha comparável, o motor deve inferir o tier pelo
  fato mecânico de que Grav San aumenta o dano mostrado, mas **não** aumenta as
  taxas de life/mana leech: para o modo ativo do tier `b`, a base de leech remove
  `(1+b)` do dano mostrado, além dos demais multiplicadores finais conhecidos;
  para o modo inativo, não remove. O bootstrap de `leechSetup` usado nessa
  comparação não pode receber hits de janelas cujo tier ainda esteja pendente.
  Somente componentes já resolvidos sem depender de leech, com ação, limites e
  `N_leech` congelados antes do teste, podem votar; testar um tier não pode
  mover fronteira, renomear ação nem alterar cardinalidade (C-005/C-006).

  Vida e mana são avaliadas separadamente com a tolerância já normativa de
  D-024. Em cada componente e tier, os modos ativo/inativo são ordenados
  lexicograficamente por: menos contradições (`observado > esperado` além da
  tolerância), mais fits, mais fits exatos e menor soma de resíduos dos fits.
  `capped_low` (`observado < esperado`) e canal ausente são neutros. O tier só é
  elegível naquele componente quando o modo ativo tem zero contradições, ao
  menos um fit e vence estritamente o inativo; entre tiers elegíveis, o melhor
  único recebe **um voto do componente**. Empate local gera abstenção. Hit
  principal overkill permanece no `N_leech` congelado (D-024a), mas seu dano
  truncado não produz fit/resíduo para este voto; proc anexo não vota nem
  incrementa `N_leech` (C-008).

  O tier global só é aceito com maioria estrita dos votos discriminantes por
  componente, todos com peso igual. Ausência de votos, empate ou pluralidade
  sem maioria mantém `bonus=0`; é proibido desempatar por quantidade de hits,
  erro agregado ou tamanho de AoE. Depois de um vencedor, refinamentos
  dependentes do multiplicador e a passada final são repetidos com o setup
  global fixo, preservando a decisão `gravSanActive=true/false` por componente
  da V18. Caso-prova da inferência: `logs/jaded Server Log.txt` +
  `logs/jaded Local Chat.txt`, sessão salva `10/Jun/2026`, deve inferir `+10%`
  sem charm comparável; no componente de granada de `21:01:52`, a mana normal
  `34,34,32,32,34,34` produz seis fits exatos sob `10%`, enquanto `8%` e `12%`
  só passam dentro da tolerância. Revisão humana de 29/Jul/2026 aprovou o
  resultado final `A8 + Divine Caldera 7 + Divine Grenade 7`: `seq 3894`
  pertence à Caldera e os sete hits da granada estão em `:53`. O flag falso de
  overkill em `seq 3894` continua sendo uma limitação separada do parser e não é
  corrigido por esta regra.

  **O voto da taxa segue o tapete do componente (26/Dez/2026, change `fix-paladin-leech-setup-votes`,
  decisão do usuário).** Na observação-ouro de leech (C-006), a base remove `(1+b)` conforme o modo
  `gravSanActive` que a V18 decidiu para aquele componente, e não em todo golpe dentro da janela. Quando os
  dois modos passam na conferência de dano e há golpe principal na janela, o componente é evidência ausente
  (D-006) e não vota. Fora disso a base segue como antes. Não vale de 30/Nov a 14/Dez/2026, em que o leech
  segue o dano mostrado (D-030a). Casos-prova: envios do ranking `4856274a` (16/Dez/2026) e `d480b033`
  (15/Dez/2026), que passam a mana 16% e Void's Call +1,6%, com 35 e 27 golpes de vida acima do possível
  caindo para 0.

- **D-030a — `utevo grav san` de 30/Nov a 14/Dez/2026:** sessão cujo cabeçalho
  `Channel Server Log saved` tem data de 30/Nov/2026 a 14/Dez/2026 (corrigida por D-016a) segue o regime
  novo do tapete. Sessão até 29/Nov/2026, sessão a partir de 15/Dez/2026 e sessão sem data
  seguem D-030, V18 e D-030b (a UI recusa log sem data; o motor o mantém no regime
  anterior). No regime novo:

  1. **Leech segue o dano mostrado.** A base de leech não remove `(1+b)`, o `1,25` do prey, o
     bônus do Bounty nem o bônus de classe de bestiário (M-036a), em qualquer vocação; os demais divisores de D-023 continuam. Vale para todo uso da base: voto de setup, validação
     de bloco, minor charm e virtual de charm-kill.
  2. **Tamanho por charm; sem charm, pelo voto de resolução da janela.** O tier sai da
     testemunha de charm comparável de D-030, que continua primária, e conflito de charm
     continua deixando o tamanho desconhecido. O fallback por leech de D-030 não roda. Sem
     charm comparável, depois de inferir o eixo do AA (S-007b) e o pierce físico, o motor
     resolve os turnos com golpe dentro de `cast..cast+5s` com `bonus` 0 e com cada tier da
     grade (`+8%`, `+10%`, `+12%`) e adota o tier cuja contagem de turnos resolvidos é
     máxima, única e estritamente maior que a de `bonus = 0`. Empate ou nenhum ganho mantém
     `bonus = 0` (tamanho desconhecido). O tier é único na sessão.
  3. **Ligado por padrão.** Todo componente com golpe principal dentro de
     `cast..cast+5s` de um cast do dono fica com `gravSanActive = true`, sem comparar os
     dois modos. O desempate que prefere `gravSanActive = false` não vale. Exceção: componente
     sem prova de charm própria com golpe principal no mesmo segundo do cast testa os dois
     modos, porque server log e local chat não se ordenam dentro do segundo; em empate de
     validação fica ligado.
  4. **Prova de charm.** Proc de charm de dano fixo dentro da janela (curse, poison,
     freeze, enflame, zap, divine wrath, wound, overpower ou overflux), sem ter matado o
     mob, é prova de "sem bônus" quando iguala o controle de fora da janela na mesma chave
     `mob × prey × Bounty × charm`, e prova de "com bônus" quando vale
     `⌊controle × (1+b)⌋`. O charm pertence ao componente do golpe seguinte a ele na
     ordem do log (`seq`): nos 89 procs com ou sem bônus medidos nas sessões do regime
     novo, esse golpe é sempre no mesmo mob do charm.
  5. **Turno com prova de "sem bônus".** Só provas de "sem bônus" no turno: todos os
     componentes do turno na janela ficam com `gravSanActive = false`. Provas dos dois
     lados: fica desligado só o componente dono de uma prova de "sem bônus", e os demais
     ficam ligados. Componente dono das duas provas é reprovado
     (`grav_san_charm_proof_conflict`), e o turno fica sem classificação se nenhuma
     partição válida o evitar.

  Casos-prova: `forsaken 55dmg` S0 (02/Dez/2026), `18:12:32` ligado (curse 916 =
  ⌊818 × 1,12⌋) e `18:12:34` desligado (curse 818 = controle); a mana base é 16%, e não
  18%, que absorvia o tapete pela divisão da base. `inferniarch` S0 (03/Dez/2026), tier
  `+10%`, `23:37:50` desligado (freeze 533 e divine wrath 457 iguais aos controles).
  `rp weeper` S0 (02/Dez/2026), sem charm de dano: tamanho desconhecido, e não os `+12%`
  que o fallback dava com 1 voto em 44; o voto de resolução da janela empata (27 turnos com
  0%, 8%, 10% e 12%). Regra decidida pelo usuário em 04 e 05/Dez/2026.

  **Atualização de 09/Dez/2026** (change `vote-grav-san-tier-by-window-resolution`, decidida
  pelo usuário): `ranking rp dez02 a` S0 (02/Dez/2026) não tem charm nenhum, e com 0% a mesma
  flecha de fogo dá um original diferente por mob (10:28:59: ripper spectre 420 e
  arachnophobica 348 dão 362 e 360; com `+10%`, 328 e 328). O voto resolve 48 dos 48 turnos da
  janela com `+10%`, contra 34 (0%), 34 (`+8%`) e 37 (`+12%`), e 14 turnos saem da falta de
  classificação. `10:35:18` é o caso da exceção do segundo do cast: a flecha 370/308 só fecha
  sem tapete (O = 318 nos dois mobs).
  Desligar o turno inteiro contraria V18, que vale só até 29/Nov/2026.

  **Atualização de 17/Dez/2026** (decidida pelo usuário): a atualização do jogo de 15/Dez/2026
  desfez a mudança, e o prey de dano entra na janela. Nos envios do ranking de Gloom Pillars
  (RP 1304–1311), os golpes de AA dentro da janela do tapete que fecham a mana exata por um
  jeito só fecham pelo dano mostrado até 14/Dez (45, 83 e 74 contra 0–1) e pelo dano ÷ 1,12
  em 15 e 16/Dez (33, 32 e 37 contra 0–7). Caso-prova: 16/Dez `17:59:30`, wandering pillar
  `1006` → mana `36`, vida `120` só fecham com base `⌈1006 ÷ 1,12⌉ = 899` e N=6, e o turno é
  `A6 + Ethereal Barrage 6`. Prey: no envio de Ingol de 13/Dez, 13 golpes com prey só fecham
  pelo dano mostrado contra 1 só pelo ÷ 1,25 (27/Jun: 6 contra 259; 05/Out: 9 contra 224), e as
  contradições do setup caem de 11 para 0. Protector e Combat
  Mastery não têm evidência de mudança e seguem fora da base em qualquer data. O bônus de classe de
  bestiário também estava nesta frase e saiu em 27/Dez/2026 (abaixo).
  Trava: `tests/unified-leech-shown-damage-window.test.mjs`.

  **Atualização de 25/Dez/2026** (change `leech-shown-damage-for-bounty`, fato e decisão do usuário): o
  Bounty mudou junto com o tapete e o prey. No período, com o nível de Bounty Damage `unknown`, a vida e
  a mana do golpe marcado validam `N`, o golpe vota na taxa, e o Bounty Life (D-022b) é inferido; o teto
  e o ramo de mana de D-010g-1 não rodam. A reversão ao dano original continua dependendo do nível.
  Medido em `ranking knight dez11` S0 (11/Dez/2026, knight, `raubritter chastener`): mana 16% sobre o
  dano mostrado em 71 de 77 golpes de 1 alvo, nenhum acima; vida 54,5% (50% + 4,5% do nível 4) em 87 de
  88; o Bounty Damage real é o nível 22 (+11,75%), que o leech não desconta. Caso-prova: `09:45:04` →
  `A1` (`992`, vida `541`, mana `135`) `+ Fierce Berserk 6`, antes `A0 S7`; 21 turnos da sessão mudam
  assim. Druid, paladin, sorcerer e monk seguem a mesma regra, sem log real do período que confira.
  Trava: `tests/unified-bounty-leech-shown-damage.test.mjs`.

  **Atualização de 27/Dez/2026** (change `fix-monk-second-strike-and-class-leech`, decisão do usuário): no
  período, o bônus de classe de bestiário também fica na base do leech, em qualquer vocação. Nas cinco sessões
  medidas do período com bônus de classe, os golpes que fecham exatos, sobre os que cabem, passam de:

  | Sessão | Bônus | Taxas com e sem o desconto | Vida | Mana |
  |---|---|---|---|---|
  | `56d2bb5f`, monk, 08/Dez | Undead 2,3% | 53,25/16,25 → 52/16 | 50 → 139 de 139 | 35 → 71 de 71 |
  | `6adf8851`, druid, 10/Dez | Undead 2,5% | 31,75/17,5 → 31/17 | 562 → 655 de 655 | 610 → 710 de 710 |
  | `c1d74e48`, sorcerer, 10/Dez | Undead 2,5% | 25,75/9,25 → 25/9 | 35 → 64 de 64 | 66 → 71 de 71 |
  | `c79fb286`, druid, 11/Dez | Human 5,5% | 26,5/17,25 → 25/16,25 | 1247 → 2359 de 2362 | 2585 → 3553 de 3571 |
  | `uhax 4` S0, druid, 08/Dez | Human 5,5% | 26,5/17,25 → 25/16,25 | 1212 → 2506 de 2522 | 2351 → 3405 de 3456 |

  Fora do período, tirar o desconto piora 12 das 13 sessões conferidas (14/Out a 21/Nov e 16 a 26/Dez/2026), e a
  outra é inconclusiva. Caso-prova: `56d2bb5f` `19:41:51` → `A1` (`836`, vida `435`, mana `134`)
  `+ Chained Penance 6`, antes `A0 S7`. Paladin e knight seguem a mesma regra, sem log real do período que
  confira. Trava: `tests/unified-monk-second-strike.test.mjs`.

- **D-030b — Prova de charm no regime antigo do tapete:** em sessão até 29/Nov/2026 e
  em sessão sem data, a prova de charm de D-030a (item 4: mesma definição, mesmo dono
  pelo golpe seguinte na ordem do log) decide o modo **só do componente dono**, sem
  comparar os dois modos: prova de "com bônus" deixa `gravSanActive = true`, prova de
  "sem bônus" deixa `false`. Os outros componentes do turno seguem V18, e o leech
  decide. Componente dono das duas provas é reprovado (`grav_san_charm_proof_conflict`),
  como em D-030a. Sem prova, nada muda.

  Medição de 05/Dez/2026 em 58 sessões do regime antigo: dos 5088 componentes na
  janela, 10 ataques distintos saíam desligados contra uma prova de "com bônus", e nenhum
  saía ligado contra uma prova de "sem bônus". Casos-prova: `mazzerinbarrage` S6
  `22:34:57`, Great Fireball ligada (walking pillar 2973 com bônus); `thunder arrow` S0
  `18:50:55`, Divine Caldera ligada (oozing corpus 1929 com bônus). Em `mazzerinbarrage`
  S13 `01:24:31`, o Auto ataque segue o leech porque o charm do segundo pertence à
  Divine Caldera. Regra decidida pelo usuário em 05/Dez/2026, contra o charm mandar no
  turno inteiro, contra estender D-030a aos logs antigos e contra deixar como estava.


## 4. Formação dos turnos

- **T-001 — Ordem:** ordenar hits por timestamp e `seq`.
  - **T-001a — O timestamp observado é segundos do dia; a ordem cronológica é a ordem do
    log.** O `HH:MM:SS` do Server Log volta a zero quando a sessão atravessa a meia-noite,
    então ele **não** pode ser usado sozinho como chave de ordenação: os hits posteriores à
    virada seriam ordenados antes dos anteriores a ela, e a diferença temporal usada para
    formar turnos (T-002) ficaria negativa na emenda — o que funde no mesmo turno hits
    separados por quase 24 horas. A ordem cronológica real é a ordem das linhas do log, e o
    classificador deve derivar dela uma chave absoluta (`ts + 86400 × dias`), usada **apenas**
    para ordenar, para a aritmética de fronteira de turno e para a duração da sessão que divide
    as métricas por hora (AA/hora, Spell/hora): a duração soma `86400 ×` os dias atravessados
    entre o primeiro e o último turno. Caso-prova: `uhax bugged aa count` (sessão salva
    `09/Dez/2026 00:11:45`, `23:37:50` → `00:11:43`) dura `2033 s`, não `1 s`. O `ts` exposto em turnos, hits,
    `clock`, ferramentas e UI permanece em segundos do dia. Consequência direta: `turns[0]` —
    o turno marcado como parcial por T-007 — é o primeiro turno **do log**, não o de menor
    `ts`. Caso-prova: `mazzerinbarrage` sessão salva `09/Jun/2026 00:00:54`, que vai de
    `23:21:27` a `00:00:50`; a marca de borda pertence a `23:21:27` (`seq 1`), não a
    `00:00:00`. Medido no corpus: 3 de 367 sessões cruzam a meia-noite.
    - **Limitação conhecida e aceita:** as janelas de ação (`actionsNearTurn`, janela de
      explosão de granada `[cast+2, cast+4]`, M-023) comparam o timestamp do cast do Local
      Chat com o do hit do Server Log, ambos em segundos do dia, e **não** são normalizadas
      por esta regra. Nos poucos segundos em volta da virada, essas janelas permanecem
      incorretas. Nenhum turno do corpus atual depende disso; corrigir exigiria propagar a
      normalização também para o Local Chat, e fica registrado aqui em vez de decidido em
      silêncio.
- **T-002 — Janela mecânica:** formar turnos independentes em blocos provisórios de 2 segundos. Um efeito atrasado comprovado de estágio declarado (M-016d/M-016e — Death Echo e Spiritual Outburst) permanece anexado à ação originária e não ancora nem desloca o próximo turno independente, mesmo quando o segundo do estágio atrasado também contém hits de um cast concreto diferente e legítimo (M-016e). Analogamente, um rollover de escrita de granada comprovado por M-024/M-025 pode atravessar essa borda provisória sem criar outro turno ou componente para o mesmo cast. Em ambos os casos, todos os hits continuam preservados e auditáveis no componente originário, e o turno seguinte precisa resolver depois da remoção do prefixo transferido.
  **Turno aberto por golpe da explosão atrasada (31/Dez/2026, change `measure-aa-crit-and-whole-second-blast`).**
  Quando o golpe que abria o turno passa para a segunda explosão do Spiritual Outburst, a janela de 2 segundos conta a
  partir do primeiro golpe que ficou, e o turno recebe os golpes do turno seguinte que caibam nela; o ajuste segue
  para a frente. O horário só muda quando entra golpe. Casos-prova: `a017eefa` `23:30:40` → `A1 + Spiritual
  Outburst 4`; `56d2bb5f` `19:55:54` fica no mesmo horário.
  - **T-002a — Rollover de spell/runa como último recurso (11/Dez/2026):** a escrita de uma spell ou
    runa de área também atravessa a borda provisória (o Ice Burst castado em `:07` escreve em
    `:06`–`:07`). Depois da última passada de resolução, quando um turno não resolve e o anterior
    resolveu com **exatamente uma** spell/runa com hit no último segundo dele, o prefixo do turno
    seguinte (os hits do segundo imediatamente depois) vai para essa ação se existir **um único**
    tamanho de prefixo com o qual o turno de origem resolve com a mesma ação contendo o prefixo e os
    hits dela, e o resto do turno seguinte resolve (ou fica vazio) sem essa ação (M-025, N-008a).
    Mais de um tamanho válido, ou nenhum, não move nada. Encadeia para a frente; turno esvaziado sai da
    saída. Casos-prova: `ranking druid dez11` S0 `00:11:05`/`00:11:07`/`00:11:09` — A1 + Ice Burst 9,
    Strong Ice Wave 9 e A1 (antes A1 + Ice Burst 4 e dois turnos sem classificação); `alumnishocks 2`
    S0 `18:30:40` — A1 + Hell's Core 13 (o Hell's Core castado em `18:30:42`), e `18:30:42` some.
  - **T-002b — Turno com duas falas (31/Dez/2026, change `close-same-mob-mismatch-turns`):** a janela de 2 segundos pode juntar
    duas magias faladas com 1 segundo de diferença. Depois da última etapa, e só na rodada escolhida da sessão,
    um turno que não resolve, não é parcial e tem falas ofensivas em mais de um segundo é testado em cada ponto de
    corte. O fim vira turno próprio ou, se o turno seguinte começa em até 2 segundos, se junta a ele.
    A divisão é candidata só quando os dois lados resolvem com pelo menos uma ação cada, nenhuma ação é usada duas
    vezes (N-008a), nenhum golpe vem mais de 1 segundo antes da fala da sua ação, golpes do mesmo cast multiestágio
    ficam juntos e não sobram dois auto ataques a 1 segundo ou menos (M-002).
    Desempate: primeiro o corte na virada do segundo. Com um único ponto de corte e as duas formas válidas, junta ao
    turno seguinte se os golpes couberem na janela de 2 segundos (T-002), senão fica como turno próprio. Com mais de
    um ponto de corte, nada muda: `f9b08ec0` `21:32:11` segue sem classificação. Turno que já resolve não é dividido.
    Casos-prova: `d09e286a` `10:32:14` → Forked Glacier 7 e Forked Thorns 6; `abzythomas` S1 `12:56:04` → Hell's
    Core 19 e `A1 + Great Death Beam 9`; `56d2bb5f` `19:51:19` → Spiritual Outburst 16 e `A1 + Greater Flurry of
    Blows 7`; `7d583171` `10:04:07` → Divine Caldera 8 e `A8 + Ethereal Barrage 8 + Divine Grenade 8`;
    `f9b08ec0` `21:26:05` → Divine Caldera 4 e Divine Grenade 4.
- **T-003 — Preservar linhas:** nenhum hit ofensivo observado pode desaparecer.
- **T-004 — Um componente por hit:** cada hit pertence a exatamente um componente.
- **T-005 — Combinações permitidas:** um turno pode conter:
  - AA;
  - AA e spell;
  - AA e runa;
  - AA e granada;
  - AA, spell e granada;
  - AA, runa e granada;
  - spell e granada;
  - runa e granada.

  A lista não fixa ordem. Com AA, spell e granada, as ordens testadas primeiro são `AA → spell → granada` e `granada → AA → spell`. A ordem `AA → granada → spell` (granada lançada antes do turno explodindo depois das flechas e antes da spell) é válida, mas só é testada como **último recurso do turno**, quando nenhuma partição das outras ordens valida. As rejeições das duas passadas ficam no diagnóstico. Testá-la junto com as outras cria empates artificiais quando a spell e a granada caem no mesmo segundo (`barrage 19:00:07`, sessão `16/Jun/2026`, continua `A5 + Divine Caldera 4 + Divine Grenade 6`). A ordem `AA → granada → spell` não vale quando a spell tem o elemento da granada (emenda de M-031). Caso-prova: `ranking rp dez02 b` S0 `08:33:57` (sessão `02/Dez/2026`) resolve `A7 + Divine Grenade 7 + Ethereal Barrage 5`: flechas físicas em `:57`, granada do cast de `08:33:55` com holy uniforme em `:58` (M-023), `exori dir moe` lançado em `:58`. Também `08:34:34` (`A5 + G8 + EB 7`) e `08:35:23` (`A7 + G7 + EB 7`).
- **T-006 — Combinação proibida:** spell e runa nunca podem coexistir no mesmo turno.
- **T-007 — Turno parcial:** o primeiro turno pode estar cortado pela sessão e deve ser marcado como parcial. Se o turno parcial possuir evidência ofensiva concreta suficiente no recorte para classificar todos os hits observados, ele continua classificável e auditável. Se, depois de aplicar normalmente todas as regras de segmentação, validação e nomeação, o primeiro turno parcial permanecer não resolvido, ele deve ser marcado como informação perdida de borda, não como falha operacional do classificador — inclusive quando uma ação concreta observada explicar apenas parte do recorte e os hits restantes dependerem de evidência anterior ao início do Server Log. Essa marcação não autoriza criar hits, confirmar estágio multietapa sem sua prova mecânica nem atribuir os hits restantes à ação concreta.
  - **T-007a — Fim do chat (28/Dez/2026, change `mark-turns-after-chat-save-as-partial`):** o turno cujo último golpe cai no segundo em que o Local Chat foi salvo, ou depois, também é parcial, porque a fala da ação pode não estar no arquivo. A hora vem do cabeçalho `Channel Local Chat saved` do próprio chat; com mais de um, vale o último. Chat sem cabeçalho ou com hora anterior à última fala não marca turno algum, e silêncio no chat nunca prova corte. O estágio atrasado de uma magia já falada (M-016d) não conta como golpe do turno para esta regra. Daí em diante vale T-007: o turno classificável continua classificado e fora das métricas de borda; o não classificável é informação perdida. Casos-prova: `2f5c44cc` `08:14:19`, chat salvo às `08:14:18`; `jaded` S1 `19:52:11`, chat salvo às `19:52:10`; `italian` S0 `18:56:12`, um auto ataque, classificado e parcial. Contraguardas: `99fa216f`, eco às `19:16:01`; `6e2bb091`, golpe às `23:40:44` e chat salvo às `23:40:49`.

## 5. Classificação em duas fases

### Fase 1 — Segmentar

- **S-001 — Objetivo:** descobrir quantos componentes contíguos existem e quais hits pertencem a cada um.
- **S-002 — Independência:** não usar nome de ação, resultado legado ou `seed`.
- **S-003 — Todos os cortes:** considerar todos os cortes contíguos possíveis.
- **S-004 — Interseção:** hits do mesmo componente determinístico devem possuir interseção de originais.
- **S-004a — Exatidão same-mob/same-estado:** dentro de um bloco determinístico elemental, hits não-overkill do **mesmo mob** com o **mesmo estado de modificadores** (mesma presença de Expose Weakness, prey, elemental amplification e Perfect Shot, e mesmos flags de crit/Low Blow/Savage Blow/Onslaught) são comparações **exatas**: mesmo componente ⇒ mesmo dano final (D-010a é função determinística de `(O, m, M, P)`). Perfect Shot ausente é o valor zero desse estado, não evidência desconhecida; somente a tolerância cross-state já vigente pode comparar hits com presença diferente de Perfect Shot. Qualquer tolerância de interseção usada pela implementação para absorver resíduo de arredondamento discreto (ex.: quantização da mitigation) aplica-se **somente** entre mobs distintos ou entre estados distintos do mesmo mob; dentro do mesmo `(mob, estado)`, conjuntos de originais disjuntos são fronteira obrigatória (S-005) e invalidam o bloco — inclusive contra o fallback de cluster. Caso-prova: `mazzerinbarrage 23:46:36`, darklight matter+EW `F=986 ⇒ O={982}` vs `F=987 ⇒ O={983}` sob `P=1` — o 987 não pode pertencer à mesma Divine Caldera dos dois 986. Low Blow e Savage Blow entram aqui como estado do hit/mob, não como exigência de que todos os mobs do componente compartilhem o mesmo charm.
- **S-004b — Classes de diagnóstico determinístico (contradição × evidência ausente):** um veredito reprovado (`ok:false`) de bloco determinístico pertence a exatamente uma de duas classes, e o diagnóstico deve **declarar qual**, porque `ok:false` sozinho não distingue as duas e quem só lê o diagnóstico (auditoria de invariantes, relatórios) não pode reimplementar a regra que o produziu. As classes são: **(a) contradição mecânica** — o bloco viola S-004/S-005/H-001/H-002 e a partição precisa mudar; **(b) evidência ausente** (D-006) — a regra que produziu o veredito já declara que ele não rejeita o bloco. São de classe (b), e somente elas: **dispersão cross-mob** (`elemental_cluster_span_too_wide`), que V-015b/V-015d proíbem usar como rejeição porque mobs distintos revertem para originais distintos sem contradição; e **mecânica declarada de múltiplos níveis por-mob ainda sem rótulo** (`same_mob_state_exact_original_mismatch` num bloco isento pelo gate de S-004a — beam M-035, estágio não-elemental M-016e, Terra/Ice Burst, Chained Penance M-037), cuja isenção já significa ausência de evidência negativa, e cujo diagnóstico deve nomear a mecânica que isentou. A classe (b) do caso de isenção é atribuída **no ponto em que a isenção é decidida**, não dentro do validador elemental: o mesmo motivo `same_mob_state_exact_original_mismatch` continua sendo contradição num bloco cuja ação não declara múltiplos níveis. O padrão é **fail-loud**: veredito reprovado sem classe declarada conta como contradição, para que um motivo novo apareça em vez de passar silencioso. Declarar a classe não altera `ok`, veto, ordem de validação, tolerância nem partição escolhida — ela descreve um veredito já tomado. Casos-prova: `Mrowdy 2` S0 `17:55:02` (Energy Wave, 6 hits em 3 mobs ⇒ dispersão cross-mob) e `kim` S0 `16:12:55` (Great Energy Beam, `undertaker` `1580/2011 = 0,786` ⇒ isenção por M-035, dentro da fração declarada de M-035a).
- **S-004c — Omega é estado do hit no gate de exatidão same-mob, e a folga é último recurso:** a **atribuição de omega** sob teste (M-039) faz parte do "estado de modificadores" que S-004a usa para formar o grupo de exatidão. Dois hits não-overkill do mesmo mob e mesmo estado observado cuja atribuição de omega **difere** (um marcado, outro não) são comparação **cross-state**, não exata: a eles aplica-se a `OMEGA_CROSS_STATE_TOLERANCE` de **1** ponto de dano original. Hits com a **mesma** atribuição de omega continuam com interseção **exata** (tolerância 0), inclusive dentro do mesmo grupo, e uma divergência de **2 pontos ou mais** entre estados de omega diferentes continua sendo contradição dura `same_mob_state_exact_original_mismatch`. Esta folga existe **somente** em sessão com omega detectado e **não** se estende por analogia a nenhum outro modificador de hit. **Ela é último recurso por turno:** a resolução avalia o turno primeiro com a folga desligada (comportamento vigente) e só reavalia com a folga ligada quando a avaliação estrita não resolve o turno, adotando o resultado relaxado apenas se ele resolver — nenhuma partição relaxada compete, pontua ou desempata contra uma partição estrita, logo **todo turno que resolve estrito resolve com a mesma partição e o mesmo rótulo**. É a mesma disciplina que D-010b/S-007 já impõem a omega no eixo físico ("último recurso e mínimo"). O turno resolvido pela folga carrega `omegaCrossStateToleranceUsed`. Medição que fixa o valor 1: em `crypt`, dos blocos holy em que o motor **acha** a atribuição de omega e o retry falha mesmo assim, o grupo violador é misto (omega + não-omega) em **601 de 603** e está a distância de **exatamente 1 ponto** em **601** (313 de 313 nos turnos de um único nível holy). Casos-prova: `crypt` `07:32:06` (`cyclursus 761/808`, `O(sem) = {764}` vs `O(com) = {765,766}`) e o par `07:54:02`/`07:54:04`, em que destravar o primeiro devolve a granada do cast `07:54:00` ao turno em que ela explode (`c+2`) e apaga do segundo um `Divine Barrage` de 1 hit a `464` — dano de AA, não de spell. **Emenda de 14/Out/2026** (change `omega-before-resistance-and-weapon-death-pierce`): com o omega antes da resistência (M-039) e o death pierce da arma (M-040a), a folga continua sendo o mesmo último recurso, mas os turnos que passam por ela caem de **196 para 55** (`crypt` 140 → 33, `15 sept` S0–S3 25 → 11, `italian` 31 → 11). `crypt` `07:32:06` deixa de ser caso-prova: agora fecha na avaliação estrita. Dos 55 que sobram, 35 têm bloco de spell ou granada **crítico**, cujo multiplicador é inferido e não exato (D-010g, M-039c); os outros 20 são pares de 1 ponto ainda não explicados (ex.: `15 sept` `bloodjaw`, entrada manual da tabela; `italian` `18:53:06`, `cyclursus 2317/2456`). **Atualização de 04/Nov/2026:** com o crítico de D-010j e a janela de mitigação (D-010a), `crypt` passa de 38 turnos pela folga para **0**; desligada a folga em `crypt`, `15 sept`, `italian` e `radiant`, só `italian` 18:49:04 (Savage Blow, D-008a) sai de classificação. A folga fica enquanto ele depender dela. **Atualização de 07/Nov/2026 (decisão do usuário):** com o bônus do Savage Blow (D-008b), 18:49:04 fecha na avaliação estrita, e nenhum turno do corpus passa mais pela folga. `OMEGA_CROSS_STATE_TOLERANCE` passa a **0**: entre estados de omega diferentes a comparação também é exata. A passada de último recurso continua no motor, inerte com folga 0. (S-004a, S-004b, M-039, D-006, D-008b, D-010a, D-010j)
  - **S-004c-nota — Limitação conhecida e aceita: o modelo de omega não é exato.** **Atualização de 14/Out/2026:** a inexatidão descrita abaixo era do modelo pós-mitigação. Com o omega antes da resistência e `ROUND` (M-039), os pares de omega não-críticos fecham exatos em `crypt` 45/46, `15 sept` 93/100 e `italian` 38/39 (`reports/omega-before-resistance-2026-10-14.md`); a frase "mover omega para antes da mitigação está falsificado" se referia a pôr o omega antes da mitigação, mas depois do mod, e continua valendo para essa posição. O resíduo que sobra está em S-004c (emenda de 14/Out/2026): sobretudo o crítico inferido, e por isso a folga de 1 ponto fica. **Custo aceito pelo usuário:** 4 turnos com bloco de spell crítico deixam de resolver (`crypt` `07:35:27`, `07:53:27`, `07:56:02`; `15 sept` S0 `03:26:50`); a partição certa existe e morre só por S-004a no crítico inferido. **Resolvido em 04/Nov/2026 por D-010j:** os 4 voltam a resolver, e também `crypt` `07:52:37`. Texto original, sobre o modelo antigo: a folga de 1 ponto é consequência declarada de uma inexatidão medida, não um limiar escolhido. Reconstruindo os **101** pares de omega distintos confirmados de `crypt` (mesmo turno, mesma ação, mesmo mob, mesmo estado, `P = 1`, sem crit): o passo pós-mitigação com `FLOOR` puro — que é o que D-010a e M-039 descrevem — acerta **43,5%**; nenhuma combinação de posição na cadeia, arredondamento e pierce fecha 100% (a melhor, omega pré-mitigação com `round` e pierce 0%, faz **91,1%**); e **não existe multiplicador único** que sirva para todos os pares em nenhum arredondamento (`cyclursus 738 → 781` exige `x ∈ [1,05827 ; 1,05962)` e `roaming dread 742 → 787` exige `x ∈ [1,06065 ; 1,06199)` — disjuntos). O motor já compensa parte disso admitindo `FLOOR` **e** `CEIL` na inversão do passo pós-mitigação, o que cobre `dF = big − FLOOR(small × 1,06) ∈ {0, +1}`; os pares que ainda falham estão em `dF ∈ {−1, +2}`, exatamente um passo fora. Corrigir o modelo de omega em si permanece **fora de escopo e não trabalhado**: mover omega para antes da mitigação está falsificado no motor (131 e 244 turnos sem classificação contra 118 do baseline), assim como ajustar pierce holy ou físico. Diagnóstico completo: `reports/crypt-omega-1-nivel.md`.
- **S-005 — Fronteira obrigatória:** originais comparáveis e incompatíveis obrigam uma fronteira.
- **S-006 — Blocos unitários:** componentes com somente um hit são válidos.
- **S-007 — Físico:** AA e Ethereal Barrage exigem coerência entre intervalos físicos. O eixo do AA é físico **por padrão**, e só deixa de ser quando a própria sessão prova o contrário — ver **S-007b**. Ethereal Barrage é **sempre** física: é spell, tem elemento no perfil da ação, e não é munição.

- **S-007b — Eixo do bloco de AA é inferido por sessão (munição de área elemental):** o update do jogo que coincide com o regime pós-cutoff (D-016) introduziu munição de **área elemental** para Royal Paladin — flechas mais fracas que as físicas, usadas apenas onde o dano físico é muito resistido. Logo o bloco `arrow` não pode ter o eixo cravado como físico. A munição é escolha de equipamento: muda **entre** sessões, nunca dentro de uma, então a inferência é **por sessão**, no mesmo estilo do perk BM (C-012) e do setup de leech.

  **Eixos candidatos:** `physical`, `energy`, `ice`, `fire`, `earth`. `holy` é excluído por ser **circular** — é o eixo da própria spell usada como referência. `death` é excluído por não existir munição de área desse elemento.

  **Turnos elegíveis:** somente aqueles em que uma spell **holy de área** do dono do log (`exevo mas san` / `exori dir san`) separa a spell do AA. São excluídos: turnos com Ethereal Barrage (`exori dir moe`), porque é spell **física** e não separa do AA físico, enviesando a contagem a favor do eixo físico; e turnos com cast de granada (`exevo tempo mas san`) ou dentro da janela de explosão dela, porque o instante da explosão é incerto (M-023) e a granada é holy, indistinguível da spell de referência. A coleta de casts deve incluir os de granada — eles têm tipo próprio (`grenade`, não `attack`), e filtrar por `attack` torna essa exclusão **inerte**.

  **Critério:** para cada eixo candidato, contar em quantos turnos elegíveis existe **algum** corte contíguo prefixo→sufixo tal que o sufixo feche como holy e o prefixo feche como o eixo testado. Vence o eixo com maior contagem.

  **Desempate e ausência de evidência resolvem em físico, por regra.** Empate significa que os eixos são indistinguíveis naquela sessão, e portanto a escolha não altera a classificação; preferir o físico mantém a decisão neutra em sessão legada. Contagem zero em todos os eixos ⇒ físico. Esse resultado **não pode** depender da ordem de iteração dos candidatos.

  **Medição de aceitação (22/Jul/2026):** 51 sessões de RP — 36 elegem `physical` com evidência, **14 por ausência total de evidência** (27%, o que torna o padrão peça central e não caso de canto), e apenas `thunder arrow S0` (`21/Jul/2026`) elege `energy`, por 64 turnos contra 29 do físico. Nenhuma sessão antiga produziu eixo não-físico vencedor nem empatado.

  A inferência consome apenas turnos/hits do parser, casts do local chat, tabela de mods, `critSetup` e `pierce` — **não** usa partição resolvida (os cortes são buscados por força bruta), então não há circularidade com a resolução de turno.

  **Limitação conhecida:** o canal físico de C-012 (inferência de BM) é definido sobre hits de um componente `arrow` de RP, ou seja, assume AA físico. Numa sessão de munição elemental esse canal mede um eixo que não existe. Em `thunder arrow` o acoplamento é inerte porque o BM foi decidido pelo detector de charm (M-036, `confirmed_by_charm_damage`). Uma sessão de munição elemental **sem** evidência de charm exigiria tratar a ordem BM ⟷ eixo do AA explicitamente.
- **S-007c — AA de sorcerer e druid não é conferido como físico (22/Dez/2026, change
  `support-bone-bear-hidden-kill`, decisão do usuário):** varinha e cajado batem com o elemento da arma, que
  o motor não infere. No resolvedor de AA single-target, o diagnóstico determinístico do componente `arrow`
  dessas vocações é desconhecido, e não contradição. O teto de `V-016a` e a marca de mana de `V-018b`
  continuam valendo. Caso-prova: `zunino turnos errados` (`22/Dez/2026`), 55 AAs corretos acusados de não
  ter dano físico original, como `crypt construct 121` em S0 `07:32:32`. No corpus inteiro (36.702 turnos)
  nenhuma classificação muda. (S-007, V-016)
- **S-007a — Tolerância cross-hit na interseção física:** a interseção física
  de um bloco candidato (`validatePhysicalBlock`) tenta primeiro a interseção
  **exata** (tolerância 0, S-007) e só recorre a uma tolerância cross-hit
  fixa (`PHYSICAL_INTERSECTION_TOLERANCE`) se a interseção exata colapsar.
  Esta tolerância é **independente** da tolerância por-hit já existente
  (`ELEMENTAL_INTERMEDIATE_TOLERANCE`, usada na reconstrução individual de um
  único hit em `physicalOriginalInterval`/`elementalOriginalCandidates`) e do
  comportamento terminal/sticky de `intersectIntervals` (um colapso real no
  meio da cadeia continua terminal, sem "revive" por hit posterior — ver
  `openspec/changes/fix-physical-intersection-reset-bug`, arquivado).
  Uma tentativa anterior de tolerância cega nesse mesmo ponto foi
  **implementada, medida e revogada**: magnitude de gap sozinha não distingue
  ruído de quebra genuína — o gap de uma quebra genuína medida
  (`mazzerinbarrage 23:48:21`, bloodjaw) era **4**, menor que um gap de
  ruído (**42**) causado por crítico mal estimado em outro turno; corrigir as
  causas-raiz do ruído (crítico com fallback grosseiro + `Transcendence` não
  modelada; `active elemental amplification` nunca implementada) eliminou a
  maior parte do ruído sem tolerância nenhuma. `PHYSICAL_INTERSECTION_TOLERANCE
  = 4` só foi aceito depois de validado contra esse mesmo caso-prova mais
  restritivo (`mazzerinbarrage 23:48:21` continua `A11 S11`, não é mascarado)
  e contra todos os fixtures do Eixo 2-físico (`barrage 18:59:18`/`19:00:30`/
  `19:01:17`/`19:02:45`/`19:03:32`/`19:04:40`, todos idênticos ao
  comportamento sem tolerância). Caso-prova que motivou a regra: `mk
  19:50:08` (sem BM, sem `Transcendence`, sem `active elemental
  amplification` na janela do turno) — sob a hipótese de crítico mais bem
  apoiada em evidência (`bucket_two_pass=1.62`, 865 amostras não-críticas),
  o bloco `arrow` de 7 hits críticos falhava a interseção física por só 2
  unidades de `O` entre `darklight matter` (armor 98) e `walking pillar`
  (armor 120) — resíduo consistente com quantização discreta do modelo de
  armor (`armorLow=floor(armorEff/2)`, `armorHigh=floor(armorEff/2)*2-1`,
  calculado independentemente por mob), não com um componente físico
  distinto escondido no bloco. Com a tolerância, o turno resolve `A7 R10`
  (auto-ataque + great fireball rune), como esperado. Ver
  `openspec/changes/add-physical-intersection-tolerance`.
- **S-008 — Crit-state misto:** um bloco determinístico com estados incompatíveis é inválido. A incompatibilidade de crit-state é de componente/ação; Low Blow e Savage Blow são fatos por mob/hit e só criam separação obrigatória contra hits comparáveis do mesmo mob/estado ou quando sua normalização conhecida demonstrar incompatibilidade, não por ausência do mesmo charm em outros mobs do componente.
- **S-009 — Cardinalidade:** partições incompatíveis com a cardinalidade mecânica são inválidas.
- **S-010 — Cooldown:** uma partição que exige dois AAs no mesmo ciclo é inválida.
- **S-011 — Resultado:** retornar somente componentes numerados, ainda sem nomes.

```text
holyOriginal(600) ∩ holyOriginal(1200) = vazio

Componente 1: ... 600
Componente 2: 1200
```

A falta de outra ação conhecida não permite juntar novamente esses componentes.

### Escolha da partição

Ordenar lexicograficamente:

1. Menor número de contradições mecânicas.
2. Maior cobertura por interseções determinísticas.
3. Maior cobertura física coerente.
4. Maior respeito às fronteiras obrigatórias.
5. Maior consistência de cardinalidade por leech, quando o setup de leech for conhecido ou inferível.
6. Menor quantidade de evidência desconhecida.
7. Menor quantidade de componentes redundantes.
8. Leech residual como desempate fraco, incluindo razão apenas em hits não-overkill.

A cardinalidade por leech em S-014/S-015 é mais forte que o uso genérico de leech como desempate, porque testa uma fórmula mecânica de área e arredondamento. Ela continua subordinada a contradições mecânicas, cooldown, topologia, casts concretos e interseções determinísticas disponíveis.

O sinal de alinhamento cast↔turno (proximidade entre o timestamp do cast e o
centro temporal de um bloco) **não é critério desta ordem** e não pode decidir
a escolha da partição contra a evidência de leech quando degenera — isto é,
quando o cast de uma spell ofensiva elemental de **área** e todos os hits do
turno caem no mesmo segundo, **sem ação ofensiva concorrente no turno** (sem
`Using` de runa, sem cast de granada com janela cobrindo o turno, uma única
incantação de ataque), tornando o alinhamento verdadeiro para qualquer ponto
de corte candidato e equivalente a maximizar o tamanho do bloco da ação. Nesse
caso o alinhamento é rebaixado a **último desempate**: a escolha segue os
critérios acima (em particular a consistência de cardinalidade por leech,
critério 5) e só recorre ao alinhamento em empate total — ele não é eliminado,
para não converter em ambíguo (S-013) um turno que ele ainda resolve. Este é o
mesmo princípio de V-024, estendido do eixo físico para a spell elemental de
área sem concorrência. Quando há ações ofensivas concorrentes (runa, granada,
mais de uma incantação), o alinhamento mantém sua posição — entre ações
diferentes ele carrega informação real (M-012/M-013). Granada (janela própria
`[cast+2, cast+4]`, M-023) e spells single-target (H-005) não são afetadas.
Caso-prova: `mazzerinbarrage 23:46:36` — o corte `A12 S12` com leech 24/24
exato não pode perder para `A11 S13` só porque o bloco de spell maior conta
mais hits no segundo do cast.

**Com granada em bloco próprio (28/Dez/2026, change `prefer-exact-leech-over-near-fits`,
decisão do usuário).** O alinhamento também é rebaixado a último desempate entre duas
partições `arrow > spell > grenade` que têm as mesmas ações e o mesmo bloco de granada e só
diferem na fronteira entre AA e spell, quando a spell é elemental de área e todos os hits do
AA e dela caem no segundo do cast. A condição é avaliada por par de partições: entre formas ou
ações diferentes, o alinhamento mantém a posição. Casos-prova: `server log rp` S0 `19:49:23`
(`A8 S9 G7`, 24 hits no leech esperado contra 14 de `A7 S10 G7`) e `highwin 2` S0 `08:25:35`
(`A12 S15 G12`).

- **S-012 — Sem pontuação somada:** evidência fraca não compensa contradição mecânica.
- **S-013 — Sem fallback legado:** sem partição válida, o resultado permanece explicitamente não resolvido.
- **S-014 — Cardinalidade por leech:** quando o setup de leech for conhecido ou inferível, cada bloco contíguo candidato deve ser validado pela cardinalidade de leech. Se um bloco possui `k` hits principais elegíveis, esse bloco só é mecanicamente válido se todos os hits principais do bloco aceitarem `N_leech = k` por D-024 ou por reconstrução de overkill em D-025. O leech não nomeia o componente, mas informa quantos hits principais o componente deveria conter.

```text
Exemplo obrigatório:
[h1 night harpy 326, h2 night harpy 355] no mesmo componente
=> k = 2 hits principais elegíveis
=> N_leech = 2
=> areaFactor(2) = 0.55

Não usar N_leech = 1 apenas porque o nome do mob é o mesmo.
```

- **S-014a — Proibição de N por mob distinto na segmentação:** é proibido interpretar `N_leech` como quantidade de mobs distintos, nomes únicos de mob ou alvos únicos. Se um bloco possui `k` hits principais elegíveis, o teste de leech do bloco usa `N_leech = k`, mesmo quando os `k` hits possuem o mesmo mob alvo. Uma revisão que rejeite uma partição com o argumento “os hits são no mesmo mob, então N = 1” viola esta regra.

- **S-014b — Topologia não redefine N_leech:** a topologia da ação, como single-target ou área, não altera a definição de `N_leech`. Se uma hipótese de componente contém `k` hits principais elegíveis, o teste de leech desse bloco usa `N_leech = k`. A topologia pode invalidar uma hipótese por outras regras, mas não pode transformar `N_leech` em quantidade de mobs distintos.

- **S-014c — Cardinalidade por leech não tem gate de tamanho mínimo:** o teste geral de cardinalidade por leech deve avaliar partições de qualquer turno com pelo menos dois hits principais elegíveis. É proibido exigir `hits.length >= 3` para a análise geral de partições. O refinamento específico de “AA single-target como outlier fora de um cluster de área” pode exigir `>= 3` hits (precisa de bloco com `>= 2` para medir coesão), mas essa exigência é só daquele refinamento; ela não pode bloquear a comparação geral de partições. Para um turno de dois hits `[h0, h1]`, o classificador deve comparar explicitamente, no mínimo:

```text
Hipótese A: [h0, h1] = um componente, N_leech = 2, areaFactor(2) = 0.55
Hipótese B: [h0] N_leech = 1  +  [h1] N_leech = 1
```

A escolha entre A e B usa vida e mana separadamente (D-022), reconstrução de dano real sob overkill (D-025) e o encaixe do dano exibido nos intervalos reconstruídos. Quando nenhuma hipótese se prova mais forte — empate de encaixes ou um hit cujos canais de vida e mana não reconciliam num mesmo `Dreal` nem com o bônus máximo de minor charm permitido (D-021/D-022) — o resultado é registrado como **ambíguo/não resolvido de forma explícita** (S-013), nunca apresentado como partição determinística.

- **S-014d — Anomalia de leech deve ser demonstrada mecanicamente:** quando um hit apresenta um canal (vida ou mana) muito acima do esperado, não basta atribuir a um minor charm sem prova. `Void’s Call` adiciona no máximo +0,8%, +1,2% ou +1,6% de Mana Leech, e `Vampiric Embrace` no máximo +1,6%, +2,4% ou +3,2% de Life Leech (D-021). A hipótese de charm só é válida se o bônus permitido fizer os `Dreal` de vida e mana voltarem a intersectar. Como cada charm é por mob e exclusivo (somente um mob tem cada bônus, D-021), um charm já comprovado em outro mob não pode ser reusado para explicar a anomalia. Se nem o bônus máximo permitido reconcilia os canais, a anomalia não é explicada por charm: o canal anômalo é descartado como evidência e, se for o sinal decisivo da partição, o turno é ambíguo.

- **S-014e — N_leech é o maior N sem contradição; virtual-zero só até lá e só com kill real:** o `N_leech` de um bloco é o **maior** `N` em que **todos** os hits principais visíveis permanecem consistentes (observado ≤ esperado por D-023; *capped-low*, isto é, observado abaixo do esperado por cap de HP, é consistente e nunca é contradição — V-014/D-025). É **proibido** adicionar hit virtual (invisível, dano 0) para forçar `N` além desse ponto, porque `N` maior reduz `areaFactor(N)` e transforma o *capped-low* consistente em **contradição** (observado > esperado). Um bloco holy determinístico cujos `k` hits visíveis já são o maior `N` consistente (`N=k` consistente, `N=k+1` contradito) **fecha em `N=k`**, sem virtual. Hits virtuais só são válidos quando `N>k` é ele próprio consistente **e** há evidência de que um charm/proc **matou** o alvo (overkill/kill) antes do dano principal aparecer — a mera existência de um proc de charm de dano no turno **não** basta (C-008). O teste de `N>k` precisa ocorrer **antes** da escolha final entre partições, mesmo quando `N=k` já é consistente; depois da escolha, o hit virtual só pode ser anexado ao bloco cuja própria cardinalidade mecânica `N>k` foi aceita. Caso-prova espúrio: `mk 05:43:59` — granada com 8 hits visíveis; N=8 consistente (esperado 118 ≥ 114 observado) e N=10 **contradito** (esperado 106 < 114); os 2 hits virtuais atribuídos a `curse`/`wound charm` (procs que não matam) são inválidos ⇒ `N_leech = 8`. Guardas legítimas: `darklight e vemiath 22:20:24` — N=7 consistente > 6 visíveis, com `enflame charm` que matou o alvo ⇒ A6 visível + A0 virtual (N_leech=7); `monk 2 07:20:18` — a Flurry com `612` visível + skirmisher morto por `enflame charm` fecha `N=2`, enquanto a hipótese fundida exigiria `N=3` e não fecha ⇒ A1 + Flurry 2, com o virtual de dano zero na Flurry.

  Quando o kill real por charm precede o bloco visível de uma ação concreta de
  área ordinária em turno de AA exclusivamente single-target (M-031/M-032), a
  propriedade do virtual também deve respeitar a cardinalidade. Se os `k` hits
  visíveis da ação fecham em `N=k` e `N=k+1` é contradito, o virtual **não**
  pertence à ação. Se não há AA visível no turno, esse kill observado constitui
  o único AA do ciclo como hit virtual de dano zero, antes da ação: `A1 virtual
  + ação(k)`. Se a própria ação aceita `N=k+1`, o virtual permanece nela; se já
  existe AA visível, M-032 impede criar um segundo AA. Caso-prova: `uhax 3` S0
  `20:54:20` — Poison Charm mata um walking pillar antes dos 12 hits visíveis de
  Wrath of Nature; Wrath fecha em `N=12` e contradiz `N=13` ⇒ `A1 virtual +
  Wrath of Nature 12`, nunca `A0 S13` nem `A0 S12`.

  O `k+1` acima descreve o caso de **um** charm-kill. O critério real é "a ação
  aceita algum `N` acima dos hits visíveis": com dois ou mais charm-kills no
  bloco, a ação pode aceitar `k+2`, `k+3`… e continua sendo dona de **todos**
  eles. O teste DEVE varrer de `k+1` até `k + (quantidade de charm-kills
  elegíveis do bloco)`, e o AA virtual só é criado quando algum `N` testado é
  utilizável e **nenhum** é aceito. Testar apenas `k+1` num turno com dois kills
  cria um AA virtual espúrio que conta o mesmo kill duas vezes — uma no AA e
  outra na ação — violando M-025. Caso-prova: `uhax 3` S1 `13:33:46` — enflame
  mata um darklight matter antes do bloco e poison charm mata um walking pillar
  dentro dele; Wrath tem 8 hits visíveis e aceita `N=10` ⇒ `A0 + Wrath of
  Nature 10` (8 visíveis + 2 virtuais), nunca `A1 S10` nem `A1 S9`.

  **Divergência de um único canal não é contradição.** Ao decidir o maior `N`
  consistente, vale D-024 literalmente: o hit aceita `N` quando vida **e/ou**
  mana fecha. Em `uhax 3` S1 `13:33:46` a mana de `darklight matter` fica 1
  acima do esperado em `N=10` (53 contra 52), enquanto a vida fecha **exata nos
  8 hits**; o turno fecha `N=10`. Tratar aquele `+1` de mana como contradição
  dura levou, durante a investigação, ao alvo errado `A1 + S9`.

  Quando a propriedade temporal é determinada por uma fronteira explícita
  `AA -> Using -> runa` de M-018a, um charm-kill real observado depois do
  `Using` e dentro do run contíguo da runa pertence à própria runa. Nesse caso,
  o fato estrutural do kill MUST ser preservado como hit virtual da runa mesmo
  quando a validação plana de `N=k+1` fica inconclusiva ou contradita apenas
  pela dispersão cross-mob já neutralizada por V-015d; a falha do modelo de
  leech não pode apagar um hit cuja ação proprietária é conhecida por ordem.
  Esta exceção exige simultaneamente o `Using` entre AA e runa e o kill real
  seguido de XP; um proc sem kill continua proibido por C-008. Caso-prova:
  `uhax 3` S1 `13:33:17` — overflux mata um darklight striker depois do
  `Using` de Great Fireball ⇒ `A1 + R10` (9 visíveis + 1 virtual).

  A mesma fronteira é simétrica para hit virtual anterior. Quando não há AA
  visível, mas existe exatamente um charm-kill real seguido de XP antes do
  `Using`, ele ocupa o único AA virtual permitido por M-031/M-032; charm-kills
  posteriores continuam na runa. A cardinalidade plana não pode mover o
  virtual anterior através do `Using` nem apagar o posterior. Caso-prova:
  `uhax 3` S1 `13:33:44` — enflame mata darklight matter antes do `Using`, e
  overflux mata darklight striker depois ⇒ `A1 virtual + R8` (7 visíveis + 1
  virtual pós-`Using`).

  **Emenda de 25/Out/2026 — posse do charm-kill e ordem do desempate** (change
  `own-charm-kill-virtual-by-position`, decisões do usuário de 06/Out/2026 e 25/Out/2026).
  O teste de `N>k` "mesmo quando `N=k` já é consistente" (acima) só pode valer junto com
  três cláusulas; sem elas o mesmo charm-kill vira hit virtual de dois componentes, o que
  viola T-004 e M-025.
  1. **Posse por posição.** Dentro do turno, um charm-kill só é elegível como hit virtual do
     bloco cujos hits o cercam: o hit principal imediatamente anterior **ou** o imediatamente
     seguinte a ele, em `seq`, pertence ao bloco. O charm entra no log antes do hit do ataque
     que o disparou (D-011b), então charm cercado pelos dois lados por hits do mesmo bloco é
     desse bloco. Fora da faixa de `seq` do turno vale a adjacência de sempre.
  2. **Fronteira pelo leech.** Charm entre o último hit de um bloco e o primeiro do seguinte é
     elegível para os dois. Cada atribuição é testada, com o outro bloco revalidado sem esse
     charm, e vence a que não quebra o leech de nenhum dos dois; se as duas não quebram, a que
     dá mais encaixes de leech e, depois, menos capped-low. Empate total deixa o charm sem
     dono (D-006). Ex.: um turno `A4 S5` com charm-kill na fronteira vira `A5 S5` ou `A4 S6`,
     conforme qual leitura mantém o leech dos dois blocos.
  3. **Virtual não perde para capped-low.** Na escolha da partição, contar hits virtuais é
     desempate **depois** da consistência de leech (critério 5 de "Escolha da partição"), nunca
     antes: um bloco que fecha exato com o charm-kill real não pode perder para uma partição
     que move um hit visível de nível de outro componente e deixa o leech todo capped-low.
     Caso-prova: `highwin 2` S0 `08:25:12` — um `enflame charm` mata um `darklight striker`
     entre dois hits do AA; `A4 + 1 virtual + Divine Caldera 7` fecha o leech exato nos dois
     blocos, e `A5 + Caldera 6` (o `striker 830`, de original holy no nível da Caldera, no AA)
     fica capped-low inteiro. Mesma forma: `mk` S2 `05:43:09` e `05:46:34`.

  Casos-prova da emenda (o virtual conta na contagem do componente, como no caso
  `mazzerinbarrage` `23:47:21`): `barrage` `18:59:58` → `A4 S6` (um `overpower charm` mata um
  `cyclursus` dentro da Divine Caldera; era `A4 S5`, e a leitura antiga de D-012b, que chamava
  esse virtual de fabricação, foi corrigida pelo usuário); `mazzerinbarrage` `22:09:57` →
  `A3 S3` (`wound charm` mata um `darklight matter` dentro da Ethereal Barrage; o corte de S-020a
  continua `[3,5]`); `thunder arrow` `18:56:46` → `A7 S12` e `18:52:46` → `A7 S12 G11` (o virtual
  do `zap charm` de `seq 2118`, entre `seq 2115` e `2120` da Divine Barrage, sai do AA e vai para
  ela); `crypt` `07:54:10` → `A8 S9`; e o caso que motivou a change, `diamond buckets` S10
  `10:00:44`, em que `(DE ativo, N=5)` e `(DE inativo, N=6)` preveem o mesmo leech
  (`0,28/0,25 = 1,12`) e só o teste do virtual nos dois modos de `utevo grav san` (V18) faz o
  empate cair em DE inativo (`O ∈ [706,708]`).

- **S-014f — Em turno integralmente de boss, a cardinalidade por leech é evidência não-discriminante e não veta:** quando todos os hits principais elegíveis do turno atingem criaturas reconhecidas como boss por `M-009a`, as regras `M-009`/`M-010`/`M-026`/`V-006` já determinam que **toda partição mecanicamente válida tem blocos de exatamente um hit**. Logo `N_leech = 1` em todos os blocos de todas as partições sobreviventes, `areaFactor(1) = 1` (o teto), e o leech esperado `CEIL(dano × taxa)` é **idêntico** entre elas. A evidência não separa hipótese alguma — ela só pode reprovar todas ao mesmo tempo. Nesse cenário o leech **não pode vetar partição**; permanece calculado, exposto no diagnóstico (`U-006`) e disponível como desempate (critérios 5 e 8 da "Escolha da partição"), na mesma posição que `S-016` reserva para evidência que não sobrepõe topologia e casts concretos.

  A regra retira o **veto**, não a observação: esses mesmos hits continuam sendo canal-ouro de `C-006` e `D-010h` para **inferir** o setup da sessão. `H-003` (bloco único com 3+ hits precisa provar `N_leech = k`) fica inerte aqui por construção, já que `M-009a` veta o bloco de 2+ hits antes.

  A única variação por partição existente hoje é o bônus de leech por ação (`exori dir moe`, `exevo tera hur`, `exori scu`), e ele é **opcional** por construção (`[0; 0,10]` / `[0; 0,15]`): bônus opcional só alarga a aceitação do bloco, nunca crava rótulo — logo não restaura poder discriminante.

  **Por que o veto é ativamente nocivo aqui:** o canal "hit de boss em turno integralmente de boss" é o mesmo de que `C-006` e `D-010h` dependem para inferir a taxa. Vetar por ele é cobrar da observação a taxa que a própria observação define; quando a taxa está errada (degrau de setup no meio da sessão, perk não modelado), a fase inteira morre sem que exista alternativa mecânica — a partição correta é gerada e morta pelo único critério que não conseguia distingui-la de nenhuma outra.

  **Limites:** não se aplica a turno que atinge criatura não-boss (`M-009a` já exclui turno multi-criatura); não autoriza fundir componentes (`C-007`), criar AA (`M-032`), reutilizar cast (`M-025`) nem relaxar veto mecânico algum. Caso-prova do limite: `bakradrone` `09:57:20` permanece `unresolved` por `M-009a`/`M-025` — 3 hits no boss, com a granada do cast `exevo tempo mas san` de `:18` já consolidada no turno `09:57:22`, restando duas vagas para três ações. Perda registrada e aceita: a reconstrução de dano real sob overkill (`D-025`) deixa de ser veto em turno de boss e permanece só como diagnóstico — mesma direção que `D-012b` já documentou como a correta.

  Medido em 12/Ago/2026 (`reports/boss-leech-2026-08-11/ab-boss-leech-veto.mjs`, motor patchado **fora** do repositório): gabarito `185/187 → 187/187`; invariantes mecânicos `28/33 → 32/33` (mesmo SKIP canônico de `drome`; a única falha restante é o `09:57:20` acima); turnos sem classificação `246 → 52`; **zero** regressões.

  Os números vêm de dois baldes distintos, que não se confundem: (a) turnos **resolvidos antes e
  depois** que mudam de rótulo são exatamente **dois** — `00:20:35` na mesma caçada vista por dois
  fixtures (`essence` S0 = `mazzerinbarrage` S5) —, e ambos passam a bater o caso **13h** de
  `tools/turnos-problematicos.md` (`A1 S1`, `Strong Ethereal Spear (exori gran con) 1107`), que o
  motor vinha violando ao rotular o hit como `Sudden Death`; (b) os dois casos do gabarito curado
  que deixam de falhar são **outros turnos** — `essence/00:21:12` e `essence/00:21:14`, que saem de
  `unresolved` para `A1` e portanto entram na conta de `246 → 52`, não na de mudança de rótulo.

- **S-014g — Golpe que mata não é a única confirmação de uma magia que não é a dele (26/Dez/2026, change
  `fix-paladin-leech-setup-votes`, decisão do usuário):** um bloco de spell concreta com conferência
  determinística aprovada e leech reprovado é aceito com **ao menos uma confirmação e nenhuma contradição**
  de `N_leech = k` (a regra que o motor chama de V27, já citada em M-035). O golpe que mata **não** conta
  como essa confirmação quando, no mesmo componente e no mesmo segundo, há golpes que não matam, do mesmo mob
  e do mesmo estado, e ele dá mais vida **e** mais mana que todos eles.

  Motivo: o leech do golpe que mata segue o dano inteiro (D-019), e o dano inteiro de uma magia elemental é
  o mesmo dos golpes iguais do cast (S-004a). Leech maior nos dois canais prova outro dano, de outro ataque.
  A recusa só tira a confirmação: não vira contradição dentro do teste de `N_leech`, e por isso não cria hit
  virtual (D-012b, S-014e).

  Caso-prova: `barrage` S0 (16/Jun/2026) `18:59:45` → `A9 + Divine Caldera 9 + Divine Grenade 8`. O
  `cyclursus 784` que morre dá vida `80` e mana `24`; as três Calderas em `cyclursus 947` dão `73` e `22`. O
  dano inteiro dele fica entre `1039` e `1050`, faixa do auto ataque. Sem esta regra, com a mana de C-006
  corrigida, o turno saía `A8 + Caldera 10 + Grenade 8`, com a Caldera confirmada só por ele. Medido em
  `logs/` e `logs-ranking/`: nenhum outro turno depende dela.
  (D-012b, D-019, S-004a, S-014, S-014e, M-035)

- **S-014h — Um só golpe exato, como último recurso (31/Dez/2026, change
  `measure-aa-crit-and-whole-second-blast`, decisão do usuário):** com vida ou mana cheia o jogo corta o leech, e
  num bloco grande pode sobrar um golpe só com leech exato. Esse bloco é aceito, abaixo do mínimo de golpes exatos,
  quando nenhum golpe contradiz `N_leech = k` e os demais estão abaixo do esperado, como corte. Vale só em turno sem
  classificação e não parcial, depois da divisão de duas falas (T-002b).

  Aceitar em todo turno estraga `15 sept` S3 `04:54:12`, `b539eaef` `18:41:44`, `b363e4d5` `17:57:15` e
  `monk 2` `07:19:20`; aceitar antes de T-002b estraga `1bce36b3` `17:34:39`. Casos-prova: `bakradrone` S0
  `09:21:48` → `A4 + Great Fireball 4` e `09:22:34` → `A5 + Great Fireball 6`; `jaded` S8 `20:58:58` →
  `A5 + Thunderstorm 8`; `moonsilver` S0 `05:23:20` → `A9 + Divine Barrage 6` (na janela de D-024b; fecha pelos
  golpes visíveis).
  (D-024b, S-014, S-014g, T-002b)

- **S-015 — Dano parecido com cardinalidade distinta:** quando dois componentes possuem magnitudes de dano semelhantes, ou quando o overkill torna as magnitudes exibidas pouco confiáveis, a segmentação não deve depender apenas de médias ou clusters de dano exibido. Nesses casos, a cardinalidade por leech deve ser usada para decidir quantos hits procurar em cada componente. Um bloco com dano parecido só pode ser fundido se a cardinalidade por leech aceitar o tamanho fundido; se a fusão exigir `N_leech` incompatível com os hits, uma fronteira deve ser mantida.

- **S-016 — Limite do leech:** a cardinalidade por leech é evidência mecânica de tamanho de bloco, não autorização para violar ordem, cooldown, topologia ou casts concretos. O leech pode escolher entre partições mecanicamente possíveis, mas não pode criar segundo AA no mesmo ciclo, não pode permitir spell e runa no mesmo turno, não pode dar múltiplos hits a uma ação cujo perfil permita apenas um hit, não pode reutilizar cast e não pode inventar componente sem hit observado. Limite recíproco
  (`S-014f`): quando a topologia já determina o tamanho de todos os blocos — turno integralmente
  de boss, onde `M-009a` crava `N_leech = 1` em toda partição válida —, o leech deixa de escolher
  entre partições e não pode vetar nenhuma; fica em desempate, na mesma posição que esta regra já
  lhe reserva.

- **S-017 — Cardinalidade por leech quando originais físicos estão indisponíveis:** quando originais físicos, armor, mitigation ou physicalDmgMod estiverem ausentes (inclusive no regime pós-16 de junho de 2026, D-016/D-028), o classificador **não deve** colapsar automaticamente blocos físicos parecidos em um único componente. Nesses casos, deve testar partições contíguas por cardinalidade de leech. Para cada bloco candidato com `k` hits principais elegíveis, testar `N_leech = k`. A ausência do eixo físico reduz a evidência disponível, mas **não desativa** a evidência de leech. Um bloco único de `k` hits só pode ser aceito se seus hits aceitarem `N_leech = k` pelo leech utilizável; uma partição alternativa em blocos menores, cujos hits aceitem com mais consistência seus respectivos `N_leech`, **deve vencer**, mesmo sem O-interval físico. Uma partição única só vence se aceitar o `N_leech` do bloco único melhor que as partições alternativas. É proibido aceitar o bloco único apenas por falta de O-interval físico ou por o regime ser pós-corte.

```text
Caso obrigatório — barrage 18:59:47 (sessão 16/Jun/2026, pós-corte, sem mob mods físicos):
  Hipótese A (bloco único):  [17 hits] = 1 componente
                              N_leech = 17, areaFactor(17) = 0.1 + 0.9/17 ≈ 0.1529
  Hipótese B (partição):     [8 hits] N_leech = 8, areaFactor(8)  = 0.1 + 0.9/8 = 0.2125
                              [9 hits] N_leech = 9, areaFactor(9)  = 0.1 + 0.9/9 ≈ 0.2000
  Esperado: A8 S9 (AA primeiro), porque a partição 8+9 respeita melhor o N_leech por bloco
  que o bloco único de 17. Ausência de armor/mitigation/physicalDmgMod não justifica S17.
```

- **S-018 — Fronteira geral por leech em todos os resolvedores:** a consistência de leech (cardinalidade por `N_leech` e consistência de canal de vida/mana) é uma evidência **geral** de segmentação, não uma regra específica de Ethereal Barrage. Todo resolvedor experimental que avalia partições de turno deve aplicar a validação por leech quando houver leech utilizável. Um bloco único de spell, runa, granada ou AA de área só pode ser aceito se seus hits aceitarem a cardinalidade por leech do bloco; se uma partição contígua alternativa apresentar melhor consistência de leech por bloco, ela deve vencer, respeitando as demais regras mecânicas (S-016: o leech nunca viola ordem, cooldown, topologia ou casts concretos, nem cria segundo AA fora de RP — M-031/M-032). A fronteira geral por leech roda **antes** de aceitar qualquer bloco único grande como componente, e é subordinada à evidência determinística disponível (S-016): só assume quando os originais físicos/elementais estão silenciosos (D-028).

  ```text
  Caso obrigatório — barrage 19:00:15 (sessão 16/Jun/2026, pós-corte, sem mob mods):
    cast = exevo mas san (Divine Caldera), sem cast exori dir moe.
    Hipótese A (bloco único):  [11 hits] = 1 spell  => A0 S11  (ERRADO)
    Hipótese B (fronteira por life-leech onset):
      [hits 0–4]  AA de área   life-leech = 0       => A5
      [hits 5–10] Divine Caldera life-leech ~165 (cap zera os 2 últimos) => S6
    Esperado: A5 S6. O mesmo mob (roaming dread) aparece nos dois blocos com
    life-leech diferente, o que reforça a fronteira (D-024a/D-029). Ausência de
    mob mods pós-corte NÃO autoriza colapsar o turno em S11.
  ```

- **S-019 — Ausência de originais não desativa leech:** a ausência de originais físicos, elementais, armor, mitigation ou mob mods pós-corte (D-016/D-028) não desativa a análise por leech. Quando esses eixos estiverem indisponíveis, a consistência de leech (cardinalidade `N_leech` e canal de vida/mana) deve ser usada como evidência **independente** para evitar fusões indevidas de componentes. É proibido aceitar um bloco único apenas por falta de O-interval físico ou por o regime ser pós-corte; é proibido usar a ausência de mob mods como justificativa para pular a análise de leech.

- **S-020 — Bracketing same-mob por leech absoluto, último desempate antes de declarar ambíguo:** quando os dois melhores candidatos empatam em **todos** os critérios 1–8 acima e diferem por exatamente um hit num `shape` de 2 componentes (o gatilho que hoje produz `unresolved/ambiguous_equal_best_partitions`, S-013), rodar um desempate adicional antes de desistir. O hit que muda de componente entre os dois candidatos costuma ser overkill: seu dano exibido é truncado (não confiável para razão leech/dano), mas o **valor absoluto do leech observado continua válido** (não foi capado por HP/mana cheios). Buscar, no turno, a instância do **mesmo mob** mais próxima antes desse hit e a mais próxima depois (a âncora pode ser overkill também — overkill invalida a razão leech/dano da âncora, não o valor absoluto de leech dela; preferir âncora no mesmo estado de Expose Weakness quando existir). Comparar, em cada canal disponível do hit em disputa (vida e/ou mana), a distância absoluta até cada âncora; o candidato vencedor só é aceito se **todos** os canais disponíveis concordarem sobre qual âncora está mais perto. Sem âncora do mesmo mob dos dois lados, com canais discordando entre si, ou com disputa de mais de um hit / `shape` de 3+ componentes, o turno permanece `unresolved/ambiguous_equal_best_partitions` (S-013) exatamente como antes.

```text
Caso-prova obrigatório — mazzerinbarrage 23:47:17 (sessão salva 30/Jun/2026):
  Candidatos empatados: arrow>spell cuts=[7,16] vs cuts=[8,16] (16 hits, cast
  exori dir moe = Ethereal Barrage)
  Hit em disputa (walking pillar, seq 2477, overkill, dano exibido 156):
    life=126, mana=34
  Âncora do mesmo mob ANTES (seq 2463, prey+EW): life=120
  Âncora do mesmo mob DEPOIS (seq 2496, prey):    life=125, mana=34
  Vida: |126-120|=6 > |126-125|=1  => vota DEPOIS
  Mana: âncora antes=37..39, âncora depois=34   => |34-34|=0 vota DEPOIS
  Sem contradição entre canais => cuts=[7,16] vence (AA=7, Barrage=9)
```

- **S-020a — Fallback por núcleo estável de leech absoluto quando falta âncora same-mob:** se S-020 não decidir porque falta âncora do mesmo mob em um dos lados, mas os dois candidatos continuam empatados em todos os critérios 1–8, possuem o mesmo `shape` de 2 componentes e diferem por exatamente um hit, o classificador pode comparar o hit em disputa contra os núcleos estáveis dos candidatos. O núcleo estável anterior é o conjunto de hits principais que permanecem no primeiro componente nos dois candidatos; o núcleo estável posterior é o conjunto de hits principais que permanecem no segundo componente nos dois candidatos. Para cada canal disponível no hit em disputa (vida e/ou mana), comparar o valor absoluto de leech do hit contra a menor distância absoluta até qualquer valor utilizável do núcleo anterior e até qualquer valor utilizável do núcleo posterior. O candidato vencedor só é aceito se todos os canais que conseguem comparar os dois núcleos votarem no mesmo lado. Se faltar núcleo utilizável de um lado, houver empate de distância, canais discordarem, disputa de mais de um hit ou `shape` com 3+ componentes, o turno permanece `unresolved/ambiguous_equal_best_partitions` (S-013). Esta regra não usa razão `leech/dano` em overkill (D-019/D-026), não normaliza dano entre mobs e não introduz limiar numérico.

```text
Caso-prova obrigatório — mazzerinbarrage 22:09:57 (sessão salva 28/Jun/2026):
  Candidatos empatados: arrow>spell cuts=[2,5] vs cuts=[3,5] (5 hits, cast
  exori dir moe = Ethereal Barrage)
  Hit em disputa (darklight source, seq 3200, EW):
    life=157, mana=51
  Núcleo estável ANTES:
    bloodjaw life=147 mana=48
    darklight matter life=163 mana=58
  Núcleo estável DEPOIS:
    bloodjaw life=227 mana=61 overkill
    darklight source life=246 mana=66 overkill
  Vida: 157 está mais perto de 147/163 que de 227/246 => vota ANTES
  Mana: 51 está mais perto de 48/58 que de 61/66 => vota ANTES
  Sem contradição entre canais => cuts=[3,5] vence (AA=3, Barrage=2)
  Desde 25/Out/2026 (emenda de S-014e): A3 S3, o corte continua [3,5] e a Barrage
  ganha o virtual do wound charm que mata o darklight matter dentro dela.
```

- **S-020b — Só canal discriminante vota; canal sem poder de resolução se abstém:** a
  exigência de unanimidade de S-020/S-020a vale entre os canais que são **evidência**, e um
  canal só é evidência quando consegue separar os dois lados. O leech observado é
  a conta arredondada de D-023, então diferenças da ordem do arredondamento
  não distinguem nada. Um canal só vota quando a **margem** entre as duas distâncias
  comparadas — `| |leech − âncoraAntes| − |leech − âncoraDepois| |` em S-020, ou a mesma
  quantidade contra os núcleos estáveis em S-020a — excede a tolerância de valor de leech já
  usada pelo classificador para esse mesmo ruído. Canal cuja margem não supera essa tolerância
  é **evidência ausente** (D-006), não contradição: ele se abstém e **não** bloqueia a decisão
  dos demais. Empate exato de distância é o caso particular de margem zero, logo também é
  abstenção. Se **nenhum** canal for discriminante, o turno permanece
  `unresolved/ambiguous_equal_best_partitions` (S-013) — a regra nunca decide por ausência de
  evidência. Esta cláusula não introduz limiar novo: reusa a tolerância de leech já normativa
  do motor.

```text
Caso-prova obrigatório — gloompillar 08:36:51 (sessão 14/Jul/2026, Ethereal Barrage,
16 hits):
  Candidatos empatados: arrow>spell cuts=[8,16] vs cuts=[9,16]
  Hit em disputa (darklight emitter, seq 5594): life=100, mana=27
  Âncoras do mesmo mob: ANTES (seq 5576) life=80 mana=26
                        DEPOIS (seq 5600) life=104 mana=29
  Vida:  |100-80|=20 vs |100-104|=4   => margem |20-4| = 16  => DISCRIMINANTE, vota DEPOIS
  Mana:  |27-26|=1   vs |27-29|=2     => margem |1-2|  = 1   => NÃO discriminante, abstém
  Resultado: cuts=[8,16] vence (AA=8, Barrage=8).
  Corroboração independente (S-018/D-029): o life-leech salta 85→100 exatamente no
  índice 8 — a mesma fronteira. A mana do turno inteiro vive entre 26 e 30.
```

### Homogeneidade determinística de componentes

- **H-001 — Homogeneidade determinística de componentes elementais não-overkill:** todo componente classificado como spell, runa ou granada elemental/mágica de área deve ser mecanicamente homogêneo quando seus hits forem não-overkill. Um cast concreto não é suficiente para absorver todos os hits do turno. O componente só pode receber hits que sejam compatíveis com o mesmo bloco determinístico, considerando elemento, crit-state, prey, mob mods disponíveis, topologia, timing e leech-cardinality. Se hits não-overkill atribuídos ao mesmo componente se separam em clusters incompatíveis por dano, leech ou cardinalidade, o componente único deve ser rejeitado e o classificador deve testar partições contíguas alternativas. A razão de leech `(vida + mana) / dano` de um componente de área é `leechBase × areaFactor(N_leech)` (D-023): um único componente tem `N_leech` fixo, logo uma única razão; dois blocos contíguos com `N_leech` distinto produzem **níveis de razão distintos**, e esse salto é a fronteira (bidirecional: o AA, atingindo menos alvos, tem razão **maior** — a razão pode cair através da fronteira).

- **H-002 — Cast concreto não vence contra contradição mecânica:** a existência de uma incantação ofensiva concreta é necessária para nomear uma spell, mas não é suficiente para classificar todos os hits do turno como aquela spell. Se o bloco único de spell exige dano/leech/cardinalidade incompatível, o bloco único deve ser rejeitado mesmo havendo cast concreto.

- **H-003 — Invariante de bloco único grande:** todo componente único com 3 ou mais hits principais elegíveis e leech utilizável deve provar que aceita `N_leech = k`, onde `k` é a quantidade de hits principais elegíveis do componente. Se `N_leech = k` não fecha, ou se uma partição contígua alternativa fecha melhor por leech-cardinality, o componente único deve ser rejeitado.

- **H-004 — Homogeneidade e leech são globais:** as regras de homogeneidade determinística e cardinalidade por leech se aplicam a qualquer vocação, qualquer spell, qualquer runa, qualquer granada, qualquer AA de área, qualquer componente e qualquer regime de mob mods. Elas não são regras específicas de Ethereal Barrage. Reforço (D-024a/S-014a/S-014b): `N_leech` é a quantidade de hits principais elegíveis do componente — **não** é quantidade de mobs distintos, nomes únicos de mob, alvos ou criaturas diferentes. Reforço (D-028/S-019): a ausência de armor, mitigation, physicalDmgMod, elementalDmgMod ou mob mods pós-corte **não desativa** a análise de leech-cardinality; quando os mods pós-corte estiverem ausentes, o classificador deve ficar **mais** dependente de leech, timing, ordem e homogeneidade observável — não menos.

  ```text
  Caso obrigatório — barrage 19:00:24 (sessão 16/Jun/2026, pós-corte, sem mob mods):
    cast = exevo mas san (Divine Caldera), sem cast exori dir moe.
    Diferente de 19:00:15, AQUI o AA TEM life-leech (o jogador não está com vida
    cheia), então a fronteira por onset (S-018) NÃO dispara.
    Hits não-overkill, em dois blocos contíguos claros:
      bloco 1 (AA de área):       1030, 1006, 992, 1001   razão ~0.276 (N_leech = 4)
      bloco 2 (Divine Caldera):   720, 720, 720, 920, 717, 920, 720  razão ~0.18 (N_leech = 7)
    Hipótese ERRADA: [11 hits] = 1 spell => A0 S11. Rejeitar: as razões de leech
      formam DOIS níveis (0.276 vs 0.18), logo o bloco não é homogêneo (H-001), e o
      cast concreto de exevo mas san NÃO autoriza absorver os 11 hits (H-002).
    Hipótese CORRETA: A4 S7 (AA primeiro, ordem AA→spell). NÃO aceitar S4 A7
      (violaria a ordem normativa). O mesmo mob (roaming dread) aparece nos dois
      blocos com razão de leech diferente, o que reforça a fronteira (D-024a/D-029).
  ```

- **H-005 — A ordem AA→spell desempata, não cria AA fantasma (converso de H-001/H-002):**
  o prior estrutural "AA primeiro" só pode **separar** um prefixo `arrow` de um bloco
  elemental quando há **evidência positiva** de AA na fronteira. São evidências positivas:
  (a) separação de timing — o hit de AA cai num segundo estritamente anterior ao bloco
  elemental; (b) crit-state distinto na fronteira (D-007/S-008); (c) dano original distinto
  — unir o prefixo ao bloco elemental quebra a interseção homogênea (H-001); ou (d) salto de
  razão de leech `(vida+mana)/dano` entre o prefixo e o bloco (D-023/H-001, o AA tem razão
  **maior**). Quando o bloco é **homogêneo** — mesmo original elemental exato, mesmo
  crit-state, mesmo segundo, e a cardinalidade por leech aceita `N_leech = total` —, a ordem
  AA→spell **não** autoriza separar um AA fantasma só porque a partição `arrow → spell` é
  tecnicamente válida (um prefixo de um único hit é trivialmente válido). O prior é
  **desempate em ambiguidade genuína**, nunca um veto que sobreponha evidência positiva
  convergente. Esta é a simétrica de H-002: assim como o cast concreto não autoriza **fundir**
  hits incompatíveis, a ordem AA→spell não autoriza **separar** um bloco homogêneo. Para bloco
  seguinte **físico** (ex.: Ethereal Barrage, `exori dir moe`), onde AA e spell são ambos
  físicos e indistinguíveis por original elemental, o prior AA-first é preservado (a separação
  vem do eixo físico/timing/leech, não desta regra).

  ```text
  Caso obrigatório — barrage 19:01:55 (cast exevo mas san, Divine Caldera):
    9 hits no segundo :55, todos não-overkill:
      crypt mage 668, cyclursus 857 (×5), roaming dread 672 (×3)   [fora hits de charm]
    Todos os sinais convergem para S9 (componente único de Caldera):
      - timing: 9 hits no mesmo segundo :55, sem hit ~1s antes;
      - crit-state: uniforme não-crítico (os críticos são :57, outro turno);
      - dano original holy: homogêneo ~703 (668→703, 672→703, 857→~702);
      - leech-cardinality: N=1 rejeitado em todos; o bloco fecha em N_leech = 9.
    Hipótese ERRADA: A1 S8 (separa o crypt mage 668 como AA fantasma) — vencedora
      apenas pela precedência do prior AA-first, sem evidência positiva. REJEITAR.
    Hipótese CORRETA: A0 S9.
  ```
  **Emenda (01/Jan/2027, change `fix-mob-armor-and-kill-aware-block-cache`, decisão do usuário) — magia que só tem
  morte depois do corte.** Golpe que matou não dá dano original (D-011), então o bloco seguinte não mostra que o
  prefixo é dele. O prefixo fica na magia quando o AA da sessão é físico, ele tem 3 golpes vivos ou mais (o piso de
  H-003), há mob repetido e todo mob repetido no mesmo estado tomou dano **igual**. As outras condições continuam:
  mesmo segundo, mesmo crit-state e original comum no elemento da magia. No AA físico a armadura é sorteada por alvo:
  no `e924fac3`, 275 de 277 AAs com mob repetido têm danos diferentes, e os 2 com tudo igual eram Calderas partidas.
  Casos-prova (Divine Caldera): `e924fac3` `10:03:21` → `A0 S11` e `10:14:57` → `A0 S6`; `7d583171` `09:57:43`
  → `A0 S5`; `7e70398e` `19:18:24` → `A0 S4`; `f9b08ec0` `21:23:05` → `A0 S5` e `21:24:19` → `A0 S9`. O leech
  confirma: no `7d583171`, os três `369`, inclusive o que mata, curam 52 de vida e 17 de mana cada.
  - **H-005-nota (notação) — `H-005a`–`H-005d` são as alíneas (a)–(d) acima; `H-005e` em diante
    são regras autônomas.** As quatro evidências positivas de AA vivem **dentro** do corpo de
    H-005 como alíneas, e são citadas em outros pontos do documento e no motor pela forma
    `H-005<letra>`: `H-005a` = separação de timing, `H-005b` = crit-state distinto,
    **`H-005c` = dano original distinto**, `H-005d` = salto de razão de leech. A partir de `e`
    a letra passa a designar **regra autônoma** com título próprio (`H-005e`, `H-005f`, `H-005g`), não
    alínea. Isso resolve a alínea pendurada: `M-035a` cita `H-005c` no sentido exato da alínea
    (c) — a isenção de beam neutraliza *dano original distinto* como evidência de AA —, e
    nenhuma regra nova precisa ser escrita para sustentar aquela citação. Registrado em
    26/Ago/2026 (mapa #12 / ticket #21).


- **H-005e — O leech observado declara em quantos alvos o hit bateu (inversão de D-023):**
  `ESTADO: decidida (26/Ago/2026, mapa #12 / tickets #15 e #20) e IMPLEMENTADA no motor em
  26/Ago/2026 (change `implement-h005e-h005f-h005g-leech-cardinality-rules`). Ver a nota de
  implementação abaixo: a semântica no motor é ADITIVA.`

  Por D-023 o leech de um hit é `dano × taxa × areaFactor(N)`, com
  `areaFactor(N) = 0,1 + 0,9/N`. Logo a razão entre o leech **observado** e o leech
  **esperado a `N = 1`** *é* o próprio `areaFactor(N)`, e a relação inverte:

  ```text
  razão = leech_observado / (dano × taxa)          N = 0,9 / (razão − 0,1)
  ```

  O hit, portanto, **declara** em quantos alvos a ação bateu — sem limiar e sem comparação com
  os outros hits do turno. Isso é evidência de primeira classe sobre a **cardinalidade** do
  componente e alimenta as alíneas (a)–(d) acima: um primeiro hit que declara `N > 1` não pode
  ser AA single-target, e um bloco cujo primeiro hit declara `N = k` (o total de hits do bloco)
  é um componente único — separar dele um AA é fabricar AA fantasma, exatamente o que H-005
  proíbe.

  Condições de uso:
  - **menor `N` entre vida e mana.** Um canal capado só pode *inflar* a estimativa, nunca
    deprimi-la; o menor dos dois é o piso honesto.
  - **overkill não estima.** O dano exibido é truncado e a razão perde o denominador; um hit
    overkill não declara nada (mas continua rotulável por posição ou por crit-state).
  - **o arredondamento é a tolerância.** Não há limiar a calibrar: `N` é comparado ao inteiro
    mais próximo.
  - **escopo:** knight, sorcerer, druid e monk. RP em pack tem o classificador de bandas.
  - **isenções herdadas de H-005:** beam validado (M-035) e estágio atrasado de ação
    multiestágio (M-016d/M-016e) não são avaliados por esta alínea — nesses dois casos a
    cardinalidade plana do bloco não é a mecânica real.

  **Limite de resolução (emenda de 26/Ago/2026, ticket #20).** A margem estrutural é enorme em
  `N = 1` e encolhe rápido: como o degrau entre `N` vizinhos é `0,9/(N(N+1))`, vale
  `1→2: 45 %`, `2→3: 27 %`, `7→8: 6,5 %`, `8→9: 5,9 %`. O **Combat Mastery** do
  knight (M-042c, até `+12%` por criatura) infla o **dano exibido** sem inflar o leech; como o dano
  está no denominador da razão, isso **superestima `N`**. Em `k ≳ 6` essa perturbação é **maior**
  que o degrau entre `N` vizinhos. (Emenda de 11/Dez/2026: o texto atribuía isso ao perk alpha, mas o
  leech acompanha o alpha em todas as datas medidas, M-045; o caso-prova `tom` é knight com escada.) Portanto:

  > `N` é confiável para decidir **"é ou não é 1"** em qualquer `k` — o degrau `1→2` é imune ao
  > Combat Mastery por uma ordem de grandeza. `N` **não** é confiável a `±1` quando `k ≳ 6`, e um `N`
  > fracionário longe do inteiro nessa faixa **não** é divergência mecânica.

  **Nota de implementação (26/Ago/2026) — a semântica implementada é ADITIVA.** No motor, a
  inversão **acrescenta** um caminho de prova: um hit declara `N = x` se a aceitação exata já
  existente fecha em `x` **ou** se a inversão arredonda para `x`. O teste exato, com sua
  tolerância calibrada, **permanece vivo** como caminho alternativo — o texto acima diz "sem
  limiar", e isso descreve a inversão, não o motor inteiro. A escolha foi deliberada: por
  construção a semântica aditiva só pode **criar** evidência de AA, nunca retirá-la, o que
  mantém o drift auditável (todo turno alterado é um ganho a julgar, nunca uma perda a
  explicar). A alternativa substitutiva foi medida e rejeitada por produzir também perdas de
  AA em turnos hoje resolvidos, duas delas na própria faixa de baixa resolução declarada
  abaixo. Decisão do usuário, 26/Ago/2026.

  **A dispersão do sufixo é ASSIMÉTRICA, e só a dispersão para cima é tolerada.** O sufixo é
  julgado contra `N = k − 1`, que é justamente a faixa em que esta regra se declara não
  confiável a `±1`. Exigir que ele crave `k − 1` seria exigir a metade não confiável do juízo
  para autorizar a metade confiável (`é ou não é 1`). Mas o erro tem **direção conhecida**: o
  Combat Mastery (M-042c) infla o **dano exibido** sem inflar o leech e, como o dano está no denominador da
  razão, ele **superestima** `N` — sempre para cima. Portanto:

  > Quando o primeiro hit declara `N = 1`, o sufixo prova o bloco se todos os seus hits com
  > leech utilizável declararem `N ≥ k − 1`. Dispersão **para baixo** continua sendo
  > contradição e barra a separação.

  Piso: `k − 1 ≥ 4`. Em sufixo pequeno o degrau entre `N` vizinhos é grande demais para o Combat
  Mastery explicar, e uma diferença ali é contradição real, não ruído. Caso-prova do que o piso barra:
  `tom` `12:27:56` (`k=2`, sufixo de 1 hit declarando `N=2` contra o primeiro declarando `N=1`)
  — permanece `A0`.

  Medido em `tom`: o primeiro hit dos turnos destravados declara `N = 1` com `raw` entre
  **1,01 e 1,10** (apertado; o degrau `1→2` é imune ao Combat Mastery por uma ordem de grandeza) e o
  sufixo dispersa em `k−1`, `k`, `k+1` — **nunca abaixo**. `tom` sai de **124** turnos `a=0`
  para **44**, dos quais **39 são corretos** (6 de hit único e 33 cujo primeiro hit declara
  `N` entre 2 e 9, ou seja, não é AA).

  Segurança medida no corpus (#15): **5201 concordâncias contra 4 divergências**; das quatro,
  `dlc ms 21:52:34` (`N = 9,43`) e `monk 2 07:19:20` (`N = 4,90`) caem na faixa de baixa
  resolução e devem ser relidas à luz desta emenda.

  ```text
  Casos-prova (fixture `tom`, EK, raubritter — todos A0, todos com N longe de 1):
    12:32:31  Berserk, k=6, crit uniforme, N=6,11        → A0 S6
    12:26:16  Berserk, k=8 limpo, N=8,05                 → A0 S8
    12:30:20  Front Sweep, k=2, N=1,99                   → A0 S2   (k baixo: N discrimina)
    12:34:34  Whirlwind Throw, hit ÚNICO, N=6,07         → A0 S1   (o hit é a área; o AA faltou)
  Caso-prova do limite de resolução:
    12:38:42  Fierce Berserk, k=8 confirmado, N=9,28     → A0 S8   (fora da resolução, NÃO é
                                                                    divergência)
  Limite declarado — N=1 sem sufixo NÃO decide componente:
    12:32:09  Front Sweep, hit ÚNICO, N=0,99             → A0 S1
    Um hit que declara N=1 bateu em um alvo, mas uma spell single-target também bate em um
    alvo. Sem sufixo contra o qual contrastar, esta alínea é necessária e não suficiente:
    ela nunca promove um hit a AA sozinha.
  ```
- **H-005e-nota — Canal que não fala não anula o hit (21/Set/2026):** um canal cuja razão fica
  abaixo do piso de área (vida ou mana quase cheia, capado) é descartado **sozinho**, como o canal
  ambíguo; o outro canal continua declarando `N`. Idem para a vida de hit marcado com Bounty Life
  desconhecido (D-022b), que se abstém em vez de ler "leech acima do esperado". Só `N < 1` num canal
  que fala anula o hit. Casos-prova: `tom 3` `09:56:43` (skirmisher 797, vida 22 capada, mana declara
  N=1) e `tom 2` `13:07:14` (chastener 2135, vida 15 capada, mana declara N=2 = k−1).

- **H-005f — O veto de cardinalidade fundida tem jurisdição: ele não reverte decisão de degrau
  acima do dele:**
  `ESTADO: decidida (26/Ago/2026, mapa #12 / ticket #21) e IMPLEMENTADA no motor em
  26/Ago/2026 (change `implement-h005e-h005f-h005g-leech-cardinality-rules`), com a lista de
  jurisdição CORRIGIDA na implementação — ver a correção logo abaixo da tabela.`

  A resolução single-target escolhe entre `A0` (bloco fundido) e `A1` (prefixo AA + bloco) por
  uma **escada de canais de evidência**: o primeiro canal que fecha decide, e a ordem da escada
  *é* a ordem de precedência entre os canais. O veto `h005_merged_leech_exact_blocks_aa_split`
  — o bloco fundido fecha exato em `N = k` e o primeiro hit não fecha em `N = 1`, logo o corte
  posicional era leitura de variação normal — **não** é um canal da escada: ele roda depois
  dela e reverte um `split` já escolhido, qualquer que tenha sido o canal que o escolheu.

  Isso é ilegítimo quando o canal vencedor está **acima** do veto na escada. A evidência do
  veto é cardinalidade por leech, que já tem canal próprio (`forceA1`, D-023/H-005(d)); quando
  esse canal perde, a mesma evidência não pode voltar por fora e derrubar um canal que a escada
  colocou em posição superior. O veto passa a ter **jurisdição declarada**: age sobre o canal de
  leech e sobre tudo abaixo dele, nunca sobre o que está acima.

  A precedência é **posicional**, não por natureza da evidência: os canais de estágio atrasado
  multiestágio e de hit virtual por charm-kill também são leech, mas estão acima do `forceA1` na
  escada e por isso ficam protegidos. A ordem da escada é a regra; a natureza do canal não a
  reabre.

  ```text
  Sob jurisdição do veto (o veto age)      Protegidos (o veto não age)
    ek_a1_forced_by_leech_cardinality_*      single_target_aa_rune_using_boundary
    ek_positional_aa_confirmed_by_            ek_timestamp_boundary_aa_then_spell
      leech_cardinality                       ek_positional_aa_confirmed_by_crit_state_boundary
    ek_positional_aa_confirmed_by_same_mob_   single_target_aa_multistage_action_first_hit_
      exactness_boundary                        leech_signature
    single_target_aa_physical_order_          single_target_aa_split_required_by_virtual_
      tiebreak_after_clean_leech_tie            zero_leech_cardinality
      (o default, quando nenhum canal
       dispara)
  ```

  > **CORREÇÃO DE 26/Ago/2026 (implementação).** A primeira redação desta regra colocava
  > `ek_positional_aa_confirmed_by_same_mob_exactness_boundary` entre os **protegidos**. Estava
  > errado, e o erro vinha da tabela de alcance de #21, que mediu o canal errado em **4 dos 5**
  > turnos. Medido turno a turno na implementação, os quatro `A0` que o veto precisa preservar
  > (`night harpy` `15:02:06`/`15:02:23`/`15:02:28` e `tom` `12:32:31`) vêm desse canal, **não**
  > de `forceA1`. Protegê-lo os transformava em `A1`, quebrando três casos-prova de `H-005` e um
  > caso-prova da própria `H-005e`. O canal está **sob jurisdição**.

  A lista normativa é a de **jurisdição** (à esquerda), não a de protegidos: um canal novo
  nasce **protegido** e só entra sob o veto por decisão explícita. O veto pode encolher com o
  tempo, nunca crescer por omissão.

  **A jurisdição não é expressável como um ramo da escada.** Um `else if` posicionado logo
  abaixo do `forceA1` só seria alcançado quando o `forceA1` **não** disparasse — e portanto
  deixaria de vetar exatamente o canal que o veto precisa vetar. "Virar degrau" é metáfora de
  precedência, não de posição no código: a forma que expressa a jurisdição num único lugar é a
  guarda sobre o `reason` já escolhido. O veto continua sendo pós-processador; o que muda é que
  ele deixa de ter alcance universal.

  **Escopo.** Esta regra vale para o veto de cardinalidade fundida. O outro pós-processador da
  mesma família (`h005_same_mob_state_exact_match_blocks_aa_split`, exatidão same-mob por
  S-004a) **não** recebe jurisdição declarada aqui — medido em 26/Ago/2026, ele dispara em **0
  turnos** em todo o corpus, então declarar sua jurisdição seria doutrina sem caso. Se ele
  voltar a disparar, é esforço novo.

  ```text
  Alcance medido no corpus inteiro — o veto dispara em 5 turnos. Canal MEDIDO turno a turno
  na implementação (26/Ago/2026); a coluna de #21 dizia `forceA1` nos quatro primeiros e
  estava errada:
    night harpy  15:02:06  k=5  canal = same_mob_exactness  → sob jurisdição, NÃO muda
    night harpy  15:02:23  k=5  canal = same_mob_exactness  → sob jurisdição, NÃO muda
    night harpy  15:02:28  k=5  canal = same_mob_exactness  → sob jurisdição, NÃO muda
    tom          12:32:31  k=6  canal = same_mob_exactness  → sob jurisdição, NÃO muda
    tom          12:34:11  k=3  canal = crit-state          → PROTEGIDO, corrige

  Os três `night harpy` (Groundshaker) são os casos-prova que justificam o veto existir e
  continuam intocados — a regra não os afrouxa, apenas delimita onde o veto vale.

  Caso-prova da correção — `tom` `12:34:11` (Executioner's Throw, `exori amp kor`):
     757  raubritter skirmisher   OK            (sem crit)   → AA
     604  raubritter chastener    CRIT SB OK                 → spell
    1389  raubritter skirmisher   CRIT OK                    → spell
    Hoje `A0 S3` pelo veto. Correto `A1 S2`. Os três hits são overkill, então H-005e é muda
    aqui (overkill não estima) e a única evidência viva é o crit-state: por D-007/S-008 o
    crítico rola uma vez por ataque e atinge todos os alvos de área igualmente, logo um hit
    não-crítico não pertence ao mesmo ataque que dois críticos. A fronteira é inequívoca.
  ```

  **Raio.** Efeito direto de **1 turno**, por construção: a guarda só pode **remover** aplicações
  do veto, e as únicas removidas são as que vinham de canal protegido. O efeito cross-turno
  (consumo de ação por N-008a/M-013a/M-013b a partir do turno que muda) não é coberto por esse
  argumento e exige dump completo contra o baseline na implementação.
  (H-005, H-005e, D-023, D-007, S-008, N-008a)


- **H-005g — Low Blow misto no MESMO mob é fronteira de componente (último recurso):**
  `ESTADO: decidida (26/Ago/2026, mapa #12 / ticket #17) e IMPLEMENTADA no motor em
  26/Ago/2026 (change `implement-h005e-h005f-h005g-leech-cardinality-rules`). A guarda de
  último recurso foi CORRIGIDA em 27/Ago/2026 (change
  `fix-amp-kor-tier-inference-and-h005g-cut-gate`): ela testava mudez sobre o primeiro hit,
  não sobre o corte. Alcance no corpus: 1 turno (`tom 2` `12:58:06`); era 0 com a guarda
  anterior. Coberta por teste sintético e por caso de gabarito.`

  Fato de domínio: **Low Blow é charm de bestiário aplicado por criatura, e a proc é decidida
  uma vez por ataque** — se um componente procou Low Blow, todos os hits daquele componente
  sobre aquela criatura recebem. A contrapositiva é a regra:

  > Dois hits do **mesmo mob**, no mesmo turno, um com Low Blow e outro sem, **não pertencem ao
  > mesmo componente**.

  **Escopo `same-mob` é constitutivo, não uma precaução.** Entre mobs **distintos** o Low Blow
  misto é o caso **normal** e não prova nada: o charm é por criatura, então um componente de
  área que acerta `raubritter marksman` (com charm) e `raubritter chastener` (sem) exibe LB em
  uns hits e não em outros sem que exista fronteira alguma ali. Medido no corpus inteiro em
  26/Ago/2026: **55 componentes já resolvidos** têm LB misto **cross-mob**, contra **8** com LB
  misto **same-mob**. Ler LB cross-mob como fronteira fatiaria 55 blocos corretos — proporção de
  7 para 1 contra. Qualquer releitura desta regra que perca o `same-mob` está errada.

  **Último recurso.** Esta regra só é consultada quando `H-005e` (inversão do leech) é **muda**
  sobre o corte em questão: sufixo inteiramente overkill, leech ausente ou não utilizável, ou
  `k` na faixa de baixa resolução em que `N` não discrimina a `±1`. Quando a inversão do leech
  decide, ela decide. Razão: no corpus observado os dois sinais são **colineares** — o hit com
  Low Blow *é* o hit que declara `N = 1` —, e dois canais disputando o mesmo corte só criam
  questão de precedência sem ganho. Como toda folga de último recurso, roda em passada própria,
  depois da passada principal, nunca negociando tolerância com ela.

  **Posição na escada.** Nasce **protegida** na jurisdição de `H-005f`: canal novo não entra sob
  o veto `h005_merged_leech_exact_blocks_aa_split` por omissão, só por decisão explícita.

  **"Muda sobre o corte" ≠ "muda sobre o primeiro hit" (corrigido em 27/Ago/2026).** A
  primeira implementação desta regra lia a cláusula de último recurso como
  `leechDeclaredN(hits[0]) == null`, isto é, mudez sobre o **primeiro hit**. As duas leituras
  não são equivalentes: a inversão pode declarar `N = 1` no primeiro hit e ainda assim **não
  decidir o corte**, porque `shouldForceA1ByLeech` exige também suporte do sufixo
  (`suffixUsableOk`), de beam ou fronteira de crit-state. Com sufixo majoritariamente overkill
  ou sem leech, o suporte não fecha e `force` é falso. O predicado correto é `!forceA1.force`.

  **Alcance medido: 1 turno (27/Ago/2026).** Varredura do corpus completo com a guarda
  corrigida (`2.939` blocos fundidos, 38 pares): **1** turno — `tom 2` `12:58:06`. Com a
  guarda anterior o alcance era **0**, e é isso que a medição de 26/Ago/2026 registrava.

  Aquela medição (19.356 turnos, ticket #17) dizia: *"Não existe, no corpus, um único turno em
  que o Low Blow decida e `H-005e` seja muda"* — **e estava certa para o corpus daquele dia**,
  que tinha 5 fixtures com LB misto same-mob (`tom` 23, `bastion` 10, `night harpy` 6,
  `death echo` 2, `monk` 2), 35 já resolvidos por canal acima e 8 resolvidos por `H-005e`. O
  fixture `tom 2` entrou depois e é o contraexemplo: primeiro hit declara `N = 1` pelo canal de
  vida (`825/1579 = 52,2%` contra taxa efetiva `53,2%`), o sufixo tem só 1 hit com leech
  utilizável (dois overkill, um sem leech) e portanto não alcança o piso `min(2, kSuffix)`.
  A afirmação de inexistência **não vale mais**; o que vale é o alcance medido acima.

  ```text
  Caso-prova POSITIVO (forma da fronteira) — `tom` `12:27:15`, Berserk, k=8:
    1700  raubritter marksman  CRIT LB   N=1,02   → AA
     770  raubritter marksman            N=7,07   → spell
     818  raubritter chastener           N=7,40   → spell
     ... (mais 5 hits, N ≈ 7)
    Mesmo mob (`raubritter marksman`) com LB no primeiro hit e sem LB no bloco seguinte ⇒
    componentes distintos. Correto `A1 S7`. Aqui H-005e decide sozinha (1,02 vs 7), então
    H-005g é MUDA por construção — o caso mostra a forma, não o ganho.

  Caso-prova NEGATIVO (o que a regra NÃO pode cortar) — `bastion` `15:17:52`, spell:8:
    chastener, skirmisher, marksman/LB, skirmisher, marksman/LB, marksman/LB,
    skirmisher, skirmisher
    Um único componente, LB misto por CRUZAMENTO DE MOB. Não há fronteira: o charm está no
    `marksman` e não no `chastener`/`skirmisher`. Este é o formato de 55 componentes do corpus.
  ```

  **Veredito sobre `componentCritState` — a exclusão global de Low Blow é MANTIDA.**
  `componentCritState(h) = onslaught || (realCrit && !lowBlow)`
  (`js/unified-validation.js:239`) continua excluindo `lowBlow`. Razão: aquele predicado compara
  hits de mobs **quaisquer** dentro de um bloco — ele não conhece a criatura. Admitir Low Blow
  ali importaria a heterogeneidade **cross-mob** (os 55 componentes acima) para dentro do
  crit-state e produziria exatamente as fronteiras falsas que o escopo `same-mob` desta regra
  existe para impedir. Low Blow é uniforme por componente **por criatura**, e crit real é
  uniforme por componente **por ataque**: são quantificadores diferentes e não cabem no mesmo
  predicado. `H-005g` é o lugar certo do sinal porque é a única formulação que carrega o escopo
  `same-mob`. Caso-prova da assimetria — `night harpy` `14:57:35`: o AA é `marksman 1252 CRIT`
  (crit real, sem LB) e o bloco da spell contém `marksman 906 CRIT LB`; dobrar Low Blow dentro do
  crit-state colapsaria os dois em `c` e **apagaria** a fronteira que hoje o motor acerta por
  `ek_positional_aa_confirmed_by_crit_state_boundary`.
  (H-005, H-005e, H-005f, S-004a, S-008, D-007)

### Fase 2 — Nomear


  **Pendência (21/Set/2026, M-034b):** o único caso real em que H-005g decidia, `tom 2` `12:58:06`, passou a ser decidido antes pelo teto de alvos do Executioner's Throw (tier 2,25, bloco de 5 impossível), com o mesmo corte. H-005g continua implementado e com a assinatura presente nesse turno, mas sem caso real em que decida sozinho.
- **N-001 — Segmentação imutável:** nomear não pode remover ou mover fronteiras.
- **N-002 — AA:** verificar coerência física, posição e cooldown.
- **N-003 — Spell:** verificar spell ofensiva concreta compatível.
- **N-004 — Granada:** verificar cast anterior e impacto único entre cast+2 e cast+4.
- **N-005 — Runa:** verificar runa não conflitante e compatível com seu perfil.
- **N-006 — Não resolvido:** sem evidência suficiente, usar `unresolved_component_N`.
- **N-007 — Uma ação por componente:** um componente recebe no máximo uma ação.
- **N-008 — Um componente por ação:** uma ação nomeia no máximo um componente.
  - **N-008a — A exclusividade é cross-turno e vale para as três naturezas de ação:** uma ação consolidada num turno resolvido não é mais oferecida a nenhum outro turno. Isso já valia para granada (M-025, janela `[cast+2, cast+4]`), mas a janela de spell (`[impacto-1, impacto+1]`, M-012/M-013) e a fronteira `Using` de runa (M-017/M-018a) cruzam a fronteira provisória de 2 s (T-002) do mesmo jeito, e sem a exclusividade o turno seguinte reivindica a mesma ação. O consumo é por varredura e em ordem cronológica; passes de sondagem que resolvem turnos isolados ou fora de ordem não consomem nada. Casos-prova: `uhax 3 ed` `03/Jul/2026` `13:43:53`/`13:43:55` — existe **um** `exevo ulus tera` (`:54`) e ele pertence a `:53`; o bloco de `:56` é a runa Great Fireball da `Using` de `13:43:56`, cuja assinatura por-mob normalizada (`1 : 1,0033 : 0,923 : 0,803`) é a dos blocos GFB de `:58` e `13:44:07`, não a do Terra Burst de `:53` (`1 : 1,047 : 1,001`). E `bakra`/`jaded` `10/Jun/2026` `09:29:22`/`09:29:24` — `Divine Caldera` é de área e atinge cada mob **uma vez** por cast, então o `exevo mas san` de `:23` não pode explicar `733` e `565` no **mesmo** `bakragore`: o hit de `:24` é auto-ataque.
- **N-009 — Nome concreto:** spell, runa e granada devem carregar nome ou incantação concreta.
- **N-010 — Token genérico:** `spell`, `rune` ou `grenade` sem `actionLabel` não é saída pública válida.
- **N-011 — Exclusividade:** nomear um componente como spell impede qualquer componente do mesmo turno de ser nomeado como runa, e vice-versa.


**Regra normativa curta de N_leech:** em todas as fórmulas de leech deste classificador, `N_leech` significa a quantidade de hits principais elegíveis do componente. `N_leech` nunca significa quantidade de mobs distintos. `N_leech` **não depende de armor, mitigation ou physicalDmgMod** (D-028): a indisponibilidade desses dados não altera a contagem de hits principais nem desativa o teste de `areaFactor(N_leech)`. Se um componente possui dois hits no mesmo mob, então `N_leech = 2`. Se possui quatro hits em dois mobs, então `N_leech = 4`. `damage reflection`, `wound charm`, `overpower charm`, dano de field/DoT (M-038) e procs anexos não incrementam `N_leech`.

## 6. Regras por regime

### RP em pack

- **V-001:** usar originais físicos para AA e Ethereal Barrage e originais holy/elementais para spell, runa e granada.
- **V-002:** variação física de AA entre mobs não cria novos componentes quando os intervalos ainda intersectam.
- **V-003:** spell ou runa podem coexistir com granada no mesmo turno, mas runa e spell não podem coexistir no mesmo turno.
- **V-004:** all-arrow com cast próximo não vira automaticamente all-spell.
- **V-005:** prefixo fisicamente coerente permanece AA mesmo quando o sufixo é spell.

### Boss e alvo único

- **V-006:** cada ação concreta produz no máximo um hit no boss.
- **V-007:** dois hits no mesmo timestamp podem ser AA → spell, nunca dois hits da mesma ação single-target.
- **V-008:** um terceiro hit compatível com granada pode formar AA → spell → granada.
- **V-009:** cooldown pode produzir turnos sem AA, como granada → spell.
- **V-010:** hit posterior não pode virar segundo AA por falta de outra ação conhecida.

### Knight, sorcerer, druid e monk — AA por posição + cardinalidade de leech

Estas quatro vocações compartilham a mesma topologia/cardinalidade de AA (M-031/M-032:
exclusivamente single-target, zero ou um hit de AA por turno). Quando o turno tem uma
ação ofensiva concreta alinhada — um cast de spell (`nearestSpellCastForTurn`,
`actions.spellCasts`) ou, na ausência de spell compatível, uma runa (`actions.runeUses`,
sinal `Using one of N ... runes`, M-017) —, o classificador decide o corte AA×componente
por posição do primeiro hit e cardinalidade de leech — **sem** exigir coerência de origem
física ou elemental entre os hits do bloco resultante (diferente do Eixo 2-físico do RP,
que exige essa coerência por ser a única vocação com AA de área). Esta seção era descrita
só para EK (Knight); generalizada por `generalize-single-target-aa-resolver` após medir o
mesmo mecanismo em pack fights de Monk (`logs/serverlog6..9.txt`), e estendida de spell
para runa por `generalize-single-target-aa-resolver-to-runes` — spell continua tendo
prioridade sobre runa quando ambas forem candidatas (T-006/M-019 já impedem as duas
coexistirem no mesmo turno; nenhum fixture real exercita esse empate). Runa continua
sujeita à sua própria cardinalidade de nomeação: runa single-target (Sudden Death, Icicle,
Holy Missile) recebe no máximo um hit por turno mesmo dentro deste caminho (M-033) — o
corte por posição/leech decide onde a fronteira cai, não autoriza mais de um hit numa
runa single-target.

- **V-011:** posição do primeiro hit é evidência primária de AA.
- **V-012:** fronteira de crit-state é confirmação forte.
- **V-013:** leech é confirmação ou contradição secundária.
- **V-014:** overkill nunca cria contradição de leech.
- **V-015:** evidência inconclusiva gera diagnóstico; não apaga silenciosamente o AA posicional.
- **V-015a — Cardinalidade de leech como fronteira sob overkill:** em um turno dominado por overkill no qual nem originais elementais/físicos nem razão de leech conseguem formar fronteira confiável, a cardinalidade por leech (S-014/S-015) é sinal de fronteira primário. O classificador deve testar partições contíguas e validar se cada bloco de `k` hits principais elegíveis aceita `N_leech = k` pelo leech absoluto e pela reconstrução de dano real. O caso de AA single-target como outlier é apenas uma manifestação comum dessa regra, não a única. É proibido colapsar o turno inteiro em spell por ausência de originais quando o leech absoluto sustenta uma partição menor.
- **V-015b — O bloco de spell não é validado por origem física/elemental comum:** para as quatro vocações desta seção, o bloco de spell resultante do corte por posição/leech NÃO deve ser rejeitado por ausência de intersecção física (`physical_intersection_empty`) ou por dispersão elemental entre mobs distintos (`elemental_cluster_span_too_wide`) — **`same_mob_state_exact_original_mismatch` não pertence a esta lista**: ele compara hits do MESMO mob no MESMO estado, não mobs distintos, e continua sendo o veto duro de S-004a, isento apenas por mecânica declarada de múltiplos níveis por-mob (S-004a). A versão anterior desta regra o listava aqui, contradizendo S-004a; a exatidão same-mob permanece veto duro, e o conserto dos blocos que hoje dependem da isenção é agrupar por nível declarado, não afrouxar o veto — esses testes (S-007/V-001) são exigência exclusiva do Eixo 2-físico do RP (AA × Ethereal Barrage), não desta seção. Caso-prova: `serverlog6`/`localchat6` `07:10:55` (Monk, pack de raubritter) — 6 hits físicos contra 4 mobs distintos com dano decrescente (784, 735, 695, 715, 625, 618) e intervalos físicos revertidos disjuntos entre si; sem AA por cardinalidade/posição, o turno é um único bloco `spell` de 6 hits, e a ausência de origem física comum entre os mobs não é motivo de rejeição. Contra-exemplo que permanece válido pelo mesmo mecanismo mesmo quando a origem física dos hits **converge**: `serverlog6`/`localchat6` `07:10:57` — 1 AA (chastener, 558) + 9 hits de `exori mas amp pug` cujos intervalos físicos já se intersectam; o resultado não muda por ser decidido por posição/leech em vez de pela busca de partição genérica. **Emenda de 07/Dez/2026 (#44, decisão do usuário):** o bloco de spell físico deste caminho (EK e monk) passa pelo veto de crítico homogêneo (D-007): o crítico é sorteado por ataque e não depende de elemento. A exatidão same-mob (S-004a) continua sem rodar nesse bloco, por dois motivos de jogo informados pelo usuário: no EK, a arma elemental divide o golpe (spell e AA) em parte física e parte do elemento da arma, somadas numa linha só do log, e sem saber a divisão o dano não é reversível; no monk, o *Elemental Bond* faz o golpe (spell e AA) ser 100% do elemento da arma (físico, earth ou energy), e a conferência espera a inferência desse elemento por sessão (#61). Medição: nenhum turno do corpus muda; com o veto forçado a reprovar, ~2000 turnos mudam (`tom`, `tom 2`, `tom 3`, `night harpy`, `bastion`, `picture`, `ek boss`, `monk`, `monk 2`, `serverlog6..9`), logo o veto é exercitado e nenhum bloco do corpus mistura crítico.
- **V-015c — `exori mas amp pug` (Monk):** incantation ausente de toda tabela de ações até `generalize-single-target-aa-resolver` (`js/unified-classification-engine.js` não a conhecia). Registrada com `element: physical`, `topology: area`, `vocation: monk`, confirmados pelo dano observado em todas as ocorrências de `logs/serverlog6..9.txt` (sempre físico, sempre 3+ mobs distintos no mesmo turno). Nome de exibição (`label`) deliberadamente **não** registrado — sem fonte confiável para o nome oficial da spell nesta ambiguidade; a exibição usa o fallback de texto (idêntico ao comportamento anterior ao registro).
- **V-015d — O bloco de runa também não é validado por origem física/elemental comum (extensão de V-015b para runa):** para as quatro vocações desta seção, quando a ação concreta do turno é uma runa (não spell), o bloco resultante do corte por posição/leech também NÃO deve ser rejeitado por `physical_intersection_empty` ou `elemental_cluster_span_too_wide` — a mesma razão de V-015b se aplica, agora ao caminho de runa. Caso-prova: `logs/uhax 3 server log ed.txt` + `logs/uhax 3 local chat ed.txt` (druid), sessão salva `Fri Jul 03 13:46:53 2026`, janela `13:33–13:42` — turnos de `Using one of N great fireball runes...` contra múltiplos mobs (darklight striker/matter/source, walking pillar), onde mobs com bônus Prey ativo revertem para um original elemental sistematicamente mais baixo que os demais hits do mesmo cast (achado à parte, não corrigido aqui: o `Bounty Talisman Effect` do `walking pillar` ainda não é lido pelo motor). Antes de `generalize-single-target-aa-resolver-to-runes`, isso levava 150 de 257 turnos da janela a `status=unresolved reason=no_valid_partition`; o mesmo log/vocação, na sessão salva `Tue Jun 30 21:02:55 2026` (janela `20:49–21:02`, sem bônus Prey na maioria dos turnos), já resolvia 219/350 turnos via componente rune — mostrando que a composição de mobs não era a causa, e sim a ausência do caminho de posição+leech para o eixo runa.

### Mage/druid

- **V-016:** AA de varinha pode ser intermitente e single-target.
- **V-016a — Teto de dano do AA de mage (23/Nov/2026, change `fix-mage-false-aa`, decisão do
  usuário):** um componente `arrow` de sessão de sorcerer ou druid com algum hit de dano mostrado
  acima de `400` é inválido. Vale na validação de partição, no resolvedor de AA posicional e na
  partição alternativa testada depois de um veto duro. Overkill só subestima o dano real, então o
  dano mostrado nunca passa do teto por engano. Medição (`reports/mage-aa-max/result.txt`, opções
  da UI, todas as sessões de sorcerer/druid): o AA de varinha vai até ~220 sem crítico, e o maior
  AA real é `290` crítico (`ms boss` S23 `20:47:43`). Os cinco "AA" acima disso eram todos
  errados: `ingol 3 uptime` `16:54:17` (`905`, explosão do Death Echo, D-011c), `kim` `16:26:05`
  (`2856`, Great Energy Beam, Dodge de Hazard) e `dlc ms` S1 `21:52:34` (`783`), `Hakka` S8
  `21:53:00` (`492`) e S9 `21:56:25` (`504`). Esses três últimos são o primeiro golpe de uma
  sessão com o log cortado, sem cast do dono que os explique, e ficam como borda não resolvida
  (T-007). No `dlc ms` as 8 Great Fire Wave do mesmo turno vão junto, por decisão do usuário. O
  teto é um número fixo: arma de mage futura que bata mais que isso no AA pede revisão desta
  regra.
  **Emenda (31/Dez/2026, change `close-same-mob-mismatch-turns`):** no golpe com bônus de prey, o teto é comparado com o
  dano mostrado dividido por `1,25`. Caso-prova: `0ec53bf7` `20:33:35` (sorcerer), auto ataque de `403`, cerca de
  `322` sem o prey → `A1 + Energy Wave 8`. Druid: sem log real que confira.
- **V-017:** magnitude baixa isolada só indica AA quando também for física e temporalmente coerente.
- **V-018:** não é obrigatório haver AA em todo turno de área.
- **V-018a — AA mage/druid exige evidência positiva quando há ação concreta de área:** para
  sorcerer/druid, quando uma spell ou runa concreta de área pode explicar o bloco de hits
  observado, a posição do primeiro hit é apenas uma hipótese de AA, não confirmação. O split
  `AA + spell/runa` só deve vencer com evidência positiva independente que não dependa apenas da
  cardinalidade de leech do primeiro hit, como fronteira temporal limpa AA→ação concreta ou
  crit-state coerente com um hit single-target separado. Leech `capped_low`, ausência de leech,
  cardinalidade `N=1` isolada e uma partição que apenas reduz o número de contradições ao isolar
  o primeiro hit são evidência neutra neste perfil: não penalizam a hipótese de AA, mas também
  não podem confirmá-la sozinhas. Esses AAs neutros também não podem alimentar inferência global
  de `lifeBase`/`manaBase` como observações "golden" (C-006/C-007). Caso-prova:
  `logs/kim server log.txt` / `logs/kim local chat.txt`, sessão salva `14/Jul/2026 16:43:45`,
  turno `16:23:25`: dois hits idênticos `1307` em `sulphider` com o mesmo estado/leech pertencem
  ao componente concreto de área; nenhum deles deve ser classificado como AA.

- **V-018b — Marca de mana do AA de mage/druid (fato do usuário, 26/Set/2026; regra de
  10/Dez/2026):** pós-cutoff, cada hit de AA de varinha/cajado de sorcerer e druid gera, depois do
  leech, uma **segunda** linha `You gained N mana.` com valor fixo por sessão (depende da arma).
  A **presença** prova AA; a ausência não prova nada (mana cheia suprime a linha). A segunda linha
  nunca é leech do hit; o parser ainda a guarda na lista de linhas de leech da sessão, como antes
  desta regra (pendência declarada). O motor não aplica corte de data à marca: os logs com Death
  Echo do corpus são todos pós-cutoff; os logs de sorcerer/druid em que o resolvedor usa a marca também
  (ambiguidade registrada para um log pré-cutoff de mage). O parser liga ao hit a linha `You gained N mana.` que vem logo depois da linha de
  mana desse hit, no mesmo segundo. A marca é o **valor modal** dessa segunda linha na sessão;
  valores soltos (poção caindo logo depois do leech: `526`, `558`) e `mana on kill` com outro
  valor (`20` em `ingol ed`) não marcam. A marca
  vale também no golpe que **mata** (24/Dez/2026): a linha de experiência pode vir entre o leech e a marca, e
  qualquer outra linha que não seja de mana, experiência ou perda de vida ou mana desfaz a ligação. O valor é eleito
  **só entre golpes que não matam**, para o `20` de toda morte em `ingol ed` não vencer o `8` do AA. Até então o
  overkill ficava fora, por receio de poção ou mana por matar com o mesmo valor; em 637 golpes que matam com a marca,
  nenhum era de magia. Com a mana quase cheia a linha mostra só o que faltava para encher, e essa não marca.
  Casos-prova: `ranking sorcerer dez20` `21:16:39` (A1 + Great Death Beam 5), `uhax 4 ed` `00:28:04` (A1 + Eternal
  Winter 12), `abzythomas` S3 `19:03:03` (o `49` sai do eco e é o AA do turno seguinte). Medido em `10/Dez/2026`: valor
  `10` nos logs de sorcerer (`alumnishocks 2` 214, `italian` 140, `ranking sorcerer nov23 a` 179,
  `nov23 b` 212, `nov24` 380, `nov25` 379); `8` em `ingol ed`. **Uso:** a prova do Death Echo
  (M-016d-1a item 12) e, desde 11/Dez/2026 (change `druid-aa-mana-mark-and-spell-rollover`), o
  resolvedor de turno, **só para sorcerer e druid** (a marca é do AA de varinha/cajado; aplicada a
  paladino ela vetava o AA de arco em `rp weeper`, `bakra`, `essence`): (a) um bloco de spell ou runa
  com hit marcado é rejeitado; (b) quando o turno ficaria inteiro na ação e só o primeiro hit tem a
  marca, o corte AA + ação vence — é a evidência positiva independente que V-018a pede; (c) um hit
  marcado sozinho com charm de dano zero não vira a ação sozinha. Casos-prova: `ranking druid dez11`
  S0 `23:52:36` (A1 + Forked Glacier 1), `00:07:03` e `00:18:00` (A1), `00:14:16` (A1 + Strong Ice
  Wave virtual 0); colaterais com o mesmo mecanismo: beams de `italian`, `alumnishocks`,
  `alumnishocks 2` e `ranking sorcerer nov23 a/b`/`nov24` (A0 + beam k → A1 + beam k−1), Death Echo
  de `nov23 a/b`, `uhax 4` `00:40:35`, `kim` `16:14:26` e `uhax bugged aa count` `00:02:56` (o único
  hit da runa é marcado e tem dano de AA: A1 e a runa fica sem dano).

### Ethereal Barrage

- **V-019:** AA e Ethereal Barrage são componentes físicos distintos.
- **V-020:** separar os blocos por timestamp, crit-state, intervalos físicos e leech, nessa ordem.
- **V-021:** intervalos físicos disjuntos criam fronteira mesmo quando as médias são próximas.
- **V-022:** leech só desempata quando os intervalos se sobrepõem.
- **V-023:** falso candidato a granada não pode quebrar um bloco físico coerente.
- **V-024:** o sinal de alinhamento cast↔turno (proximidade entre o timestamp do
  cast e o centro temporal de um bloco) não é nenhum dos quatro critérios de
  V-020 e não pode decidir a fronteira do bloco AA × spell/runa física de área
  quando degenera — isto é, quando o teste de alinhamento é verdadeiro para
  **todos** os cortes candidatos válidos que ligam a mesma ação física de área
  logo após o bloco de AA, qualquer que seja o número de componentes da partição
  (inclusive com granada) e mesmo com o AA no segundo anterior ao cast. Cast e
  todos os hits do bloco físico no mesmo segundo é o exemplo mais comum, não a
  definição. Nesse caso a fronteira segue V-020 (intervalo físico, depois leech)
  como se o sinal de alinhamento estivesse empatado entre esses candidatos. A
  condição é avaliada sobre o conjunto dos candidatos, nunca par a par, para que
  a escolha não dependa da ordem de comparação. Candidatos com ações diferentes
  não são afetados. Restrito a spells/runas físicos de área (topologia `area`);
  spells físicos single-target têm ordem AA→spell própria (H-005). Casos-prova:
  `mazzerinbarrage` `09/Jul/2026` `01:21:21` → `A11 + Ethereal Barrage 11 +
  Divine Grenade 12` (cast e AA+Barrage em `:21`, granada em `:22`; o corte
  A10/S12 só vencia por alinhamento e exigia contradição de leech); `15 sept` S1
  `03:35:37`, com o setup de pierce confirmado → `A9 + Ethereal Barrage 9` (AA
  em `:37`, cast e Barrage em `:38`; forma do caso-gabarito 26).
- **V-025 — Componente único do eixo físico compete com cortes AA+spell por
  leech (extensão de S-017/S-018/S-019, H-001/H-003/H-004 ao eixo físico):** o
  prior estrutural "AA vem primeiro" (`mechanicalOrder`) não pode eliminar a
  hipótese de componente único (todo o turno como um só bloco de AA **ou** de
  spell/runa físico de área — não necessariamente Ethereal Barrage; qualquer
  spell/runa com `topology === 'area'` e `element === 'physical'`, ex.
  Greater Flurry of Blows `exori gran mas pug` do monge) antes de comparar
  leech contra os cortes AA→spell concorrentes. O componente único vence
  quando tem cardinalidade de leech (`N_leech`) perfeita — todos os hits
  principais elegíveis (mínimo 3, piso de H-003) aceitam `N_leech = n` em
  todos os canais utilizáveis, sem `capped_low` nem contradição — **e** todo
  corte AA→spell físico mecanicamente válido do mesmo turno é
  sistematicamente pior (leech `capped_low` em pelo menos um hit, para toda
  fronteira testada). Fora desse cenário, `mechanicalOrder` decide como antes
  entre os cortes AA→spell.

  ```text
  Caso obrigatório — mazzerinbarrage 17/Jun/2026 16:23:53 (Ethereal Barrage,
  6 hits críticos no mesmo segundo do cast `exori dir moe`):
    Hipótese A (componente único): spell[6] fecha N_leech=6 exato — delta 0 em
      vida e mana nos 6 hits, com o bônus de +10% vida da própria Ethereal
      Barrage (rate vida 0.6, mana 0.16).
    Hipótese B (cortes AA+Barrage): [2,6]/[3,6]/[4,6], todos mecanicamente
      válidos, todos cappedLowHits=6 (leech sistematicamente abaixo do
      esperado, qualquer que seja a fronteira).
    Esperado: A0 S6 (Ethereal Barrage). Sem V-025, mechanicalOrder=0 do
    componente único perde para mechanicalOrder=6 de qualquer corte, e o turno
    cai em unresolved/ambiguous_equal_best_partitions entre os cortes B (todos
    empatados entre si).

  Caso obrigatório — mazzerinbarrage 28/Jun/2026 22:07:44 (Ethereal Barrage,
  7 hits com Expose Weakness misto): mesmo padrão — componente único fecha
  leech limpo, cortes AA+Barrage não. Esperado A0 S7.

  Caso obrigatório — monk 11:55:23 (Greater Flurry of Blows `exori gran mas
  pug`, spell físico de área do monge, NÃO Ethereal Barrage): 4 hits (830,
  712, 830, 830) no mesmo segundo. O corte antigo (A1 S3, isolando o hit de
  712 como AA) tem leech contraditório: n=1 para o hit isolado prevê razão
  vida/dano ≈0.5 (rate base sem redução de área), mas a razão observada nos 4
  hits é uniforme ≈0.1627. O componente único (spell[4]) prevê razão
  0.5×areaFactor(4)=0.1625 — bate quase exato. Esperado A0 S4. Prova que V-025
  não é específica de paladin/Ethereal Barrage: qualquer spell físico de área
  está sujeito ao mesmo desempate por leech.
  ```

## 7. Agregação e métricas

- **A-001 — Resolvidos:** somente componentes nomeados entram na rotação.
- **A-002 — Não resolvidos:** permanecem no trace e diagnóstico, fora da rotação e uptime.
- **A-003 — Turno misto:** um componente não resolvido não apaga componentes resolvidos do mesmo turno.
- **A-004 — Execução sem dano:** tentativa confirmada pode contar para uptime sem receber hits. Conta quando o turno só tem AA e o dono falou uma magia de ataque, ou gastou uma runa (M-017a), em `[turn.ts, turn.ts + 1]`, sem que nenhum turno a tenha consolidado (decisão do usuário, 24/Dez/2026; mesma janela do cast da granada). Não entra na média de alvos da linha da ação, e o detalhamento a mostra como "não acertou ninguém". Caso-prova: `ranking sorcerer nov23 a` `22:47:28`.
- **A-005 — Dano observado:** linha `Using` é sinal forte (M-017), mas não inventa dano sem bloco determinístico compatível; onde há bloco compatível, confirma a runa com a precedência de M-018a.
- **A-006 — Dano base:** remover crit, Onslaught, prey e multiplicadores conhecidos.
- **A-007 — Dano efetivo:** usar o dano bruto observado.
- **A-008 — Overkill:** excluir das médias; usar como fallback apenas quando todos os hits da linha forem overkill.
- **A-009 — Turno parcial:** não penalizar uptime quando a borda removeu a evidência necessária. Turnos parciais classificáveis permanecem visíveis para inspeção e fora das penalizações de borda; turnos parciais não classificáveis por informação perdida permanecem diagnosticáveis quando pedidos diretamente, mas ficam fora da visualização operacional, métricas de rotação/uptime/AA perdido e contagem de turnos sem classificação.
- **A-010 — Linha por ação:** cada spell, runa e granada concreta possui sua própria linha.

## 8. Apresentação no classificador

- **U-001 — Rotação:** mostrar componente, turnos, hits médios, dano base e dano efetivo.
- **U-002 — Rótulos:** mostrar `Auto ataque`, spell com incantação, nome da runa ou nome da granada.
- **U-003 — Sem rótulo cru:** nunca mostrar apenas `spell`, `rune` ou `grenade`.
- **U-004 — Spells por turno:** um turno normal pode conter no máximo uma spell ofensiva. A única situação em que o trace pode apresentar mais de uma ação com natureza de spell é quando uma delas é a explosão atrasada de Divine Grenade, ligada a um cast de um turno anterior. Essa explosão continua rotulada e contabilizada como `grenade`, nunca como uma segunda `spell`.
- **U-005 — Não resolvido:** mostrar `Componente não resolvido N` e sua razão.
- **U-006 — Diagnóstico:** exibir dano, originais elementais, intervalo físico, leech, componente, ação e evidências.
- **U-007 — Gráficos:** criar séries a partir das ações reais da rotação.
- **U-008 — Componentes ausentes:** não inventar séries vazias de runa ou granada.
- **U-009 — Drill-down:** clique deve abrir exatamente o turno que originou o ponto.
- **U-010 — Histograma:** seleção deve usar a timeline da ação concreta.
- **U-011 — Low Blow:** apresentar como `crítico low blow` somente quando a linha observada tiver `low blow charm`.
- **U-011a — Savage Blow:** apresentar Savage Blow separadamente de Low Blow; uma linha com `savage blow charm` nunca deve aparecer como `crítico low blow`.
- **U-012 — Onslaught puro:** apresentar como `Onslaught`.
- **U-013 — Combinação:** apresentar como `Crítico e Onslaught`.
- **U-014 — Overkill:** manter visível e marcado.
- **U-015 — Diagnóstico obrigatório:** nenhuma falha pode ser escondida usando resultado legado.

## 9. Regras para implementação e revisão

Verificar que:

- nenhuma fronteira depende de `seed` ou label anterior;
- casts nomeiam componentes, mas não criam segmentação;
- originais incompatíveis nunca são fundidos;
- componentes unitários são aceitos;
- uma ação não é reutilizada;
- existe no máximo uma spell ofensiva normal por turno;
- spell e runa nunca coexistem no mesmo turno;
- spell ou runa podem coexistir com granada;
- cardinalidade e cooldown são respeitados;
- knight, druid, sorcerer e monk possuem zero ou um hit de AA por turno;
- somente RP pode possuir AA de área, sempre respeitando uma única instância de AA por ciclo;
- empate de dano entre AA single-target e spell usa leech por dano somente após as evidências anteriores e sem overkill;
- em turno dominado por overkill, a cardinalidade por leech separa blocos como `N = 1` e `N = k` sem usar razão `leech / danoMostrado`, inclusive quando originais holy estão indisponíveis — verificar `bastion 15:21:37` e `bastion 15:24:22`;
- originais elementais e físicos são reconstruídos com `ROUND(O × modEfetivo)` no passo da resistência da criatura (invertido em inteiros), `FLOOR` de mitigation e `FLOOR` dos multiplicadores pós-mitigação, nunca por divisão simples;
- originais físicos são reconstruídos por intervalo de armor roll (`armorLow..armorHigh`), nunca por média física de DPT;
- pierce, Expose Weakness e `active elemental amplification` alteram `modEfetivo` antes do `ROUND(O × modEfetivo)`, e não são bônus finais diretos;
- o setup de leech do personagem é combinação plausível de imbuements (até 2 slots), Conviction Perks (até 4 stacks) e perk de arma (até 4 stacks em mana, até 10 em vida), nunca percentual arbitrário;
- bônus de mob por leech usa somente `Vampiric Embrace` ou `Void’s Call`;
- no máximo um mob possui `Vampiric Embrace`;
- no máximo um mob possui `Void’s Call`;
- o mesmo mob nunca possui `Vampiric Embrace` e `Void’s Call` ao mesmo tempo;
- vida e mana são avaliadas separadamente antes de qualquer fallback por soma;
- a fórmula `areaFactor(N_leech) = 0,1 + 0,9 / N_leech` é usada para testar cardinalidade por quantidade de hits principais elegíveis;
- um bloco de `k` hits principais elegíveis só é aceito como componente se os hits aceitarem `N_leech = k` pelo leech, quando há leech utilizável;
- em turno **integralmente de boss** (todos os hits principais em mob reconhecido por `M-009a`), a cardinalidade por leech **não veta** partição — `S-014f`: `N_leech = 1` em toda partição válida, então o leech esperado é idêntico entre elas e a evidência não discrimina. Ela continua calculada, exposta no diagnóstico e usada só como desempate;
- hits de overkill não usam razão `leech / danoMostrado`;
- em overkill, o classificador reconstrói intervalo de dano real por leech absoluto;
- charms como `wound`, `overpower` e `damage reflection` não contam como hits principais para o `N` do componente;
- em turnos com danos parecidos, o leech é usado para informar quantos hits procurar em cada componente antes de recorrer a fusões por média de dano;
- nenhuma implementação calcula `N_leech` por quantidade de mobs distintos, nomes únicos de mob ou alvos únicos;
- blocos com múltiplos hits no mesmo mob são testados com `N_leech = quantidade de hits principais elegíveis do bloco`;
- topologia single-target ou área não redefine `N_leech`; ela só pode validar ou invalidar a hipótese por regras próprias de topologia.
- runa single-target recebe no máximo um hit classificado por turno;
- `Using` é sinal primário (M-017), mas não inventa dano sem bloco determinístico compatível (M-018a);
- nenhuma saída pública usa rótulo genérico;
- `unresolved` permanece explícito;
- harness e UI usam a mesma classificação;
- mudanças são comprovadas por timing e magnitude;
- todos os turnos problemáticos permanecem documentados;
- `bakra/09:23:47` continua bloqueador enquanto não tiver explicação mecânica.

### Protocolo operacional de validação

Este protocolo não cria regra de classificação; ele determina como provar que uma
mudança respeitou as regras acima:

1. `tools/gabarito-unified.mjs` é a única porta prioritária de turnos curados. O
   conjunto atual tem 174 casos. Ele deve rodar antes de invariantes, dump completo
   ou testes amplos.
2. `tools/unified-invariants.mjs` verifica o corpus pre-cutoff usando os mesmos
   resultados canônicos já classificados no processo. Para M-024, dois timestamps
   de impacto só são válidos quando são consecutivos, pertencem ao mesmo turno e
   já foram consolidados pelo motor como rollover da mesma granada. M-025 continua
   proibindo o mesmo cast em turnos distintos.
3. `tools/dump-unified.mjs` registra todos os turnos de todas as sessões incluídas.
   As exclusões autorizadas são explícitas e canônicas (`CORPUS_EXCLUSIONS`,
   `tools/unified-corpus.mjs`). Hoje há uma só: a sessão de `Server Log radiant.txt`
   salva em `14/Oct/2026 06:11:09` (decisão do usuário, 24/Out/2026). O combate vai de
   `06:06:56` a `06:11:07` e o único Local Chat do dia começa às `06:15:22`: o
   pareamento por horário de save aceita esse chat, mas sem fala do combate não há dono
   nem cast (R-002, M-011). Dos 113 turnos da sessão, 112 ficavam sem classificação (um
   deles de borda, T-007) por falta dessa evidência.
4. `--write-candidate` gera `dump-unified.txt`, `summary.json` e `manifest.json`
   sem alterar o último resultado aceito. `--promote-candidate` é uma operação
   separada, não classifica e só deve ocorrer depois da validação e da revisão do
   diff.
5. Perguntas sobre a quantidade ou a lista atual de turnos sem classificação usam
   `node tools/query-unified-dump.mjs [--list-unclassified]`. Essa consulta lê
   exclusivamente o `latest` promovido e nunca pode disparar uma nova
   classificação de forma implícita.
6. `tools/unified-experimental.mjs` é compatibilidade histórica temporária. Seus
   64 turnos ainda únicos estão inventariados por teste; casos novos entram apenas
   em `gabarito-unified.mjs`, e invariantes novas entram apenas em
   `unified-invariants.mjs`.


**Regra curta do leech:** o leech não existe para nomear o componente; ele existe para validar a cardinalidade do componente. Se um bloco tem `k` hits, o leech deve aceitar `N = k`. Quando o dano exibido está truncado por overkill, o leech reconstrói o dano real possível. Essa evidência é especialmente importante quando componentes diferentes possuem danos parecidos e a separação por magnitude não é suficiente.

## 10. Apêndice de casos-gabarito

Os casos abaixo são normativos. As contagens usam `A=arrow`, `S=spell`, `R=rune` e `G=grenade`. Para os logs brutos, consultar `tools/turnos-problematicos.md`; para inspecionar um turno, usar `node tools/diag-unified-turn.mjs "logs/<server>.txt" "logs/<local>.txt" HH:MM:SS [--session N]`.

| Caso | Logs e turno | Resultado obrigatório e evidência | Regressão impedida |
|---|---|---|---|
| 1 | highwin 2 `08:25:18` | `A13 R15 G13`. Granada holy ≈1028 em cast+4, AA físico variável e runa formam três blocos incompatíveis. | Fundir granada com AA ou runa. |
| 2 | highwin 2 `08:27:57` | `A9 S11 G8`. AA + Divine Caldera do cast `:57` + granada do cast `:55`. | Transferir a granada para o turno seguinte. |
| 2b | highwin 2 `08:27:59` | `A9`. Hits variáveis sem ação ofensiva compatível. | Inventar spell ou reutilizar a granada anterior. |
| 3 | highwin `08:47:16` | `A8 R12 G10`. Granada holy ≈980 e AA; a runa impacta no segundo seguinte. | Misturar impactos de timestamps diferentes. |
| 4 | mk `05:46:16` | `A5 R8`. A explosão real ocorreu em `:15`; o bloco de `:16` está no nível físico do AA. | Criar granada falsa em cast+4. |
| 5 | jaded `19:59:47` | `A9 S12 G9`. Caldera e granada são separadas por originais holy incompatíveis, embora ambas sejam críticas. | Fundir Caldera e granada por crit-state igual. |
| 6 | jaded `19:59:49` | `A10 S11`. AA físico espalhado + Caldera do cast `:50`. O `sopping corpus 208` (seq 425, vida 21, mana 7) tem duas linhas de dano recebido antes da XP, não é overkill (D-011a, emenda de 24/Out/2026) e é AA pelo leech dos AAs no mesmo mob. (Era `A9 S12` até 24/Out/2026, com o `208` marcado overkill e herdado pela Caldera.) | Classificar AA como granada por proximidade temporal isolada; herdar a XP de outro membro da party. |
| 6b | jaded `19:49:59` | `A11 R12`. Os quatro `503` em roaming dread são fire determinístico (original 517) = great fireball, confirmado pela linha `Using great fireball` (M-017/M-018a); o AA do mesmo mob varia (473/492/513/528, físico). | Absorver o bloco determinístico da runa no AA porque o original físico de um hit coincide com o range do AA (D-005/V-002). |
| 7 | darklight RP `09:14:16` | `A2 S1`. Hits 405/501 são AA; 1067 é Strong Ethereal Spear. | Promover o turno inteiro para spell single-target. |
| 8 | Hakka `21:56:25` | `A1`, marcado `partialEdge`. Hit 504 pertence a uma ação cuja âncora ficou na sessão anterior. | Contar o corte de borda como AA perdido ou confirmado. |
| 9 | bastion `15:20:27` | `A1 S8`. Hit 517 é AA posicional; hit 15 é overkill e não participa do leech. | Remover o AA por contradição produzida por overkill. |
| 9b | bastion `15:24:22` | `A1 S4`. O hit 242 aceita `N_leech = 1` pelo leech e forma o AA. Os quatro hits de Executioner's Throw (`exori amp kor`) aceitam `N_leech = 4` quando o dano real é reconstruído pelo leech absoluto, mesmo com danos exibidos truncados por overkill. O `overpower charm` é proc extra e não conta no `N_leech` do componente. | Colapsar o turno em `S5` por danos exibidos parecidos ou por falta de razão de leech sob overkill. |
| 9c | bastion `15:21:37` | `A1 S4`. O hit 264 aceita `N_leech = 1` e os quatro hits de Executioner's Throw aceitam `N_leech = 4` pelo leech absoluto, com reconstrução de dano real sob overkill. A sessão é sem data → originais holy indisponíveis; nesse cenário, a cardinalidade por leech é a evidência mecânica principal para separar `A1 S4`. | Colapsar o turno em `S5` por faltarem, ao mesmo tempo, razão de leech e originais elementais. |
| 10 | bakra/Ichgahal `09:20:21` | `A1 S1 G1`; granada base ≈810 em cast+3. | Dar mais de um hit por ação no boss. |
| 11 | bakra/Ichgahal `09:21:06` | `A1 S1 G1`: AA 1169, Strong Ethereal Spear 1336 e granada ≈940. | Fundir spell e granada. |
| 12 | bakra/Ichgahal `09:23:47` | Alvo de integração bloqueado: a solução final precisa explicar mecanicamente `A1 S1 G1`, incluindo granada ≈917 em cast+4. | Aceitar o resultado apenas porque coincide com o legado. |
| 13 | bakra/Bakragore `09:33:47` | `A1 S1 G1`: AA 966, Strong Ethereal Spear 1175 e granada 885. | Escolher 677 como granada sem coerência de dano. |
| 13b | bakradrone/Ichgahal `09:52:47` | `A1 S1 G1`: AA 1447, Strong Ethereal Spear 1489 e granada 872. | Favorecer cast+3 sem evidência mecânica do hit. |
| 13c | bakradrone/Ichgahal `09:51:58` | `A1 S1`: AA 971 → Caldera 662. O hit de `09:52:00` pertence a outro ciclo. | Classificar spell → AA ou criar segundo AA. |
| 13d | essence/Bakragore `00:22:43` | `A1 S1 G1`: AA crítico 2581, spell 1040 e granada 761 do cast `00:22:41`. | Dar dois hits à spell ou ao AA no boss. |
| 13e | essence/Bakragore `00:25:22` | `A1 S1 G1`: AA 2092 ativa cooldown; em `:23`, granada 965 + spell 843. | Tratar os hits posteriores como segundo AA. |
| 13f | essence/Bakragore `00:26:04` | `A1 S1`: AA 914 em `:04`; 705 em `:05` é Caldera. | Ignorar cooldown e criar outro AA. |
| 13g | essence/Bakragore `00:32:58` | `A1 S1 G1`: AA 867, Strong Ethereal Spear 976 e granada 666. | Usar uma granada para explicar 976 e 666. |
| 13h | essence/Echo of Ichgahal `00:20:35` | `A1 S1`: AA 705 e Strong Ethereal Spear 1107, com label concreto. | Exibir o token público `spell`. |
| 14 | darklight e vemiath `22:20:30` | `A7 R8`. A granada real impactou em `:29`; o bloco de `:30` está no nível de AA. | Criar granada falsa em cast+4. |
| 15 | darklight e vemiath `22:22:11` | `A3 S5`: AA + Divine Caldera. A marca heurística de granada é contradita pelo chat. | Preservar `grenade_cast_arrow_only` falso. |
| 16 | darklight e vemiath `22:41:16` | `A1`, sem `partialEdge`: existe `Using` dentro de ±1 segundo. | Descartar o turno como corte de borda. |
| 17 | darklight e vemiath `22:45:34` | `A6`. `Using great fireball` conta como tentativa/execução, mas não nomeia o dano como runa. | Runa roubar hits apenas pela linha `Using`. |
| 18 | darklight e vemiath `23:22:28` | `A4 S4`. Prefixo de AA com leech alto + sufixo Divine Caldera. | Promover todo o turno para spell. |
| 19 | darklight e vemiath `23:23:20` | `A8 S8 G10`. Caldera ≈887 e granada ≈1123 coexistem no mesmo segundo como blocos distintos. | Fundir ações por timestamp igual. |
| 20 | darklight e vemiath `23:24:39` | `A1 S5`. O primeiro hit 819 é AA; o sufixo é Divine Caldera. | Classificar 819 como spell. |
| 21 | darklight e vemiath `23:28:34` | `A17`, somente AA. | Promover all-arrow no turno do cast de granada. |
| 22 | darklight e vemiath `23:28:36` | `A11 S16 G15`. A explosão atrasada pertence a este turno. | Perder a granada ou atribuí-la ao turno do cast. |
| 23 | barrage `18:59:16` | `A7 S7`. AA físico variável + Divine Caldera; o cast de Barrage cai em outro segundo. | Aplicar o eixo físico de Barrage sem cast compatível. |
| 24 | barrage `18:59:18` | `A8 S7`. Fronteira no salto não-crítico → crítico separa AA de Ethereal Barrage. | Manter crit-state misto no mesmo bloco. |
| 25 | barrage `19:00:30` | `A7 S9`. Intervalos físicos adjacentes são disjuntos apesar de médias próximas. | Comparar apenas médias de dano. |
| 26 | barrage `19:00:38` | `A7 S8`. AA em `:38` e Barrage em `:39`, separados pelo timestamp do cast. | Fundir blocos que atravessam o cast. |
| 27 | barrage `19:01:17` | `A9 S8`. Hit 400 é AA crítico overkill; granada não pode ser hit solto no bloco físico. | Criar granada falsa por cooldown-shadow. |
| 28 | barrage `19:02:45` | `A8 S5`. Hits 916/939/912 variam no mesmo mob e permanecem AA. | Converter todo o bloco em granada por cast+4. |
| 29 | barrage `19:03:32` | `A9 S7`. Intervalos físicos disjuntos separam AA e Barrage em blocos contíguos. | Fundir os dois eixos físicos. |
| 30 | barrage `19:04:40` | `A10 S9`. Intervalos físicos se sobrepõem; leech ≈0,0955 → ≈0,120 define o desempate. | Usar leech antes de esgotar a evidência física. |
| 31 | barrage `19:00:15` | `A5 S6` (S-018/D-029). Turno de Divine Caldera (`exevo mas san`, sem `exori dir moe`); sem mob mods pós-corte. Os 5 hits de AA de área têm life-leech = 0; os 6 de Caldera têm life-leech ≈165 (cap zera os 2 últimos). A fronteira geral por leech de vida separa A5 S6. | Colapsar o turno em `A0 S11` por ausência de mob mods pós-corte. |
| 32 | mazzerinbarrage `23:46:36` (sessão 30/Jun/2026 23:45–23:51) | `A12 S12` (S-004a + degeneração de alinhamento). Cast `exevo mas san` no mesmo segundo dos 24 hits. darklight matter+EW `986/986` são Caldera (`O={982}` sob P=1; `O∈[876,877]` sob o buff de `utevo grav san` de `23:46:32`) e `987` é AA (`O={983}` ≠ 982; físico `[844,887]` ∩ bloco AA `[881,887]`). O corte `12,24` fecha com leech 24/24 exato e ambos os blocos buffados. | Colar 986/987 do mesmo mob+estado por tolerância de interseção (S-004a) ou escolher `A11 S13` por alinhamento cast↔turno degenerado maximizando o bloco de spell. |
| 33 | mazzerinbarrage `03:42:26` (sessão 17/Jun/2026 salva `03:48:57`) | `A4 S4`. 4 hits de AA físico variável (591/583/606/590) + 4 hits críticos idênticos de Divine Caldera (`exevo mas san`, 1533 cada) no mesmo mob (boar man). A reversão holy exata do bloco crítico (`mit=0,96551513671875`, `crit=2,00` calibrado da sessão, `mod=1,12` = holyDmgMod 1,1 + pierce BM 0,04) caía num buraco de arredondamento enquanto o passo do mod era `CEIL`: `invCeil(794, 1,12)` não tem solução inteira (708→793, 709→795, pula 794). **Desde 08/Out/2026 o passo é `ROUND` (D-010a): `709 × 1,12 = 794,08 → 794` fecha exato, sem a tolerância** — o buraco era sintoma do arredondamento errado. Descartada hipótese de escalar errado por 7 outros hits críticos do mesmo mob/spell/sessão (danos 1517, 1498, 1384, 1539, 1602, 1901, 1401) que fecham sem problema com os MESMOS `mod`/`crit`. A tolerância intermediária elemental (`ELEMENTAL_INTERMEDIATE_TOLERANCE`), estendida também à etapa final da cadeia (inversão do `mod` elemental, não só a etapa inicial pós-`post`), aceitava os vizinhos `708`/`709` como original e continua necessária para outros hits (sob `ROUND` sobram ~2.000 hits em blocos resolvidos, quase todos críticos, cujo multiplicador é inferido). Mesma classe de gap resolve, na mesma sessão, os turnos `03:48:33` (`A6 S6`) e `03:48:39` (`A7 S6`). | Rejeitar o turno como `unresolved` por o gap de arredondamento cair na etapa final da cadeia D-010a, onde a tolerância antes só cobria a etapa inicial (`aa`, pós-`post`). Ver `openspec/changes/extend-elemental-intermediate-tolerance-to-mod-inversion` (arquivado). |
| 34 | uhax 3 `20:49:26` (sessão 30/Jun/2026 salva `21:02:55`) | `partial_edge_missing_evidence`: primeiro turno parcial com 7 hits de druid, sem spell ofensiva concreta no Local Chat e sem `Using one of ... runes` no Server Log disponível; a única hipótese gerada é `arrow[7]`, inválida por M-031/M-032. O turno permanece diagnosticável, mas não entra na visualização operacional nem na contagem de sem classificação. | Inventar AA de área para druid, inventar runa/spell ausente ou contar perda de informação de borda como falha operacional. |
| 34a | death echo `11:06:01` (sessão salva 10/Jul/2026) | `partial_edge_missing_evidence`: primeiro turno parcial; o Server Log começa depois do blast inicial de Death Echo, preservando apenas o bloco baixo do estágio atrasado e um AA antes dos 7 hits críticos de Energy Wave em `:02`. O cast concreto de Energy Wave explica apenas o sufixo, e M-016d-1a proíbe confirmar o estágio atrasado sem ao menos um par comparável com o blast inicial. O turno inteiro permanece diagnosticável, mas fica fora da operação, métricas e relatório. | Confirmar o estágio atrasado sem contraparte, fundir os 17 hits em Energy Wave ou manter um primeiro turno não resolvido como pendência operacional. |
| 34b | mrowdy 2 `17:19:16` (sessão salva 11/Jun/2026) | Permanece `unresolved/no_valid_partition`: é o início de uma sessão interna colada no meio do mega-log, sem cast ofensivo nem linha `Using` preservados. O motor não pode inferir runa; por decisão explícita do usuário, a chave `mrowdy 2\|2026-06-11\|17:19:16` entra somente no catálogo de pendências aceitas do relatório. | Inventar runa a partir de conhecimento externo, marcar o turno como resolvido ou criar heurística temporal para detectar emendas internas. |
| 35 | death echo `11:06:08` (sessão salva 10/Jul/2026) | `A1 + Death Echo`: AA crítico 175; blast inicial em `:08–:09` (roaming dread 870, cyclursus 820, crypt mage 800) e echo atrasado em `:10` (435, 409/410, 400), ligado ao cast `exevo mort ora` de `:09`. Cada explosão valida seu próprio `N_leech`; ambas agregam sob a mesma ação. | Fazer o echo de `:10` ancorar novo turno ou nomeá-lo Energy Wave. |
| 36 | death echo `11:06:11` (sessão salva 10/Jul/2026) | `A1 S10`: depois de consumir o echo de `:10`, a próxima âncora independente é `:11`; hit 130 é AA e os 10 hits restantes são `Energy Wave (exevo vis hur)`. | Manter a âncora em `:10` e absorver echo + Energy Wave num único componente. |
| 37 | death echo `11:06:20` (sessão salva 10/Jul/2026) | `A1 + Death Echo`: AA 130, blast integral em `:20` (ex.: 856/806) e echo `1/2` em `:21` (428/404), ambos no mesmo cast/componente e com cardinalidade por explosão. | Criar segunda spell para o echo ou validar os dois blasts como um único `N_leech`. |
| 37a | death echo `11:06:15` (sessão salva 10/Jul/2026) | O turno não pode permanecer sem classificação por `mixed_crit_state` apenas porque hits de `roaming dread` têm `low blow charm` e `crypt mage`/prefixo não têm. Low Blow é crítico por mob/hit (D-008/S-008), não estado global exigido de todos os mobs do componente. | Tratar Low Blow como crit-state de componente e rejeitar o bloco por mistura de hits Low Blow com hits de outros mobs sem Low Blow. |
| 37b | death echo `11:06:35` (sessão salva 10/Jul/2026) | Os hits `cyclursus 2148` em `:36` têm sufixo `(savage blow charm)` e devem ser expostos como Savage Blow, não Low Blow (D-008a/U-011a). O componente de Death Echo permanece crítico, com Savage Blow como modificador por mob/hit. | Colapsar `savage blow charm` no flag `lowBlow` e mostrar `crítico low blow`/`LB`. |
| 38 | monk2 `07:19:35` (sem data/cabeçalho) | `A1 + Spiritual Outburst`: cast `exori gran mas nia` em `:35`; blast inicial em `:35` (5 hits, ~1400–1620) e estágio atrasado Stage 3 em `:36` (5 hits, ~850–950), MESMO turno mecânico (delay=1). 10 hits no componente spell. | Ancorar novo turno em `:36` ou deixar o estágio atrasado sem tag por a reversão elemental (D-010a) genuinamente não fechar para esta spell. |
| 39 | monk2 `07:19:56` (sem data/cabeçalho) | `A1 + Spiritual Outburst`: cast em `:56`; blast inicial em `:56` (8 hits); `:57` sem hits (delay=1 vazio); estágio atrasado Stage 3 encontrado em `:58` (delay=2, hits `906`/`907`/`907`, razão vida/dano `~0,208`) e consolidado de volta ao turno de origem via cluster de leech. 11 hits no componente spell. | Deixar o blast inicial incompleto (8 hits, sem estágio atrasado) ou tentar fechar o estágio atrasado por reversão elemental holy (nunca fecha para esta spell). |
| 40 | monk2 `07:19:58` (sem data/cabeçalho) | `A1(781) + Greater Flurry of Blows`: turno independente seguinte preserva seu próprio AA (`781`, razão `~0,521`, distinta) e os 6 hits reais de Flurry of Blows (razão `~0,137`), sem o estágio atrasado órfão do cast de `:56` (que pertence ao caso 39). | Rotular `906` como AA deste turno (na verdade é o estágio atrasado de `:56`) ou fundir o estágio atrasado com os hits reais de Greater Flurry of Blows por estarem no mesmo segundo bruto. |
| 41 | mazzerinbarrage `23:21:27` (sessão salva `09/Jun/2026 00:00:54`) | `partial_edge_missing_evidence` (T-001a + T-007/A-009). Primeiro turno **do log** (`seq 1`) numa sessão que atravessa a meia-noite (`23:21:27` → `00:00:50`): 6 hits críticos de Royal Paladin, sem spell/runa/granada concreta no recorte, e a única hipótese `arrow[6]` cai por `physical_intersection_empty` (o `darklight striker` reverte `O∈[730,789]` contra o cluster `[607,619]`). Equivalente em RP do caso 34 (druid) — a vocação e a razão de rejeição mudam, a causa não. Confirmação independente de que a borda levou hits: o leech dos 6 visíveis fecha **exato** em `N_leech = 9` nos dois canais e nos quatro mobs (source `1042→106/34`, pillar `1047→107/35`, matter `1131→115/41` com Void's Call, striker `1133→123/37` com Vampiric Embrace); `N=10` é contradito. | Ordenar por segundos do dia e marcar `partialEdge` em `00:00:00` (o último turno cronológico); exigir vocação de AA single-target ou a razão `multiple_arrow_hits_not_allowed` para reconhecer perda de informação de borda; ou classificar os 6 hits inventando componente. |
| 42 | mazzerinbarrage `01:21:04` (sessão salva `09/Jul/2026 01:26:16`) | `A8 + Ethereal Barrage 8 + Divine Grenade 9` (T-005/U-004 + T-003). Três blocos coerentes num turno de 2s: 8 hits não-crit em `:04` (AA, interseção física `[854,856]`), 8 críticos em `:04` (`exori dir moe`, interseção `[981,983]`) e 9 em `:05` com `O_holy` homogêneo `[1012,1013]` em **quatro mobs distintos** — a granada do cast `exevo tempo mas san` de `01:21:02`, explodindo em `cast+3` (M-023). O leech confirma os três: `N=8/8/9`, com **18 de 18** encaixes exatos no bloco de granada. `AA + spell + granada` é combinação permitida por T-005 e a única forma prevista por U-004 de duas ações com natureza de spell no mesmo turno. O cast era disputado com `01:21:06`; como este resolve sem ele (`A8 + Caldera 13`) e `01:21:04` não resolve de forma alguma, o cast pertence a `01:21:04`. | Descartar o cast por empate de desempate, deixando os 25 hits sem componente (T-003) e perdendo o cast até como execução (M-020/A-004); ou desempatar por contagem de hits do bloco de granada (aqui o vencedor tem 9 contra 12 do concorrente). |
| 43 | mazzerinbarrage `16:24:10` (sessão salva `17/Jun/2026 16:35:46`) | `A0 S2` — `Ethereal Barrage (exori dir moe)` (D-011/D-012a). Os dois hits são overkill, no mesmo segundo e com o mesmo crit-state (`orclops bloodbreaker 284 OK`, `norcferatu nightweaver 702 OK`), então a fronteira `A1|S1` era criada exclusivamente entre hits de overkill — sem mudança de segundo, de crit-state, `Using` de runa ou janela de granada que a sustentasse. O leech corrobora dano real parecido apesar dos exibidos divergentes: vida `220`/`232`, mana `71`/`75`. | Cravar um corte AA×spell apoiado só na posição de hits cujo dano exibido está truncado (D-011), em vez de manter o componente único que a evidência sustenta. |
| 44 | uhax 3 S1 `13:34:21` (sessão salva `03/Jul/2026 13:46:53`) | `A0 S0 R12 G0` — Great Fireball com 11 hits visíveis e um virtual comprovado. O setup global infere Bounty Damage nível 26 (`+12,75%`) pelos pares de Poison Charm `2089→2355` e `2161→2436`, confirmado pelo original comum 1290 do Terra Wave `13:39:15`; depois infere Bounty Life nível 1 (`+3%`, aditivo) pelos AAs unitários independentes, com a base inteira de D-023. No `walking pillar 939`, Life 50/Mana 25 fecham `N_leech=12`; `N=13` é contradito por vida. (D-010g/D-022b/D-023/D-024/S-014e/C-006) | Tratar Bounty como Prey fixo `1,25`, copiar o nível de dano para Life, usar uma partição criada pelo próprio candidato como evidência, inventar `Vampiric Embrace` no walking pillar ou reduzir a runa para 11 hits. |

### Casos novos obrigatórios

- **Ichgahal:** dois hits no mesmo boss não podem pertencer à mesma Divine Caldera.
- **Bakragore `09:30:13`:** permitir no máximo um AA por ciclo e um hit para Strong Ethereal Spear.
- **Turno `20:58:38`:** o hit 521 não pode virar runa apenas pela linha `Using`.
- **Chagorz:** Sudden Death recebe exatamente um hit; o segundo hit deve formar outro componente.
- **Bakragore `10:01:08`:** nenhum bloco pode receber o rótulo genérico `spell`; cada bloco recebe ação concreta ou `unresolved_component_N`.
- **Bakragore `09:59:53`:** uma granada possui um timestamp de impacto e no máximo um hit no boss.
- **Turno `09:22:43`:** Strong Ethereal Spear recebe no máximo um hit.

### Caso sintético

Usar o turno:

```text
302, 305, 340, 295, 600, 1200
```

Todos os hits usam o mesmo timestamp e mob, sem modificadores, com cast ofensivo confirmado. A aceitação exige:

- 600 e 1200 nunca permanecem no mesmo componente quando seus originais não intersectam;
- o cast pode nomear no máximo um dos componentes;
- o outro componente permanece separado, mesmo sem ação identificada;
- uma linha `Using` simultânea não retira dano da spell confirmada;
- componentes unitários continuam válidos.

## 11. Apêndice de consolidação Unified Comparison

Este apêndice registra as fontes usadas para atualizar este arquivo como fonte única de verdade. As regras normativas continuam nas seções 1 a 10; este apêndice existe para rastrear quais decisões dos documentos auxiliares foram incorporadas e quais documentos não devem ser usados como fonte paralela.

### Fontes consolidadas

- `docs/CLASSIFICATION_RULES_UPDATED.md`: base anterior de regras, especialmente mecânica de turno, runa, granada, cardinalidade, leech absoluto sob overkill e casos-gabarito iniciais.
- `docs/CLASSIFICATION_RULES_revisado.md`: revisão mais nova, incorporada aqui nos pipelines discretos de dano elemental e físico, `effectiveMod` por pierce/Expose Weakness, normalização pós-crítico, proibição de média física para hit individual e checklist de revisão correspondente.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V3.md`: modo auditor; resultados tentativos não são classificação correta e não podem substituir regra normativa.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V4.md`: correções iniciais de EK/leech; leech deve confirmar ou contradizer componente sem apagar AA posicional por overkill.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V5.md`: evolução do motor Unified; reforça separação entre segmentar e nomear, preservando componentes unitários e `unresolved`.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V6.md`: correção de regressões em Bastion EK; overkill não pode criar contradição de leech.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V7.md`: ajustes adicionais do Unified; validações locais não viram regra se conflitarem com este arquivo.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V8.md`: integração do modo Unified Comparison; UI/harness devem expor diagnóstico sem esconder falha atrás do legado.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V9.md`: validações Bastion/Barrage; logs pós-16/06/2026 não podem reutilizar silenciosamente mods pré-corte.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V10.md`: exclusividade de minor charms e tolerância pequena de original elemental; a exclusividade está incorporada em D-021/D-022, e qualquer tolerância deve respeitar D-010a.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V11.md`: validação por canal e consenso por bloco; vida e mana devem ser avaliadas separadamente antes de fallback por soma.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V12.md`: correções de comparação Unified; preserva diagnóstico explícito para casos sem evidência suficiente.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V13.md`: bônus de leech por spell/perk; bônus específicos de ação só podem ser aplicados quando houver fonte mecânica conhecida e ação concreta compatível.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V14.md`: leech cap-aware, consenso por bloco e blocos pequenos; cap não autoriza fusão de componentes incompatíveis.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V15.md`: inferência global de `utevo grav san` e normalização de leech/dano por esse bônus; a inferência deve ser global e diagnóstica, nunca ajuste livre por turno.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V16.md`: regra de validação adicional preservando V15; qualquer validação deve continuar respeitando casts concretos e cardinalidade.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V17.md`: crítico inferido para reconstrução de original; crit inferido pode normalizar dano, mas não apaga marcações de crit-state.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V18.md`: `utevo grav san` por componente/ataque; bônus de ataque deve ser aplicado no componente correto, não no turno inteiro por conveniência. Vale até 29/Nov/2026, com a prova de charm decidindo o componente dono (D-030b); a partir de 30/Nov/2026 a prova de charm desliga o turno inteiro (D-030a).
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V19.md`: parser e regra mecânica associada; parser só cria fatos observados, não classificação por si só.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V20.md`: `no_leech_evidence`, tolerância intermediária elemental e tolerância adaptativa de leech; ausência de leech é evidência ausente, não permissão para fundir componentes.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V21.md`: AA virtual por charm e partial edge; charms elegíveis podem indicar borda/parcial, mas procs não contam como hits principais de `N_leech`.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V22.md`: restrição de classificação de spell por tabela ofensiva; somente spells ofensivas conhecidas podem nomear componente de dano.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V23.md`: precedência de `Using one of ... runes` e fronteira de runa; incorporado em M-017/M-018a/A-005, sem permitir que `Using` invente dano.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V24.md`: elemental cluster para ação concreta; cluster elemental só nomeia componente quando existe ação concreta compatível.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V25.md`: inferência robusta de Life/Mana Leech; canais devem ser inferidos por componentes confiáveis e preservando exclusividade de minor charms.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V26.md`: documento rotulado internamente como V27; Terra Burst bonus, prioridade antes de cluster genérico, leech e overkill baixo só são válidos quando preservam ação concreta e cardinalidade.
- `js/IMPLEMENTACAO_UNIFIED_COMPARISON_V28.md`: pierce, Expose Weakness e BM (Ballistic Mastery); pierce/Expose Weakness foram normatizados em D-010c. BM deve ser inferido por evidência global consistente, não por análise pesada local que ajuste classificação turno a turno.

### Regras consolidadas a partir do histórico Unified

- **C-001 — Documentos auxiliares não são fonte paralela:** os arquivos `CLASSIFICATION_RULES_UPDATED.md`, `CLASSIFICATION_RULES_revisado.md` e `IMPLEMENTACAO_UNIFIED_COMPARISON_V*.md` são histórico de implementação. Após esta consolidação, a decisão normativa deve citar este arquivo.
- **C-002 — Comparação não substitui regra:** divergência entre Unified, experimental e legado é diagnóstico. O vencedor mecânico é a regra deste documento, não o resultado que faz mais casos passarem.
- **C-003 — Parser não classifica:** parser cria fatos observados (`hit`, `cast`, `Using`, leech, charm, modifier). A classificação exige segmentação e nomeação conforme S-001 a N-011.
- **C-004 — Spell ofensiva por tabela:** spell só pode nomear componente se estiver em tabela ofensiva conhecida e se o cast concreto estiver dentro da janela normativa M-013. Spells de suporte, cura, buff, treino ou utilidade não classificam dano. Fala com prefixo mágico fora da tabela não ganha perfil de ataque: não nomeia componente nem com elemento desconhecido, até entrar na tabela (decisão do usuário, 07/Dez/2026, #56). Caso-prova: `rp weeper` 02/Dez/2026 `08:32:56`, onde `utura gran` (cura, fora da lista de suporte) tomava 2 hits de um AA de 3 alvos.
- **C-005 — Bônus de ação não é ajuste livre:** bônus de `utevo grav san`, spell/perk, BM, pierce, Expose Weakness ou qualquer outro efeito conhecido deve ser aplicado no eixo mecânico correto antes de comparar originais/leech. É proibido ajustar dano, leech ou pierce por turno apenas para fechar uma hipótese.
- **C-006 — Inferência global antes de turno local:** leech base, minor charms, BM e efeitos globais devem ser inferidos a partir de evidência consistente no log ou no recorte analisado, preferencialmente fora do loop pesado de classificação por turno. A inferência não pode depender do rótulo que ela tenta provar. Quando o input contiver sessões/porções separáveis por cabeçalho de `Channel ... saved`, cada sessão deve inferir seu próprio setup de leech antes de classificar seus turnos; uma sessão não deve herdar leech base ou minor charm de outra sessão do mesmo arquivo concatenado.
  Quando houver dois caminhos de inferência dentro da mesma sessão, como voto geral multi-`N` e componentes confiáveis por `Using`, o caminho mais específico só deve substituir o fallback se sua cobertura de evidência for ao menos tão consistente quanto a do fallback no mesmo canal. Evidência parcial de runa não pode impor um leech base global que contradiz a maioria dos hits utilizáveis da própria porção.
  A votação do candidato de rate base do personagem (life/mana) deve seguir o mesmo princípio de D-025/S-014e: uma observação com `observado < esperado` (capped-low, leech truncado por cap de HP) é sempre consistente e **nunca** pode penalizar um candidato de rate na pontuação ou no desempate. Só `observado > esperado` além da tolerância é contradição real contra um candidato. Um candidato vencedor deve ser o que melhor explica o cluster majoritário de observações dentro da tolerância (D-024), nunca o que apenas minimiza quantas observações caem abaixo dele.
  **Ordem do voto (08/Nov/2026, decisão do usuário).** Entre as taxas candidatas de um canal,
  a ordenação por mais encaixes dentro da tolerância define uma **vencedora provisória**. A
  escolha final é a taxa com **mais encaixes exatos** (D-023) entre as que não têm **mais
  contradições** (`observado > esperado` além da tolerância) do que a vencedora provisória;
  empate em exatos mantém a ordem provisória. A tolerância continua valendo só para declarar
  contradição. Motivo: um ou dois hits capped-low a mais tiravam o encaixe da taxa certa e
  faziam 2 a 3 encaixes vencerem centenas de exatos (mana 16% contra 16,25%, um stack de
  Conviction: `crypt` 3.528 exatos contra 1.970; `mazzerinbarrage` S13 344 contra 179). A
  trava de contradições impede que uma taxa com poucos exatos e muitas contradições vença:
  sem ela, `bakra` S6 (`10/Jun/2026`) escolhia mana 3,5% com 3 exatos e 74 contradições contra
  16% com 0. Casos-prova: `barrage` S0 `19:04:38`, `mazzerinbarrage` S13 `01:24:44` e
  `15 sept` S2 `03:39:44` resolvem; `mazzerinbarrage` S8/S9 ficam em 16% (269 e 265 exatos
  contra 107 e 133). Custo aceito pelo usuário: 4 turnos de antes do corte deixam de resolver
  (`bakradrone` S0 `09:20:39`, `jaded` S8 `21:01:38`, `darklight e vemiath` S1 =
  `mazzerinbarrage` S1 `22:22:18`).
  **Contradição conta por turno (10/Nov/2026, decisão do usuário).** Na trava acima, as
  contradições de cada taxa são contadas em **turnos** distintos, não em hits: um turno com
  vários hits acima do esperado pesa 1. Motivo: o voto usa o número de alvos de uma separação
  provisória do turno, e um turno mal separado nessa fase vira uma contradição por hit.
  Caso-prova: `15 sept` S3 (`15/Set/2026`), mana 16,25% com 369 exatos contra 16,5% com 199;
  das 9 contradições dos 16,25%, 7 vêm de `04:57:09`, onde o voto usou auto ataque 6 + Caldera
  9 e a separação final do motor é auto ataque 7 + Caldera 8 (o bloodjaw `823`, vida `89`, mana
  `29`, fecha exato com 8 alvos e fica acima do esperado com 9). Contadas por turno, as duas
  taxas têm 2 turnos com contradição e os 16,25% vencem por exatos; com eles, o Void's Call do
  darklight matter passa de +1,2% para +1,6%.
  **Trava medida contra os exatos (28/Dez/2026, change `prefer-exact-leech-over-near-fits`, decisão do
  usuário).** Uma taxa com mais turnos contraditórios que a vencedora provisória só é eliminada quando
  os golpes contraditórios que ela tem a mais são pelo menos tantos quanto os encaixes exatos que ela
  tem a mais. Um ou dois turnos mal separados na divisão provisória não eliminam uma taxa com dezenas
  de exatos a mais. Caso-prova: envio `1c9391a4`, mana 16% com 407 exatos e 2 turnos contra, 16,25% com
  324 e 1. Contraguarda: `bakra` S6, mana 3,5% com 3 exatos e 74 contradições, continua eliminada.
  **Componente que não vota na taxa (26/Dez/2026, change `fix-paladin-leech-setup-votes`, decisão do
  usuário).** O voto usa o número de alvos de uma separação provisória, e um golpe do ataque vizinho
  dentro do componente vota com o `N` errado. Ficam fora das observações-ouro:
  1. **Golpes iguais com manas diferentes.** Por D-023, mesmo mob, estado, marca de Bounty e dano dão a
     mesma mana no mesmo `N`. O componente não vota quando o menor valor de mana desses golpes se repete,
     ou quando há mais de dois valores. Um único golpe com mana menor é a mana que encheu, e o componente
     vota. A vida não entra no teste: em `Mrowdy` S8 (pré-corte) golpes iguais dão vidas diferentes
     (D-022a), e três turnos pioravam.
  2. **Tapete sem decisão**, conforme D-030 ("O voto da taxa segue o tapete do componente").

  Caso-prova: envio `41ef46db` (23/Jun/2026), em que 16,25% (125 exatos) vencia 16% (229 exatos) por um
  turno de contradição, `18:59:16`, com um auto ataque colado na Caldera. `barrage` S0 passa de mana 16,25%
  e Void's Call +1,2% para 16% e +1,6%: 376 golpes de mana exatos contra 261, e nenhum acima do possível.
  Medido em 320 sessões: 7 mudam de setup e nenhum canal perde a taxa.
  **Nível do minor charm (22/Nov/2026).** Dentro da busca conjunta, o nível do charm de cada mob
  segue a mesma ideia: depois de contradições corrigidas, mais exatos e, desde 28/Dez/2026, só então
  mais encaixes na tolerância; no empate total no mesmo mob, o nível mais alto. Ver D-021a ("Desempate
  do nível do charm" e "Exatos antes da folga").
  A rate base do personagem e o minor charm por-mob (D-021) devem ser resolvidos **conjuntamente**, nunca em duas etapas sequenciais onde a base é votada cega a mob e o charm só é testado depois, em cima da base já fixada. Um mob com minor charm real não pode distorcer a base votada para os demais mobs só porque domina o volume de observações da sessão, e um bônus de charm real não pode ser descartado só porque, testado sobre uma base ainda errada, parece piorar o ajuste — a busca deve avaliar a combinação `(base, bônus por mob)` que melhor explica a sessão inteira, sempre restrita à grade de D-020 e aos charms de D-021.
  Quando houver Bounty Talisman (D-010g/D-022b), o setup da sessão deve
  carregar dois candidatos independentes: nível de dano e nível de Life Leech.
  O dano deve ser inferido primeiro pela testemunha de dano de charm de D-010g
  (base comum no mesmo mob e âncora de HP), quando ela existir. Somente na ausência real dessa
  testemunha o fallback pode usar componentes-ouro ou Mana Leech de `N`
  conhecido, sempre congelados antes de testar o nível. Depois de normalizar o
  dano, a vida deve ser resolvida conjuntamente com base e minor charm. O alvo
  local não pode criar a evidência de seu próprio setup, e observação cuja
  classificação/cardinalidade muda sob o candidato não pode votar nele. Hits
  marcados e controles não marcados pertencem à mesma sessão, mas os
  multiplicadores só se aplicam aos marcados. Sessões sem o sufixo preservam o
  comportamento anterior e não herdam níveis de outra porção do mesmo arquivo.
  Uma sessão pode conter **mais de um** setup de leech; ver **C-006a**.

- **C-006a — Setup de leech por fase da sessão:** `C-006` infere um setup por sessão; **uma
  sessão pode conter mais de um**. O fato é confirmado pelo usuário em `mazzerinbarrage` S11
  (`28/Jun/2026`, troca de arma no meio da caçada, declarada em `12/Jul/2026`). Nas demais
  sessões em que o degrau é observado a **causa não é declarada**, e esta regra não a declara:
  ela descreve o que está medido — a taxa efetiva de leech do personagem muda num instante,
  permanecendo dos dois lados dentro da grade de `D-020`/`D-020a` — e nada além disso. Uma
  **fase** é um intervalo contíguo de turnos dentro do qual o setup é constante; a sessão é a
  sequência de suas fases. O número de fases **não é constante desta regra**: é o número de
  fronteiras admitidas pelos gates abaixo, e **zero fronteiras é o caso normal**, idêntico ao
  comportamento de `C-006`.

  **Posição no fluxo (depois de `S-014f`):** esta regra **não é pré-requisito para destravar
  turno**. A família de turnos que a motivou caiu por `S-014f` em 12/Ago/2026 — a causa era o
  **veto** por cardinalidade de leech em turno integralmente de boss, não a taxa. `C-006a` é
  qualidade de **métrica**: taxa base correta ⇒ `A-006` (dano base agregado) correto, e os hits
  **não-boss** das mesmas sessões, onde o leech continua vetando normalmente.

  **(1) Detecção sem circularidade.** A fronteira só pode ser procurada em evidência cujo
  `N_leech` é conhecido **sem** classificar (`C-006`: a inferência não pode depender do rótulo que
  tenta provar): turno integralmente de boss (`N = 1` por `M-009`/`M-009a`) ou componente-ouro com
  ação, limites e `N` já congelados. Razão de hit de área com `N` inferido **não vota** — ela
  carrega o `areaFactor` do rótulo que está sendo provado. O canal de **detecção** é o de **vida**;
  o de mana acompanha a fase detectada e nunca a define sozinho (medido: em `bakra` S0 e
  `bakradrone` S0 a mana não se move no degrau, e em `essence` S0 se move por fator diferente do
  da vida).

  **(2) Admissão da fronteira — gate discriminante.** Uma fronteira só existe quando, **dos dois
  lados**, um **único** ponto da grade de `D-020`/`D-020a` explica o bloco, e **nenhum outro ponto
  da grade o explica**. É o mesmo princípio de `D-021a` (a estimativa só fixa nível quando
  discrimina; fora disso o nível fica indeterminado) e a mesma recusa de decidir por maioria de
  `C-012a` e `M-036`.

  **Instrumento (decisão de 12/Ago/2026).** "Explicar" o bloco significa **encaixe exato** de
  `D-024` (`observado ==` a conta de `D-023`). A tolerância de `C-006`
  (`min(5, max(3, ⌈esperado × 1 %⌉))`) permanece válida **apenas** para declarar contradição
  (`observado > esperado + tolerância`), que é o falso-positivo contra o qual ela foi criada.
  Motivo: a grade de `D-020` anda de `0,25` pp (Conviction Perk), o que num hit de ~1000 de dano
  vale ~2,5 pontos de leech — **menos** que a própria tolerância. Aplicada ao encaixe, ela faz
  dois ou três pontos vizinhos da grade "explicarem" o mesmo bloco simultaneamente, e a exigência
  "nenhum outro ponto o explica" nunca é satisfeita: o gate reprovaria sempre e toda fase cairia
  na cláusula (4). Com igualdade exata, o degrau do `CEIL` separa pontos vizinhos em quase todo
  hit.

  **Redução de contradições não é critério**: uma sessão com contradição alta que resolve limpa
  não pode ser fatiada por melhoria de ajuste — caso-prova negativo `mazzerinbarrage` S0
  (`04/Jun/2026`): 444 contradições em 1.697 evidências e **zero** turnos sem classificação; ela
  deve permanecer com **uma** fase.

  **(3) Piso de evidência por fase.** Cada fase precisa de **≥ 30 observações de leech de vida
  utilizáveis sem depender de `N`** (cláusula 1) dentro dela. Justificativa medida (11/Ago/2026,
  `reports/boss-leech-2026-08-11/`): a fase real mais magra do corpus tem **71** observações
  (`essence` S0 / `mazzerinbarrage` S5, `echo of ichgahal`), então o piso preserva **todos** os
  casos conhecidos com margem de 2,4× e não custa nenhum turno hoje. Ele existe para barrar fase
  fina espúria, não para recortar as fases conhecidas.

  **(4) Fase que não crava não vira setup.** Quando o bloco contraditado **não** satisfaz (2) ou
  (3), é **proibido** escolher uma taxa para ele — isso seria o ajuste livre que `D-020` veda. Ele
  é declarado **fase de setup indeterminado**, e nela o leech é **evidência ausente**
  (`D-006`/`C-007`), não contradição: naquela fase o leech **não veta** partição por cardinalidade
  e **não confirma** cardinalidade. Ausência de evidência continua sem autorizar fusão de
  componentes ou reuso de ação (`C-007`), sem criar AA (`M-032`) e sem virar desempate positivo. O
  diagnóstico da sessão (`U-006`) deve registrar **qual** dos dois motivos ocorreu — gate
  discriminante ou piso —, do mesmo modo que `D-021a` exige para ausência de charm.

  **(5) Escopo do que é por fase.** Somente `lifeBase` e `manaBase` ganham eixo de fase.
  `Vampiric Embrace` / `Void's Call` (`D-021`/`D-021a`) e o perk de Mana Leech com Expose Weakness
  (`D-022a`) continuam inferidos **uma vez por sessão**, sobre a evidência agregada, com cada
  razão normalizada pela taxa da fase do **próprio hit**. Motivo: são os únicos parâmetros cuja
  mudança está medida, e a fase minoritária tipicamente não tem observação do mob portador do
  charm — em `mazzerinbarrage` S11 o `darklight striker` (`Vampiric Embrace +3,2%`) só existe na
  fase alta, e inferir charm por fase devolveria "ausência de charm" por falta de observação,
  exatamente o resultado que `D-021a` proíbe.

  **(6) Fronteira de fase encaixa em fronteira de turno.** A fase é definida sobre fronteiras de
  turno (`T-002`), não sobre segundos: a fronteira é a **fronteira de turno mais cedo** que separa
  todas as observações consistentes com uma fase de todas as consistentes com a outra. Quando
  **nenhuma** fronteira de turno as separa — o turno contém hits dos dois lados —, **somente
  aquele turno** cai em leech inutilizável por (4); no máximo um turno por fronteira. Nenhum turno
  é cobrado por duas taxas, e a premissa de `D-023`/`D-024` de que a taxa efetiva e o `N_leech`
  são constantes dentro do componente permanece intacta. Caso que exige a cláusula: `bakra` S0
  mede o degrau **entre `08:46:15` e `08:46:17`** — 2 segundos, que cabem num único turno.

  **Casos-prova (medidos em `reports/boss-leech-2026-08-11/`, com o motor não alterado):**

  - `bakra` S0 = `jaded` S0 (`31/Mar/2026`), boss único e luta contínua: `48,56 / 48,59 / 48,60 /
    48,55 %` até `08:46:15`, depois `24,30 / 24,30 / 24,30 %` — razão `2,000` exata, **dano
    inalterado e mana intacta** (`15,82 %` nas duas fases). É o caso que exclui de uma vez
    mitigação de boss, leech pré-mitigação, identidade de mob, minor charm e regime.
  - `mazzerinbarrage` S11 (`28/Jun/2026`, pós-cutoff, causa declarada pelo usuário): mesmo degrau
    (`49,32 % → 25,04 %`), fase minoritária integralmente boss, **zero** turnos sem classificação
    — a fase adotada é a alta, então a anômala é capped-low e nunca foi contradição.
  - Caso-prova negativo (fatiamento indevido): `mazzerinbarrage` S0 (`04/Jun/2026`), 444
    contradições em 1.697 evidências e zero unresolved — **uma** fase.

  **Varredura de 08/Nov/2026 (fato medido, sem causa)**
  (`reports/tolerance-fronts-2026-11-03/scripts-sessao/leech-steps/`): hits de alvo único
  (turno inteiro de boss ou componente aceito com `N = 1`), sem overkill, corte no tempo
  contra 300 embaralhamentos da ordem dos hits. Além dos casos acima, degrau em:
  `bakra`/`jaded` S5 (`10/Jun/2026`, vida ×0,51 às `09:22:33`, mesmo mob `ichgahal`);
  `ms boss` S19 (`11/Jun/2026`, mana ×0,57 entre `18:10:33` e `18:10:38`, mesmos mobs
  `roaming dread` e `crypt mage`); `bakra`/`drome`/`jaded` S4 (`09/Jun/2026`, mana ×1,80 entre
  `09:23:23` e `09:23:30`, `mearidion` com 15 e 8 hits); `ek boss` S0 (vida ×1,79 e mana ×0,94
  entre `19:41:24` e `19:41:28`, com troca total de mobs: tempo e mob não se separam). Só 92
  pares sessão×canal tinham 30 hits de alvo único de cada lado; as demais sessões não foram
  testadas. Decisão do usuário: sessões com mais de um setup ficam fora do julgamento de
  mudanças de leech enquanto esta regra não estiver implementada.

  **Limitação registrada — hipótese medida, não mecânica declarada.** Nenhuma das duas escolhas
  abaixo tem hipótese nula testável no corpus atual, e as duas ficam escritas como o que são
  (mesmo estilo de `M-036`, `M-037` e `D-020a`):

  1. **O eixo é tempo, e isso é analogia, não medição direta.** Em `essence` S0 /
     `mazzerinbarrage` S5 e S7 a fronteira coincide com a troca de boss (8 s entre a última
     observação de uma fase e a primeira da outra), então "o setup mudou no tempo" e "os
     `echo of *` têm outra taxa" **não se distinguem por dentro dessas hunts**. Esta regra escolhe
     o eixo **tempo** por analogia com `bakra` S0 (mesmo degrau **sem** troca de mob) e com
     `bakragore`, que aparece com fator `1,00` em sete sessões e `0,49` em outra. Se algum dia um
     log mostrar taxa distinta **por mob** sem degrau temporal, a escolha de eixo precisa ser
     revisitada.
  2. **Sob o instrumento exato da cláusula (2), a fase baixa de `mazzerinbarrage` S11 não crava** e
     cai na cláusula (4) — fase de setup indeterminado. Isso é o resultado **desejado** e não uma
     falha: ali a fase anômala é capped-low e nunca foi contradição, então neutralizar o leech
     preserva os `0` unresolved da sessão, que é o controle de drift obrigatório da família. O
     preço, registrado: naquela fase o dano base agregado (`A-006`) fica sem correção de leech.
     Mesma situação em `bakradrone` S0, cuja fase alta mede `≈ 49,2 %` contra `50,00 %` da grade.
  3. **Viés por sessão na fase adotada, ainda sem causa.** `bakra` S0 mede `24,30 %` contra
     `lifeBase = 25,00 %` inferida (−2,8 %), enquanto `bakradrone` S0 mede `25,05 %` contra
     `25,00 %` (+0,2 %). O viés é **por sessão**, o que sugere um multiplicador não removido de
     `leechDamageBasis` em algumas sessões. Não muda o veredito (o degrau é uma razão **interna**
     à sessão, `2,000` exata em `bakra`), mas afeta diretamente **se a fase crava** no gate (2) —
     é o motivo do resíduo maior em `bakradrone`.

  **Estado de implementação (12/Ago/2026): escrita, não implementada.** Não existe detector de
  fase no motor. Isso não é contradição entre regra e implementação no sentido de `C-002`: com
  `S-014f`, **nenhum** turno do corpus depende desta regra para resolver, e o comportamento atual
  do motor (uma fase por sessão) é exatamente o caso de "zero fronteiras admitidas", que esta
  regra declara ser o caso normal. Quando for implementada, o detector precisa ser **inerte** onde
  não há fronteira — mesmo padrão de `M-035`/`M-036`, o detector encontra o conjunto vazio e
  retorna sem mutar nada — e `mazzerinbarrage` S0 e S11 precisam continuar em `0` unresolved.

- **C-006b — Abstenção de canal de leech não é taxa zero:** `ESTADO: decidida e IMPLEMENTADA em 01/Set/2026 (change `make-leech-channel-abstention-explicit`).`

  A inferência de `C-006` é **por canal**: vida e mana têm grades independentes (`D-020`) e
  volumes de evidência independentes. Um canal pode fixar nível enquanto o outro não tem
  evidência suficiente para discriminar um ponto da grade — e nesse caso o canal **abstém**.
  Abstenção e "taxa medida igual a zero" são fatos **diferentes** e não podem ter a mesma
  representação: a primeira é ausência de evidência (`C-007`, `D-006`), a segunda é uma
  afirmação sobre o personagem. O setup de leech DEVE registrar a abstenção explicitamente
  (`lifeBaseKnown`/`manaBaseKnown` mais o motivo e as contagens que a produziram), e não
  apenas por `base = 0`.

  O valor numérico `0` permanece como o mecanismo que **desliga** o canal a jusante
  (`leechEffectiveRateCandidates` descarta taxa `<= 0`, `expectedLeech` devolve `null`,
  `observedLeechAcceptsN` devolve `usable: false`), o que é o comportamento correto: canal
  abstido é evidência ausente, nunca contradição (`C-007`, `D-025`/`S-014e`). O que a regra
  proíbe é que esse zero seja a **única** marca do fato.

  **Quando o canal abstém.** Quando o vencedor do ranking de candidatos não atinge o piso de
  observações utilizáveis do canal. É a mesma recusa de decidir de `C-006a` (2) e `D-021a`:
  com poucas observações vários pontos da grade explicam o bloco dentro da tolerância e a
  estimativa não discrimina, então nenhum nível é fixado. Herdar a taxa de outra sessão do
  mesmo arquivo continua **proibido** por `C-006`, mesmo quando é o mesmo personagem no mesmo
  dia.

  **Capped-low não muda o resultado.** Um hit sem linha de cura (`lifeLeech = 0`, jogador com
  vida cheia) é *capped-low* e, por `C-006`/`D-025`/`S-014e`, é sempre consistente e nunca
  contradição — mas também **nunca pontua**: ele entra em `low`, que por construção não conta
  em `ok` nem desempata. Contá-lo como observação de valor `0` portanto **não** tira o canal da
  abstenção, e é proibido usá-lo para isso: `0` é compatível com qualquer taxa da grade e
  enviesaria qualquer voto que o aceitasse.

  Caso-prova: `logs/aquatic Server Log.txt` / `logs/aquatic Local Chat.txt`, sessão `0`
  (`Mon Aug 31 10:45:40 2026`, sorcerer `Stingz`, pack de quara). O conjunto-ouro da sessão tem
  4 componentes / 9 hits (3 AA unitários + um `Energy Wave` de 6 hits); **7** desses 9 hits
  estão no cap de vida (`lifeLeech = 0`), incluindo os 6 do `Energy Wave`, e sobram **2**
  observações de vida. Elas são explicadas dentro da tolerância por **15** pontos distintos da
  grade de `D-020` (o topo é `0,27` com os dois hits exatos, o mesmo valor que S1 infere com 13
  observações), então nenhum nível é determinável e o canal de vida abstém —
  `lifeBaseKnown: false`, motivo `insufficient_gold_observations`. O canal de mana, com 9
  observações dos MESMOS hits, fecha normalmente em `0,175`. As outras duas sessões do mesmo
  arquivo (`0,27` e `0,2725`) **não** podem ser usadas para preencher S0.

  **Caso-prova histórico desde 26/Set/2026** (change `infer-sorcerer-stance-before-resolution`,
  aceito pelo usuário). O parágrafo acima descreve `aquatic` S0 **antes** de o elemento convertido
  de `M-043` entrar na reversão. Com a conversão, os Death Echo da sessão, convertidos para
  energy, passam a fechar entre mobs e viram observação-ouro (de 11 para 24). A vida fecha em
  `0,27` **pela própria sessão**, sem herança, e S0 e S1 passam a concordar: vida `0,27`, mana
  `0,175`, Vampiric `1,6%` em `quara looter`, Void's `1,2%` em `quara raider`. **Atualização de
  03/Nov/2026:** com o perk de `+2,5%` (M-036b) fora da base de leech, S0 e S1 passam a vida `0,2775`
  e mana `0,18`, a vida declarada pelo dono do log. A regra continua
  de pé. **Pendência declarada:** o corpus fica sem sessão real que abstenha um canal. A cobertura do
  mecanismo passa a usar as 11 observações-ouro reais de S0 de antes da conversão, congeladas em
  `tests/fixtures/aquatic-s0-gold-observations-before-stance-conversion.json` e reprocessadas pela
  inferência atual (`tests/unified-leech-channel-abstention.test.mjs`).

  **Limite declarado (não corrigido aqui):** o caminho confiável por runa
  (`applyExclusiveTrustedMinorLeechCharms`) pode fixar um minor charm num canal cuja base não
  foi adotada; nesse caso `base = 0` mais bônus produz taxa efetiva positiva num canal marcado
  como não-conhecido. Nenhuma sessão do corpus exercita isso hoje (o caminho-ouro nunca fixa
  charm num canal abstido, porque a abstenção não elege `candidateMob`), e a correção — vetar
  candidatos de taxa quando `baseKnown === false` — não foi aplicada por estar fora do escopo
  medido desta change.

- **C-007 — Ausência de evidência não é contradição:** `no_leech_evidence`, mob sem mod conhecido, sessão pós-corte sem tabela preenchida ou falta de canal de vida/mana geram evidência ausente. Evidência ausente não autoriza fusão de componentes nem reuso de ação.
- **C-008-nota — Overpower como testemunha (21/Set/2026, decisão do usuário):** o dano do `overpower
  charm` escala com a vida do personagem e não fecha a fórmula absoluta de M-036, então ele **não**
  testemunha bônus de classe de bestiário. Ele continua testemunha de **razão** entre níveis (omega
  M-039 e escada de Combat Mastery M-042: valor modal e o degrau), e continua evento de kill
  (D-011b). O `overflux charm` (dano pela mana máxima do personagem) tem o mesmo papel, com a
  forma da testemunha de razão declarada em **M-039a** (03/Out/2026).

- **C-008 — Procs não são hits principais:** `damage reflection`, `wound charm`, `overpower charm`, **dano de field/DoT (M-038)** e procs anexos podem ser diagnósticos, mas não incrementam `N_leech`, não consomem cast, não viram componente e não criam AA virtual sem regra de borda/parcial aplicável.
- **C-009 — Runa confirmada preserva fronteira, não turno novo:** `Using` pode confirmar execução e precedência de bloco compatível, mas não separa turno. Turno permanece bloco mecânico de ciclo conforme T-002 e combinações de T-005/T-006.
- **C-010 — Cluster genérico é fallback:** cluster elemental/físico só pode ser usado depois de aplicar ação concreta, cast, `Using`, topologia, cardinalidade, cooldown, leech e originais. Cluster não pode roubar hits de ação concreta compatível.
- **C-011 — UI e comparação usam Unified auditável:** tabelas, gráficos, histogramas, timeline, hits, dano e drill-down devem exibir a classificação Unified quando a tela estiver validando o Unified, preservando divergências/diagnóstico para auditoria.
- **C-012 — Inferência de BM usa evidência cross-mob holy E física, combinada:** a inferência global de BM (C-006) compara `pierce=0` contra `pierce=0.04` em DOIS canais de evidência cross-mob — blocos holy concretos (`spell`/`grenade` RP, ≥2 mobs distintos) e blocos físicos "limpos" (subconjunto de hits de um componente `arrow` RP sem overkill/crítico/Onslaught/Low Blow/active prey/Expose Weakness, ≥2 hits de ≥2 mobs distintos) — nunca só o canal holy. Isso existe porque `effectiveMod` (D-010c) é assimétrico: mobs com `baseMod ≥ 1` (vulneráveis) convertem só metade do pierce em mod efetivo, enquanto mobs com `baseMod < 1` (resistentes) convertem 1:1 até fechar a distância a 100%. Uma sessão cujos mobs holy testáveis são todos vulneráveis (ex.: `mazzerinbarrage`, pack de carnivostrich/liodile/boar man, todos `holyDmgMod ≥ 1.10`) tem o canal holy estruturalmente menos sensível — mas o MESMO mob pode ser resistente no eixo físico (o boar man é `physicalDmgMod = 0,90`), e o canal físico revela o sinal que o holy perde. Os dois canais são combinados somando `okBlocks`/`failedBlocks` das duas hipóteses antes de aplicar os critérios de margem (mais amostra agregada = decisão mais confiável); a largura média dos intervalos (`avgWidth`) nunca é somada entre canais (o intervalo físico é estruturalmente mais largo, por causa do roll de armadura, do que a reversão holy quase-exata) — o critério de estreitamento é satisfeito se qualquer um dos dois canais, isoladamente, o cumprir. Caso-prova: sessão `mazzerinbarrage` salva `17/Jun/2026 03:48:57` — canal holy sozinho fica em quase-empate (38→39 blocos OK, 1→0 falhas, nenhum critério de margem bate); canal físico sozinho cruza a margem com folga grande (126→133 blocos OK, 7→0 falhas), e a decisão combinada infere `bmPierce = 0,04` corretamente.

- **C-012a — Testemunha de charm decide o BM sem classificar (caminho primário quando existe):** o dano de charm ofensivo é **fixo por mob** (sem sorteio) e vale `hitpoints × 0,05 × mitigação × effectiveMod(modElemento, pierce)` — a mesma fórmula de M-036. Como `pierceForElement` aplica o BM **somente** a `holy` e `physical`, os charms desses dois canais são testemunhas **diretas e determinísticas** do perk: **`wound charm`** (físico) e **`divine wrath charm`** (holy). Quando existir testemunha suficiente, o classificador DEVE decidir `bmPierce` por ela, **antes de qualquer resolução de turno** — tornando desnecessária a classificação-sonda sob a hipótese alternativa que C-012 exige. Sem testemunha, C-012 permanece o caminho (é o fallback obrigatório: sessões pré-cutoff não têm `hitpoints` na tabela de mods, D-016).

  Condições de uma linha de testemunha: `(mob, charm, estado de Expose Weakness)` com **≥3 procs** (mesmo piso de M-036, contra truncamento por vida restante), **fora** de janela de `utevo grav san` (mesma exclusão de M-036), em mob presente na tabela do regime da sessão e com `hitpoints` conhecido. O veredito exige **unanimidade** entre as linhas discriminantes; qualquer conflito devolve a decisão a C-012. É proibido decidir o perk por maioria de linhas. Na hipótese com BM, o dano previsto aceita os dois lados do empate de meio (D-010a, 22/Dez/2026).

  **`overpower charm` NÃO é testemunha**, ainda que `CHARM_ELEMENT_MAP` (`js/unified-classification-engine.js`) o mapeie hoje como `physical`: ele não é dano físico. Evidência de apoio: incluí-lo como físico produzia, em `mazzerinbarrage` S8/S9/S10, uma linha que não fechava com **nenhuma** das duas hipóteses de pierce; removê-lo zera os indeterminados. O mapeamento em si permanece **sob suspeita e não corrigido** (M-036 usa o mesmo mapa; há 812 procs de `overpower charm` nos fixtures) — investigação registrada, fora do escopo desta regra.

  **Desacoplamento de M-036 (circularidade):** o bônus de classe de bestiário também multiplica o dano de charm, e sua detecção depende do `bmPierce`. A circularidade é quebrada pela assimetria dos dois efeitos — o BM afeta só `holy`/`physical`, o bônus de classe afeta **todos** os elementos daquela classe. Logo, os charms de elementos **imunes ao BM** (`fire`/`ice`/`death`/`earth`/`energy`) medem o bônus de classe sem contaminação, e só então as linhas `holy`/`physical` da mesma classe, corrigidas por ele, testemunham o BM. Uma linha cuja classe **não** tem testemunha imune é **não-discriminante** — é proibido assumir bônus de classe igual a 1 para poder usá-la (mesmo princípio conservador de C-006 para rate base × minor charm).

  Casos-prova (veredito por charm = `bmPierce` que C-012 já inferia, com **zero** classificações): `mazzerinbarrage` S8–S13 → `0,04` (ex.: sessão salva `28/Jun/2026`, `darklight matter`/wound+EW n=18 observado `1656` vs previsto `1656,7` com BM e `1628,1` sem; `darklight source`/divine wrath+EW n=8 observado `1587` vs `1585,9`/`1556,0`). Controle negativo real: `serverlog6`/`7`/`8`/`9` e `monk 2` → `0` (o detector conclui ausência do perk, não apenas "sem sinal"). Medido no corpus: 74 sessões, 11 com veredito, **0 divergências** contra C-012; ganho de ~52–62% do tempo nas sessões cobertas (`mazzerinbarrage` S11 `16,4s → 6,2s`).

- **C-012b — Sem testemunha de charm, o BM é decidido primeiro pelos blocos holy exatos (08/Nov/2026, decisão do usuário):** antes do critério combinado de C-012, o canal holy de C-012 é reavaliado nas duas hipóteses (`pierce = 0` e `pierce = 0,04`) com a tolerância de S-004 do bloco em **0** (runa inclusive), e cada hipótese conta só os blocos que fecham por **interseção exata**: bloco aceito pelo cluster elemental não conta. Uma hipótese vence quando tem **2 blocos exatos a mais** que a outra e **não mais falhas**; aí ela decide o `bmPierce` da sessão, e o critério combinado de C-012 não roda. Sem vencedor (diferença menor que 2, ou nenhum bloco holy testável), C-012 decide como antes. A folga de S-004 e o cluster continuam valendo na classificação dos turnos; só a comparação das hipóteses é exata.

  Por que: com a folga de 2 pontos, as duas hipóteses fecham os mesmos blocos, porque o BM muda o original holy em 1 a 2 pontos e a folga engole isso (`barrage` S0 e `jaded` S7: 40 de 40 nas duas). O cluster também resgata, na hipótese errada, o bloco que não fecha. O critério físico de intervalo mais estreito (C-012) favorece o BM de qualquer jeito, porque mais pierce estreita o intervalo; foi ele que pôs BM em `jaded` S7 e S8.

  Medição (sonda só de leitura, motor de `ebdb17a`; scripts em `reports/tolerance-fronts-2026-11-03/scripts-sessao/bm-probe/`): o canal holy exato roda em 48 sessões de paladino. Nas 13 em que o charm prova o BM (C-012a: `15 sept` S0–S3, `mazzerinbarrage` S8–S13, `moonsilver` S0 e `radiant` S0 com BM; `thunder arrow` S0 sem), ele dá a mesma resposta nas 13. Contra C-012 ele discorda em 5, todas a favor de C-012b:
  - `barrage` S0: 22 blocos exatos sem BM contra 37 com BM → `0,04` (era `0`).
  - `mazzerinbarrage` S1 e `darklight e vemiath` S1 (mesma caçada): 22 contra 38 → `0,04` (era `0`).
  - `jaded` S7: 40 contra 19 → `0` (era `0,04`); `jaded` S8: 39 contra 14 → `0` (era `0,04`).

  Nas 5 sessões, o crítico de `exevo mas san` (D-010j) passa de `1,935`/`1,51`/`1,895`/`1,57` para `1,9`/`2`/`1,9`/`1,9`, valores que o resto do corpus já mede. Com a folga de S-004 de hoje, nenhum turno muda de partição nem de rótulo. Um critério só foi testado, com a margem de 2 escolhida antes da medição. (C-006, C-012, C-012a, S-004, D-010j)
