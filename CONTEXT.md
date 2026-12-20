# Classificador de logs Tibia

Cruza um server log com um local chat de uma mesma hunt e classifica cada turno de
combate (quais componentes bateram — auto ataque, spell, runa, granada) a partir de
dano observado, sem simulação.

## Language

**Turno**:
Uma janela de 2 segundos de combate contra um ou mais mobs, contendo um ou mais hits
observados no server log. É a unidade que o classificador resolve.

**Turno ouro**:
Um turno "fácil" — resolvível com poucos recursos lógicos, sem precisar ainda saber
leech, perks ou multiplicador de crítico da sessão. Serve de evidência confiável para
inferir esses valores antes de classificar o resto. O termo já é usado no código
("gold observations").
_Avoid_: turno fácil, turno confiável (usar sempre "turno ouro").

**Criatura sem XP**:
Criatura que morre sem linha de XP nem de loot no server log (ex.: a parasite). Fica numa lista
de dados do motor com a vida cheia, e a morte dela é provada pela vida cheia mostrada ou pela cura
maior que o próprio dano (D-011d).
_Avoid_: summon, mob sem experiência.

**Magia em cadeia**:
Magia de área cujo cast acerta um alvo e pula para os seguintes, cada pulo com menos dano que o
anterior (Chained Penance, Lightning). O decaimento é declarado e não revertido, e o mesmo mob em
posições diferentes da cadeia não é contradição (M-037, M-037a).
_Avoid_: bounce, ricochete, magia de alvo único.

**Setup**:
Um valor válido para a sessão inteira, inferido a partir de turnos ouro em vez de
assumido: taxa de leech (vida/mana), multiplicador de crítico por componente, perk
(ex.: BM/pierce), e o estado do gravSan. Todo o resto da classificação consome o
setup já inferido.
_Avoid_: configuração, parâmetros.

**Bootstrap**:
O processo de duas passadas que produz o setup: primeira passada resolve turnos sem
setup informado, colhe os turnos ouro daí, infere o setup, e uma segunda passada
reclassifica tudo já com o setup conhecido.
_Avoid_: warm-up, calibração.

**Perk**:
Uma característica passiva do personagem que não é vocação nem equipamento
diretamente observável, e por isso precisa ser inferida da sessão (ex.: BM, que
adiciona pierce elemental). Tratado como parte do setup.

**Testemunha de charm**:
O dano de um proc de charm ofensivo, usado como prova de fatos da sessão. Ele é fixo
por mob (o jogo não sorteia) e não depende de classificação nenhuma, então qualquer
multiplicador oculto do personagem aparece nele como um segundo nível exato. É o único
canal do motor que mede perk sem depender de turno resolvido.
_Avoid_: proc de charm (que é o evento), dano de charm (que é o número).

**Tapete**:
O campo do `utevo grav san` do Royal Paladin. Por 5 segundos depois do cast, ele sobe o dano
mostrado em `+8%`, `+10%` ou `+12%` (um tamanho por sessão). Até 29/Nov/2026 ele não subia o
leech; a partir de 30/Nov/2026 sobe, e o leech segue o dano mostrado (D-030a).
_Avoid_: grav san (em texto para o usuário), buff.

**Dono do charm**:
O componente a que um proc de charm pertence: o do golpe seguinte ao charm na ordem do log.
O charm vem antes do golpe que o gerou, e o golpe seguinte é sempre no mesmo mob. Mesmo
segundo e mesmo mob não bastam para dizer o dono, porque vários ataques acertam o mesmo mob
no mesmo segundo.
_Avoid_: golpe do charm.

**Omega**:
Nome que este projeto deu a um perk de dano que o jogo não anota em lugar nenhum do
server log: ele multiplica o dano por um fator fixo quando o alvo está com pouca vida.
O nome é nosso porque a mecânica não tem nome observável — nenhum sufixo, nenhuma
linha, nenhuma incantação a revela. O que a revela é a testemunha de charm.
Omega é **binário**: o hit tem ou não tem o bônus, e a testemunha exibe exatamente dois
níveis. É isso que o separa do Combat Mastery, que responde ao mesmo gatilho — vida
baixa do alvo — mas de forma graduada.
_Avoid_: bônus de execute, low-hp bonus, perk dos 6%.

**Combat Mastery**:
Perk de roda de habilidade, exclusivo de knight, que soma dano conforme a vida
**faltante** do alvo, em passos discretos. Ao contrário do omega, ele é **graduado**:
uma mesma criatura aparece na testemunha de charm em vários níveis, um por passo. É
mecânica declarada e não revertida — o motor reconhece que ela existe na sessão, mas
não decide em que passo um hit estava, porque o log não mostra a vida das criaturas.
_Avoid_: perk de execute do knight, roda de dano.

**Escada**:
A assinatura de um perk graduado na testemunha de charm: três ou mais níveis de dano
da mesma criatura, espaçados por múltiplos inteiros de um mesmo degrau. A escada é o
que distingue um perk graduado de um binário, e reconhecê-la numa sessão significa que
a testemunha inteira daquela sessão carrega um passo desconhecido — logo deixa de
provar qualquer outro perk.
_Avoid_: níveis do charm, degraus (que é a unidade, não a forma).

