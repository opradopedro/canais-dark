# Mundos e peças de cena (vale para o Kiro e para o Claude)

Biblioteca de cenários para REAPROVEITAR. Criar cenário é a parte que mais gasta crédito; usar um que já
existe é de graça. Antes de criar, procure aqui. Depois de criar, acrescente na tabela.

Há dois tipos:

| Tipo | Onde | Quem usa | Como o roteiro chama |
|---|---|---|---|
| **Mundo 3D** (Three.js) | `so-you-built-it/scripts/mundos/<nome>.js` | So You Built It | `"mundo": "<nome>"` e cada cena com `"p": {"etapa": "..."}` |
| **Peça de cena** (canvas 2D com profundidade) | `hora-muerta/scripts/engine.html`, `COMP.<nome>` | Signal Lost, Old Tales, Hora Muerta | cada cena com `"comp": "<nome>"` e `"p": {...}` |

## Como criar sem quebrar nada
1. `git pull origin producao`.
2. Mundo 3D: copie o mais parecido (`fossa.js` = terreno em corte; `borracha.js` = vários lugares com zoom;
   `vaso.js` = objeto cortado por plano). Guia completo: seção "Escrever um mundo novo" em `so-you-built-it/SKILL.md`.
   Helpers do motor: `quintal, arvore, tmat('terra'|'concreto'|'madeira'|'grama'|'asfalto'|'cobre'|...), mat, box, solid,
   cyl, grupo, uvMundo, reflexos, proj, pill, cameraPadrao`.
3. Peça de cena: ADICIONE um `COMP.<nome>` novo em `engine.html` (antes de `COMP.texto`). Nunca mude uma peça que já
   existe: outro canal usa. Escreva no comentário acima dela quais `p.` ela aceita.
4. Faça um roteiro de teste (ou use o real) e peça a prévia no GitHub (não pesa o PC, não gasta narração):
   escreva o caminho do roteiro em `.github/previa.txt`, faça commit e `git push origin producao`. Os JPGs aparecem
   em https://github.com/opradopedro/canais-dark/releases/tag/previas (`<CODIGO>_previa_<segundo>.jpg`).
   No PC também dá: `python motor-en/previa.py <roteiro> <pasta>`.
5. OLHE os JPGs. Conserte o que estiver feio, vazio ou confuso.
6. Acrescente a linha na tabela abaixo, rode `python motor-en/validar_roteiros.py`, commit e push.

