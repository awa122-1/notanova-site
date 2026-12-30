'use strict';
// The UI emits marks in the same 1440 x 810 coordinates as the menu layout.
// Particles live only for their visible interval and never receive input.
const Sparks=(()=>{
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d'),tau=Math.PI*2;
 sheet.setAttribute('aria-hidden','true');let tier;
 sheet.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:7';
 document.getElementById('wrap').append(sheet);function quality(level){
  if(tier?.fx===level.fx)return;
  tier=level;sheet.width=tier.fx;sheet.height=Math.round(sheet.width*9/16);
  ctx.setTransform(sheet.width/1440,0,0,sheet.height/810,0,0);ctx.lineCap='round';
  marks.length=0;button=null
 }
 let coral,mint,sun,ink,pink,colours,season;
 const marks=[],random=Math.random;let sx=1,ox=0,oy=0,lx=0,ly=0,lastMove=0,lastPulse=0,was=false,button=null;
 function recolor(){
  const theme=window.NovaTheme;
  season=theme&&theme.id!=='sky'?theme.id:null;
  [coral,mint,sun,ink,pink]=['#FF7197','#44D1B6','#FFC445','#292838','#FFADC4'];
  if(season)({pink:coral,aqua:mint,gold:sun,ink,soft:pink}=theme.colors);
  if(season==='moon')pink='#d2d9ff';
  colours=[coral,pink,mint,coral,ink,sun,coral,mint,sun];
  // Keep pending clicks and their timing, but recolor surviving particles.
  for(const mark of marks)mark.color=pick()
 }
 const range=(a,b)=>a+random()*(b-a),pick=()=>colours[Math.floor(random()*colours.length)];
 recolor();window.addEventListener('nova-theme',recolor);
 function scale(){sx=Math.min(innerWidth/1440,innerHeight/810);ox=(innerWidth-1440*sx)*.5;oy=(innerHeight-810*sx)*.5}
 scale();window.addEventListener('resize',scale);
 function centre(el){
  const r=el.getBoundingClientRect();
  return [(r.left+r.width/2-ox)/sx,(r.top+r.height/2-oy)/sx]
 }
 function add(x,y,a,start,end,r,delay,ms,kind,color=pick(),fall=0,alpha=.92){
  if(marks.length>=tier.particles)marks.shift();
  marks.push({x,y,c:Math.cos(a),s:Math.sin(a),a,start,end,r,when:performance.now()+delay,ms,kind,color,fall,alpha})
 }
 function burst(x,y,n,r,amp,delay=0,col=null,z=1){
  if(config.reduced||frame)return;
  n=Math.max(2,Math.round(n*tier.particles/110));const phase=random()*tau;
  for(let i=0;i<n;i++){
   const a=phase+tau*(i+random()*.63)/n;
   const end=(r+range(amp*.44,amp))*(1-.34*Math.abs(Math.sin(a)));
   add(x,y,a,r*.8*z,end*z,range(2.8,6.1)*z,delay+random()*87,range(380,840),[1,0,0,2,3,0,1,2,0][i%9],col&&i%3?col:pick(),range(0,amp*.21)*z)
  }
 }
 function around(el,amount=14,radius=19,reach=54,delay=0){if(el&&!el.hidden)burst(...centre(el),amount,radius,reach,delay)}
 function prepare(b){
  if(config.reduced)return;
  if(b.id==='begin'){button=null;return}
  const [cx,cy]=centre(b),home=b.id==='begin',big=home||b.id==='again',planet=b.id==='go';
  // The playlist scales the home group down independently of the canvas.
  const z=home?b.getBoundingClientRect().width/(b.offsetWidth*sx):1;
  const x=cx+(parseFloat(getComputedStyle(b).getPropertyValue('--slide'))||0),y=home?cy-3*z:cy;
  const width=big?175:planet?97:151;
  const r=big?91:planet?63:45,base=b.id==='toLibrary'?mint:coral;
  button={x,y,z,el:b,r,at:performance.now()};
  for(let k=0;k<Math.round(tier.start*.6);k++){
   const a=(k%2?Math.PI:0)+range(-.46,.46);
   add(x,y,a,range(width*.63,width*1.24)*z,r*.76*z,range(2,5.5)*z,k*3,range(280,445),k%4===0?2:k%3?1:0,k%3===0?pick():base)
  }
  if(!planet)burst(x,y,10,r,56,100,base,z);
  for(let k=0;k<2;k++)add(x,y,k*tau/8,r*z,range(r+12,r+44)*z,range(5,7)*z,325+15*k,642,2)
 }
 function commit(b){
  if(config.reduced)return;
  const [x,y]=centre(b.id==='begin'?b:b.querySelector('.head'));
  const z=button?.el===b?button.z:1;
  if(b.id==='begin'){
   // Fan out from the emblem, leaving the label clear.
   const box=b.getBoundingClientRect(),scale=box.width/(332*sx);
   for(let i=0;i<tier.start;i++){
    const a=-2.06+4.12*i/(tier.start-1);
    add(x+105*scale,y-5*scale,a,47*scale,(i%2?86:114)*scale,(i%3?4:6)*scale,i%3*14,365+i%4*43,i%3?0:2,[coral,sun,mint,pink][i%4],8*scale)
   }
   return
  }
  burst(x,y,23,b.id==='begin'||b.id==='again'?91:b.id==='go'?63:42,142,0,null,z);
  for(let i=0;i<1;i++)add(x,y,0,45*z,(110+i*29)*z,3*z,i*45,470,4,i===2?mint:coral,0,.66)
 }
 function star(r){
  const k=r*.19;ctx.moveTo(0,-r);ctx.quadraticCurveTo(k,-k,r,0);ctx.quadraticCurveTo(k,k,0,r);ctx.quadraticCurveTo(-k,k,-r,0);ctx.quadraticCurveTo(-k,-k,0,-r)
 }
 function orbitPull(t){
  const u=(t-button.at)/810;
  if(u<0||u>=1||!button.el.classList.contains('armed'))return;
  const radius=90+104*(1-u)**3;
  for(let i=0;i<2;i++){
   const a=(i?Math.PI:0)+u*3.8,co=i?mint:coral;
   ctx.save();ctx.translate(button.x,button.y);ctx.scale(button.z,button.z);ctx.rotate(-.23);
   ctx.globalAlpha=Math.min(1,u*9,(1-u)*3);
   ctx.beginPath();ctx.ellipse(0,0,radius,79+u*16,0,a-1.42,a);ctx.strokeStyle=co;
   ctx.lineWidth=(1-u)*7+.6;ctx.stroke();
   ctx.translate(Math.cos(a)*radius,Math.sin(a)*(79+u*16));
   ctx.beginPath();ctx.fillStyle='#fff';ctx.arc(0,0,10,0,tau);ctx.fill();
   if(season)window.NovaTheme.glyph(ctx,0,0,9,a,co);
   else{ctx.beginPath();ctx.arc(0,0,7,0,tau);ctx.fillStyle=co;ctx.fill()}
   ctx.restore()
  }
 }
 function draw(t){
  if(config.reduced||frame){
   if(was){ctx.clearRect(0,0,1440,810);was=false}marks.length=0;button=null;return
  }
  if(!RecordTrip.active&&t-lastPulse>(tier.start===5?295:185)){
   lastPulse=t;
   const a=t*.0017;
   if(screenId==='home'&&!RecordTrip.active){
    for(let j=0;j<2;j++){
     const q=a+j*Math.PI+range(-.32,.32),rr=range(240,348);
     add(991+rr*Math.cos(q),405+.81*rr*Math.sin(q),q-.5,0,range(16,43),range(2.4,5.4),0,range(720,1370),j===0?2:0,pick(),-22,.58)
    }
   }else if(screenId==='library'&&!RecordTrip.active&&!Radio.paused&&shown.length){
    const u=range(-1.12,.9);
    add(379+156*Math.cos(u),268+147*Math.sin(u),u,0,range(24,73),range(2.4,5.2),0,range(530,890),Math.floor(random()*4),pick(),-15,.69)
   }
   if(button&&button.el.matches('.armed:not(.firing,.departing)')&&t-button.at>445){
    const {x,y,z,r}=button;
    for(let j=0;j<1;j++){
     const a=(j%2?Math.PI:0)+range(-.72,.72);
     add(x,y,a,(r+range(3,28))*z,(r+range(42,108))*z,range(2,5)*z,0,range(530,1030),j,pick(),-9*z,.8)
    }
   }
  }
  if(!was&&!marks.length)return;
  was=!!marks.length;ctx.clearRect(0,0,1440,810);
  if((button?.el.id==='begin'&&screenId==='home')||(button?.el.id==='again'&&screenId==='results'))orbitPull(t);
  for(let i=marks.length-1;i>=0;i--){
   const m=marks[i],u=(t-m.when)/m.ms;
   if(u>=1){marks.splice(i,1);continue}if(u<=0)continue;
   const q=1-(1-u)**2.7,d=m.start+(m.end-m.start)*q,r=m.r*(1-u*.76);
   const ring=m.kind===4;
   ctx.save();
   ctx.globalAlpha=m.alpha*Math.min(1,u*7)*(1-u**1.44);
   const x=m.x+(ring?0:m.c*d),y=m.y+(ring?0:m.s*d)+m.fall*u*u;
   if(season==='moon'&&!ring){
    // Pinpoints and tapered streaks share the direction of the moving hand.
    ctx.translate(x,y);
    ctx.fillStyle=m.color;
    if(m.kind===2)window.NovaTheme.glyph(ctx,0,0,r*1.65,.13*Math.sin(m.a+u*4),m.color);
    else if(m.kind===1){
     ctx.rotate(m.a);
     ctx.beginPath();ctx.moveTo(-r*5,0);ctx.lineTo(0,-r*.49);
     ctx.arc(0,0,r*.49,-tau/4,tau/4);ctx.fill()
    }else{ctx.beginPath();ctx.arc(0,0,r*.74,0,tau);ctx.fill()}
    ctx.restore();continue
   }
   if(season&&!ring){
    // The sea trail rises slowly, with a little sideways drift.
    const drift=season==='sakura'?15:season==='snow'?8:season==='surf'?6:2;
    const fall=season==='citrus'?-22:season==='surf'?-36:18;
    ctx.translate(x+drift*u*Math.sin(m.a+u*4),y+fall*u*u);
    if(m.kind===2){
     const tilt=season==='surf'?.42*m.c+u*.6:season==='snow'?m.a+u*.7:m.a+u*1.95;
     window.NovaTheme.glyph(ctx,0,0,r*2.15,tilt,m.color,season==='surf'?'starfish':season)
    }else if(season==='sakura'){
     ctx.rotate(m.a+3*u);ctx.scale((.8+.18*Math.cos(u*9))*r,r);
     ctx.fillStyle=m.color;ctx.beginPath();ctx.moveTo(0,1.75);
     ctx.bezierCurveTo(-1.5,.5,-1.25,-1,-.5,-1.57);
     ctx.lineTo(0,-1);ctx.lineTo(.5,-1.57);ctx.bezierCurveTo(1.25,-1,1.5,.5,0,1.75);ctx.fill()
    }else if(season!=='snow'&&m.kind!==0){
     ctx.beginPath();ctx.arc(0,0,r*1.58,0,tau);ctx.fillStyle='#ffffff80';ctx.fill();
     ctx.strokeStyle=m.color;ctx.lineWidth=r*.38;ctx.stroke();
     ctx.beginPath();ctx.arc(0,0,r*.88,3.54,4.36);ctx.stroke()
    }else{
     ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fillStyle=m.color;ctx.fill()
    }
    ctx.restore();continue
   }
   ctx.translate(x,y);
   ctx.rotate(m.a+(m.kind===2?u*1.8:0));ctx.fillStyle=ctx.strokeStyle=m.color;ctx.beginPath();
   if(m.kind===0){ctx.arc(0,0,r,0,tau);ctx.fill()}
   if(m.kind===1){ctx.lineWidth=r*.85;ctx.moveTo(-r*(1.8-u),0);ctx.lineTo(r*(2.3-u),0);ctx.stroke()}
   if(m.kind===2){star(r*1.87);ctx.fill()}
   if(m.kind>2){ctx.lineWidth=ring?r:r*.52;ctx.arc(0,0,ring?d:1.33*r,0,tau);ctx.stroke()}
   ctx.restore()
  }
 }
 document.addEventListener('pointermove',e=>{
  if(frame||config.reduced||e.pointerType==='touch'||e.timeStamp-lastMove<15)return;
  const x=(e.clientX-ox)/sx,y=(e.clientY-oy)/sx;
  if(Math.hypot(x-lx,y-ly)<5)return;
  const a=Math.atan2(ly-y,lx-x);lx=x;ly=y;lastMove=e.timeStamp;
  if(season==='moon'){
   const glint=random()<.2;
   add(x,y,a+range(-.23,.23),6,range(13,28),glint?3.4:range(1.6,2.6),0,range(265,410),glint?2:0,glint?sun:coral,5,.68)
  }else if(season==='surf'){
   add(x,y,a+range(-.38,.38),6,range(14,29),range(1.8,3.9),0,range(350,540),1,random()<.5?coral:mint,0,.62)
  }else for(let i=0;i<2;i++)add(x,y,a+range(-.7,.7),6,range(19,39),range(1.8,4),0,range(220,390),i?0:2,pick(),10,.68)
 },{passive:true});
 document.addEventListener('pointerover',e=>{
  const b=e.target.closest('button');
  if(!b||b.matches('#theme-switch[aria-disabled=true]')||b.contains(e.relatedTarget)||b.classList.contains('launch')||b.classList.contains('song'))return;
  around(b.id==='now'?b.querySelector(':scope > i'):b.querySelector('.subIcon')||b,10,19,37)
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.matches('#theme-switch[aria-disabled=true]')||b.classList.contains('launch'))return;
  around(b.id==='now'?b.querySelector(':scope > i'):b.querySelector('.subIcon')||b.querySelector('img')||b,20,18,59)
 },true);
 document.addEventListener('input',e=>{
  if(e.target.type!=='range'||e.target.getAttribute('aria-orientation')==='vertical')return;
  const el=e.target,r=el.getBoundingClientRect(),k=(el.value-el.min)/(el.max-el.min);
  burst((r.left+r.width*k-ox)/sx,(r.top+r.height*.5-oy)/sx,6,11,32)
 });
 return {quality,prepare,commit,around,burst,draw}
})();
