/* Zorluk, dünyalar ve fiyatlar buradan değişir. */
/* Dört dünya: tek parmak ve denge kuralı hep aynı, taşınan yük ve yer değişir.
   tur: yük çeşidi, akis: trafiğin oyuncuya göre hızı. GORUNUM yalnız 2D çizim içindir, 3D görünüş uc.js'te. */
const GORUNUM={
 koy:{props:['selvi','ev','aycicek','zeytin'],sky:['#5cc3d6','#d9f3df'],hill:['#8fc59a','#6fb06a'],field:['#e9bd4d','#e2b140'],road:['#c98552','#c27c49'],edge:'#f0d9a0'},
 tavuk:{props:['zeytin','ev','aycicek','cit'],sky:['#3fa9d8','#fdeec0'],hill:['#7db46c','#4f9a56'],field:['#8cc152','#81b748'],road:['#d2a06b','#ca9660'],edge:'#fff0c4'},
 sahil:{props:['semsiye','ev','zeytin','semsiye'],deniz:1,sky:['#2f9fe0','#d6f4f7'],hill:['#7ccfd8','#1f8fb5'],field:['#f0dba4','#e9d196'],road:['#b98f6e','#b08663'],edge:'#fff7dd'},
 dag:{props:['cam','cam','tas','ev'],dag:1,sky:['#e8654f','#ffd27a'],hill:['#9c5a77','#6d4168'],field:['#7d8f4e','#738546'],road:['#a87664','#9e6c5a'],edge:'#f3c892'},
 carsi:{props:['dukkan'],sik:1,sky:['#63bfd0','#fff0cf'],hill:['#e3b98a','#cf9a6b'],field:['#cbb59a','#c1aa8e'],road:['#b9a48c','#ac967e'],edge:'#8d7862'},
 sehir:{props:['bina','bina','bina','lamba'],sik:1,serit:1,sky:['#6fb4e8','#f7e6d2'],hill:['#a9b9c9','#8b9db0'],field:['#bfc3c2','#b5bab9'],road:['#565b63','#4f545c'],edge:'#e8e4da'},
 dugun:{props:['isikli','isikli','masali','gul'],gece:1,sky:['#3a2a66','#d9799a'],hill:['#54407c','#3f3266'],field:['#3f7a55','#38704d'],road:['#c2374b','#b52f43'],edge:'#f2cf76'}};
/* engel: [hangi duraktan sonra çıkar (0'dan sayılır), engel]. yer: her durakta sıradaki görünüşe geçilir */
const DUNYA=[
 {name:'Köy yolu',tur:'kasa',birim:'kasa',varis:'PAZAR',kayip:'Kasalar devrildi!',hiz:12,sallan:.5,viraj:.9,
  yer:['koy','tavuk','sahil','dag'],engel:[[0,'saman'],[1,'kaya'],[2,'tavuk'],[3,'cukur'],[4,'tavuk'],[5,'kaya']]},
 {name:'Çarşı',tur:'cay',birim:'çay',varis:'KAHVE',kayip:'Tepsi boşaldı!',hiz:12,sallan:.55,viraj:.45,
  yer:['carsi'],engel:[[0,'tabla'],[1,'yaya'],[2,'kedi'],[3,'yaya'],[4,'kedi'],[5,'yaya']]},
 {name:'Trafik',tur:'motor',birim:'paket',varis:'TESLİMAT',kayip:'Paketler devrildi!',hiz:21,sallan:.55,viraj:.3,akis:.42,
  yer:['sehir'],engel:[[0,'araba'],[1,'dolmus'],[2,'taksi'],[3,'taksi'],[4,'dolmus'],[5,'taksi']]},
 {name:'Düğün',tur:'pasta',birim:'altın',varis:'DÜĞÜN',kayip:'Pasta devrildi!',hiz:12,sallan:.46,sallanArt:.4,viraj:.35,
  yer:['dugun'],engel:[[0,'masa'],[1,'saksi'],[2,'dans'],[3,'kedi'],[4,'dans'],[5,'kedi']]}];
/* Tek koşu: bölüm yok, yol bitmez. Duraklarda yük teslim edilir, sonra yol hızlanır ve zorlaşır.
   p: geçilen durak (küsuratlı), zorluk her an buna göre hesaplanır. */
