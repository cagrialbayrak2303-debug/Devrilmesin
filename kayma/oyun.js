/* Kayma denemesi: görüntü, ses ve parmak. Kurallar kural.js'te. */
import {RoomEnvironment} from '../lib/RoomEnvironment.js';
import * as M3 from '../js/modeller.js?v=17';
import * as C from '../js/cevre.js?v=17';
import {Kosu,EG,YOLCU,yanak} from './kural.js?v=1';
const {T,PI,clamp,hash,put,yeni,rb,cy,to,K,k1,KON,pisir}=M3,$=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp=(a,b,t)=>a+(b-a)*t;
let kay={rekor:0,para:0,mute:false};try{Object.assign(kay,JSON.parse(localStorage.getItem('dengo-kayma1')||'{}'))}catch(e){}
const yazK=()=>{try{localStorage.setItem('dengo-kayma1',JSON.stringify(kay))}catch(e){}};
/* ---------- sahne ---------- */
const cv=$('cv'),rn=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFSoftShadowMap;rn.toneMapping=T.ACESFilmicToneMapping;rn.toneMappingExposure=.8;
const S=new T.Scene();S.background=M3.gok('#4da9e6','#e9f6f2');S.fog=new T.Fog('#d8eef0',75,205);S.environment=new T.PMREMGenerator(rn).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.38;
const cam=new T.PerspectiveCamera(60,.5,.3,420);S.add(new T.HemisphereLight('#d8eeff','#b9c98a',.95));
const sun=new T.DirectionalLight('#ffe6b8',3.7);sun.position.set(-11,20,5);sun.target.position.set(0,-3,-10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-15,right:15,top:22,bottom:-20,near:1,far:60});sun.shadow.bias=-.0008;sun.shadow.normalBias=.06;S.add(sun,sun.target);
const M=new T.MeshStandardMaterial({vertexColors:true,roughness:.78}),MP=new T.MeshStandardMaterial({vertexColors:true,roughness:.25}),MT=new T.MeshStandardMaterial({color:'#e3eaed',roughness:.2,metalness:.75}),MU=new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false});
const mesh=(g,m=M,p=S,go=true)=>{const o=new T.Mesh(g,m);o.castShadow=go;o.receiveShadow=true;o.frustumCulled=false;p.add(o);return o},inst=(g,m,n,go=true)=>{const o=new T.InstancedMesh(g,m,n);o.castShadow=go;o.receiveShadow=true;o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(o);return o};
const D=new T.Object3D(),koy=(x,y,z,s=1,rx=0,ry=0,rz=0,sy=s)=>{D.position.set(x,y,z);D.rotation.set(rx,ry,rz,'YXZ');D.scale.set(s,sy,s);D.updateMatrix();return D.matrix};
/* uzak manzara: deniz ve tepeler, hep ileride durur */
const uzak=new T.Group();S.add(uzak);{const g=yeni();put(g,new T.PlaneGeometry(900,260),'#4cb4d8',0,-150,-330,-.12);for(let i=0;i<9;i++)put(g,K,['#9fd0c4','#b0dacd','#8fc6b8'][i%3],-150+i*38,-62-hash(i)*9,-250-(i%3)*18,0,0,0,34,26+hash(i+4)*20,12);uzak.add(new T.Mesh(pisir(g),MU));const b=new T.Mesh(M3.bulutG(),MU);b.scale.setScalar(2.6);b.position.y=-18;uzak.add(b)}
/* ---------- yokuş parçaları ---------- */
const XS=[-60,-42,-30,-22,-16,-12,-9,-7.2,-6,-5,-4.4,-3,-1.5,0,1.5,3,4.4,5,6,7.2,9,12,16,22,30,42,60],BOY=45,AR=1.5,NS=BOY/AR,RK=['#74b83c','#67aa33','#97d150','#7fbd40','#5a9c35','#51902f','#e2c078'].map(c=>new T.Color(c));
let parca=new Map(),havuz=[];
function zeminKur(i,k){const m=havuz.pop()||(()=>{const g=new T.BufferGeometry(),n=XS.length*(NS+1),ix=[];for(const a of['position','normal','color'])g.setAttribute(a,new T.BufferAttribute(new Float32Array(n*3),3));for(let r=0;r<NS;r++)for(let c=0;c<XS.length-1;c++){const a=r*XS.length+c,b=a+XS.length;ix.push(a,a+1,b,a+1,b+1,b)}g.setIndex(ix);return mesh(g,M,S,false)})();
 const g=m.geometry,P=g.attributes.position,N=g.attributes.normal,R=g.attributes.color,s0=i*BOY,y0=k.zemin(s0,0);let q=0;
 for(let r=0;r<=NS;r++){const s=s0+r*AR,t0=k.zemin(s,0),dy=(k.zemin(s+.5,0)-k.zemin(s-.5,0)),bant=Math.floor(s/7.5)&1;for(const x of XS){const a=Math.abs(x),y=t0+yanak(x)-y0;P.setXYZ(q,x,y,-r*AR);const e=.05,nx=-(yanak(x+e)-yanak(x-e))/(2*e),l=Math.hypot(nx,1,dy);N.setXYZ(q,nx/l,1/l,dy/l);
   const c=a<=4.4?RK[a>4.3?6:bant?2:3]:a<9?RK[bant?0:1]:RK[bant?4:5];R.setXYZ(q,c.r,c.g,c.b);q++}}
 P.needsUpdate=N.needsUpdate=R.needsUpdate=true;m.userData={s0,y0};m.visible=true;return m}
