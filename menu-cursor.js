'use strict';
// The pointer tip stays at (2,2) for every expression. Let the OS move the
// cursor at mouse speed, independently of the artwork and the spark trail.
(() => {
 const size=36,white='#fff',sprites=new Map();
 function draw(pose,theme){
  const colours=theme?.colors;
  const ink=theme?.id==='moon'?'#233451':colours?.ink??'#25252e',pink=colours?.pink??'#ff6f91',gold=colours?.gold??'#ffcd56';
  const large=document.createElement('canvas'),sprite=document.createElement('canvas');
  large.width=large.height=size*4;sprite.width=sprite.height=size;
  const p=large.getContext('2d'),q=sprite.getContext('2d');
  const wink=pose==='wink',pressed=pose==='press',blink=pose==='blink';
  p.scale(4,4);p.lineCap=p.lineJoin='round';
  function stroke(c,w){p.strokeStyle=c;p.lineWidth=w;p.stroke()}
  function fill(c){p.fillStyle=c;p.fill()}
  function line(x,y,u,v,c,w){p.beginPath();p.moveTo(x,y);p.lineTo(u,v);stroke(c,w)}
  function orbit(start,end){
   p.beginPath();p.ellipse(19,22.6,15.7,5.65,wink?-.39:-.31,start,end);
   stroke(white,4.25);stroke(pink,1.95)
  }
  function star(x,y,r){
   const k=r*.2;
   p.beginPath();p.moveTo(x,y-r);
   p.quadraticCurveTo(x+k,y-k,x+r,y);p.quadraticCurveTo(x+k,y+k,x,y+r);
   p.quadraticCurveTo(x-k,y+k,x-r,y);p.quadraticCurveTo(x-k,y-k,x,y-r);
   stroke(white,2.4);fill(wink?gold:pink)
  }
  if(!theme)orbit(Math.PI,2*Math.PI);
  // Join the arrow and the planet into a single outlined silhouette.
  p.beginPath();p.moveTo(2,2);p.lineTo(21.8,8.7);
  p.bezierCurveTo(27.2,10.4,30,14.4,30,19.2);
  p.arc(19,19.2,11,0,Math.PI);
  p.quadraticCurveTo(8,17.7,7.6,16.6);p.closePath();
  stroke(white,3.4);fill(pressed?(theme?.id==='moon'?'#3a6390':colours?.strong??'#e44c74'):ink);
  p.save();p.translate(18.6,17.8);p.rotate(wink ? .09 : -.15);
  for(const d of [-1,1]){
   const x=d*3.6;
   if(pressed||blink)line(x-1.1,-1,x+1.1,-1,white,1.55);
   else if(wink&&d===1){
    p.beginPath();p.moveTo(x+1.1,-2.5);p.lineTo(x-1.2,-1.1);p.lineTo(x+1.1,0);stroke(white,1.65)
   }else line(x,-2.45,x,-.35,white,1.95);
   line(d*5.1,1.65,d*6.85,1.65,theme?(pressed?colours.soft:gold):(pressed?'#ffcfbf':'#ff96ac'),1.35)
  }
  p.beginPath();p.arc(0,1,1.85,.2,Math.PI-.2);stroke(white,1.45);p.restore();
  if(theme){
   const r=pressed?4.8:wink?6.7:6;
   p.beginPath();p.arc(27.7,9.5,r+1,0,2*Math.PI);fill(white);
   theme.glyph(p,27.7,9.5,r,wink?.38:-.16,pink);
  }else{
   orbit(0,Math.PI);star(28.6,10.2,pressed?3.8:wink?6:5.1);
  }
  q.imageSmoothingQuality='high';q.drawImage(large,0,0,size,size);
  return 'url("'+sprite.toDataURL()+'") 2 2'
 }
 try{
  // The pause sheet shares the same-origin menu's choice. Standalone play
  // still works when the host does not expose a parent theme.
  let owner=window;
  try{if(parent!==window&&parent.NovaTheme)owner=parent}catch{}
  function updatePointer(){
   const theme=owner.NovaTheme,id=theme?.id||'sky';
   for(const pose of ['idle','blink','wink','press']){
    const key=id+':'+pose;
    if(!sprites.has(key))sprites.set(key,draw(pose,id==='sky'?null:theme));
    document.documentElement.style.setProperty('--nova-'+pose,sprites.get(key))
   }
  }
  updatePointer();
  window.addEventListener('nova-theme',updatePointer);
  const panel=document.getElementById('overlay')||document.getElementById('root');
  const motion=matchMedia('(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)');
  setInterval(()=>{
   if(document.hidden||!motion.matches||!panel||panel.hidden||panel.inert||document.body.matches('.reduce,.reduced'))return;
   document.body.classList.add('novaBlink');
   setTimeout(()=>document.body.classList.remove('novaBlink'),110)
  },4200)
 }catch(error){console.warn('菜单光标载入失败',error)}
})();

// Each pass finishes its own rebound, even if the cursor has already moved on.
// Individual transforms leave the entrance animations and SVG slant intact.
(()=>{
 const result=document.getElementById('results');
 if(!result)return;
 const canHover=matchMedia('(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)');
 const running=new WeakMap();
 function play(el,keys,duration,delay=0){
  if(!el||running.get(el)?.playState==='running')return;
  running.set(el,el.animate(keys,{duration,delay,easing:'linear'}))
 }
 function bounce(el,h,delay=0){
  play(el,[
   {translate:'0 0',scale:'1',rotate:'0deg'},
   {translate:'0 2px',scale:'1.08 .88',rotate:'-3deg',offset:.13,easing:'cubic-bezier(.18,.78,.34,1)'},
   {translate:'0 -'+h+'px',scale:'.98 1.1',rotate:'4deg',offset:.38,easing:'ease-in'},
   {translate:'0 1px',scale:'1.07 .91',rotate:'-2deg',offset:.62,easing:'ease-out'},
   {translate:'0 -'+(h*.3)+'px',scale:'1.02',rotate:'1deg',offset:.79,easing:'ease-in-out'},
   {translate:'0 0',scale:'1',rotate:'0deg'}
  ],570,delay)
 }
 result.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse'||!canHover.matches||document.body.classList.contains('reduce'))return;
  const zone=e.target.closest('#finalRank,#score,.report>*,#stats>div');
  if(!zone||zone.contains(e.relatedTarget))return;
  if(zone.id==='finalRank'){
   const lift=result.dataset.tier==='ap'?22:result.dataset.tier==='fc'?18:14;
   zone.querySelectorAll(':scope>i').forEach((l,i)=>bounce(l,lift,72*i))
  }else if(zone.id==='score'){
   play(zone,[{backgroundPosition:'-43% 0,0 0',translate:'0 0'},
    {backgroundPosition:'50% 0,0 0',translate:'0 -5px',offset:.5},
    {backgroundPosition:'143% 0,0 0',translate:'0 0'}],570)
  }else if(zone.parentElement.id==='stats'){
   bounce(zone.querySelector('b'),9)
  }else{
   play(zone.querySelector('svg'),[
    {transform:'none'},{transform:'translateY(2px) scale(1.12,.84)',offset:.14,easing:'ease-out'},
    {transform:'translateY(-12px) rotate(18deg) scale(.98,1.1)',offset:.38,easing:'ease-in'},
    {transform:'translateY(1px) rotate(-7deg) scale(1.09,.89)',offset:.62,easing:'ease-out'},
    {transform:'translateY(-4px) rotate(4deg)',offset:.78},{transform:'none'}
   ],590)
  }
 })
})();
