/* Yol kenarları ve zeminler. Her parça (chunk) yolun yanına yan yana dizilir: +z yola bakar, yol kenarı z=1.9.
   Kural: iri ve düzenli biçimler, az renk; küçük dağınık süs yok. */
import {ucg,kume,mlz,T,PI,hash,put,yak,yeni,rb,box,cy,to,k1,k2,K,KON,DOD,parla,pisir,tuval,rnd,tohum} from './modeller.js?v=22';
import {sirt,dallar} from './efekt.js?v=22';
const P2=PI/2,bit=g=>pisir(g,true);
/* --- ortak parçalar --- */
function cati(g,w,d,h,x,y,z,c,c2){const a=Math.atan2(h,d/2),l=Math.hypot(h,d/2)+.3,n=Math.round(w/.42);for(const e of[-1,1]){const oy=y+h/2-.02,oz=z+e*(d/4+.05);put(g,box(w,.12,l),c,x,oy,oz,e*a);for(let i=0;i<=n;i++)put(g,cy(.1,.1,l,6),i%2?c:c2,x-w/2+i*w/n,oy+.07,oz,P2+e*a)}put(g,cy(.13,.13,w+.1,8),c2,x,y+h+.05,z,0,0,P2);const s=new T.Shape([new T.Vector2(-d/2,0),new T.Vector2(d/2,0),new T.Vector2(0,h)]);put(g,new T.ExtrudeGeometry(s,{depth:w-.3,bevelEnabled:false}),'#efdcb9',x-(w-.3)/2,y,z,0,P2)}
function pencere(g,x,y,z,c,w=.7,h=.85){put(g,rb(w+.2,h+.2,.12,.04),'#fff8e8',x,y,z);{const k=hash(x*3.1+y*7.7+z);yak(put(g,box(w,h,.08),'#6fa6b8',x,y,z+.04),k<.3?.03:.45+k*.6)}put(g,box(.05,h,.1),'#fff8e8',x,y,z+.05);put(g,box(w,.05,.1),'#fff8e8',x,y,z+.05);if(c)for(const e of[-1,1])put(g,rb(w*.48,h+.14,.08,.03),c,x+e*(w*.76+.02),y,z+.04);put(g,box(w+.34,.09,.24),'#e7d3ae',x,y-h/2-.12,z+.08)}
function kapi(g,x,y,z,c){put(g,rb(1.15,1.95,.14,.05),'#d8bf97',x,y+.95,z);put(g,rb(.88,1.75,.12,.05),c,x,y+.88,z+.06);for(const e of[-1,1])put(g,box(.32,.62,.05),'#ffffff',x+e*.2,y+1.22,z+.12).userData.c.set(c).multiplyScalar(1.25);put(g,k2,'#f0c860',x+.3,y+.85,z+.15,0,0,0,.05);put(g,rb(1.4,.14,.5,.04),'#d9cbb0',x,y+.05,z+.25)}
/* gövde ve dallar uzayda büyütülür (efekt.js dallar), yapraklar dal uçlarına oturur */
const iskelet={},Yu=new T.Vector3(0,1,0);
function agac(g,x,z,s=1,c=['#5f9150','#75a75d','#8bba6a']){const t=Math.floor(hash(x*5+z*3)*3)*41,N=iskelet[t]??=dallar(t),y=yeni(x,0,z,0,g);y.scale.setScalar(s);const f=new T.Vector3();
 N.forEach((n,i)=>{if(!i)return;const a=N[n.a];f.copy(n.p).sub(a.p);const l=f.length(),m=put(y,cy(.035+.026*Math.sqrt(n.n),.035+.026*Math.sqrt(a.n),l*1.12,5),'#8a6140',(n.p.x+a.p.x)/2,(n.p.y+a.p.y)/2,(n.p.z+a.p.z)/2);m.quaternion.setFromUnitVectors(Yu,f.normalize())});
 let k=0;const uc=N.filter(n=>n.uc),sec=[];for(const n of uc)if(sec.every(q=>q.p.distanceTo(n.p)>.7)&&sec.length<7)sec.push(n);for(const n of sec.sort((a,b)=>a.p.y-b.p.y)){const q=.66+.2*hash(k+t);kume(y,n.p.x*.98,n.p.y+.05,n.p.z*.98,q,q*.8,q,c[Math.min(2,Math.floor(k++/sec.length*3))],96,.22)}}
