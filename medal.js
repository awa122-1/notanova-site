'use strict';
// Score range and streak state are independent: e.g. a Good can earn SS + FC.
const NovaMedal=(()=>{
 const grade=p=>p===1000000?'SSS':p>=980000?'SS':p>=950000?'S':p>=900000?'A':p>=800000?'B':'C';
 // The live HUD distinguishes AUTO. The final screen shows what the notes earned.
 const outcome=r=>r.bad||r.miss||!(r.perfect||r.good)?'clear':r.good?'fc':'ap';
 const tier=r=>r.auto?'auto':outcome(r);
 const name={clear:'CLEAR',fc:'FULL COMBO',ap:'ALL PERFECT',auto:'自动演示'};
 // Rounded lettering drawn here to give all three platforms the same silhouette.
 const paths={
  C:'M58 20C35 2 13 18 13 46S35 91 58 72',
  B:'M14 46H38C64 46 64 13 37 13H14V79H38C69 79 69 46 38 46',
  A:'M9 79L35 13H37L63 79M17 60H54',
  S:'M57 20C42 6 13 13 14 29C15 48 59 40 58 61C57 81 30 85 12 71',
  L:'M15 13V79H56', E:'M56 13H14V79H56M14 45H49',
  R:'M14 79V13H36C66 13 66 50 36 50H14M34 50L60 79',
  F:'M56 13H14V79M14 46H50', U:'M13 13V56C13 88 59 88 59 56V13',
  O:'M36 12C4 12 4 80 36 80S68 12 36 12Z',
  M:'M9 79V13L36 54L63 13V79',P:'M14 79V13H36C67 13 67 52 36 52H14',
  T:'M8 13H64M36 13V79'
 };
 function letter(ch,paint,heavy=false){
  const w=heavy==='victory'?18.5:heavy?22:16;
  return '<svg viewBox="0 0 72 92" aria-hidden="true" style="overflow:visible"><g fill="none" stroke-linecap="round" stroke-linejoin="round">'+
   [[w+(heavy?9:10),'var(--edge)',heavy?2.5:4],[w+7,'#fff',0],[w,paint,0]].map(([width,color,y])=>
    '<path d="'+paths[ch]+'" stroke="'+color+'" stroke-width="'+width+'" transform="translate(0 '+y+')"/>').join('')+'</g></svg>'
 }
 function set(node,value){
  if(node.dataset.grade===value)return false;
  node.dataset.grade=value;node.hidden=!value;node.setAttribute('aria-label',value?'评级 '+value:'');
  if(!value){node.replaceChildren();return false}
  const id=node.id+'Ink';
  node.innerHTML='<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true"><defs><linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="0" y1="3" x2="10" y2="86">'+
   '<stop stop-color="var(--gleam)"/><stop offset=".49" stop-color="var(--inkHigh)"/>'+
   (value.startsWith('S')?'<stop offset="1" stop-color="var(--inkLow)"/>':'<stop offset=".5" stop-color="var(--inkLow)"/><stop offset="1" stop-color="var(--inkHigh)"/>')+
   '</linearGradient></defs></svg>'+
   [...value].map(ch=>'<i>'+letter(ch,'url(#'+id+')',true)+'</i>').join('');
  return true
 }
 const crownMark='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M3 14Q2 10 6 12L15 19L22 7Q24 3 26 7L33 19L42 12Q46 10 45 14L40 34Q24 30 8 34Z" fill="#ffb62d"/><path d="M10 40Q24 36 38 40" stroke="#ff8c51" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M24 14Q25 21 32 23Q25 24 24 31Q23 24 16 23Q23 21 24 14" fill="white"/></svg>';
 function setClear(node,tier){
  if(!set(node,tier.toUpperCase()))return;
  node.setAttribute('aria-label',name[tier]);
  if(tier==='ap')node.insertAdjacentHTML('beforeend',crownMark)
 }
 return {grade,outcome,tier,name,set,letter,crownMark,setClear}
})();
