/* ===== Utilidades ===== */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf = (n,c=0) => Number(n).toLocaleString('pt-BR',{maximumFractionDigits:c}), num = s => parseFloat(String(s).replace(',','.')), inteiro = s => parseInt(String(s).replace(/\D/g,''),10);
const hoje = () => ymd(new Date()), DS = ['dom','seg','ter','qua','qui','sex','sáb'];
const dataTxt = s => deYmd(s).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}), dataCurta = s => deYmd(s).toLocaleDateString('pt-BR',{day:'numeric',month:'short'});
const min1 = s => s?s[0].toLowerCase()+s.slice(1):'';
const LINK = document.querySelector('meta[name=link-app]')?.content||'';   // endereço desta página dentro do Claude, posto por ferramentas/artefato.py

/* ===== Guardar: neste aparelho e na conta ===== */
const APK=!!window.Aparelho;            // dentro do aplicativo Android
const LS='quatro-semanas'; let D={}, sujo={}, col=null, nuvem=APK?'local':'abrindo';
const leJson=f=>{ try{ return JSON.parse(f()||'null'); }catch{ return null; } };
{ const a=leJson(()=>localStorage.getItem(LS)), b=APK?leJson(()=>Aparelho.le()):null, o=b&&b.D&&(!a||(b.em||0)>=(a.em||0))?b:a; if(o){ D=o.D||{}; sujo=o.sujo||{}; } }
let gravar=0; const grava=()=>{ clearTimeout(gravar); gravar=0; try{ Aparelho.guarda(JSON.stringify({D,em:Date.now()})); }catch{} };
const local=()=>{ try{ localStorage.setItem(LS,JSON.stringify({D,sujo,em:Date.now()})); }catch{} if(APK&&!gravar) gravar=setTimeout(grava,250); };
const fila={};
function envia(id){ if(!col||nuvem!=='ok'||fila[id]) return; const o=D[id]; if(!o) return; fila[id]=1;
  col.doc(id).set(JSON.parse(JSON.stringify(o))).then(()=>{ fila[id]=0; if(D[id]&&D[id].t!==o.t) envia(id); else { delete sujo[id]; local(); } })
  .catch(()=>{ fila[id]=0; if(nuvem==='ok'){ nuvem='falhou'; if(V.aba==='perfil') tela(); } }); }
function salva(id,o){ D[id]={...o,t:Math.max(Date.now(),((D[id]||{}).t||0)+1)}; if(!APK) sujo[id]=1; local(); envia(id); }
const dia=s=>D['d'+s]||{}, muda=(s,o)=>salva('d'+s,{...dia(s),...o});
const P=()=>D.perfil;
async function conecta(){ if(APK) return; try{
  if(!window.claude?.use) throw 0; const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]); if(!db||!user) throw 0;
  const uid=await user.id(); if(!uid) throw 0; col=db.collection('data/users/'+uid);
  col.onSnapshot(s=>{ if(s.metadata&&s.metadata.fromCache) return; const antes=JSON.stringify(D), vistos={};
    s.docs.forEach(d=>{ vistos[d.id]=1; const o=JSON.parse(JSON.stringify(d.data())); if(!sujo[d.id]||(o.t||0)>(D[d.id]?.t||0)){ D[d.id]=o; delete sujo[d.id]; } });
    for(const id in D) if(!vistos[id]&&!sujo[id]) delete D[id];
    const era=nuvem; nuvem='ok'; local(); for(const id in sujo) envia(id);
    if((JSON.stringify(D)!==antes||era!=='ok')&&!ocupado()&&!(era==='ok'&&Q.on)&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) tela();
  },()=>{ nuvem='falhou'; if(!ocupado()) tela(); });
}catch{ nuvem='falhou'; if(!ocupado()) tela(); } }

/* ===== Boneco em SVG ===== */
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches, QD={};
const cicloDe=id=>EX[id].ms||(EX[id].fam==='cond'?1300:3000);
function quadro(id){ if(QD[id]) return QD[id]; const e=EX[id]; let x0=1e9,x1=-1e9,y0=1e9;
  e.F.forEach(p=>{ const j=articula(e,mistura(p,p,0)); for(const k of ['S1','S2','P','W','A','W2','A2','H','E','K','E2','K2']) if(j[k]){ const q=k==='H'?10:k[0]==='A'?9:6; x0=Math.min(x0,j[k][0]-q); x1=Math.max(x1,j[k][0]+q); y0=Math.min(y0,j[k][1]-q); } });
  const [a,b]={banco:[1e3,191],bancoPe:[16,-1e3],bancoTri:[22,-1e3],cadeira:[40,-1e3],barra:[48,152],parede:[1e3,170],paredeCostas:[74,-1e3]}[e.prop]||[1e3,-1e3]; x0=Math.min(x0,a); x1=Math.max(x1,b); if(e.prop==='barra') y0=Math.min(y0,-18);
  return QD[id]=[x0,y0,x1]; }
const tapete=id=>{ const [x0,,x1]=quadro(id),p=EX[id].prop, a=Math.max(x0-8,p==='paredeCostas'?91:-999), b=Math.min(x1+8,p==='parede'?154:999); return `<rect x="${a.toFixed(1)}" y="124.6" width="${(b-a).toFixed(1)}" height="3.2" rx="1.6" fill="#7f9dff"/>`; };
const figura=(id,t,foco)=>paraSvg(corpo(EX[id],poseEm(id,t),foco));
function svg(id,vivo,foco){ const e=EX[id],[x0,y0,x1]=quadro(id), y=Math.min(y0,vivo?58:74)-3, m=foco?e.m:0, fixo=e.F.length>2?.35:.5;
  return `<svg viewBox="${(x0-5).toFixed(1)} ${y.toFixed(1)} ${(x1-x0+10).toFixed(1)} ${(132-y).toFixed(1)}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${esc(e.n)}">${paraSvg(MOVEIS[e.prop]||[])}<path d="M-900 125H1100V460H-900Z" class="chao"/>${tapete(id)}<g ${vivo&&!calmo?`data-f="${id}"${foco?' data-m="1"':''}`:''}>${figura(id,vivo&&!calmo?0:fixo,m)}</g></svg>`; }
let ultQ=0; function anima(ts){ requestAnimationFrame(anima); if(ts-ultQ<30) return; ultQ=ts; const d=$('#dlg').open;
  document.querySelectorAll('[data-f]').forEach(g=>{ if(d&&!g.closest('dialog')) return; const id=g.dataset.f; g.innerHTML=figura(id,(ts/cicloDe(id))%1,g.dataset.m?EX[id].m:0); }); }

