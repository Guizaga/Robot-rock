# Atualização de ponta a ponta: as telas de verdade, a Loja de verdade (Java, pelo Banco.java) e um "GitHub" local. Rode por testes/roda.sh.
import subprocess,shutil,os,json,time,sys,re,hashlib
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,R+'/ferramentas'); CLASSES=sys.argv[1]; FOTOS=sys.argv[2] if len(sys.argv)>2 else ''
from confere_telas import AP
def foto(pg,n): FOTOS and pg.screenshot(path=f'{FOTOS}/{n}.png')
from playwright.sync_api import sync_playwright
import tempfile; T=tempfile.mkdtemp(); subprocess.run(['cp','-r',R,T+'/rr'],check=True); shutil.rmtree(T+'/rr/.git',ignore_errors=True); RR=T+'/rr'
def g(*a): return subprocess.run(['git','-C',RR,*a],capture_output=True,text=True,check=True).stdout
g('init','-q','-b','main'); g('config','user.name','t'); g('config','user.email','t@t')
def publica(*n): r=subprocess.run(['python3',RR+'/ferramentas/publica.py','--sem-enviar','--sem-navegador',*n],capture_output=True,text=True); print('   [publica]',(r.stdout+r.stderr).strip().split('\n')[-1]); return r.returncode
if os.path.exists(RR+'/www/versao.json'): os.remove(RR+'/www/versao.json')
publica('Receitas passo a passo','Atualiza sozinho'); shutil.copytree(RR+'/www',T+'/fabrica')
# "GitHub": /main/... segue a pasta; /<commit>/... sai do git, no ponto exato
srv=open(T+'/s.py','w'); srv.write('''
import http.server,subprocess,os,sys
RR=sys.argv[1]
class H(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a): pass
    def do_GET(s):
        if os.path.exists(RR+"/../fora"): s.send_error(503); return
        ref,p=s.path[1:].split("/",1); open(RR+"/../pedidos","a").write(ref[:7]+" "+p+"\\n")
        try: b=open(RR+"/"+p,"rb").read() if ref=="main" else subprocess.run(["git","-C",RR,"show",ref+":"+p],capture_output=True,check=True).stdout
        except Exception: s.send_error(404); return
        if os.path.exists(RR+"/../estraga") and p.endswith("tela.js"): b=b[:-1]+b"!"
        s.send_response(200); s.send_header("Content-Length",str(len(b))); s.end_headers(); s.wfile.write(b)
http.server.ThreadingHTTPServer(("127.0.0.1",8126),H).serve_forever()
'''); srv.close()
ps=subprocess.Popen(['python3',T+'/s.py',RR]); time.sleep(.6)
bj=None
def banco():
    global bj
    if bj: bj.kill(); bj.wait()
    e={k:v for k,v in os.environ.items() if k not in('JAVA_TOOL_OPTIONS','_JAVA_OPTIONS')}
    bj=subprocess.Popen(['java','-cp',CLASSES,'br.quatrosemanas.calistenia.Banco',T+'/fabrica',T+'/telas','http://127.0.0.1:8126/{r}/www/{c}','8125','4000'],stdout=subprocess.PIPE,text=True,env=e); print('   [app aberto]',bj.stdout.readline().strip())
V="""(()=>{ const p=(q)=>{ const x=new XMLHttpRequest(); x.open('POST','/__p/'+q,false); x.send(); return x.responseText; }; window.PT=p;
 Object.assign(window.Aparelho,{versao:()=>p('versao'),pronto:n=>{p('pronto/'+n)},viuNovidades:()=>{p('viu')},procuraVersao:()=>{p('procura/mao')},aplicaVersao:()=>{p('aplica')},desfazVersao:n=>{p('desfaz/'+n)}});
 let m=p('mudou').split(','); setInterval(()=>{ const x=p('mudou').split(','); if(x[1]!==m[1]){ location.reload(); return; } if(x[0]!==m[0]){ m=x; window.mudouVersao&&mudouVersao(); } },120); })()"""
