/* ===== Levar os dados de um lugar para outro ===== */
const emTexto=o=>'QS1:'+btoa(unescape(encodeURIComponent(JSON.stringify(o)))), empacota=()=>emTexto(D);
const limpo=(v,n=0)=>typeof v==='number'?(isFinite(v)?v:0):typeof v==='boolean'?v:typeof v==='string'?v.replace(/'/g,'’').replace(/[<>"&`]/g,'').slice(0,160):n>5||!v?null:Array.isArray(v)?v.slice(0,80).map(x=>limpo(x,n+1)):Object.fromEntries(Object.entries(v).slice(0,300).filter(([k])=>/^[\w-]{1,24}$/.test(k)).map(([k,x])=>[k,limpo(x,n+1)]));
function desempacota(t){ const m=String(t||'').replace(/\s/g,'').match(/QS1:([A-Za-z0-9+/=]+)/); if(!m) return null; try{ const o=JSON.parse(decodeURIComponent(escape(atob(m[1])))), r={}; for(const k in o) if(/^(perfil|quiz|d\d{4}-\d\d-\d\d|compras[0-3])$/.test(k)&&o[k]&&typeof o[k]==='object') r[k]=limpo(o[k]); const p=r.perfil; if(!p||!/^\d{4}-\d\d-\d\d$/.test(p.inicio)||!(+p.idade>=18)||!(+p.peso>0)||!Array.isArray(p.dias)) return null; [p.idade,p.altura,p.peso]=[+p.idade,+p.altura,+p.peso]; return r; }catch{ return null; } }
let TZ=null; function recebe(t){ const o=desempacota(t); if(!o) return falha('Não achei os dados. Copie de novo e tente outra vez.'); TZ=o; if(P()) return dlg(`<h2>Trocar os dados deste celular?</h2><p>O que está aqui agora será substituído pela cópia, que tem ${Object.keys(o).filter(k=>k[0]==='d').length} dias registrados.</p><button class="bt" data-a="trocaD">Trocar</button><button class="b2" data-a="fd">Cancelar</button>`); AC.trocaD(); }
/* cópias que o aplicativo guarda sozinho: uma por dia e uma antes de cada atualização */
const copias=()=>typeof window.Aparelho?.copias==='function'?leJson(()=>Aparelho.copias())||[]:[];
const listaCop=()=>{ const l=copias(); return l.length?`<details data-id="cop"><summary>Cópias automáticas</summary>${l.map(n=>`<button class="ex" data-a="trazC" data-v="${esc(n)}"><span><b>${dataTxt(n.slice(0,10))}</b><small>${/^.{10}-/.test(n)?'antes de uma atualização':'como estava ao abrir o app nesse dia'}</small></span></button>`).join('')}</details>`:''; };
Object.assign(AC,{
 leva(){ dlg(`<h2>Levar para o app Android</h2><p>Copie seus dados aqui. No aplicativo instalado, toque em <b>Trazer meus dados do Claude</b>.</p><button class="bt" data-a="levaJa">Copiar meus dados</button><p class="nota">São suas respostas, treinos, refeições e medidas. Depois disso, cada versão guarda o seu próprio histórico.</p><button class="b2" data-a="fd">Fechar</button>`); },
 levaJa(b){ copiaTxt(empacota(),b,'Dados copiados'); },
 traz(){ dlg(`<h2>Trazer meus dados</h2><ol class="pas"><li>Abra este app dentro do Claude, na aba Perfil.</li><li>Toque em <b>Levar para o app Android</b> e copie os dados.</li><li>Volte para cá e cole.</li></ol>${erroD}<button class="bt" data-a="colaD">Colar os dados</button><label class="b2 arq">Abrir uma cópia salva<input type="file" data-copia></label>${listaCop()}<button class="b2" data-a="fd">Cancelar</button>`); },
 colaD(){ recebe(APK?Aparelho.cola():''); }, trazC(b){ const o=leJson(()=>Aparelho.leCopia(b.dataset.v)); recebe(o&&o.D?emTexto(o.D):''); },
 trocaD(){ if(!TZ) return; const h=dia(hoje()); D={}; for(const k in TZ) salva(k,TZ[k]); TZ=null; if(NP) sincPassos(1); fd(); zeraQ(); V.aba='hoje'; tela(1); },
 copiaSeg(){ Aparelho.salva(`quatro-semanas-${hoje()}.txt`,empacota()); },
 ligaP(){ Aparelho.ligaPassos(); }, desligaP(){ sincPassos(); Aparelho.desligaPassos(); NP=lePassos(); tela(); }, ajustesP(){ fd(); Aparelho.ajustes(); },
 pdFecha(){ const d=PD.d,n=PD.n,o=dia(d); if(n>0) muda(d,{pke:Math.round(((o.pke||0)+PD.kc-kcalPassos(n,pesoAtual()))*10)/10,cam:[...(o.cam||[]).slice(-9),{n,min:Math.round(PD.ms/6e4),kc:Math.round(PD.kc)}]}); sincPassos(); fimPD(1); }
});
document.addEventListener('change',e=>{ if(!e.target.matches?.('[data-copia]')) return; const f=e.target.files[0]; if(f) f.text().then(recebe).catch(()=>falha('Não consegui abrir esse arquivo.')); });

/* ===== Aplicativo Android: passos o dia todo, botão voltar ===== */
function lePassos(){ if(!APK) return null; try{ const o=JSON.parse(Aparelho.passos()); return o&&typeof o==='object'?o:null; }catch{ return null; } }
let NP=lePassos();
/* soma ao dia o que o celular contou desde a última leitura */
function sincPassos(base){ if(!APK) return 0; NP=lePassos(); if(!NP) return 0; let m=0; for(const d in NP.dias||{}){ const n=NP.dias[d],o=dia(d),a=o.pn||0; if(!P()) break; if(base) muda(d,{pn:n}); else if(n>a){ muda(d,{passos:Math.min(100000,(o.passos||0)+n-a),pn:n}); m=1; } } return m; }
function pintaPassos(){ const e=$('#psN'); if(!e) return; const o=dia(hoje()); e.textContent=nf(o.passos||0); $('#psD').textContent=detPassos(o); $('#psB').innerHTML=barra(o.passos||0,metaPassos(indice())); }
if(APK) setInterval(()=>{ if(!document.hidden&&NP&&NP.ligado&&sincPassos()) pintaPassos(); },2500);
window.passosMudou=ok=>{ sincPassos(); if(!ocupado()&&!Q.on) tela(); if(!ok) dlg('<h2>Falta a permissão</h2><p>Sem a permissão de atividade física, o Android não informa os passos para o aplicativo.</p><button class="bt" data-a="ajustesP">Abrir as permissões</button><button class="b2" data-a="fd">Agora não</button>'); };
/* caminhada medida pelo sensor de passos */
function andaNativo(){ sincPassos(); PD={fase:'anda',modo:'nativo',n:0,kc:0,ms:0,on:Date.now(),cad:0,d:hoje(),rit:105,perdido:0,base:NP.cont||0,ant:0,hist:[[Date.now(),0]],lido:0}; telaPD(); }
function segueNativo(){ NP=lePassos()||NP; PD.ant=PD.n; PD.base=NP.cont||0; PD.hist=[[Date.now(),PD.n]]; PD.on=Date.now(); PD.fase='anda'; telaPD(); }
function somaNativo(){ if(PD?.modo!=='nativo'||Date.now()-PD.lido<900) return; const a=PD.lido=Date.now(); NP=lePassos()||NP; const n=PD.ant+Math.max(0,(NP.cont||0)-PD.base), dn=n-PD.n, h=PD.hist; h.push([a,n]); while(h.length>2&&a-h[1][0]>6e4) h.shift(); const mi=(a-h[0][0])/6e4; PD.cad=mi>.1?Math.round((n-h[0][1])/mi):0; if(dn>0){ PD.n=n; PD.kc+=kcalPassos(dn,pesoAtual(),lim(PD.cad||100,60,190)); } }
/* o botão voltar do Android fecha o que estiver aberto; devolve falso para sair do aplicativo */
window.voltar=()=>{ if($('#dlg').open) fd(); else if(T) AC.sai(); else if(PD) AC.pdSai(); else if(Q.on===1) andaQ(-1); else if(P()&&V.aba!=='hoje'){ V={...V,aba:'hoje',d:null,dd:null,w:null}; tela(1); } else return false; return true; };
window.voltei=()=>{ if(NV) NV=leVersao(); if(trocaV(1)) return; if(!P()) return; if(sincPassos()&&!ocupado()) pintaPassos(); setTimeout(()=>trazResposta(1),350); };

/* ===== Versão do aplicativo: a parte Android busca e confere; aqui se escolhe a hora de trocar ===== */
const leVersao=()=>APK&&typeof Aparelho.versao==='function'?leJson(()=>Aparelho.versao()):null;
let NV=leVersao(), abriu=Date.now(), mexeu=0, saiu=0, estV='';
document.addEventListener('pointerdown',()=>{ mexeu=1; },true); document.addEventListener('visibilitychange',()=>{ if(document.hidden) saiu=Date.now(); });
const livre=()=>!ocupado()&&!F&&Q.on!==1&&!$('#dlg').open&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName);
/* troca sozinha logo depois de abrir, se ninguém tocou na tela, ou na volta depois de um minuto fora; no resto do tempo, espera o botão */
function trocaV(volta){ if(!NV?.pendente||!livre()||!(volta?saiu&&Date.now()-saiu>6e4:!mexeu&&Date.now()-abriu<45e3)) return false; reabre(); return true; }
function reabre(){ try{ sessionStorage.setItem(LS+'-aba',V.aba); }catch{} if(gravar) grava(); Aparelho.aplicaVersao(); }
window.mudouVersao=()=>{ const antes=!!NV?.pendente; NV=leVersao(); if(!NV||trocaV()) return; const s=NV.estado+(NV.total?Math.round(NV.feito/NV.total*20):''); if(livre()&&(V.aba==='perfil'&&s!==estV||V.aba==='hoje'&&antes!==!!NV.pendente)) tela(); estV=s; };
const listaV=v=>v.novidades?.length?`<ul class="tro">${v.novidades.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
function cartaoVersao(){ if(!NV) return ''; if(NV.pendente) return `<div class="card g"><div><h3>Atualização pronta</h3>${listaV(NV.pendente)}</div><button class="b2 cl" data-a="aplicaV">Atualizar agora</button></div>`;
  if(NV.apk?.endereco) return `<div class="card g"><div><h3>Há um aplicativo novo</h3><p>Esta atualização mexe na parte Android e precisa ser instalada por cima deste. Seus dados continuam aqui.</p>${listaV(NV.apk)}</div><a class="b2 cl" style="display:grid;place-items:center;text-decoration:none;color:inherit" href="${esc(NV.apk.endereco)}">Baixar o aplicativo novo</a></div>`;
  return NV.nova&&NV.novidades.length?`<div class="card g"><div><h3>Novidades da versão ${esc(NV.nome)}</h3>${listaV(NV)}</div><button class="b2 cl" data-a="viuV">Entendi</button></div>`:''; }
function secaoVersao(){ if(!NV) return ''; const e=NV.estado, mb=nf(NV.total/1048576,1), q=NV.ultima?Math.max(0,Math.round((Date.now()-NV.ultima)/6e4)):-1;
  const t=NV.pendente?'Há uma versão nova pronta para usar.':e==='procurando'?'Procurando…':e==='baixando'?`Baixando, ${NV.total?Math.round(NV.feito/NV.total*100):0}% de ${mb} MB…`:e==='wifi'?`Há uma atualização de ${mb} MB. Ela baixa sozinha no Wi-Fi.`:e==='apk'?'Há uma atualização que precisa de um aplicativo novo.':e==='semRede'?'Sem conexão agora. O app tenta de novo na próxima vez que abrir.':e==='semEspaco'?'Falta espaço no celular para baixar a atualização.':e==='erro'?'A atualização não baixou inteira. O app tenta de novo na próxima vez que abrir.':q<0?'Ainda sem verificação. O app procura sozinho quando abre com internet.':`Em dia. Última verificação ${q<1?'agora':q<60?`há ${q} min`:q<1440?`há ${Math.round(q/60)} h`:`há ${Math.round(q/1440)===1?'1 dia':Math.round(q/1440)+' dias'}`}.`;
  return `<h2>Atualizações</h2><p class="sub">Versão ${esc(NV.nome)}. ${t}</p>${NV.pendente?'<button class="bt" data-a="aplicaV">Atualizar agora</button>':`<button class="b2" data-a="procuraV" ${/procurando|baixando/.test(e)?'disabled':''}>${e==='wifi'?'Baixar agora mesmo assim':'Procurar atualização'}</button>`}${NV.deFabrica?'':'<button class="tx" data-a="desfazV">Voltar à versão anterior</button>'}`; }
Object.assign(AC,{ aplicaV(){ reabre(); }, procuraV(){ NV={...NV,estado:'procurando'}; tela(); Aparelho.procuraVersao(); }, viuV(){ Aparelho.viuNovidades(); NV=leVersao(); tela(); },
 desfazV(){ dlg('<h2>Voltar à versão anterior?</h2><p>Seus dados continuam iguais. Esta versão não volta mais, mas a próxima atualização entra normalmente.</p><button class="bt" data-a="desfazVJa">Voltar</button><button class="b2" data-a="fd">Cancelar</button>'); }, desfazVJa(){ fd(); Aparelho.desfazVersao(NV.numero); } });
if(NV) try{ const a=sessionStorage.getItem(LS+'-aba'); sessionStorage.removeItem(LS+'-aba'); if(['hoje','plano','dieta','evo','perfil'].includes(a)) V.aba=a; }catch{}
inicia(); voltaF();
/* versão nova: desenha todas as abas antes de confirmar. Se alguma falhar, volta sozinha para a anterior */
if(NV){ try{ if(window.FALHAS?.length) throw new Error(FALHAS[0]); if(!NV.confirmada&&P()){ const g=GR; GR=[]; [telaHoje,telaPlano,telaDieta,telaEvo,telaPerfil,telaResumo,telaPonto].forEach(f=>f()); GR=g; } Aparelho.pronto(NV.numero); }catch(e){ console.error(e); Aparelho.desfazVersao(NV.numero); } if(!P()) Aparelho.viuNovidades(); }
