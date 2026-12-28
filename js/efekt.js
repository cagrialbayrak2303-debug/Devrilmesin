/* Görüntü efektleri. Tam ekran geçiş (post-processing) yok: hepsi malzemenin içinde ya da tek çizimlik katmanda, telefon akıcı kalsın.
   Kural bilmez; uc.js kurar ve her karede besler. */
import {T,PI,clamp,hash} from './modeller.js?v=22';

/* ---------- Ortak değerler ----------
   uB yol kıvrımı, uGz gidilen yol, uT zaman, uGece ışıkların yanma oranı, uYag ıslaklık,
   uGun güneşin yönü, uGunR güneş çevresinin rengi, uSis alçak sis, uRim kenar ışığı */
export const U={uB:{value:0},uGz:{value:0},uT:{value:0},uGece:{value:0},uYag:{value:0},uGun:{value:new T.Vector3(0,0,-1)},uGunR:{value:new T.Color()},uSis:{value:0},uSisR:{value:new T.Color()},uRim:{value:new T.Color()},uSag:{value:new T.Color()},uSek:{value:new T.Color()},uTon:{value:new T.Color()},uRz:{value:1},uOda:{value:0},
 uNe:{value:Array.from({length:32},()=>new T.Color())},uI0:{value:0}};
const BUK='float dd=max(0.,-mvPosition.z-9.);mvPosition.x+=uB*dd*dd;mvPosition.y-=.0016*dd*dd;';
/* hacimli sis: yere yakın yoğun, yavaşça dalgalanır; güneşe bakınca Mie saçılmasıyla (Henyey-Greenstein) parlar */
const SIS=`uniform float uGz,uT,uSis;uniform vec3 uGun,uGunR,uSisR;
float sisK(vec3 w,float d){float n=.5+.5*sin(w.x*.21+uT*.25+sin((w.z-uGz)*.13));return clamp(smoothstep(34.,74.,d)+uSis*exp(-max(w.y,0.)*.32)*(1.-exp(-max(d-13.,0.)*.045))*(.62+.38*n),0.,1.);}
vec3 sisR(vec3 w){float mu=dot(normalize(w-cameraPosition),uGun),g=.72;vec3 m=clamp(uGunR*(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.075,0.,.55);return 1.-(1.-uSisR)*(1.-m);}
`;

/* Camın arkasındaki oda: gerçek oda yok, bakış ışını hayali bir kutunun duvarlarına uzatılır (interior mapping).
   Şehirde cepheler 6 birimde bir, pencereler 1,9 arayla, katlar 1,65 yüksek */
