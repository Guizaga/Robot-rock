"""Ouve a narração com reconhecimento de fala e mostra o que saiu diferente do texto: VOZ=pasta python3 confere_fala.py id1,id2
VOZ também guarda a pasta sherpa-onnx-whisper-small, de https://github.com/k2-fsa/sherpa-onnx/releases. Precisa de: pip install sherpa-onnx soundfile"""
import sys,json,re,unicodedata,os,soundfile as sf,sherpa_onnx
V=(os.environ.get('TRAB') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'trabalho'))+'/'; d=(os.environ.get('VOZ') or os.path.expanduser('~/voz'))+'/sherpa-onnx-whisper-small/'; F=json.load(open(V+'falas.json'))
R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'small-encoder.int8.onnx',decoder=d+'small-decoder.int8.onnx',tokens=d+'small-tokens.txt',language='pt',task='transcribe',num_threads=2)
def ouve(f):
    x,sr=sf.read(f,dtype='float32'); s=R.create_stream(); s.accept_waveform(sr,x); R.decode_stream(s); return s.result.text.strip()
ids=sys.argv[1].split(',') if len(sys.argv)>1 else list(F)
N={'noventa':'90','trinta':'30','quarenta':'40','cinco':'5','dois':'2','um':'1'}
def nz(s): s=unicodedata.normalize('NFD',s.lower()); s=''.join(c for c in s if unicodedata.category(c)!='Mn'); return [N.get(w,w) for w in re.sub(r'[^a-z0-9 ]',' ',s).split()]
def wer(a,b):
    d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p=d[:];d[0]=i
        for j,y in enumerate(b,1): d[j]=min(p[j]+1,d[j-1]+1,p[j-1]+(x!=y))
    return d[-1]
E=T=0
for id in ids:
    for c,t in F[id].items():
        if c=='r': continue
        o=ouve(f'{V}audio/{id}_{c}.wav'); a,b=nz(t),nz(o); e=wer(a,b); E+=e; T+=len(a)
        if e>=2: print(id,c,e,'|',t,'|',o,flush=True)
print('exercícios',len(ids),'erro por palavra',round(E/T,3))
