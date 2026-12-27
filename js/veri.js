/* Zorluk, bölümler ve fiyatlar buradan değişir. */
const BOLGE=[
 {name:'Köy yolu',curve:0,props:['selvi','ev','aycicek','zeytin'],
  sky:['#5cc3d6','#d9f3df'],hill:['#8fc59a','#6fb06a'],field:['#e9bd4d','#e2b140'],road:['#c98552','#c27c49'],edge:'#f0d9a0'},
 {name:'Tavuk geçidi',curve:.3,props:['zeytin','ev','aycicek','cit'],
  sky:['#3fa9d8','#fdeec0'],hill:['#7db46c','#4f9a56'],field:['#8cc152','#81b748'],road:['#d2a06b','#ca9660'],edge:'#fff0c4'},
 {name:'Sahil yolu',curve:.55,props:['semsiye','ev','zeytin','semsiye'],deniz:1,
  sky:['#2f9fe0','#d6f4f7'],hill:['#7ccfd8','#1f8fb5'],field:['#f0dba4','#e9d196'],road:['#b98f6e','#b08663'],edge:'#fff7dd'},
 {name:'Dağ inişi',curve:1,props:['cam','cam','tas','ev'],dag:1,
  sky:['#e8654f','#ffd27a'],hill:['#9c5a77','#6d4168'],field:['#7d8f4e','#738546'],road:['#a87664','#9e6c5a'],edge:'#f3c892'}];
/* Her bölgede 3 bölüm. Hız ve engel sıklığı her bölümde azar azar artar. */
const ENGEL=[['saman'],['kaya','saman'],['kaya','saman','kaya'],['tavuk','saman'],['tavuk','kaya','saman'],['tavuk','tavuk','kaya'],['cukur','saman','kaya'],['cukur','kaya','tavuk'],['cukur','kaya','tavuk','saman'],['kaya','cukur'],['kaya','cukur','tavuk'],['kaya','cukur','tavuk','cukur']];
const LV=ENGEL.map((obs,i)=>{const b=BOLGE[Math.floor(i/3)],speed=10+i*.62;
 return{...b,no:i+1,obs,speed,gap:29-i*1.05,len:Math.round(speed*(27+i*.8)),
  sallan:.55+i*.04,   /* yükün sallanma çarpanı */
  cift:i<4?0:.1+i*.025, /* yan yana iki engel olasılığı */
  seed:7+i*13}});
/* Atölye: para bölümlerden kazanılır, gerçek para yok. */
const FIYAT=[60,130,240,420,700];
const UP={
 halat:{name:'Sıkı halat',info:'Yük daha az sallanır'},
 kasa:{name:'Sağlam kasa',info:'Çarpınca daha az kasa düşer'},
 miknatis:{name:'Mıknatıs',info:'Kasaları uzaktan çeker'},
 basla:{name:'Hazır yük',info:'Yola fazladan kasayla çık'},
 tezgah:{name:'İyi tezgâh',info:'Her kasa daha pahalıya satılır'}};
const ARAC=[{name:'El arabası',kat:1},{name:'Triportör',kat:1.5,fiyat:600},{name:'Kamyonet',kat:2,fiyat:1800}];
