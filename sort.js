'use strict';
// Sort only the filtered view. Radio keeps its selection, shuffle history and clock.
const CatalogSort=(()=>{
 const collate=new Intl.Collator('zh-CN',{numeric:true,sensitivity:'base'});
 const labels={title:'曲名',level:'难度',score:'得分'};
 let pref=null,button,menu,choices;
 const compareTitle=(a,b)=>collate.compare(a.title,b.title)||collate.compare(a.artist||'',b.artist||'')||a.id.localeCompare(b.id);
 function numeric(s){
  const raw=String(s.level??'').trim().replace(/^lv\.?\s*/i,'');
  const m=raw.match(/^(\d+(?:\.\d+)?)\s*(\+)?$/);
  return m?Number(m[1])+(m[2] ? .5 : 0):null
 }
 function apply(rows){
  if(!pref)return;
  const {key,dir}=pref;
  if(key==='title'){rows.sort((a,b)=>dir*compareTitle(a,b));return}
  const scores=new Map(rows.map(s=>[s,key==='level'?numeric(s):get('best.'+s.id,null)]));
  rows.sort((a,b)=>{
   const x=scores.get(a),y=scores.get(b);
   if(x==null||y==null)return (x==null)-(y==null)||compareTitle(a,b);
   return dir*(x-y)||compareTitle(a,b)
  })
 }
 function render(){
  button.classList.toggle('sorted',!!pref);
  button.title=pref?'按'+labels[pref.key]+(pref.dir>0?'升序':'降序')+'排列':'排序';
  button.setAttribute('aria-label','曲库排序，'+button.title);
  button.classList.toggle('asc',pref?.dir===1);
  for(const item of choices){
   const key=item.dataset.sort,checked=pref?.key===key,up=checked?pref.dir===1:key!=='score';
   item.setAttribute('aria-checked',String(checked));
   item.setAttribute('aria-label',labels[key]+(checked?'，当前'+(up?'升序':'降序')+'，点击反向':''));
   item.querySelector('.orderArrow').classList.toggle('up',up)
  }
 }
 function close(focus=false){
  if(!menu||menu.hidden)return;
  menu.hidden=true;button.setAttribute('aria-expanded','false');
  if(focus)button.focus({preventScroll:true})
 }
 function toggle(){
  if(!menu.hidden){close();return}
  if(lock||frame||screenId!=='library')return;
  Launch.postpone();menu.hidden=false;button.setAttribute('aria-expanded','true');
  anim(menu,[{opacity:0,transform:'translateY(-7px) scale(.87)'},{opacity:1,transform:'scale(1.018)',offset:.71},{opacity:1,transform:'none'}],244);
  choices.forEach((el,i)=>anim(el,[{opacity:0,transform:'translateX(9px)'},{opacity:1,transform:'none'}],185,undefined,32*i));
  if(button.matches(':focus-visible'))(choices.find(el=>el.dataset.sort===pref?.key)||choices[0]).focus({preventScroll:true})
 }
 function select(key,focus){
  const dir=pref?.key===key?-pref.dir:key==='score'?-1:1;
  pref={key,dir};store('catalogSort',pref);
  close(focus);render();resetWheel();drawList();sound(0);Launch.postpone();
  anim($('list'),[{opacity:.54,transform:'translateY('+9*dir+'px)'},{opacity:1,transform:'none'}],220)
 }
 function init(){
  const saved=get('catalogSort',null);
  if(saved&&Object.hasOwn(labels,saved.key)&&[1,-1].includes(saved.dir))pref=saved;
  button=$('sort');menu=$('sortMenu');choices=all('#sortMenu button');
  button.onclick=toggle;
  for(const el of choices)el.onclick=e=>select(el.dataset.sort,e.detail===0);
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('#order'))close()},true);
  document.addEventListener('focusin',e=>{if(!e.target.closest('#order'))close()});
  window.addEventListener('blur',()=>close());render()
 }
 function key(e){
  if(menu.hidden)return false;
  if(e.key==='Tab')return true;
  if(e.key==='Escape'){e.preventDefault();close(true);return true}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();const current=choices.indexOf(document.activeElement);
   choices[(e.key==='ArrowDown'?current+1:current<0?2:current+2)%3].focus({preventScroll:true})
  }else if(e.key==='F2'){close();return false}
  return true
 }
 return {init,close,apply,key,get open(){return !menu.hidden},get scoring(){return pref?.key==='score'}}
})();

