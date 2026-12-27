# unified-bounty-talisman-inference Specification

## Purpose
TBD - created by archiving change infer-bounty-talisman-session-effects. Update Purpose after archive.
## Requirements
### Requirement: Bounty facts SHALL remain independent from other modifiers

The Unified parser SHALL preserve the observed
`Bounty Talisman Effect: More Damage Dealt` suffix as one independent per-hit
Bounty fact. It SHALL NOT invent a separate Life Leech suffix, infer either
Bounty level in the parser, or treat Bounty as active Prey, Expose Weakness,
GravSan, Vampiric Embrace, Void's Call, or Bonus Loot.

#### Scenario: Bounty Damage does not activate Prey

- **WHEN** a hit contains `Bounty Talisman Effect: More Damage Dealt`
- **AND** the hit does not contain `active prey bonus`
- **THEN** the hit is marked as Bounty Damage
- **AND** the fixed Prey multiplier is not applied

#### Scenario: Observed fact and inferred axes are independent

- **WHEN** a hit contains the observed Bounty suffix
- **THEN** the parser records one Bounty fact for that hit
- **AND** Damage and Life levels remain independent setup inferences
- **AND** neither inferred level implies or copies the other

### Requirement: Bounty levels SHALL use the official discrete grid

The engine SHALL enumerate each Bounty axis independently from the official
level grid: 2.5% at level 0, plus 0.5 percentage point per level through level
15, then plus 0.25 percentage point per level. It SHALL NOT use a continuous
fit, copy one axis to the other, or select a level by candidate order.

#### Scenario: Known grid points

- **WHEN** the level grid is generated
- **THEN** level 0 is 2.5%
- **AND** level 14 is 9.5%
- **AND** level 15 is 10%
- **AND** level 16 is 10.25%
- **AND** level 25 is 12.5%
- **AND** level 26 is 12.75%

### Requirement: Comparable charm witnesses SHALL be the primary Damage source

The engine SHALL use offensive charm damage as the primary Bounty Damage witness before local turn classification. For each `(mob, charm, pierce state)` row it SHALL model every non-excluded proc as `FLOOR(FLOOR(A × P_bounty) × P_gravsan)` over a shared integer post-mitigation base `A`, with FLOOR/CEIL round-trip hypotheses. It SHALL accept procs with and without Bounty, and procs inside `utevo grav san` windows once the session tier is resolved; it SHALL NOT require a minimum count of unmarked procs in the same state. When table `hitpoints` exist, the predicted `A = FLOOR(ROUND_E(hitpoints × 0.05 × m) × mitigation) × class` SHALL also vote, but only if the mob's bestiary class bonus is known (including proven absence) or the joint enumeration of class candidates `{0} ∪ M-036 grid` × Bounty levels leaves a single pair. The engine SHALL accept a level only when all discriminating rows and readings yield one unanimous unique winner.

#### Scenario: Poison charm without EW selects level 26

- **GIVEN** the dominant comparable poison-charm values are 2089 without
  Bounty and 2355 with Bounty
- **WHEN** the official grid is evaluated by discrete round-trip
- **THEN** level 26 reproduces the marked value
- **AND** levels 25 and 27 do not

#### Scenario: Poison charm with EW independently selects level 26

- **GIVEN** the dominant comparable poison-charm values are 2161 without
  Bounty and 2436 with Bounty
- **WHEN** the official grid is evaluated by discrete round-trip
- **THEN** level 26 reproduces the marked value
- **AND** the EW and non-EW strata agree

#### Scenario: Truncated proc does not replace the dominant witness

- **GIVEN** a row state (marked or not, inside a grav san window or not) whose
  most repeated value is consistent
- **AND** minority values below that modal value
- **WHEN** the witness is formed
- **THEN** only the modal value of the state votes
- **AND** the lower procs are excluded as truncation and cannot become the baseline

#### Scenario: Minority level above the modal value does not veto

- **GIVEN** `uhax 3` S1 `walking pillar | poison | EW` with 39 unmarked procs at
  2161, 177 marked at 2436 and 2 unmarked at 3891
- **WHEN** the common-base reading is evaluated
- **THEN** the 3891 procs are excluded as an unmodeled level and reported
- **AND** level 26 remains the unique level of the row

#### Scenario: Drone bounty common base selects level 25 for any class

