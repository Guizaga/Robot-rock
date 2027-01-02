/* renderiza os vídeos explicativos: node filme.js id1,id2   (sem ids, todos). Antes: node textos.js e python3 narra.py. CRF=28 deixa cada vídeo com cerca de 0,7 MB */
const {spawn}=require('child_process'), {C,G,fs,path,TRAB}=require('./base'), R=require('./roteiro'), FALAS=JSON.parse(fs.readFileSync(TRAB+'/falas.json'));
const {EX,corpo,articula,mistura,MOVEIS,suave,entreP,uni,dif,soma2}=G;
for(const n of ['ArchivoT','ArchivoM','ArchivoC']) C.GlobalFonts.registerFromPath(path.join(__dirname,'fontes',n+'.ttf'),n);
const SAI=process.env.SAIDA||path.join(__dirname,'../../www/v');
const W=720,H=900,PW=896,PH=1120,ES=PW/W,FPS=30,SR=24000;
const wav=f=>{ const b=fs.readFileSync(f); let o=12; while(b.toString('ascii',o,o+4)!=='data') o+=8+b.readUInt32LE(o+4); const n=b.readUInt32LE(o+4)/2,a=new Float32Array(n); for(let i=0;i<n;i++) a[i]=b.readInt16LE(o+8+i*2)/32768; return a; };
const P2=(x,d,f)=>{ x.fillStyle=f; x.fill(new C.Path2D(d)); };
const rr=(x,a,b,w,h,r)=>{ x.beginPath(); x.roundRect(a,b,w,h,r); };
const lim=(v,a,b)=>Math.min(b,Math.max(a,v));
function linhas(x,t,larg){ const r=[]; let l=''; for(const p of t.split(' ')){ const n=l?l+' '+p:p; if(x.measureText(n).width>larg&&l){ r.push(l); l=p; } else l=n; } r.push(l); return r; }

