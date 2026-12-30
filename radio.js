'use strict';
// Match the quiet Credits master without changing the shared editor audio.
const trackGain=s=>s?.source==='editor'&&['Credits','CreditsV2'].includes(s.key)?10**(10/20):1;
// Home and library share the same two decks. Metadata, seeking and play()
// all complete asynchronously, so each tune owns its own cancellation token.
const Radio=(()=>{
 const decks=[0,1].map(()=>{
  const a=new Audio();
  a.loop=true;a.volume=0;a.preload='auto';
  return {a,gain:0,ramp:null,s:null,last:0,elapsed:0}
 });
 const seen=new Set(),failed=new Set();
 let home=false,stopped=true,current=null,pending=null,watch=0,mixTimer=0,lastTune=-Infinity,selection=null;
 const excerpt=()=>home?45:25;
 // HTMLMediaElement.volume stops at 1. Route a deck through Web Audio only
 // when it first needs extra gain, and bypass the curve on subsequent songs.
 function route(d,s){
  const boost=trackGain(s);
  if(boost===1&&!d.level)return;
  const ac=sceneAudio??=new AudioContext();
  if(ac.state==='suspended')ac.resume().catch(()=>{});
  if(!d.level){
   const level=ac.createGain(),limit=ac.createWaveShaper();
   level.gain.value=0;
   d.source=ac.createMediaElementSource(d.a);
   d.source.connect(level).connect(limit).connect(ac.destination);
   d.level=level;d.limit=limit;d.a.volume=1
  }
  if(d.boost===boost)return;
  d.boost=boost;
  if(boost===1){d.limit.curve=null;return}
  const curve=new Float32Array(8193);
  for(let i=0;i<curve.length;i++){
   const x=(i/4096-1)*boost,m=Math.abs(x);
   curve[i]=m<=.84?x:Math.sign(x)*(.84+.12*Math.tanh((m-.84)/.12))
  }
  d.limit.curve=curve
 }
 function volume(){
  const gain=Math.max(0,Math.min(1,+config.music||0))*.53;
  for(const d of decks){
   d.a.muted=!!config.mute;
   if(d.level)d.level.gain.value=config.mute?0:gain*d.gain;
   else d.a.volume=Math.min(1,gain*d.gain*trackGain(d.s))
  }
 }
 function mix(){
  let more=false;
  const now=performance.now();
  for(const d of decks){
   const f=d.ramp;if(!f)continue;
   const t=Math.min(1,(now-f.start)/f.ms),u=(1-Math.cos(Math.PI*t))/2;
   d.gain=Math.sqrt(Math.max(0,f.from*f.from*(1-u)+f.to*f.to*u));
   if(t<1){more=true;continue}
   d.ramp=null;d.gain=f.to;if(!d.gain)d.a.pause()
  }
  volume();
  if(!more){clearInterval(mixTimer);mixTimer=0}
 }
 function ramp(d,to,ms){
  if(!ms||d.gain===to){
   d.gain=to;d.ramp=null;
   if(!to)d.a.pause();volume();return
  }
  d.ramp={start:performance.now(),from:d.gain,to,ms};
  if(!mixTimer)mixTimer=setInterval(mix,16)
 }
 function clearTune(){
  if(!pending)return;
  clearTimeout(pending.timeout);clearTimeout(pending.wait);
  pending.d.a.onloadedmetadata=null;pending.d.a.onerror=null;
  pending=null
 }
 function cancel(){
  if(!pending)return;
  const d=pending.d;clearTune();
  if(d!==current)ramp(d,0,d.gain?90:0)
 }
 function pause(immediate=false){
  stopped=true;cancel();clearInterval(watch);watch=0;
  for(const d of decks)ramp(d,0,immediate?0:215);
  previewIcon()
 }
 function next(){
  const available=HomePlayer.tracks().filter(s=>s.audio&&!failed.has(s.id));
  if(HomePlayer.custom&&available.length)return available[(available.indexOf(current?.s)+1)%available.length];
  let pool=available.filter(s=>!seen.has(s.id)&&s.id!==current?.s.id);
  if(!pool.length){
   seen.clear();
   pool=available.filter(s=>s.id!==current?.s.id)
  }
  return pool[Math.floor(Math.random()*pool.length)]||available[0]
 }
 function check(){
  if(stopped||pending||frame||lock)return;
  const d=current;
  if(d){
   const pos=d.a.currentTime;
   let elapsed=pos-d.last;
   if(elapsed<-.1&&Number.isFinite(d.a.duration))elapsed+=d.a.duration;
   d.last=pos;d.elapsed+=Math.max(0,elapsed);
   if(home&&HomePlayer.repeat){d.elapsed=0;return}
   if(d.elapsed<excerpt())return
  }
  const s=home?next():d?.s;
  if(!s){pause();return}
  // Short audio loops seamlessly in its own deck until the rotation is due.
  if(s.id===d?.s.id&&d.a.duration<excerpt()+2){d.elapsed=0;return}
  tune(s,true)
 }
 function setHome(on){
  on=!!on;
  if(on===home)return;
  home=on;
  if(!home&&current&&current.elapsed>=excerpt())current.elapsed=0;
  if(pending?.auto)cancel();
  if(home&&current)seen.add(current.s.id)
 }
 function tune(s,auto){
  if(!s?.audio){pause();return}
  cancel();
  const now=performance.now(),quick=!auto&&now-lastTune<720;
  lastTune=now;
  const same=!auto&&current&&current.s.id===s.id&&current.s.audio===s.audio;
  const d=same?current:decks[current===decks[0]?1:0];
  if(!auto)selection=s;
  stopped=false;previewIcon();
  if(!watch)watch=setInterval(check,110);
  if(same&&!d.a.paused&&d.gain>0){
   if(d.ramp?.to===0)ramp(d,1,235);
   return
  }
  const req=pending={d,auto};
  const a=d.a;
  function fail(){
   if(pending!==req)return;
   clearTune();ramp(d,0,0);failed.add(s.id);
   if(current===d)current=null;
   if(home&&!frame&&HomePlayer.tracks().some(v=>v.audio&&!failed.has(v.id))){
    if(current){current.elapsed=excerpt();selection=current.s;radioChanged(current.s)}
    return
   }
   pause();notice('无法试听这首歌，请检查音频格式')
  }
  function ready(){
   if(req!==pending)return;
   a.onloadedmetadata=null;
   try{route(d,s)}catch(e){console.warn('试听增益不可用',e)}
   if(!same){
    const dur=Number.isFinite(a.duration)?a.duration:+s.duration||0;
    // Leave space after the excerpt for the outgoing crossfade.
    try{a.currentTime=home&&HomePlayer.repeat?0:Math.max(0,Math.min(35,dur*.25,dur-excerpt()-2))}catch{}
   }
   a.play().then(()=>{
    if(req!==pending)return;
    clearTune();
    const old=current;
    current=d;d.s=s;d.last=a.currentTime;
    if(!same)d.elapsed=0;
    failed.delete(s.id);if(home)seen.add(s.id);
    const ms=same?240:quick?235:old?1250:780;
    if(old&&old!==d)ramp(old,0,ms);
    ramp(d,1,ms);selection=s;
    if(auto&&home&&old?.s.id!==s.id){HomePlayer.remember(old?.s);radioChanged(s)}
    previewIcon()
   }).catch(fail)
  }
  function load(){
   if(pending!==req)return;
   req.timeout=setTimeout(fail,10000);
   a.onerror=fail;
   if(same){ready();return}
   ramp(d,0,0);
   a.onloadedmetadata=ready;a.src=s.audio;a.load()
  }
  // When the next click interrupts a crossfade, release the older channel
  // before reusing it. Never seek the audible deck while its replacement loads.
  if(!same&&d.gain>0){ramp(d,0,55);req.wait=setTimeout(load,68)}
  else load()
 }
 return {
  play(s,{home:on=home}={}){setHome(on);failed.clear();tune(s,false)},
  release(){
   pause(true);clearInterval(mixTimer);mixTimer=0;current=selection=null;
   for(const d of decks){d.s=null;d.a.removeAttribute('src');d.a.load()}
  },
  setHome,pause,volume,
  queueChanged(){if(home&&pending?.auto)cancel();seen.clear();if(current)current.elapsed=0},
  get beat(){return !stopped&&current&&!current.a.paused?current.a.currentTime*(current.s.bpm||120)/60:null},
  get paused(){return stopped},get id(){return selection?.id}
 }
})();
