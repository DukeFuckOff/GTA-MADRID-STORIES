# De tu Armpal.obj a modelo.json: centra, separa la tapa de la base por la bisagra y deja la tapa tumbada (abierta 180) en su propio eje
import sys,json,math
V=[];N=[];G={};g=''
for l in open(sys.argv[1],errors='replace'):
    p=l.split()
    if not p: continue
    if p[0]=='v': V.append([float(x) for x in p[1:4]])
    elif p[0]=='vn': N.append([float(x) for x in p[1:4]])
    elif p[0]=='g': g=p[1]
    elif p[0]=='f':
        c=[(int(x.split('/')[0])-1,int(x.split('/')[2])-1) for x in p[1:]]
        for k in range(1,len(c)-1): G.setdefault(g,[]).append((c[0],c[k],c[k+1]))
HX,HY,CZ=753.848,-222.976,-729.9735; A=math.radians(40); ca,sa=math.cos(A),math.sin(A)
loc=lambda p:((p[0]-HX)*ca+(p[1]-HY)*sa, -(p[0]-HX)*sa+(p[1]-HY)*ca, p[2]-CZ)
TAPA={'Part8','Part9'}; out={}; cruza=0
# las dos mitades del móvil son una sola pieza: se cortan por el plano que pasa por la bisagra, a medio camino entre ellas
C2,S2=math.cos(math.radians(20)),math.sin(math.radians(20)); lado=lambda p:(p[0]-HX)*C2+(p[1]-HY)*S2
def corta(T,s):
    R=[]
    for a in range(len(T)):
        P,Q=T[a],T[(a+1)%len(T)]; d,e=lado(P[0])*s,lado(Q[0])*s
        if d>=0: R.append(P)
        if (d>0 and e<0) or (d<0 and e>0):
            k=d/(d-e); R.append(([x+(y-x)*k for x,y in zip(P[0],Q[0])],[x+(y-x)*k for x,y in zip(P[1],Q[1])]))
    return [(R[0],R[a],R[a+1]) for a in range(1,len(R)-1)]
for g,F in G.items():
    for t in F:
        T=[(V[i],N[j]) for i,j in t]
        if g=='Union3': L=[(x,False) for x in corta(T,-1)]+[(x,True) for x in corta(T,1)]; cruza+=len(L)>1
        else: L=[(T,g in TAPA)]
        for x,tapa in L:
            o=out.setdefault(g+('T' if tapa and g=='Union3' else ''),{'tapa':tapa,'p':[],'n':[]})
            for v,n in x:
                if tapa: a=loc(v); b=(n[0]*ca+n[1]*sa,-n[0]*sa+n[1]*ca,n[2])
                else: a=(v[0]-HX,v[1]-HY,v[2]-CZ); b=n
                o['p']+=[round(q,4) for q in a]; o['n']+=[round(q,2) for q in b]
json.dump(out,open(sys.argv[2],'w'),separators=(',',':'))
for k,o in out.items():
    p=o['p'];print(k,o['tapa'],len(p)//9,[(min(p[i::3]),max(p[i::3])) for i in range(3)])
print('cruzan',cruza)
