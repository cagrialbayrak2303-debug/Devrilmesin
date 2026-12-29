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
  th=1+tur*977+w*31;for(const u of['miknatis','basla'])o.save[u]=guc;for(const u of['halat','tezgah','kasa'])o.save[u]=guc*4;o.save.ayak=guc?4:0;o.save.turbo=guc;o.save.rekor[w]=0;o.git(w);let i=0,kapali=0,hiz=0,cok=0,hedef=0,gec=-1;
  for(;o.mode==='play'&&i<120*600;i++){const g=o.g;
   if(i%30===0){const a=g.it.filter(e=>!e.dead&&e.k!=='hali'&&e.k!=='para'&&e.z>g.z+.3&&e.z<g.z+24);let en=1e9,bx=g.tx;
    for(let x=-2.4;x<=2.4;x+=.2){let c=Math.abs(x-g.x)*(1+g.st.length/6);for(const e of a){const d=Math.abs(e.x-x),y=1+(e.z-g.z)*.1;if(e.k==='kasa'){if(d<.85)c-=10/y}else if(d<1.45)c+=60/y}if(c<en){en=c;bx=x}}hedef=bx+(Math.random()+Math.random()-1)*.75;gec=i+16+Math.floor(Math.random()*12)}
   /* dengeleme: yük yatınca ters yana gider, insan gibi geç */
   if(i===gec)g.tx=DENGELE&&Math.abs(g.l)>.3&&Math.random()<.7?Math.max(-3.1,Math.min(3.1,g.x-Math.sign(g.l)*(.5+Math.abs(g.l)*.5))):Math.max(-2.6,Math.min(2.6,hedef));if(!o.uyar&&Math.abs(g.l)>1)0;const n0=g.st.length;
   if(i%60===0)o.turbo();const bl=Math.abs(g.l);o.step(1/120);if(bl>1.2&&g.st.length<n0&&Math.abs(g.l)<.5)dev++;hiz=Math.max(hiz,g.sp);cok=Math.max(cok,g.it.length);if(i%60===0){const v=o.gorunum;if(v.ust<v.yol-1)kapali++}}
  den(!kapali,'yük yolu kapatıyor');den(Number.isFinite(o.g.l+o.g.x+o.skor()),'sayı bozuldu');den(cok<200,'yol temizlenmiyor '+cok);den(o.save.rekor[w]===(o.mode==='end'?o.skor():0),'rekor yazılmadı');
  pr.push(o.g.para);dk.push(o.L.d);sk.push(o.skor());sr.push(Math.round(i/120))}
 console.log(`${o.L.name}, güç ${guc}, ${DENGELE?'dengeliyor':'dengelemiyor'}: devrilme ${(dev/7).toFixed(1)}, durak ${orta(dk)} (${dk[0]}-${dk.at(-1)}), skor ${orta(sk)}, para ${orta(pr)}, süre ${orta(sr)} sn (${sr[0]}-${sr.at(-1)})`);
 skl[DENGELE?0:1]=orta(sk);if(!DENGELE){den(o.L.tur==='pasta'&&!guc||skl[0]>skl[1]*1.25,o.L.name+' dengelemek işe yaramıyor '+skl);continue}
 den(orta(dk)>=(guc?3:2),o.L.name+' fazla zor');den(orta(sr)<420,o.L.name+' fazla kolay');
}
// bölümler: her oyunda en az 50; oyuncu ilerledikçe biraz güçlenir, geçme oranı yine de gittikçe düşer ama sıfırlanmaz
function bolumOyna(w,b,to,DENGELE=true){th=1+to*977+w*31+b*101;const gu=Math.min(20,Math.floor(b*.36));for(const u of['halat','tezgah','kasa'])o.save[u]=gu;o.save.miknatis=o.save.basla=Math.min(4,Math.floor(b/12));o.save.ayak=Math.min(3,Math.floor(b/16));o.save.turbo=0;o.bolum(w,b);
 let i=0,hedef=0,gec=-1;for(;o.mode==='play'&&i<120*200;i++){const g=o.g;
  if(i%26===0){const a=g.it.filter(e=>!e.dead&&e.k!=='hali'&&e.k!=='para'&&e.z>g.z+.3&&e.z<g.z+24);let en=1e9,bx=g.tx;const ist=g.st.length<o.L.hedef+1;
   for(let x=-2.4;x<=2.4;x+=.2){let c=Math.abs(x-g.x)*(1+g.st.length/6);for(const e of a){const d=Math.abs(e.x-x),y=1+(e.z-g.z)*.1;if(e.k==='kasa'){if(d<.85)c-=(ist?10:-6)/y}else if(d<1.45)c+=60/y}if(c<en){en=c;bx=x}}hedef=bx+(Math.random()+Math.random()-1)*.6;gec=i+14+Math.floor(Math.random()*10)}
  if(i===gec)g.tx=DENGELE&&Math.abs(g.l)>.3&&Math.random()<.7?Math.max(-3.1,Math.min(3.1,g.x-Math.sign(g.l)*(.5+Math.abs(g.l)*.5))):Math.max(-2.6,Math.min(2.6,hedef));o.step(1/120)}
 return{y:o.g.kaz||0,sr:i/120}}
{const DB=[[1,5],[6,15],[16,25],[26,35],[36,45],[46,50]];
 for(let w=0;w<4;w++){const oran=[];let ys=0,say=0,en=0;for(const[a,z]of DB){let n=0,k=0;for(let b=a;b<=z;b++)for(let t=0;t<(z<6||a>45?10:5);t++){const r=bolumOyna(w,b,t);n++;if(r.y)k++;ys+=r.y;say+=r.y?1:0;en=Math.max(en,r.sr)}oran.push(Math.round(100*k/n))}
  let k0=0;for(let t=0;t<40;t++)if(bolumOyna(w,30+t%10,t,false).y)k0++;
  console.log(`${o.L.name} bölümleri: geçme yüzdesi ${DB.map((d,i)=>d.join('-')+': '+oran[i]).join(', ')}; 30-39 dengelemeden ${Math.round(k0/.4)}; en uzun ${Math.round(en)} sn`);
  den(oran[0]>=80,o.L.name+' ilk bölümler zor');den(oran[5]>=8&&oran[5]<=60,o.L.name+' son bölümler ayarsız '+oran[5]);den(oran[0]>oran[2]&&oran[2]>oran[5],o.L.name+' bölümler gittikçe zorlaşmıyor')}
 // her bölüm bir öncekinden hassas; geçince sıradaki açılır, yıldız düşmez
 for(let w=0;w<4;w++){let h=0;for(let b=1;b<=50;b++){o.bolum(w,b);den(o.L.has>h&&o.L.b===b&&o.L.hedef>0&&o.L.obs.length>0,'bölüm bozuk '+w+' '+b);h=o.L.has}}
 o.save.yildiz=[[],[],[],[]];o.bolum(0,1);const g=o.g;g.it.length=0;g.son=1e9;while(g.st.length<o.L.yildiz[2])g.st.push(1);g.z=o.L.len+.1;o.step(1/60);den(o.mode==='end'&&o.save.yildiz[0][0]===3,'3 yıldız yazılmadı');
 o.bolum(0,1);o.g.st.length=o.L.hedef-1;o.g.it.length=0;o.g.z=o.L.len+.1;o.step(1/60);den(o.save.yildiz[0][0]===3&&!o.g.rek,'eksik yük geçti ya da yıldız düştü');}
