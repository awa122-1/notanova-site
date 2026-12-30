'use strict';
// Kept in sync with the Surface note renderer. Callers own their local canvases.
// Resolve the Tap asset relative to this script in both the menu and the play frame.
const NoteShapes=(()=>{
 const tapUrl=new URL('tap.png?v=split3',document.currentScript.src).href;
 const holdRadius=31;
 function create(sprites){
 const draw=(name,fn)=>{
  const c=document.createElement('canvas');sprites[name]=c;c.width=c.height=256;
  const p=c.getContext('2d');p.translate(128,128);p.lineCap='round';p.lineJoin='round';p.fillStyle=p.strokeStyle='white';
  const arc=(r,w,a=0,b=2*Math.PI)=>{p.beginPath();p.arc(0,0,r,a,b);if(w){p.lineWidth=w;p.stroke()}else p.fill()};
  fn(p,arc)
 };
 // Surface's vector fallback is only used if its Tap texture fails to decode.
 draw('tap',(p,arc)=>{
  p.lineCap='butt';
  for(const a of [0,Math.PI])arc(120,16,a+.069,a+Math.PI-.069);
  arc(94)
 });
 draw('drag',(p,arc)=>{
  p.lineCap='butt';
  p.strokeStyle='rgba(9,12,27,.36)';arc(99,52);
  p.strokeStyle='#fff';arc(99,40)
 });
 draw('holdHead',(p,arc)=>{
  p.scale(256/89,256/89);arc(holdRadius);
  for(const [a,b]of [[9,171],[189,206],[-26,-9]])arc(41,5.5,a*Math.PI/180,b*Math.PI/180)
 });
 draw('holdBody',p=>{
  // Local y=0 always fades out, even on reverse lanes.
  const c=p.canvas;c.width=128;c.height=512;
  const fade=p.createLinearGradient(0,0,0,c.height);
  for(const [at,alpha]of [[0,0],[.12,.05],[.48,.47],[.86,1],[1,1]])
   fade.addColorStop(at,'rgba(255,255,255,'+alpha+')');
  p.fillStyle=fade;p.fillRect(0,0,c.width,c.height)
 });
  return draw
 }
 async function loadTap(sprites){
  const tap=new Image();
  tap.src=tapUrl;
  try{await tap.decode();sprites.tap=tap}
  catch{console.warn('Tap 素材加载失败，使用内置样式')}
 }
 return {holdRadius,create,loadTap}
})();
