# Música y efectos de los cortos, todo sintetizado: python3 sonido.py plan.json salida.wav   (plan = window.V de la página)
import sys,json,numpy as np
P=json.load(open(sys.argv[1])); HZ=48000; D=P['dur']; N=int(round(D*HZ)); B=60/P['bpm']; rng=np.random.default_rng(4)
cola=N+HZ*3; mus=np.zeros((cola,2)); fx=np.zeros((cola,2)); rev=np.zeros((cola,2))
hz=lambda m:440*2**((m-69)/12); T=lambda d:np.arange(int(d*HZ))/HZ
def pon(b,t,s,v=1,pan=0,r=0):
    i=int(round(t*HZ)); 
    if i<0: s=s[-i:]; i=0
    s=s[:max(0,cola-i)]; st=np.stack([s*np.cos((pan+1)*np.pi/4),s*np.sin((pan+1)*np.pi/4)],1)*1.41*v; b[i:i+len(s)]+=st
    if r: rev[i:i+len(s)]+=st*r
def lp(x,f):  # paso bajo por FFT, suave
    X=np.fft.rfft(x); w=np.fft.rfftfreq(len(x),1/HZ); return np.fft.irfft(X/(1+(w/f)**4)**.5,len(x))
def hp(x,f): return x-lp(x,f)
rui=lambda d:rng.uniform(-1,1,int(d*HZ))
fade=lambda s,a=.003,b=.02:s*np.minimum(1,np.arange(len(s))/HZ/a)*np.minimum(1,(len(s)-np.arange(len(s)))/HZ/b)
def bombo(v=1): t=T(.42); return fade(np.sin(2*np.pi*(48*t+ 95/28*(1-np.exp(-28*t))))*np.exp(-t*8.5)*v+ .25*np.exp(-t*400))
def palma(): t=T(.28); e=sum(np.exp(-np.maximum(0,t-d)*170)*(t>=d) for d in(0,.011,.022))*.6+np.exp(-t*19)*.7; return fade(hp(lp(rui(.28),7500),900)*e)
def plato(d=.05): t=T(d); return fade(hp(rui(d),7500)*np.exp(-t*4.2/d),.001,.005)
def bajo(m,d): t=T(d); f=hz(m); s=sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*k*1.6) for k in(1,2,3,4)); return fade(np.tanh(s*1.2)*np.exp(-t*1.2),.006,.03)
def tecla(m,d=1.1,br=1): t=T(d); f=hz(m); i=2.2*br*np.exp(-t*7); return fade(np.sin(2*np.pi*f*t+i*np.sin(2*np.pi*f*2*t))*np.exp(-t*4.2)+.35*np.sin(2*np.pi*2*f*t)*np.exp(-t*8),.002)
def marimba(m,d=.7): t=T(d); f=hz(m); return fade(np.sin(2*np.pi*f*t)*np.exp(-t*7)+.45*np.sin(2*np.pi*3.93*f*t)*np.exp(-t*26)+.12*np.sin(2*np.pi*9.2*f*t)*np.exp(-t*60),.001)
def pizz(m,d=.45): t=T(d); f=hz(m); return fade(sum(np.sin(2*np.pi*f*k*t)/k**1.2*np.exp(-t*(7+4*k)) for k in range(1,8)),.002)
def colchon(m,d): t=T(d); f=hz(m); s=sum(np.sin(2*np.pi*f*x*t+p)*a for x,p,a in((1,0,1),(1.004,1,.8),(.996,2,.8),(2.002,0,.3),(3,1,.12))); return s*np.clip(t/(d*.25),0,1)*np.clip((d-t)/(d*.25),0,1)
def tuba(m,d): t=T(d); f=hz(m)*(1+.006*np.sin(2*np.pi*5*t)*(t>.12)); ph=2*np.pi*np.cumsum(f)/HZ; return fade(np.tanh(1.6*sum(np.sin(ph*k)/k**1.4 for k in range(1,9)))*np.minimum(1,t/.03)*np.exp(-t*.9),.01,.05)
ES=[0,2,4,7,9,12,14,16]
def efecto(n,k):
    t=None
    if n=='latido': t=T(.5); a=lambda d,v:np.where(t>=d,np.sin(2*np.pi*(46*(t-d)+3*(1-np.exp(-30*(t-d)))))*np.exp(-np.maximum(0,t-d)*14)*v,0); return fade(np.tanh(2*(a(0,1)+a(.14,.7)))),.95,.05
    if n=='pop': t=T(.16); s=np.sin(2*np.pi*(420+60*k)*t+2*np.pi*900*t*t*3)*np.exp(-t*26); return fade(s,.001),.75,.25
    if n=='burb': t=T(.2); f0=[620,440][k%2]; s=np.sin(2*np.pi*(f0*t+f0*1.4*t*t*2))*np.exp(-t*19); return fade(s,.002),.8,.2
    if n=='plof': t=T(.75); s=np.sin(2*np.pi*(330*t-190*t*t))*np.exp(-t*3.4)*(1+.35*np.sin(2*np.pi*7*t)); return fade(s,.01,.1),.55,.3
    if n=='golpe': t=T(1.3); s=np.sin(2*np.pi*(38*t+150/20*(1-np.exp(-20*t))))*np.exp(-t*3.6)+.45*lp(rui(1.3),2600)*np.exp(-t*13); return fade(np.tanh(1.6*s),.001,.1),.95,.4
    if n=='aire': d=1.9 if k==0 else 1.1; t=T(d); u=t/d; x=rui(d); s=np.zeros_like(x); 
    if n=='aire':
        for a in range(8): s+=lp(x,300*2**(a*.55))*np.exp(-((u*8-a-.5)**2)*1.1)
        return fade(s*u**1.4,.05,.12),.55,.3
    if n=='subida': d=.95; t=T(d); u=t/d; s=hp(rui(d),1500)*u**2.4*.5+np.sin(2*np.pi*(200*t+420*t*t))*u**2*.3; return fade(s,.02,.02),.5,.3
    if n=='roto': d=1.5; t=T(d); s=hp(rui(d),2200)*np.exp(-t*9); 
    if n=='roto':
        for _ in range(38): a=int(rng.uniform(0,.55)**1.5*HZ); f=rng.uniform(2300,9000); q=T(.35); g=np.sin(2*np.pi*f*q)*np.exp(-q*rng.uniform(14,45))*rng.uniform(.08,.34); s[a:a+len(g)]+=g[:len(s)-a]
        return fade(s,.0005,.1),.75,.35
    if n=='clic' or n=='tecla': t=T(.05); return fade(hp(rui(.05),1800)*np.exp(-t*150)+.5*np.sin(2*np.pi*1900*t)*np.exp(-t*170),.0005,.005),.6,.12
    if n in('cierra','abre'): d=.3; t=T(d); s=lp(rui(d),1500 if n=='cierra' else 2600)*np.exp(-t*24)*.8+np.sin(2*np.pi*(150 if n=='cierra' else 240)*t)*np.exp(-t*28)+.7*hp(rui(d),3500)*np.exp(-t*220); return fade(s,.0008),1.0,.28
    if n=='ding': t=T(1.6); f=hz(84+ES[k%8]%12); s=sum(np.sin(2*np.pi*f*x*t)*a*np.exp(-t*c) for x,a,c in((1,1,3),(2.76,.4,6),(5.4,.2,11))); return fade(s,.001,.1),.42,.5
    if n=='alarma':
        d=[1.1,1.1,1.1,1.75][k]; t=T(d); q=(t%.25)<.13; f=1180+90*k; s=np.sign(np.sin(2*np.pi*f*t))*.3+np.sin(2*np.pi*f*2*t)*.3; return fade(lp(s*q,5200),.002,.02),[.34,.42,.5,.62][k],.12
    if n=='mordisco':  # crujido: varios chasquidos seguidos y un golpe sordo
        d=.42; t=T(d); s=np.sin(2*np.pi*(70+8*k)*t)*np.exp(-t*20)*.9
        for a in(0,.018,.045,.08,.13,.19): i=int(a*HZ); q=np.arange(len(t)-i)/HZ; s[i:]+=lp(hp(rng.uniform(-1,1,len(q)),900),5200)*np.exp(-q*rng.uniform(55,95))*rng.uniform(.5,1)
        return fade(np.tanh(1.5*s),.0008,.05),.8,.12
    if n=='eructo':  # pulsos graves que tiemblan, con dos formantes de garganta
        d=.85; t=T(d); f=78+26*np.sin(np.pi*t/d)-30*(t/d)**2+7*np.sin(2*np.pi*13*t)+lp(rui(d),30)*60; ph=np.cumsum(f)/HZ; x=((ph%1)<.22)*1.-.22; x+=.12*rui(d)
        s=sum(lp(hp(x,a),b)*g for a,b,g in((220,620,1.),(850,1300,.6),(60,200,.5))); return fade(np.tanh(2.6*s)*(.75+.25*np.sin(2*np.pi*24*t)),.02,.16),.8,.2
    return None
