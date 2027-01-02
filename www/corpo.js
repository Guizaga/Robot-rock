/* ===== Boneco: transforma uma pose em formas {d, f} =====
 O app desenha as formas em SVG e os vídeos foram feitos com o mesmo código. */
const COR = {pele:'#c98d61',peleS:'#a66c44',longe:'#94603c',longeS:'#7a4c2e',camisa:'#ffffff',camisaS:'#cfd9f7',calca:'#0f1b52',calcaS:'#09123a',calcaL:'#0b1545',tenis:'#ffffff',tenisS:'#b9c6f2',tenisL:'#aab8ea',cabelo:'#24150f',olho:'#24150f',movel:'#e4ebff',movelS:'#0b1f6b',foco:'#ff5a36'};
const _n = x => Math.round(x*10)/10, _p = p => _n(p[0])+' '+_n(p[1]);
const soma2 = (a,b,k=1) => [a[0]+b[0]*k,a[1]+b[1]*k], dif = (a,b) => [a[0]-b[0],a[1]-b[1]];
const uni = v => { const l=Math.hypot(v[0],v[1])||1; return [v[0]/l,v[1]/l]; };
const entreP = (a,b,t) => a.map((x,i)=>x+(b[i]-x)*t);
const circ = (c,r) => `M${_n(c[0]-r)} ${_n(c[1])}a${_n(r)} ${_n(r)} 0 1 1 ${_n(2*r)} 0a${_n(r)} ${_n(r)} 0 1 1 ${_n(-2*r)} 0Z`;
/* cápsula que afina de r1 para r2 */
function cap(a,r1,b,r2){
  const d=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(d<=Math.abs(r1-r2)+.05) return r1>r2?circ(a,r1):circ(b,r2);
  const t=Math.atan2(b[1]-a[1],b[0]-a[0]), al=Math.acos((r1-r2)/d), q=(c,r,g)=>_p([c[0]+r*Math.cos(g),c[1]+r*Math.sin(g)]);
  return `M${q(a,r1,t+al)}A${_n(r1)} ${_n(r1)} 0 ${al<Math.PI/2?1:0} 1 ${q(a,r1,t-al)}L${q(b,r2,t-al)}A${_n(r2)} ${_n(r2)} 0 ${al>Math.PI/2?1:0} 1 ${q(b,r2,t+al)}Z`;
}
/* membro contínuo: passada de sombra e passada de cor, deslocada para a luz */
function membro(pts,cor,sombra,luz=1){
  const s=[],m=[]; for(let i=0;i<pts.length-1;i++){ const [a,ra]=pts[i],[b,rb]=pts[i+1]; s.push(cap(a,ra,b,rb)); m.push(cap(soma2(a,[-.7*luz,-.8*luz]),Math.max(.6,ra-.95*luz),soma2(b,[-.7*luz,-.8*luz]),Math.max(.6,rb-.95*luz))); }
  return [{d:s.join(''),f:sombra},{d:m.join(''),f:cor}];
}
/* cinemática inversa: cotovelo ou joelho entre a e b */
function junta(a,b,l1,l2,s){ const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.max(1,Math.hypot(dx,dy)); if(d>=l1+l2-.2) return [a[0]+dx*l1/(l1+l2),a[1]+dy*l1/(l1+l2)];
  const c=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-c*c))*s; return [a[0]+dx*c/d-dy*h/d,a[1]+dy*c/d+dx*h/d]; }

const cabeca = q => q.H||soma2(q.S,uni(dif(q.S,q.P)),15.5);
function mistura(a,b,u){ if(a._f&&a._f===b._f) return a._f(a._u+(b._u-a._u)*u);      // pose calculada: segue o arco do movimento
  const r={}; if(a._u!==undefined||b._u!==undefined) r._u=(a._u??b._u)+((b._u??a._u)-(a._u??b._u))*u; if(a.H||b.H) r.H=entreP(cabeca(a),cabeca(b),u); for(const k of ['S','P','W','A','W2','A2']) if(a[k]||b[k]) r[k]=entreP(a[k]||b[k],b[k]||a[k],u);
  r.f=entreP(a.f||[10,1],b.f||a.f||[10,1],u); r.f2=a.f2||b.f2?entreP(a.f2||[10,1],b.f2||a.f2||[10,1],u):r.f; r.c=(a.c||0)+((b.c||0)-(a.c||0))*u; for(const k of ['E','E2','K','K2']) if(a[k]&&b[k]) r[k]=entreP(a[k],b[k],u); return r; }
