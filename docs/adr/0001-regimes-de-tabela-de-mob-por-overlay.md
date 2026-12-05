# Regimes de tabela de mob são overlays datados

Cada patch do jogo que muda dado de criatura abre um regime novo, gravado como **overlay** só com os mobs que mudaram (ex.: `js/mob-element-mods-post-2026-08-25.js`, patch Darklight Core, fogo de darklight matter/striker 125 → 120). `getMobMods` percorre os regimes do mais novo para o mais antigo, usa o primeiro cujo `from` seja ≤ a data da sessão e cai na tabela de 16/Jun/2026 para o resto. A tabela pós-cutoff vive num global separado e não sobrescreve `MOB_ELEMENT_MODS` pré-cutoff, para o motor escolher o regime pela data (D-016).

Copiar a tabela inteira (~800 mobs) a cada patch foi descartado: o cache de reversão por hit depende de receber sempre o **mesmo objeto congelado** para o mesmo par mob+regime, e uma cópia trocaria a identidade a cada chamada.

## Consequências

- A fonte da tabela base é `mathiasbynens/tibia-json` (`data/bestiary.json`); a de um overlay é a nota do patch, que é fonte primária mesmo quando o snapshot do tibiatools diverge.
- O invariante de D-016 confere só que sessão datada ≥ 16/Jun não cai na tabela **pré**-corte, nunca o rótulo literal `post-2026-06-16`: travar o rótulo faria todo patch futuro virar violação.
- O arquivo do overlay carrega depois de `mob-element-mods-post-2026-06-16.js`.
