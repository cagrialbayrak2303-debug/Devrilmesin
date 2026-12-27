/* Çarşı'nın 3D sahnesi (three.js). Kuralları bilmez: oyun.js'in g durumunu okur ve çizer.
   Dengo hep z=0'da durur, dünya ona doğru akar. Cihaz açamazsa oyun 2D çizime döner. */
import * as T from 'three';
import {RoundedBoxGeometry as RB} from '../lib/RoundedBoxGeometry.js';
import {RoomEnvironment} from '../lib/RoomEnvironment.js';
import {mergeGeometries} from '../lib/BufferGeometryUtils.js';
const PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hash=i=>{const x=Math.sin(i*127.1+11.7)*43758.5;return x-Math.floor(x)};
let sd=5;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(R()*a.length)];
/* --- modelleme: parçalar gruba konur, pisir() hepsini tek geometriye birleştirir --- */
const kul=g=>new T.Mesh(g),yeni=(x=0,y=0,z=0,ry=0,p)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;p&&p.add(g);return g};
const put=(p,geo,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{const m=kul(geo);m.userData.c=new T.Color(col);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.scale.set(sx,sy,sz);p.add(m);return m};
function pisir(grup){grup.updateMatrixWorld(true);const l=[];grup.traverse(m=>{if(!m.isMesh)return;let q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrixWorld);for(const k of Object.keys(q.attributes))if(k!=='position'&&k!=='normal')q.deleteAttribute(k);q.clearGroups();const n=q.attributes.position.count,a=new Float32Array(n*3),c=m.userData.c;for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}q.setAttribute('color',new T.BufferAttribute(a,3));l.push(q)});const o=mergeGeometries(l);l.forEach(q=>q.dispose());return o}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),rb=(w,h,d,r=.06)=>new RB(w,h,d,1,Math.min(r,w/2.01,h/2.01,d/2.01)),kure=(a=18,b=13)=>new T.SphereGeometry(1,a,b),K=kure(),k1=kure(12,9),k2=kure(8,6),cy=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n),cap=(r,l)=>new T.CapsuleGeometry(r,l,5,14),to=(r,t,a=PI*2,n=22)=>new T.TorusGeometry(r,t,7,n,a);
const FR=['#e8392c','#ff9423','#7a3fa5','#ffd02e','#69b23c'],RK=['#e2493b','#2c8fa3','#f0a92b','#58a344','#8a55b5'];
const BOY=4.2;
function dukkan(i){sd=31+i*97;const g=yeni(),w=3.95,col=RK[i],wall=['#f6d9ad','#fbe8c8','#f2b99a','#f3c3a0','#e9cfa6'][i],h=4.3+(i%3)*.5;
 put(g,rb(w,h,2.6,.12),wall,0,h/2,-.7);put(g,rb(w+.22,.26,2.85,.1),'#c4623c',0,h+.05,-.7);
 put(g,box(w-.5,1.85,.12),'#5a3520',0,1.15,.6);put(g,box(w-.75,1.4,.05),'#ffc873',0,1.35,.67);
 for(let a=0;a<7;a++)put(g,k2,pick(['#d9763a','#2f8f9f','#f2c14a','#c9483a','#7fae4e']),-1.2+a*.4,1.45,.8,0,0,0,.14);
 for(const e of[-1,1])put(g,box(.24,2.5,.3),'#9a5f36',e*(w/2-.16),1.25,.72);
 const n=8,q=(w-.05)/n;for(let k=0;k<n;k++){const c=k%2?'#fff6e4':col,x=-(w-.05)/2+q*(k+.5);put(g,box(q*1.01,.07,1.35),c,x,2.62,1.32,.42);put(g,cy(q/2,q/2,.07,12),c,x,2.31,1.95,PI/2)}
 put(g,rb(w-.5,.62,.75,.06),'#a5683a',0,.31,1.12);
 for(let k=0;k<4;k++){const u=yeni(-1.23+k*.82,.78,1.2,0,g);u.rotation.x=.38;put(u,rb(.74,.26,.6,.04),'#b9783f');put(u,box(.66,.06,.52),'#7d4a24',0,.12);for(let a=0;a<4;a++)for(let b=0;b<3;b++)put(u,k2,FR[(i+k)%5],-.24+a*.16,.19+R()*.03,-.17+b*.17,0,0,0,.097)}
 for(const e of[-1,1]){put(g,rb(.82,.98,.08,.04),'#fff3dc',e*.95,3.5,.62);put(g,box(.62,.78,.06),'#6fb4c8',e*.95,3.5,.66);for(const f of[-1,1])put(g,box(.3,.96,.07),col,e*.95+f*.56,3.5,.66);put(g,box(.86,.18,.26),'#a5683a',e*.95,2.94,.76);for(let k=0;k<5;k++)put(g,k2,k%2?'#ff7f9a':'#5fae4b',e*.95-.3+k*.15,3.07,.8,0,0,0,.09)}
 if(i%2){put(g,k1,'#ff9a3c',1.2,2.1,1.95,0,0,0,.17,.21,.17);put(g,cy(.07,.1,.08),'#c98a2e',1.2,2.31,1.95)}
 for(let k=0;k<3;k++)put(g,rb(1.36,.2,.42,.06),k%2?'#efe0c4':'#e6d3b2',-1.4+k*1.4,.08,1.88);
 if(i%2===0){const x=1.45,z=2.3;put(g,cy(.28,.2,.44),'#cf6d40',x,.22,z);put(g,to(.28,.05),'#e0814f',x,.44,z,PI/2);for(let k=0;k<11;k++)put(g,k2,k%4?'#4f9c47':pick(['#ff6f91','#ffd23f','#fff']),x+(R()-.5)*.5,.6+R()*.4,z+(R()-.5)*.5,0,0,0,k%4?.17:.09)}
 return pisir(g)}
