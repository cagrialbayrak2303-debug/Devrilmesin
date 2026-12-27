/* 3D modeller ve dokular: hepsi kodla üretilir, her model tek geometriye pişirilir. */
import * as T from 'three';
import {RoundedBoxGeometry as RB} from '../lib/RoundedBoxGeometry.js';
import {mergeGeometries} from '../lib/BufferGeometryUtils.js';
const PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hash=i=>{const x=Math.sin(i*127.1+11.7)*43758.5;return x-Math.floor(x)};
let sd=5;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(R()*a.length)];
/* --- modelleme: parçalar gruba konur, pisir() hepsini tek geometriye birleştirir --- */
const kul=g=>new T.Mesh(g),yeni=(x=0,y=0,z=0,ry=0,p)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;p&&p.add(g);return g};
const put=(p,geo,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{const m=kul(geo);m.userData.c=new T.Color(col);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.scale.set(sx,sy,sz);p.add(m);return m};
function pisir(grup,ao){grup.updateMatrixWorld(true);const l=[];grup.traverse(m=>{if(!m.isMesh)return;let q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrixWorld);for(const k of Object.keys(q.attributes))if(k!=='position'&&k!=='normal')q.deleteAttribute(k);q.clearGroups();const n=q.attributes.position.count,a=new Float32Array(n*3),c=m.userData.c;const py=q.attributes.position;for(let i=0;i<n;i++){const k=ao?.7+.3*clamp(py.getY(i)/1.1,0,1):1;a[i*3]=c.r*k;a[i*3+1]=c.g*k;a[i*3+2]=c.b*k}q.setAttribute('color',new T.BufferAttribute(a,3));l.push(q)});const o=mergeGeometries(l);l.forEach(q=>q.dispose());return o}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),rb=(w,h,d,r=.06)=>new RB(w,h,d,1,Math.min(r,w/2.01,h/2.01,d/2.01)),kure=(a=18,b=13)=>new T.SphereGeometry(1,a,b),K=kure(),k1=kure(12,9),k2=kure(8,6),cy=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n),cap=(r,l)=>new T.CapsuleGeometry(r,l,5,14),to=(r,t,a=PI*2,n=22)=>new T.TorusGeometry(r,t,7,n,a);
const FR=['#e8392c','#ff9423','#7a3fa5','#ffd02e','#69b23c'],RK=['#e2493b','#2c8fa3','#f0a92b','#58a344','#8a55b5'];
function kapi(){const g=yeni(),f=new T.Shape();f.moveTo(-7,0);f.lineTo(-7,9);f.lineTo(7,9);f.lineTo(7,0);f.lineTo(3.6,0);f.lineTo(3.6,3);f.absarc(0,3,3.6,0,PI,false);f.lineTo(-3.6,0);
 put(g,new T.ExtrudeGeometry(f,{depth:1.6,bevelSize:.1,bevelThickness:.1,curveSegments:20}),'#f0cf9c');put(g,to(3.8,.22,PI),'#d8623c',0,3,1.7);
 for(const e of[-1,1]){put(g,cy(.8,.85,10,18),'#f7deb4',e*6.2,5,1);put(g,K,'#2f9dae',e*6.2,10,1,0,0,0,1,1.25,1);put(g,cy(.03,.09,.8,8),'#f0bf4c',e*6.2,11.6,1)}put(g,rb(13.6,.5,2,.1),'#d8623c',0,9.1,.8);return pisir(g)}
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
function tas(){const n=512,k=document.createElement('canvas');k.width=k.height=n;const c=k.getContext('2d');sd=77;c.fillStyle='#bfa284';c.fillRect(0,0,n,n);const h=n/6;for(let j=0;j<6;j++){const s=[];let x=0;while(x<n-60){const w=Math.min(74+R()*44,n-x);s.push([x,n-x-w<60?n-x:w]);x+=s.at(-1)[1]}for(const[x0,w]of s)for(const dx of[0,-n]){const x=x0+(j%2)*40+dx;c.fillStyle='#b4977a';c.beginPath();c.roundRect(x+4,j*h+7,w-8,h-9,19);c.fill();const q=['#dcc3a2','#d8bd9b','#e0c9a9','#d5b996','#dabf9d'][Math.floor(hash(j*31+x0)*5)];c.fillStyle=q;c.beginPath();c.roundRect(x+4,j*h+4,w-8,h-11,19);c.fill();c.fillStyle='#ffffff30';c.beginPath();c.roundRect(x+11,j*h+8,w-26,h*.24,10);c.fill()}}
 const t=new T.CanvasTexture(k);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}