PERF="{exp:'pouco',objetivo:'recomp',flexoes:'2',agacha:'1',pranchaT:'1',barras:'0',equip:['nada'],dor:['nada'],saude:['nada'],dias:[1,3,5],tempo:25,rotina:'sentado',dieta:'tudo',restr:['nada'],refeicoes:4,cal:'sim',idade:45,altura:176,peso:82,meta:76,sexo:'h',aj:0,fam:{}}"
pw=sync_playwright().start(); b=pw.chromium.launch(executable_path=os.environ.get('CHROME') or shutil.which('google-chrome') or shutil.which('chromium'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']); er=[]
def tela():
    c=b.new_context(viewport={'width':390,'height':800},device_scale_factor=1.5); pg=c.new_page(); pg.on('pageerror',lambda e:er.append(str(e)[:160])); pg.add_init_script(AP+';'+V); return pg
def vai(pg): pg.goto('http://127.0.0.1:8125/index.html'); pg.wait_for_timeout(700)
def nv(pg): return pg.evaluate("(()=>{const v=JSON.parse(PT('versao')); return [v.nome,v.confirmada,v.pendente?.nome||null,v.estado,v.nova]})()")
def esp(pg,f,t=15000,q=''):
    try: pg.wait_for_function(f,timeout=t); return True
    except Exception as e: print('   !! não aconteceu:',q or f[:80]); return False
ok=0; ruim=0
def ig(a,b,q):
    global ok,ruim
    if a==b: ok+=1; print('ok ',q)
    else: ruim+=1; print('ERRO',q,':',a,'!=',b)
banco(); pg=tela(); vai(pg); ig(nv(pg)[:3],['1.1',True,None],'abre na versão de fábrica, confirmada'); ig(nv(pg)[4],False,'instalação nova: sem cartão de novidades')
pg.evaluate("salva('perfil',{...%s,inicio:mais(hoje(),-4)}); V.aba='hoje'; tela(1)"%PERF); pg.evaluate("muda(hoje(),{agua:750})")
pg.click('nav [data-v=perfil]'); ig('Versão 1.1.' in pg.inner_text('#app'),True,'perfil mostra a versão'); pg.click('[data-a=procuraV]'); esp(pg,"document.querySelector('#app').innerText.includes('Em dia. Última verificação agora')"); ig(nv(pg)[3],'emDia','procura à mão: em dia'); pg.locator('[data-a=procuraV]').scroll_into_view_if_needed(); foto(pg,'v_perfil')
# versão 1.2: muda uma tela e a página
t=open(RR+'/www/tela.js').read(); open(RR+'/www/tela.js','w').write(t.replace("<h1>Evolução</h1>","<h1>Evolução nova</h1>")); f=open(RR+'/fonte/index.html').read(); open(RR+'/fonte/index.html','w').write(f.replace('</head>','<style>.teste12{color:red}</style></head>'))
publica('Aba Evolução com título novo'); open(T+'/pedidos','w').close()
pg.click('nav [data-v=hoje]'); pg.click('[data-a=procuraV]') if pg.locator('[data-a=procuraV]').count() else pg.evaluate("PT('procura')"); esp(pg,"document.querySelector('#app').innerText.includes('Atualização pronta')",q='cartão de atualização'); ig(nv(pg)[:3],['1.1',True,'1.2'],'baixou a 1.2 e esperou, porque a pessoa estava usando')
pd=open(T+'/pedidos').read().split('\n')[:-1]; ig(sorted(x.split(' ')[1] for x in pd),['www/index.html','www/tela.js','www/versao.json'],'baixou só o que mudou'); ig(all(not x.startswith('main') for x in pd if 'versao' not in x),True,'arquivos vêm do commit exato'); foto(pg,'v_pronta')
pg.click('nav [data-v=evo]'); pg.click('nav [data-v=hoje]'); pg.click('[data-a=aplicaV]'); esp(pg,"window.PT&&JSON.parse(PT('versao')).nome==='1.2'&&JSON.parse(PT('versao')).confirmada&&!!document.querySelector('nav')"); pg.wait_for_timeout(400); ig(nv(pg)[:3],['1.2',True,None],'botão troca para a 1.2 e ela se confirma'); ig('Novidades da versão 1.2' in pg.inner_text('#app'),True,'mostra as novidades'); foto(pg,'v_nov'); ig(pg.evaluate("[dia(hoje()).agua,P().peso]"),[750,82],'dados da pessoa intactos')
pg.click('nav [data-v=evo]'); ig('Evolução nova' in pg.inner_text('#app'),True,'tela nova em uso'); pg.click('nav [data-v=hoje]'); pg.click('[data-a=viuV]'); ig('Novidades da versão' in pg.inner_text('#app'),False,'cartão some depois de lido')
# troca sozinha logo depois de abrir, sem toque
open(RR+'/www/tela.js','a').write('\nconst VERSAO_TRES=3;\n'); publica('Terceira'); pg.close(); banco(); pg=tela(); vai(pg); pg.evaluate("localStorage.length") ; pg.evaluate("PT('procura')"); esp(pg,"window.PT&&JSON.parse(PT('versao')).nome==='1.3'&&JSON.parse(PT('versao')).confirmada",q='troca sozinha'); pg.wait_for_timeout(300); ig([nv(pg)[0],pg.evaluate('typeof VERSAO_TRES')],['1.3','number'],'recém-aberto e sem toque: troca sozinha')
# versão com erro de escrita: não abre, e volta
bom=open(RR+'/www/tela.js').read(); open(RR+'/www/quebra.js','w').write('1'); os.remove(RR+'/www/quebra.js')
open(RR+'/www/tela.js','w').write(bom+'\nthrow new Error("quebrada de propósito");\n'); publica('Quebrada'); er.clear(); pg.evaluate("PT('procura')"); esp(pg,"window.PT&&JSON.parse(PT('versao')).nome==='1.4'",q='1.4 entra'); esp(pg,"window.PT&&JSON.parse(PT('versao')).nome==='1.3'&&!!document.querySelector('#app h1')&&typeof VERSAO_TRES==='number'",15000,'volta para a 1.3'); pg.wait_for_timeout(500); ig(nv(pg)[:2],['1.3',True],'versão que não abre: volta sozinha'); ig(pg.evaluate("PT('aviso')"),'não abriu; voltou','a pessoa é avisada')
pg.evaluate("PT('procura')"); pg.wait_for_timeout(900); ig(nv(pg)[:3],['1.3',True,None],'não tenta a quebrada de novo')
# página que pede um arquivo que não existe
f0=open(RR+'/fonte/index.html').read(); open(RR+'/fonte/index.html','w').write(f0.replace('<script src="tela.js"></script>','<script src="telas.js"></script>')); open(RR+'/www/tela.js','w').write(bom); publica('Página pedindo arquivo errado'); pg.evaluate("PT('procura')"); pg.wait_for_timeout(6500); ig(nv(pg)[:3],['1.3',True,None],'arquivo faltando: volta sozinha'); open(RR+'/fonte/index.html','w').write(f0)
open(RR+'/www/tela.js','w').write(bom+'\nconst = 1;\n'); ig(publica('Erro de escrita')!=0,True,'erro de escrita: a ferramenta nem publica'); open(RR+'/www/tela.js','w').write(bom)
# versão que abre, mas quebra em uma aba: a conferência pega
pg.evaluate("salva('perfil',{...%s,inicio:mais(hoje(),-4)}); tela(1)"%PERF)
open(RR+'/www/tela.js','w').write(bom.replace("function telaEvo(){ const p=P()","function telaEvo(){ naoExiste(); const p=P()")); publica('Quebrada só na Evolução'); pg.evaluate("PT('procura')"); pg.wait_for_timeout(2500); esp(pg,"window.PT&&JSON.parse(PT('versao')).nome==='1.3'&&JSON.parse(PT('versao')).confirmada"); ig(nv(pg)[:3],['1.3',True,None],'aba quebrada: a conferência recusa a versão')
# conserto
open(RR+'/www/tela.js','w').write(bom+'\nconst CONSERTO=1;\n'); publica('Conserto'); pg.evaluate("PT('procura')"); esp(pg,"typeof CONSERTO==='number'",q='conserto entra'); pg.wait_for_timeout(400); ig(nv(pg)[:2],['1.7',True],'a versão seguinte entra normalmente')
# sem internet, arquivo adulterado, treino em andamento
open(T+'/fora','w'); pg.click('nav [data-v=perfil]'); pg.click('[data-a=procuraV]'); esp(pg,"document.querySelector('#app').innerText.includes('Sem conexão agora')"); ig(nv(pg)[3],'semRede','sem internet: avisa e segue'); os.remove(T+'/fora')
open(RR+'/www/tela.js','a').write('\nconst SETE=7;\n'); publica('Sete'); open(T+'/estraga','w'); pg.click('[data-a=procuraV]'); esp(pg,"document.querySelector('#app').innerText.includes('não baixou inteira')"); ig(nv(pg)[:4],['1.7',True,None,'erro'],'arquivo adulterado no caminho: recusa'); os.remove(T+'/estraga')
pg.evaluate("V.aba='plano'; tela(1)"); pg.evaluate("treina(lim(indice(),0,27),0,1)"); pg.evaluate("PT('procura')"); pg.wait_for_timeout(1500); ig([nv(pg)[0],nv(pg)[2],pg.locator('#tr').count()],['1.7','1.8',1],'no meio do treino não troca'); pg.click('#tr [data-a=sai]')
pg.evaluate("saiu=Date.now()-70000; voltei()"); esp(pg,"typeof SETE==='number'",q='troca na volta'); pg.wait_for_timeout(400); ig(nv(pg)[0],'1.8','troca quando a pessoa volta ao app'); ig(pg.evaluate("V.aba"),'plano','volta na mesma aba')
# desfazer pela pessoa e matar o app no meio
pg.click('nav [data-v=perfil]'); pg.click('[data-a=desfazV]'); pg.click('[data-a=desfazVJa]'); esp(pg,"window.PT&&JSON.parse(PT('versao')).nome==='1.7'"); pg.wait_for_timeout(500); ig(nv(pg)[:2],['1.7',True],'desfazer volta uma versão')
pg.close(); banco(); pg=tela(); vai(pg); ig(nv(pg)[:2],['1.7',True],'fechar e abrir mantém')
print(ok,'certas,',ruim,'erradas; erros de página inesperados:',[x for x in er if not any(k in x for k in ('propósito','naoExiste','is not defined','Página'))][:5])
b.close(); pw.stop(); bj.kill(); ps.kill(); shutil.rmtree(T,ignore_errors=True); sys.exit(ruim)
