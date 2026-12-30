'use strict';
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)];
const icons={
 swap:'<path d="M3 7h17l-4-4M21 17H4l4 4"/>',
 skip:'<path d="M5 5.7v12.6q0 1.6 1.4.7l9-6q1.4-1 0-2l-9-6q-1.4-.9-1.4.7" stroke="currentColor" fill="currentColor"/><path d="M19.5 4.7v14.6" stroke-width="2.7"/>',
 queue:'<path d="M3 5h17M3 11h8M3 17h6m7 .5V10l5 1"/><ellipse cx="13.7" cy="18" rx="2.3" ry="2" fill="currentColor"/>',
 repeatOne:'<path d="M3 11V9a4 4 0 0 1 4-4h12m-2.5-2.5L19 5l-2.5 2.5M21 13v2a4 4 0 0 1-4 4H5m2.5-2.5L5 19l2.5 2.5M10.6 10l1.9-1v6"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',check:'<path d="m4.5 12 5 5 10-10"/>',
 order:'<path d="M3 5h9M3 11h6M3 17h3"/><path class="direction" d="M18 4v16m-4-4 4 4 4-4"/>',
 down:'<path d="M12 4v16m-6-6 6 6 6-6"/>',
 songTitle:'<path d="M9 17V5l11-2v12M9 9l11-2"/><ellipse cx="6" cy="17" rx="3" ry="2.6" fill="currentColor"/><ellipse cx="17" cy="15" rx="3" ry="2.6" fill="currentColor"/>',
 bars:'<path d="M4 19v-4m7 4V9m7 10V4" stroke-width="4"/>',
 back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 sound:'<path d="M3 9v6h4l5 4V5L7 9zM16 9q3 3 0 6M19 6q6 6 0 12"/>',
 mute:'<path d="M3 9v6h4l5 4V5L7 9zM16 9l6 6m0-6-6 6"/>',
 prefs:'<circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="12" r="3"/>'+Array.from({length:8},(_,i)=>'<path transform="rotate('+i*45+' 12 12)" stroke-width="3.3" d="M12 4V2"/>').join(''),
 play:'<path fill="currentColor" d="M6 4.9Q6 3.1 7.8 4L19 11q1.6 1 0 2L7.8 20Q6 21 6 19z"/>',
 pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',fast:'<path d="m5 6 6 6-6 6m8-12 6 6-6 6"/>',
 import:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v3q0 3 3 3h10q3 0 3-3v-3"/>',
 guide:'<path d="M12 6Q8.4 3 3 5v14q5.4-2 9 1 4-3 9-1V5q-5.2-2-9 1v14"/><path d="M6.5 9h2m-2 4h2"/>',
 shuffle:'<path d="M3 18h1.5c6 0 7-12 13-12H21m-3-3 3 3-3 3M3 6h1.5q2.5 0 4.4 2.6M13.1 15.4Q15 18 17.5 18H21m-3-3 3 3-3 3"/>',
 refresh:'<path d="M4 10a8.2 8.2 0 1 1 1.5 7M4 4v6h6"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.2"/><path d="m16 16 5 5"/>',
 auto:'<path d="M12 3v3M5 7h14q2 0 2 2v8q0 2-2 2H5q-2 0-2-2V9q0-2 2-2ZM8 12v2m8-2v2"/><circle cx="12" cy="3" r="1"/>',
 star:'<path d="M12 2l2.9 6.4 7.1.9-5.2 4.8 1.5 7-6.3-3.5-6.3 3.5 1.5-7L2 9.3l7.1-.9Z" fill="currentColor"/>',
 brand:'<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><circle class="brandRim" cx="12" cy="12" r="11" stroke-width="1.1" stroke-dasharray="32 2.56" stroke-dashoffset="-1.5"/><g class="brandGaze"><path d="M9.25 11L9.25 12L9.25 13M14.75 11L14.75 13" stroke="#fff" stroke-width="1.6"/></g><path class="brandSpark" d="M19 -.8Q19 4 24 4Q19 4 19 9Q19 4 14 4Q19 4 19 -.8" stroke="#ff708d" fill="#ff708d"/>'
};
function svg(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.15" aria-hidden="true">'+icons[n]+'</svg>'}
all('[data-i]').forEach(x=>x.innerHTML=svg(x.dataset.i));
function tag(n,t,cls){const a=document.createElement(n);a.textContent=t;if(cls)a.className=cls;return a}
function resize(){const s=Math.min(innerWidth/1440,innerHeight/810);$('wrap').style.transform='translate('+(innerWidth-1440*s)/2+'px,'+(innerHeight-810*s)/2+'px) scale('+s+')'}
window.addEventListener('resize',resize);resize();
const ipc=window.chrome?.webview,wait=new Map();let serial=0;
ipc?.addEventListener('message',({data:{rid,value,error}})=>{let p=wait.get(rid);if(!p)return;wait.delete(rid);if(error)p.reject(new Error(error));else p.resolve(value)});
function request(op,values={}){return new Promise((resolve,reject)=>{if(!ipc)return reject(new Error('请使用 NotaNova.exe 打开游戏'));const rid=++serial;wait.set(rid,{resolve,reject});ipc.postMessage({op,rid,...values})})}
function get(k,fallback){try{return JSON.parse(localStorage.getItem('nn.'+k))??fallback}catch{return fallback}}
function store(k,v){try{localStorage.setItem('nn.'+k,JSON.stringify(v))}catch{notice('本地存储空间不足，未能保存')}}
const defaults={music:.82,hit:.48,ui:.5,speed:1,offset:0,quality:matchMedia('(prefers-reduced-motion: reduce)').matches?'low':'high',fps:0,mute:false};
let config={...defaults,...get('config',{})},library=[],shown=[],song,screenId='home',previous='home',modalOK=null,lock=false,notifyTimer,frame=null,lastAuto=false;
if(!get('config',{}).quality&&config.reduced)config.quality='low';
const renderLevels=[['low','流畅'],['medium','标准'],['high','高清']];
const frameRates=[[0,'自动'],...[30,60,90,120,144].map(f=>[f,String(f)]),[-1,'无上限']];
function notice(s,d=2900){clearTimeout(notifyTimer);$('toast').hidden=false;$('toast').textContent=s;notifyTimer=setTimeout(()=>$('toast').hidden=true,d)}
function modal(title,txt,accept,ok){const p=$('prompt');p.querySelector('h2').textContent=title;p.querySelector('p').textContent=txt;$('yes').textContent=accept;modalOK=ok;p.showModal();$('no').focus();anim(p,[{transform:'scale(.92)',opacity:0},{transform:'scale(1)',opacity:1}],245)}
$('no').onclick=()=>$('prompt').close();$('yes').onclick=()=>{$('prompt').close();modalOK?.()};
function anim(el,frames,ms=380,easing='cubic-bezier(.19,.84,.2,1)',delay=0){if(config.reduced||!el)return;return el.animate(frames,{duration:ms,delay,easing,fill:'backwards'})}
let sceneAudio,tapPreview;
function prepareTap(){
 const ac=sceneAudio??=new AudioContext();
 return tapPreview??=NovaHits.load(ac,0)
}
async function previewTap(){
 const sample=await prepareTap();
 if(config.mute||!config.hit||screenId!=='settings')return;
 const level=sceneAudio.createGain();level.gain.value=config.hit;level.connect(sceneAudio.destination);
 const src=NovaHits.strike(sceneAudio,level,sample,0,sceneAudio.currentTime);
 src.onended=()=>{src.disconnect();level.disconnect()}
}
function sound(k=0){
 if(config.mute||!config.ui&&k!==4||k===4&&!config.hit)return;
 try{let ac=sceneAudio??=new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{});
 if(k===4){previewTap().catch(()=>{});return}
  let freqs=[[690],[527,789],[544,368],[738,880,1108]][k];
 freqs.forEach((freq,i)=>{const time=ac.currentTime+i*.055,g=ac.createGain(),o=ac.createOscillator();o.frequency.setValueAtTime(freq*1.13,time);o.frequency.exponentialRampToValueAtTime(freq,time+.028);
 g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(config.ui*.119+.0001,time+.006);g.gain.exponentialRampToValueAtTime(.0001,time+.147);o.connect(g);g.connect(ac.destination);o.start(time);o.stop(time+.16)})}catch{}
}
function applyQuality(){
 const tiers=!window.NovaMobile?{
  low:{sky:720,fx:864,result:720,particles:24,start:5},
  medium:{sky:1000,fx:1248,result:960,particles:42,start:8},
  high:{sky:1280,fx:1728,result:1280,particles:64,start:11}
 }:{
  low:{sky:600,fx:640,result:640,particles:18,start:5},
  medium:{sky:800,fx:800,result:800,particles:32,start:8},
  high:{sky:1000,fx:1024,result:1120,particles:48,start:11}
 };
 const level=tiers[config.quality];
 document.body.dataset.quality=config.quality;
 for(const [id,w,h] of [['universe',level.sky,730/800],['staff',level.result,.7],['chimes',level.result,.7]]){
  const canvas=$(id);
  if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*h)}
 }
 Sparks.quality(level)
}
function prefs(){
 if(!renderLevels.some(([v])=>v===config.quality))config.quality=defaults.quality;
 if(!frameRates.some(([v])=>v===config.fps))config.fps=0;
 config.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 applyQuality();
 if(![0,720,1080,1440,2160].includes(config.resolution))config.resolution=0;
 document.body.classList.toggle('reduce',config.reduced);$('sound').innerHTML=svg(config.mute?'mute':'sound');$('sound').title=config.mute?'取消静音':'静音';Radio.volume();Encore.volume();window.CloudRadio?.volume();store('config',config)
}
let timer,previewPaused=false;
function previewIcon(){
 document.body.classList.toggle('listening',!Radio.paused);
 $('sample').innerHTML=svg(Radio.paused?'play':'pause');
 HomePlayer.refresh()
}
function radioChanged(s){
 if(screenId!=='home'||frame)return;
 if(!window.NovaMobile)JacketTint.prime(s);
 song=s;ticker();Sparks.around($('eq'),18,10,44);
 anim($('nowText'),[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],455)
}
function stop(immediate=false){clearTimeout(timer);Radio.pause(immediate)}
function listen(always=false){
 if(!song)return;
 if(!always&&!Radio.paused){previewPaused=true;stop();return}
 previewPaused=false;Radio.play(song,{home:screenId==='home'})
}
function queuePreview(force=false){
 clearTimeout(timer);
 if(force)previewPaused=false;
 if(previewPaused||!song||frame)return;
 if(!Radio.paused&&Radio.id===song.id)return;
 timer=setTimeout(()=>{if(screenId==='library'&&shown.length&&!frame&&!lock)listen(true)},118)
}
let nav=-1;
function go(to,backward=false){
 if(frame)return;
 if(screenId==='online'&&to!=='online')window.NovaCloud?.leave();
 if(screenId==='results'&&to!=='settings'&&to!=='results')window.NovaVote?.hide();
 if(NovaOpening.active)NovaOpening.finish();
 finishShelf();
 HomePlayer.close();
 CatalogSort.close();
 const leavingStart=to==='library'&&screenId==='home'&&Launch.busy&&!config.reduced&&song;
 Launch.reset(leavingStart);Launch.postpone();let last=screenId;if(last==='results'&&to!=='results')Encore.stop();if(to==='settings')previous=last;
 const returning=last==='results'&&to==='library'?Encore.captureSleeve():null;
 screenId=to;document.body.dataset.page=to;document.activeElement?.blur();nav=-1;NovaArt.focus(0);
 const backButton=$('back');
 backButton.title=to==='home'?'退出游戏':'返回';
 backButton.setAttribute('aria-label',backButton.title);
 if(to==='home'&&song){song=HomePlayer.pick(song);ticker()}
 all('.page').forEach(x=>x.hidden=x.id!==to&&!(returning&&x.id==='results'));$('prefs').hidden=to==='settings';$('now').hidden=to!=='home'||!song;
 clearTimeout(timer);Radio.setHome(to==='home');if(to!=='library'&&to!=='home')stop();if(to==='home'&&song&&!previewPaused&&(Radio.paused||Radio.id!==song.id))listen(true)
 if(to==='home'&&(last!=='library'||config.reduced||!song||!shown.length)){$('home').classList.remove('returning');NovaArt.intro();$('home').classList.remove('enter');void $('home').offsetWidth;$('home').classList.add('enter')}
 if(to==='library'){resetWheel();if(last==='home')$('search').value='';drawList(true)}
 if(to==='settings'){fields();try{prepareTap()}catch{}}

 const targets=to==='library'?[$('album'),$('bar'),$('list')]:[...$(to).children];
 const moving=returning?Encore.returnToLibrary(returning):RecordTrip.begin(last,to);
 if(!moving||to==='home')Launch.releaseStart();
 if(!moving&&window.NovaMobile&&to==='library'){
  for(const el of [$('album'),$('catalog')])anim(el,[{transform:'translate3d(0,13px,0)',opacity:.42},{transform:'none',opacity:1}],245)
 }else if(!moving&&to!=='home'&&to!=='results')targets.forEach((el,j)=>anim(el,[{transform:'translate('+((backward?-1:1)*(45+j*15))+'px,14px) scale(.963)',opacity:0},{transform:'translate(-4px,0) scale(1.006)',opacity:1,offset:.7},{transform:'none'}],422+j*31,undefined,j*29));
 if(to==='results')Encore.open(last==='settings');
 if(to==='guide')for(const [i,c] of all('.lessons canvas').entries())Sparks.around(c,19,42,73,i*98);
 if(last!==to&&to!=='home'&&to!=='results')sound(backward?2:1)
}
function back(){
 if(frame)return;
 if(screenId==='online'){NovaCloud.back();return}
 if(screenId==='home')modal('退出诺·星球？','成绩和设置已保存在这台电脑上。','退出',()=>request('exit'));
 else if(screenId==='settings')go(previous,true);
 else if(screenId==='results'||screenId==='guide')go('library',true);
 else go('home',true)
}
// The host builds URLs from filenames. Keep the five existing profile IDs
// for scores, selection and playlists, without changing any of those URLs.
const profileIds={
 '6ce0ca8358729615ea327ccee2d0':'3d8e7b88fe5d5f6acba25e4e88f9', // MilK
 '139e877bb2aaa4b3499384ba8b4a':'82ef4a51c26474b3466044b0cfbf', // BBKKBKK
 '5e12dd72fc7c9a8c613389453f9d':'45bf134d4bd2ef85842d3ea66ef6', // Cheerio
 '2c411f0b4d0c7940820f0bfa8c96':'1d5a496e6010e7c5156132eefec5', // Credits
 'a5538bbc8282447c3ac054cb9456':'a97c6c18e6ebfe978303f798cf41'  // EnchantedLove
};
function byName(a,b){return (a.key==='MilK'?-1:0)-(b.key==='MilK'?-1:0)||a.title.localeCompare(b.title,'zh-CN')}
function finishShelf(){
 const panel=$('library');
 if(panel.classList.contains('prefetched')){
  panel.classList.remove('prefetched');panel.inert=false
 }
}
// Only exclude the original editor pairs. Imports and downloads have their
// own IDs, even if they have the same title. Keep the editable files intact.
const editorOnlyIds=new Set([
 '5e12dd72fc7c9a8c613389453f9d', // Cheerio
 '13230b58d0db3c47267c8ed5ed8e', // Desultory Signals
 '4a5e15995cee0f4f0307062c2d15', // RabbitHole
 'c4027a5c9b994f5398b3ad0d7c4b', // rainbow
 '76ef53efa3aa8e8a0972a8adf902'  // 666
]);
async function reload(want,report=false){
 // Leave old signed package bytes and update receipts unchanged. Correct only
 // the displayed credit of these releases, including offline downloads.
 const entries=await request('list');
 // The previous updater preserves players' Library and Songs. Bundled music
 // lives under site, which is also installed by 1.1.7's updater.
 const packaged=await fetch('bundled/catalog.json',{cache:'no-store'}).then(r=>r.json());
 const present=new Set(entries.filter(s=>!s.imported&&s.source==='editor').map(s=>s.id));
 for(const row of packaged){
  if(present.has(row.id))continue;
  for(const k of ['audio','chart','art','cover'])if(row[k])row[k]=new URL(row[k],document.baseURI).href;
  entries.push(row)
 }
 // A cached PC list can return before online.js registers the release IDs.
 if(document.readyState==='loading')await new Promise(done=>document.addEventListener('DOMContentLoaded',done,{once:true}));
 const available=entries.filter(s=>s.source!=='editor'||!editorOnlyIds.has(s.id))
  .map(s=>s.charter==='AUG6A'&&['B.B.K.K.B.K.K.','Credits','FlavorScape!','MilK','enchanted love','Fine Logic (full ver.)','Cheerio!','ラグトレイン（延误列车）'].includes(s.title)?{...s,charter:'AMG6A'}:s);
 const candidates=window.NovaCloud?.preferProjects?.(available)||available;
 const ids=new Set(candidates.map(s=>s.id));
 for(const s of candidates){
  const previousId=profileIds[s.id];
  if(s.source==='editor'&&previousId&&!ids.has(previousId))s.id=previousId
 }
 window.NovaCloud?.restoreScores(candidates);
 await window.NovaCloud?.cleanCopies?.();
 library=candidates.sort(byName);
 const id=want||song?.id||get('chosen','');song=library.find(x=>x.id===(window.NovaCloud?.canonicalId(id)||id))||library[0];
 if(screenId==='home')song=HomePlayer.pick(song,true);
 ticker();
 if(screenId==='library')drawList(true);
 else if(!window.NovaMobile&&screenId==='home'&&song)prepareLibrary();
 else if(window.NovaMobile&&screenId==='home'&&song&&library.length<=32){
  // Build a small offline shelf behind the opening. Spread first decodes
  // across turns and use the actual row images again on every return.
  const batch=library;
  setTimeout(async()=>{
   if(batch!==library||screenId!=='home'||frame||RecordTrip.active)return;
   $('library').inert=true;$('library').classList.add('prefetched');
   $('search').value='';drawList();
   jacket($('jacket'),song);JacketTint.select($('jacket'),song);
   const covers=Array.from($('list').querySelectorAll('img')).slice(0,8);
   for(const img of covers){
    if(batch!==library||screenId!=='home'||frame||RecordTrip.active)return;
    img.loading='eager';
    try{await img.decode()}catch{}
    await new Promise(requestAnimationFrame)
   }
   if(batch===library)finishShelf()
  },0)
 }
 if(screenId==='home'&&song&&!previewPaused&&!lock)listen(true);if(report)notice('曲库已更新，共 '+library.length+' 首')
}
// Lay out the first desktop shelf off the interaction path. Its animations
// stay paused until the player opens it. Prepare the tint while hidden.
function prepareLibrary(){
 const batch=library;
 const atHome=()=>batch===library&&screenId==='home'&&!frame&&!RecordTrip.active;
 const idle=window.requestIdleCallback?fn=>requestIdleCallback(fn,{timeout:220}):fn=>setTimeout(fn,16);
 function warm(){
  if(!atHome()||!song)return;
  const current=song;
  JacketTint.prime(current);
  const cover=$('jacket');
  jacket(cover,current);
  cover.decode().catch(()=>{});
  JacketTint.select(cover,current);
  // Large catalogs are not eagerly mounted in a hidden tab.
  if(batch.length>48)return;
  const panel=$('library');
  panel.inert=true;panel.classList.add('prefetched');
  $('search').value='';drawList(false,true);
  describeSong(current);
  // Defer list geometry until the next idle interval.
  idle(()=>{if(atHome()&&current===song){mark(false);scrub.reset()}});
  const index=shown.indexOf(current),first=Math.max(0,Math.min(index-3,shown.length-8));
  const near=Array.from($('list').children).slice(first,first+8);
  function decode(){
   if(!atHome()||song!==current||!near.length)return;
   const row=near.shift(),img=row.firstElementChild;
   if(img.src!==cover.src)img.decode().catch(()=>{}).then(()=>idle(decode));
   else idle(decode)
  }
  idle(decode)
 }
 idle(warm)
}
function ticker(){
 $('now').hidden=!song||screenId!=='home';
 if(song)$('nowText').replaceChildren(tag('b',song.title),tag('span',song.artist||''))
 if(screenId==='home')HomePlayer.refresh()
}
function jacket(el,s){
 const url=s.cover||reserve(s);if(el.getAttribute('src')===url)return;
 el.decoding='async';el.onerror=()=>{el.onerror=null;el.src='blank.png'};el.src=url
}
function level(s){
 const value=String(s.level??'').trim().replace(/^lv[.]?\s*/i,'');
 if(!value)return s.difficulty||(!s.chart?'练习':'Lv.—');
 return 'Lv.'+value
}
const length=sec=>sec>0?Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0'):'';
// Scroll independently of the selected song, with the same rail in both lists.
function bindScrollRail(list,rail,onDrag){
 function sync(){
  const max=Math.max(0,list.scrollHeight-list.clientHeight),top=list.scrollTop;
  rail.hidden=max===0;list.classList.toggle('long',max>0);
  rail.max=max||1;rail.value=top;
  rail.setAttribute('aria-valuetext',Math.round(top*100/(max||1))+'%')
 }
 list.addEventListener('scroll',sync,{passive:true});
 rail.oninput=()=>{
  onDrag?.();
  list.scrollTo({top:rail.valueAsNumber,behavior:'instant'})
 };
 rail.onkeydown=e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','Home','End'].includes(e.key))e.stopPropagation()};
 return sync
}
const scrub=(()=>{
 const list=$('list');let browsing=false;
 const sync=bindScrollRail(list,$('songScroll'),()=>{browsing=true;Launch.postpone()});
 function reset(){browsing=false;sync()}
 function target(dir){
  if(!browsing)return null;
  browsing=false;
  const i=shown.indexOf(song),row=list.children[i],first=list.children[0],second=list.children[1];
  if(!row||!second)return null;
  const dy=row.offsetTop-list.scrollTop;
  if(dy>=0&&dy+row.offsetHeight<=list.clientHeight)return null;
  const stride=second.offsetTop-first.offsetTop;
  if(!stride)return null;
  const edge=dir>0?Math.ceil((list.scrollTop-first.offsetTop)/stride):
   Math.floor((list.scrollTop+list.clientHeight-first.offsetTop-first.offsetHeight)/stride);
  return shown[Math.min(shown.length-1,Math.max(0,edge))]
 }
 return {reset,target}
})();
// Keep the strongest manual clear even if a different run scored higher.
function bestClear(id,score){
 if(score===1000000)return 'ap';
 const tier=get('clearBest.'+id,'');
 return tier==='ap'||tier==='fc'?tier:''
}
function recordClear(id,tier){
 if(tier!=='fc'&&tier!=='ap')return;
 const old=get('clearBest.'+id,'');
 if(old!=='ap'&&old!==tier)store('clearBest.'+id,tier)
}
function showRowRecord(row,s){
 const score=get('best.'+s.id,null);
 const played=Number.isInteger(score)&&score>=0&&score<=1000000;
 NovaMedal.setClear(row.querySelector('.rowClear'),played?bestClear(s.id,score):'');
 NovaMedal.set(row.querySelector('.rowGrade'),played?NovaMedal.grade(score):'');
 if(rowsScored){
  const badge=row.querySelector('.rowBest'),text=played?String(score).padStart(7,'0'):'—';
  if(badge.textContent!==text)badge.textContent=text;
  badge.title=played?'个人最高分':'暂无成绩'
 }
}
let rowsScored=false,activeRow=null;
function drawList(refresh=false,preparing=false){
 const previousRows=shown;
 const q=$('search').value.toLowerCase().trim();
 shown=library.filter(x=>[x.title,x.artist,x.charter,x.key].some(f=>f?.toLowerCase().includes(q)));
 CatalogSort.apply(shown);
 const list=$('list');
 if(shown.length&&rowsScored===CatalogSort.scoring&&shown.length===previousRows.length&&shown.length===list.children.length&&shown.every((s,i)=>s===previousRows[i])){
  if(preparing)return;
  const changed=!shown.includes(song);if(changed)song=shown[0];
  // Returning from a play can change a grade even when the order is unchanged.
  for(const [i,s] of shown.entries())showRowRecord(list.children[i],s);
  if(refresh||changed){info();queuePreview()}
  mark(false);scrub.reset();return
 }
 rowsScored=CatalogSort.scoring;
 list.classList.toggle('wideLevel',shown.some(s=>level(s).length>5));
 $('shuffle').disabled=shown.length<2;
 $('count').textContent=String(shown.length).padStart(2,'0');list.replaceChildren();activeRow=null;list.removeAttribute('aria-activedescendant');$('album').style.visibility=shown.length?'visible':'hidden';
 if(!shown.length){JacketTint.clear($('jacket'));$('list').append(tag('p',q?'没有匹配的曲目':'导入含谱面和音乐的单曲 ZIP，开始游玩。','empty'));scrub.reset();clearTimeout(timer);stop();return}
 const changed=!shown.includes(song);if(changed)song=shown[0];
 const center=shown.indexOf(song);
 for(const [i,s] of shown.entries()){
  const row=tag('button','','song');row.tabIndex=-1;row.role='option';row.id='song-'+i;
  row.setAttribute('aria-selected','false');
  const cover=new Image();cover.alt='';
  if(shown.length>24&&Math.abs(i-center)>8)cover.loading='lazy';
  jacket(cover,s);
  const label=tag('span','','label');label.append(tag('b',s.title),tag('small',s.artist||(!s.chart?'自由练习':'未署名')));
  const meta=tag('span','','meta'),line=tag('span','','rowLevel'),rank=tag('span','','medal rowGrade');
  rank.id='songRank-'+i;rank.role='img';
  const clear=tag('span','','medal rowClear');
  clear.id='songClear-'+i;clear.role='img';
  line.append(clear,rank,tag('strong',level(s)));meta.append(line);
  meta.title=[s.difficulty,s.notes?s.notes+' Notes':''].filter(Boolean).join(' · ');
  const tm=length(s.duration);if(tm)meta.append(tag('small',tm));
  row.append(cover,label);
  if(rowsScored)row.append(tag('span','','rowBest'));
  row.append(meta);showRowRecord(row,s);
  row.onclick=()=>choose(s);$('list').append(row)
 }
 if(preparing)return;
 if(refresh||changed){info();queuePreview()}
 mark(false);scrub.reset()
}
function mark(animate=true){
 const idx=shown.indexOf(song);
 const list=$('list'),el=list.children[idx];
 if(activeRow!==el){
  activeRow?.setAttribute('aria-selected','false');
  activeRow=el;
  if(el){el.setAttribute('aria-selected','true');list.setAttribute('aria-activedescendant',el.id)}
  else list.removeAttribute('aria-activedescendant')
 }
 if(!el)return;
 const delta=el.getBoundingClientRect().top-list.getBoundingClientRect().top,scale=Math.min(innerWidth/1440,innerHeight/810);
 if(delta<0||delta/scale+el.offsetHeight>list.clientHeight)list.scrollTo({top:Math.max(0,list.scrollTop+delta/scale-(list.clientHeight-el.offsetHeight)/2),behavior:animate&&!config.reduced?'smooth':'instant'})
}
let albumSong=null,albumTheme='',albumBest;
function describeSong(s){
 const best=get('best.'+s.id,null);
 if(albumSong===s&&albumTheme===NovaTheme.id&&albumBest===best)return;
 albumSong=s;albumTheme=NovaTheme.id;albumBest=best;
 $('removeCopy').hidden=!s.imported;
 $('name').textContent=s.title;$('name').title=s.title;$('artist').textContent=s.artist;
 $('credits').replaceChildren(...[s.charter?'谱师  '+s.charter:s.chart?'谱师未填写':'自动练习谱',s.illustrator?'曲绘  '+s.illustrator:'',s.bpm?(s.chart?'':'≈ ')+Number((+s.bpm).toFixed(2))+' BPM':'',length(s.duration)].filter(Boolean).map(v=>{const e=tag('span',v);e.title=v;return e}));
 $('best').innerHTML=NovaTheme.id==='sky'?svg('star'):NovaTheme.svg();$('best').append(tag('span','最高分'),tag('b',best===null?'—':String(best).padStart(7,'0')));
}
function info(){
 if(!song){$('removeCopy').hidden=true;return}
 const s=song;
 jacket($('jacket'),s);JacketTint.select($('jacket'),s);
 describeSong(s);
 ticker();store('chosen',s.id)
}
function choose(s){if(!s||s===song)return;
 Launch.reset();Launch.postpone();const side=shown.indexOf(s)>shown.indexOf(song)?1:-1;
 song=s;mark();scrub.reset();info();queuePreview(true);Sparks.burst(341,272,32,165,105);sound(0);
 const art=document.querySelector('.sleeve');art.getAnimations().forEach(x=>x.cancel());anim(art,[{opacity:.4,transform:'translateY('+(side*25)+'px) rotate('+side*6+'deg) scale(.88)'},{opacity:1,transform:'translateY(-4px) rotate(-1deg) scale(1.02)',offset:.64},{transform:'none'}],393);
 anim($('name'),[{opacity:0,transform:'translateX(14px)'},{opacity:1,transform:'none'}],275)
}
function next(n){if(!shown.length)return;choose(scrub.target(n)||shown[(shown.indexOf(song)+n+shown.length)%shown.length])}
function shuffle(){
 if(screenId!=='library'||frame||Launch.busy||shown.length<2)return;
 const choices=shown.filter(s=>s!==song);
 resetWheel();choose(choices[Math.floor(Math.random()*choices.length)])
}
// Fine deltas accumulate, but a fast wheel burst must not skip several songs at once.
let wheelRemainder=0,lastWheel=0,wheelStep=-Infinity,wheelDirection=0;
function resetWheel(){wheelRemainder=0;lastWheel=0;wheelStep=-Infinity;wheelDirection=0}
window.addEventListener('wheel',e=>{
 if(screenId!=='library'||frame||lock||Launch.busy||$('prompt').open||e.ctrlKey||!e.deltaY||shown.length<2)return;
 e.preventDefault();if(CatalogSort.open)return;
 const dy=e.deltaY*(e.deltaMode===1?36:e.deltaMode===2?100:1);
 const direction=Math.sign(dy),t=e.timeStamp;
 if(t-lastWheel>180||direction!==Math.sign(wheelRemainder))wheelRemainder=0;
 lastWheel=t;
 if(direction===wheelDirection&&t-wheelStep<96)return;
 wheelRemainder+=dy;
 if(Math.abs(wheelRemainder)<72)return;
 wheelRemainder=0;wheelStep=t;wheelDirection=direction;
 next(direction)
},{passive:false});
async function bring(){
 if(lock||frame)return;lock=true;let was=!Radio.paused;stop();clearTimeout(timer);
 try{const s=await request('import');if(!s){if(was)listen(true);return}
 let msg='已导入「'+s.title+'」';
 if(!s.audio.toLowerCase().endsWith('.wav'))msg+='。转为同名 WAV 后可在织拍中打开。';
 $('search').value='';await reload(s.id);go('library');
 if(window.NovaCloud&&NovaCloud.canonicalId(s.id)!==s.id)msg='曲库中已有「'+s.title+'」，已显示主版本';
 notice(msg,3600)
 }catch(e){notice(e.message,5100)}finally{lock=false;if(!frame&&screenId==='library'&&shown.length)queuePreview()}
}