/* ===== Questionário ===== */
const SEC=['Objetivo','Nível','Rotina','Alimentação','Medidas','Metas'];
const QS=[
 {s:0,id:'exp',t:'Você já treinou calistenia?',o:[['nunca','Nunca treinei'],['pouco','Já tentei, mas parei'],['sempre','Treino de vez em quando']]},
 {s:0,id:'objetivo',t:'O que você mais quer nas próximas quatro semanas?',o:[['musculo','Ganhar músculo'],['peso','Perder peso'],['recomp','Perder gordura e ganhar músculo'],['saude','Melhorar o condicionamento geral']]},
 {s:0,id:'extras',v:1,t:'O que mais você espera do desafio?',o:[['folego','Mais fôlego e resistência'],['postura','Melhor postura e flexibilidade'],['energia','Mais disposição no dia a dia'],['habito','Criar o hábito de treinar'],['nada','Só o objetivo principal']]},
 {s:0,id:'corpo',t:'Como está seu corpo hoje?',o:[['magro','Magro'],['medio','Porte médio'],['forte','Robusto'],['acima','Acima do peso que eu gostaria']]},
 {s:0,id:'alvo',t:'Que direção você quer dar a ele?',o:[['leve','Mais leve'],['atletico','Mais atlético'],['definido','Mais definido'],['volume','Com mais volume']]},
 {s:0,id:'foco',v:1,t:'Quais regiões você quer trabalhar mais?',d:'Elas ganham uma série extra em parte dos treinos.',o:[['barriga','Abdômen'],['peito','Peito'],['bracos','Braços'],['costas','Costas'],['pernas','Pernas e glúteos'],['nada','Corpo todo por igual']]},
 {s:0,id:'melhor',t:'Quando você esteve na sua melhor forma?',o:[['1','Há menos de um ano'],['2','Há 1 ou 2 anos'],['3','Há 3 anos ou mais'],['0','Ainda não estive']]},
 {s:0,id:'tend',t:'Como seu peso costuma se comportar?',o:[['dificil','Tenho dificuldade para ganhar'],['oscila','Ganho e perco com facilidade'],['rapido','Ganho rápido e perco devagar']]},
 {s:1,info:1,fig:'flexao',t:'Vamos achar seu ponto de partida',x:p=>({musculo:'Para ganhar músculo com o peso do corpo, o que conta é chegar perto do seu limite com boa técnica. As próximas perguntas definem a variação certa de cada exercício.',peso:'O treino preserva músculo enquanto a alimentação cuida do peso. As próximas perguntas definem a variação certa de cada exercício.',recomp:'Força no treino e proteína no prato trabalham juntas aqui. As próximas perguntas definem a variação certa de cada exercício.',saude:'Vamos começar em um nível que você consiga repetir na semana seguinte. É isso que cria condicionamento.'}[p.objetivo])},
 {s:1,id:'flexoes',t:'Quantas flexões completas você faz seguidas?',o:[['0','Nenhuma'],['1','1 a 5'],['2','6 a 12'],['3','13 a 25'],['4','Mais de 25']]},
 {s:1,id:'agacha',t:'E agachamentos livres?',o:[['0','Até 10'],['1','11 a 25'],['2','26 a 40'],['3','Mais de 40']]},
 {s:1,id:'pranchaT',t:'Quanto tempo você segura uma prancha?',o:[['0','Menos de 15 segundos'],['1','15 a 30 segundos'],['2','30 a 60 segundos'],['3','Mais de 1 minuto']]},
 {s:1,id:'flexi',t:'De pernas esticadas, até onde suas mãos chegam?',o:[['boa','Encosto no chão'],['media','Chego perto dos pés'],['pouca','Mal passo dos joelhos'],['naosei','Não sei']]},
 {s:1,id:'freq',t:'Com que frequência você treinou nos últimos três meses?',o:[['3','3 vezes por semana ou mais'],['2','1 ou 2 vezes por semana'],['1','Algumas vezes no mês'],['0','Quase nunca']]},
 {s:1,id:'equip',v:1,t:'O que você tem para treinar?',d:'O plano funciona sem nenhum equipamento.',o:[['barra','Barra fixa'],['paralelas','Paralelas'],['nada','Só o chão, um banco e uma cadeira']]},
 {s:1,id:'barras',se:p=>temBarra(p),t:'Quantas barras fixas você faz?',o:[['0','Nenhuma'],['1','1 a 3'],['2','4 a 8'],['3','9 ou mais']]},
 {s:1,id:'dor',v:1,t:'Alguma região incomoda ao se mexer?',d:'Eu tiro do plano os exercícios que mais exigem dela.',o:[['ombro','Ombros'],['punho','Punhos'],['lombar','Lombar'],['joelho','Joelhos'],['nada','Nenhuma']]},
 {s:1,id:'saude',v:1,t:'Alguma destas situações vale para você?',d:'Serve para deixar o plano mais seguro.',o:[['peito','Dor no peito ou tontura com esforço'],['coracao','Problema cardíaco ou pressão sem controle'],['cirurgia','Cirurgia ou lesão recente'],['cronica','Diabetes ou doença renal'],['gestacao','Gestação ou pós-parto recente'],['nada','Nenhuma']]},
 {s:1,info:1,fig:'gato',se:p=>alerta(p),t:'Converse com um profissional antes de começar',x:()=>'Pelo que você marcou, peça liberação médica antes do primeiro treino. Vou montar uma versão suave, sem saltos e sem corte de calorias. Pare e procure atendimento se sentir dor no peito, falta de ar fora do comum ou desmaio.'},
 {s:2,info:1,fig:'agachamento',t:'Cada treino é guiado na tela',x:()=>'Todo exercício tem um vídeo curto com o movimento, o erro mais comum e a correção. Durante a série, o app marca o tempo e soma as calorias. Agora vamos encaixar isso na sua semana.'},
 {s:2,id:'dias',v:1,min:2,max:6,t:'Em quais dias você vai treinar?',d:'Escolha de 2 a 6. Três ou quatro é um bom começo.',o:[[1,'Segunda'],[2,'Terça'],[3,'Quarta'],[4,'Quinta'],[5,'Sexta'],[6,'Sábado'],[0,'Domingo']]},
 {s:2,id:'tempo',t:'Quanto tempo por treino?',o:[[15,'Cerca de 15 minutos'],[25,'Cerca de 25 minutos'],[40,'Cerca de 40 minutos']]},
 {s:2,id:'hora',t:'Em que horário fica mais fácil?',o:[['manha','De manhã'],['almoco','No meio do dia'],['noite','No fim do dia'],['varia','Varia']]},
 {s:2,id:'trab',t:'Como é seu horário de trabalho ou estudo?',o:[['dia','De dia, com horário fixo'],['noite','À noite ou em plantões'],['flex','Horário flexível'],['livre','Não trabalho nem estudo agora']]},
 {s:2,id:'rotina',t:'Como é seu dia fora do treino?',o:[['sentado','Quase todo sentado'],['misto','Um pouco sentado, um pouco em movimento'],['pe','Quase todo em pé ou andando']]},
 {s:2,id:'disp',t:'Como fica sua energia ao longo do dia?',o:[['baixa','Baixa quase o dia todo'],['oscila','Cai depois do almoço'],['estavel','Estável'],['alta','Alta']]},
 {s:2,id:'sono',t:'Quantas horas você dorme?',o:[['5','Menos de 5'],['6','5 a 6'],['7','7 a 8'],['9','Mais de 8']]},
 {s:2,id:'aguaH',t:'Quanta água você bebe por dia?',o:[['1','Até 2 copos'],['2','3 a 6 copos'],['3','7 copos ou mais'],['0','Quase só café e outras bebidas']]},
 {s:3,id:'dieta',t:'Como você quer comer?',o:[['tudo','De tudo','Arroz, feijão, carnes, ovos e verduras'],['medit','Mediterrânea','Mais peixe, azeite, grãos e verduras'],['low','Com pouco carboidrato','Sem arroz, massa, pão e tapioca'],['peixe','Peixe, sem outras carnes'],['veg','Vegetariana','Com ovos e leite'],['vegana','Vegana']]},
 {s:3,id:'restr',v:1,t:'O que precisa ficar fora do cardápio?',d:'Em caso de alergia, confira sempre o rótulo e o risco de contaminação.',o:[['leite','Leite e derivados'],['gluten','Glúten'],['ovo','Ovo'],['peixe','Peixe'],['nozes','Amendoim e castanhas'],['soja','Soja'],['nada','Nada']]},
 {s:3,id:'habitos',v:1,t:'Algum destes hábitos é seu?',d:'Cada semana do desafio cuida de um hábito.',o:[['tedio','Como por tédio ou ansiedade'],['noite','Belisco tarde da noite'],['pular','Pulo refeições'],['rapido','Como rápido demais'],['nada','Nenhum']]},
 {s:3,id:'vontade',v:1,t:'Do que você sente mais vontade?',d:'O app sugere trocas para esses momentos.',o:[['doce','Doces'],['salgado','Salgadinhos'],['fast','Lanches e fast food'],['refri','Refrigerante'],['nada','Nada em especial']]},
 {s:3,id:'refeicoes',t:'Quantas refeições cabem no seu dia?',o:[[3,'3','Café, almoço e jantar'],[4,'4','Com um lanche à tarde'],[5,'5','Com lanche e ceia']]},
 {s:3,id:'cal',t:'Quer acompanhar calorias?',o:[['sim','Sim, nas refeições e nos exercícios'],['nao','Não, só o cardápio e as porções']]},
 {s:4,num:1,t:'Seus dados para as contas',d:'Servem para estimar energia, proteína e água.'},
 {s:5,id:'motivo',t:'O que mais move você agora?',o:[['saude','Cuidar da saúde'],['forca','Ficar mais forte'],['bem','Me sentir bem com meu corpo'],['energia','Ter mais energia'],['prova','Provar que eu consigo']]},
 {s:5,id:'evento',t:'Tem alguma data importante chegando?',o:[['ferias','Férias'],['festa','Festa ou casamento'],['aniver','Aniversário'],['prova','Corrida ou competição'],['outro','Outra data'],['nada','Não']]},
 {s:5,id:'eventoData',data:1,se:p=>p.evento&&p.evento!=='nada',t:'Quando vai ser?',d:'A data aparece na contagem regressiva e na projeção de peso.'},
 {s:5,id:'barreira',t:'O que mais atrapalhou das outras vezes?',o:[['motivacao','Perder a motivação'],['plano','Não ter um plano claro'],['tempo','Falta de tempo'],['dor','Dor ou cansaço'],['nada','Nada disso']]},
 {s:5,id:'conf',t:'Quanto você confia que vai completar as quatro semanas?',o:[['1','Muito'],['2','Mais ou menos'],['3','Pouco']]},
 {s:5,id:'quando',t:'Quando o desafio começa?',o:()=>[['0','Hoje'],['1','Amanhã'],['s','Na próxima segunda-feira']]}
];
const NOVAS=['foco','flexi','freq','trab','disp','habitos','vontade','motivo','evento','eventoData','barreira','conf'];
const ops=q=>typeof q.o==='function'?q.o():q.o, qDe=id=>QS.find(x=>x.id===id);
const rotulo=(id,v)=>{ const o=ops(qDe(id)); return [].concat(v??[]).map(x=>(o.find(y=>String(y[0])===String(x))||[])[1]).filter(Boolean).join(', '); };
let Q={on:0,i:0,r:{},erro:'',vq:2}; try{ const q=JSON.parse(localStorage.getItem(LS+'-q')||'null'); if(q) Q=q.vq===2?q:{...Q,on:q.on,r:q.r||{}}; }catch{}
const gq=()=>{ try{ localStorage.setItem(LS+'-q',JSON.stringify(Q)); }catch{} }, zeraQ=()=>{ Q={on:0,i:0,r:{},erro:'',vq:2}; try{ localStorage.removeItem(LS+'-q'); }catch{} };
const vale=i=>(!Q.l||Q.l.includes(QS[i].id))&&(!QS[i].se||!!QS[i].se(Q.r));
const faltam=()=>{ const p=P(); return p?[...NOVAS.filter(k=>k!=='eventoData'&&p[k]===undefined),...(p.cal==='nao'&&p.foco===undefined?['cal']:[])]:[]; };
function andaQ(d){ let i=Q.i+d; while(QS[i]&&!vale(i)) i+=d; if(i<0){ Q.on=P()?0:-1; if(Q.l) zeraQ(); } else if(i>=QS.length) return conclui(); else Q.i=i; Q.erro=''; gq(); tela(1); }
function avalia(r){ let h=num(r.altura); if(h>0&&h<3) h*=100; const kg=num(r.peso), mt=num(r.meta); if(!(h>=130&&h<=220&&kg>=35&&kg<=250)) return '';
  const i=imc(kg,h); let t=`<p><b>IMC ${nf(i,1)}:</b> ${FAIXA(i)}, pela classificação da OMS. O índice não separa músculo de gordura.</p>`;
  if(mt>=35&&mt<=250&&Math.abs(mt-kg)>=.5){ const d=(mt-kg)/kg*100; t+=d<0?`<p>${imc(mt,h)<18.5?'Esse peso desejado fica abaixo da faixa de referência para a sua altura.':`Chegar a ${nf(mt,1)} kg é perder ${nf(-d,-d<10?1:0)}% do peso atual.${i>=25&&-d>=5?' Uma redução de 5% a 10% já pode ajudar na pressão, no colesterol e na glicose, segundo o CDC.':''}`}</p>`:`<p>Chegar a ${nf(mt,1)} kg é ganhar ${nf(d,d<10?1:0)}% do peso atual.</p>`; }
  return `<div class="card g">${t}</div>`; }
function telaQuiz(){ const q=QS[Q.i],r=Q.r; let no=QS.filter((x,i)=>x.s===q.s&&(vale(i)||x===q)), w=(no.indexOf(q)+1)/no.length*100;
  const l=Q.l?QS.filter((x,i)=>vale(i)||x===q):null;
  const topo=`<div class="p lin"><button class="tx" data-a="qv" aria-label="Voltar"><svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 12H4M11 5l-7 7 7 7"/></svg></button>${l?`<div class="barra" style="flex:1"><i style="width:${(l.indexOf(q)+1)/l.length*100}%;background:var(--azul)"></i></div>`:`<div class="seg">${SEC.map((_,i)=>`<i style="--w:${i<q.s?100:i===q.s?w:0}%"></i>`).join('')}</div>`}<span class="sub">${SEC[q.s]}</span></div>`;
  if(q.info) return `<div class="quiz">${topo}<div class="palco" style="margin-top:16px">${svg(q.fig,1)}</div><div class="p g"><h1>${q.t}</h1><p>${q.x(r)}</p></div><div class="fim"><button class="bt" data-a="qn">Continuar</button></div></div>`;
  let c='',fim='';
  if(q.num){ const c1=(k,n,ph)=>`<label>${n}<input id="q-${k}" inputmode="decimal" data-q="${k}" value="${esc(r[k]??'')}" placeholder="${ph}"></label>`;
    c=`<div class="g"><label>Sexo, para a fórmula de gasto<select id="q-sexo" data-q="sexo"><option value="">Escolha</option><option value="h" ${r.sexo==='h'?'selected':''}>Masculino</option><option value="m" ${r.sexo==='m'?'selected':''}>Feminino</option></select></label><div class="par">${c1('idade','Idade','anos')}${c1('altura','Altura','cm')}${c1('peso','Peso atual','kg')}${c1('meta','Peso desejado','opcional')}</div><div id="vivo" aria-live="polite">${avalia(r)}</div></div>`; fim='<button class="bt" data-a="qnum">Continuar</button>'; }
  else if(q.data){ c=`<label>Data<input type="date" id="q-data" data-q="eventoData" min="${mais(hoje(),1)}" value="${esc(r.eventoData||'')}"></label>`; fim='<button class="bt" data-a="qdata">Continuar</button>'; }
  else { const m=q.v, sel=m?(r[q.id]||[]):r[q.id]; c=`<div class="g" role="${m?'group':'radiogroup'}">${ops(q).map(([v,n,s])=>opcao(m,v,n,s,m?sel.includes(v):sel===v,m?'qm':'qo')).join('')}</div>`;
    if(m) fim=`<button class="bt" data-a="qn" ${sel.length>=(q.min||1)&&sel.length<=(q.max||9)?'':'disabled'}>Continuar</button>`; else if(sel!==undefined) fim='<button class="bt" data-a="qn">Continuar</button>'; }
  return `<div class="quiz">${topo}<div class="p g" style="padding-bottom:16px"><h1>${q.t}</h1>${q.d?`<p class="sub">${q.d}</p>`:''}${c}${Q.erro?`<p class="erro" role="alert">${Q.erro}</p>`:''}</div>${fim?`<div class="fim">${fim}</div>`:''}</div>`; }
