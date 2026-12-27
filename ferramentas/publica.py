#!/usr/bin/env python3
"""Prepara e envia uma versão nova das telas. O aplicativo instalado encontra e baixa sozinho.

  python3 ferramentas/publica.py "O que mudou, em uma frase" ["Outra novidade"]   prepara, grava no git e envia
  python3 ferramentas/publica.py --sem-enviar "…"                                  só prepara e grava
  python3 ferramentas/publica.py --apk=https://… "…"                               versão que exige aplicativo novo, com o endereço dele
  python3 ferramentas/publica.py --confere                                         confere se www/ bate com www/versao.json
  python3 ferramentas/publica.py --no-ar                                           espera a versão aparecer no endereço público

Dois commits por versão: um com os arquivos e outro com www/versao.json, que aponta para o primeiro.
Assim o celular nunca pega metade de uma versão.
"""
import datetime, hashlib, json, os, re, subprocess, sys, time, urllib.request
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W = R + '/www'; L = W + '/versao.json'
sys.path.insert(0, R + '/ferramentas'); from pagina import do_aplicativo
NATIVO = int(re.search(r'int NATIVO = (\d+);', open(R + '/android/src/br/quatrosemanas/calistenia/Loja.java').read())[1])   # o que a parte Android precisa saber fazer
PUBLICO = 'https://raw.githubusercontent.com/Guizaga/Robot-rock/main/www/versao.json'
git = lambda *a: subprocess.run(['git', '-C', R, *a], check=True, capture_output=True, text=True).stdout.strip()

def arquivos():
    r = {}
    for d, _, fs in os.walk(W):
        for f in fs:
            p = os.path.join(d, f); c = os.path.relpath(p, W).replace(os.sep, '/')
            if c != 'versao.json': b = open(p, 'rb').read(); r[c] = {'h': hashlib.sha256(b).hexdigest(), 't': len(b)}
    return dict(sorted(r.items()))

def confere():
    v = json.load(open(L)); a = arquivos(); assert v['arquivos'] == a, 'www/ mudou depois de www/versao.json: ' + ', '.join(k for k in {**a, **v['arquivos']} if a.get(k) != v['arquivos'].get(k))
    return v

def no_ar():
    v = json.load(open(L)); fim = time.time() + 600
    while time.time() < fim:
        try: n = json.load(urllib.request.urlopen(PUBLICO, timeout=20))['numero']
        except Exception as e: n = str(e)
        if n == v['numero']: print('no ar: versão', v['nome'], '| número', n); return
        print('ainda', n, '…'); time.sleep(30)
    sys.exit('não apareceu em 10 minutos')

def main():
    a = sys.argv[1:]
    if a == ['--confere']: v = confere(); print('certo: versão', v['nome'], '| número', v['numero'], '|', len(v['arquivos']), 'arquivos'); return
    if a == ['--no-ar']: return no_ar()
    envia = '--sem-enviar' not in a; nov = [x for x in a if not x.startswith('--')]
    if not nov: sys.exit(__doc__)
    open(W + '/index.html', 'w').write(do_aplicativo(open(R + '/fonte/index.html').read()))
    for f in sorted(os.listdir(W)):
        if f.endswith('.js'): subprocess.run(['node', '--check', W + '/' + f], check=True)
    subprocess.run(['node', R + '/ferramentas/confere_receitas.js'], check=True)
    ant = json.load(open(L)) if os.path.exists(L) else None; arq = arquivos()
    if ant and ant['arquivos'] == arq: sys.exit('nada mudou desde a versão ' + ant['nome'])
    if '--sem-navegador' not in a: from confere_telas import confere as telas; telas()
    apk = next((x[6:] for x in a if x.startswith('--apk=')), '')
    if ant and NATIVO > ant['nativo'] and not apk: sys.exit('NATIVO subiu: monte o aplicativo novo e informe o endereço dele com --apk=')
    num = ant['numero'] + 1 if ant else 2; ma, me = (ant['nome'].split('.') if ant else ('1', '0')); nome = f'{ma}.{int(me) + 1}'
    git('add', '-A'); git('commit', '-q', '-m', f'Versão {nome}: arquivos', '--allow-empty'); ref = git('rev-parse', 'HEAD')
    with open(L, 'w') as f: json.dump({'numero': num, 'nome': nome, 'data': datetime.date.today().isoformat(), 'nativo': NATIVO, 'ref': ref, **({'apk': apk} if apk else {}), 'novidades': nov, 'arquivos': arq}, f, ensure_ascii=False, indent=0)
    git('add', 'www/versao.json'); git('commit', '-q', '-m', f'Versão {nome}: ' + '; '.join(nov))
    muda = [k for k in arq if not ant or ant['arquivos'].get(k) != arq[k]]
    print(f'versão {nome}, número {num}: {len(muda)} arquivos novos ou mudados, {sum(arq[k]["t"] for k in muda) / 1024:.0f} KB para baixar')
    if envia: git('push', '-q', 'origin', 'HEAD:main'); print('enviado; aparece para o aplicativo em até 5 minutos')

if __name__ == '__main__': main()