// zorluk her durakta artar, köyde dört manzara sırayla gelir
{let h=0;const y=[];for(let d=0;d<9;d++){o.git(0,d);den(o.L.speed>h,'hızlanmıyor');h=o.L.speed;y.push(o.L.yer)}den(new Set(y.slice(0,4)).size===4&&y[4]===y[0],'manzara sırası');}
// denge kuralı: yük sola yattıysa sağa gidince hızla düzelir, öbür yana savrulmaz; yol kenarında da işler; aynı yana gitmek kurtarmaz
for(let w=0;w<4;w++)for(const y of[-1,1])for(const kenar of[0,2.65]){const kur=()=>{o.git(w);const g=o.g;g.son=1e9;g.it.length=0;if(o.L.tur!=='pasta')while(g.st.length<12)g.st.push(1);g.t=3;g.x=g.tx=-y*kenar;g.vi=0;g.l=.8*y;g.lv=.4*y;return g};
 let g=kur(),ters=0;g.tx=Math.max(-3.1,Math.min(3.1,g.x-y*1.1));for(let i=0;i<54;i++){o.step(1/120);ters=Math.max(ters,-g.l*y)}den(Math.abs(g.l)<.2&&ters<.2,o.L.name+' ters yana gidince düzelmiyor '+g.l.toFixed(2)+' '+ters.toFixed(2));
 if(!kenar){g=kur();const n=g.st.length;g.tx=y*2;for(let i=0;i<150;i++)o.step(1/120);den(o.mode==='end'||g.st.length<n||g.l*y>(o.L.tur==='pasta'?.3:.8),o.L.name+' aynı yana gidince de düzeliyor')}}
// uçan halı: engelin içinden geçer, süre bitince iner, adet düşer
{o.save.hali=1;o.save.ucus=0;o.git(0);const g=o.g;g.z=60;g.son=1e6;g.it.length=0;for(let z=62;z<95;z+=2)g.it.push({k:'kaya',z,x:0,d:1});const n=g.st.length;o.uc();for(let i=0;i<300;i++){g.tx=0;o.step(1/120)}den(g.st.length===n,'uçarken engele çarptı');den(o.save.hali===0,'halı eksilmedi');g.it.length=0;for(let i=0;i<120;i++)o.step(1/120);den(g.hava===0&&g.h<.1,'yere inmedi');o.uc();den(g.hava===0,'halı yokken uçtu')}
// 3D dosyalarında yazım hatası olmasın
for(const f of['uc','modeller','cevre']){const r=require('child_process').spawnSync(process.execPath,['--input-type=module','--check'],{input:fs.readFileSync(path.join(k,'js',f+'.js'))});den(r.status===0,f+'.js bozuk: '+r.stderr)}
const h=fs.readFileSync(path.join(k,'index.html'),'utf8'),sur=new Set([...h.matchAll(/\?v=(\d+)|Sürüm (\d+)/g)].map(m=>m[1]||m[2]));den(sur.size===1,'sürüm sayıları farklı');
console.log(hata?hata+' sorun':'Sorun yok');process.exit(hata?1:0);
