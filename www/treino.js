/* ===== Treino guiado: tempo, vídeo e calorias de cada exercício ===== */
let T=null, som=true, ac=null, trava=null; try{ som=localStorage.getItem(LS+'-som')!=='0'; }catch{}
function bip(f=880,d=.12){ if(!som) return; try{ ac=ac||new (window.AudioContext||window.webkitAudioContext)(); const o=ac.createOscillator(),g=ac.createGain(); o.frequency.value=f; g.gain.setValueAtTime(.2,ac.currentTime); g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime+d); }catch{} }
const acende=()=>{ if(APK) return Aparelho.tela(true); try{ navigator.wakeLock?.request('screen').then(w=>{ trava=w; }).catch(()=>{}); }catch{} }, apagaLuz=()=>{ if(APK) return Aparelho.tela(false); try{ trava?.release(); }catch{} trava=null; };
const LT=LS+'-treino', guardado=i=>{ try{ const t=JSON.parse(localStorage.getItem(LT)||'null'); return t&&t.i===i&&t.ini===P().inicio&&t.ps?.every(x=>x.k==='pausa'||EX[x.id])?t:null; }catch{ return null; } };
const gt=()=>{ if(T&&!T.mob) try{ localStorage.setItem(LT,JSON.stringify({i:T.i,ini:P().inicio,n:T.n,ps:T.ps,kc:T.kc,curto:T.curto,gasto:T.gasto+(Date.now()-T.t0)})); }catch{} };
/* alongamentos em que se troca o lado no meio do tempo */
const MEIO={flexor:'Troque o lado',posterior:'Troque a perna',panturrilha:'Troque a perna',circulos:'Troque a direção'};
/* prancha lateral: um passo para cada lado */
const lados=ps=>ps.flatMap(x=>x.k==='faz'&&EX[x.id].t==='seg'&&EX[x.id].lado&&!x.lado?[{...x,lado:1},{...x,lado:2}]:[x]);
function treina(i,mob,curto){ const g=!mob&&!curto&&guardado(i), s=mob?null:sessao(P(),i);
  T={i,mob,curto:g?g.curto:curto,n:g?g.n:0,ps:g?g.ps:mob?passosMob():lados(passos(curto?curta(s):s,P())),kc:g&&g.kc||{},gasto:g?g.gasto:0,t0:Date.now(),kg:pesoAtual(),ms:0,on:0}; acende(); passo(); }

/* ---- calorias: o relógio de cada passo só anda com a série ou a pausa correndo ---- */
const andou=()=>(T.ms+(T.on?Date.now()-T.on:0))/1000, ehSeg=x=>x.k==='pausa'||EX[x.id].t==='seg';
function kcPasso(){ const x=T.ps[T.n]; if(!x) return [null,0]; const s=andou();
  if(x.k==='pausa'){ const a=T.ps[T.n-1]; return a?[a.id,kcalMin(metPausa(a.id),T.kg)*s/60]:[null,0]; }
  const m=EX[x.id].met; if(ehSeg(x)) return [x.id,kcalMin(m,T.kg)*lim(s-3,0,x.v)/60];
  const mx=2.5*segSerie(x.id,x.v); return [x.id,(kcalMin(m,T.kg)*Math.min(s,mx)+kcalMin(PARADO,T.kg)*Math.max(0,s-mx))/60]; }
function fechaPasso(){ const [id,k]=kcPasso(); if(id&&k>0) T.kc[id]=(T.kc[id]||0)+k; T.ms=0; T.on=0; }
const kcTotal=()=>Object.values(T.kc).reduce((a,b)=>a+b,0)+kcPasso()[1];
function parou(){ if(T.on){ T.ms+=Date.now()-T.on; T.on=0; } }

