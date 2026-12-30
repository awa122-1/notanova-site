'use strict';
const Expression=(()=>{
 const starfield=document.getElementById('universe'),logo=document.querySelector('#logo svg');
 const letters=[];
 for(const group of logo.querySelectorAll(':scope > g')){
  const [n,o,t,b,stem]=[...group.children],a=document.createElementNS(logo.namespaceURI,'g');
  group.append(a);a.append(b,stem);letters.push(n,o,t,a)
 }
 const spark=logo.lastElementChild, nodes=[...letters,spark];
 // Share the home lettering before adding the separate loading and face effects.
 const headerMark=logo.cloneNode(true);
 headerMark.setAttribute('role','img');headerMark.setAttribute('aria-label','NotaNova');
 document.querySelector('#brand .brandName').replaceChildren(headerMark);
 const wordmark=logo.cloneNode(true);
 [...wordmark.querySelectorAll(':scope > g > *')].forEach((glyph,i)=>{
  if(i===1){
   const disc=document.createElementNS(logo.namespaceURI,'g');
   glyph.before(disc);disc.append(glyph);
   disc.insertAdjacentHTML('beforeend','<circle cx="113" cy="67" r="9" stroke="none" fill="#ff708d"/><circle class="loadingOrbit" cx="113" cy="67" r="14" stroke="#ff708d" stroke-width="3.6" stroke-dasharray="33 11"/>');
   glyph=disc
  }
  glyph.classList.add('loadingLetter');
  glyph.style.setProperty('--lag',i*56+'ms');
  glyph.style.setProperty('--tilt',i%2?'4deg':'-4deg')
 });
 wordmark.lastElementChild.classList.add('loadingGlint');
 document.getElementById('loadingWord').append(wordmark);
 const rings=[letters[1],letters[5]].map((el,i)=>{
  const ring=el.cloneNode(false);ring.setAttribute('r','10');ring.setAttribute('stroke-width','4');ring.setAttribute('stroke',i?'#272734':'#ff7590');
  el.after(ring);ring.style.opacity=0;return ring
 });
 const jumpMs=600,staggerMs=45,waveMs=jumpMs+staggerMs*(letters.length-1);
 const lettering={letters,rings,spark,live:1};
 const hearts=[],pi=Math.PI,clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 let px=-2000,py=-2000,stamp=0,pet=0,lean=0,up=0,pat=0,inside=false,next=0,trigger=-2000,heat=0;
 let ox=0,oy=0,faceX=400,faceY=361;
 function clear(){px=-2000;py=-2000;inside=false}
 starfield.addEventListener('pointermove',e=>{
  const box=starfield.getBoundingClientRect(),nx=800*(e.clientX-box.left)/box.width,ny=730*(e.clientY-box.top)/box.height;
  if(inside)pat=Math.min(1,pat+Math.min(40,Math.hypot(nx-px,ny-py))/123);
  px=nx;py=ny
 });
 starfield.addEventListener('pointerleave',clear);window.addEventListener('blur',clear);
 function word(t,reduced,active){
  if(!lettering.live)return;
  if(reduced){
   for(const el of nodes)el.removeAttribute('transform');
   for(const r of rings)r.style.opacity=0;
   spark.style.fill='';return
  }
  const tempo=Radio.beat??t/510,beat=((tempo%6)+6)%6,age=t-trigger;
  for(let i=0;i<8;i++){
   const dt=(beat-i*.15+6)%6,phase=(age-staggerMs*i)/jumpMs;
   const note=dt<1.22?lettering.live*Math.sin(pi*dt/1.22)**2:0,hit=phase>0&&phase<1?Math.sin(pi*phase)**2:0;
   const x=[39,113,166,225,315,390,451,514][i],s=1+.043*note+.103*hit;
   const y=-6*note-15*hit+1.5*lettering.live*Math.sin(t*.0027+i*.58);
   letters[i].setAttribute('transform','translate('+x+' '+(92+y)+') rotate('+((i%2?1:-1)*(note*2+hit*6))+') scale('+(1/s)+' '+s+') translate('+(-x)+' -92)');
   if(i===1||i===5){
    const ring=rings[i===1?0:1];ring.setAttribute('transform',letters[i].getAttribute('transform'));
    ring.setAttribute('r',5+8*note+3*hit);ring.style.opacity=Math.min(.94,.7*note+.55*active+.45*hit)
   }
  }
  const swing=Math.sin(t*.0037)*lettering.live,k=1+.14*swing+.31*active+.19*lettering.live*Math.cos(beat*pi);
  const gull=window.NovaTheme?.id==='surf';
  const angle=gull?swing*7-8:swing*12+active*96;
  const height=21-2*lettering.live+swing*3-active*(gull?13:8);
  const stretch=gull?(1+.17*swing+.13*active):1;
  spark.setAttribute('transform','translate(417 '+height+') rotate('+angle+') scale('+k+' '+k*stretch+') translate(-417 -21)');
  spark.style.fill=active>.5?(gull?'var(--theme-pink)':window.NovaTheme?.colors.gold??'#ffbd48'):''
 }
 function update(t,y,active,reduced,wordHidden=false){
  const dt=clamp(t-stamp,1,62);stamp=t;
  const approach=(v,to,s)=>v+(to-v)*(1-Math.exp(-dt/s));
  const dx=px-faceX,dy=py-faceY,over=Math.hypot(dx,dy)<(inside?170:150)&&active<.35;
  if(over&&!inside){pat=.38;next=t+100}
  inside=over;
  pet=approach(pet,over?1:0,over?99:223);pat*=Math.exp(-dt/355);
  if(pet<.001)pet=0;
  lean=approach(lean,over?clamp(dx/125,-1,1):0,155);up=approach(up,over?clamp(dy/125,-1,1):0,146);
  heat=pet*(.63+.37*pat);ox=reduced?0:-37*active+11*lean;oy=reduced?0:9*up-5*heat+4*heat*Math.sin(t*.007);
  faceX=400+ox;faceY=361+y+oy;
  if(!reduced&&over&&t>=next&&hearts.length<6){
   hearts.push({t,x:faceX+105+Math.random()*54,y:faceY-112,dir:Math.random()>.5?1:-1,r:9+Math.random()*7});
   next=t+(pat>.32?265:1290)
  }

  if(!wordHidden)word(t,reduced,active)
 }
 function caress(c){
  if(pet<.43)return;
  c.save();c.translate(lean*10,up*7);const open=(pet-.43)/.57;
  c.lineCap='round';c.lineJoin='round';
  for(const d of [-1,1]){
   const x=47*d;
   c.strokeStyle='#fffdfc';c.lineWidth=10;
   c.beginPath();c.moveTo(x-16,-4);c.quadraticCurveTo(x,-4-(21+4*heat)*open,x+16,-4);c.stroke();
   const colors=window.NovaTheme?.id!=='sky'&&window.NovaTheme?.colors;
   c.fillStyle=colors?.gold??'#ff90ae';c.beginPath();c.ellipse(77*d,19,12+open*9,5+open*7,0,0,2*pi);c.fill();
   c.strokeStyle=colors?.soft??'#ffd1d6';c.lineWidth=2.6;
   for(let i=-1;i<=1;i++){const a=d*77+i*8;c.beginPath();c.moveTo(a-2,22);c.lineTo(a+2,15);c.stroke()}
  }
  c.lineWidth=6.6;c.strokeStyle='#fff';
  c.beginPath();c.moveTo(-18,12);c.quadraticCurveTo(-12,28,0,14);c.quadraticCurveTo(12,28,18,12);c.stroke();
  c.restore()
 }
 function drawHearts(c,t,reduce){
  if(reduce){hearts.length=0;return}
  for(let i=hearts.length-1;i>=0;i--){
   const h=hearts[i],u=(t-h.t)/1190;
   if(u>=1){hearts.splice(i,1);continue}
   const r=h.r*Math.min(1,u*6)*(1+.14*Math.sin(u*8));
   c.save();c.globalAlpha*=Math.min(1,(1-u)*3);
   const theme=window.NovaTheme;
   if(theme&&theme.id!=='sky'){
    if(theme.id==='surf'){
     c.translate(h.x+h.dir*(12+u*92),h.y-82*u+6*Math.sin(8*u));
     c.scale(h.dir,1);
     theme.glyph(c,0,0,r*1.35,-.32+.19*Math.cos(8*u),h.dir<0?theme.colors.pink:theme.colors.gold);
    }else theme.glyph(c,h.x+h.dir*16*Math.sin(u*4)+u*28,h.y-101*u,r*1.22,h.dir*(.23+u*1.45),h.dir<0?theme.colors.pink:theme.colors.gold);
    c.restore();continue
   }
   c.translate(h.x+h.dir*16*Math.sin(u*4)+u*28,h.y-101*u);c.rotate(.26*h.dir+.16*Math.sin(5*u));c.scale(r,r);
   c.beginPath();c.moveTo(0,1);c.bezierCurveTo(-.25,.65,-1.43,-.07,-.87,-.77);c.bezierCurveTo(-.56,-1.11,-.15,-.89,0,-.55);c.bezierCurveTo(.15,-.89,.56,-1.11,.87,-.77);c.bezierCurveTo(1.43,-.07,.25,.65,0,1);
   c.lineWidth=.27;c.strokeStyle='#fff';c.stroke();c.fillStyle='#ff799b';c.fill();c.restore()
  }
 }
 return {lettering,update,caress,drawHearts,get x(){return ox},get y(){return oy},get tilt(){return .09*lean+.06*pet*Math.sin(stamp*.006)},get pet(){return pet},
  burst(){
   // Let the final letter land. Ignore repeats instead of restarting or queuing.
   const now=performance.now();
   if(lettering.live===1&&now-trigger>=waveMs)trigger=now
  },
  reset(){clear();trigger=-Infinity;pet=lean=up=pat=heat=ox=oy=0;hearts.length=0}}
})();
