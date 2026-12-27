/* ===== Receitas: preparo detalhado, medidas caseiras, temperos e bases =====
 Nos textos, {ovo} vira a quantidade da pessoa ("3 ovos"), {frango!} o peso cru, {frango#} só o número e {~cuscuz*1.2} a água em ml.
 b: bases que já devem estar prontas · nc: entra já pronto · cz: entra cru · tp: temperos (não contam calorias)
 p: [título, texto, minutos] · dc: dica · tr: trocas [texto, o que contém] · gd: como guardar · pq: por que é nutritiva */

/* medida caseira: gramas, singular, plural, gênero, partes (2 = meia, 4 = quartos), 1 se vale para o cru ou 2 se só vale depois de pronto, complemento */
const MC = {
 arroz:[60,'colher de servir','colheres de servir','f'], feijao:[80,'concha','conchas','f'], preto:[80,'concha','conchas','f'], lentilha:[80,'concha','conchas','f',2,2], grao:[160,'xícara','xícaras','f',4],
 macarrao:[95,'xícara','xícaras','f',4,1,' de massa curta'], aveia:[9.5,'colher de sopa cheia','colheres de sopa cheias','f',1], cuscuz:[120,'xícara','xícaras','f',4,1], tapioca:[18,'colher de sopa cheia','colheres de sopa cheias','f',1],
 frango:[120,'filé médio','filés médios','m'], patinho:[20,'colher de sopa cheia','colheres de sopa cheias','f',1,2], tilapia:[100,'filé médio','filés médios','m'], atum:[120,'lata escorrida','latas escorridas','f'],
 tofu:[250,'xícara','xícaras','f',4,0,' em cubos'], pts:[90,'xícara','xícaras','f',4], queijo:[30,'fatia média','fatias médias','f'], iogurte:[245,'xícara','xícaras','f',4], bsoja:[240,'xícara','xícaras','f',4],
 mamao:[145,'xícara','xícaras','f',4,0,' em cubos'], abacate:[40,'colher de sopa cheia','colheres de sopa cheias','f',1], batata:[150,'xícara','xícaras','f',4,0,' em cubos'], mandioca:[37,'colher de sopa cheia','colheres de sopa cheias','f',1,0,', picada'],
 abobora:[130,'xícara','xícaras','f',4,0,' em cubos'], brocolis:[75,'xícara','xícaras','f',2,0,' de buquês'], tomate:[100,'tomate médio','tomates médios','m'], folhas:[25,'punhado','punhados','m',1], cenoura:[100,'cenoura média','cenouras médias','f'],
 couve:[20,'folha grande','folhas grandes','f',1], azeite:[4.5,'colher de chá','colheres de chá','f'], pasta:[18,'colher de sopa','colheres de sopa','f'], castanha:[1.6,'castanha','castanhas','f',1], linhaca:[10,'colher de sopa','colheres de sopa','f']
};
/* como cada alimento aparece: [nome cozido na frase, nome cru na lista, nome cru na frase] */
const FR = {
 arroz:['arroz integral cozido'], feijao:['feijão cozido'], preto:['feijão preto cozido'], lentilha:['lentilha cozida','Lentilha crua','lentilha crua'], grao:['grão-de-bico cozido'],
 macarrao:['macarrão integral cozido','Macarrão integral seco','macarrão integral seco'], aveia:['aveia em flocos'], cuscuz:['cuscuz pronto','Flocão de milho','flocão de milho'], tapioca:['goma de tapioca'],
 frango:['frango desfiado','Peito de frango cru','peito de frango cru'], patinho:['patinho','Patinho moído cru','patinho moído cru'], tilapia:['tilápia','Filé de tilápia cru','filé de tilápia'], atum:['atum escorrido'], tofu:['tofu firme'],
 pts:['proteína de soja seca'], queijo:['queijo minas'], iogurte:['iogurte natural'], bsoja:['bebida de soja'], mamao:['mamão'], abacate:['abacate'], batata:['batata-doce cozida','Batata-doce crua','batata-doce'], mandioca:['mandioca cozida'],
 abobora:['abóbora cozida','Abóbora crua','abóbora'], brocolis:['brócolis cozido','Brócolis cru','brócolis'], tomate:['tomate'], folhas:['folhas'], cenoura:['cenoura'], couve:['couve','Couve crua','couve'], azeite:['azeite'], pasta:['pasta de amendoim'],
 castanha:['castanha de caju'], linhaca:['linhaça triturada']
};
/* o que olhar na compra */
const NT = {iogurte:'Só leite e fermento na lista de ingredientes',pao:'Farinha integral como primeiro ingrediente',pasta:'Só amendoim na lista de ingredientes',bsoja:'Se puder, com cálcio',pts:'Em grãos finos, para hidratar',tapioca:'Goma já hidratada, pronta para uso',linhaca:'Serve a farinha de linhaça',macarrao:'Parafuso, penne ou espaguete',cuscuz:'Próprio para cuscuz'};
/* temperos: [nome, unidade de compra] */
const TP = {alho:['Alho'],cebola:['Cebola'],limao:['Limão'],gengibre:['Gengibre'],cheiro:['Cheiro-verde'],sal:['Sal'],pimenta:['Pimenta-do-reino'],oregano:['Orégano'],paprica:['Páprica'],cominho:['Cominho'],curry:['Curry em pó'],curcuma:['Cúrcuma'],louro:['Louro'],canela:['Canela em pó'],azcouve:['Azeite']};
function tempero(k,q){ const fr=x=>({.25:'1/4 de',.5:'meia'}[x]||x);
  if(k==='alho') return q===.5?'meio dente de alho':q>1?`${q} dentes de alho`:'1 dente de alho, picado'; if(k==='cebola') return `${fr(q)} cebola, picada`; if(k==='limao') return q===.25?'suco de 1/4 de limão':q===.5?'suco de meio limão':'suco de 1 limão';
  if(k==='sal') return q===2?'1/4 de colher de chá de sal':'1 pitada de sal'; if(k==='louro') return '1 folha de louro'; if(k==='azcouve') return '1 colher de chá de azeite para a couve, já contada';
  return q?`${q===1?'1':fr(q)} colher de chá de ${TP[k][0].toLowerCase()}`:`${TP[k][0].toLowerCase()} a gosto`; }

