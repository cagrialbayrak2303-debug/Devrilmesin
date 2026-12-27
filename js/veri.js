/* Bölümler ve güçlendirmeler: zorluk ve fiyat buradan değişir.
 len: yol uzunluğu, speed: hız, gap: engel aralığı, obs: engeller, curve: viraj, need: 1-2-3 yıldız için kasa */
const LV=[
 {name:'Köy yolu',len:520,speed:15,gap:17,obs:['kaya','saman'],curve:0,need:[6,12,18],seed:7,
  sky:['#5cc3d6','#d9f3df'],hill:['#8fc59a','#6fb06a'],field:['#e9bd4d','#e2b140'],road:['#c98552','#c27c49'],edge:'#f0d9a0',props:['selvi','ev','aycicek','zeytin']},
 {name:'Tavuk geçidi',len:620,speed:17,gap:15,obs:['tavuk','tavuk','kaya','saman'],curve:.35,need:[7,14,21],seed:21,
  sky:['#3fa9d8','#fdeec0'],hill:['#7db46c','#4f9a56'],field:['#8cc152','#81b748'],road:['#d2a06b','#ca9660'],edge:'#fff0c4',props:['zeytin','ev','aycicek','cit']},
 {name:'Dağ inişi',len:720,speed:19.5,gap:14,obs:['kaya','cukur','tavuk','cukur'],curve:1,need:[8,16,24],seed:33,
  sky:['#e8654f','#ffd27a'],hill:['#9c5a77','#6d4168'],field:['#7d8f4e','#738546'],road:['#a87664','#9e6c5a'],edge:'#f3c892',props:['cam','cam','tas','ev']}];
const UP={halat:{name:'Sıkı halat',info:'Yük daha az sallanır',cost:[80,200,420]},tezgah:{name:'İyi tezgâh',info:'Kasa daha pahalı satılır',cost:[60,160,360]}};