- **GIVEN** `drone bounty` S0 wound charm on `converter`: marked 1891 (no EW)
  and 1954 (EW), marked inside grav san 2117 and 2188, unmarked inside grav san
  1882 and 1945, with grav san tier 12% resolved
- **WHEN** the common-base reading is evaluated
- **THEN** only level 25 admits a shared base, `A = 1681` without EW and
  `A = 1737` with EW
- **AND** the result does not depend on the bestiary class bonus

#### Scenario: Drone bounty HP anchor agrees without controls

- **GIVEN** only the marked procs outside grav san, 1891 and 1954, and
  `converter` with `hitpoints 29600`, mitigation 5.31 and physical mod 1.2
- **WHEN** the joint enumeration of class candidates and levels is evaluated
- **THEN** the only compatible pair is class bonus 0 and level 25
- **AND** levels 24 and 26 predict 1887/1950 and 1896/1959

#### Scenario: Class confound without unmarked procs abstains

- **GIVEN** a mob whose charm procs are all marked
- **AND** its class bonus is unknown
- **AND** more than one `(class, level)` pair reproduces the procs
- **WHEN** Damage is inferred
- **THEN** the HP anchor does not vote
- **AND** Bounty Damage remains `unknown` unless another row decides it

#### Scenario: Unresolved grav san tier excludes window procs

- **GIVEN** charm procs inside `utevo grav san` windows
- **AND** the session grav san tier is not resolved
- **WHEN** the witness is formed
- **THEN** those procs do not vote

#### Scenario: Conflicting rows remain unknown

- **GIVEN** valid rows or readings select different levels
- **WHEN** Damage setup is inferred
- **THEN** Bounty Damage remains `unknown`
- **AND** candidate order is not used as a tiebreaker

### Requirement: Damage fallback SHALL be candidate-independent

If the charm witness cannot resolve Damage, every fallback SHALL use only evidence frozen independently of the candidate, including a deterministic area component with marked and unmarked hits or Mana Leech whose `N` is already known independently. Candidate-dependent classifications and samples promoted to gold after applying that candidate SHALL NOT vote for it. A component SHALL vote only when its unmarked hits alone already share a common original with no candidate applied; the unknown originals of its marked hits MUST NOT disqualify it. Critical hits (`realCrit`, including Low Blow and Savage Blow) SHALL NOT vote, neither as marked nor as control, because the critical multiplier is inferred rather than exact and its error exceeds the 1-point S-004a residue between distinct mobs. A level SHALL be accepted only with at least one fit, zero contradictions and no other zero-contradiction level; ranking by fewest contradictions MUST NOT select a level.

#### Scenario: Mixed Terra Wave confirms level 26

- **GIVEN** the Terra Wave at `13:39:15` has unmarked hits that reverse to
  a common original
- **AND** its marked 1598 hits are reversed at levels 25, 26 and 27
- **WHEN** the common-original fallback is evaluated
- **THEN** only level 26 is compatible with the unmarked common original

#### Scenario: Critical component does not vote

- **GIVEN** `drone ingol` S0 `18:34:05` Divine Caldera, all hits critical: marked `boar man 1811`
  ×2 and unmarked `carnivostrich 1762` ×4
- **AND** with the inferred critical multiplier `1,92` the marked hits reverse 2 points away from
  the control at level 25, while a free critical multiplier reproduces both damages only at
  level 25
- **WHEN** the fallback collects evidence
- **THEN** that component does not vote
- **AND** the session infers Damage level 25 with zero contradictions (36 fits under the ROUND
  step), and Life level 5

#### Scenario: Candidate-created gold sample is rejected

- **GIVEN** an observation becomes exact only after a candidate changes its
  classification, cardinality, or eligibility
- **WHEN** that same candidate is scored
- **THEN** the observation cannot vote for the candidate

#### Scenario: No independent winner preserves unknown

- **GIVEN** neither the charm witness nor candidate-independent fallback yields
  one winner
- **WHEN** the session setup is built
- **THEN** Bounty Damage remains `unknown`
- **AND** no historical default is applied

#### Scenario: Impure component does not vote

- **GIVEN** a first-pass component whose unmarked hits share no common original,
  such as `drone bounty` `06:57:14` Divine Caldera with `darklight construct`
  818 and 927
- **WHEN** the fallback collects evidence
- **THEN** that component does not vote

#### Scenario: Majority without unanimity preserves unknown

