'use strict';
(()=>{
  if(!ipc) return;
  const prefsButton=$('prefs'), prompt=$('prompt');
  const heading=document.querySelector('#settings .sheet h2');
  const row=document.createElement('div');
  row.className='novaUpdateRow';
  heading.before(row);
  row.append(heading);
  const button=document.createElement('button');
  button.type='button';
  button.id='checkUpdates';
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10a8 8 0 1 0-1.6 7M20 4v6h-6"/></svg><span aria-live="polite">检查更新</span>';
  row.append(button);
  const label=button.querySelector('span');
  let offer=null,checking=false,installing=false;
  function render(){
    prefsButton.classList.toggle('hasRelease',!!offer);
    prefsButton.setAttribute('aria-label',offer?'设置，有新版本':'设置');
    button.classList.toggle('hasRelease',!!offer);
    button.classList.toggle('busy',checking);
    button.disabled=checking||installing;
    label.textContent=installing?'正在更新':checking?'检查中…':offer?'发现新版本':'检查更新';
  }
  function progress(percent){
    if(!installing)return;
    prompt.querySelector('p').textContent=percent===100?'正在校验文件，完成后自动重启…':'正在下载更新  '+percent+'%';
  }
  ipc.addEventListener('message',e=>{
    if(Number.isInteger(e.data?.updatePercent))progress(e.data.updatePercent);
  });
  async function install(){
    if(installing||!offer)return;
    installing=true;render();
    const pc=!window.NovaMobile;
    if(pc){
      prompt.classList.add('updatingGame');
      modal('正在更新','正在连接下载服务…','',()=>{});
      $('yes').hidden=true;

    }
    try{
      await request('updateInstall');
      if(!pc)notice('请打开下载的 APK，按系统提示覆盖安装。',4500);
    }catch{
      if(!pc||prompt.open)offer=null;
      if(!pc||prompt.open)notice('更新未完成，可重试或前往 notanova.cn 手动下载。',4600);
    }finally{
      installing=false;
      if(pc){
        if(prompt.open&&prompt.classList.contains('updatingGame'))prompt.close();
        prompt.classList.remove('updatingGame');
        $('yes').hidden=false;
      }
      render();
    }
  }
  prompt.addEventListener('close',()=>{
    if(installing&&prompt.classList.contains('updatingGame')&&!prompt.open){
      request('updateCancel').catch(()=>{});
      $('yes').hidden=false;
      prompt.classList.remove('updatingGame');
    }
  });
  function showOffer(){
    if(!offer||screenId!=='settings'||prompt.open||installing)return;
    const target='v'+offer.version+' · '+offer.build;
    const message=window.NovaMobile?'将用浏览器下载 APK，完成后请打开文件覆盖安装。':'下载后会自动重启游戏。请先保存并关闭制谱器，已下载的谱面会保留。';
    modal('发现新版本',target+'  /  '+(offer.size/1000000).toFixed(1)+' MB　'+message,'更新',install);
  }
  async function check(manual){
    if(installing||checking)return;
    checking=true;render();
    try{
      const result=await request('updateCheck');
      if(typeof result?.available!=='boolean')throw Error();
      offer=result.available?result:null;
      if(manual&&screenId==='settings'){
        if(offer)showOffer();
        else notice('已是最新版本  v'+result.version+' · '+result.build);
      }
    }catch{
      if(manual&&screenId==='settings')notice('暂时无法检查更新，请稍后重试。');
    }finally{checking=false;render()}
  }
  let timer=setTimeout(()=>check(false),3500);
  button.onclick=()=>{clearTimeout(timer);if(offer)showOffer();else check(true)};
})();