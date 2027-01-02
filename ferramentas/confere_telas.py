#!/usr/bin/env python3
"""Abre a página do aplicativo em um navegador, com a parte Android imitada, e percorre todas as abas e receitas em vários perfis.
Usado por publica.py antes de enviar. Precisa de: pip install playwright, e de um Chrome ou Chromium ($CHROME, se não for o padrão)."""
import functools, http.server, json, os, re, shutil, sys, threading
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W = R + '/www'

def ponte():
    """Toda função que as telas chamam precisa existir na Ponte.java; senão, o aplicativo instalado não sabe responder."""
    usa = set(); [usa.update(re.findall(r'\bAparelho\.(\w+)', open(f'{W}/{f}').read())) for f in os.listdir(W) if f.endswith('.js')]
    j = open(R + '/android/src/br/quatrosemanas/calistenia/Ponte.java').read(); tem = set(re.findall(r'@JavascriptInterface public (?:synchronized )?\w+ (\w+)\(', j))
    assert usa <= tem, f'as telas usam funções que a parte Android não tem: {usa - tem}. Precisa de aplicativo novo e de subir NATIVO.'

AP = """(()=>{ const N=[]; window.NATIVO=N; const v={numero:9,nome:'9.9',data:'',novidades:['Teste'],fabrica:{numero:2,nome:'1.1',novidades:[]},deFabrica:false,confirmada:false,nova:true,nativo:2,ultima:Date.now(),estado:'emDia',total:0,feito:0};
window.Aparelho={le:()=>'',guarda:()=>true,salva(){},copia:()=>true,cola:()=>'',manda:()=>true,tela(){},passos:()=>JSON.stringify({sensor:true,ligado:true,permitido:true,cont:0,dias:{}}),ligaPassos(){},desligaPassos(){},zeraPassos(){},ajustes(){},
 copias:()=>JSON.stringify(['2026-12-27-v1.1.json','2026-12-26.json']),leCopia:()=>'',
 versao:()=>JSON.stringify(v),pronto(n){N.push(n===v.numero?'pronto':'pronto errado')},viuNovidades(){v.nova=false},procuraVersao(){},aplicaVersao(){},desfazVersao(){N.push('desfaz')}}; })()"""
BASE = dict(exp='pouco', objetivo='recomp', extras=['nada'], corpo='medio', alvo='definido', melhor='2', tend='oscila', foco=['barriga'], flexoes='2', agacha='1', pranchaT='1', flexi='media', freq='1', barras='0', equip=['nada'], dor=['nada'], saude=['nada'], dias=[1, 3, 5], tempo=25, hora='manha', trab='dia', rotina='sentado', disp='oscila', sono='6', aguaH='2', dieta='tudo', restr=['nada'], habitos=['noite'], vontade=['doce'], refeicoes=4, cal='sim', idade=40, altura=175, peso=80, meta=76, sexo='h', motivo='saude', evento='nada', barreira='tempo', conf='2', aj=0, fam={})
CASOS = {'comum': {}, 'mulher leve': dict(sexo='m', altura=155, peso=52, meta=50, objetivo='peso', refeicoes=5), 'grande': dict(altura=190, peso=105, meta=105, objetivo='musculo', refeicoes=3, rotina='pe', equip=['barra', 'paralelas'], barras='3', tempo=40), 'pouco carboidrato': dict(dieta='low'),
    'mediterrânea': dict(dieta='medit', refeicoes=5), 'vegana sem soja': dict(dieta='vegana', restr=['soja', 'nozes', 'gluten']), 'sem calorias': dict(cal='nao'), 'saúde': dict(saude=['coracao'], dor=['joelho', 'punho']),
    'só academia': dict(gUso='acad', gEq='completa', gXp='2', gMin=60, objetivo='peso', dias=[1, 2, 4, 5]), 'os dois': dict(gUso='dois', gEq='predio', gXp='0', gMin=30), 'alternados': dict(gUso='alt', gEq='halter', gXp='1', gMin=45, dor=['ombro', 'lombar', 'joelho', 'punho']), 'academia e saúde': dict(gUso='dois', gEq='completa', gXp='1', gMin=45, saude=['gestacao'], sexo='m')}