const ODA=`float oH(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
vec3 odaR(vec3 w,float yan,float gece){vec3 I=normalize(w-cameraPosition);float sl=(uGz-w.z)/6.-(yan>0.?.5:0.)+.5,ev=floor(sl),q=(fract(sl)-.5)*6.,wi=floor(q/1.9+.5),u=q-wi*1.9;
bool dk=w.y<2.9;float kt=dk?-1.:floor((w.y-2.925)/1.65),v=dk?w.y-.2:w.y-2.925-kt*1.65,H=dk?2.7:1.65,R=dk?2.6:1.7;
vec2 no=vec2(ev*7.+wi+yan*31.,kt*3.+ev);float a=oH(no),b=oH(no+9.7),d=max(I.x*yan,.03),s=-I.z,y=I.y;s=abs(s)<.001?.001:s;y=abs(y)<.001?.001:y;
float tz=R/d,tx=((s>0.?.95:-.95)-u)/s,ty=((y>0.?H:0.)-v)/y,t=min(tz,min(tx,ty));float pu=u+s*t,pv=v+y*t,pd=d*t;
vec3 dv=dk?mix(vec3(.95,.8,.55),vec3(.8,.9,.85),b):a<.33?vec3(.86,.66,.48):a<.66?vec3(.6,.74,.72):vec3(.86,.6,.56),r;
if(t==tz){r=dv;if(dk){float rf=step(.5,fract(pv*1.7)*1.);r=mix(r*.8,.45+.5*vec3(oH(floor(vec2(pu*7.,pv*1.7))+no),oH(floor(vec2(pu*7.,pv*1.7))+no+3.),oH(floor(vec2(pu*7.,pv*1.7))+no+6.)),rf*step(pv,2.2)*.8);}
 else{vec2 tb=abs(vec2(pu-(b-.5)*.8,pv-1.02));r=mix(r,vec3(.98,.94,.84),step(max(tb.x-.27,tb.y-.2),0.));r=mix(r,mix(vec3(.3,.5,.62),vec3(.85,.5,.3),a),step(max(tb.x-.21,tb.y-.14),0.));
  vec2 kn=vec2(abs(pu+(b-.5)*.5)-.52,pv-.52);r=mix(r,mix(vec3(.62,.25,.22),vec3(.24,.42,.5),b),step(max(kn.x,kn.y),0.));
  if(b>.62){vec2 in2=vec2(pu-.5*sin(uT*.35+a*40.),pv);float ad=min(length((in2-vec2(0.,.98))*vec2(1.,.9))-.12,max(abs(in2.x)-.17,in2.y-.86));r=mix(r,vec3(.16,.12,.14),smoothstep(.03,0.,ad));}}}
else if(t==ty)r=y>0.?vec3(.97,.92,.82):mix(vec3(.55,.36,.22),vec3(.44,.28,.18),step(.5,fract(pu*3.)));
else{r=dv*.7;vec2 dl=vec2(pd-.95,pv-.55);r=mix(r,mix(vec3(.42,.2,.12),vec3(.16,.3,.36),b),step(max(abs(dl.x)-.42,abs(dl.y)-.55),0.));vec2 tb=abs(vec2(pd-.4,pv-1.12));r=mix(r,vec3(.95,.9,.78),step(max(tb.x-.17,tb.y-.17),0.));r=mix(r,mix(vec3(.75,.3,.2),vec3(.2,.45,.4),a),step(max(tb.x-.12,tb.y-.12),0.));}
float lm=exp(-2.2*length(vec3(pu,pv-H*.86,pd-R*.5)));float ac=dk?1.:step(.3,oH(no+.37));vec3 isik=mix(vec3(1.,.6,.2),vec3(.3,.5,1.),step(.86,a)*(.75+.25*sin(uT*9.+sin(uT*5.)*3.)));
vec3 c=r*(vec3(.4,.43,.47)*(1.-.72*gece)*exp(-pd*.55)+isik*ac*gece*(.75+2.6*lm));
if(!dk){float on=.3/d;vec2 k=vec2(u+s*on+(b-.5)*.5-.12*sin(uT*.4+a*40.),v+y*on);if(b>.6&&on<t){float ad=min(length((k-vec2(0.,1.))*vec2(1.,.9))-.13,max(abs(k.x)-.2,k.y-.86));c=mix(c,vec3(.1,.06,.09)+.05*ac,smoothstep(.03,0.,ad));}
 float pe=abs(u)-(.3+.2*oH(no+5.1))+.03*sin(v*9.);vec3 pr=a<.4?vec3(.9,.35,.25):a<.7?vec3(.95,.8,.5):vec3(.35,.6,.6);pr*=.8+.2*sin(u*60.);if(oH(no+2.2)>.35)c=mix(c,pr*(.5*(1.-.7*gece)+isik*ac*gece*.75),smoothstep(0.,.02,pe));}
return c;}
`;
/* ---------- Malzeme eki: kıvrım, yanan ışıklar, Fresnel kenar ışığı, sis ---------- */
export function isle(m){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
 s.vertexShader='uniform float uB,uT,uRz,uGz;attribute float isik;varying float vIs;varying vec3 vWP;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
vIs=isik;vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vWP=(modelMatrix*wq).xyz;
#ifdef USE_COLOR
/* rüzgâr: yol kenarındaki yapraklar (yeşil köşeler) yükseldikçe daha çok salınır */
if(uRz>0.&&abs(vWP.x)>4.4&&vWP.y>.9&&color.g>color.r*1.12&&color.g>color.b*1.12){float rf=vWP.x*.8+(vWP.z-uGz)*.45,ry=min(vWP.y-.9,3.)*.045*uRz;vec3 sl=vec3(sin(uT*1.7+rf)+.45*sin(uT*4.1+rf*2.3),.25*sin(uT*3.3+rf*3.),cos(uT*1.3+rf*1.4)*.6)*ry;mvPosition.xyz+=(viewMatrix*vec4(sl,0.)).xyz;}
#endif
${BUK}gl_Position=projectionMatrix*mvPosition;`);
 s.fragmentShader='uniform float uGece,uOda;uniform vec3 uRim,uSek,uTon;varying float vIs;varying vec3 vWP;\n'+SIS+ODA+s.fragmentShader
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
#ifdef USE_COLOR
if(vIs>.01)totalEmissiveRadiance+=(vIs>1.5?vColor.rgb*1.9:vec3(1.,.62,.24)*1.25*vIs)*uGece;
#endif`)
  .replace('#include <opaque_fragment>',`
#ifdef USE_COLOR
if(uOda>.5&&vIs>.02&&vIs<1.5&&abs(vWP.x)>5.2&&vFogDepth<52.&&abs(inverseTransformDirection(normal,viewMatrix).x)>.7){float yn=vWP.x>0.?1.:-1.;vec3 I=normalize(vWP-cameraPosition);float F=(.05+.42*pow(1.-saturate(abs(I.x)),4.))*(1.-.7*uGece);outgoingLight=mix(outgoingLight,mix(odaR(vWP,yn,uGece),uSisR*(.9-.55*uGece),F),smoothstep(52.,38.,vFogDepth));}
#endif
{float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=uRim*fr*(.25+diffuseColor.rgb)*(.35+.65*saturate(normal.y+.35));
/* seken ışık: güneşin vurduğu zeminin rengi, yere yakın ve aşağı bakan yüzeylere yansır */
float ay=inverseTransformDirection(normal,viewMatrix).y;outgoingLight+=diffuseColor.rgb*uSek*saturate(.55-ay*.75)*exp(-max(vWP.y,0.)*.42);}
#include <opaque_fragment>`)
  .replace('#include <fog_fragment>',`gl_FragColor.rgb=mix(gl_FragColor.rgb,sisR(vWP),sisK(vWP,vFogDepth));
/* renk ayarı: canlılık, hafif karşıtlık, gölgeye soğuk ışığa sıcak ton */
{vec3 q=saturate(gl_FragColor.rgb);float l=dot(q,vec3(.3,.59,.11));q=mix(vec3(l),q,1.1);q=mix(q,q*q*(3.-2.*q),.16);gl_FragColor.rgb=saturate(q+uTon*(l-.42)*.22);}`)};return m}