## Mundos 3D (So You Built It)
| Mundo | O que mostra | Etapas principais | Serve para |
|---|---|---|---|
| `fossa` | terreno em corte com quintal e sobrado, camadas de solo, lençol freático | buraco, caixa, filtro | fossa, poço, cisterna, porão, fundação (qualquer coisa enterrada) |
| `borracha` | vários lugares na mesma cena com corte e zoom | — | modelo para Curiosidades de objeto pequeno |
| `detector` | cozinha com detector no teto, fogao e fumaca + camara de ionizacao em raio X (americio, particulas alfa, ions + e -, placas, circuito, medidor de corrente), apito | teto, fonte, alfa, ions, corrente, fumaca, cai, apita, final | detector de fumaca, radiacao, sensores, corrente eletrica |
| `fechadura` | cilindro de fechadura em corte, pinos | — | fechadura, cadeado |
| `geladeira` | geladeira em corte, ciclo do gás | — | geladeira, freezer, bomba de calor |
| `microondas` | micro-ondas em corte, ondas | — | micro-ondas, forno |
| `tela` | pixels e camadas da tela do celular | — | telas, LED, toque |
| `arcondicionado` | split interno e externo, ciclo | — | ar-condicionado, desumidificador |
| `ponte` | rio em corte com pilar | — | ponte, pilar, ensecadeira |
| `panela` | panela de pressao cortada ao meio no fogao: agua, comida, bolhas, vapor que escapa, tampa que trava, anel de borracha, moleculas de vapor presas, termometro 100->121 C, barras de tempo, peso da valvula que pula | aberta, escapa, tampa, anel, pressao, termo, comida, valvula, final | panela de pressao, ponto de ebulicao, vapor, cozinha |
| `sabao` | sabao por dentro: prato com gordura, agua que escorre, molecula com cabeca e cauda, micelas prendendo a gordura, enxague, oleo usado + soda virando sabao e glicerina, barras curando | prato, repele, molecula, cabeca, mergulha, micela, enxague, oleo, saponifica, cura, final | sabao, detergente, gordura, quimica, limpeza |
| `iglu` | campo de neve com nevasca: monte de neve que o vento leva, blocos de neve em espiral (destaque no bloco novo), cupula com bloco-chave, CORTE ao meio com porta no nivel do chao, tunel mais baixo que o piso, banco elevado, pessoa, lamparina, particulas de ar quente (laranja) e frio (azul) | etapas: monte, sopra, blocos, espiral, domo, porta, tunel, banco, isola, quente, final | iglu, neve, isolamento, ar quente sobe / frio desce (YB037) |
| `caneta` | mesa com caderno e caneta esferografica que escreve (traco cresce), furinho do corpo com ar entrando e tinta baixando, caneta-tinteiro com borrao; ponta ampliada e cortada: encaixe de latao, esfera de aco que rola no papel deixando trilha, tinta no canal | etapas: escreve, ponta, encaixe, tinta, rola, grossa, furo, biro, final | caneta, ponta, esfera, tinta, objetos pequenos ampliados (YB038) |
| `piscina` | piscina em corte com lençol | — | piscina, lago, tanque |
| `bunker` | vala reaterrada com objeto trocável, raios gama na camada 2D | — | abrigo, porão, coisa enterrada |
| `eletrico` | carro na rua com raio-x, bateria, inversor, motor em corte | — | carro elétrico, motor, bateria |
| `guindaste` | canteiro, prédio que cresce, poste com talha, guindaste de torre | — | guindaste, talha, obra |
| `vaso` | vaso sanitário cortado por plano, sifão com água, caixa com boia | — | descarga, sifão, encanamento |
| `navio` | mar aberto com ondas, porta-contêineres, corte do casco, lastro | — | navio, estabilidade, contêiner, flutuação |
| `controle` | sala com TV e sofá + controle remoto em raio X (domos de borracha, pastilha de carbono, chip, LED infravermelho), feixe de luz, onda do código | sala, camera, botao, aperta, chip, led, pulsos, sensor, final | controle remoto, sensores, qualquer aparelho com botão e luz |
| `poco` | quintal com terreno em corte: buraco, desmorona, aneis de concreto, sarilho e balde, bomba manual com cano transparente, lencol que desce (linha 25 ft), bomba eletrica submersa + caixa d'agua, cascalho, tela, laje e chuva | buraco, desmorona, revestimento, balde, manual, seca, eletrica, filtro, final | poco, agua subterranea, bombas, solo em camadas |
| `porao` | casa em corte com porao (moveis), agua do solo que empurra paredes e sobe pelo piso, manta, dreno frances no cascalho, poco de coleta com bomba de boia, cano de saida, valvula de retencao | cava, vaza, manta, sobe, dreno, poco, bomba, valvula, final | porao, impermeabilizacao, drenagem, bombas |
| `terreno` | quintal com solo em corte (grama, terra, argila mole cinza, areia, rocha) e PECAS LIGADAS POR PARAMETRO em cada cena (sem etapas fixas): casa/predio/torre de Pisa que afunda, inclina, racha e treme; sapata, estacas (concreto ou madeira), radier, baldrame, manta, subsolo-caixa, apoios de borracha; lencol, poco com bomba, argila que encolhe; monumento com degraus; encosta, corte, deslizamento, muro de arrimo, dreno+barbacas, gabiao; estrada (lama, cascalho, base, asfalto, abaulado, valetas, buraco, cano de esgoto, caverna, cratera); ferrovia (trilho, dormente, lastro); calcada com junta e raiz; poste de cerca (podre, concreto, cascalho); chuva, setas, rotulos | lista completa de `p` no comentario do topo de `terreno.js` (foco, casa, afunda, inclina, estacas, encosta, estrada, trilho, poste...) | fundacao, solo, terremoto, muro, estrada, ferrovia, calcada, cerca, cidade que afunda, Pisa, Veneza (YB022-YB035) |
| `riacho` | agua correndo, solo em corte, PECAS POR PARAMETRO (sem etapas fixas, igual ao terreno). VALE (x=0): riacho em V com pontes (tronco, tabuas que apodrecem/cedem/enchente leva, telhado de ponte coberta, pilar, arco de pedra com aduelas+cimbre+pedra-chave+setas de forca, trelica de aco, junta de dilatacao com dedos/calor/empena) e estrada em aterro com bueiro (cano, caixa, galhos entupindo, agua por cima, aterro levado, enrocamento, carro que boia). PERFIL (x=43): barragem de terra (nucleo, enrocamento, vertedouro, transborda, rompe, vazamento, dreno, cidade inundada), dique com terra baixa, cortina de aco, sand boil e bomba, lago de jardim (manta, argila, algas, bomba+filtro, plantas, carpas) | lista de `p` no comentario do topo de `riacho.js` (ponte, aterro, bueiro, perfil, agua, chuva, lama, rotulo, marcas...) | ponte, bueiro, enchente, carro na agua, barragem, dique/Holanda, lago, arco romano, junta de dilatacao (YB048-YB056) |
| `campo` | SITIO com solo em corte (sem o sobrado do quintal): casinha de madeira (parede da frente abre e mostra o comodo), celeiro vermelho, silo, moinho e morros ao fundo; PECAS POR PARAMETRO: fogo no chao/fogao de ferro, chamine curta/alta, fumaca no comodo e no topo, vento e fumaca que desce, tiragem, creosoto, fogo na chamine, telhado em brasa, colar isolante, chapeu com tela, faiscas; calha, descida, tambor com mosquitos, cisterna enterrada (nivel, agua suja, tampa, bomba manual, extravasor, desvio das primeiras aguas, tela); privada de madeira que muda de lugar, fossa seca (fundo, enchendo, cinza/serragem), respiro, cheiro, moscas, poco com lencol e contaminacao; seca, chuva | lista completa de `p` no comentario do topo de `campo.js` (foco, interior, fogo, chamine, cisterna, nivel, privada, fossa_seca, poco, lencol...) | cisterna de chuva, privada/fossa, chamine de fogao a lenha, poco, seca (YB070-YB072); 17/11 pecas novas: caixa d'agua elevada (caixa, caixa_h, cano_poco, cano_casa, torneira, pressao, boia, escora), bomba de alavanca, cata-vento sobre o poco com haste e pistao (moinho_poco, gira, dobra, haste, sobe), biodigestor (bio, bio_nivel, bolhas, gas, gasometro, gas_cano, chama_azul, esterco, biofert) (YB073-YB076) |
| `litoral` | COSTA em corte (terra à esquerda, praia, fundo do mar e rocha), mar com ondas animadas até o horizonte, cidade de praia e morros ao fundo; PEÇAS POR PARÂMETRO: maré, ondas, tsunami que atravessa e inunda, setas de força, respingo, chuva, vento; casa de praia que tomba, erosão (praia desce e a borda recua), engorda de praia, espigões; paredão reto/curvo com altura ajustável, buraco no pé (scour), paredão que tomba, enrocamento, tetrápodes; quebra-mar de pedra (mar calmo atrás) que perde o topo, barcos atracados que batem; píer de madeira/concreto sobre estacas (altura, estacas podres, ponta arrancada); farol (fogo/lâmpada/lente de Fresnel, facho girando); ilha artificial que sobe do fundo, cede na argila, muro de pedra, topo areia/cidade/aeroporto, navio draga | lista completa de `p` no comentário do topo de `litoral.js` (foco, mare, onda, tsunami, erosao, areia, muro, escava, quebramar, tetrapodes, pier, farol, ilha...) | casa na praia/erosão, píer, porto e tetrápodes, ilha artificial (Kansai), muro contra tsunami (Fudai), farol (YB109-YB114, rotina 11/12) |
| `montanha` | MONTANHA em corte (vale verde à esquerda, encosta de 48%, topo nevado; por dentro, rocha), montanhas nevadas e pinheiros ao fundo; PEÇAS POR PARÂMETRO: neve (quanto da encosta), nevasca, chuva; estrada numa plataforma cortada na rocha com carro, galeria contra avalanche; avalanche (para na estrada ou passa por cima da galeria), cercas de neve, explosão controlada; queda de pedras, tela de aço, barreira de cabos, chumbadores; trilho subindo a encosta, trem que patina, cremalheira com engrenagem; túnel no corte (furos, explosão, desabamento, arco de aço, chumbadores radiais, concreto projetado, manta e dreno, água pingando, ventiladores, luz azul, faróis) | lista completa de `p` no comentário do topo de `montanha.js` | estrada contra avalanche, estrada sob paredão (queda de pedras), trem de cremalheira (Pilatus), túnel de montanha (Lærdal) (YB115-YB118, rotina 18/12) |
| `cidade` | AVENIDA de cidade grande em corte (a rua corre para longe, entre prédios altos dos dois lados, postes e carros); o corte mostra asfalto, base, terra, argila e rocha; PECAS POR PARAMETRO: rua chata ou abaulada com guias, chuva, alagamento com carros boiando, engarrafamento, sujeira e moscas; boca de lobo, galeria pequena/grande (enche), poço de visita com tampa que voa; G-Cans de Tóquio (túnel gigante na rocha, poço vertical, salão com pilares, bombas, setas de escoamento); esgoto oval de tijolo, canaleta aberta, ligações dos prédios, transborda; adutora e anel com pressão, vazamento, buraco, registros; METRÔ em vala a céu aberto (vala que aprofunda, paredes de terra que desabam, paredes-diafragma, escoras, lençol e infiltração, laje que vira túnel com a rua de volta, trilho e trem) | lista completa de `p` no comentário do topo de `cidade.js` (foco geral/rua/sub/cano/esgoto/metro/fundo/tunel/tanque/poco) | galeria pluvial (YB077), metrô cut and cover (YB079), G-Cans (YB080), esgoto (YB081); dá para Curiosidades: tampa de bueiro redonda, por que abrem a mesma rua, vapor de Nova York (20/11, Claude) |
| `cola` | bancada com dois blocos de madeira, frasco de cola branca que passa a linha, grampo em C que aperta (cola espremida), tubinho de super cola com gota e umidade do ar correndo para ela + junta AMPLIADA em corte: picos e vales da superficie, cola que escorre nos vales (clipping), moleculas amarelas puxando as duas superficies (adesao), agua azul saindo (secagem, cola fica ambar), cadeias coloridas emaranhadas (coesao), peca de cima descendo (camada fina) | junta, aspera, escorre, gruda, seca, corrente, aperta, fina, super, final | cola, adesivo, super cola, superficie aspera, adesao/coesao, secagem (YB065) |
| `tunel` | rio em corte com cidade, túnel cortado no eixo, escudo, tuneladora | — | túnel, metrô, escavação |