function ip(){const g=yeni();for(let k=0;k<15;k++){const x=-3.8+k*.543,y=5.7-.75*(1-(x/3.8)**2);put(g,new T.ConeGeometry(.21,.5,3),['#ef4a3a','#ffc42e','#25a5b5','#fff4df','#5fae4b'][k%5],x,y-.25,0,PI,0,0,1,1,.12);if(k){const a=5.7-.75*(1-((x-.543)/3.8)**2);put(g,cy(.016,.016,.57,4),'#7a5638',x-.27,(y+a)/2,0,0,0,PI/2+Math.atan2(y-a,.543))}}
 for(let k=0;k<13;k++){const x=-3.6+k*.6,f=u=>4.75-.62*(1-(u/3.6)**2);put(g,k1,'#fff3c4',x,f(x)-.06,-5,0,0,0,.09);if(k)put(g,cy(.014,.014,.62,4),'#5a3b28',x-.3,(f(x)+f(x-.6))/2,-5,0,0,PI/2+Math.atan2(f(x)-f(x-.6),.6))}return pisir(g)}
function kapi(){const g=yeni(),f=new T.Shape();f.moveTo(-7,0);f.lineTo(-7,9);f.lineTo(7,9);f.lineTo(7,0);f.lineTo(3.6,0);f.lineTo(3.6,3);f.absarc(0,3,3.6,0,PI,false);f.lineTo(-3.6,0);
 put(g,new T.ExtrudeGeometry(f,{depth:1.6,bevelSize:.1,bevelThickness:.1,curveSegments:20}),'#f0cf9c');put(g,to(3.8,.22,PI),'#d8623c',0,3,1.7);
 for(const e of[-1,1]){put(g,cy(.8,.85,10,18),'#f7deb4',e*6.2,5,1);put(g,K,'#2f9dae',e*6.2,10,1,0,0,0,1,1.25,1);put(g,cy(.03,.09,.8,8),'#f0bf4c',e*6.2,11.6,1)}put(g,rb(13.6,.5,2,.1),'#d8623c',0,9.1,.8);return pisir(g)}