function selvi(g,x,z,s=1){put(g,cy(.09,.13,.6,7),'#7a5230',x,.3,z);const y0=.45;for(const[y,r,h]of[[.75,.5,.75],[1.6,.47,.8],[2.45,.37,.75],[3.2,.24,.65]])kume(g,x+(hash(y+x)-.5)*.06,y0+y*s,z,r*s,h*s,r*s,y>2?'#5a9155':'#4a7f4b',80,.2);put(g,KON(.1*s,.6*s,6),'#5f985a',x,y0+3.95*s,z)}
const camK={},camG=t=>camK[t]??=(()=>{const P=[],N=[],C=[],n=22;for(let k=0;k<2;k++)for(let i=0;i<n;i++){const a=(i+k*.5+.35*(hash(i+t*31+k*7)-.5))/n*PI*2,r=(k?.74:1)*(.86+.2*hash(i*3+t+k)),w=.2,y0=k?.62:.42,y1=(k?.12:-.02)+.1*hash(i+t*5),c=Math.cos(a),z=Math.sin(a),l=.8+.3*hash(i*7+t);const A=[c*.08,y0+.42,z*.08],B=[c*r*.62-z*w,y1+.2,z*r*.62+c*w],D=[c*r*.62+z*w,y1+.2,z*r*.62-c*w],E=[c*r,y1,z*r],F=[c*r*.62,y1+.3,z*r*.62];const m=[c*.7,.65,z*.7];for(const[q,q1,q2,l1,l2,l3]of[[A,B,F,.55,.95,.9],[A,F,D,.55,.9,.95],[F,B,E,.9,.95,1.3],[F,E,D,.9,1.3,.95]]){P.push(...q,...q1,...q2);for(let u=0;u<3;u++)N.push(...m);C.push(l1*l,l2*l,l3*l)}}return ucg(P,N,C)})();
function cam(g,x,z,s=1){put(g,cy(.1*s,.18*s,1*s,8),'#6b4a35',x,.5*s,z);for(let i=0;i<5;i++){const r=(1.32-i*.24)*s;put(g,KON(r*.62,1.05*s,8),'#1f4238',x,(1.02+i*.6)*s,z,0,i);put(g,camG(i%3),['#2f6650','#34705a','#3a7a60','#438768','#4d9472'][i],x,(.62+i*.6)*s,z,0,i*1.3+x,0,r,1.25*s,r)}}
function tasDuvar(g,L,z=1.75,h=.55){let x=-L/2;tohum(5);while(x<L/2-.05){const w=Math.min(.55+rnd()*.45,L/2-x);for(let k=0;k<2;k++)put(g,rb(w-.04,h/2-.03,.42,.07),['#cdbb9b','#bda988','#d8c8aa','#c4b293'][Math.floor(rnd()*4)],x+w/2+(k?-.08:0),h/4+k*h/2,z);x+=w}put(g,rb(L,.12,.52,.05),'#e4d5b8',0,h+.05,z)}
function cit(g,L,z,c='#fbf4e4',n=5){for(let i=0;i<n;i++){const x=-L/2+(i+.5)*L/n;put(g,rb(.17,1.05,.14,.05),c,x,.52,z)}for(const y of[.38,.78])put(g,rb(L,.12,.08,.03),c,0,y,z)}
const cim=(g,L,c='#8fb862',d=1.1)=>put(g,rb(L,.16,d,.07),c,0,.05,1.9-d/2+.05);
function ekin(g,x,z,w,d,c=['#d9a63a','#e6b94c']){put(g,box(w,.3,d),'#a87f35',x,.12,z);const P=[],N=[],C=[],n=Math.round(w*d*13);for(let i=0;i<n;i++){const X=x+(hash(i+7)-.5)*w,Z=z-d/2+(Math.floor(hash(i+91)*d/.42)+.5)*.42+(hash(i+33)-.5)*.2,h=.62+.26*hash(i+51),e=(hash(i+77)-.5)*.2,b=.055,a=(hash(i+13)-.5)*1.2,ca=Math.cos(a)*b,sa=Math.sin(a)*b;const l=.82+.3*hash(i+15);P.push(X-ca*.35,.2,Z-sa*.35,X+ca*.35,.2,Z+sa*.35,X+e*.6,h,Z, X+e*.5-ca,h-.05,Z-sa,X+e*.5+ca,h-.05,Z+sa,X+e,h+.24,Z);for(let q=0;q<6;q++){N.push(0,.8,.6);C.push(q<2?.55:q<3?.9*l:q<5?l:1.25*l)}}put(g,ucg(P,N,C),c[0]);const K=P.slice(),M=[];for(let i=0;i<P.length;i+=9)M.push(P[i+3],P[i+4],P[i+5],P[i],P[i+1],P[i+2],P[i+6],P[i+7],P[i+8]);put(g,ucg(M,N,C),c[1])}
/* --- köy --- (parça boyu 8) */
export function koy(i){const g=yeni(),L=8;cim(g,L);tasDuvar(g,L);
 if(i===0){put(g,rb(4.4,2.5,3,.08),'#fbf3e0',-.8,1.25,-1.6);put(g,rb(4.5,.55,3.1,.06),'#cbb897',-.8,.28,-1.6);kapi(g,-.8,.1,-.08,'#3f8496');pencere(g,-2.2,1.55,-.08,'#3f8496');pencere(g,.6,1.55,-.08,'#3f8496');cati(g,4.9,3.6,1.35,-.8,2.5,-1.6,'#cf6a48','#dd7b56');put(g,rb(.5,1.1,.5,.05),'#e9d9ba',.5,3.7,-2.2);put(g,rb(.62,.14,.62,.04),'#cf6a48',.5,4.28,-2.2);selvi(g,2.6,-1,1.05);selvi(g,3.4,-1.8,.9)}
 if(i===1){put(g,rb(3.8,4,3,.08),'#f8e6c6',.9,2,-1.9);put(g,rb(3.9,.6,3.1,.06),'#c4b08e',.9,.3,-1.9);kapi(g,.9,.1,-.38,'#a4623c');for(const e of[-1,1]){pencere(g,.9+e*1.25,1.6,-.38,'#7f9a58');pencere(g,.9+e*1.1,3.15,-.38,'#7f9a58')}put(g,rb(3.3,.14,.95,.04),'#a4744a',.9,2.42,.05);for(let k=0;k<8;k++)put(g,box(.08,.6,.08),'#b98556',-.6+k*.43,2.75,.45);put(g,rb(3.3,.1,.12,.04),'#a4744a',.9,3.08,.45);cati(g,4.4,3.6,1.3,.9,4,-1.9,'#c96042','#d87252');agac(g,-2.4,-.9,1.05)}
 if(i===2){ekin(g,0,-3.4,7.4,6.2);agac(g,2.7,.5,.72)}
 if(i===3){agac(g,-2.4,-1,1.15);agac(g,2.3,-2.2,1.35,['#6d9a55','#82ae61','#98c070']);put(g,cy(.72,.78,.85,16),'#cbb897',0,.42,-.4);put(g,cy(.55,.55,.06,16),'#4d7f92',0,.8,-.4);for(const e of[-1,1])put(g,rb(.14,1.7,.14,.04),'#8a5f3a',e*.78,1.2,-.4);cati(g,2.1,1.3,.55,0,2,-.4,'#cf6a48','#dd7b56')}
 return bit(g)}
