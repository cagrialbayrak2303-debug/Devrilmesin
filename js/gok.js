/* Gökyüzü: bütün ışığın tek kaynağı. Aynı gök modeli dört yere verilir:
   1) arkadaki gök ve ufuk (kubbe), 2) sis ve uzakların rengi (SIS), 3) ortam ışığı ve yansıma (ortam), 4) güneşin/ayın yönü ve rengi.
   Dünya kıvrık olduğu için yolun bittiği yer gerçek ufkun altındadır; gök uEg açısıyla oraya indirilir. */
import {T,clamp} from './modeller.js?v=22';
export const KIV=.0022;
const V3=()=>({value:new T.Vector3()});
/* uZe tepe, uOr orta, uUf ufuk rengi (ekran renginde); uGun güneşin göründüğü yön; uT1..3 yakın, orta, uzak arka plan */
export const G={uZe:V3(),uOr:V3(),uUf:V3(),uGun:V3(),uGunR:V3(),uBi:V3(),uBg:V3(),uT1:V3(),uT2:V3(),uT3:V3(),uYr:V3(),uEg:{value:new T.Vector2(1,0)},uDon:{value:0},uTur:{value:0},uBul:{value:.5},uYil:{value:0},uDisk:{value:0}};
export const GOK=`uniform vec3 uZe,uOr,uUf,uGun,uGunR,uT1,uT2,uT3;uniform vec2 uEg;uniform float uDon,uTur;
float gh(float x){return fract(sin(x*91.7+3.1)*43758.5);}
float g1(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(gh(i),gh(i+1.),f);}
float gh2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float g2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(gh2(i),gh2(i+vec2(1,0)),f.x),mix(gh2(i+vec2(0,1)),gh2(i+1.),f.x),f.y);}
vec3 gokD(float e){return mix(mix(uUf,uOr,smoothstep(0.,.16,e)),uZe,smoothstep(.12,.8,e));}
/* güneşin ve ayın çevresindeki parıltı: Mie saçılması */
vec3 parilti(float mu){float g=.8;return clamp(uGunR*((1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.03+.12*pow(max(mu,0.),6.)),0.,.9);}
vec3 kat2(vec3 a,vec3 b){return 1.-(1.-a)*(1.-b);}
vec3 egik(vec3 r){return vec3(r.x,uEg.x*r.y-uEg.y*r.z,uEg.y*r.y+uEg.x*r.z);}
float sirt(float a){float t=0.,k=.55,w=1.;for(int o=0;o<5;o++){float n=1.-abs(g1(a)*2.-1.);n*=n*w;w=clamp(n*1.8,0.,1.);t+=n*k;k*=.5;a=a*2.07+17.3;}return t;}
/* tek doruk dizisi: n sıklık, H boy, W yarı en, kar 0..1. Işık soldan (uIsS) gelir */
vec4 doruk(vec4 o,float a,float e,float n,float H,float W,float t,vec3 k,float kar){float p=.0011,c=a*n+t,i=floor(c);for(int q=-2;q<=2;q++){float f=i+float(q),x=(c-f-.5-(gh(f+t)-.5)*.6)/n,h=H*(.55+.6*gh(f*1.7+t+4.)),w=h*W*(.8+.5*gh(f+t+8.)),kir=(abs(fract(x/w*3.1+gh(f+t))-.5)-.25)*h*.09+(g1(x/w*9.+f)-.5)*h*.07,y=h*(1.-abs(x)/w)+kir*smoothstep(0.,.25,abs(x)/w);if(e>y+p)continue;
 float in_=(h-e)/h,sr=(g1(in_*7.+f*3.)-.5)*w*.3*in_+w*.1*in_,l=smoothstep(.0016,-.0016,x-sr);float yv=abs(fract((x-sr)/w*2.3+in_*1.6+gh(f+2.))-.5)*2.;float l2=l>.5?1.-.1*step(.62,yv):.12*step(.7,yv);vec3 r=mix(k*.8,k*1.14,clamp(l*l2+(1.-l)*l2,0.,1.));
 float ks=.3+.13*abs(fract((x-sr)/w*3.7+gh(f))-.5)*2.+.05*g1(x/w*21.);r=mix(r,mix(mix(k,vec3(.62,.72,.95),.62),mix(k,vec3(1.,.985,.96),.86),l),kar*smoothstep(ks+.012,ks-.012,in_));
 r=mix(r,uUf,smoothstep(.45,1.,in_)*.42);o=mix(o,vec4(r,1.),smoothstep(p,-p,e-y));}return o;}
/* arka plan: üç kat, uzaklaştıkça göğün rengine karışır (hava perspektifi) */
vec4 arkaK(float a,float e){float p=.0011;vec4 o=vec4(uUf,0.);
 if(uTur<.5||uTur>3.5){float h2=.026+.017*sin(a*7.+1.2)+.012*g1(a*19.),ag=g1(a*150.)*.0035+g1(a*61.)*.004,h1=.007+.011*sin(a*11.+.6)+.006*g1(a*23.)+ag*smoothstep(.35,.6,g1(a*17.+3.));
  o=doruk(o,a,e,uTur>3.5?5.:4.2,uTur>3.5?.062:.088,2.1,3.7,uT3,0.);
  float tr=smoothstep(.4,.6,g2(vec2(a*26.,(h2-e)*120.))),cl=smoothstep(.55,.75,g2(vec2(a*70.,(h2-e)*230.+4.)));o=mix(o,vec4(uT2*(1.+.1*(tr-.5)-.16*cl),1.),smoothstep(p,-p,e-h2));
  o=mix(o,vec4(uT1*(.86+.3*g2(vec2(a*95.,e*260.)))*(1.-.18*smoothstep(.006,.0,h1-e)),1.),smoothstep(p,-p,e-h1));}
 else if(uTur<1.5){o=doruk(o,a,e,4.6,.15,1.25,1.3,uT3,1.);o=doruk(o,a,e,7.4,.075,1.35,9.1,uT2,.55);
  for(int q=0;q<3;q++){float f=float(q),c=a*(58.+f*23.)+f*.37+g1(a*31.+f)*1.6,ci=floor(c),cf=abs(fract(c)-.5)*2.,h1=.014-f*.005+.006*sin(a*13.+f)+(.006+.013*gh(ci+f*9.))*pow(1.-cf,1.25);o=mix(o,vec4(mix(uT1,uUf,.34-f*.17)*(.86+.22*gh(ci+.5+f)),1.),smoothstep(p,-p,e-h1));}}
 else if(uTur<2.5){float kr=smoothstep(.02,-.1,a),h3=(.018+.035*sirt(a*3.1+2.))*smoothstep(.1,-.16,a),h2=(.012+.016*sin(a*9.+3.)+.004*g1(a*120.))*kr;
  o=mix(o,vec4(uT3,1.),smoothstep(p,-p,e-h3)*step(.002,h3));o=mix(o,vec4(uT2*(.94+.12*g1(a*90.)),1.),smoothstep(p,-p,e-h2)*step(.002,h2));o=mix(o,vec4(mix(uT1*1.12,uT1*.86,smoothstep(-.004,.012,e)),1.),smoothstep(p,-p,e-.013)*smoothstep(-.09,-.03,a));}
 else{for(int i=0;i<3;i++){float f=float(i),n=i==0?34.:i==1?24.:17.,c=a*n+f*7.3,ci=floor(c),cf=fract(c),h=(i==0?.075:i==1?.045:.022)*(.55+.75*gh(ci+f*31.));float gen=.02+.1*gh(ci+f*13.);
   float ic=step(gen,cf)*step(gen,1.-cf);if(i==0)ic=1.;h*=ic;float an=step(.8,gh(ci+f*5.))*step(abs(cf-.5),.03)*.012;vec3 k=i==0?uT3:i==1?uT2:uT1;float ys=(cf<.5+.2*(gh(ci+.7)-.5))?1.06:.93;k*=ys;
   vec2 pc=vec2(cf*(i==2?9.:7.),e*(i==2?230.:330.)),pi2=floor(pc);vec2 pf=fract(pc);float cm=step(.25,pf.x)*step(pf.x,.75)*step(.3,pf.y)*step(pf.y,.75);float yan=step(.52,gh2(pi2+ci*3.+f*17.));
   k=mix(k,k*.9,cm*.7);k=mix(k,vec3(1.,.8,.46),cm*yan*uGece2*(i==0?.45:.8));o=mix(o,vec4(k,1.),smoothstep(p,-p,e-h-an)*ic);}}
 return o;}
/* ışınla görülen fon: gök, parıltı, arka plan (bulutsuz) */
vec3 arka(vec3 r){vec3 d=egik(r);float e=d.y,a=atan(d.x,-d.z)+uDon;vec3 c=gokD(e);vec4 k=arkaK(a,e);c=mix(c,mix(uUf,k.rgb,.35+.65*smoothstep(-.004,.03,e)),k.a);return kat2(c,parilti(dot(r,uGun))*(1.-.45*k.a));}
`;
/* zemin de dünyayla birlikte kıvrılır: yansıma için kıvrık normal ve yansıyan gök */
const YANSI=`vec3 kivN(vec3 n,float dd){float f=2.*${KIV}*max(0.,dd-9.),c=inversesqrt(1.+f*f);return vec3(n.x,c*n.y+f*c*n.z,c*n.z-f*c*n.y);}
vec3 gokYan(vec3 R){vec3 d=egik(R),y=egik(uGun);float e=max(d.y,0.),mu=dot(normalize(vec3(d.x,e,d.z)),y);return kat2(gokD(e),parilti(mu));}
`;
/* sis: yolun bittiği yerde her şey tam arkasındaki fona erir, kesik çizgi kalmaz */
export const SIS=`uniform float uGz,uT,uSis,uGece;
#define uGece2 uGece
`+GOK+YANSI+`float sisK(vec3 w,float d){float n=.5+.5*sin(w.x*.21+uT*.25+sin((w.z-uGz)*.13));float u=smoothstep(18.,58.,d);return clamp(u*.44+.56*smoothstep(53.,62.,d)+uSis*exp(-max(w.y,0.)*.32)*(1.-exp(-max(d-13.,0.)*.045))*(.62+.38*n),0.,1.);}
vec3 sisR(vec3 r,float d){vec3 y=kat2(uUf,parilti(dot(r,uGun)));if(d<50.)return y;return mix(y,arka(r),smoothstep(50.,60.,d));}
`;
const BULUT=`uniform vec3 uBi,uBg;uniform float uBul,uYil,uDisk;
float gurz(vec2 p){float s=0.,k=.5;for(int i=0;i<4;i++){s+=k*g2(p);p=p*2.07+vec2(3.7,9.1);k*=.5;}return s;}
/* x: örtü, y: yükseklik oranı */
vec2 obek(vec2 p,float n,float y0,float t){float c=p.x*n+t,i=floor(c);vec2 o=vec2(0.);for(int k=-1;k<=1;k++){float q=i+float(k),h=gh(q+n);if(h>uBul)continue;float w=.42+.4*gh(q+n+3.),bo=(.03+.05*gh(q+n+5.))*(4.5/n+.25),yb=y0+(gh(q+n+7.)-.5)*.03;vec2 u=vec2((c-q-.5-(gh(q+n+9.)-.5)*.5)/w,(p.y-yb)/bo);
 float s=-1.;for(int b=0;b<5;b++){float f=float(b),bx=(f-2.)*.34+(gh(q*3.+f)-.5)*.2,br=.36+.3*(1.-abs(f-2.)*.42)*(.6+.6*gh(q*5.+f));vec2 z=vec2(u.x-bx,(u.y-br*.55)*.9);s=max(s,1.-length(z)/br);}
 s+=(gurz(vec2(p.x*n*7.+q*3.,p.y*46.))-.47)*.5;s*=smoothstep(-.06,.12,u.y);if(s>o.x)o=vec2(s,u.y);}return o;}
vec3 gokY(vec3 d,vec3 gn){float e=d.y,a=atan(d.x,-d.z);vec3 c=gokD(e);float mu=dot(d,gn);
 if(uYil>0.&&e>0.){vec2 q=vec2(a*70.,e*70.),i=floor(q);float h=gh2(i);vec2 f=fract(q)-.5-(vec2(gh2(i+3.),gh2(i+7.))-.5)*.7;c+=vec3(.9,.95,1.)*uYil*step(.86,h)*smoothstep(.1+.06*gh2(i+5.),.0,length(f))*(.55+.45*sin(uT*2.+h*90.))*smoothstep(.02,.12,e);}
 if(uDisk>0.){float r=acos(clamp(mu,-1.,1.))/uDisk;vec3 dk=mix(vec3(1.),clamp(uGunR*1.6,0.,1.),.25);if(uYil>0.){vec3 x=normalize(cross(vec3(0.,1.,0.),gn)),y=cross(gn,x);vec2 m=vec2(dot(d,x),dot(d,y))/uDisk;float ma=g2(m*2.1+5.)*.6+g2(m*5.+1.)*.4;dk=vec3(1.,.97,.88)*(.84+.2*smoothstep(.35,.7,ma))*(1.-.25*r*r);}c=mix(c,dk,smoothstep(1.,.94,r));}
 if(uBul>0.&&e>.004){vec2 g=vec2(gn.x>0.?.012:-.012,.012);
  {vec2 p=vec2(a,e);float ince=smoothstep(.5,.78,gurz(vec2(a*2.6+uT*.002,e*15.+3.)))*smoothstep(.12,.3,e)*.35;c=mix(c,uBi,ince);}
  for(int k=0;k<2;k++){float n=k==0?7.:3.6,y0=k==0?.062:.135,t=uT*(k==0?.004:.007)+float(k)*5.3;vec2 p=vec2(a,e),o=obek(p,n,y0,t);float al=smoothstep(.04,.2,o.x);if(al>0.){vec2 o2=obek(p+g,n,y0,t);float is=clamp(.42+(o.x-o2.x)*2.4+o.y*.42,0.,1.);vec3 bc=mix(uBg,uBi,is);bc=mix(bc,uUf,k==0?.32:.1);c=mix(c,bc,al*.96);}}}
 return c;}
`;
export function kubbe(U){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,1,3,-1,1,-1,3,1]),3));
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,depthWrite:false,depthFunc:T.LessEqualDepth,vertexShader:`varying vec3 vR;void main(){vec4 q=inverse(projectionMatrix)*vec4(position.xy,1.,1.);vR=transpose(mat3(viewMatrix))*(q.xyz/q.w);gl_Position=vec4(position.xy,1.,1.);}`,
  fragmentShader:SIS+BULUT+`varying vec3 vR;void main(){vec3 r=normalize(vR),d=egik(r);float e=d.y,a=atan(d.x,-d.z)+uDon;vec3 c=e<-.02?uUf:gokY(d,egik(uGun));vec4 k=arkaK(a,e);c=mix(c,mix(uUf,k.rgb,.35+.65*smoothstep(-.004,.03,e)),k.a);c=kat2(c,parilti(dot(r,uGun))*(1.-.45*k.a));
c+=(gh2(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(c,1.);}`}));m.frustumCulled=false;m.renderOrder=-1;m.renderOrder=3;m.material.transparent=false;return m}
/* ortam ışığı: aynı göğün küçük bir küre haritası, alt yarısı zeminden seken ışık */
export function ortam(rn){const pm=new T.PMREMGenerator(rn),S=new T.Scene(),u={};for(const k in G)u[k]={value:G[k].value};for(const k of['uGz','uT','uSis','uGece'])u[k]={value:0};u.uIsik={value:new T.Vector3()};u.uKaz={value:1};u.uDoy={value:1};u.uEg={value:new T.Vector2(1,0)};u.uTur={value:9};
 S.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:u,vertexShader:'varying vec3 vR;void main(){vR=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:SIS+BULUT+`uniform vec3 uYr,uIsik;uniform float uKaz,uDoy;varying vec3 vR;void main(){vec3 d=normalize(vR);float mu=max(dot(d,uIsik),0.);vec3 g=gokY(vec3(d.x,max(d.y,0.),d.z),uIsik);g=pow(g,vec3(2.2));g=mix(vec3(dot(g,vec3(.3,.59,.11)))*vec3(1.04,1.,.95),g,uDoy);g+=pow(uGunR,vec3(2.2))*(pow(mu,5.)*.7+pow(mu,60.)*3.);vec3 y=pow(uYr,vec3(2.2))*.75;gl_FragColor=vec4(mix(y,g,smoothstep(-.12,.06,d.y))*uKaz,1.);}`})));
 const on={};return(ad,yon,kaz,doy)=>on[ad]??=(()=>{for(const k in G)if(k!=='uEg'&&k!=='uTur')u[k].value=G[k].value;u.uGece.value=0;u.uIsik.value.copy(yon);u.uDisk={value:0};u.uKaz.value=kaz;u.uDoy.value=doy;return pm.fromScene(S,0,.1,50,{size:64}).texture})()}