function tepeler(){const g=yeni();for(let i=0;i<7;i++)put(g,K,['#b5cf93','#a3c488'][i%2],-42+i*14,-3,-66-(i%2)*6,0,0,0,14,10+hash(i)*5,6);for(const[x,y,z,s]of[[-13,21,-66,2.6],[13,24,-70,3],[2,29,-72,2.2]])for(const[a,b,r]of[[-1.1,-.1,.75],[0,.2,1.05],[1.15,-.05,.8]])put(g,k1,'#ffffff',x+a*s,y+b*s,z,0,0,0,r*s,r*s*.75,r*s);return pisir(g)}
const SK='#eeb083';
/* insan: gövde ve kafa tek parça; bacak ve kollar eklemden döner */
function insan(o){const u=yeni();put(u,cap(.34,.3),o.ust,0,1);
 if(o.yelek){put(u,cap(.362,.27),o.yelek,0,.985);put(u,to(.355,.035),'#1f6171',0,.78,0,PI/2)}
 if(o.onluk){put(u,cap(.352,.2),'#fff4e2',0,.86,.02,0,0,0,.95,1,1);put(u,to(.35,.025),'#e2493b',0,.98,0,PI/2)}
 const h=yeni(0,1.72,0,o.bas||0,u);put(h,K,SK,0,0,0,0,0,0,.42,.4,.4);for(const e of[-1,1])put(h,k2,'#e29f72',e*.41,-.03,0,0,0,0,.09,.12,.08);put(h,k2,'#dd9566',0,-.05,.42,0,0,0,.1,.085,.09);
 for(const e of[-1,1]){put(h,k1,'#2a1712',e*.155,.06,.365,0,0,0,.05,.065,.04);put(h,k2,'#fff',e*.155+.015,.085,.4,0,0,0,.015);put(h,k2,o.sac,e*.155,.18,.36,0,0,e*-.15,.085,.025,.03);if(o.biyik)put(h,k1,o.sac,e*.135,-.16,.365,0,e*.35,e*-.32,.19,.065,.075)}
 if(o.kasket){put(h,K,o.sac,0,-.02,-.045,0,0,0,.425,.36,.4);put(h,cy(.43,.445,.13,22),'#5b4a3d',0,.2);put(h,K,'#7b6652',0,.29,0,.07,0,0,.52,.19,.52);put(h,k1,'#5b4a3d',0,.19,.36,.12,0,0,.33,.045,.24);put(h,k2,'#5b4a3d',0,.47,0,0,0,0,.05,.035,.05)}
 else{put(h,K,o.sac,0,.1,-.06,0,0,0,.44,.38,.4);if(o.topuz)put(h,k1,o.sac,0,.2,-.4,0,0,0,.2)}
 const bacak=()=>{const l=yeni();put(l,cap(.135,.4),o.pan,0,-.26);put(l,k1,'#4a2b1a',0,-.55,.07,0,0,0,.15,.11,.22);return pisir(l)},kol=()=>{const a=yeni();put(a,cap(.11,.27),o.ust,0,-.19);const b=yeni(0,-.37,0,0,a);b.rotation.x=o.tepsi?0:-.5;put(b,cap(.1,.2),o.kisa?SK:o.ust,0,-.12);put(b,k1,SK,0,-.31,0,0,0,0,.125);return pisir(a)};
 return{g:pisir(u),b:bacak(),k:kol(),tepsi:o.tepsi}}
function kediG(){const g=yeni(),o='#f2923a',k='#d9731f';put(g,cap(.17,.32),o,0,.36,0,PI/2);put(g,k1,'#fff1dc',0,.29,.05,0,0,0,.13,.12,.25);const h=yeni(0,.58,.34,0,g);put(h,k1,o,0,0,0,0,0,0,.235,.205,.2);for(const e of[-1,1]){put(h,new T.ConeGeometry(.085,.17,8),o,e*.13,.2,0,0,0,e*-.2);put(h,k2,'#26140e',e*.09,.03,.18,0,0,0,.032,.042,.025);put(h,k2,'#fff1dc',e*.045,-.06,.19,0,0,0,.055,.045,.04)}put(h,k2,'#ef7d86',0,-.025,.225,0,0,0,.024);for(const[a,b,q]of[[-.1,.2,.4],[.1,.2,-.35],[-.1,-.2,-.4],[.1,-.2,.4]])put(g,cap(.055,.16),o,a,.14,b,q);for(let i=0;i<3;i++)put(g,to(.168,.022,PI,10),k,0,.37,-.16+i*.13);const t=[];for(let i=0;i<7;i++)t.push(new T.Vector3(Math.sin(i*.5)*.07,.42+i*.1,-.32-Math.sin(i*.45)*.2));put(g,new T.TubeGeometry(new T.CatmullRomCurve3(t),12,.045,7),o);g.scale.setScalar(1.25);return pisir(g)}
function arabaG(v){const g=yeni(),c=['#d8392e','#2c8fa3'][v];put(g,rb(1.7,.7,.95,.08),c,0,.85);put(g,rb(1.78,.09,1.03,.04),'#ffe2a6',0,1.23);for(const e of[-1,1]){put(g,to(.34,.055),'#4a2b1a',e*.55,.36,.52);put(g,cy(.07,.07,.12),'#ffc93c',e*.55,.36,.53,PI/2);for(let i=0;i<4;i++)put(g,box(.045,.62,.03),'#7d4a24',e*.55,.36,.52,0,0,i*PI/4)}
 for(let i=0;i<5;i++)for(let k=0;k<4-(i%2);k++)v?put(g,k2,FR[(i*2)%5],-.62+i*.31,1.36+k*.1,(i%2)*.3-.1+k*.04,0,0,0,.14):put(g,to(.14,.055,PI*2,14),'#c97a2c',-.62+i*.31,1.33+k*.1,(i%2)*.2-.1,PI/2);
 put(g,cy(.035,.035,1.9,8),'#fff3dc',0,2.1,-.2);for(let i=0;i<10;i++)put(g,new T.ConeGeometry(1.2,.5,3,1,false,i*PI/5,PI/5),i%2?'#fff6e4':c,0,3.1,-.2);return pisir(g)}