const suave = x => (1-Math.cos(Math.PI*Math.min(1,Math.max(0,x))))/2;
/* t de 0 a 1 percorre um ciclo completo */
function poseEm(id,t){ if(EX[id].pc) return EX[id].pc(t); const F=EX[id].F,n=F.length; if(n===2) return mistura(F[0],F[1],(1-Math.cos(t*2*Math.PI))/2);
  const x=((t%1)+1)%1*n,i=Math.floor(x)%n; return mistura(F[i],F[(i+1)%n],id==='circulos'?x%1:suave(x%1)); }

/* completa a pose com cotovelos, joelhos, cabeça e eixos */
function articula(e,p){
  const j={...p}, fv=e.fv, u=uni(dif(p.S,p.P)), n=[-u[1],u[0]], fr=fv?1:(e.fr||1);
  j.u=u; j.n=[n[0]*fr,n[1]*fr];                                   // u: quadril→ombro; n: frente do corpo
  const s=e.e||1,k=e.k||-1;
  if(fv){ j.S1=soma2(p.S,n,-8); j.S2=soma2(p.S,n,8); j.P1=soma2(p.P,n,-4.4); j.P2=soma2(p.P,n,4.4);
    const W2=p.W2||p.W,A2=p.A2||p.A; j.W2=W2; j.A2=A2; j.E=junta(j.S1,p.W,20,20,s); j.E2=junta(j.S2,W2,20,20,-s*(e.e2||1)); j.K=junta(j.P1,p.A,30,30,-k); j.K2=junta(j.P2,A2,30,30,k); }
  else { j.S1=p.S; j.P1=p.P; j.E=junta(p.S,p.W,20,20,s); j.K=e.rt?entreP(p.P,p.A,.5):junta(p.P,p.A,30,30,k);
    if(p.W2) j.E2=junta(p.S,p.W2,20,20,s); if(p.A2) j.K2=e.rt2?entreP(p.P,p.A2,.5):junta(p.P,p.A2,30,30,k); }
  for(const k of ['E','E2','K','K2']) if(p[k]) j[k]=p[k];           // cotovelo ou joelho já dado pela pose
  j.H=p.H||soma2(p.S,u,15.5); j.M=soma2(entreP(p.S,p.P,.5),n,(p.c||0)*1.05); j.T=soma2(j.M,j.n,4);
  return j;
}
/* articulação quase estendida: desenha o membro inteiro de uma vez, sem emenda */
const aberto=(a,m,b)=>{ const u=uni(dif(a,m)),v=uni(dif(b,m)); return u[0]*v[0]+u[1]*v[1]<-.25; };
function mao(e,w,el,j){ if(e.mao===0) return [{d:circ(w,3.3),f:COR.peleS},{d:circ(soma2(w,[-.5,-.6]),2.6),f:COR.pele}];
  let d=e.mao||uni(dif(w,el)); if(!e.mao&&w[1]>117) d=[Math.sign(j.u[0])||1,0]; return membro([[w,2.7],[soma2(w,d,4.6),1.9]],COR.pele,COR.peleS,.7); }
function pernaF(P,K,A,f,longe){ const d=uni(f), cp=longe?[COR.longe,COR.longeS]:[COR.pele,COR.peleS];
  const lado=uni([-(A[1]-K[1]),A[0]-K[0]]), cu=uni(dif(K,entreP(P,A,.5))), t=lado[0]*cu[0]+lado[1]*cu[1]>0?-1:1;       // panturrilha fica do lado oposto ao joelho
  const pt=[soma2(entreP(K,A,.34),lado,t*1.1),4.5];
  return [...(aberto(P,K,A)?membro([[P,6.6],[K,4.7],pt,[A,2.9]],...cp):[...membro([[P,6.6],[K,4.7]],...cp),...membro([[K,4.7],pt,[A,2.9]],...cp)]),
    ...membro([[soma2(A,d,-2.2),3.5],[soma2(A,d,8),2.5]],longe?COR.tenisL:COR.tenis,longe?'#8c9cd8':COR.tenisS)]; }
