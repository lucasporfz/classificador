# unified-beam-mastery-stages Specification

## Purpose
TBD - created by archiving change pair-beam-mastery-stage-fraction-and-rate. Update Purpose after archive.
## Requirements
### Requirement: Os stages da Beam Mastery atrelam fração lateral e bônus por alvo

A Beam Mastery tem três stages, e cada um SHALL fixar **ao mesmo tempo** a fração de dano dos quadrados laterais (em relação ao beam central) e o bônus de dano por alvo atingido:

| stage | fração lateral | bônus por alvo | teto do bônus |
|---|---|---|---|
| 1 | `0,25` | `+10%` | `+30%` (3 alvos) |
| 2 | `0,40` | `+12%` | `+36%` (3 alvos) |
| 3 | `0,70`; `0,80` em sessão salva até 07/Jul/2026 | `+14%` | `+42%` (3 alvos) |

O motor SHALL gerar as frações admissíveis de sub-linha a partir desses pares. Ele MUST
NOT combinar a fração de um stage com o bônus de outro: um cast validado com fração
`0,70` MUST usar `+14%` por alvo, e nunca `+10%` ou `+12%`.

A fração do stage 3 SHALL sair da data da sessão. Sessão sem data SHALL usar `0,70`. As duas
frações do stage 3 MUST NOT ser admitidas na mesma sessão.

A fração lateral MUST NOT continuar sendo constante única no código. `0,70` é o valor do
stage 3, não a mecânica inteira.

#### Scenario: Par de stage 3 permanece admissível

- **WHEN** o motor valida um cast de beam cuja razão revertida side/central é `0,7766`
  com 3 alvos na lateral e 2 no central
- **THEN** o cast SHALL fechar no stage 3 (`0,70 × 1,42 / 1,28`)
- **AND** o resultado SHALL registrar o stage escolhido junto com a taxa por alvo

#### Scenario: Par misto é rejeitado

- **WHEN** um cast só fecharia combinando fração `0,70` com bônus de `+10%` por alvo —
  `kim` `16:15:56`, razão observada `0,8252` contra `0,8273` previsto por esse par
- **THEN** esse par MUST NOT ser admissível
- **AND** o cast SHALL ser reavaliado apenas contra pares de stage íntegros, ficando sem
  tier de sub-linha se nenhum deles o explicar

#### Scenario: Stage 1 e stage 2 são reconhecíveis

- **WHEN** um cast de beam tem razão revertida side/central de `0,25` (ou `0,40`) com
  contagens iguais nas duas sub-linhas
- **THEN** o motor SHALL reconhecê-lo como sub-linha de stage 1 (ou stage 2)
- **AND** MUST NOT rejeitá-lo por não caber na família de `0,70`

#### Scenario: Lateral de 80% em junho

- **WHEN** um beam de stage 3 de uma sessão salva em 17/Jun/2026 tem três centrais e seis
  laterais, com originais `3085` e `2468`
- **THEN** o beam SHALL fechar com a fração `0,80`

#### Scenario: Lateral de 70% depois de 7 de julho

- **WHEN** uma sessão salva em 08/Jul/2026 ou depois, ou sem data, tem um beam com razão
  `0,80` e contagens iguais
- **THEN** o beam MUST NOT validar sub-linha

### Requirement: O piso da isenção same-mob sai do mínimo sobre todos os stages

O piso que `M-035a` usa para limitar a isenção de exatidão same-mob SHALL ser derivado do extremo inferior de **todos** os stages — o lateral sem bônus contra o central saturado em 3 alvos, minimizado sobre a tabela: `0,25 / (1 + 0,10 × 3) ≈ 0,192`. O motor MUST NOT manter o piso do stage 3 (`0,493`) como se fosse o mínimo da mecânica, e MUST NOT introduzir limiar independente da tabela de stages.

#### Scenario: Razão muito abaixo de qualquer stage continua sendo AA

- **WHEN** um `roaming dread` recebe `112` e `2448` no mesmo estado — `Mrowdy 2` /
  `ms boss` `17:16:37`, razão `0,046`
- **THEN** a razão MUST continuar abaixo do piso derivado
- **AND** o turno SHALL continuar resolvendo como `A1 + Great Energy Beam`

#### Scenario: Razão de stage baixo deixa de ser vetada

- **WHEN** um bloco same-mob tem razão `0,30`, dentro da família de stage 1
- **THEN** o motor MUST NOT tratá-la como fora da mecânica declarada apenas por estar
  abaixo do mínimo do stage 3

### Requirement: O stage da Beam Mastery é um só na sessão

