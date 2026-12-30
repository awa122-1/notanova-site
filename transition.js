// A single clock runs both directions. Keep the live face, gaze and bob alive
// until the star, rim and hub have become the printed record inside the sleeve.
const RecordTrip=(()=>{
 let trip=null;
 const clamp=t=>Math.max(0,Math.min(1,t));
 const smooth=(t,lo,hi)=>{const v=clamp((t-lo)/(hi-lo));return v*v*(3-2*v)};
 const pulse=(p,a,b)=>p<=a||p>=b?0:Math.sin(Math.PI*(p-a)/(b-a))**2;
 function clear(){
  if(!trip)return;
  for(const el of trip.items.keys()){el.style.opacity='';el.style.translate='';el.style.rotate='';el.style.willChange=''}
  for(const id of ['home','library']){
   $(id).hidden=id!==screenId;$(id).inert=false
  }
  $('universe').style.transform='';
  $('now').hidden=screenId!=='home'||!song;
  $('theme-switch').inert=false;
  document.body.classList.remove('crossing');Launch.releaseStart();trip=null
 }
 function begin(from,to){
  if(config.reduced||!song||!shown.length||!['home/library','library/home'].includes(from+'/'+to)){
   clear();return false
  }
  const toLP=to==='library',now=performance.now();
  $('home').classList.remove('enter');$('home').classList.add('returning');
  $('home').hidden=$('library').hidden=false;
  $(from).inert=true;$(to).inert=false;
  if(!trip){
   const holder=document.querySelector('.sleeve');
   holder.getAnimations().forEach(a=>a.cancel());
   document.body.classList.add('crossing')
  }
  $('theme-switch').inert=true;
  $('now').hidden=false;
  // Group all geometry reads, including on a reversal. Keep the original pivot.
  if(!trip){
   const box=$('grooves').parentElement.getBoundingClientRect(),w=$('wrap').getBoundingClientRect(),z=w.width/1440;
   trip={u:toLP?0:1,velocity:0,items:new Map(),x:(box.left+box.width/2-w.left)/z,
    y:(box.top+box.height/2-w.top)/z,r:box.width/z/(418*867/800)}
  }
  trip.target=toLP?1:0;trip.last=now;
  const list=$('list'),rows=list.children,scroll=list.scrollTop;
  let lo=0,hi=rows.length;
  while(lo<hi){
   const mid=(lo+hi)>>>1,row=rows[mid];
   if(row.offsetTop+row.offsetHeight>scroll)hi=mid;else lo=mid+1
  }
  // The original choreography staggers at most eight visible rows.
  const first=lo<rows.length?lo:0;
  trip.parts=[
   [document.querySelector('.brandName'),.04,.49,-9,0],
   [$('libraryNav'),.28,.66,21,-5],
   [$('homeCopy'),.03,.4,-43,10,0,true],
   [$('now'),.015,.29,-16,0,0,true],
   [$('theme-switch'),0,.28,-26,0,0,true],
   [document.querySelector('.jacket'),.315,.668,-105,23,-9],
   ...Array.from($('album').children).slice(1).map((el,i)=>[el,.47+i*.045,.81+i*.045,0,25]),
   [$('bar'),.51,.81,72,-5]
  ];
  for(let i=first;i<Math.min(first+8,rows.length);i++){
   const delay=(i-first)*.031;
   trip.parts.push([rows[i],.53+delay,.816+delay,77,7])
  }
  trip.parts.push([$('catalog'),.478,.65,0,0]);
  for(const [el] of trip.parts)el.style.willChange='transform,opacity';
  update(now);return true
 }
 function update(ts){
  const state=trip;if(!state)return;
  const dt=Math.max(0,ts-state.last);state.last=ts;
  const v=(state.target?1:-1)/800;
  // A mid-gesture reversal first brakes instead of jumping to either end.
  state.velocity+= (v-state.velocity)*(1-Math.exp(-dt/40));
  let p=state.u=clamp(state.u+dt*state.velocity);
  const travel=smooth(p,.062,.93),mix=smooth(p,.195,.69),fold=smooth(p,.015,.47);
  const wind=pulse(p,0,.24),seat=pulse(p,.745,1),arc=Math.sin(Math.PI*travel);
  const x=(state.x-991.5)*travel+15*wind-10*seat;
  const y=(state.y-20-361*790/730)*travel-60*arc+9*wind+4*seat;
  const zoom=1+(state.r-1)*smooth(p,.115,.87);
  $('universe').style.transform='translate('+x+'px,'+y+'px)';
  // Start a fresh lap only once the record has completely covered the mascot.
  // Reversals then rewind the same pose. At p=0 the arrival clock runs at 1x
  // so the rim, ribbon and satellites keep moving after the page is released.
  if(mix===1)state.fromRecord=true;
  // Let the ribbon reach its far edge after the disc has expanded, as in the intro.
  const arrival=state.fromRecord?NovaOpening.handoffMs-p*(800+1250*p):null;
  NovaArt.sketch(ts,false,{arrival,fromRecord:state.fromRecord,travel,mix,fold,zoom,wordHidden:p>=.4,stretch:1+.038*wind+.018*arc-.018*seat});
  // Only change CSS during each element's own travel window. Opacity,
  // translation and angle are still driven by the same reversible phase.
  for(const [el,start,end,dx,dy,angle,outgoing] of state.parts){
   const u=smooth(p,start,end),a=outgoing?1-u:u;
   if(state.items.get(el)===a)continue;
   state.items.set(el,a);
   el.style.opacity=a;el.style.translate=(1-a)*dx+'px '+(1-a)*dy+'px';
   if(angle)el.style.rotate=(angle*(1-a))+'deg'
  }
  if(p===state.target)clear()
 }
 return {begin,update,clear,get active(){return !!trip}}
})();
function recall(){RecordTrip.clear()}
// Keep the first chart frame still until the loading mark has opened around it.
const ChartEntry=(()=>{
 const coverSheet=document.getElementById('curtain'),stage=document.getElementById('stage');
 const word=document.getElementById('loadingWord'),caption=coverSheet.querySelector('span');
 const animations=[];
 let covered;
 function move(el,frames,duration,delay=0,easing='cubic-bezier(.36,0,.17,1)'){
  const a=el.animate(frames,{duration,delay,easing,fill:'both'});
  animations.push(a);return a
 }
 function clear(){
  for(const a of animations)a.cancel();
  animations.length=0;covered=null;coverSheet.hidden=true;
  coverSheet.classList.remove('gather');stage.classList.remove('preparing','unfolding')
 }
 function cover(title,button){
  clear();stage.classList.add('preparing');
  caption.textContent=title;coverSheet.hidden=false;
  if(config.reduced)return;
  const r=(button.querySelector('.head')||button).getBoundingClientRect();
  const origin=(r.x+r.width/2)+'px '+(r.y+r.height/2)+'px';
  // The first wave of lettering plays while the audio and artwork decode.
  covered=move(coverSheet,[
   {clipPath:'circle(0% at '+origin+')',easing:'cubic-bezier(.35,0,.2,1)'},
   {clipPath:'circle(143% at '+origin+')',offset:.54},
   {clipPath:'circle(143% at '+origin+')'}
  ],635,0,'linear')
 }
 async function reveal(){
  if(!covered){
   stage.classList.remove('preparing');
   await move(coverSheet,[{opacity:1},{opacity:0}],135).finished;return
  }
  const current=covered;await current.finished;
  if(covered!==current)return;
  coverSheet.classList.add('gather');
  const letters=[...word.querySelectorAll('.loadingLetter')],disc=letters[1];
  const [rim,core,orbit]=disc.children,glint=word.querySelector('.loadingGlint');
  const r=core.getBoundingClientRect(),dx=innerWidth/2-r.x-r.width/2,dy=innerHeight/2-r.y-r.height/2;
  const center=disc.getBBox(),star=glint.getBBox();
  const cx=center.x+center.width/2,cy=center.y+center.height/2;
  move(caption,[{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -9px'}],175);
  // Collapse the letters in their SVG coordinates; the intact first 'o' is the iris.
  letters.forEach((el,i)=>{
   if(el===disc)return;
   const box=el.getBBox(),dist=cx-box.x-box.width/2;
   move(el,[{opacity:1,translate:'0 0',scale:1},
    {opacity:.88,translate:dist*.12+'px -4px',scale:.92,offset:.32},
    {opacity:0,translate:dist*.8+'px 2px',scale:.32}],225,Math.abs(i-1)*12)
  });
  move(glint,[{translate:'0 0',scale:1},
   {translate:'-130px -41px',scale:1.22,fill:NovaTheme.colors.gold,offset:.45},
   {translate:(cx-star.x-star.width/2+31)+'px '+(cy-star.y-star.height/2-32)+'px',scale:1.08,fill:NovaTheme.colors.gold}
  ],310);
  move(word,[{translate:'0 0'},{translate:dx+'px '+dy+'px'}],325);
  move(rim,[{scale:1},{scale:.86,offset:.45},{scale:1.27,stroke:NovaTheme.colors.pink}],290,52);
  move(orbit,[{scale:1},{scale:1.4}],200,142);
  move(core,[{scale:1},{scale:.72,offset:.52},{scale:1.8}],245,102);
  stage.classList.replace('preparing','unfolding');
  // A soft halo leads the pink rim and the chart follows just inside it.
  const iris=[{clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(72% at 50% 50%)'}];
  const curve='cubic-bezier(.51,.015,.25,1)';
  move(document.getElementById('loadingHalo'),iris,460,314,curve);
  move(document.getElementById('loadingRim'),iris,460,331,curve);
  await move(stage,iris,460,342,curve).finished
 }
 return {cover,reveal,clear}
})();
// Keep the paused frame mounted and silent while the library appears underneath.
function landOnJacket(stage,done){
 if(config.reduced){done();return}
 const sleeve=$('jacket').getBoundingClientRect(),x=sleeve.left+sleeve.width/2,y=sleeve.top+sleeve.height/2;
 const radius=Math.hypot(Math.max(window.innerWidth-x,x),Math.max(window.innerHeight-y,y));
 const clip=r=>'circle('+r+'px at '+x+'px '+y+'px)';
 const exit=stage.animate([
  {clipPath:clip(radius),opacity:1},
  {clipPath:clip(radius*.8),opacity:.96,offset:.24},
  {clipPath:clip(sleeve.width*.66),opacity:.88,offset:.77},
  {clipPath:clip(sleeve.width*.38),opacity:0}
 ],{duration:704,easing:'cubic-bezier(.39,.03,.21,1)',fill:'both'});
 exit.onfinish=()=>{exit.onfinish=null;done();exit.cancel()};
}

const standins=new Map();
function reserve(s){
 // A small procedurally printed record for unillustrated tracks. No sidecar is written.
 if(standins.has(s.id))return standins.get(s.id);
 const pal=[['#e3f8fb','#157594','#82dedf'],['#f8e5ef','#b34575','#ef94bf'],['#fff1bc','#393034','#ffbc49'],['#e5def9','#6154a3','#a493e4'],['#def8ed','#257668','#5bd3af']];
 let hash=0;for(const letter of s.key||s.title)hash=(hash*31+letter.charCodeAt(0))>>>0;
 const ix={BBKKBKK:2,Cheerio:4,Credits:3,EnchantedLove:1}[s.key]??hash%5;
 const [paper,ink,bold]=pal[ix];
 const cn=document.createElement('canvas');cn.width=cn.height=512;const c=cn.getContext('2d');
 c.fillStyle=paper;c.fillRect(0,0,512,512);c.translate(256,256);c.rotate(-.6+ix*.11);
 const stroke=(r,co,w,f=0,b=6.284)=>{c.beginPath();c.arc(0,0,r,f,b);c.strokeStyle=co;c.lineWidth=w;c.stroke()};
 c.lineCap='round';
 c.fillStyle=bold;c.fillRect(-304,-82,304,164);stroke(154,ink,8,.03,2.92);stroke(154,ink,8,3.2,6.09);
 stroke(227,bold,4,4,6);stroke(204,bold,3,1.32,3.5);
 stroke(99,ink,78);
 c.beginPath();c.arc(0,0,113,0,Math.PI*2);c.fillStyle=ink;c.fill();c.rotate(.5-ix*.1);
 c.textAlign='center';c.fillStyle='#fff';c.font='bold 157px "Segoe UI", "Microsoft YaHei"';c.fillText(Array.from(s.title||'♪')[0].toUpperCase(),0,54,164);
 c.translate(129,-125);c.beginPath();c.moveTo(0,-64);c.quadraticCurveTo(9,-10,64,0);c.quadraticCurveTo(9,10,0,64);c.quadraticCurveTo(-9,10,-64,0);c.quadraticCurveTo(-9,-10,0,-64);c.fillStyle=bold;c.fill();
 const uri=cn.toDataURL();standins.set(s.id,uri);return uri;
}

// Shared by the phone and desktop builds. Gather the same ring and title
// over the frozen playfield, swap pages under opaque paper, then lift it.
async function finishChart(title,showResults){
 const sheet=$('curtain'),word=$('loadingWord'),paper=$('loadingHalo'),ring=$('loadingRim');
 const clips=[],quiet=config.reduced;
 const move=(el,keys,duration,delay=0)=>{
  const a=el.animate(keys,{duration,delay,fill:'both',easing:'cubic-bezier(.4,0,.26,1)'});
  clips.push(a);return a
 };
 sheet.querySelector('span').textContent=title;
 sheet.classList.add('ending');sheet.hidden=false;
 try{
  try{
   if(!quiet){
    move(paper,[{opacity:0},{opacity:1}],540,90);
    move(ring,[{opacity:0,transform:'scale(1.65)'},{opacity:.54,offset:.49},{opacity:0,transform:'scale(.36)'}],690);
    move(word,[{opacity:0,transform:'translate3d(0,-8px,0) scale(1.06)'},{opacity:1,transform:'rotate(-2deg)'}],377,320);
    move(word.querySelector('.loadingOrbit'),[{transform:'rotate(170deg)'},{transform:'rotate(0deg)'}],420,303);
    move(word.querySelector('.loadingGlint'),[{transform:'scale(.4) rotate(-45deg)'},{transform:'scale(1.16)',offset:.72},{transform:'scale(1)'}],352,335);
    move(sheet.querySelector('span'),[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],310,356)
   }
   await move(sheet,[{opacity:0},{opacity:1}],quiet?310:710).finished
  }catch(e){if(e.name!=='AbortError')console.warn(e)}
  showResults();
  try{
   if(!quiet)move(word,[{transform:'rotate(-2deg)'},{transform:'translate3d(0,-5px,0) scale(.975)'}],456,105);
   await move(sheet,[{opacity:1},{opacity:0}],quiet?280:475,quiet?60:110).finished
  }catch(e){if(e.name!=='AbortError')console.warn(e)}
 }finally{
  for(const a of clips)a.cancel();
  sheet.hidden=true;sheet.classList.remove('ending')
 }
}