let isFull=true,changingWindow=false;
async function setWindow(value=!isFull){
 if(changingWindow||isFull===value)return;
 changingWindow=true;
 try{
  isFull=await request('fullscreen',{value});
  for(const b of all('#fields [data-full]'))b.setAttribute('aria-pressed',String(b.dataset.full===String(isFull)))
 }catch(e){notice(e.message)}finally{changingWindow=false}
}
function qualityInfo(){
 const info=$('qualityInfo');
 if(!info)return;
 const i=renderLevels.findIndex(([v])=>v===config.quality);
 info.textContent=window.NovaMobile?
  ['约 45 万像素','约 92 万像素','约 168 万像素'][i]:
  config.resolution?['精简特效','均衡特效','完整特效'][i]:
  ['自动最高 720p','自动最高 1080p','自动最高 4K'][i]
}
// Controls edit this config in place. Reset replaces it, and F11 updates
// the window group directly, including while settings are hidden.
let fieldsOwner=null;
function fields(){
 if(fieldsOwner===config)return;
 const specs=[['speed','流速',.5,2,.05,v=>v.toFixed(2)+' ×'],['offset','判定偏移',-300,300,1,v=>(v>0?'+':'')+v+' ms'],['music','音乐音量',0,1,.01],['hit','打击音量',0,1,.01],['ui','界面音量',0,1,.01],['quality','画质'],['fps','帧率上限'],['window','显示模式']];
 if(!window.NovaMobile)specs.splice(6,0,['resolution','游玩分辨率']);
 $('fields').replaceChildren();
 for(const [key,name,min,max,step,fmt] of specs){
  const row=tag('div','','row');row.append(tag('span',name));
  if(key==='quality'){
   const info=tag('small','','tierInfo');
   info.id='qualityInfo';info.setAttribute('aria-live','polite');row.firstElementChild.append(info)
  }
  if(key==='resolution'||key==='quality'||key==='fps'||key==='window'){
   const group=tag('div','','choiceBar');group.setAttribute('role','group');group.setAttribute('aria-label',name);
   const options=key==='resolution'?[[0,'自动'],[720,'720p'],[1080,'1080p'],[1440,'1440p'],[2160,'4K']]:key==='quality'?renderLevels:key==='fps'?frameRates:[[false,'窗口'],[true,'全屏']];
   for(const [value,text] of options){
    const b=tag('button',text);b.setAttribute('aria-pressed',String(value===(key==='window'?isFull:config[key])));
    if(key==='window')b.dataset.full=String(value);
    if(key==='resolution')b.title=value?Math.round(value*16/9)+' × '+value+' · 游玩渲染尺寸':'跟随画质和窗口尺寸';
    if(key==='quality'){
     b.title={low:'精简粒子和纹理，适合低配设备',medium:'平衡清晰度和特效，适合日常游玩',high:'保留更多图案细节和完整粒子，适合性能充足的设备'}[value];
     b.setAttribute('aria-label',text+'，'+b.title)
    }
    if(key==='fps')b.title=value===0?'跟随屏幕刷新率，减少帧间抖动':value>0?value+' FPS，实际帧率受屏幕刷新率限制':'游玩时不主动限帧，可能增加功耗';
    b.onclick=()=>{
     if(key==='window'){setWindow(value);return}
     if(config[key]===value)return;
     config[key]=value;prefs();qualityInfo();
     for(const item of group.children)item.setAttribute('aria-pressed',String(item===b))
    };
    group.append(b)
   }
   row.append(group)
  }else{const input=document.createElement('input'),output=tag('output','');
   Object.assign(input,{type:'range',min,max,step,value:config[key]});input.setAttribute('aria-label',name);
   function show(){const v=Number(input.value);config[key]=v;output.textContent=fmt?fmt(v):Math.round(v*100)+'%';input.style.setProperty('--pct',(v-min)/(max-min)*100+'%')}
   input.oninput=()=>{show();prefs()};input.onchange=()=>sound(key==='hit'?4:0);show();row.append(input,output)
  }
  $('fields').append(row)
 }
 fieldsOwner=config;qualityInfo()
}
function strike(e){
 const d=NovaArt.hit(config.offset,e?.timeStamp);
 if(d===null)return;
 const hit=Math.abs(d)<=150,ms=Math.round(d);
 if(hit)Sparks.burst(360,536,28,39,81);
 $('try').textContent=hit?(Math.abs(d)<=80?'Perfect':Math.abs(d)<=120?'Good':'Bad')+'  ·  '+ms+' ms':(d<0?'偏早 ':'偏晚 ')+Math.abs(ms)+' ms';
 sound(4)
}
let session=0,payload,slowLoad,finishing=false;
function resetStage(){
 clearTimeout(slowLoad);++session;frame?.remove();frame=null;payload=null;wakeMenu();
 if(!finishing)ChartEntry.clear();
 $('root').inert=finishing;$('root').hidden=false;lock=finishing;window.focus()
}
function cancelEntry(){
 if(finishing)return;
 resetStage();$('stage').hidden=true;
 if(screenId==='results')Encore.open(true);else queuePreview()
}
async function startPlay(auto){
 if(frame||lock||!song||screenId==='library'&&!shown.length)return;
 Launch.reset();recall();lastAuto=auto;Encore.stop(0);stop(true);clearTimeout(timer);lock=true;const id=++session;
 const s=song;document.activeElement?.blur();
 ChartEntry.cover(s.chart?s.title:'正在分析音乐起音…',$(screenId==='results'?'again':auto?'auto':'go'));sound(1);
 try{
  const data=s.chart?undefined:await window.makePractice(s.audio);
  if(id!==session)return;
  if(data)Object.assign(data.meta??={},{title:s.title,artist:s.artist});
  const settings={auto,music:config.mute?0:config.music,trackGain:trackGain(s),hit:config.mute?0:config.hit,offset:config.offset,speed:config.speed,reduced:config.reduced,quality:config.quality,resolution:config.resolution,fps:config.fps};
  payload={type:'play:start',song:s,settings,data,waitForReveal:true};
  frame=document.createElement('iframe');frame.title='游玩';frame.allow='autoplay';frame.src='play/index.html';
  $('root').inert=true;$('stage').hidden=false;$('stage').replaceChildren(frame);frame.focus();
  slowLoad=setTimeout(()=>{if(id===session){resetStage();$('stage').hidden=true;notice('载入时间过长，请检查谱面和音频',4200)}},45000)
 }catch(e){if(id===session){resetStage();$('stage').hidden=true;notice(e.message||'歌曲载入失败',4800)}}
}
async function revealChart(target,id){
 try{await ChartEntry.reveal()}catch(error){if(error.name!=='AbortError')console.warn(error)}
 if(session!==id||frame!==target)return;
 clearTimeout(slowLoad);$('root').hidden=true;ChartEntry.clear();target.focus();lock=false;
 target.contentWindow.postMessage({type:'play:reveal'},location.origin);
 Encore.load()
}
window.addEventListener('message',e=>{
 if(finishing||e.origin!==location.origin||!frame||e.source!==frame.contentWindow||!e.data)return;
 switch(e.data.type){
 case 'play:ready':frame.contentWindow.postMessage(payload,location.origin);payload=null;break;
 case 'play:prepared':revealChart(frame,session);break;
 case 'play:fullscreen':setWindow();break;
 case 'play:exit':{
   if(lock&&!$('curtain').hidden){cancelEntry();break}
   clearTimeout(slowLoad);++session;frame=null;payload=null;wakeMenu();lock=true;ChartEntry.clear();
   const stage=$('stage');$('root').hidden=false;stage.focus();
   go('library',true);
   landOnJacket(stage,()=>{
    stage.hidden=true;stage.replaceChildren();$('root').inert=false;
    lock=false;window.focus();if(!frame&&screenId==='library'&&shown.length)queuePreview()
   });break
  }
  case 'play:end':results(e.data.result);break;
  case 'play:error':
  resetStage();$('stage').hidden=true;
  go('library',true);if(e.data.message)notice(e.data.message,5000)
 }
});
async function results(r){
 const prev=get('best.'+song.id,-1),save=!lastAuto&&!r.auto&&r.score>prev;
 if(save)store('best.'+song.id,r.score);
 if(!lastAuto&&!r.auto)recordClear(song.id,NovaMedal.outcome(r));
 // Save before the transition. The closed player still displays its last frame.
 finishing=lock=true;
 try{
  Encore.prepare(r,save,prev);
  window.NovaCloud?.finished(song,r,lastAuto);
  const caption=lastAuto||r.auto?NovaMedal.name.auto+' · '+song.title:song.title;
  await celebrateChart(caption,()=>{
   resetStage();$('stage').hidden=true;go('results')
  })
 }finally{
  finishing=lock=false;$('root').inert=false
 }
}
// The native host identifies removable copies. No file paths cross the bridge.
function removeCopy(){
 const picked=song;
 if(lock||frame||screenId!=='library'||!picked?.imported||!shown.includes(picked))return;
 CatalogSort.close();
 const title='「'+picked.title+'」';
 const detail=window.NovaMobile?'将从这台设备删除'+title+'的谱面、音乐和素材。':
  '将从游戏和制谱器的共享曲库移除'+title+'，副本会移到 Backups / 已删除谱面。';
 const p=$('prompt'),yes=$('yes');
 p.classList.add('removing');
 modal('删除本地副本？',detail+'原始 ZIP 和最高分会保留。','删除',async()=>{
  if(lock||frame||song!==picked||screenId!=='library')return;
  lock=true;clearTimeout(timer);Radio.release();
  try{
   if(!await request('remove',{songId:picked.id}))throw Error('这份谱面已变动或受保护，请刷新曲库');
   window.NovaCloud?.forgetCopy(picked.id);
   $('search').value='';await reload();
   notice(window.NovaMobile?'已删除本地副本':'已移到 Backups / 已删除谱面')
  }catch(e){notice(e.message,4400)}
  finally{lock=false;if(!document.hidden&&!frame&&!previewPaused&&shown.length)queuePreview()}
 });
 yes.prepend($('removeCopy').firstElementChild.cloneNode(true));
 // A rapid double tap on the trash icon cannot authorize removal.
 yes.disabled=true;const guard=setTimeout(()=>yes.disabled=false,500);
 p.addEventListener('close',()=>{
  clearTimeout(guard);yes.disabled=false;p.classList.remove('removing');modalOK=null
 },{once:true})
}
const commands={
 removeCopy,
 begin:()=>Launch.activate($('begin')),bring,learn:()=>go('guide'),toLibrary:()=>Launch.activate($('toLibrary')),back,prefs:()=>go('settings'),
 shuffle,refresh:()=>reload(null,true).catch(e=>notice(e.message)),reset:()=>{config={...defaults};prefs();fields();setWindow(true);notice('已恢复默认设置')},
 sound:()=>{config.mute=!config.mute;prefs();sound()},sample:()=>{clearTimeout(timer);listen()},now:()=>HomePlayer.toggle(),
 go:()=>Launch.activate($('go')),auto:()=>startPlay(true),again:()=>Launch.activate($('again')),return:()=>go('library',true)
};
for(const [id,fn] of Object.entries(commands))$(id).onclick=()=>{if(!lock)fn()};
$('search').oninput=()=>drawList();
$('universe').onclick=()=>{NovaTheme.tap();NovaArt.pop();sound(3)};
$('meter').onpointerdown=strike;

