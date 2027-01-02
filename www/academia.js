/* ===== Exercícios de academia =====
 Mesmos campos de EX (dados.js), mais:
 eq: o que precisa ter na academia · nv: experiência mínima (0 a 2) · al:1 fica fora do plano suave · ge:1 fica fora na gestação
 cg: carga [passo em kg, parte do peso corporal para começar leve, do que é o número] · ds: descanso em segundos
 pf: pose em função de u (0 = começo, 1 = fim da primeira fase) ou pc: pose em função do ciclo (0 a 1) · q: desenho do aparelho · cx: espaço que ele ocupa */
{
const M=(a,b,u)=>Array.isArray(a)?a.map((x,i)=>x+(b[i]-x)*u):a+(b-a)*u, gr=Math.PI/180, po=(c,r,g)=>[c[0]+r*Math.cos(g*gr),c[1]+r*Math.sin(g*gr)];   // ângulos: 0 direita, 90 baixo, -90 cima
const par=(p,u,n,a,b)=>[p[0]+u[0]*a+n[0]*b,p[1]+u[1]*a+n[1]*b], eixo=(s,p)=>{ const u=uni(dif(s,p)); return [u,[-u[1],u[0]]]; };
/* peças: tubo, almofada, cabo, polia, anilha, halter de ponta e de lado, coluna de placas */
const tb=(a,b,r=2.1)=>membro([[a,r],[b,r]],'#17308f','#081552',.5), al=(a,b,r=5)=>membro([[a,r],[b,r]],'#e4ebff','#a9bbf2',1), cb=(a,b)=>[{d:cap(a,.65,b,.65),f:'#dbe4ff'}];
const pl=(c,r=4.2)=>[{d:circ(c,r),f:'#0b1f6b'},{d:circ(c,r*.5),f:'#9fb2ee'}], ro=(c,r=4.6)=>[{d:circ(c,r),f:'#a9bbf2'},{d:circ([c[0]-.6,c[1]-.7],r-1),f:'#e4ebff'},{d:circ(c,1.3),f:'#0b1f6b'}];
const an=(c,r=14)=>[{d:circ(c,r),f:'#09123a'},{d:circ([c[0]-.5,c[1]-.6],r-1.6),f:'#22378f'},{d:circ(c,r*.56),f:'#09123a'},{d:circ(c,r*.44),f:'#1a2c7c'},{d:circ(c,2.6),f:'#b9c8f7'}], cu=c=>[{d:circ(c,2.9),f:'#8fa6ee'},{d:circ([c[0]-.4,c[1]-.5],2.1),f:'#e4ebff'}];
const hp=(c,r=6.4)=>[{d:circ(c,r),f:'#09123a'},{d:circ([c[0]-.5,c[1]-.6],r-1.3),f:'#22378f'},{d:circ(c,2),f:'#b9c8f7'}];
const hl=(c,g=0,L=10.5,r=5.2)=>{ const a=po(c,L,g),b=po(c,-L,g),a0=po(c,L-4.6,g),b0=po(c,-L+4.6,g),v=[-Math.sin(g*gr),Math.cos(g*gr)], cab=(p,q)=>{ const k=[soma2(p,v,-r),soma2(q,v,-r),soma2(q,v,r),soma2(p,v,r)]; return `M${k.map(x=>x[0].toFixed(1)+' '+x[1].toFixed(1)).join('L')}Z`; };
  return [{d:cap(a0,1.7,b0,1.7),f:'#b9c8f7'},{d:cab(a0,a)+cab(b0,b),f:'#09123a'},{d:cab(po(c,L-3.6,g),po(c,L-1.2,g))+cab(po(c,-L+3.6,g),po(c,-L+1.2,g)),f:'#2a419f'}]; };
/* placas: as de cima sobem com o movimento (k de 0 a 1) */
const pi=(x,k,y0=34,w=20)=>{ const r=[...tb([x,y0],[x,121],1.5),...tb([x+w,y0],[x+w,121],1.5),...tb([x-1,y0],[x+w+1,y0],2),...cb([x+w/2,y0],[x+w/2,86-k*26])], n=7; let d='',e=''; for(let i=0;i<n;i++){ const s=i<3?k*26:0,y=84+i*5-s; d+=`M${x+2} ${y.toFixed(1)}h${w-4}v4h${4-w}Z`; if(i===2) e=`M${x+w/2-2} ${(y+1).toFixed(1)}h4v2h-4Z`; } return [...r,{d,f:'#09123a'},{d:e,f:'#ff9a7d'}]; };
const ch=(a,b)=>tb([a,122.6],[b,122.6],2), jt=(...l)=>l.flat();
/* poses que se repetem */
const senta=(x=84,y=88,l=-4,pe=32)=>({S:[x+l,y-Math.sqrt(1764-l*l)],P:[x,y],A:[x+pe,121]});
const sentaF=(y=88)=>({S:[100,y-42],P:[100,y],K:[88,y+5],K2:[112,y+5],A:[87,121],A2:[113,121]});
const deita=u=>({S:[136,84],P:[94,85],A:[62,121],H:[151.5,82.6]});
const bancoR=jt(al([84,97.6],[163,97.6],5),tb([92,104],[92,121]),tb([154,104],[154,121]),ch(84,100),ch(146,162));
const A_={
 /* ---- peito ---- */
 supMaq:{n:'Supino na máquina',fam:'gp',eq:'maq',nv:0,r:12,met:3.5,cg:[5,.25,'na máquina'],ds:75,m:['peito','triceps','ombros'],mao:0,e:1,k:-1,cx:[28,126,-2],
  pf:u=>({...senta(84,88,-4),W:po([80,0],58,M(74,49,u)),E:M([77.5,64],[99.5,50.5],u)}),
  q:(j,p,u)=>({t:jt(pi(32,u),tb([62,-1],[62,121],2.6),tb([62,0],[80,0],2.6),ch(30,106),tb([90,105],[90,121],2.6),al([67.5,42],[71.5,88],5),al([78,100.6],[101,100.6],5),tb([62,64],[68,64]),tb([80,0],p.W,2)),f:jt(tb(soma2(p.W,[-1,-5]),soma2(p.W,[1,5]),1.9))}),
  d:['Ajuste o banco até as manoplas ficarem na altura do peito','Costas e cabeça no encosto','Empurre sem travar os cotovelos e volte devagar'],x:'Tirar as costas do encosto para empurrar mais peso.'},
 voador:{n:'Crucifixo na máquina',fam:'gp',eq:'maq',nv:0,r:12,met:3.5,cg:[5,.2,'na máquina'],ds:60,m:['peito','ombros'],mao:0,fv:1,ev:['ombro'],cx:[50,150,-2],
  pf:u=>{ const f=M(80,-11,u), a=s=>{ const q=[100+s*8,47.5]; return [[q[0]+s*36*Math.sin(f*gr),q[1]+2.5+5*Math.cos(f*gr)],[q[0]+s*19.5*Math.sin((f+17)*gr),q[1]+5+4*Math.cos(f*gr)]]; }, [W,E]=a(-1),[W2,E2]=a(1); return {...sentaF(),W,E,W2,E2}; },
  q:(j,p,u)=>({t:jt(tb([60,2],[140,2],2.8),tb([100,2],[100,121],3),ch(66,134),al([100,42],[100,84],13),al([88,102],[112,102],5),...[[p.W,84],[p.W2,116]].map(([w,x])=>jt(tb([x,2],[w[0],w[1]-15],1.9)))),f:jt(...[p.W,p.W2].map(w=>tb([w[0],w[1]-15],[w[0],w[1]+8],1.8)))}),
  d:['Costas no encosto e cotovelos um pouco dobrados','Feche os braços em arco, até as mãos se encontrarem','Abra devagar, até sentir o peito alongar'],x:'Abrir demais e jogar o esforço para os ombros.'},
 supHalt:{n:'Supino com halteres',fam:'gp',eq:'halter',nv:1,r:12,met:3.5,cg:[1,.1,'em cada mão'],ds:75,ge:1,m:['peito','triceps','ombros'],mao:0,fr:-1,k:1,ev:['ombro'],cx:[46,170,38],
  pf:u=>({...deita(),W:M([135,46],[125,69],u),E:M([134.5,65],[117,87.5],u)}),
  q:(j,p)=>({t:jt(bancoR,hp(soma2(p.W,[3,-2]))),f:hp(p.W)}),
  d:['Pés no chão e costas apoiadas no banco','Desça os halteres ao lado do peito, com os cotovelos a 45 graus','Empurre para cima, aproximando as mãos'],x:'Descer rápido e perder o controle dos halteres.'},
 supBarra:{n:'Supino reto com barra',fam:'gp',eq:'barra',nv:2,al:1,r:10,met:5,cg:[2,.35,'com a barra'],ds:90,ge:1,m:['peito','triceps','ombros'],mao:0,fr:-1,k:1,ev:['ombro','punho'],cx:[46,176,28],
  pf:u=>({...deita(),W:M([134,45.5],[123,71],u),E:M([134.5,64.5],[115,87],u)}),
  q:(j,p)=>({t:jt(tb([166,34],[166,121],2.4),tb([166,52],[159,49],1.8),ch(156,178),bancoR,an(p.W,14)),f:cu(p.W)}),
  d:['Olhos embaixo da barra e pés firmes no chão','Desça a barra até a linha do peito, com controle','Empurre para cima, sem tirar o quadril do banco'],x:'Treinar pesado sem ninguém por perto ou sem as travas.'},
 supInc:{n:'Supino inclinado com halteres',fam:'gp',eq:'halter',nv:1,r:10,met:3.5,cg:[1,.09,'em cada mão'],ds:75,ge:1,m:['peito','ombros','triceps'],mao:0,fr:-1,k:1,ev:['ombro'],cx:[42,156,16],
  pf:u=>({S:[121.2,65.9],P:[90,94],A:[58,121],W:M([121.5,27],[108,55],u),E:M([120.5,46.5],[103,74],u)}),
  q:(j,p)=>{ const [b,n]=eixo([121.2,65.9],[90,94]); return {t:jt(tb([118,86],[112,121],2.4),tb([88,110],[88,121],2.4),ch(78,126),al(par([90,94],b,n,6,12.8),par([121.2,65.9],b,n,22,12.8),5),al([78,107],[95,107],5),hp(soma2(p.W,[3,-2]))),f:hp(p.W)}; },
  d:['Encosto do banco a cerca de 30 a 45 graus','Desça os halteres ao lado da parte alta do peito','Empurre para cima sem bater um no outro'],x:'Arquear as costas e transformar em supino reto.'},
 /* ---- costas ---- */
 puxada:{n:'Puxada na frente',fam:'gv',eq:'polia',nv:0,r:12,met:3.5,cg:[5,.3,'na polia'],ds:75,m:['costas','biceps'],mao:0,e:1,k:-1,cx:[66,148,-40],
  pf:u=>({S:[79,46.1],P:[82,88],A:[110,121],W:M([95.5,10.6],[95,52],u),E:M([88,28.5],[80.5,65.5],u)}),
  q:(j,p,u)=>({t:jt(tb([132,-36],[132,121],2.6),tb([94,-37],[134,-37],2.6),pi(122,u,-30),pl([95.5,-32]),tb([104,81],[132,81],1.8),tb([84,106],[84,121],2.6),ch(70,146),al([72,100.6],[94,100.6],5),cb([95.5,-30],soma2(p.W,[0,-3]))),f:jt(tb(soma2(p.W,[-8,2.6]),soma2(p.W,[8,-2.6]),1.6),ro([103,79.5],4.8))}),
  d:['Coxas presas no apoio e peito aberto','Puxe a barra até perto do peito, levando os cotovelos para baixo','Volte devagar até estender os braços'],x:'Puxar por trás da nuca ou balançar o tronco.'},
 remBaixa:{n:'Remada baixa na polia',fam:'gh',eq:'polia',nv:0,r:12,met:3.5,cg:[5,.3,'na polia'],ds:75,m:['costas','biceps'],mao:0,e:1,k:-1,ev:['lombar'],cx:[44,170,24],
  pf:u=>({S:M([71,57.2],[68,57],u),P:[68,99],A:[121,104],f:[2.5,-10],W:M([109.5,67],[84,80],u)}),
  q:(j,p,u)=>({t:jt(tb([156,28],[156,121],2.6),pi(146,u,28),pl([141,90]),tb([141,90],[156,90],1.8),tb([128,121],[130,84],2.8),tb([56,116],[56,121],2.4),tb([82,116],[82,121],2.4),ch(48,168),al([50,111.8],[88,111.8],5),cb(soma2(p.W,[5,1]),[141,88])),f:jt([{d:cap(soma2(p.W,[0,-3.5]),1,soma2(p.W,[7,1]),1)+cap(soma2(p.W,[0,3.5]),1,soma2(p.W,[7,1]),1)+cap(soma2(p.W,[0,-3.5]),1.3,soma2(p.W,[0,3.5]),1.3),f:'#b9c8f7'}])}),
  d:['Joelhos um pouco dobrados e coluna reta','Puxe a manopla até a cintura, aproximando as escápulas','Estenda os braços devagar, sem curvar as costas'],x:'Jogar o tronco para trás para ganhar impulso.'},
 remMaq:{n:'Remada na máquina',fam:'gh',eq:'maq',nv:0,r:12,met:3.5,cg:[5,.28,'na máquina'],ds:75,m:['costas','biceps'],mao:0,e:1,k:-1,cx:[62,162,28],
  pf:u=>({S:[85,46.3],P:[80,88],A:[110,121],W:M([123.5,56.5],[98,67],u)}),
  q:(j,p,u)=>({t:jt(pi(138,u,32),tb([126,121],[126,106],2.6),tb([103,64],[114,104],2.4),tb([82,106],[82,121],2.6),ch(68,160),al([69,100.6],[92,100.6],5),al([101.5,48],[99.5,70],4.6),tb([126,110],p.W,2)),f:tb(soma2(p.W,[-.5,-5]),soma2(p.W,[.5,5]),1.9)}),
  d:['Peito encostado no apoio e pés no chão','Puxe as manoplas levando os cotovelos para trás','Volte devagar até estender os braços'],x:'Soltar o peito do apoio para ajudar na puxada.'},
 serrote:{n:'Remada com halter',fam:'gh',eq:'halter',nv:1,r:10,lado:1,met:3.5,cg:[1,.14,'no halter'],ds:60,m:['costas','biceps'],mao:0,e:1,k:-1,cx:[48,166,40],
  pf:u=>({S:[132,63.5],P:[92,76],A:[100,121],W2:[147,98.5],K2:[88,99.5],A2:[58,98.5],f2:[-9,1.5],W:M([129,102.5],[112,80],u),E:M([131,83],[112,58.5],u)}),
  q:(j,p)=>({t:jt(al([60,107.5],[158,107.5],5),tb([72,113],[72,121]),tb([146,113],[146,121]),ch(64,82),ch(136,156)),f:hl(p.W,0)}),
  d:['Um joelho e uma mão no banco, com a coluna reta','Puxe o halter até a cintura, com o cotovelo junto do corpo','Desça devagar até estender o braço'],x:'Girar o tronco para subir o peso.'},
 facePull:{n:'Puxada para o rosto',fam:'gl',eq:'polia',nv:0,r:15,met:3.5,cg:[5,.12,'na polia'],ds:60,m:['ombros','costas'],mao:0,e:1,k:-1,cx:[68,180,-36],
  pf:u=>({S:[92,20],P:[91,62],A:[98,121],A2:[82,121],W:M([131,12.5],[100.5,6.5],u),E:M([111.5,16.8],[79.5,17.5],u)}),
  q:(j,p,u)=>({t:jt(tb([168,-34],[168,121],2.6),pi(158,u,-28),pl([152,8]),tb([152,8],[168,8],1.8),ch(146,180),cb(soma2(p.W,[9,.4]),[152,6])),f:[{d:cap(soma2(p.W,[1,-3.4]),1.2,soma2(p.W,[9,.4]),.8)+cap(soma2(p.W,[1,3.4]),1.2,soma2(p.W,[9,.4]),.8),f:'#dbe4ff'}]}),
  d:['Polia na altura do rosto e um pé à frente','Puxe a corda em direção ao rosto, abrindo os cotovelos','Volte devagar, sem soltar os ombros'],x:'Usar carga demais e puxar com a lombar.'},
 /* ---- ombros ---- */
 desMaq:{n:'Desenvolvimento na máquina',fam:'go',eq:'maq',nv:0,r:12,met:3.5,cg:[5,.15,'na máquina'],ds:75,m:['ombros','triceps'],mao:0,e:1,k:-1,ev:['ombro'],cx:[28,126,-6],
  pf:u=>({...senta(88,88,-1.5),W:M([101.5,40],[93,7.5],u),E:M([99.5,59.5],[91,27],u)}),
  q:(j,p,u)=>({t:jt(pi(32,u),tb([64,20],[64,121],2.6),ch(30,112),tb([92,105],[92,121],2.6),al([74.5,40],[76,88],5),al([82,100.6],[105,100.6],5),tb([64,60],[72,60]),tb([64,30],soma2(p.W,[-2,0]),2)),f:tb(soma2(p.W,[-4,0]),soma2(p.W,[5,0]),1.9)}),
  d:['Ajuste o banco até as manoplas ficarem na linha dos ombros','Costas no encosto e abdômen firme','Empurre para cima e desça com controle'],x:'Arquear a lombar para terminar a subida.'},
 desHalt:{n:'Desenvolvimento com halteres',fam:'go',eq:'halter',nv:1,r:10,met:3.5,cg:[1,.07,'em cada mão'],ds:75,m:['ombros','triceps'],mao:0,fv:1,ev:['ombro'],cx:[54,146,-4],
  pf:u=>({...sentaF(90),W:M([71,30],[88,9],u),E:M([75,51],[81.5,29.5],u),W2:M([129,30],[112,9],u),E2:M([125,51],[118.5,29.5],u)}),
  q:(j,p)=>({t:jt(al([100,46],[100,88],10),tb([100,98],[100,121],3),ch(78,122),al([88,104],[112,104],5)),f:jt(hl(p.W,0),hl(p.W2,0))}),
  d:['Sentado, com as costas no encosto','Empurre os halteres para cima, até quase estender os braços','Desça até a altura das orelhas'],x:'Encolher os ombros ou deixar a lombar sair do encosto.'},
 elevLat:{n:'Elevação lateral',fam:'gl',eq:'halter',nv:0,r:12,met:3.5,cg:[1,.035,'em cada mão'],ds:60,m:['ombros'],mao:0,fv:1,ev:['ombro'],cx:[44,156,2],
  pf:u=>({S:[100,20],P:[100,61],A:[93,121],A2:[107,121],W:po([92,21],38.6,M(98,173,u)),W2:po([108,21],38.6,M(82,7,u))}),
  q:(j,p)=>({f:jt(hp(p.W,5.8),hp(p.W2,5.8))}),
  d:['Em pé, halteres ao lado do corpo','Suba os braços até a linha dos ombros, com os cotovelos soltos','Desça devagar, em 2 segundos'],x:'Balançar o corpo e subir acima dos ombros.'},
 /* ---- braços ---- */
 triPolia:{n:'Tríceps na polia',fam:'gt',eq:'polia',nv:0,r:12,met:3.5,cg:[5,.12,'na polia'],ds:60,m:['triceps'],mao:0,k:-1,cx:[70,150,-40],
  pf:u=>({S:[94,21],P:[88,62.6],A:[93,121],A2:[83,121],E:[92.5,41],W:po([92.5,41],20,M(-34,76,u))}),
  q:(j,p,u)=>({t:jt(tb([138,-36],[138,121],2.6),tb([112,-37],[140,-37],2.6),pi(128,u,-30),pl([113,-32]),ch(120,150),cb([113,-30],soma2(p.W,[2,-2]))),f:tb(soma2(p.W,[-5.5,2]),soma2(p.W,[6,-2]),1.7)}),
  d:['Cotovelos colados no corpo','Empurre a barra para baixo até estender os braços','Volte até os antebraços passarem da horizontal'],x:'Abrir os cotovelos e empurrar com o peso do corpo.'},
 triFrances:{n:'Tríceps francês com halter',fam:'gt',eq:'halter',nv:1,r:12,met:3.5,cg:[1,.09,'no halter'],ds:60,m:['triceps'],mao:0,k:-1,ev:['ombro','punho'],cx:[74,124,-36],
  pf:u=>({S:[99,20],P:[98,62],A:[97,121],E:[104,.8],W:po([104,.8],20,M(262,138,u))}),
  q:(j,p,u)=>({t:hl(soma2(p.W,[-1,M(-8,9,u)]),90,9.5,5.4)}),
  d:['Em pé, segure um halter com as duas mãos acima da cabeça','Desça o halter atrás da cabeça, com os cotovelos apontando para a frente','Suba até estender os braços'],x:'Abrir os cotovelos e arquear a lombar.'},
 rosca:{n:'Rosca direta com barra',fam:'gb',eq:'barra',nv:0,r:12,met:3.5,cg:[2,.12,'com a barra'],ds:60,m:['biceps'],mao:0,k:-1,ev:['punho'],cx:[78,130,2],
  pf:u=>({S:[100,20],P:[98,62],A:[97,121],E:[101,40],W:po([101,40],20,M(78,-50,u))}),
  q:(j,p)=>({m:an(p.W,9.5),f:cu(p.W)}),
  d:['Em pé, barra com as palmas para a frente','Dobre os cotovelos e suba a barra até perto do peito','Desça devagar, até quase estender os braços'],x:'Balançar o tronco para subir a barra.'},
 roscaHalt:{n:'Rosca alternada com halteres',fam:'gb',eq:'halter',nv:0,r:10,lado:1,met:3.5,cg:[1,.06,'em cada mão'],ds:60,m:['biceps'],mao:0,k:-1,ms:4200,cx:[78,128,2],
  pf:u=>({S:[100,20],P:[98,62],A:[97,121],E:[100,40],W:po([100,40],20,M(80,-52,u)),E2:[103,39.6],W2:po([103,39.6],20,78)}),
  pc:t=>{ const a=t<.5?(1-Math.cos(4*Math.PI*t))/2:0, b=t>=.5?(1-Math.cos(4*Math.PI*t))/2:0; return {S:[100,20],P:[98,62],A:[97,121],E:[100,40],W:po([100,40],20,M(80,-52,a)),E2:[103,39.6],W2:po([103,39.6],20,M(78,-50,b))}; },
  q:(j,p)=>({t:hp(p.W2,5.6),f:hp(p.W,5.8)}),
  d:['Em pé, um halter em cada mão','Suba um braço de cada vez, sem mexer o cotovelo','Desça devagar e troque'],x:'Levar o cotovelo à frente para ajudar.'},
 /* ---- pernas ---- */
 legPress:{n:'Leg press',fam:'gq',eq:'maq',nv:0,r:12,met:5,cg:[5,.6,'sem contar a plataforma'],ds:90,ge:1,m:['quadriceps','gluteos'],mao:0,e:1,k:-1,cx:[16,160,22],
  pf:u=>({S:[41,72.6],P:[70,103],A:M([111.5,61.5],[94,79],u),W:[66,99],f:[-7,-7.2],E:[47,92]}),
  q:(j,p)=>{ const c=soma2(p.A,[.707,-.707],7.5), d=[.707,.707]; return {t:jt(tb([76,122],[155,43],2.6),tb([155,43],[155,121],2.6),tb([104,94],[104,121],2.2),ch(24,160),tb([56,112],[56,121],2.4),al([26,68],[60,110],5),al([66,115],[80,112],4.2),tb(soma2(c,d,-15),soma2(c,d,16),3.2),tb(soma2(c,d,4),par(c,[.707,-.707],d,16,4),2.2)),f:an(par(c,[.707,-.707],d,15,4),10.5)}; },
  d:['Costas e quadril inteiros no encosto','Desça até os joelhos dobrarem perto de 90 graus','Empurre a plataforma sem travar os joelhos'],x:'Descer tanto que o quadril sai do banco.'},
 extensora:{n:'Cadeira extensora',fam:'gq',eq:'maq',nv:0,r:12,met:3.5,cg:[5,.25,'na máquina'],ds:60,m:['quadriceps'],mao:0,e:1,k:-1,ev:['joelho'],cx:[24,156,30],
  pf:u=>{ const a=M(98,-2,u); return {S:[76,42.2],P:[80,84],K:[110,84],A:po([110,84],30,a),f:po([0,0],10,a-90),W:[86,80],E:[72,61]}; },
  q:(j,p,u)=>{ const a=M(98,-2,u), r=soma2(po([110,84],24,a),po([0,0],8.4,a-90)); return {t:jt(pi(28,u),tb([58,40],[58,121],2.6),ch(26,118),tb([104,102],[104,121],2.6),al([63.5,38],[67.5,86],5),al([73,96.8],[104,96.8],5),tb([111,90],r,2.1)),f:jt(ro(r,4.6),pl([111,90],3.4))}; },
  d:['Joelhos alinhados com o eixo da máquina','Estenda as pernas sem dar chute','Desça devagar, em 2 segundos'],x:'Soltar o peso na descida.'},
 agBarra:{n:'Agachamento com barra',fam:'gq',eq:'barra',nv:2,al:1,r:10,met:5,cg:[2,.4,'com a barra'],ds:90,m:['quadriceps','gluteos'],mao:0,k:-1,ev:['joelho','lombar'],cx:[40,152,-6],
  pf:u=>{ const S=M([99,20],[93,58.5],u),P=M([96,62],[69.5,92],u),[b,n]=eixo(S,P); return {S,P,A:[95,121],W:par(S,b,n,1,4),E:par(S,b,n,-16,-4)}; },
  q:(j,p)=>{ const [b,n]=eixo(p.S,p.P), c=par(p.S,b,n,3.5,-6.5); return {t:jt(tb([142,-4],[142,121],2.6),tb([142,18],[135,14],1.8),ch(128,154),an(c,15)),f:cu(c)}; },
  d:['Barra apoiada no alto das costas, não no pescoço','Desça levando o quadril para trás, com os calcanhares no chão','Suba empurrando o chão com o pé inteiro'],x:'Treinar sem as travas de segurança do suporte.'},
 goblet:{n:'Agachamento com halter',fam:'gq',eq:'halter',nv:0,r:12,met:5,cg:[1,.13,'no halter'],ds:75,m:['quadriceps','gluteos'],mao:0,e:1,k:-1,ev:['joelho'],cx:[52,128,2],
  pf:u=>{ const S=M([98.5,19.8],[92,58],u),P=M([95.5,61.6],[70,93],u),[b,n]=eixo(S,P); return {S,P,A:[95,121],W:par(S,b,n,-7,15),E:par(S,b,n,-19,8)}; },
  q:(j,p)=>{ const [b,n]=eixo(p.S,p.P); return {f:hl(par(p.W,b,n,-3,2.5),90,9.5,5.6)}; },
  d:['Segure o halter junto do peito, com as duas mãos','Agache com o tronco alto e os joelhos na direção dos pés','Suba empurrando o chão'],x:'Curvar as costas e deixar o halter puxar o corpo.'},
 passada:{n:'Afundo com halteres',fam:'gq',eq:'halter',nv:1,r:10,lado:1,met:5,cg:[1,.08,'em cada mão'],ds:75,m:['quadriceps','gluteos'],mao:0,k:-1,ev:['joelho'],cx:[34,124,2],
  pf:u=>{ const S=M([102,20],[92,50],u); return {S,P:M([101,62],[88,92],u),A:[108,121],A2:M([98,121],[42,115],u),f2:M([10,1],[3,9],u),W:soma2(S,[2,39.4])}; },
  q:(j,p)=>({f:hl(p.W,0)}),
  d:['Um halter em cada mão, tronco alto','Dê um passo para trás e desça até o joelho quase tocar o chão','Volte empurrando o pé da frente'],x:'Apoiar o peso no pé de trás.'},
 /* ---- posterior e glúteos ---- */
 flexora:{n:'Mesa flexora',fam:'gs',eq:'maq',nv:0,r:12,met:3.5,cg:[5,.2,'na máquina'],ds:60,ge:1,m:['posterior'],mao:0,e:1,k:-1,cx:[30,188,44],
  pf:u=>{ const a=M(179,262,u); return {S:[139.5,82],P:[98,86],H:[155,79.5],K:[68,88],A:po([68,88],30,a),f:po([0,0],9.5,a-90),W:[151,103],E:[133,98]}; },
  q:(j,p,u)=>{ const a=M(179,262,u), r=soma2(po([68,88],24,a),po([0,0],8.4,a+90)); return {t:jt(pi(166,u,50),tb([70,104],[70,121],2.6),tb([146,100],[146,121],2.6),ch(60,186),al([58,98.8],[100,98.8],5),al([100,98.8],[160,94.5],5),tb([68,92],r,2.1)),f:jt(ro(r,4.6),pl([68,92],3.4))}; },
  d:['Deitado, joelhos fora da borda do banco','Dobre os joelhos, levando os calcanhares em direção aos glúteos','Desça devagar, sem deixar o peso bater'],x:'Levantar o quadril do banco para ajudar.'},
 flexoraS:{n:'Cadeira flexora',fam:'gs',eq:'maq',nv:0,r:12,met:3.5,cg:[5,.22,'na máquina'],ds:60,m:['posterior'],mao:0,e:1,k:-1,cx:[24,158,30],
  pf:u=>{ const a=M(5,106,u); return {S:[76,42.2],P:[80,84],K:[110,84],A:po([110,84],30,a),f:po([0,0],10,a-90),W:[86,80],E:[72,61]}; },
  q:(j,p,u)=>{ const a=M(5,106,u), r=soma2(po([110,84],25,a),po([0,0],8.4,a+90)); return {t:jt(pi(28,u),tb([58,40],[58,121],2.6),ch(26,118),tb([92,102],[92,121],2.6),al([63.5,38],[67.5,86],5),al([73,96.8],[101,96.8],5),tb([111,90],r,2.1)),f:jt(ro(r,4.6),pl([111,90],3.4),tb([88,62],[101,73],1.8),ro([101,73.4],4.6))}; },
  d:['Joelhos alinhados com o eixo e coxas presas pelo apoio','Puxe os calcanhares para baixo do banco','Volte devagar até quase estender as pernas'],x:'Tirar as costas do encosto para puxar.'},
 stiff:{n:'Stiff com halteres',fam:'gs',eq:'halter',nv:1,r:10,met:5,cg:[1,.1,'em cada mão'],ds:75,m:['posterior','gluteos','lombar'],mao:0,k:-1,ev:['lombar'],cx:[66,140,2],
  pf:u=>{ const g=M(-88,-31,u), P=M([97.5,62],[80,66.5],u), S=po(P,42,g); return {S,P,A:[96,121],W:M([106,58.5],[106,83.5],u),c:M(0,1,u)}; },
  q:(j,p)=>({t:hp(soma2(p.W,[2.5,-1.5]),5.8),f:hp(p.W,6.2)}),
  d:['Joelhos um pouco dobrados e coluna reta','Leve o quadril para trás e desça os halteres perto das pernas','Suba apertando os glúteos'],x:'Arredondar as costas para chegar mais baixo.'},
 hipThrust:{n:'Elevação pélvica com barra',fam:'gg',eq:'barra',nv:1,al:1,r:10,met:5,cg:[2,.35,'com a barra'],ds:90,ge:1,m:['gluteos','posterior'],mao:0,fr:-1,e:1,k:1,cx:[44,186,60],
  pf:u=>{ const P=M([99,108],[95,86],u); return {S:[137,85],P,A:[60,121],H:M([150.5,77.5],[152.5,83.5],u),W:soma2(P,[10,-11.5])}; },
  q:(j,p)=>{ const c=soma2(p.P,[1,-13.5]); return {t:jt(tb([142,104],[142,121]),tb([174,104],[174,121]),ch(134,182),al([134,98.5],[180,98.5],5),an(c,13)),f:jt(al(soma2(c,[-4,0]),soma2(c,[4,0]),3.4),cu(c))}; },
  d:['Costas apoiadas no banco e barra sobre o quadril, com uma almofada','Suba o quadril até o tronco ficar na horizontal','Aperte os glúteos por 1 segundo e desça'],x:'Subir arqueando a lombar.'},
 abdutora:{n:'Cadeira abdutora',fam:'gg',eq:'maq',nv:0,r:15,met:3.5,cg:[5,.3,'na máquina'],ds:60,m:['gluteos'],mao:0,fv:1,cx:[52,148,20],
  pf:u=>({S:[100,44],P:[100,86],K:M([93.5,91],[75,91.5],u),K2:M([106.5,91],[125,91.5],u),A:M([93,121],[71,120],u),A2:M([107,121],[129,120],u),W:[79,82],E:[78,62],W2:[121,82],E2:[122,62]}),
  q:(j,p)=>({t:jt(al([100,40],[100,82],13),al([84,100],[116,100],5),tb([100,104],[100,121],3),ch(72,128),tb([100,110],[p.K[0]-8,108],2),tb([100,110],[p.K2[0]+8,108],2)),f:jt(al([p.K[0]-8.2,84],[p.K[0]-8.2,103],3.8),al([p.K2[0]+8.2,84],[p.K2[0]+8.2,103],3.8),tb([79,82],[79,98],1.7),tb([121,82],[121,98],1.7))}),
  d:['Costas no encosto e joelhos contra as almofadas','Abra as pernas até onde for confortável','Feche devagar, sem deixar as placas baterem'],x:'Fazer rápido, com impulso.'},
 /* ---- panturrilha ---- */
 pantMaq:{n:'Panturrilha na máquina',fam:'gc',eq:'maq',nv:0,r:15,met:3.5,cg:[5,.4,'na máquina'],ds:60,m:['panturrilha'],mao:0,k:-1,cx:[80,164,-10],
  pf:u=>{ const g=M(-20,50,u), A=po([107,113],-8,g), P=soma2(A,[0,-59]), S=soma2(P,[1,-42]); return {S,P,A,f:po([0,0],10,g),W:soma2(S,[17,5]),E:soma2(S,[9,20])}; },
  q:(j,p,u)=>{ const c=soma2(p.S,[0,-8.6]); return {t:jt(pi(142,u,0),tb([136,-2],[136,121],2.6),ch(96,162),{d:'M99 116.6h30v8.4h-30Z',f:'#0b1f6b'},{d:'M99 116.6h30v2.2h-30Z',f:'#5673dd'},tb([136,c[1]+6],soma2(c,[14,0]),2.2)),f:jt(al(soma2(c,[-2.5,0]),soma2(c,[13,0]),3.5),tb(soma2(c,[13,0]),p.W,1.7))}; },
  d:['Ombros embaixo das almofadas e pontas dos pés no degrau','Suba o máximo que conseguir','Desça devagar, até sentir a panturrilha alongar'],x:'Dobrar os joelhos para dar impulso.'},
 pantHalt:{n:'Panturrilha no degrau com halter',fam:'gc',eq:'halter',nv:0,r:15,met:3.5,cg:[1,.1,'no halter'],ds:60,m:['panturrilha'],mao:0,k:-1,cx:[80,148,2],
  pf:u=>{ const g=M(-20,50,u), A=po([107,113],-8,g), P=soma2(A,[0,-59]), S=soma2(P,[1,-42]); return {S,P,A,f:po([0,0],10,g),W:soma2(S,[0,39.4]),W2:[134,38]}; },
  q:(j,p)=>({t:jt(tb([137,-2],[137,121],2.6),tb([137,34],[132,38],1.8),{d:'M99 116.6h30v8.4h-30Z',f:'#0b1f6b'},{d:'M99 116.6h30v2.2h-30Z',f:'#5673dd'}),f:hl(p.W,0)}),
  d:['Pontas dos pés em um degrau firme e uma mão no apoio','Suba o máximo que conseguir','Desça o calcanhar abaixo do degrau, devagar'],x:'Fazer rápido, sem descer até o fim.'},
 /* ---- abdômen e lombar ---- */
 abdPolia:{n:'Abdominal na polia',fam:'gk',eq:'polia',nv:0,r:12,met:3.5,cg:[5,.18,'na polia'],ds:60,ge:1,m:['abdomen'],mao:0,k:-1,ev:['lombar'],cx:[58,176,-40],
  pf:u=>({S:M([92,49.4],[117,74],u),P:M([86,91],[84,91.5],u),K:[96,118],A:[66,118.5],f:[-9.5,2],H:M([95,34.5],[127.5,86.5],u),W:M([105,38],[133.5,78],u),E:M([108,57],[122,95],u),c:M(0,-10,u)}),
  q:(j,p,u)=>({t:jt(tb([164,-36],[164,121],2.6),tb([126,-37],[166,-37],2.6),pi(154,u,-30),pl([128,-32]),ch(146,176),cb([128,-30],soma2(p.W,[3,-3]))),f:[{d:cap(soma2(p.W,[3,-4]),1,soma2(p.W,[-1,4]),1.3),f:'#dbe4ff'}]}),
  d:['Ajoelhe de frente para a polia, com a corda ao lado da cabeça','Enrole o tronco para baixo, soltando o ar','Volte devagar, sem mexer o quadril'],x:'Puxar com os braços em vez de enrolar o tronco.'},
 elevPernas:{n:'Elevação de joelhos no apoio',fam:'gk',eq:'maq',nv:1,al:1,ge:1,r:10,met:3.8,ds:60,m:['abdomen','quadril'],mao:0,k:-1,ev:['ombro'],cx:[66,136,-16],
  pf:u=>({S:[100,12],P:[100,54],E:[101,32],W:[119.5,31],A:M([99,113],[123,79],u),f:M([6,8],[9,4],u)}),
  q:(j,p)=>({t:jt(tb([78,-6],[78,121],2.8),tb([78,44],[120,44],2.4),ch(62,118),tb([86,112],[78,112],2),al([87.5,12],[88.5,54],5)),f:jt(al([99,38.8],[122,38.2],3.4),tb([121,38],[121,29],1.8))}),
  d:['Antebraços no apoio, costas no encosto e ombros baixos','Suba os joelhos até a linha do quadril, soltando o ar','Desça devagar, sem balançar'],x:'Balançar as pernas para ganhar impulso.'},
 lombarBanco:{n:'Extensão lombar no banco',fam:'gk',eq:'maq',nv:0,al:1,r:12,met:3.5,ds:60,ge:1,m:['lombar','gluteos','posterior'],k:-1,ev:['lombar'],cx:[42,150,18],
  pf:u=>{ const P=[99,68], g=M(-44,46,u), S=po(P,42,g), [b,n]=eixo(S,P); return {S,P,A:[58,110],f:[7.2,7],W:par(S,b,n,-15,8),E:par(S,b,n,-15,15),c:M(0,-2,u)}; },
  q:(j,p)=>({t:jt(tb([62,121],[108,82],2.6),tb([108,82],[116,121],2.6),ch(46,128),tb([48,108],[62,121],2.8)),m:jt(al([98,92],[108,82],5.4)),f:ro([56.5,99],4.4)}),
  d:['Quadril livre no apoio e tornozelos presos','Desça o tronco com a coluna reta','Suba até alinhar o corpo, apertando os glúteos'],x:'Subir além da linha do corpo.'},
 /* ---- cardio ---- */
 esteira:{n:'Caminhada na esteira',fam:'gx',eq:'cardio',nv:0,t:'seg',r:300,met:3.8,ms:1150,fx:.12,m:['folego','quadriceps'],k:-1,e:-1,cx:[46,170,2],
  pc:t=>{ const ch_=x=>117.8-(x-50)*.0686-3.6, pe_=q=>{ q=((q%1)+1)%1; if(q<.6){ const s=q/.6,x=17-34*s; return [[97+x,ch_(97+x)-(s>.78?(s-.78)*16:0)],s<.12?[9.5,-2.5]:s>.78?[8,2+(s-.78)*26]:[10,-.7]]; } const s=(q-.6)/.4, x=-17+34*(1-Math.cos(Math.PI*s))/2; return [[97+x,ch_(97+x)-3.6-9*Math.sin(Math.PI*s)*(1-.35*s)],M([6.5,7.5],[9.5,-2.5],s)]; }, [A,f]=pe_(t),[A2,f2]=pe_(t+.5), y=Math.cos(4*Math.PI*t)*.8, br=s=>po([98.5,11.6+y],37.5,90-22*s), c=Math.cos(2*Math.PI*t);
   return {S:[98.5,11.6+y],P:[97,53.5+y],A,f,A2,f2,W:br(-c),W2:br(c)}; },
  q:j=>({t:jt(tb([156,112],[163,46],2.6),tb([162,54],[134,49],2),al([155,46],[166,50],3),tb([52,121],[158,113.8],3.6),{d:cap([52,118.6],.9,[150,111.9],.9),f:'#8fa6ee'},ch(54,66),ch(146,164))}),
  d:['Comece devagar e suba o ritmo aos poucos','Passos naturais, com o tronco alto','Você deve conseguir conversar durante a caminhada'],x:'Segurar na barra o tempo todo.'},
 bike:{n:'Bicicleta ergométrica',fam:'gx',eq:'cardio',nv:0,t:'seg',r:300,met:5,ms:1000,fx:.1,m:['folego','quadriceps'],mao:0,e:1,k:-1,cx:[64,160,-4],
  pc:t=>{ const g=t*360, a=po([104,99],12,g), b=po([104,99],12,g+180); return {S:[101,13],P:[82,50.5],W:[133,35],W2:[134,34],A:[a[0]-4,a[1]-5.5],A2:[b[0]-4,b[1]-5.5],f:[9.6,2.6],f2:[9.6,2.6]}; },
  q:(j,p)=>{ const a=[p.A[0]+4,p.A[1]+5.5], b=[p.A2[0]+4,p.A2[1]+5.5], c=[104,99], pd=q=>tb(soma2(q,[-4,1]),soma2(q,[5,2.6]),1.7); return {t:jt(ch(72,98),ch(128,154),tb([80,64],[90,110],2.6),tb([90,110],[140,118],2.6),tb([138,100],[129,38],2.6),tb([85,121],[90,110]),tb([141,121],[140,114]),al([71,61.5],[91,60.5],3.6),al([126,28],[133,24],2.6),tb(b,c,1.8),pd(b),tb(c,[142,98],7),pl([143,98],16),{d:circ([143,98],11),f:'#3a59c9'},{d:circ([143,98],4),f:'#0b1f6b'}),m:[],f:jt(tb([126,38],[137,33],1.8))}; },
  m2:1,
  d:['Banco na altura do quadril, para o joelho quase estender embaixo','Pedale em ritmo constante','Costas firmes e ombros soltos'],x:'Deixar o banco baixo demais, o que sobrecarrega os joelhos.'},
 eliptico:{n:'Elíptico',fam:'gx',eq:'cardio',cp:1,nv:0,t:'seg',r:300,met:5,ms:1300,fx:.12,m:['folego','quadriceps','gluteos'],mao:0,e:1,k:-1,cx:[58,170,-6],
  pc:t=>{ const el=q=>[97+19*Math.cos(q*2*Math.PI),103.5+7*Math.sin(q*2*Math.PI)], A=el(t),A2=el(t+.5), c=Math.cos(2*Math.PI*t), y=Math.cos(4*Math.PI*t)*.8; return {S:[101,11+y],P:[98,53+y],A,A2,f:[10,1],f2:[10,1],W:[126-10*c,27],W2:[126+10*c,26]}; },
  q:(j,p)=>{ const pdl=a=>tb(soma2(a,[-9,5.4]),[133+(a[0]-97)*.45,106],2), al_=(w,a)=>jt(tb(w,[134,74],1.8),tb([134,74],[133+(a[0]-97)*.45,106],1.8)); return {t:jt(ch(62,166),tb([148,104],[139,18],2.6),al([134,16],[143,13],2.6),pdl(p.A2),al_(p.W2,p.A2),pl([150,104],16.5),{d:circ([150,104],11),f:'#3a59c9'},{d:circ([150,104],4),f:'#0b1f6b'},tb([70,121],[72,112],2)),f:al_(p.W,p.A),m:pdl(p.A)}; },
  d:['Pés inteiros nos pedais e tronco alto','Empurre e puxe as alças junto com as pernas','Ritmo que permita conversar'],x:'Apoiar o peso do corpo nos braços.'},
 remo:{n:'Remo ergômetro',fam:'gx',eq:'cardio',cp:1,nv:1,al:1,t:'seg',r:300,met:5,ms:2700,m:['folego','costas','quadriceps'],mao:0,e:1,k:-1,ev:['lombar'],cx:[30,182,34],
  pf:u=>{ const z=(a,b)=>suave(lim((u-a)/(b-a),0,1)), x=M(98,69,z(0,.62)), P=[x,M(92.4,94,z(0,.62))], S=po(P,42,M(-70,-104,z(.3,.86))), b=z(.5,1), W=M(soma2(S,[38.6,9]),[S[0]+19,S[1]+19],b); return {S,P,A:[127,98.5],f:[5.4,-8.4],W}; },
  q:(j,p)=>({t:jt(tb([34,112],[150,105.5],2.4),tb([40,113],[38,121]),ch(32,46),tb([162,104],[166,121]),ch(156,176),tb([128,90],[140,110],3),pl([164,94],17),{d:circ([164,94],12),f:'#3a59c9'},{d:circ([164,94],4.5),f:'#0b1f6b'},tb([162,80],[154,52],2),al([150,50],[158,54],2.6),al([p.P[0]-7,p.P[1]+11.6],[p.P[0]+6,p.P[1]+11],3),cb(soma2(p.W,[3,0]),[152,84])),f:tb(soma2(p.W,[2,-5]),soma2(p.W,[2,5]),1.7)}),
  d:['Empurre com as pernas, depois incline o tronco e puxe com os braços','Volte na ordem contrária: braços, tronco e pernas','Ritmo constante, sem pressa na volta'],x:'Puxar só com os braços e arredondar as costas.'}
};
for(const id in A_){ const e=A_[id]; e.t=e.t||'reps'; e.g=1; const fn=e.pf||e.pc, cq=e.q; if(e.mao===undefined&&e.cg) e.mao=0;
  const cheia=(o,u)=>({f:[10,1],f2:[10,1],c:0,...o,_u:u}), fz=e.pf?u=>({...cheia(e.pf(u),u),_f:fz}):null; if(e.pc){ const c0=e.pc; e.pc=t=>{ t=((t%1)+1)%1; return cheia(c0(t),t); }; }
  e.F=e.pf?[fz(0),fz(1)]:[e.pc(0),e.pc(.25),e.pc(.5),e.pc(.75)]; e.q=(j,p)=>cq(j,p,p._u||0); EX[id]=e; }
}
/* duração dos vídeos, em segundos */
Object.assign(VID,{supMaq:34,voador:33,supHalt:34,supBarra:34,supInc:33,puxada:32,remBaixa:32,remMaq:31,serrote:33,facePull:31,desMaq:32,desHalt:31,elevLat:30,triPolia:31,triFrances:30,rosca:32,roscaHalt:31,legPress:33,extensora:30,agBarra:32,goblet:32,passada:31,flexora:32,flexoraS:30,stiff:33,hipThrust:35,abdutora:30,pantMaq:30,pantHalt:31,abdPolia:30,elevPernas:31,lombarBanco:32,esteira:32,bike:31,eliptico:33,remo:34});

