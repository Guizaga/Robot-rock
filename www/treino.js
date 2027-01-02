/* ===== Treino guiado: tempo, carga, vídeo e calorias de cada exercício ===== */
let T=null, som=true, ac=null, trava=null; try{ som=localStorage.getItem(LS+'-som')!=='0'; }catch{}
function bip(f=880,d=.12){ if(!som) return; try{ ac=ac||new (window.AudioContext||window.webkitAudioContext)(); const o=ac.createOscillator(),g=ac.createGain(); o.frequency.value=f; g.gain.setValueAtTime(.2,ac.currentTime); g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime+d); }catch{} }
const acende=()=>{ if(APK) return Aparelho.tela(true); try{ navigator.wakeLock?.request('screen').then(w=>{ trava=w; }).catch(()=>{}); }catch{} }, apagaLuz=()=>{ if(APK) return Aparelho.tela(false); try{ trava?.release(); }catch{} trava=null; };
/* o treino parado no meio fica guardado: um lugar para a calistenia e outro para a academia */
const LT=LS+'-treino', chaveT=g=>LT+(g?'-g':''), guardado=(i,g)=>{ try{ const t=JSON.parse(localStorage.getItem(chaveT(g))||'null'); return t&&t.i===i&&t.ini===P().inicio&&t.ps?.every(x=>x.k==='pausa'||EX[x.id])?t:null; }catch{ return null; } };
const gt=()=>{ if(T&&!T.mob) try{ localStorage.setItem(chaveT(T.g),JSON.stringify({i:T.i,ini:P().inicio,n:T.n,ps:T.ps,kc:T.kc,curto:T.curto,gasto:T.gasto+(Date.now()-T.t0),...(T.g?{lg:T.lg,cg:T.cg}:{})})); }catch{} };
/* alongamentos em que se troca o lado no meio do tempo */
const MEIO={flexor:'Troque o lado',posterior:'Troque a perna',panturrilha:'Troque a perna',circulos:'Troque a direção'};
/* prancha lateral: um passo para cada lado */
const lados=ps=>ps.flatMap(x=>x.k==='faz'&&EX[x.id].t==='seg'&&EX[x.id].lado&&!x.lado?[{...x,lado:1},{...x,lado:2}]:[x]);
/* g: treino de academia · lg: séries feitas, pelo número do passo · cg: carga de cada exercício hoje */
function treina(i,mob,curto,g){ const t=!mob&&!curto&&guardado(i,g), s=mob?null:g?sG(i):sessao(P(),i);
  T={i,mob,g,curto:t?t.curto:curto,n:t?t.n:0,ps:t?t.ps:mob?passosMob():lados(g?passosG(curto?curtaG(s):s,P()):passos(curto?curta(s):s,P())),kc:t&&t.kc||{},gasto:t?t.gasto:0,t0:Date.now(),kg:pesoAtual(),ms:0,on:0,lg:t&&t.lg||{},cg:t&&t.cg||{},toca:false,qz:null,qv:{},qa:[0,0]}; acende(); passo(); }

/* ---- calorias: o relógio de cada passo só anda com a série ou a pausa correndo ---- */
const andou=()=>(T.ms+(T.on?Date.now()-T.on:0))/1000, ehSeg=x=>x.k==='pausa'||EX[x.id].t==='seg';
function kcPasso(){ const x=T.ps[T.n]; if(!x) return [null,0]; const s=andou();
  if(x.k==='pausa'){ const a=T.ps[T.n-1]; return a?[a.id,kcalMin(metPausa(a.id),T.kg)*s/60]:[null,0]; }
  const m=EX[x.id].met; if(ehSeg(x)) return [x.id,kcalMin(m,T.kg)*lim(s-T.prep,0,x.v)/60];
  const mx=2.5*segSerie(x.id,x.v); return [x.id,(kcalMin(m,T.kg)*Math.min(s,mx)+kcalMin(PARADO,T.kg)*Math.max(0,s-mx))/60]; }
function fechaPasso(){ const [id,k]=kcPasso(); if(id&&k>0) T.kc[id]=(T.kc[id]||0)+k; T.ms=0; T.on=0; }
const kcTotal=()=>Object.values(T.kc).reduce((a,b)=>a+b,0)+kcPasso()[1];
function parou(){ if(T.on){ T.ms+=Date.now()-T.on; T.on=0; } }