const zorluk=(L,p)=>{const k=1-Math.exp(-p/5),u=Math.max(0,p-7); /* u: ustalar için ek zorluk */
 L.k=k;L.u=u;L.speed=L.hiz*(1+k*1.15+p*.045+u*.05);
 L.gap=L.speed*(1-L.akis)*(2.35-k*1.3)/(1+p*.045+u*.12);   /* engeller arası süre 2,3 saniyeden başlar, hep kısalır */
 L.sallan=L.sallan0*(1+k*(L.sallanArt||.75)+p*.02+u*.09);
 L.curve=L.viraj*Math.max(0,Math.min(1,p-.6))*(.35+k*.65);
 L.cift=p<1?0:Math.min(.95,.08+k*.5+p*.02);L.git=1+k*.6;return L};
const durakBoy=L=>Math.round(L.speed*Math.min(26,17+2*L.d));   /* duraklar arası 17 saniyeden 26 saniyeye uzar */
const yerSec=L=>{const n=L.yer0.length;L.yer=L.yer0[L.d%n];L.vakit=Math.floor(L.d/n)%3;L.obs=L.engel.filter(e=>L.d>=e[0]).map(e=>e[1]);return Object.assign(L,{deniz:0,dag:0,gece:0},GORUNUM[L.yer])};
const kosu=w=>{const d=DUNYA[w],L=zorluk(yerSec({akis:0,...d,w,d:0,yer0:d.yer,sallan0:d.sallan}),0);L.len=durakBoy(L);return L};
/* Atölye: para teslim edilen yükten kazanılır, gerçek para yok. */
const FIYAT=[60,140,300,600,1100];
/* Ana ekrandaki üç kart: küçük adımlarla 20 seviye, ilk fiyat düşük, her tur sonrası bir şey alınabilsin */
const ANA={
 halat:{name:'Denge',info:'Yük az sallansın'},
 kasa:{name:'Tutuş',info:'Çarpınca az yük düşsün'},
 tezgah:{name:'Kazanç',info:'Daha çok para'}};
const ANASON=20,anaFiyat=l=>l<ANASON?Math.round(25*1.25**l/5)*5:undefined;
/* Hedef: her oyunun kendi seviyesi var, hedef durağa varınca seviye atlanır ve ödül gelir */
const hedefDurak=s=>s+1,hedefOdul=s=>30+s*30;
const UP={
 turbo:{name:'Turbo',info:'Para topladıkça dolar, basınca uçarsın'},
 miknatis:{name:'Mıknatıs',info:'Yükü ve parayı uzaktan çeker'},
 basla:{name:'Hazır yük',info:'Yola fazladan yükle çık'},
 ucus:{name:'Uzun uçuş',info:'Uçan halı daha uzun gider'}};
/* Ayağındaki dört oyunda da görünür ve çalışır. kat: kazanç çarpanı, yuk: durakta fazladan hazır yük, hak: durak başına bedava çarpma, uzun: fırlama ve turbo süresi çarpanı */
const AYAK=[{name:'Eski ayakkabı',kat:1,yuk:0,hak:0,uzun:1},
 {name:'Spor ayakkabı',kat:1.25,yuk:1,hak:0,uzun:1,fiyat:250,info:'1,25 kat para, +1 hazır yük'},
 {name:'Paten',kat:1.5,yuk:2,hak:0,uzun:1.1,fiyat:800,info:'1,5 kat para, +2 hazır yük, turbo biraz uzun'},
 {name:'Kaykay',kat:2,yuk:3,hak:1,uzun:1.15,fiyat:2000,info:'2 kat para, +3 hazır yük, her durakta 1 çarpma bedava'},
 {name:'Tekerlekli kayak',kat:2.5,yuk:4,hak:1,uzun:1.3,fiyat:4500,info:'2,5 kat para, +4 hazır yük, 1 çarpma bedava, turbo uzun'}];
/* Turbo: yoldaki paralar doldurur (dolum: para başına), dolunca düğmeyle ateşlenir */
const TURBO={dolum:.04,sure:l=>1.1+.3*l};
/* Uçan halı: süre saniye, artış her seviyede eklenir, sans durak başına yolda çıkma olasılığı */
const HALI={sure:3,artis:.4,fiyat:40,cok:9,sans:.45};

/* Denge, oyunun kalbi: gerçek terazi.
   Dururken ve yavaş kayarken (vs altı) denge hiç bozulmaz. Hızlı sağa geçilirse yük sola düşer, hızlı sola geçilirse sağa.
   Sola düşen yükü sola gidip altına girerek toplarsın; gereğinden hızlı gidersen bu kez sağa yatar.
   b: bu kadar yatıklık kendiliğinden oturur, ötesi kendi ağırlığıyla düşer. a: düşme isteği (- ise yük hafif, kendi doğrulur).
   vs: güvenli hız. it: hızlı geçişin savurması. al: altına girmenin toparlaması. has: bölümün hassasiyeti */
