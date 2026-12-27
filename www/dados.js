/* ===== Exercícios =====
 fam: família da progressão · t: 'reps' ou 'seg' · r: base · lado: por lado · met: intensidade (Compêndio 2024) · m: músculos
 ev: regiões doloridas em que o exercício é evitado · F: poses · e/k: lado da dobra de cotovelo/joelho
 pose: S ombro, P quadril, W mão, A pé, W2/A2 membros do outro lado, H cabeça, c curva da coluna, f ponta do pé
 rt: pernas estendidas · fr:-1 deitado de costas · fv: visto de frente · mao: direção da mão (0 = punho fechado) */
const cima = {S:[150,82.2],P:[110,94.8],W:[150,122],A:[52,113],f:[3,10]}, baixo = {S:[154.7,109.5],P:[112.8,111],W:[150,122],A:[52,113],f:[3,10]};
const pe = {S:[98.5,19.8],P:[95.5,61.6],W:[103,59],A:[95,121]}, agacha = {S:[92,58],P:[70,93],W:[130,62],A:[95,121]};
const pendura = {S:[100,33.5],P:[100,75],W:[100,-6],A:[77,97]}, topoB = {S:[89,-2],P:[92,40],W:[100,-6],A:[68,61]};
const troca = {S:[150,83],P:[112.5,84],W:[150,122],A:[84,98],A2:[84,98],f:[3,9],f2:[3,9]}, emPe = {S:[100,20],P:[98,61.5],W:[102,59],W2:[98,59],A:[97,121],A2:[101,121]};
const EX = {
 parede:{n:'Flexão na parede',fam:'push',t:'reps',r:12,met:2.8,m:['peito','triceps','ombros'],prop:'parede',mao:[0,-1],rt:1,e:1,F:[{S:[115,26],P:[103,66],W:[150,32],A:[85,121]},{S:[133,34],P:[113,70],W:[150,32],A:[85,121]}],d:['Mãos na parede, na altura do peito','Corpo reto do calcanhar à cabeça','Aproxime o peito e empurre de volta'],x:'Deixar o quadril ficar para trás.'},
 inclinada:{n:'Flexão inclinada',fam:'push',t:'reps',r:10,met:3.8,m:['peito','triceps','ombros'],prop:'banco',mao:[1,0],rt:1,e:1,F:[{S:[142,48],P:[114,79],W:[158,85],A:[73,121],f:[8,4]},{S:[160,73],P:[125,93],W:[158,85],A:[73,121],f:[8,4]}],d:['Apoie as mãos em um banco ou mesa firme','Desça até o peito chegar perto do apoio','Cotovelos a cerca de 45° do corpo'],x:'Usar apoio que desliza. Encoste o móvel na parede.',ev:['punho']},
 joelhos:{n:'Flexão com joelhos',fam:'push',t:'reps',r:10,met:3.8,m:['peito','triceps','abdomen'],e:1,k:-1,F:[{S:[150,82.5],P:[114.5,105],W:[150,122],A:[60,112]},{S:[160,109.5],P:[118.6,116.2],W:[150,122],A:[60,112]}],d:['Joelhos no chão, quadril alinhado ao tronco','Mãos um pouco mais abertas que os ombros','Desça em 2 segundos e suba firme'],x:'Dobrar o quadril e descer só o rosto.',ev:['punho','ombro']},
 flexao:{n:'Flexão completa',fam:'push',t:'reps',r:10,met:6.5,m:['peito','triceps','abdomen'],rt:1,e:1,F:[cima,baixo],d:['Contraia abdômen e glúteos','Desça até o peito quase tocar o chão','Empurre o chão até estender os braços'],x:'Deixar a lombar afundar.',ev:['punho','ombro']},
 pausa:{n:'Flexão com pausa',ms:4600,fam:'push',t:'reps',r:10,met:6.5,m:['peito','triceps','abdomen'],rt:1,e:1,F:[cima,baixo,baixo,baixo],d:['Faça a flexão completa','Segure 2 segundos embaixo, sem encostar','Suba com força'],x:'Relaxar o corpo durante a pausa.',ev:['punho','ombro']},
 declinada:{n:'Flexão declinada',fam:'push',t:'reps',r:10,met:7.5,m:['peito','ombros','triceps'],prop:'bancoPe',rt:1,e:1,F:[{S:[150,82.5],P:[109,87],W:[150,122],A:[50,89],f:[3,7]},{S:[149,109],P:[108,101],W:[150,122],A:[50,89],f:[3,7]}],d:['Pés em um banco firme, mãos no chão','Mantenha o corpo em linha reta','Desça com controle'],x:'Escolher um apoio alto demais.',ev:['punho','ombro']},
 tricepsBanco:{n:'Tríceps no banco',fam:'push2',t:'reps',r:10,met:3.8,m:['triceps','ombros'],prop:'bancoTri',mao:[1,0],e:1,k:-1,F:[{S:[74,48],P:[82,86],W:[66,85],A:[128,121]},{S:[76,70],P:[85,108],W:[66,85],A:[128,121]}],d:['Mãos na borda do banco, quadril próximo','Desça dobrando os cotovelos para trás','Suba sem travar os cotovelos com força'],x:'Descer além do confortável para os ombros.',ev:['punho','ombro']},
 pike:{n:'Flexão pike',fam:'push2',t:'reps',r:8,met:6.5,m:['ombros','triceps'],rt:1,e:-1,F:[{S:[128,92],P:[100,61],W:[150,122],A:[72,114],f:[3,8]},{S:[131,98.5],P:[105,66],W:[150,122],A:[72,114],f:[3,8]}],d:['Quadril alto, corpo em V invertido','Leve o topo da cabeça em direção ao chão','Empurre de volta pelos ombros'],x:'Virar uma flexão comum abaixando o quadril.',ev:['punho','ombro']},
 paralelas:{n:'Mergulho nas paralelas',fam:'push2',t:'reps',r:6,met:7.5,m:['triceps','peito','ombros'],prop:'paralelas',mao:0,e:1,k:-1,F:[{S:[102,10.5],P:[100,52],W:[100,50],A:[78,88]},{S:[107,36],P:[98,75],W:[100,50],A:[74,99]}],d:['Comece com os braços estendidos','Desça até o braço ficar paralelo ao chão','Suba sem balançar'],x:'Deixar os ombros subirem até as orelhas.',ev:['punho','ombro']},
 anjoParede:{n:'Anjo na parede',fam:'pull',t:'reps',r:10,met:2.8,m:['costas','ombros'],prop:'paredeCostas',e:1,F:[{S:[101,20],P:[101,62],W:[118,28],A:[104,121]},{S:[101,20],P:[101,62],W:[105,-18],A:[104,121]}],d:['Costas e cabeça na parede','Deslize os braços para cima e para baixo','Costelas para baixo, sem arquear'],x:'Forçar a amplitude com dor.'},
 anjoReverso:{n:'Anjo reverso no chão',fam:'pull',t:'reps',r:10,met:2.8,m:['costas','ombros'],rt:1,e:-1,F:[{S:[134,109],P:[94,116],W:[172,104],A:[36,116],f:[-8,3]},{S:[134,104],P:[94,116],W:[98,103],A:[36,113],f:[-8,3]}],d:['Deitado de barriga para baixo','Braços à frente, leve-os até o quadril em arco','Aperte as escápulas no fim'],x:'Levantar demais o queixo.',ev:['lombar','ombro']},
 superman:{n:'Superman com puxada',fam:'pull',t:'reps',r:12,met:3.5,m:['costas','lombar','gluteos'],rt:1,e:1,F:[{S:[134,105],P:[94,116],W:[173,101],A:[36,112],f:[-8,3]},{S:[134,102],P:[94,116],W:[136,109],A:[36,109],f:[-8,3]}],d:['Eleve peito e pernas alguns centímetros','Puxe os cotovelos em direção às costelas','Estenda os braços de novo sem apoiar'],x:'Subir com impulso.',ev:['lombar','ombro']},
 mochila:{n:'Remada com mochila',fam:'pull',t:'reps',r:12,met:3.8,m:['costas','biceps'],prop:'mochila',mao:0,e:1,F:[{S:[118,47],P:[82,68],W:[118,87],A:[92,121]},{S:[118,47],P:[82,68],W:[104,66],A:[92,121]}],d:['Mochila com livros ou garrafas','Incline o tronco com a coluna reta','Puxe até a cintura e desça devagar'],x:'Arredondar as costas.',ev:['lombar']},
 suspensao:{n:'Suspensão ativa',ms:3600,fam:'bar',t:'seg',r:20,met:3.8,m:['costas','ombros'],prop:'barra',mao:0,e:1,k:-1,F:[pendura,{S:[100,28.5],P:[100,70],W:[100,-6],A:[77,92]}],d:['Pendure-se com braços estendidos','Puxe os ombros para longe das orelhas','Respire e segure'],x:'Ficar solto, só nas articulações.',ev:['ombro']},
 negativa:{n:'Barra negativa',ms:5200,fam:'bar',t:'reps',r:4,met:6.5,m:['costas','biceps'],prop:'barra',mao:0,e:1,k:-1,F:[topoB,pendura],d:['Suba com ajuda de uma cadeira','Desça em 4 a 5 segundos','Volte à cadeira para repetir'],x:'Despencar no fim da descida.',ev:['ombro']},
 supinada:{n:'Barra supinada',fam:'bar',t:'reps',r:5,met:7.5,m:['costas','biceps'],prop:'barra',mao:0,e:1,k:-1,F:[pendura,topoB],d:['Palmas voltadas para você','Puxe até o queixo passar a barra','Desça com controle'],x:'Balançar as pernas.',ev:['ombro']},
 pronada:{n:'Barra fixa',fam:'bar',t:'reps',r:6,met:7.5,m:['costas','biceps'],prop:'barra',mao:0,e:1,k:-1,F:[pendura,topoB],d:['Palmas para a frente, pegada além dos ombros','Leve os cotovelos para baixo e para trás','Queixo acima da barra'],x:'Encurtar a descida.',ev:['ombro']},
 cadeira:{n:'Sentar e levantar',fam:'legs',t:'reps',r:12,met:2.8,m:['quadriceps','gluteos'],prop:'cadeira',k:-1,F:[pe,{S:[88,53],P:[66,89],W:[126,58],A:[95,121]}],d:['Pés na largura dos ombros','Toque a cadeira sem desabar','Suba empurrando o chão'],x:'Jogar o tronco para ganhar impulso.'},
 agachamento:{n:'Agachamento livre',fam:'legs',t:'reps',r:15,met:3.8,m:['quadriceps','gluteos'],k:-1,F:[pe,agacha],d:['Quadril para trás e para baixo','Joelhos na direção dos pés','Calcanhares sempre no chão'],x:'Deixar os joelhos caírem para dentro.',ev:['joelho']},
 afundo:{n:'Afundo para trás',fam:'legs',t:'reps',r:8,lado:1,met:3.8,m:['quadriceps','gluteos'],k:-1,F:[{S:[102,20],P:[101,62],W:[108,59],A:[108,121],A2:[98,121]},{S:[92,50],P:[88,92],W:[98,88],A:[108,121],A2:[42,115],f2:[3,9]}],d:['Dê um passo para trás','Desça até o joelho quase tocar o chão','Volte empurrando o pé da frente'],x:'Apoiar o peso todo no pé de trás.',ev:['joelho']},
 bulgaro:{n:'Agachamento búlgaro',fam:'legs',t:'reps',r:8,lado:1,met:6.5,m:['quadriceps','gluteos'],prop:'bancoPe',k:-1,F:[{S:[102,22],P:[98,64],W:[108,61],A:[106,121],A2:[50,89],f2:[-9,1]},{S:[98,50],P:[86,91],W:[106,88],A:[106,121],A2:[50,89],f2:[-9,1]}],d:['Peito do pé de trás apoiado no banco','Desça na vertical','Suba pelo calcanhar da frente'],x:'Ficar perto demais do banco.',ev:['joelho']},
 salto:{n:'Agachamento com salto',ms:1900,fam:'legs',t:'reps',r:10,met:11,m:['quadriceps','gluteos','folego'],k:-1,F:[agacha,{S:[97,2],P:[95,44],W:[84,40],A:[95,103],f:[5,8]}],d:['Agache até uma altura confortável','Salte estendendo o corpo','Aterrisse macio, já agachando'],x:'Cair com os joelhos travados.',ev:['joelho','lombar']},
 ponte:{n:'Ponte de glúteos',fam:'hinge',t:'reps',r:15,met:2.8,m:['gluteos','posterior'],fr:-1,k:1,e:1,F:[{S:[140,116],P:[98,116],W:[101,122],A:[62,121],H:[155,114]},{S:[140,116],P:[103,97],W:[101,122],A:[62,121],H:[155,114]}],d:['Deitado, joelhos dobrados','Suba o quadril até alinhar com os joelhos','Aperte os glúteos por 1 segundo'],x:'Subir arqueando a lombar.'},
 ponteUni:{n:'Ponte unilateral',fam:'hinge',t:'reps',r:10,lado:1,met:3.8,m:['gluteos','posterior'],fr:-1,k:1,e:1,F:[{S:[140,116],P:[98,116],W:[101,122],A:[62,121],A2:[48,82],H:[155,114],f2:[-3,-9]},{S:[140,116],P:[103,97],W:[101,122],A:[62,121],A2:[52,66],H:[155,114],f2:[-3,-9]}],d:['Uma perna estendida no ar','Suba o quadril com a outra','Mantenha o quadril nivelado'],x:'Girar o quadril para um lado.',ev:['lombar']},
 deadbug:{n:'Inseto morto',fam:'core',t:'reps',r:8,lado:1,met:2.8,m:['abdomen'],fr:-1,k:1,F:[{S:[135,116],P:[93,116],W:[135,77],W2:[133,77],A:[64,88],A2:[66,88],H:[150,114]},{S:[135,116],P:[93,116],W:[173,106],W2:[133,77],A:[35,107],A2:[66,88],H:[150,114]}],d:['Lombar colada no chão','Estenda braço e perna opostos','Volte e troque o lado'],x:'Perder o contato da lombar com o chão.'},
 pranchaJ:{n:'Prancha com joelhos',ms:3600,fam:'core',t:'seg',r:25,met:2.8,m:['abdomen'],e:1,k:-1,F:[{S:[150,101],P:[111,111],W:[170,121],A:[54,112]},{S:[150,100],P:[111,109.5],W:[170,121],A:[54,112]}],d:['Antebraços no chão, cotovelos sob os ombros','Joelhos apoiados','Respire sem soltar o abdômen'],x:'Subir o quadril.',ev:['lombar','ombro']},
 prancha:{n:'Prancha',ms:3600,fam:'core',t:'seg',r:30,met:2.8,m:['abdomen','ombros'],rt:1,e:1,F:[{S:[150,101],P:[109,106.5],W:[170,121],A:[50,113],f:[3,9]},{S:[150,100],P:[109,105],W:[170,121],A:[50,113],f:[3,9]}],d:['Corpo reto, cotovelos sob os ombros','Glúteos e abdômen firmes','Olhe para o chão'],x:'Deixar a lombar cair.',ev:['lombar','ombro']},
 toque:{n:'Prancha com toque no ombro',fam:'core',t:'reps',r:8,lado:1,met:3.8,m:['abdomen','ombros'],rt:1,e:-1,F:[{...cima,W2:[150,122]},{...cima,W:[142,90],W2:[150,122]}],d:['Posição alta da flexão, pés afastados','Toque o ombro com a mão oposta','Quadril parado'],x:'Balançar o tronco.',ev:['punho','lombar','ombro']},
 hollow:{n:'Canoinha',ms:3600,fam:'core',t:'seg',r:25,met:3.8,m:['abdomen'],fr:-1,rt:1,F:[{S:[130,107],P:[92,116.5],W:[168,92],A:[34,103],H:[144,99],f:[-8,-3]},{S:[130,105],P:[92,116.5],W:[168,89],A:[34,100],H:[144,97],f:[-8,-3]}],d:['Lombar pressionada no chão','Ombros e pernas fora do chão','Se a lombar soltar, dobre os joelhos'],x:'Prender a respiração.',ev:['lombar']},
 abdominal:{n:'Abdominal curto',fam:'core2',t:'reps',r:12,met:2.8,m:['abdomen'],fr:-1,k:1,e:-1,F:[{S:[140,116],P:[98,116],W:[158,108],A:[62,121],H:[155,114]},{S:[135,107],P:[98,116],W:[151,94],A:[62,121],H:[148,99],c:2}],d:['Deitado, joelhos dobrados, mãos ao lado da cabeça','Suba só os ombros, soltando o ar','Desça devagar, sem relaxar'],x:'Puxar o pescoço com as mãos.',ev:['lombar']},
 lateral:{n:'Prancha lateral',ms:4500,fam:'core2',t:'seg',r:20,lado:1,met:2.8,m:['abdomen','ombros'],fv:2,e:1,e2:1,F:[{S:[134,95],P:[96,112],W:[107,99],W2:[156,121],A:[37,111],A2:[37,118]},{S:[135.6,93],P:[94.6,102],W:[139,46],W2:[157,121],A:[36,110],A2:[36,118]}],d:['Antebraço no chão, cotovelo sob o ombro','Suba o quadril até alinhar o corpo','Segure e respire'],x:'Deixar o quadril cair.',ev:['ombro']},
 polSem:{n:'Polichinelo sem salto',ms:3400,fam:'cond',t:'seg',r:35,met:3.8,m:['folego','ombros','panturrilha'],fv:1,F:[{S:[100,20],P:[100,61],W:[84,59],W2:[116,59],A:[95.6,121],A2:[104.4,121]},{S:[100,20],P:[100,61],W:[52.5,22],W2:[147.5,22],A:[85,118],A2:[104.4,121]},{S:[100,20],P:[100,61],W:[77,-16],W2:[123,-16],A:[76,117.5],A2:[104.4,121]},{S:[100,20],P:[100,61],W:[52.5,22],W2:[147.5,22],A:[85,118],A2:[104.4,121]},{S:[100,20],P:[100,61],W:[84,59],W2:[116,59],A:[95.6,121],A2:[104.4,121]},{S:[100,20],P:[100,61],W:[52.5,22],W2:[147.5,22],A:[95.6,121],A2:[115,118]},{S:[100,20],P:[100,61],W:[77,-16],W2:[123,-16],A:[95.6,121],A2:[124,117.5]},{S:[100,20],P:[100,61],W:[52.5,22],W2:[147.5,22],A:[95.6,121],A2:[115,118]}],d:['Abra uma perna de cada vez','Suba os braços ao mesmo tempo','Mantenha um ritmo constante'],x:'Travar os joelhos.'},
 polichinelo:{n:'Polichinelo',ms:1250,fam:'cond',t:'seg',r:35,met:7.5,m:['folego','ombros','panturrilha'],fv:1,F:[{S:[100,20],P:[100,61],W:[84,59],W2:[116,59],A:[95.6,121],A2:[104.4,121]},{S:[100,13],P:[100,54],W:[52.5,16],W2:[147.5,16],A:[85,111],A2:[115,111]},{S:[100,24.5],P:[100,65.5],W:[78,-12],W2:[122,-12],A:[73,121],A2:[127,121]},{S:[100,13],P:[100,54],W:[52.5,16],W2:[147.5,16],A:[85,111],A2:[115,111]}],d:['Salte abrindo pernas e braços','Aterrisse na ponta dos pés','Ritmo que permita respirar'],x:'Aterrissar pesado.',ev:['joelho','lombar']},
 escalador:{n:'Escalador',ms:1100,fam:'cond',t:'seg',r:30,met:11,m:['folego','abdomen','quadriceps'],e:1,k:-1,F:[{...cima,A2:[112,112],f2:[3,9]},troca,{...cima,A:[112,112],A2:[52,113],f2:[3,10]},troca],d:['Posição alta da flexão','Leve um joelho de cada vez ao peito','Ombros sobre as mãos'],x:'Levantar o quadril.',ev:['punho','ombro','lombar']},
 burpee:{n:'Burpee',ms:4000,fam:'cond',t:'reps',r:8,met:11,m:['folego','quadriceps','peito'],e:1,k:-1,F:[pe,{S:[118,82],P:[84,92],W:[130,120],A:[92,121]},cima,{S:[118,82],P:[84,92],W:[130,120],A:[92,121]},{S:[97,2],P:[95,44],W:[104,-36],A:[95,103],f:[5,8]}],d:['Agache e apoie as mãos','Leve os pés para trás e volte','Termine com um salto'],x:'Desabar na descida.',ev:['punho','ombro','lombar','joelho']},
 // aquecimento e mobilidade
 marcha:{n:'Marcha no lugar',ms:1300,fam:'aq',t:'seg',r:40,met:3.8,m:['folego','quadriceps'],k:-1,F:[{S:[100,20],P:[98,62],W:[113,52],W2:[86,54],A:[98,121],A2:[106,90]},emPe,{S:[100,20],P:[98,62],W:[86,54],W2:[113,52],A:[106,90],A2:[98,121]},emPe],d:['Joelhos até uma altura confortável','Balance os braços','Aumente o ritmo aos poucos'],x:''},
 circulos:{n:'Círculos com os braços',ms:2600,fam:'aq',t:'seg',r:30,met:2.3,m:['ombros'],F:[{...pe,W:[138,21]},{...pe,W:[98,-20]},{...pe,W:[59,21]},{...pe,W:[98,59]}],d:['Braços soltos','Círculos amplos, 15 segundos para cada lado'],x:''},
 gato:{n:'Gato e vaca',ms:6000,fam:'mob',t:'seg',r:40,met:2.3,m:['coluna'],k:-1,F:[{S:[140,83],P:[98,88],W:[140,122],A:[68,120],c:-13,H:[153,95]},{S:[140,83],P:[98,88],W:[140,122],A:[68,120],c:9,H:[154,74]}],d:['Quatro apoios','Arredonde as costas ao soltar o ar','Abra o peito ao inspirar'],x:''},
 flexor:{n:'Alongamento do quadril',ms:5000,fam:'mob',t:'seg',r:40,met:2.3,m:['quadril'],k:-1,F:[{S:[101,50],P:[100,92],W:[122,84],A:[131,121],A2:[57,120]},{S:[108,53],P:[106,95],W:[128,85],A:[131,121],A2:[57,120]}],d:['Um joelho no chão, outro pé à frente','Leve o quadril para a frente','20 segundos por lado'],x:''},
 crianca:{n:'Postura da criança',ms:4500,fam:'mob',t:'seg',r:40,met:2.3,m:['coluna','quadril'],k:-1,F:[{S:[112,111],P:[72,104],W:[151,120],A:[67,120]},{S:[113,112.5],P:[72,105],W:[152,120],A:[67,120]}],d:['Sente-se sobre os calcanhares','Estenda os braços à frente','Respire fundo'],x:''},
 posterior:{n:'Alongamento posterior',ms:5000,fam:'mob',t:'seg',r:40,met:2.3,m:['posterior'],k:-1,F:[{S:[94,21],P:[90,63],W:[100,60],A:[111,118],A2:[84,121],f:[4,-9]},{S:[113,45],P:[78,69],W:[106,83],A:[111,118],A2:[84,121],f:[4,-9]}],d:['Um calcanhar à frente, perna estendida','Incline o tronco com as costas retas','20 segundos por lado'],x:'Arredondar as costas para chegar mais longe.'},
 panturrilha:{n:'Alongamento da panturrilha',ms:5000,fam:'mob',t:'seg',r:40,met:2.3,m:['panturrilha'],prop:'parede',mao:[0,-1],k:-1,e:1,F:[{S:[116,36],P:[95,72.4],W:[150,44],A:[61,121],A2:[112,121]},{S:[122,41],P:[100,77.5],W:[150,44],A:[61,121],A2:[112,121]}],d:['Mãos na parede, uma perna atrás','Empurre o calcanhar de trás contra o chão','20 segundos por lado'],x:'Tirar o calcanhar de trás do chão.'}
};
const ESCADA = {push:['parede','inclinada','joelhos','flexao','pausa','declinada'],push2:['tricepsBanco','pike','paralelas'],pull:['anjoParede','anjoReverso','superman','mochila'],bar:['suspensao','negativa','supinada','pronada'],legs:['cadeira','agachamento','afundo','bulgaro','salto'],hinge:['ponte','ponteUni'],core:['deadbug','pranchaJ','prancha','toque','hollow'],core2:['abdominal','lateral'],cond:['polSem','polichinelo','escalador','burpee']};
const FAMN = {push:'Empurrar',push2:'Tríceps e ombros',pull:'Costas',bar:'Barra',legs:'Pernas',hinge:'Glúteos',core:'Core',core2:'Abdômen',cond:'Fôlego',aq:'Aquecimento',mob:'Mobilidade'};