/* --- çiftlik --- */
export function ciftlik(i){const g=yeni(),L=8;cim(g,L,'#86b85a');cit(g,L,1.7);
 if(i===0){put(g,rb(4.6,2.9,3.6,.06),'#c4503f',0,1.45,-2.6);for(let k=0;k<11;k++)put(g,box(.05,2.8,.05),'#a94233',-2.2+k*.44,1.45,-.78);put(g,rb(1.9,2.1,.12,.04),'#fff4e2',0,1.05,-.76);put(g,box(1.65,1.9,.1),'#a94233',0,1,-.72);for(const e of[-1,1])put(g,box(.12,2.35,.06),'#fff4e2',0,1,-.65,0,0,e*.72);cati(g,5.1,4.2,1.7,0,2.9,-2.6,'#6d5a50','#7d695d');put(g,rb(.9,.8,.1,.04),'#fff4e2',0,2.55,-.74);put(g,box(.7,.6,.1),'#4a3a34',0,2.55,-.7)}
 if(i===1){for(const[x,y,z]of[[-1.7,.62,-.8],[-.1,.62,-.8],[-.9,1.78,-.8],[1.9,.62,-1.6]]){put(g,cy(.62,.62,1.3,18),'#e8b94f',x,y,z,P2);for(const q of[.44,.26])put(g,to(q,.03,PI*2,16),'#c4933a',x,y,z+.66);put(g,cy(.63,.63,.08,18),'#c4933a',x,y,z,P2)}agac(g,2.6,-3.2,1.35)}
 if(i===2){agac(g,-1.9,-1.4,1.2);agac(g,2.1,-1,.95,['#6d9a55','#82ae61','#98c070'])}
 if(i===3){put(g,rb(2.6,1.5,1.8,.05),'#e2b36a',.2,1.15,-1.3);for(const e of[-1,1])for(const z of[-2,-.6])put(g,rb(.16,.5,.16,.04),'#8a5f3a',.2+e*1.1,.25,z);put(g,cy(.36,.36,.08,16),'#4a3a34',-.4,1.15,-.38,P2);pencere(g,.75,1.25,-.4,0,.5,.5);cati(g,3,2.3,.85,.2,1.9,-1.3,'#4f93a0','#62a5b1');put(g,rb(.6,.07,1.5,.03),'#a4744a',-.4,.42,.2,.5);selvi(g,3,-1.6,1)}
 return bit(g)}
