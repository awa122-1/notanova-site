'use strict';
// The two Os are playable-looking notes. The second one carries the live
// mascot out of the title and into its normal orbit, all on the menu clock.
const NovaOpening=(()=>{
 const d=document,home=d.getElementById('home'),logo=d.getElementById('logo');
 const wrap=d.getElementById('wrap'),sky=d.getElementById('universe');
 const nav=d.getElementById('homeNav'),head=d.querySelector('header'),foot=d.querySelector('footer');
 const mark=Expression.lettering,{letters,rings,spark}=mark;
 const handoffMs=2430;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const unit=(t,a,b)=>clamp((t-a)/(b-a));
 const ease=x=>x*x*(3-2*x);
 const s=(t,a,b)=>ease(unit(t,a,b));
 const arch=x=>Math.sin(Math.PI*x);
 const pulse=(t,a,b)=>arch(unit(t,a,b))**2;
 const {ink,pink:rose,aqua:mint,gold}=NovaTheme.colors;
 const dims=[39,113,166,225,315,390,451,514],begins=[312,0,372,463,431,0,538,608];
 let active=false,started=false,still=false,startTime,extras,caption,context,control,landing;
 let x0,y0,planetX,planetY,drawn=false;
 function releaseDots(){
  for(const r of rings){r.style.opacity=0;r.style.fill='';r.style.strokeWidth=''}
 }
 const strokes=[];
 let spelled=false;
 function start(){
  if(started)return;
  active=started=true;
  try{
   still=config.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
   wrap.inert=true;
   home.classList.remove('enter');home.classList.add('returning');
   mark.live=0;
   // Use the actual layout, in design pixels. Resizing only scales #wrap.
   const page=wrap.getBoundingClientRect(),box=logo.getBoundingClientRect(),z=page.width/1440||1;
   x0=(box.left+.5*box.width-page.left)/z;y0=(box.top+.5*box.height-page.top)/z;
   planetX=sky.offsetLeft+sky.offsetWidth*.5;planetY=sky.offsetTop+sky.offsetHeight*361/730;
   extras=d.createElement('div');extras.id='overture';extras.setAttribute('aria-hidden','true');
   caption=d.querySelector('#brand .roundType').cloneNode(true);
   if(!still){
    const canvas=d.createElement('canvas');canvas.width=$('universe').width*(window.NovaMobile ? .93 : 1.5);canvas.height=Math.round(canvas.width*9/16);
    canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%';
    context=canvas.getContext('2d');context.setTransform(canvas.width/1440,0,0,canvas.height/810,0,0);
    extras.append(canvas);
    for(let i=0;i<letters.length;i++){
     const el=letters[i];
     if(i===1||i===5)continue;
     const parts=el.tagName==='g'?[...el.children]:[el];
     for(const part of parts){
      const length=part.getTotalLength()+1;
      part.style.strokeDasharray=length+' '+length;
      strokes.push({part,length,i})
     }
    }
   }
   extras.append(caption);wrap.insertBefore(extras,sky);
   control=new AbortController();
   const opt={capture:true,signal:control.signal};
   const skip=e=>{
    if(e.type==='keydown'&&(e.repeat||!['Enter','Space','Escape','NumpadEnter'].includes(e.code)))return;
    e.preventDefault();e.stopImmediatePropagation();finish()
   };
   window.addEventListener('click',skip,opt);
   window.addEventListener('keydown',skip,opt);
   d.addEventListener('visibilitychange',()=>{if(d.hidden)OpeningChime.stop()},{signal:control.signal});
   startTime=performance.now();
   if(!still)OpeningChime.start(begins,startTime);
   landing=setTimeout(finish,4200)
  }catch(e){console.warn(e);finish()}
 }
 function finish(){
  if(!active)return;
  active=false;clearTimeout(landing);control?.abort();OpeningChime.stop();
  extras?.remove();extras=caption=context=null;
  mark.live=1;
  for(const el of [sky,logo,nav,head,foot,...letters,spark]){
   el.style.opacity='';el.style.transform=''
  }
  for(const {part} of strokes){part.style.strokeDasharray='';part.style.strokeDashoffset=''}
  strokes.length=0;
  for(const el of [...letters,spark,...rings])el.removeAttribute('transform');
  releaseDots();
  spark.style.fill='';
  // Skipping before the first frame still needs a fully drawn home canvas.
  if(!drawn||still)NovaArt.intro(620);
  NovaArt.draw(performance.now(),'home',config);
  d.documentElement.classList.remove('opening');wrap.inert=false
 }
 function place(node,a,x=0,y=0,zoom=1){
  node.style.opacity=a;
  node.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')'
 }
 function center(cx,cy,zoom,tilt){
  logo.style.transform='translate('+(cx-x0)+'px,'+(cy-y0)+'px) rotate('+tilt+'deg) scale('+zoom+')'
 }
 function around(el,x,y,dx,dy,sx,sy,a=0){
  el.setAttribute('transform','translate('+(x+dx)+' '+(y+dy)+') rotate('+a+') scale('+sx+' '+sy+') translate('+(-x)+' '+(-y)+')')
 }
 // Lift and land the whole word together. Only the home idle loop moves individual letters.
 function unfold(t){
  const u=unit(t,1270,2070),p=u*u*u*(10+u*(-15+6*u));
  const dip=pulse(t,1180,1440),lift=arch(p);
  const land=pulse(t,1810,2090),rebound=pulse(t,2030,2290),settle=pulse(t,2240,2400);
  const y=369+(y0-369)*p+4*dip-33*lift+8*land-5.5*rebound+1.1*settle;
  const tilt=-3+.5*dip-1.55*lift+.72*land-.35*rebound;
  const zoom=1.52-.52*(p+.46*p*(1-p))-.029*land+.02*rebound-.004*settle;
  center(720+(x0-720)*p,y,zoom,tilt)
 }
 function spell(t){
  // Gather, spring apart along shallow arcs, then leave the counters open.
  const gather=s(t,0,116),fly=s(t,105,487),bounce=pulse(t,390,601);
  for(const [j,i] of [[0,1],[1,5]]){
   const sign=j?1:-1,x=dims[i],cx=277+sign*(36-19*gather);
   const dx=(cx-x)*(1-fly)+sign*4.4*bounce;
   const dy=-38*arch(fly)+5*bounce;
   const size=(.38+.62*fly+.071*bounce)*(.18+.82*s(t,-20,106));
   const stretch=1+.13*arch(fly)-.1*bounce;
   const dot=rings[j],el=letters[i];
   around(el,x,67,dx,dy,size*stretch,size/stretch);
   dot.setAttribute('transform',el.getAttribute('transform'));
   dot.style.fill=j?rose:ink;
   dot.style.strokeWidth=0;dot.setAttribute('r',20-9*s(t,303,558));
   dot.style.opacity=1-s(t,j?557:1060,j?742:1375)
  }
  for(const {part,length,i} of strokes)part.style.strokeDashoffset=length*(1-s(t,begins[i],begins[i]+289));
  for(const [i,el] of letters.entries()){
   if(i===1||i===5)continue;
   const u=t-begins[i],rise=s(u,0,242),accent=pulse(u,94,310),settle=pulse(u,264,415);
   el.style.opacity=s(u,0,70);
   const k=1+.095*accent-.074*settle;
   around(el,dims[i],92,0,17*(1-rise)-15*accent+3.5*settle-2.7*pulse(u,370,510),1/k,k,(i%2?1:-1)*7*(1-rise))
  }
  const glint=s(t,693,907)+.28*pulse(t,819,1056),turn=s(t,693,1060);
  around(spark,417,21,0,-21*(1-turn),glint,glint,-100*(1-turn));
  const shade=s(t,873,1134);
  spark.style.fill='rgb('+(255-218*shade)+','+(203-166*shade)+','+(81-33*shade)+')';
  spark.style.opacity=s(t,693,808)
 }

 // Brief accents share the rounded line caps of the notes and home equalizer.
 function accents(t){
  const c=context;
  c.clearRect(0,0,1440,810);
  if(t>1690)return;
  c.lineCap='round';
  function gleam(x,y,r,angle,col){
   if(NovaTheme.id!=='sky')return NovaTheme.glyph(c,x,y,r,angle,col);
   const k=r*.18;
   c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=col;c.beginPath();
   c.moveTo(0,-r);c.quadraticCurveTo(k,-k,r,0);c.quadraticCurveTo(k,k,0,r);
   c.quadraticCurveTo(-k,k,-r,0);c.quadraticCurveTo(-k,-k,0,-r);c.fill();c.restore()
  }
  for(const dir of [-1,1]){
   const a=unit(t,99,620);
   if(a>0&&a<1){
    c.globalAlpha=.8*arch(a);
    for(let n=0;n<2;n++){
     c.strokeStyle=n?(dir<0?mint:gold):(dir<0?ink:rose);c.lineWidth=n?3.8:6;
     c.beginPath();
     for(let i=0;i<17;i++){
      const k=ease(clamp(a*1.24-.32+i*.016));
      const x=710+dir*(30+(dir<0?205:146)*k),y=381-arch(k)*(53+n*13)-dir*11*k;
      if(i)c.lineTo(x,y);else c.moveTo(x,y)
     }
     c.stroke()
    }
   }
   const q=unit(t,367,889);
   c.globalAlpha=arch(q)*.58;c.strokeStyle=dir<0?rose:mint;c.lineWidth=5-4*q;
   c.beginPath();c.arc(dir<0?483:884,dir<0?395:372,50+48*(1-(1-q)**3),0,Math.PI*2);c.stroke();
   for(let j=0;j<3;j++){
    const dt=t-j*44,op=s(dt,762,999)*(1-s(dt,1267,1480));
    c.globalAlpha=op;c.strokeStyle=dir<0?rose:mint;c.lineWidth=6;
    const x=720+dir*(97+12*j+12*(1-op)),h=op*(4+(j===1?8:2)+4*Math.sin(.016*t+dir+j));
    c.beginPath();c.moveTo(x,487-h);c.lineTo(x,487+h);c.stroke()
   }
  }
  for(const [x,y,r,col,start] of [
   [306,291,24,gold,402],[276,323,9,mint,518],[398,493,11,rose,620],
   [1062,239,12,mint,647],[1138,417,23,rose,699],[1160,391,8,gold,815]
  ]){
   const a=s(t,start,start+240)*(1-s(t,1230,1540));
   c.globalAlpha=a;
   gleam(x+(x-720)*.054*(a-1),y+14*(1-a)+4*Math.sin(t*.006+x),r*(a+.2*pulse(t,start+113,start+331)),(1-a)*1.4+.2*Math.sin(t*.004+x),col)
  }
  c.globalAlpha=1
 }
 function animate(ts,t){
  if(t>=handoffMs){finish();return}
  logo.style.opacity=1;
  if(t<1350)spell(t);
  else if(!spelled){spell(1350);releaseDots();spelled=true}
  mark.live=s(t,2070,2400);
  unfold(t);
  const wind=pulse(t,1210,1580);
  const capIn=s(t,752,1030),capOut=s(t,1356,1590);
  place(caption,capIn*(1-capOut),0,20*(1-capIn)-8*capOut,1+.056*pulse(t,880,1114)-.15*capOut);
  if(context){accents(t);if(t>1690){context.canvas.remove();context=null}}
  if(t>525){
   // A small face hatches inside the pink o. Give the arc a low point
   // before expanding the orbit so the two silhouettes separate cleanly.
   const k=s(t,1305,2100),lift=arch(k),settle=pulse(t,2020,2340);
   const x=884+(planetX-884)*k+28*lift+9*wind;
   const y=372+(planetY-372)*k+110*lift+7*wind-7*settle;
   const body=s(t,1530,2190),rejoin=s(t,2000,2370),orbit=s(t,1740,2350);
   sky.style.opacity=s(t,533,707);
   sky.style.transform='translate('+(x-planetX)+'px,'+(y-planetY)+'px)';
   NovaArt.sketch(ts,false,{arrival:t,travel:1-rejoin,zoom:.103+.897*body+.031*settle,
    stretch:1+.065*wind-.047*lift+.023*settle,fold:1-orbit});
   drawn=rejoin>.97
  }
  const button=s(t,1770,2180),squish=pulse(t,2010,2280);
  place(nav,button,-17*(1-button),37*(1-button)-6*squish,.9+.1*button+.02*squish);
  const top=s(t,1860,2260),bottom=s(t,1990,2390);
  place(head,top,0,-18*(1-top));place(foot,bottom,0,16*(1-bottom))
 }
 function quiet(ts,t){
  if(t>=945){finish();return}
  const out=s(t,573,765),reveal=s(t,723,945),visible=s(t,0,192)*(1-out);
  if(t<744)center(720,369,1.35,-3);else center(x0,y0,1,-3);
  logo.style.opacity=visible+reveal;caption.style.opacity=visible;
  if(!drawn){NovaArt.sketch(ts,true);drawn=true}
  for(const node of [sky,head,nav,foot])node.style.opacity=reveal
 }
 function draw(ts){
  const t=Math.max(0,ts-startTime);
  try{if(still)quiet(ts,t);else animate(ts,t)}
  catch(e){console.warn(e);finish()}
 }
 return {start,draw,finish,handoffMs,get active(){return active}}
})();

