/* 3D sahne (three.js). Kuralları bilmez: oyun.js'in g durumunu okur ve çizer. Modeller modeller.js'te.
   Dengo hep z=0'da durur, dünya ona doğru akar. Cihaz açamazsa oyun 2D çizime döner. */
import {RoomEnvironment} from '../lib/RoomEnvironment.js';
import * as M3 from './modeller.js?v=22';
import * as C from './cevre.js?v=22';
import * as E from './efekt.js?v=22';
const {T,PI,clamp,hash,cy,to,FR,KAT}=M3;
/* Her yerin görünüşü. yan: yolun iki yanına dizilen parçalar, sag: varsa sağ yanın parçaları, boy: parça boyu */
const S4=f=>[0,1,2,3].map(i=>()=>f(i));
const YER={
 koy:{gok:['#6fbfe8','#fdf0cf'],sis:'#f8e8c2',zemin:'#a5c56c',yol:()=>C.toprakYol(['#d9aa78','#c08e5e','#e3b988','#e0c39a','#cda97c','#ecd3ac','#8fb862','#7da654','#a3c774']),ufuk:()=>C.ufukTepe('#8fb866','#a9c98a','#5f9150','#b9cfc0'),cim:['#5d8a3c','#b5d873'],kab:[1.5,.5,.85],isin:.3,boy:8,yan:S4(C.koy)},
 tavuk:{gok:['#62b8ea','#f8f4d4'],sis:'#edf0c8',zemin:'#8fc05e',yol:()=>C.toprakYol(['#d6a878','#bb8a5c','#e0b687','#dcbf96','#c9a578','#e8cfa8','#86b85a','#75a64c','#9ac76c']),ufuk:()=>C.ufukTepe('#7fb35a','#a0c884','#4f8648','#a9cdb8'),cim:['#4f8a35','#a9d865'],kab:[1.5,.5,.85],isin:.3,boy:8,yan:S4(C.ciftlik)},
 sahil:{gok:['#4fb0ea','#e4f6f8'],sis:'#dff1f0',zemin:'#f3dfae',yol:C.tahta,kab:[2,.25,.62],isin:.25,ufuk:()=>C.ufukTepe('#7fc0a8','#a5d3cf','#5fa388','#a4cfd8'),boy:7,yan:S4(C.sahilSol),sag:[0,1,1].map(i=>()=>C.sahilSag(i)),ek:C.deniz},
 dag:{gok:['#e98663','#ffdca4'],sis:'#f7cf9f',zemin:'#93a767',yol:()=>C.toprakYol(['#b9917c','#a07a67','#c69f88','#cbb7ab','#ad988d','#ddcabd','#8aa261','#788f52','#9fb374']),ufuk:C.ufukDag,cim:['#64763a','#bcc26c'],kab:[1.8,.7,.85],isin:1,boy:7,yan:S4(C.dag)},
 carsi:{gok:['#86cdea','#fdebca'],sis:'#fbe4c0',zemin:'#e2c9a0',yol:M3.tas,kab:[2.4,.3,.72],isin:.3,tekrar:1.5,ufuk:()=>C.ufukTepe('#a9bd86','#c3d3a8','#8aa56e'),boy:5.1,x:5.6,ip:()=>M3.ip(['#e8a08f','#fbf1de','#8fbcc4']),kapi:1,yan:[0,1,2,3,4].map(i=>()=>M3.dukkan(i))},
 sehir:{gok:['#62b2ea','#fbf0dc'],sis:'#efe3cf',zemin:'#cfc8ba',yol:C.asfalt,kab:[.7,1.1,.8],isin:.25,ufuk:C.ufukSehir,boy:6,x:5.65,gunes:[-5,15,7],yan:[0,1,2,3,4].map(i=>()=>C.sehir(i))},
 dugun:{gok:['#33306f','#f0a39c'],sis:'#d58e98',zemin:'#5d9a68',yol:C.hali,kab:[.8,.9,.95],ufuk:()=>C.ufukTepe('#5b5290','#7a68a4','#4a4480'),gece:1,boy:6,ip:C.isikIp,ipBoy:12,yan:[0,1].map(i=>()=>C.dugun(i))}};
/* günün vakti: her yer tur attıkça gündüz, akşam, gece olur */
const VAKIT=[null,{gok:['#e8815f','#ffdba6'],sis:'#f4c594',gr:'#ffb26a',gs:3.4,ust:'#ffdcc4',alt:'#c08a78',hs:.85,uf:'#ffc9a0'},{gok:['#262a63','#8b84c6'],sis:'#7672ae',gr:'#c3ccff',gs:2,ust:'#b4bcff',alt:'#66659a',hs:1.15,uf:'#7a7db6'}];
const TAK={kasa:'#c98f52',cay:'#c98f52',motor:'#4b86b8',pasta:'#e98fa4'};
/* kamera: yükseklik, uzaklık, bakış yüksekliği, ekran kayması; yük yolun ilerisini kapatmamalı */
const KAM={kasa:[8,9.7,1,.075],cay:[6.3,7.7,1.35,.07],motor:[7.3,8.9,1.05,.07],pasta:[7,8.3,1.2,.07]};

