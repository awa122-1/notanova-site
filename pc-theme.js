'use strict';
// Only the desktop shell imports this file. The renderer owns the clock so
// the title, the disc and both directions of RecordTrip use the same frame.
window.NovaTheme=(()=>{
 const themes=[
  ['sky','星球','#25252e','#ff708d','#64dfc3','#ffcd56','#ffe5eb','#fffdfd','#25252e'],
  ['citrus','橘子','#292c37','#ff822e','#39cbb1','#ffb93e','#ffead1','#fffaf4','#dd590e'],
  ['surf','鲸鱼','#163957','#0999bb','#38c8b0','#49b9e8','#c3f4f4','#f0fcff','#11658a'],
  ['sakura','樱花','#412840','#f5588c','#a281d8','#ff9298','#ffdaeb','#fff5fa','#a72f60'],
  ['snow','雪球','#222f54','#5389e9','#48c4ce','#91adff','#d6e7ff','#f4f8ff','#304f96'],
  ['moon','月夜','#f3f5ff','#b1cff7','#a5ddd9','#ffe0a8','#363f59','#1c202e','#b7d3f5']
 ].map(([id,name,ink,pink,aqua,gold,soft,bg,strong])=>({id,name,ink,pink,aqua,gold,soft,bg,strong}));
 const root=document.documentElement,btn=document.getElementById('theme-switch'),scene=document.getElementById('theme-scene');
 const back=scene.getContext('2d'),wrap=document.getElementById('wrap');
 const tau=2*Math.PI,clamp=u=>Math.max(0,Math.min(1,u));
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)};
 const colors=['ink','pink','aqua','gold','soft','bg','strong'];
 // Local coordinates in a 40-unit box for the inline SVG and cached canvas paths.
 const seaMarks={
  surf:'M-9 -2 C-2 -14 12 -13 19 -2 Q20 0 19 2 C12 13 -2 14 -9 2 '+
   'Q-21 16 -19 7 Q-17 0 -19 -7 Q-21 -16 -9 -2 Z '+
   'M12 -2 Q12 0 10 0 Q8 0 8 -2 Q8 -4 10 -4 Q12 -4 12 -2 Z',
  gull:'M-19 -3 Q-21 -6 -17 -6 Q-7 -6 0 1 Q6 -7 18 -7 Q21 -7 19 -4 Q8 -1 3 7 Q0 11 -3 7 Q-8 -1 -19 -3 Z',
  shell:'M-16 5 Q-23 -4 -15 -8 Q-14 -15 -7 -14 Q0 -21 7 -14 Q14 -15 15 -8 Q23 -4 16 5 '+
   'L7 13 Q10 18 4 17 Q0 15 -4 17 Q-10 18 -7 13 Z '+
   'M-1 8 L-1.8 -9 Q0 -13 1.8 -9 L1 8 Q0 10 -1 8 Z '+
   'M-5 8 L-11 -4 Q-12 -9 -8 -7 L-3 7 Q-3 10 -5 8 Z '+
   'M5 8 L11 -4 Q12 -9 8 -7 L3 7 Q3 10 5 8 Z'
 };
 function motif(id,x=0,y=0,r=20){
  const pt=(a,d=1)=>[x+r*d*Math.sin(a),y-r*d*Math.cos(a)].map(v=>+v.toFixed(3)).join(' ');
  const xy=(u,v)=>[x+u*r,y+v*r].map(n=>+n.toFixed(3)).join(' ');
  let p='';
  if(id==='crescent'){
   return 'M'+xy(.23,-.94)+'C'+xy(-.41,-1.06)+' '+xy(-.98,-.57)+' '+xy(-.94,.08)+
    'C'+xy(-.87,1.09)+' '+xy(.55,1.34)+' '+xy(.93,.31)+'Q'+xy(.98,.17)+' '+xy(.84,.24)+
    'C'+xy(.06,.55)+' '+xy(-.41,-.43)+' '+xy(.25,-.82)+'Q'+xy(.39,-.92)+' '+xy(.23,-.94)+'Z';
  }
  // A slim four-point glint for the moonlit controls and hand-drawn mascot.
  if(id==='moon')return 'M'+xy(0,-1)+'Q'+xy(.13,-.14)+' '+xy(.86,0)+'Q'+xy(.13,.14)+' '+xy(0,1)+
   'Q'+xy(-.13,.14)+' '+xy(-.86,0)+'Q'+xy(-.13,-.14)+' '+xy(0,-1)+'Z';
  if(seaMarks[id])return seaMarks[id].replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,u,v)=>xy(u/20,v/20));
  if(id==='starfish'){
   for(let i=0;i<5;i++){
    const a=tau*i/5;
    if(!i)p='M'+pt(a-.23,.74);
    p+='Q'+pt(a,1.24)+' '+pt(a+.23,.74)+'Q'+pt(a+tau/10,.27)+' '+pt(a+tau/5-.23,.74);
   }
   return p+'Z'
  }
  if(id==='citrus'){
   for(let k=0;k<7;k++){
    const a=tau*k/7;
    p+='M'+pt(a,.11)+'L'+pt(a-.36,.79)+'Q'+pt(a-.41,.96)+' '+pt(a-.22,.97)+'Q'+pt(a,1.02)+' '+pt(a+.22,.97)+'Q'+pt(a+.41,.96)+' '+pt(a+.36,.79)+'Z'
   }
   return p;
  }
  if(id==='snow'){
   for(let k=0;k<6;k++){
    const a=tau*k/6;
    for(const [off,d] of [[-.54,.15],[-.13,.47],[-.39,.68],[-.26,.77],[-.08,.63],[-.055,.98],[.055,.98],[.08,.63],[.26,.77],[.39,.68],[.13,.47]])
     p+=(p?'L':'M')+pt(a+off,d);
   }
   return p+'Z'
  }
  if(id==='sakura'){
   for(let k=0;k<5;k++){
    const a=tau*k/5;
    p+=(p?'L':'M')+pt(a-tau/10,.26)+'Q'+pt(a-.66,.85)+' '+pt(a-.13,1)+'L'+pt(a,.81)+'L'+pt(a+.13,1)+'Q'+pt(a+.66,.85)+' '+pt(a+tau/10,.26);
   }
   return p+'Z M'+xy(-.13,0)+'a'+r*.13+' '+r*.13+' 0 1 0 '+r*.26+' 0a'+r*.13+' '+r*.13+' 0 1 0 '+(-r*.26)+' 0Z'
  }
  for(let k=0;k<4;k++)p+=(p?'':'M'+pt(0))+'Q'+pt((k+.5)*tau/4,.25)+' '+pt((k+1)*tau/4);
  return p+'Z'
 }
 const shapes=Object.fromEntries([...themes.map(t=>t.id),'starfish'].map(id=>[id,new Path2D(motif(id))]));
 let index=0;
 try{index=Math.max(0,themes.findIndex(t=>t.id===localStorage.getItem('nn.pc.theme')))}catch{}
 let palette=themes[index],current=palette.id;
 function svg(id=current==='surf'?'shell':current){
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="currentColor" stroke="none" aria-hidden="true"><path fill-rule="evenodd" d="'+motif(id,20,20)+'"/></svg>'
 }
 function glyph(c,x,y,r,a=0,color=palette.pink,id=current){
  if(r<=0)return;
  c.save();c.translate(x,y);c.rotate(a);c.scale(r/20,r/20);c.fillStyle=color;c.fill(shapes[id],'evenodd');c.restore()
 }
 const originals=new WeakMap();
 function replace(el,x,y,r,shape=current){
  if(!el)return;
  if(!originals.has(el))originals.set(el,el.getAttribute('d'));
  el.setAttribute('d',current==='sky'?originals.get(el):motif(shape,x,y,r));
  el.setAttribute('fill-rule','evenodd')
 }
 function decorate(){
  const sea=current==='surf';
  replace(document.getElementById('startSpark'),0,0,sea?24:21);
  // Only the launch tip changes. Keep the burst and the night sky on the same glint.
  document.querySelector('#begin .noteTip > .star').setAttribute('href',current==='moon'?'#moonPlane':'#startSpark');
  for(const mark of document.querySelectorAll('#begin .burst use'))mark.setAttribute('href',sea?'#seaFoam':'#startSpark');
  replace(document.getElementById('sleepStar'),0,0,16);
  const orange=current==='citrus';
  const [accent,y,r]=sea?['gull',21,21]:orange?['citrus',14,14]:
   current==='moon'?['crescent',17,15]:[current,21,17];
  for(const el of document.querySelectorAll('#logo>svg>path,.brandName>svg>path,.loadingGlint'))replace(el,417,y,r,accent);
  const logo=document.querySelector('#logo>svg>path');
  if(logo)logo.classList.add('theme-letter');
  const next=themes[(index+1)%themes.length].name;
  btn.title='切换主题 · '+palette.name+' → '+next;
  btn.setAttribute('aria-label','切换主题，当前'+palette.name+'，下一个'+next);
  btn.querySelector('g').innerHTML='<path fill="var(--theme-pink)" fill-rule="evenodd" d="'+motif(current,20,20,8.5)+'"/>';
  if(current==='sky')wrap.style.removeProperty('--glint-mask');
  else wrap.style.setProperty('--glint-mask','url("data:image/svg+xml,'+encodeURIComponent(svg(sea?'starfish':current))+'") center/100% 100% no-repeat');
 }
 function apply(){
  palette=themes[index];current=palette.id;
  root.dataset.theme=current;
  for(const name of colors)root.style.setProperty('--theme-'+name,palette[name]);
  if(document.readyState!=="loading")decorate();
 }
 // Same transition windows (in seconds) as the site's continuous reel.
 // A press plays just the next window. The sky, sea, wind and snow clocks
 // keep advancing when the user stays on one stop.
 const {snowAt,nightAt,moonAt}=SceneArt;
 const starts=[nightAt-1.46,-1.24,5.46,12.07,snowAt-.85,moonAt];
 const ends=[nightAt+1.3,1.68,7.64,14.51,snowAt+1.82,moonAt+2.1];
 const still=[-4,4,8.6,16,23,moonAt+2.35];
 const epochs=[0,0,5.85,12.28,snowAt,moonAt];
 const beat=(t,s,d)=>.5-.5*Math.cos(Math.PI*clamp((t-s)/d));
 let clock=0,clockAt=null,q=still[index],moving=false;
 let lastDraw=-Infinity,lastState=null;
 const born=epochs.map(v=>v-q);
 // Drive the player from the same eased value as the sky, including the
 // reverse transition into the transparent skin of the first theme.
 const player=document.getElementById('now');
 function playerDusk(night){
  const turning=moving&&q>=moonAt;
  if(turning){
   player.style.setProperty('--night-mix',(night*100).toFixed(2)+'%');
   player.style.setProperty('--night-ink',(ease((night-.44)/.14)*100).toFixed(2)+'%');
  }else if(root.classList.contains('moon-turn')){
   player.style.removeProperty('--night-mix');player.style.removeProperty('--night-ink')
  }
  root.classList.toggle('moon-turn',turning)
 }
 function playNext(){
  if(index===1)SceneArt.reset();
  q=starts[index];born[index]=clock+epochs[index]-q;
  moving=true;
 }
 function unlock(){
  moving=false;
  btn.removeAttribute('aria-disabled')
 }
 function settle(){
  q=still[index];
  epochs.forEach((offset,i)=>born[i]=clock+offset-q);
  SceneArt.reset();lastDraw=-Infinity;
  // Instant changes still need a short guard against double clicks.
  moving=false;
  setTimeout(unlock,420);
 }
 function advance(ts){
  const dt=Math.max(0,(ts-(clockAt??ts))/1000);
  clockAt=ts;
  clock+=dt;
  if(!moving)return;
  q=Math.min(ends[index],q+dt);
  if(q===ends[index])unlock();
 }
 function next(event){
  // Keep keyboard focus, but do not enqueue requests or change the clock mid-wipe.
  if(btn.hasAttribute('aria-disabled'))return;
  if(screenId!=='home'||lock||frame||Launch.busy||RecordTrip.active||NovaOpening.active||document.querySelector('dialog[open]'))return;
  btn.setAttribute('aria-disabled','true');
  if(event.detail>0)btn.blur();
  advance(performance.now());
  index=(index+1)%themes.length;
  if(config.reduced)settle();
  else playNext();
  lastDraw=-Infinity;
  playerDusk(index===0?1:0);
  apply();
  try{localStorage.setItem('nn.pc.theme',current)}catch{}
  window.dispatchEvent(new Event('nova-theme'));
  sound(3);
  if(!config.reduced){
   const icon=btn.querySelector('svg');
   icon.getAnimations().forEach(a=>a.cancel());
   icon.animate([{transform:'rotate(0)'},{transform:'rotate(-12deg) scale(.88)',offset:.17},{transform:'rotate(35deg) scale(1.1)',offset:.59},{transform:'rotate(0deg)'}],485,{easing:'ease-in-out'});
  }
 }
 function drawScene(ts,state,visible,reduced){
  const painting=state.q>-.39&&state.q<nightAt+.43&&visible>0;
  const opacity=painting?String(visible):'0';
  if(scene.style.opacity!==opacity)scene.style.opacity=opacity;
  if(!painting)return;
  const quality=document.body.dataset.quality,limit=quality==='low'?850:quality==='medium'?1248:1810;
  if(!moving&&!reduced&&ts>=lastDraw&&ts-lastDraw<(quality==='low'?32:quality==='medium'?22:15))return;
  const z=Math.min(devicePixelRatio,limit/innerWidth,limit*.7/innerHeight);
  const w=Math.max(1,Math.round(innerWidth*z)),h=Math.max(1,Math.round(innerHeight*z));
  const resize=w!==scene.width||h!==scene.height;
  if(resize){scene.width=w;scene.height=h}
  if(!resize&&!moving&&lastDraw!==-Infinity&&reduced)return;
  lastDraw=ts;
  back.clearRect(0,0,w,h);
  SceneArt.background(back,state,w,h,w*.685,h*.495);
 }
 function frameAt(ts,reduced,trip,x,y){
  if(reduced&&moving)settle();
  if(reduced)clockAt=ts;
  else advance(ts);
  const citrus=clock-born[1],sea=clock-born[2],spring=clock-born[3];
  const winter=index===3?q-snowAt:clock-born[4];
  const lunar=clock-born[5],dusk=beat(q,moonAt,2.04),night=dusk*(1-beat(q,nightAt-1.46,1.89));
  // Keep the wordmark readable while the delayed sky catches up with a press.
  root.classList.toggle('moon-edge',(current==='moon')!==(night>(current==='moon' ? .43 : .56)));
  playerDusk(night);
  const phase=SceneArt.fruitPhase(citrus);
  const leaving=q<0?ease((q+1.24)/1.20):0;
  const returning=q>=nightAt-1.46&&moving;
  const opened=q<0?1:ease((q-(nightAt-.14))/.70);
  const sky=opened*(1-ease((leaving-.14)/.86));
  const entry=beat(q,0,1.28),drop=beat(q,5.85,1.37),exit=beat(q,nightAt-1.46,1.46);
  const fruit=entry*(1-drop);
  const face=q<0?1:(1-beat(phase,1.99,.35))*(1-beat(q,5.85,.51))+beat(q,nightAt-.72,.72);
  const blink=beat(phase,.43,.18)-beat(phase,.73,.21)+beat(phase,1.68,.15)-beat(phase,1.94,.15);
  const tuck=-.041*Math.sin(entry*tau)-.032*Math.sin(drop*tau)+.036*Math.sin(exit*tau);
  const delta=q-(nightAt+.376);
  const age=returning?2430+delta*1000-1250*clamp(-delta/.8)**2:null;
  const pen=leaving>0?2820-1200*leaving:q>=0&&q<nightAt-1.46?0:
   returning?1620+1200*ease((q-(nightAt-.86))/1.13):null;
  const state={q,entry,drop,exit,fruit,face,blink,sky,age,pen,tuck,leaving,returning,
   citrus,phase,sea,spring,winter,lunar,dusk,night,x,y,blend:entry-exit};
  drawScene(ts,state,1-(trip?.fold||0),reduced);
  return lastState=state;
 }
 function print(c,state,mix,tilt,radius){
  if(!state.blend||mix>=.86)return;
  // Draw at native size. The entire painting contracts into the record
  // label on the trip to the library, including anything outside its edge.
  c.save();c.rotate(-tilt);
  const scale=radius/(165+22*state.blend);
  c.scale(scale,scale);c.rotate(-mix*.65);
  SceneArt.disc(c,state);
  if(state.dusk>0)MoonArt.fringe(c,state,mix);
  c.restore();
 }
 const api={get id(){return current},get colors(){return palette},svg,glyph,motif,frameAt,print,
  tap(){if(current!=='sky'&&!config.reduced)SceneArt.tap(current,lastState)}};
 btn.addEventListener('click',next);
 apply();
 document.addEventListener('DOMContentLoaded',()=>{decorate();window.dispatchEvent(new Event('nova-theme'))},{once:true});
 return api
})();