const parla=(m,k)=>{m.userData.c.multiplyScalar(k);return m},DOD=new T.DodecahedronGeometry(1),KON=(r,h,n=10)=>new T.ConeGeometry(r,h,n);
/* sade dükkân: iki renk tente, tek renk meyve, süs yok */
function dukkan(i){sd=31+i*97;const g=yeni(),w=4.9,col=['#d9604f','#4b93a1','#dda544','#7da565','#9a78ae'][i],wall=['#f3dcb8','#f6e6cb','#efcfae','#f1d3b6','#eadbbd'][i],h=4.4+(i%3)*.45;
 put(g,rb(w,h,2.6,.12),wall,0,h/2,-.7);put(g,rb(w+.2,.26,2.85,.1),'#c98364',0,h+.05,-.7);
 put(g,box(w-.6,1.85,.12),'#6b4630',0,1.15,.6);put(g,box(w-.9,1.4,.05),'#f7cf90',0,1.35,.67);
 const n=4,q=(w-.1)/n;for(let k=0;k<n;k++){const c=k%2?'#fbf1de':col,x=-(w-.1)/2+q*(k+.5);put(g,box(q*1.005,.08,1.35),c,x,2.62,1.32,.42);put(g,box(q*1.005,.24,.07),c,x,2.25,1.93)}
 put(g,rb(w-.7,.66,.75,.06),'#b07a4c',0,.33,1.1);
 for(let k=0;k<2;k++){const u=yeni(-.98+k*1.96,.78,1.12,0,g);u.rotation.x=.3;put(u,rb(1.7,.24,.62,.04),'#c08a58');for(let a=0;a<6;a++)for(let b=0;b<2;b++)put(u,k2,['#d9604f','#e39a4a','#8fae5f','#e0bf57','#c97a5a'][(i+k)%5],-.65+a*.26,.17,-.13+b*.27,0,0,0,.15)}
 for(const e of[-1,1]){put(g,rb(.95,1,.08,.04),'#fbf1de',e*1.2,3.5,.62);put(g,box(.72,.78,.06),'#8fb9c4',e*1.2,3.5,.66)}
 put(g,rb(w,.2,.42,.06),'#eadcc2',0,.08,1.88);return pisir(g,true)}
