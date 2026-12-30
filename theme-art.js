// PC title scenes. Geometry and illustration adapted from NotaNova's web masthead.
// The title clock is unlimited. A change of expression does not restart the weather.
window.SceneArt=(()=>{
'use strict';
const {sin,cos,PI}=Math, pi=PI, tau=2*PI,turn=tau,white='#fffdfd';
const clamp=n=>Math.max(0,Math.min(1,n));
const beat=(t,start,len)=>.5-.5*cos(pi*clamp((t-start)/len));
const smooth=(p,a,b)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t)};
const ease=smooth,fract=n=>n-Math.floor(n);
const taps={citrus:-Infinity,surf:-Infinity,sakura:-Infinity,snow:-Infinity,moon:-Infinity};
const snowAt=19.38,moonAt=23.65,nightAt=27.94;
const gusts=[];
let spin=0,diveAt=Infinity;
function reset(){
 for(const key in taps)taps[key]=-Infinity;
 spin=0;gusts.length=0;diveAt=Infinity;
}
function tap(id,state){
 if(!state||!(id in taps))return;
 const t=state[({citrus:'citrus',surf:'sea',sakura:'spring',snow:'winter',moon:'lunar'})[id]];
 if(t<0||t-taps[id]<({citrus:.16,surf:1.65,sakura:.1,snow:1.26,moon:2.65})[id])return;
 if(id==='surf'&&(t<.90||spout(t)-t<.795&&t-spout(t)<1.28))return;
 if(id==='sakura'&&gusts.length<4)gusts.push(t);
 taps[id]=t;
}
// All distances are in the hero's local coordinates. Only the glass is fixed
// to the rim. Deeper layers travel less as the viewer looks around.
const drawSnowGlobe=(()=>{
 const {sin,cos,PI}=Math,turn=PI*2;
 const shapes=new Map();
 function fill(c,color,d){
  if(!shapes.has(d))shapes.set(d,new Path2D(d));
  c.fillStyle=color;c.fill(shapes.get(d));
 }
 function dot(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,turn);c.fillStyle=color;c.fill();
 }
 function gradient(g,colors){
  for(const [offset,color] of colors)g.addColorStop(offset,color);
  return g;
 }
 function glow(c,x,y,r,color){
  dot(c,x,y,r,gradient(c.createRadialGradient(x,y,0,x,y,r),[[0,color],[1,color.slice(0,7)+'00']]));
 }
 // Light curtains. The two folds shift out of phase while their tips drift.
 function aurora(c,t,far){
  const phase=t*.84+(far?3:0),x=35*sin(phase*.72);
  const y=(far?-121:-94)+11*sin(phase),tail=y+19*cos(phase);
  const hue=far?'#e4acff':'#6affdf';
  c.fillStyle=gradient(c.createLinearGradient(0,y-82,0,y+52),
   [[0,hue+'00'],[.51,hue+'40'],[.8,hue+'d0'],[1,hue+'03']]);
  c.beginPath();c.moveTo(-205,y-95);c.lineTo(205,y-95);c.lineTo(205,tail-40);
  c.bezierCurveTo(104,tail-54,45+x,tail+38,-8+x,tail+35);
  c.bezierCurveTo(-66+x,tail+31,85+x,y-48,-49+x,y-12);
  c.quadraticCurveTo(-108,y+6,-205,y+64);c.fill();
 }
 function mountains(c){
  fill(c,'#8d9ce2','M-210 34l73-81 36 29 65-46 65 78 35-43 26 16 59-34 61 72V112H-210Z');
  fill(c,'#e4ecff','M-91-25l55-39 44 54-41-27-9 11-7-8Z');
  fill(c,'#677ac4','M-210 49L-108-72-17 38 80-56 110-26 129-34 210 50V112H-210Z');
  fill(c,'#a7c9fc','M-210 49L-108-72-139 26M-17 38L80-56 54 28');
  fill(c,'#e9f6ff','M-143-30L-108-72-70-26-99-43-108-34-116-46ZM36-13L80-56 110-26 129-34 157-4 129-17 112-8 84-31 69-19 68-29Z');
  fill(c,'#4961a5','M-210-7Q-178-3-151 17Q-45 69 68 32Q156 2 210 9V105H-210Z');
 }
 function pine(c,x,y,h){
  c.save();c.translate(x,y);c.scale(h/100,h/100);
  fill(c,'#234379','M-4 0V-9H4V0ZM0-96L-21-56H-14L-28-32H-19L-35-9Q0-2 35-9L19-32H28L14-56H21Z');
  fill(c,'#4274af','M0-96L-21-56H-14L-28-32H-19L-35-9Q-19-6 0-6Z');
  fill(c,'#b5deff','M0-44L-31-21Q-38-11-25-15L-14-19Q-2-13 3-21Q20-12 21-18Q37-12 31-21Z');
  fill(c,'#b5deff','M0-69Q-12-53-26-45Q-32-37-21-38L-4-44Q8-36 11-43Q32-36 26-45Q11-56 0-69');
  fill(c,'#f3fcff','M-3-97Q0-105 3-97Q11-79 20-68Q24-59 10-64Q4-56-5-65Q-27-58-20-68Q-8-83-3-97M-27-43L-11-58L5-50Q-15-39-27-43ZM-32-19L-15-36L1-30Q-20-16-32-19Z');
  c.restore();
 }
 function cottage(c,t){
  const opacity=c.globalAlpha;
  for(let i=0;i<6;i++){
   const p=(t*.48+i/6)%1;
   c.globalAlpha=opacity*.65*(1-p);
   dot(c,-45+sin(p*9+t)*6*p+34*p*p,-48-47*p,5+10*p,'#effcff');
  }
  c.globalAlpha=opacity;
  fill(c,'#914055','M-88 98V31L-37-21 5-18V98Z');
  fill(c,'#e66c55','M-52 98V34L6-21 64 34V98Z');
  fill(c,'#b92850','M-101 40L-40-28H7L78 39Q82 46 72 49L6-7-56 49H-99Z');
  fill(c,'#ff505f','M-101 39L-40-28H7L-55 40Z');
  fill(c,'#9d3c52','M-55 2V-48H-34V-7Z');
  fill(c,'#fa7664','M-45-48H-34V-7L-45-3Z');
  fill(c,'#fff','M-56-44Q-64-50-55-54H-35Q-25-51-33-44Z');
  fill(c,'#c3defd','M-102 27L-38-31H7L-56 37Q-66 45-74 37Q-84 43-89 36Q-112 44-102 27Z');
  fill(c,'#f7fcff','M-104 25L-49-29Q-46-34-39-34H5Q10-35 16-29L78 30Q84 43 70 42L6-16-53 38Q-68 45-66 29Q-79 36-83 29Q-112 40-104 25Z');
  fill(c,'#eef8ff','M-62 30L-6-27 5-33-2-21-51 27Z');
  fill(c,'#833857','M-8 97V66C-8 45 20 45 20 66V97Z');
  fill(c,'#562d52','M-74 55H-59V83H-74ZM-42 54H-18V83H-42ZM30 54H54V83H30Z');
  dot(c,6,23,15,'#9c3851');
  dot(c,6,23,10,'#ffe28f');
  for(const x of [-67,-30,42]){
   c.save();c.translate(x,69);if(x===-67)c.scale(.54,1);
   fill(c,'#ffe18a','M-9-11H9V11H-9Z');
   fill(c,'#d76a39','M-1.5-12V-2H-10V1H-1.5V12H1.5V1H10V-2H1.5V-12Z');
   fill(c,'#fff','M-14 11H14V16H-14Z');
   c.restore();
  }
  fill(c,'#ffde80','M-3 92V66C-3 52 15 52 15 66V92Z');
  fill(c,'#ad4957','M4 12H8V34H4ZM-5 21H17V25H-5Z');
  const flicker=2*sin(t*3)+sin(t*7);
  for(const x of [-30,42])glow(c,x,69,31+flicker,'#ffb33c7a');
  glow(c,6,22,29+flicker,'#ffe54277');glow(c,6,77,41+flicker,'#ffbf33a0');
 }
 // Stagger the banks on fixed paths so the frame stays stable on a slow device.
 function flakes(c,t,shake){
  const alpha=c.globalAlpha;
  for(let i=0;i<68;i++){
   const near=i%3===0;
   const x=394*((i*.618034+.08)%1)-197+9*cos(t*1.7+i)+7*sin(i*2+t);
   const y=400*((i*.2764+.74+t*(near?.177:.098))%1)-200;
   dot(c,x,y,near?2.9:1.65,near?'#ffffffef':'#ffffffa0');
  }
  if(shake>0){
   const u=1-shake;
   c.globalAlpha=alpha*sin(PI*u);
   for(let i=0;i<37;i++){
    const x=300*((i*.618034)%1)-150+46*sin(i+u*6);
    const y=138-42*cos(i*4)-(700+458*sin(i))*u*(1-u);
    dot(c,x,y,2.1+i%3,'#fff');
   }
   c.globalAlpha=alpha;
  }
 }
 return function(c,t,driftX=0,driftY=0,shake=0){
  c.save();c.beginPath();c.arc(0,0,188,0,turn);c.clip();
  c.fillStyle=gradient(c.createLinearGradient(0,-188,0,57),
   [[0,'#2f3477'],[.46,'#465cbd'],[.82,'#ceacf3'],[1,'#ffd6c8']]);
  c.fillRect(-188,-188,376,376);
  c.save();c.translate(driftX*3,driftY*2);
  aurora(c,t,true);aurora(c,t,false);
  glow(c,66,-115,39,'#fff2ae49');
  fill(c,'#fff6c6','M66-134A19 19 0 1 0 84-109Q56-106 66-134Z');
  mountains(c);c.restore();
  c.save();c.translate(driftX*6,driftY*3);
  pine(c,-159,70,99);pine(c,-113,60,70);pine(c,132,77,90);pine(c,82,72,69);
  fill(c,'#bddbff','M-208 68Q-141 26-29 74Q59 86 207 34V215H-208Z');
  cottage(c,t);
  fill(c,'#f5fcff','M-208 56Q-133 75 5 93Q95 89 208 53V209H-208Z');
  fill(c,'#badcff','M1 92C-119 117 110 118 -69 202H14C161 113-79 116 11 92Z');
  glow(c,5,93,37,'#fff9ada1');c.restore();
  c.save();c.translate(driftX*12,driftY*6);
  fill(c,'#cce6ff','M-220 98Q-97 49-6 169L-50 220H-220ZM212 90Q134 49 40 183L71 220H221Z');
  pine(c,-117,97,142);pine(c,-83,117,79);
  pine(c,145,106,106);pine(c,101,110,147);pine(c,72,119,61);
  fill(c,'#eaf7ff','M-204 82Q-136 80-46 132Q-129 111-160 174ZM214 92Q110 93 50 137Q143 112 185 146Z');
  c.restore();
  flakes(c,t,shake);
  dot(c,0,0,188,gradient(c.createRadialGradient(0,0,130,0,0,188),
   [[0,'#b3f2ff00'],[.69,'#6b8deb36'],[.94,'#c0f1ff88'],[1,'#ecffffd4']]));
  c.lineCap='round';
  function shine(r,a,b,width,color){
   c.beginPath();c.arc(0,0,r,a,b);c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  shine(174,3.64,4.19,10,'#ffffffb8');shine(174,4.29,4.33,10,'#ffffffcf');
  shine(161,3.85,4.07,4,'#ffffff85');shine(175,.32,1.04,6,'#ffffffb4');
  c.restore();
 };
})();