const opcao=(m,v,n,s,on,a)=>`<button class="op ${m?'q':''}" role="${m?'checkbox':'radio'}" aria-checked="${on}" data-a="${a}" data-v="${v}"><span>${n}${s?`<small>${s}</small>`:''}</span><b></b></button>`;
function validaNum(){ const r=Q.r,n=k=>num(r[k]); let e='', h=n('altura'); if(h>0&&h<3) h*=100;
  if(!r.sexo) e='Escolha o sexo usado na fórmula.'; else if(!(n('idade')>=18&&n('idade')<=90)) e='Este plano foi feito para adultos de 18 a 90 anos. Confira a idade.'; else if(!(h>=130&&h<=220)) e='Confira a altura, em centímetros.'; else if(!(n('peso')>=35&&n('peso')<=250)) e='Confira o peso, em quilos.';
  else if(r.meta&&!(n('meta')>=35&&n('meta')<=250)) e='Confira o peso desejado ou deixe em branco.';
  else if(r.meta&&n('meta')<n('peso')&&imc(n('meta'),h)<18.5) e=`Para a sua altura, esse peso fica abaixo da faixa de referência. Escolha pelo menos ${nf(Math.ceil(18.5*(h/100)**2))} kg ou deixe em branco.`;
  Q.erro=e; if(e){ gq(); return tela(); }
  Object.assign(r,{idade:Math.round(n('idade')),altura:Math.round(h),peso:n('peso'),meta:r.meta?n('meta'):''}); andaQ(1); }
const dataOk=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')&&s>hoje()&&s<mais(hoje(),1100);
function conclui(){ const r={...Q.r}, h=hoje(); if(r.evento==='nada') r.eventoData='';
  if(Q.l){ const n={...P()}; [...NOVAS,'cal'].forEach(k=>{ if(r[k]!==undefined) n[k]=r[k]; }); salva('perfil',n); zeraQ(); V.aba='ponto'; return tela(1); }
  let n=+r.quando||0; if(r.quando==='s') n=(8-deYmd(h).getDay())%7||7;
  r.inicio=mais(h,n); r.dias=[...r.dias].map(Number); if(!temBarra(r)) r.barras='0'; r.aj=-(r.conf==='3')-(r.freq==='0'); r.fam={}; delete r.quando;
  salva('perfil',r); muda(h,{peso:r.peso}); zeraQ(); V.aba='ponto'; tela(1); }

/* ===== Contas do dia ===== */
let V={aba:'hoje',d:null,dieta:'dia'};
const ocupado=()=>!!(T||PD);
const indice=()=>entre(P().inicio,hoje()), dias=()=>Object.keys(D).filter(k=>/^d\d/.test(k)).map(k=>k.slice(1)).sort(), pesos=()=>dias().filter(s=>dia(s).peso).map(s=>[s,dia(s).peso]);
const pesoAtual=()=>{ const l=pesos(); return l.length?l[l.length-1][1]:P().peso; }, M=()=>metas(P(),pesoAtual()), veCal=()=>P().cal!=='nao';
const no28=()=>[...Array(28)].map((_,i)=>mais(P().inicio,i)), feitos=()=>no28().filter(s=>dia(s).treino).length, totais=()=>[...Array(28)].filter((_,i)=>!sessao(P(),i).livre).length;
const testes=()=>dias().filter(s=>dia(s).teste&&s>=mais(P().inicio,-1)).map(s=>[s,dia(s).teste]);
const metaPassos=i=>({sentado:6000,misto:7500,pe:9000}[P().rotina]||7000)+Math.floor(lim(i,0,27)/7)*500;
const kcPassos=o=>kcalPassos(o.passos||0,pesoAtual())+(o.pke||0);
const kcTreino=h=>dias().reduce((t,s)=>{ const o=dia(s); return t+(o.treino&&(o.treino.em||s)===h?o.treino.kcal||0:0)+(s===h&&o.mob?.kcal||0); },0);
const comido=(h,i,m)=>{ const o=dia(h),r=o.ref||{}, t=(o.extra||[]).reduce((a,e)=>[a[0]+e.k,a[1]+(e.p||0)],[0,0]); let c; for(const s in r){ const z=r[s]; if(!z) continue; if(z.k>=0){ t[0]+=z.k; t[1]+=z.p||0; } else { c=c||cardapio(P(),lim(i,0,27),m,o.troca); const x=c.find(y=>y.slot===s); if(x){ t[0]+=x.v[0]; t[1]+=x.v[1]; } } } return t; };
/* marca ou desmarca a refeição do plano, guardando nome, calorias e proteína do que foi comido */
function marcaRef(d,slot){ const o=dia(d),r={...(o.ref||{})}; if(r[slot]) r[slot]=false; else { const x=cardapio(P(),lim(entre(P().inicio,d),0,27),M(),o.troca).find(y=>y.slot===slot); r[slot]=x?{n:x.r.n,k:x.v[0],p:x.v[1]}:true; } muda(d,{ref:r}); }
function sequencia(){ let n=0,s=hoje(); const at=x=>{const o=dia(x);return !!(o.treino||o.mob||o.agua||(o.passos||0)-(o.pn||0)>0||(o.passos||0)>=metaPassos(entre(P().inicio,x))||o.extra?.length||o.ref&&Object.values(o.ref).some(Boolean))}; if(!at(s)) s=mais(s,-1); while(at(s)){n++;s=mais(s,-1);} return n; }
const carga=x=>`${x.series} × ${x.v}${EX[x.id].t==='seg'?' s':''}${EX[x.id].lado?' por lado':''}`;
const gd=(n,u='')=>`<p class="big num">${n}${u?` <small>${u}</small>`:''}</p>`, minT=n=>nf(n)+(n===1?' minuto':' minutos'), diaMes=s=>s.slice(8)+'/'+s.slice(5,7);
const musculos=id=>lista_(EX[id].m.map(x=>NMUSC[x]));