/* ---------- Zemin: kabartma, pürüz, köşe karartması, ıslaklık ve yansıma ---------- */
/* Dokunun kendi deseninden ve dikişsiz gürültüden kabartma çıkarır. r,g: eğim, b: pürüz, a: su birikintisi */
export function detay(kaynak,{kabart=1,guru=.5,puruz=.8}={}){const n=256,k=document.createElement('canvas');k.width=k.height=n;const c=k.getContext('2d',{willReadFrequently:true});c.drawImage(kaynak,0,0,n,n);const p=c.getImageData(0,0,n,n).data;
 const val=(x,y,f)=>{const X=x/n*f,Y=y/n*f,i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,s=u*u*(3-2*u),t=v*v*(3-2*v),h=(a,b)=>hash((a%f)*7.3+(b%f)*131.7+f*17);return(h(i,j)*(1-s)+h(i+1,j)*s)*(1-t)+(h(i,j+1)*(1-s)+h(i+1,j+1)*s)*t};
 const Y=new Float32Array(n*n),S=new Float32Array(n*n);for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){const l=(p[i*4]*.3+p[i*4+1]*.59+p[i*4+2]*.11)/255;let f=0,a=.5;for(const q of[8,16,32,64]){f+=a*val(x,y,q);a*=.5}Y[i]=l*kabart+f*guru;S[i]=val(x,y,3)*.65+val(x,y,7)*.35}
 const o=new Uint8Array(n*n*4),w=(x,y)=>Y[((y+n)%n)*n+(x+n)%n];for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){const dx=w(x+1,y)-w(x-1,y),dy=w(x,y+1)-w(x,y-1),j=((n-1-y)*n+x)*4;o[j]=clamp(128-dx*420,0,255);o[j+1]=clamp(128-dy*420,0,255);o[j+2]=clamp((puruz+(.55-Y[i])*.35)*255,40,255);o[j+3]=S[i]*255}
 const t=new T.DataTexture(o,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
/* m.userData: b bulanma (bir karede kayan yol), d kabartma dokusu, g kabartma gücü, yol: asıl yol mu */
export function zemin(m,yol){isle(m);const q=m.onBeforeCompile,u=m.userData;u.b={value:0};u.d={value:null};u.g={value:1};
 m.onBeforeCompile=s=>{q(s);s.uniforms.uK=u.b;s.uniforms.uD=u.d;s.uniforms.uG=u.g;
  s.fragmentShader=(yol?'#define YOL\n':'')+`uniform float uK,uG,uYag,uI0;uniform sampler2D uD;uniform vec3 uNe[32],uSag;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
`+s.fragmentShader
  .replace('#include <map_fragment>',`vec4 zk=vec4(0.),dt=vec4(0.);for(int i=0;i<6;i++)zk+=texture2D(map,vMapUv+vec2(0.,(float(i)-2.5)*.1667*uK));diffuseColor*=zk*.16667;
for(int i=0;i<2;i++)dt+=texture2D(uD,vMapUv+vec2(0.,(float(i)-.5)*.5*uK));dt*=.5;vec2 eg=(dt.rg-.5)*2.*uG/(1.+uK*9.);float su=0.;
#ifdef YOL
diffuseColor.rgb*=1.-.34*smoothstep(2.7,3.75,abs(vWP.x));
if(uYag>.01){su=uYag*smoothstep(.44,.68,dt.a+.12*smoothstep(1.2,3.4,abs(vWP.x)));diffuseColor.rgb*=1.-uYag*.5;eg*=1.-su*.92;
/* damla halkaları: her karede bir halka, çember uzaklık alanıyla (SDF) çizilir */
vec2 pz=vec2(vWP.x,vWP.z-uGz)*1.5,hc=floor(pz);float tz=uT*1.7+h2(hc)*7.;vec2 mr=fract(pz)-.5-(vec2(h2(hc+floor(tz)),h2(hc+floor(tz)+9.))-.5)*.5;float yr=length(mr),fz=fract(tz),hl=smoothstep(.05,.0,abs(yr-fz*.3))*(1.-fz)*step(.62,h2(hc+floor(tz)+3.));eg+=mr/max(yr,.02)*hl*1.1*uYag*step(-24.,vWP.z);}
#endif`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(dt.b*roughness*1.12,.05,1.),.34,uYag*.6);roughnessFactor=mix(roughnessFactor,.07,su);')
  .replace('#include <normal_fragment_maps>','vec3 nW=normalize(vec3(eg.x,1.,-eg.y));normal=normalize((viewMatrix*vec4(nW,0.)).xyz);')
  .replace('#include <opaque_fragment>',`
#ifdef YOL
/* yansıma: bakış ışını yandaki cephelere uzatılır, oradaki ışık bulunur (ekran uzayı yansımasının hafif karşılığı) */
if(uYag>.01){vec3 I=normalize(vWP-cameraPosition),R=reflect(I,normalize(vec3(eg.x*.5,1.,-eg.y*.5)));float yn=R.x>0.?1.:-1.,ts=(yn*5.6-vWP.x)/(abs(R.x)<.02?.02*yn:R.x),hy=R.y*ts,hz=vWP.z+R.z*ts,uz=uGz-hz;
float sl=uz/6.-(yn>0.?.5:0.)+.5,si=floor(sl),ic=fract(sl);int ix=int(clamp((si-uI0)*2.+(yn>0.?1.:0.),0.,31.));vec3 ne=uNe[ix];
float ka=smoothstep(.1,.24,ic)*smoothstep(.9,.76,ic);
vec3 yc=vec3(0.);yc+=ne*7.*ka*smoothstep(1.8,3.,hy)*smoothstep(5.2,3.3,hy);yc+=vec3(1.,.6,.25)*1.1*ka*smoothstep(.1,.8,hy)*smoothstep(2.9,1.9,hy);
yc+=vec3(1.,.66,.3)*.5*smoothstep(3.8,4.6,hy)*smoothstep(9.,7.5,hy)*smoothstep(.25,.4,fract(ic*3.))*smoothstep(.8,.65,fract(ic*3.))*step(.45,h2(vec2(si,floor(ic*3.)+yn)));
float F=.16+.84*pow(1.-saturate(dot(-I,vec3(0.,1.,0.))),4.);yc*=smoothstep(-62.,-44.,hz);yc+=uSag*max(smoothstep(6.,13.,hy),smoothstep(-44.,-62.,hz))*.8;outgoingLight+=yc*F*uYag*mix(.75,2.3,su);}
#endif
#include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>'zemin'+(yol?1:0);return m}

/* ---------- Deniz: akış haritası (flow map) ----------
   Dalga kabartması iki evrede kayar, evreler birbirine karışır; akıntı kıyıya doğru döner */
export function denizM(m){isle(m);const q=m.onBeforeCompile,n=64,o=new Uint8Array(n*n*4);for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){const a=x/n*PI*2,b=y/n*PI*2;o[i]=128+58*Math.sin(b*2+Math.sin(a));o[i+1]=128+58*Math.cos(a*2+Math.sin(b*2));o[i+3]=255}
 const ak=new T.DataTexture(o,n,n);ak.wrapS=ak.wrapT=T.RepeatWrapping;ak.magFilter=ak.minFilter=T.LinearFilter;ak.needsUpdate=true;
 const k=document.createElement('canvas');k.width=k.height=256;const c=k.getContext('2d');c.fillStyle='#777';c.fillRect(0,0,256,256);for(let i=0;i<150;i++){const x=hash(i)*256,y=hash(i+300)*256,r=8+hash(i+600)*20;for(const dx of[-256,0,256])for(const dy of[-256,0,256]){const z=c.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);z.addColorStop(0,i%2?'#ffffff55':'#00000055');z.addColorStop(1,'#00000000');c.fillStyle=z;c.fillRect(x+dx-r,y+dy-r,2*r,2*r)}}
 const dl=detay(k,{kabart:1.1,guru:.2});m.onBeforeCompile=s=>{q(s);s.uniforms.uAk={value:ak};s.uniforms.uD={value:dl};s.fragmentShader='uniform sampler2D uAk,uD;uniform vec3 uSag;vec2 dEg;\n'+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
vec2 du=vec2(vWP.x,vWP.z-uGz)*.11,yo=(texture2D(uAk,du*.35).rg-.5)*.7+vec2(-.32,.05);float p1=fract(uT*.22),p2=fract(uT*.22+.5);
dEg=(mix(texture2D(uD,du+yo*p1).rg,texture2D(uD,du+.37+yo*p2).rg,abs(1.-2.*p1))-.5)*2.;
/* sığ suda kum görünür: bakış dalga eğimiyle kırılır, dipte ışık ağı oynar */
if(vWP.x>6.35){vec2 kr=vec2(vWP.x,vWP.z-uGz)+dEg*.55;float dr=smoothstep(6.3,8.3,vWP.x+dEg.x*.6),ag=pow(1.-abs(sin(kr.x*2.6+sin(kr.y*1.9+uT*.9))*sin(kr.y*2.3+sin(kr.x*2.1-uT*.7))),5.);vec3 kum=vec3(.7,.66,.5)*(.78+.1*sin(kr.x*7.+kr.y*2.))+vec3(.55,.6,.45)*ag*.55;diffuseColor.rgb=mix(kum*mix(vec3(.62,.95,.92),vec3(.2,.72,.8),smoothstep(6.4,7.8,vWP.x)),diffuseColor.rgb,dr);}
float k2=vWP.x-7.7-.4*sin((vWP.z-uGz)*.4-uT*.5)-.3*sin(uT*.9+1.2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.4*(1.-smoothstep(0.,.18,abs(k2)+dEg.y*.5))*step(6.6,vWP.x));
float kp=vWP.x-6.6-.28*sin((vWP.z-uGz)*.55+uT*.8)-.35*sin(uT*.9);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.85*(1.-smoothstep(.0,.5,abs(kp)+dEg.x*.35))+.12*smoothstep(.6,.9,dEg.y+dEg.x)*step(6.8,vWP.x));`)
  .replace('#include <normal_fragment_maps>','if(vWP.x>6.4)normal=normalize((viewMatrix*vec4(normalize(vec3(dEg.x,1.35,-dEg.y)),0.)).xyz);')
  .replace('#include <opaque_fragment>','{float F=.05+.95*pow(1.-saturate(dot(normal,normalize(vViewPosition))),4.);if(vWP.x>6.4)outgoingLight=mix(outgoingLight,uSag,F*.6);}\n#include <opaque_fragment>')};
 m.customProgramCacheKey=()=>'deniz';return m}

/* ---------- Tek çizimlik katmanlar ---------- */
const kat=(g,o)=>{const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,...o,uniforms:{...U,...o.uniforms}}));m.frustumCulled=false;return m};
const kare=()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);g.instanceCount=0;return g};
const dizi=(g,ad,n,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(n*k),k);a.setUsage(T.DynamicDrawUsage);g.setAttribute(ad,a);return a.array};
const RENK='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

