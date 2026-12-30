// Sample the current jacket only. Reloading the catalog creates fresh song objects.
const JacketTint=(()=>{
 const swatches=new WeakMap(),sky=document.getElementById('sky'),size=40;
 const tile=document.createElement('canvas');tile.width=tile.height=size;
 const ctx=tile.getContext('2d',{willReadFrequently:true});
 const pink='#ff91ad',mono='#23232b';
 function sample(img){
  ctx.clearRect(0,0,size,size);
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,size,size);
  const pixels=ctx.getImageData(0,0,size,size).data;
  // Sum chromatic area around the hue circle, so white borders and shadows don't dominate.
  const bins=new Float32Array(24);let amount=0,lum=0,area=0,black=0;
  for(let i=0;i<pixels.length;i+=4){
   const r=pixels[i],g=pixels[i+1],b=pixels[i+2],a=pixels[i+3]/255;
   const hi=Math.max(r,g,b),lo=Math.min(r,g,b),span=hi-lo;
   area+=a;lum+=a*(.21*r+.72*g+.07*b);
   if(hi<58&&span<24)black+=a;
   if(span<20||hi<50||!a)continue;
   const hue=hi===r?(g-b)/span:hi===g?2+(b-r)/span:4+(r-g)/span;
   const h=(hue*4+24)%24,j=Math.floor(h),w=a*(span-14);
   bins[j]+=w*(1-h+j);bins[(j+1)%24]+=w*(h-j);amount+=w;
  }
  if(!area)return pink;
  // A small, saturated logo shouldn't override a predominantly black cover.
  if(black>area*.54)return mono;
  if(amount<area*.36)return lum/area<160?mono:pink;
  let peak=0,best=-1;
  for(let j=0;j<24;j++){
   const energy=bins[j]+.65*(bins[(j+23)%24]+bins[(j+1)%24]);
   if(energy>best){peak=j;best=energy}
  }
  const left=bins[(peak+23)%24],right=bins[(peak+1)%24];
  const hue=15*(peak+(right-left)/(left+bins[peak]+right));
  const light=Math.round(60+Math.min(1,lum/(area*220))*15);
  return 'hsl('+Math.round(hue)+' 70% '+light+'%)'
 }
 function paint(color){sky.style.color=color}
 // Request the tiny swatch from the browser's asynchronous blob decoder.
 // Transferring a full <img> to a canvas here can synchronously re-decode
 // several million pixels. The jacket itself always uses the original file.
 let pending=null,selection=0
 function prime(s){
  if(!s?.cover||s.placeholder||swatches.has(s)||typeof createImageBitmap!=='function'||window.NovaMobile)return
  if(pending?.song===s)return pending.ready
  pending?.controller.abort()
  const controller=new AbortController(),job=pending={song:s,controller}
  const {signal}=controller
  job.ready=fetch(s.cover,{signal}).then(response=>{
   if(!response.ok)throw Error('jacket')
   return response.blob()
  }).then(blob=>{
   if(signal.aborted)return
   return createImageBitmap(blob,{resizeWidth:size,resizeHeight:size,resizeQuality:'high'})
  }).then(bitmap=>{
   if(!bitmap)return
   try{
    if(signal.aborted)return
    const color=sample(bitmap)
    swatches.set(s,color)
    return color
   }finally{bitmap.close()}
  }).catch(()=>undefined).finally(()=>{if(pending===job)pending=null})
  return job.ready
 }
 function select(img,s){
  img.onload=null
  const token=++selection
  if(!s?.cover||s.placeholder){paint(pink);return}
  if(swatches.has(s)){paint(swatches.get(s));return}
  const expected=img.src,ready=prime(s)
  const apply=async()=>{
   if(!img.complete||!img.naturalWidth)return
   img.onload=null
   const color=ready&&await ready
   if(token!==selection||img.src!==expected)return
   if(img.currentSrc!==expected){paint(pink);return}
   try{const c=color||sample(img);swatches.set(s,c);paint(c)}catch{paint(pink)}
  }
  img.onload=apply
  if(img.complete)apply()
 }
 return {select,prime,clear(img){selection++;img.onload=null;paint(pink)}}
})();
