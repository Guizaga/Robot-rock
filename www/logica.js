/* ===== Contas do plano (sem tela) ===== */
const ymd = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const deYmd = s => { const [a,m,d]=s.split('-').map(Number); return new Date(a,m-1,d,12); };
const mais = (s,n) => { const d=deYmd(s); d.setDate(d.getDate()+n); return ymd(d); };
const entre = (a,b) => Math.round((deYmd(b)-deYmd(a))/864e5);
const lim = (v,a,b) => Math.min(b,Math.max(a,v));

/* saúde: alguma resposta de alerta deixa o plano suave e sem ajuste de calorias */
const alerta = p => (p.saude||[]).some(x=>x!=='nada');
const imc = (kg,cm) => kg/((cm/100)**2);

function metas(p, peso){
  const kg = peso||p.peso, h = p.altura, i = imc(kg,h);
  const tmb = 10*kg + 6.25*h - 5*p.idade + (p.sexo==='h'?5:-161);
  const gasto = tmb*({sentado:1.4,misto:1.5,pe:1.65}[p.rotina]||1.45);
  let obj = p.objetivo, aviso='';
  if(alerta(p)) { obj='saude'; aviso='Como você marcou uma condição de saúde, mantive as calorias no nível de manutenção. Um profissional pode ajustar isso com você.'; }
  else if(i<18.5 && obj!=='musculo'){ obj='saude'; aviso='Seu peso já está abaixo da faixa de referência para a sua altura, então o plano não corta calorias.'; }
  const f = {musculo:1.08,peso:.85,recomp:.93,saude:1}[obj];
  let kcal = gasto*f;
  if(f<1) kcal = Math.max(kcal, tmb, p.sexo==='h'?1500:1200);
  kcal = Math.round(kcal/10)*10;
  const kgRef = Math.min(kg, 27*(h/100)**2);           // evita proteína exagerada em pesos altos
  const prot = Math.round(kgRef*(alerta(p)?1.2:1.6));
  const agua = lim(Math.round(kg*35/250)*250,2000,3500);
  return {tmb:Math.round(tmb),gasto:Math.round(gasto),kcal,prot,agua,aviso,imc:i,obj,delta:(kcal-gasto)*28/7700};
}