- **GIVEN** the best level fits 40 components and contradicts 35
- **WHEN** the fallback verdict is taken
- **THEN** the fallback does not accept that level
- **AND** the ranked candidates are kept only as diagnostics

### Requirement: Bounty Life SHALL be inferred only after Damage

The engine SHALL fix or preserve unknown Bounty Damage before evaluating Bounty Life. With Damage known, it SHALL normalize marked damage and jointly evaluate base Life Leech, per-mob Vampiric Embrace, and the official Bounty Life grid, combining them additively as defined by D-022b. A Damage level SHALL NOT imply a Life level. When the Vampiric Embrace candidate mob also carries the Bounty mark, the charm SHALL be scored only from that mob's unmarked hits; if they cannot discriminate the charm, Bounty Life SHALL remain `unknown`.

#### Scenario: Uhax 3 S1 resolves independent levels

- **GIVEN** primary Damage witnesses select level 26
- **AND** four independent unit AAs observe `(damage, life)` as
  `(155,47)`, `(246,75)`, `(136,42)`, and `(218,66)`
- **AND** base Life Leech is `0,31` and `walking pillar` has no minor charm
- **WHEN** damage is normalized to `CEIL(damage / 1,1275)` and Life candidates are scored additively
- **THEN** level 1 (`+3%`, effective rate `0,34`) is the unique candidate reproducing all four observations
- **AND** the session setup records Damage level 26 and Life level 1

#### Scenario: Session without Bounty does not inherit levels

- **GIVEN** another session has no observed Bounty suffix
- **WHEN** its setup is built
- **THEN** it does not inherit level 26 or level 1 from `uhax 3` S1

#### Scenario: Unknown Damage keeps Life unknown

- **GIVEN** Bounty Damage is `unknown`
- **WHEN** the leech setup is built
- **THEN** Bounty Life remains `unknown` with reason `bounty_damage_axis_unknown`

#### Scenario: Vampiric Embrace on the marked mob uses only unmarked hits

- **GIVEN** `drone bounty` S0 with Damage level 25, where `converter` is both
  the only marked mob (613 of 644 hits) and the Vampiric Embrace candidate
- **WHEN** Life and the charm are scored jointly
- **THEN** marked `converter` hits do not vote for the charm bonus
- **AND** with only 3 unmarked `converter` life observations, below the D-021a
  floor of 20 observations in 3 turns, Bounty Life remains `unknown` with source
  `bounty_life_vampiric_confound`
- **AND** the life channel of marked hits abstains in leech validation while the
  mana channel keeps validating

### Requirement: Inferred effects SHALL apply only to marked hits

Known Bounty Damage SHALL normalize only hits carrying the observed Bounty
mark. Known Bounty Life SHALL augment only those same marked hits, but SHALL use
its independently inferred level. The Bounty Life bonus SHALL be **added** to the
hit's Life Leech rate after the base and the eventual Vampiric Embrace, before
`areaFactor(N_leech)` and the `CEIL`s:
`lifeLeechEfetivo = lifeBase + vampiricBonus(mob) + bountyLifeBonus`. It SHALL NOT
multiply the base or the charm. EW, Prey, GravSan, base leech, and minor charms
SHALL remain separate terms.

#### Scenario: Damage level 26 reproduces both charm strata

- **GIVEN** `uhax 3` S1 Damage level 26 is known
- **WHEN** the Bounty multiplier is applied
- **THEN** 2089 maps to displayed 2355 without EW
- **AND** 2161 maps to displayed 2436 with EW
- **AND** unmarked hits receive no Bounty multiplier

#### Scenario: Life level 1 reproduces unit evidence

- **GIVEN** Damage level 26 and Life level 1 are known
- **WHEN** Bounty Life is evaluated additively
- **THEN** the four unit AAs reproduce 47, 75, 42, and 66 exactly
- **AND** its Mana channel remains unchanged

#### Scenario: Known Life level 0 on drone bounty fits the additive form

- **GIVEN** `drone bounty` S0 with Life Leech `0,50`, Mana Leech `0,1625`,
  Vampiric Embrace `+3,2%` on `converter`, Damage level 25, and Bounty Life
  level 0 (`+2,5%`, user-reported)
- **WHEN** marked `converter` hits with life and mana lines are evaluated, with
  `N_leech` taken from the mana line