/* Işık taşması (bloom): her ışığın çevresinde yumuşak hale */
export function haleler(n=260){const g=kare(),a=dizi(g,'aP',n,4),b=dizi(g,'aC',n,3),m=kat(g,{blending:T.AdditiveBlending,vertexShader:`uniform float uB;attribute vec4 aP;attribute vec3 aC;varying vec2 vU;varying vec3 vC,vWP;varying float vD;void main(){vU=position.xy;vC=aC;vWP=aP.xyz;vec4 mvPosition=viewMatrix*vec4(aP.xyz,1.);${BUK}vD=-mvPosition.z;mvPosition.xy+=position.xy*aP.w;mvPosition.z+=.35;gl_Position=projectionMatrix*mvPosition;}`,
  fragmentShader:SIS+`varying vec2 vU;varying vec3 vC,vWP;varying float vD;void main(){float r=length(vU),h=max(0.,1.-r);h=h*h*h*.55+.5*exp(-r*r*26.);gl_FragColor=vec4(vC*h*(1.-sisK(vWP,vD))*(.22+.78*smoothstep(46.,14.,vD)),1.);${RENK}}`});m.renderOrder=6;let i=0;
 return{m,bas(){i=0},ekle(x,y,z,s,c,k=1){if(i>=n||z>9)return;a.set([x,y,z,s],i*4);b.set([c.r*k,c.g*k,c.b*k],i*3);i++},bit(){g.instanceCount=i;m.visible=i>0;g.attributes.aP.needsUpdate=g.attributes.aC.needsUpdate=true}}}