export function kur(cv){
 const rn=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
 rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFSoftShadowMap;rn.toneMapping=T.ACESFilmicToneMapping;
 const S=new T.Scene();S.fog=new T.Fog('#fff',34,74);S.environment=new T.PMREMGenerator(rn).fromScene(new RoomEnvironment(),.04).texture;
 const cam=new T.PerspectiveCamera(47,.5,.5,130),hemi=new T.HemisphereLight('#cfeaff','#d9a878',.8);S.add(hemi);
 const sun=new T.DirectionalLight('#ffe0b0',3.6);sun.target.position.set(0,0,-7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:10,top:15,bottom:-13,near:1,far:42});sun.shadow.bias=-.0008;sun.shadow.normalBias=.05;sun.shadow.radius=4;S.add(sun,sun.target);
 /* yol kıvrımı ve ufka doğru alçalma yalnız görüntüde, gölge hesabı düz kalır */
 const EU=E.U,bend=EU.uB,mat=o=>E.isle(new T.MeshStandardMaterial({vertexColors:true,roughness:.75,...o}));
 /* zemin deseni, bir karede kaydığı yol kadar boyuna bulanır: hızda titreme ve geri gidiyormuş gibi görünme olmaz */
 const zem=(o,yol)=>E.zemin(new T.MeshStandardMaterial(o),yol);
 const M=mat({}),MP=mat({roughness:.25}),MT=mat({vertexColors:false,color:'#dfe7ea',roughness:.24,metalness:.7}),MG=mat({vertexColors:false,color:'#e9bd55',roughness:.3,metalness:.6}),MC=mat({vertexColors:false,color:'#fff',transparent:true,opacity:.24,roughness:.05,side:2,depthWrite:false}),MY=zem({roughness:.88},1),MZ=zem({roughness:1,map:C.cayir()}),MD=E.denizM(new T.MeshStandardMaterial({vertexColors:true,roughness:.16})),MH=mat({vertexColors:false,color:'#fff0a0',emissive:'#ffd84a',emissiveIntensity:.5,transparent:true,opacity:.7,depthWrite:false}),MU=new T.MeshStandardMaterial({vertexColors:true,roughness:1,fog:false});
 const grup=(p=S)=>{const g=new T.Group();p.add(g);return g},mesh=(g,m=M,p=S,ca=true)=>{const o=new T.Mesh(g,m);o.castShadow=ca;o.receiveShadow=true;o.frustumCulled=false;p.add(o);return o},inst=(g,m,n,ca=true,p=S)=>{const o=new T.InstancedMesh(g,m,n);o.castShadow=ca;o.receiveShadow=true;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0;p.add(o);return o};
 const duz=(w,h,a,b)=>{const g=new T.PlaneGeometry(w,h,a,b);g.rotateX(-PI/2);return g};
 mesh(duz(7.3,90,1,60),MY,S,false).position.z=-33;MZ.map.repeat.set(130/9.6,90/9.6);MZ.userData.d.value=E.detay(MZ.map.image,{kabart:.9,guru:1,puruz:.9});mesh(duz(130,90,1,30),MZ,S,false).position.set(0,-.05,-33);
 /* geometri ve yer önbelleği: her yer ilk gerektiğinde kurulur */
 const gk={},G=(k,f)=>gk[k]??=f(),yk={},yer=ad=>yk[ad]??=(()=>{const c=YER[ad],g=grup(),ku=a=>a.map(f=>{const q=inst(f(),M,30,true,g);q.onBeforeShadow=()=>{q.hep=q.count;q.count=q.yakin||0};q.onAfterShadow=()=>{q.count=q.hep};return q}),l=ku(c.yan),sg=c.sag?ku(c.sag):l;const u=new T.Mesh(c.ufuk(),MU);g.add(u);const b=new T.Mesh(c.gece?M3.ayG():M3.bulutG(),MU);g.add(b);if(c.ek)mesh(c.ek(),MD,g,false);const y=c.yol(),[ka,gu,pu]=c.kab;y.det=E.detay(y.image,{kabart:ka,guru:gu,puruz:pu});y.repeat.set(c.tekrar||1,90/4.8);return{c,g,l,sg,u,b,y,gok:M3.gok(...c.gok),ip:c.ip?Array.from({length:c.ipBoy?5:3},()=>mesh(c.ip(),M,g,false)):[]}})();
 const kp=grup(),kapilar={},tabG=new T.PlaneGeometry(5.6,1.4),bitis=(tur,yazi,kemer)=>{for(const k in kapilar)kapilar[k].visible=k===tur;if(kapilar[tur])return;const g=kapilar[tur]=grup(kp);mesh(kemer?M3.kapi():M3.takG(TAK[tur]),M,g);const t=mesh(tabG,new T.MeshBasicMaterial({map:M3.tabela(yazi),transparent:true,toneMapped:false}),g,false);if(kemer){g.scale.y=.74;t.scale.y=1.25;t.position.set(0,7.75,1.75)}else t.position.set(0,6.3,.25)};
 /* insanlar ve Dengo */
 const adam=(q,p=S)=>{const g=grup(p),u=grup(g);g.gv=mesh(q.g,M,u);g.b=[-1,1].map(e=>{const m=mesh(q.b,M,u);m.position.set(e*.17,.64,0);return m});g.k=[-1,1].map(e=>{const m=mesh(q.k,M,u);m.position.set(e*.36,1.24,0);m.rotation.z=e*.22;return m});g.u=u;return g};
 const DG=adam(M3.insan({ust:'#fdf6e8',yelek:'#2f9aa8',pan:'#3c68a8',sac:'#33201a',kasket:1,biyik:1,tepsi:1,bas:.45}));DG.rotation.y=PI;const AY=[0,1].map(i=>{const q=mesh(new T.BufferGeometry(),M,DG.b[i]);q.visible=false;return q}),KY=mesh(M3.kaykayG(),M,DG),AL=[-1,1].map(e=>{const q=new T.Mesh(M3.alevG('#ff8a1c','#fff0a0'),new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,transparent:true,opacity:.88}));S.add(q);return q});let sonAy=-1;
 /* ayaktaki şeye göre yükselme, bacak açısı ve adım hızı: tekerlekte koşulmaz, kayılır */
 const YUKS=[0,0,.17,.2,.2],ACI=[.95,.95,.5,0,.42],ADIM=[1,1,.42,0,.42];
 const tepsi=grup(DG.u);tepsi.position.y=2.58;const td=mesh(cy(.98,.9,.06,36),MT,tepsi),tk=mesh(to(.98,.045,PI*2,36),MT,tepsi);tk.rotation.x=PI/2;tk.position.y=.05;
 const kat=KAT.map((_,i)=>mesh(M3.katG(i),M)),kup=KAT.map((_,i)=>{const m=mesh(kat[i].geometry,M);m.visible=false;return m});
 const arc=grup(),am=mesh(new T.BufferGeometry(),M,arc);
 /* yük: a gövde, b ikinci parça (meyve, kapak ya da cam) */
 const NC=80,YK={},yuk=tur=>YK[tur]??=(tur==='cay'?{a:inst(M3.cayG(),MP,NC),b:inst(M3.L([[.1,.03],[.13,.09],[.105,.2],[.1,.26],[.125,.36],[.15,.43]]),MC,NC,false),s:1.9,y:.36}:tur==='kasa'?{a:inst(M3.kasaG(),M,NC),b:inst(M3.meyveG(),M,NC),r:1,s:.95,y:.12}:tur==='motor'?{a:inst(M3.koliG(),M,NC),b:inst(M3.kapakG(),M,NC),r:1,s:1.25,y:.16}:{a:inst(M3.altinG(),MP,NC),s:1.2,y:.75});
 const RN=[...FR,'#4b93a1'].map(c=>new T.Color(c));
 const hal=inst(duz(1,1,1,1),MH,24,false);{const h=new T.RingGeometry(.45,.6,28);h.rotateX(-PI/2);hal.geometry=h}
 const PR=inst(M3.paraG(),MP,90,false);
 /* tek çizimlik efekt katmanları: hale, dokunma gölgesi, çim, yağmur, huzme, kuşlar, kurdele. az: yavaş telefonda süsler kapanır */
 const HL=E.haleler(),DP=E.dipler(),CM=E.cimen(),YA=E.yagmur(),HZ=E.huzme(),KS=E.kuslar(),KV=E.kivilcim(),DU=E.duman(),TOZ=new T.Color('#d9b98c'),IS=[new T.Color('#5b5560'),new T.Color('#8d8792'),new T.Color('#c98a55')],YP=E.yaprak(),MR=mat({vertexColors:false,color:'#c4201a',side:2,roughness:1}),KR=[0,1].map(()=>E.kurdele(MR)),GR=new T.Color(),NC2=C.NEON.map(c=>new T.Color(c));S.add(KV.m,DU.m,YP,HL.m,DP.m,CM,YA,HZ,KS.m,KR[0].o,KR[1].o);let az=false;
 /* uçan halı */
 const hG=new T.PlaneGeometry(2.5,3.5,8,14);hG.rotateX(-PI/2);const hp=hG.attributes.position,h0=hp.array.slice(),HM=mesh(hG,mat({vertexColors:false,map:M3.haliDoku(),side:2,roughness:.85})),RM=mesh(M3.ruloG());HM.visible=RM.visible=false;
 /* önü kapanan engelin üstünde kırmızı ünlem */
 const uy=(()=>{const k=document.createElement('canvas');k.width=k.height=128;const c=k.getContext('2d');c.fillStyle='#fff';c.beginPath();c.arc(64,64,62,0,7);c.fill();c.fillStyle='#d8342b';c.beginPath();c.arc(64,64,54,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.roundRect(55,26,18,46,8);c.arc(64,90,10,0,7);c.fill();const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;const m=new T.SpriteMaterial({map:t,depthTest:false,fog:false,toneMapped:false});return[0,1,2].map(()=>{const q=new T.Sprite(m);q.renderOrder=9;q.visible=false;S.add(q);return q})})();
 /* engeller: [çeşit sayısı, üreten]; insanlar ayrı */
 const YG=[{ust:'#dc7565',pan:'#5f554c',sac:'#6b4a35',topuz:1,kisa:1},{ust:'#e4b352',pan:'#4a6585',sac:'#8a8580',biyik:1,onluk:1},{ust:'#7ea867',pan:'#5a4c68',sac:'#2b1a14'},{ust:'#9a78ae',pan:'#3d4958',sac:'#b57a45',topuz:1},{ust:'#6097c4',pan:'#66574a',sac:'#1d1712',biyik:1,kisa:1}],
 EN={kedi:[1,M3.kediG],tabla:[2,v=>M3.arabaG(v)],saman:[1,M3.balyaG],kaya:[1,M3.kayaG],cukur:[1,M3.cukurG],tavuk:[1,M3.tavukG],araba:[5,v=>M3.otoG(['#d9604f','#4b93a1','#e0b04a','#7da565','#e4e0d8'][v])],taksi:[1,()=>M3.otoG('#ffc93c',1)],dolmus:[1,M3.minibusG],masa:[1,M3.davetG],saksi:[1,M3.saksiG]},insanMi=k=>k==='yaya'||k==='dans';
 const sinG=new T.SphereGeometry(.17,10,8),MS=new T.MeshBasicMaterial({color:'#ff9a1f'});
 /* engelin yere bastığı alan: yarım en, yarım boy, boyuna kayma */
 const DIP={kedi:[.18,.3],tabla:[.75,.42],saman:[.8,.5],kaya:[.75,.6],tavuk:[.22,.3],araba:[.85,1.6,-1.6],taksi:[.85,1.6,-1.6],dolmus:[1,1.95,-2],masa:[.95,.95],saksi:[.36,.36],yaya:[.26,.2],dans:[.26,.2]};
 const bos={},aktif=new Map(),al=o=>{const ins=insanMi(o.k),v=ins?o.c%5:(o.c||0)%EN[o.k][0],key=o.k+v,a=(bos[key]??=[]).pop()||(()=>{let g;if(ins)g=adam(G('ins'+v,()=>M3.insan(YG[v])));else{g=grup();mesh(G(key,()=>EN[o.k][1](v)),M,g);if(o.k==='taksi'){g.sn=new T.Mesh(sinG,MS);g.add(g.sn)}}g.key=key;return g})();a.visible=true;a.rotation.set(0,0,0);a.scale.setScalar(1);aktif.set(o,a);return a},ver=o=>{const a=aktif.get(o);a.visible=false;bos[a.key].push(a);aktif.delete(o)};
 /* sandık ve saçılan paralar, ilk bitişte kurulur */
 const NP=120;let SD=null;const sandik=()=>SD??=(()=>{const g=grup(),gv=grup(g);mesh(M3.sandikG(0),M,gv);const kp=grup(gv);kp.position.set(0,1.02,-.7);mesh(M3.sandikG(1),M,kp);const p=inst(M3.paraG(),MP,NP,true,g);return{g,gv,kp,p,c:null,kim:null}})();
 function sandikCiz(g,dt,calm){const q=sandik(),s=g.san;q.g.visible=true;
  if(q.kim!==g){q.kim=g;q.yer={};q.c=Array.from({length:clamp(14+Math.round(g.para/3),18,NP)},(_,i,n)=>({b:.6+1.45*(i/clamp(14+g.para/3,18,NP))**.9}))}
  const d=clamp(s/.28,0,1),in_=s<.28?(1-d*d)*5:Math.abs(Math.sin((s-.28)*16))*.22*Math.exp(-(s-.28)*9);q.gv.position.set(.62,in_,0);q.gv.rotation.y=-.22;const sar=s>.6&&s<2.1&&!calm?1:0;q.gv.scale.set(1+.02*Math.sin(s*50)*sar,1-.03*Math.sin(s*50)*sar,1);
  const a=clamp((s-.36)/.28,0,1);q.kp.rotation.x=-1.95*(1-(1-a)**3)*(1+.08*Math.sin(a*9)*(1-a));
  let n=0;for(const c of q.c){if(s<c.b)continue;if(!c.x){const w=Math.random()*PI*2;c.x=.62+(Math.random()-.5);c.y=1.1;c.z=(Math.random()-.5)*.5;c.vx=Math.cos(w)*1.5-.35;c.vz=1.1+Math.random()*2.3;c.vy=5+Math.random()*2.8;c.r=[Math.random()*6,Math.random()*6,0];c.w=6+Math.random()*9}
   if(!c.dur){c.vy-=15*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.r[0]+=c.w*dt;c.r[2]+=c.w*.6*dt;c.x=clamp(c.x,-2.3,2.5);const k=Math.round(c.x/.42)+'_'+Math.round(c.z/.42),t=.05+(q.yer[k]||0)*.085;if(c.vy<0&&c.y<=t){c.y=t;q.yer[k]=(q.yer[k]||0)+1;c.dur=1;c.r=[(Math.random()-.5)*.35,Math.random()*6,(Math.random()-.5)*.35]}}
   D.position.set(c.x,c.y,c.z);D.rotation.set(...c.r);D.scale.setScalar(1);D.updateMatrix();q.p.setMatrixAt(n++,D.matrix)}
  q.p.count=n;q.p.instanceMatrix.needsUpdate=true}
 const D=new T.Object3D(),V=new T.Vector3(),m4=new T.Matrix4();let W=0,H=0,pr=Math.min(devicePixelRatio||1,2),sonG=null,sonT=0,sonYer='',sonV=-1,sonK=null,Y=null,ky=0,yav=0,say=0,kare=.0167,aci=0,fz=0,top={n:0,t:0,uzun:0},ilk=0,sonArc='',yagan=false,isin=0;const EK=new T.Color('#fff'),KBOY={kasa:[.6,.24,.46],cay:[.15,.22,.15],motor:[.62,.18,.56],pasta:[.4,.22,.4]};
 function boy(w,h){W=w;H=h;rn.setPixelRatio(pr);rn.setSize(w,h,false);cam.aspect=w/h}
 const koy=(x,y,z,s,rx=0,rz=0,ry=0,sy=s)=>{D.position.set(x,y,z);D.rotation.set(rx,ry,rz);D.scale.set(s,sy,s);D.updateMatrix();return D.matrix};
 function yereGec(ad,vk=0){if(ad===sonYer&&vk===sonV)return;for(const k in yk)yk[k].g.visible=false;Y=yer(ad);Y.g.visible=true;sonYer=ad;sonV=vk;const c=Y.c,v=c.gece?null:VAKIT[vk];S.background=v?(v.t??=M3.gok(...v.gok)):Y.gok;S.fog.color.set(v?v.sis:c.sis);MU.color.set(v?v.uf:'#fff');MY.map=Y.y;MY.needsUpdate=true;MY.userData.d.value=Y.y.det;MZ.color.set(c.zemin);sun.position.set(...(v&&vk===1?(ad==='sehir'?[-4,15,-5]:[-8,11,-9]):c.gunes||[-7,13,6]));
  sun.color.set(v?v.gr:c.gece?'#ffc9b0':'#ffe0ae');sun.intensity=v?v.gs:c.gece?2.4:3.8;hemi.color.set(v?v.ust:c.gece?'#c9b8ff':'#d8eeff');hemi.groundColor.set(v?v.alt:c.gece?'#8a6a90':'#dcb48a');hemi.intensity=v?v.hs:c.gece?1.15:.85;S.environmentIntensity=v&&vk===2?.28:c.gece?.4:.36;rn.toneMappingExposure=c.gece?.95:.88;
  /* efektlerin havası: gece ışıklar yanar, akşam güneş karşıdan gelir, şehirde gece yağmur yağar */
  const sis=v?v.sis:c.sis,gokR=v?v.gok[1]:c.gok[1],ak=v&&vk===1,ge=c.gece||v&&vk===2,sicak=ak||ad==='dag'&&!ge;yagan=ad==='sehir'&&vk===2;EU.uGece.value=ge?1:ak?.55:0;EU.uYag.value=yagan?1:0;EU.uSis.value=ge?.34:ak?.26:.07;GR.set(sis).getRGB(EU.uSisR.value,T.SRGBColorSpace);EU.uSag.value.set(ge?'#4a4f92':gokR);
  const gx=sicak?-9:-13,gy=sicak?7.5:15;EU.uGun.value.set(gx,gy-5,-62).normalize();EU.uGunR.value.set(sicak?'#ff9a4d':ge?'#8f9cf0':'#fff0c8').multiplyScalar(sicak?.9:ge?.2:.24);EU.uRim.value.set(sicak?'#ffb873':ge?'#8fa6ff':'#fff2d6').multiplyScalar(sicak?1.25:ge?.95:.6);
  HZ.material.uniforms.uYer.value.set(gx,gy,-60);isin=ge?0:sicak?.8:(c.isin||0);HZ.material.uniforms.uGuc.value=isin;CM.visible=!!c.cim;if(c.cim){GR.set(v?v.gr:'#fff4dc').lerp(EK,ge?0:.35).multiplyScalar(ge?.42:ak?.8:.92);CM.material.uniforms.uC1.value.set(c.cim[0]).multiply(GR);CM.material.uniforms.uC2.value.set(c.cim[1]).multiply(GR);CM.material.uniforms.uSagK.value=c.sag?-1:1}
  /* seken ışık zeminin renginde; renk ayarı akşam sıcak, gece soğuk */
  EU.uSek.value.set({carsi:'#e0b988',sehir:'#a9a39a',dugun:'#c23a58',sahil:'#ecc98a',dag:'#c98f74'}[ad]||'#d9b076').multiplyScalar(ge?.1:ak?.3:.24);EU.uOda.value=ad==='sehir'?1:0;TOZ.set({carsi:'#e6cfa8',sehir:'#b9b4ad',dugun:'#f3d3dc',sahil:'#f0dcae',dag:'#d3a78e'}[ad]||'#e0bf90').multiplyScalar(ge?.6:1);EU.uTon.value.setRGB(...(ge?[-.14,-.03,.22]:sicak?[.24,.05,-.16]:[.07,.03,-.04]));
  {const yr={koy:['#8fbf4a','#d9b23c'],tavuk:['#a8cc52','#e6c85a'],dag:['#d9802f','#b8502c'],carsi:['#e8a08f','#f3d27a'],sehir:['#8fbf4a','#c9a23c'],dugun:['#ffc9d6','#fff0f3']}[ad];YP.userData.var=!!yr&&!yagan;if(yr){YP.material.uniforms.uC1.value.set(yr[0]).multiplyScalar(ge?.6:1);YP.material.uniforms.uC2.value.set(yr[1]).multiplyScalar(ge?.6:1)}}
  KS.m.material.uniforms.uC.value.set(ak?'#6b4a52':ge?'#a9b2e0':ad==='sahil'?'#ffffff':'#f4f1ea')}
 /* koşarken takılmasın: manzara, engel ve sandık menüde kurulup ekran kartına küçük bir kareyle yüklenir */
 const kucuk=new T.WebGLRenderTarget(8,8),yukle=(...gr)=>{const e=gr.map(q=>q.visible);gr.forEach(q=>q.visible=true);rn.setRenderTarget(kucuk);rn.render(S,cam);rn.setRenderTarget(null);gr.forEach((q,i)=>q.visible=e[i])},hz=new Set();
 function hazirla(ad){if(hz.has(ad))return;hz.add(ad);
  if(ad==='sandik'){const q=sandik();q.g.visible=false;yukle(q.g);return}
  if(YER[ad]){const q=yer(ad);if(q!==Y)q.g.visible=false;rn.initTexture(q.y);rn.initTexture(q.gok);rn.initTexture(q.y.det);yukle(q.g,KV.m,DU.m,YP,CM,YA,HZ,KS.m,HL.m,DP.m,KR[0].o,KR[1].o);return}
  const n=insanMi(ad)?5:EN[ad][0],l=[];for(let v=0;v<n;v++){const o={k:ad,c:v},a=al(o);l.push(o,a);a.position.set(0,-50,0)}yukle(...l.filter((_,i)=>i%2));l.forEach((o,i)=>i%2||ver(o))}
 function ciz(g,Lv,o){
  if(o.W!==W||o.H!==H)boy(o.W,o.H);yereGec(Lv.yer,Lv.vakit);
  if(sonG!==g){for(const k of[...aktif.keys()])ver(k);sonG=g;sonT=g.t;ky=0;for(const k in YK){YK[k].a.count=0;if(YK[k].b)YK[k].b.count=0}bitis(Lv.tur,Lv.varis,Y.c.kapi)}
  const dt=clamp(g.t-sonT,0,.12);sonT=g.t;const tur=Lv.tur,gz=g.z,t=g.t,mn=o.mode==='menu',san=g.san||0,kos=clamp(g.sp/8,0,1)*(1-g.h),n0=g.st.length,U=yuk(tur),kule=tur==='kasa'||tur==='motor',hiz=clamp(g.sp/14,.8,1.7);
  bend.value=g.curve*.0042;ky+=((kule?clamp((n0-6)/14,0,1):0)-ky)*Math.min(1,dt*2);
  /* kamera: yük yükseldikçe yukarı çıkar, hızlandıkça açısı genişler */
  aci+=((g.fir>0?7:clamp((g.sp-14)*.3,0,5))-aci)*Math.min(1,dt*1.2);cam.fov=W>H?40:mn?47:47+(o.calm?0:aci);if(mn){cam.position.set(2.2,6.4,19);cam.lookAt(0,1.6,-6)}else if(san){cam.fov=47;cam.position.set(0,4.4,9.6);cam.lookAt(0,1.5,0)}else{const[cy0,cz0,ly]=KAM[tur];cam.position.set(g.x*.5,cy0+ky*1.2+g.h*1.1,cz0);cam.lookAt(g.x*.42,ly,-7.2)}
  cam.setViewOffset(W,H,0,H*(mn?.67-o.B:san?.235:KAM[tur][3]),W,H);cam.updateProjectionMatrix();
  /* efekt saati */
  const et=o.calm?0:t;EU.uGz.value=gz%7680;EU.uT.value=et%600;HL.bas();DP.bas();YA.visible=yagan&&!san&&!o.calm;HZ.visible=isin>0&&!san&&!az;KS.m.visible=!Y.c.gece&&!yagan&&!san&&!az&&!o.calm;if(KS.m.visible)KS.adim(Math.min(dt,.05),t);CM.visible=!!Y.c.cim&&!az;EU.uRz.value=o.calm||az?0:1;YP.visible=YP.userData.var&&!san&&!az&&!o.calm;if(sonG!==KV.g){KV.g=sonG;KV.sil();DU.sil();KV.sk=0}if(g.shake>(KV.sk||0)+.3&&!san&&!o.calm){KV.sac(30,g.x,1,-.6,6,2);if(!az)DU.sac(13,g.x,.15,-.5,{g:1.3,h:4.5,y:1.3,o:.85,s:.42,p:.62,r:TOZ})};KV.sk=g.shake;KV.adim(Math.min(dt,.05),san?0:g.sp*.18);DU.adim(Math.min(dt,.05),san?0:Math.min(g.sp*.16,3));
  /* yol ve kenarlar */
  MY.map.offset.y=(gz/4.8)%1;MZ.map.offset.y=(gz/9.6)%1;kare+=(clamp(dt,.008,.05)-kare)*.1;{const y=o.calm?0:g.sp*kare;MY.userData.b.value=y/4.8;MZ.userData.b.value=y/9.6}const c=Y.c,ad=c.boy,i0=Math.floor((gz-11)/ad),isik=EU.uGece.value,hz2=isik>0&&!az,tum=Y.sg===Y.l?Y.l:[...Y.l,...Y.sg];for(const q of tum)q.count=q.yakin=0;
  for(let i=i0;i<i0+Math.ceil(72/ad);i++)for(const s of[-1,1]){/* art arda aynı parça gelmez */
   const l=s>0?Y.sg:Y.l,no=(((i*(l.length>3?3:1)+Math.floor(hash(Math.floor(i/l.length)*2+s)*l.length)+(s>0?2:0))%l.length)+l.length)%l.length,q=l[no],z=-(i*ad+(s>0?ad/2:0)-gz);q.setMatrixAt(q.count++,koy(s*(c.x||5.6),0,z,1,0,0,s<0?PI/2:-PI/2));if(z>-20-ad)q.yakin=q.count;if(hz2&&z>-58)for(const h of q.geometry.userData.h)HL.ekle(s*((c.x||5.6)-h.z),h.y,z+s*h.x,h.s,h.c,.25*isik);if(yagan){const n=(i-i0)*2+(s>0?1:0);if(n<32)EU.uNe.value[n].copy(NC2[no])}}EU.uI0.value=i0;
  for(const q of tum)q.instanceMatrix.needsUpdate=true;
  const ib=c.ipBoy||24;const p0=Math.ceil((gz-4)/ib);Y.ip.forEach((m,i)=>{const z=-((p0+i)*ib-gz);const y=Math.max(0,z+24)*.3;m.position.set(0,y,z);if(hz2&&!san)for(const h of m.geometry.userData.h)HL.ekle(h.x,h.y+y,z,h.s,h.c,.55*isik)});
  {const kz=gz-g.eski<12?g.eski:Lv.len;kp.position.z=-(kz-gz)-1.5;kp.visible=!mn&&!g.bitti&&kz-gz<80}Y.u.position.x=-g.curve*9;
  /* Dengo */
  const ay=o.ayak||0,tasir=tur==='cay'||tur==='pasta';if(ay!==sonAy){sonAy=ay;for(const q of AY){q.visible=ay>0;if(ay)q.geometry=G('ayak'+ay,()=>M3.ayakG(ay))}}KY.visible=ay===3;
  fz+=dt*13*hiz*ADIM[ay];const S1=o.calm?0:Math.sin(fz),ks=kos,yk0=g.h*1.75+(o.calm?0:Math.sin(t*3)*.08*g.h)+YUKS[ay],yat=clamp(g.vx*(ay>1?.034:.022),-.3,.3);
  DG.position.set(g.x,yk0,tur==='kasa'?1.25:0);DG.u.rotation.set((ay>1?.06:.1)*ks,clamp(-g.vx*.05,-.4,.4),yat);
  for(const[i,e]of[[0,-1],[1,1]]){DG.b[i].rotation.set(ay===3?e*.3:S1*ACI[ay]*ks*-e,0,ay===2?e*Math.max(0,S1*e)*.4*ks:0);DG.k[i].rotation.set(tasir?0:tur==='motor'?-.75:-1.3,0,tasir?e*2.62:e*(tur==='motor'?.1:.12))}
  tepsi.visible=tasir;arc.visible=!tasir;td.material=tk.material=tur==='pasta'?MG:MT;
  if(arc.visible){if(tur!==sonArc){sonArc=tur;am.geometry=G('arc'+tur,tur==='motor'?M3.sirtlikG:M3.elArabaG)}arc.position.set(g.x,tur==='motor'?yk0:g.h*1.75,tur==='kasa'?-.35:0);arc.scale.setScalar(tur==='motor'?.8:1);arc.rotation.set(0,clamp(-g.vx*.03,-.25,.25),-yat*(tur==='motor'?1:.35))}
  if(!san)DP.ekle(g.x,tur==='kasa'?1.25:0,.24,.2,.62*(1-g.h));if(tur==='kasa'&&!san)DP.ekle(g.x,-.35,.95,.5,.5*(1-g.h));
  /* fırlarken ve turboda topuktan alev */
  for(const[i,q]of AL.entries()){q.visible=g.fir>0&&!san;if(q.visible){if(!o.calm&&Math.random()<dt*45)KV.sac(1,q.position.x,yk0+.12,q.position.z+.4,4,2,.35);if(!o.calm&&!az&&Math.random()<dt*34)DU.sac(1,q.position.x,yk0+.25,q.position.z+.5,{g:.2,h:1.6,y:2.1,o:.75,s:.3,p:.72,r:IS[Math.floor(Math.random()*3)]});q.position.set(g.x+(i?.2:-.2),yk0+.25,(tur==='kasa'?1.25:0)+.3);q.scale.set(1,1,(g.turbo?1.5:1)*(1+(o.calm?0:.25*Math.sin(t*45+i*2))))}}
  /* bitiş: Dengo sandığın yanında sevinir */
  if(san){for(const k of[...aktif.keys()])ver(k);const z=o.calm?0:Math.abs(Math.sin(t*7))*.22*(san>.6?1:0);DG.position.set(-1.35,z,.1);DG.rotation.y=.2;DG.u.rotation.set(0,0,0);arc.visible=tepsi.visible=false;for(const[i,e]of[[0,-1],[1,1]]){DG.b[i].rotation.set(0,0,0);DG.k[i].rotation.set(0,0,e*(san>.6?2.5+Math.sin(t*14)*.2:.3))}sandikCiz(g,dt,o.calm)}else{DG.rotation.y=PI;if(SD)SD.g.visible=false}
  tepsi.scale.setScalar(tur==='pasta'?.86:1);tepsi.rotation.set(-.08,0,clamp(g.l,-1.3,1.3)*(tur==='pasta'?.3:.46));DG.updateMatrixWorld(true);arc.updateMatrixWorld(true);
  HM.visible=g.h>.03;if(HM.visible){HM.position.set(g.x,g.h*1.75-.02,tur==='kasa'?.2:-.1);HM.rotation.set(.06,0,clamp(-g.vx*.05,-.35,.35));HM.scale.setScalar(Math.min(1,g.h*1.6)*(tasir?1:1.25));for(let i=0;i<hp.count;i++){const x=h0[i*3],z=h0[i*3+2],k=Math.max(Math.abs(x)-.5,0)+Math.max(Math.abs(z)-.7,0);hp.setY(i,o.calm?0:Math.sin(t*9+z*2.4+x)*.13*k)}hp.needsUpdate=true;hG.computeVertexNormals()}
  /* kurdeleler tepsinin, sırtlığın ya da arabanın iki köşesinden sarkar */
  for(const[i,e]of[[0,-1],[1,1]]){const q=KR[i];q.o.visible=!mn&&!san&&!az&&!o.calm;if(!q.o.visible||sonK!==g){q.sifirla();if(i)sonK=q.o.visible?g:null;if(!q.o.visible)continue}if(tasir)V.set(e*.96,.02,.1).applyMatrix4(tepsi.matrixWorld);else if(tur==='kasa')V.set(e*1.03,1.2,.72).applyMatrix4(arc.matrixWorld);else V.set(e*.5,1.6,1.3).applyMatrix4(arc.matrixWorld);q.adim(V.x,V.y,V.z,dt,clamp(g.sp/14,.2,1.7),t,e*.5-g.vx*.4)}
  /* yükler: taşınan, yolda duran, savrulan */
  let n=0;const ekle=(m,r=0)=>{if(n>=NC)return;U.a.setMatrixAt(n,m);if(U.b){U.b.setMatrixAt(n,m);if(U.r)U.b.setColorAt(n,RN[r%5])}n++},hedef=V;
  if(tur==='cay'){const N=Math.min(n0,34),s=Math.min(.98,3.05/Math.sqrt(Math.max(N,1)));for(let i=0;i<N;i++){const r=N<2?0:.8*Math.sqrt((i+.35)/N),a=i*2.4,u=i===N-1?1+g.pop*.35:1;ekle(m4.multiplyMatrices(tepsi.matrixWorld,koy(Math.cos(a)*r-g.l*.1,.04,Math.sin(a)*r,s*u,0,-g.l*.12)))}hedef.setFromMatrixPosition(tepsi.matrixWorld)}
  else if(kule){const mt=tur==='motor',bh=Math.min(mt?.22:.43,(mt?1.85:2.5)/Math.max(n0,1)),bs=mt?.72:.86,y0=mt?yk0+1.3:g.h*1.75+1.06,z0=mt?.74:-.35,LH=Math.max(n0,1)*bh;for(let i=0;i<n0&&i<60;i++){const q=(i+1)/Math.max(n0,3),u=i===n0-1?1+g.pop*.2:1;ekle(koy(g.x+g.l*Math.max(LH,1.2)*.42*q**1.6+yat*1.1,y0+i*bh,z0,u*bs,0,-g.l*.42*q-yat*.5,(hash(i)-.5)*.12,u*bh/(mt?.3:.5)),g.st[i])}hedef.set(g.x,y0+LH,z0)}
  else hedef.setFromMatrixPosition(tepsi.matrixWorld);
  const hx=hedef.x,hy=hedef.y,hz=hedef.z;
  for(let i=0,y=.04;i<4;i++){const m=kat[i];m.visible=tur==='pasta'&&!g.bitti;if(m.visible){D.position.set(g.l*.075*i*i,y,0);D.rotation.set(0,0,-g.l*.07*i);D.scale.setScalar(1);D.updateMatrix();m.matrixAutoUpdate=false;m.matrix.multiplyMatrices(tepsi.matrixWorld,D.matrix);y+=KAT[i][1]-.02}kup[i].visible=false}
  let h=0,un=0,np=0;RM.visible=false;const donuk=tur==='pasta';
  if(!mn&&!san)for(const e of g.it){const z=-(e.z-gz);
   if(e.k==='kasa'){if(e.z<gz-3||e.z>gz+64)continue;const ry=donuk?t*2.5+e.z:0;if(e.dead){e.u3??=t;const k=(t-e.u3)/.22;if(k<1)ekle(koy(e.x+(hx-e.x)*k,U.y+(hy-U.y)*k+Math.sin(k*PI)*.5,z*(1-k)+hz*k,U.s*(1-k*.45),0,0,ry),e.f);continue}
    ekle(koy(e.x,U.y+(o.calm?0:Math.sin(t*4+e.z)*.08),z,U.s,0,tur==='cay'?.1:0,ry),e.f);if(z>-40)DP.ekle(e.x,z,kule?.5:.2,kule?.36:.2,.5);if(h<24)hal.setMatrixAt(h++,koy(e.x,.03,z,kule?1.7:1));continue}
   if(e.k==='para'){if(np>=90||e.z<gz-3||e.z>gz+64)continue;let y=.55,s=1.15;if(e.dead){if(e.u3===undefined){e.u3=t;if(!o.calm&&!az)KV.sac(7,e.x,1.1,z-.4,3.2)}const k=(t-e.u3)/.2;if(k>1)continue;y+=k*1.6;s*=1-k*.7}PR.setMatrixAt(np++,koy(e.x,y,z,s,PI/2,t*3.2+e.z*.12));continue}
   if(e.k==='hali'){if(!e.dead&&e.z>gz-3&&e.z<gz+64){RM.visible=true;RM.position.set(e.x,.75+Math.sin(t*4)*.12,z);RM.rotation.set(0,t*1.6,.18);RM.scale.setScalar(1.25);if(h<24)hal.setMatrixAt(h++,koy(e.x,.03,z,1.35))}continue}
   if(e.z<gz-7||e.z>gz+66){if(aktif.has(e))ver(e);continue}
   if(e.dead){const a=aktif.get(e);if(!a)continue;if(a.sn)a.sn.visible=false;e.u3??=t;const k=(t-e.u3)/.55;if(k>=1){ver(e);continue}a.position.set(e.x+(e.x>g.x?1:-1)*k*2.6,Math.sin(k*PI)*1.5,z-k*1.5);a.rotation.z=(e.x>g.x?-1:1)*k*3;a.scale.setScalar(1-k*k*.8);continue}
   const a=aktif.get(e)||al(e),yak=e.z-gz<34;a.position.set(e.x,0,z);const dp=DIP[e.k];if(dp)DP.ekle(e.x,z+(dp[2]||0),dp[0],dp[1],.68);if(isik>0&&!az)for(const c0 of a.children)if(c0.geometry&&c0.geometry.userData.h)for(const h of c0.geometry.userData.h)HL.ekle(e.x+h.x,h.y,z+h.z,h.s,h.c,.8*isik);
   if(un<3&&g.h<.1&&z<-1.2&&z>-(kule?6+n0*.35:10)&&Math.abs(e.x-g.x)<1.5&&!Lv.serit){const q=uy[un++];q.visible=true;q.position.set(e.x,insanMi(e.k)?2.9:2,z);q.scale.setScalar(.62+.08*Math.sin(t*12)-z*.035)}
   if(insanMi(e.k)){const w=t*8+e.z,q=yak?1:0;a.rotation.y+=((yak?e.d*1.15:.3*e.d)-a.rotation.y)*.12;for(const[i,s]of[[0,1],[1,-1]]){a.b[i].rotation.x=Math.sin(w)*.6*q*s;a.k[i].rotation.x=e.k==='dans'?0:-Math.sin(w)*.6*q*s;a.k[i].rotation.z=(i?1:-1)*(e.k==='dans'?2.3+Math.sin(t*7+e.z)*.35:.22)}a.position.y=Math.abs(Math.sin(w))*(e.k==='dans'?.14:.05)}
   else if(e.k==='kedi'||e.k==='tavuk'){a.rotation.y+=(e.d*1.4-a.rotation.y)*.2;a.position.y=yak?Math.abs(Math.sin(t*12+e.z))*(e.k==='kedi'?.16:.09):0}
   else if(a.sn){a.sn.visible=yak&&Math.sin(t*14)>0;a.sn.position.set(e.d*.9,.85,.1);a.rotation.y=e.z-gz<21&&Math.abs(e.x-(e.hx+e.d*2))>.1?-e.d*.16:0}
   else if(e.k==='kaya')a.rotation.y=e.z;else if(e.k==='tabla')a.rotation.y=-.3*Math.sign(e.x||1)}
  let pk=0;for(const b of g.bits){const ol=b.pasta?KBOY.pasta:KBOY[tur];if(!b.p3){const r=Math.random;b.p3={p:new T.Vector3(hx+(r()-.5)*.8,Math.max(.6,hy-(kule?r()*1.5:-.2)),hz-.2),v:new T.Vector3(Math.sign(b.va||1)*(1.4+r()*2.8),2.4+r()*2.6,-1-r()*2.5),w:new T.Vector3((r()-.5)*9,(r()-.5)*5,-Math.sign(b.va||1)*(3+r()*5)),q:new T.Quaternion()}}const q=b.p3;E.kati(q,dt,ol);
   const s=clamp((1.6-b.t)*3,0,1);if(b.pasta){if(pk<4){const m=kup[pk++];m.visible=true;m.position.set(0,-ol[1],0).applyQuaternion(q.q).add(q.p);m.quaternion.copy(q.q);m.scale.setScalar(s||.001)}}else{const k=s*(tur==='cay'?1:U.s);D.position.set(0,-ol[1]*(tur==='pasta'?0:1),0).applyQuaternion(q.q).add(q.p);ekle(m4.compose(D.position,q.q,V.set(k,k,k)),b.f)}}
  while(un<3)uy[un++].visible=false;U.a.count=n;U.a.instanceMatrix.needsUpdate=true;if(U.b){U.b.count=n;U.b.instanceMatrix.needsUpdate=true;if(U.b.instanceColor)U.b.instanceColor.needsUpdate=true}PR.count=np;PR.instanceMatrix.needsUpdate=true;hal.count=h;hal.instanceMatrix.needsUpdate=true;
  HL.bit();DP.bit();rn.render(S,cam);
  /* yavaş telefonda önce çözünürlük, sonra süsler, sonra gölge düşer */
  const nw=performance.now(),ms=nw-ilk;ilk=nw;if(o.mode==='play'&&ms<250){yav+=ms;top.n++;top.t+=ms;if(ms>28)top.uzun++;if(++say>=45){const q=yav/say;yav=say=0;if(q>18.5){if(pr>1.3){pr=Math.max(1.25,pr-.35);boy(W,H)}else if(!az)az=true;else if(sun.shadow.autoUpdate){sun.shadow.autoUpdate=false;sun.shadow.intensity=0}else if(pr>1){pr=1;boy(W,H)}}}}else yav=say=0}
 return{ciz,hazirla,var:ad=>hz.has(ad),bilgi:()=>({cizim:rn.info.render.calls,ucgen:rn.info.render.triangles,pr,...top}),goster:v=>cv.hidden=!v}}