## Peças FLAT (estilo novo de Hora Muerta e Old Tales, 01/11) — guia: `ESTILO-VISUAL.md`
Só com `"visual": "flat"` no roteiro. Nome `f_<nome>` (exceto o exemplo `retrato`). Kit: `TF()` (paleta do canal), `fonte`, `fundoFlat`, `caixa`, `papel`,
`pessoa`, `corpoFlat` (pessoa de corpo inteiro, anda e carrega lanterna), `velaFlat`, `cempa`, `camFlat` (câmera com `foco`/`escala`); o motor desenha `hud` e `cartao` a partir do `p` de qualquer cena.

| Peça | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `retrato` | close de um personagem flat com rosto (respira, pisca); fundo do canal: HM violeta com janela de lua e vela, CL verde com janela em arco e fogo | `pessoa:{chapeu, cabeloTipo, barba, bigode, oculos, pele, roupa, detalhe, expressao, olhar}`, `zoomRosto`, `janela`, `fundo`, `luz` | apresentar personagem, reação, regras/plano (com `cartao`) |
| `f_panteon` | cemitério de povoado à noite: lua, igreja ao fundo, cruzes e lápides com cempasúchil, caminho de pétalas, tumba sem nome com vela, portão de ferro | `vela` 0..1, `tumba` 0..1 (abre), `reja` 0..1, `nota` (papel no portão), `marta` {x, y, s, lanterna, saia, cabeloTipo...} (pessoa de corpo inteiro), `foco`/`escala` (câmera) | cemitério, velório, Día de Muertos, lendas de túmulo |
| `f_pueblo` | rua de povoado latino: casas coloridas, papel picado balançando, igreja com sino, poste, cachorro; a casa da direita é "a casa da personagem" | `janelas` 0..1, `casa` 'apagada'/'acesa'/'vulto', `porta` 0..1, `amanhecer` 0..1, `chamado` "texto", `cachorro`, `poste` 'pisca', `sino`, `marta` {x: [de, ate], anda: 1, ...}, `foco`/`escala` | qualquer história de povoado, rua à noite, volta pra casa |
| `f_onibus` | (HM e SV) dentro de um ônibus à noite, visto do fundo: corredor, bancos, janelas com postes passando, motorista e retrovisor | `passageiros` N, `vulto` 0..1 (alguém sentado num banco vazio), `porta` 0..1, `parado`, `afunda` 0..1 (ônibus inclina), `espelho` (olhos no retrovisor), `luzes` 'piscam', `foco`/`escala` | ônibus, metrô, trem, viagem à noite |
| `f_posto` | (SV, serve ao HM) posto de gasolina sozinho na estrada à noite: toldo com luz, 2 bombas, loja com balconista, placa alta, pinheiros, carro que chega | `carro` 0..1 (entra pela direita), `farol` false, `luz` 'piscam', `vulto` 0..1 (na beira do mato), `chuva`, `placa` "texto", `balconista` false, `foco`/`escala` | posto, loja de conveniência, estrada, plantão noturno |
| `f_aldeia` | (Old Tales) vila inglesa de 1300 de lado: céu pela hora, faixas de plantação, igreja de pedra, casas de palha com fumaça, poço, galinhas | `ceu` aurora/dia/tarde/noite, `luzes` 0..1, `poste` (ale-stake), `sino`, `galinhas`, `pessoas` [{x, anda, capuz, touca, saia, ...}], `foco`/`escala` | qualquer história de vila medieval |
| `f_casa` | (Old Tales) interior camponês: fogo no chão, fumaça subindo pelo telhado, cama de palha, caldeirão, barris, cabra | `fogo` 0..1, `caldeirao`, `barris` N, `cabra`, `noite`, `pessoa` {x, ...}, `foco`/`escala` | casa medieval, cozinha, noite em família |

## Peças de cena (engine.html)
| Peça | O que mostra | Clima | Canais |
|---|---|---|---|
| `reloj` | relógio digital vermelho no escuro | terror | SV, HM |
| `puerta` | porta de casa abrindo, luz por baixo, mão | terror | HM |
| `pasillo` | corredor em perspectiva com vulto ao fundo | terror | SV, HM |
| `ventana` | janela à noite | terror | HM |
| `vela` | vela com retrato | terror | HM |
| `ojos` | olhos no escuro | terror | SV, HM |
| `telefono` | celular com mensagem na tela | terror | SV, HM |
| `tela`, `tres_espejos`, `bano`, `camino`, `rio`, `autobus`, `manglar`, `pies` | cenas do Hora Muerta | terror | HM |
| `elevator` | cabine de elevador 3D, portas de metal, fresta de luz, sombra, dedos | terror | SV |
| `olho`, `quarto` | olho enorme; quarto em perspectiva com cama, lanterna, tábuas | terror gótico | (arquivo do Old Tales) |
| `vila` | vila medieval: céu por hora (aurora/dia/tarde), casas de palha, igreja com sino, castelo, colheita, fogueira | calmo | CL |
| `casa` | casa de camponês por dentro: fogo central, cama de palha, mesa, raio de sol | calmo | CL |
| `mercado` | rua de feira medieval: casas de enxaimel, toldos, placas, gente, porcos, portão | calmo | CL |
| `texto` | cartela de texto (no tema calmo vira pergaminho dourado) | os dois | todos |