/* ===== Alimentos: por 100 g prontos para comer. kcal, proteína, carboidrato, gordura, fibra (valores aproximados) =====
 pr: fonte de proteína · f: o que contém · u: [g por unidade, singular, plural] · cr: fator para peso cru */
const AL = {
 arroz:{n:'Arroz integral cozido',v:[124,2.6,25.8,1,2.7],cr:.4,c:'Grãos e massas',q:'Arroz integral'},
 feijao:{n:'Feijão carioca cozido',v:[76,4.8,13.6,.5,8.5],cr:.42,c:'Grãos e massas',q:'Feijão carioca'},
 preto:{n:'Feijão preto cozido',v:[77,4.5,14,.5,8.4],cr:.42,c:'Grãos e massas',q:'Feijão preto'},
 lentilha:{n:'Lentilha cozida',v:[93,6.3,16.3,.5,7.9],cr:.4,c:'Grãos e massas',q:'Lentilha'},
 grao:{n:'Grão-de-bico cozido',v:[164,8.9,27.4,2.6,7.6],cr:.45,c:'Grãos e massas',q:'Grão-de-bico'},
 macarrao:{n:'Macarrão integral cozido',v:[149,6,30,1.7,3.9],cr:.45,f:['gluten'],c:'Grãos e massas',q:'Macarrão integral'},
 aveia:{n:'Aveia em flocos',v:[394,13.9,66.6,8.5,9.1],f:['gluten'],c:'Grãos e massas'},
 cuscuz:{n:'Cuscuz de milho pronto',v:[113,2.2,25.3,.7,2.1],cr:.35,c:'Grãos e massas',q:'Flocão de milho'},
 tapioca:{n:'Goma de tapioca',v:[240,0,60,0,0],c:'Grãos e massas'},
 pao:{n:'Pão integral',v:[253,9.4,49.9,3.7,6.9],f:['gluten'],u:[25,'fatia','fatias'],c:'Grãos e massas'},
 frango:{n:'Frango desfiado',v:[159,32,0,2.5,0],pr:1,f:['carne'],cr:1.35,c:'Proteínas',q:'Peito de frango'},
 patinho:{n:'Patinho moído pronto',v:[219,35.9,0,7.3,0],pr:1,f:['carne'],cr:1.4,c:'Proteínas',q:'Patinho moído'},
 tilapia:{n:'Tilápia grelhada',v:[128,26,0,2.7,0],pr:1,f:['peixe'],cr:1.3,c:'Proteínas',q:'Filé de tilápia'},
 atum:{n:'Atum em água, escorrido',v:[116,26,0,1,0],pr:1,f:['peixe'],l:[120,'lata','latas'],c:'Proteínas',q:'Atum em água'},
 ovo:{n:'Ovo',v:[146,13.3,.6,9.5,0],pr:1,f:['ovo'],u:[50,'unidade','unidades'],c:'Proteínas',q:'Ovos'},
 tofu:{n:'Tofu firme',v:[120,13,3,7,.8],pr:1,f:['soja'],c:'Proteínas'},
 pts:{n:'Proteína de soja seca',v:[320,50,30,1.5,17.5],pr:1,f:['soja'],c:'Proteínas'},
 queijo:{n:'Queijo minas frescal',v:[264,17.4,3.2,20.2,0],pr:1,f:['leite'],c:'Laticínios e bebidas'},
 iogurte:{n:'Iogurte natural',v:[51,4.1,1.9,3,0],pr:1,f:['leite'],c:'Laticínios e bebidas'},
 bsoja:{n:'Bebida de soja sem açúcar',v:[45,3.3,3.5,1.8,.4],pr:1,f:['soja'],c:'Laticínios e bebidas'},
 banana:{n:'Banana',v:[98,1.3,26,.1,2],u:[70,'unidade','unidades'],c:'Frutas e verduras'},
 maca:{n:'Maçã',v:[56,.3,15.2,0,1.3],u:[130,'unidade','unidades'],c:'Frutas e verduras'},
 laranja:{n:'Laranja',v:[37,1,8.9,.1,.8],u:[140,'unidade','unidades'],c:'Frutas e verduras'},
 mamao:{n:'Mamão',v:[40,.5,10.4,.1,1],c:'Frutas e verduras'},
 abacate:{n:'Abacate',v:[96,1.2,6,8.4,6.3],c:'Frutas e verduras'},
 batata:{n:'Batata-doce cozida',v:[77,.6,18.4,.1,2.2],cr:1.1,c:'Frutas e verduras',q:'Batata-doce'},
 mandioca:{n:'Mandioca cozida',v:[125,.6,30.1,.3,1.6],c:'Frutas e verduras',q:'Mandioca'},
 abobora:{n:'Abóbora cozida',v:[48,1.4,10.8,.7,2.5],cr:1.1,c:'Frutas e verduras',q:'Abóbora'},
 brocolis:{n:'Brócolis cozido',v:[25,2.1,4.4,.5,3.4],cr:1.1,c:'Frutas e verduras',q:'Brócolis'},
 tomate:{n:'Tomate',v:[15,1.1,3.1,.2,1.2],c:'Frutas e verduras'},
 folhas:{n:'Folhas verdes',v:[11,1.3,1.7,.2,1.8],c:'Frutas e verduras'},
 cenoura:{n:'Cenoura',v:[34,1.3,7.7,.2,3.2],c:'Frutas e verduras'},
 couve:{n:'Couve refogada',v:[90,1.7,8.7,6.6,5.7],cr:1.4,c:'Frutas e verduras',q:'Couve'},
 azeite:{n:'Azeite',v:[884,0,0,100,0],c:'Outros'},
 pasta:{n:'Pasta de amendoim',v:[588,25,20,50,7],f:['nozes'],c:'Outros'},
 castanha:{n:'Castanha de caju',v:[570,18.5,29.1,46.3,3.7],f:['nozes'],c:'Outros'},
 linhaca:{n:'Linhaça triturada',v:[495,14.1,43.3,32.3,33.5],c:'Outros'}
};
/* s: c café, r refeição principal, l lanche · t: minutos com as bases prontas · i: gramas para uma pessoa. O preparo está em receitas.js */
const REF = [
 {id:'c1',t:10,s:'c',n:'Ovos mexidos com pão e mamão',i:{ovo:150,pao:50,mamao:150,azeite:3}},
 {id:'c2',t:8,s:'c',n:'Iogurte com aveia e banana',i:{iogurte:300,aveia:40,banana:70,pasta:15}},
 {id:'c3',t:12,s:'c',n:'Tapioca com ovo, queijo e tomate',i:{tapioca:60,linhaca:10,ovo:100,queijo:30,tomate:80}},
 {id:'c4',t:20,s:'c',n:'Cuscuz com ovos e mamão',i:{cuscuz:180,ovo:150,mamao:100}},
 {id:'c5',t:10,s:'c',n:'Tapioca com frango e salada',i:{tapioca:60,linhaca:10,frango:80,tomate:50,folhas:30,azeite:3}},
 {id:'c6',t:10,s:'c',n:'Mingau de aveia com banana',i:{bsoja:350,aveia:50,banana:70,pasta:20}},
 {id:'c7',t:12,s:'c',n:'Tofu mexido com pão',i:{tofu:200,pao:75,tomate:80,azeite:5}},
 {id:'c8',t:20,s:'c',n:'Cuscuz com grão-de-bico e abacate',i:{cuscuz:150,grao:130,abacate:60,tomate:60}},
 {id:'r1',t:25,s:'r',n:'Frango, arroz, feijão e brócolis',i:{frango:140,arroz:150,feijao:120,brocolis:100,azeite:8}},
 {id:'r2',t:20,s:'r',n:'Patinho com mandioca e couve',i:{patinho:120,mandioca:160,couve:80,tomate:80,azeite:4}},
 {id:'r3',t:30,s:'r',n:'Tilápia com batata-doce e feijão',i:{tilapia:160,batata:200,feijao:100,tomate:60,folhas:40,azeite:10}},
 {id:'r4',t:30,s:'r',n:'Macarrão integral à bolonhesa',i:{patinho:110,macarrao:190,tomate:200,cenoura:50,azeite:6}},
 {id:'r5',t:25,s:'r',n:'Curry de grão-de-bico com tofu',i:{tofu:170,grao:100,arroz:120,brocolis:100,tomate:80,azeite:5}},
 {id:'r6',t:25,s:'r',n:'Lentilha com arroz, ovos e couve',i:{lentilha:170,arroz:120,ovo:100,couve:80,azeite:4}},
 {id:'r7',t:30,s:'r',n:'Macarrão com bolonhesa de soja',i:{pts:45,macarrao:190,tomate:200,cenoura:50,azeite:9}},
 {id:'r8',t:10,s:'r',n:'Salada de atum com grão-de-bico',i:{atum:120,grao:130,tomate:80,folhas:50,cenoura:50,azeite:10}},
 {id:'r9',t:25,s:'r',n:'Omelete com batata-doce e salada',i:{ovo:150,batata:220,queijo:40,tomate:60,folhas:40,azeite:5}},
 {id:'r10',t:30,s:'r',n:'Escondidinho de frango',i:{frango:130,mandioca:200,tomate:100,cenoura:50,azeite:8}},
 {id:'r11',t:25,s:'r',n:'Feijão preto com soja, arroz e couve',i:{pts:35,preto:180,arroz:120,couve:80,azeite:4}},
 {id:'r12',t:30,s:'r',n:'Lentilha com abóbora e arroz',i:{lentilha:280,arroz:100,abobora:120,couve:60}},
 {id:'r13',t:12,s:'r',n:'Prato de feijão, grão-de-bico e mandioca',i:{feijao:200,grao:120,mandioca:80,tomate:80,folhas:40,azeite:6}},
 {id:'l1',t:3,s:'l',n:'Iogurte com maçã e castanha',i:{iogurte:200,maca:130,castanha:10}},
 {id:'l2',t:2,s:'l',n:'Banana com pasta de amendoim',i:{banana:70,pasta:20}},
 {id:'l3',t:13,s:'l',n:'Ovos cozidos e maçã',i:{ovo:100,maca:130}},
 {id:'l4',t:8,s:'l',n:'Homus com cenoura',i:{grao:90,cenoura:100,azeite:4}},
 {id:'l5',t:5,s:'l',n:'Sanduíche de frango',i:{frango:60,pao:50,tomate:30,folhas:15}},
 {id:'l6',t:3,s:'l',n:'Vitamina de soja com banana',i:{bsoja:300,banana:70,aveia:15}},
 {id:'l7',t:3,s:'l',n:'Queijo minas com mamão',i:{queijo:50,mamao:150}},
 {id:'l8',t:4,s:'l',n:'Creme de abacate com banana e linhaça',i:{abacate:100,banana:70,linhaca:10}},
 {id:'c9',mais:['abacate',140],t:10,s:'c',lc:1,n:'Omelete com queijo e abacate',i:{ovo:150,queijo:40,abacate:80,tomate:60}},
 {id:'c10',mais:['castanha',35],t:5,s:'c',lc:1,n:'Iogurte com castanhas, mamão e linhaça',i:{iogurte:300,castanha:20,mamao:80,linhaca:10}},
 {id:'c11',mais:['abacate',140],t:12,s:'c',lc:1,n:'Tofu mexido com abacate e tomate',i:{tofu:220,abacate:90,tomate:100,azeite:5}},
 {id:'c12',t:10,s:'c',md:1,n:'Pão com tomate, azeite e ovos',i:{pao:75,ovo:100,tomate:80,azeite:8}},
 {id:'r14',mais:['abacate',120],t:25,s:'r',lc:1,n:'Frango com brócolis e abacate',i:{frango:170,brocolis:180,abacate:90,tomate:50,folhas:30,azeite:10}},
 {id:'r15',mais:['azeite',22],t:30,s:'r',lc:1,md:1,n:'Tilápia ao forno com couve e abóbora',i:{tilapia:200,couve:120,abobora:120,tomate:80,azeite:14}},
 {id:'r16',mais:['azeite',20],t:30,s:'r',lc:1,n:'Patinho com abóbora e couve',i:{patinho:150,abobora:180,couve:100,tomate:60,azeite:8}},
 {id:'r17',mais:['azeite',20],t:15,s:'r',lc:1,md:1,n:'Salada de atum com ovo e brócolis',i:{atum:120,ovo:100,brocolis:100,tomate:80,folhas:60,cenoura:50,azeite:14}},
 {id:'r18',mais:['castanha',35],t:20,s:'r',lc:1,n:'Tofu dourado com legumes',i:{tofu:260,brocolis:150,cenoura:80,castanha:15,azeite:10}},
 {id:'r19',t:20,s:'r',md:1,n:'Tilápia com grão-de-bico e salada',i:{tilapia:170,grao:130,tomate:100,folhas:60,azeite:12}},
 {id:'r20',t:20,s:'r',md:1,n:'Macarrão integral com atum e tomate',i:{macarrao:190,atum:120,tomate:200,azeite:12}},
 {id:'l9',mais:['castanha',30],t:3,s:'l',lc:1,md:1,n:'Queijo com castanhas e tomate',i:{queijo:50,castanha:15,tomate:80}},
 {id:'l10',mais:['abacate',120],t:13,s:'l',lc:1,n:'Ovos cozidos com abacate',i:{ovo:100,abacate:70}},
 {id:'l11',mais:['azeite',14],t:5,s:'l',lc:1,n:'Tofu temperado com cenoura',i:{tofu:120,cenoura:80,azeite:4}}
];
const DICAS = ['Hoje conta aparecer. Um treino curto feito vale mais que um perfeito adiado.','Deixe a roupa de treino à vista antes de dormir. Menos decisões, menos desculpas.','Conte as repetições só quando a forma estiver boa. As outras não treinam o que você quer.','Dor muscular leve até dois dias depois é comum no começo. Dor aguda ou na articulação é sinal para parar.','Prenda o treino a algo que você já faz, como o café da manhã.','Descer devagar é metade do exercício. Tente 2 segundos na descida.','Primeira semana fechando. Repare no que facilitou e repita.','Se a semana apertar, faça só o primeiro bloco do treino. Manter o hábito vem antes do volume.','Proteína em todas as refeições é mais fácil que tentar compensar à noite.','Respire: solte o ar na parte difícil do movimento.','Dormir bem ajuda na recuperação. Tente um horário fixo para deitar hoje.','O peso oscila de um dia para o outro por água e sal. Olhe a tendência da semana.','Caminhar nos dias livres ajuda a recuperar sem cansar.','Metade do desafio. Compare as cargas de hoje com as do primeiro dia.','Semana de maior volume. Descanse o intervalo inteiro.','Se a técnica cair, troque pela versão mais fácil e termine a série.','Prepare hoje a proteína de amanhã. Decidir com fome costuma dar errado.','Ombros longe das orelhas. Vale para flexão, prancha e barra.','Um dia ruim não desfaz a semana. Volte na próxima refeição ou no próximo treino.','Beba água antes de sentir sede, principalmente em dia de calor.','Três semanas. Escreva em uma linha o que mudou na sua rotina.','Última semana: menos séries, movimentos mais difíceis.','Pense no movimento antes de começar a série. Ajuda na coordenação.','Coma algo leve com carboidrato 1 a 2 horas antes se costuma treinar sem energia.','Chame alguém para treinar junto uma vez esta semana.','Aqueça bem antes do reteste. Frio, você rende menos.','Durma cedo hoje e chegue descansado ao final do desafio.','Último dia. O que você quer manter nas próximas quatro semanas?'];