function ruloG(){const g=yeni();put(g,cy(.24,.24,1.15,16),'#a3283a',0,0,0,0,0,PI/2);for(const x of[-.42,.42])put(g,cy(.25,.25,.1,16),'#f2c14a',x,0,0,0,0,PI/2);put(g,cy(.252,.252,.34,16),'#1f94a6',0,0,0,0,0,PI/2);for(const e of[-1,1]){put(g,cy(.15,.15,.02,14),'#f2c14a',e*.58,0,0,0,0,PI/2);for(let i=0;i<6;i++)put(g,k2,'#fff1cf',e*.62,Math.sin(i)*.19,Math.cos(i)*.19,0,0,0,.05)}return pisir(g)}
function haliDoku(){const k=document.createElement('canvas');k.width=256;k.height=384;const c=k.getContext('2d'),q=(f,m)=>{c.fillStyle=f;c.fillRect(m,m,256-2*m,384-2*m)};q('#fff1cf',0);q('#a3283a',10);q('#f2c14a',26);q('#1f7f92',36);q('#a3283a',58);c.fillStyle='#f2c14a';for(let i=0;i<9;i++)for(const x of[47,209]){c.beginPath();c.arc(x,52+i*35,6,0,7);c.fill()}
 for(const[R0,f]of[[78,'#f2c14a'],[62,'#1f94a6'],[42,'#fff1cf'],[24,'#d8342b']]){c.fillStyle=f;c.beginPath();c.moveTo(128,192-R0*1.5);c.lineTo(128+R0,192);c.lineTo(128,192+R0*1.5);c.lineTo(128-R0,192);c.fill()}const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;return t}
