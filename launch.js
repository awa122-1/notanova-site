'use strict';
// The hit area stays put. The note and the tail move inside it.
const Launch=(()=>{
 let current=null,source='',firing=false,waiting=0;
 const view=b=>b.id==='begin'?'home':b.id==='go'?'library':b.id==='again'?'results':'guide';
 function releaseStart(){
  const b=$('begin');if(b.classList.contains('departing'))b.classList.remove('armed','firing','departing')
 }
 function reset(holdStart=false){
  clearTimeout(waiting);firing=false;
  if(!current)return;
  const b=current;current=null;source='';
  if(holdStart&&b.id==='begin')b.classList.add('departing');
  else b.classList.remove('armed','firing');
  b.setAttribute('aria-label',b.dataset.label);
  if(b.id==='go')postpone();
  if(b.id==='begin')NovaArt.focus(0)
 }
 function arm(b,from){
  if(firing||screenId!==view(b)||frame||lock)return;
  if(current===b){if(from==='key')source=from;return}
  reset();postpone();current=b;source=from;
  b.classList.add('armed');b.setAttribute('aria-label','确认'+b.dataset.label);
  Sparks.prepare(b);
  if(b.id==='begin'){NovaArt.focus(1);NovaArt.pop(0);Expression.burst()}
  if(from!=='key')sound(0)
 }
 function activate(b){
  if(firing||frame||lock||screenId!==view(b))return;
  if(current!==b)arm(b,'key');
  if(!current)return;
  firing=true;b.classList.add('firing');
  Sparks.commit(b);
  if(b.id==='go')stop();
  if(b.id==='again')Encore.stop(.135);
  const run=()=>{
   if(current!==b||screenId!==view(b))return;
   if(b.id==='again'||b.id==='go'){reset();startPlay(b.id==='again'&&lastAuto)}
   else go('library')
  };
  if(config.reduced)run();else waiting=setTimeout(run,152)
 }
 function mountDisc(b){
  const body=document.createElement('span');body.className='launch-body';
  body.append(...b.childNodes);
  if(b.id!=='go')body.insertAdjacentHTML('afterbegin','<i class="glint"></i>');
  if(b.id==='toLibrary')body.insertAdjacentHTML('beforeend','<span class="collect" aria-hidden="true"><i></i><i></i><i></i></span>');
  b.append(body);
 }
 function bind(b){
  b.dataset.label=b.querySelector('b')?.textContent.trim()||b.getAttribute('aria-label');
  b.classList.add('launch');
  if(b.id!=='begin')mountDisc(b);
  b.querySelector('.playEffects,.head').insertAdjacentHTML('beforeend',
   '<span class="waves" aria-hidden="true"></span><span class="flare" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>');
  b.setAttribute('aria-label',b.dataset.label);
  let contact=false;
  b.onpointerenter=e=>{if(e.pointerType==='mouse')arm(b,'mouse')};
  b.onpointermove=e=>{if(e.pointerType==='mouse'&&current!==b&&!e.buttons)arm(b,'mouse')};
  b.onpointerleave=e=>{if(!firing&&current===b&&source==='mouse'&&e.pointerType==='mouse')reset()};
  b.onpointerdown=e=>{contact=e.pointerType!=='mouse';if(!contact&&e.button===0)arm(b,'mouse')};
  b.onfocus=()=>{if(!contact&&b.matches(':focus-visible'))arm(b,'key')};
  b.onblur=()=>{if(!firing&&current===b)reset();contact=false};
  b.onclick=e=>{
   if(frame||lock||firing)return;
   const touch=contact||e.pointerType==='touch'||e.pointerType==='pen';contact=false;
   if(touch&&current!==b){arm(b,'touch');return}
   activate(b)
  }
 }
 // The visible key can move, its hit area stays at the same location.
 let due=0,promptFx=[];
 function postpone(){
  due=performance.now()+4450;
  for(const a of promptFx)a?.cancel();promptFx=[]
 }
 function idle(t){
  const b=$('go');
  if(t<due||config.reduced||current||lock||frame||RecordTrip.active||!shown.length||$('search')===document.activeElement||!document.hasFocus())return;
  due=t+5650;
  promptFx=[
   anim(b.querySelector('.launch-body'),[
    {transform:'none'},{transform:'translateY(2px) scale(1.035,.943)',offset:.16},
    {transform:'translateY(-6px) scale(1.06,1.095)',offset:.41},
    {transform:'translateY(1px) scale(1.03,.978)',offset:.73},{transform:'none'}],720,'ease-in-out'),
   anim(b.querySelector('.planet-glint'),[
    {transform:'none'},{transform:'scale(.91)',offset:.21},
    {transform:'rotate(24deg) scale(1.38)',offset:.55},{transform:'none'}],785,'ease-in-out')
  ]
 }
 function init(){
  bind($('begin'));bind($('go'));bind($('again'));bind($('toLibrary'));
  document.addEventListener('pointerdown',e=>{if(current&&!current.contains(e.target))reset()},true);
  window.addEventListener('blur',()=>{if(!firing)reset()});
 }
 return {init,reset,releaseStart,activate,idle,postpone,get busy(){return firing},dismiss(){
  if(!current||firing)return false;
  const old=current;reset();old.blur();return true
 }}
})();
