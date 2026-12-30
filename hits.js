'use strict';
// Both applications read Surface/tap.wav and Surface/drag.wav. Hold heads use Tap.
const NovaHits=(()=>{
 async function load(ctx,type){
  try{
   const response=await fetch(type===1?'/hits/drag.wav':'/hits/tap.wav',{cache:'no-store'});
   if(!response.ok)throw Error(response.status);
   return await ctx.decodeAudioData(await response.arrayBuffer())
  }catch(e){console.warn('未能加载打击音，使用织拍备用音效',e);return null}
 }
 function strike(ctx,target,sample,type,when){
  if(sample){
   const src=ctx.createBufferSource();src.buffer=sample;src.connect(target);src.start(when);
   return src
  }
  const src=ctx.createOscillator(),gain=ctx.createGain();src.type='triangle';
  src.frequency.setValueAtTime(type===1?1670:1150,when);
  src.frequency.exponentialRampToValueAtTime(190,when+.045);
  gain.gain.setValueAtTime(.55,when);gain.gain.exponentialRampToValueAtTime(.001,when+.056);
  src.connect(gain).connect(target);src.start(when);src.stop(when+.06);
  return src
 }
 return {load,strike}
})();
