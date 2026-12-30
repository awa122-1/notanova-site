'use strict';
// This overlay is mounted only after the last judgement. Swap the stage under
// opaque paper and dispose every layer before re-enabling the results controls.
// All three finishes share the same beat. Amplitude, palette and the
// amount of material following the star increase with the achievement.
const finishLooks={
 clear:{
  dots:10,mobileDots:7,rays:10,glints:[1],motion:.56,hopGap:175,
  ink:['#ffb6cc','#f34f85'],sparks:['#ff81a5','#67cdbb','#ffa24d','#ef9cbd'],
  trail:335,weight:.79,star:'#ff749a',rim:'#fa5989',light:'255,239,245',
  color:d=>'255,'+Math.round(92+39*d)+','+Math.round(140+27*d)
 },
 fc:{
  dots:15,mobileDots:10,rays:16,glints:[1,7],motion:.8,hopGap:110,
  ink:['#8ef4d7','#119fb2'],sparks:['#58cfbc','#ff91a3','#3bc6ce','#ffc355'],
  trail:455,weight:.9,star:'#20ceae',rim:'#0bbbaf',light:'225,255,246',
  color:d=>Math.round(19+36*d)+','+Math.round(183+37*d)+','+Math.round(174+16*d)
 },
 ap:{
  dots:19,mobileDots:13,rays:22,glints:[1,6,10],motion:1,hopGap:100,
  ink:['#ffe071','#ff7b39'],sparks:['#ff94a9','#59d6bd','#ffb451','#ffcc50'],
  trail:580,weight:1,star:'#ffb324',rim:'#ffad18',light:'255,252,209',
  color:d=>'255,'+Math.round(173+34*d)+','+Math.round(28+29*d)
 }
};
async function celebrateChart(title,showResults){
 const state=$('results').dataset.tier,look=finishLooks[state];
 const label=NovaMedal.name[state],quiet=config.reduced||matchMedia('(prefers-reduced-motion:reduce)').matches;
 const firstHop=1240,waveSpan=(label.replace(/ /g,'').length-1)*look.hopGap;
 const panel=document.createElement('div');
 panel.id='celebration';panel.dataset.tier=state;panel.setAttribute('role','status');
 const rise=quiet?380:820,times=quiet?1050:2720;
 const star='M0-12Q1-1 12 0Q1 1 0 12Q-1 1-12 0Q-1-1 0-12Z';
 // Ink, bevel and sparkle use the same contours as the score letters.
 const [gleam,deep]=look.ink;
 const inks='<svg aria-hidden="true" style="position:absolute;width:0;height:0"><defs>'+
  '<linearGradient id="winInk" gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="8" y2="89">'+
  '<stop stop-color="'+gleam+'"/><stop offset=".5" stop-color="currentColor"/><stop offset="1" stop-color="'+deep+'"/>'+
  '</linearGradient></defs></svg>';
 const crown=state==='ap'?'<svg class="victoryCrown" viewBox="0 0 100 72" aria-hidden="true">'+
  '<path d="M18 60L6 18L36 34L50 5L64 34L94 18L82 60Z" stroke="#ff986b" stroke-linejoin="round" stroke-width="11" transform="translate(0 3)"/>'+
  '<path d="M18 60L6 18L36 34L50 5L64 34L94 18L82 60Z" stroke="white" stroke-linejoin="round" stroke-width="5" fill="url(#winInk)"/>'+
  '<path d="M18 53H82" stroke="#fff2b2" stroke-width="4" stroke-linecap="round"/>'+
  '<path d="'+star+'" transform="translate(50 38) scale(.82)" fill="white"/>'+
  '<g fill="#fff091" stroke="#fff" stroke-width="3"><circle cx="6" cy="18" r="5"/><circle cx="50" cy="5" r="5"/><circle cx="94" cy="18" r="5"/></g></svg>':'';
 // Match the horizontal course of the letter hops, with a slight lag
 // on the smaller stars. Phases are fixed so replays keep the same timing.
 const motion=(x,j,far=false)=>{
  if(quiet)return '';
  const phase=(j*431)%1470,duration=1240+(j*163)%670;
  const fraction=Math.max(0,Math.min(1,(x-16)/68));
  const echo=firstHop+Math.round(waveSpan*fraction)+(far?50:0);
  const dx=(j%2?-1:1)*(1+(j*7%5)*.33)*look.motion,dy=(1.34+(j*11%6)*.23)*look.motion;
  return ';--echo:'+echo+'ms;--dx:'+dx+'vmin;--dy:'+dy+'vmin;--cycle:'+duration+'ms;--phase:-'+phase+'ms'
 };
 let confetti='';
 const n=window.NovaMobile?look.mobileDots:look.dots;
 if(!quiet)for(let j=0;j<n;j++){
  const a=2*Math.PI*(j+.23)/n,u=.74+.24*((j*17)%7)/6;
  const x=(50+48*Math.cos(a)*u).toFixed(2),y=(50+48*Math.sin(a)*u).toFixed(2);
  confetti+='<i class="victoryDot" style="left:'+x+'%;top:'+y+'%;--lag:'+(200+j%5*58)+'ms;--size:'+(j%3===0?2.85:1.35)+'vmin'+motion(+x,j)+'"></i>'
 }
 // The radial group drifts independently of the foreground confetti.
 const aura=(count,r,seed)=>{
  let shapes='';
  for(let i=0;i<count;i++){
   const a=360*i/count+seed,x=r+(i*23)%63,k=i%4;
   const tint=look.sparks[k];
   const shape=k===0?'<path d="'+star+'" fill="'+tint+'" transform="translate(0 -'+x+') scale('+(i%8 ? .55 : 1.1)+')"/>':
    k===1?'<circle cy="-'+x+'" r="4" fill="'+tint+'"/>':
    '<path d="M-2 -'+x+'l2 -'+(18+i%7*6)+' 3 '+(18+i%7*6)+'Z" fill="'+tint+'" opacity=".72"/>';
   const screenX=50+40*Math.sin(a*Math.PI/180);
   shapes+='<g transform="rotate('+a+')"><g class="victoryRay" style="'+motion(screenX,i+3,true)+'">'+shape+'</g></g>'
  }
  return '<svg viewBox="-450 -450 900 900" class="victoryAura" aria-hidden="true">'+shapes+'</svg>'
 };
 const waves=aura(look.rays,308,3);
 let order=0;
 const letters=[...label].map((ch,i)=>{
  if(ch===' ')return '<b></b>';
  const at=96+Math.abs(i-Math.floor(label.length/2))*8,hop=firstHop+order++*look.hopGap;
  return '<i style="--at:'+at+'ms;--hop:'+hop+'ms">'+NovaMedal.letter(ch,'url(#winInk)','victory')+
   (i===0?crown:'')+(look.glints.includes(i)?'<em></em>':'')+'</i>'
 }).join('');
 const plane=near=>quiet?'':'<canvas class="victoryTrail'+(near?' near':'')+'" aria-hidden="true"></canvas>';
 const art='<div class="victorySky" aria-hidden="true"></div>'+inks+waves+
  '<div class="victoryField" aria-hidden="true">'+confetti+'</div>'+
  '<div class="victoryWord" aria-label="'+label+'">'+plane(false)+letters+plane(true)+'</div>'+
  '<div class="victoryTitle"></div>';
 // Fade the last chart frame into a quiet field before mounting the lettering.
 // CSS clocks start only after the last note and HUD are fully covered.
 panel.classList.add('covering');
 document.body.append(panel);
 const stopCue=Encore.announce(state);
 try{
  try{
   await panel.animate([{opacity:0},{opacity:1}],{duration:rise,easing:'cubic-bezier(.43,0,.5,1)',fill:'both'}).finished;
  }catch(e){if(e.name!=='AbortError')console.warn(e)}
  panel.classList.remove('covering');
  panel.innerHTML=art;
  panel.lastChild.textContent=title;
  if(!quiet)runVictoryTrail(panel,look);
  await new Promise(resolve=>setTimeout(resolve,times));
  // Leave the opaque celebration behind the incoming wordmark. The frozen
  // playfield must never show through between the two translucent layers.
  panel.classList.add('closing');
  // The reduced-motion transition is shorter than the full cue.
  if(quiet)stopCue();
  Encore.load();
  await finishChart(title,()=>{
   panel.remove();
   showResults()
  })
 }finally{stopCue();panel.remove()}
}

