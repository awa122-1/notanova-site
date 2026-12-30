'use strict';
// Button sounds share the menu mixer. No new audio clock or hit listeners on the playfield.
(()=>{
 const playButtons={pause:'low',resume:'up',restart:'turn',return:'back'};
 if(document.getElementById('hud')){
  for(const id of Object.keys(playButtons)){
   document.getElementById(id).addEventListener('click',()=>{
    parent.postMessage({type:'play:button',id},location.origin)
   },true)
  }
  return
 }

 // Short, rounded plucks. Two-note gestures use the same scale as the menu melody.
 const cues={tap:[784],low:[523.25],up:[659.25,987.77],back:[659.25,440],turn:[587.33,880]};
 let last=-Infinity,bus;
 function quiet(){
  if(!bus)return;
  bus.gain.setTargetAtTime(0,bus.context.currentTime,.003);
  bus=null
 }
 function play(kind){
  if(config.mute||!config.ui)return;
  const stamp=performance.now();
  if(stamp-last<38)return;
  last=stamp;
  try{
   const ctx=sceneAudio??=new AudioContext();
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   quiet();
   const out=bus=ctx.createGain(),now=ctx.currentTime;
   out.gain.value=config.ui;out.connect(ctx.destination);
   function pluck(hz,t,volume,length,bend){
    const osc=ctx.createOscillator(),amp=ctx.createGain();
    osc.frequency.setValueAtTime(hz*bend,t);
    osc.frequency.exponentialRampToValueAtTime(hz,t+.019);
    amp.gain.setValueAtTime(0,t);
    amp.gain.linearRampToValueAtTime(volume,t+.0025);
    amp.gain.exponentialRampToValueAtTime(.00008,t+length);
    osc.connect(amp).connect(out);
    osc.start(t);osc.stop(t+length+.002)
   }
   const [note,echo]=cues[kind];
   pluck(note,now,.106,.123,1.27);
   pluck(note*2.013,now,.022,.052,1.06);
   if(echo)pluck(echo,now+.045,.065,.114,1.08)
  }catch{/* An unavailable output device must never block a click. */}
 }

 // Read the previous selection before the button action runs. Launch, navigation,
 // sorting choices and changing songs already have their own sounds in game.js.
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled||frame||lock||e.detail>1)return;
  switch(b.id){
   case 'sound':quiet();break;
   case 'no':play('back');break;
   case 'yes':case 'bring':play('up');break;
   case 'refresh':case 'reset':play('turn');break;
   case 'sort':play(b.getAttribute('aria-expanded')==='true'?'low':'tap');break;
   case 'back':
    if(screenId==='home'||screenId==='library'||screenId==='settings'&&(previous==='home'||previous==='results'))play('back');
    break;
   case 'sample':case 'now':play(Radio.paused?'tap':'low');break;
   default:
    if(b.matches('#fields button'))play(b.getAttribute('aria-pressed')==='true'?'low':'tap')
  }
 },true);
 window.addEventListener('message',e=>{
  if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin||e.data?.type!=='play:button')return;
  const id=e.data.id;
  if(!Object.hasOwn(playButtons,id)||id==='return'&&screenId!=='library')return;
  play(playButtons[id])
 })
})();
