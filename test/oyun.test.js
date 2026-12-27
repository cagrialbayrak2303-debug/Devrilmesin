// Oyunu sahte bir ekranla açar, basit bir oyuncuya bütün bölümleri oynatır.
const fs=require('fs'),vm=require('vm'),path=require('path'),k=path.join(__dirname,'..');
const sahte=()=>new Proxy(function(){},{get:(t,p)=>p===Symbol.toPrimitive?()=>0:p in t?t[p]:sahte(),set:(t,p,v)=>(t[p]=v,true),apply:()=>sahte()});
const el=()=>({style:{},classList:{toggle(){}},addEventListener(){},setAttribute(){},getBoundingClientRect:()=>({width:390,height:760}),getContext:()=>sahte()});
const els={},w={document:{getElementById:i=>els[i]=els[i]||el(),hidden:false},matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}},addEventListener(){},requestAnimationFrame(){},setTimeout(){},localStorage:{getItem:()=>null,setItem(){}},devicePixelRatio:1,console,Math,JSON,Object};
w.self=w;vm.createContext(w);
w.navigator={};w.document.addEventListener=()=>{};
w.roundRect=0;
for(const f of['veri','oyun'])vm.runInContext(fs.readFileSync(path.join(k,'js',f+'.js'),'utf8'),w,{filename:f});
const o=w.oyun;let hata=0;const den=(s,m)=>{if(!s){hata++;console.log('KALDI:',m)}};
for(let lv=0;lv<80;lv++)for(const halat of[0,5]){
 for(const u of['halat','kasa','miknatis','basla','tezgah'])o.save[u]=halat;o.git(lv);let i=0,kapali=0,carp=0,once=0;
 for(;o.mode==='play'&&i<30000;i++){const g=o.g;
  if(i%15===0){const a=g.it.filter(e=>!e.dead&&e.k!=='hali'&&e.z>g.z+.3&&e.z<g.z+24);let en=1e9,bx=g.tx;
   for(let x=-2.4;x<=2.4;x+=.2){let c=Math.abs(x-g.x)*(1+g.st.length/6);for(const e of a){const d=Math.abs(e.x-x),y=1+(e.z-g.z)*.1;if(e.k==='kasa'){if(d<.85)c-=10/y}else if(d<1.45)c+=60/y}if(c<en){en=c;bx=x}}g.tx=bx}
  once=g.hurt;o.step(1/120);if(g.hurt>once)carp++;if(i%60===0){const v=o.gorunum;if(v.ust<v.yol-1)kapali++}}
 const n=o.g.st.length,sn=(i/120).toFixed(0);console.log(`${o.L.no}. ${o.L.name}, güç ${halat}: ${n} kasa (${o.L.need}), ${carp} çarpma, ${sn} sn`);
 if(!halat&&o.L.j>=15)continue; /* son beş bölüm güçlendirme ister */
 den(o.mode==='end','tur bitmedi');den(o.g.z>=o.L.len,o.L.name+' '+o.L.no+' varamadı');den(!kapali,'kasalar yolu kapatıyor');den(Number.isFinite(o.g.l+o.g.x),'sayı bozuldu');den(n>=o.L.need[0],o.L.name+' ilk yıldız alınamıyor');
}
// uçan halı: engelin içinden geçer, süre bitince iner, adet düşer
{o.save.hali=1;o.save.ucus=0;o.git(0);const g=o.g;g.z=60;g.it.length=0;for(let z=62;z<95;z+=2)g.it.push({k:'kaya',z,x:0,d:1});const n=g.st.length;o.uc();for(let i=0;i<300;i++){g.tx=0;o.step(1/120)}den(g.st.length===n,'uçarken engele çarptı');den(o.save.hali===0,'halı eksilmedi');g.it.length=0;for(let i=0;i<120;i++)o.step(1/120);den(g.hava===0&&g.h<.1,'yere inmedi');o.uc();den(g.hava===0,'halı yokken uçtu')}
const h=fs.readFileSync(path.join(k,'index.html'),'utf8'),sur=new Set([...h.matchAll(/\?v=(\d+)|Sürüm (\d+)/g)].map(m=>m[1]||m[2]));den(sur.size===1,'sürüm sayıları farklı');
console.log(hata?hata+' sorun':'Sorun yok');process.exit(hata?1:0);
