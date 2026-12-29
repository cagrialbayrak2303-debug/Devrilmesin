/* 3D sahne (three.js). Kuralları bilmez: oyun.js'in g durumunu okur ve çizer. Modeller modeller.js'te.
   Dengo hep z=0'da durur, dünya ona doğru akar. Cihaz açamazsa oyun 2D çizime döner. */
import * as M3 from './modeller.js?v=25';
import * as C from './cevre.js?v=25';
import * as E from './efekt.js?v=25';
import * as GK from './gok.js?v=25';
const {T,PI,clamp,hash,cy,to,FR,KAT}=M3;
/* Her yerin görünüşü. yan: yolun iki yanına dizilen parçalar, sag: varsa sağ yanın parçaları, boy: parça boyu */
const S4=f=>[0,1,2,3].map(i=>()=>f(i));
const YER={
 koy:{zemin:'#9cbf5e',yol:()=>C.toprakYol(['#cf9d68','#b98552','#dcae7c','#d8b98c','#c49c6c','#e6cba0','#8fb862','#7da654','#a3c774']),cim:['#4f8a34','#b2dc6a'],kab:[1.5,.5,.85],boy:8,yan:S4(C.koy)},
 tavuk:{zemin:'#86bd55',yol:()=>C.toprakYol(['#c99763','#b07d4e','#d6a773','#d5b68c','#bf9767','#e2c698','#86b85a','#75a64c','#9ac76c']),cim:['#478a30','#a6de62'],kab:[1.5,.5,.85],boy:8,yan:S4(C.ciftlik)},
 sahil:{zemin:'#ecd49c',yol:C.tahta,kab:[1.6,.25,.7],boy:7,yan:S4(C.sahilSol),sag:[0,1,1].map(i=>()=>C.sahilSag(i)),ek:C.deniz},
 dag:{zemin:'#8aa35c',yol:()=>C.toprakYol(['#a9826a','#8f6a55','#b79079','#c0aa9c','#a18576','#d3bfb0','#8aa261','#788f52','#9fb374']),cim:['#56743a','#b4c266'],kab:[1.8,.7,.85],boy:7,yan:S4(C.dag)},
 carsi:{zemin:'#dcc094',yol:M3.tas,kab:[2.4,.3,.72],tekrar:1.5,boy:5.1,x:5.6,ip:()=>M3.ip(['#e8705c','#fbf1de','#4fa3b5']),kapi:1,yan:[0,1,2,3,4].map(i=>()=>M3.dukkan(i))},
 sehir:{zemin:'#c3bcae',yol:C.asfalt,kab:[.7,1.1,.8],boy:6,x:5.65,gunes:[-.36,.86,.36],yan:[0,1,2,3,4].map(i=>()=>C.sehir(i))},
 dugun:{zemin:'#4f8f58',yol:C.hali,kab:[.8,.9,.95],gece:1,boy:6,ip:C.isikIp,ipBoy:12,yan:[0,1].map(i=>()=>C.dugun(i))}};
const TAK={kasa:'#c98f52',cay:'#c98f52',motor:'#4b86b8',pasta:'#e98fa4'};
/* kamera: yükseklik, uzaklık, bakış yüksekliği, ekran kayması; yük yolun ilerisini kapatmamalı */
const KAM={kasa:[8,9.7,1,.075],cay:[6.3,7.7,1.35,.07],motor:[7.3,8.9,1.05,.07],pasta:[7,8.3,1.2,.07]};