/* ---------- Saatler ----------
   az, yk: göründüğü yer (radyan, + sağ); is: ışığın geldiği yön. Güneş önde görünüyorsa ışık da önden gelir, gölge oyuncuya uzar */
const S0={
 gunduz:{ze:'#1f6fd0',or:'#5fb2ee',uf:'#d6eef6',gr:'#fff4d8',gk:.25,is:[-.5,.8,.44],ir:'#ffe9c4',ig:3.75,or2:1.05,bul:.62,bi:'#ffffff',bg:'#b9cfe6',disk:0},
 ikindi:{ze:'#3f78c4',or:'#7fb2dc',uf:'#f3d3a2',gr:'#ffc470',gk:.42,az:-.1,yk:.115,is:[-.42,.62,-.66],ir:'#ffdca0',ig:3.7,or2:1.1,bul:.38,bi:'#fff3d8',bg:'#c9a8b4',disk:.021},
 aksam:{ze:'#4b5aa6',or:'#ee9a78',uf:'#ffcf8c',gr:'#ffa648',gk:.82,az:-.055,yk:.075,is:[-.3,.52,-.8],ir:'#ffb873',ig:3.6,or2:1.05,bul:.6,bi:'#ffd9a8',bg:'#a5688c',disk:.026},
 alaca:{ze:'#141a4a',or:'#45468f',uf:'#d99a9c',gr:'#ffd9c0',gk:.35,az:.035,yk:.125,is:[.34,.66,-.66],ir:'#fff0de',ig:1.75,or2:1.15,bul:.45,bi:'#e9a3a6',bg:'#5b4a86',disk:.02,yil:.8,gece:1},
 gece:{ze:'#070d2b',or:'#16285c',uf:'#43598f',gr:'#a9bcff',gk:.35,az:.035,yk:.13,is:[.36,.64,-.68],ir:'#a8c0ff',ig:1.35,or2:.95,bul:.42,bi:'#5c70ac',bg:'#1c2c5e',disk:.021,yil:1,gece:1}};