/* ---- treino ---- */
const temBarra = p => (p.equip||[]).includes('barra');
const podeEx = (p,id) => !(EX[id].ev||[]).some(r=>(p.dor||[]).includes(r)) && !(id==='paralelas'&&!(p.equip||[]).includes('paralelas')) && !(alerta(p)&&['salto','polichinelo','burpee','escalador','declinada','hollow'].includes(id));
function nivelBase(p,fam){
  const n = {push:+p.flexoes,push2:Math.max(0,+p.flexoes-2),pull:+p.flexoes,bar:+p.barras,legs:+p.agacha,hinge:+p.agacha>1?1:0,core:+p.pranchaT,cond:{sentado:0,misto:1,pe:1}[p.rotina]+(p.exp==='sempre'?1:0)}[fam]||0;
  return alerta(p)?Math.min(n,1):n;
}
function escolhe(p,fam,sem){
  if(fam==='pull'&&temBarra(p)&&podeEx(p,'suspensao')) fam='bar';
  const l = ESCADA[fam].filter(id=>podeEx(p,id));
  if(!l.length) return fam==='push2'||fam==='push'?'anjoParede':'ponte';
  const alvo = nivelBase(p,fam) + Math.trunc((p.aj||0)/2) + ((p.fam||{})[fam]||0) + (sem===3&&!alerta(p)?1:0);
  // maior exercício permitido até o nível desejado
  const ids = ESCADA[fam]; let r = l[0];
  l.forEach(id=>{ if(ids.indexOf(id)<=alvo) r=id; });
  return r;
}
const MOD = {
  A:['Corpo inteiro A',['push','legs','pull','core','hinge','push2']],
  B:['Corpo inteiro B',['legs','pull','push2','core','hinge','cond']],
  S:['Superiores',['push','pull','push2','core','push','pull']],
  I:['Pernas e core',['legs','hinge','core','cond','legs','hinge']],
  C:['Fôlego e força',['cond','push','legs','core','cond','pull']]
};
function rodizio(p){
  const n = p.dias.length, fogo = p.objetivo==='peso'||(p.extras||[]).includes('folego');
  return {2:['A','B'],3:fogo?['A','C','B']:['A','B','A'],4:['S','I','A',fogo?'C':'B'],5:['S','I','C','A','B'],6:['S','I','C','S','I','A']}[n]||['A','B','A'];
}
/* dia i do desafio (0 a 27) */
function sessao(p,i){
  const data = mais(p.inicio,i), sem = Math.floor(i/7), dw = deYmd(data).getDay();
  if(!p.dias.includes(dw)) return {i,data,sem,livre:true,nome:'Dia livre',itens:[]};
  // posição do treino dentro da semana do desafio
  let pos=0; for(let k=sem*7;k<i;k++) if(p.dias.includes(deYmd(mais(p.inicio,k)).getDay())) pos++;
  const [nome,fams] = MOD[rodizio(p)[pos%rodizio(p).length]];
  const [qtd,base] = {15:[4,2],25:[5,3],40:[6,3]}[p.tempo];
  const series = lim(base - (sem===3&&base>2?1:0),2,5);
  const vistos = {}, itens = [];
  for(const f of fams){
    if(itens.length>=qtd) break;
    let id = escolhe(p,f,sem);
    if(vistos[id]){ // já usado: procura a variação mais próxima abaixo, senão pula
      const fam = EX[id].fam, l=(ESCADA[fam]||[]).filter(x=>podeEx(p,x)&&!vistos[x]); if(!l.length) continue;
      const at=ESCADA[fam].indexOf(id), menores=l.filter(x=>ESCADA[fam].indexOf(x)<at); if(!menores.length) continue; id=menores.pop();
    }
    vistos[id]=1;
    const e = EX[id], passo = sem===3?0:sem, extra=((p.aj||0)%2)*(e.t==='seg'?5:1);
    const v = e.t==='seg' ? Math.round((e.r*(1+.15*passo))/5)*5+extra : Math.round(e.r*(1+.12*passo))+extra;
    itens.push({id,series:series+(sem===2&&!alerta(p)&&p.tempo>15&&itens.length<2?1:0),v:Math.max(e.t==='seg'?10:3,v)});
  }
  aplicaFoco(p,itens,pos,sem,vistos);
  const desc = p.objetivo==='peso'&&!alerta(p) ? 45 : 60;
  const seg = itens.reduce((s,x)=>s+x.series*((EX[x.id].t==='seg'?x.v:x.v*3.5)*(EX[x.id].lado?2:1)+desc),0)+220;
  return {i,data,sem,nome,itens,desc,min:Math.round(seg/60)};
}
/* regiões de foco: uma por treino, em rodízio. Dá uma série a mais ou troca o último exercício */
const FOCO = {barriga:['core2'],peito:['push'],bracos:['push2'],pernas:['legs','hinge'],costas:['pull','bar']};
function aplicaFoco(p,itens,pos,sem,vistos){
  const l=(p.foco||[]).filter(x=>FOCO[x]); if(!l.length||!itens.length) return;
  const fams=FOCO[l[pos%l.length]], a=itens.find(x=>fams.includes(EX[x.id].fam)); if(a){ a.series=Math.min(5,a.series+1); a.foco=1; return; }
  const id=escolhe(p,fams[0],sem); if(vistos[id]||!fams.includes(EX[id].fam)) return;
  const e=EX[id], u=itens.length>3?itens.pop():null; itens.push({id,series:u?u.series:2,v:e.r,foco:1});
}
/* ---- calorias do movimento: MET × 3,5 × kg ÷ 200 por minuto ----
   Os MET do Compêndio já incluem as pausas comuns da calistenia leve e moderada, então o descanso entra com o mesmo valor, até 3,8. */