### Peça nova do engine.html (Hora Muerta)
- `siguanaba`: mulher de costas lavando roupa numa pedra do rio, guacal dourado; p.dist [a,b], p.vira [a,b] (0 costas, 1 cara de cavalo); o evento `susto` faz ela virar de vez. Usada em HM013-014.
- `metro`: corredor do vagao de metro parado no tunel, bancos, barras, janelas; porta de vidro no fundo mostra o vagao da frente. p.luz [a,b], p.parpadeo, p.frente [a,b], p.gente (0 = vazio), p.cara, p.tunel (luzes passando). Eventos: apaga, aparece (rosto no vidro), mano (marca de mao). Usada em SV005-008.
- `salao` (Old Tales, calmo): salao do castelo com lareira, tapecarias, janelas em arco, juncos. p.hora aurora|dia|noite, p.mesa (trenchers), p.gente 0..1, p.camas (palha, meninos, cachorro), p.armadura (cavaleiro sendo vestido), p.espada + p.toque [a,b] (cerimonia de cavaleiro). Usada em CL004-006.
- `forja` (Old Tales, calmo): ferreiro, fornalha, bigorna, cocho. p.faiscas, p.vapor (ferradura na agua), p.malha (cota de malha + barril de areia). Usada em CL004-006.
- `oso` (Hora Muerta): quintal à noite com cerca e bicicleta, urso polar DE PÉ com olhos vermelhos. p.dist [a,b] (1 longe, 0 colado), p.foto (moldura de foto de celular com data p.fecha), p.bici. Eventos acerca, susto. Usada em HM015-016.
- `mina` (Signal Lost): galeria de mina em perspectiva com quadros de madeira, trilho, água escura que sobe, luz do capacete. p.agua [a,b], p.lampada, p.parpadeo, p.fundo [a,b] (luz debaixo da água no fundo), p.pisca, p.cima (luz de resgate de cima), p.burbujas. Evento luz. Usada em SV009-011.

## Peças dos pacotes do Kiro (`hora-muerta/scripts/pecas/`, ver KIRO-PROMPT.md)
Cada pacote acrescenta as suas linhas na própria seção (assim os agentes não se atrapalham).

### Pacote 01 (01-kit-efeitos)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `fxChuva(t,f,vento)` | riscos de chuva inclinados + respingos | `f` 0..1, `vento` | qualquer cena de chuva |
| `fxNeve(t,f)` | flocos redondos caindo com balanço | `f` 0..1 | inverno, neve |
| `fxNevoa(t,f,y)` | faixas translúcidas deslizando na altura `y` | `f` 0..1, `y` 0..1 | névoa de floresta/mar |
| `fxFumaca(cx,cy,t,f)` | coluna de bolinhas subindo | `f` 0..1 | chaminé, incenso, fogueira |
| `fxFogo(cx,cy,s,t)` | fogueira/tocha flat, 3 camadas + brilho | `s` tamanho | fogueira, tocha, lareira |
| `fxFagulhas(cx,cy,t,f)` | faíscas subindo | `f` 0..1 | forja, fogueira |
| `fxFolhas(t,f,cor)` | folhas de outono girando ao cair | `f`, `cor` | outono, campo |
| `fxPetalas(t,f,cor)` | pétalas caindo (pêssego, cempasúchil) | `f`, `cor` | flor, magia, Dia de Muertos |
| `fxVagalumes(t,f)` | pontinhos verdes que piscam e flutuam | `f` 0..1 | selva, noite |
| `fxPoeira(t,f,y)` | poeira do chão (estrada, batalha) | `f`, `y` | falange, estrada |
| `fxRelampago(t,quando)` | clarão + raio em zigue-zague | `quando` t(s) do flash | tempestade |
| `fxOndas(y,t,c1,c2)` | mar/rio flat em 3 camadas | `y` linha d'água, `c1/c2` | mar, rio, lago |
| `fxRaiosLuz(cx,cy,t,f)` | feixes de luz divinos | `f` 0..1 | igreja, céu divino, Buda |
| `fxBrilhoMagico(cx,cy,t,f)` | estrelinhas girando | `f` 0..1 | magia, imortalidade |
| `fxPuff(cx,cy,t,t0)` | nuvem de fumaça que estoura | `t0` instante | transformação, sumiço |
| `fxFlechas(t,t0,f)` | saraivada de flechas no céu | `t0`, `f` | Termópilas, cerco |
| `ceuFlat(tipo,t)` | céu inteiro com sol/lua e nuvens | `tipo`: aurora/dia/tarde/por/noite/tempestade/eclipse/boreal/dez_sois/estrelas | fundo de qualquer cena ao ar livre |
| `luaFlat(cx,cy,r,fase,t)` | lua com fase e halo | `fase` 0..1 | noite |
| `estrelasFlat(t,n)` | estrelas piscando (posições fixas) | `n` quantidade | céu noturno |
| `COMP.f_ceu` | só o céu (passagem de tempo, abertura) | `tipo`, `lua`, `chuva`, `neve`, `nevoa`, `relampago` | plano de céu, transição de tempo |

### Pacote 02 (02-kit-figuras)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `figura(cx,base,s,o,t)` | pessoa de corpo inteiro no traço flat | `o.figurino`, `o.pose` (parado/anda/corre/aponta/ajoelha/luta/reza/carrega/senta), `o.olhar` -1/1, `o.arma`, `o.escudo`, `o.expressao`, `o.pele/cabelo/roupa` | qualquer personagem de época numa cena |
| figurinos | campones, camponesa, monge, freira, cavaleiro, escudeiro, senhor, dama, ferreiro, mercador, hoplita, menino_esparta, legionario, viking, samurai, ashigaru, hanfu, hanfu_f, monge_budista, imperador_china, soldado_china, egipcio, farao, pastor, peregrino, vaqueiro, abuela, padre, policial, enfermeira, motorista, guarda_florestal, mochileiro | `o.figurino` = nome | roupa certa para cada época/canal |
| armas | lanca, espada, arco, bastao, foice, tocha, lanterna | `o.arma` | mão da figura |
| escudos | esparta (Λ), romano, viking, redondo | `o.escudo` | braço de trás |
| `multidao(x0,x1,base,s,n,o,t)` | grupo/fila/falange de figuras | `o.formacao` fila/falange/grupo, `o.figurino` | exército, feira, procissão |
| `cavalo` `boi` `burro` `porco` `ovelha` `cabra` `cachorro` `gato` `lobo` `cervo` `urso` `macaco` | animais de 4 patas / corpo | `(cx,base,s,o,t)`; `o.anda`, `o.olhar` -1/1, `o.cor` | cenas com bichos |
| `corvo` `coruja` `garca` | aves | idem | céu, floresta, lago |
| `peixe` `carpa_koi` `cobra` | aquáticos/serpente | `(cx,cy,s,o,t)` | água, mito |
| `COMP.f_figura` | vitrine: 1 figura OU 1 animal no fundo do canal | `p.figurino` **ou** `p.animal`, `p.arma`, `p.escudo`, `p.pose`, `p.x`, `p.s` | plano simples de um personagem |