function vai(d){ fechaPasso(); if(T.qz?.r!==undefined) T.qz=null; T.n+=d; if(d<0) while(T.n>0&&T.ps[T.n].k==='pausa') T.n--; T.n=Math.max(0,T.n); passo(); }
/* segundos para entrar na posição depois do play */
const prepara=x=>x.k!=='faz'||!ehSeg(x)?0:['core','core2','bar'].includes(EX[x.id].fam)?5:3;
/* as séries com tempo esperam o play. No aquecimento e no alongamento, um play vale para os que vêm em seguida */
function passo(){ const x=T.ps[T.n]; if(!x) return acabou(); const seg=ehSeg(x), faz=x.k==='faz'; if(!seg||!faz) T.toca=false; T.prep=prepara(x); T.ult=null; T.ms=0; T.vem=0; T.rp=x.v; T.resta=(x.v+T.prep)*1000;
  T.espera=seg&&faz&&!T.toca&&!P().auto; T.pau=T.espera; T.fim=seg&&!T.pau?Date.now()+T.resta:0; T.on=T.pau?0:Date.now(); gt(); desT(); }
const reps=x=>`${x.v0&&x.v0<x.v?x.v0+' a ':''}${x.v} ${EX[x.id].t==='seg'?'segundos':'repetições'}${EX[x.id].lado?(x.lado?`, ${x.lado===1?'primeiro':'segundo'} lado`:' por lado'):''}`;
const relogio=s=>s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):String(Math.max(0,s));
/* ---- carga na academia ---- */
const ultG=(id,ate)=>{ const l=dias(); for(let k=l.length;k--;){ const a=dia(l[k]).acad; if((!ate||l[k]<ate)&&a?.s?.[id]?.length) return {d:l[k],s:a.s[id],rpe:a.rpe}; } return null; };
const cargaT=x=>{ if(T.cg[x.id]===undefined) T.cg[x.id]=EX[x.id].cg?proximaCarga(P(),x.id,x.v,ultG(x.id),pesoAtual())[0]:0; return T.cg[x.id]; };
const kgTxt=v=>nf(v,1)+' kg';
function dicaCarga(x){ const e=EX[x.id]; if(!e.cg) return 'Pare com 2 ou 3 repetições sobrando.'; const u=ultG(x.id), por=proximaCarga(P(),x.id,x.v,u,pesoAtual())[1];
  if(!u) return 'Sugestão leve para começar. Ajuste até a série terminar com 2 ou 3 repetições sobrando.'; const rs=u.s.map(y=>y[1]), ms=u.s.every(y=>y[0]===u.s[0][0]); return `Da última vez: ${ms?`${kgTxt(u.s[0][0])}, com ${lista_(rs.map(String))}`:lista_(u.s.map(y=>`${kgTxt(y[0])} × ${y[1]}`))}.${por==='sobe'?' Hoje dá para subir um pouco.':por==='desce'?' Hoje, um pouco menos.':''}`; }