/* ---------- kenar süsleri ---------- */
const cam1=()=>{const g=yeni();put(g,cy(.16,.24,1.2,7),'#8a5f3a',0,.6);for(let i=0;i<4;i++)put(g,KON(1.7-i*.36,1.7,9),['#3f8f58','#479b60','#52a869','#5fb674'][i],0,1.6+i*.95,0,0,i*.7);return pisir(g)},agac=()=>{const g=yeni();put(g,cy(.17,.26,1.7,7),'#8a5f3a',0,.8);for(const[x,y,z,s]of[[0,2.6,0,1.35],[.85,2.2,.3,.95],[-.8,2.3,-.2,1],[.1,3.5,-.1,.95]])put(g,k1,s>1.2?'#5fae4c':'#74bf58',x,y,z,0,0,0,s,s*.9,s);return pisir(g)},
 ev=()=>{const g=yeni();put(g,rb(4,2.6,3.4,.08),'#fbf1de',0,1.1);put(g,rb(4.1,.5,3.5,.06),'#c9b28c',0,.1);for(const e of[-1,1]){put(g,rb(4.6,.16,2.4,.05),'#d8623c',0,2.95,e*.95,e*.62);put(g,rb(.8,.8,.1,.03),'#2f8fa0',e*1.1,1.5,1.72);put(g,rb(.1,.9,.8,.03),'#2f8fa0',2.02,1.4,e*.8)}put(g,rb(.8,1.5,.1,.03),'#a5683a',0,.95,1.72);put(g,rb(.5,1.1,.5,.04),'#d9b08a',1.2,3.7,-.5);return pisir(g)},cali=()=>{const g=yeni();for(const[x,z,s]of[[0,0,.7],[.6,.2,.5],[-.55,.1,.55]])put(g,k1,'#5fa84a',x,s*.55,z,0,0,0,s,s*.8,s);return pisir(g)},
 direk=()=>{const g=yeni();put(g,cy(.06,.07,1.5,8),'#fff3d6',0,.7);put(g,cy(.066,.07,.25,8),'#d8432f',0,1.05);put(g,k1,'#d8432f',0,1.48,0,0,0,0,.12);return pisir(g)};
const SUS=[inst(cam1(),M,90),inst(agac(),M,90),inst(ev(),M,26),inst(cali(),M,90),inst(direk(),M,90)];
/* ---------- yoldakiler ---------- */
const kutuk=()=>{const g=yeni();put(g,cy(.5,.62,1.05,14),'#9a6a3f',0,.5);put(g,cy(.44,.44,.04,14),'#e8c594',0,1.04);put(g,cy(.27,.27,.05,14),'#cfa56f',0,1.045);put(g,cy(.13,.13,.06,10),'#e8c594',0,1.05);for(const a of[0,2,4])put(g,k1,'#7d5432',Math.cos(a)*.6,.12,Math.sin(a)*.6,0,0,0,.28,.2,.28);return pisir(g)},
 rampaG=()=>{const g=yeni(),n=9;for(let i=0;i<n;i++){const u=(i+.5)/n,y=u*u,e=Math.atan2(2*u*.25*1,1);put(g,rb(3.5,.12,10/n-.04,.03),i%2?'#d9a05e':'#c98f52',0,y*2.6-.03,-u*10,Math.atan2(2*u*2.6,10))}for(const e of[-1,1]){for(let i=0;i<5;i++){const u=(i+1)/5;put(g,rb(.16,u*u*2.6+.3,.16,.03),'#8a5f3a',e*1.6,u*u*1.3-.15,-u*10+.2)}for(let i=0;i<n;i++){const u=(i+.5)/n;put(g,rb(.14,.16,10/n,.03),i%2?'#fff3d6':'#d8432f',e*1.76,u*u*2.6+.08,-u*10,Math.atan2(2*u*2.6,10))}}return pisir(g)},
 okG=()=>{const g=yeni();put(g,rb(2.7,.05,3.6,.02),'#ff8a1c',0,.05,0);for(let i=0;i<3;i++)for(const e of[-1,1])put(g,rb(.95,.04,.34,.01),'#fff0a0',e*.36,.09,1.05-i*1.05,0,e*-.62);return pisir(g)};