const calcaF=(P,K,longe)=>membro([[P,7.6],[entreP(P,K,.52),6.5]],longe?COR.calcaL:COR.calca,COR.calcaS);
function bracoF(S,E,W,longe){ const c=longe?[COR.longe,COR.longeS]:[COR.pele,COR.peleS], a=[[S,4.7],[entreP(S,E,.45),4.1],[E,3.35]], b=[[entreP(E,W,.3),3.4],[W,2.4]]; return aberto(S,E,W)?membro([...a,...b],...c):[...membro(a,...c),...membro([[E,3.35],...b],...c)]; }
function cabecaF(j,fv){ const {H,u,n}=j, bx=soma2(j.S,u,3), r=[];
  r.push(...membro([[bx,3.9],[soma2(H,u,-4),3.5]],COR.peleS,COR.longe,.5));
  if(fv){ r.push({d:circ(soma2(H,u,1.6),8.7),f:COR.cabelo},{d:circ(soma2(H,u,-.9),7.6),f:COR.pele});
    r.push({d:circ(soma2(soma2(H,n,-2.7),u,.2),.95),f:COR.olho},{d:circ(soma2(soma2(H,n,2.7),u,.2),.95),f:COR.olho}); }
  else { r.push({d:circ(soma2(soma2(H,u,1.3),n,-1.5),8.6),f:COR.cabelo},{d:circ(soma2(soma2(H,u,-1),n,1.1),7.4),f:COR.pele});
    r.push({d:cap(soma2(soma2(H,u,-.6),n,8),1.3,soma2(soma2(H,u,.8),n,7.2),.9),f:COR.pele},{d:circ(soma2(soma2(H,u,.7),n,5.2),1),f:COR.olho},{d:circ(soma2(soma2(H,u,-1),n,-1.6),1.9),f:COR.peleS}); }
  return r; }