/* ===== Peças de tela ===== */
const ICO={hoje:'M3 11l9-7 9 7v9H3zM9 20v-6h6v6',plano:'M4 6h16v14H4zM4 11h16M8 3v4M16 3v4',dieta:'M7 3v8M4 3v5a3 3 0 006 0V3M7 11v10M17 3c-3 2-3 8 0 9v9',evo:'M4 20V4M4 20h16M8 15l4-5 3 3 5-7',perfil:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-8 15-8 16 0',foto:'M4 7h4l2-3h4l2 3h4v12H4zM12 16.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7z',play:'M8 5v14l11-7z',fechar:'M6 6l12 12M18 6L6 18'};
const ico=(k,cheio)=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"${cheio?' style="fill:currentColor;stroke:none"':''}><path d="${ICO[k]}"/></svg>`;
const barra=(v,t,cor)=>`<div class="barra"><i style="width:${lim(v/(t||1)*100,0,100)}%${cor?`;background:${cor}`:''}"></i></div>`;
const linhaEx=(id,sub,dir='')=>`<button class="ex" data-a="ver" data-v="${id}" aria-label="${esc(EX[id].n)}: ver vídeo"><div class="mini">${svg(id)}<em>${ico('play',1)}</em></div><span><b>${EX[id].n}</b><small>${sub}</small></span>${dir?`<strong class="num">${dir}</strong>`:''}</button>`;
const btFoto=(h,slot,txt='Calorias pela foto')=>`<button class="b2 ic" data-a="foto" data-d="${h}" data-s="${slot||''}">${ico('foto')}${txt}</button>`;

/* ===== Gráficos: linha e colunas, com leitura por toque ===== */
let GR=[];
const passoG=(a,b,n)=>[.5,1,2,5,10,20,25,50,100,200,250,500,1000,2000,2500,5000,10000,20000].find(x=>(b-a)/x<=n)||50000;
const marcas_=(a,b,n=4)=>{ const s=passoG(a,b,n),r=[]; for(let v=Math.ceil(a/s-1e-9)*s;v<=b+1e-9;v+=s) r.push(+v.toFixed(2)); return r; };
const caixaG=(W,H,corpo,desc,cab,lin,reg)=>{ const k=GR.push({W,...reg})-1; return `<figure class="graf" data-g="${k}"><div class="gp" tabindex="0" role="img" aria-label="${esc(desc)}"><svg viewBox="0 0 ${W} ${H}">${corpo}<path class="gmira" d="" /></svg><div class="gdica" hidden><b></b><span></span></div></div><details data-id="g${esc(cab[1])}"><summary>Ver números</summary><table><thead><tr>${cab.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${lin.map(l=>`<tr>${l.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></details></figure>`; };
/* pts: [x, y]; fx e fy: textos de x e y; ref: [valor, nome]; mk: pontos nomeados [x, y, nome] */
function graLinha({pts,fx,fy,ref,mk=[],desc,cab,eixo}){ const W=340,H=206,L=34,R=12,A=24,B=26,n=pts.length-1,x0=pts[0][0],xN=pts[n][0]||1; const vs=[...pts.map(p=>p[1]),...(ref?[ref[0]]:[])]; let a=Math.min(...vs),b=Math.max(...vs); const f=Math.max(.6,(b-a)*.14), cai=pts[n][1]<pts[0][1]; a-=cai?f*1.9:f;b+=f;
  const X=x=>L+(x-x0)/((xN-x0)||1)*(W-L-R), Y=y=>A+(b-y)/(b-a)*(H-A-B), dd=pts.map(p=>`${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('L');
  const tk=marcas_(a,b,4).filter(v=>Y(v)<H-B-6);
  return caixaG(W,H,`${tk.map(v=>`<path class="gg" d="M${L} ${Y(v).toFixed(1)}H${W-R}"/><text class="gt" x="${L-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end">${nf(v,1)}</text>`).join('')}<path class="gb" d="M${L} ${H-B}H${W-R}"/>
   <path d="M${dd}L${X(xN).toFixed(1)} ${H-B}L${X(x0).toFixed(1)} ${H-B}Z" fill="var(--g1)" opacity=".1"/>${ref?`<path class="gr" d="M${L} ${Y(ref[0]).toFixed(1)}H${W-R}"/><text class="gn" x="${L+4}" y="${(Y(ref[0])+(Y(ref[0])>H-B-22?-6:15)).toFixed(1)}">${ref[1]}</text>`:''}
   <path d="M${dd}" fill="none" stroke="var(--g1)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
   ${mk.map(([x,y,t])=>{ const px=X(x),py=Y(y),dir=px>W-110,ab=cai&&x===xN; return `<circle class="gp1" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5"/><text class="gv" x="${(px+(dir?0:9)).toFixed(1)}" y="${(py+(ab?19:-10)).toFixed(1)}" ${dir?'text-anchor="end"':''}>${t}</text>`; }).join('')}
   ${(eixo||[[x0,fx(x0)],[xN,fx(xN)]]).map(([x,t],i,l)=>`<text class="gt" x="${X(x).toFixed(1)}" y="${H-7}" text-anchor="${i===0?'start':i===l.length-1?'end':'middle'}">${t}</text>`).join('')}`,desc,cab,pts.map(p=>[fx(p[0]),fy(p[1])]),{px:pts.map(p=>X(p[0])),py:pts.map(p=>Y(p[1])),y0:A,y1:H-B,tx:pts.map(p=>[fy(p[1]),fx(p[0])])}); }
/* l: [rótulo, valor, texto da dica] */
function graColuna({l,ref,fy,desc,cab}){ const W=340,H=176,L=40,R=8,A=22,B=24, mx=Math.max(ref?ref[0]:0,...l.map(x=>x[1]),1)*1.12, Y=v=>A+(1-v/mx)*(H-A-B), cw=(W-L-R)/l.length, w=Math.min(24,cw-8), u=l.length-1;
  return caixaG(W,H,`${marcas_(0,mx,3).filter(v=>v).map(v=>`<path class="gg" d="M${L} ${Y(v).toFixed(1)}H${W-R}"/><text class="gt" x="${L-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end">${nf(v)}</text>`).join('')}
   ${l.map(([r,v],i)=>{ const x=L+cw*i+(cw-w)/2,y=Y(v),h=H-B-y,q=Math.min(4,h); return `${v>0?`<path d="M${x.toFixed(1)} ${H-B}v${(-(h-q)).toFixed(1)}q0 ${-q} ${q} ${-q}h${(w-2*q).toFixed(1)}q${q} 0 ${q} ${q}V${H-B}Z" fill="var(--g1)"/>`:''}<text class="gt" x="${(x+w/2).toFixed(1)}" y="${H-7}" text-anchor="middle">${r}</text>${i===u&&v>0?`<text class="gv" x="${(x+w/2+(cw>40?0:4)).toFixed(1)}" y="${(y-6).toFixed(1)}" text-anchor="${v>9999?'end':'middle'}">${nf(v)}</text>`:''}`; }).join('')}
   <path class="gb" d="M${L} ${H-B}H${W-R}"/>${ref?`<path class="gr" d="M${L} ${Y(ref[0]).toFixed(1)}H${W-R}"/><text class="gn" x="${L+2}" y="${(Y(ref[0])-6).toFixed(1)}">${ref[1]}</text>`:''}`,desc,cab,l.map(x=>[x[2],fy(x[1])]),{px:l.map((_,i)=>L+cw*i+cw/2),py:l.map(x=>Y(x[1])),col:1,y0:A,y1:H-B,tx:l.map(x=>[fy(x[1]),x[2]])}); }
const barras=l=>{ const mx=Math.max(...l.map(x=>x[1]),.1); return `<ul class="rk">${l.map(([n,v,t])=>`<li><div class="lin"><span>${n}</span><b class="num">${t}</b></div><i style="width:${Math.max(1.5,v/mx*100)}%"></i></li>`).join('')}</ul>`; };
function dicaG(fig,i){ const g=GR[+fig.dataset.g], d=fig.querySelector('.gdica'), m=fig.querySelector('.gmira'); if(!g) return; if(i===null){ d.hidden=true; m.setAttribute('d',''); fig.dataset.i=''; return; }
  i=lim(i,0,g.px.length-1); fig.dataset.i=i; const k=fig.querySelector('svg').clientWidth/g.W; d.hidden=false; d.children[0].textContent=g.tx[i][0]; d.children[1].textContent=g.tx[i][1]; const w=d.offsetWidth, cx=g.px[i]*k; d.style.left=lim(cx-w/2,0,fig.clientWidth-w)+'px'; d.style.top=Math.max(-8,g.py[i]*k-d.offsetHeight-14)+'px';
  m.setAttribute('d',g.col?'':`M${g.px[i]} ${g.y0}V${g.y1}`); }
const pertoG=(fig,e)=>{ const g=GR[+fig.dataset.g],r=fig.querySelector('svg').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*g.W; let b=0; g.px.forEach((p,i)=>{ if(Math.abs(p-x)<Math.abs(g.px[b]-x)) b=i; }); return b; };
['pointermove','pointerdown'].forEach(ev=>document.addEventListener(ev,e=>{ const p=e.target.closest?.('.gp'); document.querySelectorAll('.graf').forEach(f=>{ if(p&&f.contains(p)) dicaG(f,pertoG(f,e)); else if(f.dataset.i) dicaG(f,null); }); }));
document.addEventListener('keydown',e=>{ const p=e.target.closest?.('.gp'); if(!p||!/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); const f=p.closest('.graf'),n=GR[+f.dataset.g].px.length; dicaG(f,f.dataset.i?+f.dataset.i+(e.key==='ArrowLeft'?-1:1):n-1); });

/* ===== Telas ===== */
function abertura(){ return `<div class="palco alto"><h1 style="font-size:42px">Quatro semanas de calistenia</h1><p class="sub" style="margin-top:12px;font-size:17px">28 dias de treino guiado por vídeo, cardápio, contador de passos e calorias pela foto do prato.</p>${svg('burpee',1)}</div><div class="p g"><p>Responda ao questionário, em cerca de 5 minutos, e receba um plano para o seu nível. É grátis e não tem versão paga.</p><button class="bt" data-a="qi">${Q.i?'Continuar questionário':'Montar meu plano'}</button>${APK?'<button class="b2" data-a="traz">Trazer meus dados do Claude</button>':''}<p class="nota">Suas respostas ficam ${APK?'só neste celular':'na sua conta'}. O plano é educativo e não substitui médico, nutricionista ou profissional de educação física.</p></div>`; }
const escalaImc=i=>`<div class="imc" style="--p:${lim((i-15)/25*100,1,99)}%" role="img" aria-label="IMC ${nf(i,1)} em uma escala de 15 a 40"><div>${[[3.5,18.5],[6.5,25],[5,30],[10,99]].map(([w,t],k,l)=>`<i style="flex:${w}" class="${i<t&&(k===0||i>=l[k-1][1])?'on':''}"></i>`).join('')}</div><p class="num"><span style="left:14%">18,5</span><span style="left:40%">25</span><span style="left:60%">30</span></p></div>`;
const NFOCO={barriga:'abdômen',peito:'peito',bracos:'braços',pernas:'pernas e glúteos',costas:'costas'}, NDOR={ombro:'os ombros',punho:'os punhos',lombar:'a lombar',joelho:'os joelhos'};
/* resumo das respostas, antes do plano */
function telaPonto(){ const p=P(),i=imc(pesoAtual(),p.altura), l=(a,b,c)=>b?`<div class="linha"><p class="sub">${a}</p><p><b>${b}</b></p>${c?`<p class="sub">${c}</p>`:''}</div>`:'';
  const foco=(p.foco||[]).filter(x=>FOCO[x]).map(x=>NFOCO[x]);
  return `<div class="palco"><h1>Seu ponto de partida</h1><p class="sub" style="margin-top:8px">O que o plano leva em conta.</p>${svg('agachamento',1,1)}</div><div class="p g">
  <div class="card"><div class="lin"><p class="sub">IMC</p><p class="sub">${FAIXA(i)}</p></div><p class="big num">${nf(i,1)}</p>${escalaImc(i)}<p class="nota">Faixas da OMS. O índice não separa músculo de gordura, então serve só como referência.</p></div>
  <div>${l('Nível de força',nivel(p),`${rotulo('flexoes',p.flexoes)} ${p.flexoes==='0'?'flexão':'flexões'}, ${min1(rotulo('agacha',p.agacha))} agachamentos e ${min1(rotulo('pranchaT',p.pranchaT))} de prancha`)}${l('Seu dia',rotulo('rotina',p.rotina),`Dorme ${min1(rotulo('sono',p.sono))} horas`)}${l('Energia',rotulo('disp',p.disp),horario(p))}${l('Foco',foco.length?lista_(foco).replace(/^./,x=>x.toUpperCase()):p.foco?'Corpo todo por igual':'')}${l('O que move você',rotulo('motivo',p.motivo))}</div>
  <button class="bt" data-a="aba" data-v="resumo">Ver meu plano</button></div>`; }
function ajustes(p){ const l=[], f=(p.foco||[]).filter(x=>FOCO[x]), dor=(p.dor||[]).filter(x=>NDOR[x]), h=(p.habitos||[]).filter(x=>HABITOS[x]), v=(p.vontade||[]).filter(x=>TROCAS[x]);
  if(f.length) l.push(['Mais '+lista_(f.map(x=>NFOCO[x])),'Uma série extra por treino, em rodízio.']);
  if(dor.length) l.push(['Menos carga para '+lista_(dor.map(x=>NDOR[x])),'Tirei os exercícios que mais exigem essa região.']);
  if(/pouca|naosei/.test(p.flexi)) l.push(['Mais alongamento','Dois alongamentos a mais no fim de cada treino.']);
  if(p.conf==='3'||p.freq==='0') l.push(['Começo mais leve','A carga sobe conforme a sua avaliação depois de cada treino.']);
  if(p.barreira==='tempo') l.push(['Treino de 10 minutos','Todo treino tem uma versão curta para dia apertado.']); else if(p.barreira==='plano') l.push(['Tudo definido','O dia abre com treino, cardápio e hábito já escolhidos.']); else if(p.barreira==='motivacao') l.push(['Metas pequenas','Um hábito por semana e conquistas pelo caminho.']);
  if(h.length) l.push([HABITOS[h[0]][0],'É o hábito da sua primeira semana.']);
  if(v.length) l.push(['Trocas para '+lista_(v.map(x=>min1(TROCAS[x][0]))),'Ficam na aba Dieta, para quando a vontade bater.']);
  return l; }
function graProjecao(p,kg){ const r=projecao(p,kg); if(!r) return ''; const y=s=>{ const a=Math.floor(s),b=Math.min(a+1,r.pts.length-1); return r.pts[a]+(r.pts[b]-r.pts[a])*(s-a); };
  const pts=r.pts.map((v,i)=>[i===r.pts.length-1?r.sem:i,v]), ev=p.eventoData&&p.eventoData>hoje()?entre(hoje(),p.eventoData)/7:0, mk=[]; if(r.sem>4.6) mk.push([4,y(4),`${nf(y(4),1)} kg em 4 sem.`]); mk.push([r.sem,pts[pts.length-1][1],`${nf(pts[pts.length-1][1],1)} kg`]);
  const no=ev&&ev<r.sem?y(ev):0;
  return `<div class="g"><h2>Projeção de peso</h2>${graLinha({pts,mk,fx:x=>x===0?'hoje':`semana ${nf(x)}`,fy:v=>nf(v,1)+' kg',eixo:[[0,'hoje'],[r.sem,`semana ${nf(r.sem)}`]],desc:`Projeção de ${nf(kg,1)} para ${nf(pts[pts.length-1][1],1)} kg em ${nf(r.sem)} semanas`,cab:['Semana','Peso']})}<p>${r.chega?`Nesse ritmo, ${nf(p.meta,1)} kg em cerca de ${nf(r.sem)} semanas.`:`Nesse ritmo, o peso estabiliza perto de ${nf(pts[pts.length-1][1],1)} kg.`}${no?` Na data que você marcou (${dataCurta(p.eventoData)}), perto de ${nf(no,1)} kg.`:''}</p><p class="nota">A conta considera só a energia da comida e do gasto. Sono, sal e treino também mexem na balança.</p></div>`; }
function telaResumo(){ const p=P(),m=M(),s=[...Array(28)].map((_,i)=>sessao(p,i)).find(x=>!x.livre), d=m.delta, aj=ajustes(p);
  const alvo={musculo:'ganhar músculo',peso:'perder peso',recomp:'trocar gordura por músculo',saude:'melhorar o condicionamento'}[m.obj];
  return `<div class="palco"><h1>Seu plano está pronto</h1><p class="sub" style="margin-top:8px">28 dias para ${alvo}, com ${totais()} treinos de cerca de ${p.tempo} minutos.</p>${svg(s.itens[0].id,1)}</div><div class="p g"><h2>Semana a semana</h2>${[['Base','Técnica e ritmo, com o teste inicial.'],['Volume','Mais repetições nos mesmos movimentos.'],['Pico','Séries extras nos dois primeiros exercícios.'],['Avanço',alerta(p)?'Menos séries e reteste.':'Variações mais difíceis, menos séries e reteste.']].map(([a,b],i)=>`<div class="lin" style="justify-content:start"><b class="big" style="color:var(--azul);width:32px">${i+1}</b><div><h3>${a}</h3><p class="sub">${b}</p></div></div>`).join('')}
  ${aj.length?`<h2 style="margin-top:8px">Ajustado com as suas respostas</h2><div>${aj.map(([a,b])=>`<div class="linha"><p><b>${a}</b></p><p class="sub">${b}</p></div>`).join('')}</div>`:''}
  ${m.aviso?`<p class="card">${m.aviso}</p>`:''}<div class="par">${veCal()?`<div class="card"><p class="sub">Energia por dia</p>${gd(nf(m.kcal),'kcal')}</div><div class="card"><p class="sub">Proteína por dia</p>${gd(m.prot,'g')}</div>`:''}<div class="card"><p class="sub">Água por dia</p>${gd(nf(m.agua/1000,2),'L')}</div><div class="card"><p class="sub">Começa em</p>${gd(diaMes(p.inicio))}</div></div>
  ${veCal()?graProjecao(p,pesoAtual()):''}
  <div class="card"><h3>O que dá para esperar em 28 dias</h3><p>${m.obj==='saude'?'Mais repetições, mais fôlego e o hábito formado. O peso deve mudar pouco.':d<-.2&&veCal()?`Pela conta de energia, algo perto de ${nf(-d,1)} kg a menos, com variação de pessoa para pessoa. Força e técnica costumam melhorar antes do espelho.`:m.obj==='musculo'?'Mais força e repetições. Ganho visível de músculo costuma levar alguns meses, e este é o primeiro.':'Mais força e melhor técnica. A mudança no corpo aparece aos poucos.'}</p></div>
  <button class="bt" data-a="aba" data-v="hoje">Ir para o meu dia</button></div>`; }
const novasPerg=()=>{ const n=faltam(); return n.length?`<div class="card g"><h3>O app ganhou perguntas novas</h3><p>São ${n.length}, sobre foco, rotina, hábitos e metas. Elas ajustam seus treinos e o cardápio sem mexer no seu progresso.</p><button class="b2 cl" data-a="novas">Responder agora</button></div>`:''; };
const contagem=p=>{ const n=p.evento&&p.evento!=='nada'&&p.eventoData?entre(hoje(),p.eventoData):0; return n>0?`<p class="nota"><b>${{ferias:'Férias',festa:'Festa',aniver:'Aniversário',prova:'Prova',outro:'Sua data'}[p.evento]}</b> em ${n===1?'1 dia':n+' dias'}, ${dataCurta(p.eventoData)}</p>`:''; };
const PORQ={saude:'cuidar da saúde',forca:'ficar mais forte',bem:'se sentir bem com seu corpo',energia:'ter mais energia',prova:'provar que consegue'};
function telaHoje(){ const p=P(),i=indice(),h=hoje(),o=dia(h),m=M();
  if(i<0) return `<div class="palco"><h1>Começa ${i===-1?'amanhã':'em '+-i+' dias'}</h1><p class="sub" style="margin-top:8px">${dataTxt(p.inicio)}</p>${svg('marcha',1)}</div><div class="p g">${cartaoVersao()}<p>Até lá, veja os vídeos dos movimentos e faça as compras da primeira semana.</p><button class="bt" data-a="hojeJa">Começar hoje</button><button class="b2" data-a="compras">Ver lista de compras</button>${novasPerg()}</div>${habitos(o,m,h,0)}`;
  if(i>27) return fimDesafio(o,m,h);
  const s=sessao(p,i),f=o.treino, seq=sequencia(), kg=pesoAtual(), kc=veCal();
  const teste=((i<7&&!testes()[0])||(i>=21&&!testes().some(t=>entre(p.inicio,t[0])>=21)));
  return `<div class="palco"><div class="lin"><p class="sub">Dia ${i+1} de 28</p><p class="sub">${seq?`${seq} ${seq>1?'dias seguidos':'dia ativo'}`:''}</p></div><h1 style="margin-top:4px">${f?'Treino feito':s.livre?'Dia de recuperar':s.nome}</h1><p class="sub" style="margin-top:6px">${f?`${minT(f.min)}${kc&&f.kcal?` e ${nf(f.kcal)} kcal`:''}. Agora é descansar e comer bem.`:s.livre?'Sem treino previsto. Uma sessão leve de mobilidade ajuda.':`${s.itens.length} exercícios, cerca de ${s.min} minutos${kc?` e ${nf(kcalSessao(s,kg))} kcal`:''}`}</p>${svg(s.livre||f?'gato':s.itens[0].id,1)}</div>
  <div class="p g">${cartaoVersao()}${f?'':`<button class="bt" data-a="${s.livre?'mob':'treinar'}" data-v="${i}">${s.livre?'Fazer mobilidade':guardado(i)?'Continuar treino':'Começar treino'}</button>${s.livre||guardado(i)||s.itens.length<4&&p.tempo===15?'':`<button class="b2" data-a="treinarC" data-v="${i}">Só tenho 10 minutos</button>`}`}${alerta(p)&&!f?'<p class="nota">Lembrete: peça liberação médica antes de treinar.</p>':''}
  <p>${i%7===0&&PORQ[p.motivo]?`Semana ${i/7+1}. Você entrou nessa para ${PORQ[p.motivo]}. `:''}${DICAS[i]}</p>${contagem(p)}${teste?`<button class="b2" data-a="teste">${i<7?'Fazer o teste inicial':'Fazer o reteste final'}</button>`:''}${novasPerg()}
  <h2 style="margin-top:8px">No prato hoje</h2>${refeicoes(h,i,m,1)}</div>${habitos(o,m,h,i)}`; }
const detPassos=o=>`${nf(kmPassos(o.passos||0,P().altura),1)} km${veCal()?`, ${nf(kcPassos(o))} kcal`:''}`;
function cartaoPassos(o,h,i){ const pm=metaPassos(i),n=o.passos||0,g=guardaPD(), s=NP&&NP.sensor;
  return `<div class="card g"><div class="lin"><h3>Passos</h3><p class="sub num">meta ${nf(pm)}</p></div><div class="lin"><p class="big num" id="psN">${nf(n)}</p><p class="sub num" id="psD" style="text-align:right">${detPassos(o)}</p></div><div id="psB">${barra(n,pm)}</div>
  ${s&&!NP.ligado?`<p class="nota">O celular pode contar sozinho o dia todo, mesmo com a tela apagada.</p><button class="bt" data-a="ligaP">Ligar contador de passos</button><button class="tx" data-a="digitaP">Digitar o total</button>`
  :`${s?'<p class="nota">Contando sozinho, mesmo com a tela apagada.</p>':g?`<p class="nota">Há uma caminhada sem salvar, com ${nf(g.n)} passos.</p>`:''}<div class="par"><button class="b2 cl" data-a="contar">${s?'Medir caminhada':g?'Continuar':'Contar agora'}</button><button class="b2 cl" data-a="digitaP">${s?'Corrigir total':'Digitar'}</button></div>`}</div>`; }
function habitos(o,m,h,i){ const w=Math.floor(lim(i,0,27)/7), hb=habitoSem(P(),w);
  const c=(t,k,v,tot,pas,txt,fx)=>`<div class="card"><p class="sub">${t}</p>${v}<p class="nota num">${tot}</p><div style="margin-top:8px">${barra(fx,1)}</div><div class="mm"><button data-a="h-" data-k="${k}" data-v="${pas}" aria-label="Diminuir ${t}">−</button><button data-a="h+" data-k="${k}" data-v="${pas}" aria-label="Aumentar ${t}">${txt}</button></div></div>`;
  return `<div class="p g"><h2>Movimento e hábitos</h2>${cartaoPassos(o,h,i)}
  <button class="card ck" role="checkbox" aria-checked="${!!o.hab}" data-a="habito"><b></b><span><small>Hábito da semana</small><strong>${hb[0]}</strong><em>${hb[1]}</em></span></button>
  <div class="par">${c('Água','agua',gd(nf((o.agua||0)/1000,2),'L'),`meta ${nf(m.agua/1000,2)} L`,250,'+250 ml',(o.agua||0)/m.agua)}${c('Sono','sono',gd(nf(o.sono||0,1),'h'),'meta 7 a 9 h',.5,'+0,5 h',(o.sono||0)/7)}</div>
  <div class="card lin"><div><p class="sub">Peso</p>${gd(nf(pesoAtual(),1),'kg')}<p class="nota">${o.peso?'registrado hoje':'uma vez por semana basta'}</p></div><button class="b2 cl" data-a="pesar">Registrar</button></div>
  <div class="card"><p class="sub" style="margin-bottom:8px">Como você está?</p><div class="humor">${['Mal','Cansado','Ok','Bem','Ótimo'].map((x,k)=>`<button data-a="humor" data-v="${k+1}" aria-pressed="${o.humor===k+1}">${x}</button>`).join('')}</div></div></div>`; }
function fimDesafio(o,m,h){ const t=testes(),ps=pesos().filter(x=>x[0]>=mais(P().inicio,-7)), kc=no28().reduce((s,x)=>s+(dia(x).treino?.kcal||0),0); return `<div class="palco"><h1>Desafio concluído</h1><p class="sub" style="margin-top:8px">${feitos()} de ${totais()} treinos feitos em 28 dias${veCal()&&kc?`, com ${nf(kc)} kcal gastas neles`:''}.</p>${svg('polichinelo',1)}</div><div class="p g">${cartaoVersao()}${t.length>1?`<h2>Antes e depois</h2>${compara(t)}`:'<button class="b2" data-a="teste">Registrar o reteste</button>'}${ps.length>1?`<p>Peso: de ${nf(ps[0][1],1)} para ${nf(ps[ps.length-1][1],1)} kg.</p>`:''}<button class="bt" data-a="novo">Começar um novo ciclo</button><p class="nota">O novo ciclo parte de um nível acima e guarda todo o histórico.</p></div>${habitos(o,m,h,27)}`; }
const compara=t=>{ const a=t[0][1],b=t[t.length-1][1]; return [['flex','Flexões',''],['agacha','Agachamentos',''],['prancha','Prancha',' s']].map(([k,n,u])=>{ const mx=Math.max(a[k],b[k],1); return `<div><div class="lin"><h3>${n}</h3><span class="num">${a[k]}${u}${t.length>1?` → <b>${b[k]}${u}</b>`:''}</span></div><div style="margin-top:4px">${barra(a[k],mx,'var(--g1)')}</div>${t.length>1?`<div style="margin-top:4px">${barra(b[k],mx)}</div>`:''}</div>`; }).join('')+(t.length>1?'<p class="nota">Barra de cima: primeiro teste. De baixo: o mais recente.</p>':''); };
function telaPlano(){ const p=P(),h=indice(),d=V.d??lim(h,0,27),s=sessao(p,d),o=dia(s.data),kg=pesoAtual(),kc=veCal();
  const tot=s.livre?0:kcalSessao(s,kg), soma_=s.livre?0:s.itens.reduce((t,x)=>t+kcalItem(x,kg,s.desc),0);
  return `<div class="p g"><h1>Treinos</h1><p class="sub num">${feitos()} de ${totais()} feitos</p>${barra(feitos(),totais())}
  ${[0,1,2,3].map(w=>`<div><h3 style="margin-bottom:6px">Semana ${w+1}: ${['base','volume','pico','avanço'][w]}</h3><div class="semana">${[...Array(7)].map((_,k)=>{ const i=w*7+k,x=sessao(p,i),f=dia(x.data).treino; return `<button class="dia ${x.livre?'livre':''} ${f?'ok':''} ${i===d?'hj':''}" data-a="diaP" data-v="${i}" aria-label="Dia ${i+1}, ${x.nome}${f?', feito':''}"><small>${DS[deYmd(x.data).getDay()]}</small>${i+1}</button>`; }).join('')}</div></div>`).join('')}
  <div style="margin-top:8px"><p class="sub">Dia ${d+1}, ${dataTxt(s.data)}</p><h2>${s.nome}</h2>${s.livre?'<p>Descanse ou faça alguns minutos de mobilidade.</p>':`<p class="sub">Cerca de ${s.min} minutos${kc?` e ${nf(tot)} kcal`:''}, com ${s.desc} s de descanso entre as séries. Toque em um exercício para ver o vídeo.</p>${s.itens.map(x=>linhaEx(x.id,carga(x)+(x.foco?', série extra de foco':''),kc?nf(kcalItem(x,kg,s.desc))+' kcal':'')).join('')}${linhaEx('marcha','Marcha, braços, coluna e quadril',kc?nf(tot-soma_)+' kcal':'').replace(`<b>${EX.marcha.n}</b>`,'<b>Aquecimento e alongamento</b>')}`}</div>
  ${o.treino?`<p class="card">Feito${o.treino.rpe?`, esforço ${['','fácil','na medida','pesado'][o.treino.rpe]}`:''}${kc&&o.treino.kcal?`, ${nf(o.treino.kcal)} kcal`:''}. ${o.treino.ex&&kc?`<button class="tx" data-a="detTr" data-v="${s.data}">Ver por exercício</button> `:''}<button class="tx" data-a="desfaz" data-v="${s.data}">Desmarcar</button></p>`:`<button class="bt" data-a="${s.livre?'mob':'treinar'}" data-v="${d}">${s.livre?'Fazer mobilidade':guardado(d)?'Continuar treino':'Começar treino'}</button>${s.livre?'':`<div class="par"><button class="b2" data-a="treinarC" data-v="${d}">Versão de 10 min</button><button class="b2" data-a="marca" data-v="${d}">Já fiz</button></div>`}`}
  <details data-id="bib"><summary>Vídeos de todos os exercícios</summary>${[...Object.keys(ESCADA),'aq','mob'].map(f=>`<h3 style="margin-top:16px">${FAMN[f]}</h3>${ESCADA[f]?'<p class="nota">Do mais fácil ao mais difícil</p>':''}${(ESCADA[f]||Object.keys(EX).filter(id=>EX[id].fam===f)).map(id=>linhaEx(id,musculos(id).replace(/^./,x=>x.toUpperCase()),kc?nf(kcalMin(EX[id].met,kg),1)+' kcal/min':'')).join('')}`).join('')}</details></div>`; }
const kcTxt=e=>veCal()?`${nf(e.k)} kcal`:'';
const linhaReg=(e,h)=>`<div class="lin reg"><span>${esc(e.n)}${e.f?'<small>pela foto</small>':''}</span><span class="num sub">${kcTxt(e)}</span><button class="tx" data-a="${e.it?'verReg':'exx'}" data-v="${e.n_}" data-d="${h}" aria-label="${e.it?'Abrir':'Remover'} ${esc(e.n)}">${e.it?'Abrir':'Remover'}</button></div>`;
function refeicoes(h,i,m,curto){ const o=dia(h),r=o.ref||{},c=cardapio(P(),lim(i,0,27),m,o.troca),kc=veCal(), ex=(o.extra||[]).map((e,n_)=>({...e,n_})), com=comido(h,i,m), gt=kcTreino(h), gp=kcPassos(o), slots=c.map(x=>x.slot);
  const topo=kc?`<div class="card g"><div><div class="lin"><span>Calorias</span><span class="num"><b>${nf(com[0])}</b> <span class="sub">de ${nf(m.kcal)}</span></span></div>${barra(com[0],m.kcal)}</div><div><div class="lin"><span>Proteína</span><span class="num"><b>${nf(com[1])}</b> <span class="sub">de ${m.prot} g</span></span></div>${barra(com[1],m.prot)}</div>${gt||gp?`<p class="nota num">Gasto com movimento: ${[gt?`${nf(gt)} kcal em treino`:'',gp?`${nf(gp)} kcal em passos`:''].filter(Boolean).join(' e ')}. A meta já conta com ele.</p>`:''}</div>`:'';
  const fora=ex.filter(e=>!slots.includes(e.s));
  if(curto) return `${topo}${btFoto(h)}<div>${c.map(x=>{ const g=ex.filter(e=>e.s===x.slot); return g.length?g.map(e=>`<div class="ck feito"><b></b><span>${NOMEREF[x.slot]}: ${esc(e.n)}</span></div>`).join(''):`<div class="lin"><button class="ck" style="flex:1" role="checkbox" aria-checked="${!!r[x.slot]}" data-a="comi" data-v="${x.slot}" data-d="${h}"><b></b><span>${NOMEREF[x.slot]}: ${(r[x.slot]||{}).n||x.r.n}</span></button><button class="tx" data-a="receita" data-v="${x.slot}" data-d="${h}" aria-label="Receita: ${x.r.n}">Receita</button></div>`; }).join('')}${fora.map(e=>`<div class="ck feito"><b></b><span>${esc(e.n)}</span></div>`).join('')}</div><button class="tx" style="text-align:left" data-a="aba" data-v="dieta">Ver o cardápio completo</button>`;
  return topo+btFoto(h)+c.map(x=>{ const g=ex.filter(e=>e.s===x.slot); const plano=`<div class="lin"><p class="sub">${NOMEREF[x.slot]}</p>${kc?`<p class="sub num" style="white-space:nowrap;flex:none">${nf(x.v[0])} kcal, ${x.v[1]} g prot.</p>`:''}</div><h2>${x.r.n}</h2><p class="sub">${tempoR(x.r)}</p>${listaIng(x.r.id,x.r,x.ing)}<button class="b2 cl" style="width:100%" data-a="receita" data-v="${x.slot}" data-d="${h}">Ver o preparo passo a passo</button>`;
    if(g.length) return `<div class="card"><p class="sub">${NOMEREF[x.slot]}, registrado</p>${g.map(e=>linhaReg(e,h)).join('')}<details data-id="p${x.slot}"><summary>Ver o que estava no plano</summary>${plano}</details></div>`;
    return `<div class="card">${plano}<div class="lin" style="margin-top:8px"><button class="ck" role="checkbox" aria-checked="${!!r[x.slot]}" data-a="comi" data-v="${x.slot}" data-d="${h}"><b></b><span>Comi</span></button>${x.n>1?`<button class="tx" data-a="troca" data-v="${x.slot}" data-d="${h}">Trocar</button>`:''}<button class="tx" data-a="foto" data-d="${h}" data-s="${x.slot}">Comi outra coisa</button></div></div>`; }).join('')+`<div class="card"><h3>Fora do plano</h3>${fora.length?fora.map(e=>linhaReg(e,h)).join(''):'<p class="sub">Belisco, bebida ou refeição extra.</p>'}<button class="tx" data-a="foto" data-d="${h}" data-s="extra">Adicionar</button></div>`; }
function lista(w){ const m=M(),t={}; for(let k=0;k<7;k++){ const i=w*7+k; cardapio(P(),i,m,dia(mais(P().inicio,i)).troca).forEach(x=>{ for(const a in x.ing) t[a]=(t[a]||0)+x.ing[a]; if(x.ing.couve) t.azeite=(t.azeite||0)+4.5; }); } return t; }
const compraTxt=(a,g)=>{ const f=AL[a],q=g*(f.cr||1); if(f.l) return (n=>n+' '+f.l[n>1?2:1])(Math.ceil(q/f.l[0]-.1)); if(f.u) return a==='pao'?nf(Math.ceil(q/50)*50)+' g':Math.ceil(q/f.u[0])+' un.'; const ml=a==='azeite'||a==='bsoja'; return q>=1000?nf(Math.ceil(q/100)/10,1)+(ml?' L':' kg'):nf(Math.ceil(q/(q<50?5:50))*(q<50?5:50))+(ml?' ml':' g'); };
const vontades=()=>{ const v=(P().vontade||[]).filter(x=>TROCAS[x]); return v.length?`<div class="card"><h3>Quando a vontade bater</h3>${v.map(x=>`<p class="sub" style="margin-top:8px">${TROCAS[x][0]}</p><ul class="tro">${TROCAS[x][1].map(t=>`<li>${t}</li>`).join('')}</ul>`).join('')}</div>`:''; };
function telaDieta(){ const p=P(),m=M(),i=lim(indice(),0,27),k=V.dd??i,h=mais(p.inicio,k),w=V.w??Math.floor(i/7);
  let c; if(V.dieta==='dia'){ c=`<div class="lin"><button class="b2" data-a="dd" data-v="-1" ${k<1?'disabled':''} aria-label="Dia anterior">‹</button><p style="text-align:center"><b>Dia ${k+1}</b><br><span class="sub">${dataTxt(h)}</span></p><button class="b2" data-a="dd" data-v="1" ${k>26?'disabled':''} aria-label="Próximo dia">›</button></div>${m.aviso?`<p class="nota">${m.aviso}</p>`:''}${refeicoes(h,k,m)}${todasRec()}${vontades()}<p class="nota">Valores aproximados, baseados em tabelas de composição de alimentos. O peso é o do alimento na hora de usar, cru ou já cozido, como está escrito. Temperos não entram na conta. Ajuste pela sua fome e procure um nutricionista para um plano individual.</p>`; }
  else { const t=lista(w),ck=(D['compras'+w]||{}).ok||{}; c=`<div class="abas">${[0,1,2,3].map(x=>`<button data-a="sem" data-v="${x}" aria-pressed="${x===w}">Sem. ${x+1}</button>`).join('')}</div>${cartaoBases(w)}${['Proteínas','Grãos e massas','Frutas e verduras','Laticínios e bebidas','Outros'].map(cat=>{ const l=Object.keys(t).filter(a=>AL[a].c===cat); return l.length?`<div><h3>${cat}</h3>${l.map(a=>`<button class="ck" role="checkbox" aria-checked="${!!ck[a]}" data-a="cmp" data-v="${a}" data-w="${w}"><b></b><span style="flex:1">${AL[a].q||AL[a].n}</span><strong class="num">${compraTxt(a,t[a])}</strong></button>`).join('')}</div>`:''; }).join('')}<div><h3>Temperos</h3>${temperosSem(w).map(([k,n,q])=>`<button class="ck" role="checkbox" aria-checked="${!!ck['t_'+k]}" data-a="cmp" data-v="t_${k}" data-w="${w}"><b></b><span style="flex:1">${n}</span><strong class="num">${q}</strong></button>`).join('')}</div><button class="b2" data-a="copia" data-v="${w}">Copiar lista</button><p class="nota">Peso cru aproximado para uma pessoa. A lista acompanha as trocas do cardápio.</p>`; }
  return `<div class="p g"><h1>Alimentação</h1><div class="abas"><button data-a="di" data-v="dia" aria-pressed="${V.dieta==='dia'}">Cardápio</button><button data-a="di" data-v="lista" aria-pressed="${V.dieta==='lista'}">Compras</button></div>${c}</div>`; }
/* calorias somadas por exercício, com aquecimento e alongamento juntos */
const porEx=ex=>{ const t={}; for(const id in ex){ const k=EX[id]&&['aq','mob'].includes(EX[id].fam)?'_':id; if(k==='_'||EX[id]) t[k]=(t[k]||0)+ex[id]; } return Object.entries(t).sort((a,b)=>b[1]-a[1]).map(([id,v])=>[id==='_'?'Aquecimento e alongamento':EX[id].n,v,nf(v,v<10?1:0)+' kcal']); };
function telaEvo(){ const p=P(),m=M(),t=testes(),f=feitos(),kc=veCal(),ds=dias(),ci=ds.filter(s=>dia(s).cintura).map(s=>[s,dia(s).cintura]), ps=pesos();
  const cheia=[0,1,2,3].some(w=>{ const l=[...Array(7)].map((_,k)=>sessao(p,w*7+k)).filter(x=>!x.livre); return l.length&&l.every(x=>dia(x.data).treino); }), ag=ds.filter(s=>(dia(s).agua||0)>=m.agua).length;
  const mn=ds.reduce((s,x)=>s+(dia(x).treino?.min||0),0), kT=ds.reduce((s,x)=>s+(dia(x).treino?.kcal||0),0), ex={}; ds.forEach(s=>{ const e=dia(s).treino?.ex||{}; for(const k in e) ex[k]=(ex[k]||0)+e[k]; }); const rk=porEx(ex);
  const sete=[...Array(7)].map((_,k)=>mais(hoje(),k-6)), pas=sete.map(s=>dia(s).passos||0), cp=pas.filter(Boolean), com7=sete.map(s=>Math.round(comido(s,entre(p.inicio,s),m)[0])), nC=com7.filter(Boolean).length, fotos=ds.reduce((s,x)=>s+(dia(x).extra||[]).filter(e=>e.f).length,0);
  const selos=[['1','Primeiro treino','Conclua um treino',f>=1],['3','Três dias seguidos','Registre algo por três dias',sequencia()>=3],['7','Semana completa','Faça todos os treinos de uma semana',cheia],['5','Bem hidratado','Bata a meta de água em cinco dias',ag>=5],['10k','Dez mil passos','Chegue a 10.000 passos em um dia',ds.some(s=>(dia(s).passos||0)>=10000)],['6','De olho no prato','Calcule seis refeições pela foto',fotos>=6],['10','Dez treinos','Conclua dez treinos',f>=10],['2','Reteste feito','Compare o começo e o fim',t.length>1],['28','Desafio completo','Faça todos os treinos',f>=totais()]];
  const lin=ps.length>1?graLinha({pts:ps.map(x=>[entre(ps[0][0],x[0]),x[1]]),fx:x=>dataCurta(mais(ps[0][0],x)),fy:v=>nf(v,1)+' kg',ref:p.meta?[p.meta,`desejado ${nf(p.meta,1)}`]:null,mk:[[entre(ps[0][0],ps[ps.length-1][0]),ps[ps.length-1][1],nf(ps[ps.length-1][1],1)+' kg']],desc:`Peso de ${nf(ps[0][1],1)} a ${nf(ps[ps.length-1][1],1)} kg`,cab:['Data','Peso']}):'<p class="sub">Registre o peso em pelo menos dois dias para ver a linha.</p>';
  return `<div class="p g"><h1>Evolução</h1><div class="par"><div class="card"><p class="sub">Treinos</p>${gd(f,'de '+totais())}</div><div class="card"><p class="sub">Tempo treinado</p>${gd(nf(mn),'min')}</div>${kc?`<div class="card"><p class="sub">Gasto em treinos</p>${gd(nf(kT),'kcal')}</div>`:''}<div class="card"><p class="sub">Passos por dia</p><p class="big num">${cp.length?nf(cp.reduce((a,b)=>a+b,0)/cp.length):'0'}</p></div></div>
  ${kc?`<h2 style="margin-top:8px">Calorias por exercício</h2>${rk.length?barras(rk.slice(0,6))+(rk.length>6?`<details data-id="rk"><summary>Ver mais ${rk.length-6} ${rk.length===7?'exercício':'exercícios'}</summary>${barras(rk.slice(6))}</details>`:''):'<p class="sub">Aparece depois do primeiro treino guiado.</p>'}`:''}
  <h2 style="margin-top:8px">Passos nos últimos 7 dias</h2>${cp.length?graColuna({l:sete.map((s,k)=>[DS[deYmd(s).getDay()],pas[k],dataCurta(s)]),ref:[metaPassos(indice()),`meta ${nf(metaPassos(indice()))}`],fy:v=>nf(v)+' passos',desc:'Passos por dia na última semana',cab:['Dia','Passos']}):'<p class="sub">Conte uma caminhada ou digite o total do dia na aba Hoje.</p>'}
  ${kc&&nC>1?`<h2 style="margin-top:8px">Calorias registradas</h2>${graColuna({l:sete.map((s,k)=>[DS[deYmd(s).getDay()],com7[k],dataCurta(s)]),ref:[m.kcal,`meta ${nf(m.kcal)}`],fy:v=>nf(v)+' kcal',desc:'Calorias registradas por dia na última semana',cab:['Dia','Calorias']})}`:''}
  <div class="lin" style="margin-top:8px"><h2>Peso</h2><button class="tx" data-a="pesar">Registrar</button></div>${lin}
  <div class="lin"><h2>Cintura</h2><button class="tx" data-a="cintura">Registrar</button></div><p class="sub">${ci.length?`${ci.length>1?`De ${nf(ci[0][1],1)} para `:''}${nf(ci[ci.length-1][1],1)} cm`:'Meça na altura do umbigo, sem apertar a fita.'}</p>
  <div class="lin"><h2>Teste de força</h2><button class="tx" data-a="teste">${t.length?'Novo teste':'Fazer teste'}</button></div>${t.length?compara(t):'<p class="sub">Máximo de flexões, agachamentos e tempo de prancha, no começo e no fim.</p>'}
  <h2 style="margin-top:8px">Conquistas</h2><div>${selos.map(s=>`<div class="selo ${s[3]?'ok':''}"><i>${s[0]}</i><div><h3>${s[1]}</h3><p class="sub">${s[3]?'Conquistado':s[2]}</p></div></div>`).join('')}</div></div>`; }
function telaPerfil(){ const p=P(); const L=[['Treino',[['Objetivo','objetivo'],['Regiões de foco','foco'],['Dias de treino','dias'],['Duração','tempo'],['Equipamento','equip'],['Regiões a poupar','dor'],['Flexibilidade','flexi']]],['Alimentação',[['Tipo de cardápio','dieta'],['Fora do cardápio','restr'],['Refeições','refeicoes'],['Calorias','cal'],['Hábitos','habitos'],['Vontades','vontade']]],['Rotina e metas',[['Horário preferido','hora'],['Trabalho ou estudo','trab'],['Energia no dia','disp'],['Data importante','evento'],['O que atrapalha','barreira']]]];
  return `<div class="p g"><h1>Perfil</h1><p class="sub">${p.idade} anos, ${p.altura} cm, ${nf(pesoAtual(),1)} kg</p><div class="par"><button class="b2" data-a="aba" data-v="ponto">Ponto de partida</button><button class="b2" data-a="aba" data-v="resumo">Meu plano</button></div>${novasPerg()}${L.map(([t,l])=>[t,l.filter(([,k])=>p[k]!==undefined)]).filter(([,l])=>l.length).map(([t,l])=>`<div><h2 style="margin-top:8px">${t}</h2>${l.map(([n,k])=>`<button class="ex" data-a="edita" data-v="${k}"><span><small>${n}</small><b>${rotulo(k,p[k])}${k==='evento'&&p.eventoData?`, ${dataCurta(p.eventoData)}`:''}</b></span><span class="tx" style="flex:none">Mudar</span></button>`).join('')}</div>`).join('')}
  <h2>Dificuldade</h2><p class="sub">Muda sozinha com a sua avaliação depois de cada treino. Ajuste atual: ${p.aj>0?'+':''}${p.aj||0}.</p><div class="par"><button class="b2" data-a="aj" data-v="-1">Mais fácil</button><button class="b2" data-a="aj" data-v="1">Mais difícil</button></div>
  ${NP&&NP.ligado?'<h2>Contador de passos</h2><p class="sub">Ligado. Uma notificação discreta fica visível enquanto ele conta. Se a contagem parar com a tela apagada, libere o aplicativo da economia de bateria nas configurações do Android.</p><div class="par"><button class="b2" data-a="ajustesP">Configurações</button><button class="b2" data-a="desligaP">Desligar</button></div>':''}
  ${secaoVersao()}<h2>Seus dados</h2><p class="sub">${APK?'Salvos neste celular, com uma cópia automática por dia. Antes de trocar de aparelho ou desinstalar, salve uma cópia fora dele.':nuvem==='ok'?'Salvos na sua conta. Abra em outro aparelho e continue de onde parou.':nuvem==='abrindo'?'Conectando à sua conta…':'Sem conexão com a conta agora. Tudo fica salvo neste aparelho e vai para a conta quando a conexão voltar.'} As fotos das refeições não ficam guardadas.</p>${APK?'<div class="par"><button class="b2" data-a="copiaSeg">Salvar cópia</button><button class="b2" data-a="traz">Restaurar cópia</button></div>':'<button class="b2" data-a="leva">Levar para o app Android</button>'}<button class="b2" data-a="refaz">Refazer o questionário</button><button class="tx" style="color:var(--fogoT)" data-a="apaga">Apagar tudo e recomeçar</button>
  <p class="nota">Pare o treino se sentir dor no peito, tontura ou dor aguda. O app é educativo e não substitui acompanhamento profissional. Calorias dos exercícios calculadas com os valores do Compêndio de Atividades Físicas de 2024 e o seu peso.</p></div>`; }
function tela(topo){ const a=$('#app'), quiz=Q.on===1; let h; GR=[];
  if(quiz) h=telaQuiz(); else if(!P()) h=nuvem==='abrindo'&&!V.esperou?'<div class="p g"><h1>Quatro semanas de calistenia</h1><p class="sub">Carregando seu desafio…</p></div>':abertura();
  else h=({ponto:telaPonto,resumo:telaResumo,hoje:telaHoje,plano:telaPlano,dieta:telaDieta,evo:telaEvo,perfil:telaPerfil}[V.aba]||telaHoje)();
  const ab=[...a.querySelectorAll('details[open]')].map(x=>x.dataset.id); a.innerHTML=h; if(!topo) a.querySelectorAll('details').forEach(x=>{ if(ab.includes(x.dataset.id)) x.open=true; });
  a.style.paddingBottom=quiz?0:'';
  $('#nav').innerHTML=!quiz&&P()&&!['ponto','resumo'].includes(V.aba)?`<nav><div>${[['hoje','Hoje'],['plano','Treinos'],['dieta','Dieta'],['evo','Evolução'],['perfil','Perfil']].map(([k,n])=>`<button data-a="aba" data-v="${k}" ${V.aba===k?'aria-current="page"':''}>${ico(k)}${n}</button>`).join('')}</div></nav>`:'';
  if(topo) scrollTo(0,0); }

/* ===== Janelas ===== */
let aoFechar=null;
function dlg(h,cl=''){ const d=$('#dlg'); d.className=cl; d.innerHTML=`<div class="g" style="padding:20px" tabindex="-1" autofocus>${h}</div>`; if(!d.open) d.showModal(); else d.firstChild.focus({preventScroll:true}); d.scrollTop=0; }
const foca=id=>{ const e=$('#'+id); e.focus(); e.select?.(); };
$('#dlg').addEventListener('close',()=>{ const d=$('#dlg'); if(d.open) return; const f=aoFechar; aoFechar=null; d.innerHTML=''; if(f) f(); });
const fd=()=>$('#dlg').open&&$('#dlg').close(), aviso=t=>dlg(`<p>${t}</p><button class="bt" data-a="fd">Entendi</button>`);
const campo=(id,l,v='',m='decimal')=>`<label>${l}<input id="${id}" inputmode="${m}" value="${v}"></label>`, erroD='<p class="erro" id="de" role="alert"></p>', falha=t=>{ $('#de').textContent=t; };
const copiaTxt=(x,b,ok)=>(APK?(Aparelho.copia(x)?Promise.resolve():Promise.reject()):navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(()=>{ b.textContent=ok; }).catch(()=>dlg(`<p>Selecione e copie:</p><pre class="cp">${esc(x)}</pre><button class="bt" data-a="fd">Fechar</button>`));
let E=null;
function editor(){ const q=qDe(E.id),m=q.v; dlg(`<h2>${q.t}</h2>${q.d?`<p class="sub">${q.d}</p>`:''}${ops(q).map(([v,l,s])=>opcao(m,v,l,s,m?E.v.includes(v):E.v===v,'eop')).join('')}${E.id==='evento'&&E.v!=='nada'?`<label>Data<input type="date" id="ed" min="${mais(hoje(),1)}" value="${esc(E.dt||'')}"></label>${erroD}`:''}<button class="bt" data-a="eok" ${m&&(E.v.length<(q.min||1)||E.v.length>(q.max||9))?'disabled':''}>Salvar</button>`); }
const tipo=(q,v)=>{ const o=ops(q).find(x=>String(x[0])===v); return o?o[0]:v; };
const alterna=(l,v)=>v==='nada'?(l.includes(v)?[]:['nada']):l.includes(v)?l.filter(x=>x!==v):[...l.filter(x=>x!=='nada'),v];

/* ===== Ações ===== */
const AC={
 qi(){ Q.on=1; gq(); tela(1); }, qv(){ andaQ(-1); }, qn(){ andaQ(1); }, qnum:validaNum,
 qdata(){ if(!dataOk(Q.r.eventoData)){ Q.erro='Escolha uma data a partir de amanhã.'; return tela(); } andaQ(1); },
 qo(b){ const q=QS[Q.i]; Q.r[q.id]=tipo(q,b.dataset.v); gq(); tela(); const n=Q.i; setTimeout(()=>{ if(Q.on===1&&Q.i===n) andaQ(1); },220); },
 qm(b){ const q=QS[Q.i]; Q.r[q.id]=alterna(Q.r[q.id]||[],tipo(q,b.dataset.v)); gq(); tela(); },
 novas(){ const l=faltam(); if(l.includes('evento')) l.push('eventoData'); Q={on:1,i:-1,r:{...P()},erro:'',vq:2,l}; NOVAS.forEach(k=>{ if(P()[k]===undefined) delete Q.r[k]; }); andaQ(1); },
 aba(b){ V={...V,aba:b.dataset.v,d:null,dd:null,w:null}; tela(1); }, compras(){ V={...V,aba:'dieta',dieta:'lista',w:0}; tela(1); },
 hojeJa(){ salva('perfil',{...P(),inicio:hoje()}); tela(1); }, diaP(b){ V.d=+b.dataset.v; tela(); },
 marca(b){ const i=+b.dataset.v,d=mais(P().inicio,i),s=sessao(P(),i),kg=pesoAtual(),ex={}; s.itens.forEach(x=>ex[x.id]=+kcalItem(x,kg,s.desc).toFixed(1)); const k=kcalSessao(s,kg); ex.marcha=+(k-Object.values(ex).reduce((a,c)=>a+c,0)).toFixed(1); muda(d,{treino:{min:s.min,em:d<=hoje()?d:hoje(),kcal:Math.round(k),ex}}); tela(); fimTreino(d); },
 desfaz(b){ const o={...dia(b.dataset.v)}; delete o.treino; salva('d'+b.dataset.v,o); tela(); },
 detTr(b){ const o=dia(b.dataset.v).treino; dlg(`<h2>Calorias por exercício</h2><p class="sub">${dataTxt(b.dataset.v)}, ${minT(o.min)}</p>${barras(porEx(o.ex))}<button class="bt" data-a="fd">Fechar</button>`); },
 rpe(b){ const d=b.dataset.d,r=+b.dataset.v,p=P(),o=dia(d); if(o.treino) muda(d,{treino:{...o.treino,rpe:r}}); salva('perfil',{...p,aj:lim((p.aj||0)+(2-r),-6,6)}); fd(); tela(); }, fd,
 'h+'(b){ const h=hoje(),k=b.dataset.k; muda(h,{[k]:lim((dia(h)[k]||0)+ +b.dataset.v,0,{agua:8000,sono:16}[k])}); tela(); }, 'h-'(b){ const h=hoje(),k=b.dataset.k; muda(h,{[k]:Math.max(0,(dia(h)[k]||0)-b.dataset.v)}); tela(); },
 habito(){ const h=hoje(); muda(h,{hab:dia(h).hab?0:1}); tela(); }, humor(b){ muda(hoje(),{humor:+b.dataset.v}); tela(); },
 comi(b){ marcaRef(b.dataset.d,b.dataset.v); tela(); },
 troca(b){ const d=b.dataset.d,o=dia(d),t={...(o.troca||{})}; t[b.dataset.v]=(t[b.dataset.v]||0)+1; muda(d,{troca:t,...(o.ref?{ref:{...o.ref,[b.dataset.v]:false}}:{})}); tela(); },
 di(b){ V.dieta=b.dataset.v; tela(); }, dd(b){ V.dd=lim((V.dd??lim(indice(),0,27))+ +b.dataset.v,0,27); tela(1); }, sem(b){ V.w=+b.dataset.v; tela(); },
 cmp(b){ const id='compras'+b.dataset.w,ok={...((D[id]||{}).ok||{})}; ok[b.dataset.v]=!ok[b.dataset.v]; salva(id,{ok}); tela(); },
 copia(b){ const t=lista(+b.dataset.v); copiaTxt('Compras da semana '+(+b.dataset.v+1)+'\n'+Object.keys(t).map(a=>`- ${AL[a].q||AL[a].n}: ${compraTxt(a,t[a])}`).join('\n')+'\n\nTemperos\n'+temperosSem(+b.dataset.v).map(([,n,q])=>`- ${n}${q==='conferir'?'':': '+q}`).join('\n'),b,'Lista copiada'); },
 pesar(){ dlg(`<h2>Peso de hoje</h2>${campo('dp','Peso, em kg',nf(pesoAtual(),1))}${erroD}<button class="bt" data-a="okPeso">Salvar</button>`); foca('dp'); },
 okPeso(){ const v=num($('#dp').value); if(!(v>=35&&v<=250)) return falha('Digite um peso entre 35 e 250 kg.'); muda(hoje(),{peso:Math.round(v*10)/10}); fd(); tela(); },
 cintura(){ dlg(`<h2>Cintura</h2>${campo('dc','Medida, em cm')}${erroD}<button class="bt" data-a="okCin">Salvar</button>`); foca('dc'); },
 okCin(){ const v=num($('#dc').value); if(!(v>=40&&v<=220)) return falha('Digite uma medida entre 40 e 220 cm.'); muda(hoje(),{cintura:Math.round(v*10)/10}); fd(); tela(); },
 teste(){ const d=P().dor||[]; dlg(`<h2>Teste de força</h2><p>Aqueça antes. Faça o máximo com boa técnica, descanse 3 minutos entre um e outro e pare se sentir dor.${d.some(x=>x!=='nada')?' Deixe zero no que mexe com a região sensível.':''}</p>${campo('t1','Flexões seguidas','','numeric')}${campo('t2','Agachamentos seguidos','','numeric')}${campo('t3','Prancha, em segundos','','numeric')}${erroD}<button class="bt" data-a="okTeste">Salvar teste</button>`); },
 okTeste(){ const [a,b,c]=['t1','t2','t3'].map(k=>num($('#'+k).value)); if(![a,b,c].every(x=>x>=0&&x<=1000)) return falha('Preencha os três campos com números.'); muda(hoje(),{teste:{flex:Math.round(a),agacha:Math.round(b),prancha:Math.round(c)}}); fd(); tela(); },
 exx(b){ const d=b.dataset.d; muda(d,{extra:(dia(d).extra||[]).filter((_,i)=>i!== +b.dataset.v)}); fd(); tela(); },
 aj(b){ salva('perfil',{...P(),aj:lim((P().aj||0)+ +b.dataset.v,-6,6)}); tela(); },
 edita(b){ const id=b.dataset.v,v=P()[id]; E={id,v:Array.isArray(v)?[...v]:v,dt:P().eventoData}; editor(); },
 eop(b){ const q=qDe(E.id),v=tipo(q,b.dataset.v); if($('#ed')) E.dt=$('#ed').value; E.v=q.v?alterna(E.v,v):v; const y=$('#dlg').scrollTop; editor(); $('#dlg').scrollTop=y; },
 eok(){ const n={...P(),[E.id]:E.v}; if(E.id==='evento'){ const dt=$('#ed')?$('#ed').value:''; if(E.v!=='nada'&&!dataOk(dt)) return falha('Escolha uma data a partir de amanhã.'); n.eventoData=E.v==='nada'?'':dt; } if(!n.barras) n.barras='0'; salva('perfil',n); fd(); tela(); },
 refaz(){ const p=P(); zeraQ(); Q={...Q,on:1,r:{...p,peso:pesoAtual()}}; delete Q.r.t; delete Q.r.quando; gq(); tela(1); },
 novo(){ const p=P(); salva('perfil',{...p,inicio:hoje(),aj:lim((p.aj||0)+2,-6,6),peso:pesoAtual()}); [0,1,2,3].forEach(w=>D['compras'+w]&&salva('compras'+w,{ok:{}})); V.aba='resumo'; tela(1); },
 apaga(){ dlg('<h2>Apagar tudo?</h2><p>Perfil, treinos, refeições e medidas serão apagados deste aparelho'+(APK?'':' e da sua conta')+'. Não dá para desfazer.</p><button class="bt" data-a="apagaJa">Apagar tudo</button><button class="b2" data-a="fd">Cancelar</button>'); },
 async apagaJa(){ if(APK) Aparelho.zeraPassos(); else if(nuvem!=='ok') return aviso('Sem conexão com a conta agora. Tente de novo quando os dados aparecerem como salvos na conta.'); if(!APK) try{ await Promise.all(Object.keys(D).map(id=>col.doc(id).delete())); }catch{ return aviso('Não consegui apagar tudo. Tente de novo.'); } D={};sujo={};zeraQ(); try{ [LS,LT,LP].forEach(k=>localStorage.removeItem(k)); }catch{} if(APK){ NP=lePassos(); grava(); } fd(); V.aba='hoje'; tela(1); }
};
document.addEventListener('click',e=>{ const b=e.target.closest('[data-a]'); if(b&&!b.disabled&&AC[b.dataset.a]) AC[b.dataset.a](b); });
document.addEventListener('input',e=>{ const k=e.target.dataset?.q; if(k){ Q.r[k]=e.target.value; Q.erro=''; $('.quiz .erro')?.remove(); gq(); const v=$('#vivo'); if(v) v.innerHTML=avalia(Q.r); } });
$('#dlg').addEventListener('click',e=>{ if(e.target.id==='dlg') fd(); });
let dAtual=hoje(); document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&hoje()!==dAtual){ dAtual=hoje(); if(!ocupado()&&Q.on!==1) tela(); } if(document.hidden&&gravar) grava(); });
function inicia(){ tela(); requestAnimationFrame(anima); conecta(); ligaSample(); voltaPD(); setTimeout(()=>{ if(nuvem==='abrindo'){ V.esperou=1; if(!P()&&Q.on!==1) tela(); } },8000); }