const kuzuG=()=>{const g=yeni();for(const[x,y,z,s]of[[0,.72,0,.5],[0,.8,.32,.36],[0,.78,-.32,.4],[.25,.75,0,.36],[-.25,.75,0,.36],[0,1,0,.36]])put(g,k1,'#fffaf0',x,y,z,0,0,0,s);put(g,k1,'#4a3b36',0,.95,.72,0,0,0,.24,.25,.28);put(g,k1,'#fffaf0',0,1.18,.62,0,0,0,.22,.14,.2);for(const e of[-1,1]){put(g,k1,'#4a3b36',e*.27,1,.62,0,0,e*-.5,.14,.06,.09);put(g,k1,'#fff',e*.1,1.02,.95,0,0,0,.05);put(g,k1,'#1d1712',e*.1,1.02,.99,0,0,0,.028);for(const z of[-.25,.28])put(g,cy(.07,.07,.4,7),'#4a3b36',e*.22,.2,z)}return pisir(g)},
 /* keçi: gövde ve boyunlu kafa tek parça */
 keciG=()=>{const g=yeni();put(g,K,'#d9c3a3',0,1.05,0,0,0,0,.48,.5,.85);put(g,K,'#c9ae88',0,1.2,-.45,0,0,0,.4,.4,.42);put(g,cy(.2,.27,.7,12),'#d9c3a3',0,1.45,.72,.75);put(g,K,'#e3d1b5',0,1.72,1.08,.35,0,0,.27,.27,.42);put(g,KON(.12,.42,8),'#8d7552',0,1.33,1.28,PI);put(g,k1,'#3a2a22',0,1.62,1.47,0,0,0,.1,.07,.06);for(const e of[-1,1]){put(g,to(.34,.075,PI*.85,14),'#6d5a48',e*.16,1.95,.72,0,PI/2,0);put(g,k1,'#c9ae88',e*.36,1.72,.95,0,0,e*-.4,.2,.07,.1);put(g,k1,'#fff',e*.2,1.82,1.27,0,0,0,.085);put(g,k1,'#1d1712',e*.22,1.82,1.33,0,0,0,.045);put(g,rb(.2,.05,.06,.02),'#6d5a48',e*.2,1.93,1.3,0,0,e*.35);for(const z of[-.5,.45]){put(g,cy(.09,.08,.7,8),'#c9ae88',e*.27,.42,z);put(g,cy(.095,.1,.14,8),'#4a3b36',e*.27,.08,z)}}put(g,k1,'#fffaf0',0,1.3,-.9,-.5,0,0,.1,.24,.1);return pisir(g)};