const kcalMin = (met,kg) => met*3.5*kg/200, PARADO=1.3, metPausa = id => Math.min(EX[id].met,3.8);
const segSerie = (id,v) => (EX[id].t==='seg'?v:v*({pausa:5,negativa:6,burpee:4,salto:2.5}[id]||3.5))*(EX[id].lado?2:1);
const kcalItem = (x,kg,desc=60) => x.series*(kcalMin(EX[x.id].met,kg)*segSerie(x.id,x.v)+kcalMin(metPausa(x.id),kg)*desc)/60;
const kcalSessao = (s,kg) => s.itens.reduce((t,x)=>t+kcalItem(x,kg,s.desc),0)+(kcalMin(3.8,kg)*40+kcalMin(2.3,kg)*150)/60;
/* passos: 100 por minuto equivale a cerca de 3 MET; mais rápido, mais MET */
const metCad = c => lim(3+(c-100)/10,2.5,6);
const kcalPassos = (n,kg,cad=100) => n/cad*kcalMin(metCad(cad),kg);
const kmPassos = (n,alt) => n*alt*.414/1e5;
/* versão curta, para dia sem tempo */
const curta = s => ({...s,curta:1,desc:30,itens:s.itens.slice(0,3).map(x=>({...x,series:2})),min:10});
/* passos do treino guiado */
function passos(s,p={}){
  const r=[]; (s.curta?['marcha']:['marcha','circulos','gato']).forEach(id=>r.push({k:'faz',id,v:EX[id].r,fase:'Aquecimento'}));
  s.itens.forEach((x,a)=>{ for(let n=1;n<=x.series;n++){ r.push({k:'faz',id:x.id,v:x.v,n,de:x.series,fase:'Exercício '+(a+1)+' de '+s.itens.length});
    if(!(a===s.itens.length-1&&n===x.series)) r.push({k:'pausa',v:s.desc}); } });
  (s.curta?['flexor']:/pouca|naosei/.test(p.flexi)?['flexor','posterior','panturrilha','crianca']:['flexor','crianca']).forEach(id=>r.push({k:'faz',id,v:EX[id].r,fase:'Volta à calma'}));
  return r;
}
const passosMob = () => ['marcha','circulos','gato','flexor','posterior','panturrilha','crianca'].map(id=>({k:'faz',id,v:EX[id].r,fase:'Mobilidade'}));

/* ---- alimentação ---- */
const REFS = {3:[['cafe','c',.28],['almoco','r',.38],['jantar','r',.34]],4:[['cafe','c',.25],['almoco','r',.32],['lanche','l',.14],['jantar','r',.29]],5:[['cafe','c',.23],['almoco','r',.29],['lanche','l',.12],['jantar','r',.25],['ceia','l',.11]]};
const NOMEREF = {cafe:'Café da manhã',almoco:'Almoço',lanche:'Lanche',jantar:'Jantar',ceia:'Ceia'};
function proibidos(p){ const f=new Set(p.restr||[]); f.delete('nada'); if(p.dieta==='peixe') f.add('carne'); if(p.dieta==='veg'){f.add('carne');f.add('peixe');} if(p.dieta==='vegana') ['carne','peixe','ovo','leite'].forEach(x=>f.add(x)); return f; }
const opcoes = (p,s) => { const no=proibidos(p), base=r=>!(r.lc||r.md); const l=f=>REF.filter(r=>r.s===s && f(r) && !Object.keys(r.i).some(a=>(AL[a].f||[]).some(x=>no.has(x))));
  if(p.dieta==='low'){ const a=l(r=>r.lc); return a.length>1?a:l(r=>r.lc||base(r)); }
  if(p.dieta==='medit') return l(r=>r.md||base(r)&&!r.i.patinho&&!r.i.pts&&!r.i.tapioca);
  return l(base); };