function globe(c,x,y,r,fill,stroke,width=1){
 c.beginPath();c.arc(x,y,r,0,tau);
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function fizz(c,x,y,r,shine,alpha=1){
 if(r<.25||alpha<=0)return;
 c.save();c.translate(x,y);c.globalAlpha*=alpha;
 const g=c.createRadialGradient(-r*.28,-r*.41,.04*r,0,0,r);
 g.addColorStop(0,'#ffffffdd');g.addColorStop(.48,'#ffffff2a');g.addColorStop(.89,shine+'27');g.addColorStop(1,shine+'79');
 globe(c,0,0,r,g,shine,Math.max(.8,r*.058));
 c.beginPath();c.arc(0,0,r*.75,3.59,4.51);c.strokeStyle='#fff';c.lineWidth=.12*r;c.stroke();
 globe(c,r*.43,r*.48,r*.106,'white');c.restore();
}
// A directed splash with a tapered tail and a small reflected highlight.
function droplet(c,x,y,r,angle,fill,outline){
 if(r<.25)return;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
 c.beginPath();c.moveTo(0,1.56);
 c.bezierCurveTo(-.31,.64,-.94,.09,-.85,-.55);
 c.bezierCurveTo(-.75,-1.52,.75,-1.52,.85,-.55);
 c.bezierCurveTo(.94,.09,.31,.64,0,1.56);
 c.closePath();
 if(outline){c.lineWidth=.27;c.strokeStyle=outline;c.stroke()}
 c.fillStyle=fill;c.fill();
 if(r>5)globe(c,-.3,-.63,.235,'#ffffffc7');
 c.restore();
}
function tint(a,b,p){
 const v=i=>Math.round(a[i]+(b[i]-a[i])*p);
 return 'rgb('+v(0)+','+v(1)+','+v(2)+')';
}
function littleOrange(c,t,warm,phase){
 // The dark disc develops a warm edge first, then the whole surface turns to peel.
 const slice=beat(phase,2.03,1.16);
 const cream='#fff8dc';
 const amber=(to,n)=>n<.5?tint([37,37,46],[239,110,106],2*n):tint([239,110,106],to,2*n-1);
 const angle=-.16+.07*sin(t*2.3)+.14*slice;
 c.save();c.rotate(angle*warm);
 const peel=c.createRadialGradient(-83,-115,4,0,-28,220);
 peel.addColorStop(0,amber([255,218,99],warm*warm));
 peel.addColorStop(.48,amber([255,181,47],warm));
 peel.addColorStop(1,amber([255,117,47],warm*(2-warm)));
 globe(c,0,0,165+22*warm,peel);
 c.save();c.globalAlpha*=warm;
 // Tiny irregular zest on the peel, sparse near the face.
 for(let i=0;i<34;i++){
  const b=i*2.39996,d=146+24*sin(i*5.14);
  globe(c,d*cos(b),d*sin(b),2.3+1.5*sin(2.8*i),i%3?'#fff4bd75':'#df5c205c');
 }
 c.beginPath();c.arc(0,0,162,3.62,4.18);c.strokeStyle='#fff2b0';c.lineWidth=10;c.stroke();
 globe(c,-61,-152,6,'#fff8d2');c.restore();
 if(slice>0){
  // The pith opens first. Each rounded segment follows by a few frames.
  c.save();c.rotate(-.42*(1-slice)+.055*sin(2.25*t));
  c.scale(slice,slice);
  globe(c,0,0,165,cream);
  for(let i=0;i<9;i++){
   const r=beat(phase,2.13+i*.048,.87);
   if(!r)continue;
   c.save();c.rotate(i*tau/9+.05);
   c.scale(.915,r);
   const flesh=c.createLinearGradient(0,-154,0,0);
   flesh.addColorStop(0,i%2?'#ff942c':'#ff822e');
   flesh.addColorStop(.55,i%2?'#ffc244':'#ffb138');
   flesh.addColorStop(1,'#ffda66');
   c.fillStyle=flesh;
   c.beginPath();c.moveTo(-8,-21);c.quadraticCurveTo(-.6,-9,8,-21);
   c.lineTo(47,-131);c.quadraticCurveTo(51,-145,35,-148);
   c.quadraticCurveTo(0,-158,-35,-148);c.quadraticCurveTo(-51,-145,-47,-131);
   c.closePath();c.fill();
   c.fillStyle='#fff29a9c';
   for(let j=-1;j<=1;j++){
    const y=-126+13*sin(i*4.2+j);
    c.beginPath();c.ellipse(20*j,y,2.5+1.4*cos(i-j),13+3*sin(i+j),j*.21,0,tau);c.fill();
   }
   if(i===2||i===5||i===8){
    c.beginPath();c.ellipse(0,-88,4.6,10.5,.21,0,tau);c.fillStyle='#ffefb5';c.fill();
   }
   c.restore();
  }
  globe(c,0,0,16,cream);
  c.restore();
 }
 c.restore();
}
function soda(c,t,phase,q){
 const alive=beat(t,.36,.78)*(1-beat(q,5.85,1.1));
 if(!alive)return;
 // The two spurts open as the fruit is sliced, with a second, smaller rebound.
 for(const side of [-1,1]){
  for(let j=0;j<6;j++){
   const u=clamp((phase-2.12-.055*j-.14*side)/(1.32+.17*cos(j)));
   if(u<=0||u>=1)continue;
   const dx=side*(172+(91+71*sin(j*2.4))*u);
   const dy=-51-(134+80*cos(j*1.77))*4*u*(1-u)+153*u*u;
   droplet(c,dx,dy,(8+11*(j%2))*sin(pi*u)**.6,side*(.2+u*2.75),j%2?'#ff8525':'#ffbc21',white);
  }
 }
 // Bubbles spiral upwards in pairs, clear of the opening wedges.
 for(let i=0;i<24;i++){
  const side=i%2?1:-1,lane=(i>>1)%2,row=i>>2;
  const u=(t/(2.78+lane*.38)+(row+.48*lane+.18*side)/6)%1;
  const a=clamp(u/.88),pop=clamp((u-.88)/.12);
  const y=188-388*a;
  const x=side*(190+52*lane+59*sin(pi*a)+9*sin(7*a+1.8*t+side));
  const r=[5,11,19,6,13,8][row]*(1-.23*lane)*beat(a,0,.19);
  const amt=alive*(.88-.22*lane);
  const tint=lane?'#ffae32':'#ff9056';
  if(!pop){fizz(c,x,y,r*(1+.14*sin(a*pi)),tint,amt);continue}
  if(r<9) {fizz(c,x,y,r*(1-pop),tint,amt*(1-pop));continue}
  c.save();c.globalAlpha*=amt*(1-pop);
  globe(c,x,y,r*(1+pop*.41),null,tint,1.9);
  for(let j=0;j<5;j++){
   const angle=i+j*tau/5,d=r*(1.05+1.12*pop);
   globe(c,x+d*cos(angle),y+d*sin(angle),r*.123*(1-pop),tint);
  }
  c.restore();
 }
}

// A tap starts a new breath. Height and tilt follow the impulse, while
// airborne droplets retain their release velocity all the way back down.
const spoutDuration=.87;
function spout(t){
 const first=Number.isFinite(taps.surf)?taps.surf+.795:4.025;
 return first+6.5*Math.floor((t-first+2)/6.5);
}
function whalePose(t){
 const a=t-spout(t);
 const dip=beat(a,-.795,.57)-beat(a,-.225,.36);
 const hop=beat(a,-.205,.39)-beat(a,.185,.58);
 const settle=beat(a,.355,.42)-beat(a,.775,.46);
 const dive=beat(t,diveAt,.85);
 const x=85-67*beat(t,.42,1.23)-21*beat(t,1.22,2.54)+5*sin(1.77*t);
 const y=269-279*beat(t,.39,1.27)+17*beat(t,1.66,.47)+8*sin(t*2.93-.75)+16*dip-17*hop+4*settle+223*dive;
 const roll=.071*cos(t*2.485)+.22*(1-beat(t,.7,1.29))-.06*dip+.044*hop-.39*dive;
 const sx=1+.043*dip-.025*hop+.014*settle;
 const dx=-26.36*sx,dy=-70.8/sx;
 return {x,y,roll,sx,hop,ventX:x+dx*cos(roll)-dy*sin(roll),ventY:y+dx*sin(roll)+dy*cos(roll)};
}
// Delay, outward velocity, height of the apex, width. The two jets lead,
// then the narrower sprays break away on slightly different arcs.
const sprayPaths=[
 [0,-235,244,9.2], [.022,258,235,8.4],
 [.064,-82,260,5.3], [.106,116,254,5.8],
 [.127,-361,217,4.2], [.17,344,212,4.6],
 [.198,-189,227,6.3], [.235,172,218,5.8]
];
function breathe(c,t){
 const start=spout(t);
 const elapsed=t-start;
 if(elapsed<=0||elapsed>=spoutDuration)return;
 const gravity=2260,fan=.125,alpha=c.globalAlpha;
 // Water leaves almost vertically, then fans out. Once airborne it no longer
 // follows the whale. Height is measured from the centre of the glass.
 function parcel(birth,u,vx,height){
  const v=whalePose(start+birth);
  const vy=Math.sqrt(2*gravity*(height+v.ventY));
  const lean=vy*sin(v.roll),decay=Math.exp(-u/fan);
  return {x:v.ventX+vx*u+(lean-vx)*fan*(1-decay),
          y:v.ventY-vy*u+.5*gravity*u*u,
          dx:vx+(lean-vx)*decay,dy:gravity*u-vy,apex:vy/gravity};
 }
 c.save();c.lineJoin=c.lineCap='round';
 const vent=whalePose(t);
 const water=c.createLinearGradient(0,vent.ventY,0,-254);
 water.addColorStop(0,'#38bdd8');water.addColorStop(.56,'#54d8d7');water.addColorStop(1,'#69dbef');
 c.globalAlpha=alpha*.68;
 // Sample successive parcels so the foot stays anchored until the pressure
 // dies away. Taper the trailing end as it clears the rim.
 for(let j=0;j<2;j++){
  const [delay,vx,height]=sprayPaths[j];
  const age=elapsed-delay,tail=Math.max(0,age-.35),head=Math.min(age,.34);
  if(head<=tail)continue;
  const jet=[];
  for(let i=0;i<=22;i++){
   const u=tail+(head-tail)*i/22,born=age-u;
   const pressure=smooth(born,0,.048)*(1-smooth(born,.21,.35));
   const {x,y,dx,dy}=parcel(delay+born,u,vx,height);
   const width=(3.6+3.3*smooth(u,.03,.2))*pressure*(1-smooth(u,.16,.32));
   const k=width/Math.hypot(dx,dy);
   jet.push({x,y,nx:-dy*k,ny:dx*k});
  }
  c.beginPath();
  for(const dir of [1,-1])for(let k=0;k<jet.length;k++){
   const {x,y,nx,ny}=jet[dir>0?k:jet.length-1-k];
   c.lineTo(x+dir*nx,y+dir*ny);
  }
  c.closePath();c.fillStyle=water;c.fill();
 }
 for(const [delay,vx,height,r] of sprayPaths){
  const u=elapsed-delay;
  if(u<=0)continue;
  const {x,y,dx,dy,apex}=parcel(delay,u,vx,height);
  // Leave a short falling tail outside the ring, then evaporate.
  const fall=smooth(u-apex,-.014,.163);
  const size=r*smooth(u,.06,.205)*(1-.64*fall);
  if(fall>=1||size<.4)continue;
  c.save();c.globalAlpha=alpha*(.52+.26*smooth(r,4,9))*(1-fall);
  c.translate(x,y);c.rotate(Math.atan2(dx,-dy));
  c.scale(1,1.09+.68*clamp(-dy/760));
  droplet(c,0,0,size,0,vx<0?'#38bfdc':'#35c9d2');
  c.restore();
 }
 c.restore();
}


// The glass remains level as the whale and waves move inside it.
function littleSea(c,t){
 c.save();
 const {PI,sin,cos}=Math, tau=2*PI, white='#fff', night='#252739';
 const breath=t-spout(t);
 function ink(fill,stroke,w){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 }
 function oval(x,y,r,h,col,angle=0){
  c.beginPath();c.ellipse(x,y,r,h,angle,0,tau);ink(col)
 }
 function rim(r,a,b,col,w){
  c.beginPath();c.arc(0,0,r,a,b);ink(null,col,w)
 }
 function wash(y0,y1,a,b){
  const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g
 }
 function wave(y,amp,phase,fill,edge){
  c.beginPath();
  for(let x=-180;x<=180;x+=6){
   const v=y+amp*(sin(.028*x+phase)+.38*sin(.05*x-.66*phase));
   if(x===-180)c.moveTo(x,v);else c.lineTo(x,v)
  }
  if(edge)ink(null,edge,3);
  c.lineTo(183,245);c.lineTo(-183,245);c.closePath();ink(fill)
 }
 c.lineCap=c.lineJoin='round';
 c.save();c.scale(1.075,1.075);
 const level=196-206*beat(t,0,1.32),strokeClock=3.55*t;
 const bob=sin(t*2.93-.75),wake=beat(t,1,.58)-beat(t,1.58,.69)+beat(breath,-.125,.56)-beat(breath,.435,.92);
 const {x,y,roll,sx,hop}=whalePose(t);
 c.save();c.beginPath();c.arc(0,0,187/1.075,0,tau);c.clip();
 oval(0,0,174,174,wash(-173,57,'#80e1f0','#eafff8'));
 // A tiny bank of clouds moves across the glass, just above the whale.
 c.save();c.translate(82+9*bob,-93);
 c.beginPath();c.moveTo(-45,9);
 c.bezierCurveTo(-44,-4,-32,-11,-21,-6);
 c.bezierCurveTo(-14,-33,16,-28,21,-5);
 c.bezierCurveTo(35,-10,43,0,44,9);c.closePath();ink('#fffffff5');
 c.restore();
 for(let j=0;j<2;j++){
  const xx=-76+34*j+11*sin(.46*t-.17*j),yy=-90-20*j+3*sin(t*3+j),flap=7+4*sin(4*t+j);
  c.beginPath();c.moveTo(xx-12,yy-flap);c.quadraticCurveTo(xx-5,yy-flap,xx,yy);
  c.quadraticCurveTo(xx+3,yy-flap,xx+12,yy-flap);ink(null,'#208baf',3.8);
 }
 wave(level-3,8+6*wake,-2.46*t,'#64dacc');
 wave(level+16,9+6*wake,2.1*t,wash(-10,169,'#42cadd','#3889df'),'#eeffff');
 // The tail leads each stroke. The body follows on a wider, slower arc.
 c.save();c.translate(x,y);c.rotate(roll);c.scale(sx,1/sx);
 const tip=-25+18*sin(strokeClock*1.42+.4)-11*hop;
 c.save();c.translate(91,tip);c.rotate(.23*cos(strokeClock*1.42+.65)+.1);
 c.beginPath();c.moveTo(-9,7);
 c.bezierCurveTo(-7,-10,-31,-17,-24,-47);
 c.bezierCurveTo(-5,-43,1,-34,6,-21);
 c.bezierCurveTo(16,-39,36,-39,55,-34);
 c.bezierCurveTo(51,-14,37,-4,21,-2);
 c.quadraticCurveTo(10,-1,6,12);c.closePath();ink(wash(-43,10,white,'#d9eeff'));
 c.restore();
 c.beginPath();c.moveTo(-102,2);
 c.bezierCurveTo(-102,-59,-46,-84,10,-65);
 c.bezierCurveTo(47,-52,51,-7,78,tip+17);
 c.quadraticCurveTo(86,tip+12,84,tip-1);
 c.lineTo(100,tip-7);
 c.bezierCurveTo(103,tip+37,79,51,20,65);
 c.bezierCurveTo(-46,81,-103,50,-102,2);
 ink(wash(-15,76,white,'#dcefff'));
 // Pectoral fin with a slight delayed lift.
 c.save();c.translate(36,22);c.rotate(.2*sin(strokeClock-.7)-.33*hop);
 c.beginPath();c.moveTo(-2,0);c.quadraticCurveTo(17,-6,36,18);
 c.bezierCurveTo(46,33,20,31,5,16);ink('#b4e3fa');c.restore();
 const closed=beat(breath,-1.66,.09)-beat(breath,-1.57,.11)+beat(breath,-.285,.23)-beat(breath,.765,.25);
 for(const dir of [-1,1]){
  const u=-32+dir*30;
  c.beginPath();c.moveTo(u-9*closed,-16+9*closed);
  c.quadraticCurveTo(u,-7-15*closed,u+9*closed,2-9*closed);ink(null,night,9-2*closed);
  oval(-32+dir*50,10,11,4.7,'#ff90ac',dir*.08)
 }
 c.beginPath();c.moveTo(-42,10);c.bezierCurveTo(-40,22+7*hop,-25,22+7*hop,-22,10);ink(null,night,4.6);
 c.restore();
 wave(Math.max(level+50,61+5*bob),7+7*wake,-2.75*t,wash(57,172,'#59dfd5','#248bce'),'#edfffd');
 for(let i=0;i<7;i++){
  const u=(t*.43+i*.336)%1,xx=113*cos(i*2.58)+5*sin(i+strokeClock),yy=179-98*u;
  const r=(4+i%4)*sin(u*PI);
  const rr=r*Math.max(0,Math.min(1,(yy-level-60)/22));
  if(rr<.1)continue;
  oval(xx,yy,rr,rr,'#ffffff48');oval(xx-rr*.26,yy-rr*.31,.27*rr,.27*rr,white)
 }
 c.restore();
 // Only the glass reflections run along the edge of the water.
 rim(156,3.79,4.19,'#ffffffbd',9);rim(156,4.28,4.32,white,9);
 rim(158,.59,1.14,'#ffffff7a',4);
 breathe(c,t);
 c.restore();c.restore()
}

// Slices are painted once and instanced at the edge of the stage.
 function breakWave(c,q,drop,sea){
  if(drop<=0||q>=13.74)return;
  if(drop>=1){
   littleSea(c,sea);return;
  }
  c.save();c.beginPath();c.arc(0,0,187+3*smooth(drop,.95,1),0,tau);c.clip();
  c.beginPath();c.moveTo(-200,212);
  for(let i=-200;i<=200;i+=5){
   const v=233-466*drop+.18*i+14*sin(i*.021+q*6.2)+5*cos(i*.035-q*6.1);
   c.lineTo(i,v);
  }
  c.lineTo(200,212);c.closePath();
  c.strokeStyle='#fff4d4';c.lineWidth=24*sin(pi*drop);c.stroke();
  c.strokeStyle='#f9fffe';c.lineWidth=12*sin(pi*drop);c.stroke();
  c.clip();littleSea(c,sea);c.restore();
 }
function wheelTexture(rose){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=528;
 const c=canvas.getContext('2d');c.translate(264,264);c.scale(1.27,1.27);
 const cream='#fff8db',color=rose?'#ff8464':'#ffa32e';
 globe(c,0,0,199,'white');
 globe(c,0,0,190,color);
 globe(c,0,0,170,cream);
 for(let i=0;i<10;i++){
  c.rotate(tau/10);
  const flesh=c.createLinearGradient(0,-165,0,-10);
  flesh.addColorStop(0,rose?'#ff7355':i%2?'#ff9c28':'#ff8026');
  flesh.addColorStop(1,rose?'#ffc58b':'#ffdb58');
  c.fillStyle=flesh;c.beginPath();c.moveTo(-5,-23);c.quadraticCurveTo(0,-12,5,-23);
  c.lineTo(41,-137);c.quadraticCurveTo(46,-150,34,-154);
  c.quadraticCurveTo(0,-162,-34,-154);c.quadraticCurveTo(-46,-150,-41,-137);c.fill();
  c.fillStyle='#fff9d994';
  for(let j=-2;j<3;j++){
   c.beginPath();c.ellipse(j*14,-121+sin(i*2.8+j*1.54)*11,2.25,6.5+4.7*cos(i+3*j),.114*j,0,tau);c.fill();
  }
  if(i%3===0){c.beginPath();c.ellipse(7,-65,4,11,.31,0,tau);c.fill()}
  globe(c,0,-178,3,'#ffe4a3aa');globe(c,20,-181,1.6,'#fff6aa');
 }
 return canvas;
}
let fruitTiles;
function orangeSummer(c,w,h,t,cx,cy){
 fruitTiles??=[wheelTexture(false),wheelTexture(true)];
 const scale=Math.min(h/850,w/850),reach=Math.hypot(w,h),portrait=w<h;
 const bg=c.createRadialGradient(cx,cy,0,cx,cy,reach*.62);
 bg.addColorStop(0,'#fffdf0');bg.addColorStop(.32,'#fff2ce');bg.addColorStop(.65,'#ffda8c');bg.addColorStop(1,'#ffb263');
 c.fillStyle=bg;c.fillRect(0,0,w,h);
 // Sweeping facets of sunlight behind the fizzy surface.
 c.save();c.translate(cx,cy);c.rotate(.08*sin(.67*t)+.033*t);
 for(let j=0;j<30;j++){
  c.rotate(tau/30);
  c.fillStyle=j%2?'#fffef08a':'#fffbe964';
  c.beginPath();c.moveTo(-4,113*scale);c.lineTo(-.066*reach,reach);c.lineTo(.076*reach,reach);c.lineTo(4,113*scale);c.fill();
 }
 c.restore();
 // Screen printed halftone fans, confined to two corners.
 for(const side of [-1,1]){
  c.save();c.translate(side<0?.024*w:.986*w,side<0?.25*h:.71*h);c.scale(-side,side);c.rotate(.21);
  const pitch=Math.max(10,17*scale);
  c.fillStyle='#ff9f4d54';c.beginPath();
  for(let row=-9;row<=9;row++)for(let col=-1;col<17;col++){
   const radius=(1-Math.hypot(row/10,col/17))*pitch*.33;
   if(radius<.47)continue;
   const x=(col+(row&1)*.5)*pitch,y=row*pitch;
   c.moveTo(x+radius,y);c.arc(x,y,radius,0,tau);
  }
  c.fill();c.restore();
 }
 const base=sin(1.76*t);
 function splash(y,slope,climb,fill,lip,weight){
  const f=h*y, amount=climb*h,drift=base*h*.028;
  c.beginPath();c.moveTo(-5,f-drift);
  c.bezierCurveTo(.17*w,f-amount-drift,.32*w,f+amount*.64,.53*w,f+.042*h);
  c.bezierCurveTo(.72*w,f-.15*amount,.79*w,f+drift-.92*amount,w+5,f+h*slope+drift);
  c.strokeStyle=lip;c.lineWidth=weight;c.stroke();
  c.lineTo(w+5,h+5);c.lineTo(-5,h+5);c.closePath();c.fillStyle=fill;c.fill();
 }
 splash(.73,-.11,.42,'#ffb32e94','#fff9ca',10*scale);
 splash(.66,.16,-.27,'#ff8d36a8','#fffae3',7*scale);
 splash(.73,.065,-.23,'#ffb738d0','#ffe483',4*scale);
 splash(.86,-.08,-.095,'#fff8e5','#fffef9',11*scale);
 const rim=c.createLinearGradient(0,0,0,h);
 rim.addColorStop(0,'#fffaf6fa');rim.addColorStop(.21,'#fff9e000');rim.addColorStop(.77,'#fff5df00');rim.addColorStop(.98,'#fffdfb');
 c.fillStyle=rim;c.fillRect(0,0,w,h);
 const halo=c.createRadialGradient(cx,h*.51,h*.16,cx,h*.57,h*.54);
 halo.addColorStop(0,'#fff8e9c9');halo.addColorStop(.54,'#fff9f2ad');halo.addColorStop(1,'#fff6e600');
 c.fillStyle=halo;c.fillRect(0,0,w,h);
 function fruit(x,y,s,a,i,tilt=1){
  const radius=s*scale;
  c.save();c.translate(w*x+13*scale*sin(t*.72+s),h*y+19*scale*sin(t*1.21+a));
  c.rotate(a+.15*t);c.scale(1,tilt);c.drawImage(fruitTiles[i],-radius,-radius,2*radius,2*radius);c.restore();
 }
 fruit(portrait?-.075:-.033,.315,177,1.2,0,.92);
 fruit(portrait?1.078:1.045,.72,152,3.64,0,.97);
 fruit(portrait?.96:.895,.24,68,-1.2,1,.72);
 fruit(portrait?.025:.115,.784,80,1.96,1,.75);
 // Three rising columns of fizz, each with its own regular spacing.
 for(const side of [-1,1])for(let lane=0;lane<(portrait?2:3);lane++){
  const count=lane===1?8:12;
  const shift=t*(1.41+.23*lane)+lane*.38+side*.18+1;
  for(let i=0;i<count;i++){
   const n=i-Math.floor(shift);
   const a=(i+shift%1)/count,seed=n*1.343;
   const p=clamp((a-.915)/.085);
   const band=portrait?.335+lane*.1:.195+lane*.096;
   const x=w*(.5+side*band)+scale*16*sin(8*a+lane+side+t*.56);
   const y=h*(.9-.754*a);
   const r=(n%4===0?27: n%2===0?12:4.8)*scale*(.74+.33*a);
   const alpha=smooth(a,0,.19)*(.75+.14*cos(seed))*(1-p);
  c.save();c.globalAlpha*=alpha;
  if(p>0 && r>7){
   globe(c,x,y,r*(1+.55*p),null,'#fff',2);
   for(let k=0;k<6;k++){
    const a=seed+tau*k/6,d=r*(1.06+1.15*p);
    globe(c,x+d*cos(a),y+d*sin(a),r*.11*(1-p),'#fff');
   }
  }else if(n%8===5){
   c.translate(x,y);c.rotate(seed+.67*t);c.fillStyle=lane?'#ff7e56':'#ffd051';
   c.beginPath();c.roundRect(-3*scale,-10*scale,6*scale,20*scale,3*scale);c.fill();
  }else if(r<6){
   globe(c,x,y,r,lane?'white':'#ffb431');
  }else{
   globe(c,x,y,r,'#fff9ca34','#fff',Math.max(1,2.5*scale));
   c.beginPath();c.arc(x,y,r*.78,3.68,4.46);c.lineWidth=r*.095;c.strokeStyle='#fff';c.stroke();
   globe(c,x+r*.43,y+r*.51,r*.146,'#fff');
  }
  c.restore();
 }
}
}

// The coastline is drawn in 1000 x 620 space. Keep the sun, birds and spray round on narrow screens.
function paintTide(c,w,h,t){
 const {PI,sin,cos}=Math,white='#fffefa',aspect=w/h,compact=aspect<1;
 const cache=paintTide.paths||(paintTide.paths=new Map());
 const gradient=(y0,y1,...stops)=>{
  const g=c.createLinearGradient(0,y0,0,y1);
  for(let i=0;i<stops.length;i+=2)g.addColorStop(stops[i],stops[i+1]);
  return g
 };
 const paint=(d,color,weight=0)=>{
  let p=cache.get(d);if(!p){p=new Path2D(d);cache.set(d,p)}
  if(weight){c.lineWidth=weight;c.strokeStyle=color;c.stroke(p)}
  else{c.fillStyle=color;c.fill(p)}
 };
 function dot(x,y,r,col,ry=r,angle=0){
  c.beginPath();c.ellipse(x,y,r,ry,angle,0,2*PI);c.fillStyle=col;c.fill()
 }
 const k=sin(t*1.36),a=cos(t*1.17);
 const round=1.61/aspect;
 c.save();c.scale(w/1000,h/620);c.lineCap=c.lineJoin='round';
 c.fillStyle=gradient(0,620,0,'#e4fbff',.22,'#b5ecfc',.54,'#fffef1',.68,'#b9f6f8',.91,'#dffaf9',1,'#f5fcff');
 c.fillRect(-1,-1,1002,622);
 // Rim-lit sun, high wind streaks and two cloud banks along the horizon.
 c.save();c.translate(compact?887:886,compact?124:139);c.scale(Math.min(round,1.3),Math.min(1,1.3/round));
 dot(0,0,61,'#fffed241');dot(0,0,48,'#fff9be');dot(0,0,41,'#ffdc7b');
 c.restore();
 c.save();c.translate(-26-42*sin(t*.28),3*k);
 paint('M776 161Q857 147 1059 155Q879 157 776 161M20 156Q174 143 294 154Q191 150 20 156M193 135L309 135L249 138Z',white);
 c.restore();
 c.save();c.translate(19+24*sin(t*.24),2*a);
 paint('M-100 215H-11Q11 203 23 211C26 173 87 171 99 211Q112 200 129 215Q145 211 151 219L291 223H-100ZM688 239L802 234Q809 224 829 228C846 198 873 219 877 219C884 190 923 193 932 207C949 156 1022 160 1033 222L1090 239Z','#ffffffec');
 paint('M862 251H958M123 238H202M61 248H105','#fff',3);
 c.restore();
 // Flock on a shallow diagonal. Wing tips trail each bank.
 c.save();c.translate(209+56*sin(t*.21),111+6*k);c.scale(Math.min(1,round),Math.min(1,1/round));
 for(let j=0;j<3;j++){
  c.save();c.translate([0,-46,26][j],[0,27,35][j]+3*sin(2*t+j));c.rotate(-.13+.12*cos(2*t+j));
  const s=[1,.62,.49][j];c.scale(s,s*(1+.37*sin(t*3.5+j)));
  paint('M-21 -5Q-5 -6 0 6Q6 -5 22 -7Q7 -1 1 10L-2 10Q-8 0 -21 -5','#4489ac');c.restore()
 }
 c.restore();
 // The flat sea and its broken glints are visible beyond the two breakers.
 c.save();c.translate(0,4*k);
 paint('M-1 340C245 321 295 362 526 351S853 318 1001 334V615H-1Z',gradient(322,617,0,'#8de3ed',.18,'#aeeef3',.75,'#e7fafa',1,'#fcffff'));
 paint('M-1 340C245 321 295 362 526 351S853 318 1001 334',white,5);
 paint('M-8 373Q119 360 265 395T553 395Q774 337 1022 379L1030 486Q802 380 590 432T130 420L-8 445Z','#ffffff43');
 for(let i=0;i<25;i++){
  const x=(i*83)%370,y=(i*23)%82;
  dot((i%2?971-x:20+x)+8*sin(i+t*2),351+y,14+11*sin(t*3+i),'#fffefdd1',1.55)
 }
 c.restore();
 function breaker(flip){
  const q=t*1.68+(flip?2.2:0),surge=sin(q),back=cos(q*.78);
  c.save();c.translate(flip?1000:0,compact?(flip?286:188):(flip?215:152));
  c.scale((flip?-1:1)*(compact?1.14:1)*(flip?.91:.79),compact?.59:flip?.77:1);
  // Farther swell.
  c.save();c.translate(7*back,7*surge);
  paint('M-16 180Q2 147 37 148Q71 148 79 180C58 160 53 182 66 206Q123 331 306 379Q189 459 -16 435Z','#b2f4f0');
  paint('M-16 180Q2 147 37 148Q71 148 79 180C58 160 53 182 66 206',white,5);
  c.restore();
  // The foot stays in place while the lip curls forward.
  c.save();c.translate(0,12*surge);c.transform(1,0,-.034*back,1-.034*surge,12*back,0);
  paint('M-45 296C48 270 15 132 121 126C175 123 210 175 182 197C191 166 147 162 135 193C105 277 239 385 445 423Q622 460 665 760H-45Z',
   gradient(130,536,0,'#60efd7',.3,'#14cbd4',.59,'#1d9fdc',.83,'#74d2ed',1,'#c1f7f5'));
  paint('M-36 412C97 360 38 214 121 171C64 243 108 401 -36 439Z','#5bead5');
  paint('M-22 376C45 358 38 243 93 187C61 243 78 357 -22 397Z','#43e4e7');
  paint('M128 185C71 291 186 398 345 416C170 391 92 263 128 185Z','#a4fff1');
  paint('M138 273C174 346 256 386 361 398C260 379 188 339 138 273Z','#f4ffff');
  paint('M-10 328C58 299 25 190 106 156M75 379C94 337 92 312 96 282','#e8ffff92',2);
  // Tapered foam fingers rather than a uniform white outline.
  paint('M-23 281C29 265 24 181 66 150C85 119 144 109 163 134C183 133 204 160 194 180C195 199 178 207 179 193C181 175 162 170 150 180C140 187 142 198 134 198C128 198 129 190 132 185C150 146 110 167 98 181C95 184 88 181 93 175Q107 157 98 158C71 164 77 194 64 193C52 192 65 171 56 181Q39 202 35 236C32 249 22 236 23 251Q19 278-23 300Z',white);
  paint('M115 143Q148 129 175 156Q148 139 115 143Z','#7de5e5');
  paint('M144 179Q132 190 131 217M135 249Q154 307 198 335',white,3);
  for(let i=0;i<15;i++){
   const v=(t*.51+i*.618)%1,f=sin(v*PI),r=(1.9+3*(i%4===0))*f;
   const x=93+(i*41%94)+(i%3-1)*55*v;
   dot(x,145-((i*17)%56+24)*4*v*(1-v),r,white,r*1.35,.53*(i%3-1))
  }
  c.restore();
  // Downstage wave; a short school swims in silhouette inside the curl.
  c.save();c.translate(0,8*back);
  paint('M-20 290C45 337 112 337 194 380S304 469 513 482Q691 500 704 760H-20Z',
   gradient(276,565,0,'#258fcd',.5,'#41c7e6',.86,'#83f0e8',1,'#baf9f1'));
  paint('M-20 289C45 335 112 333 194 380S304 468 513 482Q338 482 275 444C154 364 103 377 51 348L-20 335Z','#76e8e4');
  paint('M-20 289C45 335 112 333 194 380S304 468 513 482Q691 500 704 760',white,6);
  paint('M-16 300Q9 319 19 312T38 325Q39 318 56 325T115 345Q100 346 97 351Q89 345 66 340Q41 337 35 347Q28 335-16 331Z',white);
  paint('M-15 439C93 483 198 379 347 476Q211 414 134 453Q54 482 -15 470Z','#ffffff5a');
  paint('M-23 428C73 469 115 412 198 424','#affcf6',3);
  for(let i=0;i<3;i++){
   c.save();c.translate(80+i*31+47*sin(t*.46),393+15*(i%2)+6*sin(q+i));
   c.rotate(.18*sin(q+i)-.16);const s=i===1?.57:.78;c.scale(s,s);
   paint('M-9 0Q4-12 18 0Q4 12-9 0L-18 7Q-14 0-18-7Z','#e6ffffbf');c.restore()
  }
  c.restore();c.restore()
 }
 breaker(false);breaker(true);
 // Low mist along the shore leaves a quiet strip for navigation.
 c.fillStyle=gradient(460,620,0,'#f6feff00',.4,'#eefeff75',.73,'#f5ffffed',1,'#fff');
 c.fillRect(-1,460,1002,162);c.restore()
}

function champagne(c,w,h,p,reach,bx,by){
 c.save();c.translate(bx,by);
 for(let lane=0;lane<2;lane++){
  const count=w<h?20:32;
  const v=clamp((p-lane*.06)/.94),r=reach*v*(lane?.935:1.065);
  if(!r||v>=1)continue;
  c.globalAlpha=sin(pi*v)**2;
  for(let i=0;i<count;i++){
   const a=tau*(i+lane*.5)/count+.13*v,z=lane?3.4:5.6;
   const x=r*cos(a),y=r*sin(a);
   if(i%4===0&&!lane)droplet(c,x,y,z*1.8,a+pi/2,'#ff9627','#fff');
   else globe(c,x,y,z,lane?'#ffb64b':'#fff');
  }
 }
 c.restore();
}

function tideEdge(c,w,h,p,t){
 const center=h*(1.32-1.68*p);
 c.beginPath();
 for(let i=-1;i<=91;i++){
  const u=i/90;
  const rise=center+h*(.074*sin(t*2.68+7.65*u)+.035*cos(11*u-t*2.1)+.22*(u-.5));
  if(i===-1)c.moveTo(u*w,rise);else c.lineTo(u*w,rise);
 }
}
function foam(c,w,h,t){
 const opacity=c.globalAlpha;
 const scale=Math.max(.6,Math.min(1.6,w/1180,h/690));
 c.save();
 for(const side of [-1,1])for(let lane=0;lane<2;lane++){
  const count=w<h?10:18;
  const shift=t*.85+lane*.46;
  for(let i=0;i<count;i++){
   const v=(i+shift%1)/count,step=i-Math.floor(shift);
   const x=.5*w+side*w*(.2+.32*v);
   const y=h*(.82-.138*v+.044*sin(t*1.3+v*5+side)+lane*.046);
   c.globalAlpha=opacity*sin(pi*v)*(.76+.17*cos(t*2+step));
   const r=scale*(step%4===0?5.25:2.75);
   if(!lane&&step%3===0){
    c.beginPath();c.ellipse(x,y,3.2*r,.47*r,-.05*side,0,tau);
    c.fillStyle='#fff';c.fill();
   }else if(lane&&step%4===0)globe(c,x,y,r,'#fff4','#fff',1.35*scale);
   else globe(c,x,y,r,'white');
  }
 }
 c.restore();
}

 function disk(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,turn);c.fillStyle=color;c.fill();
 }
 function grad(c,y,limit,stops){
  const g=c.createLinearGradient(0,y,0,limit);
  for(const [at,color] of stops)g.addColorStop(at,color);
  return g;
 }
 function fill(c,path,color){c.fillStyle=color;c.fill(path)}
 const petal=new Path2D('M0 0C-12-5-12-18-4-23L0-19 4-23C13-17 11-5 0 0Z');
 const stamen=new Path2D('M0-3V-10M-3-2L-5-8M3-2L5-8');
 const ice=new Path2D('M0 0V-19M-6-14L0-9 6-14M-3-6L0-4 3-6');
 function blossom(c,x,y,r,a,color,detail=true){
  c.save();c.translate(x,y);c.scale(r/23,r/23);c.rotate(a);
  for(let i=0;i<5;i++){
   fill(c,petal,color);
   if(detail){
    c.lineWidth=.92;c.strokeStyle='#ed5576';c.stroke(stamen);
    disk(c,0,-10,1.4,'#ff9261');
   }
   c.rotate(turn/5);
  }
  disk(c,0,0,3.2,detail?'#ffb751':'#fff6d5');c.restore();
 }
 function flake(c,x,y,r,a,col){
  c.save();c.translate(x,y);c.rotate(a);c.scale(r/19,r/19);
  c.lineWidth=2.2;c.strokeStyle=col;
  for(let i=0;i<6;i++){c.stroke(ice);c.rotate(PI/3)}
  c.restore();
 }
 // A piece of folded paper has a printed face, a lit fold and a dark reverse.
 const blade=new Path2D('M0 0L-21-162Q-20-167-15-165L93-98Q99-94 96-88Q84-44 0 0Z');
 const flap=new Path2D('M0 0Q-61-50-21-162L58-118Q84-56 0 0Z');
 const fold=new Path2D('M-21-162Q-65-39 0 0L13-93Z');
 const print=new Path2D('M-20-159L58-118Q68-89 53-62L10-77Z');
 function windmill(c,t,angle){
  disk(c,0,0,188,grad(c,-188,188,[[0,'#ffc5d1'],[.51,'#fff0da'],[1,'#ffd5dd']]));
  disk(c,0,0,180,'#fff9ed');
  c.save();c.rotate(-t*.21);
  for(let i=0;i<40;i++){
   disk(c,0,171,i%5===0?3.7:1.65,i%5===0?'#e8a054':'#f9b39b');
   c.rotate(turn/40);
  }
  c.restore();
  const paper=grad(c,-153,-13,[[0,'#ff95a0'],[.56,'#ff6284'],[1,'#df3567']]);
  c.save();c.rotate(angle);
  for(let j=0;j<5;j++){
   c.save();
   fill(c,blade,j%2?'#bc285b':'#d9325f');
   fill(c,flap,paper);fill(c,fold,'#fff1da');
   fill(c,print,j%2?'#ffb1b5':'#ffa1b0');
   c.beginPath();c.moveTo(-21,-162);c.lineTo(13,-93);c.lineTo(0,-5);
   c.lineWidth=2.1;c.strokeStyle='#fff6e6';c.stroke();
   c.beginPath();c.moveTo(-22,-146);c.quadraticCurveTo(-44,-57,-10,-24);
   c.strokeStyle='#ffbd78';c.stroke();
   blossom(c,31,-105,14,.37,'#fff8e9',false);
   blossom(c,29,-76,7,-.46,'#fff6ea',false);
   disk(c,7,-122,3,'#ffefaf');
   c.restore();c.rotate(turn/5);
  }
  c.restore();
  c.save();
  disk(c,0,0,35,'#ce315e');disk(c,0,0,30,'#ffac61');
  blossom(c,0,0,31,-angle*.32,'#fffbea',false);
  disk(c,0,0,12,'#ffab41');disk(c,-3,-4,4,'#fff4bf');
  c.restore();
 }
 function iris(c,u,n,tilt){
  c.beginPath();
  const width=222*u,depth=sin(u*PI)*.20;
  for(let i=0;i<=144;i++){
   const a=turn*i/144,f=n*(a+tilt);
   const r=width*(1+depth*(cos(f)-.21*cos(2*f)));
   c.lineTo(r*cos(a),r*sin(a));
  }
  c.closePath();c.lineWidth=11*sin(PI*u)+.1;c.strokeStyle='#fffef3';c.stroke();c.clip();
 }
 function scatter(c,u,iceTime=false){
  if(u<=0||u>=1)return;
  c.save();c.globalAlpha*=sin(PI*u)**.66;
  for(let i=0;i<16;i++){
   const f=i*2.39996,d=(1-(1-u)**2)*(82+58*sin(f*7));
   const a=f+1.26*u,r=170+d,x=r*cos(a),y=r*sin(a)+52*u*u;
   if(iceTime)flake(c,x,y,7+i%4*2,f+u,'#73bbe7');
   else{
    c.save();c.translate(x,y);c.rotate(a+u*2);
    c.scale(.64+.2*cos(f+u*5),.66+i%4*.12);
    fill(c,petal,['#fb7294','#ffafc3','#ff997e'][i%3]);c.restore();
   }
  }
  c.restore();
 }
 // Static hills and tree lines are reused at the backing canvas resolution.
 function medallion(c,{q,x,y,exit,spring:t,winter:s,lunar,dusk}){
  const enter=ease(q,12.28,13.74),freeze=ease(q,snowAt,snowAt+1.46);
  while(gusts.length && t-gusts[0]>1.55){spin+=PI*.88;gusts.shift()}
  if(enter>0 && freeze<1){
   c.save();
   // The wind dies down across the last fold, before the ice takes over.
   const clock=t-.5*Math.max(0,s+.85)**2/2.31;
   const speed=1.13*clock+.27*sin(1.6*clock)+1.65*ease(clock,2.05,4.34);
   const angle=speed+spin+gusts.reduce((a,start)=>a+PI*.88*ease(t-start,0,1.38),0);
   if(enter<1)iris(c,enter,5,-angle*.58);
   windmill(c,t,angle);c.restore();
  }
  if(freeze>0){
   const age=s-taps.snow,shake=1-ease(age,0,1.46);
   c.save();
   if(freeze<1)iris(c,freeze,6,-.38*freeze);
   // Keep a solid disc beneath the clipped snow scene, including the
   // last frame. The planet uses the very same final radius and ink.
   const radius=188-23*exit;
   const dark=ease(exit,.02,.68);
   if(exit>0)disk(c,0,0,radius,'#25252e');
   c.scale(radius/188,radius/188);
   if(shake)c.rotate(.065*shake*sin(age*18));
   if(dark<1&&dusk<1)drawSnowGlobe(c,s,x,y,shake);
   if(dark<1&&dusk>0)MoonArt.disc(c,lunar,x,y,dusk,lunar-taps.moon);
   if(dark>0 && dark<1)disk(c,0,0,188,'rgba(37,37,46,'+dark+')');
   c.restore();
   c.save();c.globalAlpha*=1-exit;scatter(c,age/1.12,true);c.restore();
  }
  for(const epoch of gusts)scatter(c,(t-epoch)/1.3);
  // One last spray unfurls into petals on the same ballistic arcs.
  for(let i=0;i<12;i++){
   const u=(t+.17-(i%6)*.052)/1.52;
   if(u<=0||u>=1)continue;
   const side=i%2?1:-1,change=ease(u,.19,.48),peak=159+54*sin(i*2.25);
   c.save();c.translate(-21+side*u*(153+i*19),-83-4*peak*u*(1-u)+u*u*206);
   c.rotate(u*side*4.6);
   c.globalAlpha=sin(PI*u)**.62;
   c.scale(.44+.45*change,.76+.27*change);
   if(change<1)disk(c,0,0,9,'rgba(92,210,235,'+(1-change)+')');
   c.globalAlpha*=change;fill(c,petal,i%3?'#f9759e':'#ffa4bd');c.restore();
  }
 }

 const bough=new Path2D('M-36 42Q68 45 127 80L164 88Q196 96 233 78Q198 104 163 96L182 117Q209 146 310 146Q224 159 177 126L124 94Q60 64-36 70Z');
 const twig=new Path2D('M18 50Q98 88 142 26Q133 54 105 65L137 63L91 72L52 70ZM220 142Q239 123 286 104L253 123L248 143ZM66 70Q48 108 108 153L65 125L59 148L58 119L42 65Z');
 let cherryBranch;
 function paintBranch(){
  const layer=document.createElement('canvas');
  layer.width=1120;layer.height=620;
  const c=layer.getContext('2d');
  c.scale(2.5,2.5);c.translate(80,32);
  fill(c,bough,'#98506a');fill(c,twig,'#a55570');
  const points=[[1,43,56],[40,65,33],[69,122,22],[105,151,27],[75,81,25],[82,54,38],[125,43,21],[146,25,13],[129,89,27],[169,99,18],[205,83,24],[231,79,14],[193,139,24],[239,142,21],[266,113,16],[287,105,10],[283,143,16],[310,147,11],[34,109,25],[8,136,30]];
  for(const [i,[x,y,size]] of points.entries()){
   blossom(c,x,y,size+1.6,i*2,'#ec6580',false);
   blossom(c,x,y,size,i*2,['#ffb6c5','#fff1f0','#ff90ac','#ffdae4'][i%4]);
  }
  return layer;
 }
 function swayBranches(c,w,h,t){
  cherryBranch??=paintBranch();
  const portrait=w<h,k=Math.min(w/(portrait?810:1200),h/700);
  for(const side of [1,-1]){
   const left=side===1,sz=k*(left?.84:.78),time=t-(left?0:.72);
   const breeze=.031*sin(time*1.7)+.012*sin(time*3.15-.7)+.005*cos(time*4.1);
   c.save();
   c.translate(left?0:w,h*(left?.164:portrait?.19:.18)+52*sz);
   c.scale(side*sz,sz);
   c.rotate(breeze);
   c.transform(1,0,.018*sin(1.7*time-.56),1,0,0);
   c.drawImage(cherryBranch,-80,-84,448,248);
   c.restore();
  }
 }
 const peak=new Path2D('M-325 138Q-115 97-35 2L-24 4L-6-1L8 1L20-1L35 2Q132 109 335 138Z');
 const cap=new Path2D('M-113 63L-34 0L36 0L108 59L64 44L70 55L39 37L22 56L13 25L-3 41L-7 32L-62 67L-41 39Z');
 const cloud=new Path2D('M-115 8Q-127 8-127 1T-115-6H-40Q-60-21-30-21H80Q95-21 95-12T80-3H50Q40 0 50 4H141Q153 4 153 12T141 20H-49Q-65 20-54 8Z');
 function springPlate(c,w,h,portrait){
  c.fillStyle=grad(c,0,h,[[0,'#fff5f4'],[.22,'#ffd5de'],[.45,'#ffe9d8'],[.61,'#fff9ed'],[1,'#fff2f7']]);
  c.fillRect(0,0,w,h);
  disk(c,w*(portrait?.81:.494),h*(portrait?.432:.315),Math.min(w*.092,h*.12),'#fff9df');
  c.save();
  // Keep the peaks broad on phones, below the title instead of behind it.
  c.translate(0,portrait?h*.324:0);c.scale(w/1200,portrait?h/1430:h/720);
  fill(c,new Path2D('M0 337C177 254 221 364 394 350S757 430 941 333S1130 272 1200 283V720H0Z'),'#fabecc');
  c.save();c.translate(162,308);c.scale(1.09,1.17);
  fill(c,peak,'#d991ad');c.clip(peak);
  fill(c,new Path2D('M-34 0L-137 99L-86 79L-120 110L11-3L34 0L240 115L103 80L59 68L72 94L18 43L32 85L-12 42L-38 76L-19 43L-46 58L-38 41Z'),'#eeb0bc');
  fill(c,cap,'#fff8f3');c.restore();
  fill(c,new Path2D('M0 404Q105 416 263 443T663 411Q828 344 944 390T1200 333V720H0Z'),'#e9a1bc');
  fill(c,new Path2D('M0 480C122 382 233 461 352 489S514 451 735 455S1008 338 1200 452V720H0Z'),'#fbb4bf');
  fill(c,new Path2D('M0 455C191 413 217 584 520 496S885 556 1200 448V720H0Z'),'#ffdee1');
  fill(c,new Path2D('M0 576C216 489 309 563 602 588Q918 659 1200 508V1080H0Z'),'#fff0df');
  c.restore();
  // Blossom trees pick up the pink edges of the nearer ridge.
  for(let j=0;j<3;j++){
   const k=Math.min(w/(portrait?800:1100),h/710);
   for(let i=0;i<32;i++){
    const f=i/31,side=i%2?1:-1;
    const px=w*(side<0?f*.58:1.08-f*.53);
    const py=portrait?h*(.69+.035*j+.061*f+.018*sin(i*.18+j*.6)):h*(.69+.06*j+.145*f+.042*sin(i*.18+j*.6));
    disk(c,px,py,(38+13*cos(i*17))*k,['#ffa9c2','#ffc9d0','#fff0eb'][j]);
   }
  }
  c.fillStyle=grad(c,h*.64,h*.96,[[0,'#fff4f400'],[1,'#fff7f6']]);
  c.fillRect(0,h*.64,w,h*.36);
  let glow=c.createRadialGradient(w*.29,h*.44,0,w*.29,h*.44,Math.min(w*.48,h*.6));
  glow.addColorStop(0,'#fffefaff');glow.addColorStop(.5,'#fff9f69e');glow.addColorStop(1,'#fff9f600');
  c.fillStyle=glow;c.fillRect(0,0,w,h);
 }
 const alpine=new Path2D('M-360 165L-196 91L-164 84L-115 55L-100 62L-6 0L20 7L95 75L132 57L201 114L224 112L338 176Z');
 const face=new Path2D('M-6 0L20 7L95 75L58 62L85 101L12 38L32 67L5 54Z M-159 83L-115 55L-100 62L-145 102L-126 75Z M132 57L201 114L118 88Z');
 const iceCap=new Path2D('M-100 62L-6 0L20 7L95 75L54 48L37 51L13 24L-6 48L-21 32L-40 53L-48 42Z');
 const tree=new Path2D('M0 0L-17 38L-9 36L-24 64L-14 62L-32 95L30 92L14 64L25 63L10 37L18 38Z');
 const snowcap=new Path2D('M0 0L-17 38L-5 34L2 22L14 34ZM-9 38L-24 64L-6 57L0 45L15 57L3 35L-4 36ZM-14 63L-32 95L-19 90L-3 68L8 73L2 58Z');
 // Evaluate the same quadratic edge for the tree roots and the snow in front of them.
 const slope=[[0,450],[121,460,230,537],[400,640,609,554],[845,471,985,512],[1114,532,1200,461]];
 const bank=new Path2D('M'+slope[0]+'Q'+slope.slice(1).join(' ')+'V720H0Z');
 function slopeY(x){
  let [x0,y0]=slope[0];
  for(let i=1;i<slope.length;i++){
   const [cx,cy,x1,y1]=slope[i];
   if(x<=x1){
    const a=x0-2*cx+x1,b=cx-x0;
    const u=(x-x0)/(b+Math.sqrt(b*b+a*(x-x0)));
    return y0*(1-u)**2+2*cy*u*(1-u)+y1*u*u;
   }
   x0=x1;y0=y1;
  }
  return y0;
 }
 const aboveBank=new Path2D('M'+slope[0]+'Q'+slope.slice(1).join(' ')+'V0H0Z');
 function snowForest(c,w,h,t){
  const portrait=w<h,base=portrait?.26*h:0,sy=h/(portrait?1070:720),sx=w/1200;
  const scale=Math.min(h/740,w/(portrait?735:900)),opacity=c.globalAlpha;
  c.save();c.translate(0,base);c.scale(sx,sy);c.clip(aboveBank);c.scale(1/sx,1/sy);
  for(let j=0;j<2;j++){
   const count=portrait?(j?16:23):(j?28:42);
   for(let i=0;i<count;i++){
    const x=i/(count-1),z=Math.abs(x-.5)*2;
    if(z<=.26)continue;
    const noise=fract(139.13*sin(13.17*i+4*j)),y=slopeY(x*1200)*sy;
    const size=(.49+noise*.58)*scale*(.22+.98*z)*(j?1.49:.94);
    const limit=!portrait&&x>.85&&x<.97?.542:.462;
    const k=Math.min(size,(base+y-limit*h)/82);
    if(k<=0)continue;
    // A broad gust moves across both hills. Pivot below the snow so the roots stay put.
    const wind=t*1.58-x*6.5+.38*noise+.22*j;
    const lean=(j?.031:.015)*(sin(wind)+.31*sin(1.97*wind+.5));
    c.save();c.globalAlpha=opacity*ease(z,.26,.76);
    c.translate(w*x,y);c.rotate(lean);c.scale(k,k);c.translate(0,-82);
    fill(c,tree,j?'#658aca':'#a0bcea');fill(c,snowcap,j?'#e4f5ff':'#f1fbff');
    c.restore();
   }
  }
  c.restore();
 }
 function winterPlate(c,w,h,portrait){
  c.fillStyle=grad(c,0,h,[[0,'#f1f5ff'],[.2,'#a9bdf9'],[.41,'#b4e3ff'],[.6,'#ffebf7'],[.8,'#e0f2ff'],[1,'#f8fcff']]);
  c.fillRect(0,0,w,h);
  c.save();
  c.translate(0,portrait?.25*h:0);c.scale(w/1200,portrait?h/1160:h/720);
  for(const [xx,yy,z] of [[-38,289,1.18],[1040,306,1.14],[812,384,.93],[270,350,1.08]]){
   c.save();c.translate(xx,yy);c.scale(z,z);
   fill(c,alpine,'#e5efff');fill(c,face,'#91a9e0');fill(c,iceCap,'#fffaff');c.restore();
  }
  fill(c,new Path2D('M0 399C134 366 244 516 445 455S709 516 923 440S1082 368 1200 379V720H0Z'),'#b6d1f7');
  fill(c,new Path2D('M0 421Q137 417 320 510Q600 591 945 478Q1100 402 1200 428V720H0Z'),'#dbedff');
  c.restore();
  c.save();c.translate(0,portrait?.26*h:0);c.scale(w/1200,portrait?h/1070:h/720);
  fill(c,bank,'#f9fdff');
  fill(c,new Path2D('M0 490Q132 489 331 597Q470 671 764 564Q1079 460 1200 583V720H0Z'),'#c5e5ff');
  fill(c,new Path2D('M0 600C365 650 454 547 633 586S991 677 1200 534V900H0Z'),'#effaff');
  c.restore();
  const glow=c.createRadialGradient(w*.27,h*.425,0,w*.27,h*.425,Math.min(w*.49,h*.53));
  glow.addColorStop(0,'#fafaff');glow.addColorStop(.63,'#f3f9ff8b');glow.addColorStop(1,'#f4fbff00');
  c.fillStyle=glow;c.fillRect(0,0,w,h);
  c.fillStyle=grad(c,h*.8,h*.98,[[0,'#ffffff00'],[1,'#f7fbff']]);c.fillRect(0,h*.8,w,h*.2);
 }
 const plates=[];
 function scenery(c,w,h,season){
  // Match the PC backing store but preserve the caller’s transform.
  const pw=c.canvas.width,ph=c.canvas.height;
  const layer=plates[season]??=document.createElement('canvas');
  if(layer.width!==pw||layer.height!==ph||!layer.ready){
   layer.width=pw;layer.height=ph;
   const g=layer.getContext('2d',{alpha:false});
   g.scale(pw/w,ph/h);
   [springPlate,winterPlate][season](g,w,h,w<h);
   layer.ready=true;
  }
  c.drawImage(layer,0,0,w,h);
 }

 function springWind(c,w,h,t,alpha){
  const k=Math.min(w/950,h/690);
  c.save();c.globalAlpha*=alpha;
  for(const [x,y,r] of [[.31,.35,.6],[.74,.255,.79],[.88,.465,.46],[.07,.59,.92]]){
   c.save();c.translate(w*x+14*k*sin(t*.57+9*y),h*y);c.scale(k*r,k*r*.7);
   fill(c,cloud,'#fffdf6cb');c.restore();
  }
  // Trailing lines travel in pairs, with a quiet gap around the emblem.
  for(let i=0;i<(w<h?0:4);i++){
   const dir=i<2?1:-1;
   c.save();c.translate(dir>0?0:w,0);c.scale(dir,1);
   const y=h*((dir>0?.41:.57)+.011*(i%2)+.028*sin(t+dir));
   const g=c.createLinearGradient(0,0,.46*w,0);
   g.addColorStop(0,'#fff2');g.addColorStop(.48,'#fffc');g.addColorStop(1,'#fff0');
   c.beginPath();c.moveTo(-5,y);
   const dip=Math.min(w/1.52,h);
   c.bezierCurveTo(.19*w,y+.16*dip,.24*w,y-.13*dip,.47*w,y-.07*dip);
   c.strokeStyle=g;c.lineWidth=i%2?1.7:5;c.stroke();c.restore();
  }
  c.restore();
 }
 function lights(c,w,h,t,alpha){
  c.save();c.globalAlpha*=alpha;
  // The two lower edges share a wind phase. The long folds trail behind.
  for(let j=0;j<2;j++){
   const g=grad(c,.04*h,.41*h,[[0,'#e2beff00'],[.38,j?'#ae9dff77':'#9aeaff99'],[.82,j?'#efe4ffae':'#69fee1ca'],[1,'#cbfff8fa']]);
   const phase=.58*t+j*.85;
   c.beginPath();c.moveTo(-2,0);
   for(let i=-1;i<=81;i++){
    const u=i/80;
    const y=.278+j*.078+.076*sin(7.2*u+phase)+.035*sin(12*u-phase*.73);
    c.lineTo(u*w,h*y);
   }
   c.lineTo(w+2,0);c.closePath();c.fillStyle=g;c.fill();
   if(w<h)continue;
   c.save();c.clip();
   c.strokeStyle=grad(c,.08*h,.41*h,[[0,'#ffffff00'],[.43,'#f5f3ff33'],[1,'#fdffffcc']]);
   const strength=c.globalAlpha;
   for(let i=0;i<68;i++){
    const x=w*(i/67+.012*sin(i*17+t*.2));
    c.lineWidth=Math.max(1,w/180)*(1+.7*sin(i*1.9));
    c.beginPath();c.moveTo(x,.07*h);c.lineTo(x+(x-w*.48)*.14,.5*h);
    c.globalAlpha=strength*.48*(.5+.5*cos(i*1.33+t));c.stroke();
   }
   c.restore();
  }
  c.restore();
 }
 function weather(c,w,h,t,iceMix,lookX,lookY){
  const port=w<h,k=Math.min(1.48,Math.max(.63,Math.min(w/980,h/680)));
  const count=port?38:70,alpha=c.globalAlpha;
  const windTime=iceMix?0:t,fallTime=iceMix?t:0;
  c.save();
  if(iceMix>0){
   for(let i=0;i<count;i++){
    const v=fract(.337*i+.052*fallTime),x=fract(.618*i+.15);
    c.globalAlpha=alpha*iceMix*.83*ease(v,.07,.18)*(1-ease(v,.8,.93));
    disk(c,w*x+sin(t+i)*8,h*v,(1.9+i%4)*k,'#ffffffcc');
   }
  }
  for(let i=0;i<count;i++){
   const seed=fract(i*.618),near=i%6===0,depth=near?1.45:.51+seed*.55;
   const phase=t*(.84+seed*.44)+i*2.3;
   const wind=windTime*(.84+seed*.44)+i*2.3;
   const u=fract(seed+windTime*.048*depth);
   const breeze=.15*sin(5*u+wind*.69)+.05*cos(8*u+wind);
   const px=(u*1.16-.08)*w;
   const py=h*((i%2?.33:.60)+breeze+(seed-.5)*.28);
   const v=fract((py/h+.055)/1.1+fallTime*.088*depth);
   const xx=px+w*(.052*sin(phase)+.08*sin(i*1.68));
   const yy=h*(v*1.1-.055);
   const x=px+(xx-px)*iceMix+lookX*depth*8;
   const y=yy+lookY*depth*4;
   const quiet=ease(Math.abs(x/w-.27),port?.12:.10,port?.38:.23);
   const fade=ease(u,0,.085)*(1-ease(u,.915,1)),fall=ease(v,0,.16)*(1-ease(v,.8,1));
   const visible=fade*fall*ease(y/h,.07,.17)*(1-ease(y/h,.83,.94));
   const side=port?.42+.58*quiet:.17+.83*quiet;
   if(iceMix<1){
    c.save();c.globalAlpha=alpha*side*visible*(1-iceMix)*.9;
    c.translate(x,y);c.rotate(phase+sin(phase*.73));
    const size=k*depth*(near?.7:.58);
    c.scale(size*(.75+.33*sin(phase*1.74)),size);
    fill(c,petal,['#ff587e','#fffdf8','#ff83a3','#ffa0b1','#ff6587'][i%5]);
    c.restore();
   }
   if(iceMix>0){
    c.globalAlpha=alpha*iceMix*side*visible;
    if(near)flake(c,x,y,(11+seed*13)*k,phase*.35,i%4?'#faffff':'#75a8ef');
    else disk(c,x,y,k*depth*(i%3?3:6),'#ffffffea');
   }
  }
  c.restore();
 }
 let winterFrame;
 function landscape(c,w,h,q,x,y,t){
  const mix=ease(q,snowAt-.32,snowAt+1.82);
  const fade=ease(q,nightAt-1.18,nightAt+.43);
  if(fade>=1)return;
  c.save();
  if(mix<1){
   scenery(c,w,h,0);
   swayBranches(c,w,h,t);
  }
  if(mix>0){
   const opacity=mix*(1-fade);
   let target=c;
   if(opacity<1){
    winterFrame??=document.createElement('canvas');
    if(winterFrame.width!==c.canvas.width)winterFrame.width=c.canvas.width;
    if(winterFrame.height!==c.canvas.height)winterFrame.height=c.canvas.height;
    target=winterFrame.getContext('2d',{alpha:false});
    target.setTransform(c.getTransform());
    target.lineCap=target.lineJoin='round';
   }
   scenery(target,w,h,1);snowForest(target,w,h,t);lights(target,w,h,t,1);
   if(target!==c){
    c.save();c.resetTransform();c.globalAlpha=opacity;
    c.drawImage(winterFrame,0,0);c.restore();
   }
  }
  if(mix<1)springWind(c,w,h,t,1-mix);
  c.globalAlpha=1-fade;
  weather(c,w,h,t,mix,x,y);
  c.restore();
 }

