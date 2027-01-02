"""Narração das falas que ainda não têm áudio: VOZ=pasta python3 narra.py [parte total [falas a refazer]]
VOZ é a pasta com kokoro.int8.onnx e voices.bin, de https://github.com/thewh1teagle/kokoro-onnx/releases. Precisa de: pip install kokoro-onnx soundfile"""
import json, os, re, shutil, sys, numpy as np, soundfile as sf
V=(os.environ.get('TRAB') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'trabalho'))+'/'; A=V+'audio/'; os.chdir(os.environ.get('VOZ') or os.path.expanduser('~/voz'))
from kokoro_onnx import Kokoro
F=json.load(open(V+'falas.json'))
forca=set(sys.argv[3].split(',')) if len(sys.argv)>3 else set(); i,n=(int(x) for x in (sys.argv[1:3] or (0,1)))
# como falar palavras que a voz erra
FONE=json.load(open(V+'fone.json')) if os.path.exists(V+'fone.json') else {}
fala=lambda t:__import__('functools').reduce(lambda a,b:a.replace(b[0],b[1]),FONE.items(),t)
u={}
for id,c in F.items():
    for k,t in c.items(): u.setdefault(t,[]).append(f'{id}_{k}')
pend=[(t,l) for t,l in u.items() if any(not os.path.exists(A+x+'.wav') for x in l) or any(x in forca for x in l)][i::n]
K=Kokoro('kokoro.int8.onnx','voices.bin'); print(len(pend),'falas',flush=True)
for t,l in pend:
    tem=next((x for x in l if os.path.exists(A+x+'.wav') and x not in forca),None)
    if not tem:
        s,sr=K.create(fala(t),voice='pm_alex',speed=1.0,lang='pt-br'); z=np.where(abs(s)>.01)[0]; s=s[max(0,z[0]-int(.0*sr)):z[-1]+1]
        s=np.concatenate([np.zeros(int(.03*sr),'float32'),s,np.zeros(int(.05*sr),'float32')]); s=s/abs(s).max()*.89; assert sr==24000
        tem=l[0]; sf.write(A+tem+'.wav',s,sr,subtype='PCM_16')
    for x in l:
        if x!=tem and (not os.path.exists(A+x+'.wav') or x in forca): shutil.copy(A+tem+'.wav',A+x+'.wav')
    print(l[0],flush=True)