/* --- sahil: solda kabinler, sağda deniz --- */
const palG=(()=>{let q;return()=>q??=(()=>{const P=[],N=[],C=[],m=11,f=u=>[u*1.75,.42*Math.sin(u*2.1)-.95*u*u];for(let i=0;i<m;i++){const u=.06+i/m*.9,[x,y]=f(u),[x2,y2]=f(u+.1),L=.52*Math.sin(Math.min(1,u*1.25+.22)*PI)**.7+.06;for(const e of[-1,1]){const a=[x,y,0],b=[x2,y2,0],c=[x+.42*L+.1,y-.3*L-.02,e*L];const t=e>0?[a,c,b]:[a,b,c],l=(i%2?.92:1.12)*(e>0?1:.9);for(const v of t){P.push(...v);N.push(.1,.95,e*.25);C.push(v===c?l*1.12:l*.8)}for(const v of[t[0],t[2],t[1]]){P.push(...v);N.push(.1,.35,-e*.2);C.push(l*.62)}}}return ucg(P,N,C)})()})();
function palmiye(g,x,z,s=1){for(let i=0;i<9;i++)put(g,cy(.115*s,.165*s,.42*s,9),i%2?'#96714c':'#ab855c',x+Math.sin(i*.2)*.42*s,(.2+i*.4)*s,z,0,0,-.12);const tx=x+.46*s,ty=3.72*s;for(let i=0;i<11;i++){const a=i*2.4+x;put(g,palG(),['#4f9f55','#62b25e','#3f8c4c'][i%3],tx,ty,z,0,a,i>6?.55:.12,s*(i>6?.8:1))}for(const a of[0,2.1,4.2])put(g,k1,'#7a4f2e',tx+Math.cos(a)*.17*s,ty-.16*s,z+Math.sin(a)*.17*s,0,0,0,.15*s)}
export function sahilSol(i){const g=yeni(),L=7;put(g,rb(L,.2,.5,.06),'#f6ead0',0,.08,1.75);
 if(i<2)for(const e of[-1,1]){const x=e*1.6,c=[['#e8776a','#4fa3b5'],['#e9b44c','#6fae8a']][i][(e+1)/2];put(g,rb(2.3,2.5,2.2,.06),'#fdf6e6',x,1.35,-.9);for(let k=0;k<4;k++)put(g,box(.29,2.42,.05),c,x-.86+k*.575,1.35,.22);put(g,rb(.85,1.8,.12,.04),'#fff',x,1,.26);put(g,rb(.68,1.65,.12,.04),c,x,.95,.3);put(g,k2,'#fff',x+.22,.95,.38,0,0,0,.05);cati(g,2.7,2.7,.95,x,2.6,-.9,c,c);put(g,box(2.4,.12,.7),'#d9b98a',x,.1,.6)}
 if(i===2){palmiye(g,-2,-.6,1.15);palmiye(g,2,-1.8,1.35);put(g,rb(1,.18,2.1,.06),'#fff',.2,.4,-.2,.1);put(g,rb(.9,.1,1.6,.04),'#4fa3b5',.2,.52,-.1,.1);put(g,rb(.9,.1,.8,.04),'#4fa3b5',.2,.78,-1.05,-.75)}
 if(i===3){put(g,rb(3,1.1,1.6,.08),'#e8776a',0,.6,-.6);put(g,rb(3.2,.14,1.8,.05),'#fff',0,1.2,-.6);for(const e of[-1,1])put(g,cy(.06,.06,1.6,8),'#fff',e*1.4,2,-.1);for(let k=0;k<6;k++)put(g,box(.55,.1,2),k%2?'#fff':'#e8776a',-1.375+k*.55,2.85,-.5,.16);put(g,KON(.3,.75,12),'#d9a05a',0,3.35,-.2,PI);put(g,k1,'#fff3e0',0,3.85,-.2,0,0,0,.36);put(g,k1,'#f4a7b5',0,4.18,-.2,0,0,0,.27);palmiye(g,3,-1.6,1.1)}
 return bit(g)}
export function sahilSag(i){const g=yeni(),L=7;for(let k=0;k<4;k++)put(g,rb(.2,1.1,.2,.06),'#b98f62',-L/2+(k+.5)*L/4,.5,1.65);for(let k=0;k<4;k++)put(g,k1,'#d9b98a',-L/2+(k+.5)*L/4,1.08,1.65,0,0,0,.15);for(const y of[.5,.88])put(g,rb(L,.09,.09,.03),'#f3e6cc',0,y,1.65);
 if(i===0){put(g,k1,'#fdf6e6',0,.12,-4,0,0,0,2,.55,.9);put(g,k1,'#d9604f',0,-.02,-4,0,0,0,2.06,.45,.95);put(g,cy(.07,.07,3.6,8),'#a4744a',.1,2,-4);const s=new T.Shape([new T.Vector2(0,0),new T.Vector2(1.7,0),new T.Vector2(0,3)]);put(g,new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false}),'#fffaf0',.2,.7,-4);put(g,new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false}),'#4fa3b5',0,.8,-3.95,0,PI,0,.6,.75,1)}
 if(i===1){put(g,DOD,'#b7a994',-1,.05,-1.4,0,1,0,.9,.55,.7);put(g,DOD,'#c6b9a4',.6,0,-2.2,0,2,0,.7,.45,.6)}
 return bit(g)}
