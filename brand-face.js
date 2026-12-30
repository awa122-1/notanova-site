'use strict';
// Navigation stays on the native #back button. The face never handles clicks.
(()=>{
 const button=document.getElementById('back');
 const star=button.querySelector('.brandSpark');
 // Each pose fits the same 18-unit face. The cheeks stay put between expressions.
 const sparkle='M0-2.65Q.38-.38 2.35 0Q.38.38 0 2.65Q-.38.38-2.35 0Q-.38-.38 0-2.65';
 const heart='M0 2.1C-.62 1.48-2.32.4-2.32-.93C-2.32-2.51-.58-2.67 0-1.42C.58-2.67 2.32-2.51 2.32-.93C2.32.4.62 1.48 0 2.1Z';
 const pair=path=>[8.55,15.45].map(x=>`<path transform="translate(${x} 10.85)" d="${path}" fill="#fff" stroke="none"/>`).join('');
 const grin='<path d="M10.5 14Q12 16.2 13.5 14" stroke-width="1.08"/>';
 const poses=[
  ['smile',-9,'<path d="M7.6 11.9 Q9 9.5 10.4 11.9 M13.6 11.9 Q15 9.5 16.4 11.9"/>'+grin],
  ['wink',-10,'<path d="M8.45 9.6v2.2" stroke-width="1.85"/><path d="M16.85 9.65l-2.7 1.55 2.8.65"/>'+grin],
  ['surprise',3,'<g fill="#fff" stroke="none"><ellipse cx="8.5" cy="10.5" rx="1.35" ry="1.92"/><ellipse cx="15.5" cy="10.5" rx="1.35" ry="1.92"/></g><circle cx="12" cy="15" r="1.32" stroke-width="1.05"/>'],
  ['kitty',-6,'<path d="M7.1 10.7q1.4 1.65 2.8 0m4.2 0q1.4 1.65 2.8 0"/><path d="M9.8 13.9q.65 2.4 2.2.45 1.55 1.95 2.2-.45" stroke-width="1.03"/>'],
  ['stars',7,pair(sparkle)+'<path d="M10.45 14.2h3.1q-1.55 4.05-3.1 0" fill="#fff" stroke-width=".75"/>'],
  ['laugh',-8,'<path d="M7.35 9.3l2.7 1.7-2.7 1.1m9.3-2.8-2.7 1.7 2.7 1.1"/><path d="M10 13.9h4c-.2 3.65-3.8 3.65-4 0Z" fill="#fff" stroke-width=".7"/>'],
  ['hearts',5,pair(heart)+grin]
 ];
 star.insertAdjacentHTML('beforebegin',`
  <g class="brandSmile" stroke="#fff" stroke-width="1.3">
   ${poses.map(([name,,paths])=>`<g data-pose="${name}">${paths}</g>`).join('')}
   <path class="brandBlush" d="M5.75 13.75l1.6-.24m9.3 0 1.6.24" stroke="#ff91a9"/>
  </g>
  <g class="brandSpark"><circle class="citrusPith" cx="19" cy="4" r="6.15" fill="#fffdf6" stroke="none"/></g>`);
 // Keep the cream disc and the motif together during the hover animation.
 star.classList.remove('brandSpark');
 star.previousElementSibling.append(star);
 const smile=button.querySelector('.brandSmile'),faces=smile.querySelectorAll('[data-pose]');
 const badge=star.getAttribute('d'),blush=smile.querySelector('.brandBlush');
 function emblem(){
  const theme=window.NovaTheme,on=theme&&theme.id!=='sky';
  const sea=theme?.id==='surf';
  star.setAttribute('d',on?theme.motif(sea?'shell':theme.id,19,4,5.8):badge);
  star.setAttribute('fill-rule','evenodd');
  star.setAttribute('stroke',on?'none':'#ff708d');
  star.setAttribute('fill',sea?theme.colors.gold:on?theme.colors.pink:'#ff708d');
  blush.setAttribute('stroke',on?theme.colors.gold:'#ff91a9');
  for(const eye of smile.querySelectorAll('[data-pose="stars"] path[transform]')){
   eye.setAttribute('fill-rule','evenodd');
   eye.setAttribute('d',on&&theme.id!=='citrus'?theme.motif(sea?'starfish':theme.id,0,0,2.5):sparkle)
  }
 }
 emblem();window.addEventListener('nova-theme',emblem);
 // Keep both expressions on the same gaze, including halfway through a glance.
 const gaze=button.querySelector('.brandGaze');
 const features=document.createElementNS('http://www.w3.org/2000/svg','g');
 features.classList.add('brandFeatures');
 gaze.before(features);
 features.append(gaze,smile);
 let pose=faces.length-1;
 function nextPose(){
  faces[pose].classList.remove('visible');
  pose=(pose+1)%faces.length;
  faces[pose].classList.add('visible');
  smile.style.setProperty('--face-tilt',poses[pose][1]+'deg')
 }
 // Change expression while its layer is invisible. Idle animation is stopped
 // during play and on low quality, so this needs no separate clock.
 nextPose();
 smile.addEventListener('animationiteration',e=>{
  if(e.target===smile&&e.animationName==='brandSmile')nextPose()
 });

 // Once the icon has covered the face, cue the next pose for pointer leave.
 // Rewind within this iteration so a brief pass can reverse without a jump.
 button.addEventListener('transitionend',e=>{
  if(e.target!==button||e.propertyName!=='--brand-rest'||
     !button.matches('.pointing,:focus-visible,:active'))return;
  nextPose();
  for(const a of features.getAnimations({subtree:true})){
   if(a.animationName!=='brandSmile'&&a.animationName!=='brandBlink')continue;
   const timing=a.effect.getComputedTiming();
   a.currentTime=timing.currentIteration*timing.duration
  }
 });

 // Touch gets the pressed state without emulating a sticky mouse hover.
 function point(e){
  if(e.pointerType==='touch')return;
  button.classList.add('pointing');
  // With transitions disabled the face is already completely hidden.
  if(document.body.classList.contains('reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches)nextPose()
 }
 function relax(){button.classList.remove('pointing')}
 button.addEventListener('pointerenter',point);
 button.addEventListener('pointerleave',relax);
 button.addEventListener('pointercancel',relax);
 window.addEventListener('blur',relax);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)relax()});
})();

