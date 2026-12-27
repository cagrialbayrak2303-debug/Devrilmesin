"""Dengo'nun müziklerini ve ses efektlerini üretir: hepsi özgün, hazır kayıt yok.
Çalıştırma: python3 araclar/muzik.py  (numpy, scipy, ffmpeg gerekir) -> ses/*.mp3, ses/efekt.json"""
import numpy as np,json,subprocess,os
from scipy.signal import lfilter,butter,sosfilt,fftconvolve
SR=44100;rg=np.random.default_rng(7);KOK=os.path.join(os.path.dirname(__file__),'..','ses')
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(s):
    k=N[s[0]];s=s[1:]
    while s[0] in'#b':k+=1 if s[0]=='#' else -1;s=s[1:]
    return k+12*(int(s)+1)
hz=lambda m:440*2**((m-69)/12)
def suz(x,lo=None,hi=None,o=2):
    if lo:x=sosfilt(butter(o,lo,'highpass',fs=SR,output='sos'),x)
    if hi:x=sosfilt(butter(o,hi,'lowpass',fs=SR,output='sos'),x)
    return x
t_=lambda d:np.arange(int(d*SR))/SR
# --- çalgılar
def tel(m,d,v=1,par=.5,son=.996,cift=True):
    """tel çekme (saz, ut, bas): Karplus-Strong"""
    f=hz(m);n=int((d+.35)*SR);o=np.zeros(n)
    for q in((1,1.004)if cift else(1,)):
        p=SR/(f*q)-.5;P=int(p);fr=p-P;b=suz(rg.uniform(-1,1,P),hi=1200+par*7000,o=1);b-=b.mean();x=np.zeros(n);x[:P]=b
        a=np.zeros(P+3);a[0]=1;g=son**(110/f*1.0)if f<110 else son
        a[P]-=g*.5*(1-fr);a[P+1]-=g*.5;a[P+2]-=g*.5*fr;o+=lfilter([1],a,x)
    tk=suz(rg.normal(0,1,int(.006*SR)),lo=1500)*.15;o[:len(tk)]+=tk
    k=int(d*SR);o[k:]*=np.exp(-np.arange(n-k)/SR*14);return o*v/ (np.abs(o).max()+1e-9)
def sentez(m,d,v=1):
    n=int((d+.12)*SR);t=np.arange(n)/SR;f=hz(m);x=sum(((f*q*t)%1)*2-1 for q in(1,1.006,.995))/3;e=np.exp(-t*5.5)*np.clip(t/.004,0,1)
    a=suz(x,hi=2600);b=suz(x,hi=700);k=np.exp(-t*9);return(a*k+b*(1-k))*e*v
def bas(m,d,v=1,e=False):
    n=int((d+.05)*SR);t=np.arange(n)/SR;f=hz(m);x=np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)*np.exp(-t*7)+.15*np.sin(6*np.pi*f*t)*np.exp(-t*12)
    if e:x=np.tanh(x*1.8)
    return x*np.clip(t/.005,0,1)*np.exp(-t*(2.2 if e else 3.2))*np.where(t>d,np.exp(-(t-d)/.02),1)*v
def dum(v=1):t=t_(.42);return(np.sin(2*np.pi*(78*t+9*(1-np.exp(-t*30))))*np.exp(-t*10)+suz(rg.normal(0,1,len(t)),hi=900)*np.exp(-t*70)*.35)*v
def tek(v=1):t=t_(.16);return(suz(rg.normal(0,1,len(t)),lo=1800,hi=9000)*np.exp(-t*48)*.6+np.sin(2*np.pi*640*t)*np.exp(-t*45)*.5+np.sin(2*np.pi*1130*t)*np.exp(-t*60)*.3)*v
def zil(v=1,u=.07):t=t_(u*4);return suz(rg.normal(0,1,len(t)),lo=6500)*np.exp(-t/u*1.4)*v*.5
def marimba(m,d=.6,v=1):
    t=t_(.75);f=hz(m);o=np.sin(2*np.pi*f*t)*np.exp(-t*(5+f/260))+.32*np.sin(2*np.pi*f*3.98*t)*np.exp(-t*(17+f/90))+.1*np.sin(2*np.pi*f*9.6*t)*np.exp(-t*55)
    tk=suz(rg.normal(0,1,int(.012*SR)),lo=400,hi=3500)*.22;o[:len(tk)]+=tk*np.linspace(1,0,len(tk));return o*np.clip(t/.0015,0,1)*np.clip((.75-t)/.05,0,1)*v*.8
