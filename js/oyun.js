{
const $=i=>document.getElementById(i),cv=$('cv'),c=cv.getContext('2d'),TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

const ROAD=3,FRUIT=['#e23b2e','#f58a1f','#7b3fa0','#f7cf2d','#5fa83a'];
const price=()=>Math.round((5+.5*save.tezgah)*AYAK[save.ayak].kat),paraDeg=()=>Math.max(1,Math.round(price()/5));

/* ---------- Kayıt ---------- */
let save={money:0,halat:0,kasa:0,miknatis:0,basla:0,tezgah:0,ayak:0,turbo:0,hali:1,ucus:0,toplam:0,seviye:[1,1,1,1],rekor:[0,0,0,0],mute:false};
try{Object.assign(save,JSON.parse(localStorage.getItem('devrilmesin1')||'{}'))}catch(e){}
/* eski bölümlü sürümün yıldızları (stars) kayıtta durur ama kullanılmaz */
/* s16: Denge ve Kazanç 5 büyük adımdan 20 küçük adıma geçti */
if(!save.s16){save.halat=Math.min(20,save.halat*4);save.tezgah=Math.min(20,save.tezgah*4);save.s16=1}
/* s18: puan artık taşınan yükten gelir, eski rekorlar kıyaslanamaz; saklanır ama yarışmaz */
if(!save.s18){save.eskiRekor=save.rekor;save.rekor=[0,0,0,0];save.s18=1}
/* araçlar kalktı: ödenen para geri verilir */
if(save.arac){save.money+=save.arac>1?4400:900;save.iade=1}delete save.arac;
/* s19: sapanla kalkış kalktı, parası iade. Herkes eski ayakkabıyla koşarak başlar: ayaktakinin parası da iade, isteyen yeniden alır. Tutuş 20 küçük adıma geçti */
if(!save.s19){for(let i=0;i<(save.kalkis||0);i++)save.money+=anaFiyat(i);for(let i=1;i<=(save.ayak||0);i++)save.money+=AYAK[i].fiyat;save.ayak=0;save.kasa=Math.min(20,(save.kasa||0)*4);save.s19=1}delete save.kalkis;
/* s23: her oyunda 50 bölüm; yildiz[dünya][bölüm-1] = 0-3 */
if(!Array.isArray(save.yildiz)||save.yildiz.length!==4)save.yildiz=[[],[],[],[]];
if(!Array.isArray(save.seviye))save.seviye=[1,1,1,1];
if(!Array.isArray(save.rekor))save.rekor=[0,0,0,0];
const store=()=>{try{localStorage.setItem('devrilmesin1',JSON.stringify(save))}catch(e){}};

/* ---------- Ses (js/ses.js) ---------- */
const cal=(...a)=>self.Ses&&Ses.cal(...a),wake=()=>self.Ses&&Ses.uyan();
const EZGI={kasa:'koy',cay:'carsi',motor:'sehir',pasta:'dugun'},ALMA={kasa:'kasa',cay:'cay',motor:'paket',pasta:'altin'},DOK={kasa:'devril',cay:'cam',motor:'koli',pasta:'altin'};
/* titreşim: iPhone tarayıcısı izin vermez, orada düğmesi de gizlenir */
const TIT=!!navigator.vibrate,titre=d=>{if(TIT&&!save.titresiz)try{navigator.vibrate(d)}catch(e){}};
/* her yükte ses gamda bir basamak yükselir */
const sPick=n=>cal(ALMA[L.tur],{hiz:2**([0,2,4,7,9][n%5]/12+Math.min(Math.floor(n/5),2)*.18-.1),ses:.8});
const sCrash=()=>cal(DOK[L.tur],{kis:1});
const sWin=()=>cal('zafer',{kis:1});
const VURUS={tavuk:'tavuk',kedi:'kedi',yaya:'insan',dans:'insan',araba:'korna',taksi:'korna',dolmus:'korna'};

/* ---------- Dünya ---------- */
let mode='menu',B=.8,W=0,H=0,U=0,hor=0,s0=0,camH=0;
/* Yük büyüdükçe kamera yükselir (yuk: 0-1), yolun ilerisi kasaların üstünden görünür */
let yuk=0,menuH=0;const GORUS=7;
function bak(){const m=mode==='menu';B=m?clamp((H-(menuH||350)-4)/H,.3,.62):lerp(.81,.84,yuk);hor=H*(m?B*.5:lerp(.23,.17,yuk));camH=(H*B-hor)/s0}
function size(){const d=Math.min(devicePixelRatio||1,2),r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);U=Math.min(W,H*.62);s0=U*.135;bak()}
const ro=new ResizeObserver(size);ro.observe(cv);size();
const rng=s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0),((s^s>>>13)>>>0)/4294967296);
let L,li=0,g,bo=1; /* bo: bölüm, 0 ise sonsuz koşu */
const gecti=w=>save.yildiz[w].filter(y=>y).length,sira=w=>Math.min(BOLUM,gecti(w)+1);
const GIT={tavuk:1.7,yaya:1.05,kedi:2.5,dans:1.3}; /* yolda sağa sola yürüyenler */
const EN={saman:1,tabla:1.05,araba:1.15,taksi:1.15,dolmus:1.25,masa:1.05,kedi:.7,saksi:.75}; /* çarpma yarıçapı, yoksa .82 */
const SOZ={tavuk:'Gıt gıt gıdak!',yaya:'Önüne baksana!',kedi:'Miyaaav!',araba:'Daaat!',taksi:'Daaat!',dolmus:'Daaat!',dans:'Eyvah!',tabla:'Tezgâhım!'};
function build(w){
 li=w;L=bo?bolum(w,bo):kosu(w);const uc=!!self.UC;if(self.UC)UC.goster(uc);
 g={uc,z:0,x:0,tx:0,vx:0,l:0,lv:0,dam:0,hava:0,h:0,st:yeniYuk(),it:[14,18,22].map((z,j)=>({k:'kasa',z,x:0,f:j+2})),pr:[],pz:2,bits:[],txt:[],t:0,sp:0,hurt:0,shake:0,over:0,pop:0,curve:0,drag:false,warn:0,
  son:36,k0:0,eski:-99,puan:0,top:0,para:0,flas:0,hal:Math.random()<HALI.sans,yeni:0,fir:0,can:3,trb:0,turbo:0,tam:AYAK[save.ayak].hak};
}
/* uçarken ve fırlarken engele takılmaz */
const serbest=()=>g.hava>0||g.fir>0;
const yeniYuk=()=>Array.from({length:Math.max(L.bas||0,2+save.basla+AYAK[save.ayak].yuk)},(_,i)=>i%5);
const oran=()=>clamp((g.z-g.k0)/(L.len-g.k0),0,1),skor=()=>Math.floor(g.z/10)+g.puan;
/* yol sürekli önümüzde kurulur, geride kalan silinir */
function uret(){
 if(!g.uc)for(;g.pz<g.z+94;g.pz+=L.sik?3.7:4.5)for(const e of[-1,1]){if(L.sik)g.pr.push({z:g.pz,x:e*(ROAD+2.35),k:L.props[Math.floor(Math.random()*L.props.length)],q:1.15,c:Math.floor(Math.random()*5),e});else if(Math.random()<.8)g.pr.push({z:g.pz+Math.random()*3,x:e*(ROAD+1.5+Math.random()*Math.random()*13),k:L.props[Math.floor(Math.random()*L.props.length)],q:.8+Math.random()*.5,c:Math.floor(Math.random()*5),e})}
 if(g.pr.length&&g.pr[0].z<g.z-12)g.pr=g.pr.filter(o=>o.z>g.z-6);
 if(mode!=='play')return;
 if(g.it[0]&&g.it[0].z<g.z-40)g.it=g.it.filter(o=>o.z>g.z-32);
 const r=Math.random,yol=L.serit?x=>Math.round(x/2)*2:x=>x,a=1-L.akis;
 for(;g.son-g.z<105;g.son+=L.gap){
  const z=g.son,q=g.z+(z-g.z)/a,ara=q>L.len-14&&(L.b||q<L.len+L.gap/a*.4+10);
  let ox=yol((r()*2-1)*(L.serit?2.9:2.1));const side=ox>0?-1:ox<0?1:r()<.5?-1:1,d=r()<.5?-1:1;
  if(!ara){ /* durağın önü ve ardı boş kalır, nefes alınır */
   const k=L.obs[Math.floor(r()*L.obs.length)];
   g.it.push({k,z,x:ox,d:k==='taksi'?side:d,hx:ox,c:Math.floor(r()*5)});
   if(r()<L.cift)g.it.push(L.serit?{k:'araba',z:z+1,x:ox?-ox:2*side,d,hx:0,c:Math.floor(r()*5)}:{k:L.obs.find(q=>GIT[q]===undefined)||'kaya',z:z+1,x:clamp(ox+side*4,-2.5,2.5),d,c:2});
  }
  const cx=clamp(yol(r()<.25?ox:side*(.6+r()*1.7)),-2.3,2.3),m=r()<Math.min(.75,L.u*.13)?0:r()<.5-L.u*.1?2:1;
  for(let j=0;j<m;j++)g.it.push({k:'kasa',z:z+L.gap*.45+j*2.6,x:cx,f:Math.floor(r()*5)});
  /* yolda para dizisi: hem kazandırır hem güvenli yolu gösterir */
  if(r()<.6)for(let j=0,q=L.gap*.45+m*2.6+1;j<5&&q<L.gap*.95;j++,q+=1.7)g.it.push({k:'para',z:z+q,x:cx});
  if(g.hal&&!ara&&oran()>.15){g.hal=false;g.it.push({k:'hali',z:z+L.gap*.78,x:(r()*2-1)*1.4})}
 }
}
/* üç can: kule devrilince biri gider. Pastada can yok, devrilen pasta biter */
const canYaz=()=>{$('can').textContent=L.tur==='pasta'?'':'♥'.repeat(Math.max(0,g.can))+'♡'.repeat(3-Math.max(0,g.can))};
const bolYaz=()=>$('bol').textContent=L.b?'Bölüm '+L.b+(CESIT[L.cesit].ad?' · '+CESIT[L.cesit].ad:'')+(g.tam?' · 1 hak':''):L.d+1+'. durağa'+(L.d+1===hedefDurak(save.seviye[li])?' ⚑':'')+(g.tam?' · 1 hak':'');
/* durak: yük teslim edilir, para ve puan yazılır, yol yenilenir ve hızlanır */
function durak(){
 const n=g.st.length,kt=kuleKat(n),p=Math.round(n*price()*(1+kt)/2);g.top+=n;g.para+=p;g.puan+=Math.round(n*10*kt);save.toplam+=n;save.money+=p;store();
 say(n?'+'+Math.round(n*10*kt)+' puan'+(kt>1?' ×'+String(kt).replace('.',','):''):'Yük yoktu!',n?'#ffe14d':'#fff');titre(25);if(n)cal('zafer',{ses:.7});
 spill(Math.min(n,5),Math.random()<.5?1:-1);g.st=yeniYuk();g.l*=.3;g.lv*=.3;g.pop=1;
 L.d++;g.eski=g.k0=L.len;zorluk(yerSec(L),L.d);L.len+=durakBoy(L);g.hal=Math.random()<HALI.sans;g.flas=1;g.tam=AYAK[save.ayak].hak;g.pr=[];g.pz=g.z;
 /* seviye: hedef durağa varınca ödül */
 if(L.d>=hedefDurak(save.seviye[li])){const o=hedefOdul(save.seviye[li]);save.seviye[li]++;g.para+=o;save.money+=o;g.sev=(g.sev||0)+1;store();say(save.seviye[li]+'. seviye! +'+o+' lira','#7fe3f0');cal('yildiz',{sonra:.3})}
 bolYaz();
}
const curveAt=z=>L.curve*Math.sin(z*.021)*(z<40?z/40:1);