const L=a=>new T.LatheGeometry(a.map(([x,y])=>new T.Vector2(x,y)),20);
function cayG(){const g=yeni();put(g,L([[.01,0],[.13,0],[.25,.05],[.265,.075],[.24,.065],[.12,.025],[0,.025]]),'#fffaf0');put(g,to(.2,.014,PI*2,18),'#e2382d',0,.055,0,PI/2);put(g,L([[.01,.045],[.105,.045],[.118,.1],[.094,.2],[.09,.26],[.112,.345],[0,.345]]),'#a83404');put(g,to(.148,.01,PI*2,18),'#f5cf62',0,.43,0,PI/2);return pisir(g)}
function tas(){const n=512,k=document.createElement('canvas');k.width=k.height=n;const c=k.getContext('2d');sd=77;c.fillStyle='#a98767';c.fillRect(0,0,n,n);const h=n/6;for(let j=0;j<6;j++){const s=[];let x=0;while(x<n-60){const w=Math.min(74+R()*44,n-x);s.push([x,n-x-w<60?n-x:w]);x+=s.at(-1)[1]}for(const[x0,w]of s)for(const dx of[0,-n]){const x=x0+(j%2)*40+dx;c.fillStyle='#8f6f52';c.beginPath();c.roundRect(x+4,j*h+7,w-8,h-9,19);c.fill();const q=['#dcbf9b','#d2b38d','#e4caa7','#c9a983','#d8b78f'][Math.floor(hash(j*31+x0)*5)];c.fillStyle=q;c.beginPath();c.roundRect(x+4,j*h+4,w-8,h-11,19);c.fill();c.fillStyle='#ffffff30';c.beginPath();c.roundRect(x+11,j*h+8,w-26,h*.24,10);c.fill()}}
 const t=new T.CanvasTexture(k);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function gok(){const k=document.createElement('canvas');k.width=4;k.height=256;const c=k.getContext('2d'),q=c.createLinearGradient(0,0,0,256);q.addColorStop(0,'#7fcdf0');q.addColorStop(.3,'#a9dff2');q.addColorStop(.5,'#ffe2b8');c.fillStyle=q;c.fillRect(0,0,4,256);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;return t}
function tabela(s){const k=document.createElement('canvas');k.width=512;k.height=128;const c=k.getContext('2d');c.fillStyle='#d8342b';c.beginPath();c.roundRect(4,4,504,120,30);c.fill();c.fillStyle='#fff';c.font='800 92px "Baloo 2",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,256,70);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;return t}

export function kur(cv){
 const rn=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
 rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFSoftShadowMap;rn.toneMapping=T.ACESFilmicToneMapping;rn.toneMappingExposure=.84;
 const S=new T.Scene();S.background=gok();S.fog=new T.Fog('#ffdcb0',30,74);S.environment=new T.PMREMGenerator(rn).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.34;
 const cam=new T.PerspectiveCamera(47,.5,.5,120);S.add(new T.HemisphereLight('#cfeaff','#d99a62',.7));
 const sun=new T.DirectionalLight('#ffd793',3.9);sun.position.set(-7,13,6);sun.target.position.set(0,0,-7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:10,top:15,bottom:-13,near:1,far:42});sun.shadow.bias=-.0008;sun.shadow.normalBias=.05;sun.shadow.radius=4;S.add(sun,sun.target);
 /* yol kıvrımı ve ufka doğru alçalma yalnız görüntüde, gölge hesabı düz kalır */
 const bend={value:0},mat=o=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,...o});m.onBeforeCompile=s=>{s.uniforms.uB=bend;s.vertexShader='uniform float uB;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nfloat dd=max(0.,-mvPosition.z-9.);mvPosition.x+=uB*dd*dd;mvPosition.y-=.0016*dd*dd;gl_Position=projectionMatrix*mvPosition;')};return m};
 const M=mat({}),MP=mat({roughness:.22}),MM=mat({vertexColors:false,color:'#dfe7ea',roughness:.24,metalness:.7}),MC=mat({vertexColors:false,color:'#fff',transparent:true,opacity:.24,roughness:.05,side:2,depthWrite:false}),MY=mat({vertexColors:false,map:tas(),roughness:.86}),MH=mat({vertexColors:false,color:'#fff0a0',emissive:'#ffd84a',emissiveIntensity:.5,transparent:true,opacity:.75,depthWrite:false});
 const mesh=(g,m=M,p=S,ca=true)=>{const o=new T.Mesh(g,m);o.castShadow=ca;o.receiveShadow=true;o.frustumCulled=false;p.add(o);return o},inst=(g,m,n,ca=true)=>{const o=new T.InstancedMesh(g,m,n);o.castShadow=ca;o.receiveShadow=true;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(o);return o};
 const yolG=new T.PlaneGeometry(7.3,90,1,60);yolG.rotateX(-PI/2);const yol=mesh(yolG,MY,S,false);yol.position.z=-33;MY.map.repeat.set(1.5,90/4.8);
 const zemin=new T.PlaneGeometry(120,90,1,30);zemin.rotateX(-PI/2);const zm=mesh(zemin,mat({vertexColors:false,color:'#e6c793',roughness:1}),S,false);zm.position.set(0,-.05,-33);
 const dk=[0,1,2,3,4].map(i=>inst(dukkan(i),M,40)),ips=[0,1,2,3,4,5].map(()=>mesh(ip(),M,S,false)),kp=yeni(0,0,0,0,S);mesh(kapi(),M,kp);
 const tb=mesh(new T.PlaneGeometry(5.6,1.4),new T.MeshBasicMaterial({map:tabela('KAHVE'),transparent:true}),kp,false);tb.position.set(0,7.75,1.75);kp.scale.set(1,.74,1);tb.scale.y=1.25;
 const tp=new T.Mesh(tepeler(),new T.MeshStandardMaterial({vertexColors:true,roughness:1,fog:false}));S.add(tp);
 const adam=(q,p=S)=>{const g=yeni(0,0,0,0,p),u=yeni(0,0,0,0,g);mesh(q.g,M,u);g.b=[-1,1].map(e=>{const m=mesh(q.b,M,u);m.position.set(e*.17,.64,0);return m});g.k=[-1,1].map(e=>{const m=mesh(q.k,M,u);m.position.set(e*.36,1.24,0);if(q.tepsi)m.rotation.z=e*2.62;else m.rotation.z=e*.22;return m});g.u=u;return g};
 const DG=adam(insan({ust:'#fdf6e8',yelek:'#1f94a6',pan:'#2f5fa8',sac:'#33201a',kasket:1,biyik:1,tepsi:1,bas:.45}));DG.rotation.y=PI;
 const tepsi=yeni(0,2.58,0,0,DG.u);{mesh(cy(.98,.9,.06,36),MM,tepsi);const k=mesh(to(.98,.045,PI*2,36),MM,tepsi);k.rotation.x=PI/2;k.position.y=.05}
 const hG=new T.PlaneGeometry(2.5,3.5,8,14);hG.rotateX(-PI/2);const hp=hG.attributes.position,h0=hp.array.slice(),HM=mesh(hG,mat({vertexColors:false,map:haliDoku(),side:2,roughness:.85})),RM=mesh(ruloG());HM.visible=RM.visible=false;
 const YG=[{ust:'#e85d4a',pan:'#54483f',sac:'#6b4a35',topuz:1,kisa:1},{ust:'#f3b335',pan:'#3d5a80',sac:'#8a8580',biyik:1,onluk:1},{ust:'#6aa84f',pan:'#4a3a5a',sac:'#2b1a14'},{ust:'#8a55b5',pan:'#2d3a4a',sac:'#c07a3a',topuz:1},{ust:'#3f8fd0',pan:'#5a4a3a',sac:'#1d1712',biyik:1,kisa:1}].map(insan),KG=kediG(),AG=[arabaG(0),arabaG(1)];
 const NC=70,cO=inst(cayG(),MP,NC),cC=inst(L([[.1,.03],[.13,.09],[.105,.2],[.1,.26],[.125,.36],[.15,.43]]),MC,NC,false),hg=new T.RingGeometry(.42,.6,24);hg.rotateX(-PI/2);const hal=inst(hg,MH,24,false);cC.renderOrder=2;
 /* tepsinin arkasında kalan engelin üstünde kırmızı ünlem */
 const uy=(()=>{const k=document.createElement('canvas');k.width=k.height=128;const c=k.getContext('2d');c.fillStyle='#fff';c.beginPath();c.arc(64,64,62,0,7);c.fill();c.fillStyle='#d8342b';c.beginPath();c.arc(64,64,54,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.roundRect(55,26,18,46,8);c.arc(64,90,10,0,7);c.fill();const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;const m=new T.SpriteMaterial({map:t,depthTest:false,fog:false,toneMapped:false});return[0,1,2].map(()=>{const q=new T.Sprite(m);q.renderOrder=9;S.add(q);return q})})();
 /* havuz: yolda görünen engellere model atanır, geçince geri alınır */
 const bos={},aktif=new Map(),al=o=>{const v=o.k==='yaya'?o.c%5:o.k==='tabla'?o.c%2:0,key=o.k+v,a=(bos[key]??=[]).pop()||(()=>{let g;if(o.k==='yaya')g=adam(YG[v]);else{g=yeni(0,0,0,0,S);mesh(o.k==='kedi'?KG:AG[v],M,g)}g.key=key;return g})();a.visible=true;a.rotation.set(0,0,0);a.scale.setScalar(1);aktif.set(o,a);return a},ver=o=>{const a=aktif.get(o);a.visible=false;bos[a.key].push(a);aktif.delete(o)};
 const D=new T.Object3D(),V=new T.Vector3(),m4=new T.Matrix4(),q4=new T.Quaternion();let W=0,H=0,pr=Math.min(devicePixelRatio||1,2),sonG=null,sonT=0,yav=0,say=0,ilk=0;
 function boy(w,h){W=w;H=h;rn.setPixelRatio(pr);rn.setSize(w,h,false);cam.aspect=w/h}
 const koy=(x,y,z,s,rx=0,rz=0)=>{D.position.set(x,y,z);D.rotation.set(rx,0,rz);D.scale.setScalar(s);D.updateMatrix();return D.matrix};
 function ciz(g,Lv,o){
  if(o.W!==W||o.H!==H)boy(o.W,o.H);
  if(sonG!==g){for(const k of[...aktif.keys()])ver(k);sonG=g;sonT=g.t}
  const dt=clamp(g.t-sonT,0,.05);sonT=g.t;const gz=g.z,t=g.t,mn=o.mode==='menu',kos=clamp(g.sp/8,0,1)*(1-g.h);
  bend.value=g.curve*.0042;
  /* kamera */
  const sh=o.calm?0:g.shake;cam.fov=W>H?40:47;if(mn){cam.position.set(1.2,4.6,13.5);cam.lookAt(0,2,-6)}else{cam.position.set(g.x*.5+(Math.random()-.5)*.35*sh,6.3+g.h*1.1+(Math.random()-.5)*.3*sh,7.7);cam.lookAt(g.x*.42,1.35,-7.2)}
  cam.setViewOffset(W,H,0,H*(mn?.76-o.B:.07),W,H);cam.updateProjectionMatrix();
  /* yol, dükkân, ipler, kapı */
  MY.map.offset.y=(gz/4.8)%1;const say5=[0,0,0,0,0],i0=Math.floor((gz-9)/BOY);
  for(let i=i0;i<i0+18;i++)for(const s of[-1,1]){const z=-(i*BOY+(s>0?BOY/2:0)-gz),v=Math.floor(hash(i*2+(s>0?1:0))*5);D.position.set(s*5.5,0,z);D.rotation.set(0,s<0?PI/2:-PI/2,0);D.scale.setScalar(1);D.updateMatrix();dk[v].setMatrixAt(say5[v]++,D.matrix)}
  dk.forEach((d,i)=>{d.count=say5[i];d.instanceMatrix.needsUpdate=true});
  const p0=Math.ceil((gz-4)/12);ips.forEach((m,i)=>{const z=-((p0+i)*12-gz);m.position.set(0,Math.max(0,z+24)*.3,z)});
  kp.position.z=-(Lv.len-gz)-1.5;kp.visible=!mn&&Lv.len-gz<80;tp.position.x=-g.curve*9;
  /* Dengo */
  const f=t*13;DG.position.set(g.x,(o.calm?0:Math.abs(Math.sin(f))*.1*kos+Math.sin(t*3)*.08*g.h)+g.h*1.75,0);HM.visible=g.h>.03;if(HM.visible){HM.position.set(g.x,DG.position.y-.02,-.1);HM.rotation.set(.06,0,clamp(-g.vx*.05,-.35,.35));HM.scale.setScalar(Math.min(1,g.h*1.6));for(let i=0;i<hp.count;i++){const x=h0[i*3],z=h0[i*3+2],k=Math.max(Math.abs(x)-.5,0)+Math.max(Math.abs(z)-.7,0);hp.setY(i,o.calm?0:Math.sin(t*9+z*2.4+x)*.13*k)}hp.needsUpdate=true;hG.computeVertexNormals()}DG.u.rotation.set(.1*kos,clamp(-g.vx*.05,-.4,.4),clamp(g.vx*.022,-.2,.2));DG.b[0].rotation.x=Math.sin(f)*.95*kos;DG.b[1].rotation.x=-Math.sin(f)*.95*kos;
  tepsi.rotation.set(-.08,0,clamp(g.l,-1.3,1.3)*.46);tepsi.updateWorldMatrix(true,false);
  /* çaylar: tepside, yolda, havada */
  let n=0;const ekle=m=>{if(n>=NC)return;cO.setMatrixAt(n,m);cC.setMatrixAt(n++,m)},N=Math.min(g.st.length,34),s=Math.min(.98,3.05/Math.sqrt(Math.max(N,1)));
  for(let i=0;i<N;i++){const r=N<2?0:.8*Math.sqrt((i+.35)/N),a=i*2.4,u=i===N-1?1+g.pop*.35:1;ekle(m4.multiplyMatrices(tepsi.matrixWorld,koy(Math.cos(a)*r-g.l*.1,.04,Math.sin(a)*r,s*u,0,-g.l*.12)))}
  let h=0,un=0;RM.visible=false;
  if(!mn)for(const e of g.it){const z=-(e.z-gz);
   if(e.k==='kasa'){if(e.z<gz-3||e.z>gz+64)continue;if(e.dead){e.u3??=t;const k=(t-e.u3)/.22;if(k<1){V.setFromMatrixPosition(tepsi.matrixWorld);ekle(koy(e.x+(V.x-e.x)*k,.4+(V.y-.4)*k+Math.sin(k*PI)*.5,z*(1-k),1.9-k*.95))}continue}
    ekle(koy(e.x,.36+(o.calm?0:Math.sin(t*4+e.z)*.08),z,1.9,0,.1));if(h<24)hal.setMatrixAt(h++,koy(e.x,.03,z,1));continue}
   if(e.k==='hali'){if(!e.dead&&e.z>gz-3&&e.z<gz+64){RM.visible=true;RM.position.set(e.x,.75+Math.sin(t*4)*.12,z);RM.rotation.set(0,t*1.6,.18);RM.scale.setScalar(1.25);if(h<24)hal.setMatrixAt(h++,koy(e.x,.03,z,1.35))}continue}
   if(e.z<gz-7||e.z>gz+66){if(aktif.has(e))ver(e);continue}
   if(e.dead){const a=aktif.get(e);if(!a)continue;e.u3??=t;const k=(t-e.u3)/.55;if(k>=1){ver(e);continue}a.position.set(e.x+(e.x>g.x?1:-1)*k*2.6,Math.sin(k*PI)*1.5,z-k*1.5);a.rotation.z=(e.x>g.x?-1:1)*k*3;a.scale.setScalar(1-k*k*.8);continue}
   const a=aktif.get(e)||al(e);a.position.set(e.x,0,z);
   if(un<3&&g.h<.1&&z<-1.2&&z>-13&&Math.abs(e.x-g.x)<1.7){const q=uy[un++];q.visible=true;q.position.set(e.x,e.k==='kedi'?1.7:2.9,z);q.scale.setScalar(.62+.08*Math.sin(t*12)-z*.035)}
   if(e.k==='yaya'){const w=t*8+e.z;a.rotation.y+=((e.z-gz<34?e.d*1.15:.3*e.d)-a.rotation.y)*.12;const q=e.z-gz<34?1:0;a.b[0].rotation.x=Math.sin(w)*.6*q;a.b[1].rotation.x=-Math.sin(w)*.6*q;a.k[0].rotation.x=-Math.sin(w)*.6*q;a.k[1].rotation.x=Math.sin(w)*.6*q;a.position.y=Math.abs(Math.sin(w))*.05*q}
   else if(e.k==='kedi'){a.rotation.y+=(e.d*1.4-a.rotation.y)*.2;a.position.y=e.z-gz<34?Math.abs(Math.sin(t*12+e.z))*.16:0}else a.rotation.y=-.3*Math.sign(e.x||1)}
  for(const b of g.bits){if(!b.p3){V.setFromMatrixPosition(tepsi.matrixWorld);b.p3={x:V.x+(Math.random()-.5),y:V.y+.2,z:V.z-.2,vx:Math.sign(b.va||1)*(1.4+Math.random()*2.6),vy:2.4+Math.random()*2.6,vz:-1-Math.random()*2.5}}const q=b.p3;q.vy-=14*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.y<.05&&q.vy<0){q.y=.05;q.vy*=-.3;q.vx*=.5;q.vz*=.5}ekle(koy(q.x,q.y,q.z,clamp((1.6-b.t)*3,0,1),b.a*.6,-b.a))}
  while(un<3)uy[un++].visible=false;
  cO.count=cC.count=n;hal.count=h;for(const m of[cO,cC,hal])m.instanceMatrix.needsUpdate=true;
  rn.render(S,cam);
  /* yavaş telefonda önce çözünürlük, sonra gölge düşer */
  const nw=performance.now();if(ilk&&nw-ilk<200){yav+=nw-ilk;if(++say>=50){const o2=yav/say;yav=say=0;if(o2>25&&o.mode==='play'){if(pr>1.01){pr=Math.max(1,pr-.4);boy(W,H)}else if(sun.castShadow)sun.castShadow=false}}}ilk=nw}
 return{ciz,bilgi:()=>({cizim:rn.info.render.calls,ucgen:rn.info.render.triangles,pr}),goster:v=>cv.hidden=!v}}