- **THEN** the additive rate `0,557` reproduces the life of at least 280 of 421 hits
  (53 of 73 with `N_leech <= 4`)
- **AND** the multiplicative rate `0,5453` reproduces at most 22 of 421 (0 of 73)

#### Scenario: EW Mana remains a separate capped-low observation

- **GIVEN** the pre-cutoff AA at `13:36:13` has EW
- **WHEN** its Mana observation is evaluated
- **THEN** the pre-cutoff EW adjustment of D-022a is retained
- **AND** observed Mana 24 is treated as capped-low rather than exact 17% proof
- **AND** it cannot decide the Bounty level

### Requirement: Target classification SHALL consume rather than create setup

The session Bounty setup SHALL be resolved from global independent evidence
before classifying `uhax 3` S1 `13:34:21`. The target turn SHALL NOT contribute
candidate-dependent evidence to the setup that is then used to classify itself.

#### Scenario: Great Fireball keeps its virtual hit

- **GIVEN** `uhax 3` S1 setup has Damage level 26 and Life level 15
- **WHEN** turn `13:34:21` is classified
- **THEN** the result is `A0 S0 R12 G0`
- **AND** Great Fireball has 11 observed hits
- **AND** one additional hit is virtual and justified by cardinality

### Requirement: Unknown Bounty Damage SHALL abstain in leech validation

Leech validation SHALL treat the **Life** channel of a Bounty-marked hit as absent evidence (D-006/C-007) when Bounty Damage is `unknown`, and SHALL NOT validate or reject `N_leech` using the displayed damage as the base. The **Mana** channel of such a hit SHALL be used only as an upper bound: every Bounty level grants at least `bountyBonus(0) = 2,5%`, which only divides the leech basis, and Bounty Life never affects Mana. A candidate `N` SHALL be refuted when the observed Mana exceeds `CEIL(displayedDamage / 1,025 × manaRate × areaFactor(N))` beyond the D-023 tolerance; otherwise the Mana channel SHALL be neutral. The upper bound SHALL NEVER report `ok` for any `N`. This applies to `observedLeechAcceptsN`, `hitLeechFit` and `leechDeclaredN`. Unmarked hits and marked hits with known Bounty Damage keep their current validation.

#### Scenario: Life stays non-usable

- **GIVEN** a marked hit with Bounty Damage `unknown`
- **WHEN** the Life channel is evaluated for any `N`
- **THEN** it returns non-usable evidence
- **AND** it does not return `ok:false`

#### Scenario: Mana ceiling refutes N greater than one

- **GIVEN** `tom 3` S0 `09:48:42`, `raubritter chastener` 997 marked, Mana 145, Bounty Damage `unknown`, `manaBase` 0,16
- **WHEN** `N = 2` is evaluated
- **THEN** the Mana ceiling `CEIL(997/1,025 × 0,16 × 0,55) = 86` is exceeded and `N = 2` is refuted
- **AND** `N = 1` is neutral, not `ok`

#### Scenario: No raw-damage fallback

- **GIVEN** the official fit for a marked hit uses the Mana ceiling because Bounty Damage is `unknown`
- **WHEN** `hitLeechFit` is evaluated
- **THEN** it never computes an accepting expected leech from `hit.dmg`

#### Scenario: Known Bounty keeps strict validation

- **GIVEN** `uhax 3` S1 with Damage level 26 and Life level 15 known
- **WHEN** marked hits are validated
- **THEN** they are validated against the Bounty-normalized basis
- **AND** the `13:34:21` result remains `A0 S0 R12 G0` with one justified virtual hit

### Requirement: Damage fallback SHALL accept Mana Leech with candidate-independent N

When neither the charm witness nor the deterministic-component fallback resolves Bounty Damage, the fallback SHALL collect marked, non-overkill hits with positive Mana whose `N_leech = 1` is proved by the Mana ceiling of the unknown-Bounty requirement (independent of level and partition). The Mana rate SHALL come from the unmarked hits. For each hit and level, the engine SHALL undo the final bonus queue of D-010i (bestiary class, Bounty at that level, `utevo grav san`, knight stance) one FLOOR at a time and obtain the integer range `[low, high]` of damage before those bonuses; it MUST NOT divide the displayed damage by their product. A level whose range is empty does not vote. A level is admissible when `CEIL(high × manaRate)` is at least the observed Mana, and fits when `CEIL(low × manaRate)` is also at most the observed Mana. A hit inside a `utevo grav san` window SHALL NOT vote while the leech follows the displayed damage (D-030a). Because the known unmodeled noise (alpha perk, capped Mana) only raises the implied level, the verdict SHALL be: `ceiling` = the minimum over hits of each hit's highest admissible level; `level` = the level `≤ ceiling` with the most exact fits (ties → the higher level), requiring at least 3 fits. Otherwise Damage SHALL remain `unknown`. When the level comes from this branch, the leech-free pass SHALL be re-resolved and the leech setup re-inferred, so Bounty Life is measured with the Damage known.

