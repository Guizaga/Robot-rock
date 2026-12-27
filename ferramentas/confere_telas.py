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
    'mediterrânea': dict(dieta='medit', refeicoes=5), 'vegana sem soja': dict(dieta='vegana', restr=['soja', 'nozes', 'gluten']), 'sem calorias': dict(cal='nao'), 'saúde': dict(saude=['coracao'], dor=['joelho', 'punho'])}
JS = """async()=>{ const ruim=[], olha=(o,t)=>{ const m=t.match(/.{0,40}(undefined|NaN|\\[object|\\{\\w+[!#]?\\}).{0,30}/); if(m) ruim.push(o+': '+m[0]); }, lado=(o,e)=>{ if(e.scrollWidth>e.clientWidth) ruim.push(o+': passa da largura da tela em '+(e.scrollWidth-e.clientWidth)); };
 for(const a of ['hoje','plano','dieta','evo','perfil','ponto','resumo']){ V={aba:a,d:null,dieta:'dia'}; tela(1); olha(a,$('#app').innerText); lado(a,document.documentElement); }
 V={aba:'dieta',dieta:'lista',w:0,d:null}; for(let w=0;w<4;w++){ V.w=w; tela(1); olha('compras '+w,$('#app').innerText); lado('compras '+w,document.documentElement); }
 for(let i=0;i<28;i++){ V={aba:'dieta',dieta:'dia',dd:i,d:null}; tela(1); olha('dia '+i,$('#app').innerText); V={aba:'plano',d:i,dieta:'dia'}; tela(1); olha('treino '+i,$('#app').innerText); }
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