const botoes=(menos,mais_,valor,rot,sub)=>`<div><small>${rot}</small><div class="pm"><button data-a="${menos}" aria-label="Diminuir ${min1(rot)}">−</button>${valor}<button data-a="${mais_}" aria-label="Aumentar ${min1(rot)}">+</button></div><small>${sub}</small></div>`;
const painelG=x=>`<div class="cg num${EX[x.id].cg?'':' um'}">${EX[x.id].cg?botoes('kg-','kg+',`<button data-a="kgN" aria-label="Digitar a carga, agora ${kgTxt(cargaT(x))}"><b id="kgV">${nf(cargaT(x),1)}</b></button>`,'Carga em kg',EX[x.id].cg[2]):''}${botoes('rp-','rp+',`<b id="rpV">${T.rp}</b>`,'Repetições',`meta ${x.v0<x.v?x.v0+' a ':''}${x.v}${EX[x.id].lado?', cada lado':''}`)}</div>`;
/* ---- tela ---- */
const tocador=()=>`<div class="pp"><button class="b2" data-a="ant" ${T.n?'':'disabled'}>Voltar</button><button class="play" data-a="toca" aria-label="${T.espera?'Começar':T.pau?'Continuar':'Pausar'}">${ico(T.pau?'play':'pausa',1)}</button><button class="b2" data-a="prox">Pular</button></div>`;
function desT(){ const x=T.ps[T.n], pausa=x.k==='pausa', pr=pausa?T.ps[T.n+1]:null, id=pausa?pr.id:x.id, e=EX[id], seg=ehSeg(x), mexe=!T.g&&!pausa&&ESCADA[e.fam], kc=veCal(), al=pausa?pr:x, qz=pausa&&perguntaT(x,pr), tg=!pausa&&!seg&&x.g&&!x.aq, novo=T.g&&al.g&&(al.aq||al.n===1);
  const vid=`<button class="b2 ic" data-a="verT" data-v="${id}">${ico('play',1)}Vídeo</button>`, serie=x.de?`Série ${x.n} de ${x.de}${x.lado?`, ${x.lado===1?'primeiro lado':'troque o lado'}`:''}`:'&nbsp;', carga=pausa&&pr.g&&!pr.aq&&e.cg?`, com ${kgTxt(cargaT(pr))}`:'', leve=al.aq?kgTxt(Math.max(e.cg[0],arr(cargaT(al)/2,e.cg[0]))):'';
  const vem=pausa?`${pr.de?`Série ${pr.n} de ${pr.de}: `:''}${reps(pr)}${al.aq?`, com ${leve}`:carga}`:'';
  $('#over').innerHTML=`<div id="tr" role="dialog" aria-label="Treino"><div class="trT"><div class="lin"><button class="b2" data-a="sai">Sair</button><span class="sub">${pausa?'Descanso':x.fase}</span><button class="b2" data-a="som" aria-pressed="${som}">Som ${som?'ligado':'mudo'}</button></div>${barra(T.n,T.ps.length)}${kc&&!qz?`<div class="kc num"><p><span id="kcE">0</span><small>${pausa?EX[T.ps[T.n-1].id].n:'neste exercício'}</small></p><p><span id="kcT">0</span><small>no treino</small></p></div>`:''}</div>
  ${qz?`<div class="qz" id="qz">${cartaoQuiz()}</div>`:`<div class="fig">${svg(id,1)}</div>`}<div class="pe g">${qz?`<p class="sub qs">A seguir: <b>${e.n}</b>. ${vem}</p>`:`<div style="text-align:center"><p class="sub">${pausa?'A seguir':serie}</p><h1>${e.n}</h1>${pausa?`<p class="sub">${vem}</p>`:''}</div>`}
  ${pausa?`<div class="pq"><button class="b2 ic" data-a="toca" aria-label="${T.pau?'Continuar o descanso':'Pausar o descanso'}">${ico(T.pau?'play':'pausa',1)}</button><p class="rel num" id="rel" role="timer"></p><button class="b2" data-a="m15">+15 s</button></div><button class="bt" data-a="prox">Pular descanso</button><div class="par"><button class="b2" data-a="ant">Voltar</button>${vid}</div>`
  :seg?`<p class="rel num" id="rel" role="timer"></p><p class="sub" id="avT" aria-live="polite" style="text-align:center;min-height:24px;margin-top:-8px">${T.espera?'Toque no play para começar':T.pau?'Pausado':''}</p><p class="ins">${e.d.join('. ')}.</p>${tocador()}<div class="${mexe?'tres':'um'}">${mexe?'<button class="b2" data-a="tr-">Mais fácil</button>':''}${vid}${mexe?'<button class="b2" data-a="tr+">Mais difícil</button>':''}</div>`
  :`${tg?painelG(x):`<p class="rel num">${x.v}</p><p class="sub" style="text-align:center;margin-top:-8px">repetições${e.lado?' de cada lado':''}${x.aq?`, com ${leve}`:''}</p>`}<p class="ins">${x.aq?'Metade da carga, só para aquecer o movimento e ajustar o aparelho.':tg&&x.n>1?dicaCarga(x):`${e.d.join('. ')}.`}</p>${tg&&x.n===1?`<p class="ins">${dicaCarga(x)}</p>`:''}
  <button class="bt" data-a="${tg?'serie':'prox'}">${x.aq?'Pronto':'Série concluída'}</button><div class="tres"><button class="b2" data-a="ant" ${T.n?'':'disabled'}>Voltar</button><button class="b2" data-a="prox">Pular</button>${vid}</div>${mexe?'<div class="par"><button class="b2" data-a="tr-">Mais fácil</button><button class="b2" data-a="tr+">Mais difícil</button></div>':''}`}
  ${novo?`<div class="par"><button class="b2" data-a="trocaG">Trocar exercício</button><button class="b2" data-a="depois" ${temDepois()?'':'disabled'}>Fazer depois</button></div>`:''}</div></div>`; tique(); }
