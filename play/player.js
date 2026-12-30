'use strict';
const el=id=>document.getElementById(id);
const send=(type,fields={})=>parent.postMessage({type:'play:'+type,...fields},location.origin);
const fmt=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0');
let audio,buffer,source,music,fx,clicks=[],scheduled=new Set(),fxLast=[];
let chart,judge,song,images,settings,request,state='init';
let elapsed=0,duration=0,anchor=0,origin=0,anchorTime=0,frame=0,soundIndex=0,beat=0,lastCount=0;
let pausedAt=0,continuation=false,starting=false,session=0,locked=false;
let firstFrame=0,lastVerdict=-Infinity,nextPaint=0;
let runTicks=null,lastClock=0;
const inFlight=[];
function once(node,keyframes,duration,easing='ease-out'){
 if(settings.reduced)return;
 for(const a of node.getAnimations())a.cancel();
 node.animate(keyframes,{duration,easing})
}
let scoreDirty=false,lastLift=-Infinity;
function streakInk(r){
 const line=el('liveLine'),state=NovaMedal.tier(r);
 if(line.dataset.tier!==state)line.dataset.tier=state;
 if(state==='auto'||settings.reduced)return;
 // A chord is one pulse. Throttle dense streams so the digits always settle.
 const t=performance.now();
 if(t-lastLift<154)return;
 lastLift=t;
 const lift=state==='ap'?6:state==='fc'?4:2;
 once(el('score'),[{transform:'none'},
  {transform:'translateY(-'+lift+'%) scale(1.014)',offset:.33},
  {transform:'none'}],151,'ease-in-out')
}
function updateHUD(){
 scoreDirty=false;
 el('streak').textContent=judge.streak;el('combo').hidden=judge.streak<2;
 el('score').textContent=String(judge.result.score).padStart(7,'0');
 streakInk(judge.result);
}
function showJudge(n,kind,t){
 if(!settings.auto&&kind!=='miss')sound(n.type===1?1:0,audio.currentTime);
 // Merge repeated feedback from a chord. HUD numbers flush once per frame.
 const sameBeat=t===lastVerdict&&el('verdict').dataset.judgment===kind;
 if(sameBeat)return;
 const v=el('verdict'),gold=kind==='perfect';
 const repeat=v.dataset.judgment===kind&&t>=lastVerdict&&t-lastVerdict<135;
 if(v.dataset.judgment!==kind){
  v.dataset.judgment=kind;el('judgeLabel').textContent=gold?'Perfect':kind==='good'?'Good':kind==='bad'?'Bad':'Miss';
  for(const path of v.querySelectorAll('#judgeMark > g:first-of-type > use'))path.setAttribute('href','#'+kind+'Letters')
 }
 lastVerdict=t;
 if(!settings.reduced){
  once(el('streak'),[{transform:'scale(1.16)'},{transform:'scale(.975)',offset:.68},{transform:'scale(1)'}],147);
  // Keep the lettering steady through chord stacks and rapid Drag streams.
   const live=repeat&&v.getAnimations()[0];
   if(live){if(live.currentTime>142)live.currentTime=142;return}
   once(v,[{opacity:.78,transform:'translateY(.11rem) scale(.95,.87)'},
    {opacity:1,transform:'translateY(-.06rem) scale(1.035,1.06)',offset:.2},
    {opacity:1,transform:'none',offset:.39},{opacity:1,transform:'none',offset:.68},
    {opacity:0,transform:'translateY(-.28rem) scale(.98)'}],gold?374:516,'linear');
   once(v.querySelector('.brilliance'),[{opacity:.1,transform:'scale(.8,.45)'},{opacity:1,transform:'scale(1.055,1.14)',offset:.43},{opacity:1,transform:'none'}],249)
 }else{
  for(const a of v.getAnimations())a.cancel();
  v.animate([{opacity:1},{opacity:1,offset:.8},{opacity:0}],{duration:400})
 }
}
function sound(type,when){
 if(!settings.hit||Math.abs(when-fxLast[type])<.005)return;
 fxLast[type]=when;
 const s=NovaHits.strike(audio,fx,clicks[type],type,when);scheduled.add(s);
 s.onended=()=>{scheduled.delete(s);s.disconnect()}
}
function stop(){
 cancelAnimationFrame(frame);frame=0;
 if(runTicks){clearTimeout(runTicks.wake);runTicks.port1.close();runTicks.port2.close();runTicks=null}
 for(const fence of inFlight)gl.deleteSync(fence);
 inFlight.length=0;
 if(source){source.stop();source.disconnect();source=null}
 for(const s of scheduled){s.stop();s.disconnect()}
 scheduled.clear();fxLast=[-1,-1]
}
function leave(kind,fields){
 if(state==='closed')return;
 state='closed';session++;request?.abort();stop();releaseAtlas();
 if(audio)audio.close().catch(()=>{});
 buffer=null;images=null;chart=null;judge=null;audio=null;
 send(kind,fields)
}
function fail(e){
 console.error(e);leave('error',{message:e?.message||'游玩载入失败'})
}
async function fetchFile(url){
 const r=await fetch(url,{signal:request.signal});
 if(!r.ok)throw Error('无法读取歌曲文件（'+r.status+'）');
 return r
}
// Tame sharp transients in the decoded buffer. Both channels share the same
// envelope and sample positions, so this adds no latency to the chart clock.
function levelTrack(buf,boost){
 if(boost<=1)return;
 const channels=Array.from({length:buf.numberOfChannels},(_,i)=>buf.getChannelData(i));
 const block=Math.max(1,Math.round(buf.sampleRate*.0025)),n=Math.ceil(buf.length/block);
 const env=new Float32Array(n+1).fill(boost);
 for(let k=0;k<n;k++){
  const start=k*block,end=Math.min(buf.length,start+block);
  let peak=0;
  for(const ch of channels)for(let i=start;i<end;i++)peak=Math.max(peak,Math.abs(ch[i]));
  if(peak*boost>1.36){
   const cap=1.36/peak;
   env[k]=Math.min(env[k],cap);env[k+1]=cap
  }
 }
 // Ease into each peak slightly ahead of it, then release over about 25 ms.
 for(let k=n-2;k>=0;k--)env[k]=Math.min(env[k],env[k+1]+boost*.24);
 for(let k=1;k<=n;k++)env[k]=Math.min(env[k],env[k-1]+(boost-env[k-1])*.1);
 for(const ch of channels)for(let k=0;k<n;k++){
  const start=k*block,end=Math.min(buf.length,start+block);
  const step=(env[k+1]-env[k])/block;
  for(let i=start;i<end;i++){
   const x=ch[i]*(env[k]+step*(i-start)),m=Math.abs(x);
   ch[i]=m<=.77?x:Math.sign(x)*(.77+.09*Math.tanh((m-.77)/.09))
  }
 }
}
async function openSession(payload){
 if(state!=='init')return;
 state='loading';request=new AbortController();
 const id=++session;
 song=payload.song;
 const options=payload.settings||{};
 settings={
  auto:!!options.auto,reduced:!!options.reduced,
  resolution:[720,1080,1440,2160].includes(options.resolution)?options.resolution:0,
  quality:options.quality,unlimited:options.fps===-1,fps:[30,60,90,120,144].includes(options.fps)?options.fps:0,
  music:clamp(finite(options.music,.75),0,1),hit:clamp(finite(options.hit,.48),0,1),
  offset:clamp(finite(options.offset),-2000,2000),speed:clamp(finite(options.speed,1),.5,2)
 };
 document.body.classList.toggle('reduced',settings.reduced);
 el('title').textContent=song.title||'NotaNova';
 el('artist').textContent=[song.artist&&('曲师　'+song.artist),song.charter&&('谱师　'+song.charter)].filter(Boolean).join('　 /　 ');
 el('mode').textContent=settings.auto?'AUTO':'PLAY';
 initStage();
 audio=new AudioContext({latencyHint:'interactive'});
 music=audio.createGain();music.gain.value=settings.music;music.connect(audio.destination);
 fx=audio.createGain();fx.gain.value=settings.hit;fx.connect(audio.destination);
 const hits=Promise.all([NovaHits.load(audio,0),NovaHits.load(audio,1)]);
 const ctxAudio=audio;
 const track=fetchFile(song.audio).then(r=>r.arrayBuffer()).then(b=>ctxAudio.decodeAudioData(b))
  .catch(()=>{throw Error('无法解码音频，请检查歌曲文件')});
 const score=async()=>{
  const data=payload.data??await (await fetchFile(song.chart)).json();
  const compiled=compileChart(data,settings.speed);
  return [compiled,await artResources(compiled,song.art,request.signal)]
 };
 const [songBuffer,[c,img],samples]=await Promise.all([track,score(),hits]);
 if(id!==session)return;
 clicks=samples;
 levelTrack(songBuffer,clamp(finite(options.trackGain,1),1,4));
 buffer=songBuffer;chart=c;images=img;judge=new Judge(chart,settings.auto,showJudge,()=>{scoreDirty=true});
 duration=buffer.duration*1000;
 beat=clamp(60000/(+payload.data?.bpm||+song.bpm||144),320,530);
 el('length').textContent=fmt(duration);
 // Negative chart time lets early notes approach before the source starts.
 elapsed=firstFrame=Math.min(0,chart.real[0].time+settings.offset-2200);
 paint(chart,images,firstFrame-settings.offset,settings.reduced);warmImages(chart,images);
 state='ready';
 if(payload.waitForReveal){send('prepared');return}
 // The menu may still be open from before a live update.
 send('started');window.focus();await begin(true)
}
function reveal(){
 if(state!=='ready')return;
 if(document.hidden||!document.hasFocus()||gl?.isContextLost()){menu(true);return}
 if(!settings.reduced)el('hud').animate([
  {opacity:0,transform:'translateY(-.36rem)'},{opacity:1,transform:'none'}
 ],{duration:235,easing:'cubic-bezier(.18,.8,.26,1)'});
 startOrResume(true)
}
function clearHUD(){
 lastLift=-Infinity;scoreDirty=false;delete el('liveLine').dataset.tier;
 for(const a of el('score').getAnimations())a.cancel();
 el('score').textContent='0000000';el('combo').hidden=true;
 for(const a of el('verdict').getAnimations())a.cancel();
 lastVerdict=-Infinity;el('judgeLabel').textContent='';delete el('verdict').dataset.judgment;
 el('progress').style.transform='scaleX(0)'
}
function menu(unlock=false){
 state='pause';locked=unlock;
 el('count').hidden=true;el('overlay').hidden=false;el('overlay').classList.toggle('single',unlock);
 el('caption').textContent=unlock?'准备游玩':'暂停游玩';
 el('resume').querySelector('span').textContent=unlock?'开始':'继续';
 el('timestamp').textContent=fmt(Math.max(0,elapsed));el('bar').style.transform='scaleX('+clamp(elapsed/duration,0,1)+')'
}
function pause(){
 if(state!=='playing'&&state!=='count')return;
 pausedAt=elapsed-settings.offset;
 stop();judge.freeze();menu()
}
async function begin(reset){
 if(starting||!chart||!audio||gl?.isContextLost())return;
 const id=session;
 starting=true;
 try{
  if(audio.state!=='running'){
   // Autoplay policy on some WebView2 hosts needs an explicit user gesture.
   await Promise.race([audio.resume(),new Promise(r=>setTimeout(r,220))]);
   if(id!==session)return;
   if(audio.state!=='running'){menu(true);return}
  }
  stop();
  el('overlay').hidden=true;
  if(reset&&elapsed!==firstFrame&&images?.prepare){
   await images.prepare(firstFrame-settings.offset);
   if(id!==session)return;
   if(document.hidden||gl?.isContextLost()){menu(true);return}
  }
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  window.focus();locked=false;
  if(reset){
   const redraw=elapsed!==firstFrame;
   elapsed=firstFrame;clearHUD();judge.reset();
   if(redraw)paint(chart,images,elapsed-settings.offset,settings.reduced)
  }
  continuation=!reset;el('count').hidden=reset;el('hud').hidden=false;
  el('tip').textContent=settings.auto?'自动演示':judge.holds.size?'按住鼠标或屏幕，接续长条':'点击屏幕接取音符';
  lastCount=0;nextPaint=0;state='count';anchorTime=elapsed;pausedAt=elapsed-settings.offset;
  for(const code of [...keyboard,...pointers])judge.reconnect(code,pausedAt);
  lastClock=performance.now();origin=lastClock-audio.currentTime*1000;
  anchor=audio.currentTime*1000+(continuation?beat*3:0);
  soundIndex=upper(chart.real,pausedAt-.01);
  if(elapsed<duration){
   source=audio.createBufferSource();source.buffer=buffer;source.connect(music);
   source.start((anchor+Math.max(0,-elapsed))/1000,Math.max(0,elapsed)/1000)
  }
  loop()
 }finally{starting=false}
}
function countPose(n){
 if(n===lastCount)return;
 lastCount=n;el('number').textContent=n;
 once(el('number'),[
  {transform:'translateY(.43rem) scale(.7)',opacity:0},
  {transform:'translateY(-.1rem) scale(1.1)',opacity:1,offset:.24},
  {transform:'translateY(0) scale(1)',opacity:1,offset:.6},
  {transform:'scale(.92)',opacity:0}],beat);
 once(el('count').querySelector('circle'),[{strokeDashoffset:440},{strokeDashoffset:0}],beat,'linear')
}
function eventTime(stamp){
 return anchorTime+Math.max(0,Math.min(stamp||performance.now(),performance.now())-origin-anchor)-settings.offset
}
function futureClicks(now){
 if(!settings.auto||!settings.hit)return;
 while(soundIndex<chart.real.length){
  const n=chart.real[soundIndex],when=anchor+n.time+settings.offset-anchorTime;
  if(when>now+90)break;
  if(when>now-40)sound(n.type===1?1:0,Math.max(when,now)/1000);
  soundIndex++
 }
}
// Keep the GPU queue short at high frame rates without waiting on a vsync.
function canRender(){
 if(inFlight.length<2)return true;
 if(gl.clientWaitSync(inFlight[0],0,0)===gl.TIMEOUT_EXPIRED)return false;
 gl.deleteSync(inFlight.shift());
 return true
}
function nextFrame(waiting){
 if(!settings.unlimited||!gl||document.hidden){frame=requestAnimationFrame(loop);return}
 // Yield after each draw without waiting for the monitor. Close this run's
 // channel on pause/retry so an old tick can never start another loop.
 if(!runTicks){
  const channel=runTicks=new MessageChannel();
  channel.port1.onmessage=()=>{if(runTicks===channel&&state==='playing')loop()}
 }
 // Do not spin on a non-signalled GPU fence. Yield to input and decoders.
 if(waiting)runTicks.wake=setTimeout(runTicks.port1.onmessage,1);
 else runTicks.port2.postMessage(0)
}
function loop(displayTime=performance.now()){
 if(state!=='count'&&state!=='playing')return;
 try{
  // Use the audio clock as master; smooth the quantized device block clock
  // against DOM timestamps so keyboard events stay accurate between frames.
  const now=performance.now(),ms=audio.currentTime*1000;
  const drift=now-ms-origin;
  // Extra draws inside an audio block must not amplify clock corrections.
  const weight=settings.fps?1:clamp((now-lastClock)*.06,0,1);
  lastClock=now;
  origin+=Math.abs(drift)>25?drift:clamp(drift*.05,-.35,.35)*weight;
  const dx=now-origin-anchor;
  futureClicks(ms);
  if(dx<0){if(continuation)countPose(clamp(Math.ceil(-dx/beat),1,3));frame=requestAnimationFrame(loop);return}
  if(state==='count'){
   state='playing';el('count').hidden=true
  }
  elapsed=Math.max(elapsed,anchorTime+dx);
  const t=elapsed-settings.offset;
  judge.advance(t);
  if(scoreDirty)updateHUD();
  // Do not throttle audio scheduling, note evaluation or input timestamps.
  // Use compositor timestamps for cadence only. A busy script callback can
  // run late without changing the phase of the next display refresh.
  const paintLimit=settings.fps;
  const waiting=settings.unlimited&&gl&&!canRender();
  if(!waiting&&(!paintLimit||displayTime+1>=nextPaint)){
   if(paintLimit){
    const interval=1000/paintLimit;
    nextPaint=(displayTime-nextPaint>=interval?displayTime:nextPaint)+interval
   }
   paint(chart,images,t,settings.reduced);
   if(settings.unlimited&&gl){
    const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    if(fence){inFlight.push(fence);gl.flush()}
   }
   el('progress').style.transform='scaleX('+clamp(elapsed/duration,0,1)+')'
  }
  if(elapsed>=duration+Math.max(0,settings.offset)+160){
   const result=judge.finish(t);leave('end',{result});return
  }
  nextFrame(waiting)
 }catch(e){fail(e)}
}
function hit(id,down,stamp){
 if(settings?.auto)return;
 if(state==='playing'){
  const t=eventTime(stamp);
  if(down)judge.press(id,t);else judge.release(id,t)
 }else if(state==='count'){
  if(down)judge.reconnect(id,pausedAt);
  else judge.contacts.delete(id)
 }
}
function startOrResume(reset){begin(reset).catch(fail)}
const keyboard=new Set(),pointers=new Set();
el('pause').onclick=pause;
el('resume').onclick=()=>startOrResume(locked);
el('restart').onclick=()=>startOrResume(true);
el('return').onclick=()=>leave('exit');
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='F11'){e.preventDefault();if(!e.repeat)send('fullscreen');return}
 if(e.code==='Escape'){
  e.preventDefault();if(e.repeat)return;
  if(state==='pause')startOrResume(locked);else if(['init','loading','ready'].includes(state))leave('exit');else pause();
  return
 }
 if(state==='pause'){
  if(e.repeat)return;
  if(e.code==='KeyR'&&!locked)startOrResume(true);
  if(e.code==='Enter'||e.code==='Space'){
   if(e.target.tagName!=='BUTTON'){e.preventDefault();startOrResume(locked)}
  }
  return
 }
 if(/^(F\d+|Control|Meta|Alt|Tab|CapsLock|NumLock|PrintScreen|ScrollLock|ContextMenu)/.test(e.code))return;
 e.preventDefault();if(!e.repeat){keyboard.add(e.code);hit(e.code,true,e.timeStamp)}
},true);
window.addEventListener('keyup',e=>{keyboard.delete(e.code);hit(e.code,false,e.timeStamp)},true);
function point(e){
 if(e.target.closest('button')||state!=='playing'&&state!=='count')return;
 e.preventDefault();
 for(let b=0;b<5;b++){
  const key='p'+e.pointerId+':'+b,down=!!(e.buttons&(1<<b));
  if(down===pointers.has(key))continue;
  if(down)pointers.add(key);else pointers.delete(key);
  hit(key,down,e.timeStamp)
 }
}
window.addEventListener('pointerdown',e=>{
 if(!e.target.closest('button')&&(state==='playing'||state==='count')){
  e.target.setPointerCapture?.(e.pointerId);point(e)
 }
});
window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')point(e)});
for(const k of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(k,e=>{
 for(let b=0;b<5;b++){
  const key='p'+e.pointerId+':'+b;
  if(pointers.delete(key))hit(key,false,e.timeStamp)
 }
});
window.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('blur',()=>{pointers.clear();keyboard.clear();if(document.hidden||!document.hasFocus())pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('resize',()=>{
 if(chart){resize();paint(chart,images,elapsed-settings.offset,settings.reduced)}
});
screenView.addEventListener('webglcontextlost',e=>{e.preventDefault();pause()});
screenView.addEventListener('webglcontextrestored',()=>{atlas.clear();initGraphics();if(chart)paint(chart,images,elapsed-settings.offset,settings.reduced)});
window.addEventListener('message',e=>{
 if(e.source!==parent||e.origin!==location.origin)return;
 if(e.data?.type==='play:start')openSession(e.data).catch(fail);
 if(e.data?.type==='play:reveal')reveal();
 if(e.data?.type==='play:pause')pause()
});
send('ready');