export function deniz(){const g=yeni();for(const[x,w,c]of[[7.1,4.6,'#35b8c4'],[11.5,5,'#1c93bd'],[41.5,56,'#136a9f']])put(g,new T.PlaneGeometry(w,90,1,30),c,x,.02,-33,-P2);put(g,new T.PlaneGeometry(1.4,90,1,30),'#e6cf9c',4.1,.03,-33,-P2);return pisir(g)}
/* --- dağ --- */
export function dag(i){const g=yeni(),L=7;cim(g,L,'#8aa261');for(const e of[-1,0,1])put(g,cy(.13,.15,.95,8),'#7d5a3c',e*2.4,.45,1.65);for(const y of[.42,.78])put(g,cy(.1,.1,L,8),y>.5?'#a67c52':'#946b45',0,y,1.65,0,0,P2);
 if(i<2){cam(g,-2.2,-.6,1.15);cam(g,.4,-1.8,1.5);cam(g,2.6,-.4+i*-.6,1);if(i)put(g,DOD,'#a3949a',-.7,.45,.3,0,1,0,.75,.6,.6)}
 if(i===2){put(g,DOD,'#93838c',.4,1.3,-1.8,.2,.4,0,2.4,2,1.8);put(g,DOD,'#a99aa1',-1.5,.7,-.5,1,0,.4,1.1,.95,.9);put(g,DOD,'#b7a9ae',2.2,.5,-.3,0,2,0,.8,.65,.7);cam(g,-2.7,-2.2,1.35)}
 if(i===3){put(g,rb(3.8,2.2,2.8,.05),'#a9743f',.2,1.2,-1.8);for(let k=0;k<7;k++)put(g,cy(.17,.17,4,8),k%2?'#b98350':'#9c6a39',.2,.32+k*.31,-.38,0,0,P2);kapi(g,.2,.1,-.24,'#5c7f56');pencere(g,1.4,1.4,-.24,'#5c7f56',.55,.6);pencere(g,-1,1.4,-.24,'#5c7f56',.55,.6);cati(g,4.4,3.5,1.6,.2,2.3,-1.8,'#5f7f78','#6f918a');cam(g,-2.9,-1.6,1.4)}
 return bit(g)}
/* --- şehir --- (parça boyu 6) */
/* neon tabela: koyu pano, çevresinde ışıklı boru, ortada dükkânın işareti */
export const NEON=['#ff4a5e','#2fe0ea','#ffb02e','#7dff6a','#c26bff'];
function neon(g,i,z){const c=NEON[i],y=3.22,b=(w,h,x,Y)=>yak(put(g,rb(w,h,.07,.03),c,x,Y,z+.09),2);put(g,rb(3.5,.8,.12,.08),'#2b2a3a',0,y,z);b(3.3,.06,0,y+.31);b(3.3,.06,0,y-.31);b(.06,.62,-1.63,y);b(.06,.62,1.63,y);
 yak(put(g,k2,c,0,y,z+.1,0,0,0,.01),2,2.3);for(const e of[-1,1])yak(put(g,k2,c,e*1.15,y,z+.1,0,0,0,.01),2,1.7);
 if(i===0)for(const e of[-1,1])yak(put(g,to(.13,.035,PI*2,12),c,e*.2,y,z+.09),2);
 if(i===1){yak(put(g,to(.17,.035,PI,10),c,0,y+.04,z+.09,0,0,PI),2);b(.4,.06,0,y+.05);b(.06,.12,-.07,y+.18);b(.06,.12,.09,y+.18)}
 if(i===2)for(let k=0;k<5;k++)yak(put(g,rb(.06,.36,.06,.02),c,0,y,z+.09,0,0,k*PI/5),2);
 if(i===3){b(.36,.06,0,y);b(.06,.36,0,y)}
 if(i===4)for(const e of[-1,1]){yak(put(g,k2,c,e*.09,y+.06,z+.09,0,0,0,.11,.11,.05),2);yak(put(g,rb(.06,.26,.05,.02),c,e*.08,y-.07,z+.09,0,0,-e*.8),2)}
 for(const e of[-1,1])for(let k=0;k<3;k++)b(.34,.05,e*(.72+k*.02),y+.14-k*.14)}