/* ---------- Kurallar ---------- */
function spill(k,dir,pasta){
 k=Math.min(k,g.st.length);const bh=boxH();
 for(let i=0;i<k;i++){const N=g.st.length,f=g.st.pop(),y=kule()?g.st.length*bh:s0*1.1;g.bits.push({f,pasta,l:g.l,i:g.st.length,N:Math.max(N,i?g.bits.at(-1).N:0),dir,x:W/2+(g.x-cam())*s0+dir*20,y:baseY()-y-bh,vx:dir*(90+Math.random()*190)+(Math.random()-.5)*90,vy:-120-Math.random()*230,a:0,va:dir*(3+Math.random()*7),t:0})}
}
/* tek seferde tek yazı: yenisi eskisinin yerine geçer, üst üste binmez */
const say=(s,col='#fff')=>{g.txt=[{s,col,t:0}]};
/* parmak: yolun kenarında da kaydırdığı kadar yükü düzeltir */
const kay=d=>{const t=clamp(g.tx+d,-2.65,2.65);g.tas=(g.tas||0)+d-(t-g.tx);g.tx=t};
function step(dt){
 g.t+=dt;if(g.san)g.san+=dt;g.hurt=Math.max(0,g.hurt-dt*(1+L.u*.15));g.shake=Math.max(0,g.shake-dt*2.4);g.pop=Math.max(0,g.pop-dt*5);g.flas=Math.max(0,g.flas-dt*2.2);
 for(const b of g.bits){b.t+=dt;b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt;if(b.y>H*(B+.04)&&b.vy>0&&b.t<1.2){b.vy*=-.35;b.vx*=.6;b.va*=.5}}
 g.bits=g.bits.filter(b=>b.t<1.6);for(const t of g.txt)t.t+=dt;g.txt=g.txt.filter(t=>t.t<1);
 const run=mode==='play'||mode==='menu';if(mode==='play'){L.b?bolumZor(L,oran()):zorluk(L,L.d+oran());g.son+=g.sp*L.akis*dt}uret();
 const want=run?(g.fir>0?2.1:g.hava>0?1.35:1)*L.speed*(g.hurt>.5?.55:1):0;
 g.sp+=(want-g.sp)*Math.min(1,dt*(run?2.2:3.5));const pz=g.z;g.z+=g.sp*dt;g.curve=curveAt(g.z);
 if(mode==='menu'){g.tx=Math.sin(g.t*.9)*1.1;while(g.st.length<8)g.st.push(g.st.length%5)}
 const v0=g.vx,x0=g.x;/* vi: parmağın istediği hız. Yol kenarında da sayılır ki orada yük düzeltilebilsin */
 g.vi=(g.vi||0)+(clamp((g.tx-g.x)*8,-10,10)-(g.vi||0))*Math.min(1,dt*11);g.x=clamp(g.x+g.vi*dt,-2.65,2.65);g.vx=dt>0?(g.x-x0)/dt:0;
 const n=g.st.length;
 if(mode==='play'){
  const D=DENGE(L.tur,n,L.b?L.zor*(L.tur==='pasta'?5.6:9):L.d+oran(),save.halat,L.has),q=serbest()?.15:1,r=Math.sin(g.t*.83+1)*.6+Math.sin(g.t*1.37)*.4;
  /* Denge: parmak yükün yattığı yanın tersine kaydığı an düzelme hakkı birikir (g.hak). Hak bitene kadar yük ortaya döner ve
     bu sırada hiçbir şey onu geri yatıramaz; hak yalnız gerçek parmak yolundan gelir, hızından değil. Aynı yana gitmek hakkı siler ve yükü yatırır */
  const dp=g.tx-(g.txo??g.tx)+(g.tas||0),l0=g.l;g.tas=0;
  if(dp*g.l<0)g.hak=Math.min(Math.abs(g.l)+.15,(g.hak||0)+Math.abs(dp)*DUZ[0]*(1+Math.abs(g.l)));else if(dp)g.hak=Math.max(0,(g.hak||0)-Math.abs(dp)*DUZ[0]);
  /* düzelten koşu sürdükçe yük ortada kalır: aynı kaydırma onu öbür yana devirmez */
  if(g.hak>0)g.kor=Math.sign(dp)||g.kor;else if(dp&&g.duz>0){if(dp*g.kor>0)g.duz=.8;else g.kor=0}
  if(g.hak>0&&Math.abs(g.l)>.04){g.duz=.8;if(g.lv*g.l>0)g.lv*=Math.exp(-dt*45);g.lv-=(DUZ[1]*g.l+DUZ[2]*g.lv)*dt;const y=g.l+g.lv*dt;g.hak-=Math.max(0,Math.abs(l0)-Math.abs(y));if(g.hak<=0||y*g.l<=0){g.hak=0;g.lv*=.15}}
  else{g.hak=0;g.duz=Math.max(0,(g.duz||0)-dt);
   g.lv+=(-D.dur*g.l*(1-g.duz/.8)-1.3*g.lv+(g.duz>.35?0:clamp(g.vx,-3.6,3.6)*D.it*q)+(r*D.ruz-g.curve*D.it*1.1)*q*(1-g.duz/.8))*dt;}
  /* yük insanın yetişeceği hızla yatar: eli duran da en az bir saniyeye yakın zaman bulur; yattığı yana koşan daha hızlı devirir */
  {const m=g.vx*g.l>0&&Math.abs(g.vx)>.6?2.4:1.35;if(Math.abs(g.l)>.3&&g.lv*g.l>0&&Math.abs(g.lv)>m)g.lv=Math.sign(g.lv)*m}
  /* rüzgâr: esip durur, her esişte yön değiştirebilir; yükü olan herkesi iter */
  if(L.ruzgar&&!(g.hak>0)){const e=Math.sin(g.t*1.15-1.2),y=Math.sin(Math.floor((g.t*1.15-1.2)/(Math.PI*2))*7.3+L.b)>0?1:-1;g.es=e>0?y*e*e:0;g.lv+=g.es*L.ruzgar*Math.min(1,.35+n*.07)*q*(1-(g.duz||0)/.8)*dt}
 }else g.lv+=(-24*g.l-1.25*g.lv-(g.vx-v0)/Math.max(dt,.001)*.2)*dt;
 g.l+=g.lv*dt;g.txo=g.tx;
 /* uçuş: engellere takılmaz, yük durulur, yükler uzaktan gelir */
 if(g.fir>0){g.fir=Math.max(0,g.fir-dt);g.l*=1-dt*3;if(!g.fir){g.hurt=.6;g.turbo=0}}
 if(g.hava>0){g.hava-=dt;g.l*=1-dt*2.5;if(g.hava<=0){g.hava=0;g.hurt=.49;cal('in',{ses:.8})}}
 g.h+=((g.hava>.3?1:0)-g.h)*Math.min(1,dt*7);
 if(!n&&L.tur!=='pasta'){const e=Math.exp(-dt*(kule()?12:7));g.l*=e;g.lv*=e}
 yuk+=((kule()?clamp((n-3)/9,0,1):1)-yuk)*Math.min(1,dt*2);bak();
 if(mode==='menu'){g.l=clamp(g.l,-.55,.55);return}
 if(mode!=='play')return;
 if(Math.abs(g.l)>((save.ogren||0)<5?.45:.68)&&g.t-g.warn>1.6&&(n>2||!kule())){g.warn=g.t;if((save.ogren||0)<5){save.ogren=(save.ogren||0)+1;say(g.l>0?'Sola kay, düzelt!':'Sağa kay, düzelt!','#ffe14d')}else say('Dikkat!','#ffe14d');cal('dikkat',{ses:.7})}
 if(L.tur==='pasta'&&Math.abs(g.l)>DEV(L.tur)){finish();return}
 if(L.tur==='cay'&&Math.abs(g.l)>.7&&n){g.dam+=dt;if(g.dam>.4){g.dam=0;spill(1,Math.sign(g.l));cal('cam',{ses:.45,hiz:1.2})}}
 if(Math.abs(g.l)>DEV(L.tur)&&n){const d=Math.sign(g.l);spill(n,d);g.can--;canYaz();if(g.can<=0){finish();return}g.l=d;g.lv=0;g.hurt=1;g.shake=1;say(L.tur==='cay'?'Hepsi döküldü!':'Kule devrildi!','#ff6a55');titre(90);sCrash()}
 for(const o of g.it){
  o.z+=g.sp*L.akis*dt;if(o.k==='taksi'&&o.z-g.z<21)o.x+=clamp(o.hx+o.d*2-o.x,-dt*2.2,dt*2.2);
  if(GIT[o.k]&&o.z-g.z<34&&!o.dead){o.x+=o.d*dt*GIT[o.k]*L.git;if(Math.abs(o.x)>2.7)o.d=-Math.sign(o.x)}
  if((o.k==='kasa'||o.k==='para')&&!o.dead&&save.miknatis&&o.z>g.z&&o.z-g.z<9&&Math.abs(o.x-g.x)<1.05+.35*save.miknatis)o.x+=(g.x-o.x)*Math.min(1,dt*7);
  if((o.k==='kasa'||o.k==='para')&&!o.dead&&serbest()&&o.z>g.z&&o.z-g.z<11)o.x+=(g.x-o.x)*Math.min(1,dt*6);
  if(o.dead||o.gec||o.z>g.z+.5||o.z<pz-.3)continue;const dx=Math.abs(o.x-g.x);
  if(o.k==='hali'){if(dx<1.25){o.dead=1;save.hali=Math.min(HALI.cok,save.hali+1);store();halCiz();say('Uçan halı!','#7fe3f0');cal('hali')}continue}
  if(o.k==='para'){if(dx<1){const p=paraDeg();o.dead=1;g.para+=p;save.money+=p;if(save.turbo&&!g.turbo&&g.trb<1){g.trb=Math.min(1,g.trb+TURBO.dolum);if(g.trb===1){say('Turbo hazır!','#ffb62e');cal('yildiz')}}g.sek=g.t-(g.sonP||-9)<.6?Math.min(9,(g.sek||0)+1):0;g.sonP=g.t;cal('altin',{ses:.32,hiz:1+g.sek*.05})}continue}
  if(g.fir>0&&o.k!=='kasa'){if(dx<1.4&&o.k!=='cukur'){o.dead=1;cal('carp',{ses:.35,hiz:1.3})}continue}
  if(o.k==='kasa'){if(dx<1.05){o.dead=1;g.st.push(o.f);g.pop=1;sPick(g.st.length);const k=KULE.find(k=>k[0]===g.st.length);if(k){say(k[0]+' '+L.birim+'! ×'+String(k[1]).replace('.',','),'#7fe3f0');cal('yildiz',{ses:.7})}}}
  else if(dx<(EN[o.k]||.82)&&!g.hurt&&!serbest()){
   const d=Math.sign(g.x-o.x)||1;g.hurt=1;g.shake=1;
   if(o.k==='cukur'){spill(1+Math.floor(L.d/3),d);g.lv+=d*1.5;say('Çukur!','#ffe14d');titre(50);cal('cukur');continue}
   if(g.tam){g.tam--;bolYaz();if(L.serit)o.gec=1;else o.dead=1;g.shake=.4;g.lv+=d*.4;say('Kurtardın!','#7fe3f0');titre(40);cal('carp',{ses:.6});continue}
   if(L.serit)o.gec=1;else o.dead=1;if(!g.st.length){finish();return}
   spill(Math.max(1+Math.floor(L.d/3),Math.ceil(g.st.length*Math.min(.9,.25+.05*L.d)*(1-.0275*save.kasa))),d);g.lv+=d*.9;say(SOZ[o.k]||'Küt!','#ff6a55');titre(70);cal('carp',{kis:1});if(!g.st.length)say('Yük al, son şans!','#ffe14d');if(g.bits.length)cal(DOK[L.tur],{ses:.6,sonra:.06});if(VURUS[o.k])cal(VURUS[o.k],{sonra:.12,hiz:o.k==='dolmus'?.8:.94+Math.random()*.14})
  }
 }
 if(g.z>=L.len){if(L.b){finish(1);return}durak()}
 if(!L.b&&!g.yeni&&save.rekor[li]&&skor()>save.rekor[li]){g.yeni=1;say('Yeni rekor!','#7fe3f0');cal('yildiz')}
}
function uc(){if(mode!=='play'||serbest()||!save.hali)return;save.hali--;store();g.hava=HALI.sure+HALI.artis*save.ucus;g.sure=g.hava;g.lv*=.2;say('Uçtuk!','#7fe3f0');cal('uc');halCiz()}
function turbo(){if(mode!=='play'||!save.turbo||g.trb<1||g.fir>0)return;g.trb=0;g.turbo=1;g.fir=TURBO.sure(save.turbo)*AYAK[save.ayak].uzun;g.sp=L.speed*2;say('TURBO!','#ffb62e');cal('uc',{hiz:1.25});titre([30,30,60])}
function halCiz(){$('hn').textContent=save.hali;$('hali').classList.toggle('bos',!save.hali)}
function finish(vardi){
 if(L.b){bolumBitti(vardi);return}
 const s=skor(),eski=save.rekor[li],rek=g.rek=s>eski,ek=Math.max(1,Math.round(s/40));titre([90,50,140]);
 mode='end';g.bitti=1;say(L.kayip,'#ff8a75');g.shake=1;cal(L.tur==='pasta'?'pasta':DOK[L.tur],{kis:1});cal('kayip',{sonra:.45});if(!g.bits.length){if(!g.bits.length){g.st=[0,1,2,3,4];spill(5,Math.sign(g.l)||1,L.tur==='pasta')}}
 g.para+=ek;save.money+=ek;if(rek)save.rekor[li]=s;store();
 $('hud').hidden=$('pause').hidden=$('hali').hidden=$('turbo').hidden=true;
 const kim=g;setTimeout(()=>{if(g!==kim)return;
  /* sandık açılır, kazanılan para içinden saçılır, sayaç birlikte döner */
  g.san=.001;g.flas=.8;g.bits=[];g.txt=[];cal('sandik',{sonra:.25});cal('paralar',{sonra:.6});for(let i=0;i<6;i++)setTimeout(()=>g===kim&&titre(15),650+i*230);
  $('eh').textContent=rek?'Yeni rekor!':L.kayip;$('skor').textContent=sayi(s)+' puan';$('end').classList.toggle('rek',rek);$('gn').textContent='+0';
  $('em').textContent=((rek?eski?'Eski rekorun '+sayi(eski)+' idi.':'':'Rekorun '+sayi(eski)+'.')+' '+(g.sev?save.seviye[li]+'. seviyeye çıktın! ':'')+(L.d?L.d+'\u00a0durak, '+g.top+' '+L.birim+' teslim.':'Durağa varınca yükün puan olur.')).trim();
  $('var').textContent='Toplam paran: '+sayi(save.money)+' lira';
  $('next').textContent='Topla';$('next').onclick=()=>{wake();menu('yol')};$('back').textContent='Hemen bir daha';$('back').onclick=()=>{wake();start()};$('shop').className='orta';
  $('end').hidden=false;if(rek)cal('yildiz');
 },1000);
}
/* bölüm sonu: varışa istenen yükle geldiyse geçer. Geçemese de yolda topladığı para kalır */
function bolumBitti(vardi){
 const n=g.st.length,y=vardi?L.yildiz.filter(h=>n>=h).length:0,b=L.b,eski=save.yildiz[li][b-1]||0,yeni=Math.max(0,y-eski);
 mode='end';g.rek=y>0;g.kaz=y;const p=vardi?Math.round(n*price()*(1+kuleKat(n))/2):0,od=yeni*bolumOdul(b),ek=p+od+Math.max(1,Math.round(oran()*8));
 g.para+=ek;save.money+=ek;save.toplam+=vardi?n:0;if(y){save.yildiz[li][b-1]=Math.max(eski,y);for(let i=0;i<b;i++)save.yildiz[li][i]??=0}store();
 $('hud').hidden=$('pause').hidden=$('hali').hidden=$('turbo').hidden=true;
 if(vardi){say(y?'Teslim edildi!':'Yük eksik kaldı!',y?'#ffe14d':'#ff8a75');cal(y?'zafer':'kayip',{kis:1});titre(y?[40,40,80]:60)}
 else{g.bitti=1;titre([90,50,140]);say(L.kayip,'#ff8a75');g.shake=1;cal(L.tur==='pasta'?'pasta':DOK[L.tur],{kis:1});cal('kayip',{sonra:.45});if(!g.bits.length){g.st=[0,1,2,3,4];spill(5,Math.sign(g.l)||1,L.tur==='pasta')}}
 const kim=g;setTimeout(()=>{if(g!==kim)return;
  g.bitti=1;g.st=[];g.san=.001;g.flas=.8;g.bits=[];g.txt=[];cal('sandik',{sonra:.25});cal('paralar',{sonra:.6});for(let i=0;i<6;i++)setTimeout(()=>g===kim&&titre(15),650+i*230);
  $('eh').textContent=y?'Bölüm '+b+' geçildi!':vardi?'Yük eksik kaldı':L.kayip;$('end').classList.toggle('rek',!!y);$('gn').textContent='+0';
  $('skor').innerHTML='<span class="yl" role="img" aria-label="'+y+' yıldız">'+[1,2,3].map(i=>`<i class="${i<=y?'d':''}">★</i>`).join('')+'</span>';
  $('em').textContent=y?n+' '+L.birim+' teslim ettin.'+(y<3?' '+(y+1)+' yıldız için '+L.yildiz[y]+' '+L.birim+' gerek.':' Hepsi tamam!'):vardi?n+' '+L.birim+' getirdin, '+L.hedef+' gerekiyordu.':'Yolun %'+Math.round(oran()*100)+' kadarını gittin.';
  $('var').textContent='Toplam paran: '+sayi(save.money)+' lira';
  const son=y&&b<BOLUM;$('next').textContent=y?(son?'Sonraki bölüm':'Bölümler'):'Tekrar dene';$('back').textContent=y&&son?'Bir daha oyna':'Ana menü';
  $('next').onclick=()=>{wake();if(son)bo=b+1;y&&!son?bolumler():start()};$('back').onclick=()=>{wake();y&&son?start():menu('yol')};$('shop').className='orta'+(alinir()?' var':'');
  $('end').hidden=false;if(y===3)cal('yildiz');
 },y?1500:1000);
}
const sayi=n=>n.toLocaleString?n.toLocaleString('tr-TR'):''+n;
const ucret=k=>k==='ayak'?(AYAK[save.ayak+1]||{}).fiyat:k==='hali'?(save.hali<HALI.cok?HALI.fiyat:undefined):ANA[k]?anaFiyat(save[k]):FIYAT[save[k]];
const alinir=()=>[...Object.keys(UP),'ayak'].some(k=>ucret(k)<=save.money);
function start(){if(!self.UC&&self.UCyuk&&!start.bek){start.bek=1;$('play').textContent='Sahne hazırlanıyor…';Promise.race([self.UCyuk,new Promise(r=>setTimeout(r,9000))]).then(start);return}
 start.bek=0;hazir(1);mode='play';build(li);yuk=0;size();for(const i of['menu','end','title','dur','ayar','disli','bolumler'])$(i).hidden=true;$('hud').hidden=$('pause').hidden=false;$('hali').hidden=false;$('turbo').hidden=!save.turbo;halCiz();$('birim').textContent=(L.b?'/ '+L.hedef+' ':'')+L.birim;if(L.b)say(L.cesit!=='duz'?CESIT[L.cesit].ad+'!':L.hedef+' '+L.birim+' götür!','#ffe14d');canYaz();bolYaz();$('para').textContent=save.money+' lira'}