JS = """async()=>{ const ruim=[], olha=(o,t)=>{ const m=t.match(/.{0,40}(undefined|NaN|\\[object|\\{\\w+[!#]?\\}).{0,30}/); if(m) ruim.push(o+': '+m[0]); }, lado=(o,e)=>{ if(e.scrollWidth>e.clientWidth) ruim.push(o+': passa da largura da tela em '+(e.scrollWidth-e.clientWidth)); };
 for(const a of ['hoje','plano','dieta','evo','perfil','ponto','resumo']){ V={aba:a,d:null,dieta:'dia'}; tela(1); olha(a,$('#app').innerText); lado(a,document.documentElement); }
 V={aba:'dieta',dieta:'lista',w:0,d:null}; for(let w=0;w<4;w++){ V.w=w; tela(1); olha('compras '+w,$('#app').innerText); lado('compras '+w,document.documentElement); }
 for(let i=0;i<28;i++){ V={aba:'dieta',dieta:'dia',dd:i,d:null}; tela(1); olha('dia '+i,$('#app').innerText); V={aba:'plano',d:i,dieta:'dia'}; tela(1); olha('treino '+i,$('#app').innerText); lado('treino '+i,document.documentElement); }
 // treino guiado, do começo ao fim: calistenia e academia, com troca de exercício, fazer depois e quiz
 const bt=(o,sel)=>{ const b=$(sel); if(!b) return ruim.push(o+': falta '+sel); const r=b.getBoundingClientRect(); if(r.bottom>innerHeight+1||r.top<0) ruim.push(o+': botão principal fora da tela, em '+Math.round(r.bottom)+' de '+innerHeight); };
 const anda=(o,i,g,curto)=>{ treina(i,0,curto,g); let n=0; while(T&&n++<200){ const x=T.ps[T.n], k=o+' passo '+T.n+' '+(x.id||'pausa'); olha(k,$('#tr').innerText); lado(k,$('#tr')); bt(k,x.k==='faz'&&ehSeg(x)?'.play':'#tr .bt');
   if(T.qz&&x.k==='pausa'&&$('#qz')){ AC.qzr({dataset:{v:n%3}}); olha(k+' resposta',$('#qz').innerText); lado(k+' resposta',$('#tr')); }
   if(x.g&&x.n===1&&!x.aq&&!T['v'+x.id]){ T['v'+x.id]=1; janelaTroca(); olha(k+' troca',$('#dlg').innerText); lado(k+' troca',$('#dlg')); const b=$('#dlg [data-a=trocaGv]'); if(b&&n%2) trocaPor(b.dataset.v); else fd(); if(n%3===0&&temDepois()) depoisG(); }
   const y=T.ps[T.n]; if(!y) break; if(y.g&&!y.aq&&!ehSeg(y)&&y.k==='faz') AC.serie(); else vai(1); } if(T) ruim.push(o+': não terminou'); olha(o+' fim',$('#dlg').innerText); lado(o+' fim',$('#dlg')); fd(); };
 for(const i of [0,8,16,27]){ if(!sessao(P(),i).livre){ anda('calistenia '+i,i); } } anda('curto',lim(4,0,27),0,1);
 const antes=JSON.stringify(D);
 // a academia abre em qualquer dia: nos que já passaram, hoje com a calistenia feita e nos próximos
 { const tot=totais(), fe=feitos(); for(let i=0;i<28;i++){ V={aba:'plano',d:i,dieta:'dia'}; tela(1); const o='escolha do dia '+(i+1), b=$('[data-a=modo][data-v=acad]'); if($('#app .abas [disabled]')) ruim.push(o+': opção travada'); if(!b){ ruim.push(o+': sem a opção academia'); continue; }
   AC.modo(b); const c=$('#dlg [data-a=modo]'); if($('#dlg').open&&c){ olha(o,$('#dlg').innerText); lado(o,$('#dlg')); AC.modo(c); } if(Q.on){ Object.assign(Q.r,{gUso:'dia',gEq:'completa',gXp:'0',gMin:45}); conclui(); } if($('#dlg').open) fd();
   if(!$('#app [data-a=treinarG]')) ruim.push(o+': escolheu academia e o treino não apareceu'); olha(o,$('#app').innerText); lado(o,document.documentElement); if(i<4&&(totais()!==tot||feitos()!==fe)) ruim.push(o+': só escolher mudou o total de treinos'); }
   V={aba:'plano',d:1,dieta:'dia'}; tela(1); const f0=feitos(); AC.marca({dataset:{v:1,k:'acad'}}); fd(); if(feitos()!==f0+1||!dia(mais(P().inicio,1)).acad) ruim.push('academia de um dia que passou: não registrou'); }
 D=JSON.parse(antes); for(let i=4;i<28;i+=5){ muda(mais(P().inicio,i),{modo:diaLivre(i)?'acad':alerta(P())?'acad':'dois'}); for(const a of ['hoje','plano','dieta']){ V={aba:a,d:i,dd:i,dieta:'dia'}; tela(1); olha(a+' com academia '+i,$('#app').innerText); lado(a+' com academia '+i,document.documentElement); } anda('academia '+i,i,1); anda('academia curta '+i,i,1,1); V={aba:'plano',d:i,dieta:'dia'}; tela(1); olha('feito '+i,$('#app').innerText); }
 V={aba:'evo',d:null,dieta:'dia'}; tela(1); olha('evolução com academia',$('#app').innerText); lado('evolução com academia',document.documentElement); for(const id in cargas()){ AC.verCg({dataset:{v:id}}); olha('carga '+id,$('#dlg').innerText); lado('carga '+id,$('#dlg')); fd(); } { const u=desempacota(empacota()); if(!u||JSON.stringify(u.quiz||0)!==JSON.stringify(D.quiz||0)||Object.keys(D).some(k=>k[0]==='d'&&JSON.stringify(u[k]?.acad||0)!==JSON.stringify(D[k].acad||0))) ruim.push('a cópia dos dados não guarda a academia ou o quiz'); } D=JSON.parse(antes);
 // todas as perguntas do quiz
 if(new Set(QZ.map(q=>q[0])).size!==QZ.length) ruim.push('quiz: id repetido'); treina(0,1); T.ps=[{k:'faz',id:'flexao',v:10,n:1,de:2,fase:'x'},{k:'pausa',v:60},{k:'faz',id:'flexao',v:10,n:2,de:2,fase:'x'}]; T.n=1; for(const q of QZ){ if(q[3].length!==3||new Set(q[3]).size!==3||!q[4]) ruim.push('quiz '+q[0]+': opções'); T.qz={id:q[0],o:[1,0,2],r:0}; desT(); lado('quiz '+q[0],$('#tr')); bt('quiz '+q[0],'#tr .bt'); } fecha();
 for(const s of ['c','r','l']) for(const r of opcoes(P(),s)){ verReceita(receitaDe(r.id)); olha(r.id,$('#dlg').innerText); lado(r.id,$('#dlg')); fd(); } for(const k in BASES){ verBase(k); olha(k,$('#dlg').innerText); lado(k,$('#dlg')); fd(); }
 for(const id in EX){ if(!VID[id]) ruim.push('sem vídeo: '+id); } return ruim; }"""