# acordes en semitonos desde do central
AC={'triste':[[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,67]],'drama':[[50,57,62,65],[46,53,58,62],[53,57,60,65],[48,55,60,64]],'suave':[[53,57,60,64],[55,59,62,67],[52,55,59,64],[57,60,64,67]],'curioso':[[48,52,55,59],[57,60,64,67],[50,53,57,60],[55,59,62,65]],'nana':[[48,55,60,64],[53,57,60,65],[48,55,60,64],[55,59,62,67]],'saltos':[[48,52,55,60],[53,57,60,65],[55,59,62,67],[53,57,60,65]],'cine':[[45,52,57,60],[41,48,53,57],[48,52,55,60],[43,50,55,59]]}[P['mus']]
CO=4*B; est=P['mus']; cor=[x[0] for x in P['son'] if x[0]>.01 and x[1]=='silencio']
def fin_sil(s): # el silencio dura hasta el siguiente golpe fuerte
    q=[x[0] for x in P['son'] if x[0]>s and x[1] in('golpe','roto','ding','alarma')]; return min([s+1.6]+q)
SI=[(s,fin_sil(s)) for s in cor]; call=lambda t:any(a-.01<=t<b-.01 for a,b in SI)
nc=int(np.ceil(D/CO)); kicks=[]
for c in range(nc):
    A=AC[c%4]; t0=c*CO
    def nota(f,t,*a,**k):
        if t<D-.02 and not call(t): pon(mus,t,f,*a,**k)
    if est in('cine','suave','triste','drama'):
        for m in A: nota(colchon(m+(12 if est!='drama' else 0),CO*1.15),t0,.035 if est!='cine' else .055,rng.uniform(-.6,.6),r=.5)
    R=A[0]-12 if A[0]>=48 else A[0]
    if est=='suave':
        for b in range(4): kicks.append(t0+b*B); nota(bombo(),t0+b*B,.62)
        for b in(1,3): nota(palma(),t0+b*B,.24,r=.25)
        for i in range(8): nota(plato(.05 if i%2==0 else .11),t0+(i+.0)*B/2,.12 if i%2 else .07,.3)
        for i,x in enumerate((0,1.5,2.5,3)): nota(bajo(R-12,B*.55),t0+x*B,.42)
        for i,j in enumerate((0,2,1,3,2,1,3,2)): nota(tecla(A[j]+12,.8),t0+i*B/2,.13,(-1)**i*.45,r=.5)
    elif est in('saltos','curioso'):
        for b in range(4):
            if est=='saltos' or b in(0,2): kicks.append(t0+b*B); nota(bombo(.9),t0+b*B,.5)
        for b in(1,3): nota(palma(),t0+b*B,.24 if est=='saltos' else .15,r=.2)
        for i in range(8): nota(plato(.04),t0+i*B/2+(B*.08 if i%2 else 0),.08,.35)
        nota(tuba(R-12+(12 if R<43 else 0),B*.6),t0,.26); nota(tuba(R-5+(0 if R>=43 else 12),B*.6),t0+2*B,.22)
        ME=[[0,None,2,3,None,2,1,None],[3,None,2,None,1,2,None,0],[0,1,2,None,3,None,2,None],[3,3,None,2,None,1,None,None]][c%4]
        for i,j in enumerate(ME):
            if j is not None: nota(marimba(A[j]+24),t0+i*B/2+(B*.08 if i%2 else 0),.24,(-1)**i*.35,r=.3)
        for b in(1,3):
            for m in A[1:]: nota(pizz(m+12),t0+b*B,.07,.2,r=.2)
    elif est=='nana':
        for i,j in enumerate((0,2,3,2,1,3,2,3)): nota(marimba(A[j]+24,1.0),t0+i*B/2,.2,(-1)**i*.4,r=.7)
        nota(bajo(R,B*1.8),t0,.2); nota(bajo(R+7,B*1.6),t0+2*B,.15)
        if t0>2.3:
            for b in(0,2): kicks.append(t0+b*B); nota(bombo(.8),t0+b*B,.36)
            for b in(1,3): nota(plato(.09),t0+b*B,.12,.3)
    elif est=='triste':
        lleno=4<=t0+.01<7.5
        for i,j in enumerate((0,2,3,2)): nota(tecla(A[j]+12,1.5,.6),t0+i*B,.2,(-1)**i*.3,r=.6)
        nota(bajo(R-12 if R>=48 else R,B*1.8),t0,.3)
        if lleno:
            for b in range(4): kicks.append(t0+b*B); nota(bombo(),t0+b*B,.6)
            for b in(1,3): nota(palma(),t0+b*B,.24,r=.2)
            for i in range(8): nota(plato(.05),t0+i*B/2,.1,.3)
    elif est=='drama':
        if t0<2.4:
            for i in range(16): nota(pizz(A[i%4]+(12 if i%8>3 else 0),.3),t0+i*B/4,.12+.012*i,(-1)**i*.4,r=.4)
            nota(bajo(R-12,CO),t0,.35)
        elif t0>=4.9:
            for b in range(4): kicks.append(t0+b*B); nota(bombo(),t0+b*B,.62)
            for b in(1,3): nota(palma(),t0+b*B,.26,r=.25)
            for i in range(8): nota(plato(.05),t0+i*B/2,.1,.3)
            for x in(0,1.5,2.5): nota(bajo(R-12,B*.7),t0+x*B,.42)
            for i,j in enumerate((0,1,2,3,2,3,1,2)): nota(tecla(A[j]+12,.9),t0+i*B/2,.15,(-1)**i*.45,r=.5)
    elif est=='cine':
        nota(bajo(A[0]-12,CO*1.1),t0,.42,r=.2)
        if t0>=6.6 or c%2==0:
            for b in((0,2.5) if t0<6.6 else(0,1,2,3)): kicks.append(t0+b*B); nota(bombo(),t0+b*B,.6,r=.12)
        for i,j in enumerate((0,1,2,3,2,1,2,3)): nota(tecla(A[j]+24,1.4,.5),t0+i*B/2,.09,(-1)**i*.6,r=.9)
        if t0>=6.6:
            for b in(1,3): nota(palma(),t0+b*B,.2,r=.4)
