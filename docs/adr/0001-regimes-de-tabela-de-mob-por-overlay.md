# Regimes de tabela de mob são overlays datados

Cada patch do jogo que muda dado de criatura abre um regime novo, gravado como **overlay** só com os mobs que mudaram (ex.: `js/mob-element-mods-post-2026-08-25.js`, patch Darklight Core, fogo de darklight matter/striker 125 → 120). `getMobMods` percorre os regimes do mais novo para o mais antigo, usa o primeiro cujo `from` seja ≤ a data da sessão e cai na tabela de 16/Jun/2026 para o resto. A tabela pós-cutoff vive num global separado e não sobrescreve `MOB_ELEMENT_MODS` pré-cutoff, para o motor escolher o regime pela data (D-016).

Copiar a tabela inteira (~800 mobs) a cada patch foi descartado: o cache de reversão por hit depende de receber sempre o **mesmo objeto congelado** para o mesmo par mob+regime, e uma cópia trocaria a identidade a cada chamada.

## Consequências

- A fonte da tabela base é `mathiasbynens/tibia-json` (`data/bestiary.json`); a de um overlay é a nota do patch, que é fonte primária mesmo quando o snapshot do tibiatools diverge.
- O invariante de D-016 confere só que sessão datada ≥ 16/Jun não cai na tabela **pré**-corte, nunca o rótulo literal `post-2026-06-16`: travar o rótulo faria todo patch futuro virar violação.
- O patch de 27/Out/2026 (Rotten Blood, notícia 9039 do tibia.com) fica no mesmo arquivo do de 25/Ago/2026. Cada regime leva também os mobs dos patches anteriores, porque o motor usa só o mais novo que vale na data. Arquivo novo por patch foi descartado: cerca de 60 ferramentas e testes têm lista própria de arquivos, e uma esquecida usaria a tabela velha em silêncio.
- Em 01/Jan/2027, 28 mobs foram corrigidos pelo tibia-json em todas as datas (decisão do usuário), e seis mobs da atualização de inverno de 2026 entraram na tabela. Greed Elemental e Greater Greed vieram da fonte com armadura e mitigação 0: provável dado não preenchido, sem log real que confira. O `bloodjaw` segue com os valores do ADR 0002.
- O arquivo do overlay carrega depois de `mob-element-mods-post-2026-06-16.js`.