function tique(){ if(!T) return; const x=T.ps[T.n],e=$('#rel'); if(!x) return;
  if(veCal()&&$('#kcE')){ const [id,k]=kcPasso(), a=(T.kc[id]||0)+k, tx=v=>nf(v,v<10?1:0)+' kcal'; $('#kcE').textContent=tx(a); $('#kcT').textContent=tx(kcTotal()); }
  if(!ehSeg(x)||!e) return; if(T.espera){ e.textContent=relogio(x.v); return; } if(T.vem>Date.now()){ e.textContent='Prepare'; return; }
  const r=T.pau?T.resta:T.fim-Date.now(), s=Math.ceil(r/1000), faz=x.k==='faz'; e.textContent=faz&&s>x.v?'Prepare':relogio(s);
  const md=MEIO[x.id]; if(md&&faz&&!T.pau) $('#avT').textContent=s<=x.v/2&&s>x.v/2-5?md:'';
  if(T.pau) return; if(s!==T.ult){ if(s<=3&&s>0&&T.ult!==null) bip(); if(faz&&(s===x.v&&T.ult===x.v+1||md&&s===Math.floor(x.v/2))) bip(1200,.25); T.ult=s; }
  if(r<=0){ bip(1200,.3); vai(1); } }
setInterval(tique,200);
function trocaEx(d){ const x=T.ps[T.n],f=EX[x.id].fam,p=P(),l=ESCADA[f].filter(id=>podeEx(p,id)),k=l.indexOf(x.id)+d; if(k<0||k>=l.length) return avisoT(d<0?'Esta já é a versão mais fácil disponível para você.':'Esta já é a versão mais difícil disponível para você.');
  const a=x.id,b=l[k]; fechaPasso(); T.ps.forEach((y,n)=>{ if(n>=T.n&&y.id===a){ y.id=b; y.v=EX[b].r; delete y.lado; } }); const ant=T.ps.slice(0,T.n), dep=T.ps.slice(T.n).filter((y,n,arr)=>!(n&&y.k==='faz'&&y.id===b&&arr[n-1].k==='faz'&&arr[n-1].id===b&&arr[n-1].n===y.n)); T.ps=[...ant,...lados(dep)];
  salva('perfil',{...p,fam:{...(p.fam||{}),[f]:((p.fam||{})[f]||0)+d}}); passo(); }
/* ---- na academia: trocar o exercício ou deixar para depois, se o aparelho estiver ocupado ---- */
const alvoG=()=>T.n+(T.ps[T.n].k==='pausa'?1:0);
/* onde acaba o exercício que começa no passo a */
function fimG(a){ const id=T.ps[a].id; let b=a; while(b+1<T.ps.length&&(T.ps[b+1].k==='pausa'||T.ps[b+1].g&&T.ps[b+1].id===id)) b++; while(T.ps[b].k==='pausa') b--; return b; }
const temDepois=()=>{ const a=alvoG(), b=fimG(a); return T.ps.slice(b+1).some(x=>x.g); };
function depoisG(){ const a=alvoG(), b=fimG(a), ult=T.ps.map(x=>!!x.g).lastIndexOf(true); if(ult<=b) return; const bl=T.ps.slice(a,b+1), meio=T.ps.slice(b+1,ult+1), ds=bl[bl.length-1].ds||60; while(meio[0]?.k==='pausa') meio.shift();
  T.ps=[...T.ps.slice(0,a),...meio,{k:'pausa',v:ds},...bl,...T.ps.slice(ult+1)]; const tot=new Set(T.ps.filter(x=>x.g).map(x=>x.id)), vis=[]; T.ps.forEach(x=>{ if(!x.g||x.aq) return; if(!vis.includes(x.id)) vis.push(x.id); x.fase=`Exercício ${vis.length} de ${tot.size}`; }); passo(); }