export function kur(cv){
 const rn=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
 rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFShadowMap;rn.toneMapping=T.ACESFilmicToneMapping;
 const S=new T.Scene();S.fog=new T.Fog('#fff',34,74);const ORT=GK.ortam(rn),KB=GK.kubbe(E.U);S.add(KB);
 const cam=new T.PerspectiveCamera(47,.5,.5,130);
 const sun=new T.DirectionalLight('#ffe0b0',3.6);sun.castShadow=true;sun.shadow.mapSize.set(1024,2048);sun.shadow.camera.up.set(0,0,-1);sun.shadow.bias=-.0006;sun.shadow.radius=2.2;sun.shadow.normalBias=.045;S.add(sun,sun.target);
 /* ışık kutusu: yolun yakın 45 birimini tam saracak kadar, ışığın yönüne göre hesaplanır; gölge çözünürlüğü boşa gitmez */
 const IY=new T.Vector3(),IA=new T.Vector3(),IB=new T.Vector3(),IN=new T.Vector3();function isikYonu(y){IY.set(...y).normalize();sun.target.position.set(0,0,-18);sun.position.copy(IY).multiplyScalar(46).add(sun.target.position);
  IN.copy(IY);IA.set(0,0,-1).cross(IN).normalize();IB.copy(IN).cross(IA);const c=sun.shadow.camera;let a=1e9,b=-1e9,e=1e9,f=-1e9;for(const x of[-8.6,8.6])for(const h of[0,3.2])for(const z of[5,-41]){D0.set(x,h,z).sub(sun.target.position);const u=D0.dot(IA),v=D0.dot(IB);a=Math.min(a,u);b=Math.max(b,u);e=Math.min(e,v);f=Math.max(f,v)}Object.assign(c,{left:a,right:b,bottom:e,top:f,near:8,far:84});c.updateProjectionMatrix()}const D0=new T.Vector3();
 /* yol kıvrımı ve ufka doğru alçalma yalnız görüntüde, gölge hesabı düz kalır */
 const EU=E.U,bend=EU.uB,mat=o=>E.isle(new T.MeshStandardMaterial({vertexColors:true,roughness:.75,...o}));
 /* zemin deseni, bir karede kaydığı yol kadar boyuna bulanır: hızda titreme ve geri gidiyormuş gibi görünme olmaz */
 const zem=(o,yol)=>E.zemin(new T.MeshStandardMaterial(o),yol);
 const M=mat({}),ML=mat({}),MP=mat({roughness:.25}),MT=mat({vertexColors:false,color:'#dfe7ea',roughness:.24,metalness:.7}),MG=mat({vertexColors:false,color:'#e9bd55',roughness:.3,metalness:.6}),MC=mat({vertexColors:false,color:'#f2fbff',transparent:true,opacity:.17,roughness:.03,envMapIntensity:3,side:2,depthWrite:false}),MY=zem({roughness:.88},1),MZ=zem({roughness:1,map:C.cayir()}),MD=E.denizM(new T.MeshStandardMaterial({vertexColors:true,roughness:.16})),MH=mat({vertexColors:false,color:'#fff0a0',emissive:'#ffd84a',emissiveIntensity:.5,transparent:true,opacity:.7,depthWrite:false});
 /* toplanan ve çarpılan şeyler gece de seçilir */
 for(const q of[ML,MP])q.defines={...q.defines,PARLA:1};
 const grup=(p=S)=>{const g=new T.Group();p.add(g);return g},mesh=(g,m=M,p=S,ca=true)=>{const o=new T.Mesh(g,m);o.castShadow=ca;o.receiveShadow=true;o.frustumCulled=false;p.add(o);return o},inst=(g,m,n,ca=true,p=S)=>{const o=new T.InstancedMesh(g,m,n);o.castShadow=ca;o.receiveShadow=true;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0;p.add(o);return o};
 const duz=(w,h,a,b)=>{const g=new T.PlaneGeometry(w,h,a,b);g.rotateX(-PI/2);return g};
 mesh(duz(7.3,90,1,60),MY,S,false).position.z=-33;MZ.map.repeat.set(130/9.6,90/9.6);MZ.userData.d.value=E.detay(MZ.map.image,{kabart:.9,guru:1,puruz:.9});mesh(duz(130,90,1,30),MZ,S,false).position.set(0,-.05,-33);
 /* geometri ve yer önbelleği: her yer ilk gerektiğinde kurulur */
 const gk={},G=(k,f)=>gk[k]??=f(),yk={},yer=ad=>yk[ad]??=(()=>{const c=YER[ad],g=grup(),ku=a=>a.map(f=>{const q=inst(f(),M,30,true,g);q.onBeforeShadow=()=>{q.hep=q.count;q.count=q.yakin||0};q.onAfterShadow=()=>{q.count=q.hep};return q}),l=ku(c.yan),sg=c.sag?ku(c.sag):l;if(c.ek)mesh(c.ek(),MD,g,false);const y=c.yol(),[ka,gu,pu]=c.kab;y.det=E.detay(y.image,{kabart:ka,guru:gu,puruz:pu});y.repeat.set(c.tekrar||1,90/4.8);return{c,g,l,sg,y,ip:c.ip?Array.from({length:c.ipBoy?5:3},()=>mesh(c.ip(),M,g,false)):[]}})();
 const kp=grup(),kapilar={},tabG=new T.PlaneGeometry(5.6,1.4),bitis=(tur,yazi,kemer)=>{for(const k in kapilar)kapilar[k].visible=k===tur;if(kapilar[tur])return;const g=kapilar[tur]=grup(kp);mesh(kemer?M3.kapi():M3.takG(TAK[tur]),M,g);const t=mesh(tabG,E.kivrik(new T.MeshBasicMaterial({map:M3.tabela(yazi),transparent:true,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),g,false);if(kemer){g.scale.y=.66;t.scale.set(.76,1.1,1);t.position.set(0,7.55,1.75)}else{t.scale.setScalar(.82);t.position.set(0,5.05,.25)}};
 /* insanlar ve Dengo */
 const adam=(q,p=S,Q=M)=>{const g=grup(p),u=grup(g);g.gv=mesh(q.g,Q,u);g.b=[-1,1].map(e=>{const m=mesh(q.b,Q,u);m.position.set(e*.17,.64,0);return m});g.k=[-1,1].map(e=>{const m=mesh(q.k,Q,u);m.position.set(e*.36,1.24,0);m.rotation.z=e*.22;return m});g.u=u;return g};
 const DG=adam(M3.insan({ust:'#fdf6e8',yelek:'#2f9aa8',pan:'#3c68a8',sac:'#33201a',kasket:1,biyik:1,tepsi:1,bas:.45}));DG.rotation.y=PI;const AY=[0,1].map(i=>{const q=mesh(new T.BufferGeometry(),M,DG.b[i]);q.visible=false;return q}),KY=mesh(M3.kaykayG(),M,DG);let sonAy=-1;
 /* ayaktaki şeye göre yükselme, bacak açısı ve adım hızı: tekerlekte koşulmaz, kayılır */
 const YUKS=[0,0,.17,.2,.2],ACI=[.95,.95,.5,0,.42],ADIM=[1,1,.42,0,.42];
 /* yük tutan kollar: omuzdan tutunma noktasına iki parçalı çözülür, el hep yükün üstünde kalır */
 const SM=mesh(M3.simitG(),M,DG.u);SM.position.y=2.225;
 const TK=[-1,1].map(e=>({e,a:mesh(M3.kolG(0),M,DG.u),b:mesh(M3.kolG(1),M,DG.u),h:mesh(M3.elG(),M,DG.u)})),kO=new T.Vector3(),kH=new T.Vector3(),kD=new T.Vector3(),kP=new T.Vector3(),kE=new T.Vector3(),YU=new T.Vector3(0,1,0),kM=new T.Matrix4(),kQ=new T.Quaternion();for(const k of TK)k.h.scale.x=k.e;
 const kemik=(m,a,b,L0)=>{kD.copy(b).sub(a);const l=kD.length();m.position.copy(a).addScaledVector(kD,.5);m.quaternion.setFromUnitVectors(YU,kD.divideScalar(l||1));m.scale.set(1,l/L0,1)};
 const tut=(k,ust,rz,q)=>{const[A,B]=M3.KOL,e=k.e;kO.set(e*(ust?.33:.36),ust?1.36:1.25,0);k.h.position.copy(kH);k.h.quaternion.copy(q);k.h.rotateZ(e*rz);/* bilek ayanın arkasında */kP.set(e*.11,rz?.02:-.05,0).applyQuaternion(k.h.quaternion).add(kH);
  kD.copy(kP).sub(kO);const d=kD.length(),s=Math.max(1,d/(A+B)*1.012),a=A*s,b=B*s,x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x));kD.divideScalar(d);
  kE.set(e*(ust?1:.75),ust?-.15:-.8,ust?-.35:-.3);kE.addScaledVector(kD,-kE.dot(kD)).normalize().multiplyScalar(h).addScaledVector(kD,x).add(kO);kemik(k.a,kO,kE,A);kemik(k.b,kE,kP,B)};
 const tepsi=grup(DG.u);tepsi.position.y=2.33;const td=mesh(cy(.98,.9,.06,36),MT,tepsi),tk=mesh(to(.98,.045,PI*2,36),MT,tepsi);tk.rotation.x=PI/2;tk.position.y=.05;
 const FN=mesh(M3.fenerG(),M);const kat=KAT.map((_,i)=>mesh(M3.katG(i),M)),kup=KAT.map((_,i)=>{const m=mesh(kat[i].geometry,M);m.visible=false;return m});
 const arc=grup(),am=mesh(new T.BufferGeometry(),M,arc);
 /* yük: a gövde, b ikinci parça (meyve, kapak ya da cam) */
 const NC=80,YK={},yuk=tur=>YK[tur]??=(tur==='cay'?{a:inst(M3.cayG(),MP,NC),b:inst(M3.L([[.1,.03],[.13,.09],[.105,.2],[.1,.26],[.125,.36],[.15,.43]]),MC,NC,false),s:1.9,y:.36}:tur==='kasa'?{a:inst(M3.kasaG(),ML,NC),b:inst(M3.meyveG(),ML,NC),r:1,s:.95,y:.12}:tur==='motor'?{a:inst(M3.koliG(),ML,NC),b:inst(M3.kapakG(),ML,NC),r:1,s:1.25,y:.16}:{a:inst(M3.altinG(),MP,NC),s:1.2,y:.75});
 const FI=new T.Color(1,.7,.36),RN=[...FR,'#4b93a1'].map(c=>new T.Color(c));
 const hal=inst(duz(1,1,1,1),MH,24,false);{const h=new T.RingGeometry(.45,.6,28);h.rotateX(-PI/2);hal.geometry=h}
 const MA=mat({roughness:.3,emissive:'#ff9a10',emissiveIntensity:0}),PR=inst(M3.paraG(),MA,90,false);
 /* tek çizimlik efekt katmanları: hale, dokunma gölgesi, çim, yağmur, huzme, kuşlar, kurdele. az: yavaş telefonda süsler kapanır */
 const HL=E.haleler(),DP=E.dipler(),CM=E.cimen(),YA=E.yagmur(),HZ=E.huzme(),KV=E.kivilcim(),DU=E.duman(150),AT=[new T.Color('#ffd23a'),new T.Color('#ff9a1c'),new T.Color('#ff5a10')],TOZ=new T.Color('#d9b98c'),IS=[new T.Color('#5b5560'),new T.Color('#8d8792'),new T.Color('#c98a55')],YP=E.yaprak(),YI=E.yerIsigi(170),YS=E.yerIsigi(120,true),GR=new T.Color(),NC2=C.NEON.map(c=>new T.Color(c));S.add(KV.m,DU.m,YP,HL.m,DP.m,CM,YA,HZ,YI.m,YS.m);let az=false;
 /* uçan halı */
 const hG=new T.PlaneGeometry(2.5,3.5,8,14);hG.rotateX(-PI/2);const hp=hG.attributes.position,h0=hp.array.slice(),HM=mesh(hG,mat({vertexColors:false,map:M3.haliDoku(),side:2,roughness:.85})),RM=mesh(M3.ruloG());HM.visible=RM.visible=false;
 /* önü kapanan engelin üstünde kırmızı ünlem */
 const uy=(()=>{const k=document.createElement('canvas');k.width=k.height=128;const c=k.getContext('2d');c.fillStyle='#fff';c.beginPath();c.arc(64,64,62,0,7);c.fill();c.fillStyle='#d8342b';c.beginPath();c.arc(64,64,54,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.roundRect(55,26,18,46,8);c.arc(64,90,10,0,7);c.fill();const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;const m=new T.SpriteMaterial({map:t,depthTest:false,fog:false,toneMapped:false});return[0,1,2].map(()=>{const q=new T.Sprite(m);q.renderOrder=9;q.visible=false;S.add(q);return q})})();
 /* engeller: [çeşit sayısı, üreten]; insanlar ayrı */
 const YG=[{ust:'#dc7565',pan:'#5f554c',sac:'#6b4a35',topuz:1,kisa:1},{ust:'#e4b352',pan:'#4a6585',sac:'#8a8580',biyik:1,onluk:1},{ust:'#7ea867',pan:'#5a4c68',sac:'#2b1a14'},{ust:'#9a78ae',pan:'#3d4958',sac:'#b57a45',topuz:1},{ust:'#6097c4',pan:'#66574a',sac:'#1d1712',biyik:1,kisa:1}],
 EN={kedi:[1,M3.kediG],tabla:[2,v=>M3.arabaG(v)],saman:[1,M3.balyaG],kaya:[1,M3.kayaG],cukur:[1,M3.cukurG],tavuk:[1,M3.tavukG],araba:[5,v=>M3.otoG(['#d9604f','#4b93a1','#e0b04a','#7da565','#e4e0d8'][v])],taksi:[1,()=>M3.otoG('#ffc93c',1)],dolmus:[1,M3.minibusG],masa:[1,M3.davetG],saksi:[1,M3.saksiG]},insanMi=k=>k==='yaya'||k==='dans';
 const sinG=new T.SphereGeometry(.17,10,8),MS=new T.MeshBasicMaterial({color:'#ff9a1f'});
 /* engelin yere bastığı alan: yarım en, yarım boy, boyuna kayma */
 const L_AR={araba:['#d9604f','#4b93a1','#e0b04a','#7da565','#e4e0d8'].map(q=>new T.Color(q)),taksi:new T.Color('#ffc93c'),dolmus:new T.Color('#efe8da')},DIP={kedi:[.18,.3],tabla:[.75,.42],saman:[.8,.5],kaya:[.75,.6],tavuk:[.22,.3],araba:[.85,1.6,-1.6],taksi:[.85,1.6,-1.6],dolmus:[1,1.95,-2],masa:[.95,.95],saksi:[.36,.36],yaya:[.26,.2],dans:[.26,.2]};
 const bos={},aktif=new Map(),al=o=>{const ins=insanMi(o.k),v=ins?o.c%5:(o.c||0)%EN[o.k][0],key=o.k+v,a=(bos[key]??=[]).pop()||(()=>{let g;if(ins)g=adam(G('ins'+v,()=>M3.insan(YG[v])),S,ML);else{g=grup();mesh(G(key,()=>EN[o.k][1](v)),ML,g);if(o.k==='taksi'){g.sn=new T.Mesh(sinG,MS);g.add(g.sn)}}g.key=key;return g})();a.visible=true;a.rotation.set(0,0,0);a.scale.setScalar(1);aktif.set(o,a);return a},ver=o=>{const a=aktif.get(o);a.visible=false;bos[a.key].push(a);aktif.delete(o)};
 /* sandık ve saçılan paralar, ilk bitişte kurulur */
 const NP=120;let SD=null;const sandik=()=>SD??=(()=>{const g=grup(),gv=grup(g);mesh(M3.sandikG(0),ML,gv);const kp=grup(gv);kp.position.set(0,1.02,-.7);mesh(M3.sandikG(1),ML,kp);const p=inst(M3.paraG(),MA,NP,true,g);return{g,gv,kp,p,c:null,kim:null}})();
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
 const RT=new T.Vector3(),YON=new T.Vector3();let ST=null;
 /* göğün ışık haritası: menüde önceden hazırlanır, durakta yer değişirken takılma olmaz */
 const isikY=(ad,s)=>s.az===undefined&&YER[ad].gunes||s.is;
 function ortamAl(ad,vk,s,yon){const ge=s.gece,ak=GK.saat(ad,vk)==='aksam',on=s.az!==undefined;YON.set(...yon).normalize();
  EU.uYr.value.set(...({carsi:[.8,.66,.48],sehir:[.58,.56,.53],dugun:[.4,.32,.34],sahil:[.86,.74,.54],dag:[.6,.52,.4]}[ad]||[.68,.62,.38])).multiplyScalar(ge?.16:ak?.62:.95);return ORT(ad+vk,YON,s.or2*(ge?4.2:on?1.25:1.3),ge?.8:on?.75:.42);}
 function yereGec(ad,vk=0){if(ad===sonYer&&vk===sonV)return;for(const k in yk)yk[k].g.visible=false;Y=yer(ad);Y.g.visible=true;sonYer=ad;sonV=vk;const c=Y.c;MY.map=Y.y;MY.needsUpdate=true;MY.userData.d.value=Y.y.det;MZ.color.set(c.zemin);
  /* tek kaynak: saatin göğü. Işığın yönü, ortam ışığı, sis, yansıma ve arka plan hep buradan */
  const s=ST=GK.saatKur(ad,vk),ge=s.gece,ak=GK.saat(ad,vk)==='aksam',on=s.az!==undefined,yon=!on&&c.gunes||s.is;isikYonu(yon);sun.color.set(s.ir);sun.intensity=s.ig;YON.set(...yon).normalize();
  S.environment=ortamAl(ad,vk,s,yon);S.environmentIntensity=1;rn.toneMappingExposure=ge?1.05:.9;MA.emissiveIntensity=ge?.38:.05;
  yagan=ad==='sehir'&&vk===2;EU.uGece.value=ge?1:ak?.45:0;EU.uYag.value=yagan?1:0;EU.uSis.value=ge?.2:on?.16:.05;EU.uRim.value.set(s.ir).multiplyScalar(ge?.55:on?.75:.28);
  isin=on&&!ge?.55:0;HZ.material.uniforms.uGuc.value=isin;CM.visible=!!c.cim;if(c.cim){GR.set(s.ir).lerp(EK,ge?0:.45).multiplyScalar(ge?.2:ak?.7:.9);CM.material.uniforms.uC1.value.set(c.cim[0]).multiply(GR);CM.material.uniforms.uC2.value.set(c.cim[1]).multiply(GR);CM.material.uniforms.uSagK.value=c.sag?-1:1}
  EU.uSek.value.set({carsi:'#e0b988',sehir:'#a9a39a',dugun:'#a8646a',sahil:'#ecc98a',dag:'#c98f74'}[ad]||'#d9b076').multiplyScalar(ge?.05:.16);EU.uOda.value=ad==='sehir'?1:0;TOZ.set({carsi:'#e6cfa8',sehir:'#b9b4ad',dugun:'#f3d3dc',sahil:'#f0dcae',dag:'#d3a78e'}[ad]||'#e0bf90').multiplyScalar(ge?.6:1);EU.uTon.value.setRGB(...(ge?[-.05,0,.08]:on?[.08,.02,-.06]:[.03,.01,-.02]));
  {const yr={koy:['#8fbf4a','#d9b23c'],tavuk:['#a8cc52','#e6c85a'],dag:['#d9802f','#b8502c'],carsi:['#e8a08f','#f3d27a'],sehir:['#8fbf4a','#c9a23c'],dugun:['#ffc9d6','#fff0f3']}[ad];YP.userData.var=!!yr&&!yagan;if(yr){YP.material.uniforms.uC1.value.set(yr[0]).multiplyScalar(ge?.45:1);YP.material.uniforms.uC2.value.set(yr[1]).multiplyScalar(ge?.45:1)}}
  }
 /* yolun bittiği çizginin ekrandaki açısı: gök ve arka plan tam oraya oturur; güneşin yönü de aynı açıyla kayar */
 function gokOtur(){cam.updateMatrixWorld();const p=Math.asin(clamp(-cam.getWorldDirection(RT).y,-.99,.99)),k=GK.KIV,q=Math.tan(p)-2*k*(Math.sqrt(81+cam.position.y/(k*Math.cos(p)))-9),eg=p-Math.atan(q);EU.uEg.value.set(Math.cos(eg),Math.sin(eg));
  if(ST.az===undefined)EU.uGun.value.copy(YON);else{const a=ST.az,e=ST.yk;RT.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));const c=Math.cos(eg),n=Math.sin(eg);EU.uGun.value.set(RT.x,c*RT.y+n*RT.z,-n*RT.y+c*RT.z)}
  HZ.material.uniforms.uYer.value.copy(EU.uGun.value).multiplyScalar(100).add(cam.position)}
 /* koşarken takılmasın: manzara, engel ve sandık menüde kurulup ekran kartına küçük bir kareyle yüklenir */
 const kucuk=new T.WebGLRenderTarget(8,8),yukle=(...gr)=>{const e=gr.map(q=>q.visible);gr.forEach(q=>q.visible=true);rn.setRenderTarget(kucuk);rn.render(S,cam);rn.setRenderTarget(null);gr.forEach((q,i)=>q.visible=e[i])},hz=new Set();
 function hazirla(ad){if(hz.has(ad))return;hz.add(ad);
  if(ad==='sandik'){const q=sandik();q.g.visible=false;yukle(q.g);return}
  if(YER[ad]){const q=yer(ad);if(q!==Y)q.g.visible=false;rn.initTexture(q.y);rn.initTexture(q.y.det);{const y=sonYer,v=sonV;for(const vk of YER[ad].gece?[0]:[0,1,2]){const s=GK.saatKur(ad,vk);ortamAl(ad,vk,s,isikY(ad,s))}sonYer='';if(y)yereGec(y,v)}yukle(q.g,KV.m,DU.m,YP,CM,YA,HZ,HL.m,DP.m,YI.m,YS.m);return}
  const n=insanMi(ad)?5:EN[ad][0],l=[];for(let v=0;v<n;v++){const o={k:ad,c:v},a=al(o);l.push(o,a);a.position.set(0,-50,0)}yukle(...l.filter((_,i)=>i%2));l.forEach((o,i)=>i%2||ver(o))}
 /* ışık veren nokta: çevresinde hale, altındaki yerde havuz, yol ıslaksa kameraya doğru uzayan yansıma */
 function isikli(x,y,z,h,k){HL.ekle(x,y,z,h.s,h.c,k);if(z<-50)return;const r=1.1+y*.62;if(sonYer==='sehir'?h.s>2.4:h.s>1&&y<4.6){const c=sonYer==='sehir'?2.9:4.6,q=sonYer==='sehir'?2.6:r;YI.ekle(clamp(x,-c,c),z,q,q,h.c,k*(sonYer==='sehir'?1.5:3))}if(yagan){const f=y/(cam.position.y+y),X=x+(cam.position.x-x)*f,Z=z+(cam.position.z-z)*f;if(Math.abs(X)<3.5)YS.ekle(X,Z,.24+y*.05,.7+y*.55,h.c,k*1.5)}}
 function ciz(g,Lv,o){
  if(o.W!==W||o.H!==H)boy(o.W,o.H);yereGec(Lv.yer,Lv.vakit);
  if(sonG!==g){for(const k of[...aktif.keys()])ver(k);sonG=g;sonT=g.t;ky=0;for(const k in YK){YK[k].a.count=0;if(YK[k].b)YK[k].b.count=0}bitis(Lv.tur,Lv.varis,Y.c.kapi)}
  const dt=clamp(g.t-sonT,0,.12);sonT=g.t;const tur=Lv.tur,gz=g.z,t=g.t,mn=o.mode==='menu',san=g.san||0,kos=clamp(g.sp/8,0,1)*(1-g.h),n0=g.st.length,U=yuk(tur),kule=tur==='kasa'||tur==='motor',hiz=clamp(g.sp/14,.8,1.7);
  bend.value=g.curve*.0042;ky+=((kule?clamp((n0-6)/14,0,1):0)-ky)*Math.min(1,dt*2);
  /* kamera: yük yükseldikçe yukarı çıkar, hızlandıkça açısı genişler */
  aci+=((g.fir>0?7:clamp((g.sp-14)*.3,0,5))-aci)*Math.min(1,dt*1.2);cam.fov=W>H?40:mn?47:47+(o.calm?0:aci);if(mn){cam.position.set(2.2,6.4,19);cam.lookAt(0,1.6,-6)}else if(san){cam.fov=47;cam.position.set(0,4.4,9.6);cam.lookAt(0,1.5,0)}else{const[cy0,cz0,ly]=KAM[tur];cam.position.set(g.x*.5,cy0+ky*1.2+g.h*1.1,cz0);cam.lookAt(g.x*.42,ly,-7.2)}
  cam.setViewOffset(W,H,0,H*(mn?.67-o.B:san?.235:KAM[tur][3]),W,H);cam.updateProjectionMatrix();E.U.uDon.value=g.curve*.13;gokOtur();
  /* efekt saati */
  const et=o.calm?0:t;EU.uGz.value=gz%7680;EU.uT.value=et%600;HL.bas();DP.bas();YI.bas();YS.bas();YA.visible=yagan&&!san&&!o.calm;HZ.visible=isin>0&&!san&&!az;CM.visible=!!Y.c.cim&&!az;EU.uRz.value=o.calm||az?0:1;YP.visible=YP.userData.var&&!san&&!az&&!o.calm;if(sonG!==KV.g){KV.g=sonG;KV.sil();DU.sil();KV.sk=0}if(g.shake>(KV.sk||0)+.3&&!san&&!o.calm){KV.sac(30,g.x,1,-.6,6,2);if(!az)DU.sac(13,g.x,.15,-.5,{g:1.3,h:4.5,y:1.3,o:.85,s:.42,p:.62,r:TOZ})};KV.sk=g.shake;KV.adim(Math.min(dt,.05),san?0:g.sp*.18);DU.adim(Math.min(dt,.05),san?0:Math.min(g.sp*.16,3));
  /* yol ve kenarlar */
  MY.map.offset.y=(gz/4.8)%1;MZ.map.offset.y=(gz/9.6)%1;kare+=(clamp(dt,.008,.05)-kare)*.1;{const y=o.calm?0:g.sp*kare;MY.userData.b.value=y/4.8;MZ.userData.b.value=y/9.6}const c=Y.c,ad=c.boy,i0=Math.floor((gz-11)/ad),isik=EU.uGece.value,hz2=isik>0&&!az,tum=Y.sg===Y.l?Y.l:[...Y.l,...Y.sg];for(const q of tum)q.count=q.yakin=0;
  for(let i=i0;i<i0+Math.ceil(72/ad);i++)for(const s of[-1,1]){/* art arda aynı parça gelmez */
   const l=s>0?Y.sg:Y.l,no=(((i*(l.length>3?3:1)+Math.floor(hash(Math.floor(i/l.length)*2+s)*l.length)+(s>0?2:0))%l.length)+l.length)%l.length,q=l[no],z=-(i*ad+(s>0?ad/2:0)-gz);q.setMatrixAt(q.count++,koy(s*(c.x||5.6),0,z,1,0,0,s<0?PI/2:-PI/2));if(z>-41-ad)q.yakin=q.count;if(hz2&&z>-58)for(const h of q.geometry.userData.h)isikli(s*((c.x||5.6)-h.z),h.y,z+s*h.x,h,.22*isik);if(yagan){const n=(i-i0)*2+(s>0?1:0);if(n<32)EU.uNe.value[n].copy(NC2[no])}}EU.uI0.value=i0;
  for(const q of tum)q.instanceMatrix.needsUpdate=true;
  const ib=c.ipBoy||24;const p0=Math.ceil((gz-4)/ib);Y.ip.forEach((m,i)=>{const z=-((p0+i)*ib-gz);const y=Math.max(0,z+24)*.3;m.position.set(0,y,z);if(hz2&&!san)for(const h of m.geometry.userData.h)HL.ekle(h.x,h.y+y,z,h.s,h.c,.3*isik)});
  {const kz=Lv.len;kp.position.z=-(kz-gz)-1.5;kp.visible=!mn&&!g.bitti&&kz-gz<48&&kz-gz>-.6;kp.scale.setScalar(clamp((48-kz+gz)/8,.001,1))}
  /* Dengo'nun feneri: geceleri arabada, sırtlıkta ya da belinde yanar */
  {const v=ST.gece&&!mn&&!san&&(sonYer!=='dugun'||sonV===2)?1:0;FN.visible=!!v;EU.uFen.value.w+=(v*(sonYer==='carsi'||sonYer==='sehir'?1.3:sonYer==='dugun'?1.4:1.5)-EU.uFen.value.w)*(v&&g.t>1&&EU.uFen.value.w>.01?Math.min(1,dt*4):1);if(san)EU.uFen.value.set(1.2,4.6,5.6,ST.gece?5.5:Y.c&&ST.az!==undefined?3:0)}
  /* Dengo */
  const ay=o.ayak||0,tasir=tur==='cay'||tur==='pasta';if(ay!==sonAy){sonAy=ay;for(const q of AY){q.visible=ay>0;if(ay)q.geometry=G('ayak'+ay,()=>M3.ayakG(ay))}}KY.visible=ay===3;
  fz+=dt*13*hiz*ADIM[ay];const S1=o.calm?0:Math.sin(fz),ks=kos,yk0=g.h*1.75+(o.calm?0:Math.sin(t*3)*.08*g.h)+YUKS[ay],yat=clamp(g.vx*(ay>1?.034:.022),-.3,.3);
  DG.position.set(g.x,yk0,tur==='kasa'?1.25:0);DG.u.rotation.set((ay>1?.06:.1)*ks,clamp(-g.vx*.05,-.4,.4),yat);
  for(const[i,e]of[[0,-1],[1,1]]){DG.b[i].rotation.set(ay===3?e*.3:S1*ACI[ay]*ks*-e,0,ay===2?e*Math.max(0,S1*e)*.4*ks:0);DG.k[i].rotation.set(tasir?0:tur==='motor'?-1.5:-1.3,0,e*.12);DG.k[i].visible=!!san}
  tepsi.visible=tasir;arc.visible=!tasir;td.material=tk.material=tur==='pasta'?MG:MT;
  if(arc.visible){if(tur!==sonArc){sonArc=tur;am.geometry=G('arc'+tur,tur==='motor'?M3.sirtlikG:M3.elArabaG)}arc.position.set(g.x,tur==='motor'?yk0:g.h*1.75,tur==='kasa'?-.35:0);arc.scale.setScalar(1);arc.rotation.set(0,clamp(-g.vx*.03,-.25,.25),-yat*(tur==='motor'?1:.35))}
  if(!san)DP.ekle(g.x,tur==='kasa'?1.25:0,.24,.2,.62*(1-g.h));if(tur==='kasa'&&!san)DP.ekle(g.x,-.35,.95,.5,.5*(1-g.h));
  /* turboda topuktan ateş, ardında duman */
  if(g.fir>0&&!san&&!o.calm)for(const e of[-1,1]){const X=g.x+e*.17,Y=yk0+.2,Z0=(tur==='kasa'?1.25:0)+.25;for(let i=Math.floor(dt*70+Math.random());i>0;i--)DU.sac(1,X,Y,Z0+Math.random()*.3,{g:.08,h:.5,y:.5,o:.24,s:.2,p:1.6,z:5,r:AT[Math.floor(Math.random()*3)]});if(Math.random()<dt*22)KV.sac(1,X,Y,Z0+.7,4,2,.35);if(!az&&Math.random()<dt*14)DU.sac(1,X,Y+.1,Z0+1.3,{g:.2,h:1.2,y:1.9,o:.7,s:.26,p:.5,r:IS[Math.floor(Math.random()*2)]});HL.ekle(X,Y,Z0+.35,.6,FI,.3)}
  /* bitiş: Dengo sandığın yanında sevinir */
  if(san){for(const k of[...aktif.keys()])ver(k);const z=o.calm||!g.rek?0:Math.abs(Math.sin(t*7))*.22*(san>.6?1:0);DG.position.set(-1.35,z,.1);DG.rotation.y=.2;DG.u.rotation.set(0,0,0);arc.visible=tepsi.visible=false;for(const[i,e]of[[0,-1],[1,1]]){DG.b[i].rotation.set(0,0,0);g.rek?DG.k[i].rotation.set(0,0,e*(san>.6?2.5+Math.sin(t*14)*.2:.3)):DG.k[i].rotation.set(san>.5?-.55:0,0,e*(san>.5?.72+Math.sin(t*2.2)*.07:.3))}sandikCiz(g,dt,o.calm)}else{DG.rotation.y=PI;if(SD)SD.g.visible=false}
  tepsi.scale.setScalar(tur==='pasta'?.86:.9);tepsi.rotation.set(-.08,0,clamp(g.l,-1.3,1.3)*(tur==='pasta'?.3:.46));SM.visible=tasir&&!san;DG.updateMatrixWorld(true);arc.updateMatrixWorld(true);
  /* eller: tepside kenarı, el arabasında kolu, pakette tahtanın kulpunu tutar */
  kM.copy(DG.u.matrixWorld).invert();for(const k of TK){const v=!san;k.a.visible=k.b.visible=k.h.visible=v;if(!v)continue;
   if(tasir){kH.set(k.e*.955,.025,-.2).applyMatrix4(tepsi.matrix);tut(k,1,0,tepsi.quaternion)}
   else{kH.set(-k.e*.6,tur==='kasa'?1.04:1.17,tur==='kasa'?1.62:-.68).applyMatrix4(arc.matrixWorld).applyMatrix4(kM);tut(k,0,tur==='kasa'?1.25:0,kQ.identity())}k.a.updateMatrixWorld();k.b.updateMatrixWorld();k.h.updateMatrixWorld()}
  if(FN.visible){V.set(...(tur==='kasa'?[-.98,1.2,-.6]:tur==='motor'?[-.62,1.12,-1.05]:[-.52,.95,-.1])).applyMatrix4(tur==='kasa'||tur==='motor'?arc.matrixWorld:DG.matrixWorld);if(tasir)V.set(g.x+.5,yk0+.75,.05);FN.position.copy(V);FN.rotation.z=yat*.6+(o.calm?0:Math.sin(t*5)*.05);HL.ekle(V.x,V.y+.3,V.z,.62,FI,.5);YI.ekle(V.x+.3,V.z+.6,4.2,4.2,FI,sonYer==='dugun'?.08:.24);EU.uFen.value.x=V.x;EU.uFen.value.y=V.y+1;EU.uFen.value.z=V.z+1.7}
  HM.visible=g.h>.03;if(HM.visible){HM.position.set(g.x,g.h*1.75-.02,tur==='kasa'?.2:-.1);HM.rotation.set(.06,0,clamp(-g.vx*.05,-.35,.35));HM.scale.setScalar(Math.min(1,g.h*1.6)*(tasir?1:1.25));for(let i=0;i<hp.count;i++){const x=h0[i*3],z=h0[i*3+2],k=Math.max(Math.abs(x)-.5,0)+Math.max(Math.abs(z)-.7,0);hp.setY(i,o.calm?0:Math.sin(t*9+z*2.4+x)*.13*k)}hp.needsUpdate=true;hG.computeVertexNormals()}
  /* yükler: taşınan, yolda duran, savrulan */
  let n=0;const ekle=(m,r=0)=>{if(n>=NC)return;U.a.setMatrixAt(n,m);if(U.b){U.b.setMatrixAt(n,m);if(U.r)U.b.setColorAt(n,RN[r%5])}n++},hedef=V;
  if(tur==='cay'){const N=Math.min(n0,34),s=Math.min(.98,3.05/Math.sqrt(Math.max(N,1)));for(let i=0;i<N;i++){const r=N<2?0:.8*Math.sqrt((i+.35)/N),a=i*2.4,u=i===N-1?1+g.pop*.35:1;ekle(m4.multiplyMatrices(tepsi.matrixWorld,koy(Math.cos(a)*r-g.l*.1,.04,Math.sin(a)*r,s*u)))}hedef.setFromMatrixPosition(tepsi.matrixWorld)}
  else if(kule){const mt=tur==='motor',bh=Math.min(mt?.27:.43,(mt?2.35:2.5)/Math.max(n0,1)),bs=mt?.64:.86,y0=mt?yk0+1.21:g.h*1.75+1.06,z0=mt?-.82:-.35,LH=Math.max(n0,1)*bh;for(let i=0;i<n0&&i<60;i++){const q=(i+1)/Math.max(n0,3),u=i===n0-1?1+g.pop*.2:1;ekle(koy(g.x+g.l*Math.max(LH,1.2)*.42*q**1.6+yat*1.1,y0+i*bh,z0,u*bs,0,-g.l*.42*q-yat*.5,(hash(i)-.5)*.12,u*bh/(mt?.3:.5)),g.st[i])}hedef.set(g.x,y0+LH,z0)}
  else hedef.setFromMatrixPosition(tepsi.matrixWorld);
  const hx=hedef.x,hy=hedef.y,hz=hedef.z;
  for(let i=0,y=.04;i<4;i++){const m=kat[i];m.visible=tur==='pasta'&&!g.bitti;if(m.visible){/* her kat altındakinin üstünde durur: ondan biraz kayar, biraz yatar, havada kalmaz */D.position.set(i?-g.l*.045:0,y,0);D.rotation.set(0,0,i?g.l*.05:0);D.scale.setScalar(1);D.updateMatrix();m.matrixAutoUpdate=false;m.matrix.multiplyMatrices(i?kat[i-1].matrix:tepsi.matrixWorld,D.matrix);y=KAT[i][1]-.025}kup[i].visible=false}
  let h=0,un=0,np=0;RM.visible=false;const donuk=tur==='pasta';
  if(!mn&&!san)for(const e of g.it){const z=-(e.z-gz);/* tümseğin ardından büyüyerek çıkar, saydam durmaz */const bu=clamp((z+51)/6,0,1);if(!bu)continue;e.gor=t;
   if(e.k==='kasa'){if(e.z<gz-3||e.z>gz+64)continue;const ry=donuk?t*2.5+e.z:0;if(e.dead){e.u3??=t;const k=(t-e.u3)/.22;if(k<1)e.z3??=Math.min(z,-1.1);const q=1-(1-k)**2;ekle(koy(e.x+(hx-e.x)*q,U.y+(hy+.25-U.y)*q+Math.sin(k*PI)*.9,e.z3*(1-q)+hz*q,U.s*(1-q*.4),0,0,ry),e.f);continue}
    const fx=e.x-g.x,ic=kule?(tur==='kasa'?1.95:1.25):0,px=e.x+(Math.abs(fx)<ic&&z>-2.6?(Math.sign(fx)||1)*(ic-Math.abs(fx))*clamp((z+2.6)/1.3,0,1):0);ekle(koy(px,U.y+(o.calm?0:Math.sin(t*4+e.z)*.08),z,U.s*bu,0,tur==='cay'?.1:0,ry),e.f);if(z>-40)DP.ekle(px,z,kule?.5:.2,kule?.36:.2,.5);if(h<24)hal.setMatrixAt(h++,koy(px,.03,z,(kule?1.7:1)*bu));continue}
   if(e.k==='para'){if(np>=90||e.z<gz-3||e.z>gz+64)continue;let y=.55,s=1.15*bu;if(e.dead){if(e.u3===undefined){e.u3=t;if(!o.calm&&!az)KV.sac(7,e.x,1.1,z-.4,3.2)}const k=(t-e.u3)/.2;if(k>1)continue;y+=k*1.9;s*=1-k*.75;e.z3??=Math.min(z,-1)}if(!e.dead&&z>-44)DP.ekle(e.x,z,.13,.06,.42);PR.setMatrixAt(np++,koy(e.x,y,e.dead?e.z3:z,s,PI/2,t*3.2+e.z*.12));continue}
   if(e.k==='hali'){if(!e.dead&&e.z>gz-3&&e.z<gz+64){RM.visible=true;RM.position.set(e.x,.75+Math.sin(t*4)*.12,z);RM.rotation.set(0,t*1.6,.18);RM.scale.setScalar(1.25*bu);if(h<24)hal.setMatrixAt(h++,koy(e.x,.03,z,1.35))}continue}
   if(e.z<gz-7||e.z>gz+66){if(aktif.has(e))ver(e);continue}
   if(e.dead){const a=aktif.get(e);if(!a)continue;if(a.sn)a.sn.visible=false;e.u3??=t;const k=(t-e.u3)/.55;if(k>=1){ver(e);continue}e.z3??=Math.min(z,-1.3);a.position.set(e.x+(e.x>g.x?1:-1)*(k*3.4+.35),Math.sin(k*PI)*1.7,e.z3-k*7);a.rotation.z=(e.x>g.x?-1:1)*k*3;a.scale.setScalar(1-k*k*.8);continue}
   const a=aktif.get(e)||al(e),yak=e.z-gz<34;let ex=e.x,ez=z,er=0;if(e.gec){if(e.kay===undefined){e.kay=0;const s=Math.sign(e.x-g.x)||1,h=g.x+s*2.05;e.kx=Math.abs(h)>3.1?g.x-s*2.05:h}e.kay+=dt/.16;const k=clamp(e.kay,0,1),y=k*k*(3-2*k);ex+=(e.kx-ex)*y;ez=Math.min(z,-.55+Math.max(0,e.kay-.85)*2.6);er=Math.sign(e.x-e.kx)*Math.sin(Math.min(1,e.kay/2.6)*PI)*.32}a.position.set(ex,0,ez);a.rotation.y=er;a.scale.setScalar(bu);const dp=DIP[e.k];if(dp)DP.ekle(ex,ez+(dp[2]||0),dp[0],dp[1],.68);if(isik>0&&!az)for(const c0 of a.children)if(c0.geometry&&c0.geometry.userData.h)for(const h of c0.geometry.userData.h){HL.ekle(ex+h.x,h.y,ez+h.z,h.s,h.c,.5*isik);if(yagan||ST.gece)YS.ekle(ex+h.x,ez+h.z+1.1,.2,1,h.c,.34*isik)};
   if(yagan&&dp&&L_AR[e.k])YS.ekle(ex,ez+1.5,.95,1.7,e.k==='araba'?L_AR.araba[(e.c||0)%5]:L_AR[e.k],.16);
   if(un<3&&g.h<.1&&z<-1.2&&z>-(kule?6+n0*.35:10)&&Math.abs(e.x-g.x)<1.5&&!Lv.serit){const q=uy[un++];q.visible=true;q.position.set(e.x,insanMi(e.k)?2.9:2,z);q.scale.setScalar(.62+.08*Math.sin(t*12)-z*.035)}
   if(insanMi(e.k)){const w=t*8+e.z,q=yak?1:0;a.rotation.y+=((yak?e.d*1.15:.3*e.d)-a.rotation.y)*.12;for(const[i,s]of[[0,1],[1,-1]]){a.b[i].rotation.x=Math.sin(w)*.6*q*s;a.k[i].rotation.x=e.k==='dans'?0:-Math.sin(w)*.6*q*s;a.k[i].rotation.z=(i?1:-1)*(e.k==='dans'?2.3+Math.sin(t*7+e.z)*.35:.22)}a.position.y=Math.abs(Math.sin(w))*(e.k==='dans'?.14:.05)}
   else if(e.k==='kedi'||e.k==='tavuk'){a.rotation.y+=(e.d*1.4-a.rotation.y)*.2;a.position.y=yak?Math.abs(Math.sin(t*12+e.z))*(e.k==='kedi'?.16:.09):0}
   else if(a.sn){a.sn.visible=yak&&Math.sin(t*14)>0;a.sn.position.set(e.d*.9,.85,.1);if(!e.gec)a.rotation.y=e.z-gz<21&&Math.abs(e.x-(e.hx+e.d*2))>.1?-e.d*.16:0}
   else if(e.k==='kaya')a.rotation.y=e.z;else if(e.k==='tabla')a.rotation.y=-.3*Math.sign(e.x||1)}
  /* listeden düşmüş nesne sahnede asılı kalmaz */
  if(!mn)for(const k of[...aktif.keys()])if(k.gor!==t)ver(k);
  let pk=0;for(const b of g.bits){const ol=b.pasta?KBOY.pasta:KBOY[tur];if(!b.p3){/* yük nerede duruyorsa oradan düşer: kule yattığı eğriyle devrilir, üsttekiler daha uzağa savrulur */
    const r=Math.random,y=b.dir,p=new T.Vector3(),q=new T.Quaternion();let u=.5;
    if(b.pasta){const k=kat[pk%4];k.matrix.decompose(p,q,D.scale);p.y+=.2;u=(pk%4+1)/4}
    else if(kule){const mt=tur==='motor',bh=Math.min(mt?.27:.43,(mt?2.35:2.5)/Math.max(b.N,1)),LH=Math.max(b.N,1)*bh;u=(b.i+1)/Math.max(b.N,3);b.sx=(mt?.64:.86)/U.s;b.sy=bh/(mt?.3:.5)/U.s;p.set(g.x+b.l*Math.max(LH,1.2)*.42*u**1.6,(mt?yk0+1.21:g.h*1.75+1.06)+(b.i+.5)*bh,mt?-.82:-.35);D.rotation.set(0,0,-b.l*.42*u);q.setFromEuler(D.rotation)}
    else{const R=.8*Math.sqrt((b.i+.35)/Math.max(b.N,1)),a=b.i*2.4;p.set(Math.cos(a)*R-b.l*.1,.25,Math.sin(a)*R).applyMatrix4(tepsi.matrixWorld);tepsi.matrixWorld.decompose(D.position,q,D.scale);u=.5+Math.cos(a)*-y*.4}
    const dv=Math.abs(b.l)>1;b.p3={p,q,v:new T.Vector3(y*(.7+u*(dv?3.4:2.4)+r()*.5),(dv?.2:1.6)+r()*.7,-.5-r()*.9),w:new T.Vector3((r()-.5)*1.6,(r()-.5)*1.4,-y*(1.2+u*2.4+r()))}}const q=b.p3;E.kati(q,dt,ol);
   const s=clamp((1.6-b.t)*3,0,1);if(b.pasta){if(pk<4){const m=kup[pk++];m.visible=true;m.position.set(0,-ol[1],0).applyQuaternion(q.q).add(q.p);m.quaternion.copy(q.q);m.scale.setScalar(s||.001)}}else{const k=s*(tur==='cay'?1:U.s);D.position.set(0,-ol[1]*(tur==='pasta'?0:1),0).applyQuaternion(q.q).add(q.p);ekle(m4.compose(D.position,q.q,V.set(k*(b.sx||1),k*(b.sy||1),k*(b.sx||1))),b.f)}}
  while(un<3)uy[un++].visible=false;U.a.count=n;U.a.instanceMatrix.needsUpdate=true;if(U.b){U.b.count=n;U.b.instanceMatrix.needsUpdate=true;if(U.b.instanceColor)U.b.instanceColor.needsUpdate=true}PR.count=np;PR.instanceMatrix.needsUpdate=true;hal.count=h;hal.instanceMatrix.needsUpdate=true;
  HL.bit();DP.bit();YI.bit();YS.bit();rn.render(S,cam);
  /* yavaş telefonda önce çözünürlük, sonra süsler, sonra gölge düşer */
  const nw=performance.now(),ms=nw-ilk;ilk=nw;if(o.mode==='play'&&ms<250){yav+=ms;top.n++;top.t+=ms;if(ms>28)top.uzun++;if(++say>=45){const q=yav/say;yav=say=0;if(q>18.5){if(pr>1.3){pr=Math.max(1.25,pr-.35);boy(W,H)}else if(!az)az=true;else if(sun.shadow.autoUpdate){sun.shadow.autoUpdate=false;sun.shadow.intensity=0}else if(pr>1){pr=1;boy(W,H)}}}}else yav=say=0}
 return{ciz,hazirla,var:ad=>hz.has(ad),bilgi:()=>({cizim:rn.info.render.calls,ucgen:rn.info.render.triangles,pr,...top}),goster:v=>cv.hidden=!v}}