/* ===== Plano de academia ===== */
const FAMG={gp:'Peito',gv:'Costas, puxada',gh:'Costas, remada',go:'Ombros',gl:'Lateral e parte de trás dos ombros',gt:'Tríceps',gb:'Bíceps',gq:'Coxas',gs:'Parte de trás das coxas',gg:'Glúteos',gc:'Panturrilhas',gk:'Abdômen e lombar',gx:'Cardio'};
const GEQ={completa:['maq','polia','halter','barra','cardio'],predio:['polia','halter','cardio'],halter:['halter']};
/* exercícios de cada vaga, em ordem de preferência, para quem começa, para quem já treinou e para quem treina há mais de um ano */
const VAGA={
 coxaA:['legPress goblet passada','legPress agBarra goblet passada','agBarra legPress goblet passada'],
 coxaB:['extensora goblet passada','passada extensora goblet','passada extensora goblet'],
 coxaC:['goblet legPress extensora','goblet legPress passada extensora','legPress goblet passada extensora'],
 peitoA:['supMaq supHalt supInc voador','supHalt supMaq supInc voador','supBarra supHalt supMaq voador'],
 peitoB:['voador supMaq supInc supHalt','supInc voador supMaq supHalt','supInc voador supHalt supMaq'],
 costasV:['puxada serrote remMaq'], costasH:['remBaixa remMaq serrote','remBaixa serrote remMaq','serrote remBaixa remMaq'], costasM:['remMaq remBaixa serrote'],
 postA:['flexora flexoraS stiff','flexora stiff flexoraS','stiff flexora flexoraS'], postB:['flexoraS flexora stiff','stiff flexoraS flexora','flexoraS flexora stiff'],
 glut:['abdutora hipThrust','hipThrust abdutora'], ombro:['desMaq desHalt','desHalt desMaq'], lat:['elevLat facePull'], atras:['facePull elevLat'],
 bicA:['roscaHalt rosca','rosca roscaHalt'], bicB:['rosca roscaHalt','roscaHalt rosca'], triA:['triPolia triFrances'], triB:['triFrances triPolia'],
 pant:['pantMaq pantHalt'], core:['abdPolia lombarBanco','elevPernas abdPolia lombarBanco'], lomb:['lombarBanco abdPolia']
};
/* F corpo inteiro, S superiores, I inferiores, P empurrar, puxar e pernas; c? completa o treino de calistenia do mesmo dia */
const MODG={
 FA:['Corpo inteiro A','coxaA peitoA costasV postA lat core bicA pant'],
 FB:['Corpo inteiro B','costasH peitoB coxaB glut ombro triA lomb pant'],
 FC:['Corpo inteiro C','coxaC costasV peitoA postB atras core bicB triB'],
 SA:['Superiores A','peitoA costasV ombro costasH triA bicA lat'], SB:['Superiores B','costasH peitoB costasV lat bicB triB atras'],
 IA:['Pernas e glúteos A','coxaA postA glut coxaB pant core'], IB:['Pernas e glúteos B','coxaC postB glut coxaB pant lomb'],
 PA:['Peito, ombros e tríceps','peitoA ombro peitoB lat triA triB core'], PB:['Costas e bíceps','costasV costasH costasM atras bicA bicB lomb'], PC:['Pernas e glúteos','coxaA postA coxaB glut pant core'],
 cA:['Costas, pernas e braços','costasV postA coxaA bicA lat pant'], cB:['Peito, costas e pernas','peitoA costasV postB bicB pant lat'],
 cS:['Pernas e glúteos','coxaA postA glut coxaB pant lomb'], cI:['Superiores','peitoA costasV ombro costasH bicA triA'], cC:['Costas, peito e pernas','costasH postA peitoB bicA lat pant']
};
const rodizioG=n=>n<=3?['FA','FB','FC']:n===4?['SA','IA','SB','IB']:n===5?['SA','IA','SB','IB','FA']:['PA','PB','PC','PA','PB','PC'];
const FOCOG={barriga:['gk'],peito:['gp'],bracos:['gb','gt'],pernas:['gq','gs','gg'],costas:['gv','gh']};
const xpG=p=>alerta(p)?0:+(p.gXp||0);
/* o exercício cabe: tem o equipamento, não exige a região dolorida nem passa da experiência */
function podeG(p,id,folga=0){ const e=EX[id]; if(!e.g) return podeEx(p,id); const s=p.saude||[];
  return (GEQ[p.gEq]||GEQ.completa).includes(e.eq)&&!(e.cp&&p.gEq&&p.gEq!=='completa')&&e.nv<=xpG(p)+folga&&!(e.ev||[]).some(r=>(p.dor||[]).includes(r))&&!(e.al&&alerta(p))&&!(e.ge&&s.includes('gestacao')); }
