'use strict';
const NovaArt=(()=>{
 const tau=Math.PI*2,pi=Math.PI,ink='#25252e',pink='#ff708d',gold='#ffcd56',aqua='#64dfc3',white='#fffdfd',cos=Math.cos,sin=Math.sin;
 function painter(c){
 const arc=(x,y,r,col,w=0,a=0,b=tau)=>{c.beginPath();c.arc(x,y,r,a,b);if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}};
 const line=(x,y,u,v,col,w)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 function star(x,y,r,col,a=0){
  if(NovaTheme.id!=='sky'&&c.canvas.id!=='universe'){NovaTheme.glyph(c,x,y,r,a,col);return}
  const s=r*.18;c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(s,-s,r,0);c.quadraticCurveTo(s,s,0,r);c.quadraticCurveTo(-s,s,-r,0);c.quadraticCurveTo(-s,-s,0,-r);c.fillStyle=col;c.fill();c.restore()
 }
 function note(x,y,r,col,a=0){arc(x,y,r*.78,col);for(let d=0;d<2;d++)arc(x,y,r,col,r*.102,d*pi+a+.129,(d+1)*pi+a-.129)}
 function hold(x,y,r,col,rotation,len){
  c.save();c.translate(x,y);c.rotate(rotation);
  let g=c.createLinearGradient(-len,0,0,0);g.addColorStop(0,col+'00');g.addColorStop(.85,col+'e7');g.addColorStop(1,col);
  c.fillStyle=g;c.fillRect(-len,-r*.735,len,r*1.47);
  arc(0,0,r*.735,col);arc(0,0,r,col,r*.115,-2.1,2.1);arc(0,0,r,col,r*.115,-2.54,-2.35);arc(0,0,r,col,r*.115,2.35,2.54);c.restore()
 }
 return {arc,line,star,note,hold}}
 const step=(k,v)=>{for(let i=1;i<k.length;i++){const [b,y]=k[i];if(v<=b){const [a,x]=k[i-1],u=Math.max(0,(v-a)/(b-a));return x+(y-x)*u*u*(3-2*u)}}return k.at(-1)[1]};
 const sky=document.getElementById('universe'),c=sky.getContext('2d'),{arc,line,star,note,hold}=painter(c);
 let t0=performance.now(),eyeX=0,eyeY=0,tx=0,ty=0,mood=0,active=0,mode=0;
 document.addEventListener('pointermove',e=>{const b=sky.getBoundingClientRect();if(!b.width)return;tx=Math.tanh((e.clientX-b.x-b.width/2)/b.width*2.5);ty=Math.tanh((e.clientY-b.y-b.height/2)/b.height*2.5)});
 const clamp=n=>Math.max(0,Math.min(1,n));
 const easeTint=(v,a,b)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)};
 // One printing plate for the jacket, the moving disc and the results screen.
 function press(canvas){
  const p=canvas.getContext('2d'),{arc,star}=painter(p),s=canvas.width/418;
  p.setTransform(s,0,0,s,canvas.width/2,canvas.height/2);p.clearRect(-209,-209,418,418);
  p.lineCap='round';
  arc(0,0,204,white);arc(0,0,198,ink,4.5);
  arc(0,0,189,ink);arc(0,0,181,'#494752',2);
  for(let i=0;i<13;i++)arc(0,0,87+7.1*i,i%4===0?'#41404b':'#35343f',i%4===0?2.4:1.8);
  for(const a of [-.85,pi-.85]){
   p.lineCap='butt';arc(0,0,131,'#ffffff18',92,a-.14,a+.14);
   arc(0,0,131,'#ffffff0c',92,a+.18,a+.28);
   p.lineCap='round';arc(0,0,167,'#fff9f5',4,a-.19,a+.29);
   arc(0,0,159,'#fff9f577',2.6,a-.22,a+.11)
  }
  const palette=NovaTheme.colors,base=NovaTheme.id==='sky';
  arc(0,0,78,'#16151f');arc(0,0,72,base?'#ff829c':palette.pink);arc(0,0,64,base?'#ffc1d0':palette.soft,2.1);
  arc(0,0,26,ink);arc(0,0,9,white);
  star(-29,-34,15,white);star(-43,-18,6,white);star(31,28,11,base?'#ffe398':palette.gold);
  arc(0,0,50,white,4,.86,1.79);arc(0,0,50,white,4,1.95,2.025);
 }
 const plate=document.getElementById('grooves');
 const printDiscs=()=>{press(plate);press(document.getElementById('platter'))};
 printDiscs();window.addEventListener('nova-theme',printDiscs);
 // One palette for both sides of the orbit. Keep the far arc and guides pale.
 const orbits=[
  {front:pink,back:'#ffd1dc',edge:'#efd9e0',rails:'#f8edf2',ring:'#faeff2',outer:'#f9eff2',accent:'#f4d8e1',dot:'#ffcad5',note:aqua,pad:'#d6f8ee'},
  {front:'#45cfaf',back:'#bdeee3',edge:'#cfe8e4',rails:'#e8f6f3',ring:'#eaf7f4',outer:'#ecf7f5',accent:'#c9ebe2',dot:'#afeadd',note:pink,pad:'#d6f8ee'},
  {front:'#ffb942',back:'#ffe6b8',edge:'#efe2cc',rails:'#f9f3e9',ring:'#fbf4e8',outer:'#faf5eb',accent:'#f5e3c5',dot:'#ffe0a9',note:'#9484f7',pad:'#e9e5ff'}
 ];
 let spin=0,spinClock=0;
 function turn(ts,reduced){
  if(!reduced&&!Radio.paused&&spinClock)spin=(spin+clamp((ts-spinClock)/100)*.061)%tau;
  spinClock=ts;plate.style.transform='rotate('+spin+'rad)'
 }
 // Advance only on the home screen. Keep the phase when the ring starts folding.
 let lapStart=0,lastSky=-Infinity,openingAt=-Infinity,parkFrom=null;
 const arrivalLapMs=1420,idleLapMs=1900;
 // A constant angular speed races across the long axis of the ellipse.
 // Ease at the ends and spend more time on the foreground and rear arcs.
 function arrivalPhase(u,end){
  const edge=.16;
  const ramp=t=>t*t*t*(1-.5*t/edge)/(edge*edge);
  const v=(u<edge?ramp(u):u>1-edge?1-edge-ramp(1-u):u-edge/2)/(1-edge);
  return v+.021*(sin(2*tau*v-2*end)+sin(2*end))
 }
 const beat=(ms,begin,duration)=>.5-.5*cos(pi*clamp((ms-begin)/duration));
 // Blend the moving pose into the next bounce. At contact the new offset and
 // its slope are both zero, so a second tap keeps the previous momentum.
 const taps=[],bounce=[[0,0],[80,-.18],[250,1],[450,-.14],[620,0]];
 function pop(n=(mood+1)%orbits.length){
  mood=NovaTheme.id==='sky'?n:0;
  const at=performance.now(),last=taps.at(-1);
  // Coalesce near-simultaneous impulses but always advance the palette.
  if(!last||at-last.at>=30)taps.push({at,color:NovaTheme.id==='sky'?orbits[mood].front:NovaTheme.colors.pink})
 }
 function bounceAt(ts,reduced){
  if(reduced)taps.length=0;
  while(taps.length&&ts-taps[0].at>=620)taps.shift();
  let lift=0;
  for(const tap of taps){
   const age=ts-tap.at;
   lift=lift*(1-beat(age,0,240))+step(bounce,age)
  }
  return lift
 }
 function orbitPhase(ts,still){
  if(still||ts-lastSky>500)lapStart=ts+5400;
  lastSky=ts;
  const u=clamp((ts-lapStart)/idleLapMs);
  if(u===1)lapStart=ts+6200+Math.random()*2400;
  return u*u*(3-2*u)
 }
 // Split the moving ribbon at the ellipse's two ends. The disc hides the far pass.
 function ribbon(back,phase,end,orbit,fill){
  const head=end-tau*phase,tail=head+(pi+.14-end)*fill;
  const behind=sin(head)<0,motion=sin(pi*phase),col=orbit.front;
  const x=336*cos(head),y=103*sin(head);
  if(!back&&motion>0&&fill>0){
   c.save();c.globalAlpha*=motion*fill;c.beginPath();c.ellipse(0,0,336,103,0,0,pi*fill);
   c.strokeStyle=orbit.back;c.lineWidth=21;c.stroke();c.restore()
  }
  const from=back?Math.max(head,-pi):head<-pi?head:Math.max(head,0);
  const to=back?Math.min(tail,0):head<-pi?Math.min(tail,-pi):tail;
  if(to>from){
   c.save();
   const g=c.createLinearGradient(336*cos(tail),103*sin(tail)*motion,x,y*motion);
   g.addColorStop(0,col+'16');g.addColorStop(.37,col+'a5');g.addColorStop(1,col);
   c.beginPath();c.ellipse(0,0,336,103,0,from,to);
   c.strokeStyle=g;c.lineWidth=38-10*motion;
   c.stroke();c.restore()
  }
  if(back!==behind)return;
  c.save();c.translate(x,y);
  const size=1+.2*Math.min(0,sin(head))+.055*motion;
  c.scale(size,size);c.rotate(-tau*phase);
  arc(0,0,28,col);arc(0,0,38,col,5,-2.66,1.76);arc(0,0,38,col,5,1.98,2.14);arc(0,0,38,col,5,3.13,3.39);
  star(-3,-1,14,white,.04);c.restore()
 }
 // Two moving pen tips chase their own tails. Their last pose is the idle rim.
 function rim(mix,age,fromRecord,accent){
  const lap=beat(age,1620,1110),draw=fromRecord?1:beat(age,1620,771);
  if(!draw)return;
  const r=185+13*mix,gap=(.088+.115*sin(pi*lap))*(1-mix);
  const angle=tau*(lap-1)+.084*sin(pi*beat(age,2550,260));
  for(let j=0;j<2;j++){
   const head=j*pi-gap+angle;
   arc(0,0,r,ink,(9-4.5*mix)*Math.min(1,draw*7),head-(pi-gap*2)*draw,head);
   if(lap<1){
    const pulse=sin(pi*lap)*(1-mix);
    star(r*cos(head),r*sin(head),(j?9:16)*pulse,j?accent:gold,head+.2)
   }
  }
 }
 // Short parallel accents on the flight path. Let the tail catch the head on impact.
 function satellite(u,x,y,angle,length,{note:color,pad},isHold,spin){
  if(u<=0)return;
  const travel=step([[0,0],[.59,1.076],[.8,.978],[1,1]],u);
  const fly=sin(pi*clamp(u/.59)),bump=sin(pi*clamp((u-.44)/.32));
  const tail=(1-travel)*length,tilt=.13*(1-travel),stretch=1+.18*fly-.11*bump;
  const emerge=beat(u,0,.42);
  c.save();c.translate(x,y);c.rotate(angle);
  c.translate(-tail,fly*(isHold?17:-16));c.rotate(tilt);
  c.scale(emerge,emerge);
  if(u<1){
   c.save();c.globalAlpha*=fly*emerge*.79;
   for(let dir of [-1,1]){
    const lead=isHold?32:51;
    line(-lead,dir*32,-lead-(dir>0?60:35)*fly,dir*32,color,4)
   }
   c.restore();
   const wave=clamp((u-.44)/.46);
   if(wave>0&&wave<1){
    c.save();c.globalAlpha*=sin(pi*wave)*.54;
    arc(0,0,(isHold?24:42)+27*wave,color,4.5-3*wave);c.restore()
   }
  }
  c.globalAlpha*=clamp(u*4);c.scale(stretch,1/stretch);
  if(isHold)hold(0,0,26,color,0,109*(.08+.92*travel+.47*fly*emerge-.22*bump));
  else{
   c.rotate(-angle);arc(0,0,50,pad);
   note(-3,-8,35,color,spin-1.85*(1-travel))
  }
  c.restore()
 }
 const sketch=(ts,reduced,trip=null)=>{
  // Carry the opening clock across the handoff. The menu is already clickable
  // while the second note settles, with no reset at the end of the title.
  if(trip?.arrival!=null)openingAt=ts-trip.arrival;
  const mix=trip?.mix||0,travel=trip?.travel||0,show=1-(trip?.fold||0);
  if(trip?.mix)turn(ts,reduced);
  const t=reduced?2:(ts-t0)/1000,f=t*60,
    enter=reduced?1:step([[0,.28],[14,1.12],[22,.96],[34,1]],f),
    sway=Math.max(0,t-34/60)*tau/2.8,bob=sin(sway),kick=bounceAt(ts,reduced),
    y=step([[0,80],[13,-18],[23,6],[34,0]],f)+11*bob-31*kick,
    a=step([[0,-32],[17,-6],[34,-13]],f)*pi/180+.04*sin(sway*.8)-.13*kick,
    grow=step([[3,0],[37,1]],f);
  const dt=Math.max(0,Math.min(62,ts-lastSky)),follow=1-Math.exp(-dt/150);
  eyeX+=(tx-eyeX)*follow;eyeY+=(ty-eyeY)*follow;active+=(mode-active)*(1-Math.exp(-dt/143));
  Expression.update(ts,y,active,reduced,trip?.wordHidden);
  const scene=NovaTheme.frameAt(ts,reduced,trip,eyeX,eyeY);
  if(scene.age!=null&&!trip)openingAt=ts-scene.age;
  const age=reduced?Infinity:ts-openingAt;
  const skyShow=show*scene.sky;
  const faceX=400+Expression.x*(1-travel),faceY=361+(y+Expression.y)*(1-travel);
  c.setTransform(sky.width/800,0,0,sky.height/730,0,0);c.clearRect(0,0,800,730);c.lineCap='round';c.lineJoin='round';
  const orbit=orbits[mood],col=orbit.front;
  const angle=-.42-.041*sin(sway*.64);
  const orbitScale=.54+.46*show;
  // Keep the ribbon and both satellites on one clock through the handoff.
  const sweep=(age-1820)/arrivalLapMs,entering=sweep<1;
  const trace=(scene.returning?1:beat(sweep,0,.70))*(1-easeTint(scene.leaving,0,.92));
  const fill=(scene.returning?1:beat(sweep,0,.524))*(1-easeTint(scene.leaving,.02,.92));
  const rest=orbitPhase(ts,reduced||show<=0||entering);
  const end=.41+.123*sin(sway+.21)-.17*kick-.11*active;
  const park=(end+pi*.50)/tau;
  let phase=entering?arrivalPhase(clamp(sweep),end):rest;
  if(scene.leaving){
   parkFrom??=phase;
   phase=(parkFrom+(park+(parkFrom>.5?1:0)-parkFrom)*scene.leaving)%1;
  }else parkFrom=null;
  const ribbonAlpha=grow*show*beat(sweep,0,.157)*(1-easeTint(scene.leaving,.79,1))*(scene.returning?scene.sky:1);
  // Give the passing star some space, then settle the satellites back in place.
  const lift=sin(pi*clamp(phase/.46))**2,drift=sin(pi*clamp((phase-.33)/.59))**2;
  if(skyShow>0){
  c.save();c.translate(406,360);c.scale(orbitScale,orbitScale);c.rotate((show-1)*.56);c.globalAlpha=grow*skyShow;
  c.save();c.translate(0,8);
  c.rotate(angle);c.beginPath();c.ellipse(0,0,363,124,0,end-tau*trace,end);c.lineWidth=3;c.strokeStyle=orbit.edge;c.stroke();
  c.beginPath();c.ellipse(0,0,336,103,0,tau-pi*fill,tau);c.strokeStyle=orbit.back;c.lineWidth=21;c.stroke();c.restore();
  c.globalAlpha*=.2+.8*scene.sky;
  c.save();c.translate(4,7);c.rotate(-.8);
  for(let i=-1;i<2;i++){
   const h=i*37,k=beat(age,1830+i*45,545);line(-275*k,h,272*k,h,orbit.rails,8)
  }c.restore();
  arc(2,9,265,orbit.ring,2,3.92,3.92+tau*trace);arc(2,9,321,orbit.outer,1.6,.36,.36+2.07*trace);
  arc(2,9,265,orbit.accent,3,3.92,3.92+1.03*fill);
  for(let i=0;i<3;i++){
   const d=2.16+i*.086;line(245*cos(d),245*sin(d),258*cos(d),258*sin(d),ink,5)
  }
  const moon=.15*sin(sway*.66);
  const mx=189+moon*90+14*lift,my=-205+moon*50-52*lift;
  satellite(clamp((sweep-.195)/.488),mx,my,pi-.8,132,orbit,false,.7+moon*4);
  arc(-254,12+8*bob,11,col,4);
  arc(-199,-173-8*bob,7,ink);
  arc(206,115+bob*15,6,ink);arc(84,248+14*bob,13,orbit.dot);
  star(-43,-268+4*bob,14,ink,.08);star(-253,-84+8*bob,21,ink,.32);star(187,177+16*bob,40,gold,.17-.12*bob);star(222,142+16*bob,14,ink);
  c.restore();
  if(ribbonAlpha>0){
   c.save();c.globalAlpha=ribbonAlpha;c.translate(406,368);c.scale(orbitScale,orbitScale);c.rotate(angle+(show-1)*.56);
   ribbon(true,phase,end,orbit,fill);c.restore()
  }
  }
  {
  c.save();c.translate(faceX,faceY);
  const zoom=trip?.zoom||1,stretch=trip?.stretch||1;
  c.scale(zoom*stretch,zoom/stretch);
  const sx=enter*(1+scene.tuck-.052*kick+.025*active);
  const sy=enter*enter/sx*(1+.025*active);
  const {blend,fruit}=scene;
  const tilt=((a+(reduced?0:Expression.tilt))*(1-blend)+fruit*(-.16+.07*sin(scene.citrus*2.3)))*(1-mix);
  c.scale(1+(sx-1)*(1-mix),1+(sy-1)*(1-mix));c.rotate(tilt);
  const bodyRadius=165+22*blend;
  const labelRadius=78+(bodyRadius-78)*(1-mix)**2;
  if(mix<1){
   const moonRim=scene.dusk*(1-scene.exit)*(1-mix);
   arc(0,0,199+5*mix-10.5*moonRim,moonRim>.98?'#d5e5ff':white);
   if(!blend||mix>0)arc(0,0,bodyRadius+(189-bodyRadius)*mix,ink);
   NovaTheme.print(c,scene,mix,tilt,labelRadius);
   // The dark split ring belongs to the planet. On other themes a thin
   // continuous outline grows only as the vinyl itself comes into view.
   if(scene.pen===null||scene.pen>1620){
    rim(mix,scene.pen??age,trip?.fromRecord,col);
   }else if(mix>0){
    c.save();c.globalAlpha=beat(mix,0,.65);arc(0,0,185+13*mix,ink,4.5);c.restore()
   }
   if(blend<1){
    c.save();c.globalAlpha=(1-mix)*(1-blend)*(scene.exit>0?beat(scene.exit,.88,.12):1);
    for(let r=117;r<159;r+=7)arc(0,0,r,'#ffffff0d',1.5);
    arc(0,0,148,'#393944',2,3.65,4.51);arc(0,0,143,'#393944',2,3.66,4.43);c.restore()
   }
  }
  if(mix===1){
   c.save();c.rotate(spin+(1-travel)*3.85);c.drawImage(plate,-209,-209,418,418);c.restore()
  }else if(mix>0){
   c.save();c.rotate(spin+(1-travel)*3.85);
   // Sweep grooves in from the rim, while the face closes into a spindle.
   // Keep the printed label out of this pass so it never shows through the eyes.
   c.save();c.beginPath();c.arc(0,0,165+24*mix,0,tau);
   c.arc(0,0,labelRadius,0,tau,true);c.clip('evenodd');
   c.globalAlpha=Math.min(1,1.65*mix);c.drawImage(plate,-209,-209,418,418);c.restore();
   const hub=step([[0,0],[.41,0],[.87,1.035],[1,1]],mix);
   if(hub>0){
    c.save();c.scale(hub,hub);c.beginPath();c.arc(0,0,78.5,0,tau);c.clip();
    c.drawImage(plate,-209,-209,418,418);c.restore()
   }
   c.restore()
  }
  const vanish=step([[0,0],[.05,0],[.43,1],[1,1]],mix);
  if(scene.face>0&&vanish<1){
  c.save();c.globalAlpha=scene.face*(1-vanish);c.scale(1-.89*vanish,1-.89*vanish);
  const dark=easeTint(fruit,.37,.73);
  const faceInk=SceneArt.tint([255,255,255],[93,51,24],dark);
  const joy=beat(kick,.12,.72),pet=Expression.pet*(1-fruit),caress=beat(pet,.43,.18);
  c.save();c.translate((-6+eyeX*13)*(1-fruit),-13+eyeY*12*(1-fruit));
  if(caress<1){
   c.save();c.globalAlpha*=1-caress;
   const blink=reduced?1:step([[0,1],[2.44,1],[2.51,0],[2.62,1],[2.75,1],[2.82,.15],[2.9,1],[5.2,1]],t%5.2);
   const blinkOnChange=scene.q<0?0:scene.blink;
   const open=blink*(1-blinkOnChange)*clamp(1-pet/.43),shut=1-beat(open,0,.32);
   for(const d of [-1,1]){
    // Bend the same stroke into a wink, including during a natural blink.
    const wink=Math.max(joy,d===1?beat(active,.69,.28):0)*(1-beat(pet,.12,.31));
    const x=d*(46+11*wink),h=12*open*(1-wink),w=10*shut*(1-wink);
    c.beginPath();c.moveTo(x-w,-7-h-12*wink);c.lineTo(d*(46-9*wink),-7+wink);c.lineTo(x+w,-7+h+11*wink);
    c.lineWidth=(16-8*shut)*(1-wink)+12*wink;c.strokeStyle=faceInk;c.stroke();
    line(d*72,18,d*91,18,SceneArt.tint([255,151,172],[255,106,83],fruit),10+4*fruit)
   }
   const lip=11+3*joy;
   c.beginPath();c.moveTo(-14,lip);
   c.bezierCurveTo(-11,26+6*joy,11,26+6*joy,14,lip);
   c.bezierCurveTo(11,26-12*joy,-11,26-12*joy,-14,lip);
   c.fillStyle=c.strokeStyle=faceInk;c.lineWidth=6-3*joy;c.fill();c.stroke();c.restore()
  }
  if(caress>0){
   c.globalAlpha*=caress;c.scale(1+.04*joy,1-.06*joy);Expression.caress(c)
  }
  c.restore();c.restore();
  }
  c.save();c.translate(-97+69*mix,-150+116*mix);c.rotate(.2+.08*sin(sway)+1.5*mix);
  c.globalAlpha=(1-mix)*scene.sky;const r=(1+.055*bob+.15*kick)*(1-.72*mix);
  star(0,0,r*62,white);star(0,0,r*50,gold);star(-58,-31,15,col);c.restore();c.restore();
  }
  if(show<=0)return;
  if(skyShow>0){
  c.save();c.globalAlpha=grow*skyShow;c.translate(406,368);c.scale(orbitScale,orbitScale);c.rotate(angle+(show-1)*.56);
  if(ribbonAlpha>0){c.globalAlpha=ribbonAlpha;ribbon(false,phase,end,orbit,fill)}
  c.restore();
  c.save();c.globalAlpha=grow*skyShow;const dx=sin(.9*sway)*11;
  satellite(clamp((sweep-.457)/.528),193+dx-12*drift,560-13*bob+58*drift,-.57,132,orbit,true,0);
  star(118-32*drift,506+8*bob-55*drift,18,gold,.1);star(687,374+bob*7,17,col,-.22);
  c.restore();
  }
  c.save();
  for(const tap of taps){
   const elapsed=ts-tap.at;
   if(elapsed<=0||elapsed>=580)continue;
   const u=elapsed/580;
   c.globalAlpha=skyShow*beat(elapsed,0,42)*(1-u)**2;
   arc(faceX,faceY,190+104*(1-(1-u)**3),tap.color,9*(1-u)+.15)
  }
  c.restore();if(!trip)Expression.drawHearts(c,ts,reduced)
 };
 document.querySelector('.lessons').innerHTML=[['Tap　点击','重合时按一下'],['Drag　滑音','任意位置按住，多颗一起接'],['Hold　长按','逐个点条头，一指可续多条']].map(([title,txt])=>'<div class="lesson"><canvas width="584" height="496"></canvas><b>'+title+'</b><span>'+txt+'</span></div>').join('');
 const meters=[...document.querySelectorAll('.lessons canvas'),document.querySelector('#meter')].map(el=>{const p=el.getContext('2d');return [p,painter(p)]});
 const tapPeriod=1000,perfect=80,good=120,bad=150;
 let demoOffset=0,hitBeat=null,lastHit=-Infinity,hitTint=gold;
 // Use the same absolute beat for drawing and input, even between frames.
 function demoTiming(time,offset){
  const elapsed=time-offset-700,beat=Math.round(elapsed/tapPeriod);
  return {beat,delta:elapsed-beat*tapPeriod}
 }
 function hit(offset=demoOffset,time=performance.now()){
  const {beat,delta}=demoTiming(time,offset);
  if(beat===hitBeat)return null;
  if(Math.abs(delta)<=bad){
   hitBeat=beat;lastHit=time;hitTint=Math.abs(delta)<=perfect?gold:Math.abs(delta)<=good?aqua:"#ad8aff"
  }
  return delta
 }
 // Use the playable skins here. The satellites in the title illustration remain independent.
 let demoHeads;
 function demoSkins(){
  if(demoHeads)return demoHeads;
  const masks={};
  NoteShapes.create(masks);
  function tint(src,color){
   const canvas=document.createElement('canvas');
   canvas.width=Math.min(src.width,256);canvas.height=Math.min(src.height,512);
   const p=canvas.getContext('2d');
   p.drawImage(src,0,0,canvas.width,canvas.height);
   p.globalCompositeOperation='multiply';p.fillStyle=color;p.fillRect(0,0,canvas.width,canvas.height);
   p.globalCompositeOperation='destination-in';p.drawImage(src,0,0,canvas.width,canvas.height);
   return canvas
  }
  demoHeads={tap:tint(masks.tap,ink),drag:tint(masks.drag,'#eeb140'),
    hold:tint(masks.holdHead,pink),body:tint(masks.holdBody,pink)};
  NoteShapes.loadTap(masks).then(()=>{demoHeads.tap=tint(masks.tap,ink)});
  return demoHeads
 }
 function test(time,opts,kind){
  const [ctx,{arc,line,star}]=meters[kind],is=kind===3,r=is?40:25,h=is?365:202,x=is?180:146;
  const skin=demoSkins(),unit=r/49.75;
  const head=(sprite,y,w=89*unit)=>ctx.drawImage(sprite,x-w/2,y-w/2,w,w);
  ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,x*2,h+100);ctx.lineCap='round';
  line(x,0,x,h-r-1,'#c9c5cd',3);arc(x,h,r,ink,3.6);
  if(is){
   demoOffset=opts.offset;
   const {beat,delta}=demoTiming(time,demoOffset),speed=.49*opts.speed;
   // At 0.5x two following notes can already be on screen. Never reset their flight.
   for(let k=0;k<=2;k++){
    const d=delta-k*tapPeriod,y=h+d*speed;
    if(y<-r)break;
    // Only the viewport clips unplayed notes. The hit window controls input alone.
    if(y-r<ctx.canvas.height/2&&beat+k!==hitBeat)head(skin.tap,y)
   }
   const u=clamp((time-lastHit)/310);
   if(u<1){
    const spread=opts.reduced?0:1-(1-u)**3;
    ctx.globalAlpha=1-u*u;
    arc(x,h,r+spread*24,hitTint,5-spread*2);
    star(x,h,opts.reduced?14:18+5*sin(u*pi),hitTint);
    ctx.globalAlpha=1
   }
   return
  }
  const dt=(time-opts.offset)%2450-1225,v=.195;
  if(kind===1){for(let d=0;d<4;d++){const y=h+(dt-d*215)*v;if(y<=h)head(skin.drag,y,48*unit)}}
  else if(kind===2&&dt<=720){
   const y=Math.min(h,h+dt*v),len=(720-Math.max(0,dt))*v,w=NoteShapes.holdRadius*unit;
   if(len>0)ctx.drawImage(skin.body,x-w,y-len,w*2,len);
   head(skin.hold,y)
  }
  else if(!kind&&dt<=0)head(skin.tap,h+dt*v);
  const u=(kind===1&&dt>0&&dt<850?dt%215:dt)/356;
  if(u>=0&&u<1){ctx.globalAlpha=1-u;arc(x,h,r+u*r,pink,6-u*5);ctx.globalAlpha=1}
 }
 function draw(time,page,opts){if(page==='home')sketch(time,opts.reduced);else if(page==='guide')for(let i=0;i<3;i++)test(time,opts,i);else if(page==='settings')test(time,opts,3)}
 return {draw,sketch,turn,hit,pop,arrivalEnd:1820+arrivalLapMs,alignRecord(angle){spin=angle;spinClock=0;turn(performance.now(),true)},focus:n=>{mode=n},intro:(elapsed=0)=>{Expression.reset();t0=performance.now()-elapsed;lastSky=openingAt=-Infinity;mood=0;active=0;taps.length=0}}
})();