let TG={};
function janelaTroca(){ const a=alvoG(), id=T.ps[a].id, l=opcoesG(P(),id,[...new Set(T.ps.filter(x=>x.g).map(x=>x.id))]).slice(0,8); TG.id=id; const v=segura();
  dlg(`<h2>Trocar ${EX[id].n}</h2>${l.length?`<p class="sub">Estes trabalham ${[...new Set(l.map(x=>EX[x].fam))].length>1?'músculos parecidos':'os mesmos músculos'}.</p><div>${l.map(x=>`<button class="ex" data-a="trocaGv" data-v="${x}"><div class="mini">${svg(x)}</div><span><b>${EX[x].n}</b><small>${musculos(x).replace(/^./,c=>c.toUpperCase())}</small></span></button>`).join('')}</div><button class="ck" role="checkbox" aria-checked="${!!TG.sempre}" data-a="trocaGs"><b></b><span>Usar também nos próximos treinos</span></button>`:'<p>Não há outro exercício parecido para o que sua academia tem. Use <b>Pular</b> ou <b>Fazer depois</b>.</p>'}<button class="b2" data-a="fd">Cancelar</button>`); aoFechar=v; }
function trocaPor(b){ const p=P(), a=TG.id, n0=alvoG(), e=EX[b], sem=Math.floor(T.i/7), [v0,hi]=faixaG(p,b,sem), ds=e.ds||60; aoFechar=null; fd();
  T.ps=T.ps.flatMap((x,k)=>{ if(k<n0||x.id!==a||!x.g) return [x]; if(x.aq) return e.cg?[{...x,id:b}]:[]; const y={...x,id:b,v:hi,v0,ds}; delete y.lado; return lados([y]); }); if(T.ps[n0]?.k==='pausa') T.ps.splice(n0,1);
  if(TG.sempre) salva('perfil',{...p,gT:{...(p.gT||{}),[a]:b}}); TG={}; passo(); }
/* janela por cima do treino: o tempo para e volta quando ela fecha */
function segura(){ const x=T.ps[T.n], corria=!T.pau; if(corria&&ehSeg(x)){ T.resta=Math.max(0,T.fim-Date.now()); T.pau=true; T.fim=0; } parou(); return ()=>{ if(!T||T.ps[T.n]!==x) return; if(corria){ if(ehSeg(x)){ T.fim=Date.now()+T.resta; T.pau=false; } T.on=Date.now(); } desT(); }; }
function avisoT(t){ const v=segura(); aviso(t); aoFechar=v; }
function fecha(){ T=null; $('#over').innerHTML=''; apagaLuz(); }
function acabou(){ const min=Math.max(1,Math.round((T.gasto+Date.now()-T.t0)/60000)),{mob,i,curto,g,lg,qa}=T, ex={}; for(const k in T.kc) if(T.kc[k]>=.05) ex[k]=+T.kc[k].toFixed(1); const kcal=Math.round(Object.values(T.kc).reduce((a,b)=>a+b,0)); bip(660,.5); fecha();
  if(mob){ const o=dia(hoje()).mob; muda(hoje(),{mob:{min:(o?.min||0)+min,kcal:(o?.kcal||0)+kcal}}); tela(1); return dlg(`<h2>Mobilidade feita</h2><p>${minT(min)}${veCal()?` e cerca de ${nf(kcal)} kcal`:''}.</p><button class="bt" data-a="fd">Fechar</button>`); }
  try{localStorage.removeItem(chaveT(g))}catch{} const d=mais(P().inicio,i), o={min:Math.min(min,180),em:hoje(),kcal,ex,fim:Date.now(),...(curto?{curto:1}:{})};
  if(g){ o.s={}; Object.keys(lg).map(Number).sort((a,b)=>a-b).forEach(n=>{ const [id,...x]=lg[n]; (o.s[id]=o.s[id]||[]).push(x); }); }
  muda(d,{[g?'acad':'treino']:o}); tela(1); fimTreino(d,g,qa); }