Launch.init();CatalogSort.init();HomePlayer.init();
document.addEventListener('keydown',e=>{
 if($('prompt').open||e.isComposing)return;
 if(screenId==='online'){NovaCloud.key(e);return}
 const code=e.code,key=e.key,el=document.activeElement;
 if(screenId==='home'&&HomePlayer.key(e))return;
 if(code==='F11'){e.preventDefault();if(!e.repeat)setWindow();return}
 if(Launch.busy){e.preventDefault();return}
 if(lock){if(code==='Escape'&&!$('curtain').hidden)cancelEntry();return}
 if(frame)return;
 if(CatalogSort.key(e))return;
 if(code==='Escape'){e.preventDefault();if(e.repeat)return;
  if(Launch.dismiss())return;
  if(el===$('search')&&$('search').value){$('search').value='';drawList();el.blur()}else back();return}
 if(el===$('search')){if(code==='Enter'||code==='ArrowDown'){el.blur();$('list').focus()}return}
 if(code==='F2'){e.preventDefault();if(!e.repeat)screenId==='settings'?back():go('settings');return}
 const accept=key==='Enter'||code==='Space';
 if(accept&&e.repeat){e.preventDefault();return}
 if(accept&&el.tagName==='BUTTON'&&!el.classList.contains('song')&&el.matches(':focus-visible'))return;
 if(screenId==='settings'){if(!e.repeat&&/^(Key[A-Z]|Space)$/.test(code)){e.preventDefault();strike(e)}return}
 const dir=['ArrowDown','ArrowRight'].includes(code)?1:['ArrowUp','ArrowLeft'].includes(code)?-1:0;
 if(dir){e.preventDefault();
  if(screenId==='library'){el.blur();next(dir)}
  else if(screenId==='home'){const menu=all('#homeNav button,#theme-switch:not([inert])');nav=menu.indexOf(el);nav=nav===-1?(dir===1?0:menu.length-1):(nav+dir+menu.length)%menu.length;menu[nav].focus();sound(0)}
  return
 }
 if(e.repeat)return;
 if(screenId==='library'){
  if(code==='KeyO'&&!e.ctrlKey){$('explore').click();return}
  if((e.ctrlKey&&code==='KeyF')||code==='Slash'){e.preventDefault();$('search').focus();return}
  if(code==='KeyA'&&!e.ctrlKey)commands.auto();
  if(code==='KeyI')bring();
  if(accept){e.preventDefault();if(code==='Space')commands.sample();else commands.go()}
 }else if(accept){e.preventDefault();if(screenId==='home')commands.begin();else if(screenId==='guide')commands.toLibrary();else if(screenId==='results')commands.again()}
});
document.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('blur',()=>{if(!window.NovaMobile&&frame&&!lock)frame.contentWindow.postMessage({type:'play:pause'},location.origin)});
let lastFrame=0,menuSleeping=false;
// Keep the parent UI off the player’s frame clock. Reset and exit may
// both run before the next frame, so queue a restart only when asleep.
function wakeMenu(){
 if(menuSleeping){menuSleeping=false;requestAnimationFrame(loop)}
}
function loop(t){
 if(!document.hidden){
  Sparks.draw(t);
  if(!frame){
   if(NovaOpening.active)NovaOpening.draw(t);
   else if(RecordTrip.active)RecordTrip.update(t);
   else if(screenId==='results')Encore.draw(t);
   else if(screenId==='library'&&shown.length){NovaArt.turn(t,config.reduced);Launch.idle(t)}
   // Continue the opening and record animation at the display's cadence.
   else if(screenId==='home'&&!config.reduced)NovaArt.draw(t,screenId,config);
   else if(t-lastFrame>=(screenId==='home'?120:1000/100)){NovaArt.draw(t,screenId,config);lastFrame=t}
  }
 }
 if(frame){menuSleeping=true;return}
 requestAnimationFrame(loop)
}
prefs();go('home');previewIcon();NovaOpening.start();loop(performance.now());reload().catch(e=>notice(e.message,5000));