const PESADO=['gp','gv','gh','go','gq','gs','gg'];
/* repetições da semana: [mínimo, máximo] */
function faixaG(p,id,sem){ const e=EX[id]; let hi=e.r; if(!e.g) return [e.r,e.r]; const suave_=alerta(p)||p.objetivo==='saude';
  if(suave_) hi=Math.max(hi,12)+(sem<2?3:0); else hi+=(PESADO.includes(e.fam)?xpG(p)?[0,0,-2,-4]:[0,0,-2,-2]:[0,0,0,-2])[sem]; hi=lim(hi,PESADO.includes(e.fam)?8:10,18); return [hi-(hi>12?3:2),hi]; }
/* l: letra da sessão · dois: já há um treino de calistenia no dia · quente: esse treino já foi feito hoje */
function sessaoG(p,i,l,o={}){ const sem=Math.floor(i/7), xp=xpG(p), [nome,vs]=MODG[l], min=(+p.gMin||45)*(o.dois?.75:1), sv=alerta(p)?2:xp?3:sem?3:2;
  const usados={}, itens=[]; let seg=o.quente?150:400; const cardio=cardioG(p), fim=!o.dois&&!alerta(p)&&min>=45&&cardio&&(p.objetivo==='peso'||(p.extras||[]).includes('folego'))?{id:cardio,v:min>=60?720:480}:null; if(fim) seg+=fim.v;
  for(const v of vs.split(' ')){ if(itens.length>=8) break; const L=VAGA[v]; const c=(L[Math.min(xp,L.length-1)]).split(' ').filter(x=>!usados[x]); let id=c.find(x=>podeG(p,x))||c.find(x=>EX[x].eq==='halter'&&podeG(p,x,1));   // sem aparelho, quem começa usa halteres
    if(!id&&/core|lomb/.test(v)){ id=escolhe(p,'core',sem); if(EX[id].fam!=='core'||usados[id]) id=''; } if(!id) continue;
    const tr=(p.gT||{})[id]; if(tr&&EX[tr]&&!usados[tr]&&podeG(p,tr,1)) id=tr;
    const e=EX[id], n=itens.length, series=o.dois?Math.min(sv,sem===3?2:3):alerta(p)?2:sv+(sem===2&&n<2?1:0)-(sem===3&&n>1&&sv>2?1:0), [v0,hi]=faixaG(p,id,sem), ds=alerta(p)?Math.max(90,e.ds||60):e.g?e.ds+(sem===3&&PESADO.includes(e.fam)?15:0):60;
    const t=series*((e.t==='seg'?hi:hi*3.5)*(e.lado?2:1)+ds)+40; if(itens.length>=3&&seg+t>min*60+150) { if(itens.length>=4||o.dois) break; } seg+=t; usados[id]=1; itens.push({id,series,v:hi,v0,ds}); }
  const fo=(p.foco||[]).filter(x=>FOCOG[x]), f=fo.length?FOCOG[fo[(o.pos||0)%fo.length]]:null, a=f&&!alerta(p)&&itens.find(x=>f.includes(EX[x.id].fam)); if(a){ a.series=Math.min(5,a.series+1); a.foco=1; seg+=a.v*3.5+a.ds; }
  return {i,sem,l,g:1,nome,itens,fim,quente:!!o.quente,cardio,min:Math.round(seg/60)}; }