function vai(d){ fechaPasso(); T.n+=d; if(d<0) while(T.n>0&&T.ps[T.n].k==='pausa') T.n--; T.n=Math.max(0,T.n); passo(); }
function passo(){ const x=T.ps[T.n]; if(!x) return acabou(); T.pau=false; T.fim=ehSeg(x)?Date.now()+x.v*1000+(x.k==='faz'?3000:0):0; T.ult=null; T.ms=0; T.on=Date.now(); gt(); desT(); }
const reps=x=>`${x.v} ${EX[x.id].t==='seg'?'segundos':'repetições'}${EX[x.id].lado?(x.lado?`, ${x.lado===1?'primeiro':'segundo'} lado`:' por lado'):''}`;
function desT(){ const x=T.ps[T.n], pausa=x.k==='pausa', pr=pausa?T.ps[T.n+1]:null, id=pausa?pr.id:x.id, e=EX[id], seg=ehSeg(x), mexe=!pausa&&ESCADA[e.fam], kc=veCal();
  $('#over').innerHTML=`<div id="tr" role="dialog" aria-label="Treino"><div class="trT"><div class="lin"><button class="b2" data-a="sai">Sair</button><span class="sub">${pausa?'Descanso':x.fase}</span><button class="b2" data-a="som" aria-pressed="${som}">Som ${som?'ligado':'mudo'}</button></div>${barra(T.n,T.ps.length)}${kc?`<div class="kc num"><p><span id="kcE">0</span><small>${pausa?EX[T.ps[T.n-1].id].n:'neste exercício'}</small></p><p><span id="kcT">0</span><small>no treino</small></p></div>`:''}</div>
  <div class="fig">${svg(id,1)}</div><div class="pe g"><div style="text-align:center"><p class="sub">${pausa?'A seguir':x.de?`Série ${x.n} de ${x.de}${x.lado?`, ${x.lado===1?'primeiro lado':'troque o lado'}`:''}`:'&nbsp;'}</p><h1>${e.n}</h1>${pausa?`<p class="sub">${pr.de?`Série ${pr.n} de ${pr.de}: `:''}${reps(pr)}</p>`:''}</div>
  <p class="rel num" id="rel">${seg?'':x.v}</p>${seg?`<p class="sub" id="avT" aria-live="polite" style="text-align:center;min-height:24px;margin-top:-8px"></p>`:`<p class="sub" style="text-align:center;margin-top:-8px">repetições${e.lado?' de cada lado':''}</p>`}
  ${pausa?'':`<p class="ins">${e.d.join('. ')}.</p>`}
  <button class="bt" data-a="${seg&&!pausa?'pausar':'prox'}">${pausa?'Pular descanso':seg?(T.pau?'Retomar':'Pausar'):'Série concluída'}</button>
  <div class="tres"><button class="b2" data-a="ant" ${T.n?'':'disabled'}>Voltar</button>${pausa?'<button class="b2" data-a="m15">+15 s</button>':'<button class="b2" data-a="prox">Pular</button>'}<button class="b2 ic" data-a="verT" data-v="${id}">${ico('play',1)}Vídeo</button></div>
  ${mexe?'<div class="par"><button class="b2" data-a="tr-">Mais fácil</button><button class="b2" data-a="tr+">Mais difícil</button></div>':''}</div></div>`; tique(); }
function tique(){ if(!T) return; const x=T.ps[T.n],e=$('#rel'); if(!x||!e) return;
  if(veCal()&&$('#kcE')){ const [id]=kcPasso(), a=(T.kc[id]||0)+kcPasso()[1], tx=v=>nf(v,v<10?1:0)+' kcal'; $('#kcE').textContent=tx(a); $('#kcT').textContent=tx(kcTotal()); }
  if(!ehSeg(x)) return; const r=T.pau?T.resta:T.fim-Date.now(), s=Math.ceil(r/1000);
  if(x.k==='faz'&&s>x.v) e.textContent='Prepare'; else e.textContent=Math.max(0,s)>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):Math.max(0,s);
  const md=MEIO[x.id]; if(md&&x.k==='faz'){ $('#avT').textContent=s<=x.v/2&&s>x.v/2-5?md:''; }
  if(T.pau) return; if(s!==T.ult){ if(s<=3&&s>0&&T.ult!==null) bip(); if(x.k==='faz'&&(s===x.v&&T.ult===x.v+1||md&&s===Math.floor(x.v/2))) bip(1200,.25); T.ult=s; }
  if(r<=0){ bip(1200,.3); vai(1); } }