/* maior carga de cada exercício no dia, comparada com a do treino anterior */
const marcasG=d=>Object.entries(dia(d).acad?.s||{}).filter(([id])=>EX[id]?.cg).map(([id,s])=>{ const a=Math.max(...s.map(x=>x[0])), u=ultG(id,d); return [id,a,u?a-Math.max(...u.s.map(x=>x[0])):null]; });
function fimTreino(d,g,qa){ const o=dia(d)[g?'acad':'treino'], l=porEx(o.ex||{}), mk=g?marcasG(d):[], sub=mk.filter(x=>x[2]>0), i=entre(P().inicio,d), falta=d===hoje()&&modoDia(i)==='dois'&&feitoN(i)<2;
  dlg(`<h2>${g?'Treino de academia concluído':'Treino concluído'}</h2>${veCal()?`<div class="par"><div class="card"><p class="sub">Gasto</p>${gd(nf(o.kcal),'kcal')}</div><div class="card"><p class="sub">Tempo</p>${gd(nf(o.min),'min')}</div></div>`:`<p>${minT(o.min)}.</p>`}
  ${sub.length?`<div class="card"><h3>Mais carga que da última vez</h3><ul class="ing">${sub.map(x=>`<li><span>${EX[x[0]].n}</span><b class="num">${kgTxt(x[1])} (+${nf(x[2],1)})</b></li>`).join('')}</ul></div>`:''}${qa&&qa[1]?`<p class="sub">Quiz do descanso: ${qa[0]} de ${qa[1]} ${qa[1]===1?'certa':'certas'}.</p>`:''}
  ${mk.length&&!sub.length?`<details data-id="mk"><summary>Cargas de hoje</summary><ul class="ing">${mk.map(x=>`<li><span>${EX[x[0]].n}</span><b class="num">${kgTxt(x[1])}</b></li>`).join('')}</ul></details>`:''}${veCal()?`<details data-id="kx"${g?'':' open'}><summary>Calorias por exercício</summary>${barras(l)}</details>`:''}
  <h3>Como foi?</h3><p class="sub" style="margin-top:-8px">${g?'A resposta ajusta a carga do próximo treino.':'A resposta ajusta os próximos treinos.'}${falta?` Ainda falta o treino de ${g?'calistenia':'academia'} de hoje.`:''}</p>${['Fácil, sobrou energia','Na medida','Pesado demais'].map((x,k)=>`<button class="op" data-a="rpe" data-v="${k+1}" data-d="${d}" data-k="${g?'acad':'treino'}">${x}</button>`).join('')}`); }

/* ===== Vídeo do exercício ===== */
function tocaVideo(id){ const c=$('#vid'); if(!c) return; c.querySelector('video')?.remove(); c.querySelector('.vErro')?.remove(); const v=document.createElement('video'), url='v/'+id+'.mp4'; let tent=0,ob='';
  v.controls=true; v.playsInline=true; v.preload='auto'; v.muted=!som; v.setAttribute('controlslist','nodownload nofullscreen noremoteplayback'); v.disablePictureInPicture=true; v.setAttribute('aria-label','Vídeo: '+EX[id].n);
  const erro=()=>{ if(!c.isConnected||c.querySelector('.vErro')) return; v.remove(); c.insertAdjacentHTML('beforeend',`<div class="vErro"><p>O vídeo não carregou.</p><button class="b2 cl" data-a="deNovo" data-v="${id}">Tentar de novo</button></div>`); };
  const plano=async()=>{ if(tent++) return erro(); try{ const r=await fetch(url); if(!r.ok) throw 0; ob=URL.createObjectURL(new Blob([await r.arrayBuffer()],{type:'video/mp4'})); if(!c.isConnected) return URL.revokeObjectURL(ob); v.src=ob; v.play().catch(()=>{}); }catch{ erro(); } };
  v.addEventListener('error',plano); v.src=url; c.append(v); v.play().catch(()=>{}); setTimeout(()=>{ if(c.isConnected&&v.isConnected&&v.readyState<2&&!tent) plano(); },9000);
  const f=aoFechar; aoFechar=()=>{ try{ v.pause(); }catch{} if(ob) URL.revokeObjectURL(ob); if(f) f(); }; }