# la música respira con el bombo
g=np.ones(cola); q=np.arange(int(.26*HZ))/HZ
for k in kicks:
    i=int(k*HZ); e=1-.42*np.exp(-q*11); g[i:i+len(e)]=np.minimum(g[i:i+len(e)],e[:max(0,cola-i)])
mus*=(.55+.45*g)[:,None]
for x in P['son']:
    r=efecto(x[1],x[2])
    if r: 
        t=x[0]; s,v,z=r
        if x[1]=='subida': pass
        if x[1]=='alarma': mus[int(t*HZ):int((t+len(s)/HZ)*HZ)]*=.35
        pon(fx,t,s,v,0,z)
# sala: cola de ruido filtrada
ir=np.stack([lp(rui(1.6),5200)*np.exp(-T(1.6)*4.6) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); L=len(rev)+len(ir)
RV=np.stack([np.fft.irfft(np.fft.rfft(rev[:,c],L)*np.fft.rfft(ir[:,c],L),L)[:cola] for c in(0,1)],1)
y=mus*.95+fx*.9+RV*.42
y[:cola-N]+=0
sob=y[N:]; y=y[:N].copy(); y[:len(sob)]+=sob*.0 if est in('triste','drama','cine','nana') else sob[:N]  # en bucle, la cola cae sobre el principio
f=int(.05*HZ); y[-f:]*=np.linspace(1,0,f)[:,None]
# nivel: igualar a unos -14 LUFS (aprox) y limitar sin pasar de -1 dB
r=np.sqrt((hp(y[:,0],90)**2).mean()+(hp(y[:,1],90)**2).mean())/2**.5; y*=.112/r; a=np.abs(y); y=np.where(a<.6,y,np.sign(y)*(.6+.29*np.tanh((a-.6)/.29)))
import wave; w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(HZ); w.writeframes((y*32767).astype('<i2').tobytes()); w.close(); print(sys.argv[2].split('/')[-1],'pico',round(np.abs(y).max(),3),'nan',np.isnan(y).any())