const cardioG=p=>['esteira','bike','eliptico'].filter(id=>podeG(p,id)).sort((a,b)=>(p.dor||[]).includes('joelho')?(a==='bike'?-1:b==='bike'?1:0):0)[0]||'';
const curtaG=s=>({...s,curta:1,fim:null,itens:s.itens.slice(0,3).map(x=>({...x,series:2,ds:60})),min:20});
/* o que entra no lugar de um exercício: primeiro o mesmo músculo, depois um vizinho */
const VIZ={gv:['gh'],gh:['gv'],gs:['gg'],gg:['gs'],go:['gl'],gl:['go'],gk:['core','core2'],core:['gk']};
const opcoesG=(p,id,fora=[])=>{ const f=EX[id].fam, l=Object.keys(EX).filter(x=>x!==id&&!fora.includes(x)&&(EX[x].g||['core','core2'].includes(EX[x].fam))&&podeG(p,x,1)); return [...l.filter(x=>EX[x].fam===f),...l.filter(x=>(VIZ[f]||[]).includes(EX[x].fam))]; };
/* passos do treino guiado */
function aqueceG(s){ return s.quente?[]:s.cardio?[[s.cardio,300]]:[['marcha',60],['circulos',30]]; }
function passosG(s,p){ const r=aqueceG(s).map(([id,v])=>({k:'faz',id,v,fase:'Aquecimento'})), a=s.itens[0];
  if(a&&EX[a.id].cg) r.push({k:'faz',id:a.id,v:12,aq:1,g:1,fase:'Série leve'},{k:'pausa',v:45});
  s.itens.forEach((x,k)=>{ for(let n=1;n<=x.series;n++){ r.push({k:'faz',id:x.id,v:x.v,v0:x.v0,n,de:x.series,ds:x.ds,g:1,fase:`Exercício ${k+1} de ${s.itens.length}`}); if(!(k===s.itens.length-1&&n===x.series)) r.push({k:'pausa',v:x.ds}); } });
  if(s.fim) r.push({k:'pausa',v:60},{k:'faz',id:s.fim.id,v:s.fim.v,fase:'Cardio final'});
  (s.curta?['flexor']:/pouca|naosei/.test(p.flexi)?['flexor','posterior','crianca']:['flexor','posterior']).forEach(id=>r.push({k:'faz',id,v:EX[id].r,fase:'Volta à calma'})); return r; }