function drawWorld(c,w,h,state,bx,by){
 const {q,x,y,spring,citrus,sea}=state;
 const solar=beat(q,-.39,2.07),wave=beat(q,5.46,2.18),release=beat(q,12.11,2.4);
 const reach=Math.hypot(Math.max(bx,w-bx),Math.max(by,h-by))*1.06;

 c.lineCap=c.lineJoin='round';


 if(release>0 && q<nightAt+.43)landscape(c,w,h,q,x,y,spring+.17);
 if(solar>0 && wave<1){
  c.save();
  if(solar<1){
   const r=reach*solar;
   globe(c,bx,by,r,null,'#ffbf4d66',Math.min(52,r*.22));
   globe(c,bx,by,r*1.047,null,'#ffd783c9',3);
   globe(c,bx,by,r,null,'#fff',8);
   c.clip();
  }
  orangeSummer(c,w,h,citrus+.45,bx,by);c.restore();
  if(solar<1)champagne(c,w,h,solar,reach,bx,by);
 }
 if(wave>0 && release<1){
  const s=q-5.85;
  c.save();
  if(wave<1){
   // Stroke only the open crest. Close the mask below the viewport afterwards.
   const edge=Math.min(37,h*.039,w*.058);
   tideEdge(c,w,h,wave,s);
   c.strokeStyle='#43d9db99';c.lineWidth=edge;c.stroke();
   c.strokeStyle='#fff';c.lineWidth=edge*.54;c.stroke();
   c.lineTo(w+w/90,h+64);c.lineTo(-w/90,h+64);c.closePath();
   c.clip();
  }
  if(release>0){
   // Push the shore away from the center, like the ripple left by a diving whale.
   c.beginPath();c.rect(-1,-1,w+2,h+2);
   c.moveTo(bx+reach*release,by);c.arc(bx,by,reach*release,0,tau);
   c.clip('evenodd');
  }
  paintTide(c,w,h,Math.max(0,sea));foam(c,w,h,Math.max(0,sea));
  c.restore();
  if(release>0){
   globe(c,bx,by,reach*release,null,'#fff9',Math.min(57,reach*release*.14));
   globe(c,bx,by,reach*release,null,'#fff',3);
  }
 }
 
}