setInterval(tique,200);
function trocaEx(d){ const x=T.ps[T.n],f=EX[x.id].fam,p=P(),l=ESCADA[f].filter(id=>podeEx(p,id)),k=l.indexOf(x.id)+d; if(k<0||k>=l.length) return avisoT(d<0?'Esta já é a versão mais fácil disponível para você.':'Esta já é a versão mais difícil disponível para você.');
  const a=x.id,b=l[k]; fechaPasso(); T.ps.forEach((y,n)=>{ if(n>=T.n&&y.id===a){ y.id=b; y.v=EX[b].r; delete y.lado; } }); const ant=T.ps.slice(0,T.n), dep=T.ps.slice(T.n).filter((y,n,arr)=>!(n&&y.k==='faz'&&y.id===b&&arr[n-1].k==='faz'&&arr[n-1].id===b&&arr[n-1].n===y.n)); T.ps=[...ant,...lados(dep)];
  salva('perfil',{...p,fam:{...(p.fam||{}),[f]:((p.fam||{})[f]||0)+d}}); passo(); }
/* janela por cima do treino: o tempo para e volta quando ela fecha */
function segura(){ const x=T.ps[T.n], corria=!T.pau; if(corria&&ehSeg(x)){ T.resta=T.fim-Date.now(); T.pau=true; T.fim=0; } parou(); return ()=>{ if(!T||T.ps[T.n]!==x) return; if(corria){ if(ehSeg(x)){ T.fim=Date.now()+T.resta; T.pau=false; } T.on=Date.now(); } desT(); }; }
function avisoT(t){ const v=segura(); aviso(t); aoFechar=v; }
function fecha(){ T=null; $('#over').innerHTML=''; apagaLuz(); }
function acabou(){ const min=Math.max(1,Math.round((T.gasto+Date.now()-T.t0)/60000)),{mob,i,curto}=T, ex={}; for(const k in T.kc) if(T.kc[k]>=.05) ex[k]=+T.kc[k].toFixed(1); const kcal=Math.round(Object.values(T.kc).reduce((a,b)=>a+b,0)); bip(660,.5); fecha();
  if(mob){ const o=dia(hoje()).mob; muda(hoje(),{mob:{min:(o?.min||0)+min,kcal:(o?.kcal||0)+kcal}}); tela(1); return dlg(`<h2>Mobilidade feita</h2><p>${minT(min)}${veCal()?` e cerca de ${nf(kcal)} kcal`:''}.</p><button class="bt" data-a="fd">Fechar</button>`); }
  try{localStorage.removeItem(LT)}catch{} const d=mais(P().inicio,i); muda(d,{treino:{min:Math.min(min,180),em:hoje(),kcal,ex,...(curto?{curto:1}:{})}}); tela(1); fimTreino(d); }
function fimTreino(d){ const o=dia(d).treino, l=porEx(o.ex||{}); dlg(`<h2>Treino concluído</h2>${veCal()?`<div class="par"><div class="card"><p class="sub">Gasto</p>${gd(nf(o.kcal),'kcal')}</div><div class="card"><p class="sub">Tempo</p>${gd(nf(o.min),'min')}</div></div><h3>Calorias por exercício</h3>${barras(l)}`:`<p>${minT(o.min)}.</p>`}<h3>Como foi?</h3><p class="sub" style="margin-top:-8px">A resposta ajusta os próximos treinos.</p>${['Fácil, sobrou energia','Na medida','Pesado demais'].map((x,k)=>`<button class="op" data-a="rpe" data-v="${k+1}" data-d="${d}">${x}</button>`).join('')}`); }