export function sehir(i){const g=yeni(),L=6,h=[7.4,8.8,6.6,9.4,7.9][i],c=['#d98f73','#ecd3a2','#8fb0be','#d9a9a0','#e6bd7a'][i],c2=['#e4493c','#2f8fa0','#f0a52e','#5c9f58','#8a62a8'][i],fz=-.35;
 put(g,rb(L,.22,2.35,.06),'#d6d0c3',0,.08,.75);put(g,rb(L,.26,.24,.06),'#f3eee2',0,.1,1.86);for(let k=0;k<4;k++)put(g,box(.03,.02,2),'#bdb6a7',-2.25+k*1.5,.2,.7);
 put(g,rb(L-.06,h,3.4,.06),c,0,h/2,fz-1.7);put(g,rb(L+.02,.34,3.8,.08),'#fbf4e4',0,h,fz-1.65);put(g,rb(L+.02,.16,.26,.04),'#fbf4e4',0,2.75,fz+.08);
 /* dükkân katı */
 put(g,rb(L-.5,2.3,.14,.04),'#fbf4e4',0,1.4,fz+.02);for(const x of[-1.75,1.75]){yak(put(g,box(1.75,1.55,.1),'#ffd98c',x,1.45,fz+.08),1);put(g,box(.06,1.55,.14),'#fbf4e4',x,1.45,fz+.1);put(g,box(1.75,.4,.12),c2,x,.5,fz+.09)}put(g,rb(1.05,2,.14,.04),c2,0,1.15,fz+.08);yak(put(g,box(.7,1.2,.1),'#ffd98c',0,1.45,fz+.13),1);neon(g,i,fz+.24);
 for(let k=0;k<6;k++){put(g,box(.84,.08,1.15),k%2?'#fffaf0':c2,-2.1+k*.84,2.42,fz+.62,.38);put(g,box(.84,.22,.06),k%2?'#fffaf0':c2,-2.1+k*.84,2.12,fz+1.15)}
 /* katlar */
 for(let y=3.75,n=0;y<h-.7;y+=1.65,n++)for(let k=0;k<3;k++){pencere(g,-1.9+k*1.9,y,fz+.02,0,1.14,1.06);if((n+k+i)%3===0){put(g,rb(1.45,.12,.62,.04),'#fbf4e4',-1.9+k*1.9,y-.72,fz+.32);for(let q=0;q<6;q++)put(g,box(.05,.42,.05),'#51606a',-2.52+k*1.9+q*.25,y-.46,fz+.58);put(g,box(1.4,.06,.07),'#51606a',-1.9+k*1.9,y-.24,fz+.58)}}
 /* kaldırım ağacı ya da lamba */
 if(i%2){put(g,rb(.95,.5,.95,.08),'#b98f6b',0,.38,1.05);put(g,box(.8,.04,.8),'#4a3426',0,.63,1.05);agac(g,0,1.05,.82)}else{put(g,cy(.14,.18,.5,8),'#46525b',0,.4,1.35);put(g,cy(.06,.08,3.9,8),'#46525b',0,2.1,1.35);put(g,rb(.1,.1,.9,.03),'#46525b',0,4,1.7);yak(parla(put(g,k1,'#fff2c4',0,3.85,2.1,0,0,0,.2),1.5),2,2.6)}
 return bit(g)}
export function ufukSehir(){const g=yeni();for(let i=0;i<34;i++){const h=1.5+hash(i)*4+(i%6===2?2.5:0),w=2.6+hash(i+40)*1.6,x=-62+i*3.8,z=-66-(i%3)*3,r=['#a9c4d8','#b9cfde','#9dbad0'][i%3];put(g,box(w,h+30,4),r,x,h/2-19,z);put(g,box(w+.2,.25,4.2),'#d3e2ec',x,h-4,z);if(i%3===0)put(g,box(1.1,1.2,1.1),'#c9dbe6',x,h-3.3,z)}return pisir(g)}
/* --- düğün --- (parça boyu 6) */
function sandalye(g,x,z){put(g,rb(.56,.1,.56,.04),'#fffaf2',x,.55,z);put(g,rb(.56,.75,.09,.05),'#fffaf2',x,.98,z-.25);for(const a of[-1,1])for(const b of[-1,1])put(g,cy(.035,.035,.55,6),'#e9d6b0',x+a*.22,.27,z+b*.22);put(g,rb(.6,.2,.13,.05),'#d8b25e',x,1,z-.25)}
export function dugun(i){const g=yeni(),L=6;put(g,rb(L,.14,.4,.05),'#f7e3b4',0,.04,1.75);
 for(let k=0;k<4;k++)for(const z of[.55,-.65])sandalye(g,-2.1+k*1.4,z);
 /* fenerli direk ve kumaş */
 put(g,cy(.3,.36,.26,14),'#fbf1e2',-3,.13,1.45);put(g,cy(.08,.1,3.1,10),'#fbf1e2',-3,1.6,1.45);put(g,k1,'#4f8f6a',-3,3.05,1.45,0,0,0,.36,.3,.36);yak(parla(put(g,k1,'#ffe3a0',-3,3.42,1.45,0,0,0,.24,.3,.24),2.3),.01,2);
 for(let k=0;k<9;k++){const u=(k+.5)/9,x=-3+u*L,y=2.75-Math.sin(u*PI)*.85;put(g,rb(.74,.4,.1,.05),k%2?'#fffaf0':'#f6ead6',x,y,1.45,0,0,-Math.cos(u*PI)*.42)}
 if(i===0){agac(g,-1.2,-3.4,1.35,['#336b57','#3f7d64','#4d8f72']);for(let k=0;k<14;k++){const a=k*2.4,y=1.9+k*.17,q=1.45*Math.sqrt(Math.max(.12,1-((y-3)/1.45)**2));yak(parla(put(g,k2,'#ffdf90',-1.2+Math.cos(a)*q,y,-3.4+Math.sin(a)*q,0,0,0,.09),2.8),.01,k%2?.7:0)}}
 if(i===1){put(g,cy(1.15,1.25,.95,22),'#fdf3f2',.6,.48,-3.2);put(g,cy(1.18,1.18,.06,22),'#fff',.6,.98,-3.2);put(g,cy(.1,.16,.5,10),'#f2cf76',.6,1.25,-3.2);put(g,k1,'#e98fa4',.6,1.68,-3.2,0,0,0,.42,.34,.42);for(const a of[.4,2.5,4.6])sandalye(g,.6+Math.cos(a)*1.75,-3.2+Math.sin(a)*1.5)}
 return bit(g)}