const soma = i => Object.entries(i).reduce((t,[a,g])=>t.map((x,k)=>x+AL[a].v[k]*g/100),[0,0,0,0,0]);
/* o que cabe de verdade em uma refeição, em gramas, e o mínimo que ainda dá para preparar */
const TETO = {ovo:200,tofu:300,pts:60,frango:220,patinho:190,tilapia:260,atum:180,queijo:70,iogurte:400,bsoja:480,arroz:280,feijao:240,preto:260,lentilha:340,grao:220,macarrao:300,aveia:70,cuscuz:300,tapioca:80,pao:125,banana:140,maca:130,mamao:300,abacate:150,batata:350,mandioca:300,abobora:300,brocolis:250,couve:150,tomate:300,folhas:100,cenoura:150,azeite:18,pasta:36,castanha:30,linhaca:15};
const PISO = {tapioca:40,aveia:20,cuscuz:90,macarrao:90,arroz:60,linhaca:5,frango:50,patinho:70,tilapia:100,atum:60,tofu:90};
/* verduras nunca ficam abaixo da receita, mesmo em porções menores */
const VERDE = {brocolis:1,couve:1,abobora:1,tomate:1,folhas:1,cenoura:1};
/* para completar a refeição quando a receita bate no teto: gramas de uma porção */
const COMP = {laranja:140,banana:70,maca:130,mamao:200,iogurte:170,castanha:20,queijo:30,abacate:80};
/* ajusta as porções da receita para as calorias e a proteína daquela refeição */
function porcao(r,K,P,p,i){
  const xs=Object.keys(r.i), bruto=(x,a,b)=>lim(r.i[x]*(VERDE[x]?lim(b,1,1.6):AL[x].pr?a:b),PISO[x]||0,TETO[x]||1e3);
  const conta=(a,b,k)=>xs.reduce((t,x)=>t+AL[x].v[k]*bruto(x,a,b)/100,0);
  const acha=(f,alvo,mn,mx)=>{ if(f(mx)<=alvo) return mx; if(f(mn)>=alvo) return mn; for(let n=0;n<14;n++){ const c=(mn+mx)/2; f(c)<alvo?mn=c:mx=c; } return (mn+mx)/2; };
  const resto=a=>acha(b=>conta(a,b,0),K,.45,2.2), a=xs.some(x=>AL[x].pr)?acha(a=>conta(a,resto(a),1),P,.7,1.9):1, b=resto(a), out={};
  for(const x of xs){ const g=bruto(x,a,b), u=AL[x].u; out[x]=u?Math.max(1,Math.round(g/u[0]))*u[0]:g<16?Math.max(2,Math.round(g)):Math.round(g/5)*5; }
  if(r.mais){ const falta=K-soma(out)[0], [x,max]=r.mais; if(falta>40) out[x]=Math.min(Math.max(TETO[x]||1e3,out[x]||0),(out[x]||0)+Math.min(max,Math.round(falta/AL[x].v[0]*100/5)*5)); }
  // o que faltar entra como fruta ou acompanhamento, sem mexer no preparo
  const no=proibidos(p), low=p.dieta==='low', l=(low?['castanha','queijo','abacate','iogurte']:r.s==='r'?['laranja','banana','maca','mamao']:['laranja','maca','iogurte','banana','castanha']).filter(x=>!(x in out)&&!(AL[x].f||[]).some(y=>no.has(y)));
  for(let n=0,j=(i||0)%(l.length||1);n<l.length&&n<3;n++){ const x=l[(j+n)%l.length], falta=K-soma(out)[0], k=AL[x].v[0]*COMP[x]/100; if(falta<50) break; if(k<falta+35) out[x]=COMP[x]; }
  return out;
}
/* o alimento que mais dá proteína na receita, se for uma fonte de proteína */
const principal = r => { let a='',m=0; for(const x in r.i) if(AL[x].pr){ const v=AL[x].v[1]*r.i[x]; if(v>m){ m=v; a=x; } } return a; };
function cardapio(p,i,m,trocas){
  // primeiro o dia sem trocas, sem repetir receita nem a proteína principal; a troca de uma refeição não mexe nas outras
  const S=REFS[p.refeicoes], L=S.map(x=>opcoes(p,x[1])), K=[];
  S.forEach(([slot],j)=>{ const l=L[j],n=l.length, k0=i+(slot==='jantar'||slot==='ceia'?Math.ceil(n/2):0), ja=K.map((k,q)=>L[q][k]);
    let k=[...l.keys()].map(x=>(k0+x)%n).find(x=>!ja.some(r=>r.id===l[x].id||principal(r)&&principal(r)===principal(l[x]))); if(k===undefined) k=[...l.keys()].map(x=>(k0+x)%n).find(x=>!ja.some(r=>r.id===l[x].id)); K.push(k===undefined?k0%n:k); });
  S.forEach(([slot],j)=>{ const l=L[j],n=l.length; for(let t=((trocas||{})[slot]||0)%n;t>0;t--) do K[j]=(K[j]+1)%n; while(n>K.length&&K.some((k,q)=>q!==j&&L[q][k].id===l[K[j]].id)); });
  return S.map(([slot,tipo,parte],j)=>{
    const ops=L[j], n=ops.length, r=ops[K[j]], ing=porcao(r,m.kcal*parte,m.prot*parte,p,i), v=soma(ing).map(Math.round);
    return {slot,r,ing,v,n};
  });
}
const qtdTxt = (a,g) => { const u=AL[a].u; if(!u) return g+' g'; const n=g/u[0]; return n+' '+(n>1?u[2]:u[1]); };