// Same pop envelopes and sparkle as android/web/opening.js, on the PC animation clock.
const OpeningChime=(()=>{
 let bus,token=0;
 function stop(){
  ++token;
  if(!bus)return;
  const old=bus;bus=null;
  old.gain.setTargetAtTime(0,old.context.currentTime,.006);
  setTimeout(()=>old.disconnect(),45)
 }
 async function start(starts,startTime){
  if(!config.ui||config.mute||document.hidden)return;
  const own=++token;
  try{
   const ac=sceneAudio??=new AudioContext();
   if(!ac.createOscillator)return;
   if(ac.state!=='running')await ac.resume();
   if(own!==token||config.mute||!config.ui||ac.state!=='running'||document.hidden)return;
   const origin=ac.currentTime-(performance.now()-startTime)/1000;
   bus=ac.createGain();bus.gain.value=.21*config.ui;bus.connect(ac.destination);
   function pop(ms,hz,length,gain){
    const t=origin+ms/1000;
    if(t<ac.currentTime-.024)return;
    const osc=ac.createOscillator(),env=ac.createGain();
    osc.frequency.setValueAtTime(hz*.78,t);
    osc.frequency.exponentialRampToValueAtTime(hz*1.04,t+.029);
    osc.frequency.exponentialRampToValueAtTime(hz,t+.066);
    env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(gain,t+.009);
    env.gain.exponentialRampToValueAtTime(.0001,t+length);
    osc.connect(env).connect(bus);osc.start(t);osc.stop(t+length+.01);
    osc.onended=()=>{osc.disconnect();env.disconnect()}
   }
   // On desktop the t leads the second N. Use the earlier stroke for their shared note.
   for(const [index,hz,amp] of [[1,392,.95],[0,523,.8],[2,659,.64],[3,784,.64],[6,880,.5],[7,1046,.59]]){
    pop(starts[index]+87,hz,.185,amp)
   }
   pop(854,1568,.36,.34);pop(886,2093,.31,.12)
  }catch{if(own===token)stop()}
 }
 return {start,stop}
})();