function ip(R0){const g=yeni();for(let k=0;k<11;k++){const x=-3.8+k*.76,f=u=>5.7-.75*(1-(u/3.8)**2),y=f(x);put(g,new T.ConeGeometry(.23,.5,3),R0[k%R0.length],x,y-.25,0,PI,0,0,1,1,.12);if(k)put(g,cy(.016,.016,.79,4),'#a58a6c',x-.38,(y+f(x-.76))/2,0,0,0,PI/2+Math.atan2(y-f(x-.76),.76))}return pisir(g)}
function balyaG(){const g=yeni();put(g,cy(.8,.8,1.7,20),'#e5b64e',0,.8,0,0,0,PI/2);for(const x of[-.45,.45])put(g,cy(.815,.815,.09,20),'#b98a34',x,.8,0,0,0,PI/2);for(const e of[-1,1])for(const q of[.6,.36])put(g,to(q,.035,PI*2,16),'#c99a3d',e*.86,.8,0,0,PI/2);return pisir(g)}
/* --- düğün bahçesi --- */
function davetG(){const g=yeni();put(g,cy(.95,1.08,.95,22),'#fbf1f2',0,.48);put(g,cy(.98,.98,.05,22),'#fff',0,.97);put(g,k1,'#e98fa4',0,1.18,0,0,0,0,.28,.2,.28);parla(put(g,cy(.05,.05,.3,6),'#ffe6a8',.4,1.12),2.2);return pisir(g)}
function takG(R1){const g=yeni();for(const e of[-1,1])put(g,rb(.5,6,.5,.1),R1,e*4.1,3);put(g,rb(9.4,1.7,.4,.15),R1,0,6.3);return pisir(g)}
/* --- ufuk --- */
function dagG(){const g=yeni();for(let i=0;i<8;i++){const h=15+hash(i)*9,z=-68-(i%2)*6;put(g,KON(11,h,6),i%2?'#8a6f8f':'#a07f98',-45+i*13,h/2-4,z,0,i);put(g,KON(3.4,h*.31,6),'#fff3ea',-45+i*13,h-3.95-h*.155,z,0,i)}return pisir(g)}
function bulutG(){const g=yeni();for(const[x,y,z,s]of[[-13,21,-66,2.6],[13,24,-70,3],[2,29,-72,2.2]])for(const[a,b,q]of[[-1.1,-.1,.75],[0,.2,1.05],[1.15,-.05,.8]])put(g,k1,'#fff',x+a*s,y+b*s,z,0,0,0,q*s,q*s*.75,q*s);return pisir(g)}
function ayG(){const g=yeni();parla(put(g,K,'#fff3cf',9,24,-72,0,0,0,3.2),1.5);for(let i=0;i<40;i++)parla(put(g,k2,'#fff',-40+hash(i)*80,14+hash(i+50)*24,-73,0,0,0,.1+hash(i+9)*.1),1.6);return pisir(g)}
/* --- engeller --- */
function kayaG(){const g=yeni();put(g,DOD,'#8d8583',0,.5,0,.4,.3,.2,.9,.72,.8);put(g,DOD,'#a39a97',-.5,.25,.4,0,1,0,.38,.3,.36);return pisir(g)}
function cukurG(){const g=yeni();put(g,new T.CircleGeometry(1,24),'#d9b78f',0,.02,0,-PI/2,0,0,1.15,.9,1);put(g,new T.CircleGeometry(.85,24),'#33241f',0,.04,0,-PI/2,0,0,1.08,.82,1);return pisir(g)}
function tavukG(){const g=yeni();put(g,K,'#fffaf0',0,.62,0,0,0,0,.4,.38,.52);for(let i=0;i<3;i++)put(g,k1,'#f1e6d3',(i-1)*.12,.95,-.5,-.7,0,(1-i)*.3,.09,.3,.12);for(const e of[-1,1]){put(g,k1,'#f1e6d3',e*.36,.64,-.02,0,0,e*.2,.1,.24,.34);put(g,cy(.03,.03,.3,6),'#f0962e',e*.14,.15);put(g,box(.16,.04,.24),'#f0962e',e*.14,.02,.05);put(g,k2,'#26140e',e*.12,1.17,.53,0,0,0,.035)}put(g,k1,'#fffaf0',0,1.12,.4,0,0,0,.22,.27,.22);put(g,KON(.08,.2,8),'#f0962e',0,1.1,.68,PI/2);for(let i=0;i<3;i++)put(g,k2,'#e0463a',0,1.4-Math.abs(i-1)*.04,.3+i*.1,0,0,0,.07,.1,.07);put(g,k2,'#e0463a',0,.97,.58,0,0,0,.05,.09,.04);return pisir(g)}
function teker(g,x,z,r=.34,w=.26){put(g,cy(r,r,w,16),'#2b2623',x,r,z,0,0,PI/2);put(g,cy(r*.5,r*.5,w+.03,12),'#cfd4d6',x,r,z,0,0,PI/2)}
function otoG(c,tak){const g=yeni(),u=yeni(0,0,-1.6,0,g);put(u,rb(1.75,.58,3.3,.2),c,0,.62);put(u,rb(1.5,.62,1.75,.22),c,0,1.12,-.1);put(u,box(1.3,.4,.06),'#33434f',0,1.15,.79,-.12);for(const e of[-1,1]){put(u,box(.05,.36,1.3),'#33434f',e*.745,1.14,-.1);for(const z of[-1.05,1.05])teker(u,e*.78,z);parla(put(u,rb(.32,.17,.08,.03),'#ff4a3a',e*.62,.72,1.64),1.4)}put(u,rb(.55,.17,.05,.02),'#fff',0,.5,1.66);put(u,rb(1.7,.14,.12,.05),'#e8e4dc',0,.38,1.62);if(tak){put(u,rb(.6,.22,.3,.06),'#2a2320',0,1.54,-.1);parla(put(u,box(.5,.13,.02),'#fff3b0',0,1.54,.06),1.3)}return pisir(g)}
function minibusG(){const g=yeni(),u=yeni(0,0,-2,0,g);put(u,rb(2,1.75,4,.2),'#f6f1e6',0,1.25);put(u,box(2.02,.22,4.02),'#4b86b8',0,.95);put(u,box(1.6,.7,.06),'#33434f',0,1.6,2);for(const e of[-1,1]){put(u,box(.05,.55,3),'#33434f',e*1,1.6,-.1);for(const z of[-1.25,1.25])teker(u,e*.88,z,.36);parla(put(u,rb(.17,.36,.06,.02),'#ff4a3a',e*.86,.72,2.01),1.4)}put(u,rb(.55,.17,.05,.02),'#fff',0,.55,2.02);return pisir(g)}
function saksiG(){const g=yeni();put(g,cy(.5,.36,.75,16),'#d0714a',0,.38);put(g,to(.5,.07,PI*2,18),'#e08a60',0,.75,0,PI/2);put(g,k1,'#4b8a62',0,1.12,0,0,0,0,.6,.45,.6);for(let i=0;i<5;i++)put(g,k2,'#fff0f3',Math.cos(i*1.26)*.38,1.32,Math.sin(i*1.26)*.38,0,0,0,.14);return pisir(g)}
/* --- Dengo'nun araçları ve yükleri --- */
function elArabaG(){const g=yeni();put(g,rb(2.05,.2,1.5,.06),'#c98f52',0,.95);for(const e of[-1,1]){put(g,rb(.12,.28,1.5,.04),'#a56f3b',e*.98,1.1);put(g,to(.46,.08,PI*2,20),'#5a3a24',e*1.12,.5,0,0,PI/2);put(g,cy(.1,.1,.2,10),'#d9604f',e*1.12,.5,0,0,0,PI/2);for(let i=0;i<3;i++)put(g,box(.05,.88,.05),'#8a5f3a',e*1.12,.5,0,i*PI/3);put(g,cy(.05,.05,1.1,8),'#a56f3b',e*.42,1.02,1.15,PI/2)}return pisir(g)}
function kasaliG(k){const g=yeni(),c=k?'#4b86b8':'#d9503f';put(g,rb(2.15,.62,1.7,.1),c,0,.78);put(g,rb(2.2,.12,1.75,.05),k?'#6fa3cc':'#ee7563',0,1.06);if(k){put(g,rb(1.9,1.35,1.2,.25),c,0,1.35,-1.55);put(g,box(1.4,.5,.05),'#33434f',0,1.7,-.94)}else{put(g,cy(.06,.06,1.1,8),'#5b646c',0,1.2,-1.25,.4);put(g,cy(.05,.05,1.1,8),'#2b2623',0,1.65,-1.1,0,0,PI/2);teker(g,0,-1.45,.38,.18)}for(const e of[-1,1]){teker(g,e*.9,.25,.4);if(k)teker(g,e*.85,-1.6,.4);parla(put(g,rb(.28,.17,.06,.02),'#ffce4a',e*.85,.8,.86),1.3)}put(g,rb(.6,.17,.05,.02),'#fff',0,.62,.87);put(g,rb(1.3,.1,.5,.04),'#5b646c',0,.42,1.05);return pisir(g)}
/* alçak açık araç: çaycı, kurye ve düğün aracı. k 1 triportör, 2 kamyonet; Dengo üstünde durur, önü kapanmaz */
const ARR={cay:['#d9503f','#fbf1de','#f0b93a'],motor:['#2f6fb5','#ffb62e','#fff3d6'],pasta:['#f3a3b8','#fff7f2','#f0c050']};
function acikAracG(tur,k){const g=yeni(),[a,b,d]=ARR[tur],w=k===2?2.1:1.8,zz=k===2?-1.7:-1.5;
 put(g,rb(w,.24,2.3,.08),a,0,.5,.1);put(g,rb(w-.16,.06,2.1,.02),'#c79a66',0,.63,.1);
 for(const e of[-1,1]){put(g,rb(.09,.34,2.2,.04),b,e*(w/2-.03),.78,.1);put(g,rb(.11,.07,2.25,.03),a,e*(w/2-.03),.96,.1);teker(g,e*(w/2-.02),.75,.33);if(k===2)teker(g,e*(w/2-.06),-1.25,.33);parla(put(g,rb(.24,.14,.05,.02),'#ff4a3a',e*(w/2-.22),.5,1.27),1.3)}
 put(g,rb(w-.1,.3,.09,.04),b,0,.76,1.2);put(g,rb(.5,.15,.04,.02),'#fff',0,.42,1.28);
 if(k===2){put(g,rb(1.9,.62,1.15,.2),a,0,.72,-1.55);put(g,rb(1.94,.12,1.2,.05),b,0,.74,-1.55);put(g,rb(1.75,.07,.09,.03),d,0,1.62,-1.02);for(const e of[-1,1]){put(g,rb(.07,.62,.09,.03),d,e*.85,1.32,-1.02);put(g,rb(.1,.2,.16,.04),a,e*1.08,1.2,-1.05)}}
 else{put(g,cy(.06,.06,1,8),'#5b646c',0,1,-1.32,.35);put(g,cy(.045,.045,1,8),'#2b2623',0,1.42,-1.15,0,0,PI/2);put(g,rb(.5,.34,.5,.12),a,0,.62,-1.4);teker(g,0,-1.5,.33,.17)}
 if(tur==='cay'){const x=w/2-.3;put(g,cy(.2,.24,.34,14),d,x,.84,.85);put(g,k1,d,x,1.06,.85,0,0,0,.21,.15,.21);put(g,cy(.05,.09,.14,8),'#fbf1de',x,1.24,.85);put(g,cy(.03,.04,.24,8),d,x-.24,.95,.85,0,0,.9)}
 if(tur==='pasta')for(let i=0;i<7;i++)put(g,k2,i%2?'#fff':'#e4788f',-w/2+.24+i*(w-.48)/6,.95,1.24,0,0,0,.11);
 if(tur==='motor')for(let i=0;i<5;i++)put(g,box(.16,.28,.02),i%2?'#fff3d6':'#2f6fb5',-.64+i*.32,.76,1.25,0,0,-.35);
 return pisir(g)}
