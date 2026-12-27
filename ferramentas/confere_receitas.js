// Confere se as receitas continuam nutritivas e simples, e se tudo o que elas citam existe. Usado por publica.py.
const fs=require('fs'),vm=require('vm'),W=__dirname+'/../www/', ctx={document:{querySelector:()=>null}}; vm.createContext(ctx);
const nomes=['AL','REF','RC','BASES','TP','TETO','soma'];
vm.runInContext(['dados.js','receitas.js','logica.js'].map(f=>fs.readFileSync(W+f,'utf8')).join('\n')+`\n;globalThis.x={${nomes}}`,ctx);
const {AL,REF,RC,BASES,TP,TETO,soma}=ctx.x, ruim=[], falha=(r,t)=>ruim.push(`${r.id} ${r.n}: ${t}`);
const VEG=['brocolis','tomate','folhas','cenoura','couve','abobora'], FRUTA=['banana','maca','mamao','abacate','laranja'], GRAO=['feijao','preto','lentilha','grao','aveia','pao','castanha','pasta','linhaca'];
const PALAVRA={leite:/\bleite|queijo|iogurte|ricota|muçarela|requeijão/i,gluten:/\bpão|macarrão|\baveia|trigo|molho de soja/i,ovo:/\bovos?\b/i,peixe:/peixe|atum|tilápia|sardinha|merluza|pescada/i,nozes:/amendoim|castanha|nozes/i,soja:/\bsoja|tofu/i,carne:/\bcarne\b|frango|patinho|coxão|sobrecoxa/i};
const ids=new Set();
for(const r of REF){ const c=RC[r.id]; if(ids.has(r.id)) falha(r,'id repetido'); ids.add(r.id); if(!c){ falha(r,'sem preparo em receitas.js'); continue; }
  const [,prot,,,fibra]=soma(r.i), g=l=>l.reduce((t,a)=>t+(r.i[a]||0),0), veg=g(VEG), fru=g(FRUTA);
  if(r.s==='r'){ if(prot<20) falha(r,'pouca proteína'); if(fibra<5.5) falha(r,'pouca fibra'); if(veg<80) falha(r,'poucas verduras'); if((r.i.azeite||0)>14) falha(r,'azeite demais'); }
  if(r.s==='c'){ if(prot<15) falha(r,'pouca proteína'); if(fibra<4) falha(r,'pouca fibra'); if(veg+fru<60) falha(r,'sem fruta nem verdura'); }
  if(r.s==='l'){ if(fibra<2&&prot<9) falha(r,'pouca fibra e pouca proteína'); if(!(veg+fru+g(GRAO))) falha(r,'sem fruta, verdura, grão ou castanha'); }
  if(r.t>30) falha(r,'mais de 30 minutos'); if(Object.keys(r.i).length>7) falha(r,'mais de 7 ingredientes'); if(c.p.length>5) falha(r,'mais de 5 passos');
  const cita=new Set(c.p.flatMap(p=>[...p[1].matchAll(/\{~?(\w+)/g)].map(m=>m[1]))); for(const a in r.i){ if(!AL[a]) falha(r,'ingrediente desconhecido: '+a); if(!TETO[a]) falha(r,'sem teto por refeição em logica.js: '+a); if(!cita.has(a)) falha(r,'o preparo não usa '+a); } for(const a of cita) if(!(a in r.i)) falha(r,'o preparo cita '+a+', que não está na receita');
  for(const b of c.b||[]) if(!BASES[b]) falha(r,'base desconhecida: '+b); for(const t in c.tp) if(!TP[t]) falha(r,'tempero desconhecido: '+t);
  const tem=new Set(Object.keys(r.i).flatMap(a=>(AL[a]||{}).f||[])), ve=(t,marca,onde)=>{ for(const k in PALAVRA) if(PALAVRA[k].test(t)&&!tem.has(k)&&!marca.includes(k)) falha(r,`${onde} cita ${k} sem avisar: "${t}"`); };
  for(const [t,m=[]] of c.tr||[]) ve(t.replace(/^Sem [^:]+:/,'').replace(/bebida de soja/i,m.length?'':'$&'),m,'troca'); [c.dc,c.gd,c.pq,...c.p.map(p=>p[1].replace(/\{[^}]+\}/g,''))].forEach(t=>ve(t,[],'texto')); }
if(ruim.length){ console.error('Receitas com problema:\n  '+ruim.join('\n  ')); process.exit(1); }
console.log('receitas conferidas:',REF.length);