// The header owns a small, independent copy of the lettering. Animate its
// inner groups so the record transition can still move the entire name.
(()=>{
 const root=document.getElementById('root'),wrap=document.getElementById('wrap');
 const cn=document.querySelector('#brand .roundType svg');
 const en=document.querySelector('#brand .brandName svg');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 if(!cn||!en)return;
 function mount(node,x,y){
  const group=document.createElementNS(cn.namespaceURI,'g');
  node.before(group);group.append(node);
  group.style.transformOrigin=x+'px '+y+'px';
  return group
 }
 const characters=[...cn.children].map((g,i)=>mount(g,[50,122,196,306][i],i===1?51:87));
 const letters=[...en.querySelectorAll(':scope > g > *')].map((g,i)=>
  mount(g,[39,113,166,225,315,390,451,514][i],92));
 const glint=en.lastElementChild;
 glint.style.transformOrigin='417px 21px';
 const busy=new Set();
 let timer,enabled=false,page;
 const ease='cubic-bezier(.35,0,.26,1)';
 function play(node,keys,delay,duration){
  const a=node.animate(keys,{delay,duration});
  busy.add(a);
  a.onfinish=a.oncancel=()=>busy.delete(a)
 }
 function bounce(node,delay,h,tilt){
  const pose=(offset,y,k,angle,easing=ease)=>({
   offset,easing,transform:'translateY('+y+'px) rotate('+angle+'deg) scale('+(1/k)+','+k+')'
  });
  play(node,[
   pose(0,0,1,0),pose(.15,1,.925,-tilt*.38,'cubic-bezier(.2,.68,.28,1)'),
   pose(.43,-h,1.065,tilt,'cubic-bezier(.48,0,.82,.38)'),
   pose(.68,1,.924,-tilt*.34),pose(.83,-h*.14,1.024,tilt*.12),pose(1,0,1,0)
  ],delay,580)
 }
 function accent(node,delay,large){
  const star=node===glint,t=window.NovaTheme;
  const season=t&&t.id!=='sky'?t.colors:null;
  const ink=season?.ink??(star?'#252530':'#25252e'),pink=season?.pink??'#ff708d';
  const pose=(offset,y,k,r,color)=>({
   offset,easing:ease,[star?'fill':'color']:color,
   transform:'translateY('+y+'px) rotate('+r+'deg) scale('+k+')'
  });
  play(node,[
   pose(0,0,1,0,ink),pose(.15,3,.77,star?-17:0,pink),
   pose(.44,-(star?15:22)*(large?1.25:1),star?1.55:1.25,star?(t?.id==='surf'?10:62):0,star?(season?.gold??'#ffb945'):pink),
   pose(.72,2,.9,star?(season?-10:99):0,pink),pose(.87,-2,1.08,star?(season?4:87):0,ink),
   pose(1,0,1,star&&!season?90:0,ink)
  ],delay,640)
 }
 function wave(reverse=false,hover=false){
  if(!enabled||busy.size)return;
  const english=page!=='home';
  const glyphs=english?characters.concat(letters):characters.slice();
  if(reverse)glyphs.reverse();
  let delay=0;
  for(const node of glyphs){
   const i=characters.indexOf(node),latin=i<0;
   if(node===characters[1])accent(node,delay,hover);
   else bounce(node,delay,(latin?15:12)*(hover?1.45:1),((latin?letters.indexOf(node):i)%2?1:-1)*(hover?6:4));
   if(node===letters[5])accent(glint,delay+28,hover);
   delay+=latin?47:77
  }
 }
 function schedule(delay){
  clearTimeout(timer);
  if(enabled)timer=setTimeout(()=>{
   if(busy.size){schedule(240);return}
   wave();schedule(7300)
  },delay)
 }
 function sync(){
  const active=!document.hidden&&!motion.matches&&!document.body.classList.contains('reduce')&&
   !root.hidden&&!root.inert&&!wrap.inert&&!document.documentElement.classList.contains('opening');
  const next=document.body.dataset.page;
  if(active===enabled&&next===page)return;
  enabled=active;page=next;
  if(!active){for(const a of busy)a.cancel();busy.clear()}
  schedule(document.body.classList.contains('crossing')?400:190)
 }
 for(const svg of [cn,en]){
  svg.parentElement.addEventListener('pointerenter',e=>{
   if(e.pointerType==='touch'||!enabled)return;
   wave(svg===en,true);schedule(7300)
  })
 }
 const observer=new MutationObserver(sync);
 observer.observe(document.body,{attributeFilter:['class','data-page']});
 observer.observe(root,{attributeFilter:['hidden','inert']});
 observer.observe(wrap,{attributeFilter:['inert']});
 document.addEventListener('visibilitychange',sync);
 motion.addEventListener('change',sync);
 sync()
})();