/* Dokunma gölgesi (ambient occlusion): yere değen her şeyin dibi yumuşakça koyulaşır. Biçim yuvarlak köşeli kutunun uzaklık alanı */
export function dipler(n=90){const g=kare(),a=dizi(g,'aP',n,4),b=dizi(g,'aQ',n,2),m=kat(g,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:`uniform float uB;attribute vec4 aP;attribute vec2 aQ;varying vec2 vU,vH;varying float vA;void main(){vH=aP.zw;vU=position.xy*(aP.zw+.55);vA=aQ.x;vec4 mvPosition=viewMatrix*vec4(aP.x+vU.x,.014,aP.y+vU.y,1.);${BUK}gl_Position=projectionMatrix*mvPosition;}`,
  fragmentShader:`varying vec2 vU,vH;varying float vA;void main(){float r=min(min(vH.x,vH.y),.45);vec2 q=abs(vU)-vH+r;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r;float k=1.-smoothstep(-.35,.5,d);gl_FragColor=vec4(.06,.035,.05,k*k*vA);}`});m.renderOrder=1;let i=0;
 return{m,bas(){i=0},ekle(x,z,w,d,k=.6){if(i>=n)return;a.set([x,z,w,d],i*4);b.set([k,0],i*2);i++},bit(){g.instanceCount=i;g.attributes.aP.needsUpdate=g.attributes.aQ.needsUpdate=true}}}

/* Çim: tek üçgenlik yapraklardan öbekler, rüzgârı ekran kartı hesaplar. Yol boyunca 64 birimde bir yinelenir */
export function cimen(n=1500){const g=new T.InstancedBufferGeometry(),p=[],Y=7;for(let i=0;i<Y;i++){const a=hash(i+3)*PI,x=(hash(i+11)-.5)*.34,z=(hash(i+23)-.5)*.3,w=.035+.02*hash(i+31),e=(hash(i+41)-.5)*.24,h=.65+.35*hash(i+51),c=Math.cos(a)*w,s=Math.sin(a)*w;p.push(x-c,0,z-s,x+c,0,z+s,x+e,h,z+e*.5)}g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));const o=new Float32Array(n*4);for(let i=0;i<n;i++){const e=i%2?1:-1,on=hash(i+.5)<.3;o.set([e*(on?3.42+hash(i+70)*.24:4.15+hash(i+90)**1.6*3.6),hash(i+110)*64,on?.2+hash(i+130)*.12:.32+hash(i+150)*.3,hash(i+170)],i*4)}g.setAttribute('aP',new T.InstancedBufferAttribute(o,4));g.instanceCount=n;
 return kat(g,{transparent:false,depthWrite:true,side:2,uniforms:{uC1:{value:new T.Color()},uC2:{value:new T.Color()},uSagK:{value:1}},vertexShader:`uniform float uB,uGz,uT,uSagK;attribute vec4 aP;varying float vY,vR,vD;varying vec3 vWP;void main(){vec3 q=position;vY=q.y;vR=aP.w;float z=-(mod(aP.y-uGz,64.)-5.),ru=sin(uT*2.1+aP.x*.9+(aP.y)*.45)+.5*sin(uT*4.3+aP.y*1.7);q.xz*=1.+aP.w;q.y*=aP.z;q.x+=ru*.075*vY*vY;vWP=vec3(aP.x*uSagK+q.x,q.y,z+q.z);if(uSagK<0.)vWP=vec3(-abs(aP.x)-q.x,q.y,z+q.z);vec4 mvPosition=viewMatrix*vec4(vWP,1.);${BUK}vD=-mvPosition.z;gl_Position=projectionMatrix*mvPosition;}`,
  fragmentShader:SIS+`uniform vec3 uC1,uC2;varying float vY,vR,vD;varying vec3 vWP;void main(){vec3 c=mix(uC1,uC2,vY*(.75+.45*vR));gl_FragColor=vec4(c,1.);${RENK}gl_FragColor.rgb=mix(gl_FragColor.rgb,sisR(vWP),sisK(vWP,vD));}`})}

/* Yağmur: ince çizgiler, konumu ekran kartında döner */
export function yagmur(n=520){const g=kare(),o=dizi(g,'aP',n,4);for(let i=0;i<n;i++)o.set([(hash(i)-.5)*15,hash(i+500)*13,hash(i+900)*38,.7+hash(i+1300)*.6],i*4);g.instanceCount=n;const m=kat(g,{blending:T.AdditiveBlending,vertexShader:`uniform float uB,uT,uGz;attribute vec4 aP;varying float vA;void main(){float y=mod(aP.y-uT*17.*aP.w,13.),z=7.-mod(aP.z-uGz*.6-uT*2.,38.);vec4 mvPosition=viewMatrix*vec4(aP.x-y*.07,y,z,1.);${BUK}mvPosition.xy+=vec2(position.x*.0085+position.y*.03,position.y*.3*aP.w);vA=(position.y*.5+.5)*smoothstep(38.,12.,-mvPosition.z);gl_Position=projectionMatrix*mvPosition;}`,fragmentShader:`varying float vA;void main(){gl_FragColor=vec4(vec3(.62,.72,.95)*vA*.42,1.);${RENK}}`});m.renderOrder=7;return m}

