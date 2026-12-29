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
const DN=['Köy yolu','Çarşı','Trafik','Düğün'];const orta=a=>a.sort((x,y)=>x-y)[a.length>>1];
// parmak hızı sınırlı: dikkatli oyuncu dengedeyken yavaş kayar, yük yatınca altına girer; telaşlı oyuncu hep hızlı kayar, yüke bakmaz
const parmak=g=>{if(g.hedefX===undefined)return;const v=(g.elHiz||5)/120;g.tx+=Math.max(-v,Math.min(v,g.hedefX-g.tx))};
const karar=(g,hedef,DENGELE,ivedi)=>{const t=g.l+g.lv*.3,D=o.denge();if(!DENGELE){g.hedefX=Math.max(-2.6,Math.min(2.6,hedef));g.elHiz=6;return}
 if(Math.abs(t)>D.b*1.15&&g.st.length){const y=Math.sign(t),k=Math.abs(t)*(.85+Math.max(0,D.a)*.13)*(.85+Math.random()*.3);g.hedefX=g.x+y*k;g.elHiz=Math.max(1.4,k*2.6)}
 else{g.hedefX=Math.max(-2.6,Math.min(2.6,hedef));g.elHiz=ivedi?D.vs*1.7:D.vs*(.8+Math.random()*.25)}};
