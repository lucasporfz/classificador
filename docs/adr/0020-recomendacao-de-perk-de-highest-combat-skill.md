# Recomendação do perk de Highest Combat Skill (paladino)

Cada perk soma, por hit, uma porcentagem do skill de distance: Auto-Attack Damage 10% nos hits de AA, Spell Damage 8% nos hits de spell e granada (runa não conta). O skill é o mesmo dos dois lados e se cancela, então a comparação usa só o log:

`ganho/turno = % × Σ_componentes (hits ajustados por grav san × turnos × mod médio) ÷ turnos`

O mod médio de cada componente sai do trace, hit a hit, com o mod elemental da criatura atingida (AA no elemento de AA da sessão; spell no elemento da spell). "Turnos" são os que a rotação enxerga (sem `partialEdge`, o mesmo denominador do uptime). O equivalente em skill é `(ganho do vencedor − ganho do perdedor) ÷ hits por turno do log inteiro`, também ajustados por grav san.
