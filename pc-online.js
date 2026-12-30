// WebView2 only. A ticket belongs to one bounded transfer and is never a local path.
(()=>{
 'use strict';
 if(self!==top||location.origin!=='https://nova.local'||!window.chrome?.webview)return;
 const send=(op,fields)=>window.request(op,fields);
 const limit=64*1024*1024,step=72*1024; // Base64 plus envelope fits the IPC message cap.
 function check(signal){
  if(signal?.aborted)throw signal.reason||new DOMException('已取消','AbortError');
 }
 function encode(blob){
  return new Promise((resolve,reject)=>{
   const reader=new FileReader();
   reader.onerror=()=>reject(reader.error||new Error('无法读取谱包。'));
   reader.onload=()=>resolve(reader.result.slice(reader.result.indexOf(',')+1));
   reader.readAsDataURL(blob);
  });
 }
 async function transfer(meta,body,signal){
  check(signal);
  const size=body?.size||0;
  if(size>limit)throw Error('单个谱包不能超过 64 MB。');
  const ticket=await send('communityOpen',{...meta,size});
  let dropped=false;
  function drop(){
   if(!dropped){dropped=true;send('communityDrop',{ticket}).catch(()=>{});}
  }
  signal?.addEventListener('abort',drop,{once:true});
  try{
   for(let offset=0;offset<size;offset+=step){
    check(signal);
    const data=await encode(body.slice(offset,offset+step));
    check(signal);
    await send('communityWrite',{ticket,offset,data});
   }
   check(signal);
   if(meta.method==='INSTALL')return await send('communityInstall',{ticket});
   await send('communitySend',{ticket});
   check(signal);
   // The native client has already validated the endpoint, status and size.
   // Read the original bytes as a Response instead of relaying a base64 string.
   return await fetch('/__community/'+ticket,{cache:'no-store',credentials:'omit',redirect:'error',signal});
  }catch(error){
   check(signal);
   throw error;
  }finally{
   signal?.removeEventListener('abort',drop);
   drop();
  }
 }
 async function request(url,{method='GET',headers,body,signal}={}){
  const address=new URL(url),auth=new Headers(headers).get('Authorization')||'';
  method=method.toUpperCase();
  if(!['GET','POST','PUT'].includes(method)||address.username||address.password||address.hash)
   throw Error('不支持的社区操作。');
  if(typeof body==='string')body=new Blob([body]);
  if(body!=null&&!(body instanceof Blob))throw Error('无法读取社区请求内容。');
  return transfer({method,url:address.href,auth},body,signal);
 }
 async function install(file,existingLocalId){
  if(!(file instanceof Blob)||!file.size||!/\.zip$/i.test(file.name||''))throw Error('请选择完整的单曲 ZIP 谱包。');
  // The shared catalog uses '' for a new copy. The PC host reserves IDs for updates.
  if(existingLocalId==='')existingLocalId=null;
  if(existingLocalId!=null&&(typeof existingLocalId!=='string'||!/^[a-f0-9]{28}$/.test(existingLocalId)))throw Error('找不到要更新的本地谱面。');
  return transfer({method:'INSTALL',existingLocalId},file);
 }
 window.NovaNetwork=Object.freeze({request,install});
})();
