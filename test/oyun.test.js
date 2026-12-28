// Oyunu sahte bir ekranla açar, basit bir oyuncuya dört oyunu defalarca oynatır.
const fs=require('fs'),vm=require('vm'),path=require('path'),k=path.join(__dirname,'..');
const sahte=()=>new Proxy(function(){},{get:(t,p)=>p===Symbol.toPrimitive?()=>0:p in t?t[p]:sahte(),set:(t,p,v)=>(t[p]=v,true),apply:()=>sahte()});
const el=()=>({style:{},classList:{toggle(){}},addEventListener(){},setAttribute(){},getBoundingClientRect:()=>({width:390,height:760}),getContext:()=>sahte()});
const els={},w={document:{getElementById:i=>els[i]=els[i]||el(),hidden:false},matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}},addEventListener(){},requestAnimationFrame(){},setTimeout(){},localStorage:{getItem:()=>null,setItem(){}},devicePixelRatio:1,console,Math,JSON,Object};
w.self=w;vm.createContext(w);
w.navigator={};w.document.addEventListener=()=>{};
w.roundRect=0;
for(const f of['veri','oyun'])vm.runInContext(fs.readFileSync(path.join(k,'js',f+'.js'),'utf8'),w,{filename:f});
const o=w.oyun;let hata=0;const den=(s,m)=>{if(!s){hata++;console.log('KALDI:',m)}};
let th=1;Math.random=()=>{th=(th*48271)%2147483647;return th/2147483647};
const orta=a=>a.sort((x,y)=>x-y)[a.length>>1];
let dev=0;const skl=[0,0];for(let w=0;w<4;w++)for(const guc of[0,5])for(const DENGELE of[true,false]){dev=0;const dk=[],sk=[],sr=[],pr=[];
 for(let tur=0;tur<7;tur++){
  th=1+tur*977+w*31;for(const u of['kasa','miknatis','basla'])o.save[u]=guc;for(const u of['halat','tezgah','kalkis'])o.save[u]=guc*4;o.save.ayak=guc?4:0;o.save.turbo=guc;o.save.rekor[w]=0;o.git(w);o.g.kal={cek:1,y:0};o.firlat();let i=0,kapali=0,hiz=0,cok=0,hedef=0,gec=-1;
  for(;o.mode==='play'&&i<120*600;i++){const g=o.g;
   if(i%30===0){const a=g.it.filter(e=>!e.dead&&e.k!=='hali'&&e.k!=='para'&&e.z>g.z+.3&&e.z<g.z+24);let en=1e9,bx=g.tx;
    for(let x=-2.4;x<=2.4;x+=.2){let c=Math.abs(x-g.x)*(1+g.st.length/6);for(const e of a){const d=Math.abs(e.x-x),y=1+(e.z-g.z)*.1;if(e.k==='kasa'){if(d<.85)c-=10/y}else if(d<1.45)c+=60/y}if(c<en){en=c;bx=x}}hedef=bx+(Math.random()+Math.random()-1)*.75;gec=i+16+Math.floor(Math.random()*12)}
   /* dengeleme: yük yattıkça o yana girer, insan gibi geç */
   if(i===gec)g.tx=Math.max(-2.6,Math.min(2.6,hedef+(DENGELE&&Math.abs(g.l)>.22?g.l*2.6:0)));if(!o.uyar&&Math.abs(g.l)>1)0;const n0=g.st.length;
   if(i%60===0)o.turbo();const bl=Math.abs(g.l);o.step(1/120);if(bl>.93&&g.st.length<n0&&Math.abs(g.l)<.5)dev++;hiz=Math.max(hiz,g.sp);cok=Math.max(cok,g.it.length);if(i%60===0){const v=o.gorunum;if(v.ust<v.yol-1)kapali++}}
  den(!kapali,'yük yolu kapatıyor');den(Number.isFinite(o.g.l+o.g.x+o.skor()),'sayı bozuldu');den(cok<200,'yol temizlenmiyor '+cok);den(o.save.rekor[w]===(o.mode==='end'?o.skor():0),'rekor yazılmadı');
  pr.push(o.g.para);dk.push(o.L.d);sk.push(o.skor());sr.push(Math.round(i/120))}
 console.log(`${o.L.name}, güç ${guc}, ${DENGELE?'dengeliyor':'dengelemiyor'}: devrilme ${(dev/7).toFixed(1)}, durak ${orta(dk)} (${dk[0]}-${dk.at(-1)}), skor ${orta(sk)}, para ${orta(pr)}, süre ${orta(sr)} sn (${sr[0]}-${sr.at(-1)})`);
 skl[DENGELE?0:1]=orta(sk);if(!DENGELE){den(o.L.tur==='pasta'&&!guc||skl[0]>skl[1]*1.25,o.L.name+' dengelemek işe yaramıyor '+skl);continue}
 den(orta(dk)>=(guc?3:2),o.L.name+' fazla zor');den(orta(sr)<420,o.L.name+' fazla kolay');
}
// zorluk her durakta artar, köyde dört manzara sırayla gelir
{let h=0;const y=[];for(let d=0;d<9;d++){o.git(0,d);den(o.L.speed>h,'hızlanmıyor');h=o.L.speed;y.push(o.L.yer)}den(new Set(y.slice(0,4)).size===4&&y[4]===y[0],'manzara sırası');}
// uçan halı: engelin içinden geçer, süre bitince iner, adet düşer
{o.save.hali=1;o.save.ucus=0;o.git(0);const g=o.g;g.z=60;g.son=1e6;g.it.length=0;for(let z=62;z<95;z+=2)g.it.push({k:'kaya',z,x:0,d:1});const n=g.st.length;o.uc();for(let i=0;i<300;i++){g.tx=0;o.step(1/120)}den(g.st.length===n,'uçarken engele çarptı');den(o.save.hali===0,'halı eksilmedi');g.it.length=0;for(let i=0;i<120;i++)o.step(1/120);den(g.hava===0&&g.h<.1,'yere inmedi');o.uc();den(g.hava===0,'halı yokken uçtu')}
// 3D dosyalarında yazım hatası olmasın
for(const f of['uc','modeller','cevre']){const r=require('child_process').spawnSync(process.execPath,['--input-type=module','--check'],{input:fs.readFileSync(path.join(k,'js',f+'.js'))});den(r.status===0,f+'.js bozuk: '+r.stderr)}
const h=fs.readFileSync(path.join(k,'index.html'),'utf8'),sur=new Set([...h.matchAll(/\?v=(\d+)|Sürüm (\d+)/g)].map(m=>m[1]||m[2]));den(sur.size===1,'sürüm sayıları farklı');
console.log(hata?hata+' sorun':'Sorun yok');process.exit(hata?1:0);