function motorG(){const g=yeni();for(const z of[.62,-.95]){put(g,to(.34,.11,PI*2,20),'#2b2623',0,.42,z,0,PI/2);put(g,cy(.16,.16,.14,12),'#cfd4d6',0,.42,z,0,0,PI/2)}put(g,rb(.52,.5,1.15,.16),'#d9503f',0,.78,.2);put(g,rb(.5,.16,.95,.07),'#33302e',0,1.08,.1);put(g,rb(.42,.12,.8,.05),'#e9705c',0,.5,-.45);put(g,cy(.07,.07,1.15,8),'#d9503f',0,.95,-.85,-.25);put(g,cy(.045,.045,1.15,8),'#2b2623',0,1.45,-.72,0,0,PI/2);parla(put(g,rb(.28,.13,.06,.02),'#ff4a3a',0,.82,.79),1.5);put(g,rb(.3,.15,.04,.02),'#fff',0,.62,.8);put(g,rb(1,.07,.95,.03),'#4a4540',0,1.2,.78);return pisir(g)}
function kaskG(){const g=yeni();put(g,K,'#d8432f',0,0,0,0,0,0,.53,.5,.52);put(g,to(.5,.045,PI*2,22),'#fff3d6',0,-.05,0,PI/2);return pisir(g)}
function kasaG(){const g=yeni();put(g,rb(1.25,.44,.95,.04),'#c98f52',0,.22);for(const y of[.12,.32])for(const e of[-1,1])put(g,box(1.29,.13,.03),'#e0ad6c',0,y,e*.48);for(const x of[-.58,.58])for(const e of[-1,1])put(g,box(.13,.46,.05),'#a56f3b',x,.23,e*.48);return pisir(g)}
function meyveG(){const g=yeni();for(let a=0;a<4;a++)for(let b=0;b<3;b++)put(g,k2,'#fff',-.43+a*.287,.45,-.28+b*.28,0,0,0,.165);put(g,k1,'#fff',0,.22,.5,0,0,0,.09,.09,.03);return pisir(g)}
function koliG(){const g=yeni();put(g,rb(1.05,.27,.95,.03),'#ecd9b8',0,.135);put(g,box(.14,.275,.96),'#d5b98c',0,.137);return pisir(g)}
function kapakG(){const g=yeni();put(g,rb(1.08,.09,.98,.03),'#fff',0,.25);return pisir(g)}
/* bitişteki sandık: gövde, kapak (menteşesi arkada, y=0), yıldızlı para */
function sandikG(k){const g=yeni(),A='#a8642f',A2='#93542a',D='#f0b93a',ic='#5b3218';
 if(!k){for(const e of[-1,1]){for(let i=0;i<3;i++)put(g,rb(2.1,.31,.12,.03),i%2?A2:A,0,.2+i*.32,e*.68);for(let i=0;i<3;i++)put(g,rb(.12,.31,1.3,.03),i%2?A2:A,e*1,.2+i*.32,0)}
  put(g,box(2,.1,1.3),ic,0,.12);put(g,box(1.9,.5,1.24),ic,0,.4);for(const x of[-.99,.99])for(const z of[-.68,.68])put(g,rb(.2,1.02,.2,.05),D,x,.53,z);for(const y of[.07,.98])for(const z of[-.71,.71])put(g,rb(2.16,.13,.1,.03),D,0,y,z);
  put(g,rb(.44,.5,.12,.06),D,0,.8,.77);put(g,cy(.08,.08,.06,12),ic,0,.84,.83,PI/2);put(g,box(.07,.18,.06),ic,0,.74,.83);
  for(let i=0;i<14;i++)put(g,cy(.24,.24,.07,16),i%2?'#ffb81c':'#f09a08',-.78+(i%7)*.26,.84+hash(i)*.16,(i>6?.3:-.25)+hash(i+9)*.12,hash(i)*.9-.45,0,hash(i+3)*.9-.45)}
 else{for(let i=0;i<7;i++){const a=PI*(i+.5)/7;put(g,rb(2.06,.12,.34,.03),i%2?A2:A,0,Math.sin(a)*.6,.7+Math.cos(a)*.68,-(a-PI/2)*-1)}
  for(const e of[-1,1]){const c=new T.CylinderGeometry(.62,.62,.1,18,1,false,0,PI);put(g,c,A2,e*.98,0,.7,0,0,PI/2,.95,1,1.08);put(g,to(.68,.07,PI,18),D,e*.99,0,.7,0,PI/2)}put(g,rb(.36,.3,.12,.05),D,0,.02,1.42)}
 return pisir(g)}