const DENGE=(tur,n,p,halat,has=1)=>{const m=tur==='pasta'?4+Math.min(p,10)*.8:n,f=Math.min(1.15,(m+3)/15),y=1-.01*halat;
 return{b:.26-.07*f-.004*Math.min(p,10),a:(TER.a0+TER.a*f)*(f>.3?y*has:1),vs:(TER.vs-.6*f-.06*Math.min(p,12))*(1+.012*halat),it:(TER.it+.55*f)*y*has,al:TER.al+.7*f}};
const TER={a0:-1,a:4.6,vs:2.6,it:1.3,al:1.6,son:2.2};
/* DEV: yük bu kadar yatınca devrilir */
const DEV=tur=>tur==='kasa'||tur==='motor'?1.5:1.3;
const KULE=[[20,3],[15,2],[10,1.5]],kuleKat=n=>(KULE.find(k=>n>=k[0])||[0,1])[1];

/* ---------- Bölümler ----------
   Her oyunda 50 bölüm. Bölüm: istenen yükle varışa ulaş. Fazla yük fazla yıldız, ama denge o kadar zor.
   Zorluk tek sayıdan (0-1) gelir: hız ve engel azar azar, denge hassasiyeti (has) hepsinden çok artar. */
const BOLUM=50,YENI=[0,3,7,12,18,25]; /* sıradaki engel kaçıncı bölümden sonra çıkar */
const CESIT={
 duz:{ad:''},
 ruzgar:{ad:'Rüzgârlı',info:'Rüzgâr yükü yana iter'},
 viraj:{ad:'Virajlı',info:'Yol kıvrılır, yük savrulur'},
 kalabalik:{ad:'Kalabalık',info:'Engeller daha sık'},
 dolu:{ad:'Dolu yük',info:'Yük baştan hazır, düşürme'},
 buyuk:{ad:'Ağır yük',info:'Çok yük, uzun yol, rüzgâr'}};
const HEDEF={kasa:[3,19],cay:[4,14],motor:[4,11],pasta:[4,15]};
const cesit=b=>b%10===0?'buyuk':b%5===0?'dolu':b<6?'duz':{3:'ruzgar',4:'kalabalik',6:'viraj',8:'ruzgar',9:b>10?'viraj':'duz',1:b>20?'kalabalik':'duz'}[b%10]||'duz';
const bolumZor=(L,o)=>{const u=Math.min(1,(L.b-1+o*.6)/(BOLUM-1)),c=L.cesit;
 L.zor=u;L.k=u*.85;L.u=0;L.speed=L.hiz*(1+.85*u**.9);L.has=.85+.5*u;
 L.gap=L.speed*(1-L.akis)*(2.45-1.55*u)/(c==='kalabalik'?1.22:1);
 L.curve=L.viraj*Math.min(1,.12+u*1.1)*(c==='viraj'?1.9:1);L.vir=c==='viraj'?1:0;
 L.ruzgar=c==='ruzgar'?.55+.75*u:c==='buyuk'?.35+.45*u:0;
 L.cift=L.b<5?0:.06+.55*u;L.git=1+.6*u;return L};
const bolum=(w,b)=>{const d=DUNYA[w],i=b-1,t=i/(BOLUM-1),y=d.yer.length,c=cesit(b),[h0,h1]=HEDEF[d.tur],s=Math.floor(i/3);
 const L={akis:0,...d,w,b,cesit:c,d:Math.floor(i/7),yer0:d.yer,sallan0:d.sallan,yer:d.yer[s%y],vakit:(y>1?s+Math.floor(s/y):s)%3,deniz:0,dag:0,gece:0};
 Object.assign(L,GORUNUM[L.yer]);L.obs=d.engel.filter((_,k)=>i>=YENI[k]).map(e=>e[1]);
 L.hedef=Math.round(h0+(h1-h0)*t**.8)+(c==='buyuk'?1:0);L.yildiz=[L.hedef,L.hedef+2,L.hedef+4];L.bas=c==='dolu'||c==='buyuk'?L.hedef+1:0;
 bolumZor(L,0);L.len=Math.round(L.speed*(20+16*t+(c==='buyuk'?6:0)));return L};
/* yeni yıldız başına ödül */
const bolumOdul=b=>15+b*4;
