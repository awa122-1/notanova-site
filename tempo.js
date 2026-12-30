/* Read-only tempo estimation. Adapted from practice.js; no chart generation or playback. */
(() => {
 'use strict';
 const STEP=10,MAX_BYTES=320*1024*1024;
 const unknown=()=>({bpm:0,confidence:0});
 const unit=x=>Math.min(1,Math.max(0,x));

 // 10 ms energy in three bands. Accumulate channel power separately so that
 // out-of-phase stereo does not disappear when converted to mono.
 function analyse(buffer){
  const count=Math.min(2,buffer.numberOfChannels),hop=Math.round(buffer.sampleRate*STEP/1000);
  // A central excerpt avoids most intros and long fade-outs and bounds CPU time.
  const total=Math.floor(buffer.length/hop),n=Math.min(total,4300),start=Math.floor((total-n)/2)*hop;
  const band=Array.from({length:3},()=>new Float32Array(n));
  const low=1-Math.exp(-2*Math.PI*180/buffer.sampleRate),mid=1-Math.exp(-2*Math.PI*1700/buffer.sampleRate);
  for(let ch=0;ch<count;ch++){
   let a=0,b=0;
   const pcm=buffer.getChannelData(ch);
   for(let i=0,j=start;i<n;i++){
    let l=0,m=0,h=0;
    for(let z=0;z<hop;z++,j++){
     const v=pcm[j];a+=low*(v-a);b+=mid*(v-b);
     l+=a*a;m+=(b-a)*(b-a);h+=(v-b)*(v-b)
    }
    band[0][i]+=l;band[1][i]+=m;band[2][i]+=h;
   }
  }
  const rms=new Float32Array(n),flux=new Float32Array(n),prefix=new Float64Array(n+1);
  let peak=0;
  for(let i=0;i<n;i++){
   rms[i]=Math.sqrt((band[0][i]+band[1][i]+band[2][i])/(hop*count));
   peak=Math.max(peak,rms[i])
  }
  if(!(peak>.00008))return unknown();
  // Positive spectral changes against a short envelope. Compression preserves
  // quiet phrases between loud sections without tracking the recording floor.
  const env=[0,0,0],boost=[1,1.3,2.3],level=19/(Math.sqrt(hop*count)*peak);
  for(let i=0;i<n;i++){
   for(let k=0;k<3;k++){
    const v=Math.log1p(level*boost[k]*Math.sqrt(band[k][i]));
    flux[i]+=Math.max(0,v-env[k]);env[k]+=(v-env[k])*(v>env[k]?.75:.26)
   }
   prefix[i+1]=prefix[i]+flux[i]
  }
  const hits=[];
  for(let i=3;i<n-3;i++){
   const x=flux[i];if(x<.085||rms[i]<.008*peak)continue;
   if(x<=flux[i-1]||x<flux[i+1]||x<flux[i-2]||x<flux[i+2])continue;
   const l=Math.max(0,i-62),r=Math.min(n,i+63),base=(prefix[r]-prefix[l])/(r-l);
   if(x<1.55*base+.035)continue;
   const strength=Math.min(8,x/(base+.13))*Math.sqrt(x);
   // Extend an onset across an adjacent 10 ms block split by the analysis hop.
   hits.push({i,t:(1000*hop/buffer.sampleRate)*(i-(flux[i-1]>.45*x?.5:0)),s:strength})
  }
  if(hits.length<6||hits.at(-1).t-hits[0].t<3200)return unknown();
  return tempo(hits,buffer.sampleRate/hop)
 }

 // A sparse interval histogram. Score period and its multiples without forcing
 // irregular attacks onto a grid. The grid is only used for emphasis and phrasing.
 function tempo(hits,fps){
  const bins=new Float64Array(416);
  for(let i=0;i<hits.length;i++){
   for(let j=i+1;j<hits.length;j++){
    const lag=hits[j].i-hits[i].i;if(lag>=bins.length)break;
    bins[lag]+=Math.sqrt(hits[i].s*hits[j].s)
   }
  }
  function weight(lag){
   let w=0;for(let k=Math.floor(lag)-2;k<=Math.ceil(lag)+2;k++)w+=bins[k]*Math.max(0,1-Math.abs(k-lag)/3);
   return w
  }
  let bpm=120,best=0;
  const scores=new Float64Array(2081);
  for(let j=600;j<=2080;j++){
   const q=600*fps/j;
   const score=(weight(q)+.72*weight(q*2)+.51*weight(q*3)+.35*weight(q*4))*(1-.07*Math.abs(Math.log2(j/1200)));
   scores[j]=score;
   if(score>best){best=score;bpm=j/10}
  }
  // A strong backbeat can score at half speed. Prefer the faster pulse only
  // when its off-beats also have comparable evidence.
  if(bpm*3<=208&&scores[Math.round(bpm*30)]>best*.91)bpm*=3;
  else if(bpm<=104&&scores[Math.round(bpm*20)]>best*.74)bpm*=2;
  else if(bpm<130&&scores[Math.round(bpm*15)]>best*.91)bpm*=1.5;
  // Correct sub-frame drift using phase agreement over the full recording.
  let guess=bpm,agreement=0;
  for(let j=-28;j<=28;j++){
   const b=guess+j/40,omega=2*Math.PI*b/60000;
   let s1=0,c1=0,s2=0,c2=0,s4=0,c4=0;
   for(const h of hits){
    const a=h.t*omega,s=Math.sin(a),c=Math.cos(a),w=Math.sqrt(h.s);
    const u=2*s*c,v=c*c-s*s;
    s1+=w*s;c1+=w*c;s2+=w*u;c2+=w*v;
    s4+=w*2*u*v;c4+=w*(v*v-u*u)
   }
   const fit=Math.hypot(s1,c1)+.65*Math.hypot(s2,c2)+.58*Math.hypot(s4,c4);
   if(fit>agreement){agreement=fit;bpm=Math.round(b*100)/100}
  }
  // Prefer an integer when its drift stays under a sixth of a beat.
  const delta=Math.abs(bpm-Math.round(bpm));
  if(delta<.18&&delta*hits.at(-1).t<10000)bpm=Math.round(bpm);

  // A random cloud of transients has neither phase agreement nor a sharp
  // peak above the interval histogram's typical response.
  const sorted=scores.slice(600).sort();
  const contrast=best/Math.max(.0001,sorted[Math.floor(sorted.length*.5)]);
  let total=0;
  for(const h of hits)total+=Math.sqrt(h.s);
  const coherence=agreement/(2.23*total);
  const confidence=unit(.56*unit((contrast-1)/1.20)+.44*unit(coherence/.46))*unit(hits.length/10);
  if(contrast<1.50||coherence<Math.max(.067,1.62/Math.sqrt(hits.length))||confidence<.31)return unknown();
  return {bpm,confidence:Math.round(confidence*100)/100}
 }

 function estimateTempoFromBuffer(buffer){
  try{
   if(!buffer||!(buffer.sampleRate>=8000)||buffer.length<buffer.sampleRate*4)return unknown();
   return analyse(buffer)
  }catch{return unknown()}
 }
 async function estimateTempo(audioURL){
  try{
   const r=await fetch(audioURL);
   if(!r.ok||Number(r.headers?.get('content-length'))>MAX_BYTES)return unknown();
   const bytes=await r.arrayBuffer();
   if(bytes.byteLength<44||bytes.byteLength>MAX_BYTES)return unknown();
   const context=new OfflineAudioContext(1,1,16000);
   return estimateTempoFromBuffer(await context.decodeAudioData(bytes))
  }catch{return unknown()}
 }
 window.estimateTempoFromBuffer=estimateTempoFromBuffer;
 window.estimateTempo=estimateTempo;
})();