function paraG(){const g=yeni(),s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.085:.19,a=PI/2+i*PI/5;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
 put(g,cy(.3,.3,.075,22),'#f09a08');put(g,to(.275,.034,PI*2,22),'#ffb81c',0,.03,0,PI/2);const y=new T.ExtrudeGeometry(s,{depth:.11,bevelEnabled:false});put(g,y,'#ffd84d',0,-.055,0,-PI/2);return pisir(g)}
function altinG(){const g=yeni();put(g,cy(.42,.42,.09,24),'#f6c33a',0,0,0,PI/2);put(g,to(.4,.045,PI*2,24),'#ffe08a');put(g,cy(.26,.26,.11,20),'#ffdc72',0,0,0,PI/2);for(const e of[-1,1])put(g,KON(.17,.36,4),'#d9405a',e*.13,.52,0,PI,0,e*.5);return pisir(g)}
const KAT=[[.9,.5,'#fff8f1','#f0a3b5'],[.7,.48,'#f9c3cf','#fff'],[.5,.46,'#fff8f1','#f0a3b5'],[.32,.42,'#f9c3cf','#fff']];
function katG(i){const[q,h,a,b]=KAT[i],g=yeni();put(g,cy(q,q,h,28),a,0,h/2);put(g,to(q,.06,PI*2,28),b,0,h-.02,0,PI/2);const n=Math.round(q*16);for(let k=0;k<n;k++){const u=k/n*PI*2;put(g,k2,b,Math.cos(u)*q,h-.14,Math.sin(u)*q,0,0,0,.075,.11,.05);put(g,k2,'#f0c860',Math.cos(u)*q,.05,Math.sin(u)*q,0,0,0,.05)}if(i===3)for(const e of[-1,1])put(g,k1,'#e0405a',e*.09,h+.25,0,0,0,e*-.6,.12,.17,.09);return pisir(g)}
/* --- dokular --- */
const tuval=(w,h,f,yin)=>{const k=document.createElement('canvas');k.width=w;k.height=h;f(k.getContext('2d'));const t=new T.CanvasTexture(k);if(yin)t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const gok=(a,b)=>tuval(4,256,c=>{const q=c.createLinearGradient(0,0,0,256);q.addColorStop(0,a);q.addColorStop(.5,b);c.fillStyle=q;c.fillRect(0,0,4,256)});
const tabela=s=>tuval(512,128,c=>{c.fillStyle='#d8503f';c.beginPath();c.roundRect(4,4,504,120,30);c.fill();c.fillStyle='#fff';c.font=`800 ${s.length>7?72:92}px "Baloo 2",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(s,256,70)});
const rnd=()=>R(),tohum=n=>{sd=n};
export {T,PI,clamp,hash,cy,to,FR,dukkan,ip,kapi,insan,kediG,arabaG,L,cayG,tas,ruloG,haliDoku,balyaG,davetG,takG,dagG,bulutG,ayG,kayaG,cukurG,tavukG,otoG,minibusG,saksiG,elArabaG,kasaliG,acikAracG,motorG,kaskG,sandikG,paraG,kasaG,meyveG,koliG,kapakG,altinG,KAT,katG,gok,tabela,put,yeni,rb,box,k1,k2,K,KON,DOD,parla,pisir,tuval,rnd,tohum};
