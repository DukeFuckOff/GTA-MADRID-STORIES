import json,struct,numpy as np,os
L=json.load(open('piezas.json')); B=bytearray(); V=[];A=[];MS=[];N=[];MA=[];mi={}; TX=['Pantalla_arriba','Pantalla_abajo','Pantalla_fuera']; PT={'Tapa_Pantalla_dentro':0,'Base_Pantalla':1,'Tapa_Pantalla_fuera':2}
def view(d,t=None):
    while len(B)%4: B.append(0)
    o=len(B); B.extend(d); v={'buffer':0,'byteOffset':o,'byteLength':len(d)}
    if t: v['target']=t
    V.append(v); return len(V)-1
obj=['mtllib Armpal.mtl']; mtl=[]; base=[1,1,1]; tot=0; grupos={}
srgb=lambda c:[round((12.92*x if x<=.0031308 else 1.055*x**(1/2.4)-.055),4) for x in c]; col={}
for e in L:
    p=np.array(e['p'],np.float32).reshape(-1,3); n=np.array(e['no'],np.float32).reshape(-1,3); u=np.array(e['u'],np.float32).reshape(-1,2)
    if e['n'].startswith('Eje'): p[:,1]+=.06 # un pelo por encima, para que cerrado no se pisen los cristales
    t=p.reshape(-1,3,3); ar=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1); ok=ar>1e-9; ok3=np.repeat(ok,3); p,n,u=p[ok3],n[ok3],u[ok3]; t=p.reshape(-1,3,3)
    g=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); mal=(np.einsum('ij,ij->i',g,n.reshape(-1,3,3).mean(1))<0)
    if mal.any(): # el triángulo mira al revés que su normal: se le da la vuelta
        for a in (p,n,u):
            q=a.reshape(-1,3,a.shape[1]); q[mal]=q[mal][:,[0,2,1]]
    t=p.reshape(-1,3,3); vol=np.einsum('ij,ij->i',t[:,0],np.cross(t[:,1],t[:,2])).sum()/6
    k=np.round(np.hstack([p,n,u]),5); _,ix,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1); p2,n2,u2=p[ix],n[ix],u[ix]; tr=len(inv)//3; tot+=tr
    print(f"{e['n']:28}{tr:6} tri {len(ix):6} v  dados la vuelta {int(mal.sum()):5}  vol {vol:9.4f}")
    c=(p2.max(0)+p2.min(0))/2; pl=p2-c  # cada pieza con su centro
    key=e['n'] if e['n'] in PT else (tuple(round(x,4) for x in e['c']),e['r'],e['m'])
    if key not in mi:
        mi[key]=len(MA); nm=e['n'] if e['n'] in PT else 'Mat_%d'%len(MA); m={'name':nm,'pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1] if e['n'] in PT else e['c']+[1],'metallicFactor':e['m'],'roughnessFactor':e['r']}}
        mtl.append('newmtl '+nm+'\nKd '+' '.join(map(str,[1,1,1] if e['n'] in PT else srgb(e['c']))))
        if e['n'] in PT: m['pbrMetallicRoughness']['baseColorTexture']={'index':PT[e['n']]}; mtl[-1]+='\nmap_Kd '+TX[PT[e['n']]]+'.png'
        MA.append(m)
    col[e['n']]=[round(x*255) for x in srgb(e['c'])]
    i=len(A); a=[(pl,'VEC3'),(n2,'VEC3'),(u2,'VEC2')]
    for d,ty in a:
        x={'bufferView':view(d.astype('<f4').tobytes(),34962),'componentType':5126,'count':len(d),'type':ty}
        if d is pl: x['min']=[float(q) for q in d.min(0)]; x['max']=[float(q) for q in d.max(0)]
        A.append(x)
    A.append({'bufferView':view(inv.astype('<u4').tobytes(),34963),'componentType':5125,'count':len(inv),'type':'SCALAR'})
    MS.append({'name':e['n'],'primitives':[{'attributes':{'POSITION':i,'NORMAL':i+1,'TEXCOORD_0':i+2},'indices':i+3,'material':mi[key]}]})
    N.append({'name':e['n'],'mesh':len(MS)-1,'translation':[float(q) for q in c]}); grupos.setdefault(e['n'].split('_')[0],[]).append(len(N)-1)
    obj.append('o '+e['n']); obj+=['v %.5f %.5f %.5f'%tuple(q) for q in p2]; obj+=['vt %.5f %.5f'%(q[0],1-q[1]) for q in u2]; obj+=['vn %.4f %.4f %.4f'%tuple(q) for q in n2]; obj.append('usemtl '+MA[mi[key]]['name']); f=inv.reshape(-1,3)+base[0]; obj+=['f '+' '.join('%d/%d/%d'%(q,q,q) for q in r) for r in f]; base[0]+=len(ix)
IM=[{'name':t,'mimeType':'image/png','bufferView':view(open('sal/'+t+'.png','rb').read())} for t in TX]
r=len(N); N.append({'name':'Armpal','children':list(range(r))})
while len(B)%4: B.append(0)
J=json.dumps({'asset':{'version':'2.0','generator':'Armpal'},'scene':0,'scenes':[{'nodes':[r]}],'nodes':N,'meshes':MS,'materials':MA,'accessors':A,'bufferViews':V,'buffers':[{'byteLength':len(B)}],'images':IM,'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}],'textures':[{'source':i,'sampler':0} for i in range(3)]},separators=(',',':')).encode(); J+=b' '*(-len(J)%4)
open('sal/Armpal.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(J)+len(B))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(B),b'BIN\0')+B)
open('sal/Armpal.obj','w').write('\n'.join(obj)+'\n'); open('sal/Armpal.mtl','w').write('\n\n'.join(mtl)+'\n'); json.dump(col,open('col.json','w')); print(len(L),'piezas',tot,'triángulos')