export function isikIp(){const g=yeni(),f=u=>5.6-.9*(1-(u/4)**2);for(let k=0;k<13;k++){const x=-4+k*.667,y=f(x);if(k)put(g,cy(.02,.02,.7,4),'#e9d6b0',x-.33,(y+f(x-.667))/2,0,0,0,P2+Math.atan2(y-f(x-.667),.667));yak(parla(put(g,k2,'#ffe3a0',x,y-.14,0,0,0,0,.12),2.8),.01,.75)}return pisir(g)}
/* --- ufuk --- */
/* sırtlı gürültüden dağ zinciri: kar yalnız doruklarda */
export function zincir(g,z,h,koyu,acik,kar,s=3){const n=84,W=150,q=new T.PlaneGeometry(W,1,n,7),p=q.attributes.position,K=[];for(let i=0;i<p.count;i++){const x=p.getX(i),v=p.getY(i)+.5,t=sirt(x*.045+20,s)*h,u=sirt(x*.13+9,s+5);p.setXYZ(i,x,-9+(t+9)*v+(v>.1&&v<.95?u*h*.12:0),z+(1-v)*9+(v<.98?(u-.4)*4:0))}q.computeVertexNormals();
 const o=q.toNonIndexed(),P=o.attributes.position;for(let i=0;i<P.count;i+=3){const y=(P.getY(i)+P.getY(i+1)+P.getY(i+2))/3;K.push([i,y])}for(const[ad,sec]of[[koyu,y=>y<h*.2],[acik,y=>y>=h*.2&&(!kar||y<h*.5)],[kar,y=>kar&&y>=h*.5]]){if(!ad)continue;const d=[];for(const[i,y]of K)if(sec(y))for(let k=0;k<3;k++)d.push(P.getX(i+k),P.getY(i+k),P.getZ(i+k));if(!d.length)continue;const m=new T.BufferGeometry();m.setAttribute('position',new T.BufferAttribute(new Float32Array(d),3));m.computeVertexNormals();put(g,m,ad)}}
export function ufukDag(){const g=yeni();zincir(g,-84,30,'#a98aa6','#bb9bb0','#fff1e8',3);zincir(g,-70,17,'#84688a','#96799a','',11);return pisir(g)}
export function ufukTepe(a,b,c,uzak){const g=yeni();if(uzak)zincir(g,-86,17,uzak,uzak,'',7);for(let i=0;i<8;i++)put(g,K,b,-50+i*14.5,-6,-76,0,0,0,15,11+hash(i)*3,5);for(let i=0;i<8;i++)put(g,K,a,-46+i*13,-5,-66,0,0,0,13,7+hash(i+20)*2,5);return pisir(g)}
/* --- zeminler: 512 piksel, yol boyunca 4,8 birimde bir yinelenir --- */
const Y=f=>tuval(512,512,f,1);
/* dikişsiz benek: üst ve alt kenarda iki kez çizilir */
const benek=(c,n,renk,a,b,g=[0,512])=>{for(let i=0;i<n;i++){const x=g[0]+rnd()*(g[1]-g[0]),y=rnd()*512,q=a+rnd()*(b-a);c.fillStyle=renk[Math.floor(rnd()*renk.length)];for(const d of[-512,0,512]){c.beginPath();c.ellipse(x,y+d,q,q*.62,rnd()*.0+i,0,7);c.fill()}}};
export const toprakYol=(P)=>Y(c=>{tohum(21);const q=c.createLinearGradient(0,0,512,0);[[0,P[1]],[.12,P[0]],[.24,P[1]],[.34,P[0]],[.5,P[2]],[.66,P[0]],[.76,P[1]],[.88,P[0]],[1,P[1]]].forEach(([k,r])=>q.addColorStop(k,r));c.fillStyle=q;c.fillRect(0,0,512,512);c.globalAlpha=.07;benek(c,90,['#fff','#7a4f2c'],16,48);c.globalAlpha=1;
 for(let i=0;i<15;i++){const x=40+rnd()*432,y=24+rnd()*464,w=9+rnd()*13;c.fillStyle='#0000001c';c.beginPath();c.ellipse(x+2,y+4,w,w*.66,0,0,7);c.fill();c.fillStyle=P[3+i%3];c.beginPath();c.ellipse(x,y,w,w*.62,0,0,7);c.fill();c.fillStyle='#ffffff30';c.beginPath();c.ellipse(x-w*.2,y-w*.2,w*.5,w*.22,0,0,7);c.fill()}
 for(const e of[0,1])benek(c,70,P.slice(6),8,20,e?[492,520]:[-8,20])});
