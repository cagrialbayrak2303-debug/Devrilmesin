/* Zorluk, dünyalar ve fiyatlar buradan değişir. */
/* Dört dünya: tek parmak ve denge kuralı hep aynı, taşınan yük ve yer değişir.
   tur: yük çeşidi, akis: trafiğin oyuncuya göre hızı, sik: yol kenarı dükkân gibi sık dizilir */
const GORUNUM={
 koy:{props:['selvi','ev','aycicek','zeytin'],sky:['#5cc3d6','#d9f3df'],hill:['#8fc59a','#6fb06a'],field:['#e9bd4d','#e2b140'],road:['#c98552','#c27c49'],edge:'#f0d9a0'},
 tavuk:{props:['zeytin','ev','aycicek','cit'],sky:['#3fa9d8','#fdeec0'],hill:['#7db46c','#4f9a56'],field:['#8cc152','#81b748'],road:['#d2a06b','#ca9660'],edge:'#fff0c4'},
 sahil:{props:['semsiye','ev','zeytin','semsiye'],deniz:1,sky:['#2f9fe0','#d6f4f7'],hill:['#7ccfd8','#1f8fb5'],field:['#f0dba4','#e9d196'],road:['#b98f6e','#b08663'],edge:'#fff7dd'},
 dag:{props:['cam','cam','tas','ev'],dag:1,sky:['#e8654f','#ffd27a'],hill:['#9c5a77','#6d4168'],field:['#7d8f4e','#738546'],road:['#a87664','#9e6c5a'],edge:'#f3c892'},
 carsi:{props:['dukkan'],sik:1,sky:['#63bfd0','#fff0cf'],hill:['#e3b98a','#cf9a6b'],field:['#cbb59a','#c1aa8e'],road:['#b9a48c','#ac967e'],edge:'#8d7862'},
 sehir:{props:['bina','bina','bina','lamba'],sik:1,serit:1,sky:['#6fb4e8','#f7e6d2'],hill:['#a9b9c9','#8b9db0'],field:['#bfc3c2','#b5bab9'],road:['#565b63','#4f545c'],edge:'#e8e4da'},
 dugun:{props:['isikli','isikli','masali','gul'],gece:1,sky:['#3a2a66','#d9799a'],hill:['#54407c','#3f3266'],field:['#3f7a55','#38704d'],road:['#c2374b','#b52f43'],edge:'#f2cf76'}};
const DUNYA=[
 {name:'Köy yolu',tur:'kasa',birim:'kasa',varis:'PAZAR',kayip:'Araba devrildi!',hiz:10,hizArt:.9,gap:29,gapArt:2.2,sallan:.55,sallanArt:.12,
  yer:['koy','tavuk','sahil','dag'],viraj:[0,.3,.5,.9],engel:[['saman'],['tavuk','saman'],['kaya','saman','cukur'],['kaya','cukur','tavuk']]},
 {name:'Çarşı',tur:'cay',birim:'çay',varis:'KAHVE',kayip:'Tepsi boşaldı!',hiz:10,hizArt:.8,gap:28,gapArt:1.9,sallan:.62,sallanArt:.1,
  yer:['carsi'],viraj:[0,.15,.3,.45],engel:[['tabla','yaya'],['yaya','tabla','kedi'],['yaya','kedi','tabla','yaya'],['kedi','yaya','yaya','tabla']]},
 {name:'Trafik',tur:'motor',birim:'paket',varis:'TESLİMAT',kayip:'Motor devrildi!',hiz:19,hizArt:1.3,gap:27,gapArt:1.8,sallan:.6,sallanArt:.1,akis:.42,
  yer:['sehir'],viraj:[0,.1,.2,.3],engel:[['araba','dolmus'],['araba','dolmus','araba'],['araba','taksi','dolmus'],['taksi','araba','taksi','dolmus']]},
 {name:'Düğün',tur:'pasta',birim:'altın',varis:'DÜĞÜN',kayip:'Pasta devrildi!',hiz:10,hizArt:.6,gap:29,gapArt:1.8,sallan:.54,sallanArt:.04,
  yer:['dugun'],viraj:[0,.2,.35,.5],engel:[['masa','saksi'],['dans','masa'],['dans','saksi','kedi'],['dans','masa','kedi','dans']]}];
const LV=DUNYA.flatMap((d,w)=>[0,1,2,3].map(j=>{const speed=d.hiz+j*d.hizArt;
 return{...GORUNUM[d.yer[j]||d.yer[0]],...d,w,j,no:j+1,obs:d.engel[j],curve:d.viraj[j],speed,gap:d.gap-j*d.gapArt,akis:d.akis||0,
  len:Math.round(speed*(26+w+j*1.6)),sallan:d.sallan+j*d.sallanArt,cift:j<1?0:.08+j*.07+w*.02,seed:7+w*41+j*13}}));
/* Deneme aşaması: her dünyanın ilk bölümü baştan açık. Yayılırken false yap. */
const DENEME=true;
/* Atölye: para bölümlerden kazanılır, gerçek para yok. */
const FIYAT=[60,130,240,420,700];
const UP={
 halat:{name:'Denge',info:'Yükün daha az sallanır'},
 kasa:{name:'Sağlam tutuş',info:'Çarpınca daha az yük düşer'},
 miknatis:{name:'Mıknatıs',info:'Yükü uzaktan çeker'},
 basla:{name:'Hazır yük',info:'Yola fazladan yükle çık'},
 ucus:{name:'Uzun uçuş',info:'Uçan halı daha uzun gider'},
 tezgah:{name:'İyi pazarlık',info:'Her yük daha çok kazandırır'}};
const ARAC=[{name:'El arabası',kat:1},{name:'Triportör',kat:1.5,fiyat:600},{name:'Kamyonet',kat:2,fiyat:1800}];
/* Uçan halı: süre saniye, artış her seviyede eklenir, sans bölüm başına yolda çıkma olasılığı */
const HALI={sure:3,artis:.4,fiyat:40,cok:9,sans:.45};