const BIN={tavuk:[M3.tavukG(),.78,.62],kedi:[M3.kediG(),.8,.62],kuzu:[kuzuG(),.72,.78]};
const EN={kedi:inst(BIN.kedi[0],M,40),kuzu:inst(BIN.kuzu[0],M,40),kaya:inst(M3.kayaG(),M,40),kutuk:inst(kutuk(),M,40),balya:inst(M3.balyaG(),M,40),tavuk:inst(BIN.tavuk[0],M,40)},PR=inst(M3.paraG(),MP,160,false),RM=inst(rampaG(),M,8),OK=inst(okG(),MP,16,false);
/* keçi: başlangıçta gerilir, bırakınca tepsiye tos vurur */
const KC=mesh(keciG(),M,S);
/* ---------- Dengo tepside ---------- */
const DG=new T.Group(),IC=new T.Group(),TP=new T.Group(),U=new T.Group();S.add(DG);DG.add(IC);IC.add(TP,U);IC.rotation.order='YXZ';
{const a=new T.Mesh(cy(1.02,.88,.1,36),MT);a.position.y=.08;const b=new T.Mesh(to(1.04,.07,PI*2,40),MT);b.rotation.x=PI/2;b.position.y=.15;for(const q of[a,b]){q.castShadow=q.receiveShadow=true;TP.add(q)}for(const e of[-1,1]){const h=new T.Mesh(to(.2,.045,PI,12),MT);h.position.set(e*1.04,.16,0);h.rotation.set(PI/2,0,e*-PI/2);h.castShadow=true;TP.add(h)}}
const DQ=M3.insan({ust:'#fdf6e8',yelek:'#2f9aa8',pan:'#3c68a8',sac:'#33201a',kasket:1,biyik:1,bas:.05});U.rotation.y=PI;mesh(DQ.g,M,U);const BC=[-1,1].map(e=>{const m=mesh(DQ.b,M,U);m.position.set(e*.19,.64,.05);return m}),KL=[-1,1].map(e=>{const m=mesh(DQ.k,M,U);m.position.set(e*.36,1.24,0);return m});
/* parçacıklar: ot, saman, tüy */
const PC=inst(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.9}),140,false),pc=[];const sac=(n,x,s,y,r,g)=>{for(let i=0;i<n&&pc.length<140;i++)pc.push({x:x+(Math.random()-.5)*g.g,s:s+(Math.random()-.5),y:y+Math.random()*.3,vx:(Math.random()-.5)*g.v+(g.yx||0),vy:Math.random()*g.v*.8+(g.u||1),vs:(g.vs||0)*(.6+Math.random()*.6),t:0,o:g.o||.7,b:g.b*(.5+Math.random()),r:new T.Color(r[i%r.length])})};
const ST=inst(new T.BoxGeometry(.035,.035,3.2),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.55,fog:false}),26,false);
const KU={};for(const a in BIN)KU[a]=inst(BIN[a][0],M,14);const kul=new T.Matrix4(),vp=new T.Vector3(),vs=new T.Vector3(),qt=new T.Quaternion(),eu=new T.Euler(),sv=[];let kt='',kl=0,kv=0,bin=0,tosT=0;
/* ---------- oyun durumu ---------- */
let k=null,mod='yuk',W=0,H=0,cek=0,by=null,px=null,kz=0,ko=0,aci=60,egim=0,yat=0,cx=0,donG=0,sonT=0,borc=0,ort=.0167,bitS=0,g0=0,gecti=0,say=0,yav=0,pr=Math.min(devicePixelRatio||1,2),yan=1;
const boy=()=>{const r=cv.getBoundingClientRect();W=r.width;H=r.height;rn.setPixelRatio(pr);rn.setSize(W,H,false);cam.aspect=W/H};new ResizeObserver(boy).observe(cv);boy();
function basla(){k=new Kosu(1+Math.floor(Math.random()*1e9));for(const m of parca.values()){m.visible=false;havuz.push(m)}parca.clear();pc.length=sv.length=0;kl=kv=bin=0;mod='hazir';cek=0;by=px=null;gecti=0;bitS=0;donG=0;yat=0;cx=0;egim=0;kz=k.zemin(0,0);ko=0;$('son').hidden=true;$('bas').hidden=$('el').hidden=$('guc').hidden=false;$('ust').hidden=true;$('yazi').textContent='';$('basy').textContent='Keçiyi geri çek, bırak';TP.position.set(0,0,0);TP.rotation.set(0,0,0);U.position.set(0,-.47,0);U.rotation.set(0,PI,0)}
const soyle=(a,b)=>{const d=document.createElement('div');d.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;d.appendChild(s)}$('yazi').replaceChildren(d)},cal=(...a)=>self.Ses&&Ses.cal(...a),titre=d=>{if(navigator.vibrate)try{navigator.vibrate(d)}catch(e){}};
/* rüzgâr: hızla açılan uğultu */
let rz=null;const ruzgar=v=>{if(!rz)return;const t=rz.c.currentTime;rz.g.gain.setTargetAtTime(kay.mute?0:v*.16,t,.12);rz.f.frequency.setTargetAtTime(350+v*1500,t,.12)};
const uyan=()=>{self.Ses&&Ses.uyan();if(!rz)try{const c=new(self.AudioContext||self.webkitAudioContext)(),b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);let q=0;for(let i=0;i<d.length;i++)d[i]=q=q*.4+(Math.random()*2-1)*.6;const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=b;n.loop=true;f.type='bandpass';f.Q.value=.6;g.gain.value=0;n.connect(f).connect(g).connect(c.destination);n.start();rz={c,f,g}}catch(e){}if(rz&&rz.c.state!=='running')rz.c.resume()};
let seri=0,sonP=0;
function olay(o,t){
 if(o.t==='para'){seri=t-sonP<.5?Math.min(14,seri+1):0;sonP=t;cal('altin',{ses:.35,hiz:1+seri*.045})}
 else if(o.t==='firla'){cal('carp',{ses:.8});cal('uc',{sonra:.05});titre(60);sac(14,0,-.8,k.y+.3,['#a6d868','#d9c48a'],{g:1.6,v:7,b:.17,vs:12});soyle(o.cek>.9?'Tooos!':'Yallah!')}
 else if(o.t==='kon'){if(o.sure>.3){sac(o.sure>.7?16:7,k.x,k.s,k.y,['#a6d868','#74bf58','#d9c48a'],{g:1.8,v:5,b:.16,vs:k.v*.45});cal('in',{ses:clamp(o.sure*.5,.2,.8)});ko-=clamp(o.sure*.5,0,.8)}
  if(o.kotu){soyle('Yamuk indin!');cal('cukur')}else if(o.tur){soyle(o.tur*360+'°','+'+o.odul+' para, +hız');cal('zafer',{ses:.8});titre(30)}else if(o.sure>1.5)soyle('Uzun uçuş!',Math.round(o.yol)+' metre')}
 else if(o.t==='hizlan'){soyle('Turbo!');cal('uc',{hiz:1.3});titre(30)}
 else if(o.t==='kilpayi'){soyle('Kıl payı!','+2 para');cal('yildiz',{ses:.6})}
 else if(o.t==='yumusak'){if(o.k==='balya'){sac(34,k.x,k.s+1,k.y+.5,['#e5b64e','#f3d27a','#b98a34'],{g:1.6,v:9,b:.2,vs:k.v*.8,o:1});cal('koli',{ses:.7})}titre(30)}
 else if(o.t==='bindi'){bin=1;kv+=(Math.random()-.5)*2.5;cal(o.k==='kuzu'?'kedi':o.k,{ses:.5,hiz:o.k==='kuzu'?.72:1.05+o.n*.03});cal('kasa',{ses:.5,hiz:1+o.n*.06});$('ycn').textContent=o.n;titre(15);if(o.n===5)soyle('Kalabalıklaştık!');if(o.n===8)soyle('Bütün köy burada!');if(o.n===12)soyle('Yer kalmadı!')}
 else if(o.t==='savrul'){for(const a of o.giden)sv.push({k:a,x:k.x+(Math.random()-.5),s:k.s,y:k.y+2+Math.random()*2,vx:(Math.random()-.5)*13,vy:6+Math.random()*6,vs:k.v*(.7+Math.random()*.6),t:0});cal('carp',{kis:1});cal('tavuk',{sonra:.1});sac(16,k.x,k.s+1,k.y+.5,['#a39a97','#8d8583','#fff'],{g:1.2,v:8,b:.17,vs:k.v*.6});soyle('Eyvah!',o.giden.length>1?'Yolcular düştü':'Yolcun düştü');$('ycn').textContent=k.yolcu.length;titre([60,30,60])}
 else if(o.t==='carp'){cal('carp',{kis:1});cal('kayip',{sonra:.5});titre([90,40,120]);bitS=t;const m=Math.floor(k.puan),rek=m>kay.rekor,e=kay.rekor;kay.para+=k.toplam;if(rek)kay.rekor=m;yazK();const kim=k;setTimeout(()=>{if(k!==kim)return;mod='son';$('sb').textContent=rek?'Yeni rekor!':o.k==='kaya'?'Kayaya tosladın!':'Kütüğe tosladın!';$('sm').textContent=m.toLocaleString('tr-TR');$('sp').textContent=(rek?e?'Eski rekorun '+e.toLocaleString('tr-TR')+' idi. ':'İlk rekorun bu. ':'Rekora '+(e-m+1).toLocaleString('tr-TR')+' puan kaldı. ')+Math.floor(k.s)+' metre indin, en çok '+k.enCok+' yolcu taşıdın.';$('son').classList.toggle('rekor',rek);$('son').hidden=false;$('ust').hidden=true;if(k.toplam)cal('paralar',{ses:.7})},1150)}
}
function kare(t){requestAnimationFrame(kare);if(document.hidden||!k){sonT=t;return}
 borc+=Math.min(.1,(t-sonT)/1000||.016);sonT=t;ort+=(borc-ort)*.12;const dt=borc>.07?borc:Math.min(borc+.004,ort+(borc-ort)*.3);borc-=dt;const z=t/1000;
 const n=Math.max(1,Math.ceil(dt/.0085));for(let i=0;i<n;i++)k.adim(dt/n);for(const o of k.olay.splice(0))olay(o,z);
 ciz(dt,z);
 if(mod==='kos'){const m=Math.floor(k.puan);if(m!==g0){g0=m;$('yol').firstChild.data=m.toLocaleString('tr-TR');$('prn').textContent=k.toplam;const q='×'+k.kat.toLocaleString('tr-TR');if(q!==kt)$('kat').textContent=kt=q}if(!gecti&&kay.rekor>200&&k.puan>kay.rekor&&!k.bitti){gecti=1;soyle('Rekor senin!');cal('zafer')}}
 /* yavaş telefonda netlik düşer */
 if(mod==='kos'&&dt<.09){yav+=dt;if(++say>=60){const q=yav/say;yav=say=0;if(q>.0185&&pr>1.1){pr=Math.max(1,pr-.3);boy()}}}}
