/* ===== Quiz do descanso =====
 [id, tema, pergunta, [certa, errada, errada], explicação, 1 = só para quem usa a academia]
 Os id ficam gravados no histórico: pode acrescentar perguntas, não renomeie nem reaproveite um id. A primeira opção é sempre a certa; a tela embaralha. */
const QZ=[
 ['m1','Músculos','Na flexão, qual músculo mais ajuda o peito?',['Tríceps','Bíceps','Panturrilha'],'O tríceps estende o cotovelo e divide o esforço com o peito e a frente dos ombros.'],
 ['m2','Músculos','Qual é o maior músculo do corpo?',['Glúteo máximo','Bíceps','Peitoral maior'],'Ele estende o quadril quando você sobe escadas ou levanta da cadeira.'],
 ['m3','Músculos','O que o bíceps faz?',['Dobra o cotovelo','Estica o cotovelo','Dobra o joelho'],'Ele também ajuda a virar a palma da mão para cima. Quem estica o cotovelo é o tríceps.'],
 ['m4','Músculos','Quantos músculos formam o quadríceps?',['Quatro','Dois','Três'],'O reto femoral e os três vastos. Juntos, eles estendem o joelho.'],
 ['m5','Músculos','Qual músculo mais puxa o corpo na barra fixa?',['Grande dorsal','Peitoral maior','Quadríceps'],'Ele leva o braço para baixo e para trás, com ajuda do bíceps.'],
 ['m6','Músculos','A ponte no chão trabalha principalmente…',['Os glúteos','O peito','As panturrilhas'],'A parte de trás das coxas ajuda a estender o quadril.'],
 ['m7','Músculos','Qual destes exercícios é de puxar?',['Remada','Flexão','Agachamento'],'Puxar trabalha costas e bíceps. Empurrar trabalha peito, ombros e tríceps.'],
 ['m8','Músculos','Para que serve o manguito rotador?',['Estabilizar o ombro','Dobrar o joelho','Girar o pescoço'],'São quatro músculos pequenos que mantêm o osso do braço centrado no ombro.'],
 ['m9','Músculos','Qual músculo comanda a respiração?',['Diafragma','Trapézio','Reto abdominal'],'Ele fica entre o tórax e o abdômen e desce quando você inspira.'],
 ['m10','Músculos','A panturrilha tem o gastrocnêmio e mais qual músculo?',['Sóleo','Deltoide','Sartório'],'O sóleo fica por baixo e trabalha muito quando o joelho está dobrado.'],
 ['m11','Músculos','Na prancha, o que o abdômen faz?',['Impede a lombar de ceder','Dobra o tronco para a frente','Gira o quadril para os lados'],'É uma força parada: o músculo trabalha sem mudar de comprimento.'],
 ['m12','Músculos','O deltoide cobre qual parte do corpo?',['O ombro','A coxa','A barriga'],'Ele tem três partes: frente, lado e trás. Por isso há exercícios diferentes para cada uma.'],
 ['t1','Técnica','Na flexão, qual ângulo costuma ser melhor entre braço e tronco?',['Cerca de 45 graus','Cerca de 90 graus','Cerca de 120 graus'],'Com o cotovelo muito aberto, o ombro recebe mais carga.'],
 ['t2','Técnica','No agachamento, para onde vão os joelhos?',['Na direção dos pés','Um contra o outro','Para trás do quadril'],'Joelho e ponta do pé apontam para o mesmo lado, do começo ao fim.'],
 ['t3','Técnica','O que é uma repetição em reserva?',['Uma que você ainda faria','Uma que não contou','Uma feita pela metade'],'Parar com 2 ou 3 sobrando mantém a técnica e já dá resultado.'],
 ['t4','Técnica','Por que descer o peso devagar?',['Para o músculo trabalhar na volta','Para gastar menos energia','Para descansar entre as repetições'],'Na descida, o músculo freia o movimento. Soltar o peso joga esse estímulo fora.'],
 ['t5','Técnica','Quando soltar o ar em um exercício de força?',['Na parte mais difícil','Só depois da série','Antes de começar'],'Ajuda a manter o tronco firme sem prender a respiração por muito tempo.'],
 ['t6','Técnica','Qual sinal mostra que é hora de parar a série?',['A técnica começou a cair','O músculo esquentou','Você começou a suar'],'Repetição com forma ruim treina o movimento errado e aumenta o risco de lesão.'],
 ['t7','Técnica','Qual flexão é mais fácil?',['Com as mãos no banco','Com os pés no banco','Com as mãos no chão'],'Quanto mais alto o tronco, menos peso vai para os braços.'],
 ['t8','Técnica','O que prepara melhor para um treino de força?',['Movimentos leves e uma série fácil','Um banho quente e demorado','Ficar parado até a hora'],'Aquecer com o próprio movimento eleva a temperatura e ajusta a coordenação.'],
 ['t9','Técnica','Alongar parado por mais de um minuto logo antes da força pode…',['Reduzir um pouco a força','Dobrar a força','Evitar qualquer lesão'],'Deixe os alongamentos longos para depois do treino ou para outro horário.'],
 ['t10','Técnica','Sem equipamento, como deixar a flexão mais difícil?',['Elevando os pés','Abrindo os olhos','Apoiando os joelhos'],'Mudar a posição do corpo muda o peso que vai para os braços.'],
 ['t11','Técnica','Na prancha, onde ficam os cotovelos?',['Embaixo dos ombros','Na frente da cabeça','Ao lado do quadril'],'Nessa posição, os ombros sustentam o corpo com menos esforço extra.'],
 ['d1','Descanso','Quanto descansar entre séries bem pesadas?',['2 minutos ou mais','15 segundos','30 segundos'],'Mais descanso ajuda a manter a carga nas séries seguintes.'],
 ['d2','Descanso','Quando o músculo se reconstrói e cresce?',['Entre os treinos','No aquecimento','Na última série'],'O treino dá o estímulo. Comida, sono e dias mais leves fazem o resto.'],
 ['d3','Descanso','Quantas horas de sono se recomendam para a maioria dos adultos?',['7 a 9 horas','4 a 5 horas','11 a 12 horas'],'É a faixa da National Sleep Foundation para quem tem de 18 a 64 anos.'],
 ['d4','Descanso','A dor muscular que aparece um dia depois do treino…',['É comum e passa em dias','É sempre uma lesão','Prova que o treino foi bom'],'Ela é maior quando o estímulo é novo. Dor aguda ou na articulação é outra coisa: pare.'],
 ['d5','Descanso','O ácido lático causa a dor do dia seguinte?',['Não, ele sai em pouco tempo','Sim, fica dias no músculo','Só em quem corre'],'O lactato volta ao normal em cerca de uma hora. A dor vem do esforço mecânico nas fibras.'],
 ['d6','Descanso','Cada grande grupo muscular deve treinar pelo menos…',['2 vezes por semana','1 vez por mês','7 vezes por semana'],'É o mínimo indicado pela OMS e pelo Colégio Americano de Medicina do Esporte.'],
 ['d7','Descanso','No dia livre, o que mais ajuda a recuperar?',['Uma caminhada leve','Repetir o treino pesado','Pular as refeições'],'Movimento leve mantém o corpo ativo sem somar cansaço.'],
 ['c1','Comida','Quantas calorias tem 1 grama de proteína?',['4','7','9'],'O carboidrato também tem 4. O álcool tem 7 e a gordura, 9.'],
 ['c2','Comida','Qual destes tem mais proteína em 100 g?',['Peito de frango','Arroz cozido','Banana'],'O frango grelhado passa de 30 g. O arroz fica perto de 2,5 g.'],
 ['c3','Comida','Por que arroz com feijão é uma boa dupla?',['Um completa a proteína do outro','Juntos, não têm calorias','Um tira a gordura do outro'],'O arroz tem pouca lisina e o feijão tem bastante. Com a metionina é o contrário.'],
 ['c4','Comida','Qual cor de urina costuma indicar boa hidratação?',['Amarelo-claro','Amarelo-escuro','Alaranjado'],'Alguns remédios e vitaminas mudam a cor. Na dúvida, fale com um profissional.'],
 ['c5','Comida','O que mais repõe a energia guardada no músculo?',['Carboidrato','Cafeína','Sal'],'Ele vira glicogênio, o combustível que o músculo usa nos treinos.'],
 ['c6','Comida','Quanta fibra por dia a OMS indica para adultos?',['Pelo menos 25 g','No máximo 5 g','Mais de 90 g'],'Feijão, aveia, frutas e verduras ajudam a chegar lá.'],
 ['c7','Comida','Para ganhar músculo, quanta proteína por dia costuma bastar?',['1,6 g por quilo de peso','0,2 g por quilo de peso','6 g por quilo de peso'],'Acima disso, o ganho extra tende a ser pequeno para a maioria das pessoas.'],
 ['c8','Comida','Onde fica a maior parte da proteína do ovo?',['Na clara','Na gema','Na casca'],'São cerca de 3,6 g na clara e 2,7 g na gema. A gema concentra vitaminas e gorduras.'],
 ['c9','Comida','Qual destas gorduras é a melhor escolha para o dia a dia?',['Azeite','Gordura hidrogenada','Margarina dura'],'O azeite é rico em gordura monoinsaturada.'],
 ['c10','Comida','O que a cafeína faz no treino?',['Diminui a sensação de esforço','Constrói músculo sozinha','Substitui uma noite de sono'],'O efeito varia de pessoa para pessoa. À noite, ela pode atrapalhar o sono.'],
 ['c11','Comida','Suar mais significa queimar mais gordura?',['Não, o suor é água','Sim, sempre','Só com roupa grossa'],'O peso que sai com o suor volta quando você bebe água.'],
 ['c12','Comida','Comer carboidrato à noite engorda?',['Só se o dia passar do gasto','Sim, depois das 18 horas','Sim, qualquer quantidade'],'O que pesa é o total do dia, e não o horário.'],
 ['c13','Comida','Qual destas frutas tem mais gordura boa?',['Abacate','Maçã','Melancia'],'A maior parte da gordura do abacate é monoinsaturada, como a do azeite.'],
 ['c14','Comida','Qual destes é fonte de proteína vegetal?',['Lentilha','Tapioca','Azeite'],'Feijões, grão-de-bico, soja e lentilha são as principais.'],
 ['c15','Comida','Água gelada durante o treino faz mal?',['Não, ajuda no calor','Sim, trava o músculo','Sim, endurece a gordura'],'Em dia quente, ela ajuda a controlar a temperatura do corpo.'],
 ['c16','Comida','Em 100 g, qual tem mais calorias?',['Azeite','Pão','Batata-doce cozida'],'O azeite tem cerca de 884 kcal, porque é gordura pura. Uma colher já faz diferença.'],
 ['v1','Mito ou verdade','Abdominal todo dia tira a gordura da barriga?',['Mito','Verdade','Só em jejum'],'Ele fortalece o músculo. A gordura sai do corpo todo, conforme o gasto e a alimentação.'],
 ['v2','Mito ou verdade','Quem treina com peso fica musculoso em poucas semanas?',['Mito','Verdade','Só as mulheres'],'Ganhar músculo leva meses, com treino e comida voltados para isso.'],
 ['v3','Mito ou verdade','O músculo vira gordura quando a pessoa para de treinar?',['Mito','Verdade','Só depois dos 40 anos'],'São tecidos diferentes. Um diminui sem treino e o outro cresce se sobrar comida.'],
 ['v4','Mito ou verdade','Sem dor não há resultado?',['Mito','Verdade','Só para iniciantes'],'Dá para evoluir sem ficar dolorido. Dor não mede a qualidade do treino.'],
 ['v5','Mito ou verdade','O peso do corpo também constrói músculo?',['Verdade','Mito','Só em crianças'],'O que conta é o esforço perto do limite, com boa técnica.'],
 ['v6','Mito ou verdade','Pessoas idosas ganham força com treino?',['Verdade','Mito','Só até os 60 anos'],'O ganho acontece em qualquer idade e ajuda a prevenir quedas.'],
 ['v7','Mito ou verdade','É preciso ir até não aguentar mais em toda série?',['Mito','Verdade','Só nas pernas'],'A revisão de 2026 do Colégio Americano de Medicina do Esporte não viu ganho consistente nisso.'],
 ['v8','Mito ou verdade','Agachar estraga joelhos saudáveis?',['Mito','Verdade','Só com tênis'],'Com técnica e carga adequadas, o agachamento fortalece a região.'],
 ['b1','Corpo','Na flexão completa, quanto do peso do corpo vai para as mãos?',['Cerca de 64%','Cerca de 20%','Cerca de 100%'],'Com os joelhos no chão, cai para perto de 49%.'],
 ['b2','Corpo','Quantos ossos tem um adulto?',['206','106','306'],'Um bebê nasce com mais, e vários se juntam durante o crescimento.'],
 ['b3','Corpo','Qual é a faixa comum de batimentos em repouso?',['60 a 100 por minuto','20 a 40 por minuto','130 a 160 por minuto'],'Quem treina com frequência pode ficar abaixo de 60 e estar bem.'],
 ['b4','Corpo','Depois de meses de treino, o coração em repouso costuma…',['Bater mais devagar','Bater mais rápido','Parar de mudar'],'Ele passa a mandar mais sangue em cada batida.'],
 ['b5','Corpo','Por que a força sobe antes de o músculo crescer?',['O cérebro aprende o movimento','O osso fica mais leve','A gordura vira músculo'],'Nas primeiras semanas, o sistema nervoso passa a usar melhor as fibras que você já tem.'],
 ['b6','Corpo','Quanta atividade moderada por semana a OMS indica a adultos?',['150 a 300 minutos','10 a 20 minutos','900 a 1.000 minutos'],'Mais dois dias de exercícios de força. Dividir em blocos curtos também vale.'],
 ['b7','Corpo','Como saber se o esforço é moderado?',['Dá para falar, mas não cantar','Não dá para falar nada','Dá para cantar à vontade'],'É o teste da fala, usado pelo CDC.'],
 ['b8','Corpo','Qual é o maior órgão do corpo?',['Pele','Fígado','Pulmão'],'Em um adulto, ela passa de um metro e meio quadrado.'],
 ['b9','Corpo','O que o treino de força faz com os ossos?',['Ajuda a mantê-los fortes','Deixa mais frágeis','Não muda nada'],'O osso responde à carga. Isso conta mais ainda com o passar dos anos.'],
 ['b10','Corpo','Por que o exercício ajuda a controlar o açúcar do sangue?',['O músculo usa a glicose','O suor leva o açúcar','A digestão para'],'O efeito continua por horas depois do treino.'],
 ['b11','Corpo','Quantas cavidades tem o coração?',['Quatro','Duas','Três'],'Dois átrios recebem o sangue e dois ventrículos mandam para fora.'],
 ['b12','Corpo','Mais ou menos quanto do corpo de um adulto é água?',['60%','20%','90%'],'Varia com a idade e com a quantidade de músculo, que guarda mais água que a gordura.'],
 ['b13','Corpo','Um quilômetro a pé dá cerca de quantos passos?',['1.400','300','6.000'],'Depende da altura e do ritmo. Pernas mais longas dão menos passos.'],
 ['b14','Corpo','O que dá energia em um esforço máximo de poucos segundos?',['Creatina fosfato','Gordura da barriga','Ar dos pulmões'],'A reserva é pequena e volta em poucos minutos. É por isso que o descanso conta.'],
 ['h1','Curiosidade','Em grego, a palavra calistenia junta…',['Beleza e força','Corpo e água','Salto e corrida'],'Vem de kallos, beleza, e sthenos, força.'],
 ['h2','Curiosidade','De onde vem o nome burpee?',['De um fisiologista','De uma cidade','De uma marca de tênis'],'Royal Burpee criou o teste nos Estados Unidos, nos anos 1930.'],
 ['h3','Curiosidade','Qual esporte olímpico usa barra fixa e paralelas?',['Ginástica artística','Natação','Esgrima'],'Muitos movimentos da calistenia vêm de lá.'],
 ['h4','Curiosidade','Quanto tempo leva, em média, para um hábito ficar automático?',['Cerca de 66 dias','Exatos 7 dias','Exatos 21 dias'],'Foi a média de um estudo de Londres, com casos de 18 a 254 dias. Falhar um dia não atrapalhou.'],
 ['h5','Curiosidade','O que mais ajuda a não faltar ao treino?',['Dia e hora marcados','Esperar a vontade','Comprar roupa nova'],'Decidir antes tira uma escolha do caminho.'],
 ['g1','Academia','Qual aparelho trabalha a parte de trás da coxa?',['Mesa flexora','Cadeira extensora','Supino'],'Flexora dobra o joelho. Extensora estica o joelho e trabalha a frente da coxa.',1],
 ['g2','Academia','Quando é hora de aumentar a carga?',['Quando todas as séries saem bem','Em toda série, sempre','Só depois de um ano'],'Suba o menor passo possível e veja se a técnica continua boa.',1],
 ['g3','Academia','No leg press, o que não pode sair do encosto?',['O quadril','O peito do pé','O cotovelo'],'Se ele levanta, a lombar curva sob carga. Desça um pouco menos.',1],
 ['g4','Academia','O que fazer na primeira vez em um aparelho?',['Uma série bem leve','A carga máxima','Pular o ajuste do banco'],'Serve para acertar o banco, a posição e o movimento.',1],
 ['g5','Academia','Na puxada na polia, para onde vai a barra?',['Para perto do peito','Para trás da nuca','Para cima da cabeça'],'Atrás da nuca, o ombro fica em uma posição mais exigente, sem ganho extra.',1],
 ['g6','Academia','Para que servem as travas laterais do suporte de agachamento?',['Segurar a barra em uma falha','Deixar a barra mais leve','Guardar a toalha'],'Regule logo abaixo do ponto mais baixo da sua descida.',1],
 ['g7','Academia','Quanto pesa a barra olímpica masculina, sem anilhas?',['20 kg','8 kg','35 kg'],'A feminina tem 15 kg. Some a barra quando anotar a carga.',1],
 ['g8','Academia','Aparelho ou peso livre: qual funciona melhor para ganhar força?',['Os dois funcionam','Só o peso livre','Só o aparelho'],'O que mais conta é treinar com frequência e subir o esforço aos poucos.',1],
 ['g9','Academia','Qual é a vantagem dos halteres sobre a barra?',['Cada braço trabalha sozinho','Eles não cansam','Dispensam técnica'],'Ajuda a notar e corrigir diferença de força entre os lados.',1],
 ['g10','Academia','Fazer calistenia e academia no mesmo dia pede…',['Dividir o volume entre os dois','Dobrar todas as séries','Cortar o jantar'],'Por isso o app monta um treino de academia mais curto nesses dias.',1]
];
/* ---- escolha da pergunta: primeiro as novas, depois as que a pessoa errou ---- */
const quizOn=()=>P().quiz!==0;
function pesoQz(h,hj){ if(!h) return 6; const [c,e,d,ok]=h, n=d?entre(d,hj):99; return ok?n>=7?1:.02:n>=1?8:.05; }
function sorteiaQz(r=Math.random()){ const H=(D.quiz||{}).q||{}, hj=hoje(), ac=T?.g||P().gUso&&P().gUso!=='nao', l=QZ.filter(q=>(!q[5]||ac)&&!T?.qv[q[0]]).map(q=>[q,pesoQz(H[q[0]],hj)]); if(!l.length) return null; let s=l.reduce((a,x)=>a+x[1],0)*r; for(const [q,p] of l){ s-=p; if(s<=0) return q; } return l[l.length-1][0]; }
function novaQz(){ const q=sorteiaQz(); if(!q) return null; const o=[0,1,2]; for(let i=2;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [o[i],o[j]]=[o[j],o[i]]; } T.qv[q[0]]=1; return {id:q[0],o}; }
/* aparece nos descansos entre séries do mesmo exercício; na troca de exercício, a tela mostra o que vem */
function perguntaT(x,pr){ if(!quizOn()||x.v<30||!(pr?.n>1)) return false; if(!T.qz) T.qz=novaQz(); return !!T.qz; }
const placarQz=()=>{ const a=dia(hoje()).quiz; return a&&a[1]?`${a[0]} de ${a[1]} hoje`:''; };
function cartaoQuiz(){ const z=T.qz, q=QZ.find(x=>x[0]===z.id), f=z.r!==undefined, ok=f&&z.o[z.r]===0;
  return `<div class="lin"><span class="sub">Quiz: ${q[1].toLowerCase()}</span><span class="sub num">${placarQz()}</span></div><h2>${q[2]}</h2><div class="qo" role="group" aria-label="Respostas">${z.o.map((k,i)=>f&&k&&i!==z.r?'':`<button data-a="qzr" data-v="${i}" ${f?'disabled':''} class="${f?k===0?'certa':i===z.r?'errada':'':''}"><span>${q[3][k]}</span>${f&&(k===0||i===z.r)?`<em>${k===0?'certa':'sua resposta'}</em>`:''}</button>`).join('')}</div>${f?`<p class="qe" role="status"><b>${ok?'Isso mesmo.':'Não é essa.'}</b> ${q[4]}</p><button class="b2" data-a="qzm">Outra pergunta</button>`:''}`; }
const pintaQz=()=>{ const e=$('#qz'); if(e) e.innerHTML=cartaoQuiz(); };
Object.assign(AC,{
 qzr(b){ const z=T.qz; if(!z||z.r!==undefined) return; z.r=+b.dataset.v; const ok=z.o[z.r]===0?1:0, h=hoje(), H={...((D.quiz||{}).q||{})}, a=H[z.id]||[0,0], t=dia(h).quiz||[0,0]; H[z.id]=[a[0]+ok,a[1]+1-ok,h,ok]; salva('quiz',{q:H}); muda(h,{quiz:[t[0]+ok,t[1]+1]}); T.qa=[T.qa[0]+ok,T.qa[1]+1]; bip(ok?1040:330,.15); pintaQz(); },
 qzm(){ T.qz=novaQz(); if(T.qz) pintaQz(); else desT(); },
 quizL(){ salva('perfil',{...P(),quiz:quizOn()?0:1}); tela(); }, autoL(){ salva('perfil',{...P(),auto:P().auto?0:1}); tela(); }
});
