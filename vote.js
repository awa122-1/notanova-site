// A result owns its own submission queue. A slow reply from the previous song
// must never repaint the next result, or hold up replay / return.
(()=>{
 'use strict';
 const parent=document.querySelector('#results .outL');
 if(!parent)return;
 const row=document.createElement('div');
 row.id='novaVote';
 row.hidden=true;
 row.innerHTML='<span class="voteLabel"></span><div class="voteStars" role="slider" tabindex="0" aria-orientation="horizontal" aria-valuemax="5"></div><span class="voteValue" aria-hidden="true"></span>';
 const [label,track,value]=row.children;
 const shape='<path stroke-linejoin="round" d="M24 3 30.6 16.3 45.2 18.4 34.6 28.7 37.1 43.3 24 36.4 10.9 43.3 13.4 28.7 2.8 18.4 17.4 16.3Z"/>';
 for(let i=0;i<5;i++){
  const cell=document.createElement('span');
  cell.setAttribute('aria-hidden','true');
  cell.innerHTML='<svg viewBox="0 0 48 48">'+shape+shape+'</svg><i></i><i></i>';
  track.append(cell);
 }
 const stars=Array.from(track.children);
 parent.append(row);
 let current=null,drag=null,shown=-1;
 const clamp=n=>Math.max(.5,Math.min(5,Math.round(n*2)/2));
 function render(n){
  if(n===shown)return;
  shown=n;
  stars.forEach((star,i)=>{
   star.className=n>=i+1?'full':n>i?'half':'';
  });
  row.classList.toggle('rated',!!n);
  value.textContent=n?n.toFixed(1):'选填';
  track.setAttribute('aria-valuemin',n?'0.5':'0');
  track.setAttribute('aria-valuenow',n);
  track.setAttribute('aria-valuetext',n?n+' 星，满分 5 星':'尚未评分，可选半星');
 }
 function pop(n){
  if(document.body.classList.contains('reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const [star,glint,dot]=stars[Math.ceil(n)-1].children;
  for(const el of [star,glint,dot])for(const anim of el.getAnimations())anim.cancel();
  star.animate([{transform:'scale(.9)'},{transform:'translateY(-4px) rotate(-6deg) scale(1.1)',offset:.34},{transform:'none'}],
    {duration:305,easing:'cubic-bezier(.2,.76,.33,1)'});
  [glint,dot].forEach((el,i)=>el.animate([
   {transform:'scale(.4)',opacity:0},{opacity:1,offset:.26},
   {transform:'translate('+(i?-10:12)+'px,'+(i?-11:-15)+'px) scale(.72)',opacity:0}
  ],{duration:i?315:380,easing:'ease-out'}));
 }
 async function choose(n){
  const state=current;
  state.desired=n;
  render(n);
  pop(n);
  if(state.pending)return;
  state.pending=true;
  track.setAttribute('aria-busy','true');
  // Serialize changes, coalescing intermediate selections while a write is pending.
  while(current===state&&state.confirmed!==state.desired){
   const sent=state.desired;
   try{
    const saved=await state.submit(sent);
    state.confirmed=Number.isFinite(saved)&&saved>0?clamp(saved):sent;
    if(state.desired===sent)state.desired=state.confirmed;
   }catch(error){
    if(current===state&&state.desired===sent){
     state.desired=state.confirmed;
     const message=error?.message||'未能保存评分，请重试。';
     if(typeof window.notice==='function')window.notice(message);
     else value.textContent=message;
    }
   }
  }
  state.pending=false;
  if(current!==state)return;
  track.removeAttribute('aria-busy');
  if(!drag)render(state.confirmed);
 }
 function at(x,box){
  // The middle of a star selects the whole star, including subpixel rounding.
  return clamp((Math.floor((x-box.left+.5)*10/box.width)+1)/2);
 }
 function cancel(){
  const id=drag?.id;
  drag=null;
  if(id!=null&&track.hasPointerCapture(id))track.releasePointerCapture(id);
  if(current)render(current.desired);
 }
 track.addEventListener('pointerdown',e=>{
  if(!current||drag||e.button!==0)return;
  e.preventDefault();
  drag={id:e.pointerId,box:track.getBoundingClientRect()};
  track.setPointerCapture(e.pointerId);
  if(e.pointerType==='mouse'){
   track.classList.add('pointing');
   track.focus({preventScroll:true});
  }
  render(at(e.clientX,drag.box));
 });
 track.addEventListener('pointermove',e=>{
  if(!current)return;
  if(drag){
   if(drag.id===e.pointerId)render(at(e.clientX,drag.box));
  }else if(e.pointerType==='mouse')render(at(e.clientX,track.getBoundingClientRect()));
 });
 track.addEventListener('pointerleave',()=>{if(current&&!drag)render(current.desired)});
 track.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return;
  const n=at(e.clientX,drag.box);
  drag=null;
  choose(n);
 });
 for(const type of ['pointercancel','lostpointercapture'])track.addEventListener(type,e=>{
  if(drag?.id===e.pointerId)cancel();
 });
 track.addEventListener('blur',()=>track.classList.remove('pointing'));
 track.addEventListener('keydown',e=>{
  track.classList.remove('pointing');
  if(!current||e.altKey||e.ctrlKey||e.metaKey)return;
  const n=current.desired;
  const keys={ArrowLeft:n-.5,ArrowDown:n-.5,ArrowRight:n+.5,ArrowUp:n+.5,Home:.5,End:5,Enter:shown||.5,' ':shown||.5};
  const next=/^[1-5]$/.test(e.key)?Number(e.key):keys[e.key];
  if(!Number.isFinite(next))return;
  e.preventDefault();
  e.stopPropagation();
  if(!drag)choose(clamp(next));
 });
 function hide(){
  current=null;
  cancel();
  row.hidden=true;
  track.classList.remove('pointing');
  track.removeAttribute('aria-busy');
 }
 function show({rating=0,local=false,submit}){
  hide();
  const initial=Number(rating)>0?clamp(rating):0;
  current={confirmed:initial,desired:initial,submit,pending:false};
  label.textContent=local?'本机评分':'谱面评分';
  track.setAttribute('aria-label',label.textContent+'，每次半星');
  shown=-1;
  render(initial);
  row.hidden=false;
 }
 window.NovaVote=Object.freeze({show,hide});
})();