/* sıradaki görünüşler menüde beklerken kurulur, koşarken takılma olmaz */
let hz=0,hz1=0;function hazir(hep){if(!self.UC)return;clearTimeout(hz);const e=[...DUNYA[li].yer,...new Set(DUNYA[li].engel.map(e=>e[1])),'sandik'].filter(y=>!UC.var(y));if(!e.length)return;if(hep)e.forEach(UC.hazirla);else hz=setTimeout(()=>{if(mode==='menu'){UC.hazirla(e[0]);hazir()}},hz1?120:500);hz1=1}
function pause(){if(mode!=='play')return;mode='dur';px=null;$('dur').hidden=false;$('pause').hidden=$('hali').hidden=$('turbo').hidden=true}
function resume(){wake();mode='play';$('dur').hidden=true;$('pause').hidden=false;$('hali').hidden=false;$('turbo').hidden=!save.turbo}
/* bölüm listesi: geçilenlerde yıldız, sıradaki parlak, ötesi kilitli */
function bolumler(){
 menu('yol');$('menu').hidden=$('title').hidden=$('disli').hidden=true;$('bolumler').hidden=false;const ac=sira(li);
 $('bad').textContent=DUNYA[li].name;$('byl').textContent='★ '+save.yildiz[li].reduce((a,y)=>a+(y||0),0)+' / '+BOLUM*3;
 $('bgrid').innerHTML=Array.from({length:BOLUM},(_,i)=>{const b=i+1,y=save.yildiz[li][i]||0,k=b>ac,c=CESIT[cesit(b)].ad;return`<button id="b${b}" class="${b===ac&&!y?'sira':''}${c?' oz':''}" ${k?'disabled':''} aria-label="Bölüm ${b}${c?', '+c:''}, ${k?'kilitli':y+' yıldız'}">${b}<small>${k?'<svg viewBox="0 0 16 16"><path d="M4.500 7V5a3.500 3.500 0 017 0v2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="3" y="7" width="10" height="7" rx="1.500" fill="currentColor"/></svg>':'<i>★</i>'.repeat(y)+'☆'.repeat(3-y)}</small></button>`}).join('');
 for(let b=1;b<=ac;b++)$('b'+b).onclick=()=>{wake();bo=b;start()};
 const e=$('b'+ac);$('bgrid').scrollTop=Math.max(0,(e.offsetTop||0)-120);
}
let tab='yol';
function menu(t){
 if(mode!=='menu'||t)bo=sira(li);
 if(t)tab=t;mode='menu';build(li);for(const i of['bolumler','end','hud','dur','pause','hali','turbo','ayar'])$(i).hidden=true;$('disli').hidden=false;$('menu').hidden=$('title').hidden=false;
 const at=tab==='atolye',sv=save.seviye[li];$('money').textContent=sayi(save.money)+' lira';
 $('t-atolye').textContent=at?'Geri':'Mağaza';$('t-atolye').classList.toggle('var',!at&&alinir());
 $('levels').hidden=$('kart').hidden=$('sev').hidden=at;$('ups').hidden=!at;$('alt2').hidden=at;$('sev').innerHTML=`<b>Bölüm ${bo}</b> ${CESIT[L.cesit].ad?'<strong>'+CESIT[L.cesit].ad+'.</strong> ':''}En az ${L.hedef} ${L.birim} götür`;$('sonsuz').setAttribute('aria-label',`Sonsuz koşu, seviye ${sv}, hedef ${hedefDurak(sv)}. durak`);
 $('kart').innerHTML=Object.entries(ANA).map(([k,u])=>{const l=save[k],p=ucret(k);return`<button id="up-${k}" class="k-${k}" aria-label="${u.name}, seviye ${l}, ${p===undefined?'tamam':p+' lira'}" ${p<=save.money?'':'disabled'}><i class="no">${l}</i><b>${u.name}</b><small>${u.info}</small><span class="sg">${[0,1,2,3,4].map(i=>`<i class="${i<(l===ANASON?5:l%5)?'d':''}"></i>`).join('')}</span><span class="fy">${p===undefined?'Tamam':p+' lira'}</span></button>`}).join('');
 $('levels').innerHTML=DUNYA.map((d,w)=>`<button id="dn${w}" aria-pressed="${w===li}">${d.name}<small>${gecti(w)} / ${BOLUM}</small></button>`).join('');
 DUNYA.forEach((d,w)=>$('dn'+w).onclick=()=>{li=w;bo=sira(w);save.son=w;store();menu()});
 const a=AYAK[save.ayak+1],y=$('ups').scrollTop,sat=(k,ad,bilgi,sev)=>{const p=ucret(k);return`<div class="u"><p><b>${ad}</b><small>${bilgi}</small>${sev}</p><button id="up-${k}" ${p<=save.money?'':'disabled'}>${p===undefined?(k==='hali'?'Dolu':'Tamam'):p+' lira'}</button></div>`};
 $('ups').innerHTML=sat('ayak',(a||AYAK[save.ayak]).name,(a||AYAK[save.ayak]).info,`<span class="sv">${AYAK.slice(1).map((_,i)=>`<i class="${i<save.ayak?'d':''}"></i>`).join('')}</span>`)+sat('hali','Uçan halı','Bir kullanımlık. Sende '+save.hali+' tane var','')+Object.entries(UP).map(([k,u])=>sat(k,u.name,u.info,`<span class="sv">${FIYAT.map((_,i)=>`<i class="${i<save[k]?'d':''}"></i>`).join('')}</span>`)).join('');
 $('ups').scrollTop=y;
 for(const k of[...Object.keys(ANA),...Object.keys(UP),'ayak','hali'])$('up-'+k).onclick=()=>{const p=ucret(k);if(!(p<=save.money))return;wake();save.money-=p;save[k]++;store();cal('al');menu()};
 $('play').textContent='Bölüm '+bo+(gecti(li)?'':' · Başla');hazir();menuH=$('menu').offsetHeight+14;size();
}