/* devolve as formas do corpo, do fundo para a frente */
function corpo(e,p,foco){
  const j=articula(e,p), r=[], c=p.c||0, q=e.q?e.q(j,p):{};          // q: aparelho, atrás (t), no meio (m) e na frente (f) do corpo
  r.push(...q.t||[]);
  if(e.fv){
    r.push(...pernaF(j.P1,j.K,j.A,e.fv===2?[Math.sign(j.u[0])*-3,8]:[-4.5,3]),...pernaF(j.P2,j.K2,j.A2,e.fv===2?[Math.sign(j.u[0])*-3,8]:[4.5,3]));
    r.push(...calcaF(j.P1,j.K),...calcaF(j.P2,j.K2));
    const w1=soma2(soma2(j.P,j.u,13),j.n,-3.8), w2=soma2(soma2(j.P,j.u,13),j.n,3.8), a=soma2(j.S1,j.u,-1), b=soma2(j.S2,j.u,-1);
    const tr=(o,k)=>[cap(soma2(a,o),4.6-k,soma2(b,o),4.6-k),cap(soma2(a,o),4.6-k,soma2(w1,o),4.8-k),cap(soma2(b,o),4.6-k,soma2(w2,o),4.8-k),cap(soma2(w1,o),4.8-k,soma2(j.P1,o),6-k),cap(soma2(w2,o),4.8-k,soma2(j.P2,o),6-k),`M${_p(soma2(a,o))}L${_p(soma2(b,o))}L${_p(soma2(w2,o))}L${_p(soma2(w1,o))}Z`,`M${_p(soma2(w1,o))}L${_p(soma2(w2,o))}L${_p(soma2(j.P2,o))}L${_p(soma2(j.P1,o))}Z`].join('');
    r.push({d:tr([0,0],0),f:COR.camisaS},{d:tr([-.7,-.8],.9),f:COR.camisa},...membro([[j.P1,6.8],[j.P2,6.8]],COR.calca,COR.calcaS));
    r.push(...cabecaF(j,1)); if(foco) r.push(...destaque(e,j,foco));
    r.push(...bracoF(j.S1,j.E,j.W),...mao(e,j.W,j.E,j),...bracoF(j.S2,j.E2,j.W2),...mao(e,j.W2,j.E2,j),...q.f||[]); return r;
  }
  if(p.W2) r.push(...bracoF(j.S,j.E2,j.W2,1),...mao(e,j.W2,j.E2,j).map(x=>({...x,f:x.f===COR.pele?COR.longe:COR.longeS})));
  if(p.A2) r.push(...pernaF(j.P,j.K2,j.A2,p.f2,1),...calcaF(j.P,j.K2,1));
  const peito=soma2(entreP(j.S,j.P,.2),j.n,1.4), cint=c?entreP(j.M,j.P,.35):soma2(entreP(j.S,j.P,.66),j.n,.2);
  r.push(...membro([[soma2(j.S,j.u,-1),6.4],[c?entreP(peito,j.M,.35):peito,8.2],[c?j.M:entreP(j.S,j.P,.45),7.6],[cint,6.9],[j.P,7.5]],COR.camisa,COR.camisaS));
  r.push(...pernaF(j.P,j.K,j.A,p.f),...calcaF(j.P,j.K));
  r.push(...cabecaF(j)); if(foco) r.push(...destaque(e,j,foco,p));
  if(e.prop==='mochila') r.push(...mochilaF(j.W));
  r.push(...q.m||[]);
  r.push(...bracoF(j.S,j.E,j.W),...mao(e,j.W,j.E,j)); if(foco) r.push(...destaque(e,j,foco.filter(m=>/ceps_|triceps|biceps|ombros/.test(m)),p,1));
  r.push(...q.f||[]); return r;
}
/* áreas trabalhadas, por cima do corpo */
function destaque(e,j,nomes,p,soBraco){ const r=[],f=COR.foco, u=j.u,n=j.n,S=j.S,P=j.P, L=Math.hypot(S[0]-P[0],S[1]-P[1]), em=(a,b)=>soma2(soma2(S,u,-L*a),n,b);
  const lado=(a,b,m,k)=>{ const v=uni(dif(m,entreP(a,b,.5))); return soma2([0,0],v,k); };
  for(const m of nomes){ let d='';
    if(/triceps|biceps/.test(m)){ if(!soBraco&&!e.fv) continue; const v=lado(j.S1,j.W,j.E,m==='triceps'?1.7:-1.7); d=cap(soma2(entreP(j.S1,j.E,.25),v),2.4,soma2(entreP(j.S1,j.E,.82),v),1.7); if(e.fv){ const w=lado(j.S2,j.W2,j.E2,m==='triceps'?1.7:-1.7); d+=cap(soma2(entreP(j.S2,j.E2,.25),w),2.4,soma2(entreP(j.S2,j.E2,.82),w),1.7);} }
    else if(m==='ombros'){ if(!soBraco&&!e.fv) continue; d=circ(j.S1,4.4)+(e.fv?circ(j.S2,4.4):''); }
    else if(soBraco) continue;
    else if(m==='peito') d=e.fv?circ(em(.2,-4),3.6)+circ(em(.2,4),3.6):cap(em(.1,5),2.6,em(.34,6.2),3);
    else if(m==='costas') d=cap(em(.08,-3.6),2.6,em(.5,-5),2.9);
    else if(m==='lombar') d=cap(em(.62,-4.6),2.3,em(.86,-5),2.4);
    else if(m==='abdomen') d=e.fv?cap(em(.42,0),4,em(.78,0),3.6):p&&p.c?cap(soma2(j.M,n,4),2.8,soma2(entreP(j.M,P,.6),n,4.4),2.6):cap(em(.4,5),2.7,em(.86,4.6),2.6);
    else if(m==='gluteos') d=e.fv?circ(soma2(j.P1,n,-4.4),4.2)+circ(soma2(j.P2,n,4.4),4.2):circ(soma2(P,n,-4.4),4.4);
    else if(m==='quadriceps'){ const v=lado(P,j.A,j.K,2.6); d=cap(soma2(entreP(j.P1,j.K,.25),v),3.1,soma2(entreP(j.P1,j.K,.85),v),2.2); if(e.fv) d+=cap(entreP(j.P2,j.K2,.25),3.1,entreP(j.P2,j.K2,.85),2.2); }
    else if(m==='posterior'){ const v=lado(P,j.A,j.K,-2.6); d=cap(soma2(entreP(P,j.K,.3),v),2.8,soma2(entreP(P,j.K,.88),v),2); }
    else if(m==='panturrilha'){ const a=e.alvo2?j.A2:j.A,k=e.alvo2?j.K2:j.K,v=uni(dif(entreP(P,a,.5),k)); d=cap(soma2(entreP(k,a,.18),v,1.6),2.5,soma2(entreP(k,a,.6),v,1.2),1.6); }
    else if(m==='quadril') d=circ(soma2(P,n,3.6),4.4);
    else if(m==='coluna') d=cap(soma2(entreP(S,j.M,.3),n,-4.6),2.2,soma2(j.M,n,-5),2.3)+cap(soma2(j.M,n,-5),2.3,soma2(entreP(P,j.M,.3),n,-4.8),2.2);
    else if(m==='folego') d=e.fv?circ(em(.22,2.4),3.8):circ(em(.22,2.8),3.6);
    if(d) r.push({d,f,foco:1}); }
  return r; }
