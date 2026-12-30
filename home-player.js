'use strict';
const HomePlayer=(()=>{
 let ids=null,savedIds=null,repeat=false,history=[],forward=[],syncRail;
 const btn=(cls,label,icon)=>{
  const el=tag('button','',cls);el.title=label;el.setAttribute('aria-label',label);el.innerHTML=svg(icon);return el
 };
 function tracks(keys=ids){
  if(!keys)return library;
  const map=new Map(library.map(s=>[s.id,s])),pool=[...new Set(keys.map(id=>map.get(window.NovaCloud?.canonicalId(id)||id)).filter(Boolean))];
  return pool.length?pool:library
 }
 function pick(candidate,opening=false){
  const pool=tracks();
  if(opening&&repeat){
   const id=get('homeTrack','');candidate=pool.find(s=>s.id===(window.NovaCloud?.canonicalId(id)||id))||candidate
  }
  return pool.find(s=>s.id===candidate?.id)||pool[0]
 }
 function refresh(){
  const a=$('pauseTrack'),paused=Radio.paused;
  $('now').title=isOpen()?'收起播放器':'展开播放器';
  a.title=paused?'继续播放':'暂停';a.setAttribute('aria-label',a.title);
  a.innerHTML=svg(paused?'play':'pause');
  $('loopOne').setAttribute('aria-pressed',String(repeat));
  $('loopOne').title=repeat?'关闭单曲循环':'开启单曲循环';
  $('prevTrack').disabled=$('nextTrack').disabled=tracks().length<2;
  if(song&&screenId==='home'&&repeat)store('homeTrack',song.id);
  if(!$('mixEditor').hidden){
   for(const row of $('mixRows').children)row.classList.toggle('isCurrent',row.dataset.id===song?.id)
  }
 }
 function remember(s){
  if(s){history.push(s.id);if(history.length>64)history.shift()}
  forward=[]
 }
 function play(s,start=true){
  if(!s)return;
  if(s!==song)radioChanged(s);
  if(start)listen(true)
 }
 function step(dir){
  const pool=tracks(),index=pool.indexOf(song);
  if(pool.length<2)return;
  const from=dir<0?history:forward,to=dir<0?forward:history;
  let target;
  while(from.length&&!target){
   const id=from.pop();target=pool.find(s=>s.id===id&&s!==song)
  }
  if(song)to.push(song.id);
  if(to.length>64)to.shift();
  play(target||pool[(index+dir+pool.length)%pool.length])
 }
 function update(pool,useAll=false){
  if(!pool.length)return;
  const old=tracks(),index=old.indexOf(song);
  ids=useAll?null:pool.map(s=>s.id);
  if(ids){savedIds=ids;store('homeQueue',ids)}
  store('homeUseAll',useAll);
  history=[];forward=[];
  Radio.queueChanged();
  if(!pool.includes(song))play(pool[Math.max(0,index)%pool.length],!Radio.paused);
  renderRows();refresh()
 }
 function renderRows(){
  const list=$('mixRows'),y=list.scrollTop,pool=tracks(),active=new Set(pool);
  const order=[...pool,...library.filter(s=>!active.has(s))];
  $('mixHeading').textContent=ids?'我的歌单':'全部曲目';
  $('mixSize').textContent=ids?pool.length+' / '+library.length:library.length+' 首';
  const mode=$('allTracks');
  mode.querySelector('span').textContent=ids?'全部曲目':'我的歌单';
  mode.title=ids?'切换到全部曲目，保留我的歌单':'切换到我的歌单，可勾选和调序';
  const rows=document.createDocumentFragment();
  for(const [i,s] of order.entries()){
   const row=tag('div','','mixRow'),included=active.has(s);
   row.dataset.id=s.id;row.classList.toggle('isCurrent',s===song);row.classList.toggle('excluded',!included);
   const title=tag('button','','mixTitleButton'),pic=new Image();
   pic.alt='';pic.loading='lazy';jacket(pic,s);
   title.append(pic,tag('span',s.title));title.title=(included?'播放 ':'加入并播放 ')+s.title;
   title.onclick=()=>{
    if(!included)update([...pool,s]);
    if(song!==s)remember(song);
    play(s);refresh()
   };
   row.append(title);
   if(!ids){
    const icon=tag('i','');icon.innerHTML=svg('play');title.append(icon);
    rows.append(row);continue
   }
   if(included)for(const dir of [-1,1]){
    const move=btn(dir<0?'mixUp':'mixDown',(dir<0?'上移 ':'下移 ')+s.title,'down');
    move.disabled=!pool[i+dir];
    move.onclick=()=>{
     const next=pool.slice();[next[i],next[i+dir]]=[next[i+dir],next[i]];
     update(next);list.children[i+dir]?.scrollIntoView({block:'nearest'})
    };
    row.append(move)
   }
   const toggle=btn('mixToggle',(included?'移出歌单 ':'加入歌单 ')+s.title,included?'check':'plus');
   toggle.setAttribute('aria-pressed',String(included));toggle.disabled=included&&pool.length===1;
   if(toggle.disabled)toggle.title='请至少保留一首歌';
   toggle.onclick=()=>update(included?pool.filter(v=>v!==s):[...pool,s]);
   row.append(toggle);rows.append(row)
  }
  list.replaceChildren(rows);list.scrollTop=y;syncRail()
 }
 function showCurrent(){
  $('mixRows').querySelector('.isCurrent')?.scrollIntoView({block:'nearest',behavior:'instant'});
  syncRail()
 }

 // Independent title and button poses in the 1440 × 810 menu. The phone
 // build substitutes landing coordinates for its larger touch targets.
 const [tx,ty,ts,bx,by,bs]=[-184,-90,.59,110,-257,.715];
 const pose=(x,y,angle,s)=>'translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+s+')';
 const title=pose(tx,ty,-3,ts),button=pose(bx,by,0,bs);
 let queueOpen=false,compact=false,foldAfterQueue=false;
 const queueClips=[],copyClips=[];
 const out='cubic-bezier(.29,.03,.21,1)',settling='cubic-bezier(.33,0,.28,1)';
 function clearMotion(list){
  for(const a of list){a.onfinish=null;a.cancel()}
  list.length=0
 }
 function spring(list,open,setup,finish){
  if(config.reduced){finish();return}
  if(list.length&&(open?list[0].currentTime>=550:list[0].currentTime<=0)){finish();return}
  if(!list.length){
   setup((el,frames)=>{
    const clip=el.animate(frames,{duration:550,fill:'both'});
    if(!open)clip.currentTime=550;
    list.push(clip)
   });
   list[0].onfinish=finish
  }
  // Reverse the running timeline on a second tap, including during the lift.
  for(const a of list){a.playbackRate=open?1:-1.16;a.play()}
 }
 // Sample the desktop arc once. The button leaves to the right, then turns
 // upwards after the title clears it. The browser runs and reverses the path.
 function desktopArc(){
  const frames=[{transform:pose(0,0,0,1),offset:0}];
  for(let i=0;i<=24;i++){
   const p=i/24,t=p*p*(3-2*p),u=1-t;
   const x=3*u*u*t*64+3*u*t*t*(bx+41)+t*t*t*(bx+3);
   const y=-3*u*u*t*9+3*u*t*t*(by+94)+t*t*t*(by-8);
   const bend=Math.sin(t*Math.PI);
   frames.push({offset:.055+p*.705,transform:pose(x,y,4.5*bend-1.6*t,1+(bs-1.015)*t+.025*bend)})
  }
  frames.at(-1).easing=settling;
  frames.push({transform:button,offset:1});
  return frames
 }
 const arc=window.NovaMobile?null:desktopArc();
 function moveCopy(open){
  if(open===compact)return;
  compact=open;
  // With motion reduced, the desktop keeps both elements on a single
  // static scale. Touch devices always retain the larger Start target.
  if(open)$('homeCopy').style.setProperty('--queue-button',config.reduced&&!window.NovaMobile?pose(bx+15,by,0,ts):button);
  spring(copyClips,open,move=>{
   // The title leads and tilts into its new spot. Keep the live letter bounce.
   move($('logo'),[
    {transform:'translate3d(0,0,0) rotate(-3deg) scale(1)',easing:out},
    {transform:pose(tx-7,ty-12,-6,ts-.015),offset:.55,easing:settling},
    {transform:title,offset:.83},
    {transform:title}
   ]);
   move($('homeNav'),arc||[
    {transform:'translate3d(0,0,0) rotate(0deg) scale(1)'},
    {transform:'translate3d(0,0,0) rotate(0deg) scale(1)',offset:.08,easing:'cubic-bezier(.36,0,.55,.70)'},
    {transform:pose(Math.round(bx*.79),Math.round(by*.427),5,.87),offset:.37,easing:'cubic-bezier(.27,.69,.32,1)'},
    {transform:pose(bx+3,by-8,-2,bs-.015),offset:.72,easing:settling},
    {transform:button}
   ]);
   Expression.burst()
  },()=>{
   clearMotion(copyClips);
   $('homeCopy').classList.toggle('queueOpen',compact)
  })
 }
 function finishQueue(){
  clearMotion(queueClips);
  $('mixEditor').hidden=!queueOpen;
  if(foldAfterQueue){foldAfterQueue=false;morph(false)}
 }
 function edit(open,instant=false){
  if(open&&motion.length)settle();
  const editor=$('mixEditor'),panel=$('mixPanel');
  moveCopy(open);
  const changed=open!==queueOpen;
  queueOpen=open;
  $('editQueue').setAttribute('aria-expanded',String(open));
  editor.inert=!open;
  if(open&&editor.hidden){editor.hidden=false;renderRows();showCurrent()}
  if(instant){finishQueue();return}
  if(!changed)return;
  spring(queueClips,open,move=>{
   // The transport row stays put while the list opens behind the moving button.
   // Only the paper stretches. Don't rasterize the entire list through an
   // animated rounded mask or change the size of any text as it appears.
   const shell=$('mixShell'),h=panel.offsetHeight||1;
   const style=getComputedStyle(panel);
   const collapsed=panel.querySelector('.mixTransport').offsetHeight+parseFloat(style.paddingTop)+parseFloat(style.paddingBottom);
   if(!window.NovaMobile){
    // The desktop paper grows from its lower edge without flattening the
    // rounded caps. Its isolated background never reflows the row controls.
    const paper=(height,radius,offset,easing='linear')=>({
     height:height+'px',top:(h-height/2)+'px',borderRadius:radius+'px',offset,easing
    });
    move(shell,[paper(collapsed,42,0),paper(collapsed,42,.20,settling),
     paper(h+4,29,.81,settling),paper(h,30,1)]);
    const folded='inset(100% 0 0 0)',visible='inset(0 0 0 0)';
    move(editor,[{clipPath:folded,opacity:0},{clipPath:folded,opacity:0,offset:.26,easing:settling},
     {clipPath:visible,opacity:1,offset:.84},{clipPath:visible,opacity:1}]);
    move(editor.querySelector('.mixTitle'),[
     {opacity:0,transform:'translateY(10px)'},{opacity:0,transform:'translateY(10px)',offset:.6,easing:out},
     {opacity:1,transform:'translateY(-1px)',offset:.86,easing:settling},{opacity:1,transform:'none'}]);
    return
   }
   const closed='translate(-50%,-50%) scaleY('+Math.min(1,collapsed/h)+')';
   const full='translate(-50%,-50%) scaleY(1)';
   move(shell,[{transform:closed},{transform:closed,offset:.18,easing:settling},
    {transform:full,offset:.83},{transform:full}]);
   move(editor,[{opacity:0,transform:'translate3d(0,35px,0)'},
    {opacity:0,transform:'translate3d(0,35px,0)',offset:.55,easing:out},
    {opacity:1,transform:'translate3d(0,0,0)',offset:.94},
    {opacity:1,transform:'translate3d(0,0,0)'}]);
  },finishQueue)
 }
 const isOpen=()=>$('now').getAttribute('aria-expanded')==='true';
 let motion=[];
 function settle(){
  for(const a of motion){a.onfinish=null;a.cancel()}
  motion=[];$('now').classList.remove('folding');
  if(!isOpen()){edit(false,true);$('mixPanel').hidden=true}
 }
 function morph(open,instant=false){
  const panel=$('mixPanel'),trigger=$('now');
  if(panel.hidden&&!open)return;
  const wasFolding=foldAfterQueue;
  foldAfterQueue=false;
  trigger.setAttribute('aria-expanded',String(open));
  trigger.title=open?'收起播放器':'展开播放器';
  trigger.classList.toggle('folding',!open);
  panel.inert=!open;
  if(!instant&&!config.reduced&&queueClips.length&&(!open||wasFolding)){
   // Reversing an unfinished list is continuous. Expanding it to full
   // height just to start the arrow fold would introduce a one-frame jump.
   foldAfterQueue=!open;
   edit(open);
   return
  }
  if(queueClips.length)finishQueue();
  moveCopy(open&&queueOpen);
  if(open){panel.hidden=false;refresh()}
  if(instant||config.reduced){settle();return}
  const fresh=!motion.length;
  if(fresh){
   // Measure in the scaled game layout. The arrow moves with the current title.
   const p=panel.getBoundingClientRect(),r=trigger.querySelector(':scope > i').getBoundingClientRect();
   const w=panel.offsetWidth,h=panel.offsetHeight,s=p.width/w;
   const dx=(r.left+r.width/2-p.left-p.width/2)/s,dy=(r.top+r.height/2-p.top-p.height/2)/s;
   const play=(el,frames)=>motion.push(el.animate(frames,{duration:470,easing:'linear',fill:'both'}));
   const shell=(width,height,x,y,offset,easing)=>({
    width:width+'px',height:height+'px',translate:x+'px '+y+'px',offset,easing
   });
   play($('mixShell'),[
    shell(34,34,dx,dy,0,'cubic-bezier(.36,0,.74,.42)'),
    shell(50,45,dx*.87,dy-31,.22,'cubic-bezier(.22,.82,.31,1)'),
    shell(w+8,h+2,0,-3,.76,'ease-in-out'),
    shell(w,h,0,0,1,'linear')
   ]);
   // Unfold from the pause key outwards without stretching any of the icons.
   [...panel.querySelectorAll('.mixTransport button')].forEach((b,i)=>{
    const d=i-2,appear=.34+Math.abs(d)*.075+Math.min(.14,Math.abs(dx)/3400);
    play(b,[
     {opacity:0,translate:-d*45+'px 6px',scale:.58,offset:0},
     {opacity:0,translate:-d*45+'px 6px',scale:.58,offset:appear,easing:'cubic-bezier(.2,.74,.21,1)'},
     {opacity:1,translate:d*1.4+'px -2px',scale:1.055,offset:.74+Math.abs(d)*.05},
     {opacity:1,translate:'0 0',scale:1}
    ])
   });
   if(!$('mixEditor').hidden)play($('mixEditor'),[
    {opacity:0,translate:'0 12px',offset:0},{opacity:0,translate:'0 12px',offset:.65},{opacity:1,translate:'0 0'}
   ]);
   motion[0].onfinish=settle
  }
  // Reversing the same timeline also handles a second click during the spring.
  for(const a of motion){
   if(!open&&fresh)a.currentTime=470;
   a.playbackRate=open?1:-1.32;
   a.play()
  }
 }
 function close(){if(isOpen())morph(false)}
 function toggle(){
  if(screenId!=='home'||!song||frame||lock)return;
  morph(!isOpen())
 }
 function init(){
  const styles=$('homeCopy').style;
  styles.setProperty('--queue-title',title);
  const shell=tag('i','');shell.id='mixShell';shell.setAttribute('aria-hidden','true');$('mixPanel').prepend(shell);
  const saved=get('homeQueue',null);
  if(Array.isArray(saved)&&saved.length)savedIds=[...new Set(saved.filter(v=>typeof v==='string'))];
  if(!get('homeUseAll',false))ids=savedIds;
  syncRail=bindScrollRail($('mixRows'),$('mixScroll'));
  repeat=get('homeRepeat',false)===true;
  $('prevTrack').onclick=()=>step(-1);$('nextTrack').onclick=()=>step(1);
  $('pauseTrack').onclick=()=>listen();
  $('loopOne').onclick=()=>{repeat=!repeat;store('homeRepeat',repeat);Radio.queueChanged();refresh()};
  $('editQueue').onclick=()=>edit(!queueOpen);
  $('foldMix').onclick=()=>edit(false);
  $('allTracks').onclick=()=>{
   if(ids)update(library,true);else update(tracks(savedIds));
   showCurrent();
   anim($('allTracks').querySelector('i'),[{transform:'rotate(0)'},{transform:'rotate(180deg)'}],310)
  };
  $('mixPanel').addEventListener('click',e=>{if(e.target.closest('button:enabled'))sound(0)},true);
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('#now,#mixPanel,#homeNav'))close()},true)
 }
 function key(e){
  if(!isOpen())return false;
  if(e.code==='Escape'){e.preventDefault();close();$('now').focus();return true}
  if(e.target.closest('#mixPanel,#now')&&['Space','Enter'].includes(e.code))return true;
  if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();step(e.code==='ArrowLeft'?-1:1);return true}
  return false
 }
 return {init,refresh,pick,tracks,remember,toggle,close:()=>morph(false,true),key,get custom(){return !!ids},get repeat(){return repeat}}
})();
