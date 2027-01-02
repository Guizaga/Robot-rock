/* gera a lista de falas para a narração */
const {G,fs,TRAB}=require('./base'), R=require('./roteiro');
const NM={peito:'peito',triceps:'tríceps',ombros:'ombros',costas:'costas',biceps:'bíceps',abdomen:'abdômen',lombar:'lombar',gluteos:'glúteos',quadriceps:'coxas',posterior:'parte de trás das coxas',panturrilha:'panturrilhas',folego:'fôlego',quadril:'quadril',coluna:'coluna'};
/* artigo quando o exercício trabalha um músculo só */
const ART={peito:'o',triceps:'o',ombros:'os',costas:'as',biceps:'o',abdomen:'o',lombar:'a',gluteos:'os',quadriceps:'as',posterior:'a',panturrilha:'as',folego:'o',quadril:'o',coluna:'a'};
const junta=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' e '+l[l.length-1];
const out={}; for(const id of Object.keys(G.EX)){ if(!R[id]) throw 'falta '+id; const r=R[id]; out[id]={i:r.i||`${G.EX[id].n}. Trabalha ${G.EX[id].m.length>1?junta(G.EX[id].m.map(m=>NM[m])):ART[G.EX[id].m[0]]+' '+NM[G.EX[id].m[0]]}.`,a:r.a,b:r.b,c:r.c,x:r.x,r:r.r}; }
fs.writeFileSync(TRAB+'/falas.json',JSON.stringify(out,null,1)); console.log(Object.keys(out).length,'exercícios',Object.values(out).flatMap(Object.values).join('').length,'caracteres'); module.exports={NM,junta};