const TAP=['Misture a massa','Misture {tapioca} com {linhaca} e desmanche os grumos com os dedos ou em uma peneira.'],
 TAP2=['Firme a tapioca','Aqueça a frigideira por 1 minuto em fogo médio-baixo. Espalhe a mistura em camada fina e aperte de leve com as costas de uma colher. Em 2 minutos ela vira um disco e solta do fundo.',2],
 FLO=['Hidrate o flocão','Misture {cuscuz!} com metade do sal e {~cuscuz*1.2} de água. Mexa até virar uma farofa úmida, sem água no fundo, e espere 10 minutos.',10],
 VAP=['Cozinhe no vapor','Ponha dois dedos de água na cuscuzeira, coloque a massa no cesto, sem apertar, e tampe. Depois que ferver, conte 8 minutos. Está pronto quando fica fofo e cheira a milho cozido.',8],
 SECA=['Seque o tofu','Aperte {tofu} entre folhas de papel-toalha por 1 minuto. Amasse com um garfo, em pedaços irregulares.',1],
 CUBO=['Prepare o tofu','Aperte {tofu} entre folhas de papel-toalha por 1 minuto e corte em cubos de 2 cm.',1],
 CEB=['Refogue a cebola','Aqueça {azeite} em fogo médio e mexa a cebola por 2 minutos, até ficar transparente.',2],
 DTOFU=['Doure','Junte o tofu, a cúrcuma, o sal e a pimenta. Deixe 2 minutos sem mexer, para dourar, e mexa por mais 2.',4],
 COUVE=['Refogue a couve','Tire o talo de {couve!}, enrole as folhas e corte em tiras finas. Em uma frigideira, aqueça o azeite da couve com o resto do alho e mexa por 2 minutos, só até murchar.',2],
 FRANGO=['Tempere o frango','Corte {frango!} em filés de 1 dedo de espessura. Esfregue o alho, o limão, o sal e a páprica e espere 10 minutos.',10],
 BROC=['Cozinhe o brócolis','Ferva dois dedos de água, junte {brocolis!} em buquês, tampe e conte 4 minutos. Escorra quando o talo ceder ao garfo e a cor ainda estiver viva.',4],
 GRELHA=['Grelhe','Separe {azeite}. Aqueça metade em fogo médio-alto e doure os filés por 4 a 5 minutos de cada lado, virando uma vez só. Estão prontos quando o meio está branco e o suco sai transparente.',10],
 CARNE=['Doure a carne','Aqueça {azeite} em fogo alto. Espalhe {patinho!} e deixe 3 minutos sem mexer, para dourar. Depois solte com a colher por mais 3, até não ter parte rosada.',6],
 AGUA=['Ponha a água para ferver','Use 1 litro de água com uma pitada do sal.'],
 MASSA=['Cozinhe a massa','Cozinhe {macarrao!} pelo tempo da embalagem, em geral 8 a 10 minutos. Prove antes: deve estar firme, sem miolo branco. Guarde meia concha da água e escorra.',9],
 SOJA=['Hidrate a soja','Cubra {pts} com água quente e o limão. Espere 10 minutos, escorra e esprema bem, para tirar o gosto forte.',10],
 OVOS=['Cozinhe os ovos','Coloque {ovo} com cuidado na água já fervendo e conte 10 minutos.',10],
 DOCE=['Cozinhe a batata-doce','Descasque {batata!} e corte em cubos de 2 cm. Cubra com água, espere ferver e conte 12 minutos, até o garfo entrar fácil. Escorra.',12];

