/* folha de conferência: node folhag.js SAIDA.png id1,id2 [quadros] [escala] */
const {C,G,fs}=require('./base'), {EX,corpo,poseEm,mistura,articula}=G;
const ids=process.argv[3]?process.argv[3].split(','):Object.keys(EX).filter(id=>EX[id].g), N=+(process.argv[4]||4), z=+(process.argv[5]||1.7), foco=process.argv[6]!=='0';
const W=Math.round(176*z),H=Math.round(178*z), c=C.createCanvas(W*N,H*ids.length), x=c.getContext('2d');
ids.forEach((id,r)=>{ const e=EX[id]; for(let i=0;i<N;i++){ const p=e.pc&&!e.pf?e.pc(i/N):mistura(e.F[0],e.F[1],N>1?i/(N-1):.5); x.save(); x.translate(W*i,H*r); x.beginPath(); x.rect(1,1,W-2,H-2); x.clip(); x.fillStyle='#1f49d6'; x.fillRect(0,0,W,H);
  const cx=e.cx?(e.cx[0]+e.cx[1])/2:100; x.scale(z,z); x.translate(88-cx,45); x.fillStyle='#1537ab'; x.fillRect(-300,125,900,60); x.fillStyle='#3556cf'; x.fillRect(cx-70,124.6,140,2.6);
  for(const s of corpo(e,p,foco&&i===N-1?e.m:0)){ x.fillStyle=s.f; x.globalAlpha=s.foco?.75:1; x.fill(new C.Path2D(s.d)); x.globalAlpha=1; } x.restore(); }
  x.fillStyle='#fff'; x.font='15px sans-serif'; x.fillText(id+' · '+e.n,6,H*r+17); });
fs.writeFileSync(process.argv[2],c.toBuffer('image/png')); console.log(ids.length,'exercícios',c.width,c.height);
