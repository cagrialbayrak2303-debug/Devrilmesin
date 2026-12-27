// Kayma denemesinin kurallarını insana benzeyen bir oyuncuyla sınar.
const fs=require('fs'),path=require('path');let hata=0;const den=(s,m)=>{if(!s){hata++;console.log('KALDI:',m)}};
(async()=>{const {Kosu,KENAR}=await import('data:text/javascript;base64,'+fs.readFileSync(path.join(__dirname,'../kayma/kural.js')).toString('base64'));
 const sur=[],yol=[],hv=[],para=[];let ucus=0,kotu=0;
 for(let t=1;t<=25;t++){const k=new Kosu(t*7919),r=k.r;k.firlat(1);let hed=0,gec=-1,i=0,h=0;
  for(;!k.bitti&&i<120*400;i++){
   if(i%36===0){let en=1e9,bx=k.x;const uz=k.v*1.15;for(let x=-4;x<=4;x+=.4){let c=Math.abs(x-k.x)*.6;for(const e of k.engel)if(e.s>k.s+1&&e.s<k.s+uz&&Math.abs(e.x-x)<1.7)c+=(e.k==='kaya'||e.k==='kutuk')?60:e.k==='balya'?8:0;for(const e of k.engel)if(['tavuk','kedi','kuzu'].includes(e.k)&&e.s>k.s+1&&e.s<k.s+uz&&Math.abs(e.x-x)<1.3)c-=14;for(const p of k.para)if(!p.al&&p.s>k.s&&p.s<k.s+uz&&Math.abs(p.x-x)<1)c-=2;if(c<en){en=c;bx=x}}hed=bx+(Math.sin(i*12.9898+t)*43758.5%1)*1.1;gec=i+28}
   if(i===gec)k.tx=Math.max(-KENAR,Math.min(KENAR,hed));
   k.adim(1/120);if(k.hava)h++;for(const o of k.olay.splice(0)){if(o.t==='kon'&&o.sure>.35)ucus++;if(o.kotu)kotu++}
   if(!Number.isFinite(k.y+k.v+k.x))break}
  den(Number.isFinite(k.y+k.v),'sayı bozuldu');den(k.y>=k.zemin(k.s,k.x)-.6,'yerin altında');den(k.para.length<400&&k.engel.length<120,'yol temizlenmiyor');
  sur.push(i/120);yol.push(k.s);hv.push(h/i);para.push(k.enCok)}
 const o=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
 console.log(`süre ${o(sur).toFixed(0)} sn (${Math.min(...sur).toFixed(0)}-${Math.max(...sur).toFixed(0)}), yol ${o(yol).toFixed(0)} m, en çok yolcu ${o(para)}, havada %${(o(hv)*100).toFixed(0)}, tur başına ${(ucus/25).toFixed(1)} uçuş`);
 den(o(sur)>18&&o(sur)<200,'tur süresi hedef dışı');den(o(hv)>.12,'az uçuluyor');den(kotu===0,'dönmeden kötü iniş oldu');
 /* havada bir tam dönüş ödül verir, yarım dönüş ceza */
 for(const[d,bek]of[[.49,1],[.25,0]]){const k=new Kosu(5);k.firlat(1);k.para=[];k.engel=[];k.hava=true;k.cikis=k.s;k.y+=9;k.vy=4;k.surukle(d);let s;for(let i=0;i<400&&!s;i++){k.engel=[];if(!bek){k.bos=0;k.donH=3.1}k.adim(1/120);s=k.olay.find(q=>q.t==='kon')}den(s&&(bek?s.tur===1&&!s.kotu:s.kotu),'dönüş kuralı '+d)}
 console.log(hata?hata+' sorun':'Kayma sorunsuz');process.exit(hata?1:0)})();