def celik(m,v=1):t=t_(1);f=hz(m);return(np.sin(2*np.pi*f*t)*np.exp(-t*4.5)+.35*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*9)+.15*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*20))*np.clip((1-t)/.1,0,1)*v*.6
def islik(m,d,v=1):
    n=int((d+.08)*SR);t=np.arange(n)/SR;f=hz(m)*(1-.03*np.exp(-t/.018))*(1+.007*np.sin(2*np.pi*5.6*t)*np.clip((t-.16)/.15,0,1));ph=2*np.pi*np.cumsum(f)/SR
    x=np.sin(ph)+.09*np.sin(2*ph)+.03*np.sin(3*ph)+suz(rg.normal(0,.1,n),lo=hz(m)*.8,hi=min(hz(m)*2.4,9000));return x*np.clip(t/.03,0,1)*np.where(t>d-.03,np.exp(-(t-d+.03)/.03),1)*v*.55
def pirinc(m,d,v=1):
    """parlak nefesli grubu"""
    n=int((d+.08)*SR);t=np.arange(n)/SR;f=hz(m);x=sum(((f*q*t)%1)*2-1 for q in(1,1.004,.996))/3;a=suz(x,hi=3400);b=suz(x,hi=1100);k=np.exp(-((t-.05)/.12)**2)
    return(a*k+b*(1-k))*np.clip(t/.018,0,1)*np.where(t>d-.02,np.exp(-(t-d+.02)/.03),1)*v*.7
def trampet(v=1):t=t_(.2);return(suz(rg.normal(0,1,len(t)),lo=1200,hi=8500)*np.exp(-t*26)*.6+np.sin(2*np.pi*205*t)*np.exp(-t*32)*.5)*v
def sikirt(v=1):t=t_(.12);return suz(rg.normal(0,1,len(t)),lo=1400,hi=3600)*np.exp(-t*75)*v*.8+np.sin(2*np.pi*1750*t)*np.exp(-t*90)*v*.25
def alkis(v=1):
    t=t_(.2);e=sum(np.where(t>=q,np.exp(-(t-q)*70),0)for q in(0,.011,.021));return suz(rg.normal(0,1,len(t)),lo=900,hi=4200)*e*v*.5
def tekme(v=1):t=t_(.32);return np.tanh((np.sin(2*np.pi*(50*t+7.5*(1-np.exp(-t*38))))*np.exp(-t*8.5))*1.7)*v
def oda(x,u=.9,m=.16):
    n=int(u*SR);r=[suz(rg.normal(0,1,n)*np.exp(-np.arange(n)/SR*6.9/u),lo=300,hi=6500)for _ in(0,1)]
    y=np.stack([fftconvolve(x[i],r[i])[:x.shape[1]]for i in(0,1)]);return x+y/(np.abs(y).max()+1e-9)*np.abs(x).max()*m*1.6