/* ---- ponto de partida e projeção ---- */
const FAIXA = i => i<18.5?'abaixo do peso':i<25?'peso adequado':i<30?'sobrepeso':'obesidade';
const nivel = p => { const n=(+p.flexoes/4 + +p.agacha/3 + +p.pranchaT/3)/3; return n<.34?'Iniciante':n<.67?'Intermediário':'Avançado'; };
/* simula semana a semana: o gasto cai um pouco quando o peso cai */
function projecao(p,peso){
  const m=metas(p,peso), meta=+p.meta; if(!meta||Math.abs(meta-peso)<.5||m.obj==='saude') return null;
  const s=Math.sign(meta-peso); if(Math.sign(m.kcal-m.gasto)!==s) return null;
  const pts=[peso]; let w=peso; for(let i=1;i<=78;i++){ const g=metas({...p,objetivo:p.objetivo},w).gasto; w+=(m.kcal-g)*7/7700; if((meta-w)*s<=0){ const a=pts[pts.length-1]; return {pts:[...pts,meta],sem:i-1+(meta-a)/(w-a),chega:true}; } pts.push(w); if(Math.abs(m.kcal-g)<40) break; }
  return {pts,sem:pts.length-1,chega:false};
}
const lista_ = l => l.length<2?l.join(''):l.slice(0,-1).join(', ')+' e '+l[l.length-1];
/* melhor horário para treinar, pelas respostas */
function horario(p){
  if(p.trab==='noite') return 'Com turno da noite, treine antes de sair para o trabalho e deixe as 2 horas antes de dormir livres.';
  if(p.disp==='oscila') return 'Sua energia cai depois do almoço. Tente treinar de manhã ou no fim da tarde.';
  if(p.disp==='baixa') return 'Nos dias de pouca energia, faça a versão de 10 minutos. Ela conta como treino.';
  return {manha:'Treine de manhã, antes de o dia começar a pedir atenção.',almoco:'Treine no meio do dia, com pelo menos 2 horas depois de comer.',noite:'Treine no fim do dia e jante depois.'}[p.hora]||'';
}
/* hábito da semana (0 a 3) */
function habitoSem(p,w){ const l=[...(p.habitos||[]).filter(x=>HABITOS[x])]; if(p.sono&&+p.sono<7) l.push('sono'); if(['0','1'].includes(p.aguaH)) l.push('agua'); ['roupa','passos','agua','sono'].forEach(x=>{ if(!l.includes(x)) l.push(x); }); return HABITOS[l[w%l.length]]; }

/* ---- contador de passos: recebe a aceleração (m/s², com gravidade) e avisa cada passo ---- */
function passometro(aoContar){
  let lp=null,base=9.8,ant=0,antS=0,sobe=false,vale=0,amp=2,ult=0,pend=[],on=false,total=0; const iv=[];
  const limpa=()=>{ pend=[]; on=false; iv.length=0; };
  return { get total(){return total;}, get cadencia(){ const l=iv.slice(-8); return l.length>2?60/(l.reduce((a,b)=>a+b,0)/l.length):0; }, limpa,
    amostra(t,x,y,z){ const a=Math.hypot(x,y,z); if(!isFinite(a)) return; if(lp===null){ lp=a; base=a; ant=t; return; }
      const dt=Math.min(.25,Math.max(.001,t-ant)); ant=t; lp+=(a-lp)*(1-Math.exp(-dt/.09)); base+=(lp-base)*(1-Math.exp(-dt/1.1)); const s=lp-base;
      if(ult&&t-ult>1.9&&(on||pend.length)) limpa();
      if(s<vale) vale=s;
      if(s>antS) sobe=true; else if(sobe&&s<antS){ sobe=false; const pico=antS, alt=pico-vale, th=Math.max(1,amp*.33);
        if(pico>.28&&alt>th&&t-ult>.27){ const d=ult?t-ult:0; amp+=(Math.min(alt,9)-amp)*.18; ult=t; vale=s;
          if(d&&d<1.4){ iv.push(d); if(iv.length>12) iv.shift(); }
          if(on){ total++; aoContar(1,t); } else { pend.push(t); const l=iv.slice(-6); if(pend.length>=9&&l.length>=6){ const md=l.reduce((a,b)=>a+b,0)/l.length, dp=Math.sqrt(l.reduce((a,b)=>a+(b-md)**2,0)/l.length); if(dp/md<.3&&md>.28&&md<1.1){ on=true; total+=pend.length; aoContar(pend.length,t); pend=[]; } else pend.shift(); } } } }
      antS=s; } };
}