function verEx(id){ const e=EX[id], kg=pesoAtual(), NE={punho:'punhos',ombro:'ombros',lombar:'lombar',joelho:'joelhos'};
  dlg(`<div id="vid">${svg(id,1,1)}</div><div><h2>${e.n}</h2><p class="sub">Trabalha ${musculos(id)}</p></div>${veCal()?`<p><b class="num">${nf(kcalMin(e.met,kg),1)} kcal por minuto</b> de série, para ${nf(kg,1)} kg</p>`:''}<ol class="pas">${e.d.map(x=>`<li>${x}</li>`).join('')}</ol>${e.x?`<p><b>Evite:</b> ${min1(e.x)}</p>`:''}${e.ev?.length?`<p class="sub">Exige mais de ${lista_(e.ev.map(x=>NE[x]))}.</p>`:''}<button class="bt" data-a="fd">Fechar</button><a class="tx" style="text-align:center" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent('como fazer '+e.n.toLowerCase()+' execução correta')}">Ver com uma pessoa real no YouTube</a>`,'dv'); tocaVideo(id); }

const mudaKg=(x,v)=>{ T.cg[x.id]=Math.round(lim(v,0,600)*2)/2; gt(); const e=$('#kgV'); if(e){ e.textContent=nf(T.cg[x.id],1); e.parentNode.setAttribute('aria-label','Digitar a carga, agora '+kgTxt(T.cg[x.id])); } };
Object.assign(AC,{
 treinar(b){ fd(); treina(+b.dataset.v); }, treinarC(b){ fd(); treina(+b.dataset.v,0,1); }, treinarG(b){ fd(); treina(+b.dataset.v,0,0,1); }, treinarGC(b){ fd(); treina(+b.dataset.v,0,1,1); }, mob(){ treina(0,1); },
 ver(b){ verEx(b.dataset.v); }, deNovo(b){ tocaVideo(b.dataset.v); }, verT(b){ const v=segura(); aoFechar=v; verEx(b.dataset.v); },
 prox(){ vai(1); }, ant(){ vai(-1); }, m15(){ if(T.pau) T.resta+=15000; else T.fim+=15000; tique(); },
 /* play e pausa: depois de uma pausa no meio da série, dá 3 segundos para voltar à posição */
 toca(){ const x=T.ps[T.n], faz=x.k==='faz'; if(T.pau){ T.vem=faz&&!T.espera&&T.resta<=x.v*1000?Date.now()+3000:0; T.fim=Date.now()+T.resta+(T.vem?3000:0); T.pau=T.espera=false; T.toca=faz; T.on=T.vem||Date.now(); bip(660,.08); } else { T.resta=Math.max(0,T.fim-Date.now()); if(T.vem>Date.now()) T.resta=Math.min(T.resta,x.v*1000); T.vem=0; T.pau=true; T.fim=0; T.toca=false; parou(); } desT(); },
 som(){ som=!som; try{localStorage.setItem(LS+'-som',som?'1':'0')}catch{} desT(); bip(); }, 'tr-'(){ trocaEx(-1); }, 'tr+'(){ trocaEx(1); },
 serie(){ const x=T.ps[T.n]; T.lg[T.n]=[x.id,EX[x.id].cg?cargaT(x):0,T.rp,x.v]; vai(1); },
 'kg-'(){ const x=T.ps[T.n]; mudaKg(x,cargaT(x)-EX[x.id].cg[0]); }, 'kg+'(){ const x=T.ps[T.n]; mudaKg(x,cargaT(x)+EX[x.id].cg[0]); },
 kgN(){ const x=T.ps[T.n], v=segura(); dlg(`<h2>Carga</h2><p class="sub">${EX[x.id].n}, ${EX[x.id].cg[2]}</p>${campo('kgI','Carga, em kg',nf(cargaT(x),1))}${erroD}<button class="bt" data-a="okKg">Salvar</button>`); aoFechar=v; foca('kgI'); },
 okKg(){ const v=num($('#kgI').value); if(!(v>=0&&v<=600)) return falha('Digite uma carga entre 0 e 600 kg.'); mudaKg(T.ps[T.n],v); fd(); },
 'rp-'(){ T.rp=Math.max(0,T.rp-1); $('#rpV').textContent=T.rp; }, 'rp+'(){ T.rp=Math.min(99,T.rp+1); $('#rpV').textContent=T.rp; },
 trocaG(){ TG={}; janelaTroca(); }, trocaGs(b){ TG.sempre=!TG.sempre; b.setAttribute('aria-checked',TG.sempre); }, trocaGv(b){ trocaPor(b.dataset.v); }, depois(){ depoisG(); },
 sai(){ fechaPasso(); T.on=T.pau?0:Date.now(); gt(); fecha(); tela(1); }
});
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&ocupado()) acende(); });