class Kayit:
    def __init__(s,sure):s.L=int(sure*SR);s.b=np.zeros((2,s.L+3*SR))
    def koy(s,x,t,g=1,pan=0,ins=.004):
        i=max(0,int((t+rg.normal(0,ins))*SR));n=min(len(x),s.b.shape[1]-i);s.b[0,i:i+n]+=x[:n]*g*np.cos((pan+1)*np.pi/4)*1.41;s.b[1,i:i+n]+=x[:n]*g*np.sin((pan+1)*np.pi/4)*1.41
    def dongu(s):
        """kuyruğu başa katlar: dikişsiz döngü"""
        o=s.b[:,:s.L].copy();k=s.b[:,s.L:];o[:,:k.shape[1]]+=k;o=oda(np.concatenate([o[:,-SR:],o],1))[:,SR:]
        o=np.stack([(lambda c:c-.72*suz(c,hi=190,o=1)+.35*suz(c,lo=1800,o=1))(suz(c,lo=60))for c in np.concatenate([o,o],1)])[:,s.L:];o/=np.sqrt((o**2).mean())/.13;return np.tanh(o*1.1)*.86
def oku(sat):
    """'D5 - B4 .' -> (yer,süre,nota); - uzatır, . susar"""
    o=[];i=0
    for b in sat:
        for x in b.split():
            if x=='-':
                if o:o[-1][1]+=1
            elif x!='.':o.append([i,1,midi(x)])
            i+=1
    return o,i
