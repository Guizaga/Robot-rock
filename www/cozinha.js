/* ===== Receita passo a passo, bases da semana e temperos ===== */
/* medida caseira aproximada, em metades ou quartos */
function medida(a,g){ const m=a==='azeite'&&g>=13?[13.5,'colher de sopa','colheres de sopa','f']:MC[a]; if(!m) return ''; const [u,s,pl,gen,q=2,cru,fim='']=m, n=Math.max(1/q,Math.round((cru===1?g*AL[a].cr:g)/u*q)/q), i=Math.floor(n), f=n-i, meia=gen==='m'?'meio':'meia', qt=f===.25?'1/4':'3/4';
  return (!i?(f===.5?`${meia} ${s}`:`${qt} de ${s}`):`${i} ${i>1?pl:s}${f?f===.5?` e ${meia}`:` e ${qt}`:''}`)+fim; }
const pesoCru=(a,g)=>Math.round(g*(AL[a].cr||1)/5)*5;
/* o alimento entra cru nesta receita? */
const entraCru=(id,a)=>!!(FR[a]&&FR[a][1])&&!(RC[id].nc||[]).includes(a)&&(a!=='lentilha'||(RC[id].cz||[]).includes(a));
const nomeIng=(id,a)=>entraCru(id,a)?FR[a][1]:AL[a].n;
const qtdIng=(id,a,g)=>AL[a].u?qtdTxt(a,g):`${nf(entraCru(id,a)?pesoCru(a,g):g)} ${a==='bsoja'?'ml':'g'}`;
/* o que vai embaixo do nome, na lista da receita */
function detIng(id,a,g){ const l=[AL[a].u?(a==='ovo'?'':`cerca de ${g} g`):MC[a]?'cerca de '+medida(a,g):'']; if(entraCru(id,a)&&Math.abs(AL[a].cr-1)>.15) MC[a][5]===2?l.unshift(`rende ${g} g no prato`):l.push(`rende ${g} g no prato`); const t=l.filter(Boolean).join(', '); return [t&&t[0].toUpperCase()+t.slice(1),NT[a]].filter(Boolean).join('. '); }
/* quantidade dentro da frase do preparo */
function frase(a,g,modo){ const n=FR[a]; if(modo==='#') return g+'\u00a0g'; if(a==='ovo') return g>50?`${g/50} ovos`:'1 ovo'; if(a==='pao') return `${g/25} ${g>25?'fatias':'fatia'} de pão integral`; if(a==='banana') return g>70?`${g/70} bananas`:'1 banana'; if(a==='maca') return g>130?`${g/130} maçãs`:'1 maçã'; if(a==='laranja') return g>140?`${g/140} laranjas`:'1 laranja';
  if(a==='azeite'||a==='pasta'||a==='linhaca') return `${medida(a,g)} de ${n[0]}`; if(a==='bsoja') return `${g} ml de ${n[0]}`; return modo==='!'?`${pesoCru(a,g)}\u00a0g de ${n[2]}`:`${g}\u00a0g de ${n[0]}`; }