export const tahta=()=>Y(c=>{tohum(33);const n=8,h=64;for(let i=0;i<n;i++){c.fillStyle=['#d8ab74','#cf9f68','#dfb580','#c99862','#d6a871'][i%5];c.fillRect(0,i*h,512,h);c.strokeStyle='#8a5f3828';c.lineWidth=2;for(let k=0;k<6;k++){const y=i*h+8+k*9+rnd()*4;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(150,y+rnd()*10-5,350,y+rnd()*10-5,512,y);c.stroke()}c.fillStyle='#6e4828';c.fillRect(0,i*h,512,5);c.fillStyle='#ffffff30';c.fillRect(0,i*h+5,512,4);for(const x of[26,256,486]){c.fillStyle='#6e4828';c.beginPath();c.arc(x,i*h+34,4,0,7);c.fill()}const s=(i*197)%400+60;c.fillStyle='#6e4828';c.fillRect(s,i*h,4,h)}});
export const asfalt=()=>Y(c=>{tohum(44);c.fillStyle='#63636a';c.fillRect(0,0,512,512);c.globalAlpha=.3;benek(c,700,['#6f6f75','#57575d','#7a7a80'],1,3);c.globalAlpha=1;c.fillStyle='#fbf7ea';for(const x of[186,326]){c.beginPath();c.roundRect(x-8,90,16,250,6);c.fill()}c.fillStyle='#f3c64a';for(const x of[18,484]){c.fillRect(x,0,10,512)}});
export const hali=()=>Y(c=>{c.fillStyle='#8a3043';c.fillRect(0,0,512,512);c.fillStyle='#92384b';for(let y=0;y<4;y++)for(let x=0;x<3;x++){const X=146+x*110,Y0=64+y*128;c.beginPath();c.moveTo(X,Y0-46);c.quadraticCurveTo(X+10,Y0-10,X+38,Y0);c.quadraticCurveTo(X+10,Y0+10,X,Y0+46);c.quadraticCurveTo(X-10,Y0+10,X-38,Y0);c.quadraticCurveTo(X-10,Y0-10,X,Y0-46);c.fill()}
 for(const e of[0,1]){const q=(x,w,r)=>{c.fillStyle=r;c.fillRect(e?512-x-w:x,0,w,512)};q(0,16,'#f0cf84');q(16,40,'#6b2234');q(56,7,'#f0cf84');c.fillStyle='#f0cf84';for(let y=0;y<8;y++){const x=e?476:36;c.beginPath();c.moveTo(x,y*64+12);c.lineTo(x+13,y*64+32);c.lineTo(x,y*64+52);c.lineTo(x-13,y*64+32);c.fill()}}});
/* otlak: beyaz zemin üstüne yumuşak lekeler, rengi malzeme verir */
export const cayir=()=>Y(c=>{tohum(55);c.fillStyle='#e9e9e2';c.fillRect(0,0,512,512);c.globalAlpha=.35;for(let i=0;i<46;i++){const x=rnd()*512,y=rnd()*512,q=26+rnd()*50;c.fillStyle=i%2?'#ffffff':'#c9cfb8';for(const dx of[-512,0,512])for(const dy of[-512,0,512]){c.beginPath();c.ellipse(x+dx,y+dy,q,q*.6,i,0,7);c.fill()}}c.globalAlpha=.5;for(let i=0;i<420;i++){const x=rnd()*512,y=rnd()*512;c.strokeStyle=i%2?'#b9c29f':'#fdfdf6';c.lineWidth=2.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd()*6-3,y-9-rnd()*6);c.stroke()}});