function monta(id){
  const e=EX[id], r=R[id], F=e.F, t=FALAS[id], n=F.length, V=r.V||F[0], hold=e.t==='seg'&&!['cond','aq','gx'].includes(e.fam)&&id!=='gato';
  const au={}; for(const k in t) au[k]=wav(`${TRAB}/audio/${id}_${k}.wav`); const d=k=>au[k].length/SR;
  const pos=k=>k==='V'?V:F[k];
  // sequências [pose, segundos] das duas fases
  let B=[[ 'V',0],[1,r.f[1]]], K=[[1,0],[0,r.f[3]]];
  const S={burpee:[[[0,0],[1,.9],[2,.9]],[[2,0],[3,.7],[4,.55],[0,.5]]], polichinelo:[[[0,0],[1,.32],[2,.32]],[[2,0],[3,.32],[0,.32]]], polSem:[[[0,0],[1,.45],[2,.5]],[[2,0],[3,.4],[4,.4],[5,.4],[6,.45],[7,.4],[0,.4]]], salto:[[[0,0],[1,.55],[0,.5]],[[0,.4],[1,.9],[0,1.1]]],
    gato:[[['V',0],[0,2]],[[0,0],[1,2]]], crianca:[[['V',0],[0,2.2]],[[0,0],[1,2]]], hollow:[[['V',0],[0,1.6]],[[0,0],[1,2]]], prancha:[[[0,0],[1,2]],[[1,0],[0,2],[1,2]]], pranchaJ:[[[0,0],[1,2]],[[1,0],[0,2],[1,2]]],
    marcha:[[['V',0],[0,.7]],[[0,0],[1,.35],[2,.35],[3,.35],[0,.35],[1,.3],[2,.3]]], escalador:[[['V',0],[2,.8]],[[2,0],[1,.28],[0,.28],[1,.28],[2,.28],[1,.25],[0,.25],[1,.25],[2,.25]]], negativa:[[[0,0],[1,4]],[[1,0],[0,1.6]]]}[id];
  if(S){ B=S[0]; K=S[1]; } else if(hold) K=[[1,0],[1,1]];
  const dur=s=>s.reduce((a,x)=>a+x[1],0);
  const pista=(s,u)=>{ let a=0; for(let i=1;i<s.length;i++){ if(u<a+s[i][1]) return mistura(pos(s[i-1][0]),pos(s[i][0]),suave((u-a)/s[i][1])); a+=s[i][1]; } return mistura(pos(s[s.length-1][0]),pos(s[s.length-1][0]),0); };
  const ciclo=lim(e.fam==='gx'?e.ms/1000:id==='burpee'?3.4:id==='polichinelo'?1.15:id==='salto'?1.9:id==='marcha'?1.3:id==='escalador'?1:id==='polSem'?3.4:id==='gato'?6:id==='circulos'?2.6:id==='negativa'?5.6:id==='pausa'?4.2:e.t==='reps'?r.f[1]*.85+r.f[3]*.95:4,1,6);
  const voltas=hold?0:ciclo<1.5?6:ciclo<2.2?4:ciclo>5?1:3;
  // linha do tempo
  const g=.38, T={}; let a=.25; for(const k of ['i','a','b','c','x','r']){ T[k]=[a]; let L=d(k)+g; if(k==='a') L=Math.max(L,3.2); if(k==='b') L=Math.max(L,dur(B)+.7); if(k==='c') L=Math.max(L,dur(K)+.6); if(k==='x') L=d(k)+1.5; if(k==='r') L=d(k)+.3+(hold?4.2:ciclo*voltas)+.5; a+=L; T[k].push(a); }
  const total=a, nq=Math.ceil(total*FPS);
  // áudio
  const som=new Float32Array(Math.ceil(total*SR)+SR); for(const k in T){ const o=Math.round(T[k][0]*SR); au[k].forEach((v,i)=>som[o+i]+=v*.92); }
  const t0r=T.r[0]+d('r')+.3; const toque=(s,f,v)=>{ const o=Math.round(s*SR); for(let i=0;i<SR*.11;i++) if(som[o+i]!==undefined) som[o+i]+=Math.sin(2*Math.PI*f*i/SR*(1-i/SR*1.2))*Math.exp(-i/SR*34)*v; };
  if(voltas) for(let i=0;i<voltas;i++) toque(t0r+ciclo*(i+.98),520,.2);
  // câmera: enquadra todas as poses
  const base=E=>({...F[E.i],...E,_f:undefined}), Er=r.E?base(r.E):null; const todas=[V,...F,...(Er&&!r.dica?[Er]:[])]; let x0=1e9,x1=-1e9,y0=1e9,y1=125;
  todas.forEach(p=>{ const j=articula(e,mistura(p,p,0)); for(const k of ['S1','S2','P','W','A','W2','A2','H','E','K','E2','K2']) if(j[k]){ const q=k==='H'?10:k[0]==='A'?9:6; x0=Math.min(x0,j[k][0]-q); x1=Math.max(x1,j[k][0]+q); y0=Math.min(y0,j[k][1]-q); } });
  if(e.prop==='banco') x1=Math.max(x1,191); if(e.prop==='bancoPe') x0=Math.min(x0,16); if(e.prop==='bancoTri') x0=Math.min(x0,22); if(e.prop==='cadeira') x0=Math.min(x0,40); if(e.prop==='barra'){ x0=Math.min(x0,48); x1=Math.max(x1,152); y0=Math.min(y0,-20); } if(e.prop==='parede') x1=Math.max(x1,172); if(e.prop==='paredeCostas') x0=Math.min(x0,72);
  if(e.cx){ x0=Math.min(x0,e.cx[0]); x1=Math.max(x1,e.cx[1]); y0=Math.min(y0,e.cx[2]); }
  const z=Math.min(640/(x1-x0),500/(y1-y0),4.3), CHAO=Math.round(lim(672-(500-(y1-y0)*z)*.3,580,672)), cx=(x0+x1)/2, X=u=>W/2+(u-cx)*z, Y=v=>CHAO+(v-125)*z;
  // fundo fixo
  const fundo=C.createCanvas(PW,PH), f=fundo.getContext('2d'); f.scale(ES,ES); let gr=f.createLinearGradient(0,0,0,CHAO); gr.addColorStop(0,'#1c43c9'); gr.addColorStop(1,'#2a56e6'); f.fillStyle=gr; f.fillRect(0,0,W,H);
  gr=f.createRadialGradient(W/2,CHAO-230,40,W/2,CHAO-230,400); gr.addColorStop(0,'rgba(255,255,255,.17)'); gr.addColorStop(1,'rgba(255,255,255,0)'); f.fillStyle=gr; f.fillRect(0,0,W,CHAO);
  f.fillStyle='#1638a6'; f.fillRect(0,CHAO,W,H-CHAO); f.fillStyle='#0c226f'; f.fillRect(0,712,W,H-712);
  if(e.g){ f.fillStyle='#0f2c8c'; rr(f,X(x0-8),CHAO-1,X(x1+8)-X(x0-8),9,4); f.fill(); f.fillStyle='#3f63dd'; rr(f,X(x0-8),CHAO-1,X(x1+8)-X(x0-8),3.6,1.8); f.fill(); }
  else { f.fillStyle='#6f90ff'; const m0=X(Math.max(x0-8,e.prop==='paredeCostas'?91:-1e3)), m1=X(Math.min(x1+8,e.prop==='parede'?154:1e3)); rr(f,m0,CHAO-1,m1-m0,10,5); f.fill(); f.fillStyle='#92abff'; rr(f,m0,CHAO-1,m1-m0,4.5,2.2); f.fill(); }
  f.save(); f.beginPath(); f.rect(0,0,W,CHAO); f.clip(); f.translate(X(0),Y(0)); f.scale(z,z); (MOVEIS[e.prop]||[]).forEach(s=>P2(f,s.d,s.f)); f.restore();
  gr=f.createLinearGradient(0,0,0,196); gr.addColorStop(0,'rgba(28,67,201,1)'); gr.addColorStop(.72,'rgba(29,69,205,1)'); gr.addColorStop(1,'rgba(29,69,205,0)'); f.fillStyle=gr; f.fillRect(0,0,W,196);
  f.fillStyle='#fff'; let fs1=46; do{ f.font=`${fs1}px ArchivoT`; fs1--; }while(f.measureText(e.n).width>664); f.fillText(e.n,28,88);
  // legendas do rodapé
  const leg={}; for(const k in t){ let s=33; do{ f.font=`${s}px ArchivoC`; leg[k]={l:linhas(f,k==='i'&&!r.i?t[k].replace(e.n+'. ',''):t[k],664),s}; s--; }while(leg[k].l.length>3); }
  // posições das legendas apontadas
  const jV=articula(e,mistura(V,V,0)), mz=C.createCanvas(180,225), m=mz.getContext('2d'); m.scale(.25,.25); m.save(); m.translate(X(0),Y(0)); m.scale(z,z); [...(e.prop==='parede'||e.prop==='paredeCostas'?[]:MOVEIS[e.prop]||[]),...corpo(e,mistura(V,V,0))].forEach(s=>P2(m,s.d,'#000')); m.restore();
  const px=m.getImageData(0,0,180,225).data, cheio=(x,y)=>{ x=Math.round(x/4);y=Math.round(y/4); return x<0||y<0||x>179||y>224?0:px[(y*180+x)*4+3]>60; };
  const cal=[]; f.font='27px ArchivoM';
  for(const [jn,txt] of r.L||[]){ const alvo=[X(jV[jn][0]),Y(jV[jn][1])], w=f.measureText(txt).width+32,h=48; let best=null;
    for(let ra=60;ra<=330;ra+=15) for(let an=0;an<360;an+=10){ const c=[alvo[0]+Math.cos(an*Math.PI/180)*ra*1.15,alvo[1]+Math.sin(an*Math.PI/180)*ra], q=[c[0]-w/2,c[1]-h/2]; if(q[0]<18||q[0]+w>W-18||q[1]<150||q[1]+h>CHAO-8) continue;
      let custo=ra*.22+Math.max(0,Math.sin(an*Math.PI/180))*12; for(let xx=q[0]-8;xx<=q[0]+w+8;xx+=7) for(let yy=q[1]-8;yy<=q[1]+h+8;yy+=7) if(cheio(xx,yy)) custo+=7;
      const bx=lim(alvo[0],q[0]+14,q[0]+w-14), by=alvo[1]<q[1]?q[1]:alvo[1]>q[1]+h?q[1]+h:c[1]; const ex=by===c[1]?(alvo[0]<q[0]?q[0]:q[0]+w):bx; const D=Math.hypot(ex-alvo[0],by-alvo[1]); if(D<26) custo+=60;
      for(let s=16;s<D;s+=5) if(cheio(alvo[0]+(ex-alvo[0])*s/D,alvo[1]+(by-alvo[1])*s/D)) custo+=3.2;
      for(const o of cal){ if(q[0]<o.q[0]+o.w+14&&q[0]+w+14>o.q[0]&&q[1]<o.q[1]+h+12&&q[1]+h+12>o.q[1]) custo+=900; for(let s=0;s<=1;s+=.1){ const lx=o.a[0]+(o.p[0]-o.a[0])*s,ly=o.a[1]+(o.p[1]-o.a[1])*s; if(lx>q[0]-8&&lx<q[0]+w+8&&ly>q[1]-8&&ly<q[1]+h+8) custo+=220; const mx=alvo[0]+(ex-alvo[0])*s,my=alvo[1]+(by-alvo[1])*s; if(mx>o.q[0]-8&&mx<o.q[0]+o.w+8&&my>o.q[1]-8&&my<o.q[1]+h+8) custo+=220; } }
      if(!best||custo<best.custo) best={custo,q,w,h,a:alvo,p:[ex,by],txt}; }
    if(best) cal.push(best); }
  // seta de movimento
  const seta=(p,q)=>{ if(hold&&!S) ; const a=articula(e,mistura(p,p,0)),b=articula(e,mistura(q,q,0)); let m=null; for(const k of ['S','P','W','A','A2','H']) if(a[k]&&b[k]){ const L=Math.hypot(...dif(b[k],a[k]))*(k==='S'||k==='P'?1.25:1); if(!m||L>m.L) m={L,k,a:a[k],b:b[k]}; }
    if(!m||m.L<9) return null; const cc=entreP(a.S,a.P,.5), v=uni(dif(m.b,m.a)); let nn=[-v[1],v[0]]; const md=entreP(m.a,m.b,.5); if((md[0]-cc[0])*nn[0]+(md[1]-cc[1])*nn[1]<0) nn=[-nn[0],-nn[1]]; const o=m.k==='P'||m.k==='S'||m.k==='H'?27:19, L=lim(Math.hypot(...dif(m.b,m.a)),17,46); let c=soma2(md,nn,o); if(c[1]+Math.abs(v[1])*L/2>117) c=soma2(md,nn,-o-8); const s0=[soma2(c,v,-L/2),soma2(c,v,L/2)], mx=Math.max(X(s0[0][0]),X(s0[1][0]))+26, mn=Math.min(X(s0[0][0]),X(s0[1][0]))-26, my=Math.min(Y(s0[0][1]),Y(s0[1][1]))-26, dx=mx>W-14?(W-14-mx)/z:mn<14?(14-mn)/z:0, dy=my<160?(160-my)/z:0; return s0.map(k=>[k[0]+dx,k[1]+dy]); };
  const inv=l=>[l[1],l[0]], sB=r.seta?r.seta:id==='burpee'||id==='circulos'||e.pc&&!e.pf?null:seta(pos(B[0][0]),pos(B[Math.min(B.length-1,id==='burpee'?2:1)][0])), sC=hold||id==='burpee'||id==='circulos'||e.pc&&!e.pf?null:r.seta?inv(r.seta):id==='salto'?seta(F[1],F[0]):seta(pos(K[0][0]),pos(K[1][0]));
  const c=C.createCanvas(PW,PH), x=c.getContext('2d'); x.scale(ES,ES); const VERM='#e4123c';
  const icone=(cx,cy,r0,ok)=>{ x.beginPath(); x.arc(cx,cy,r0,0,7); x.fillStyle=ok?'#fff':VERM; x.fill(); x.lineWidth=r0*.24; x.lineCap='round'; x.lineJoin='round'; x.strokeStyle=ok?'#1f49d6':'#fff'; x.beginPath(); if(ok){ x.moveTo(cx-r0*.42,cy+r0*.04); x.lineTo(cx-r0*.1,cy+r0*.36); x.lineTo(cx+r0*.46,cy-r0*.32); } else { x.moveTo(cx-r0*.34,cy-r0*.34); x.lineTo(cx+r0*.34,cy+r0*.34); x.moveTo(cx+r0*.34,cy-r0*.34); x.lineTo(cx-r0*.34,cy+r0*.34); } x.stroke(); };
  function quadro(s){
    const k=Object.keys(T).find(q=>s<T[q][1])||'r', u=s-T[k][0], L=T[k][1]-T[k][0]; let p,foco=null,rot='',lado='',sa=null,sp=0;
    const antes={a:V,b:pos(B[0][0]),c:null,x:pos(K[K.length-1][0]),r:null};
    if(k==='i'){ const cy=Math.max(ciclo,2.2); p=u<0?mistura(V,V,0):cicloP(u/Math.max(cy,L)); foco=e.m; rot='Onde trabalha'; if(r.i) rot=e.fam==='aq'?'Aquecimento':e.fam==='gx'?'Cardio':'Mobilidade'; }
    if(k==='a'){ p=mistura(cicloP(1),V,suave(u/.4)); rot='Posição inicial'; }
    if(k==='b'){ const v=u-.35; p=id==='circulos'?cicloP(Math.max(0,v)/4):e.pc&&!e.pf?cicloP(Math.max(0,v)/ciclo):pista(B,Math.max(0,v)); rot=r.f[0]; sa=sB; sp=v/Math.max(.8,dur(B)); if(e.t==='reps'&&id!=='salto') lado=r.f[1]+' s'; }
    if(k==='c'){ const v=u-.3; p=id==='circulos'?cicloP(-Math.max(0,v)/4):e.pc&&!e.pf?cicloP(Math.max(0,v)/ciclo):pista(K,Math.max(0,v)); rot=r.f[2]; sa=sC; sp=v/Math.max(.8,dur(K)); if(e.t==='reps'&&id!=='salto') lado=r.f[3]+' s'; }
    let er=0,ok=0;
    if(k==='x'){ const kc=r.E.k??r.E.i, certo=mistura(F[kc],F[kc],0), errado=mistura(Er,Er,0), ini=hold?F[1]:F[0], v=d('x')*.78+.35; if(r.dica) p=respira(certo,u); else if(u<.55) p=mistura(ini,errado,suave(u/.5)); else if(u<v) p=mistura(errado,errado,0); else p=mistura(errado,certo,suave((u-v)/.5)); er=r.dica?0:u<v?lim((u-.45)/.25,0,1):0; ok=r.dica?0:lim((u-v-.4)/.25,0,1); rot=r.dica?'Dica':'Erro comum'; }
    if(k==='r'){ const v=s-t0r; if(hold){ p=respira(mistura(pos(K[K.length-1][0]),pos(K[K.length-1][0]),0),u); if(u<.5) p=mistura(F[r.E.k??r.E.i],p,suave(u/.5)); rot='No treino'; } else { p=v<0?mistura(F[r.E.k??r.E.i],id==='marcha'||id==='escalador'||id==='gato'?F[0]:V,suave(u/.6)):cicloP(Math.min(voltas,v/ciclo)); if(v<0&&!r.V&&id!=='marcha') p=mistura(F[r.E.k??r.E.i],F[0],suave(u/.6)); rot='Ritmo do treino'; if(v>=0&&ciclo>=1.5&&voltas>1) lado=Math.min(voltas,Math.floor(v/ciclo)+1)+' de '+voltas; } }
    if(hold&&k==='c') p=respira(p,u);
    x.drawImage(fundo,0,0,W,H);
    // sombra e corpo
    const j=articula(e,p); let a0=1e9,a1=-1e9,mn=-1e9; for(const q of ['S','P','A','A2','K','K2','W','H']) if(j[q]){ if(j[q][1]>78){ a0=Math.min(a0,j[q][0]); a1=Math.max(a1,j[q][0]); } mn=Math.max(mn,j[q][1]); }
    if(a0<a1+1){ const al=lim(1-(121-mn)/90,.15,1); x.fillStyle=`rgba(6,16,64,${.34*al})`; x.beginPath(); x.ellipse(X((a0+a1)/2),CHAO+3,((a1-a0)/2+9)*z*(.75+.25*al),5.5,0,0,7); x.fill(); }
    x.save(); x.beginPath(); x.rect(0,130,W,CHAO+8-130); x.clip(); x.translate(X(0),Y(0)); x.scale(z,z); const ps=.35+.6*suave((Math.sin(u*4.2)+1)/2);
    for(const q of corpo(e,p,foco)){ if(q.foco){ x.globalAlpha=ps*lim(u/.4,0,1); P2(x,q.d,q.f); x.globalAlpha=1; } else P2(x,q.d,q.f); }
    if(e.prop==='barra'){ MOVEIS.barra.slice(1).forEach(q=>P2(x,q.d,q.f)); [j.W].forEach(w=>{ P2(x,G.circ(w,3.3),'#a66c44'); P2(x,G.circ([w[0]-.5,w[1]-.6],2.6),'#c98d61'); }); }
    x.restore();
    if(sa&&sp>0&&sp<1.5){ const al=lim(sp*6,0,1)*lim((1.5-sp)*4,0,1), A=[X(sa[0][0]),Y(sa[0][1])],Bq=[X(sa[1][0]),Y(sa[1][1])], v=uni(dif(Bq,A)), q=suave(lim(sp,0,1)), P=entreP(A,Bq,.35+.65*q); x.globalAlpha=al; x.strokeStyle='#fff'; x.fillStyle='#fff'; x.lineWidth=11; x.lineCap='round'; x.beginPath(); x.moveTo(...A); x.lineTo(...P); x.stroke(); x.beginPath(); const h=soma2(P,v,24),n=[-v[1],v[0]]; x.moveTo(...h); x.lineTo(...soma2(P,n,20)); x.lineTo(...soma2(P,n,-20)); x.closePath(); x.lineJoin='round'; x.lineWidth=6; x.stroke(); x.fill(); x.globalAlpha=1; }
    if(k==='a') cal.forEach((q,i)=>{ const al=lim((u-.45-i*Math.max(.9,(d('a')-1.2)/cal.length))/.25,0,1)*lim((L-u)/.2,0,1); if(!al) return; x.globalAlpha=al; x.strokeStyle='#fff'; x.lineWidth=4; x.beginPath(); x.moveTo(...q.a); x.lineTo(...q.p); x.stroke(); x.beginPath(); x.arc(...q.a,11,0,7); x.fillStyle='#fff'; x.fill(); x.beginPath(); x.arc(...q.a,6,0,7); x.fillStyle='#ff5a36'; x.fill(); x.fillStyle='#fff'; rr(x,q.q[0],q.q[1],q.w,q.h,14); x.fill(); x.fillStyle='#0c1c5c'; x.font='27px ArchivoM'; x.fillText(q.txt,q.q[0]+16,q.q[1]+33); x.globalAlpha=1; });
    if(er||ok){ const pt=j[r.E.j], q=[X(pt[0]),Y(pt[1])], al=er||ok, R0=46+(1-al)*26; x.globalAlpha=al; x.lineWidth=7; x.strokeStyle=er?VERM:'#fff'; x.beginPath(); x.arc(...q,R0+4,0,7); x.stroke(); if(er){ x.lineWidth=2.5; x.strokeStyle='#fff'; x.beginPath(); x.arc(...q,R0+9,0,7); x.stroke(); } const s1=q[0]>W-120?-1:1; x.beginPath(); x.arc(q[0]+s1*38,q[1]-38,25,0,7); x.fillStyle=er?'#fff':'#1f49d6'; x.fill(); icone(q[0]+s1*38,q[1]-38,21,!er); x.globalAlpha=1; }
    // cabeçalho
    const G5=[['i'],['a'],['b','c'],['x'],['r']]; G5.forEach((g1,i)=>{ const w=(664-4*8)/5, a=28+i*(w+8), t1=T[g1[0]][0],t2=T[g1[g1.length-1]][1], q=lim((s-t1)/(t2-t1),0,1); x.fillStyle='rgba(255,255,255,.28)'; rr(x,a,24,w,7,3.5); x.fill(); if(q>0){ x.fillStyle='#fff'; rr(x,a,24,Math.max(7,w*q),7,3.5); x.fill(); } });
    x.font='30px ArchivoM'; const err=rot==='Erro comum'; if(err){ const w=x.measureText(ok?'Certo':'Erro comum').width+66; x.fillStyle=ok?'#fff':VERM; rr(x,28,102,w,44,22); x.fill(); icone(52,124,15,!!ok); if(!ok){ x.lineWidth=2.5; x.strokeStyle='#fff'; x.beginPath(); x.arc(52,124,15,0,7); x.stroke(); } x.fillStyle=ok?'#1f49d6':'#fff'; x.fillText(ok?'Certo':'Erro comum',76,134.5); }
    else { x.fillStyle='#d6e0ff'; x.fillText(rot,28,134); if(lado){ x.fillStyle='#fff'; x.font='30px ArchivoT'; x.fillText(lado,W-28-x.measureText(lado).width,134); } }
    // rodapé
    const l=leg[k]; if(s>=T.i[0]){ x.font=`${l.s}px ArchivoC`; x.fillStyle='#fff'; const lh=l.s*1.3, y=806-(l.l.length-1)*lh/2+l.s*.35; l.l.forEach((q,i)=>x.fillText(q,28,y+i*lh)); }
  }
  function cicloP(t){ if(e.pc) return e.pc(t); if(n===2) return mistura(F[0],F[1],(1-Math.cos(t*2*Math.PI))/2); const m=((t%1)+1)%1*n,i=Math.floor(m)%n; return mistura(F[i],F[(i+1)%n],id==='circulos'?m%1:suave(m%1)); }
  function respira(p,t){ const o={...p}, y=Math.sin(t*2)*.55; o.S=[p.S[0],p.S[1]+y]; if(p.H) o.H=[p.H[0],p.H[1]+y]; return o; }
  return {nq,total,som,quadro,c,T,cal};
}
async function grava(id){ const m=monta(id), tmp=`/tmp/${id}.mp4`, wv=`/tmp/${id}.wav`, n=m.som.length, b=Buffer.alloc(44+n*2); b.write('RIFF',0); b.writeUInt32LE(36+n*2,4); b.write('WAVEfmt ',8); b.writeUInt32LE(16,16); b.writeUInt16LE(1,20); b.writeUInt16LE(1,22); b.writeUInt32LE(SR,24); b.writeUInt32LE(SR*2,28); b.writeUInt16LE(2,32); b.writeUInt16LE(16,34); b.write('data',36); b.writeUInt32LE(n*2,40); for(let i=0;i<n;i++) b.writeInt16LE(Math.round(lim(m.som[i],-1,1)*32000),44+i*2); fs.writeFileSync(wv,b);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s',`${PW}x${PH}`,'-r',FPS,'-i','-','-i',wv,'-map','0:v','-map','1:a','-c:v','libx264','-preset',process.env.PRESET||'veryfast','-tune','animation','-crf',process.env.CRF||'28','-pix_fmt','yuv420p','-profile:v','high','-g','120','-c:a','aac','-ar','44100','-b:a','72k','-ac','1','-t',String(m.nq/FPS),'-movflags','+faststart',tmp],{stdio:['pipe','inherit','inherit']});
  const fim=new Promise((a,z)=>ff.on('close',q=>q?z(Error('ffmpeg '+q)):a())); for(let i=0;i<m.nq;i++){ m.quadro(i/FPS); if(!ff.stdin.write(Buffer.from(m.c.data()))) await new Promise(q=>ff.stdin.once('drain',q)); } ff.stdin.end(); await fim;
  fs.mkdirSync(SAI,{recursive:true}); fs.copyFileSync(tmp,`${SAI}/${id}.mp4`); fs.unlinkSync(tmp); fs.unlinkSync(wv); return m.total; }
module.exports={monta,grava,W,H,C,fs};
if(require.main===module) (async()=>{ const ids=(process.argv[2]||Object.keys(EX).join()).split(','); for(const id of ids){ const t0=Date.now(), s=await grava(id); console.log(id,s.toFixed(1)+' s',Math.round(fs.statSync(`${SAI}/${id}.mp4`).size/1024)+' KB','em',((Date.now()-t0)/1000).toFixed(1)+' s'); } })();