#### Scenario: tom 3 infers level 18

- **GIVEN** `tom 3` S0 `09/Sep/2026`, with no charm proc on the marked mob and only physical spells
- **WHEN** the Mana fallback runs over the marked first hits with `N = 1` proved by the ceiling
- **THEN** the ceiling is 18, exact fits are L16=8, L17=12, L18=17
- **AND** Bounty Damage is level 18 (`+10,75%`) with source `frozen_mana_leech_ceiling`
- **AND** Bounty Life is then inferred as level 13 (`+9%`)

#### Scenario: Insufficient fits keep unknown

- **GIVEN** fewer than 3 marked hits fit exactly any level at or below the ceiling
- **WHEN** the Mana fallback verdict is taken
- **THEN** Bounty Damage remains `unknown`

#### Scenario: AbzyThomas S0 infers level 17

- **GIVEN** `abzythomas` S0 `17/Dec/2026`, with Aquatic `+2.5%` detected and `quara raider 133` marked with Mana 20
- **WHEN** the Mana fallback runs
- **THEN** `119 → 121 → 133` makes level 17 admissible for that hit, since `CEIL(119 × 0.16) = 20`
- **AND** Bounty Damage is level 17 (`+10.5%`) with ceiling 17

### Requirement: Leech com Bounty segue o dano mostrado de 30/Nov a 14/Dez/2026

Em sessão de 30/Nov/2026 a 14/Dez/2026 (D-030a), a base de leech de golpe marcado por Bounty SHALL ser o dano mostrado, sem dividir pelo bônus do talisman, em qualquer vocação e em todo uso da base. No período, esta regra prevalece sobre os requisitos que fazem o leech esperar o nível de dano: com esse nível `unknown`, a vida e a mana do golpe marcado SHALL validar `N_leech`, o golpe marcado SHALL votar na taxa e no gate de mana, e o Bounty Life SHALL ser inferido. O teto de mana e o ramo de Mana Leech do fallback MUST NOT rodar. A reversão do dano ao original continua dependendo do nível de dano.

#### Scenario: Auto ataque com Bounty de nível desconhecido
- **WHEN** `ranking knight dez11` S0 (11/Dez/2026) é classificado
- **THEN** o setup SHALL ser vida 50%, mana 16% e Bounty Life nível 4, com o Bounty Damage `unknown`
- **AND** `09:45:04` SHALL ser auto ataque `992` e Fierce Berserk com 6 golpes

#### Scenario: Fora do período nada muda
- **WHEN** são classificados os logs reais com Bounty de até 25/Nov/2026 e de 17/Dez/2026 em diante
- **THEN** nenhum turno SHALL mudar com esta regra

### Requirement: Controle sozinho na divisa SHALL não votar no nível de dano

No fallback por componentes congelados, um componente cujo único golpe sem marca é o primeiro golpe principal, havendo outro componente antes no turno, ou o último, havendo outro componente depois, SHALL ficar fora do voto do nível de dano do Bounty. Um controle sozinho em outra posição, ou dois ou mais controles, SHALL continuar votando.

#### Scenario: Auto ataque colado na Caldera não contradiz o nível

- **GIVEN** o envio `41ef46db` (23/Jun/2026) `18:58:55`, com `quara looter 713` sem marca na ponta de uma Divine Caldera de quatro `quara raider 661` marcados
- **WHEN** o fallback reúne os votos
- **THEN** esse componente não vota
- **AND** a sessão infere dano nível 15, com zero contradições, e vida nível 0

#### Scenario: Os encaixes do drone ingol não caem

- **WHEN** o fallback roda em `drone ingol` S0 (18/Sep/2026)
- **THEN** o nível 25 mantém 45 encaixes e zero contradições