# --- besteler: hepsi majör, dörtlük ölçü, neşeli. Süsleme, darbuka, makam yok.
KOY=("E5 . G5 . A5 - G5 .|E5 . D5 . C5 - - .|A5 . A5 . C6 - A5 .|G5 - D5 - - - . .|E5 . G5 . A5 - G5 .|E5 . D5 . C5 - - .|F5 . A5 . G5 - D5 .|C5 - - - . . . .|"
"A5 - - C6 A5 - F5 .|G5 - - E5 G5 - . .|A5 - - C6 A5 - F5 .|G5 - - - . . . .|F5 . F5 . A5 - F5 .|E5 . E5 . A5 - E5 .|D5 . F5 . D5 . B4 .|G5 - - - . . . .").split('|')
KOYA="C Am F G C Am F,G C F C F C Dm Am F,G G".split()
CARSI=("A4 . C5 . F5 . E5 D5|. C5 . D5 . . A4 .|Bb4 . D5 . G5 . F5 D5|. E5 . C5 . . . .|A4 . C5 . F5 . E5 D5|. C5 . D5 . . F5 .|G5 . F5 . D5 . E5 .|F5 - . C5 F5 . . .|"
"D5 . F5 . Bb5 . A5 G5|. E5 . G5 . . E5 .|C5 . E5 . A5 . G5 E5|. F5 . D5 . . A4 .|Bb4 . D5 . G5 . F5 .|E5 . D5 . C5 . Bb4 .|A4 C5 F5 . C5 . F5 .|G5 . E5 . C5 . . .").split('|')
CARSIA="F Dm Gm C F Dm Gm,C F Bb C Am Dm Gm C F C".split()
TRAFIK=("F#5 . F#5 E5 . F#5 . A5|. E5 . C#5 . . E5 .|B4 . B4 C#5 . E5 . B4|. C#5 . A4 . . . .|F#5 . F#5 E5 . F#5 . A5|. E5 . C#5 . . E5 .|B5 . A5 G#5 . E5 . G#5|A5 - - . . . . .|"
"A5 - - F#5 - - D5 -|B5 - - G#5 - - E5 -|G#5 - - E5 - - C#5 -|A5 - - - . F#5 G#5 A5|A5 - - F#5 - - D5 -|B5 - - G#5 - - E5 -|C#6 - B5 - A5 - E5 -|B5 - - - . . . .").split('|')
TRAFIKA="D A E F#m D A E A D E C#m F#m D E A E".split()
DUGUN=("D5 . B4 D5 G5 - - .|F#5 . D5 F#5 A5 - - .|G5 . E5 G5 B5 - A5 G5|E5 - - - . . . .|D5 . B4 D5 G5 - - .|F#5 . D5 F#5 A5 - - .|G5 . E5 . F#5 . A5 .|G5 - - - . . . .|"
"E5 . E5 G5 - E5 - .|F#5 . F#5 A5 - F#5 - .|D5 . D5 F#5 - D5 - .|E5 . G5 . B5 - - .|C6 . A5 . E5 . C5 .|D5 . F#5 . A5 . C6 .|B5 - G5 - D5 - G5 -|A5 - - - . . . .").split('|')
DUGUNA="G D Em C G D C,D G C D Bm Em Am D G D".split()
def akor(a):r=midi(a[0]+(a[1]if len(a)>1 and a[1]in'#b'else'')+'3');k=a.endswith('m');return[r,r+(3 if k else 4),r+7]
def aralik(A,alt):return sorted((m-alt)%12+alt for m in A)
def parca(ad,ezgi,akorlar,sek,tur):
    nota,_=oku(ezgi);bar=8*sek;K=Kayit(2*16*bar);sal=.24*sek if tur in('koy','dugun')else 0   # salınımlı sekizlik
    Z=lambda q:q*sek+(sal if q%2==1 else 0)
    for g in(0,1):
        T0=g*16*bar
        for i,d,m in nota:
            q=i%8;t=T0+(i-q)*sek+Z(q);D=d*sek;v=1 if q==0 else .9 if q%2==0 else .8;B=i>=64
            if tur=='koy':
                K.koy(islik(m,D*.92,v),t,.34,-.08)
                if B or g:K.koy(marimba(m-12,D,v),t,.2,.3)
                if g:K.koy(celik(m+12,v*.5),t,.09,.4)
            elif tur=='carsi':
                K.koy(marimba(m,D,v),t,.42,-.1);K.koy(marimba(m+12,D,v*.4),t,.12,-.1)
                if B:K.koy(islik(m,max(D,sek*.9)*.9,v*.6),t,.16,.3)
                if g:K.koy(tel(m,D*.9,v*.7,.6,.99),t,.16,.35)
            elif tur=='trafik':
                K.koy(sentez(m,max(D*.9,sek*.7),v),t,.36,-.1)
                if B:K.koy(sentez(m-12,D*.9,v*.7),t,.16,.3)
                if g:K.koy(celik(m+12,v*.6),t,.11,.35);K.koy(marimba(m,D,v*.7),t,.14,.2)
            else:
                K.koy(pirinc(m,max(D*.85,sek*.6),v),t,.27,-.12);K.koy(pirinc(m-12,max(D*.85,sek*.6),v*.6),t,.13,.15)
                K.koy(celik(m+12,v*.6),t,.1,.35)
                if g:K.koy(islik(m,D*.9,v*.6),t,.15,.25)
        for b,al in enumerate(akorlar):
            t=T0+b*bar;P=[akor(x)for x in al.split(',')];A_=lambda q:P[0 if q<4 or len(P)<2 else 1]
            kok=lambda q:(lambda r:r-12 if r-12>=36 else r)(A_(q)[0])
            if tur=='koy':
                for q,v,y in((0,1,1),(2,.8,1),(3,.55,-1),(5,.55,-1),(6,.85,1),(7,.5,-1)):   # ukulele tarama
                    U=aralik(A_(q),67);U=[*U,U[0]+12]
                    for k,m in enumerate(U[::y]):K.koy(tel(m,sek*.9,v,.75,.986,False),t+Z(q)+k*.011,.1,.28,.001)
                for q,x in((0,0),(3,0),(4,7),(6,0)):K.koy(bas(kok(q)+x,sek*1.4,.9),t+Z(q),.38)
                K.koy(tekme(.7),t,.36,ins=0);K.koy(tekme(.55),t+Z(4),.34,ins=0)
                for q in(2,6):K.koy(sikirt(),t+Z(q),.26,.12);(g or b>7)and K.koy(alkis(.8),t+Z(q),.24,-.15)
            elif tur=='carsi':
                for q in(0,3,6)if b%2==0 else(1,4,6):
                    for k,m in enumerate(aralik(A_(q),60)):K.koy(tel(m,sek*1.1,.7,.45,.99),t+q*sek+k*.006,.12,.3,.001)
                for q,x in((0,0),(3,7),(4,7),(7,0)):K.koy(bas(kok(q)+x,sek*1.1,.9),t+q*sek,.38)
                for q in(0,4):K.koy(tekme(.6),t+q*sek,.32,ins=0)
                for q in(0,3,6)if b%2==0 else(2,5):K.koy(sikirt(.8),t+q*sek,.2,-.25)
                if g:
                    for q in(2,6):K.koy(alkis(.6),t+q*sek,.18,.15)
            elif tur=='trafik':
                for q in(0,1.5,3,4,5.5,7):K.koy(bas(kok(q)+(12 if q in(3,7)else 0),sek*.9,.9,True),t+q*sek,.3)
                for q in(1,3,5,7):
                    for m in aralik(A_(q),64):K.koy(sentez(m,sek*.5,.6),t+q*sek,.09,.3)
                for q in(0,2,4,6):K.koy(tekme(),t+q*sek,.4,ins=0)
                for q in(2,6):K.koy(trampet(),t+q*sek,.24);K.koy(alkis(),t+q*sek,.22,.1)
            else:
                for q in(1,3,5,7):
                    for k,m in enumerate(aralik(A_(q),67)):K.koy(tel(m,sek*.6,.8,.75,.986,False),t+Z(q)+k*.008,.11,.3,.001)
                for q,x in((0,0),(2,4 if not al.split(',')[0].endswith('m')else 3),(4,7),(6,9 if not al.split(',')[0].endswith('m')else 7))if len(P)<2 else((0,0),(2,7),(4,0),(6,7)):K.koy(bas(kok(q)+x,sek*1.6,.9),t+Z(q),.36)
                for q in(0,4):K.koy(tekme(.9),t+Z(q),.38,ins=0)
                for q in(2,6):K.koy(trampet(.8),t+Z(q),.2);K.koy(alkis(),t+Z(q),.3,.15);K.koy(alkis(.8),t+Z(q)+.012,.2,-.3)
            for q in range(8):K.koy(zil(.9 if q%2 else .45,.045 if q%2 else .025),t+Z(q),.13,-.25)
            if b%8==7:
                for q in(5,6,7,7.5):K.koy(trampet(.45+.12*(q-5)),t+q*sek,.2,.1)
            if b in(0,8):K.koy(suz(rg.normal(0,1,SR),lo=4500)*np.exp(-t_(1)*4.5),t,.09,.2)
    x=K.dongu();on=int(.25*SR);y=np.concatenate([x[:,-on:],x,x[:,:int(.6*SR)]],1);yaz(ad,y,96);return round(x.shape[1]/SR,5)