/* ---------- Yakınlaştırma kapalı ----------
   iPhone sayfa ayarındaki yasağı dinlemez: çift dokunuş ve iki parmakla açma burada durdurulur */
{const dur=e=>{if(e.cancelable)e.preventDefault()},a={passive:false,capture:true};let son=0;
 for(const t of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(t,dur,a);
 document.addEventListener('touchstart',e=>{if(e.touches.length>1&&!(e.target.closest&&e.target.closest('button'))||e.target===cv)dur(e)},a);
 document.addEventListener('touchmove',e=>{if(e.touches.length>1||!(e.target.closest&&e.target.closest('#ups,#bgrid')))dur(e)},a);
 document.addEventListener('touchend',e=>{const t=e.timeStamp,b=e.target.closest&&e.target.closest('button');if(t-son<400){dur(e);/* düğmeye hızlı basış kaybolmasın */if(b&&!b.disabled)b.click()}son=t},a)}
/* ---------- Kontrol ---------- */
let px=null;const keys={};
cv.addEventListener('pointerdown',e=>{px=e.clientX;try{cv.setPointerCapture(e.pointerId)}catch(_){}g.drag=true});
cv.addEventListener('pointermove',e=>{if(px===null||mode!=='play')return;kay((e.clientX-px)/s0*1.25);px=e.clientX});
for(const e of['pointerup','pointercancel'])cv.addEventListener(e,()=>px=null);
addEventListener('keydown',e=>{keys[e.key]=1;if(e.key===' '&&mode==='play'){e.preventDefault();uc()}if(e.key==='t')turbo();if(e.key.startsWith('Arrow')){e.preventDefault();if(mode==='play')g.drag=true}});addEventListener('keyup',e=>keys[e.key]=0);
$('play').onclick=()=>{wake();start()};$('sec').onclick=()=>bolumler();$('bkapat').onclick=()=>menu('yol');$('sonsuz').onclick=()=>{wake();bo=0;start()};$('shop').onclick=()=>menu('atolye');$('t-atolye').onclick=()=>menu(tab==='atolye'?'yol':'atolye');
$('pause').onclick=pause;$('hali').onclick=()=>{wake();uc()};$('turbo').onclick=()=>{wake();turbo()};$('devam').onclick=resume;$('bastan').onclick=start;$('cik').onclick=()=>menu('yol');
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
/* ayarlar: menüdeki dişlide ve mola ekranında aynı üç düğme */
const AYR=[['ses','mute','Ses'],['muzik','muziksiz','Müzik'],['titre','titresiz','Titreşim']];
const mt=()=>{for(const y of['a','d'])for(const[k,s,ad]of AYR){const b=$(y+'-'+k);b.hidden=k==='titre'&&!TIT;b.classList.toggle('off',!!save[s]);b.setAttribute('aria-label',ad+(save[s]?' kapalı':' açık'))}self.Ses&&Ses.ayar(!!save.mute,!save.muziksiz)};
for(const y of['a','d'])for(const[k,s]of AYR)$(y+'-'+k).onclick=()=>{save[s]=!save[s];wake();store();mt();if(k==='titre')titre(60)};mt();
$('disli').onclick=()=>{$('menu').hidden=$('title').hidden=$('disli').hidden=true;$('ayar').hidden=false;const b=self.UC&&UC.bilgi();$('hizb').textContent=b&&b.n>60?'Akıcılık: saniyede '+Math.round(1000*b.n/b.t)+' kare, '+b.uzun+' takılma, netlik '+b.pr.toFixed(2):'Akıcılık ölçümü bir tur oynayınca çıkar'};$('kapat').onclick=()=>menu();
/* ilk dokunuşta ses açılır, düğmeler tıklar */
addEventListener('pointerdown',wake,true);addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button'))cal('tik',{ses:.35})},true);

/* ---------- Çizim ---------- */
const cam=()=>g.x*.55,baseY=()=>H*B-s0*1.02,kule=()=>L.tur==='kasa'||L.tur==='motor',tavan=()=>mode==='menu'?H*.15:hor+camH*s0*6/(GORUS+6),yukUst=()=>kule()?baseY()-g.st.length*boxH():baseY()-s0*(L.tur==='cay'?1.75:2.6),boxH=()=>Math.min(s0*(L.tur==='motor'?.27:.46),(baseY()-tavan())/Math.max(g.st.length,1));
const P=(x,z)=>{const s=s0*6/(z+6);return[W/2+(x-cam()+g.curve*z*z*.011)*s,hor+camH*s,s]};
const poly=(f,...p)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()};
const ell=(f,x,y,a,b=a,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.abs(a),Math.abs(b),r,0,TAU);c.fill()};
const rr=(f,x,y,w,h,r)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
function box(x,y,w,h,f,a=0){ /* x: orta, y: alt */
 c.save();c.translate(x,y-h/2);c.rotate(a);const col=FRUIT[f];
 for(let i=0;i<5;i++){ell(col,-w*.36+i*w*.18,-h*.42,w*.115,h*.26);ell('#ffffff66',-w*.39+i*w*.18,-h*.52,w*.03,h*.06)}
 rr('#8a4f22',-w/2,-h*.36,w,h*.86,3);rr('#e0a35a',-w/2,-h*.36,w,h*.36,3);rr('#d3924a',-w/2,h*.09,w,h*.36,3);
 rr('#b87434',-w/2,-h*.36,w*.1,h*.86,2);rr('#b87434',w*.4,-h*.36,w*.1,h*.86,2);
 ell(col,0,h*.04,h*.2);c.restore();
}
/* insan: ayaklar 0 noktasında, s bir birim */
function insan(s,o){const t=calm||o.dur?0:Math.sin(g.t*(o.hiz||9)+(o.faz||0))*s*.1;
 for(const d of[-1,1]){rr(o.pan||'#3b4a63',d*s*.15-s*.1,-s*.62,s*.2,s*.56+d*t,s*.05);rr('#2a1a12',d*s*.15-s*.12,-s*.1+d*t,s*.24,s*.12,s*.04)}
 for(const d of[-1,1]){c.save();c.translate(d*s*.3,-s*1.12);c.rotate(o.kol?d*-2.5+t/s:d*-.18+d*t/s*2);rr(o.ust,-s*.075,0,s*.15,s*(o.kol||.52),s*.07);ell('#dd9d6d',0,s*(o.kol||.52),s*.08);c.restore()}
 rr(o.ust,-s*.32,-s*1.22,s*.64,s*.68,s*.13);if(o.yelek)rr(o.yelek,-s*.26,-s*1.22,s*.52,s*.66,s*.1);
 ell('#dd9d6d',0,-s*1.42,s*.23,s*.24);ell(o.sac||'#3a1d10',0,-s*(o.yuz?1.53:1.46),s*.25,s*(o.yuz?.16:.23));
 if(o.yuz){for(const d of[-1,1])ell('#2a1a12',d*s*.09,-s*1.4,s*.028);if(o.biyik)rr('#2a1a12',-s*.12,-s*1.34,s*.24,s*.05,s*.02)}}