// önündeki engele çarpmaya az kaldıysa ivedidir
const ivedi=g=>g.it.some(e=>!e.dead&&!['kasa','para','hali'].includes(e.k)&&e.z>g.z&&e.z<g.z+g.sp*.55&&Math.abs(e.x-g.x)<1);
let dev=0;const skl=[0,0];for(let w=0;w<4;w++)for(const guc of[0,5])for(const DENGELE of[true,false]){dev=0;const dk=[],sk=[],sr=[],pr=[];
 for(let tur=0;tur<7;tur++){
  th=1+tur*977+w*31;for(const u of['miknatis','basla'])o.save[u]=guc;for(const u of['halat','tezgah','kasa'])o.save[u]=guc*4;o.save.ayak=guc?4:0;o.save.turbo=guc;o.save.rekor[w]=0;o.git(w);let i=0,kapali=0,hiz=0,cok=0,hedef=0,gec=-1;
  for(;o.mode==='play'&&i<120*600;i++){const g=o.g;
   if(i%30===0){const a=g.it.filter(e=>!e.dead&&e.k!=='hali'&&e.k!=='para'&&e.z>g.z+.3&&e.z<g.z+24);let en=1e9,bx=g.tx;
    for(let x=-2.4;x<=2.4;x+=.2){let c=Math.abs(x-g.x)*(1+g.st.length/6);for(const e of a){const d=Math.abs(e.x-x),y=1+(e.z-g.z)*.1;if(e.k==='kasa'){if(d<.85)c-=10/y}else if(d<1.45)c+=60/y}if(c<en){en=c;bx=x}}hedef=bx+(Math.random()+Math.random()-1)*.75;gec=i+16+Math.floor(Math.random()*12)}
   
   if(i===gec)karar(g,hedef,DENGELE,ivedi(g));parmak(g);const n0=g.st.length;
   if(i%60===0)o.turbo();const bl=Math.abs(g.l);o.step(1/120);if(bl>1.2&&g.st.length<n0&&Math.abs(g.l)<.5)dev++;hiz=Math.max(hiz,g.sp);cok=Math.max(cok,g.it.length);if(i%60===0){const v=o.gorunum;if(v.ust<v.yol-1)kapali++}}
  den(!kapali,'yük yolu kapatıyor');den(Number.isFinite(o.g.l+o.g.x+o.skor()),'sayı bozuldu');den(cok<200,'yol temizlenmiyor '+cok);den(o.save.rekor[w]===(o.mode==='end'?o.skor():0),'rekor yazılmadı');
  pr.push(o.g.para);dk.push(o.L.d);sk.push(o.skor());sr.push(Math.round(i/120))}
 console.log(`${o.L.name}, güç ${guc}, ${DENGELE?'dengeliyor':'telaşlı'}: devrilme ${(dev/7).toFixed(1)}, durak ${orta(dk)} (${dk[0]}-${dk.at(-1)}), skor ${orta(sk)}, para ${orta(pr)}, süre ${orta(sr)} sn (${sr[0]}-${sr.at(-1)})`);
 skl[DENGELE?0:1]=orta(sk);if(!DENGELE){den(o.L.tur==='pasta'&&!guc||skl[0]>skl[1]*1.2,o.L.name+' dengelemek işe yaramıyor '+skl);continue}
 den(orta(dk)>=(guc?3:2),o.L.name+' fazla zor');den(orta(sr)<420,o.L.name+' fazla kolay');
}
// bölümler: her oyunda en az 50; oyuncu ilerledikçe biraz güçlenir, geçme oranı yine de gittikçe düşer ama sıfırlanmaz
function bolumOyna(w,b,to,DENGELE=true){th=1+to*977+w*31+b*101;const gu=Math.min(20,Math.floor(b*.36));for(const u of['halat','tezgah','kasa'])o.save[u]=gu;o.save.miknatis=o.save.basla=Math.min(4,Math.floor(b/12));o.save.ayak=Math.min(3,Math.floor(b/16));o.save.turbo=0;o.bolum(w,b);
 let i=0,hedef=0,gec=-1;for(;o.mode==='play'&&i<120*200;i++){const g=o.g;
  if(i%26===0){const a=g.it.filter(e=>!e.dead&&e.k!=='hali'&&e.k!=='para'&&e.z>g.z+.3&&e.z<g.z+24);let en=1e9,bx=g.tx;const ist=g.st.length<o.L.hedef+1;
   for(let x=-2.4;x<=2.4;x+=.2){let c=Math.abs(x-g.x)*(1+g.st.length/6);for(const e of a){const d=Math.abs(e.x-x),y=1+(e.z-g.z)*.1;if(e.k==='kasa'){if(d<.85)c-=(ist?10:-6)/y}else if(d<1.45)c+=60/y}if(c<en){en=c;bx=x}}hedef=bx+(Math.random()+Math.random()-1)*.6;gec=i+14+Math.floor(Math.random()*10)}
  if(i===gec)karar(g,hedef,DENGELE,ivedi(g));parmak(g);o.step(1/120)}
 return{y:o.g.kaz||0,sr:i/120}}
{const DB=[[1,5],[6,15],[16,25],[26,35],[36,45],[46,50]];
 for(let w=0;w<4;w++){const oran=[];let ys=0,say=0,en=0;for(const[a,z]of DB){let n=0,k=0;for(let b=a;b<=z;b++)for(let t=0;t<(z<6||a>45?10:5);t++){const r=bolumOyna(w,b,t);n++;if(r.y)k++;ys+=r.y;say+=r.y?1:0;en=Math.max(en,r.sr)}oran.push(Math.round(100*k/n))}
  let k0=0;for(let t=0;t<40;t++)if(bolumOyna(w,30+t%10,t,false).y)k0++;
  console.log(`${o.L.name} bölümleri: geçme yüzdesi ${DB.map((d,i)=>d.join('-')+': '+oran[i]).join(', ')}; 30-39 telaşla ${Math.round(k0/.4)}; en uzun ${Math.round(en)} sn`);
  den(oran[0]>=80,o.L.name+' ilk bölümler zor');den(Math.round(k0/.4)<oran[3]/2,o.L.name+' bölümlerinde telaş da geçiyor');den(oran[5]>=8&&oran[5]<=85,o.L.name+' son bölümler ayarsız '+oran[5]);den(oran[0]>=oran[2]&&oran[2]>oran[5],o.L.name+' bölümler gittikçe zorlaşmıyor')}
 // her bölüm bir öncekinden hassas; geçince sıradaki açılır, yıldız düşmez
 for(let w=0;w<4;w++){let h=0;for(let b=1;b<=50;b++){o.bolum(w,b);den(o.L.has>h&&o.L.b===b&&o.L.hedef>0&&o.L.obs.length>0,'bölüm bozuk '+w+' '+b);h=o.L.has}}
 o.save.yildiz=[[],[],[],[]];o.bolum(0,1);const g=o.g;g.it.length=0;g.son=1e9;while(g.st.length<o.L.yildiz[2])g.st.push(1);g.z=o.L.len+.1;o.step(1/60);den(o.mode==='end'&&o.save.yildiz[0][0]===3,'3 yıldız yazılmadı');
 o.bolum(0,1);o.g.st.length=o.L.hedef-1;o.g.it.length=0;o.g.z=o.L.len+.1;o.step(1/60);den(o.save.yildiz[0][0]===3&&!o.g.rek,'eksik yük geçti ya da yıldız düştü');}
