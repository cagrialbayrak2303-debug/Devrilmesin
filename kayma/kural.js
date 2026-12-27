/* Kayma denemesi: kurallar. Ekran bilmez, sınavda da aynen çalışır.
   s: ileri yol (metre), x: yana, y: yükseklik. Yokuş hep aşağı iner. */
export const EG=.3,G=24,KENAR=4.4;
const PI2=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* vadinin yanları: yol kenarında yumuşak kıvrım, dışarıda tepe */
export const yanak=x=>{const a=Math.max(0,Math.abs(x)-4);return a<3?.13*a*a:1.17+(a-3)*.5};
const SERIT=[-3,0,3];
/* yolcu: üstüne binen hayvanlar. Her biri puanı hızlandırır. Çarpınca hepsi savrulur, yolcun yokken çarparsan tur biter */
export const YOLCU=['tavuk','kedi','kuzu'];const AZAMI=12;
export class Kosu{
 constructor(tohum=1){let t=tohum%2147483646+1;this.r=()=>(t=t*48271%2147483647)/2147483647;
  this.parca=[{s0:-60,len:130,y0:EG*60,t:'duz'}];this.rampa=[];this.para=[];this.engel=[];this.hizli=[];this.olay=[];
  this.s=0;this.x=0;this.tx=0;this.vx=0;this.y=this.zemin(0,0);this.vy=-EG*0;this.v=0;this.hava=false;this.sure=0;this.havaS=0;this.don=0;this.donH=0;this.bos=0;this.ek=0;this.toplam=0;this.yolcu=[];this.puan=0;this.enCok=0;this.koru=0;this.seri=0;this.bitti=false;this.basladi=false;this.son=70;this.sonRampa=40;this.takla=0;this.uret()}
 /* ---- yol ---- */
 parcaBul(s){const p=this.parca;let i=p.length-1;while(i>0&&p[i].s0>s)i--;return p[i]}
 zemin(s,x){const p=this.parcaBul(s),d=s-p.s0,u=clamp(d/p.len,0,1);let f=0;if(p.t==='tepe')f=p.A*(1-Math.cos(PI2*u))/2;else if(p.t==='inis')f=-p.A*u*u*(3-2*u);return p.y0-EG*d+f+yanak(x)}
 rampaY(s,x){for(const r of this.rampa){const d=s-r.s;if(d>=0&&d<=r.L&&Math.abs(x-r.x)<r.w)return r.H*(d/r.L)**2}return 0}
 yer(s,x){return this.zemin(s,x)+this.rampaY(s,x)}
 uret(){const r=this.r;
  while(this.parca.at(-1).s0+this.parca.at(-1).len<this.s+320){const a=this.parca.at(-1),y0=a.y0-EG*a.len-(a.t==='inis'?a.A:0),q=r();
   this.parca.push({s0:a.s0+a.len,y0,...(a.t!=='duz'||q<.3?{t:'duz',len:28+r()*30}:q<.68?{t:'tepe',len:34+r()*14,A:(1.7+r()*1.5)/(1+Math.max(0,this.s)/1500)}:{t:'inis',len:40+r()*16,A:5+r()*5})})}
  while(this.son<this.s+230)this.sira();
  const es=l=>{while(l.length&&l[0].s<this.s-25)l.shift()};es(this.para);es(this.engel);es(this.hizli);while(this.rampa.length&&this.rampa[0].s<this.s-40)this.rampa.shift();while(this.parca.length>1&&this.parca[1].s0<this.s-90)this.parca.shift()}
 coin(s,x,h=.7){this.para.push({s,x,y:this.zemin(s,x)+h})}
 sira(){const r=this.r,s=this.son,zor=clamp(s/1000,0,1)+clamp((s-1000)/2600,0,1)*.6,ser=SERIT[Math.floor(r()*3)];
  /* rampa: önünde para dizisi, havada para yayı, inişte boşluk */
  if(s-this.sonRampa>100+r()*60){const R={s:s+12,x:ser,L:10,H:2.3+r()*.7,w:1.75};this.rampa.push(R);this.sonRampa=s;
   for(let i=0;i<4;i++)this.coin(s+i*2.6,ser);
   const e=R.s+R.L,v=30,y=this.zemin(e,ser)+R.H,vy=v*(2*R.H/R.L-EG);for(let t=.16;t<1.9;t+=.11){const Y=y+vy*t-G/2*t*t+.5;if(Y<this.zemin(e+v*t,ser)+.9)break;this.para.push({s:e+v*t,x:ser,y:Y,hv:1})}
   /* rampayı almayana yan şeritte küçük engel */
   const yan=SERIT.filter(q=>q!==ser)[Math.floor(r()*2)];this.engel.push({k:YOLCU[Math.floor(r()*3)],s:e+6,x:yan,c:0});
   this.para.sort((a,b)=>a.s-b.s);this.son=s+12+10+66;return}
  const q=r(),bos=SERIT[Math.floor(r()*3)],dolu=SERIT.filter(a=>a!==bos),ek=(k,x,ds=0)=>this.engel.push({k,s:s+ds,x:x+(r()-.5)*.6,c:Math.floor(r()*5)});
  const sert=()=>r()<.55?'kaya':'kutuk';
  if(q<.16){this.hizli.push({s,x:bos});for(let i=1;i<6;i++)this.coin(s+4+i*3,bos);if(r()<.5)ek(sert(),dolu[0],10)}
  else if(q<.42+.0*zor){ek(sert(),dolu[Math.floor(r()*2)]);for(let i=0;i<5;i++)this.coin(s-5+i*2.6,bos)}
  else if(q<.5+zor*.27){ek(sert(),dolu[0]);ek(r()<.45+zor*.5?sert():'balya',dolu[1],r()*3);for(let i=0;i<4;i++)this.coin(s-3+i*2.6,bos)}
  else if(q<.93-zor*.03){ek('balya',dolu[0]);if(r()<.5)ek('balya',dolu[1],1);for(let i=0;i<6;i++)this.coin(s-8+i*2.8,bos*Math.sin(i/5*Math.PI/2))}
  else{const k=YOLCU[Math.floor(r()*3)];for(let i=0;i<3;i++)ek(k,bos*(1-i*.25),i*5)}
  if(q<.93&&r()<.42-zor*.2)ek(YOLCU[Math.floor(r()*3)],bos,9);
  this.engel.sort((a,b)=>a.s-b.s);this.para.sort((a,b)=>a.s-b.s);this.son=s+29-zor*8+r()*8}
 /* ---- kontrol ---- */
 firlat(cek){this.basladi=true;this.v=20+17*cek;this.ek=8*cek;this.vy=-EG*this.v;this.olay.push({t:'firla',cek})}
 /* d: parmağın ekran genişliğine oranla kaydığı yol. Yerde yana gider, havada ayrıca döndürür */
 surukle(d){if(!this.basladi||this.bitti)return;this.tx=clamp(this.tx+d*(this.hava?6:12.5),-KENAR,KENAR);if(this.hava){this.donH+=d*13;this.bos=0}}
 get kat(){return 1+this.yolcu.length*.5}
 adim(dt){
  if(!this.basladi)return;
  if(this.bitti){this.v*=Math.exp(-dt*2.2);this.s+=this.v*dt;this.y=Math.max(this.zemin(this.s,this.x),this.y+(this.vy-=G*dt)*dt);this.takla+=this.v*dt*.55;this.uret();return}
  this.sure+=dt;this.koru=Math.max(0,this.koru-dt);
  /* hız: zamanla artar, fazladan hız (rampa, okluk, dönüş) yavaşça söner */
  this.ek*=Math.exp(-dt*.42);const hed=21+Math.min(30,this.sure*.42)+this.ek;this.v+=(hed-this.v)*Math.min(1,dt*(hed>this.v?1.1:.7));
  const s0=this.s,x0=this.x,hyr=this.yer(s0,x0);this.s+=this.v*dt;
  const hv=clamp((this.tx-this.x)*11,-17,17);this.vx+=(hv-this.vx)*Math.min(1,dt*16);this.x=clamp(this.x+this.vx*dt,-KENAR,KENAR);
  /* rampanın yanına çarpılmaz, kenarından sürtünülür */
  if(!this.hava&&this.rampaY(this.s,this.x)-this.rampaY(this.s,x0)>.55&&this.rampaY(s0,x0)<.2){this.x=x0;this.vx=0}
  const yn=this.yer(this.s,this.x);
  if(!this.hava){const by=this.y+(this.vy-G*dt)*dt;
   const eg=(this.zemin(this.s,this.x)-this.zemin(this.s-.4,this.x))/.4*this.v;
   if(by>yn+.02&&this.vy-G*dt-eg>1.6){this.hava=true;this.havaS=0;this.don=this.donH=0;this.vy-=G*dt;this.y=by;this.cikis=this.s;this.olay.push({t:'uc'})}
   else{const ry=this.rampaY(this.s,this.x);this.vy=ry>0&&this.rampaY(this.s-.3,this.x)>0?(yn-this.yer(this.s-.3,this.x))/.3*this.v:eg;this.y=yn}}
  else{this.havaS+=dt;this.vy-=G*dt;this.y+=this.vy*dt;this.bos+=dt;if(this.bos>.13)this.donH=Math.round(this.donH/PI2)*PI2;this.don+=(this.donH-this.don)*Math.min(1,dt*13);
   if(this.y<=yn)this.kon(yn)}
  this.puan+=(this.s-s0)*this.kat;this.topla(s0);this.uret()}
 kon(yn){const tur=Math.round(this.don/PI2),sap=Math.abs(this.don-tur*PI2),n=Math.abs(tur);this.y=yn;this.hava=false;this.vy=(this.zemin(this.s,this.x)-this.zemin(this.s-.4,this.x))/.4*this.v;
  const o={t:'kon',sure:this.havaS,tur:n,yol:this.s-this.cikis};
  if(sap>1.15){o.kotu=1;this.v*=.62;this.ek=0}else if(n){this.ek+=5+n*3;this.toplam+=n*5;o.odul=n*5}else if(this.havaS>.7)this.ek+=2.5;
  this.don=this.donH=0;this.olay.push(o)}
 topla(s0){const y=this.y+.6;
  for(const p of this.para){if(p.al)continue;if(p.s>this.s+1.2)break;if(p.s<s0-1.2)continue;if(Math.abs(p.x-this.x)<(this.hava?2:1.25)&&Math.abs(p.y-y)<(this.hava?2.6:1.7)){p.al=1;this.toplam++;this.olay.push({t:'para'})}}
  for(const h of this.hizli)if(!h.al&&h.s<=this.s&&h.s>s0-1&&Math.abs(h.x-this.x)<1.5&&!this.hava){h.al=1;this.ek+=11;this.v+=5;this.olay.push({t:'hizlan'})}
  for(const e of this.engel){if(e.s>this.s)break;if(e.gec||e.s<=s0-.6)continue;e.gec=1;const dx=Math.abs(e.x-this.x);if(YOLCU.includes(e.k)){if(dx<1.75&&this.y-this.zemin(e.s,e.x)<2.4&&this.yolcu.length<AZAMI){e.vur=1;this.yolcu.push(e.k);this.enCok=Math.max(this.enCok,this.yolcu.length);this.olay.push({t:'bindi',k:e.k,n:this.yolcu.length})}continue}
   const yk=this.y-this.zemin(e.s,e.x),sert=e.k==='kaya'||e.k==='kutuk',r=sert?1.15:1.35;
   if(yk>(sert?1.35:1.5)){continue}
   if(dx<r){if(sert&&this.koru>0)continue;e.vur=1;if(sert&&this.yolcu.length){this.olay.push({t:'savrul',k:e.k,giden:this.yolcu.splice(0)});this.v*=.68;this.ek=0;this.koru=.9;continue}
    if(sert){this.bitti=true;this.vy=7;this.olay.push({t:'carp',k:e.k})}else{this.v*=.8;this.olay.push({t:'yumusak',k:e.k})}if(sert)return}
   else if(sert&&dx<r+.75){this.toplam+=2;this.olay.push({t:'kilpayi'})}}}
}
