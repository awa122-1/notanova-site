'use strict';
// Detail previews use the menu context. They never take over the local decks
// or the separate output owned by the active chart on iPhone.
window.CloudRadio=(()=>{
 const labels={loading:'正在加载试听',playing:'暂停试听',paused:'继续试听',error:'试听失败，点击重试'};
 const icons={playing:'pause',paused:'play',error:'refresh'};
 let current=null,tail=null;
 function show(s,state){
  const b=s.button;
  s.state=state;b.dataset.state=state;
  b.title=labels[state];b.setAttribute('aria-label',b.title);
  b.disabled=state==='loading';b.setAttribute('aria-busy',String(b.disabled));
  b.innerHTML=b.disabled?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 3a9 9 0 1 1-9 9"/></svg>':svg(icons[state]);
  b.hidden=false
 }
 const gain=()=>config.mute?0:Math.min(1,Math.max(0,+config.music||0))*.53;
 function volume(){
  const v=current?.voice;
  if(v)v.level.gain.setTargetAtTime(gain(),v.src.context.currentTime,.012);
  if(tail&&config.mute)dispose(tail)
 }
 function dispose(v){
  if(!v)return;
  if(tail===v)tail=null;
  clearTimeout(v.timer);
  v.src.onended=null;
  try{v.src.stop()}catch{}
  v.src.disconnect();v.envelope.disconnect();v.level.disconnect()
 }
 function release(s,seconds){
  dispose(tail);
  const v=s.voice;s.voice=null;
  if(!v)return;
  const ctx=v.src.context;
  ctx.removeEventListener('statechange',interrupted);
  if(!seconds||ctx.state!=='running'){dispose(v);return}
  tail=v;
  const now=ctx.currentTime;
  v.level.gain.setTargetAtTime(0,now,seconds/5);
  v.src.onended=()=>dispose(v);v.src.stop(now+seconds);
  // A suspended audio clock cannot deliver ended until the next foreground.
  v.timer=setTimeout(()=>dispose(v),seconds*1000+60)
 }
 // Mix the beginning into the last half-second once, in place. The first
 // pass plays the original intro. The audio clock repeats from just after
 // those mixed samples without a second PCM buffer or a JS loop scheduler.
 function blendLoop(buffer){
  const n=Math.floor(Math.min(buffer.sampleRate*.5,buffer.length/4));
  if(n<2)return 0;
  const step=Math.PI/(2*(n-1)),end=buffer.length-n;
  for(let ch=0;ch<buffer.numberOfChannels;ch++){
   const samples=buffer.getChannelData(ch);
   for(let i=0;i<n;i++){
    const phase=i*step;
    samples[end+i]=samples[end+i]*Math.cos(phase)+samples[i]*Math.sin(phase)
   }
  }
  return n/buffer.sampleRate
 }
 function play(s,ctx){
  const src=ctx.createBufferSource(),envelope=ctx.createGain(),level=ctx.createGain();
  s.voice={src,envelope,level};src.buffer=s.buffer;
  src.loop=true;src.loopStart=s.loopStart;src.loopEnd=s.buffer.duration;
  src.connect(envelope).connect(level).connect(ctx.destination);
  level.gain.value=gain();
  const now=ctx.currentTime;
  const fade=envelope.gain;
  fade.setValueAtTime(0,now);
  fade.linearRampToValueAtTime(1,now+(s.offset ? .06 : .55));
  ctx.addEventListener('statechange',interrupted);
  s.start=now-s.offset;src.start(now,s.offset);show(s,'playing')
 }
 function cancel(s){
  clearTimeout(s.timer);s.request?.abort();s.request=null
 }
 async function start(s){
  dispose(tail);
  const req=s.request=new AbortController();
  const valid=()=>current===s&&s.request===req;
  show(s,'loading');
  function fail(){
   if(!valid())return;
   cancel(s);release(s,0);s.clip=s.buffer=null;s.offset=0;show(s,'error')
  }
  s.timer=setTimeout(fail,20000);
  try{
   // Resume synchronously in the card tap, before network or decoder work.
   if(!sceneAudio||sceneAudio.state==='closed')sceneAudio=new AudioContext();
   const ctx=sceneAudio;
   if(ctx.state!=='running')await ctx.resume();
   if(!valid())return;
   if(!s.buffer){
    const clip=s.clip||await s.load(req.signal);
    if(!valid())return;
    try{
     const bytes=await clip.arrayBuffer();
     if(!valid())return;
     const decoded=await ctx.decodeAudioData(bytes);
     if(!valid())return;
     if(!(decoded.duration>0&&decoded.duration<=35))throw Error('试听片段长度异常');
     s.loopStart=blendLoop(decoded);
     s.clip=clip;s.buffer=decoded
    }catch(error){
     if(valid())s.invalidate?.();
     throw error
    }
   }
   if(document.hidden||frame||ctx.state!=='running'){background();return}
   play(s,ctx);clearTimeout(s.timer);s.request=null
  }catch{fail()}
 }
 function pause(s,instant){
  cancel(s);
  if(s.voice){
   s.offset=Math.max(0,s.voice.src.context.currentTime-s.start);
   const end=s.buffer.duration;
   if(s.offset>=end)s.offset=s.loopStart+(s.offset-end)%(end-s.loopStart)
  }
  release(s,instant?0:.055);
  if(instant)s.buffer=null;
  show(s,'paused')
 }
 function background(){
  dispose(tail);
  if(current&&['loading','playing'].includes(current.state))pause(current,true);
  if(current)current.buffer=null
 }
 function interrupted(){
  const ctx=current?.voice?.src.context;
  if(ctx&&ctx.state!=='running')background()
 }
 function stop(instant=false){
  const s=current;current=null;
  if(instant)dispose(tail);
  if(!s)return;
  cancel(s);release(s,instant?0:.19);
  s.clip=s.buffer=null;s.button.hidden=true;s.button.onclick=null
 }
 function open(c,load,invalidate){
  stop(true);
  const button=document.getElementById('orbitListen');
  if(!button||!c.preview)return;
  const s=current={button,load,invalidate,offset:0};
  button.onclick=()=>{
   if(current!==s||frame||document.hidden||s.request)return;
   if(s.voice)pause(s,false);else start(s)
  };
  if(document.hidden||frame)show(s,'paused');else start(s)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)background()});
 window.addEventListener('pagehide',background);
 return {open,stop,volume,background}
})();