// The PC artwork sits to the right of the title.
function background(c,state,w,h,bx,by){
 if(w<=0||h<=0)return;
 if(state.dusk===1){
  MoonArt.background(c,w,h,state,state.lunar-taps.moon);return
 }
 c.save();drawWorld(c,w,h,state,bx,by);
 // Only soften painted pixels, not the uncovered side of a wipe.
 c.globalCompositeOperation='source-atop';
 c.save();c.scale(w,h);
 const glow=c.createRadialGradient(.275,.4,.03,.275,.4,.32);
 glow.addColorStop(0,'#fffefae0');glow.addColorStop(.34,'#fffefbba');
 glow.addColorStop(.74,'#fffdfb46');glow.addColorStop(1,'#fffdfb00');
 c.fillStyle=glow;c.fillRect(0,0,1,1);c.restore();
 const g=grad(c,0,h,[[0,'#fffffff0'],[.10,'#ffffff88'],[.185,'#ffffff00'],[.81,'#ffffff00'],[.96,'#ffffffad'],[1,'#ffffffde']]);
 c.fillStyle=g;c.fillRect(0,0,w,h);c.restore();
 if(state.dusk>0)MoonArt.background(c,w,h,state,state.lunar-taps.moon);
}
// Keep the artwork live inside each stop. Only the orange repeats its
// cutaway. Background motion, zest and bubbles always run forward.
function fruitPhase(t){
 if(t<5.55)return t;
 const u=(t-5.55)%8.4;
 if(u<2.16)return 3.46-u;
 return 1.30+Math.max(0,u-4.9);
}
function disc(c,state){
 const {q,entry,drop,exit,citrus,phase,sea}=state;
 c.save();c.lineJoin=c.lineCap='round';
 if(entry>0&&drop<1){
  c.save();c.globalAlpha=1-smooth(drop,.956,1);
  littleOrange(c,citrus,entry,phase);c.restore();
 }
 diveAt=q>=12.07?sea-(q-12.07):Infinity;
 breakWave(c,q,drop,sea);
 if(q>=12.11&&q<nightAt)medallion(c,state);
 if(q>=0&&q<6.95){
  // The opening spray only runs while the segments are unfolding.
  const cutting=citrus<5.55||(citrus-5.55)%8.4>=4.9;
  soda(c,citrus,cutting?phase:0,q);
  const u=clamp((citrus-taps.citrus)/.61);
  if(u>0&&u<1)for(let i=0;i<18;i++){
   const dir=i%2?-1:1,a=dir*(.24+1.54*(i/18)),d=172+(98+62*cos(i*2.4))*(1-(1-u)**2);
   droplet(c,sin(a)*d,-cos(a)*d+142*u*u,(7+7*sin(i)**2)*sin(pi*u)**.5,a+dir*1.3*u,i%3?'#ff8e1e':'#ffcd56',white);
  }
 }
 c.restore();
}
return {background,disc,tap,reset,fruitPhase,tint,snowAt,moonAt,nightAt};
})();
