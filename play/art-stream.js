'use strict';
// The keys of this Map are original PW asset names. Positions always use
// source dimensions. Only the backing bitmap depends on the device tier.
// Playback never awaits a decode. The initial window, retry and context
// restoration do wait, before starting the audio clock.
const ArtStream=(()=>{
 const desktop={
  low:{edge:1152,pixels:12e6,lead:950,workers:3},
  medium:{edge:1792,pixels:22e6,lead:1300,workers:3},
  high:{edge:3072,pixels:36e6,lead:1780,workers:4}
 };
 const valid=name=>typeof name==='string'&&name.length>0&&!/[\\/:]/.test(name);
 function needed(chart,dir){
  if(!dir||chart.order.length<48)return false;
  const files=new Set();
  for(const item of chart.order){
   if(valid(item.path))files.add(item.path);
   if(files.size>=48)return true
  }
  return false
 }
 function free(bitmap){
  if(bitmap instanceof HTMLCanvasElement)bitmap.width=bitmap.height=0;
  else bitmap?.close?.()
 }
 // WebKit can accept the options dictionary and ignore the requested size.
 // A failed scale is never allowed to allocate the original size in the atlas.
 async function decode(file,k){
  const {blob,width,height}=file;
  const w=Math.max(1,Math.round(width*k)),h=Math.max(1,Math.round(height*k));
  let img,url;
  try{
   if(window.createImageBitmap){
    try{img=await createImageBitmap(blob,{resizeWidth:w,resizeHeight:h,resizeQuality:'medium',
     premultiplyAlpha:gl?'none':'default'})}catch{}
    if(img?.width===w&&img?.height===h){const done=img;img=null;return done}
   }
   if(!img){img=new Image();url=URL.createObjectURL(blob);img.src=url;await img.decode()}
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   canvas.getContext('2d').drawImage(img,0,0,w,h);return canvas
  }finally{img?.close?.();if(url)URL.revokeObjectURL(url)}
 }
 async function inspect(dir,name,signal){
  const r=dir.startsWith('idb:')?await parent.NovaHost.art(dir,name,signal):await fetch(dir+encodeURIComponent(name)+'.png',{signal});
  if(!r.ok)throw Error(String(r.status));
  return inspectBlob(new Uint8Array(await r.arrayBuffer()))
 }
 async function inspectBlob(blob){
  if(!blob)throw Error('图片不存在');
  // Cross-frame views may have a different Uint8Array constructor.
  const inline=ArrayBuffer.isView(blob);
  const header=inline?new DataView(blob.buffer,blob.byteOffset,blob.byteLength):new DataView(await blob.slice(0,26).arrayBuffer());
  if(inline)blob=new Blob([blob],{type:'image/png'});
  if(header.getUint32(0)!==0x89504e47||header.getUint32(4)!==0x0d0a1a0a)throw Error('PNG');
  const width=header.getUint32(16),height=header.getUint32(20),type=header.getUint8(25);
  if(!width||!height||width*height>32e6)throw Error('图片尺寸过大');
  return {width,height,blob,gray:type===0||type===4}
 }
 // A single worker serves the existing bounded pool. Never let one failed
 // worker (e.g. an unsupported local URL scheme) stall chart playback.
 function backgroundDecode(signal,stats){
  if(!window.Worker||!window.createImageBitmap||signal.aborted)return null;
  let worker,id=0;
  try{worker=new Worker('./art-worker.js')}catch{return null}
  const waiting=new Map();
  function finish(){
   if(!worker)return;
   worker.terminate();worker=null;
   signal.removeEventListener('abort',finish);
   for(const job of waiting.values()){clearTimeout(job.timer);job.done(null)}
   waiting.clear()
  }
  worker.onerror=ev=>{ev.preventDefault();finish()};
  worker.onmessageerror=finish;
  worker.onmessage=({data:{id,bitmap}})=>{
   const job=waiting.get(id);
   if(!job){free(bitmap);return}
   clearTimeout(job.timer);waiting.delete(id);
   if(bitmap)stats.offThread++;
   job.done(bitmap);
   if(!bitmap)finish()
  };
  signal.addEventListener('abort',finish,{once:true});
  return (f,k)=>worker?new Promise(done=>{
   const key=++id,timer=setTimeout(finish,350);
   waiting.set(key,{timer,done});
   try{
    worker.postMessage({id:key,blob:f.blob,w:Math.max(1,Math.round(f.width*k)),h:Math.max(1,Math.round(f.height*k)),alpha:gl?'none':'default'})
   }catch{finish()}
  }):null
 }

 async function open(chart,dir,signal,phone,start=0){
  const base=phone?.profile||desktop[settings.quality]||desktop.medium;
  const tight=!!(phone&&parent.NovaMobile?.low);
  const local=dir.startsWith('idb:')&&parent.NovaHost?.artBlobs;
  const cfg={...base,pixels:base.pixels*(tight?.83:1),workers:tight?2:base.workers};
  const normalBudget=cfg.pixels;
  // When dozens of different drawings start together, the next half-second
  // may take more than half a second to decode. Schedule these shots early,
  // independently of the selected frame rate. Stored pages cost no network I/O.
  const burst=!!phone&&chart.order.length>450;
  const ahead=burst?(local?1170:1020):0;
  const images=new Map(),files=new Map(),broken=new Set();
  let requested=new Map(),slot=-1,closed=false,busy=null,revision=0,pixels=0;
  const stats={offThread:0,peak:0,decoded:0,evicted:0,errors:0,target:cfg.pixels};
  const workerDecode=chart.order.length>=400?backgroundDecode(signal,stats):null;
  async function unpack(file,k){
   const bitmap=workerDecode&&file.width*file.height>=55000?await workerDecode(file,k):null;
   if(bitmap)return bitmap;
   if(closed)throw Error('Cancelled');
   return decode(file,k)
  }
  // The compressed window is longer than the decoded one. The costly part
  // stays bounded even for thousands of distinct, single-exposure cels.
  const step=80,readAhead=Math.max(cfg.lead,ahead)+(phone?1060:1100);
  let lead=cfg.lead;
  function retire(name,img){
   const key=img.bitmap,tex=atlas.get(key);
   if(tex){
    if(gl&&!gl.isContextLost())gl.deleteTexture(tex);
    atlas.delete(key)
   }
   if(boundImage===key)boundImage=null;
   free(key);images.delete(name);pixels-=img.area;stats.evicted++
  }
  function trim(){
   for(const [name,img]of images){
    if(img.until>=slot)continue;
    if(slot-img.until>900||pixels>cfg.pixels||images.size>256)retire(name,img)
   }
  }
  function dispose(){
   if(closed)return;
   closed=true;signal.removeEventListener('abort',dispose);
   for(const [name,img]of images)retire(name,img);
   uploads=[];requested.clear();files.clear();broken.clear();
   if(dir.startsWith('idb:'))parent.NovaHost?.dropPages?.(dir)
  }
  signal.addEventListener('abort',dispose,{once:true});
  // Accumulate the actual future exposures. A repeated drawing counts once.
  function plan(now){
   const prev=slot;
   slot=Math.max(0,Math.floor(now/step)*step);
   const jump=prev>=0&&(slot<prev-step||slot>prev+readAhead);
   const next=new Map(),limit=slot+readAhead;
   function add(layers){
    if(!layers)return;
    for(const o of layers){
     const name=o.path;
     if(o.startTime>limit||o.endTime<slot||!valid(name)||broken.has(name))continue;
     let job=next.get(name);
     if(!job){job={name,start:o.startTime,end:o.endTime};next.set(name,job)}
     else{job.start=Math.min(job.start,o.startTime);job.end=Math.max(job.end,o.endTime)}
    }
   }
   if(chart.spans.size){
    for(let b=Math.floor(slot/500);b<=Math.floor(limit/500);b++)add(chart.spans.get(b))
   }else add(chart.order);
   if(burst){
    let count=0;
    for(const job of next.values())if(job.start<=slot+ahead)count++;
    const heavy=count>=34;
    lead=heavy?Math.max(cfg.lead,ahead):cfg.lead;
    cfg.workers=local&&heavy?4:tight?2:base.workers;
    // Allow at most 7.2 MB of extra RGBA for these longer windows.
    // Return it as soon as the shot ends.
    cfg.pixels=normalBudget+(heavy?Math.min(1800000,normalBudget*.53):0);
    stats.target=Math.max(cfg.pixels,stats.target)
   }
   if(jump){
    for(const [name,img]of images)if(!next.has(name))retire(name,img)
   }
   for(const [name,item]of next){
    const img=images.get(name);
    if(img)img.until=item.start<=slot+Math.max(lead,1000)?item.end:Math.min(img.until,slot-1)
   }
   for(const name of files.keys())if(!next.has(name))files.delete(name);
   requested=next;uploads=Array.from(next.values()).sort((a,b)=>a.start-b.start);cursor=0;trim();revision++
  }
  function failure(name,e){
   if(closed||signal.aborted)return;
   files.delete(name);broken.add(name);stats.errors++;
   console.warn('未能读取图层图片',name,e.message)
  }
  async function parallel(list,fn){
   let k=0;
   async function worker(){
    while(!closed&&k<list.length){
     const {name}=list[k++];
     if(!requested.has(name)||images.has(name)||broken.has(name))continue;
     try{await fn(name)}catch(e){failure(name,e)}
    }
   }
   await Promise.all(Array.from({length:Math.min(cfg.workers,list.length)},worker))
  }
  function keep(name,item){
   if(!closed&&requested.has(name)&&!images.has(name)){
    item.ratio=Math.min(1,cfg.edge/Math.max(item.width,item.height));
    files.set(name,item)
   }
  }
  async function read(name){keep(name,await inspect(dir,name,signal))}
  async function fetchList(list,rev){
   if(!local)return parallel(list,read);
   for(let j=0;j<list.length&&!closed&&revision===rev;j+=8){
    const names=list.slice(j,j+8).map(o=>o.name).filter(name=>requested.has(name)&&!images.has(name)&&!broken.has(name));
    if(!names.length)continue;
    let batch;
    try{batch=await local(dir,names,signal)}
    catch{
     // A single broken record must not invalidate an otherwise usable batch.
     await parallel(names.map(name=>({name})),read);
     continue
    }
    await Promise.all(names.map(async(name,i)=>{
     try{keep(name,await inspectBlob(batch[i]))}catch(e){failure(name,e)}
    }))
   }
  }
  // Allocate pixels to this window, not to the duration of the whole song.
  // Keep thin outlines and lyrics readable. Never rescale an exposed layer.
  function ratioFor(list){
   // Base the next drawing on the nominal demand in this exposure window.
   // The final cel of a shot must not be tiny simply because the previous
   // ones happened to arrive first. Reserve room for the following batch.
   let pinned=0,nominal=0,future=0;
   for(const [name,img]of images){
    const job=requested.get(name);
    if(job&&job.start<=slot+lead){pinned+=img.area;nominal+=img.nominal}
   }
   for(const job of list){
    const f=files.get(job.name);
    if(f)future+=f.width*f.height*f.ratio*f.ratio
   }
   const share=cfg.pixels*future/Math.max(1,nominal+future);
   const budget=Math.max(Math.min(cfg.pixels*.16,share*.93),Math.min(cfg.pixels-pinned,share*1.06));
   const floor=Math.min(152,Math.sqrt(.32*budget/Math.max(1,list.length)));
   const ratio=(f,k)=>Math.min(f.ratio,Math.max(floor/Math.max(f.width,f.height),f.ratio*k));
   function area(k){
    let sum=0;
    for(const job of list){
     const f=files.get(job.name);
     if(f)sum+=f.width*f.height*ratio(f,k)**2
    }
    return sum
   }
   let k=1;
   if(area(1)>budget){
    let lo=0,hi=1;
    for(let i=0;i<10;i++){
     const m=(lo+hi)/2;
     if(area(m)>budget)hi=m;else lo=m
    }
    k=lo
   }
   return file=>ratio(file,k)
  }
  async function fill(){
   while(!closed){
    const rev=revision;
    const todo=uploads.filter(o=>!images.has(o.name)&&!broken.has(o.name));
    if(!todo.length)break;
    const soon=todo.filter(o=>o.start<=slot+lead);
    // Jobs are sorted by first exposure. On a seek, fetchList stops at
    // the next page boundary and the next pass uses the new timeline.
    await fetchList(soon.filter(o=>!files.has(o.name)),rev);
    if(closed)break;
    const scale=ratioFor(soon);
    await parallel(soon,async name=>{
     const f=files.get(name);
     if(!f)return;
     const img=await unpack(f,scale(f));
     const job=requested.get(name);
     if(closed||!job){free(img);return}
     if(phone&&gl&&f.gray)phone.gray(img);
     const area=img.width*img.height;
     images.set(name,{bitmap:img,width:f.width,height:f.height,src:name,until:job.end,area,nominal:f.width*f.height*f.ratio*f.ratio});
     files.delete(name);pixels+=area;stats.decoded++;cursor=0;
     if(pixels>cfg.pixels)trim();
     stats.peak=Math.max(stats.peak,pixels)
    });
    if(rev!==revision)continue;
    // Fetch later blobs in small batches. No additional decoded surface.
    const later=todo.filter(o=>o.start>slot+lead&&!files.has(o.name));
    if(local)await fetchList(later,rev);
    else for(let i=0;i<later.length&&rev===revision&&!closed;i+=cfg.workers){
     await parallel(later.slice(i,i+cfg.workers),read)
    }
    if(rev===revision)break
   }
  }
  function prepare(t,force=false){
   if(closed||signal.aborted)return;
   if(force||Math.floor(Math.max(0,t)/step)*step!==slot){
    plan(t);
    if(!busy)busy=fill().finally(()=>{busy=null})
   }
   return busy
  }
  // Sort once per window, not once per drawn frame. Decoder completions
  // invalidate the cursor so a delayed near-term frame is never skipped.
  let uploads=[],cursor=0;
  function advance(t){
   prepare(t);
   if(!gl||closed||gl.isContextLost())return;
   const horizon=t+(phone?430:650),begin=performance.now();
   let count=0;
   while(cursor<uploads.length){
    const job=uploads[cursor];
    if(job.start>horizon)break;
    cursor++;
    const item=images.get(job.name),key=item?.bitmap;
    if(!key||atlas.has(key)||job.end<t)continue;
    bindSprite(key);
    if(++count>=2||item.area>=320000||performance.now()-begin>1.05)break
   }
  }

  Object.assign(images,{advance,prepare,dispose,stats});
  if(signal.aborted)dispose();
  else await prepare(start,true);
  return images
 }
 return {needed,open,decode}
})();