/* Güneş ve ışık huzmeleri (god rays): güneşin çevresinde dönen gürültüden süzülür, öndeki binalar önünü keser */
export function huzme(){const g=new T.PlaneGeometry(2,2),m=kat(g,{blending:T.AdditiveBlending,uniforms:{uYer:{value:new T.Vector3()},uGuc:{value:0}},vertexShader:`uniform vec3 uYer;varying vec2 vU;void main(){vU=position.xy*vec2(34.,30.);vec4 p=viewMatrix*vec4(uYer,1.);p.xy+=vU;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`uniform float uT,uGuc;uniform vec3 uGunR;varying vec2 vU;float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*91.7)*43758.5),fract(sin((i+1.)*91.7)*43758.5),f);}
void main(){float r=length(vU),a=atan(vU.y,vU.x)+3.1416,s=n1(a*7.+uT*.06)*.6+n1(a*17.-uT*.09)*.4;s=smoothstep(.42,.85,s)*smoothstep(1.,7.,r);float d=max(0.,1.-r/30.);vec3 c=uGunR*(s*d*d*.34+.3*exp(-r*r*.02)+1.3*smoothstep(2.3,1.9,r));gl_FragColor=vec4(c*uGuc,1.);${RENK}}`});m.renderOrder=5;return m}

/* Kuş sürüsü (boids): ayrılma, hizalanma, toplanma; kanadı ekran kartı çırpar */
export function kuslar(n=13){const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,-.3, -.11,0,.12, .11,0,.12, 0,0,-.12, -.62,0,.1, 0,0,.12, 0,0,-.12, 0,0,.12, .62,0,.1, 0,0,.08, -.1,0,.34, .1,0,.34]),3));const a=dizi(g,'aP',n,4),b=dizi(g,'aV',n,4);g.instanceCount=n;
 const m=kat(g,{transparent:false,depthWrite:true,side:2,uniforms:{uC:{value:new T.Color('#fbfaf4')}},vertexShader:`uniform float uB,uT;attribute vec4 aP,aV;varying float vD,vK;varying vec3 vWP;void main(){vec3 f=normalize(aV.xyz),s=normalize(cross(vec3(0.,1.,0.),f)),y=cross(f,s);float k=abs(position.x)*step(.3,abs(position.x));vK=.72+.28*step(.3,abs(position.x));vec3 q=position*1.25;q.y+=k*sin(uT*11.+aP.w*6.)*.8;vWP=aP.xyz+s*q.x+y*q.y-f*q.z;vec4 mvPosition=viewMatrix*vec4(vWP,1.);${BUK}vD=-mvPosition.z;gl_Position=projectionMatrix*mvPosition;}`,fragmentShader:SIS+`uniform vec3 uC;varying float vD,vK;varying vec3 vWP;void main(){gl_FragColor=vec4(uC*vK,1.);${RENK}gl_FragColor.rgb=mix(gl_FragColor.rgb,sisR(vWP),sisK(vWP,vD)*.7);}`});
 const K=Array.from({length:n},(_,i)=>({p:new T.Vector3((hash(i)-.5)*6,6+hash(i+9),-30-hash(i+19)*6),v:new T.Vector3(2,0,hash(i+29)-.5)})),v=new T.Vector3(),h=new T.Vector3();
 return{m,adim(dt,t,git){if(dt<=0)return;h.set(Math.sin(t*.31)*6.5,6.1+Math.sin(t*.47),-31+Math.sin(t*.23)*8);
  for(const k of K){let c=0,mx=0,my=0,mz=0,ax=0,ay=0,az=0,sx=0,sy=0,sz=0;for(const q of K){if(q===k)continue;const d=k.p.distanceToSquared(q.p);if(d<30){c++;mx+=q.p.x;my+=q.p.y;mz+=q.p.z;ax+=q.v.x;ay+=q.v.y;az+=q.v.z;if(d<1.7){const w=1/(d+.1);sx+=(k.p.x-q.p.x)*w;sy+=(k.p.y-q.p.y)*w;sz+=(k.p.z-q.p.z)*w}}}
   if(c)k.v.add(v.set((mx/c-k.p.x)*.5+(ax/c-k.v.x)*.9+sx*3.2,(my/c-k.p.y)*.5+(ay/c-k.v.y)*.9+sy*3.2,(mz/c-k.p.z)*.5+(az/c-k.v.z)*.9+sz*3.2).multiplyScalar(dt));
   k.v.add(v.copy(h).sub(k.p).multiplyScalar(.55*dt));k.v.y*=1-.5*dt;k.v.clampLength(3.2,6.5);k.p.addScaledVector(k.v,dt)}
  K.forEach((k,i)=>{a.set([k.p.x,k.p.y,k.p.z,hash(i+77)*6],i*4);b.set([k.v.x,k.v.y,k.v.z,0],i*4)});g.attributes.aP.needsUpdate=g.attributes.aV.needsUpdate=true}}}

/* ---------- Kurdele (Verlet) ----------
   Yüke bağlı iki kurdele: her düğüm eski yeriyle ilerler, sonra aradaki ip boyu düzeltilir. Yük yattıkça savrulur */
export function kurdele(m,n=8,boy=.095){const g=new T.BufferGeometry(),p=new Float32Array(n*6),ix=[];g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));for(let i=0;i<n-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);const nr=new Float32Array(n*6);for(let i=0;i<n*2;i++)nr.set([0,.6,.8],i*3);g.setAttribute('normal',new T.BufferAttribute(nr,3));
 const o=new T.Mesh(g,m);o.frustumCulled=false;const D=Array.from({length:n},()=>({x:0,y:0,z:0,a:0,b:0,c:0}));let ilk=true;
 return{o,sifirla(){ilk=true},adim(X,Y,Z,dt,ruz,t,yon){if(ilk){ilk=false;D.forEach((d,i)=>{d.x=d.a=X;d.y=d.b=Y-i*boy;d.z=d.c=Z})}const h=Math.min(dt,.033),h2=h*h;
  if(h>0)for(let i=1;i<n;i++){const d=D[i],vx=(d.x-d.a)*.965,vy=(d.y-d.b)*.965,vz=(d.z-d.c)*.965;d.a=d.x;d.b=d.y;d.c=d.z;d.x+=vx+(yon*5+Math.sin(t*8+i*.9)*13)*h2;d.y+=vy+(-6+ruz*3.4+Math.sin(t*9+i)*3)*h2;d.z+=vz+ruz*16*h2;if(d.y<.05)d.y=.05}
  D[0].x=X;D[0].y=Y;D[0].z=Z;for(let k=0;k<6;k++)for(let i=1;i<n;i++){const a=D[i-1],b=D[i],x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,l=Math.hypot(x,y,z)||1e-4,f=(l-boy)/l*(i===1?1:.5);b.x-=x*f;b.y-=y*f;b.z-=z*f;if(i>1){a.x+=x*f;a.y+=y*f;a.z+=z*f}}
  for(let i=0;i<n;i++){const d=D[i],w=.075*(1-i/n*.6);p.set([d.x-w,d.y,d.z,d.x+w,d.y+.02,d.z],i*6)}g.attributes.position.needsUpdate=true}}}

/* ---------- Katı cisim (rigid body) ----------
   Düşen yük köşelerinden yere vurur, döner, sürtünür ve yan yatıp durur */
const r=new T.Vector3(),vp=new T.Vector3(),c1=new T.Vector3(),im=new T.Vector3(),dq=new T.Quaternion();
export function kati(b,dt,e){const[hx,hy,hz]=e,I=.42*(hx*hx+hy*hy+hz*hz),adim=Math.min(4,Math.max(1,Math.ceil(dt/.009))),h=dt/adim;
 for(let s=0;s<adim&&h>0;s++){b.v.y-=15*h;b.p.addScaledVector(b.v,h);dq.set(b.w.x*h*.5,b.w.y*h*.5,b.w.z*h*.5,0).multiply(b.q);b.q.set(b.q.x+dq.x,b.q.y+dq.y,b.q.z+dq.z,b.q.w+dq.w).normalize();let dal=0;
  for(let k=0;k<8;k++){r.set(k&1?hx:-hx,k&2?hy:-hy,k&4?hz:-hz).applyQuaternion(b.q);const y=b.p.y+r.y;if(y>=0)continue;dal=Math.max(dal,-y);vp.crossVectors(b.w,r).add(b.v);if(vp.y>=0)continue;
   const js=-(1+(vp.y<-1.5?.34:0))*vp.y/(1+(r.x*r.x+r.z*r.z)/I),t=Math.hypot(vp.x,vp.z),jt=t>1e-4?Math.min(.5*js,t*.3)/t:0;im.set(-vp.x*jt,js,-vp.z*jt);b.v.add(im);b.w.addScaledVector(c1.crossVectors(r,im),1/I)}
  b.p.y+=dal*.6;if(dal){b.w.multiplyScalar(1-1.6*h);b.v.x*=1-1.2*h;b.v.z*=1-1.2*h}}}

/* ---------- Dağ sırtları (ridged multifractal) ---------- */
const g1=(x,s)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return hash(i+s)*(1-u)+hash(i+1+s)*u};
export const sirt=(x,s)=>{let t=0,a=.55,f=1,w=1;for(let o=0;o<5;o++){let n=1-Math.abs(g1(x*f,s+o*37)*2-1);n*=n*w;w=clamp(n*1.8,0,1);t+=n*a;a*=.5;f*=2.07}return t};

/* ---------- Ağaç iskeleti (space colonization) ----------
   Dallar, taç içine serpilmiş noktalara doğru büyür; ulaşılan nokta silinir */
export function dallar(th){const V=(x,y,z)=>new T.Vector3(x,y,z),N=[],A=[];for(let i=0;i<70;i++){const u=hash(i+th)*PI*2,y=hash(i+th+80)*2-1,q=Math.cbrt(hash(i+th+160))*1.05,k=Math.sqrt(1-y*y);A.push(V(Math.cos(u)*k*q,2.15+y*q*.8,Math.sin(u)*k*q))}
 for(let i=0;i<5;i++)N.push({p:V(0,i*.27,0),a:i-1,n:0});
 for(let it=0;it<9&&A.length;it++){const ek=new Map();for(const a of A){let b=-1,d=1.7;N.forEach((n,i)=>{const k=n.p.distanceTo(a);if(k<d){d=k;b=i}});if(b>=0){const y=a.clone().sub(N[b].p).normalize();ek.has(b)?ek.get(b).add(y):ek.set(b,y)}}if(!ek.size)break;for(const[b,y]of ek)if(N.length<44)N.push({p:N[b].p.clone().addScaledVector(y.normalize(),.3),a:b,n:0});for(let i=A.length-1;i>=0;i--)if(N.some(n=>n.p.distanceTo(A[i])<.42))A.splice(i,1)}
 for(let i=N.length-1;i>0;i--){N[i].uc=!N[i].n;N[i].n=Math.max(1,N[i].n);if(N[i].a>=0)N[N[i].a].n+=N[i].n}return N}

/* ---------- Kıvılcım: para alınca, çarpınca ve turboda. Konum işlemcide, çizim tek seferde ---------- */
export function kivilcim(n=110){const g=kare(),a=dizi(g,'aP',n,4),b=dizi(g,'aV',n,4),l=[],m=kat(g,{vertexShader:`uniform float uB;attribute vec4 aP,aV;varying vec2 vU;varying float vR;void main(){vU=position.xy;vR=aV.w;vec4 mvPosition=viewMatrix*vec4(aP.xyz,1.);vec2 h=(viewMatrix*vec4(aV.xyz,0.)).xy;float z=length(h);vec2 y=z>.01?h/z:vec2(0.,1.);${BUK}mvPosition.xy+=y*position.y*aP.w*(1.+min(z*.35,3.))+vec2(y.y,-y.x)*position.x*aP.w;gl_Position=projectionMatrix*mvPosition;}`,
 fragmentShader:`varying vec2 vU;varying float vR;void main(){float d=max(0.,1.-length(vU));vec3 c=vR>1.5?vec3(1.,.2,.02):vec3(1.,.5,.03);gl_FragColor=vec4(mix(c,vec3(1.,.95,.6),smoothstep(.45,.9,d))*1.5,smoothstep(0.,.35,d));${RENK}}`});
 return{m,sac(k,x,y,z,hiz,tur=1,yay=1){for(let i=0;i<k&&l.length<n;i++){const u=Math.random()*PI*2,r=hiz*(.4+Math.random()*.7);l.push({x:x+(Math.random()-.5)*.2,y,z:z+(Math.random()-.5)*.2,a:Math.cos(u)*r*yay,b:r*(.5+Math.random()*.8),c:Math.sin(u)*r*yay+(yay<1?r:0),t:0,o:.28+Math.random()*.32,s:.07+Math.random()*.07,r:tur})}},
 adim(dt,yol){let q=0;for(let i=l.length-1;i>=0;i--){const p=l[i];p.t+=dt;if(p.t>p.o){l.splice(i,1);continue}p.b-=11*dt;p.x+=p.a*dt;p.y+=p.b*dt;p.z+=(p.c+yol)*dt;if(p.y<.04){p.y=.04;p.b=Math.abs(p.b)*.45}a.set([p.x,p.y,p.z,p.s*(1-p.t/p.o)],q*4);b.set([p.a,p.b,p.c+yol,p.r],q*4);q++}g.instanceCount=q;m.visible=q>0;if(q)g.attributes.aP.needsUpdate=g.attributes.aV.needsUpdate=true},sil(){l.length=0}}}
/* ---------- Rüzgârda savrulan birkaç yaprak: konumu ekran kartı hesaplar ---------- */
export function yaprak(n=22){const g=kare(),o=dizi(g,'aP',n,4);for(let i=0;i<n;i++)o.set([(hash(i+40)-.5)*17,.6+hash(i+540)*5.5,hash(i+940)*46,hash(i+1340)],i*4);g.instanceCount=n;const m=kat(g,{side:2,uniforms:{uC1:{value:new T.Color()},uC2:{value:new T.Color()}},vertexShader:`uniform float uB,uT,uGz;uniform vec3 uC1,uC2;attribute vec4 aP;varying vec2 vU;varying vec3 vC;void main(){vU=position.xy;vC=mix(uC1,uC2,aP.w);float f=aP.w*40.,x=mod(aP.x+uT*(.7+aP.w)+9.,18.)-9.,z=mod(aP.z+uGz+uT*.6,46.)-40.,y=aP.y+sin(uT*1.6+f)*.5;float a=uT*(2.+aP.w*2.)+f,b=uT*1.7+f*2.;vec3 u=vec3(cos(a),sin(a)*.5,sin(a)*.8),v=vec3(-sin(b)*.4,cos(b),.5);vec3 p=vec3(x,y,z)+(u*position.x*.13+v*position.y*.075);vec4 mvPosition=viewMatrix*vec4(p,1.);${BUK}gl_Position=projectionMatrix*mvPosition;}`,
 fragmentShader:`varying vec2 vU;varying vec3 vC;void main(){float d=abs(vU.y)-(1.-vU.x*vU.x)*.95;if(d>0.)discard;gl_FragColor=vec4(vC*(abs(vU.y)<.08?.8:1.),1.);${RENK}}`});return m}

/* ---------- Duman ve toz: yumuşak topaklar büyür, yükselir, dağılır ---------- */
export function duman(n=70){const g=kare(),a=dizi(g,'aP',n,4),b=dizi(g,'aC',n,4),l=[],m=kat(g,{vertexShader:`uniform float uB;attribute vec4 aP,aC;varying vec2 vU;varying vec4 vC;void main(){vU=position.xy;vC=aC;vec4 mvPosition=viewMatrix*vec4(aP.xyz,1.);${BUK}mvPosition.xy+=position.xy*aP.w;gl_Position=projectionMatrix*mvPosition;}`,
 fragmentShader:`uniform float uT;varying vec2 vU;varying vec4 vC;void main(){float r=length(vU),k=atan(vU.y,vU.x),s=.82+.09*sin(k*3.+vC.r*40.+uT*1.3)+.07*sin(k*5.-uT);float d=smoothstep(s,s*.25,r);if(d<.01)discard;vec3 c=vC.rgb*(.82+.3*smoothstep(-.6,.8,vU.y-vU.x*.4));gl_FragColor=vec4(c,d*vC.a);${RENK}}`});m.renderOrder=4;
 return{m,sac(k,x,y,z,o){for(let i=0;i<k&&l.length<n;i++)l.push({x:x+(Math.random()-.5)*(o.g||.4),y:y+Math.random()*.15,z:z+(Math.random()-.5)*(o.g||.4),a:(Math.random()-.5)*(o.h||1),b:(o.y||.8)*(.5+Math.random()),c:(Math.random()-.5)*(o.h||1),t:0,o:(o.o||.8)*(.7+Math.random()*.6),s:(o.s||.3)*(.7+Math.random()*.6),r:o.r,p:o.p||.5})},
 adim(dt,yol){let q=0;for(let i=l.length-1;i>=0;i--){const p=l[i];p.t+=dt;if(p.t>p.o){l.splice(i,1);continue}const f=Math.exp(-dt*2);p.a*=f;p.c*=f;p.b*=Math.exp(-dt);p.x+=p.a*dt;p.y+=p.b*dt;p.z+=(p.c+yol)*dt;const u=p.t/p.o;a.set([p.x,p.y,p.z,p.s*(.5+1.7*Math.sqrt(u))],q*4);b.set([p.r.r,p.r.g,p.r.b,p.p*Math.min(1,u*8)*(1-u)**1.3],q*4);q++}g.instanceCount=q;m.visible=q>0;if(q)g.attributes.aP.needsUpdate=g.attributes.aC.needsUpdate=true},sil(){l.length=0}}}
