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
def klarnet(m,d,v=1,kay=True):
    n=int((d+.08)*SR);t=np.arange(n)/SR;f=hz(m)*(1-(.035*np.exp(-t/.035)if kay else 0))*(1+.006*np.sin(2*np.pi*5.4*t)*np.clip((t-.12)/.2,0,1));ph=2*np.pi*np.cumsum(f)/SR
    x=sum(a*np.sin(k*ph)for k,a in((1,1),(2,.12),(3,.55),(4,.1),(5,.32),(7,.18),(9,.09))if hz(m)*k<9000)+suz(rg.normal(0,.05,n),lo=1500,hi=5000)
    e=np.clip(t/.025,0,1)*np.where(t>d-.02,np.exp(-(t-d+.02)/.03),1);return suz(x,hi=3800)*e*v*.42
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
def parmakzil(v=1):t=t_(.5);return sum(np.sin(2*np.pi*f*t)for f in(2890,4310,5720,7440))*np.exp(-t*11)*v*.12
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
KOY=("D5 - B4 C5 D5 - G5 -|F#5 E5 D5 C5 B4 - A4 -|G4 A4 B4 C5 D5 - E5 D5|C5 B4 A4 B4 G4 - - .|D5 - B4 C5 D5 - G5 -|F#5 E5 D5 E5 F#5 - G5 -|A5 G5 F#5 E5 D5 C5 B4 A4|G4 - B4 A4 G4 - - .|"
"E5 - E5 D5 C5 - C5 B4|A4 B4 C5 D5 E5 - - .|D5 - D5 C5 B4 - B4 A4|G4 A4 B4 C5 D5 - - .|C5 E5 G5 E5 C5 - D5 E5|B4 D5 G5 D5 B4 - C5 D5|A4 C5 B4 A4 F#4 - A4 -|G4 - D5 - G4 - - .").split('|')
KOYA="G D G G G D D G C Am G G C G D G".split()
CARSI=("A4 - Bb4 A4 G4 F#4 G4 -|A4 - - Bb4 A4 G4 F#4 Eb4|F#4 - G4 F#4 Eb4 D4 Eb4 -|D4 - - . D4 F#4 G4 A4|A4 - Bb4 A4 G4 F#4 G4 -|D5 C5 Bb4 A4 Bb4 - A4 -|G4 A4 G4 F#4 Eb4 F#4 Eb4 D4|D4 - - - . . A4 C5|"
"D5 - D5 Eb5 D5 C5 Bb4 -|C5 - C5 D5 C5 Bb4 A4 -|Bb4 - Bb4 C5 Bb4 A4 G4 -|A4 - - Bb4 A4 - - .|G4 Bb4 A4 G4 F#4 A4 G4 F#4|Eb4 G4 F#4 Eb4 D4 - F#4 A4|Bb4 A4 G4 F#4 G4 F#4 Eb4 F#4|D4 - D4 - D4 - - .").split('|')
CARSIA="D D Cm D D Gm Cm D Gm Cm Gm D Gm D Cm D".split()
TRAFIK=("E4 . E4 G4 . A4 . B4|D5 . B4 A4 . G4 A4 .|E4 . E4 G4 . A4 . B4|A4 G4 E4 . D4 . E4 .|E4 . E4 G4 . A4 . B4|E5 . D5 B4 . A4 B4 .|G4 . A4 B4 . D5 . B4|E4 - - . E5 - - .|"
"C5 - - B4 C5 - E5 -|D5 - - B4 G4 - A4 -|B4 - - A4 B4 - D5 -|E5 - - - D5 B4 A4 G4|C5 - - B4 C5 - E5 -|D5 - - E5 D5 - B4 -|A4 . B4 A4 . G4 . F#4|E4 . E4 . E4 - - .").split('|')
TRAFIKA="Em Em Em Em Em Em G Em C G Em Em C G D Em".split()
DUGUN=("G4 - C5 - E5 - D5 C5 B4|C5 - D5 - E5 - C5 - .|F5 - E5 - D5 - C5 B4 A4|B4 - C5 - D5 - G4 - .|G4 - C5 - E5 - D5 C5 B4|E5 - F5 - G5 - E5 - .|A5 - G5 - F5 - E5 D5 B4|C5 - G4 - C5 - - - .|"
"E5 - E5 - E5 - F5 E5 D5|D5 - D5 - D5 - E5 D5 C5|C5 - C5 - C5 - D5 C5 B4|A4 - B4 - C5 - D5 - .|A5 - A5 - G5 - F5 E5 F5|G5 - G5 - F5 - E5 D5 E5|F5 - D5 - B4 - G4 A4 B4|C5 - E5 - C5 - - - .").split('|')
DUGUNA="C C F G C C G C C G Am F F C G C".split()
def akor(a):r=midi(a[0]+(a[1]if len(a)>1 and a[1]in'#b'else'')+'3');k=a.endswith('m');return[r,r+(3 if k else 4),r+7]
def parca(ad,ezgi,akorlar,sek,tur):
    nota,_=oku(ezgi);bn=len(ezgi[0].split());bar=bn*sek;K=Kayit(2*16*bar)
    for g in(0,1):
        T0=g*16*bar
        for i,d,m in nota:
            t=T0+i*sek;D=d*sek;vur=1 if i%bn==0 else .86 if i%2==0 else .74
            if tur=='koy':
                K.koy(tel(m,D*.95,vur,.55),t,.34,-.15)
                if D>sek*1.5:K.koy(tel(m+2,.05,.4,.6),t-.045,.16,-.15)
                if g:K.koy(tel(m-12,D*.9,vur*.7,.35),t+.008,.22,.3);K.koy(klarnet(m,D*.9,.5),t,.15,.35)
            elif tur=='carsi':
                K.koy(tel(m,D*.95,vur,.3),t,.36,-.1);K.koy(tel(m-12,D*.9,vur*.6,.2),t+.006,.2,-.1)
                if D>sek*2.5:
                    for q in range(1,int(D/(sek/2))):K.koy(tel(m,sek*.45,.45,.35),t+q*sek/2,.2,-.1)
                if g:K.koy(klarnet(m+12 if m<70 else m,D*.95,.6),t,.17,.35)
            elif tur=='trafik':
                K.koy(sentez(m,D*.9,vur),t,.34,-.12)
                if g:K.koy(sentez(m+12,D*.8,vur*.6),t+sek*.02,.16,.3);K.koy(tel(m,D*.8,vur*.7,.8),t,.17,.3)
            else:
                K.koy(klarnet(m,D*.93,vur*.95),t,.36,-.1)
                if D>sek*1.5:K.koy(klarnet(m+2,.05,.5,False),t-.05,.18,-.1)
                if g:K.koy(tel(m,D*.9,vur*.7,.6),t,.2,.35)
        for b,a in enumerate(akorlar):
            t=T0+b*bar;A=akor(a);r=A[0]-12 if A[0]-12>=36 else A[0]
            dol=b%4==3
            if tur=='dugun':
                for q in(0,4):K.koy(bas(r,sek*1.8),t+q*sek,.42)
                K.koy(bas(r+7,sek*1.5),t+6*sek,.34)
                for q in(1,3,5,7,8):
                    for m in A:K.koy(tel(m+12,sek*.5,.5,.5),t+q*sek,.07,.25)
                for q,x in((0,dum(1)),(2,tek(.8)),(4,dum(.8)),(6,tek(1)),(7,tek(.6)),(8,tek(.75))):K.koy(x,t+q*sek,.36,.05)
                for q in range(9):K.koy(zil(.5 if q%2 else .8,.035),t+q*sek,.1,-.35)
                K.koy(alkis(),t+2*sek,.16,.2);K.koy(alkis(),t+6*sek,.2,-.2)
                if g:K.koy(parmakzil(),t,.3,.4);K.koy(parmakzil(.7),t+4*sek,.25,.4)
            else:
                e=tur=='trafik'
                for q,m,v in(((0,r,1),(1.5,r,.6),(3,r,.8),(4,r,.9),(5.5,r+7,.6),(7,r+12,.6))if e else((0,r,1),(3,r+7,.6),(4,r,.9),(6,r+7,.7))):K.koy(bas(m,sek*1.3,v,e),t+q*sek,.34 if e else .44)
                for q in(1,3,5,7)if tur!='carsi'else(2,6):
                    for m in A:K.koy(sentez(m+12,sek*.5,.5)if e else tel(m+12,sek*.55,.5,.45),t+q*sek,.07,.28)
                if e:
                    for q in(0,2,4,6):K.koy(tekme(),t+q*sek,.4,ins=0)
                    for q in(2,6):K.koy(alkis(),t+q*sek,.3)
                    for q in range(8):K.koy(zil(.9 if q%2 else .5,.05 if q%2 else .025),t+q*sek,.16,.2)
                    if g:
                        for q in(1.5,3,5.5):K.koy(tek(.5),t+q*sek,.18,-.35)
                elif tur=='carsi':
                    for q,x in((0,dum(1)),(1,tek(.9)),(3,tek(1)),(4,dum(.9)),(6,tek(.95))):K.koy(x,t+q*sek,.38,.05)
                    for q in(2,2.5,5,5.5,7,7.5)if g else(2.5,5.5,7):K.koy(tek(.35),t+q*sek,.24,.15)
                    for q in(1,3,6)if g else(6,):K.koy(parmakzil(.8),t+q*sek,.3,.45)
                else:
                    for q,x in((0,dum(1)),(2,tek(.7)),(3,dum(.6)),(4,dum(.9)),(6,tek(.8))):K.koy(x,t+q*sek,.34)
                    for q in range(8):K.koy(zil(.8 if q%2 else .45,.04),t+q*sek,.13,-.3)
                    if g:
                        for q in(2,6):K.koy(alkis(.8),t+q*sek,.18,.2)
                if dol:
                    for q in(6,6.5,7,7.5):K.koy(tek(.5+.12*(q-6)*2),t+q*sek,.24,.1)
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
    'zafer':kat(*[(q,tel(midi(n),d,1,.6))for q,n,d in((0,'D5',.12),(.13,'G5',.12),(.26,'B5',.12),(.39,'D6',.7),(.39,'B5',.7),(.39,'G5',.7))],(0,dum(.8)),(.13,tek(.7)),(.26,tek(.8)),(.39,dum(1)),(.39,parmakzil(2)),(.39,alkis(.8)),(.55,alkis(.6)),(.7,alkis(.6))),
    'kayip':kat(*[(q,klarnet(midi(n),d,1))for q,n,d in((0,'E5',.2),(.24,'Eb5',.2),(.48,'D5',.2),(.72,'C#5',.65))]),
    'yildiz':kat((0,can(1318,.5,.6)),(.05,can(1976,.6,.5))),
    'al':kat((0,can(2093,.12,.5,(1,2.01))),(.07,can(2637,.14,.5,(1,2.01))),(.14,can(3136,.5,.6,(1,2.01))),(.02,tahta(420,.5))),
    'tik':tahta(700,.7)}
    bas_=.3;s=np.zeros(int(bas_*SR));s[int(.1*SR):int(.1*SR)+40]=.9;h={}
    for k,x in E.items():
        x=x/np.abs(x).max()*.86;n=min(400,len(x)//4);x[-n:]*=np.linspace(1,0,n);h[k]=[round(len(s)/SR,4),round(len(x)/SR,4)];s=np.concatenate([s,x,np.zeros(int(.12*SR))])
    yaz('efekt',s,96);return h
if __name__=='__main__':
    os.makedirs(KOK,exist_ok=True)
    U={'koy':parca('koy',KOY,KOYA,60/116/2,'koy'),'carsi':parca('carsi',CARSI,CARSIA,60/122/2,'carsi'),'sehir':parca('sehir',TRAFIK,TRAFIKA,60/132/2,'trafik'),'dugun':parca('dugun',DUGUN,DUGUNA,.205,'dugun')}
    json.dump({'dongu':U,'efekt':efektler()},open(os.path.join(KOK,'ses.json'),'w'));print(U)