### Pacote 03 (03-kit-objetos)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `obj_<nome>(cx,cy,s,o,t)` | desenha um objeto centrado em cx,cy | `o.cor`, `o.texto` (celular), `o.tamanho` (bastao), `o.anda` (veículos) | compor objetos dentro de cenas |
| luz | vela, lamparina, tocha, lanterna_papel, lampiao, lanterna_eletrica, fogueira | — | iluminação de cena |
| escrita | pergaminho, livro, carta, selo, rolo_chines, mapa, bilhete, foto, jornal | — | documento em close ou cena |
| comida/casa | pao, jarra, caldeirao, cesto, saco_grao, queijo, pessego, tigela_arroz, bule_cha, cabaca, ovo, moedas, chave, sino, tambor, ampulheta | — | mesa, cozinha, mercado |
| armas | espada, lanca, escudo_esparta, arco, elmo_corintio, bastao_ouro, katana, trabuco, estandarte | `bastao_ouro` cresce com `o.tamanho` | guerra, mito |
| fé/mistério | cruz, rosario, veladora, cempasuchil, caveira_acucar, incensario, amuleto, estatua_buda, leque, espelho | — | altar, templo, Dia de Muertos |
| moderno | celular, radio_com, chave_carro, mapa_papel, bussola | `celular` mostra `o.texto` na tela | terror, Signal Lost |
| veículos | carroca, carruagem, barco_remo, junco, drakkar, trirreme, galera, carro_velho, caminhonete, bicicleta, moto, ambulancia, viatura | `o.anda` gira a roda | estrada, mar |
| `COMP.f_objeto` | um objeto grande em close, fundo liso + luz, etiqueta opcional | `p.obj`, `p.rotulo`, `p.gira`, `p.brilho`, `p.s`, `p.cor`, `p.texto` | mostrar um objeto importante |

### Pacote 04 (04-kit-grafismos)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `COMP.f_mapa` | mapa de pergaminho com terra/rios/montanhas, rota tracejada, pinos | `p.regiao`, `p.rota` [[x,y]], `p.pontos` [{x,y,nome}] | mostrar onde fica / rota de viagem |
| `COMP.f_linha_tempo` | faixa de anos com marcos e marcador que anda | `p.de`, `p.ate`, `p.rotulo`, `p.marcos` [{ano,texto}] | datar eventos |
| `COMP.f_titulo_epoca` | cartela de abertura com moldura por paleta | `p.titulo`, `p.sub` | abrir um vídeo |
| `COMP.f_duelo` | tela dividida na diagonal, 2 figuras + símbolo | `p.esq`, `p.dir` (figura), `p.meio` ("VS") | confronto, comparação |
| `COMP.f_ficha` | ficha: busto + linhas com ícone entrando uma a uma | `p.pessoa`, `p.titulo`, `p.linhas` [{icone,texto}] (idade/peso/fome/frio/dinheiro/espada/hora/perigo) | apresentar personagem |
| `COMP.f_contagem` | número grande que conta de/até | `p.de`, `p.ate`, `p.rotulo` | "300 Spartans", "72 forms" |
| `COMP.f_comparar` | duas colunas then/now ou rule/reality | `p.esq` {titulo,itens}, `p.dir` {…} | contraste |
| `COMP.f_regras` | lista grande em papel com visto | `p.titulo`, `p.itens`, `p.marcados` | regras, tarefas do dia |
| `COMP.f_porta_tempo` | transição: o mundo dobra e revela luz | — | virar de época/cena |

### Pacote 05 (05-china-wukong)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `wukong(cx,base,s,o,t)` | Sun Wukong: macaco dourado, rosto coração, faixa e bastão | `o.pose` parado/pula/luta/senta_nuvem/ri/preso, `o.faixa`, `o.bastao`, `o.expressao`, `o.olhar` | protagonista da série |
| `zhuBajie` `shaWujing` `tangSanzang` `reiDragao` `imperadorJade` `soldadoCeleste` `budaGigante` | companheiros e figuras da jornada | `(cx,base,s,o,t)` | cenas da jornada |
| `dragaoChines(cx,cy,s,o,t)` | dragão longo serpenteando + pérola | `o.voa` | China, mito |
| `nuvemSalto(cx,cy,s,t)` | a nuvem voadora do Wukong | — | voo |
| `COMP.f_montanha_flores` | Montanha das Flores e Frutas, pedra mágica, macacos, cachoeira | `p.pedra`, `p.racha` 0..1, `p.macacos` N, `p.petalas` | abertura da série |
| `COMP.f_cachoeira` | Caverna da Cortina d'Água, trono, cortina na frente | `p.atravessa`, `p.trono` | o rei macaco |
| `COMP.f_palacio_dragao` | palácio do Rei Dragão no fundo do mar, pilar de ferro | `p.pilar` 0..1, `p.dragao` | o bastão mágico |
| `COMP.f_ceu_jade` | Céu de Jade, palácios dourados, portão, caos | `p.caos` 0..1, `p.portao` | rebelião no céu |
| `COMP.f_pomar_pessegos` | pomar dos pêssegos da imortalidade, guardas | `p.come`, `p.guardas` | roubo dos pêssegos |
| `COMP.f_palma_buda` | mão gigante de Buda, 5 dedos como pilares | `p.voa`, `p.fecha` 0..1 | aprisionamento |
| `COMP.f_montanha_preso` | montanha dos 5 elementos, Wukong preso, estações | `p.estacao`, `p.anos` N | 500 anos preso |
| `COMP.f_caminho_oeste` | estrada para o oeste, os 4 peregrinos, parallax | `p.terreno` montanha/deserto/floresta/rio | a jornada |
| `COMP.f_montanha_flamejante` | montanha em chamas, calor ondulando | `p.apaga` 0..1 | episódio do leque |