function ciz(dt,t){
 const s=k.s,x=k.x,y=k.y,yer=k.zemin(s,x),Y=(S1,X)=>k.zemin(S1,X)-y,hizK=clamp((k.v-18)/30,0,1);
 /* zemin parçaları */
 const i0=Math.floor((s-18)/BOY),i1=Math.floor((s+205)/BOY);for(const[i,m]of parca)if(i<i0||i>i1){m.visible=false;havuz.push(m);parca.delete(i)}for(let i=i0;i<=i1;i++){if(!parca.has(i))parca.set(i,zeminKur(i,k));const m=parca.get(i);m.position.set(0,m.userData.y0-y,-(m.userData.s0-s))}
 /* kenarlar */
 for(const q of SUS)q.count=0;const sus=(q,...a)=>{const m=SUS[q];if(m.count<m.instanceMatrix.count)m.setMatrixAt(m.count++,koy(...a))};
 for(let i=Math.floor((s-14)/6);i<(s+190)/6;i++)for(const e of[-1,1]){const h=hash(i*2.3+e),h2=hash(i*5.7+e*3),S0=i*6+h*3;if(i%2===0)sus(4,e*5.1,Y(i*6,5.1)-.1,-(i*6-s));const X=e*(8.5+h2*7),q=h<.13?2:h<.5?0:h<.86?1:3;if(q===2)sus(2,e*(12+h2*4),Y(S0,12+h2*4)+.3,-(S0-s),1.15,0,e>0?-PI/2:PI/2);else sus(q,X,Y(S0,X)-.15,-(S0-s),q===3?1.2:.95+h2*.6,0,h*6);if(h2>.35)sus(h>.5?0:1,e*(18+h*14),Y(S0,18+h*14)-.2,-(S0+2-s),1.3+h2*.7,0,h2*6)}
 for(const q of SUS)q.instanceMatrix.needsUpdate=true;
 /* yoldakiler */
 for(const a in EN)EN[a].count=0;for(const e of k.engel){if(e.s>s+190||e.vur&&e.k==='balya'||e.s<s-10)continue;const m=EN[e.k];if(m.count>=40)continue;let X=e.x,yy=Y(e.s,e.x),canli=YOLCU.includes(e.k),r=canli?Math.sin(t*2+e.s)*.35:e.k==='kaya'?e.s:0,z=0;if(canli){if(e.vur)continue;if(!calm)yy+=Math.abs(Math.sin(t*7+e.s))*.32}else if(e.vur&&e.k!=='kaya'&&e.k!=='kutuk')continue;m.setMatrixAt(m.count++,koy(X,yy-.05,-(e.s-s),e.k==='kaya'?1.35:canli?1.25:1.12,0,r,z))}for(const a in EN)EN[a].instanceMatrix.needsUpdate=true;
 PR.count=0;for(const p of k.para){if(p.s>s+150)break;if(p.s<s-8||PR.count>=160)continue;let yy=p.y-y,b=1.35;if(p.al){p.t0??=t;const q=(t-p.t0)/.2;if(q>1)continue;yy+=q*1.6;b*=1-q*.8}PR.setMatrixAt(PR.count++,koy(p.x,yy,-(p.s-s),b,PI/2,0,0).multiply(rot.makeRotationZ(t*3+p.s*.12)))}PR.instanceMatrix.needsUpdate=true;
 RM.count=0;for(const r of k.rampa)if(r.s<s+190&&RM.count<8){const eg=Math.atan2(k.zemin(r.s+r.L,r.x)-k.zemin(r.s,r.x),r.L);RM.setMatrixAt(RM.count++,koy(r.x,Y(r.s,r.x),-(r.s-s),1,eg,0,0,r.H/2.6))}RM.instanceMatrix.needsUpdate=true;
 OK.count=0;for(const h of k.hizli)if(h.s<s+190&&OK.count<16)OK.setMatrixAt(OK.count++,koy(h.x,Y(h.s,h.x)+.02,-(h.s-s),1,Math.atan2(k.zemin(h.s+1,h.x)-k.zemin(h.s-1,h.x),2)));OK.instanceMatrix.needsUpdate=true;
 /* Dengo */
 const gk=mod==='hazir'?cek*2.2:0,ge=Math.atan2(k.yer(s+.6,x)-k.yer(s-.6,x),1.2),he=k.hava?clamp(Math.atan2(k.vy,k.v)*.75,-.6,.5):Math.abs(ge)<.9?ge:-.29;egim+=(he-egim)*Math.min(1,dt*(k.hava?5:16));yat+=(clamp(-k.vx*.032,-.5,.5)-yat)*Math.min(1,dt*11);if(k.hava)donG=k.don;else{donG=Math.atan2(Math.sin(donG),Math.cos(donG));donG*=Math.exp(-dt*9)}
 DG.position.set(x,mod==='hazir'?Y(-gk,0):0,gk);IC.position.y+=((!k.hava&&k.rampaY(s,x)>0?.2:.05)-IC.position.y)*Math.min(1,dt*14);IC.rotation.set(egim,-donG-k.vx*.018,yat);
 const uc=k.hava&&k.havaS>.12,kr=calm?0:Math.sin(t*(uc?17:9));U.position.y+=(-.47+(uc?.1:0)-U.position.y)*Math.min(1,dt*10);
 for(const[i,e]of[[0,-1],[1,1]]){BC[i].rotation.set(-1.42+(uc?.25*kr*e:0),0,e*(uc?.32:.12));const hd=uc?e*(2.35+.25*kr):e*.62,cur=KL[i].rotation;cur.z+=(hd-cur.z)*Math.min(1,dt*13);cur.x+=((uc?-.2:-.35)-cur.x)*Math.min(1,dt*13)}
 if(k.bitti){const q=t-bitS;IC.rotation.set(0,0,0);TP.position.set(q*3,Math.max(.1,q*7-q*q*8),-q*1.5);TP.rotation.set(q*9,0,q*7);U.position.y=.35+Math.max(0,.9*Math.sin(Math.min(1,q*1.6)*PI));U.rotation.set(-k.takla,PI,0);U.position.y+=.0}
 /* keçi */
 KC.visible=s<34;if(KC.visible){const h=mod==='hazir',kz0=h?3.1+cek*2.7:2.1,q=h?0:t-tosT,esel=h&&cek>.05&&!calm?Math.abs(Math.sin(t*(9+cek*12)))*.12:0;const z=kz0,s1=h?-z:-z+Math.min(q*5,1.2);KC.scale.setScalar(.92);KC.position.set(0,Y(s1,0)+esel,s-s1);KC.rotation.set(-.29+(h?cek*.34:Math.max(-.2,.5-q*1.6)),PI,h?Math.sin(t*9)*.03*cek:0,'YXZ')}
 /* yolcu kulesi: başının üstünde birikir, dönüşte yaylanır */
 for(const a in KU)KU[a].count=0;kv+=((-k.vx*.05-kl)*46-kv*5.5)*dt;kl+=kv*dt;kl=clamp(kl,-.75,.75);if(!k.bitti){let yy=1.62;IC.updateMatrixWorld(true);DG.updateMatrixWorld(true);k.yolcu.forEach((a,i)=>{const[,b,h]=BIN[a],q=(i+1)/6,sz=k.yolcu.length>6?6/k.yolcu.length:1,yeniB=i===k.yolcu.length-1?1+bin*.35:1,zp=calm?0:Math.sin(t*11+i*1.7)*.02;kul.compose(vp.set(kl*q*1.5*(1+i*.12),yy,.05),qt.setFromEuler(eu.set(0,PI+Math.sin(i*2.1)*.35,-kl*q*.75)),vs.setScalar(b*yeniB*(.6+.4*sz)));KU[a].setMatrixAt(KU[a].count++,kul.premultiply(IC.matrixWorld));yy+=h*b*1.18*sz+zp})}bin=Math.max(0,bin-dt*4);for(const a in KU)KU[a].instanceMatrix.needsUpdate=true;
 /* savrulan yolcular */
 for(let i=sv.length-1;i>=0;i--){const p=sv[i];p.t+=dt;if(p.t>1.5){sv.splice(i,1);continue}p.vy-=20*dt;p.x+=p.vx*dt;p.s+=p.vs*dt;p.y+=p.vy*dt;const z=k.zemin(p.s,p.x);if(p.y<z){p.y=z;p.vy=Math.abs(p.vy)*.45}KU[p.k].count<14&&KU[p.k].setMatrixAt(KU[p.k].count++,koy(p.x,p.y-y,-(p.s-s),.85,p.t*7,p.t*3,p.t*5))}
 /* parçacık */
 if(!k.hava&&!k.bitti&&k.v>10&&!calm&&Math.random()<dt*(16+Math.abs(k.vx)*6))sac(1,x+(Math.random()-.5)*1.4,s-.8,y+.05,['#a6d868','#74bf58','#d9c48a'],{g:.3,v:2.5,b:.11,vs:k.v*.5,yx:-k.vx*.25,o:.5});
 PC.count=0;for(let i=pc.length-1;i>=0;i--){const p=pc[i];p.t+=dt;if(p.t>p.o){pc.splice(i,1);continue}p.vy-=16*dt;p.x+=p.vx*dt;p.s+=p.vs*dt;p.y=Math.max(k.zemin(p.s,p.x)+.05,p.y+p.vy*dt);PC.setMatrixAt(PC.count,koy(p.x,p.y-y,-(p.s-s),p.b*(1-p.t/p.o*.7),p.t*9,p.t*7));PC.setColorAt(PC.count++,p.r)}PC.instanceMatrix.needsUpdate=true;if(PC.instanceColor)PC.instanceColor.needsUpdate=true;
 ST.count=0;if(!calm&&mod==='kos'&&!k.bitti&&hizK>.25)for(let i=0;i<26*hizK;i++){const a=hash(i)*PI*2,r=3.4+hash(i+50)*4,z=((hash(i+9)*60+s*1.6)%60)-52;ST.setMatrixAt(ST.count++,koy(cx+Math.cos(a)*r,2.2+Math.sin(a)*r*.8+z*EG,z,1,-EG))}ST.instanceMatrix.needsUpdate=true;
 /* kamera: sarsılmaz, tepeleri yumuşatarak izler; havada biraz geride kalır, hızda açı genişler */
 const dz=k.zemin(s,0)+EG*s;kz+=(dz-kz)*Math.min(1,dt*3.6);ko+=((y-yer)-ko)*Math.min(1,dt*5.5);cx+=(x*.62-cx)*Math.min(1,dt*7);const taban=kz-EG*s-y;
 aci+=((W>H?48:58)+hizK*13+(k.ek>6?4:0)-aci)*Math.min(1,dt*2.2);cam.fov=aci;yan+=((mod==='hazir'?1:0)-yan)*Math.min(1,dt*(mod==='hazir'?9:3.4));const ya=yan*yan*(3-2*yan);cam.position.set(cx+ya*7.6,taban+5.7+ko*.72-ya*1.2,7.9+gk*.3+ya*1.1);cam.lookAt(lerp(cx*.86+x*.1,-.4,ya),lerp(taban-EG*13+3.5+ko*.5,taban+1.5,ya),lerp(-13,1.4,ya));cam.updateProjectionMatrix();uzak.position.set(cx*.9,taban,0);
 ruzgar(mod==='kos'&&!k.bitti?.15+hizK*.6+(k.hava?.25:0):0);
 rn.render(S,cam)}