const comQtd=(t,ing)=>t.replace(/\{(~?)(\w+)([!#]?)(?:\*([\d.]+))?\}/g,(_,ml,a,m,x)=>`<b>${ml?Math.round(pesoCru(a,ing[a])*x/10)*10+' ml':frase(a,ing[a],m)}</b>`);
const nomesBase=b=>lista_(b.map(k=>min1(BASES[k].n)));
const tempoR=r=>`${r.t} min${RC[r.id].b?`, sem contar ${nomesBase(RC[r.id].b)}`:''}`;
const tempoB=b=>`${b.t>=60?minT(b.t):b.t+' min'}${b.m?`, mais ${b.m}`:''}`;
const passosR=(l,ing)=>`<ol class="prep">${l.map(([t,x,m])=>`<li><h3>${t}${m?`<small>${m} min</small>`:''}</h3><p>${ing?comQtd(x,ing):x}</p></li>`).join('')}</ol>`;
const listaIng=(id,r,ing,cheia)=>{ const l=Object.entries(ing), it=([a,q])=>`<li><span>${nomeIng(id,a)}${cheia&&detIng(id,a,q)?`<small>${detIng(id,a,q)}</small>`:''}</span><b class="num">${qtdIng(id,a,q)}</b></li>`, extra=l.filter(([a])=>!(a in r.i));
  return `<ul class="ing${cheia?' lg':''}">${l.filter(([a])=>a in r.i).map(it).join('')}</ul>${extra.length?`<p class="sub">Para acompanhar</p><ul class="ing${cheia?' lg':''}">${extra.map(it).join('')}</ul>`:''}`; };

let VR=null;                                             // receita aberta: {r, ing, v, slot, d}
function verReceita(x){ VR=x; const {r,ing}=x,c=RC[r.id],no=proibidos(P()),kc=veCal(),v=soma(ing), tr=(c.tr||[]).filter(t=>!(t[1]||[]).some(y=>no.has(y))), crua=['frango','patinho','tilapia'].some(a=>a in ing&&entraCru(r.id,a)), feito=x.slot&&!!(dia(x.d).ref||{})[x.slot];
  acende(); dlg(`<div>${x.slot?`<p class="sub">${NOMEREF[x.slot]}</p>`:''}<h2>${r.n}</h2></div>
  ${kc?`<dl class="mac num">${[['Calorias',nf(v[0])],['Proteína',nf(v[1])+' g'],['Fibra',nf(v[4])+' g'],['Carboidrato',nf(v[2])+' g'],['Gordura',nf(v[3])+' g'],['Tempo',r.t+' min']].map(([n,t])=>`<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl>`:`<p class="sub">Pronta em ${r.t} minutos</p>`}
  <p>${c.pq}</p>
  ${c.b?`<div><h3>Deixe pronto antes</h3>${c.b.map(k=>`<button class="ex" data-a="base" data-v="${k}"><span><b>${BASES[k].n}</b><small>${tempoB(BASES[k])}</small></span><span class="tx" style="flex:none">Como fazer</span></button>`).join('')}</div>`:''}
  <div><h3>Ingredientes para 1 pessoa</h3>${listaIng(r.id,r,ing,1)}</div>
  ${Object.keys(c.tp).length?`<div><h3>Temperos</h3><ul class="tro">${Object.entries(c.tp).map(([k,q])=>`<li>${tempero(k,q).replace(/^./,y=>y.toUpperCase())}</li>`).join('')}</ul></div>`:''}
  <p class="sub"><b>Você vai usar:</b> ${min1(c.ut)}.</p>
  <div><h3>Modo de preparo</h3>${passosR(c.p,ing)}</div>
  ${crua?`<p class="nota">Lave as mãos, a tábua e a faca depois de mexer com ${'tilapia' in ing?'o peixe cru':'a carne crua'}, antes de cortar o resto.</p>`:''}
  <div class="card"><h3>Dica</h3><p>${c.dc}</p></div>
  ${tr.length?`<div><h3>Se faltar algo</h3><ul class="tro">${tr.map(t=>`<li>${t[0]}</li>`).join('')}</ul></div>`:''}
  <div><h3>Para guardar</h3><p>${c.gd}</p></div>
  <p class="nota">Medidas aproximadas: xícara de 240 ml, colher de sopa cheia e colher de chá de 5 ml. Com balança, use os gramas.</p>
  ${x.slot?`<button class="bt" data-a="comiR">${feito?'Desmarcar como comida':'Comi esta refeição'}</button>`:''}<button class="b2" data-a="fd">Fechar</button>`); aoFechar=()=>{ VR=null; if(!T&&!PD) apagaLuz(); }; }
/* quanto de cada base a semana pede */
function usoBases(w){ const u={}; for(let k=0;k<7;k++){ const i=w*7+k; cardapio(P(),i,Mdia(i),dia(mais(P().inicio,i)).troca).forEach(x=>(RC[x.r.id].b||[]).forEach(b=>BASES[b].a.forEach(a=>{ if(a in x.ing){ const o=u[b]=u[b]||{n:0,por:{}}; o.n++; o.por[a]=(o.por[a]||0)+x.ing[a]; } }))); } return u; }
const semanaV=()=>V.w??Math.floor((V.dd??lim(indice(),0,27))/7);
const cruBase=(a,g)=>`${nf(Math.ceil(g*(AL[a].cr||1)/10)*10)} g`, NCRU={arroz:'crus',feijao:'crus',preto:'crus',lentilha:'cruas',grao:'crus',mandioca:'já descascada',frango:'crus'};
function verBase(k){ const b=BASES[k], u=usoBases(semanaV())[k], volta=VR; acende();
  dlg(`<div><h2>${b.n}</h2><p class="sub">${tempoB(b)}</p></div>
  ${u?`<div class="card"><h3>Para a semana ${semanaV()+1}</h3>${Object.entries(u.por).map(([a,g])=>`<p>${u.por[a]&&Object.keys(u.por).length>1?`${AL[a].q}: `:''}cozinhe <b>${cruBase(a,g)}</b> ${NCRU[a]} para render ${nf(g)} g.</p>`).join('').replace(/<p>c/,'<p>C')}<p class="sub">Dá para ${u.n===1?'1 refeição':u.n+' refeições'} do seu cardápio.</p></div>`:''}
  <p class="sub"><b>Você vai usar:</b> ${min1(b.ut)}.</p><div><h3>Modo de preparo</h3>${passosR(b.p)}</div>
  ${b.x?`<p class="sub">1 xícara crua pesa cerca de ${b.x} g e rende ${nf(Math.round(b.x/AL[b.a[0]].cr/10)*10)} g prontos. Para outra quantidade, mantenha a proporção de água.</p>`:''}
  <div class="card"><h3>Dica</h3><p>${b.dc}</p></div><div><h3>Para guardar</h3><p>${GUARDA_B}</p></div>
  ${volta?'<button class="bt" data-a="voltaR">Voltar para a receita</button>':''}<button class="b2" data-a="fd">Fechar</button>`); aoFechar=()=>{ VR=null; if(!T&&!PD) apagaLuz(); }; }
const cartaoBases=w=>{ const u=usoBases(w), l=Object.keys(BASES).filter(k=>u[k]); return l.length?`<div class="card"><h3>Cozinhe de uma vez</h3><p class="sub">Com estas bases prontas, as receitas da semana levam no máximo 30 minutos.</p>${l.map(k=>`<button class="ex" data-a="base" data-v="${k}"><span><b>${BASES[k].n}</b><small class="num">${Object.entries(u[k].por).map(([a,g])=>`${cruBase(a,g)} ${NCRU[a]}${Object.keys(u[k].por).length>1?` de ${min1(AL[a].q)}`:''}`).join(' e ')}, para ${u[k].n===1?'1 refeição':u[k].n+' refeições'}</small></span><span class="tx" style="flex:none">Como fazer</span></button>`).join('')}</div>`:''; };
/* temperos da semana, para a lista de compras */
function temperosSem(w){ const t={}; const poe=o=>{ for(const k in o) if(k!=='azcouve') t[k]=(t[k]||0)+(o[k]||0); }; for(let k=0;k<7;k++){ const i=w*7+k; cardapio(P(),i,Mdia(i),dia(mais(P().inicio,i)).troca).forEach(x=>poe(RC[x.r.id].tp)); } const u=usoBases(w); if(u.feijao) poe({alho:2,cebola:.5,louro:1}); if(u.desfiado) poe({alho:1,cebola:.5,louro:1});
  return Object.keys(TP).filter(k=>k in t).map(k=>[k,TP[k][0],k==='alho'?(t.alho>10?`${Math.ceil(t.alho/10)} cabeças`:'1 cabeça'):k==='cebola'||k==='limao'?Math.ceil(t[k])+' un.':k==='cheiro'?'1 maço':k==='gengibre'?'1 pedaço':'conferir']); }
/* todas as receitas que cabem no cardápio da pessoa, já com a porção dela */
function receitaDe(id){ const p=P(),m=M(),r=REF.find(x=>x.id===id),sl=REFS[p.refeicoes].find(x=>x[1]===r.s)||[0,0,.14],ing=porcao(r,m.kcal*sl[2],m.prot*sl[2],p,0); return {r,ing}; }
const todasRec=()=>`<details data-id="rec"><summary>Todas as receitas do seu cardápio</summary>${[['c','Café da manhã'],['r','Almoço e jantar'],['l','Lanches']].map(([s,n])=>`<h3 style="margin-top:12px">${n}</h3>${opcoes(P(),s).map(r=>`<button class="ex" data-a="receita" data-r="${r.id}"><span><b>${r.n}</b><small>${tempoR(r)}</small></span></button>`).join('')}`).join('')}</details>`;
Object.assign(AC,{
 receita(b){ if(b.dataset.r) return verReceita(receitaDe(b.dataset.r)); const d=b.dataset.d,i=lim(entre(P().inicio,d),0,27),x=cardapio(P(),i,Mdia(i),dia(d).troca).find(y=>y.slot===b.dataset.v); if(x) verReceita({...x,d}); },
 base(b){ verBase(b.dataset.v); }, voltaR(){ const x=VR; if(x) verReceita(x); },
 comiR(){ const x=VR; if(!x) return; marcaRef(x.d,x.slot); fd(); tela(); }
});
