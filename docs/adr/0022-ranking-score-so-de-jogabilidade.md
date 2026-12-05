# Ranking: o score mede jogabilidade, não poder

Só métricas de jogabilidade entram no score geral. Dano (maior dano num turno, maior hit, dano por componente com 10+ turnos) tem rank e percentil apenas no escopo `hunt_level` (mesma hunt, mesma faixa de 250 níveis, mesma vocação), sem tier exibido e **fora** do score: um placar de poder premiaria equipamento e nível, não a rotação.

Regras:

- Escopos `hunt`, `hunt_level` e `vocation`, sempre dentro da mesma vocação; "All sessions" conta sessões, "Best of each player" o melhor de cada jogador.
- `rank = 1 + quantos têm valor maior`; `percentil = (abaixo + 0,5 × empatados) ÷ outros`. Rank só com 3+ jogadores no grupo; tier e percentil só confirmados com 30+ (antes disso, provisórios).
- Tiers por percentil: S = P90–P100, A = P70–P90, B = P30–P70, C = P10–P30, D = P0–P10.
- Score geral (0–100): média dos percentis ponderada pelo tier de cada métrica (S×8, A×5, B×3, C×2, D×1).
- Mínimo de 15 turnos de combate por sessão (decisão do usuário, 16/Nov/2026; eram 50), o mesmo valor no cliente (`MIN_TURNS`).
- Royal Paladin: o auto-ataque tem ranking separado por tipo de flecha (physical, energy, ice, fire, earth), vindo de `summary.aaElement`; sessão antiga sem tipo conta como physical.
