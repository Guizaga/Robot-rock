"""Transforma fonte/index.html (a página que vai para o Claude) na página do aplicativo Android, sem nada que dependa da internet."""
import re

def do_aplicativo(h):
    h, n = re.subn(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>',
        '<style>@font-face{font-family:Archivo;src:url(archivo.woff2) format("woff2");font-weight:100 900;font-stretch:62% 125%;font-display:block}</style>', h)
    assert n == 1, 'fonte do Google não encontrada em fonte/index.html'
    h, n = re.subn(r'<meta name="claude:search"[^>]*>\n?', '', h)
    assert n == 1, 'descrição de busca não encontrada em fonte/index.html'
    # navegador interno antigo, sem light-dark(): usa as cores do tema claro
    i = h.index(':root{color-scheme:light dark;'); j = h.index('}', i)
    claro = re.sub(r'light-dark\((#[0-9a-f]+),#[0-9a-f]+\)', r'\1', h[i:j + 1]).replace('light dark', 'light')
    assert '"' not in claro and 'light-dark' not in claro
    antigo = '<script>if(!CSS.supports("color","light-dark(#000,#fff)")){const e=document.createElement("style");e.textContent="' + claro + '";document.head.append(e)}</script>'
    # no aplicativo, a página não é selecionável como texto solto, e toques longos não abrem menu
    toque = '<style>body{-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}input,textarea,.cp{-webkit-user-select:text;user-select:text}</style>'
    # qualquer erro ao carregar fica anotado: www/aparelho.js só confirma a versão se a lista estiver vazia
    vigia = '<script>window.FALHAS=[];addEventListener("error",e=>FALHAS.push(e.message||e.target?.src||"arquivo"),true)</script>'
    h = h.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + vigia, 1)
    assert vigia in h
    h = h.replace('</head>', antigo + toque + '</head>', 1)
    assert 'googleapis' not in h
    return h