### Pacote 06 (06-china-historica)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `COMP.f_china_rua` | rua de Chang'an: muros, portões, lanternas, telhados curvos, mercadores | `p.noite`, `p.tambor` | cidade imperial, Rota da Seda |
| `COMP.f_palacio_china` | pátio imperial: escadaria, colunas vermelhas, telhado amarelo, leões | `p.trono`, `p.audiencia` | corte, imperador |
| `COMP.f_muralha_china` | Grande Muralha serpenteando, torres de sinal com fumaça | `p.sinal` N torres, `p.estacao` | fronteira, aviso de guerra |
| `COMP.f_templo_china` | pagode de 3 níveis na montanha, névoa, sino, monge | `p.sino`, `p.neve` | templo, retiro |
| `COMP.f_arrozal` | terraços de arroz espelhados, búfalo, camponês | `p.chuva` | campo, trabalho |
| `COMP.f_bambuzal` | floresta de bambu balançando, luz entrando | `p.vento`, `p.luta` (duelo) | floresta, luta |
| `COMP.f_lago_china` | Lago Oeste: pagode, ponte de arco, salgueiros, lua | `p.cobra` (cobra branca), `p.chuva` | lenda da Serpente Branca |
| `COMP.f_rio_china` | rio largo, junco à vela, montanhas karst, pescador | — | viagem de rio |
| `COMP.f_casa_china` | interior: biombo de papel, janela redonda, mesa de chá | — | casa antiga |

### Pacote 07 (07-grecia-esparta)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `COMP.f_esparta` | vila de Esparta SEM muralha, monte Taigeto, templos, oliveiras, rio | `p.ceu`, `p.treino` | abertura espartana |
| `COMP.f_agoge` | pátio de treino: meninos (corrida/luta/frio/fome) + instrutor | `p.atividade` corrida/luta/frio/fome | criação dos guerreiros |
| `COMP.f_syssitia` | refeitório; `caldo` = close da tigela de caldo negro | `p.caldo` | comida espartana |
| `COMP.f_falange` | hoplitas de lado, escudos Λ sobrepostos, lanças, flautista | `p.avanca` 0..1 | formação de batalha |
| `COMP.f_termopilas` | desfiladeiro: montanha, mar, muro, exército persa, flechas | `p.flechas` t(s), `p.atras` (traição) | a batalha |
| `COMP.f_templo_grego` | templo com colunas, frontão, estátua, oráculo com fumaça | `p.oraculo` | Delfos, religião |
| `COMP.f_agora` | praça de Atenas: estoa, filósofo, ânforas | — | democracia, filosofia |
| `COMP.f_mar_egeu` | mar azul, trirreme, ilhas, golfinhos | `p.tempestade` | viagem marítima |

### Pacote 08 (08-medieval)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `COMP.f_moinho` | moinho d'água com roda girando, sacos de grão | `p.moleiro` | vida da vila |
| `COMP.f_mercado` | feira: barracas listradas, placas, porco, pelourinho, pedágio | `p.pelourinho`, `p.pedagio` | dia de feira |
| `COMP.f_castelo` | castelo de fora: muralha, torres, bandeiras, ponte levadiça, fosso | `p.ponte` 0..1, `p.bandeiras` | o castelo |
| `COMP.f_salao` | salão: lareira enorme, tapeçarias, mesa, senhor e servos | `p.senhor` | corte do senhor |
| `COMP.f_campo` | colheita: trigo balançando, foice, carroça | `p.estacao` | trabalho no campo |
| `COMP.f_mosteiro` | scriptorium: monges copiando à luz de janela alta, livro | `p.livro` | mosteiro |
| `COMP.f_forja` | forja: fornalha, bigorna com faíscas, têmpera na água | — | ferreiro |
| `COMP.f_igreja` | igreja por dentro: vitral com raios, velas, padre | `p.missa` | igreja de 1300 |
| `COMP.f_estrada_antiga` | estrada de terra, peregrinos, cruz de pedra, hospedaria | `p.chuva` | viagem, peregrinação |
| `COMP.f_taverna` | taverna: barris, fogo, mesas, gente rindo, cantor | — | taverna |
| `COMP.f_cerco` | muralha sob cerco: trabuco, escadas, arqueiros | `p.tiro` 0..1 | guerra de cerco |
| `COMP.f_porto` | porto: coca (navio 1 mastro), guindaste de roda, gaivotas | — | porto medieval |
| `COMP.f_floresta_medieval` | floresta do senhor: veado, caçador | `p.neve` | caça, floresta |
| `COMP.f_torneio` | justa: 2 cavaleiros galopando, arquibancada com bandeiras | `p.choque` 0..1 | torneio |

### Pacote 09 (09-hm-casa)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `COMP.f_cocina` | cozinha de avó: fogão a lenha, panela, altar de parede, porta do quintal | `p.porta` 0..1, `p.abuela`, `p.olla` | casa da avó |
| `COMP.f_cuarto` | quarto: cama, janela com lua, espelho (reflexo atrasado), porta com sombra | `p.espejo`, `p.sombra` | o quarto |
| `COMP.f_altar` | altar de Dia de Muertos: papel picado, fotos, cempasúchil, velas, caveira | `p.foto`, `p.vela_apaga` 0..1 | Dia de Muertos |
| `COMP.f_telefono` | close de telefone de disco (tremendo) ou celular | `p.tipo` disco/celular, `p.quien`, `p.texto` | a ligação |
| `COMP.f_bano` | banheiro: azulejos, espelho embaçado com letra no vapor, torneira pingando | `p.escrito` | mensagem no vapor |
| `COMP.f_azotea` | laje à noite: tanque, varal, antenas, vulto em outra laje | `p.vulto` | terror na laje |
| `COMP.f_vecindad` | pátio de cortiço: portas numeradas, uma acesa, escada de ferro | `p.puerta` | vizinhança |
| `COMP.f_sala` | sala: sofá, TV de tubo com chuvisco, cortina, porta | `p.tele`, `p.toca` | sala de casa |

### Pacote 10 (10-hm-lugares)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `COMP.f_rio` | beira de rio à noite, lua refletida, mulher de costas (Llorona), névoa | `p.vira` 0..1 | lenda da Llorona |
| `COMP.f_carretera` | estrada de terra, veículo, postes, morros, olhos no mato | `p.veiculo` autobus/camioneta/bicicleta/a_pie, `p.ojos` | estrada de noite |
| `COMP.f_hacienda` | fazenda abandonada: arcos, portão de ferro, fonte seca, janela acesa | — | hacienda |
| `COMP.f_iglesia` | igreja por dentro: vitral, santos de manto, velas, confessionário | `p.confesion` | igreja do povoado |
| `COMP.f_escuela` | sala de aula vazia: carteiras, quadro com giz escrevendo sozinho | `p.escrito` 0..1 | escola assombrada |
| `COMP.f_milpa` | milharal à noite, espantalho que mexe, lua, trilha | `p.mueve` 0..1 | a milpa |
| `COMP.f_selva` | mata fechada: cipós, rio, patasola (vulto de uma perna só) | `p.patasola` | a selva |
| `COMP.f_puente` | ponte de pedra em arco sobre barranco, névoa, figura no meio | `p.figura` | o puente |
| `COMP.f_pozo` | poço de pedra com teto e balde, mão saindo | `p.mano` 0..1 | o poço |
| `COMP.f_feria` | parque abandonado: roda-gigante parada, carrossel girando sozinho | `p.gira` 0..1 | feira abandonada |
| `COMP.f_cerro` | morro com cruz no topo, procissão de velas subindo | — | o cerro da cruz |
| `COMP.f_estacion` | estação de trem vazia (SEM trem), telheiro, relógio, trilhos | — | estação vazia |
| `COMP.f_panaderia` | padaria de madrugada: forno aceso, pães, padeiro sozinho | — | padaria |