/* trocas para quando bater vontade */
const TROCAS = {
 doce:['Doces',['Banana amassada com canela e pasta de amendoim','Iogurte natural com fruta e um pouco de mel','Um quadradinho de chocolate depois do almoço, sentado à mesa']],
 salgado:['Salgadinhos',['Pipoca feita na panela, com pouco óleo','Grão-de-bico tostado com páprica','Cenoura e pepino com homus']],
 fast:['Lanches e fast food',['Hambúrguer de patinho feito em casa, com salada','Sanduíche de frango com pão integral','Se for pedir, escolha um item e troque o refrigerante por água']],
 refri:['Refrigerante',['Água com gás, gelo e limão','Chá gelado sem açúcar','Comece trocando um copo por dia']]
};
/* um hábito por semana, escolhido pelas respostas */
const HABITOS = {
 tedio:['Pausa antes de beliscar','Antes de comer fora de hora, beba água e espere 10 minutos. Se a fome continuar, coma.'],
 noite:['Jantar que sustenta','Coloque proteína no jantar e deixe um lanche leve já definido para a noite.'],
 pular:['Nenhuma refeição pulada','Deixe pronto o que você mais costuma pular. Vale repetir o de ontem.'],
 rapido:['Vinte minutos à mesa','Faça uma refeição do dia sem tela e sem pressa.'],
 agua:['Água à vista','Deixe uma garrafa cheia no lugar onde você passa mais tempo.'],
 sono:['Hora de deitar fixa','Escolha um horário e deixe o celular fora da cama.'],
 passos:['Dez minutos a pé','Caminhe 10 minutos depois de uma refeição.'],
 roupa:['Roupa separada','Deixe a roupa de treino à vista na noite anterior.']
};
const NMUSC = {peito:'peito',triceps:'tríceps',ombros:'ombros',costas:'costas',biceps:'bíceps',abdomen:'abdômen',lombar:'lombar',gluteos:'glúteos',quadriceps:'coxas',posterior:'parte de trás das coxas',panturrilha:'panturrilhas',folego:'fôlego',quadril:'quadril',coluna:'coluna'};
/* duração dos vídeos explicativos, em segundos (arquivos em v/) */
const VID = {abdominal:31,afundo:31,agachamento:30,anjoParede:32,anjoReverso:33,bulgaro:34,burpee:31,cadeira:30,circulos:32,crianca:26,deadbug:32,declinada:30,escalador:27,flexao:33,flexor:28,gato:29,hollow:26,inclinada:34,joelhos:31,lateral:26,marcha:27,mochila:30,negativa:29,panturrilha:28,paralelas:32,parede:33,pausa:36,pike:31,polSem:32,polichinelo:29,ponte:32,ponteUni:30,posterior:29,prancha:28,pranchaJ:29,pronada:32,salto:31,superman:31,supinada:30,suspensao:27,toque:29,tricepsBanco:32};