const DENGO={ust:'#f4f0e6',yelek:'#2f7f93',pan:'#2d4f7c',kol:.62};
function kasket(s,y){rr('#3a1d10',-s*.23,y+s*.12,s*.46,s*.12,s*.05);ell('#6b5a4a',0,y,s*.34,s*.17);ell('#85715d',-s*.05,y-s*.05,s*.22,s*.08)}
function bardak(s){ell('#fff',0,0,s*.52,s*.15);ell('#d8342b',0,-s*.02,s*.36,s*.09);poly('#c2410c',-s*.24,-s*.06,s*.24,-s*.06,s*.17,-s*.45,s*.3,-s*.86,-s*.3,-s*.86,-s*.17,-s*.45);poly('#ffffff70',-s*.3,-s*.86,s*.3,-s*.86,s*.33,-s*1.06,-s*.33,-s*1.06);poly('#ffffff59',-s*.2,-s*.8,-s*.11,-s*.8,-s*.08,-s*.45,-s*.12,-s*.12,-s*.18,-s*.12,-s*.11,-s*.45)}
function altin(s){ell('#b97a10',0,s*.05,s*.42);ell('#ffcf33',0,0,s*.42);ell('#ffe98a',0,0,s*.31);ell('#f2b91f',0,0,s*.27);poly('#d8342b',-s*.16,-s*.38,s*.16,-s*.38,s*.24,-s*.72,0,-s*.56,-s*.24,-s*.72)}
function paket(w,h,f){rr('#f7ead2',-w/2,-h,w,h,2);rr(['#d8342b','#2f7f93','#f58a1f','#5fa83a','#7b3fa0'][f],-w/2,-h,w,h*.28,2);rr('#caa877',-w/2,-h*.16,w,h*.16,2);rr('#caa877',-w*.05,-h*.72,w*.1,h*.56,0)}
/* tek yük: yerde duran ya da savrulan */
function yuk1(s,f){if(L.tur==='cay')bardak(s*.72);else if(L.tur==='motor')paket(s*1.1,s*.42,f);else{c.translate(0,-s*.45);altin(s*1.15)}}
const KATLAR=[[1.75,.5,'#fff7ee'],[1.36,.48,'#f7b3c2'],[.98,.46,'#fff7ee'],[.62,.42,'#f7b3c2']];
function katCiz(s,k){const[w,h,r1]=KATLAR[k];rr(r1,-s*w/2,-s*h,s*w,s*h,s*.07);rr('#ffffffb0',-s*w/2,-s*h,s*w,s*.12,s*.06);const n=3+Math.round(w*3);for(let i=0;i<n;i++)ell(k%2?'#fff':'#e4788f',-s*w/2+(i+.5)*s*w/n,-s*h+s*.12,s*w/n*.5,s*.08);for(let i=0;i<n;i++)ell('#f2cf76',-s*w/2+(i+.5)*s*w/n,-s*.05,s*.045)}
const RENK=['#e23b2e','#2f7f93','#f2b92c','#5fa83a','#e7e3da'];
function otomobil(s,f,tak){ell('#0004',0,0,s*1.05,s*.17);for(const d of[-1,1])rr('#1d1712',d*s*.66-s*.17,-s*.3,s*.34,s*.32,s*.06);
 poly(f,-s*.62,-s*1.32,s*.62,-s*1.32,s*.82,-s*.78,-s*.82,-s*.78);poly('#26323d',-s*.54,-s*1.23,s*.54,-s*1.23,s*.68,-s*.82,-s*.68,-s*.82);poly('#ffffff2e',-s*.4,-s*1.23,-s*.1,-s*1.23,-s*.3,-s*.82,-s*.6,-s*.82);
 rr(f,-s*.95,-s*.82,s*1.9,s*.6,s*.12);rr('#0002',-s*.95,-s*.42,s*1.9,s*.2,s*.08);for(const d of[-1,1])rr('#ff3b2f',d*s*.76-s*.14,-s*.7,s*.28,s*.17,s*.03);rr('#fff',-s*.27,-s*.46,s*.54,s*.15,2);
 if(tak){rr('#2a1a12',-s*.27,-s*1.52,s*.54,s*.21,3);c.fillStyle='#ffd23d';c.font=`800 ${s*.19}px "Baloo 2",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('TAKSİ',0,-s*1.41)}}
const prop={
 dukkan(s,o){const w=s*2.05,h=s*(3.1+(o.c%3)*.35),a=RENK[o.c];rr(['#e7c9a0','#d9b48f','#f0dcb8','#cfa98a','#e3bfa6'][o.c],-w,-h,w*2,h,0);rr('#7a4a2a',-w*.86,-s*1.55,w*1.72,s*1.55,0);rr('#ffdf94',-w*.76,-s*1.42,w*1.52,s*.95,0);
  for(let i=0;i<4;i++)ell(FRUIT[(i+o.c)%5],-w*.55+i*w*.36,-s*.62,s*.24);rr('#a9713f',-w*.8,-s*.56,w*1.6,s*.56,0);for(let i=0;i<6;i++)poly(i%2?'#fff7e6':a,-w+i*w/3,-s*2.05,-w+(i+1)*w/3,-s*2.05,-w*1.06+(i+1)*w*.353,-s*1.45,-w*1.06+i*w*.353,-s*1.45);
  for(const d of[-1,1])rr('#5d8fa0',d*w*.45-s*.3,-h+s*.25,s*.6,s*.62,2)},
 bina(s,o){const w=s*2.05,h=s*(4.6+(o.c%4)*1.1);rr(['#d9a48a','#e8d3b0','#a8b7c4','#c9b8d1','#e0b77e'][o.c],-w,-h,w*2,h,0);rr('#0000001c',o.e<0?w*.72:-w,-h,w*.28,h,0);for(let y=1;y*s*1.05<h-s*.9;y++)for(let i=0;i<3;i++)rr((y*3+i+o.c)%4?'#5b7f97':'#ffe6a1',-w*.74+i*w*.55,-h+y*s*1.05-s*.6,w*.36,s*.62,1);rr(RENK[(o.c+1)%5],-w*.9,-s*1.05,w*1.8,s*.32,0);rr('#4a5a66',-w*.8,-s*.72,w*1.6,s*.72,0)},
 lamba(s,o){rr('#4a5058',-s*.06,-s*3.6,s*.12,s*3.6,0);rr('#4a5058',o.e<0?0:-s*.9,-s*3.6,s*.9,s*.1,0);ell('#ffeeb0',-o.e*s*.85,-s*3.5,s*.2,s*.1);ell('#5c9a4c',o.e*s*1.1,-s*1.5,s*.8,s*.8);rr('#6b4423',o.e*s*1.1-s*.08,-s*.8,s*.16,s*.8,0)},
 isikli(s){rr('#5a3a28',-s*.13,-s*.9,s*.26,s*.9,1);ell('#2c5f45',0,-s*2,s*1.15,s*1.25);ell('#3d7a57',-s*.3,-s*2.3,s*.65,s*.65);for(let i=0;i<7;i++)ell(i%2?'#ffe08a':'#ffb3c4',Math.cos(i*2.4)*s*.8,-s*2+Math.sin(i*2.4)*s*.85,s*.1)},
 masali(s){rr('#fff4ec',-s*.95,-s*.95,s*1.9,s*.8,s*.08);ell('#fff',0,-s*.95,s*.98,s*.24);ell('#e4788f',0,-s*1.22,s*.26);ell('#f7b3c2',s*.16,-s*1.32,s*.17);for(const d of[-1,1])ell('#f2cf76',d*s*.55,-s*1.05,s*.1,s*.16)},
 gul(s){ell('#2f6b48',0,-s*.45,s*.9,s*.5);for(let i=0;i<6;i++)ell(i%2?'#e4788f':'#fff0f3',-s*.65+i*s*.26,-s*(.5+.22*(i%3)),s*.15)},
 selvi(s){rr('#6b4423',-s*.12,-s*.6,s*.24,s*.6,1);ell('#2f6b3c',0,-s*2.5,s*.55,s*2.1);ell('#438a4c',-s*.14,-s*2.6,s*.3,s*1.7)},
 zeytin(s){rr('#7a5230',-s*.15,-s*1,s*.3,s,1);ell('#55803f',0,-s*1.8,s*1.2,s*.95);ell('#76a052',-s*.3,-s*2.05,s*.75,s*.55)},
 cam(s){rr('#4d3022',-s*.14,-s*.6,s*.28,s*.6,1);for(let i=0;i<3;i++)poly(['#23463f','#2d5a4c','#3a6f58'][i],-s*(1.2-i*.25),-s*(.5+i*.95),s*(1.2-i*.25),-s*(.5+i*.95),0,-s*(2.3+i*.95))},
 tas(s){poly('#6f5b66',-s*1.2,0,-s*.8,-s*1.1,0,-s*1.6,s*.9,-s*.8,s*1.2,0);poly('#937985',-s*.8,-s*1.1,0,-s*1.6,s*.1,-s*.7)},
 ev(s){rr('#fff3dc',-s*1.5,-s*1.9,s*3,s*1.9,0);rr('#e6d2ae',s*.7,-s*1.9,s*.8,s*1.9,0);poly('#cf4a30',-s*1.8,-s*1.8,-s*1.1,-s*2.9,s*1.1,-s*2.9,s*1.8,-s*1.8);rr('#2f7f93',-s*.35,-s*1.15,s*.65,s*1.15,1);rr('#2f7f93',-s*1.15,-s*1.4,s*.5,s*.55,1)},
 aycicek(s){for(const[i,h]of[[-.7,1.3],[0,1.7],[.7,1.2]]){rr('#4d8a35',i*s-s*.05,-h*s,s*.1,h*s,0);ell('#ffc21a',i*s,-h*s,s*.38);ell('#6d3b16',i*s,-h*s,s*.18)}},
 semsiye(s){rr('#fff7dd',-s*.05,-s*1.9,s*.1,s*1.9,0);for(let i=0;i<4;i++)poly(i%2?'#fff':'#e23b2e',0,-s*2.5,(i-2)*s*.6,-s*1.75,(i-1)*s*.6,-s*1.75);rr('#2f9fe0',s*.3,-s*.25,s*1.1,s*.2,s*.05)},
 cit(s){for(let i=-2;i<3;i++)rr('#fff3dc',i*s*.6-s*.1,-s*1.1,s*.2,s*1.1,2);rr('#fff3dc',-s*1.5,-s*.85,s*3,s*.17,1);rr('#fff3dc',-s*1.5,-s*.45,s*3,s*.17,1)}
};
const thing={
 para(s){ell('#f09a08',0,-s*.45,s*.26,s*.3);ell('#ffd84d',0,-s*.45,s*.16,s*.19)},
 hali(s,o){ell('#ffe98a66',0,-s*.1,s*1.05,s*.3);c.translate(0,-s*(.55+(calm?0:Math.sin(g.t*4)*.1)));c.rotate(-.12);rr('#a3283a',-s*.8,-s*.28,s*1.6,s*.56,s*.26);rr('#f2c14a',-s*.62,-s*.28,s*.14,s*.56,2);rr('#f2c14a',s*.48,-s*.28,s*.14,s*.56,2);rr('#1f94a6',-s*.2,-s*.28,s*.4,s*.56,2);ell('#7c1c2b',s*.72,0,s*.12,s*.26)},
 yaya(s,o){ell('#0003',0,0,s*.5,s*.1);insan(s*1.08,{ust:RENK[o.c],yuz:1,biyik:o.c%2,sac:['#3a1d10','#6b5a4a','#8a8a88','#1d1712','#5a3318'][o.c],faz:o.c})},
 dans(s,o){ell('#0003',0,0,s*.5,s*.1);c.rotate(calm?0:Math.sin(g.t*6+o.c)*.1);insan(s*1.08,{ust:['#7b3fa0','#2f7f93','#e4788f','#33415c','#f2b92c'][o.c],yuz:1,kol:.5,faz:o.c})},
 kedi(s,o){c.scale(o.d,1);const h=calm?0:Math.abs(Math.sin(g.t*12))*s*.08;ell('#0003',0,0,s*.5,s*.09);c.translate(0,-h);c.strokeStyle='#e08a3a';c.lineWidth=s*.11;c.lineCap='round';c.beginPath();c.moveTo(-s*.42,-s*.42);c.quadraticCurveTo(-s*.8,-s*.6,-s*.66,-s*1);c.stroke();for(const x of[-.34,-.16,.16,.34])rr('#e08a3a',s*x-s*.05,-s*.3,s*.1,s*.3,2);ell('#f09a45',0,-s*.42,s*.48,s*.23);ell('#f09a45',s*.46,-s*.68,s*.23,s*.21);for(const d of[-1,1])poly('#e08a3a',s*(.46+d*.2),-s*.78,s*(.46+d*.17),-s*1.04,s*(.46+d*.04),-s*.86);for(const d of[0,.17])ell('#2a1a12',s*.45+s*d,-s*.7,s*.032);ell('#fff',s*.57,-s*.6,s*.07,s*.05)},
 tabla(s,o){ell('#0003',0,0,s*1.05,s*.16);for(const d of[-1,1])ell('#4a2a16',d*s*.6,-s*.22,s*.22);rr('#a9713f',-s*.98,-s*.82,s*1.96,s*.48,s*.05);for(let i=0;i<6;i++)ell(FRUIT[o.c],-s*.78+i*s*.31,-s*.9,s*.2);for(const d of[-1,1])rr('#7a4a2a',d*s*.88-s*.04,-s*1.95,s*.08,s*1.15,0);for(let i=0;i<5;i++)poly(i%2?'#fff7e6':RENK[o.c%4],-s*1.05+i*s*.42,-s*2.1,-s*1.05+(i+1)*s*.42,-s*2.1,-s*1.05+(i+1)*s*.42,-s*1.72,-s*1.05+i*s*.42,-s*1.72)},
 araba(s,o){otomobil(s,RENK[o.c])},
 taksi(s,o){otomobil(s,'#ffc531',1);if(o.z-g.z<30&&Math.sin(g.t*14)>0)ell('#ff8a00',o.d*s*.9,-s*.62,s*.16)},
 dolmus(s){ell('#0004',0,0,s*1.15,s*.18);for(const d of[-1,1])rr('#1d1712',d*s*.72-s*.18,-s*.3,s*.36,s*.32,s*.06);rr('#f4efe4',-s*1.02,-s*2.05,s*2.04,s*1.85,s*.14);rr('#2f6fb5',-s*1.02,-s*.86,s*2.04,s*.24,0);rr('#26323d',-s*.82,-s*1.86,s*1.64,s*.8,s*.08);for(const d of[-1,1])rr('#ff3b2f',d*s*.86-s*.09,-s*.62,s*.18,s*.3,2);rr('#fff',-s*.27,-s*.45,s*.54,s*.15,2)},
 masa(s){prop.masali(s*1.05)},
 saksi(s){ell('#0003',0,0,s*.6,s*.12);poly('#c8693f',-s*.5,-s*.62,s*.5,-s*.62,s*.36,0,-s*.36,0);rr('#dc7f53',-s*.56,-s*.74,s*1.12,s*.18,2);ell('#3d7a57',0,-s*1.05,s*.55,s*.42);for(let i=0;i<5;i++)ell(i%2?'#fff':'#e4788f',-s*.38+i*s*.19,-s*(1.05+.2*(i%2)),s*.13)},
 kasa(s,o){if(L.tur!=='kasa'){ell('#0003',0,0,s*.6,s*.12);c.translate(0,-s*.1+(calm?0:Math.sin(g.t*5+o.z)*s*.08));yuk1(s*1.1,o.f);return}const b=calm?0:Math.sin(g.t*5+o.z)*s*.08;ell('#0003',0,0,s*.75,s*.16);box(0,-s*.12+b,s*1.35,s*.62,o.f)},
 kaya(s){ell('#0003',0,0,s*.95,s*.2);poly('#77706e',-s*.85,0,-s*.65,-s*.65,-s*.1,-s*.98,s*.55,-s*.7,s*.85,0);poly('#a39b96',-s*.65,-s*.65,-s*.1,-s*.98,s*.2,-s*.5,-s*.3,-s*.3)},
 saman(s){ell('#0003',0,0,s*1.05,s*.2);rr('#d99a21',-s*.95,-s*1.05,s*1.9,s*1.05,s*.2);rr('#f2bd3e',-s*.95,-s*1.05,s*1.9,s*.45,s*.2);rr('#a86d12',-s*.5,-s*1.05,s*.09,s*1.05,0);rr('#a86d12',s*.4,-s*1.05,s*.09,s*1.05,0)},
 cukur(s){ell('#6b4636',0,0,s*.95,s*.24);ell('#3b2420',0,s*.03,s*.78,s*.17)},
 tavuk(s,o){c.scale(o.d,1);const h=Math.abs(Math.sin(g.t*11))*s*.12;ell('#0003',0,0,s*.55,s*.12);rr('#f08a1c',-s*.15,-s*.3,s*.07,s*.3,0);rr('#f08a1c',s*.1,-s*.3,s*.07,s*.3,0);c.translate(0,-h);poly('#e8dccb',-s*.3,-s*.7,-s*.85,-s*1.15,-s*.5,-s*.45);ell('#fff',0,-s*.55,s*.52,s*.38);ell('#fff',s*.38,-s*.98,s*.23,s*.28);ell('#e8dccb',-s*.08,-s*.55,s*.25,s*.16);ell('#d8342b',s*.36,-s*1.28,s*.14,s*.1);poly('#f08a1c',s*.58,-s*1.04,s*.84,-s*.93,s*.56,-s*.86);ell('#3a1d10',s*.46,-s*1.02,s*.045)}
};
function scenery(){
 const k=c.createLinearGradient(0,0,0,hor);k.addColorStop(0,L.sky[0]);k.addColorStop(1,L.sky[1]);c.fillStyle=k;c.fillRect(0,0,W,hor+2);
 const sx=W*.76-g.curve*30;if(L.gece)for(let i=0;i<26;i++)ell('#ffffffb0',(i*137.5)%W,(i*61.7)%(hor*.7),1+(i%3)*.5);ell('#fff6c933',sx,hor*.56,U*.17);ell('#fff3b8',sx,hor*.56,U*.105);
 const off=g.z*.25+cam()*10;
 if(!L.gece)for(let i=0;i<5;i++){const x=((i*W*.31-g.t*5)%(W*1.5)+W*1.5)%(W*1.5)-W*.2,y=H*(.1+.045*(i%3)),r=U*(.04+.012*(i%2));for(const[d,e]of[[-1.2,.75],[0,1.15],[1.25,.8]])ell('#ffffffcc',x+d*r,y,r*1.2*e,r*.75*e)}
 for(let j=0;j<2;j++){c.fillStyle=L.hill[j];c.beginPath();c.moveTo(0,hor+2);const f=U*(j?.34:.52),a=H*(j?.05:.11);for(let x=0;x<=W+12;x+=12){const v=(x+off*(j?1.6:.7)+g.curve*-40)/f+j*2;const m=L.dag&&!j?Math.abs(((v%1.4)+1.4)%1.4-.7)/.7:L.deniz&&j?.35:.5+.5*Math.sin(v*2.2)*Math.cos(v*.9);c.lineTo(x,hor-a*(.25+m*.8))}c.lineTo(W+12,hor+2);c.fill()}
}
function road(){
 const D=1.8,first=Math.floor((g.z-4)/D);
 c.fillStyle=L.field[0];c.fillRect(0,hor,W,H-hor);
 for(let i=first+52;i>=first;i--){
  const z=i*D-g.z,a=P(0,Math.max(z+D,-3.8)),b=P(0,Math.max(z,-3.8));if(z+D<-3.8)continue;const e=((i>>1)%2+2)%2;
  c.fillStyle=L.field[e];c.fillRect(0,a[1],W,b[1]-a[1]+1);
  const q=(w,f,l=0)=>poly(f,a[0]+(l-w)*a[2],a[1],a[0]+(l+w)*a[2],a[1],b[0]+(l+w)*b[2],b[1]+1,b[0]+(l-w)*b[2],b[1]+1);
  q(ROAD+.35,L.edge);q(ROAD,L.road[e]);if(L.serit){if(e)for(const x of[-1,1])q(.06,'#fff',x)}else if(L.gece){for(const x of[-2.6,2.6])q(.07,'#f2cf76',x)}else if(!L.sik){q(.17,'#00000014',-1);q(.17,'#00000014',1)}
 }
}
function gate(z){const[x,y,s]=P(0,z);c.save();c.translate(x,y);for(const d of[-1,1]){rr('#8a4f22',d*s*3.5-s*.16,-s*4.4,s*.32,s*4.4,2);
  rr('#e0a35a',d*s*5.1-s*1.2,-s*1,s*2.4,s,2);for(let i=0;i<5;i++)ell(FRUIT[i],d*s*5.1-s*.95+i*s*.48,-s*1.08,s*.26);
  for(let i=0;i<6;i++)poly(i%2?'#fff':'#d8342b',d*s*5.1+(i-3)*s*.42,-s*2.9,d*s*5.1+(i-2)*s*.42,-s*2.9,d*s*5.1+(i-2)*s*.48,-s*2.1,d*s*5.1+(i-3)*s*.48,-s*2.1)}
 rr('#d8342b',-s*3.9,-s*5.1,s*7.8,s*1.25,s*.2);c.fillStyle='#fff';c.font=`800 ${s*Math.min(1.05,5.6/L.varis.length)}px "Baloo 2",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(L.varis,0,-s*4.4);c.restore()}
function garson(){const x=W/2+(g.x-cam())*s0,y=H*B+s0*.1,s=s0*1.12,n=g.st.length,p=L.tur==='pasta',ty=-s*1.98,j=0;
 ell('#0003',x,y,s*.6,s*.12);c.save();c.translate(x,y-j);c.rotate(clamp(g.vx*.02,-.16,.16));
 insan(s,{...DENGO,hiz:p?12:13});for(const d of[-1,1])ell('#dd9d6d',d*s*.24,-s*1.4,s*.06);kasket(s,-s*1.6);
 c.translate(0,ty);c.rotate(g.l*.34);
 if(p&&g.bitti)ell('#c9a23f',0,0,s*1.02,s*.13);
 else if(p){ell('#c9a23f',0,s*.04,s*1.02,s*.14);ell('#f2cf76',0,0,s*1.02,s*.13);let yy=0;for(let k=0;k<4;k++){c.save();c.translate(g.l*s*.1*k*k*.8,yy);c.rotate(g.l*.12*k);katCiz(s,k);c.restore();yy-=s*(KATLAR[k][1]-.03)}
  c.save();c.translate(g.l*s*1.15,yy);c.rotate(g.l*.45);for(const d of[-1,1])ell('#d8342b',d*s*.09,-s*.24,s*.12);poly('#d8342b',-s*.2,-s*.2,s*.2,-s*.2,0,s*.02);c.restore()}
 else{ell('#8d99a3',0,s*.06,s*1.08,s*.2);ell('#d5dde2',0,0,s*1.08,s*.2);ell('#eef3f5',0,-s*.02,s*.92,s*.15);
  const m=Math.min(n,24),k=Math.ceil(m/6);for(let q=k-1;q>=0;q--)for(let i=q*6;i<Math.min(m,q*6+6);i++){c.save();const a=Math.min(6,m-q*6);c.translate((i-q*6-(a-1)/2)*s*.3+g.l*s*.16,-q*s*.13+s*.07);c.rotate(-g.l*.1);const u=i===n-1?1+g.pop*.35:1;bardak(s*.36*u);c.restore()}}
 if(Math.abs(g.l)>.6)for(const d of[-1,1])ell('#bfeaff',d*s*.45,s*.55+Math.sin(g.t*20)*s*.05,s*.05,s*.09);
 c.restore()}
function kurye(){const x=W/2+(g.x-cam())*s0,y=H*B,s=s0,n=g.st.length,bh=boxH(),tilt=clamp(g.vx*.02,-.16,.16),hy=-s*1.02;
 ell('#0004',x,y+s*.1,s*.7,s*.13);c.save();c.translate(x,y+s*.1);c.rotate(tilt);insan(s*1.12,{...DENGO,hiz:13});kasket(s*1.12,-s*1.79);rr('#a56f3b',-s*.6,-s*1.12,s*1.2,s*.1,3);c.restore();
 const LH=Math.max(n,1)*bh;for(let i=0;i<n;i++){const t=(i+1)/Math.max(n,3),off=g.l*LH*.42*Math.pow(t,1.6)+Math.sin(tilt)*s*1.02,u=i===n-1?1+g.pop*.2:1;c.save();c.translate(x+off,y+hy-i*bh);c.rotate(g.l*.42*t+tilt*.6);paket(s*1.12*u,bh*1.02*u,g.st[i]);c.restore()}}
function cart(){if(L.tur==='cay'||L.tur==='pasta')return garson();if(L.tur==='motor')return kurye();
 const x=W/2+(g.x-cam())*s0,y=H*B,s=s0,run=calm?0:Math.sin(g.t*14)*Math.min(1,g.sp/8),jig=0,n=g.st.length,bh=boxH(),bw=s*1.22,tilt=clamp(g.vx*.018,-.14,.14);
 ell('#0003',x,y+s*.12,s*1.35,s*.24);
 c.save();c.translate(x,y-jig);c.rotate(tilt);
 {for(const d of[-1,1]){rr('#4a2a16',d*s*1-s*.14,-s*.82,s*.28,s*.95,s*.12);rr('#e23b2e',d*s*1-s*.05,-s*.5,s*.1,s*.3,2)}
 rr('#7b451e',-s*.95,-s*.62,s*1.9,s*.16,3);rr('#c98a43',-s*1.02,-s*1.04,s*2.04,s*.46,s*.08);rr('#e6ae66',-s*1.02,-s*1.04,s*2.04,s*.16,s*.08);}
 c.restore();
 const hy=y-s*1.02-jig,LH=Math.max(n,1)*bh;
 for(let i=0;i<n;i++){const t=(i+1)/Math.max(n,3),off=g.l*LH*.42*Math.pow(t,1.6),pop=i===n-1?1+g.pop*.22:1;box(x+off,hy-i*bh,bw*pop,bh*1.02*pop,g.st[i],g.l*.42*t+tilt*.4)}
 if(save.halat&&n>1){c.strokeStyle='#fff1c8';c.lineWidth=Math.max(2,s*.07);c.beginPath();for(let i=0;i<=n;i++){const t=i/Math.max(n,3),off=g.l*LH*.42*Math.pow(t,1.6);c.lineTo(x+off+s*.42,hy-i*bh)}c.stroke()}
 /* çiftçi: arabanın arkasına asılı */
 c.save();c.translate(x,y+s*.1-jig);c.rotate(-g.l*.14);
 for(const d of[-1,1]){rr('#2d4f7c',d*s*.17-s*.11,-s*.42,s*.22,s*.4+d*run*s*.12,s*.06);rr('#3a1d10',d*s*.17-s*.13,-s*.08+d*run*s*.12,s*.26,s*.14,s*.05)}
 c.strokeStyle='#f4f0e6';c.lineWidth=s*.17;c.lineCap='round';c.beginPath();c.moveTo(-s*.28,-s*.86);c.lineTo(-s*.62,-s*1.06);c.moveTo(s*.28,-s*.86);c.lineTo(s*.62,-s*1.06);c.stroke();ell('#dd9d6d',-s*.66,-s*1.08,s*.1);ell('#dd9d6d',s*.66,-s*1.08,s*.1);
 rr('#f4f0e6',-s*.34,-s*1,s*.68,s*.65,s*.14);rr('#2f7f93',-s*.27,-s*1,s*.54,s*.65,s*.1);
 ell('#dd9d6d',0,-s*1.16,s*.25,s*.25);ell('#dd9d6d',-s*.26,-s*1.15,s*.07);ell('#dd9d6d',s*.26,-s*1.15,s*.07);
 kasket(s,-s*1.32);
 if(Math.abs(g.l)>.6)for(let i=0;i<2;i++)ell('#bfeaff',(i?1:-1)*s*(.42+.05*Math.sin(g.t*20)),-s*1.42,s*.05,s*.09);
 c.restore();
}
/* 2D çizim: 3D'ye geçmemiş dünyalar ve 3D açamayan cihazlar */
function cizim2(){
 c.save();
 scenery();road();
 const list=[...g.pr.filter(o=>o.z>g.z-2&&o.z<g.z+92).map(o=>({o,p:1})),...g.it.filter(o=>!o.dead&&o.z>g.z-4&&o.z<g.z+88&&mode!=='menu').map(o=>({o}))];
 for(const z of[g.eski,L.len])if(mode==='play'&&z-g.z<90&&z-g.z>-3)list.push({gate:1,o:{z}});
 list.push({me:1,o:{z:g.z}});list.sort((a,b)=>b.o.z-a.o.z);
 for(const e of list){if(e.me){if(g.h>.02){const s=s0,x=W/2+(g.x-cam())*s,w=k=>calm?0:Math.sin(g.t*9+k)*s*.08;ell('#0003',x,H*B+s*.1,s*1.2,s*.2);c.save();c.translate(0,-g.h*s*1.25);cart();const y=H*B+s*.12;poly('#a3283a',x-s*1.35,y-s*.3+w(0),x+s*1.35,y-s*.3+w(1),x+s*1.7,y+s*.34+w(2),x,y+s*.42+w(4),x-s*1.7,y+s*.34+w(3));poly('#f2c14a',x-s*1.2,y-s*.18+w(0),x+s*1.2,y-s*.18+w(1),x+s*1.45,y+s*.22+w(2),x-s*1.45,y+s*.22+w(3));poly('#1f94a6',x-s*1.05,y-s*.1+w(0),x+s*1.05,y-s*.1+w(1),x+s*1.22,y+s*.13+w(2),x-s*1.22,y+s*.13+w(3));c.restore()}else cart();continue}const z=e.o.z-g.z;if(e.gate){gate(z);continue}
  const[x,y,s]=P(e.o.x,z);if(x<-s*4||x>W+s*4)continue;c.save();c.translate(x,y);c.globalAlpha=clamp((90-z)/14,0,1);e.p?prop[e.o.k](s*e.o.q,e.o):thing[e.o.k](s,e.o);c.restore()}
 /* kasaların arkasında kalan engel, kulenin üstünden silik görünür */
 if(mode==='play'&&!(g.hava>0)&&(g.st.length>2||!kule()))for(const o of g.it){const z=o.z-g.z;if(o.dead||o.k==='kasa'||o.k==='hali'||o.k==='para'||z<.6||z>22)continue;const[x,y,s]=P(o.x,z),kx=W/2+(g.x-cam())*s0;if(Math.abs(x-kx)>s0*.62+s*.9||y<yukUst())continue;c.save();c.translate(x,y);c.globalAlpha=.72;thing[o.k](s,o);c.globalAlpha=1;ell('#d8342b',0,-s*.6,s0*.24);rr('#fff',-s0*.035,-s*.6-s0*.15,s0*.07,s0*.17,2);ell('#fff',0,-s*.6+s0*.1,s0*.045);c.restore()}
 for(const b of g.bits){c.globalAlpha=clamp((1.6-b.t)*3,0,1);if(L.tur==='kasa')box(b.x,b.y+10,s0*1.3,s0*.56,b.f,b.a);else{c.save();c.translate(b.x,b.y);c.rotate(b.a);b.pasta?katCiz(s0,b.f%4):yuk1(s0,b.f);c.restore()}}c.globalAlpha=1;
 c.restore();
}
function draw(){
 if(g.uc){c.clearRect(0,0,W,H);UC.ciz(g,L,{mode,W,H,B,calm,ayak:save.ayak})}else cizim2()
 if(g.flas>0){c.globalAlpha=Math.min(1,g.flas*1.15)*(calm?.4:.92);c.fillStyle='#fff6df';c.fillRect(0,0,W,H);c.globalAlpha=1}
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 const ty=Math.max(H*.2,138)+(L.len-g.z<34&&mode==='play'?H*.075:0);for(const t of g.txt){c.globalAlpha=clamp((1-t.t)*3,0,1);c.font=`800 ${U*.092}px "Baloo 2",sans-serif`;c.lineWidth=8;c.strokeStyle='#3a1d10';c.strokeText(t.s,W/2,ty-t.t*14);c.fillStyle=t.col;c.fillText(t.s,W/2,ty-t.t*14)}c.globalAlpha=1;
 if(g.fir>0&&!calm){c.strokeStyle='#ffffff90';c.lineCap='round';c.lineWidth=3;for(let i=0;i<14;i++){const a=i*2.4+Math.floor(g.t*18)*1.7,r=U*(.62+.25*((i*7+Math.floor(g.t*18))%5)/5),X=W/2+Math.cos(a)*r,Y=H*.42+Math.sin(a)*r*1.3;c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(a)*U*.14,Y+Math.sin(a)*U*.18);c.stroke()}}
 if(mode==='play'&&g.es&&Math.abs(g.es)>.08&&!serbest()){const d=Math.sign(g.es),a=Math.abs(g.es);c.lineCap='round';c.strokeStyle='#fff';for(let i=0;i<11;i++){const q=((g.t*(calm?0:.9+i%3*.22)+i*.37)%1.3)-.15,X=d>0?q*W:W-q*W,Y=H*(.24+.052*((i*5)%11)),l=U*(.1+.05*(i%3));c.globalAlpha=a*.6*clamp(1-Math.abs(q-.5)*1.6,0,1);c.lineWidth=2+i%2;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X-d*l*.5,Y-6,X-d*l,Y);c.stroke()}c.globalAlpha=1}
 if(mode==='play'){
  const dl=Math.abs(g.l);if(dl>.32&&!serbest()&&g.st.length){const d=-Math.sign(g.l),X=W/2+(g.x-cam())*s0+d*(s0*1.45+(calm?0:Math.sin(g.t*11)*U*.012)),Y=H*(B-.13),z=U*(.045+.03*Math.min(1,dl));c.globalAlpha=clamp((dl-.32)*4,0,1);c.lineJoin='round';for(const[a,b]of[['#3a1d10',U*.03],[dl>.7?'#ff6a55':'#ffc531',0]]){c.beginPath();c.moveTo(X+d*z*1.1,Y);c.lineTo(X-d*z*.5,Y-z);c.lineTo(X-d*z*.5,Y+z);c.closePath();c.fillStyle=a;c.fill();if(b){c.strokeStyle=a;c.lineWidth=b;c.stroke()}}c.globalAlpha=1}
  const w=U*.5,y=H*.93,x=W/2;rr('#3a1d10aa',x-w/2-5,y-13,w+10,26,13);rr('#d8342b',x-w/2,y-8,w,16,8);rr('#ffc531',x-w*.34,y-8,w*.68,16,0);rr('#5fa83a',x-w*.2,y-8,w*.4,16,0);rr('#fff',x+clamp(g.l/DEV(L.tur),-1,1)*w/2-5,y-15,10,30,5);
  if(!save.rekor.some(x=>x)&&!save.yildiz.some(y=>y.length)&&!g.drag&&g.t<9){const hx=x+Math.sin(g.t*3)*U*.2,yy=H*.7;c.font=`800 ${U*.066}px "Baloo 2",sans-serif`;c.lineWidth=7;c.strokeStyle='#3a1d10';c.fillStyle='#fff';c.strokeText('Parmağını sağa sola kaydır',x,H*.76);c.fillText('Parmağını sağa sola kaydır',x,H*.76);ell('#ffffff88',hx,yy,U*.07);ell('#fff',hx,yy,U*.04)}
 }
}
let kpY=false,tk0=-1,last=0,borc=0,ort=.0167,sp1=0,bw='',sm=-1,sn=-1,ss='';
function frame(t){
 borc+=Math.min(.13,(t-last)/1000||.016);last=t;
 /* kare süresi yumuşatılır: tek tük geciken kare yolu sıçratmaz, toplam süre değişmez */
 ort+=(borc-ort)*.12;const dt=borc>.1?borc:Math.min(borc+.004,ort+(borc-ort)*.3);borc-=dt;
 if(mode==='play'){const k=(keys.ArrowRight||0)-(keys.ArrowLeft||0);if(k)kay(k*dt*6)}
 if(self.Ses){Ses.muzik(EZGI[L.tur]);Ses.tempo(mode==='play'?1+Math.min(.16,L.k*.18)+(serbest()?.05:0):mode==='end'?.96:1)}
 if(!document.hidden){if(mode!=='dur'){/* ekran yavaşlasa da oyun hızı aynı kalır */const k=Math.max(2,Math.ceil(dt/.012));for(let i=0;i<k&&mode!=='dur';i++)step(dt/k)}draw();if(sn!==g.st.length)$('n').textContent=sn=g.st.length;if(mode==='play'&&t-sp1>120){sp1=t;const s=sayi(skor());if(s!==ss)$('puan').textContent=ss=s;if(sm!==save.money)$('para').textContent=(sm=save.money)+' lira'}if(g.san)$('gn').textContent='+'+sayi(Math.round(g.para*clamp((g.san-.6)/1.5,0,1)));const tk=g.turbo?1:+g.trb.toFixed(2);if(tk!==tk0){$('turbo').style.setProperty('--k',tk0=tk);$('turbo').classList.toggle('dolu',tk===1)}$('hali').style.setProperty('--k',g.hava>0?g.hava/g.sure:0);const ky=mode==='play'&&L.len-g.z<48;if(ky!==kpY)$('bol').style.opacity=(kpY=ky)?0:1;const w=oran().toFixed(3);if(w!==bw)$('fill').style.transform='scaleX('+(bw=w)+')'}
 requestAnimationFrame(frame);
}
li=DUNYA[save.son]?save.son:0;bo=sira(li);menu();requestAnimationFrame(frame);
/* git(dünya, durak): sınav ve deneme için doğrudan istenen durağa atlar */
self.oyun={turbo,get g(){return g},get mode(){return mode},menu,uc,skor,get L(){return L},get gorunum(){return{ust:yukUst(),yol:tavan(),kasa:boxH()}},step,save,bolumler,bolum(w,b){li=w;bo=b;start()},git(w,d=0){li=w;bo=0;start();if(d){L.d=d-1;durak();g.it=[];g.son=g.z+30;g.flas=0;g.eski=-99;g.txt=[]}}};
}