const c1=new T.Color(),c2=new T.Color(),yaz=(u,h,k=1)=>{c1.set(h).getRGB(c2,T.SRGBColorSpace);u.value.set(clamp(c2.r*k,0,1),clamp(c2.g*k,0,1),clamp(c2.b*k,0,1))},karis=(u,h,o,k,b=1)=>{yaz(u,h,b);const x=u.value.clone();yaz(u,o);u.value.lerp(x,1-k)};
export const saat=(ad,vk)=>vk?['','aksam','gece'][vk]:ad==='dugun'?'alaca':ad==='dag'?'ikindi':'gunduz';
/* arka plan renkleri: gündüz tonu verilir, saatin ışığı ve sisi üstüne biner */
const FON={koy:[0,'#5f9a48','#8fb765','#7fa7bd'],tavuk:[0,'#5a9a3f','#8cbb58','#86aebd'],sahil:[2,'#2489b4','#5fa884','#8fbccb'],dag:[1,'#3f6b52','#7a86a0','#93a2c4'],carsi:[0,'#7d9c58','#b9b277','#a3b6bf'],sehir:[3,'#b3a797','#a9b6c4','#b7cbdc'],dugun:[4,'#38604f','#4c5f84','#66629c']};
export function saatKur(ad,vk){const s=S0[saat(ad,vk)],f=FON[ad],gc=s.gece,ak=saat(ad,vk)==='aksam';yaz(G.uZe,s.ze);yaz(G.uOr,s.or);yaz(G.uUf,s.uf);yaz(G.uGunR,s.gr,s.gk);yaz(G.uBi,s.bi);yaz(G.uBg,s.bg);G.uTur.value=f[0];G.uBul.value=s.bul;G.uYil.value=s.yil||0;G.uDisk.value=s.disk;
 const t=gc?(ad==='dugun'?.8:.34):ak?.72:1;karis(G.uT1,f[1],s.uf,gc?.12:.2,t);karis(G.uT2,f[2],s.uf,gc?.2:.38,t);karis(G.uT3,f[3],gc?s.or:s.uf,gc?.35:.42,t);if(gc||ak){for(const u of[G.uT1,G.uT2,G.uT3]){const q=ak?[1.02,.86,.86]:[.72,.86,1.3];u.value.set(u.value.x*q[0],u.value.y*q[1],u.value.z*q[2])}}
 return s}