def confere():
    ponte()
    try: from playwright.sync_api import sync_playwright
    except ImportError: print('aviso: sem playwright, a conferência no navegador foi pulada'); return
    ch = os.environ.get('CHROME') or next((x for x in map(shutil.which, ['google-chrome', 'chromium', 'chromium-browser']) if x), None)
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(s, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=W)); threading.Thread(target=srv.serve_forever, daemon=True).start(); u = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
    ruim = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=ch, args=['--no-sandbox'])
        for larg in (320, 390):
            for nome, muda in CASOS.items():
                c = b.new_context(viewport={'width': larg, 'height': 740}); pg = c.new_page(); er = []
                pg.on('pageerror', lambda e: er.append(str(e)[:200])); pg.on('console', lambda m: er.append(m.text[:200]) if m.type == 'error' and 'favicon' not in str(m.location) else None)
                pg.add_init_script(AP); pg.goto(u); pg.wait_for_function('window.NATIVO.length>0', timeout=15000)
                pg.evaluate("p=>{ salva('perfil',{...p,inicio:mais(hoje(),-4)}); muda(hoje(),{agua:500,passos:3000,treino:{min:20,em:hoje(),kcal:120,ex:{flexao:60,marcha:60}}}); muda(mais(hoje(),-1),{peso:79.5,passos:8000}); }", {**BASE, **muda})
                pg.reload(); pg.wait_for_function('window.NATIVO.length>0', timeout=15000)
                if pg.evaluate('NATIVO') != ['pronto'] or pg.evaluate('FALHAS').__len__(): er.append('não confirmou a versão: ' + json.dumps(pg.evaluate('[NATIVO,FALHAS]'), ensure_ascii=False))
                try: achou = pg.evaluate(JS)
                except Exception as e: achou = [str(e).split('\n')[0][:200]]
                ruim += [f'{nome}, {larg}px: {x}' for x in [*er, *achou]]; c.close()
        b.close()
    srv.shutdown()
    if ruim: sys.exit('A conferência achou problemas:\n  ' + '\n  '.join(ruim[:20]))
    print('telas conferidas:', len(CASOS), 'perfis em 2 tamanhos de tela')

if __name__ == '__main__': confere()