const rot=new T.Matrix4();
/* ---------- parmak ---------- */
cv.addEventListener('pointerdown',e=>{uyan();try{cv.setPointerCapture(e.pointerId)}catch(_){}px=e.clientX;by=e.clientY});
cv.addEventListener('pointermove',e=>{if(px===null)return;if(mod==='hazir'){cek=clamp((e.clientY-by)/(H*.2),0,1);$('guc').firstChild.style.transform='scaleX('+cek+')';$('guc').classList.toggle('tam',cek>.9);$('el').hidden=cek>.05;$('basy').textContent=cek>.9?'Bırak!':cek>.05?'Kızdırıyorsun…':'Keçiyi geri çek, bırak'}else if(mod==='kos')k.surukle((e.clientX-px)/Math.min(W,520));px=e.clientX});
const firlat=()=>{if(mod!=='hazir')return;mod='kos';tosT=performance.now()/1000;k.firlat(Math.max(.25,cek));$('bas').hidden=$('el').hidden=$('guc').hidden=true;$('guc').firstChild.style.transform='scaleX(0)';$('guc').classList.remove('tam');$('ust').hidden=false;$('rek').textContent=kay.rekor?'Rekor '+kay.rekor.toLocaleString('tr-TR'):'';$('yol').firstChild.data='0';$('ycn').textContent='0';$('prn').textContent='0'};
cv.addEventListener('pointerup',()=>{px=null;firlat()});cv.addEventListener('pointercancel',()=>{px=null;if(mod==='hazir')cek=0});
const tus={};addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){if(mod==='hazir'){uyan();cek=1;firlat()}else if(mod==='son'){e.preventDefault();basla()}}tus[e.key]=1});addEventListener('keyup',e=>tus[e.key]=0);setInterval(()=>{const d=(tus.ArrowRight||0)-(tus.ArrowLeft||0);if(d&&k&&mod==='kos')k.surukle(d*.018)},16);
$('tekrar').onclick=()=>{uyan();cal('tik',{ses:.4});basla()};
const mt=()=>{$('ses').classList.toggle('off',kay.mute);self.Ses&&Ses.ayar(kay.mute,!kay.mute)};$('ses').onclick=()=>{kay.mute=!kay.mute;uyan();yazK();mt()};mt();self.Ses&&Ses.muzik('sehir');
/* yakınlaştırma yok */
{const dur=e=>{if(e.cancelable)e.preventDefault()},a={passive:false,capture:true};let son=0;for(const q of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(q,dur,a);document.addEventListener('touchstart',e=>{if(e.target===cv||e.touches.length>1)dur(e)},a);document.addEventListener('touchmove',dur,a);document.addEventListener('touchend',e=>{const b=e.target.closest&&e.target.closest('button,a');if(e.timeStamp-son<400){dur(e);if(b)b.click()}son=e.timeStamp},a)}
document.addEventListener('visibilitychange',()=>{if(rz)document.hidden?rz.c.suspend():rz.c.resume()});
/* başlarken her şey bir kez çizilir, koşarken yükleme takılması olmaz */
basla();for(const q of[...Object.values(EN),...Object.values(KU),RM,OK,ST,PC]){q.count=1;q.setMatrixAt(0,koy(0,-900,0));if(q===PC)q.setColorAt(0,new T.Color('#fff'))}rn.render(S,cam);$('yuk').hidden=true;requestAnimationFrame(kare);
self.kayma={get k(){return k},get mod(){return mod},kay,basla,firlat:c=>{cek=c;firlat()},bilgi:()=>({cizim:rn.info.render.calls,ucgen:rn.info.render.triangles,pr})};