const mochilaF=w=>[{d:`M${_n(w[0]-9)} ${_n(w[1]+4)}q0 -5 5 -5h8q5 0 5 5v14q0 5 -5 5h-8q-5 0 -5 -5Z`,f:COR.calcaS},{d:`M${_n(w[0]-8.2)} ${_n(w[1]+4)}q0 -4 4.4 -4h7q4.4 0 4.4 4v12.6q0 4 -4.4 4h-7q-4.4 0 -4.4 -4Z`,f:COR.movel},{d:`M${_n(w[0]-5.2)} ${_n(w[1]+10.5)}h9.6v6.4h-9.6Z`,f:'#8fa6ee'}];
/* móveis e apoios */
const _r=(x,y,w,h,r)=>`M${x+r} ${y}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w-2*r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h-2*r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const bancoF=(x,y,w)=>[{d:_r(x+4,y+4,4.5,125-y-4,1)+_r(x+w-8.5,y+4,4.5,125-y-4,1),f:COR.movelS},{d:_r(x,y,w,7,3),f:'#b9c8f7'},{d:_r(x,y,w,4.6,2.3),f:COR.movel}];
const MOVEIS = {
  parede:[{d:'M154.5 -200H420V125H154.5Z',f:'#3b63e6'},{d:'M154.5 -200H157V125H154.5Z',f:COR.movel}],
  paredeCostas:[{d:'M-220 -200H90.5V125H-220Z',f:'#3b63e6'},{d:'M88 -200H90.5V125H88Z',f:COR.movel}],
  banco:bancoF(144,88,46), bancoPe:bancoF(18,95.5,44), bancoTri:bancoF(24,88,48),
  cadeira:[{d:_r(43,52,4.5,73,1.5)+_r(73,98,4.5,27,1.5),f:COR.movelS},{d:_r(42,52,6.5,30,3),f:'#b9c8f7'},{d:_r(42,94,38,7,3),f:'#b9c8f7'},{d:_r(42,94,38,4.6,2.3),f:COR.movel}],
  barra:[{d:'M56 -200h4V-6h-4ZM140 -200h4V-6h-4Z',f:COR.movelS},{d:_r(50,-9.4,100,5,2.5),f:'#9fb2ee'},{d:_r(50,-9.4,100,3,1.5),f:COR.movel}],
  paralelas:[{d:_r(78,52,4.5,73,1)+_r(118,52,4.5,73,1),f:COR.movelS},{d:_r(72,47.4,56,5.4,2.6),f:'#9fb2ee'},{d:_r(72,47.4,56,3.2,1.6),f:COR.movel}]
};
const paraSvg = l => l.map(x=>`<path d="${x.d}" fill="${x.f}"${x.foco?' class="foco"':''}/>`).join('');
