'use strict';
// All note and event timestamps in both PW and v7 JSON are audio milliseconds.
// The BPM map and its offset are editor grid metadata, never applied twice.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function upper(a,t,k='time'){
 let lo=0,hi=a.length;
 while(lo<hi){const m=(lo+hi)>>1;if(a[m][k]<=t)lo=m+1;else hi=m}
 return lo
}
const eventKeys=['moveEvents','rotateEvents','colorModifyEvents','scaleXEvents','scaleYEvents','scaleEvents'];
function color(s,f='FFFFFFFF'){
 if(typeof s!=='string')return f;
 s=s.replace(/^#/,'');return /^[\da-f]{6}([\da-f]{2})?$/i.test(s)?s.padEnd(8,'F').toUpperCase():f
}
function finite(v,fallback=0){return Number.isFinite(+v)?+v:fallback}
function prepareLayer(o){
 o._color=color(o._color);
 if(!o.eventList||typeof o.eventList!=='object')o.eventList={};
 for(const k of eventKeys){
  let es=o.eventList[k];
  if(!Array.isArray(es)){o.eventList[k]=[];continue}
  for(const e of es){
   e.startTime=finite(e.startTime);
   e.endTime=finite(e.endTime,e.startTime);
   if(k==='colorModifyEvents'){
    e._startcolor=color(e._startcolor,o._color);
    e._endcolor=color(e._endcolor,e._startcolor)
   }
  }
  es.sort((a,b)=>a.startTime-b.startTime)
 }
}
function compileChart(data,rate){
 const lanes=data?.judgelineList;
 if(!Array.isArray(lanes)||!lanes.length)throw Error('谱面缺少判定线数据');
 const layers=Array.isArray(data.performImgList)?data.performImgList:[];
 const notes=[],real=[],refs=new Map(),tails=new Map(),groups=new Map();
 let lead=2000,tail=250;
 for(const [i,lane]of lanes.entries()){
  prepareLayer(lane);
  const speeds=Object.entries(lane.regionalSpeedEvent||{}).map(([t,v])=>({time:+t,speed:finite(v,1)})).sort((a,b)=>a.time-b.time);
  if(!Array.isArray(lane.noteList))continue;
  for(const n of lane.noteList){
   if(!n||!Number.isFinite(+n.time)||![0,1,2].includes(+n.type))continue;
   n.time=+n.time;n.type=+n.type;n.lineId=i;
   n.duration=n.type===2?Math.max(0,finite(n.duration)):0;n.end=n.time+n.duration;
   n._color=color(n._color);n.hitEffectAlpha=clamp(finite(n.hitEffectAlpha,210),0,255);
   const speed=(speeds[upper(speeds,n.time)-1]?.speed??1)*finite(n.speed,10)*.1*(n.lineSide?-1:1);
   n.speedAt=speed*rate;
   n.life=Math.max(0,finite(n.livingTime,2000))/(speed===0?1:Math.min(1,rate));
   lead=Math.max(lead,n.life);tail=Math.max(tail,n.duration+250);
   n.result='';n.chord=false;n.inner=null;
   notes.push(n);refs.set((i+1)+'_'+n.time,n);
   if(!n.fake){real.push(n);groups.set(n.time,(groups.get(n.time)||0)+1)}
  }
 }
 if(!real.length)throw Error('这张谱面还没有可打的音符');
 for(const list of [notes,real])list.sort((a,b)=>a.time-b.time);
 for(const n of notes){
  n.chord=!n.fake&&groups.get(n.time)>1;
  const key=n.lineId+'/'+n.speedAt+'/'+(n.lineSide?1:0);
  if(n.type===2&&!n.fake)tails.set(key,n);
  if(n.type===1){
   const h=tails.get(key);
   if(h&&h.time<n.time&&n.time<h.end)n.inner=h
  }
 }
 const order=layers.slice().reverse(),spans=new Map();
 let refsCount=0;
 for(const o of order){
  prepareLayer(o);
  o.layer=finite(o.layer);o.sortingOrder=finite(o.sortingOrder);o.startTime=finite(o.startTime);
  o.endTime=finite(o.endTime,Infinity);o.link=null;
  // Generated PW artwork can provide a coloured core or stripe attached to
  // a single note. Bind these by lane and head time so speed never separates them.
  const m=/^(Core|Straw|Inlay)_(\d+_\d+)$/.exec(o.name);
  if(m&&o.layer>=2&&refs.has(m[2])){
   o.link=refs.get(m[2]);o.stripe=m[1]==='Straw';
   if(o.link.speedAt!==0&&rate<1)o.startTime=o.link.time-(o.link.time-o.startTime)/rate
  }
 }
 order.sort((a,b)=>a.layer-b.layer||a.sortingOrder-b.sortingOrder);
 // Surface samples foreground fills in paint order for the chord hints.
 // Keep this index independent of gameplay, including the draw-span budget.
 const chordCores=new Map(),tapMasks=[];
 for(const o of order){
  if(o.layer<2||o.layer>3)continue;
  if(String(o.hash).toLowerCase()==='841d5fb18babd64e5590e2568c2cc0c2')tapMasks.push(o);
  const m=/^Core_(\d+)_(\d+)$/.exec(o.name);
  if(!m||(groups.get(+m[2])||0)<2)continue;
  const time=+m[2];
  if(!chordCores.has(time))chordCores.set(time,[]);
  chordCores.get(time).push({line:+m[1]-1,o})
 }
 for(const o of order){
  const lo=Math.max(0,Math.floor(o.startTime/500)),hi=Math.floor(o.endTime/500);
  if((refsCount+=Math.max(0,hi-lo+1))>250000){spans.clear();break}
  for(let i=lo;i<=hi;i++){if(!spans.has(i))spans.set(i,[]);spans.get(i).push(o)}
 }
 return {lanes,notes,real,order,spans,lead,tail,rate,chordCores,tapMasks}
}

const PERFECT=80,GOOD=120,BAD=150;
class Judge{
 constructor(chart,auto,onHit,onScore=()=>{}){
  this.chart=chart;this.auto=!!auto;this.onHit=onHit;this.onScore=onScore;
  this.notes=chart.real;this.unit=Math.fround(1e6/this.notes.length);this.reset()
 }
 reset(){
  this.start=0;this.streak=0;this.emptyAt=null;this.heldSince=Infinity;this.contacts=new Set();this.holds=new Set();this.waiting=new Set();
  this.result={perfect:0,good:0,bad:0,miss:0,combo:0,score:0,auto:this.auto};
  for(const n of this.notes){n.result='';n.struck=-Infinity;n.caught=false}
 }
 award(kind){
  const r=this.result;r[kind]++;
  this.streak=kind==='miss'||kind==='bad'?0:this.streak+1;
  r.combo=Math.max(r.combo,this.streak);
  // Single precision and round-to-even, including the half points for Good.
  const f=Math.fround,s=f(f(this.unit*r.perfect)+f(this.unit*.5*r.good)),lo=Math.floor(s);
  r.score=s-lo===.5?lo+(lo&1):Math.round(s);
  this.onScore()
 }
 feedback(n,kind,now){
  n.result=kind;n.struck=now;this.onHit(n,kind,now)
 }
 sustain(now){
  for(const h of this.holds){
   if(this.emptyAt!==null&&this.emptyAt<h.end-BAD){
    this.holds.delete(h);this.award('miss');this.feedback(h,'miss',this.emptyAt)
   }else if(now>=h.end-BAD){
    this.holds.delete(h);this.award(h.result)
   }else if(!this.auto&&!this.contacts.size){
    this.holds.delete(h);this.award('miss');this.feedback(h,'miss',now)
   }
  }
 }
 // A fresh contact can take one head. Sustained contact is global, never
 // consumed by a Drag and never bound to the finger that started a Hold.
 scan(now,down=false){
  const notes=this.notes;
  for(const n of this.waiting){
   if(now<n.time)continue;
   this.waiting.delete(n);this.feedback(n,'perfect',n.time)
  }
  this.sustain(now);
  for(let j=this.start;j<notes.length;j++){
   const n=notes[j],dt=now-n.time;
   if(dt<(this.auto?0:-BAD))break;
   if(n.result||n.caught)continue;
   if(n.type===1&&(this.auto||this.contacts.size&&dt>-BAD&&this.heldSince<n.time+BAD)){
    // Lock the grade now. Keep the note visible and sound it on its beat.
    n.caught=true;this.award('perfect');
    if(dt<0)this.waiting.add(n);
    else this.feedback(n,'perfect',this.auto?n.time:Math.max(this.heldSince,n.time))
   }else if(!this.auto&&dt>BAD){
    this.award('miss');this.feedback(n,'miss',now)
   }else if(n.type!==1&&(this.auto||down&&(n.type===0||Math.abs(dt)<BAD))){
    down=false;
    const d=this.auto?0:Math.abs(dt),kind=d<=PERFECT?'perfect':d<=GOOD?'good':'bad';
    if(n.duration&&now<n.end-BAD)this.holds.add(n);
    else this.award(kind);
    this.feedback(n,kind,this.auto?n.time:now)
   }
  }
  while(this.start<notes.length&&(notes[this.start].result||notes[this.start].caught))this.start++
 }
 advance(now){this.scan(now)}
 press(id,now){
  if(this.auto||this.contacts.has(id))return;
  if(!this.contacts.size)this.heldSince=now;
  // Allow an exchange within one input frame, never across a long stall.
  if(this.emptyAt!==null&&now-this.emptyAt>1000/60)this.sustain(now);
  this.emptyAt=null;this.contacts.add(id);this.scan(now,true)
 }
 release(id,now){
  if(!this.contacts.has(id))return;
  // Sweep the interval up to the event before removing the finger. Resolve
  // a lift on the next frame so grouped up/down events can exchange fingers.
  this.advance(now);this.contacts.delete(id);
  if(!this.contacts.size)this.emptyAt=now
 }
 freeze(){this.contacts.clear();this.emptyAt=null}
 reconnect(id,now=-Infinity){
  if(this.auto)return;
  if(!this.contacts.size)this.heldSince=now;
  this.contacts.add(id)
 }
 finish(now){
  this.advance(now);
  for(const n of this.holds){this.award('miss');this.feedback(n,'miss',now)}
  this.holds.clear();
  for(;this.start<this.notes.length;this.start++){
   const n=this.notes[this.start];
   if(!n.result&&!n.caught){this.award('miss');this.feedback(n,'miss',now)}
  }
  return {...this.result}
 }
}