const RC = {
 c1:{ut:'1 frigideira antiaderente e 1 tigela',tp:{sal:1,pimenta:0,cheiro:0},p:[
  ['Separe a fruta','Corte o mamão, tire as sementes com uma colher e pique {mamao}.'],
  ['Bata os ovos','Quebre {ovo} em uma tigela, junte o sal e a pimenta e bata com um garfo por 20 segundos, só até misturar gema e clara.'],
  ['Aqueça a frigideira','Leve {azeite} ao fogo baixo por 1 minuto. O azeite deve correr fácil, sem soltar fumaça.',1],
  ['Mexa sem pressa','Despeje os ovos e empurre das bordas para o centro com uma espátula. Desligue quando estiverem firmes e ainda úmidos, sem parte líquida.',3],
  ['Toste e monte','Toste {pao} na torradeira ou na própria frigideira, 1 minuto de cada lado. Cubra com os ovos e sirva com o mamão.',2]],
  dc:'Fogo alto resseca o ovo e faz soltar água. Se começar a grudar, tire do fogo por alguns segundos e continue mexendo.',tr:[['Sem mamão: 1 laranja ou 1 fatia de melão.'],['Sem pão: cuscuz pronto, com o dobro do peso do pão.']],
  gd:'Faça na hora. O mamão picado dura 2 dias na geladeira, em pote fechado.',pq:'Os ovos têm proteína completa, o pão integral entra com fibra e o mamão é uma das frutas com mais vitamina C.'},
 c2:{ut:'1 tigela ou pote com tampa',tp:{canela:0},p:[
  ['Hidrate a aveia','Misture {iogurte} com {aveia} e espere 5 minutos, até a aveia amolecer.',5],
  ['Junte a pasta','Adicione {pasta} e mexa até incorporar. Se ela estiver dura, misture antes com uma colher do iogurte.'],
  ['Finalize','Corte {banana} em rodelas por cima e polvilhe canela.']],
  dc:'Para ganhar tempo de manhã, monte na véspera, sem a banana, tampe e deixe na geladeira.',tr:[['Sem banana: 1 maçã picada, com casca.'],['Para mais fibra, junte 1 colher de sopa de linhaça triturada.']],
  gd:'Dura 2 dias na geladeira, sem a banana.',pq:'A fibra da aveia e a proteína do iogurte seguram a fome por mais tempo. O iogurte ainda traz cálcio.'},
 c3:{ut:'1 frigideira antiaderente pequena e 2 tigelas',tp:{sal:1,oregano:0},p:[
  ['Prepare o recheio','Corte {tomate} em cubos pequenos e {queijo} em fatias finas. Bata {ovo} com o sal e o orégano.'],
  ['Cozinhe os ovos','Na frigideira antiaderente, em fogo baixo, mexa os ovos até ficarem firmes. Passe para um prato e limpe a frigideira com papel.',2],TAP,TAP2,
  ['Recheie e dobre','Vire o disco, espalhe os ovos, o queijo e o tomate em uma metade, dobre e deixe mais 1 minuto, para o queijo amolecer.',1]],
  dc:'Goma que não gruda está seca. Respingue um pouco de água, misture com os dedos e tente de novo.',tr:[['Sem linhaça: a mesma medida de chia.'],['Sem queijo minas: ricota ou muçarela.',['leite']]],
  gd:'Coma na hora, porque a tapioca endurece ao esfriar.',pq:'A goma sozinha quase não tem fibra nem proteína. Os ovos, o queijo e a linhaça resolvem isso, e a linhaça ainda tem ômega-3.'},
 c4:{ut:'Cuscuzeira, ou panela com peneira de metal, e 1 frigideira',tp:{sal:2},p:[FLO,VAP,
  ['Faça os ovos','Enquanto isso, bata {ovo} com o resto do sal e mexa em fogo baixo, em frigideira antiaderente, até ficarem firmes.',3],
  ['Monte','Solte o cuscuz com um garfo, cubra com os ovos e sirva com {mamao} picado.']],
  dc:'Sem cuscuzeira, use uma peneira de metal sobre a panela, sem encostar na água. No micro-ondas, leve o flocão hidratado em tigela coberta por 2 a 3 minutos.',tr:[['Sem mamão: 1 laranja ou 1 fatia de melão.']],
  gd:'O cuscuz pronto dura 3 dias na geladeira. Esquente no vapor ou com algumas gotas de água.',pq:'O cuscuz dá energia, os ovos dão proteína e a fruta traz vitamina C e fibra.'},
 c5:{b:['desfiado'],nc:['frango'],ut:'1 frigideira antiaderente pequena e 2 tigelas',tp:{limao:.25,sal:1},p:[
  ['Tempere o frango','Misture {frango} com {tomate} em cubos, {azeite}, o limão e o sal.'],TAP,TAP2,
  ['Recheie e dobre','Vire o disco, espalhe o frango e {folhas} em uma metade, dobre e sirva.',1]],
  dc:'O recheio vai frio ou morno. Se quiser quente, passe o frango na frigideira por 1 minuto antes de fazer a massa.',tr:[['Sem linhaça: a mesma medida de chia.'],['Sem frango pronto: atum em água, escorrido.',['peixe']]],
  gd:'Coma na hora. O recheio dura 3 dias na geladeira.',pq:'O frango é proteína magra. A linhaça e a salada dão a fibra que falta na goma.'},
 c6:{ut:'1 panela pequena',tp:{canela:0},p:[
  ['Misture a frio','Fora do fogo, misture {bsoja} com {aveia}. Assim o mingau não empelota.'],
  ['Cozinhe','Leve ao fogo médio-baixo e mexa por 5 minutos, até engrossar e soltar bolhas lentas.',5],
  ['Adoce com a banana','Separe {banana}. Amasse metade, misture ao mingau e corte o resto em rodelas.'],
  ['Finalize','Passe para a tigela e cubra com as rodelas, {pasta} e a canela.']],
  dc:'O mingau engrossa ao esfriar. Se passar do ponto, junte um pouco de bebida de soja e mexa.',tr:[['Sem bebida de soja: leite comum.',['leite']],['Sem pasta de amendoim: 1 colher de sopa de linhaça triturada.']],
  gd:'Dura 2 dias na geladeira, sem a banana. Esquente com um pouco de água.',pq:'A banana adoça sem açúcar. Aveia, soja e amendoim somam fibra, proteína e gordura insaturada.'},
 c7:{ut:'1 frigideira antiaderente',tp:{cebola:.25,curcuma:.5,sal:1,pimenta:0},p:[SECA,CEB,DTOFU,
  ['Junte o tomate','Adicione {tomate} em cubos, misture por 1 minuto e desligue.',1],
  ['Monte','Toste {pao} e cubra com o tofu.',2]],
  dc:'Tofu molhado cozinha em vez de dourar. Secar bem é o que muda a textura.',tr:[['Sem cúrcuma: páprica ou só cheiro-verde.'],['Sem pão integral: cuscuz pronto, com o dobro do peso do pão.']],
  gd:'O tofu refogado dura 3 dias na geladeira.',pq:'O tofu tem proteína completa e pouca gordura saturada. O pão integral e o tomate completam com fibra.'},
 c8:{b:['grao'],ut:'Cuscuzeira, ou panela com peneira de metal, e 1 tigela',tp:{limao:.5,sal:2,cheiro:0},p:[FLO,VAP,
  ['Amasse o grão-de-bico','Esquente {grao} com 2 colheres de sopa de água por 2 minutos. Amasse com um garfo, com metade do limão e o resto do sal.',2],
  ['Prepare o abacate','Misture {abacate} e {tomate} em cubos com o resto do limão, que evita que o abacate escureça.'],
  ['Monte','Solte o cuscuz com um garfo e cubra com o grão-de-bico, o abacate e o cheiro-verde.']],
  dc:'O grão-de-bico de lata serve. Escorra e lave em água corrente, para tirar parte do sal.',tr:[['Sem grão-de-bico: lentilha ou feijão-fradinho, já cozidos.'],['Sem abacate: um fio de azeite.']],
  gd:'O grão-de-bico amassado dura 3 dias na geladeira. O abacate, só no dia.',pq:'Milho com grão-de-bico forma proteína completa, e o prato é um dos cafés da manhã com mais fibra do cardápio.'},
 c9:{ut:'1 frigideira antiaderente com tampa e 1 tigela',tp:{limao:.25,sal:1,oregano:0},p:[
  ['Bata os ovos','Bata {ovo} com o sal e o orégano por 20 segundos. Corte {queijo} em cubos pequenos.'],
  ['Firme a base','Aqueça a frigideira por 1 minuto em fogo médio-baixo. Despeje os ovos, gire para cobrir o fundo e espere 2 minutos, até as bordas soltarem.',3],
  ['Recheie e dobre','Espalhe o queijo em uma metade, dobre e deixe mais 2 minutos, até não haver ovo líquido por dentro.',2],
  ['Monte','Sirva com {abacate} em fatias e {tomate} picado, temperados com o limão.']],
  dc:'Com 3 ovos ou mais, tampe a frigideira. O calor de cima firma o meio sem queimar o fundo.',tr:[['Sem queijo minas: ricota ou muçarela.',['leite']]],
  gd:'Faça na hora. O abacate que sobrar dura 1 dia, coberto com limão e filme plástico.',pq:'Ovos e queijo seguram a fome, e o abacate soma fibra e gordura insaturada.'},
 c10:{ut:'1 tigela',tp:{canela:0},p:[
  ['Misture','Em uma tigela, misture {iogurte} com {linhaca} e espere 2 minutos.',2],
  ['Pique','Pique {castanha} e corte {mamao} em cubos.'],
  ['Finalize','Cubra com o mamão, as castanhas e a canela só na hora de comer, para as castanhas continuarem crocantes.']],
  dc:'Use a linhaça triturada. Inteira, ela passa pelo intestino quase sem ser aproveitada.',tr:[['Sem mamão: morangos ou 1 fatia de melão.'],['Sem castanha de caju: amendoim torrado, sem sal.',['nozes']]],
  gd:'Dura 1 dia na geladeira, com as castanhas separadas.',pq:'O iogurte traz proteína e cálcio. Linhaça e castanhas somam fibra e gordura insaturada.'},
 c11:{ut:'1 frigideira antiaderente',tp:{cebola:.25,curcuma:.5,limao:.25,sal:1,pimenta:0},p:[SECA,CEB,DTOFU,
  ['Monte','Sirva com {abacate} em cubos e {tomate} picado, temperados com o limão.']],
  dc:'Tofu molhado cozinha em vez de dourar. Secar bem é o que muda a textura.',tr:[['Sem cúrcuma: páprica ou só cheiro-verde.']],
  gd:'O tofu refogado dura 3 dias na geladeira. Corte o abacate na hora.',pq:'O tofu tem proteína completa. O abacate soma fibra e gordura insaturada, que dão saciedade com pouco carboidrato.'},
 c12:{ut:'1 frigideira antiaderente com tampa',tp:{sal:1,pimenta:0,oregano:0},p:[
  ['Cozinhe os ovos na frigideira','Quebre {ovo} na frigideira antiaderente, em fogo médio-baixo. Junte 1 colher de sopa de água, tampe e espere 4 minutos, até a clara e a gema firmarem.',4],
  ['Toste o pão','Toste {pao} até ficar firme por fora.',2],
  ['Esfregue o tomate','Corte {tomate}. Esfregue a parte cortada no pão, até ele ficar úmido e rosado, e pique o que sobrar.'],
  ['Monte','Regue com {azeite} e cubra com o tomate picado, os ovos, o sal, a pimenta e o orégano.']],
  dc:'O vapor cozinha a parte de cima do ovo sem precisar virar nem usar óleo.',tr:[['Sem pão integral: cuscuz pronto, com o dobro do peso do pão.']],
  gd:'Faça na hora, para o pão não amolecer.',pq:'O azeite ajuda o corpo a aproveitar o licopeno do tomate. Pão integral e ovos entram com fibra e proteína.'},

 r1:{b:['arroz','feijao'],ut:'1 frigideira e 1 panela pequena com tampa',tp:{alho:1,limao:.5,sal:2,paprica:0},p:[FRANGO,BROC,GRELHA,
  ['Esquente o arroz e o feijão','Enquanto o frango descansa por 3 minutos, aqueça {arroz} e {feijao} até soltarem vapor.',3],
  ['Monte','Fatie o frango, sirva com o arroz e o feijão e regue o brócolis com o resto do azeite.']],
  dc:'Filé da mesma espessura cozinha por igual. Se uma parte estiver grossa, abra ao meio com a faca.',tr:[['Sem brócolis: couve-flor, vagem ou cenoura.'],['Sem peito de frango: sobrecoxa sem pele, com 2 minutos a mais de cada lado.',['carne']]],
  gd:'Boa para marmita. Dura 3 dias na geladeira.',pq:'Arroz com feijão forma proteína completa e traz boa parte da fibra do dia. A vitamina C do limão e do brócolis ajuda a absorver o ferro do feijão.'},
 r2:{b:['mandioca'],ut:'2 frigideiras',tp:{cebola:.25,alho:1,cominho:.25,sal:2,cheiro:0,azcouve:1},p:[CARNE,
  ['Faça o molho','Junte a cebola, metade do alho, o cominho e {tomate} em cubos. Abaixe o fogo, ponha 3 colheres de sopa de água e cozinhe por 5 minutos, até o tomate desmanchar. Acerte o sal.',5],COUVE,
  ['Monte','Esquente {mandioca} e sirva com a carne por cima, o cheiro-verde e a couve ao lado.',2]],
  dc:'Carne empilhada solta água e cozinha. Frigideira bem quente e carne espalhada fazem dourar.',tr:[['Sem mandioca: batata-doce ou arroz integral.'],['Sem patinho: outra carne magra moída, como coxão duro.',['carne']]],
  gd:'A carne dura 3 dias na geladeira e 30 no freezer. Faça a couve na hora.',pq:'A carne magra tem ferro de fácil absorção. A couve soma cálcio, fibra e vitamina C.'},
 r3:{b:['feijao'],ut:'Assadeira e 1 panela',tp:{alho:1,limao:.5,sal:2,oregano:0},p:[
  ['Ligue o forno','Aqueça o forno a 200 °C e siga com a batata-doce enquanto ele esquenta.'],DOCE,
  ['Tempere e asse o peixe','Separe {azeite}. Seque {tilapia!} com papel-toalha, tempere com o alho, o orégano, metade do limão e metade do sal e regue com metade do azeite. Asse por 12 a 15 minutos, até o peixe ficar branco e se soltar em lascas.',15],
  ['Faça a salada','Misture {tomate} em cubos e {folhas} com o resto do azeite, do limão e do sal.'],
  ['Monte','Esquente {feijao} e sirva com o peixe, a batata-doce e a salada.',2]],
  dc:'Sem forno, use frigideira antiaderente: 3 a 4 minutos de cada lado, em fogo médio-alto.',tr:[['Sem tilápia: merluza, pescada ou outro filé branco.',['peixe']],['Sem batata-doce: mandioca ou abóbora.']],
  gd:'O peixe dura 2 dias na geladeira. A batata-doce e o feijão, 3 dias.',pq:'Peixe magro para a proteína, com feijão e batata-doce, que têm fibra e ajudam a segurar a fome.'},
 r4:{ut:'1 panela e 1 frigideira funda com tampa',tp:{cebola:.25,alho:1,sal:2,oregano:0},p:[AGUA,CARNE,
  ['Faça o molho','Junte a cebola, o alho e {cenoura} ralada e mexa por 2 minutos. Adicione {tomate} picado, o resto do sal e meia xícara de água. Tampe e cozinhe em fogo baixo por 10 minutos, até virar molho.',12],MASSA,
  ['Junte tudo','Misture a massa ao molho por 1 minuto, em fogo baixo, com um pouco da água guardada. Finalize com o orégano.',1]],
  dc:'A água do cozimento tem amido e faz o molho grudar na massa.',tr:[['Tomate sem gosto? Use tomate pelado em lata, sem sal adicionado.'],['Sem massa integral: a comum serve, com menos fibra.']],
  gd:'O molho dura 3 dias na geladeira e 30 no freezer. Vale fazer em dobro.',pq:'Cenoura e tomate entram no molho e somam verdura sem trabalho extra. A massa integral tem cerca do dobro da fibra da comum.'},
 r5:{b:['arroz','grao'],ut:'1 frigideira funda com tampa',tp:{cebola:.25,alho:1,curry:1,limao:.25,sal:2},p:[CUBO,
  ['Doure','Aqueça {azeite} em fogo médio-alto e doure os cubos por 6 minutos, virando a cada 2. Reserve.',6],
  ['Faça a base','Na mesma frigideira, mexa a cebola e o alho por 2 minutos. Junte o curry por 30 segundos, até perfumar, e depois {tomate} picado.',4],
  ['Cozinhe','Adicione {grao}, o sal e meia xícara de água. Cubra com {brocolis!} em buquês, tampe e cozinhe por 6 minutos.',6],
  ['Finalize','Devolva o tofu, misture e pingue o limão. Sirva com {arroz} quente.']],
  dc:'Quer um caldo mais grosso? Amasse algumas colheres do grão-de-bico dentro da panela.',tr:[['Sem curry: cúrcuma com cominho e páprica.']],
  gd:'Dura 3 dias na geladeira e fica mais saboroso no dia seguinte.',pq:'Tofu e grão-de-bico somam proteína vegetal, com a fibra dos grãos e a vitamina C do brócolis.'},
 r6:{b:['lentilha','arroz'],ut:'2 panelas e 1 frigideira',tp:{cebola:.25,alho:1,cominho:.5,sal:2,azcouve:1},p:[
  ['Cozinhe os ovos','Coloque {ovo} com cuidado na água já fervendo e conte 10 minutos. Passe para água fria e descasque.',10],
  ['Tempere a lentilha','Aqueça {azeite} em fogo médio e mexa a cebola e metade do alho por 2 minutos. Junte {lentilha}, o cominho, o sal e meia xícara de água e cozinhe por 5 minutos.',7],COUVE,
  ['Monte','Esquente {arroz} e sirva com a lentilha, a couve e os ovos cortados ao meio.',2]],
  dc:'A lentilha não precisa ficar de molho. Crua, ela cozinha em 20 a 25 minutos.',tr:[['Sem lentilha: qualquer feijão já cozido.'],['Sem couve: espinafre ou acelga, refogados do mesmo jeito.']],
  gd:'A lentilha dura 3 dias na geladeira e 30 no freezer. Os ovos cozidos, 5 dias, com casca.',pq:'Lentilha com arroz forma proteína completa, e os ovos reforçam. A vitamina C da couve ajuda a absorver o ferro da lentilha.'},
 r7:{ut:'1 panela, 1 frigideira funda com tampa e 1 tigela',tp:{cebola:.25,alho:1,limao:.25,paprica:1,sal:2,oregano:0},p:[SOJA,
  ['Doure a soja','Aqueça {azeite} em fogo médio-alto e mexa a cebola e o alho por 1 minuto. Junte a soja, a páprica e metade do sal e mexa por 4 minutos, até dourar.',5],
  ['Faça o molho','Adicione {cenoura} ralada, {tomate} picado e meia xícara de água. Tampe e cozinhe em fogo baixo por 10 minutos, até virar molho.',10],
  ['Cozinhe a massa','Enquanto isso, cozinhe {macarrao!} em 1 litro de água fervente com o resto do sal, pelo tempo da embalagem, em geral 8 a 10 minutos. Escorra.',9],
  ['Junte tudo','Misture a massa ao molho por 1 minuto, em fogo baixo, e finalize com o orégano.',1]],
  dc:'Espremer bem a soja e deixar dourar antes do molho é o que dá sabor.',tr:[['Tomate sem gosto? Use tomate pelado em lata, sem sal adicionado.'],['Sem soja: a mesma receita com lentilha já cozida.']],
  gd:'O molho dura 3 dias na geladeira e 30 no freezer. Vale fazer em dobro.',pq:'A soja tem proteína completa e muito ferro. O tomate traz a vitamina C que ajuda a absorver esse ferro.'},
 r8:{b:['grao'],ut:'1 tigela grande',tp:{cebola:.25,limao:.5,sal:1,cheiro:0},p:[
  ['Suavize a cebola','Corte a cebola em fatias finas e deixe em água gelada por 5 minutos. Ela perde o ardor.',5],
  ['Faça o molho','Em uma tigela grande, misture {azeite}, o limão, o sal e o cheiro-verde.'],
  ['Misture','Junte {grao}, {atum}, {cenoura} ralada, {tomate} em cubos e a cebola escorrida.'],
  ['Sirva','Coloque sobre {folhas} lavadas e secas, só na hora de comer.']],
  dc:'Escorra bem o atum, apertando com a tampa da lata. Se sobrar água, a salada fica rala.',tr:[['Sem atum: sardinha em lata, escorrida.',['peixe']],['Sem grão-de-bico: feijão-fradinho ou lentilha, já cozidos.']],
  gd:'Sem as folhas, dura 2 dias na geladeira. Boa para levar.',pq:'Refeição completa sem fogão: proteína do atum, fibra do grão-de-bico e três verduras.'},
 r9:{ut:'1 panela e 1 frigideira antiaderente com tampa',tp:{limao:.25,sal:2,oregano:0},p:[DOCE,
  ['Bata os ovos','Bata {ovo} com metade do sal e o orégano. Corte {queijo} em cubos pequenos.'],
  ['Firme a base','Aqueça a frigideira em fogo médio-baixo, despeje os ovos, tampe e espere 3 minutos, até as bordas soltarem.',3],
  ['Recheie e dobre','Espalhe o queijo em uma metade, dobre e deixe mais 2 minutos, até não haver ovo líquido por dentro.',2],
  ['Monte','Misture {tomate} em cubos e {folhas} com {azeite}, o limão e o resto do sal. Sirva com a omelete e a batata-doce.']],
  dc:'Cozinhe a batata-doce em dobro e guarde metade para outra refeição.',tr:[['Sem queijo minas: ricota ou muçarela.',['leite']],['Sem batata-doce: mandioca ou abóbora.']],
  gd:'A batata-doce dura 3 dias na geladeira. Faça a omelete na hora.',pq:'Os ovos têm proteína completa, o queijo traz cálcio e a batata-doce com a salada soma fibra e vitamina C.'},
 r10:{b:['mandioca','desfiado'],nc:['frango'],ut:'1 frigideira e 1 refratário pequeno',tp:{cebola:.25,alho:1,paprica:.5,sal:2,cheiro:0},p:[
  ['Faça o purê','Ligue o forno a 220 °C. Separe {azeite}. Esquente {mandioca}, tire o fio do meio e amasse com o garfo, com metade do azeite. Vá pondo água quente, cerca de 4 colheres de sopa, até virar um purê macio.',6],
  ['Faça o recheio','Aqueça o resto do azeite em fogo médio e mexa a cebola e o alho por 2 minutos. Junte {cenoura} ralada e {tomate} picado e cozinhe por 5 minutos.',7],
  ['Junte o frango','Adicione {frango}, a páprica, o sal, o cheiro-verde e 3 colheres de sopa de água. Mexa por 2 minutos. O recheio deve ficar úmido.',2],
  ['Monte e asse','Espalhe o recheio no refratário, cubra com o purê e risque com o garfo. Asse por 10 a 12 minutos, até dourar nas pontas.',12]],
  dc:'Com pressa, sirva o recheio sobre o purê, sem ir ao forno. Fica pronto em 15 minutos.',tr:[['Sem mandioca: batata-doce ou batata comum.']],
  gd:'Já montado, dura 3 dias na geladeira e 30 no freezer.',pq:'O purê leva só mandioca e azeite, e o recheio esconde duas verduras. O frango entra com proteína magra.'},
 r11:{b:['feijao','arroz'],ut:'1 panela, 1 frigideira e 1 tigela',tp:{cebola:.25,alho:1,limao:.25,louro:1,paprica:.5,sal:2,azcouve:1},p:[SOJA,
  ['Doure','Aqueça {azeite} em fogo médio-alto e mexa a cebola e metade do alho por 1 minuto. Junte a soja, a páprica e o sal e mexa por 4 minutos, até dourar.',5],
  ['Junte o feijão','Adicione {preto}, com um pouco do caldo, e o louro. Cozinhe em fogo baixo por 8 minutos, até o caldo engrossar.',8],COUVE,
  ['Monte','Esquente {arroz} e sirva com o feijão e a couve.',2]],
  dc:'A páprica defumada dá gosto de feijoada.',tr:[['Sirva com laranja em gomos. Ela combina com o prato e ajuda a absorver o ferro.'],['Sem couve: espinafre ou acelga, refogados do mesmo jeito.']],
  gd:'O feijão dura 3 dias na geladeira e 30 no freezer.',pq:'Feijão, arroz e soja somam proteína completa, ferro e muita fibra.'},
 r12:{b:['arroz'],cz:['lentilha'],ut:'1 panela e 1 frigideira',tp:{cebola:.25,alho:1,louro:1,cominho:.5,sal:2,azcouve:1},p:[
  ['Comece a lentilha','Lave {lentilha!} e cozinhe com a cebola, o louro e {~lentilha*4} de água, com a panela meio tampada, por 15 minutos depois de ferver.',15],
  ['Junte a abóbora','Adicione {abobora!} em cubos de 2 cm, metade do alho, o cominho e o sal. Cozinhe mais 10 minutos, até a abóbora ceder ao garfo. Se secar, ponha um pouco de água quente.',10],COUVE,
  ['Monte','Esquente {arroz} e sirva com a lentilha e a couve.',2]],
  dc:'Para um caldo cremoso, amasse parte da abóbora na borda da panela.',tr:[['Sem abóbora: cenoura em rodelas, junto com a lentilha desde o começo.'],['Sem couve: espinafre ou acelga, refogados do mesmo jeito.']],
  gd:'Dura 3 dias na geladeira e 30 no freezer.',pq:'Lentilha com arroz forma proteína completa. A abóbora traz provitamina A, e a couve, vitamina C para absorver o ferro.'},
 r13:{b:['feijao','grao','mandioca'],ut:'1 panela e 1 tigela',tp:{cebola:.25,limao:.5,sal:1,cheiro:0},p:[
  ['Faça o vinagrete','Corte {tomate} e a cebola em cubos pequenos. Misture com {azeite}, o limão, o sal e o cheiro-verde e espere 5 minutos.',5],
  ['Esquente os grãos','Escorra {feijao}, junte {grao} e 2 colheres de sopa de água e aqueça por 3 minutos.',3],
  ['Esquente a mandioca','Aqueça {mandioca} no vapor ou no micro-ondas, com algumas gotas de água, até ficar macia.',2],
  ['Monte','Misture metade do vinagrete aos grãos. Sirva com a mandioca e {folhas} e cubra com o resto.']],
  dc:'O vinagrete fica melhor depois de alguns minutos parado, quando o tomate solta caldo.',tr:[['Sem mandioca: batata-doce ou arroz integral.']],
  gd:'Os grãos temperados duram 3 dias na geladeira. Também ficam bons frios.',pq:'Dois grãos no mesmo prato, com muita fibra, ferro e proteína vegetal. O limão e o tomate ajudam a absorver o ferro.'},
 r14:{ut:'1 frigideira e 1 panela pequena com tampa',tp:{alho:1,limao:.5,sal:2,paprica:0},p:[FRANGO,BROC,GRELHA,
  ['Monte','Misture {folhas} e {tomate} em cubos com o resto do azeite. Sirva com o frango fatiado, o brócolis e {abacate} em fatias.']],
  dc:'Deixe o frango descansar 3 minutos antes de fatiar. Ele fica mais suculento.',tr:[['Sem brócolis: couve-flor ou vagem.'],['Sem peito de frango: sobrecoxa sem pele, com 2 minutos a mais de cada lado.',['carne']]],
  gd:'O frango e o brócolis duram 3 dias na geladeira. Corte o abacate na hora.',pq:'Proteína magra, três verduras e a gordura insaturada do abacate, com pouco carboidrato e bastante fibra.'},
 r15:{ut:'Assadeira e 1 frigideira',tp:{alho:1,limao:.5,sal:2,oregano:0,azcouve:1},p:[
  ['Comece pela abóbora','Aqueça o forno a 200 °C. Separe {azeite}. Corte {abobora!} em cubos de 2 cm, misture com metade do azeite e uma pitada do sal e asse por 10 minutos.',10],
  ['Tempere o peixe','Enquanto isso, seque {tilapia!} com papel-toalha e tempere com metade do alho, o limão, o orégano e o resto do sal.'],
  ['Asse tudo junto','Abra espaço na assadeira, ponha {tomate} em rodelas, o peixe por cima e regue com o resto do azeite. Asse por mais 15 minutos, até o peixe se soltar em lascas.',15],COUVE,
  ['Monte','Sirva o peixe com o tomate, a abóbora e a couve e regue com o caldo da assadeira.']],
  dc:'Vai tudo em uma assadeira. Forrada com papel próprio para forno, quase não sobra louça.',tr:[['Sem tilápia: merluza, pescada ou outro filé branco.',['peixe']],['Sem abóbora: cenoura ou chuchu.']],
  gd:'O peixe dura 2 dias na geladeira. A abóbora, 3 dias.',pq:'Peixe magro com três verduras. O azeite ajuda a absorver a provitamina A da abóbora e da couve.'},
 r16:{ut:'1 panela com tampa e 2 frigideiras',tp:{cebola:.25,alho:1,cominho:.25,sal:2,azcouve:1},p:[
  ['Cozinhe a abóbora','Corte {abobora!} em cubos de 2 cm. Cozinhe com dois dedos de água e uma pitada do sal, com a panela tampada, por 10 a 12 minutos, até ceder ao garfo. Escorra.',12],CARNE,
  ['Faça o molho','Junte a cebola, metade do alho, o cominho e {tomate} em cubos. Abaixe o fogo, ponha 3 colheres de sopa de água e cozinhe por 5 minutos, até o tomate desmanchar. Acerte o sal.',5],COUVE,
  ['Monte','Sirva a carne com a abóbora e a couve.']],
  dc:'Carne empilhada solta água e cozinha. Frigideira bem quente e carne espalhada fazem dourar.',tr:[['Sem patinho: outra carne magra moída, como coxão duro.',['carne']],['Sem abóbora: cenoura ou chuchu.']],
  gd:'A carne dura 3 dias na geladeira e 30 no freezer.',pq:'Carne magra com ferro de fácil absorção e três verduras, que somam fibra, cálcio e vitaminas A e C.'},
 r17:{ut:'1 panela e 1 tigela grande',tp:{limao:.5,sal:1,oregano:0},p:[
  ['Cozinhe ovos e brócolis juntos','Coloque {ovo} na água já fervendo e conte 10 minutos. Quando faltarem 4, junte {brocolis!} em buquês. Escorra e passe tudo na água fria.',10],
  ['Faça o molho','Em uma tigela grande, misture {azeite}, o limão, o sal e o orégano.'],
  ['Monte','Rasgue {folhas}, junte {tomate} em cubos, {cenoura} ralada e o brócolis e misture com o molho.'],
  ['Finalize','Cubra com {atum} e com os ovos descascados, cortados em quatro.']],
  dc:'Os ovos cozidos duram 5 dias na geladeira, com casca. Com eles prontos, a salada leva 5 minutos.',tr:[['Sem atum: sardinha em lata, escorrida.',['peixe']],['Sem brócolis: vagem ou couve-flor.']],
  gd:'Guarde o molho separado. Dura 2 dias na geladeira.',pq:'Atum e ovos para a proteína, quatro verduras para a fibra e as vitaminas, e o azeite para dar saciedade.'},
 r18:{ut:'1 frigideira antiaderente com tampa',tp:{alho:1,gengibre:0,limao:.5,sal:2},p:[CUBO,
  ['Doure','Separe {azeite}. Aqueça metade em fogo médio-alto e doure os cubos por 8 minutos, virando a cada 2. Reserve.',8],
  ['Salteie os legumes','Aqueça o resto do azeite e mexa {cenoura} em rodelas finas por 2 minutos. Junte {brocolis!} em buquês, o alho, o gengibre ralado, o sal e 3 colheres de sopa de água. Tampe e cozinhe por 4 minutos.',6],
  ['Finalize','Devolva o tofu, pingue o limão, misture por 1 minuto e cubra com {castanha} picada.',1]],
  dc:'Não mexa o tofu o tempo todo. É o contato parado com a frigideira que doura.',tr:[['Para um sabor oriental, troque o sal por 1 colher de sopa de molho de soja.',['soja','gluten']],['Sem brócolis: vagem, couve-flor ou abobrinha.']],
  gd:'Dura 3 dias na geladeira, com a castanha separada.',pq:'O tofu tem proteína completa. Brócolis e cenoura trazem fibra e vitaminas, e a castanha, gordura insaturada.'},
 r19:{b:['grao'],ut:'1 frigideira antiaderente e 1 tigela',tp:{alho:1,limao:.5,sal:2,cheiro:0},p:[
  ['Tempere o grão-de-bico','Separe {azeite}. Esquente {grao} por 2 minutos e misture com metade do azeite, metade do limão, uma pitada do sal e o cheiro-verde.',2],
  ['Tempere o peixe','Seque {tilapia!} com papel-toalha e esfregue o alho, o resto do limão e o resto do sal.'],
  ['Grelhe','Aqueça o resto do azeite em fogo médio-alto. Deixe o peixe de 3 a 4 minutos de cada lado, virando uma vez só, até se soltar em lascas.',8],
  ['Monte','Faça uma cama com {folhas} e {tomate} em cubos, cubra com o grão-de-bico e ponha o peixe por cima.']],
  dc:'Peixe úmido gruda e desmancha. Seque bem e espere a frigideira esquentar.',tr:[['Sem tilápia: merluza, pescada ou outro filé branco.',['peixe']],['Sem grão-de-bico: feijão-branco ou lentilha, já cozidos.']],
  gd:'O peixe dura 2 dias na geladeira. O grão-de-bico temperado, 3 dias.',pq:'Peixe magro com a fibra do grão-de-bico, salada fresca e azeite, no estilo mediterrâneo.'},
 r20:{ut:'1 panela e 1 frigideira funda',tp:{alho:2,sal:2,oregano:0,cheiro:0},p:[AGUA,
  ['Faça o molho','Separe {azeite}. Aqueça metade em fogo médio com o alho fatiado por 1 minuto, sem deixar escurecer. Junte {tomate} picado, o orégano e o resto do sal e cozinhe por 8 minutos, até desmanchar.',9],MASSA,
  ['Junte o atum','Misture {atum} ao molho com 2 colheres de sopa da água guardada e espere 1 minuto.',1],
  ['Finalize','Misture a massa, regue com o resto do azeite e cubra com o cheiro-verde.']],
  dc:'O atum já vem cozido. Entra só no fim, para não ressecar.',tr:[['Sem atum: sardinha em lata, escorrida.',['peixe']],['Sem massa integral: a comum serve, com menos fibra.']],
  gd:'Dura 2 dias na geladeira.',pq:'Massa integral com fibra, atum para a proteína e tomate cozido no azeite, que facilita aproveitar o licopeno.'},

 l1:{ut:'1 tigela',tp:{canela:0},p:[
  ['Pique','Lave {maca} e corte em cubos pequenos, com a casca, onde fica parte da fibra. Pique {castanha}.'],
  ['Misture','Junte com {iogurte}, polvilhe canela e coma na hora.']],
  dc:'Se for levar, pingue limão na maçã, para não escurecer.',tr:[['Sem maçã: 1 pera ou 1 banana.'],['Sem castanha de caju: amendoim torrado, sem sal.',['nozes']]],
  gd:'Dura 1 dia na geladeira, com a castanha separada.',pq:'O iogurte traz proteína e cálcio, e a maçã com casca entra com fibra.'},
 l2:{ut:'1 faca',tp:{canela:0},p:[
  ['Corte','Descasque {banana} e corte ao meio, no comprimento.'],
  ['Espalhe','Cubra com {pasta} e polvilhe canela.']],
  dc:'Uma hora no congelador transforma em sobremesa gelada.',tr:[['Sem banana: 1 maçã em fatias.']],
  gd:'Coma na hora.',pq:'A banana dá energia rápida, boa antes do treino. O amendoim soma proteína e gordura insaturada.'},
 l3:{ut:'1 panela',tp:{sal:1,oregano:0},p:[OVOS,
  ['Esfrie','Passe para uma tigela com água fria por 2 minutos. A casca solta mais fácil.',2],
  ['Sirva','Descasque, tempere com o sal e o orégano e coma com {maca}, com a casca.']],
  dc:'Cozinhe vários de uma vez e deixe na geladeira para a semana.',tr:[['Sem maçã: 1 pera, 1 laranja ou 1 banana.']],
  gd:'Os ovos cozidos duram 5 dias na geladeira, com casca.',pq:'Proteína completa e uma fruta com casca, fácil de levar para qualquer lugar.'},
 l4:{b:['grao'],ut:'Liquidificador, mixer ou garfo',tp:{alho:.5,limao:.5,sal:1,paprica:0},p:[
  ['Bata','Bata {grao} com {azeite}, o alho, o limão, o sal e 2 colheres de sopa de água por 1 minuto.',1],
  ['Acerte o ponto','Se estiver grosso, junte mais água aos poucos, até ficar cremoso.'],
  ['Sirva','Polvilhe a páprica e coma com {cenoura} em palitos.']],
  dc:'O grão-de-bico ainda morno rende um creme mais liso.',tr:[['Sem cenoura: pepino ou talos de salsão.'],['O grão-de-bico de lata serve. Escorra e lave em água corrente.']],
  gd:'O homus dura 3 dias na geladeira. Vale fazer em dobro.',pq:'Grão-de-bico com fibra e proteína. O azeite ajuda a absorver a provitamina A da cenoura.'},
 l5:{b:['desfiado'],nc:['frango'],ut:'1 frigideira ou torradeira',tp:{limao:.25,sal:1,oregano:0},p:[
  ['Tempere o frango','Misture {frango} com o limão, o sal e o orégano.'],
  ['Toste','Toste {pao} por 1 minuto de cada lado.',2],
  ['Monte','Recheie com o frango, {tomate} em rodelas e {folhas}.']],
  dc:'Frango seco? Umedeça com 1 colher do caldo do cozimento.',tr:[['Sem frango pronto: atum em água, escorrido.',['peixe']]],
  gd:'Monte na hora. Se for levar, ponha as folhas entre o pão e o frango.',pq:'Pão integral com proteína magra e salada, sem embutidos.'},
 l6:{ut:'Liquidificador',tp:{canela:0},p:[
  ['Bata','Bata {bsoja} gelada com {banana} em pedaços e {aveia} por 1 minuto.',1],
  ['Sirva','Polvilhe canela e beba na hora, antes de engrossar.']],
  dc:'Banana congelada em rodelas deixa a vitamina cremosa, sem gelo.',tr:[['Sem bebida de soja: leite comum.',['leite']],['Sem banana: a mesma medida de mamão ou manga.']],
  gd:'Beba na hora.',pq:'A banana adoça sem açúcar, a soja tem proteína completa e a aveia entra com fibra.'},
 l7:{ut:'1 faca',tp:{},p:[
  ['Corte','Corte {mamao} e {queijo} em cubos do mesmo tamanho.'],
  ['Sirva','Misture em uma tigela. Algumas gotas de limão realçam o sabor.']],
  dc:'Leve em pote fechado com gelo reutilizável, se for comer fora de casa.',tr:[['Sem mamão: 1 fatia de melão ou 1 pera.'],['Sem queijo minas: ricota.',['leite']]],
  gd:'Dura 1 dia na geladeira, já cortado.',pq:'O queijo traz proteína e cálcio, e o mamão, vitamina C e fibra.'},
 l8:{ut:'1 tigela e 1 garfo',tp:{limao:.25},p:[
  ['Amasse','Com um garfo, amasse {abacate} e {banana} com o limão, até virar um creme.'],
  ['Finalize','Misture {linhaca} e coma na hora.']],
  dc:'Banana bem madura adoça sozinha.',tr:[['Sem linhaça: a mesma medida de chia.'],['Sem banana: 1 maçã ralada.']],
  gd:'Coma na hora, porque o abacate escurece.',pq:'Muita fibra, gordura insaturada do abacate e ômega-3 da linhaça, sem açúcar.'},
 l9:{ut:'1 faca',tp:{oregano:0},p:[
  ['Corte','Corte {queijo} em cubos e {tomate} em pedaços. O tomate-cereja vai inteiro.'],
  ['Misture','Junte {castanha} e polvilhe o orégano.']],
  dc:'Separe as castanhas em potinhos no começo da semana. Fica mais fácil acertar a quantidade.',tr:[['Sem queijo minas: ricota em cubos.',['leite']],['Sem castanha de caju: amendoim torrado, sem sal.',['nozes']]],
  gd:'Dura 1 dia na geladeira, com a castanha separada.',pq:'Proteína e cálcio do queijo, gordura insaturada da castanha e vitamina C do tomate.'},
 l10:{ut:'1 panela',tp:{limao:.25,sal:1,pimenta:0},p:[OVOS,
  ['Esfrie','Passe para uma tigela com água fria por 2 minutos e descasque.',2],
  ['Sirva','Amasse {abacate} com o limão, o sal e a pimenta e sirva sobre os ovos cortados ao meio.']],
  dc:'Cozinhe vários de uma vez e deixe na geladeira para a semana.',tr:[['Sem abacate: tomate com um fio de azeite.']],
  gd:'Os ovos cozidos duram 5 dias na geladeira, com casca. O abacate, só no dia.',pq:'Proteína completa com fibra e gordura insaturada. Pouco carboidrato e bastante saciedade.'},
 l11:{ut:'1 tigela',tp:{limao:.25,sal:1,oregano:0},p:[
  ['Tempere o tofu','Seque {tofu} com papel-toalha, corte em cubos e misture com {azeite}, o limão, o sal e o orégano.'],
  ['Sirva','Corte {cenoura} em palitos e coma junto.']],
  dc:'Se puder, deixe o tofu no tempero por 30 minutos na geladeira.',tr:[['Sem cenoura: pepino ou tomate.']],
  gd:'O tofu temperado dura 2 dias na geladeira.',pq:'O tofu tem proteína completa. O azeite ajuda a absorver a provitamina A da cenoura.'}
};

