'use strict';
// All strings from the server are rendered as text. Only the fixed artwork below is markup.
window.NovaCloud=(()=>{
 const official='https://notanova-charts.afootladle4.chatgpt.site';
 const MB=1048576, validId=id=>/^[0-9a-f]{32}$/.test(id);
 const paths={
  monitor:'M4 4h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Zm8 14v3m-4 0h8',
  cloud:'M6 18a5 5 0 0 1-.2-10 6.6 6.6 0 0 1 12.7 1.2A4.5 4.5 0 0 1 18 18M12 11v11m-4-4 4 4 4-4',
  up:'M6 18a5 5 0 0 1-.2-10 6.6 6.6 0 0 1 12.7 1.2A4.5 4.5 0 0 1 18 18M12 22V11m-4 4 4-4 4 4',
  globe:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M2.5 12h19M12 2.5c-5 5-5 14 0 19 5-5 5-14 0-19',
  next:'M8 5l7 7-7 7',prev:'M16 5l-7 7 7 7',tick:'M4 12l5 5L20 6',
  disc:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
  reset:'M20 10a8.3 8.3 0 1 0-1 7M20 4v6h-6',cross:'M5 5l14 14M5 19 19 5',
  star:'M12 2l3 6.55L22 9.5l-5.2 5.1 1.35 7L12 18.1l-6.15 3.5 1.35-7L2 9.5l7-.95Z',
  play:'M6 4Q6 2 8 3l13 8q1.6 1 0 2L8 21q-2 1-2-1Z'
 };
 const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="2" fill="'+(['star','play'].includes(k)?'currentColor':'none')+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
 const cloudArrow=icon('cloud').replace('M12 11v11','"/><path class="dropArrow" d="M12 11v11');
 const art=`<svg viewBox="0 0 420 280" aria-hidden="true" class="cloudArt">
  <g fill="none" stroke-linecap="round"><ellipse cx="204" cy="143" rx="194" ry="67" transform="rotate(-16 204 143)" stroke="#ffd6df" stroke-width="3" stroke-dasharray="144 11 220 17"/>
  <circle cx="205" cy="131" r="109" stroke="#f0dce4" stroke-dasharray="2 13" stroke-width="3"/></g>
  <g transform="rotate(-12 206 126)"><circle cx="205" cy="126" r="89" fill="#252530"/><circle cx="205" cy="126" r="82" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="108 9 390 8"/>
  <path d="M180 106v12m50-12v12m-34 3q9 13 18 0" fill="none" stroke="white" stroke-linecap="round" stroke-width="7"/><path d="M165 125h10m60 0h10" stroke="#ff98ab" stroke-width="5" stroke-linecap="round"/></g>
  <path d="M62 189c-50 55 252-16 305-92" stroke="#ff8da7" stroke-width="13" fill="none" stroke-linecap="round"/>
  <path d="M154 231c-48 0-49-67-4-69 15-56 98-46 102 6 47-7 51 63 5 63Z" fill="#fff" stroke="#ffc9d2" stroke-width="5"/>
  <path d="M202 209v-41m-17 17 17-17 17 17" fill="none" stroke="#fa6787" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M113 25q5 28 33 33-28 5-33 33-5-28-33-33Q108 53 113 25" fill="#ffc854"/>
  <path d="M328 161q3 18 21 21-18 3-21 21-3-18-21-21Q325 179 328 161" fill="#292730"/>
  <circle cx="368" cy="94" r="21" fill="#66dfc4" stroke="#d8f8ef" stroke-width="9"/><circle cx="76" cy="124" r="7" fill="#252530"/><circle cx="319" cy="54" r="7" fill="#ff7491"/>
 </svg>`;
 const pane=$('online'),nav=tag('nav','','cloudNav');
 $('explore').firstElementChild.innerHTML=icon('cloud');
 nav.innerHTML='<button id="shareChart">'+icon('up')+'上传谱面</button><button id="cloudHost" aria-label="谱库地址" title="谱库地址">'+icon('globe')+'</button>';
 $('tools').before(nav);
 pane.innerHTML=`<div id="orbitPage">
 <div id="orbitBrowse">
  <div id="orbitBar"><h2>在线谱库 <small id="orbitCount"></small></h2>
   <div id="orbitSort"><button data-sortby="new">最新</button><button data-sortby="rating">高分</button><button data-sortby="downloads">热门</button></div>
   <label>`+icon('search')+`<input class="novaText" aria-label="搜索在线谱面" id="orbitQuery" type="search" maxlength="60" placeholder="曲名 / 曲师 / 谱师" autocomplete="off" enterkeyhint="search"></label>
   <button id="orbitRefresh" class="cloudRound" aria-label="刷新谱库">`+icon('reset')+`</button>
  </div>
  <div id="orbitGrid"></div>
  <div id="cloudBlank" role="status" hidden><div id="cloudOrb">`+art+`</div><span id="cloudConnecting" hidden>正在连接谱库</span><h3></h3><p></p><div id="retryActions"><button class="cloudPrimary"></button><button id="changeServer" class="cloudRound" hidden>切换谱库</button></div></div>
  <div id="cloudPages"><button class="cloudRound" aria-label="上一页">`+icon('prev')+`</button><b></b><button class="cloudRound" aria-label="下一页">`+icon('next')+`</button></div>
 </div>
 <div id="orbitDetail" hidden>
  <div class="orbitGlow" aria-hidden="true"></div>
  <div id="chartBio"><button id="orbitList">`+icon('prev')+`在线谱库</button><h1 id="orbitTitle"></h1><p id="orbitArtist"></p><div id="orbitAuthor"></div>
   <div id="orbitNumbers"></div><div id="orbitBest"></div></div>
  <div id="orbitAlbum"><button type="button" id="orbitListen" hidden aria-label="试听"></button><div class="orbitDust" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></div><div class="orbitLoop"></div><div class="orbitLoop two"></div><div id="orbitArt"></div><i></i><i></i><i></i></div>
  <div id="orbitAction"><div id="orbitAvg"></div><div id="orbitStars"></div><p id="orbitPeople"></p><button id="orbitDownload" class="cloudPrimary"></button><span id="orbitSize"></span></div>
  <div id="orbitDesc"></div>
 </div>
 <div id="orbitSheet" hidden>
  <div id="cloudFormArt">`+art+`</div>
  <form id="orbitForm">
   <h2></h2><p id="formHelp"></p>
   <div id="uploadFields"><button id="pickChart" type="button"></button><input type="file" id="cloudFile" accept=".zip,application/zip,application/x-zip-compressed" hidden>
   <div id="chartEstimate" hidden>
    <div id="chartMeter" role="status" aria-live="polite"></div>
    <div class="levelChoice"><button id="applyLevel" type="button" hidden></button>
     <label for="postLevel">发布定数</label><input class="novaText" id="postLevel" inputmode="decimal" maxlength="4" autocomplete="off" placeholder="手填" aria-describedby="chartMeter">
    </div>
   </div>
   <textarea class="novaText" id="chartText" aria-label="谱面简介" rows="3" maxlength="300" placeholder="写几句给玩家的话吧（选填）"></textarea>
   <label id="publishRight"><input type="checkbox" id="allowShare">我有权公开分享这份谱面、音乐和曲绘</label></div>
   <div id="hostFields"><div id="hostChoices"><button type="button" id="usePublic">${icon("globe")}GPT 谱库</button><button type="button" id="useComputer">${icon("monitor")}电脑谱库</button></div><input class="novaText" id="serverURL" type="url" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="谱库地址" maxlength="260"><p id="hostNote"></p></div>
   <p id="orbitError" role="alert"></p>
   <div class="formActions"><button id="orbitCancel" type="button">取消</button><button class="cloudPrimary" id="orbitSend">确定</button></div>
  </form>
 </div></div>`;
 const grid=$('orbitGrid'),detail=$('orbitDetail'),browse=$('orbitBrowse'),sheet=$('orbitSheet'),query=$('orbitQuery'),pages=$('cloudPages');
 const mobile=!!window.NovaMobile, size=mobile?6:9;
 pane.classList.toggle('compact',mobile);
 function origin(raw){
  let u;try{u=new URL(raw)}catch{return ''}
  if(u.username||u.password||u.pathname!=='/'||u.search||u.hash)return '';
  if(u.protocol==='https:'&&(!u.port||u.port==='443'))return u.origin;
  if(u.protocol==='http:'&&u.port==='43821'&&/^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.|127\.0\.0\.1$)/.test(u.hostname)&&/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname))return u.origin;
  return ''
 }
 let base=origin(get('cloud.url',''))||official;
 // Private testing addresses are supplied by a player, never discovered
 // automatically or used as silent fallbacks.
 let computer=base===official?origin(get('cloud.computer','')):base;
 const pilot=host=>/^https:\/\/[a-z0-9-]+\.(?:app\.)?(?:lhr\.life|localhost\.run|run\.pinggy-free\.link)$/.test(host);
 const uploadLimit=()=>base===official||pilot(base)?12:64;
 let typing=false,draftURL='';
 function pickAddress(pc){
  const field=$('serverURL');
  if(typing)draftURL=field.value;
  typing=pc;
  field.value=pc?draftURL:official;
  field.placeholder='粘贴分享者提供的完整网址';
  field.readOnly=!pc;
  $('usePublic').setAttribute('aria-pressed',String(!pc));
  $('useComputer').setAttribute('aria-pressed',String(pc));
  $('hostNote').textContent=pc?'如果分享已结束，请向分享者获取新地址。':'默认使用 GPT 谱库。连接失败时，可手动切换到电脑谱库。';
  $('orbitError').textContent='';
  if(!config.reduced)anim(field,[{opacity:.34,transform:'translateY(6px)'},{opacity:1,transform:'none'}],185)
 }
 const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
 const tokenFor=host=>{
  const key='cloud.token.'+host;
  let token=get(key,'');
  if(!/^[a-f0-9]{64}$/.test(token)){token=random();store(key,token)}
  return token
 };
 const bySong=id=>'cloud.link.'+id;
 const ownRating=(host,id)=>'cloud.rating.'+host+'/'+id;
 // A package's content ID can change, but the local song ID (and score) must not.
 function revisionOf(c,s){
  if(!s||base!==official||!c.previousSha256)return '';
  if(c.id==='ea14941144432fbca7f32705df919634'&&s.id==='03e3db400cb8edaef6f27d8e7260'&&s.notes===c.notes&&!s.imported)return 'current';
  if(!s.imported)return '';
  const k=s.packageId||s.id;
  if(s.chartSha256?c.chartSha256===s.chartSha256:Array.isArray(c.packageIds)&&c.packageIds.includes(k))return 'current';
  if(s.chartSha256?(c.previousChartSha256===s.chartSha256||c.olderChartSha256?.includes(s.chartSha256)):Array.isArray(c.previousPackageIds)&&c.previousPackageIds.includes(k))return 'previous';
  return ''
 }
 function needsUpdate(c,s){
  if(!s?.imported||base!==official||!c.previousSha256)return false;
  const actual=revisionOf(c,s);
  if(actual)return actual==='previous';
  const link=get(bySong(s.id),null);
  if(!link||link.id!==c.id||link.base!==base||s.chartSha256)return false;
  if(link.sha256)return link.sha256===c.previousSha256;
  return get('cloud.copy.'+c.id+'/'+c.previousSha256,'')===s.id&&get('cloud.copy.'+c.id+'/'+c.sha256,'')!==s.id
 }
 function local(c){
  if(base===official){
   const released=formerScores.find(r=>r.id===c.id&&r.releases.includes(c.sha256));
   const project=released&&library.find(s=>s.source==='editor'&&!s.imported&&(s.id===released.old||s.id===released.project)&&matchRelease(s)===released);
   if(project)return project
  }
  let id=get('cloud.item.'+base+'/'+c.id,'');
  if(!id&&/^[a-f0-9]{64}$/.test(c.sha256)){
   id=get('cloud.copy.'+c.id+'/'+c.sha256,'');
   if(!id&&formerScores.some(row=>row.id===c.id&&row.releases.includes(c.sha256)))id=get('cloud.item.'+official+'/'+c.id,'')
  }
  const linked=library.find(s=>s.id===canonicalId(id));
  if(c.previousSha256&&base===official){
   if(revisionOf(c,linked)==='current')return linked;
   return library.find(s=>revisionOf(c,s)==='current')||library.find(s=>revisionOf(c,s)==='previous')||(needsUpdate(c,linked)?linked:null)
  }
  return linked||library.find(s=>c.key&&c.key===s.key&&s.notes===c.notes)
 }
 const pretty=n=>n>=MB?(n/MB).toFixed(1)+' MB':Math.ceil(n/1024)+' KB';
 const pending=new Set();
 let transfer=null;
 async function api(path,{host=base,method='GET',data,raw,scope=true,read=false,signal:outside}={}){
  const controller=new AbortController(),signal=controller.signal;
  const headers={};
  if(method!=='GET'||read)headers.Authorization='Bearer '+tokenFor(host);
  if(method!=='GET')headers['Content-Type']=raw?'application/zip':'application/json';
  const clip=path.endsWith('/download?part=preview'),cover=path.split('?')[0].endsWith('/cover');
  const big=raw||path.endsWith('/download');
  const abort=()=>controller.abort();
  if(outside?.aborted)abort();else outside?.addEventListener('abort',abort,{once:true});
  if(big)transfer=controller;
  const timer=setTimeout(()=>controller.abort(),pilot(host)?(big?1800000:cover||clip?300000:35000):big?100000:cover&&path.endsWith('/cover')&&host===official?7000:16000);
  if(scope)pending.add(controller);
  try{
   const options={method,headers,body:raw||JSON.stringify(data),signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store'};
   const result=await (window.NovaNetwork?.request||window.fetch.bind(window))(host+'/v1/charts'+path,options);
   if(result.ok&&(cover||clip||path.endsWith('/download'))){
    const limit=clip?4*MB:cover?5*MB:64*MB;
    if(+result.headers.get('content-length')>limit)throw Error('文件过大');
    let blob;
    if(pilot(host)&&path.endsWith('/download')&&result.body?.getReader){
     const stream=result.body.getReader(),parts=[];
     let total=0,last=-1;
     try{
      while(true){
       const {value,done}=await stream.read();if(done)break;
       total+=value.byteLength;
       if(total>limit){await stream.cancel();throw Error('文件过大')}
       parts.push(value);
       const pct=Math.min(99,Math.floor(total*100/(selected?.size||limit)));
       if(transfer===controller&&pct>last){last=pct;$('orbitDownload').textContent='下载中 '+pct+'%'}
      }
     }finally{stream.releaseLock()}
     blob=new Blob(parts,{type:'application/zip'})
    }else blob=await result.blob();
    if(!blob.size||blob.size>limit)throw Error('谱库返回的文件不完整');
    if(clip){
     const type=await blob.slice(0,4).text();
     return blob.slice(0,blob.size,type==='RIFF'?'audio/wav':'audio/mpeg')
    }
    return blob
   }
   const body=await result.json().catch(()=>null);
   if(!result.ok||!body)throw Object.assign(Error(String(body?.error||(host===official&&result.status===403?'当前网络访问 GPT 谱库被拒绝，可以手动切换谱库。':pilot(host)?'电脑谱库没有响应，请确认分享仍在开启，网址是最新的。':'暂时连不上谱库，请稍后重试')).slice(0,122)),{code:result.status,itemId:body?.id});
   return body
  }catch(e){
   if(signal.aborted){if(controller.cancelled)throw Object.assign(Error('已取消'),{cancelled:true});throw Error('连接超时，请重试')}
   if(e instanceof TypeError)throw Error('连接失败，请检查网络或谱库地址');
   throw e
  }finally{clearTimeout(timer);outside?.removeEventListener("abort",abort);pending.delete(controller);if(transfer===controller)transfer=null}
 }
 let sort='new',page=1,revision=0,selected,mode='',busy=false,debounce,fromCard,queued=[];
 const urls=new Map();
 // Retain compressed media only. Object URLs, decoded covers and PCM still
 // belong to the visible page and are released on exit.
 const media=new Map(),mediaLimit=(mobile?(NovaMobile.low?4:6):24)*MB;
 const refreshed=new WeakMap(),loadingMedia=new Map();
 let mediaSize=0,firstPage=null;
 const mediaKey=c=>base+'/'+c.id+'/'+(c.sha256||'');
 function evict(key){
  const item=media.get(key);
  if(item){mediaSize-=item.blob.size;media.delete(key)}
 }
 function resetCache(){
  media.clear();mediaSize=0;firstPage=null
 }
 // Only public artwork goes into the small disk cache. The ZIP digest
 // separates revisions, and the synthetic key contains no player token.
 const shelfCache='nova-art-v1';
 function artworkCache(key){
  if(!mobile||base!==official||!key.startsWith(official+'/')||!/[a-f0-9]{64}\/(thumb|full)$/.test(key))return;
  return location.origin+'/__art/'+key.slice(official.length+1)
 }
 async function coverSource(key,path,signal){
  const addr=artworkCache(key);
  if(addr)try{
   const hit=await (await caches.open(shelfCache)).match(addr);
   if(hit){
    const blob=await hit.blob();
    if(blob.size>0&&blob.size<=5*MB)return blob
   }
  }catch{}
  if(signal.aborted)throw new DOMException('Aborted','AbortError');
  return api(path,{signal})
 }
 let writes=Promise.resolve();
 function cacheCover(key,blob){
  const addr=artworkCache(key),thumb=key.endsWith('/thumb');
  if(!addr||blob.size>(thumb ? .5 : 3)*MB)return;
  writes=writes.then(async()=>{
   const cache=await caches.open(shelfCache);
   if(await cache.match(addr))return;
   const keys=(await cache.keys()).filter(r=>r.url.endsWith(thumb?'/thumb':'/full'));
   while(keys.length>=(thumb?18:3))await cache.delete(keys.shift());
   await cache.put(addr,new Response(blob))
  }).catch(()=>{})
 }
 async function readMedia(key,path,signal){
  const item=media.get(key);
  if(item){
   if(item.until>performance.now()){
    media.delete(key);media.set(key,item);return item.blob
   }
   evict(key)
  }
  // A tap can arrive during a speculative request. Promote that request
  // rather than starting a second transfer through the native bridge.
  let job=loadingMedia.get(key);
  if(!job||job.control.signal.aborted){
   const control=new AbortController();
   job={control};
   loadingMedia.set(key,job);
   const fetchBlob=path.includes('/cover')?coverSource(key,path,control.signal):api(path,{signal:control.signal});
   job.ready=fetchBlob.then(blob=>{
    if(control.signal.aborted)throw new DOMException('Aborted','AbortError');
    if(blob.size<=mediaLimit){
     evict(key);
     while(mediaSize+blob.size>mediaLimit||media.size>=32)evict(media.keys().next().value);
     media.set(key,{blob,until:performance.now()+600000});mediaSize+=blob.size
    }
    return blob
   }).finally(()=>{if(loadingMedia.get(key)===job)loadingMedia.delete(key)})
  }
  const abort=()=>job.control.abort();
  if(signal?.aborted)abort();else signal?.addEventListener('abort',abort,{once:true});
  try{return await job.ready}finally{signal?.removeEventListener('abort',abort)}
 }
 function prioritize(c,reserveSlot=false){
  const key=mediaKey(c),prefix=key+'/';
  // Finish the other visible card in parallel if this one already has its
  // own slot. Always make space for an explicit download on WebView2.
  if(!reserveSlot&&(loadingMedia.has(key+'/clip')||media.get(key+'/clip')?.until>performance.now()))return;
  for(const [key,job] of loadingMedia){
   if(!key.endsWith('/thumb')&&!key.startsWith(prefix))job.control.abort()
  }
 }
 function primeDetail(c){
  const prefix=mediaKey(c);
  return Promise.allSettled([
   c.preview&&readMedia(prefix+'/clip','/'+c.id+'/download?part=preview'),
   c.hdCover&&!(mobile&&local(c)?.cover)&&readMedia(prefix+'/full','/'+c.id+'/cover?size=full')
  ])
 }
 function primeShelf(items){
  if(document.hidden||mode!=='browse'||base!==official)return;
  // Start visible covers during the connection animation, before large
  // previews can occupy the mobile bridge's first connections.
  if(mobile){
   for(const c of items.filter(c=>validId(c?.id)&&!localJacket(c)).slice(0,3))
    readMedia(mediaKey(c)+'/thumb','/'+c.id+'/cover').catch(()=>{});
   return
  }
  const link=navigator.connection;
  if(link?.saveData||link?.type==='cellular'||/2g/.test(link?.effectiveType||'')||window.NovaHeat>=2)return;
  const count=mobile&&NovaMobile.low?1:2;
  for(const c of items.slice(0,count)){
   if(validId(c?.id)&&c.size>0&&c.size<=6*MB)primeDetail(c)
  }
 }
 function release(){
  closeMedia();revision++;queued=[];missedCovers.clear();clearTimeout(debounce);resetConnection();
  for(const job of loadingMedia.values())job.control.abort();loadingMedia.clear();
  for(const job of pending)job.abort();pending.clear();
  for(const u of urls.values())URL.revokeObjectURL(u);urls.clear()
 }
 function leave(){clearMeter();release();selected=null;busy=false;mode='';grid.replaceChildren();$('orbitArt').replaceChildren();$('cloudFile').value='';$('chartText').value='';$('allowShare').checked=false}
 function slide(node,direction=1){
  for(const a of node.getAnimations())a.cancel();
  anim(node,[{opacity:0,transform:'translate3d('+(direction*49)+'px,18px,0) scale(.96)'},{opacity:1,transform:'translate3d('+(-direction*4)+'px,-3px,0) scale(1.008)',offset:.74},{opacity:1,transform:'none'}],388,'cubic-bezier(.22,.77,.16,1)')
 }
 function switchTo(name,dir=1){
  if(mode==='detail'&&name!=='detail')closeMedia();
  clearTimeout(debounce);$('toast').hidden=true;
  mode=name;browse.hidden=name!=='browse';detail.hidden=name!=='detail';sheet.hidden=!['share','server'].includes(name);
  nav.hidden=!sheet.hidden;slide(!browse.hidden?browse:!detail.hidden?detail:sheet,dir);
  if(!config.reduced)sound(dir===1?1:2)
 }
 function localJacket(c){
  const s=local(c);
  return s?.thumb||(mobile&&s?.cover)||''
 }
 // Resolve on actual image load. WebKit can reject decode() for detached
 // images. Never publish a blob URL until the bytes are known to render.
 async function artwork(c,full,rev,signal){
  const key=mediaKey(c)+(full?'/full':'/thumb'),path='/'+c.id+'/cover'+(full?'?size=full':'');
  const stale=()=>rev!==revision||signal?.aborted;
  for(let attempt=0;attempt<2&&!stale();attempt++){
   let url;
   try{
    const blob=await readMedia(key,path,signal);
    if(stale())return;
    const img=new Image();img.alt='';img.decoding='async';
    url=URL.createObjectURL(blob);
    let timer;
    await new Promise((ok,fail)=>{
     timer=setTimeout(()=>fail(Error('image timeout')),5000);
     img.onload=ok;img.onerror=fail;img.src=url
    }).finally(()=>{clearTimeout(timer);img.onload=img.onerror=null});
    if(stale()){URL.revokeObjectURL(url);return}
    cacheCover(key,blob);
    return {img,url}
   }catch(e){
    if(url)URL.revokeObjectURL(url);
    if(stale()||e.code===404)return;
    evict(key);
    const addr=artworkCache(key);
    if(addr)try{await (await caches.open(shelfCache)).delete(addr)}catch{}
    if(!attempt)await new Promise(r=>setTimeout(r,280))
   }
  }
 }
 const missedCovers=new Map();
 function resumeCovers(){
  if(document.hidden||!mode)return;
  for(const row of missedCovers.values())if(row.img.isConnected)queued.push(row);
  missedCovers.clear();pump();
  if(mode==='detail'&&selected&&!jacketRequest&&!jacketURL)loadJacket(selected)
 }
 window.addEventListener('online',resumeCovers);
 document.addEventListener('visibilitychange',resumeCovers);
 let activeCovers=0;
 function pump(){
  while(activeCovers<(mobile?3:4)&&queued.length){
   const {c,img,rev}=queued.shift();
   if(rev!==revision)continue;
   activeCovers++;
   artwork(c,false,rev).then(result=>{
    if(!result){
     if(rev===revision&&img.isConnected)missedCovers.set(c.id,{c,img,rev});
     return
    }
    if(rev!==revision||!img.isConnected){URL.revokeObjectURL(result.url);return}
    if(urls.has(c.id))URL.revokeObjectURL(result.url);
    else urls.set(c.id,result.url);
    missedCovers.delete(c.id);img.src=urls.get(c.id);
    if(mode==='detail'&&selected?.id===c.id&&$('orbitArt').firstChild)$('orbitArt').firstChild.src=img.src
   }).finally(()=>{activeCovers--;pump()})
  }
 }
 function imageFor(c,rev){
  const img=new Image();img.alt='';img.decoding='async';
  img.onload=()=>{img.classList.add('loaded')};
  const installed=localJacket(c),epoch=revision;
  if(installed){
   img.onerror=()=>{
    img.onerror=null;
    if(epoch===revision&&img.isConnected){queued.unshift({c,img,rev:epoch});pump()}
   };
   img.src=installed
  }
  else if(urls.has(c.id))img.src=urls.get(c.id);
  else if(rev!=null)queued.push({c,img,rev});
  return img
 }
 function stars(c){
  const line=tag('div','','starLine');line.innerHTML=icon('star').repeat(5);
  const score=Math.max(0,Math.min(5,Number(c.rating)||0)),width=score===5?245:Math.floor(score)*51+(score%1)*41;
  const fill=line.cloneNode(true);fill.style.clipPath='inset(0 '+(100-width*100/245)+'% 0 0)';line.append(fill);return line
 }
 function rating(c){return c.ratings?Number(c.rating).toFixed(1):'暂无评分'}
 function card(c,i,rev){
  const btn=tag('button','','orbitCard'),pic=tag('span','','orbitPic'),info=tag('span','','orbitInfo');
  pic.append(imageFor(c,rev));btn.dataset.chart=c.id;
  const stats=tag('span','','orbitStats'),score=tag('b',rating(c));
  score.insertAdjacentHTML('afterbegin',icon('star'));
  const count=tag('span',String(c.downloads));count.insertAdjacentHTML('afterbegin',icon('cloud'));
  stats.append(score,count);
  const here=local(c);
  if(needsUpdate(c,here)){
   const badge=tag('span','待更新','orbitRevision');
   badge.insertAdjacentHTML('afterbegin',icon('reset'));pic.append(badge)
  }else if(here){const ok=tag('i','','orbitSaved');ok.innerHTML=icon('tick');pic.append(ok)}
  info.append(tag('strong',c.title),tag('span',c.artist||'未知曲师'),tag('span',level(c)+'  ·  '+(c.author||'佚名')),stats);
  btn.append(pic,info);btn.onclick=()=>openDetail(c,btn);
  const expectTap=()=>{
   if(rev!==revision||mode!=='browse'||document.hidden)return;
   prioritize(c);primeDetail(c)
  };
  btn.onpointerdown=expectTap;
  if(!mobile&&base===official&&!navigator.connection?.saveData){
   let intent;
   btn.onpointerenter=e=>{if(e.pointerType==='mouse')intent=setTimeout(expectTap,125)};
   btn.onpointerleave=()=>clearTimeout(intent)
  }
  if(!mobile)anim(btn,[{opacity:0,transform:'translate3d(0,22px,0) rotate(-1.4deg) scale(.97)'},{opacity:1,transform:'translate3d(0,-2px,0)',offset:.75},{transform:'none'}],340,undefined,i*32);
  return btn
 }
 const box=$('cloudBlank'),orb=$('cloudOrb'),connecting=$('cloudConnecting');
 const headline=box.querySelector('h3'),hint=box.querySelector('p'),actionButton=box.querySelector('button');
 const motions=new Set();
 let slow;
 function cue(el,frames,ms,delay=0,ease){
  const clip=anim(el,frames,ms,ease,delay);
  if(!clip)return;
  motions.add(clip);
  return clip.finished.then(()=>{motions.delete(clip);return true},()=>{motions.delete(clip);return false})
 }
 function resetConnection(){
  clearTimeout(slow);
  for(const clip of motions)clip.cancel();
  motions.clear();box.hidden=true;box.inert=false;
  connecting.hidden=true;box.classList.remove('looking')
 }
 function connect(){
  box.hidden=false;box.classList.add('looking');connecting.hidden=false;
  headline.textContent=hint.textContent=actionButton.textContent='';
  $('changeServer').hidden=true;actionButton.hidden=true;actionButton.onclick=null;
  cue(connecting,[{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],190,50);
  return cue(orb,[
   {opacity:0,transform:'translate3d(0,75px,0) rotate(-9deg) scale(.74)'},
   {opacity:1,transform:'translate3d(0,35px,0) rotate(2deg) scale(.98)',offset:.68},
   {opacity:1,transform:'translate3d(0,42px,0) scale(.94)'}
  ],mobile?350:395,0,'cubic-bezier(.25,.64,.28,1)')
 }
 function blank(title,help,button,action){
  const linked=box.classList.contains('looking');
  box.hidden=false;box.classList.remove('looking');
  box.inert=false;headline.textContent=title;hint.textContent=help;
  $('changeServer').hidden=action!==retry;actionButton.hidden=false;actionButton.textContent=button;actionButton.onclick=action;
  if(config.reduced){connecting.hidden=true;return}
  if(action===retry)cue($('changeServer'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],245,175);
  // Keep the same planet on screen. Only its pose and the caption change.
  if(linked)cue(connecting,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-12px)'}],125,0,'ease-out')
   .then(done=>{if(done&&!box.classList.contains('looking'))connecting.hidden=true});
  cue(orb,[
   {opacity:linked?1:0,transform:linked?'translate3d(0,42px,0) scale(.94)':'translate3d(0,16px,0) scale(.9)'},
   {opacity:1,transform:'translate3d(0,-5px,0) rotate(-1deg) scale(1.018)',offset:.7},
   {opacity:1,transform:'none'}
  ],linked?375:290,0,'cubic-bezier(.26,.62,.28,1)');
  const lag=linked?78:30;
  for(const [i,el] of [headline,hint,actionButton].entries()){
   cue(el,[{opacity:0,transform:'translate3d(0,16px,0)'+(i===2?' scale(.92)':'')},
    {opacity:1,transform:'translate3d(0,-2px,0)',offset:.76},{opacity:1,transform:'none'}
   ],i===2?310:255,lag+i*54)
  }
  if(linked&&mode==='browse'&&action!==retry)Sparks.around(orb,mobile?4:9,110,60,80)
 }
 function retry(){list(true)}
 async function list(enter=false,reopen=false){
  release();const rev=revision;
  grid.replaceChildren();pages.hidden=true;$('orbitCount').textContent='';
  for(const b of all('#orbitSort button'))b.setAttribute('aria-pressed',String(sort===b.dataset.sortby));
  const q=query.value.trim();
  // A return to a populated list needs only its card entrance. Keep the
  // full connection transition for network requests, including fast ones.
  const first=page===1&&!q;
  const reuse=reopen&&first&&firstPage?.host===base&&firstPage.sort===sort&&firstPage.until>performance.now();
  let intro;
  if(!reuse){
   if(enter&&!config.reduced)intro=connect();
   else slow=setTimeout(()=>{if(rev===revision)intro=connect()},180)
  }
  try{
   let res;
   try{
    res=reuse?firstPage.data:await api('?q='+encodeURIComponent(q)+'&sort='+sort+'&page='+page+'&limit='+size);
    if(enter&&first&&rev===revision&&Array.isArray(res.items))primeShelf(res.items)
   }
   finally{
    if(rev===revision){clearTimeout(slow);if(intro)await intro}
   }
   if(rev!==revision)return;
   if(!Array.isArray(res.items))throw Error('无法读取谱库，请检查地址');
   if(base!==official&&computer!==base){computer=base;store('cloud.computer',computer)}
   if(!reuse)store('cloud.url',base);
   if(first&&!reuse)firstPage=res.items.length?{host:base,sort,data:res,until:performance.now()+30000}:null;
   $('orbitCount').textContent=String(res.total).padStart(2,'0');
   cue($('orbitCount'),[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],205);
   if(!res.items.length){
    if(page>1){page=1;return list()}
    if(q)blank('没有找到这首歌','试试曲师或谱师的名字','清空搜索',()=>{query.value='';list()});
    else blank('第一张谱，等你来发','把喜欢的节奏，分享给每一个小星球。','上传谱面',()=>form('share'));
    return
   }
   if(!box.hidden&&!config.reduced){
    box.inert=true;
    await cue(box,[{opacity:1,transform:'none'},{opacity:0,transform:'translate3d(0,-15px,0) scale(.95)'}],145,0,'ease-in');
    if(rev!==revision)return
   }
   box.hidden=true;connecting.hidden=true;box.classList.remove('looking');
   const items=res.items.filter(c=>validId(c.id)).slice(0,size);
   grid.replaceChildren(...items.map((c,i)=>card(c,i,rev)));
   if(mobile)anim(grid,[{opacity:0,transform:'translate3d(0,13px,0)'},{opacity:1,transform:'none'}],246);
   const max=Math.ceil(res.total/size);
   pages.hidden=max<=1;
   pages.firstElementChild.disabled=page<=1;pages.lastElementChild.disabled=page>=max;
   pages.querySelector('b').textContent=page+' / '+max;
   pump()
  }catch(e){
   if(rev===revision)blank('没有连上谱库',navigator.onLine?e.message:'网络断开了，已下载的谱面可以离线游玩。','重新连接',retry)
  }
 }

 const alertBox=tag('div','','orbitAlert');
 alertBox.hidden=true;alertBox.innerHTML=`<div role="alertdialog" aria-modal="true" aria-labelledby="issueTitle"><div class="sadPlanet"><i></i></div><h2 id="issueTitle"></h2><p id="issueHelp"></p><div><button id="issueBack">返回</button><button id="issueRetry" class="cloudPrimary">重试</button></div></div>`;
 $('wrap').append(alertBox);
 function resizeAlert(){alertBox.style.setProperty('--extra-width',Math.max(0,(innerWidth*810/innerHeight-1440)/2+3)+'px');alertBox.style.setProperty('--extra-height',Math.max(0,(innerHeight*1440/innerWidth-810)/2+3)+'px')}
 window.addEventListener('resize',resizeAlert);resizeAlert();
 let beforeError,doRetry;
 function closeAlert(){
  alertBox.hidden=true;pane.inert=false;nav.inert=false;document.querySelector('header').inert=false;
  beforeError?.focus({preventScroll:true});beforeError=null;doRetry=null
 }
 function problem(err,action,kind){
  const status=err.code,offline=!navigator.onLine;
  const title=offline?'网络断开了':status===409?'这张谱已经在啦':status===429?'先歇一小会儿':status===413?'谱包太大了':status===404?'谱面已下架':
   [415,422].includes(status)?'谱包需要检查':err.message.includes('超时')?'连接超时':kind+'失败';
  $('issueTitle').textContent=title;
  $('issueHelp').textContent=offline?'连上网络后再试一次，已下载的谱面照常能玩。':String(err.message||'请检查网络后重试。').slice(0,160);
  doRetry=action;
  if(status===409&&validId(err.itemId)){
    doRetry=()=>showPosted(err.itemId);$('issueRetry').textContent='查看谱面'
  }else{
    $('issueRetry').textContent=status===404?'刷新谱库':'重试';
    if(status===404)doRetry=()=>{switchTo('browse',-1);list()};
    if([413,415,422].includes(status))doRetry=null
  }
  $('issueRetry').hidden=!doRetry;
  $('issueBack').textContent=doRetry?'取消':'知道了';
  beforeError=document.activeElement;pane.inert=true;nav.inert=true;document.querySelector('header').inert=true;
  alertBox.hidden=false;
  anim(alertBox.firstChild,[{opacity:0,transform:'translateY(28px) scale(.9)'},{opacity:1,transform:'translateY(-5px) scale(1.015)',offset:.7},{transform:'none'}],320);
  $('issueBack').focus({preventScroll:true})
 }
 $('issueBack').onclick=closeAlert;
 $('issueRetry').onclick=()=>{const fn=doRetry;closeAlert();fn?.()};
 function paintDetail(c,justInstalled=false){
  $('orbitTitle').textContent=c.title;$('orbitTitle').title=c.title;$('orbitArtist').textContent=c.artist||'未知曲师';
  $('orbitAuthor').replaceChildren(tag('small','谱师'),tag('b',c.author||'佚名'));
  $('orbitNumbers').replaceChildren(...[level(c),length(c.duration),Math.round(c.bpm)+' BPM'].map(x=>tag('span',x)));
  $('orbitDesc').textContent=c.description||'';
  const here=local(c),high=here&&get('best.'+here.id,-1);
  const best=high>=0&&here?String(high).padStart(7,'0'):'—';
  $('orbitBest').replaceChildren(tag('span','我的最高分'),tag('b',best));
  $('orbitAvg').textContent=c.ratings?rating(c):'等你来评';
  $('orbitAvg').classList.toggle('awaiting',!c.ratings);
  $('orbitStars').replaceChildren(stars(c));
  $('orbitPeople').textContent=(c.ratings||0)+' 人评分 · '+(c.downloads||0)+' 次下载';
  const btn=$('orbitDownload'),update=needsUpdate(c,here),getChart=!here||update;
  if(btn.classList.contains('getChart')!==getChart||btn.classList.contains('updateChart')!==update||!btn.querySelector('svg')){
   btn.classList.toggle('getChart',getChart);
   btn.classList.toggle('updateChart',update);
   btn.innerHTML=update?'<span class="revisionLabel">'+icon('reset')+'待更新</span>':here?'<span class="playLabel">'+icon('play')+'开始游玩</span>':cloudArrow+'下载谱面';
   if(update&&!config.reduced)anim(btn.firstChild,[{opacity:0,transform:'translateY(8px) scale(.89)'},{opacity:1,transform:'translateY(-2px) scale(1.04)',offset:.7},{opacity:1,transform:'none'}],340)
  }
  $('orbitSize').textContent=update?pretty(c.size)+'  ·  更新保留成绩':(here?'已在本地':pretty(c.size))+'  ·  '+c.notes+' 个音符';
  btn.disabled=false
  if(justInstalled&&here&&!config.reduced){
   // Keep the hit target live, even during the first frame of the reveal.
   anim(btn.querySelector('.playLabel'),[
    {opacity:0,transform:'translate3d(0,10px,0) scale(.88)'},
    {opacity:1,transform:'translate3d(0,-2px,0) scale(1.045)',offset:.66},
    {opacity:1,transform:'none'}
   ],355,'cubic-bezier(.24,.7,.26,1)');
   anim($('orbitSize'),[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],235,undefined,50);
   Sparks.around(btn,mobile?4:8,66,51)
  }
 }
 let jacketRequest,jacketURL,detailRequest;
 function closeMedia(){
  window.CloudRadio?.stop();
  detailRequest?.abort();detailRequest=null;
  jacketRequest?.abort();jacketRequest=null;
  $('orbitArt').querySelector('.full')?.remove();
  if(jacketURL)URL.revokeObjectURL(jacketURL);
  jacketURL=null
 }
 function startMedia(c){
  closeMedia();prioritize(c);
  const key=mediaKey(c),clip=key+'/clip';
  window.CloudRadio?.open(c,signal=>readMedia(clip,'/'+c.id+'/download?part=preview',signal),()=>evict(clip));
  loadJacket(c)
 }
 function loadJacket(c){
  if(!c.hdCover)return;
  const localCover=mobile&&local(c)?.cover;
  if(localCover&&$('orbitArt').firstChild?.getAttribute('src')===localCover)return;
  jacketRequest=new AbortController();
  const {signal}=jacketRequest;
  const cover=mediaKey(c)+'/full',warm=media.get(cover)?.until>performance.now();
  artwork(c,true,revision,signal).then(result=>{
   if(!result){if(!signal.aborted)jacketRequest=null;return}
   if(signal.aborted||selected!==c||mode!=='detail'){URL.revokeObjectURL(result.url);return}
   const {img,url}=result;
   img.className='full';jacketURL=url;
   if(warm)img.classList.add('loaded');
   $('orbitArt').append(img);
   if(warm)return;
   requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!signal.aborted)img.classList.add('loaded')}))
  })
 }
 function openDetail(c,btn){
  selected=c;fromCard=btn;const start=btn?.querySelector('img').getBoundingClientRect();
  if(missedCovers.has(c.id)){queued.unshift(missedCovers.get(c.id));missedCovers.delete(c.id)}
  paintDetail(c);$('orbitArt').replaceChildren(imageFor(c,btn||urls.has(c.id)?null:revision));
  switchTo('detail');pump();startMedia(c);
  const art=$('orbitArt');
  if(start?.width&&!config.reduced){
   for(const a of detail.getAnimations())a.cancel();
   const end=art.getBoundingClientRect(),s=end.width/440;
   const dx=(start.left+start.width/2-end.left-end.width/2)/s,dy=(start.top+start.height/2-end.top-end.height/2)/s;
   anim(art,[{transform:'translate3d('+dx+'px,'+dy+'px,0) rotate(-7deg) scale('+start.width/end.width+')'},{transform:'translate3d(0,-9px,0) rotate(1.6deg) scale(1.02)',offset:.77},{transform:'none'}],478,'cubic-bezier(.22,.76,.22,1)');
   for(const [i,n] of [$('chartBio'),$('orbitAction'),$('orbitDesc')].entries())anim(n,[{opacity:0,transform:'translate3d('+(i===0?'-32':'32')+'px,19px,0)'},{opacity:1,transform:'none'}],338,undefined,68+i*44);
   Sparks.around(art,mobile?6:19,128,92);
   if(!mobile)for(const [i,n] of all('.orbitLoop').entries())anim(n,[{opacity:0,transform:'rotate('+(i?64:-94)+'deg) scale(.72)'},{opacity:1,transform:'rotate('+(i?-36:-19)+'deg) scale(1)'}],710,'cubic-bezier(.19,.81,.2,1)',70+i*75)
  }
  if(refreshed.get(c)>performance.now())return;
  const rev=revision;
  detailRequest=new AbortController();
  const {signal}=detailRequest;
  api('/'+c.id,{read:true,signal}).then(latest=>{
   if(signal.aborted||rev!==revision||selected!==c||busy||mode!=='detail')return;
   refreshed.set(c,performance.now()+15000);
   Object.assign(c,latest);paintDetail(c);
   if(c.myRating)store(ownRating(base,c.id),c.myRating)
  }).catch(e=>{
   if(signal.aborted||rev!==revision||selected!==c||mode!=='detail'||busy)return;
   if(e.code===404){closeMedia();resetCache()}
   problem(e,()=>openDetail(c),'获取详情')
  })
 }
 function setBusy(on){
  busy=on;
  for(const el of [$('orbitSend'),$('pickChart'),$('orbitDownload'),$('shareChart'),$('cloudHost'),$('chartText'),$('allowShare'),$('applyLevel'),$('postLevel')])el.disabled=on;
  pane.classList.toggle('working',on)
 }
 // Preserve a previous bundled high score when its identical chart is downloaded.
 const formerScores=[
  {"id":"e1a153c2cb44446ba29846f7d207e07f","old":"82ef4a51c26474b3466044b0cfbf","project":"139e877bb2aaa4b3499384ba8b4a","sha":"6a5a1953583cbb0c95a3a3f49dfdc7d8f0a40fa7526e5b31013accedcb093671","copies":["b8ca2e5e1ca994b1bc5f20cbc344"],"hashes":["3e2a089b6393081bc976dfc81eba3cb418a40391de38b032354c5e27c913f296","48ff5d0aca755aef08174196b493ec38ab9546b9b5dcff2908d4f5e220cfe585","e24aa81735f20e1bdd383b8d2d75c8bc6e556319c15af97043bd64c7bf876515"],"title":"B.B.K.K.B.K.K.","level":"15","notes":902,"aliases":[],"packages":["93b64e662fe51b178f5980cf9d824547","ios-002f6e360153d725280d6784-001800f2c7dfd7d99b016aa0","3b6ede1af4714af091506305479b7e88","ios-002f6e360153d725280d6784-0016624e84abff27dfdb593c","3354c05b83d552d6efff2f49616a1a31","ios-002f6e360153d725280d6784-0010fa5dce7a4d99a54b2f96"],"releases":["fdcb217485d21d1514ca0b0aa635357b4de3110cef71312bbc72fb80f178966f","6a5a1953583cbb0c95a3a3f49dfdc7d8f0a40fa7526e5b31013accedcb093671"]},
  {"id":"35420fd268314bc99aac09c4e6188c22","old":"1d5a496e6010e7c5156132eefec5","project":"2c411f0b4d0c7940820f0bfa8c96","sha":"748e3257dd674e4e61a46b11ea3173bafe34effaf63e0e0fed8166664de9c7aa","copies":["b3d5218872a368807dee860dab83","ec9d857961489616f3063fc78670"],"hashes":["d373750f5fc9c71af03c17872955362417c250f5874be359ff2ed3308fb0ecad","800db5657d339677a1bcf8785e01dde5c14b441aecc26c07bd9d45e66d9283ec"],"title":"Credits","level":"11","notes":418,"aliases":[],"packages":["c35f9909dc07567f09e4363dc4120bd8","ios-0023de6de70c41b7d1e1fa37-0006d50edabeb2128049f44c","05d6c91b7a613d1894b4ddfffcfb3975","ios-0023de6de70c41b7d1e1fa37-0006ded32c88b9cfb5349aea"],"releases":["748e3257dd674e4e61a46b11ea3173bafe34effaf63e0e0fed8166664de9c7aa","697c1e0c235931bfa89518af5abb68ad383c4fdcfd75fbd3289f94043b977cc9"]},
  {"id":"ea14941144432fbca7f32705df919634","old":"03e3db400cb8edaef6f27d8e7260","project":"03e3db400cb8edaef6f27d8e7260","sha":"42db3cae0d4f7ca38aa5e0af551655305975b2417b73b9bd7802a3fc45db2bac","copies":["4d2217d87a8a462c41336a2a4957"],"hashes":["8d33a3c1b14635d3cd43d60323c116439591b60608509282ac2b173b7caacc3c","848463e5cc9768adc63f96f78091aed988b0714589ffa8c9d8c370bffeac2b2e","2d9e0aa1e27de5868c6bec3a30cd65fd5f1a52f1165f4368fc24336c29aa6289","ab6440860d345ec4e79f84ebfe21b1e973194c24d99b253f79c4bae7d293211f"],"title":"FlavorScape!","level":"12","notes":888,"aliases":[],"packages":["9b27e58491bedb1cff182f3d33fc4757","ios-00629d46b864348f73ddc790-012d889145b5e9dbdbc42985","ea1c516fe4a1fc2bbba778c4582554dd","ios-00629d46b864348f73ddc790-012d851925d4e44af94614dd","7cf9a25f02322a97ade8398464992f44","ios-00629d46b864348f73ddc790-0091e692de30272aa74fb906","b0a9b8df168d74ce0e5ee43cad203f58","ios-00629d46b864348f73ddc790-0092184a7a1389879390af57"],"releases":["b51347e7b50ce246292d5db6984b040b42546a08256cd8e20f0e59ea5be1476a","42db3cae0d4f7ca38aa5e0af551655305975b2417b73b9bd7802a3fc45db2bac"]},
  {"id":"856b4b3ad6af45b969a0221ac20d5a1f","old":"a97c6c18e6ebfe978303f798cf41","project":"a5538bbc8282447c3ac054cb9456","sha":"856b4b3ad6af45b969a0221ac20d5a1f9204b1737cf6b0e6ccd1aa362be17797","copies":[],"hashes":["a5b32c7bc2c11ba5fbf29b9b6f01449add5e4861824b0cc8564aabf57e888e2e","41b4fbf7f74d7ec009adee08b2c77358d70d17079cae5f5ce2b5f7dad3c4006a"],"title":"enchanted love","level":"12","notes":846,"aliases":[],"packages":["0c51e0b9feb7fb7f5b8ef8555529235c","ios-002fe6360f25e69eee3ceb2f-002b6e0ae65922c3bace6a66","55a61715d6431ef3ba3359c9a0ea31f9","ios-002fe6360f25e69eee3ceb2f-00267463852e7edb51d0bd5d"],"releases":["7bb69c3a3b6509ec0ff01ba4b3e212b9bedff74fe787c456e465907e3572f574","856b4b3ad6af45b969a0221ac20d5a1f9204b1737cf6b0e6ccd1aa362be17797"]},
  {"id":"dc3313b478d2d46bb8a5064f98f17cff","old":"2f02d60dfcf2098a9b21f2f4ec2c","project":"2f02d60dfcf2098a9b21f2f4ec2c","sha":"dc3313b478d2d46bb8a5064f98f17cff8b4c96316773eb92132d505cccea5bee","copies":[],"hashes":["e903948efc0d0071a5e2d8f7abbdc491480e965603ba61c3ad4276afe75eb0ab","74de1ec2f330bce711024f2b704c361e54f99f559708a8b2ee36d775dfeb54c6"],"title":"ラグトレイン（延误列车）","level":"10","notes":611,"aliases":["ラグトレイン","延误列车","Lagtrain"],"packages":["0ad84ada9ec007da9697e32cb4074488","ios-005c8e0cd58cdd2abbafbb95-0042ed5a14f245124728fe64","d1bf6864352bb42167185a352da8b84f","ios-005c8e0cd58cdd2abbafbb95-0041ae398aab8305bc64054a"],"releases":["ba8325928c0c077ef984ba06730cab5512c87f55ed993ea3e90458df18447c86","dc3313b478d2d46bb8a5064f98f17cff8b4c96316773eb92132d505cccea5bee"]}
 ];
 // These five releases used two spellings of the same charter. Scope
 // normalization to their known titles, never to the whole community.
 const fold=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
 const chartName=value=>fold(value).replace(/[.!。·]/g,'');
 const credit=value=>fold(value).replace(/^aug6a$/,'amg6a');
 const releaseByName=new Map();
 for(const row of formerScores){
  for(const name of [row.title,...row.aliases])releaseByName.set(chartName(name),row)
 }
 function matchRelease(s){
  if(credit(s.charter)!=='amg6a')return;
  return releaseByName.get(chartName(s.title))
 }
 let cleanup=[],redirect=new Map();
 function canonicalId(id){return redirect.get(id)?.id||id}
 function preferProjects(entries){
  cleanup=[];redirect=new Map();
  const buckets=new Map(),skip=new Set();
  for(const s of entries){
   const row=matchRelease(s);
   if(!row||!s.id)continue;
   if(!buckets.has(row))buckets.set(row,[]);
   buckets.get(row).push(s)
  }
  for(const [row,items]of buckets){
   const project=items.find(s=>!s.imported&&s.source==='editor'&&(s.id===row.project||s.id===row.old));
   const known=s=>s.chartSha256?row.hashes.includes(s.chartSha256):
    row.packages.includes(s.packageId||s.id)||(!s.packageId&&row.copies.includes(s.id));
   const current=s=>s.chartSha256?s.chartSha256===row.hashes[0]:row.packages.slice(0,2).includes(s.packageId||s.id);
   // Only installed copies are candidates. Editable projects, unnamed
   // charts and alternate difficulties always stay independently accessible.
   const imports=items.filter(s=>s.imported&&(!s.level||fold(s.level)===fold(project?.level||row.level))&&
    fold(s.difficulty)===fold(project?.difficulty));
   const main=project||imports.find(current)||imports.find(known)||
    imports.find(s=>fold(s.level)===fold(row.level)&&+s.notes===row.notes);
   if(!main)continue;

   for(const s of imports){
    if(s===main)continue;
    const officialCopy=known(s);
    // A repacked ZIP can have an entirely new package ID. Use metadata
    // for reversible grouping only, never as authority to transfer records.
    if(!officialCopy&&(!s.level||!s.notes||+s.notes!==+main.notes||
      (s.artist&&main.artist&&fold(s.artist)!==fold(main.artist))))continue;
    if(officialCopy&&(project||known(main)))carryBest(s.id,project?row.old:main.id);
    skip.add(s);redirect.set(s.id,main);
    // Only a verified replacement may supersede an installed official copy.
    const proof=s.chartSha256||s.packageId||s.id;
    if(main.chart&&main.audio&&s.chart&&s.audio&&s.id!==main.id&&
       (project||current(main))&&(s.chartSha256?row.hashes:row.packages).includes(proof))
     cleanup.push({s,main,proof})
   }
  }
  return entries.filter(s=>!skip.has(s))
 }
 async function cleanCopies(){
  const plan=cleanup;
  if(!plan.length)return;
  // Persist the queue before removing old IDs so it survives a restart.
  for(const key of ['chosen','homeTrack','homeQueue']){
   const old=get(key,null);
   if(!old)continue;
   const next=Array.isArray(old)?[...new Set(old.map(canonicalId))]:canonicalId(old);
   if(JSON.stringify(next)===JSON.stringify(old))continue;
   store(key,next);
   if(JSON.stringify(get(key,null))!==JSON.stringify(next))return
  }
  for(const {s,main,proof} of plan){
   if(plan!==cleanup)return;
   if(main.id===s.id)continue;
   try{
    carryBest(s.id,main.id);
    const score=get('best.'+s.id,-1),best=get('best.'+main.id,-1);
    if(score>best)continue;
    const rank={ap:2,fc:1};
    if((rank[bestClear(s.id,score)]||0)>(rank[bestClear(main.id,best)]||0))continue;
    if(await request('remove',{songId:s.id,expectedPackage:proof}))forgetCopy(s.id)
   }catch(e){console.warn('旧谱副本暂未清理',e)}
  }
 }
 function carryBest(old,id){
  const score=get('best.'+old,-1);
  if(score>get('best.'+id,-1))store('best.'+id,score);
  if(score>=0)recordClear(id,bestClear(old,score))
 }
 // Some players downloaded the same chart before the built-in copy retired.
 // Do not associate an unrelated local import that happens to share the title.
 function restoreScores(songs){
  for(const {id,old} of formerScores){
   const installed=get('cloud.item.'+official+'/'+id,'');
   if(!installed||!songs.some(s=>s.id===installed))continue;
   const link=get(bySong(installed),null);
   if(link?.base===official&&link.id===id)carryBest(old,installed)
  }
 }
 // An import can reuse the old folder name. Drop only the local links,
 // never a cloud upload, the rating or the best score itself.
 function forgetCopy(id){
  try{
   const link=get(bySong(id),null);
   if(link)carryBest(id,'online.'+link.base+'/'+link.id);
   for(let i=localStorage.length-1;i>=0;i--){
    const key=localStorage.key(i);
    if(key&&/^nn[.]cloud[.](item|copy)[.]/.test(key)&&get(key.slice(3),'')===id)localStorage.removeItem(key)
   }
   localStorage.removeItem('nn.'+bySong(id))
  }catch(e){console.warn('清理本地曲目关联失败',e)}
 }
 function chooseHere(c,s){
  carryBest('online.'+base+'/'+c.id,s.id);
  const prior=formerScores.find(row=>row.id===c.id&&row.releases.includes(c.sha256));
  if(prior)carryBest(prior.old,s.id);
  store(bySong(s.id),{base,id:c.id,sha256:c.sha256});
  store('cloud.item.'+base+'/'+c.id,s.id);
  if(/^[a-f0-9]{64}$/.test(c.sha256))store('cloud.copy.'+c.id+'/'+c.sha256,s.id);
  if(c.myRating)store(ownRating(base,c.id),c.myRating)
 }
 async function download(){
  const c=selected;
  if(!c||busy)return;
  const present=local(c),updating=needsUpdate(c,present);
  if(present&&!updating){
   window.CloudRadio?.stop(true);chooseHere(c,present);
   $('search').value='';song=present;store('chosen',present.id);
   go('library',true);startPlay(false);return
  }
  prioritize(c,true);setBusy(true);
  const b=$('orbitDownload');b.textContent=updating?'正在更新…':'正在下载…';
  if(pilot(base))$('orbitSize').textContent=pretty(c.size)+'  ·  临时线路较慢，返回可取消';
  try{
   const data=await api('/'+c.id+'/download');
   b.textContent='校验谱包…';
   if(data.size!==c.size)throw Error('文件大小不符，未写入曲库。请重新下载。');
   if(!crypto.subtle)throw Error('此环境无法校验谱包，请使用正式客户端。');
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await data.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('');
   if(hash!==c.sha256)throw Error('谱包校验未通过，原曲库没有变化。');
   b.textContent='正在入库…';
   if(!window.NovaNetwork?.install)throw Error('请使用新版诺·星球客户端安装谱包。');
   const s=await window.NovaNetwork.install(new File([data],c.id+'.zip',{type:'application/zip'}),updating?present.id:'');
   if(!s?.id)throw Error('没有读到谱面，请重试。');
   chooseHere(c,s);
   await reload(song?.id);
   c.downloads++;paintDetail(c,true);sound(3);
   notice(updating?'谱面已更新，成绩已保留':'已加入曲库，离线也能玩');
   if(fromCard?.isConnected){
    const fresh=card(c,0,revision);fromCard.replaceWith(fresh);fromCard=fresh;pump()
   }
  }catch(e){paintDetail(c);if(e.cancelled)notice('已取消下载');else problem(e,download,updating?'更新':'下载')}
  finally{setBusy(false)}
 }
 let fileRevision=0,inspecting=false,suggestion=null;
 function clearMeter(){
  ++fileRevision;window.NovaDifficulty.cancel();inspecting=false;suggestion=null;
  $('chartEstimate').hidden=true;$('applyLevel').hidden=true;
  $('postLevel').value='';$('postLevel').disabled=false;
  $('chartMeter').textContent=''
 }
 $('applyLevel').onclick=()=>{if(suggestion&&!busy){$('postLevel').value=String(suggestion);$('orbitError').textContent=''}};
 $('postLevel').oninput=()=>{$('orbitError').textContent=''};
 async function chooseFile(){
  clearMeter();
  const ticket=fileRevision;
  const f=$('cloudFile').files[0],b=$('pickChart');
  b.replaceChildren();b.insertAdjacentHTML('beforeend',icon(f?'disc':'up'));b.append(tag('span',f?f.name+' · '+pretty(f.size):'选择单曲 ZIP'));
  $('orbitError').textContent='';
  if(!f)return;
  if(!f.size||!/[.]zip$/i.test(f.name)||f.size>uploadLimit()*MB){
   $('orbitError').textContent='请选择不超过 '+uploadLimit()+' MB 的单曲 ZIP。';return
  }
  inspecting=true;$('chartEstimate').hidden=false;$('postLevel').disabled=true;
  $('chartMeter').textContent='正在统计 Tap 和 Hold…';
  try{
   const stats=await window.NovaDifficulty.inspect(f);
   if(ticket!==fileRevision)return;
   const {tap,hold,total,peak,level}=stats;
   $('chartMeter').textContent=total?'Tap '+tap+'  ·  Hold '+hold+'  ·  共 '+total+' 键  ·  最密 1 秒 '+peak+' 键':'没有 Tap 或 Hold，请手填定数。';
   suggestion=level;
   if(level){
    $('applyLevel').textContent='建议 Lv.'+level;
    $('applyLevel').title='采用建议定数。按 Tap 与 Hold 总量、平均密度及最密 1 秒和 8 秒计算，忽略 Drag。';
    $('applyLevel').hidden=false;$('postLevel').value=String(level)
   }
  }catch{
   if(ticket===fileRevision)$('chartMeter').textContent='未能估算，请检查谱包或手填定数。'
  }finally{
   if(ticket===fileRevision){inspecting=false;$('postLevel').disabled=false}
  }
 }
 let previousPane='browse';
 function form(which){
  if(busy)return;
  if(sheet.hidden)previousPane=mode;
  switchTo(which);
  const share=which==='share';$('orbitError').textContent='';
  $('uploadFields').hidden=!share;$('hostFields').hidden=share;
  $('orbitForm').querySelector('h2').textContent=share?'上传谱面':'选择谱库';
  $('formHelp').textContent=share?(base===official?'GPT 谱库':'电脑谱库')+' · 单曲 ZIP 需包含谱面和音乐，最多 '+uploadLimit()+' MB。':'两边的投稿和评分分开保存，已下载的谱面都能离线玩。';
  $('orbitSend').textContent=share?(base===official?'公开发布':'发布到谱库'):'连接';
  if(share){if(!$('chartEstimate').hidden&&$('cloudFile').files[0])return;chooseFile()}
  else{typing=false;draftURL=base===official?computer:base;pickAddress(base!==official)}
 }
 function cancelForm(){
  switchTo(previousPane,-1);
  if(previousPane==='detail'&&selected)startMedia(selected);
  if(previousPane==='browse'&&!grid.children.length&&box.hidden)list()
 }
 async function showPosted(id){
  if(!validId(id))return;
  const rev=revision;
  try{const c=await api('/'+id,{read:true});if(rev===revision){query.value='';page=1;openDetail(c)}}
  catch(e){if(rev===revision)problem(e,()=>showPosted(id),'获取详情')}
 }
 async function submitForm(e){
  e?.preventDefault();if(busy)return;
  const error=$('orbitError');error.textContent='';
  if(mode==='server'){
   const next=typing?origin($('serverURL').value.trim()):official;
   if(!next){error.textContent='请输入 HTTPS 根地址，或本地网络的 HTTP 地址和 43821 端口。';return}
   resetCache();base=next;
   if(base===official)store('cloud.url',official);
   query.value='';page=1;selected=null;
   $('cloudFile').value='';$('chartText').value='';$('allowShare').checked=false;
   switchTo('browse',-1);retry();return
  }
  const f=$('cloudFile').files[0];
  if(!f||!f.size||!/[.]zip$/i.test(f.name)){error.textContent='请选择完整的单曲 ZIP。';return}
  if(f.size>uploadLimit()*MB){error.textContent='文件超过单包上限，请先压缩音频或曲绘。';return}
  if(inspecting){error.textContent='正在估算定数，请稍候。';return}
  const value=$('postLevel').value.trim();
  if(!/^[1-9]\d?(?:\.\d)?$/.test(value)){error.textContent='定数请填 1 到 99.9 之间的数，最多一位小数。';$('postLevel').focus();return}
  if(!$('allowShare').checked){error.textContent='请先确认你有分享这份作品的权限。';return}
  setBusy(true);$('orbitSend').textContent='正在上传…';
  try{
   const c=await api('?description='+encodeURIComponent($('chartText').value.trim())+'&level='+encodeURIComponent(value),{method:'POST',raw:f});
   if(!validId(c.id))throw Error('没有收到发布结果');
   $('cloudFile').value='';$('chartText').value='';$('allowShare').checked=false;
   clearMeter();query.value='';sort='new';page=1;release();grid.replaceChildren();
   firstPage=null;openDetail(c);sound(3);notice('发布成功，其他玩家已经可以下载了')
  }catch(e){if(e.cancelled)notice('已停止等待，发布状态请刷新谱库确认');else problem(e,submitForm,'上传')}
  finally{setBusy(false);$('orbitSend').textContent=base===official?'公开发布':'发布到谱库'}
 }
 function back(){
  if(!alertBox.hidden){closeAlert();return}
  if(busy){
   if(transfer){transfer.cancelled=true;transfer.abort()}
   else notice('正在写入曲库，请稍候');return
  }
  if(!sheet.hidden){cancelForm();return}
  if(mode==='detail'){
   selected=null;switchTo('browse',-1);
   if(!fromCard?.isConnected)list();else fromCard.focus({preventScroll:true});
   return
  }
  go('library',true)
 }
 function key(e){
  if(e.code==='Escape'){e.preventDefault();if(!e.repeat)back();return}
  if(!alertBox.hidden){
   if(e.code==='Tab'){e.preventDefault();(document.activeElement===$('issueBack')&&!$('issueRetry').hidden?$('issueRetry'):$('issueBack')).focus()}
   return
  }
  if(mode!=='browse')return;
  if(e.target===query){if(e.code==='Enter'){query.blur();page=1;list()}return}
  if((e.ctrlKey&&e.code==='KeyF')||e.code==='Slash'){e.preventDefault();query.focus();return}
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.code];
  if(step){
   e.preventDefault();const i=[...grid.children].indexOf(document.activeElement);
   grid.children[Math.max(0,Math.min(grid.children.length-1,i<0?0:i+step))]?.focus()
  }
 }
 function finished(s,r,auto){
  const vote=window.NovaVote;
  if(!vote)return;
  if(auto||r.auto){vote.hide();return}
  const link=get(bySong(s.id),null);
  const online=link&&validId(link.id)&&origin(link.base)===link.base;
  const key=online?ownRating(link.base,link.id):'cloud.local.'+s.id;
  let recorded=false;
  vote.show({rating:get(key,0),local:!online,submit:async value=>{
   if(online){
    const host=link.base;
    if(!recorded){
     await api('/'+link.id+'/played',{host,method:'POST',scope:false,data:{score:r.score,combo:r.combo}});
     recorded=true
    }
    const result=await api('/'+link.id+'/rating',{host,method:'PUT',scope:false,data:{rating:value}});
    if(result.myRating!==value)throw Error('评分未保存，请重试');
    firstPage=null
   }
   store(key,value);return value
  }})
 }
 $('explore').onclick=()=>{
  if(lock||frame||screenId!=='library'||RecordTrip.active)return;
  go('online');mode='browse';browse.hidden=false;sheet.hidden=true;detail.hidden=true;nav.hidden=false;
  query.value='';page=1;list(true,true)
 };
 $('orbitQuery').oninput=()=>{clearTimeout(debounce);debounce=setTimeout(()=>{if(mode==='browse'){page=1;list()}},280)};
 for(const b of all('#orbitSort button'))b.onclick=()=>{if(sort!==b.dataset.sortby){sort=b.dataset.sortby;page=1;list()}};
 $('orbitRefresh').onclick=()=>{resetCache();anim($('orbitRefresh').firstChild,[{transform:'rotate(0)'},{transform:'rotate(360deg)'}],450);retry()};
 $('cloudHost').onclick=()=>form('server');$('shareChart').onclick=()=>form('share');
 $('usePublic').onclick=()=>pickAddress(false);
 $('useComputer').onclick=()=>pickAddress(true);
 $('changeServer').onclick=()=>form('server');
 $('serverURL').onfocus=()=>{if(typing)$('serverURL').select()};
 $('orbitForm').onsubmit=submitForm;$('orbitForm').noValidate=true;$('orbitCancel').onclick=back;
 $('pickChart').onclick=()=>$('cloudFile').click();$('cloudFile').onchange=chooseFile;
 pages.firstElementChild.onclick=()=>{page--;list()};pages.lastElementChild.onclick=()=>{page++;list()};
 $('orbitList').onclick=back;$('orbitDownload').onclick=download;
 return {back,leave,key,finished,restoreScores,forgetCopy,preferProjects,canonicalId,cleanCopies}
})();


