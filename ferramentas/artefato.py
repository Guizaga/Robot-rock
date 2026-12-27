#!/usr/bin/env python3
"""Monta em uma pasta a versão que roda dentro do Claude: python3 ferramentas/artefato.py PASTA LINK_DO_ARTEFATO"""
import os, shutil, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D, link = sys.argv[1:3]
os.makedirs(D + '/v', exist_ok=True)
for f in os.listdir(R + '/www'):
    if f.endswith('.js'): shutil.copy(f'{R}/www/{f}', D)
for f in os.listdir(R + '/www/v'): shutil.copy(f'{R}/www/v/{f}', D + '/v')
h = open(R + '/fonte/index.html').read(); assert h.count('<style>') and '"' not in link
open(D + '/index.html', 'w').write(h.replace('<style>', f'<meta name="link-app" content="{link}">\n<style>', 1)); print(sorted(os.listdir(D)))