### Pacote 11 (11-hm-criaturas)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `llorona` | vestido branco, cabelo longo cobrindo o rosto, olhos | `o.dist/vira/olhos` | La Llorona |
| `charro_negro` | figura a cavalo, chapéu largo, olhos de brasa | `o.dist` | El Charro Negro |
| `cadejo` | cão preto de olhos vermelhos | `o.dist` | El Cadejo |
| `lechuza_bruja` | coruja com rosto de bruja, olhos amarelos | `o.dist` | La Lechuza |
| `duende` | pequeno, chapéu pontudo vermelho | `o.dist` | El Duende |
| `nahual` | meio homem meio coiote, focinho, olhos de brasa | `o.dist` | El Nahual |
| `sombreron` | silhueta com chapéu enorme | `o.dist` | El Sombrerón |
| `p11_siguanaba` | vestido branco, cabelo longo, rosto vazio ao virar (chave `siguanaba`) | `o.dist/vira/olhos` | La Siguanaba |
| `tunda` | mulher com uma perna de pilão (molinillo) | `o.dist/olhos` | La Tunda |
| `patasola` | silhueta de uma perna só, olhos vermelhos | `o.dist` | La Patasola |
| `mano_peluda` | mão peluda saindo do chão (debaixo da cama) | `o.dist` 0..1 (subida) | La mano peluda |
| `nina_muneca` | boneca de vestido, franja, olhos vazios ao virar | `o.dist/vira` | niña muñeca |
| `monja` | hábito e véu, rosto vazio, cruz no peito | `o.dist/olhos` | monja sin rostro |
| `COMP.f_aparicion` | fundo simples + criatura que se aproxima | `p.quien`, `p.lugar` (peça de fundo), `p.dist` [a,b] | aparição em cena |

### Pacote 12 (12-sv-lugares)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `COMP.f_floresta` | trilha no mato à noite, feixe de lanterna, árvores altas, torre de guarda, olhos | `p.torre`, `p.ojos` | floresta Signal Lost |
| `COMP.f_corredor` | corredor de hospital/prédio, fluorescente piscando, EXIT, maca, vulto no fim | `p.pisca`, `p.vulto` 0..1 | corredor |
| `COMP.f_elevador` | elevador, display de andar que muda sozinho, porta abrindo | `p.andar` 0..1, `p.abre` 0..1 | elevador |
| `COMP.f_motel` | motel: neon que falha, portas numeradas, máquina de gelo, carro | — | motel de estrada |
| `COMP.f_garagem` | estacionamento: pilares A1/B2..., luz piscando, carro com alarme | `p.alarme` | garagem subterrânea |
| `COMP.f_mercado_noite` | supermercado 24h vazio, corredores, freezer, carrinho sozinho | — | loja 24h |
| `COMP.f_cabana` | cabana na neve: janela acesa, chaminé, pegadas chegando à porta | `p.pegadas` | cabana |
| `COMP.f_farol` | farol na costa: feixe girando, ondas, barco ao longe | `p.barco` | farol |
| `COMP.f_estrada_nevoa` | estrada reta com névoa, faróis, placa MILE, figura no acostamento | — | estrada na névoa |
| `COMP.f_lago_gelado` | lago congelado, rachaduras, algo sob o gelo | `p.racha` 0..1 | lago gelado |
| `p12_hud` | HUD de sinal do celular no canto (marca do canal) | `barras` 0..4 | assinatura SV |

### Pacote 13 (13-sv-lugares2)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `COMP.f_bunker` | porta blindada redonda, painel de rádio com onda, beliche, contador de dias | `p.dias` 0..1 | bunker |
| `COMP.f_shopping` | shopping morto: escada rolante parada, fonte seca, vitrine com manequim | `p.vira` 0..1 | shopping abandonado |
| `COMP.f_radio` | estação de rádio: painel, onda de voz, microfone, antena na janela | `p.voz` 0..1 | estação de rádio |
| `COMP.f_aviao` | cabine de avião à noite: assentos, janela com asa, luz SEATBELT | — | voo noturno |
| `COMP.f_navio` | convés na tempestade: mar revolto, contêineres, mastro com luz | — | navio |
| `COMP.f_deserto` | estrada no deserto, posto ao longe, cacto, luz estranha no céu | `p.luz` | estrada no deserto |
| `COMP.f_estacao_polar` | base polar: módulos, antena, aurora, pegadas/cães, porta batendo | — | base de pesquisa |
| `COMP.f_escritorio` | escritório vazio: baias, monitores ligados, impressora sozinha | — | escritório à noite |
| `COMP.f_suburbio` | rua de subúrbio: casas iguais acesas, uma diferente/apagada, poste | `p.casa` 0..1 | subúrbio |
| `COMP.f_ilha` | praia à noite: fogueira, mar, destroços, vulto na água | `p.vulto` | ilha pequena |

### Pacote 14 (14-roma)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `PALS.cl_roma` | paleta romana (vermelho imperial, ouro, mármore) | — | Old Tales Roma (`"paleta":"roma"`) |
| `COMP.f_roma_rua` | rua romana: ínsulas, lojas, fontanário, carroça | `p.carroca` | rua de Roma |
| `COMP.f_coliseu` | arena com arquibancada, público, dois gladiadores | — | Coliseu |
| `COMP.f_acampamento_romano` | paliçada, tendas vermelhas em grade, legionário | — | acampamento |
| `COMP.f_termas` | arco e colunas de mármore, piscina, mosaico, vapor | — | termas |
| `COMP.f_forum` | templo com colunas, tribuna (rostra), orador | — | fórum |
| `COMP.f_estrada_romana` | via de pedra em perspectiva, marco de milha, legião | — | via romana |
| `COMP.f_domus` | casa rica: afresco, átrio, compluvio, implúvio, mosaico | — | domus |
| `p14_coluna` | coluna romana (helper) | `cx, baseY, h, w` | reuso interno |