/* ===== Bases: cozinhe uma vez e use em várias receitas =====
 a: alimentos da conta · x: [gramas de 1 xícara crua] · t: minutos sem contar o molho */
const BASES = {
 arroz:{n:'Arroz integral',a:['arroz'],t:50,x:185,ut:'1 panela com tampa',p:[
  ['Lave','Passe 1 xícara de arroz em água corrente, em uma peneira, até a água sair clara.'],
  ['Cozinhe','Leve ao fogo com 2 xícaras e meia de água e meia colher de chá de sal. Quando ferver, abaixe o fogo, tampe e deixe por 35 minutos, sem mexer, até a água secar.',35],
  ['Descanse','Desligue e deixe tampado por 10 minutos. Solte com um garfo.',10]],
  dc:'Na panela de pressão, use 2 xícaras de água para 1 de arroz e conte 15 minutos depois que pegar pressão.'},
 feijao:{n:'Feijão',a:['feijao','preto'],t:45,x:190,m:'8 a 12 horas de molho',ut:'Panela de pressão',p:[
  ['Deixe de molho','Escolha e lave 1 xícara de feijão. Cubra com bastante água e deixe de 8 a 12 horas. Jogue essa água fora.'],
  ['Cozinhe na pressão','Ponha o feijão com 3 xícaras de água nova e 1 folha de louro, sem passar da metade da panela. Depois que pegar pressão, conte 25 minutos em fogo baixo. Espere a pressão sair sozinha antes de abrir.',25],
  ['Tempere','Refogue meia cebola e 2 dentes de alho em 1 colher de chá de azeite por 2 minutos. Junte uma concha do feijão, amasse e devolva à panela, com meia colher de chá de sal. Ferva por 5 minutos, para engrossar.',7]],
  dc:'Sem panela de pressão, cozinhe em fogo baixo por 1 hora a 1 hora e meia, completando com água quente.'},
 lentilha:{n:'Lentilha',a:['lentilha'],t:25,x:190,ut:'1 panela',p:[
  ['Lave','Passe 1 xícara de lentilha em água corrente. Não precisa de molho.'],
  ['Cozinhe','Cubra com 4 xícaras de água e 1 folha de louro. Depois que ferver, cozinhe em fogo médio por 20 a 25 minutos, com a panela meio tampada, até ficar macia.',25],
  ['Tempere','Ponha meia colher de chá de sal só no fim.']],
  dc:'Se for congelar, desligue um pouco antes. Ela amolece mais ao esquentar.'},
 grao:{n:'Grão-de-bico',a:['grao'],t:40,x:200,m:'12 horas de molho',ut:'Panela de pressão',p:[
  ['Deixe de molho','Cubra 1 xícara de grão-de-bico com bastante água e deixe por 12 horas. Jogue essa água fora.'],
  ['Cozinhe na pressão','Ponha 4 xícaras de água nova e meia colher de chá de sal, sem passar da metade da panela. Depois que pegar pressão, conte 30 minutos em fogo baixo. Espere a pressão sair sozinha antes de abrir.',30],
  ['Escorra','Prove: o grão deve amassar entre os dedos. Escorra e guarde.']],
  dc:'Sem tempo, use o de lata. Escorra e lave em água corrente, para tirar parte do sal.'},
 mandioca:{n:'Mandioca',a:['mandioca'],t:30,ut:'Panela de pressão ou comum',p:[
  ['Descasque','Corte em pedaços de 5 cm. Tire a casca marrom e a camada grossa que fica por baixo.'],
  ['Cozinhe','Cubra com água e meia colher de chá de sal. Na pressão, conte 15 minutos. Em panela comum, 30 a 40. Está pronta quando o garfo entra sem esforço e os pedaços começam a abrir.',15],
  ['Finalize','Escorra e tire o fio do meio.']],
  dc:'A mandioca já descascada e congelada vai direto para a água e poupa o trabalho. Compre a de mesa, também chamada de aipim ou macaxeira, e nunca coma crua.'},
 desfiado:{n:'Frango desfiado',a:['frango'],t:25,ut:'Panela de pressão ou comum e 2 garfos',p:[
  ['Cozinhe','Ponha o peito de frango na panela com água até cobrir, meia cebola, 1 dente de alho, 1 folha de louro e meia colher de chá de sal. Na pressão, conte 15 minutos. Em panela comum, 25.',15],
  ['Desfie','Escorra, guarde o caldo e desfie ainda morno, puxando com dois garfos.'],
  ['Guarde','Umedeça com um pouco do caldo e divida em porções.']],
  dc:'O caldo coado serve para cozinhar o arroz ou o feijão. Congele em forma de gelo.'}
};
const GUARDA_B='Esfrie em pote raso e leve à geladeira em até 1 hora. Dura 3 dias na geladeira e 30 no freezer, em porções.';