const kcalSessaoG=(s,kg)=>s.itens.reduce((t,x)=>t+kcalItem(x,kg,x.ds),0)+aqueceG(s).reduce((t,[id,v])=>t+kcalMin(EX[id].met,kg)*v/60,0)+(s.fim?kcalMin(EX[s.fim.id].met,kg)*s.fim.v/60:0)+kcalMin(2.3,kg)*(s.curta?40:80)/60;

/* ---- cargas ---- */
const arr=(v,n)=>Math.round(v/n)*n;
/* começo leve, pelo peso do corpo: serve só de ponto de partida */
function cargaLeve(p,id,peso){ const e=EX[id]; if(!e.cg) return 0; const [n,f]=e.cg, perna=['gq','gs','gg','gc'].includes(e.fam), k=(p.sexo==='m'?perna?.75:.55:1)*(p.idade>=60?.8:1)*(alerta(p)?.7:1)*[.8,1.1,1.5][xpG(p)], mn=e.eq==='barra'?id==='rosca'?6:20:n; return Math.max(mn,arr(Math.min(peso,110)*f*k,n)); }
/* ult: {s:[[kg, repetições, alvo]], rpe} do último treino com o exercício · devolve [carga, motivo] */
function proximaCarga(p,id,hi,ult,peso){ const e=EX[id], n=e.cg[0]; if(!ult||!ult.s.length) return [cargaLeve(p,id,peso),'leve'];
  const kg=Math.max(...ult.s.map(x=>x[0])), l=ult.s.filter(x=>x[0]===kg), todas=l.every(x=>x[1]>=x[2]), faltou=l.some(x=>x[1]<x[2]-4);
  if(faltou||ult.rpe===3&&!todas) return [Math.max(n,kg-n),'desce']; if(todas&&ult.rpe!==3||hi<=ult.s[0][2]-2&&!faltou) return [kg+n,'sobe']; return [kg,'igual']; }