### Pacote 15 (15-nordico)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `PALS.cl_nordico` | paleta fria (fiorde azul-cinza, gelo, prata/sangue) | — | Old Tales nórdico (`"paleta":"nordico"`) |
| `COMP.f_fiorde` | montanhas com neve, água, drakkar chegando | — | fiorde |
| `COMP.f_salao_viking` | casa longa: teto em A, escudos, fogo central, banquete; `p.deus` opcional | `p.deus` thor/odin/loki | salão viking |
| `COMP.f_aldeia_viking` | casas de turfa, ovelhas, neve, aurora | — | aldeia |
| `COMP.f_ataque` | praia com drakkars, mosteiro em chamas (Lindisfarne 793) | — | ataque viking |
| `COMP.f_yggdrasil` | árvore do mundo, 9 mundos em orbes, raízes | — | mito Yggdrasil |
| `COMP.f_bifrost` | ponte arco-íris até o portão de Asgard | — | Bifrost |
| `COMP.f_mar_norte` | tempestade, ondas, drakkar, serpente Jörmungandr | `p.serpente` | mar do norte |
| `thor` / `odin` / `loki` | deuses (Mjolnir+raio / tapa-olho+lança+corvos / chifres) | `o` (thor: `o.raio`) | personagens míticos |
| `p15_drakkar` | barco viking com vela e escudos (helper) | `cx, cy, s, t` | reuso interno |

### Pacote 16 (16-egito)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `PALS.cl_egito` | paleta egípcia (areia, ouro, azul-nilo, turquesa) | — | Old Tales Egito (`"paleta":"egito"`) |
| `COMP.f_nilo` | rio com papiro, feluca, crocodilo, cheia | `p.cheia` 0..1 | o Nilo |
| `COMP.f_piramide` | obra: pirâmide em degraus, rampa, trenó, água no chão (fato), operários | — | construção da pirâmide |
| `COMP.f_vila_operarios` | Deir el-Medina: casas de tijolo, pão e cerveja (salário) | — | vila de operários |
| `COMP.f_tumba` | corredor com hieróglifos, sarcófago dourado, tochas | — | tumba |
| `COMP.f_templo_egito` | colunas papiriformes, estátua; `p.deus` opcional | `p.deus` anubis/osiris/ra | templo |
| `COMP.f_julgamento` | pesagem do coração: balança, pena, Anúbis, Ammit | `p.pesa` 0..1 | mito do julgamento |
| `anubis` / `osiris` / `ra` | deuses (chacal / múmia+Atef / barca solar) | `o` | personagens míticos |
| `p16_hieros` | faixa de hieróglifos (helper) | `px, py, w, h` | reuso interno |

### Pacote 17 (17-japao)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `PALS.cl_japao` | paleta (vermelho torii, sumi-e branco/preto, rosa sakura, verde) | — | Old Tales Japão (`"paleta":"japao"`) |
| `COMP.f_castelo_japao` | castelo de telhados em camadas, topo dourado, cerejeiras | — | castelo |
| `COMP.f_vila_japao` | montanha nevada, arrozal, casas de madeira, ponte vermelha | — | vila |
| `COMP.f_torii` | portão vermelho na água com reflexo (Itsukushima) | — | torii |
| `COMP.f_dojo` | shoji em grade, tatame, samurai treinando; `p.pers` opcional | `p.pers` momotaro/oni/kitsune/tanuki | dojo |
| `COMP.f_mar_japao` | onda grande estilizada própria (não Hokusai), barco de pesca | — | mar |
| `COMP.f_palacio_dragao_mar` | palácio submerso, bolhas, tartaruga (Urashima Taro) | — | palácio do dragão |
| `momotaro` / `oni` / `kitsune` / `tanuki` | personagens (oni sem gore) | `o` (oni: `o.cor`) | personagens |
| `p17_sakura` / `p17_telhado` | cerejeira e telhado curvo (helpers) | — | reuso interno |

### Pacote 18 (18-mitos-gregos)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `COMP.f_olimpo` | palácio nas nuvens, colunas, trono, Zeus com raio; `p.pers` opcional | `p.pers` zeus/hades/medusa | Olimpo |
| `COMP.f_labirinto` | corredores vistos de cima, fio de Ariadne, Minotauro | `p.fio` 0..1, `p.minotauro` | labirinto |
| `COMP.f_mar_ciclope` | ilha, caverna, ovelhas, ciclope, barco fugindo | — | ciclope (Odisseia) |
| `COMP.f_sereias` | rochedo, sereias-pássaro, Ulisses amarrado ao mastro | — | as sereias |
| `COMP.f_submundo` | rio Estige, Caronte na barca, Cérbero de 3 cabeças, almas | — | submundo |
| `COMP.f_icaro` | sol forte, asas de cera derretendo, mar, penas caindo | `p.derrete` 0..1 | Ícaro |
| `COMP.f_troia` | muralha com ameias, portão, cavalo de madeira | `p.cavalo` | Troia |
| `zeus` / `hades` / `medusa` / `minotauro` / `ciclope` | personagens míticos | `o` (zeus: `o.raio`) | personagens |
| `p18_coluna` | coluna dórica (helper) | `cx, baseY, h, w` | reuso interno |

### Pacote 19 (19-china-mitos2)
| Peça/função | O que mostra | Parâmetros | Serve para |
|---|---|---|---|
| `COMP.f_dez_sois` | 10 sóis-pássaro, terra rachando, Houyi com arco | `p.flechas` 0..1 | mito dos 10 sóis |
| `COMP.f_palacio_lua` | palácio na lua, Chang'e, coelho de jade, osmanthus; `p.pers` opcional | `p.pers` houyi/change/... | palácio da lua |
| `COMP.f_nuwa` | céu rachado, Nüwa serpente-mulher, pedras de 5 cores, gente de barro | `p.conserta` 0..1 | mito de Nüwa |
| `COMP.f_pangu` | ovo cósmico, Pangu separando céu e terra | — | mito de Pangu |
| `COMP.f_ponte_pegas` | Via Láctea, ponte de pegas, Vaqueiro e Tecelã | `p.encontro` | Qixi |
| `COMP.f_nezha` | Nezha nas rodas de fogo, faixa, mar revolto, dragão | — | Nezha |
| `COMP.f_mulan` | Mulan no espelho (casa) ou montada no exército (norte) | `p.cena` casa/exercito | Mulan |
| `houyi` / `change` / `nuwa` / `nezha` / `mulan` / `coelhoJade` | personagens míticos | `o` | personagens |
| `p19_solAve` | sol-pássaro (corvo de 3 pernas) helper | `cx, cy, r, vivo` | reuso interno |

