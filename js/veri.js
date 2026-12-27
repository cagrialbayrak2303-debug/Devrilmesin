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
/* engel: [hangi bölümden sonra çıkar (0'dan sayılır), engel]. yer: [hangi bölümden sonra, görünüş] */
const DUNYA=[
 {name:'Köy yolu',tur:'kasa',birim:'kasa',varis:'PAZAR',kayip:'Araba devrildi!',hiz:12,sallan:.5,viraj:.9,
  yer:[[0,'koy'],[5,'tavuk'],[10,'sahil'],[15,'dag']],engel:[[0,'saman'],[1,'kaya'],[4,'tavuk'],[7,'cukur'],[11,'tavuk'],[14,'kaya']]},
 {name:'Çarşı',tur:'cay',birim:'çay',varis:'KAHVE',kayip:'Tepsi boşaldı!',hiz:12,sallan:.55,viraj:.45,
  yer:[[0,'carsi']],engel:[[0,'tabla'],[1,'yaya'],[4,'kedi'],[7,'yaya'],[12,'kedi'],[15,'yaya']]},
 {name:'Trafik',tur:'motor',birim:'paket',varis:'TESLİMAT',kayip:'Motor devrildi!',hiz:21,sallan:.55,viraj:.3,akis:.42,
  yer:[[0,'sehir']],engel:[[0,'araba'],[1,'dolmus'],[4,'taksi'],[8,'taksi'],[12,'dolmus'],[15,'taksi']]},
 {name:'Düğün',tur:'pasta',birim:'altın',varis:'DÜĞÜN',kayip:'Pasta devrildi!',hiz:12,sallan:.46,sallanArt:.4,viraj:.35,
  yer:[[0,'dugun']],engel:[[0,'masa'],[1,'saksi'],[3,'dans'],[7,'kedi'],[11,'dans'],[15,'kedi']]}];
/* Zorluk eğrisi: j bölüm sırası (0-19). Hız hem bölümden bölüme hem bölüm içinde artar. */
const BOLUM=20;
const LV=DUNYA.flatMap((d,w)=>Array.from({length:BOLUM},(_,j)=>{const k=j/(BOLUM-1),speed=d.hiz*(1+k*1.05),hizlan=.18+k*.24,ort=speed*(1+hizlan/2),yer=d.yer.filter(y=>j>=y[0]).at(-1)[1],akis=d.akis||0;
 return{...GORUNUM[yer],...d,yer,w,j,no:j+1,obs:d.engel.filter(e=>j>=e[0]).map(e=>e[1]),speed,hizlan,akis,
  curve:j<2?0:d.viraj*(.35+k*.65),
  gap:ort*(1-akis)*(2.3-k*1.15),   /* engeller arası süre: 2,3 saniyeden 1,15 saniyeye iner */
  len:Math.round(ort*(26+k*12)),   /* bölüm 26 saniyeden 38 saniyeye uzar */
  sallan:d.sallan*(1+k*(d.sallanArt||.75)),cift:j<3?0:.08+k*.4,git:1+k*.6,seed:7+w*41+j*13}}));
/* Deneme aşaması: her dünyanın ilk bölümü baştan açık. Yayılırken false yap. */
const DENEME=true;
/* Atölye: para bölümlerden kazanılır, gerçek para yok. */
const FIYAT=[60,140,300,600,1100];
const UP={
 halat:{name:'Denge',info:'Yükün daha az sallanır'},
 kasa:{name:'Sağlam tutuş',info:'Çarpınca daha az yük düşer'},
 miknatis:{name:'Mıknatıs',info:'Yükü uzaktan çeker'},
 basla:{name:'Hazır yük',info:'Yola fazladan yükle çık'},
 ucus:{name:'Uzun uçuş',info:'Uçan halı daha uzun gider'},
 tezgah:{name:'İyi pazarlık',info:'Her yük daha çok kazandırır'}};
const ARAC=[{name:'El arabası',kat:1},{name:'Triportör',kat:1.5,fiyat:900},{name:'Kamyonet',kat:2,fiyat:3500}];
/* Uçan halı: süre saniye, artış her seviyede eklenir, sans bölüm başına yolda çıkma olasılığı */
const HALI={sure:3,artis:.4,fiyat:40,cok:9,sans:.45};
