# uso: python3 -I exporta.py PROYECTO  -> web/modelo.json
import json,base64,array,subprocess,sys,re,os,concurrent.futures as F
P=sys.argv[1];C='/root/.cache/cad.9dhgM8';A=list(range(0,181,15))
def run(a):
    r=subprocess.run([C,P,'--pose',f'apertura={a}deg','--built',f'q{a}.json'],capture_output=True,text=True,timeout=170);
    if not os.path.exists(f'q{a}.json'): print(r.stdout[-800:],r.stderr[-300:])
with F.ThreadPoolExecutor(4) as e: list(e.map(run,A))
D={a:json.load(open(f'q{a}.json')) for a in A};d=D[180];S={};O=[]
def dec(t,s): return array.array(t,base64.b64decode(s))
for k,s in d['shapes'].items():
    p=dec('f',s['positions']);i=dec('I',s['indices']);n=len(p)//3
    lo=[min(p[j::3]) for j in range(3)];hi=[max(p[j::3]) for j in range(3)]
    e=max(hi[j]-lo[j] for j in range(3))/65535
    q=array.array('H',[round((p[j]-lo[j%3])/e) for j in range(len(p))])
    i=array.array('H' if n<65536 else 'I',i)
    S[k]={'p':base64.b64encode(q.tobytes()).decode(),'i':base64.b64encode(i.tobytes()).decode(),'w':i.itemsize,'o':[round(x,4) for x in lo],'e':e,'d':[round(hi[j]-lo[j],2) for j in range(3)]}
keys={k:n for n,k in enumerate(S)}
def des(f):
    t=open(os.path.join(P,f+'.txt')).read();m=re.search(r'designation "([^"]*)"',t);return m.group(1) if m else ''
for b in d['bodies']:
    M=[]
    for a in A:
        m=next(x for x in D[a]['bodies'] if x['id']==b['id'])['matrix'];M.append([round(x,5) for x in m])
    if all(m==M[0] for m in M): M=[M[0]]
    O.append({'n':b['id'].split('#')[1],'t':b['path'][-1],'f':b['file'].split('/')[-1].replace('.part',''),'s':keys[b['shape']],'c':b.get('color'),'g':b.get('grams'),'x':des(b['file']),'m':M})
json.dump({'a':A,'s':list(S.values()),'b':O},open('web/modelo.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(O),os.path.getsize('web/modelo.json'))