// The same head passes once through two planes. The tail revisits the
// head's previous positions, so it shortens naturally through the turns.
function runVictoryTrail(panel,look){
 const layers=[...panel.querySelectorAll('.victoryTrail')];
 if(layers.length!==2)return;
 const dpi=Math.min(2,Math.max(1,layers[0].offsetWidth*devicePixelRatio/788));
 const planes=layers.map(el=>{
  el.width=Math.ceil(788*dpi);el.height=Math.ceil(228*dpi);
  const c=el.getContext('2d');
  if(!c)return null;
  c.setTransform(dpi,0,0,dpi,394*dpi,114*dpi);
  c.lineJoin=c.lineCap='round';
  return c
 });
 if(planes.includes(null))return;
 const pi=Math.PI,tau=2*pi,cos=Math.cos,sin=Math.sin;
 const clamp=t=>Math.min(1,Math.max(0,t)),ease=t=>t*t*(3-2*t);
 const run=1210,trail=look.trail,out=270;
 const angle=t=>{
  const u=clamp(t/run);
  return tau*u-.28*sin(tau*u)+.067*sin(2*tau*u)
 };
 function ribbon(c,lo,hi,tail,head,alpha){
  if(hi-lo<.0001)return;
  const span=head-tail;
  // Each half is monotonic in X. A smooth, tapered silhouette continues
  // around the bend, even as the star crosses in front of the letters.
  const n=Math.ceil((hi-lo)*26)+1;
  function edge(i,side,glint){
   const a=lo+(hi-lo)*i/n,x=cos(a),y=sin(a),f=clamp((a-tail)/span);
   const depth=.5-.5*y;
   const half=look.weight*(4.7+5.4*depth)*Math.sqrt(f)*(2-f);
   const r=(glint?half*(side*.29-.23):half*side)/Math.hypot(77*x,355*y);
   c.lineTo(355*x+r*77*x,-77*y-r*355*y)
  }
  function paint(glint){
   const g=c.createLinearGradient(355*cos(lo),0,355*cos(hi),0);
   for(let i=0;i<=8;i++){
    const v=i/8,a=lo+(hi-lo)*v,f=clamp((a-tail)/span);
    const depth=.5-.5*sin(a),weight=ease(clamp(f*1.43));
    const k=(cos(a)-cos(lo))/(cos(hi)-cos(lo));
    const rgb=glint?look.light:look.color(depth);
    const color='rgba('+rgb+','+weight*(glint?depth*.87:.58+.42*depth)+')';
    g.addColorStop(clamp(k),color)
   }
   c.beginPath();
   for(let i=0;i<=n;i++)edge(i,1,glint);
   for(let i=n;i>=0;i--)edge(i,-1,glint);
   c.closePath();c.globalAlpha=alpha;c.fillStyle=g;c.fill()
  }
  paint(false);paint(true)
 }
 function marker(c,a,alpha){
  const s=look.weight*(.91-.15*sin(a))*Math.sqrt(alpha);
  c.save();c.globalAlpha=alpha;c.translate(355*cos(a),-77*sin(a));c.scale(s,s);c.rotate(-a);
  c.beginPath();c.arc(0,0,18.5,0,tau);c.fillStyle=look.star;c.fill();
  c.strokeStyle=look.rim;c.lineWidth=3.3;
  for(const [l,h] of [[-2.66,1.76],[1.98,2.14],[3.13,3.39]]){
   c.beginPath();c.arc(0,0,25,l,h);c.stroke()
  }
  c.fillStyle='white';c.beginPath();c.moveTo(0,-12);
  c.quadraticCurveTo(2.2,-2.2,12,0);c.quadraticCurveTo(2.2,2.2,0,12);
  c.quadraticCurveTo(-2.2,2.2,-12,0);c.quadraticCurveTo(-2.2,-2.2,0,-12);c.fill();c.restore()
 }
 const start=performance.now()+420;
 let dirty=0;
 function tick(now){
  if(!panel.isConnected)return;
  const t=now-start;
  if(t<0){requestAnimationFrame(tick);return}
  for(let i=0;i<2;i++)if(dirty&(1<<i))planes[i].clearRect(-394,-114,788,228);
  if(t>=run+out)return;
  const release=clamp((t-run)/out);
  const tail=angle(Math.min(t,run)-trail*(1-release)),head=angle(t);
  const alpha=ease(clamp(t/90))*(1-ease(release));
  if(tail<pi)ribbon(planes[0],tail,Math.min(head,pi),tail,head,alpha);
  if(head>pi)ribbon(planes[1],Math.max(tail,pi),head,tail,head,alpha);
  marker(planes[head<pi?0:1],head,alpha);
  dirty=(tail<pi?1:0)|(head>=pi?2:0);
  requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}

