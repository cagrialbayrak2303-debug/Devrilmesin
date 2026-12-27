/* Müzik ve efektler. Dosyalar araclar/muzik.py ile üretilir; ses/ses.json döngü boylarını ve efektlerin yerini tutar. */
{
const S='?v=11';let ac,ana,mg,eg,J,ef,kay=0,calan=null,istek=null,rate=1,sus=false,mzk=true;const tampon={},son={};
const al=ad=>tampon[ad]??=fetch('ses/'+ad+'.mp3'+S).then(r=>r.arrayBuffer()).then(b=>new Promise((o,h)=>ac.decodeAudioData(b,o,h))).catch(()=>{delete tampon[ad];return null});
const uyan=()=>{try{
  if(!ac){ac=new(self.AudioContext||self.webkitAudioContext)();ana=ac.createGain();mg=ac.createGain();eg=ac.createGain();const k=ac.createDynamicsCompressor();k.threshold.value=-10;k.ratio.value=5;mg.connect(ana);eg.connect(ana);ana.connect(k).connect(ac.destination);mg.gain.value=.5;eg.gain.value=.85;ayar();
   fetch('ses/ses.json'+S).then(r=>r.json()).then(j=>{J=j;return al('efekt')}).then(b=>{if(!b)return;
    /* çözücüler dosyanın başına farklı boşluk ekler: baştaki işaret vuruşundan (0,1 sn) kayma bulunur */
    const d=b.getChannelData(0);let i=0;while(i<b.sampleRate*.25&&Math.abs(d[i])<.12)i++;kay=i<b.sampleRate*.25?i/b.sampleRate-.1:0;ef=b;if(istek)muzik(istek,true)}).catch(()=>{})}
  if(ac.state!=='running')ac.resume()}catch(e){}};
const ayar=(s=sus,m=mzk)=>{sus=s;mzk=m;if(!ac)return;ana.gain.setTargetAtTime(sus?0:1,ac.currentTime,.03);mg.gain.setTargetAtTime(mzk?.5:0,ac.currentTime,.1)};
/* aynı efekt çok sık gelirse üst üste binmez */
const cal=(ad,o={})=>{if(!ac||!ef||sus||!J.efekt[ad])return;const t=ac.currentTime;if(t-(son[ad]||0)<.045)return;son[ad]=t;const[b,d]=J.efekt[ad],k=ac.createBufferSource(),g=ac.createGain();k.buffer=ef;k.playbackRate.value=o.hiz||1;g.gain.value=o.ses||1;k.connect(g).connect(eg);k.start(t+(o.sonra||0),Math.max(0,b+kay-.004),d+.05);
 if(o.kis&&mzk){mg.gain.cancelScheduledValues(t);mg.gain.setTargetAtTime(.16,t,.02);mg.gain.setTargetAtTime(.5,t+.35,.3)}};
/* dosyanın başında ve sonunda döngünün devamı var: dikiş duyulmaz */
const muzik=async(ad,zorla)=>{if(ad===istek&&!zorla)return;istek=ad;if(!ac||!J)return;const b=ad&&await al(ad);if(istek!==ad)return;const t=ac.currentTime;
 if(calan){calan.g.gain.setTargetAtTime(0,t,.18);calan.k.stop(t+1);calan=null}
 if(!b)return;const k=ac.createBufferSource(),g=ac.createGain();k.buffer=b;k.loop=true;k.loopStart=.25;k.loopEnd=.25+J.dongu[ad];k.playbackRate.value=rate;g.gain.value=0;g.gain.setTargetAtTime(1,t,.25);k.connect(g).connect(mg);k.start(t,.25);calan={k,g}};
const tempo=r=>{if(Math.abs(r-rate)<.004)return;rate=r;if(calan)calan.k.playbackRate.setTargetAtTime(r,ac.currentTime,.4)};
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
self.Ses={uyan,cal,muzik,tempo,ayar,durum:()=>({hazir:!!ef,kay,istek,calan:!!calan,rate,durum:ac&&ac.state})};
}