// zorluk her durakta artar, köyde dört manzara sırayla gelir
{let h=0;const y=[];for(let d=0;d<9;d++){o.git(0,d);den(o.L.speed>h,'hızlanmıyor');h=o.L.speed;y.push(o.L.yer)}den(new Set(y.slice(0,4)).size===4&&y[4]===y[0],'manzara sırası');}
// terazi: dururken ve yavaşta bozulmaz; hızlı sağa geçince sola, hızlı sola geçince sağa düşer; altına giren toplar, fazla hızlısı öbür yana yatırır
{const kur=(w,b,l=0)=>{o.bolum(w,b);const g=o.g;g.son=1e9;if(o.L.tur!=='pasta'){g.st.length=0;while(g.st.length<o.L.hedef+1)g.st.push(1)}for(let i=0;i<200;i++){g.it.length=0;g.l=g.lv=0;g.tx=g.x;o.step(1/120)}g.x=g.tx=g.vi=0;g.l=l;g.lv=0;o.L.ruzgar=0;return g};
 const kos=(g,f,sn)=>{const n=g.st.length;let mn=9,mx=-9,dus=0;for(let i=0;i<sn*120;i++){g.tx=f(i/120);g.it.length=0;g.es=0;o.step(1/120);mn=Math.min(mn,g.l);mx=Math.max(mx,g.l);if(o.mode!=='play'||g.st.length<n){dus=1;break}}return{mn,mx,dus,l:g.l}};
 for(let w=0;w<4;w++)for(const b of[1,7,12,27,37,47])for(const y of[-1,1]){const ad=o.L&&DN[w]+' '+b;let r;
  if(o.bolum(w,b),o.L.ruzgar||o.L.vir)continue;
  r=kos(kur(w,b),()=>0,10);den(!r.dus&&r.mx-r.mn<.01,ad+': durduk yere yattı');
  {const g=kur(w,b),v=o.denge().vs*.85;r=kos(g,t=>y*Math.min(2.4,t*v),4);den(!r.dus&&r.mx-r.mn<.1,ad+': yavaş geçişte denge bozuldu')}
  r=kos(kur(w,b),t=>y*Math.min(2,t*7),1);const ters=y>0?-r.mn:r.mx,ayni=y>0?r.mx:-r.mn;den(ters>.2&&ayni<.05,`${ad}: hızlı geçiş yükü ters yana düşürmedi ${ters.toFixed(2)} ${ayni.toFixed(2)}`);
  let iyi=0;for(let a=.3;a<2.4;a+=.1){r=kos(kur(w,b,.6*y),t=>y*Math.min(a,t*(1+a)),1.6);if(!r.dus&&Math.abs(r.l)<.42)iyi++}den(iyi>=3,ad+': altına girince toplanmıyor '+iyi);
  r=kos(kur(w,b,.6*y),t=>y*Math.min(2.6,t*9),1.2);den((y>0?-r.mn:r.mx)>.3,ad+': altına fazla hızlı girmek öbür yana yatırmıyor');
  r=kos(kur(w,b,.6*y),t=>-y*Math.min(1.5,t*4),1.2);den(r.dus||r.l*y>.6,ad+': ters yana kaçmak yükü topluyor')}}
// uçan halı: engelin içinden geçer, süre bitince iner, adet düşer
{o.save.hali=1;o.save.ucus=0;o.git(0);const g=o.g;g.z=60;g.son=1e6;g.it.length=0;for(let z=62;z<95;z+=2)g.it.push({k:'kaya',z,x:0,d:1});const n=g.st.length;o.uc();for(let i=0;i<300;i++){g.tx=0;o.step(1/120)}den(g.st.length===n,'uçarken engele çarptı');den(o.save.hali===0,'halı eksilmedi');g.it.length=0;for(let i=0;i<120;i++)o.step(1/120);den(g.hava===0&&g.h<.1,'yere inmedi');o.uc();den(g.hava===0,'halı yokken uçtu')}
// 3D dosyalarında yazım hatası olmasın
for(const f of['uc','modeller','cevre']){const r=require('child_process').spawnSync(process.execPath,['--input-type=module','--check'],{input:fs.readFileSync(path.join(k,'js',f+'.js'))});den(r.status===0,f+'.js bozuk: '+r.stderr)}
const h=fs.readFileSync(path.join(k,'index.html'),'utf8'),sur=new Set([...h.matchAll(/\?v=(\d+)|Sürüm (\d+)/g)].map(m=>m[1]||m[2]));den(sur.size===1,'sürüm sayıları farklı');
console.log(hata?hata+' sorun':'Sorun yok');process.exit(hata?1:0);
