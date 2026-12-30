'use strict';
// A Hold starts one press. Drags, fake notes, and release times have no weight.
(()=>{
 const MB=1048576;
 function estimate(chart){
  const times=[];
  let tap=0,hold=0;
  if(!Array.isArray(chart?.judgelineList))throw Error('没有读到判定线。');
  for(const lane of chart.judgelineList){
   for(const note of lane.noteList||[]){
    const kind=Number(note.type);
    if(note.fake||(kind!==0&&kind!==2))continue;
    const t=Number(note.time);
    if(!Number.isFinite(t)||times.length>=50000)throw Error('请检查音符时间或数量。');
    times.push(t);
    if(kind===0)tap++;else hold++;
   }
  }
  const total=times.length;
  if(!total)return {tap,hold,total,avg:0,peak:0,burst:0,level:null};
  times.sort((a,b)=>a-b);
  const peakIn=ms=>{
   let start=0,most=0;
   for(let i=0;i<total;i++){
    while(times[i]-times[start]>=ms)start++;
    most=Math.max(most,i-start+1)
   }
   return most
  };
  const avg=1000*total/Math.max(1000,times[total-1]-times[0]);
  const peak=peakIn(1000),burst=peakIn(8000)/8;
  // Short bursts, sustained density, typical pace and endurance, calibrated
  // against the eight 1.1.7 charts. Sparse charts scale below the first anchor.
  const load=.45*peak+.30*burst+.15*avg+Math.min(total,2000)/1000;
  const marks=[[0,1],[4.82,10],[5.93,11],[7.54,12],[9.11,12],[9.76,13],[10.12,13],[12.74,15]];
  let j=1;
  while(j<marks.length-1&&load>marks[j][0])j++;
  const [x,y]=marks[j-1],[a,b]=marks[j];
  const level=Math.min(99,Math.round(y+(b-y)*(load-x)/(a-x)));
  return {tap,hold,total,avg,peak,burst,level}
 }
 const valid=ok=>{if(!ok)throw Error('请检查 ZIP 是否完整，包含一张可读取的 PW 或 JSON 谱面。')};
 const bytes=async(file,start,n)=>new Uint8Array(await file.slice(start,start+n).arrayBuffer());
 const view=a=>new DataView(a.buffer,a.byteOffset,a.byteLength);
 const u16=(v,i)=>v.getUint16(i,true),u32=(v,i)=>v.getUint32(i,true);
 // Only expand the single score entry, even for a large audio or artwork ZIP.
 async function analyze(file){
  valid(file.size>=22&&file.size<=64*MB);
  const pos=Math.max(0,file.size-65557),end=view(await bytes(file,pos,file.size-pos));
  let i=end.byteLength-22;
  while(i>=0&&(u32(end,i)!==0x06054b50||i+22+u16(end,i+20)!==end.byteLength))i--;
  valid(i>=0&&u32(end,i+4)===0);
  const count=u16(end,i+10),at=u32(end,i+16),size=u32(end,i+12);
  valid(count<=2048&&size<=4*MB&&at+size===pos+i);
  const raw=await bytes(file,at,size),table=view(raw),decoder=new TextDecoder('utf-8',{fatal:true});
  let found=null,cursor=0;
  for(let n=0;n<count;n++){
   const p=cursor;
   valid(p+46<=size&&u32(table,p)===0x02014b50);
   const len=u16(table,p+28);
   cursor+=46+len+u16(table,p+30)+u16(table,p+32);
   valid(cursor<=size&&len<=2048);
   const name=decoder.decode(raw.subarray(p+46,p+46+len)).replace(/\\/g,'/').toLowerCase();
   if(!/\.(pw|json)$/.test(name)||/(^|\/)(recovery\.pw$|\._|__macosx\/)/.test(name))continue;
   valid(!found&&!(u16(table,p+8)&1));
   found={off:u32(table,p+42),len:u32(table,p+24),packed:u32(table,p+20),method:u16(table,p+10),crc:u32(table,p+16)}
  }
  valid(cursor===size&&found&&found.len>0&&found.len<=20*MB&&[0,8].includes(found.method));
  const {off,len,packed,method,crc}=found;
  valid(off+30<=at);
  const head=view(await bytes(file,off,30));
  valid(u32(head,0)===0x04034b50&&u16(head,8)===method);
  const offset=off+30+u16(head,26)+u16(head,28);
  valid(offset+packed<=at);
  const data=new Uint8Array(len);
  let written=0;
  const emit=part=>{valid(written+part.length<=len);data.set(part,written);written+=part.length};
  const stream=method?new self.fflate.Inflate(emit):null;
  for(let p=0;p<packed;p+=32768){
   const part=await bytes(file,offset+p,Math.min(32768,packed-p));
   if(stream)stream.push(part,p+part.length===packed);else emit(part)
  }
  valid(written===len);
  const tableCRC=Uint32Array.from({length:256},(_,v)=>{
   for(let j=0;j<8;j++)v=(v>>>1)^((v&1)?0xedb88320:0);
   return v
  });
  let v=-1;
  for(let n=0;n<len;n++)v=(v>>>8)^tableCRC[(v^data[n])&255];
  valid((~v>>>0)===crc);
  return estimate(JSON.parse(decoder.decode(data)))
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={estimate,analyze};return}
 if(typeof document==='undefined'){
  importScripts('vendor/fflate.js');
  self.onmessage=async({data})=>{
   try{postMessage({ok:await analyze(data)})}catch{postMessage({invalid:true})}
  };
  return
 }
 let codec;
 async function local(file){
  if(!window.fflate){
   if(!codec)codec=new Promise((resolve,reject)=>{
    const s=document.createElement('script');s.src='vendor/fflate.js';s.onload=resolve;s.onerror=reject;document.head.append(s)
   });
   await codec
  }
  return analyze(file)
 }
 let stop=null;
 function cancel(){if(stop)stop()}
 function inspect(file){
  cancel();
  if(!window.Worker)return local(file);
  return new Promise((resolve,reject)=>{
   let worker,timer;
   const close=()=>{clearTimeout(timer);worker?.terminate();if(stop===abort)stop=null};
   const abort=()=>{close();reject(Error('已更换谱包'))};
   try{
    worker=new Worker('difficulty.js');stop=abort;
    worker.onmessage=({data})=>{close();if(data.ok)resolve(data.ok);else reject(Error('无法读取谱面'))};
    worker.onerror=e=>{e.preventDefault();close();resolve(local(file))};
    timer=setTimeout(abort,20000);
    worker.postMessage(file)
   }catch{close();resolve(local(file))}
  })
 }
 window.NovaDifficulty={inspect,cancel}
})();

