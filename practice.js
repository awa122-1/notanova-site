/* Audio-only songs. Analysis is local and never alters a chart or the audio file. */
(() => {
 'use strict';
 const STEP=10,MAX_BYTES=320*1024*1024,MAX_SECONDS=15*60;
 const clip=(x,a,b)=>Math.max(a,Math.min(x,b));
 const quiet='没有找到足够的起音，请选择节奏更明显的音乐。';
 const tooLong='练习模式支持最长 15 分钟的音乐，请换一首短一些的歌曲。';
 const yieldUI=()=>new Promise(resolve=>setTimeout(resolve,0));

 async function readAudio(url){
  let response;
  try{response=await fetch(url)}catch{}
  if(!response?.ok)throw Error('无法读取音乐，请检查本地音频是否仍在曲库中。');
  if(Number(response.headers.get('content-length'))>MAX_BYTES){
   await response.body?.cancel();
   throw Error('音频文件过大，请选择 320 MB 以内的音乐。')
  }
  let bytes;
  try{bytes=await response.arrayBuffer()}catch{throw Error('音乐未完整读取，请重新导入。')}
  if(bytes.byteLength<16)throw Error('音频为空，请重新导入。');
  if(bytes.byteLength>MAX_BYTES)throw Error('音频文件过大，请选择 320 MB 以内的音乐。');
  // Offline resampling avoids opening a second playback device and keeps the PCM small.
  let decoded;
  try{decoded=await new OfflineAudioContext(1,1,16000).decodeAudioData(bytes)}
  catch{throw Error('无法解码这首歌。请尝试 PCM WAV 或 MP3 音频。')}
  if(!Number.isFinite(decoded.duration)||decoded.duration>MAX_SECONDS)throw Error(tooLong);
  if(decoded.duration<3)throw Error('音频太短，请选择至少 3 秒的音乐。');
  return decoded
 }

 // 10 ms energy in three bands. Accumulate channel power separately so that
 // out-of-phase stereo does not disappear when converted to mono.
 async function analyse(buffer){
  const count=Math.min(2,buffer.numberOfChannels),hop=Math.round(buffer.sampleRate*STEP/1000);
  const n=Math.floor(buffer.length/hop),band=Array.from({length:3},()=>new Float32Array(n));
  const low=1-Math.exp(-2*Math.PI*180/buffer.sampleRate),mid=1-Math.exp(-2*Math.PI*1700/buffer.sampleRate);
  for(let ch=0;ch<count;ch++){
   let a=0,b=0;
   const pcm=buffer.getChannelData(ch);
   for(let i=0,j=0;i<n;i++){
    let l=0,m=0,h=0;
    for(let z=0;z<hop;z++,j++){
     const v=pcm[j];a+=low*(v-a);b+=mid*(v-b);
     l+=a*a;m+=(b-a)*(b-a);h+=(v-b)*(v-b)
    }
    band[0][i]+=l;band[1][i]+=m;band[2][i]+=h;
    if(i%9000===8999)await yieldUI()
   }
  }
  const rms=new Float32Array(n),flux=new Float32Array(n),prefix=new Float64Array(n+1);
  let peak=0;
  for(let i=0;i<n;i++){
   rms[i]=Math.sqrt((band[0][i]+band[1][i]+band[2][i])/(hop*count));
   peak=Math.max(peak,rms[i])
  }
  if(!(peak>.00008))throw Error('音频接近静音，请检查文件或更换歌曲。');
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
   hits.push({i,t:STEP*(i-(flux[i-1]>.45*x?.5:0)),s:strength})
  }
  if(hits.length<3)throw Error(quiet);
  return {hits,rms,peak}
 }

 // A sparse interval histogram. Score period and its multiples without forcing
 // irregular attacks onto a grid. The grid is only used for emphasis and phrasing.
 function tempo(hits){
  const bins=new Float64Array(360);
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
  const scores=new Float64Array(1841);
  for(let j=720;j<=1840;j++){
   const q=60000/j;
   const score=(weight(q)+.72*weight(q*2)+.51*weight(q*3)+.35*weight(q*4))*(1-.07*Math.abs(Math.log2(j/1200)));
   scores[j]=score;
   if(score>best){best=score;bpm=j/10}
  }
  // A strong backbeat can score at half speed. Prefer the faster pulse only
  // when its off-beats also have comparable evidence.
  if(bpm<=92&&scores[Math.round(bpm*20)]>best*.89)bpm*=2;
  // Correct sub-frame drift using phase agreement over the full recording.
  let guess=bpm,agreement=0;
  for(let j=-28;j<=28;j++){
   const b=guess+j/40,omega=2*Math.PI*b/60000;
   let s1=0,c1=0,s2=0,c2=0;
   for(const h of hits){
    const a=h.t*omega,s=Math.sin(a),c=Math.cos(a),w=Math.sqrt(h.s);
    s1+=w*s;c1+=w*c;s2+=w*2*s*c;c2+=w*(c*c-s*s)
   }
   const fit=Math.hypot(s1,c1)+.65*Math.hypot(s2,c2);
   if(fit>agreement){agreement=fit;bpm=Math.round(b*100)/100}
  }
  // Prefer an integer when its drift stays under a sixth of a beat.
  const delta=Math.abs(bpm-Math.round(bpm));
  if(delta<.08&&delta*hits.at(-1).t<10000)bpm=Math.round(bpm);
  const beat=60000/bpm,phase=new Float32Array(64);
  for(const h of hits){
   let idx=Math.round(64*(h.t%beat)/beat);
   for(let j=-5;j<=5;j++)phase[(idx+j+64)%64]+=Math.sqrt(h.s)*(6-Math.abs(j))
  }
  const offset=Math.round(beat*phase.indexOf(Math.max(...phase))/64);
  for(const h of hits){
   const b=(h.t-offset)/beat;
   h.accent=Math.abs(b-Math.round(b))<.09;
   h.rank=h.s*(h.accent?1.28:Math.abs(2*b-Math.round(2*b))<.15?1.11:1)
  }
  return {bpm,beat,offset}
 }

 function selectHits(data,beat,end){
  const {hits,rms}=data;
  const order=hits.filter(h=>h.t>=680&&h.t<=end-300).sort((a,b)=>b.rank-a.rank);
  if(order.length<3)throw Error(quiet);
  const floor=order[Math.floor(order.length*.64)].rank*.54;
  const busy=new Uint8Array(rms.length),chosen=[];
  const span=Math.round(clip(.40*beat,152,218)/STEP);
  for(const h of order){
   if(h.rank<floor||busy[h.i])continue;
   chosen.push(h);
   busy.fill(1,Math.max(0,h.i-span),h.i+span+1)
  }
  if(chosen.length<3)throw Error(quiet);
  return chosen.sort((a,b)=>a.t-b.t)
 }
 const coord=(x,y)=>'('+x.toFixed(3)+','+y.toFixed(3)+',0)';
 const layout=[-3.63,-1.23,1.23,3.63];
 function lane(x){
  return {_pos:coord(x,-2.42),angle:0,scale:1,_color:'DCD8FF91',windowId:0,regionalSpeedEvent:{},noteList:[],
   eventList:{moveEvents:[],rotateEvents:[],scaleXEvents:[],scaleYEvents:[],scaleEvents:[],colorModifyEvents:[]}}
 }
 function makeChart(data,end){
  const {bpm,beat,offset}=tempo(data.hits),hits=selectHits(data,beat,end);
  const lanes=layout.map(lane),strong=hits.map(h=>h.rank).sort((a,b)=>b-a)[Math.floor(hits.length*.23)];
  let noteNum=0,lastChord=-Infinity,lastHold=-Infinity,lastMove=0,phrase=0;
  const note=(id,h,type,duration=0)=>{
   lanes[id].noteList.push({time:h.t,type,duration,lineId:id,lineSide:0,fake:false,speed:10,livingTime:1650,
    hitEffectAlpha:type===1?165:210,_color:['FFF9F5FF','77F3D9FF','FFA8B4FF'][type]});
   noteNum++
  };
  for(let i=0;i<hits.length;i++){
   const h=hits[i],t=h.t,prev=t-(hits[i-1]?.t??0),gap=(hits[i+1]?.t??end)-t;
   const main=h.rank>=strong,quick=prev<265||gap<265;
   // Each phrase gently opens or gathers around an actual accent.
   if(t-lastMove>beat*8&&(main||t-lastMove>beat*12)){
    const fin=Math.min(end-50,Math.round(t+beat*2.7)),k=phrase++%4;
    lanes.forEach((l,j)=>{
     const e=l.eventList,from=e.moveEvents.at(-1)?._pos.split(' ')[1]||l._pos;
     const x=layout[j]*[1.13,.93,1.06,1][k],y=-2.42+[.23,-.18,-.23,0][k]*(j===0||j===3?1:-1);
     e.moveEvents.push({startTime:t,endTime:fin,type:3,pathType:1,_pos:from+' '+coord(x,y)});
     e.rotateEvents.push({startTime:t,endTime:fin,type:3,startAngle:e.rotateEvents.at(-1)?.endAngle||0,
      endAngle:[1.8,-1.1,1,0][k]*Math.sign(x)})
    });
    lastMove=t
   }
   // Alternating hands, changing inner/outer positions in four-note figures.
   const outer=[false,true,true,false,true,false,false,true][(i+phrase)%8];
   const side=(i+Math.floor(phrase/2))%2;
   const id=side?(outer?3:2):(outer?0:1);
   const sustained=until=>{
    let audible=0,total=0;
    for(let j=h.i+4;j*STEP<until&&j<data.rms.length;j++){
     if(data.rms[j]>Math.max(data.peak*.012,data.rms[h.i]*.22))audible++;
     total++
    }
    return total>20&&audible>=total*.78
   };
   if(t-lastHold>3.6*beat){
    // Let an audible tail ring out. Never extend a ribbon through silence.
    const length=Math.min(gap-145,Math.round(1.8*beat),end-t-280);
    if(length>=330&&sustained(t+length)){
     note(id,h,2,length);lastHold=t;continue
    }
    // On a dense run, keep the contact and collect two weaker inner attacks.
    const a=hits[i+1],b=hits[i+2],c=hits[i+3];
    if(main&&a&&b&&c&&gap<345&&b.t-a.t<345&&b.rank<h.rank&&a.rank<h.rank&&
       c.t-b.t>=210&&sustained(b.t)){
     note(id,h,2,b.t-t+75);note(id,a,1);note(id,b,1);i+=2;lastHold=t;continue
    }
   }
   if(main&&prev>=285&&gap>=285&&t-lastChord>beat*6){
    note(id,h,0);note(3-id,h,0);lastChord=t
   }else{
    const sweep=quick&&!main&&(!h.accent||h.rank<strong*.55)&&
     (prev<205||h.rank<strong*.62)&&i%4!==0;
    note(id,h,sweep?1:0)
   }
  }
  return {formatVersion:7,bpm,offset,bpmList:[],noteNum,judgelineList:lanes,performImgList:[],
   windowList:[],mergeChartsOnPhone:false,disableAllWindowMasks:false,_startTipcolor:'FFFFFFFF',
   meta:{title:'',artist:'',charter:'NotaNova',illustrator:'',cover:'',difficulty:'练习',level:''}}
 }
 window.makePractice=async function makePractice(audioURL){
  const buffer=await readAudio(audioURL);
  const data=await analyse(buffer);
  return makeChart(data,Math.floor(buffer.duration*1000))
 }
})();