O stage da Beam Mastery é fato do personagem e SHALL ser tratado como setup da sessão. O motor
SHALL inferi-lo antes da passada final, a partir dos beams cujo bloco final valida na passada sem
leech. Os que contam são os **discriminantes**, isto é, os que um único stage explica. Se todos
concordam, esse é o stage da sessão e o validador de sub-linhas SHALL testar só os pares dele.
Sem beam discriminante, ou com discordância, o stage SHALL ficar desconhecido (D-006) e os três
stages SHALL continuar admitidos, como antes desta mudança. O stage MUST NOT ser herdado de outra
sessão.

#### Scenario: Alumni Shocks é stage 1

- **WHEN** `alumnishocks` S0 e `alumnishocks 2` S0 são classificadas
- **THEN** o stage da sessão SHALL ser 1 nas duas (5 e 44 beams discriminantes, todos em stage 1)
- **AND** nenhum beam das duas sessões SHALL validar em stage 3

#### Scenario: os outros sorcerers são stage 3

- **WHEN** `kim` S0, `dlc ms` S0 e S1, `aquatic` S0, S1 e S2 e `death echo` S0 são classificadas
- **THEN** o stage da sessão SHALL ser 3 em todas

#### Scenario: primeira testemunha de stage 2

- **WHEN** a sessão `ranking sorcerer dez20` S0 é classificada
- **THEN** o stage da sessão SHALL ser 2

#### Scenario: junho é stage 3

- **WHEN** `ranking sorcerer jun17`, `jun18` e `jun22` são classificadas
- **THEN** o stage da sessão SHALL ser 3 nas três

#### Scenario: sem beam validado, o stage fica desconhecido

- **WHEN** uma sessão não tem nenhum beam discriminante (`ms boss`, `Mrowdy` e `Mrowdy 2`)
- **THEN** o stage SHALL ficar desconhecido e a classificação SHALL ser a mesma de antes desta
  mudança

### Requirement: Cada sub-linha conta os próprios alvos no bônus

O bônus por alvo da Beam Mastery SHALL ser contado por sub-linha, com teto de 3 alvos em cada:
`razão = fração × (1 + bônus × alvos do lateral) / (1 + bônus × alvos do central)`. O motor MUST NOT
admitir a razão igual à fração do stage quando as contagens, com o teto, são diferentes.

O alvo morto por charm durante o beam (hit virtual) SHALL poder contar em qualquer das duas
sub-linhas. A soma dos virtuais contados MUST NOT passar do total do bloco.

#### Scenario: Contagens diferentes fecham pela conta própria

- **WHEN** `kim` `16:12:55` tem dois golpes no mesmo mob e mesmo estado, `2011` e `1580`
- **THEN** o beam SHALL fechar com `0,70 × 1,28 / 1,14 = 0,7860`

#### Scenario: Alvo morto por charm no lateral

- **WHEN** `dlc ms` S1 `21:56:30` tem um central (`5001 OK`), dois laterais visíveis
  (`5303`, `3661`) e um `walking pillar` morto por charm
- **THEN** o beam SHALL validar com 3 alvos no lateral e 1 no central (`0,8719`)

#### Scenario: Alvo morto por charm no central

- **WHEN** `ms devoted` S1 `03:07:51` tem um central visível (`3726`), oito laterais e um
  `devoted radiant templar` morto por charm
- **THEN** o beam SHALL validar com 2 alvos no central e 3 ou mais no lateral (`0,7766`)

### Requirement: Níveis quase iguais só separam com a conta exata

Quando a diferença entre o nível do central e o do lateral cabe na tolerância de cluster elemental, o motor SHALL exigir a conta exata do jogo para separar as duas sub-linhas: um dano-base inteiro `B` com
`central = FLOOR(B × (100 + g × c) / 100)` e
`lateral = ROUND(FLOOR(B × (100 + g × n) / 100) × fração)` em todos os golpes inteiros das duas,
onde `g` é o bônus por alvo em pontos percentuais e `c` e `n` são os alvos de cada uma. Sem essa
conta, a distribuição MUST NOT valer. O central provado pelo leech de um overkill (M-035b) não
depende dela.

#### Scenario: Central de 1 alvo e lateral de 3 com 80%

- **WHEN** a sessão de 17/Jun/2026 tem, às `20:41:17`, originais `2335`, `2327`, `2327` e `2327`
- **THEN** o `2335` SHALL ser central e os três `2327` laterais (`B = 2049`)

#### Scenario: Beam de um nível só continua sem sub-linha

- **WHEN** `ms boss` S14 e `Mrowdy 2` S0 são classificadas
- **THEN** o beam de `17:16:37` SHALL continuar sem central e lateral, com `A1 S5`

#### Scenario: Central provado pelo leech de quem morreu

- **WHEN** a sessão de 17/Jun/2026 tem, às `20:43:05`, um `roaming dread 2177 OK` com mana `299`,
  e dois `roaming dread 2742` com mana `84`
- **THEN** o `2177 OK` SHALL ser central, mesmo com os níveis quase iguais

