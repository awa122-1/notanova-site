'use strict';
// 柠檬汽水 · 16 bars in 4/4. The finish cue and the loop share one output.
const Encore=(()=>{
 const beat=60000/126;
 let nextNumber=0,bufferPromise,channel,fading,token=0,base=0,animated=[],report,clock=0,painted=-1000;
 function context(){
  if(!sceneAudio||sceneAudio.state==='closed')sceneAudio=new AudioContext();
  return sceneAudio
 }
 // These four local masters are stereo PCM16 WAV. Keep the exact 48 kHz
 // loop endpoints and avoid competing for the chart decoder on mobile.
 async function read(name){
  const response=await fetch('music/'+name+'.wav');
  if(!response.ok)throw Error(name+' '+response.status);
  const bytes=await response.arrayBuffer(),view=new DataView(bytes);
  if(view.getUint16(20,true)!==1||view.getUint16(22,true)!==2||view.getUint16(34,true)!==16||
     view.getUint32(24,true)!==48000||view.getUint32(40,true)!==bytes.byteLength-44)
   throw Error('Unexpected result audio format: '+name);
  const pcm=new Int16Array(bytes,44),buffer=context().createBuffer(2,pcm.length/2,48000);
  const left=buffer.getChannelData(0),right=buffer.getChannelData(1);
  for(let i=0;i<left.length;i++){
   left[i]=pcm[2*i]/32768;right[i]=pcm[2*i+1]/32768
  }
  return buffer
 }
 function load(){
  if(!bufferPromise){
   const job=read('result').catch(err=>{
    if(bufferPromise===job)bufferPromise=null;
    console.warn('结算音乐',err);return null
   });
   bufferPromise=job
  }
  return bufferPromise
 }
 const level=cue=>config.mute?0:cue?config.ui:.49*config.music;
 function volume(){
  if(!channel)return;
  const {gain,ctx,cue}=channel,t=ctx.currentTime;
  gain.gain.cancelScheduledValues(t);
  gain.gain.setTargetAtTime(level(cue),t,.025)
 }
 function disconnect(voice){
  const {src,gain}=voice;
  src.onended=null;src.disconnect();gain.disconnect();
  if(voice===channel)channel=null;
  if(voice===fading)fading=null
 }
 function stop(fade=.17){
  ++token;
  if(fading)disconnect(fading);
  const voice=channel;
  if(!voice)return;
  const {src,gain,ctx}=voice,t=ctx.currentTime;
  if(!fade||ctx.state!=='running'){
   disconnect(voice);src.stop();return
  }
  channel=null;fading=voice;
  gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(gain.gain.value,t);
  gain.gain.linearRampToValueAtTime(0,t+fade);src.stop(t+fade+.002)
 }
 async function play(offset,cue){
  stop(0);
  const own=token,requested=performance.now();
  if(cue&&!level(cue))return;
  try{
   const ctx=context();if(ctx.state!=='running')ctx.resume().catch(()=>{});
   const buf=await (cue?read(cue):load());
   if(own!==token||!buf||ctx.state==='closed'||(!cue&&(screenId!=='results'||frame)))return;
   // The first chime follows the paper fade. Account for a cold asset
   // read so the following notes still match the letter hops.
   if(cue){
    offset=(performance.now()-requested)/1000;
    if(offset>=buf.duration)return
   }
   const src=ctx.createBufferSource(),gain=ctx.createGain(),start=ctx.currentTime;
   src.loop=!cue;src.buffer=buf;
   gain.gain.setValueAtTime(0,start);
   gain.gain.linearRampToValueAtTime(level(cue),start+.0075);
   src.connect(gain);gain.connect(ctx.destination);
   const voice=channel={src,gain,ctx,cue,start:start-offset};
   src.onended=()=>disconnect(voice);
   try{src.start(start,offset%buf.duration)}catch(e){disconnect(voice);throw e}
  }catch(e){console.warn('结算音频',e)}
 }
 function announce(tier){
  play(0,tier);
  const own=token;
  return ()=>{if(own===token)stop(.08)}
 }
 const mark='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="22" cy="26" r="20" fill="#ff7695"/><path d="M11 27l7 7 14-16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 -3Q39 8 51 9Q39 10 38 22Q37 10 25 9Q37 8 38 -3" fill="#ffca53" stroke="white" stroke-width="1.8"/></svg>';
 const chainMark='<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke-width="6" stroke-linecap="round" transform="rotate(-38 24 25)"><path d="M21 16H13a9 9 0 0 0 0 18h8" stroke="#13c4ad"/><path d="M27 34h8a9 9 0 0 0 0-18h-8" stroke="#239ee0"/><path d="M16 25h16" stroke="#099dab"/></g><path d="M12 1Q13 9 21 10Q13 11 12 19Q11 11 3 10Q11 9 12 1" fill="#ffbd38"/></svg>';
 const trophy='<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="#df8c23" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7H2q0 10 8 10M25 7h5q0 10-8 10M16 19v7m-6 2h12"/><path d="M7 4h18c0 11-3 17-9 17S7 15 7 4" fill="#ffce55"/><path d="M11 8l1 5" stroke="#fff"/></svg>';
 const digits=n=>String(n).padStart(7,'0');
 function prepare(r,save,prev){
  const tier=NovaMedal.outcome(r),auto=!!(lastAuto||r.auto);
  report={score:r.score,save,tier,auto,perfect:tier==='ap',combo:tier==='ap'||tier==='fc'};clock=0;
  $('results').dataset.tier=tier;
  for(const fx of $('finalRank').querySelectorAll('span'))fx.remove();
  NovaMedal.set($('finalRank'),NovaMedal.grade(r.score));
  $('demoFlag').hidden=!auto;
  $('status').innerHTML=tier==='fc'?chainMark:tier==='ap'?NovaMedal.crownMark:mark;
  $('status').append(NovaMedal.name[tier]);
  const personal=$('personal');
  personal.hidden=auto||(!save&&prev<0);personal.classList.toggle('new',save);
  personal.innerHTML=trophy;
  personal.append(save?'个人最佳':'最高分');
  if(prev>=0)personal.append(tag('b',save?'+'+(r.score-prev):digits(prev)));
  jacket($('finalArt'),song);
  for(const [id,name] of [['finalName',song.title],['finalArtist',song.artist||'']]){
   $(id).textContent=name;$(id).title=name
  }
  const meta=[song.charter?'谱师  '+song.charter:!song.chart?'练习谱':'',song.illustrator?'曲绘  '+song.illustrator:'',level(song)];
  $('finalMeta').replaceChildren(...meta.filter(Boolean).map(v=>{const el=tag('span',v);el.title=v;return el}));
  $('distribution').replaceChildren();$('stats').replaceChildren();
  for(const [label,key] of [['PERFECT','perfect'],['GOOD','good'],['BAD','bad'],['MISS','miss'],['最大连击','combo']]){
   const cell=tag('div','');cell.append(tag('span',label),tag('b',r[key]??0));$('stats').append(cell);
   if(key!=='combo'){
    cell.dataset.judgment=key;
    if(r[key]>0){
     const piece=tag('i','');piece.style.flex=r[key];piece.dataset.judgment=key;$('distribution').append(piece)
    }
   }
  }
  $('score').textContent=digits(r.score);$('score').setAttribute('aria-label','得分 '+r.score)
 }
 function open(resume){
  base=performance.now();painted=-1000;nextNumber=0;
  for(const a of animated)a?.cancel();animated=[];
  play(resume?clock/1000:0);
  if(config.reduced||resume){
   $('score').textContent=digits(report.score);if(resume)base-=Math.max(1600,clock);
   draw(performance.now());if(window.NovaMobile&&resume){nextNumber=Infinity;$('score').textContent=digits(report.score)}return
  }
  const cue=(el,keys,beats,start,curve='cubic-bezier(.24,.78,.23,1)')=>animated.push(anim(el,keys,beats*beat,curve,start*beat));
  const pop=(el,start,amp=1)=>cue(el,[
   {transform:'translateY('+21*amp+'px) scale('+(1-.17*amp)+')',opacity:0},
   {transform:'translateY(-3px) scale(1.025)',opacity:1,offset:.69},{transform:'none',opacity:1}],.96,start);
  {
   const ap=report.tier==='ap',fc=report.tier==='fc',lift=ap?25:fc?18:11;
   const lag=window.NovaMobile?1.03:1.49;
   const rank=$('finalRank'),letters=[...rank.querySelectorAll(':scope > i')];
   // Fire a short trail from the score, stamp letters on the beat and settle.
   const comet=document.createElement('span');
   comet.className='rankComet';rank.append(comet);
   cue(comet,[{opacity:0,transform:'translate(117px,16px) scale(.14) rotate(120deg)'},
    {opacity:1,transform:'translate(66px,-30px) rotate(60deg)',offset:.5},
    {opacity:1,transform:'translate(0,0) scale(1.22)',offset:.85},
    {opacity:0,transform:'scale(.35) rotate(-20deg)'}],.75,lag-.52,'ease-in-out');
   // The row carries the main AP jump. Offset only the small ripple across the S's.
   const stagger=ap ? .081 : .132;
   if(ap)cue(rank,[
    {transform:'translateY(7px) scale(.78)'},{transform:'translateY(-19px) scale(1.04)',offset:.32},
    {transform:'scale(1.015,.96)',offset:.53},{transform:'none',offset:.64},
    {transform:'translateY(-10px)',offset:.85},{transform:'none'}
   ],1.96,lag,'cubic-bezier(.23,.66,.29,1)');
   for(const [i,l] of letters.entries()){
    const snap=[{transform:ap?'translateY(3px) scale(.86) rotate(-3deg)':'translateY(13px) scale(.38) rotate(-12deg)',opacity:0},
     {transform:ap?'translateY(-6px) scale(1.035) rotate(2deg)':'translateY(-'+lift+'px) scale(1.08) rotate(3deg)',opacity:1,offset:.54},
     {transform:'scale(1.05,.94)',offset:.79},{transform:'none'}];
    cue(l,snap,1.09,lag+i*stagger,'cubic-bezier(.2,.58,.32,1)');
    // No backwards fill on a second pop: it must not replace the first one.
    if(fc||ap)animated.push(l.animate([{transform:'none'},{transform:'translateY(-'+(ap?5:8)+'px) rotate(3deg)',offset:.44},{transform:'none'}],
      {delay:(lag+1.09+i*stagger)*beat,duration:beat*.78,easing:'ease-in-out'}))
   }
   const spill=ap?20:fc?15:10;
   for(let k=0;k<spill;k++){
    const a=(k+.22)/spill*Math.PI*2,dx=Math.cos(a)*(letters.length>1?105:79),dy=Math.sin(a)*76;
    const particle=document.createElement('span');particle.className='letterMote';
    rank.append(particle);
    const shift=(d,z)=>'translate('+dx*d+'px,'+dy*d+'px) rotate('+90*d+'deg) scale('+z+')';
    cue(particle,[{opacity:0,transform:shift(.33,.33)},{opacity:1,transform:shift(.84,1),offset:.42},
     {opacity:0,transform:shift(1.02,.15)}],1.15,lag+.15+k%4*.07,'ease-out')
   }
   if(ap||fc)Sparks.around(rank,ap?34:18,47,37,(lag+1.25)*beat);
   cue($('score'),[{transform:'none'},{transform:'translateY(-'+Math.round(lift*.25)+'px) scale(1.016)',offset:.4},{transform:'none'}],.72,lag+.36,'ease-in-out')
  }
  if(window.NovaMobile){
   pop(document.querySelector('.outL'),0,.48);
   pop(document.querySelector('.outR'),.1,.5);
   cue($('lp'),[{transform:'translate3d(-88px,0,0) rotate(-33deg)'},{transform:'none'}],1.14,.1);
   cue($('distribution'),[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],.9,.3);
   Sparks.burst(379,343,28,190,133,120);
   draw(base);return
  }
  cue($('finalArt'),[{opacity:0,transform:'translate(-43px,20px) scale(.81) rotate(-17deg)'},
   {opacity:1,transform:'translate(4px,-2px) scale(1.028) rotate(-5deg)',offset:.61},{transform:'rotate(-7deg)'}],1.44,0);
  cue($('lp'),[{opacity:0,transform:'translateX(-161px) scale(.88) rotate(-90deg)'},
   {opacity:1,transform:'translateX(9px) rotate(6deg)',offset:.74},{transform:'none'}],1.55,.26);
  pop($('status'),.1);if(report.auto)pop($('demoFlag'),.32,.6);
  pop($('finalName'),.64);pop($('finalArtist'),.79);pop($('finalMeta'),.94);
  pop($('score'),.3,.27);
  cue($('distribution'),[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],1.06,.9);
  for(const [i,cell] of [...$('stats').children].entries())pop(cell,1+i*.23);
  if(!$('personal').hidden)pop($('personal'),1.85,1.5);
  pop(document.querySelector('.replay'),1.81,.45);
  Sparks.burst(379,343,42,202,138,Math.round(.79*beat));
  if(report.save)Sparks.around($('personal'),25,42,84,2*beat);
  draw(base)
 }
 // The lower ribbon passes behind the sleeve. Notes and sparkles sit in front.
 const canvas=id=>document.getElementById(id).getContext('2d');
 const back=canvas('staff'),front=canvas('chimes');
 const ink='#25252e',rose='#ff7796',mint='#59d9bb',honey='#ffcb55',tau=Math.PI*2;
 function sparkle(c,x,y,r,col,angle=0,border=0){
  const j=r*.18;c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.moveTo(0,-r);
  c.quadraticCurveTo(j,-j,r,0);c.quadraticCurveTo(j,j,0,r);c.quadraticCurveTo(-j,j,-r,0);c.quadraticCurveTo(-j,-j,0,-r);
  if(border){c.lineWidth=border;c.strokeStyle='white';c.stroke()}
  c.fillStyle=col;c.fill();c.restore()
 }
 function music(c,x,y,s,col,angle,pair){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);c.fillStyle=c.strokeStyle=col;c.lineWidth=6;
  function stem(){
   c.beginPath();c.ellipse(-8,10,11,8,-.27,0,tau);c.fill();
   c.beginPath();c.moveTo(0,8);c.lineTo(0,-21);c.stroke()
  }
  stem();c.beginPath();c.moveTo(0,-20);
  if(pair){c.lineTo(27,-26);c.lineWidth=9;c.stroke();c.translate(27,-6);c.lineWidth=6;stem()}
  else{c.quadraticCurveTo(17,-10,12,0);c.stroke()}
  c.restore()
 }
 function stageArt(ph,entry){
  const a=back,c=front;
  const bob=Math.sin(ph*Math.PI),kick=(.5+.5*Math.cos(ph*tau))**4;
  for(const g of [a,c]){
   g.setTransform(g.canvas.width/640,0,0,g.canvas.height/448,0,0);g.clearRect(0,0,640,448);
   g.lineJoin=g.lineCap='round';g.globalAlpha=entry
  }
  a.save();a.translate(316,217);a.rotate(-.36+.014*bob);
  for(const [radius,h,w,col] of [[319,122,2.5,'#efccd8'],[306,106,17,'#ffadbe'],[309,93,3,'#fff']]){
   a.beginPath();a.ellipse(0,0,radius,h,0,0,tau);a.lineWidth=w;a.strokeStyle=col;a.stroke()
  }
  a.restore();
  const shift=5*bob;
  sparkle(c,92,104+shift,41+5*kick,honey,.12+.08*bob,7);
  sparkle(c,48,70+shift,14,ink,-.18);
  sparkle(c,124,60-shift,11,rose);
  sparkle(c,549,355+shift,28+4*kick,rose,.1-.12*bob,5);
  sparkle(c,585,336-shift,11,ink,.09);
  sparkle(c,462,407+shift,16,honey,.14*bob);
  music(c,519,56-shift-6*kick,.99,mint,.25+.13*bob,true);
  music(c,52,316+shift-5*kick,.86,ink,-.27+.1*bob,false);
  for(const [x,y,r,co] of [[35,277,5,rose],[61,358,7,mint],[480,34,5,ink],[582,90,6,honey],[602,307,5,mint]]){
   c.beginPath();c.arc(x,y+shift,r,0,tau);c.fillStyle=co;c.fill()
  }
 }
 function draw(ts){
  if(!report)return;
  const reduced=config.reduced;
  const ms=clock=Math.max(0,ts-base);
  if(window.NovaMobile){
   if(painted<0){stageArt(0,1);painted=ts}
   if(ms<nextNumber)return;
   nextNumber=reduced||ms>=600?Infinity:ms+30;
   const u=reduced?1:Math.min(1,ms/600);
   const value=digits(Math.round((1-(1-u)**2.4)*report.score));
   if($('score').textContent!==value)$('score').textContent=value;
   return
  }
  if(!reduced&&ms<1000){
   const u=Math.max(0,Math.min(1,(ms/beat-.36)/1.56));
   $('score').textContent=digits(Math.round((1-(1-u)**2.4)*report.score))
  }else if($('score').textContent!==digits(report.score))$('score').textContent=digits(report.score);
  if(reduced&&painted>=0)return;
  const phase=reduced?0:channel&&channel.ctx.state==='running'?(channel.ctx.currentTime-channel.start)*1000/beat:ms/beat;
  $('platter').style.transform='rotate('+phase/16+'turn)';
  if(ts-painted<1000/36)return;
  painted=ts;stageArt(phase,reduced?1:Math.min(1,ms/510))
 }
 // Read the live pose before the results page loses its rotation and layout.
 // This also works if Return is tapped while the score is still counting up.
 function captureSleeve(){
  if(config.reduced)return {};
  function pose(el){
   const b=el.getBoundingClientRect(),transform=getComputedStyle(el).transform;
   const m=new DOMMatrixReadOnly(transform==='none'?undefined:transform);
   const angle=Math.atan2(m.b,m.a);
   return {x:b.left+b.width/2,y:b.top+b.height/2,angle,
    size:b.width/(Math.abs(Math.cos(angle))+Math.abs(Math.sin(angle)))}
  }
  const labels=[];
  for(const id of ['Name','Artist']){
   const el=$('final'+id),b=el.getBoundingClientRect();
   if(!el.textContent||el.scrollWidth>el.clientWidth)continue;
   labels.push({el,id:id.toLowerCase(),x:b.left+b.width/2,y:b.top+b.height/2,font:parseFloat(getComputedStyle(el).fontSize)})
  }
  const disc=pose($('lp'));
  disc.angle+=pose($('platter')).angle;
  return {disc,cover:pose($('finalArt')),labels,song}
 }
 function returnToLibrary(from){
  const page=$('results'),root=$('root'),clips=[];
  const duration=config.reduced?165:660;
  const ease='cubic-bezier(.32,0,.21,1)';
  function play(el,keys,ms,delay=0){
   const a=el.animate(keys,{duration:ms,delay,easing:ease,fill:'both'});
   clips.push(a);return a
  }
  function enter(el,x,y,delay){
   return play(el,[{opacity:0,transform:'translate3d('+x+'px,'+y+'px,0)'},{opacity:1,transform:'none'}],duration-delay,delay)
  }
  function finish(){
   page.hidden=true;
   for(const a of clips){a.onfinish=a.oncancel=null;a.cancel()}
   $('finalArt').hidden=$('lp').hidden=false;
   $('album').style.zIndex='';
   root.inert=false;lock=false;
   if(screenId==='library'&&!frame&&shown.length)queuePreview()
  }
  clearTimeout(timer);lock=true;root.inert=true;
  try{
   let last;
   if(config.reduced||!shown.length||from.song!==song){
    play(page,[{opacity:1},{opacity:0}],duration);
    last=play($('library'),[{opacity:0},{opacity:1}],duration)
   }else{
    const z=$('wrap').getBoundingClientRect().width/1440;
    function fly(el,start,angle){
     const b=el.getBoundingClientRect();
     const x=(start.x-b.left-b.width/2)/z,y=(start.y-b.top-b.height/2)/z;
     const scale=start.font?start.font/parseFloat(getComputedStyle(el).fontSize):start.size/b.width;
     // Cover, disc and title share the same shallow arc and settling time.
     const keys=[];
     for(let i=0;i<=12;i++){
      const u=1-i/12,lift=-12*Math.sin(Math.PI*u);
      const transform='translate3d('+x*u+'px,'+(y*u+lift)+'px,0) rotate('+angle*u+'rad) scale('+(1+(scale-1)*u)+')';
      keys.push({transform})
     }
     play(el,keys,duration)
    }
    // Reuse the library artwork instead of drawing a duplicate scene.
    const turn=.48;
    fly($('jacket').parentElement,from.cover,from.cover.angle);
    fly($('grooves').parentElement,from.disc,-turn);
    const linked=new Set();
    for(const label of from.labels){
     const el=$(label.id);
     if(el.scrollWidth>el.clientWidth||el.textContent!==label.el.textContent)continue;
     fly(el,label,0);linked.add(el);
     play(label.el,[{opacity:0},{opacity:0}],duration)
    }
    $('album').style.zIndex='1';
    NovaArt.alignRecord(from.disc.angle+turn);
    $('finalArt').hidden=$('lp').hidden=true;
    play(page,[{opacity:1,transform:'none'},{opacity:0,transform:'translate3d(-31px,-7px,0)'}],210);
    enter($('libraryNav'),0,-10,95);
    enter($('sample'),0,6,310);
    for(const el of [...$('album').children].slice(1))if(!linked.has(el))enter(el,0,22,linked.size?365:210);
    last=enter($('catalog'),60,0,210)
   }
   last.onfinish=last.oncancel=finish
  }catch(e){finish();console.warn(e)}
  return true
 }
 return {load,open,prepare,draw,stop,volume,announce,captureSleeve,returnToLibrary,get playing(){return !!channel&&channel.ctx.state==='running'},get gain(){return channel?.gain.gain.value??0}}
})();