/* ===== Vídeo do exercício ===== */
function tocaVideo(id){ const c=$('#vid'); if(!c) return; c.querySelector('video')?.remove(); c.querySelector('.vErro')?.remove(); const v=document.createElement('video'), url='v/'+id+'.mp4'; let tent=0,ob='';
  v.controls=true; v.playsInline=true; v.preload='auto'; v.muted=!som; v.setAttribute('controlslist','nodownload nofullscreen noremoteplayback'); v.disablePictureInPicture=true; v.setAttribute('aria-label','Vídeo: '+EX[id].n);
  const erro=()=>{ if(!c.isConnected||c.querySelector('.vErro')) return; v.remove(); c.insertAdjacentHTML('beforeend',`<div class="vErro"><p>O vídeo não carregou.</p><button class="b2 cl" data-a="deNovo" data-v="${id}">Tentar de novo</button></div>`); };
  const plano=async()=>{ if(tent++) return erro(); try{ const r=await fetch(url); if(!r.ok) throw 0; ob=URL.createObjectURL(new Blob([await r.arrayBuffer()],{type:'video/mp4'})); if(!c.isConnected) return URL.revokeObjectURL(ob); v.src=ob; v.play().catch(()=>{}); }catch{ erro(); } };
  v.addEventListener('error',plano); v.src=url; c.append(v); v.play().catch(()=>{}); setTimeout(()=>{ if(c.isConnected&&v.isConnected&&v.readyState<2&&!tent) plano(); },9000);
  const f=aoFechar; aoFechar=()=>{ try{ v.pause(); }catch{} if(ob) URL.revokeObjectURL(ob); if(f) f(); }; }
function verEx(id){ const e=EX[id], kg=pesoAtual(), NE={punho:'punhos',ombro:'ombros',lombar:'lombar',joelho:'joelhos'};
  dlg(`<div id="vid">${svg(id,1,1)}</div><div><h2>${e.n}</h2><p class="sub">Trabalha ${musculos(id)}</p></div>${veCal()?`<p><b class="num">${nf(kcalMin(e.met,kg),1)} kcal por minuto</b> de série, para ${nf(kg,1)} kg</p>`:''}<ol class="pas">${e.d.map(x=>`<li>${x}</li>`).join('')}</ol>${e.x?`<p><b>Evite:</b> ${min1(e.x)}</p>`:''}${e.ev?.length?`<p class="sub">Exige mais de ${lista_(e.ev.map(x=>NE[x]))}.</p>`:''}<button class="bt" data-a="fd">Fechar</button><a class="tx" style="text-align:center" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent('como fazer '+e.n.toLowerCase()+' execução correta')}">Ver com uma pessoa real no YouTube</a>`,'dv'); tocaVideo(id); }

Object.assign(AC,{
 treinar(b){ fd(); treina(+b.dataset.v); }, treinarC(b){ fd(); treina(+b.dataset.v,0,1); }, mob(){ treina(0,1); },
 ver(b){ verEx(b.dataset.v); }, deNovo(b){ tocaVideo(b.dataset.v); }, verT(b){ const v=segura(); aoFechar=v; verEx(b.dataset.v); },
 prox(){ vai(1); }, ant(){ vai(-1); }, m15(){ T.fim+=15000; tique(); },
 pausar(){ if(T.pau){ T.pau=false; T.fim=Date.now()+T.resta; T.on=Date.now(); } else { T.resta=T.fim-Date.now(); T.pau=true; T.fim=0; parou(); } desT(); },
 som(){ som=!som; try{localStorage.setItem(LS+'-som',som?'1':'0')}catch{} desT(); bip(); }, 'tr-'(){ trocaEx(-1); }, 'tr+'(){ trocaEx(1); },
 sai(){ fechaPasso(); T.on=Date.now(); gt(); fecha(); tela(1); }
});
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&ocupado()) acende(); });