**Teto de mana**:
O maior leech de mana que um hit marcado pelo Bounty Talisman pode ter para um dado número
de alvos, calculado com o menor Bounty possível (+2,5%). O Bounty só divide a base de leech,
então mana acima do teto prova que o hit não bateu naquele número de alvos. O teto só
refuta, nunca aprova: abaixo dele o hit não diz nada. É o que permite ler um AA marcado
antes de o nível do Bounty ser conhecido, e é também quem vota esse nível (D-010g-1).
_Avoid_: limite de mana, mana máxima.

**Conferência pelo dano mostrado**:
A conferência de que golpes do mesmo cast cabem num só sorteio, feita com o dano mostrado
quando o nível do Bounty Talisman é desconhecido. O Bounty multiplica todo golpe marcado pelo
mesmo fator, então os golpes marcados ainda se comparam entre si sem saber o nível. Um golpe
marcado nunca é comparado com um sem marca: cada grupo confere sozinho (D-010g-2). Só vale
na conferência; leech e dano exibido continuam sem o nível.
_Avoid_: reversão sem Bounty, fator 1.

**Dano real exato**:
O dano que um hit de fato causou, reconstruído pelo leech absoluto quando vida e mana
apontam para o mesmo valor. Os caps de vida e de mana são independentes, então dois canais
concordando quer dizer que nenhum foi cortado. Um canal sozinho só dá **piso**, com uma
exceção: ele também é exato quando a reserva daquele recurso provadamente não encheu, ou seja,
todo hit seguinte do mesmo golpe ainda ganhou aquele recurso e nenhuma perda dele (dano
recebido, magic shield) apareceu no meio. É a única medida de dano que atravessa o overkill e
o Combat Mastery (M-034b, M-035b, M-042c).
_Avoid_: dano pelo leech (que pode ser só piso), dano reconstruído.

**Autoria da XP**:
Qual golpe ou charm do dono do log matou o mob de uma linha de XP. O log não a escreve: ela só
existe quando a XP vem logo depois do golpe (ou do charm), sem nada no meio que quebre a
ligação: uso de poção, dano recebido ou um proc em mob de outro nome. Sem autoria, o golpe não
é overkill e o charm não matou.
_Avoid_: dono da XP, "XP do mob X" (o valor da XP comparado com o bestiary é só pista).

**Piso**:
O menor dano real que um hit em overkill pode ter causado. Duas fontes dão piso, porque as
duas só podem subestimar: o dano exibido, truncado pela vida que restava ao alvo, e o dano que
o leech observado implica, que só fica abaixo do real quando a reserva estava cheia. O piso
serve para **excluir**: um hit cujo piso já passa de um nível de dano não pertence a ele. Ele
nunca confirma nível nenhum.
_Avoid_: mínimo, dano mínimo.

**Estância**:
O elemento em que o sorcerer está (fire, death ou energy). É fato do personagem, lido por cast
no local chat. Com ela, a próxima magia de outro elemento sai convertida para o elemento da
estância (M-043).
_Avoid_: postura (que é do knight), stance.

**Sub-linha**:
Cada um dos dois níveis de dano de um mesmo beam de sorcerer: o **central**, o raio do meio, e
o **lateral**, os dois do lado, que batem uma fração do central. Um cast, dois níveis
legítimos, inclusive no mesmo mob. O central pode aparecer só em overkill; nesse caso o nível
dele só é conhecido pelo dano real exato do overkill (M-035b).
_Avoid_: tier, side (em texto para o usuário), raio.

**Stage da Beam Mastery**:
O nível da mastery de beam do personagem. Ele fixa ao mesmo tempo a fração do lateral e o
bônus por alvo. É setup, um só na sessão inteira: não muda de cast para cast.
_Avoid_: tier da mastery, nível do beam.

**Estado do hit**:
O conjunto de fatos que valem para um hit individual (e não para o componente inteiro
nem para a sessão) e que mudam o dano dele: Expose Weakness, prey, amplification,
Perfect Shot, crítico — e omega. Dois hits do mesmo mob no mesmo estado do hit têm
obrigatoriamente o mesmo dano; é isso que torna a comparação entre eles uma prova, e
não uma estimativa.

Estados do hit se dividem em **observados** e **inferidos**. Observado é o que o
server log escreve no sufixo da própria linha. Inferido é o que só se deduz do nível
do bloco a que o hit pertence — omega é o primeiro do tipo. A distinção importa
porque um estado inferido não pode ser assumido: ele depende de o perk correspondente
ter sido detectado na sessão, e fora disso simplesmente não existe.
_Avoid_: modificador do hit, flag do hit.

**Orquestração**:
A camada mais externa: decide sob quais hipóteses de perk rodar o bootstrap (ex.:
com e sem BM), compara a evidência entre elas, e escolhe o resultado final da
classificação da sessão.
_Avoid_: pipeline principal, entrypoint.