def yaz(ad,y,kb):
    y=np.clip(np.atleast_2d(y),-1,1);d=(y.T*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac',str(y.shape[0]),'-i','-','-b:a',f'{kb}k',os.path.join(KOK,ad+'.mp3')],input=d,check=True)
# --- efektler
def can(f,d,v=1,k=(1,2.76,5.4)):t=t_(d);return sum(np.sin(2*np.pi*f*q*t)*np.exp(-t*(5+4*i)/d*.9)/(i+1)for i,q in enumerate(k))*v
def tahta(f=320,v=1):t=t_(.16);return(np.sin(2*np.pi*f*t)*np.exp(-t*42)+.5*np.sin(2*np.pi*f*2.6*t)*np.exp(-t*60)+suz(rg.normal(0,1,len(t)),lo=500,hi=4000)*np.exp(-t*95)*.6)*v
def kat(*p):
    n=max(int(t*SR)+len(x)for t,x in p);o=np.zeros(n)
    for t,x in p:i=int(t*SR);o[i:i+len(x)]+=x
    return o
def cam(v=1):return kat(*[(q,can(rg.uniform(2300,5200),rg.uniform(.1,.3),v*rg.uniform(.3,.9),(1,1.53,2.31)))for q in np.sort(rg.uniform(0,.28,9))],(0,suz(rg.normal(0,1,int(.18*SR)),lo=3000)*np.exp(-t_(.18)*28)*.7*v))
def kay(f0,f1,d,v=1,sekil=np.sin):t=t_(d);f=f0*(f1/f0)**(t/d);return sekil(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*np.clip(t/d,0,1))**.5*v
def ses(f,d,form,v=1):
    """kaynak + ses yolu: miyav ve gıdaklama için"""
    n=int(d*SR);t=np.arange(n)/SR;ff=np.interp(t/d,np.linspace(0,1,len(f)),f);s=((np.cumsum(ff)/SR)%1)*2-1;o=np.zeros(n)
    for a in form:
        c=np.interp(t/d,np.linspace(0,1,len(a)),a);B=512;zi=None
        for i in range(0,n,B):
            w=2*np.pi*c[min(i,n-1)]/SR;q=.985;A=[1,-2*q*np.cos(w),q*q]
            if zi is None:zi=np.zeros(2)
            o[i:i+B]+=(r:=lfilter([1-q],A,s[i:i+B],zi=zi))[0];zi=r[1]
    return o*np.clip(t/.03,0,1)*np.clip((d-t)/.08,0,1)*v
def esinti(d,a,b,v=1):
    n=int(d*SR);x=rg.normal(0,1,n);o=np.zeros(n);z=np.zeros(2);B=256
    for i in range(0,n,B):
        c=a*(b/a)**(i/n);w=2*np.pi*c/SR;q=.96;y,z=lfilter([1-q],[1,-2*q*np.cos(w),q*q],x[i:i+B],zi=z);o[i:i+B]=y
    return o*np.sin(np.pi*np.arange(n)/n)*v
def korna(f,d,v=1):t=t_(d);x=sum(np.tanh(3*np.sin(2*np.pi*f*q*t))for q in(1,1.26));return suz(x,lo=250,hi=3200)*np.clip(t/.01,0,1)*np.clip((d-t)/.03,0,1)*v
def efektler():
    E={
    'kasa':kat((0,tahta(300)),(.02,tahta(460,.6)),(.03,can(784,.35,.45)),(.09,can(1175,.4,.4))),
    'cay':kat((0,can(2490,.5,.6,(1,1.51,2.42))),(.05,can(3130,.45,.5,(1,1.51,2.42))),(.0,tahta(900,.2))),
    'paket':kat((0,tahta(190,.9)),(.01,suz(rg.normal(0,1,int(.09*SR)),lo=300,hi=1800)*np.exp(-t_(.09)*45)*.6),(.04,can(988,.3,.45)),(.1,can(1318,.35,.4))),
    'altin':kat((0,can(1976,.16,.6,(1,2.01,3.02))),(.075,can(2637,.6,.7,(1,2.01,3.02)))),
    'carp':kat((0,dum(1.2)),(0,tahta(210,1.1)),(.05,tahta(330,.8)),(.1,tahta(260,.6)),(0,suz(rg.normal(0,1,int(.2*SR)),hi=1500)*np.exp(-t_(.2)*22)*.9)),
    'devril':kat(*[(q,tahta(rg.uniform(170,420),rg.uniform(.5,1)))for q in(0,.06,.13,.18,.27,.33,.44,.56)],(0,dum(.9)),(.3,dum(.5))),
    'cam':kat((0,cam()),(.12,cam(.7)),(.0,tahta(500,.4))),
    'koli':kat(*[(q,kat((0,tahta(rg.uniform(120,190),.9)),(0,suz(rg.normal(0,1,int(.1*SR)),lo=200,hi=1600)*np.exp(-t_(.1)*38)*.7)))for q in(0,.09,.19,.33)]),
    'pasta':kat((0,suz(rg.normal(0,1,int(.4*SR)),lo=120,hi=1100)*np.exp(-t_(.4)*11)*1.2),(0,dum(1)),(.07,kay(320,90,.25,.5)),(.18,suz(rg.normal(0,1,int(.2*SR)),lo=200,hi=900)*np.exp(-t_(.2)*20)*.8)),
    'tavuk':kat(*[(q,ses([480,760,620]if i<3 else[520,980,900,560],.09 if i<3 else.34,([900,1500],[2400,2900]),1.3))for i,q in enumerate((0,.13,.26,.4))]),
    'kedi':ses([520,780,820,700,430],.62,([600,1250,1100,500],[1700,2100,1900,1300]),1.4),
    'insan':ses([210,290,240,170],.3,([500,850,600],[1200,1500,1000]),1.5),
    'korna':kat((0,korna(392,.13)),(.18,korna(392,.36))),
    'cukur':kat((0,dum(1.3)),(.02,kay(180,60,.2,.8)),(.09,tahta(240,.7))),
    'dikkat':kat(*[(q,tahta(620+i*60,.5))for i,q in enumerate((0,.07,.14))],(0,kay(240,330,.2,.25))),
    'hali':kat(*[(i*.055,can(f,.5,.4))for i,f in enumerate((587,740,880,1175,1480))]),
    'uc':kat((0,esinti(.9,300,2600,5)),*[(i*.05,can(f,.45,.25))for i,f in enumerate((440,554,659,880,1109))]),
    'in':kat((0,esinti(.5,1800,260,4)),(.33,dum(.7))),
    'zafer':kat(*[(i*.085,marimba(midi(n),.5,1)+0)for i,n in enumerate(('C5','E5','G5','C6'))],*[(.255,celik(midi(n),.8))for n in('E6','G6','C7')],(.255,alkis(.7)),(.42,alkis(.5))),
    'kayip':kat(*[(q,marimba(midi(n),.6,1))for q,n in((0,'G4'),(.17,'E4'),(.34,'D4'),(.55,'C4'))],(.55,marimba(midi('C3'),.6,.9))),
    'paralar':kat(*[(q,can(rg.uniform(2300,3900),rg.uniform(.09,.2),rg.uniform(.4,.9),(1,1.51,2.42)))for q in np.cumsum(np.concatenate([np.linspace(.07,.032,14),np.full(28,.032),np.linspace(.034,.12,8)]))],(1.95,can(2637,.6,.9,(1,2.01,3.02)))),
    'sandik':kat((0,dum(1)),(0,tahta(150,1)),(.06,tahta(230,.6)),(.12,kay(180,420,.22,.25)),(.3,can(1568,.5,.3))),
    'yildiz':kat((0,can(1318,.5,.6)),(.05,can(1976,.6,.5))),
    'al':kat((0,can(2093,.12,.5,(1,2.01))),(.07,can(2637,.14,.5,(1,2.01))),(.14,can(3136,.5,.6,(1,2.01))),(.02,tahta(420,.5))),
    'tik':tahta(700,.7)}
    bas_=.3;s=np.zeros(int(bas_*SR));s[int(.1*SR):int(.1*SR)+40]=.9;h={}
    for k,x in E.items():
        x=x/np.abs(x).max()*.86;n=min(400,len(x)//4);x[-n:]*=np.linspace(1,0,n);h[k]=[round(len(s)/SR,4),round(len(x)/SR,4)];s=np.concatenate([s,x,np.zeros(int(.12*SR))])
    yaz('efekt',s,96);return h
if __name__=='__main__':
    os.makedirs(KOK,exist_ok=True)
    U={'koy':parca('koy',KOY,KOYA,60/112/2,'koy'),'carsi':parca('carsi',CARSI,CARSIA,60/118/2,'carsi'),'sehir':parca('sehir',TRAFIK,TRAFIKA,60/128/2,'trafik'),'dugun':parca('dugun',DUGUN,DUGUNA,60/124/2,'dugun')}
    json.dump({'dongu':U,'efekt':efektler()},open(os.path.join(KOK,'ses.json'),'w'));print(U)
