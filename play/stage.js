'use strict';
// The PW event evaluator and draw primitives below are adapted from the user's
// Pulseweave Surface engine. Only the game layer, without any editing state.
const worldW=1600,screenView=document.getElementById('view');
let gl=screenView.getContext('webgl2',{alpha:false,depth:false,antialias:false,powerPreference:'high-performance'}),ctx=gl?null:screenView.getContext('2d',{alpha:false}),program,uniform={};
const atlas=new Map(),sprites={},keys=eventKeys,positionCache=new WeakMap();
const glowRadius=80,holdRadius=NoteShapes.holdRadius;
let warmToken=0;
const rgba=s=>[0,2,4,6].map(i=>parseInt(s.slice(i,i+2),16)),hex=a=>a.map(x=>clamp(Math.round(x),0,255).toString(16).padStart(2,'0')).join('').toUpperCase();
function pos(o){
 if(!positionCache.has(o)){
  const p=String(o._pos||'').match(/\([^)]+\)/g)?.map(a=>a.slice(1,-1).split(',').map(Number));
  positionCache.set(o,p?.length?p:[[0,0,0]])
 }
 return positionCache.get(o)
}
function resize(){
 const scale=Math.min(innerWidth/worldW,innerHeight/900);
 const factor=settings?.quality==='low'?.6:settings?.quality==='medium'?.8:1;
 const ceiling=settings?.quality==='low'?.8:settings?.quality==='medium'?1.2:2.4;
 const dpr=settings?.resolution?settings.resolution/900:Math.min(ceiling,scale*Math.min(devicePixelRatio,2)*factor);
 const w=Math.max(1,Math.round(worldW*dpr)),h=Math.max(1,Math.round(900*dpr));
 if(screenView.width!==w)screenView.width=w;
 if(screenView.height!==h)screenView.height=h;
}
function customSprites(){
 const draw=NoteShapes.create(sprites);
 for(const key of ['chordGlow','chordHoldGlow'])draw(key,p=>{
  const R=glowRadius;
  p.scale(128/R,128/R);
  const light=p.createRadialGradient(0,0,0,0,0,R);
  for(const [r,alpha]of [[41,0],[44,1],[46,.96],[49,.82],[54,.56],[60,.30],[66,.125],[72,.035],[R,0]])
   light.addColorStop(r/R,'rgba(255,255,255,'+alpha+')');
  p.fillStyle=light;p.fillRect(-R,-R,2*R,2*R);
  if(key==='chordHoldGlow'){
   // Leave the translucent stem clear of the glow.
   const half=holdRadius+4,gap=p.createLinearGradient(-half,0,half,0);
   gap.addColorStop(0,'#fff0');gap.addColorStop(.06,'#fff');
   gap.addColorStop(.94,'#fff');gap.addColorStop(1,'#fff0');
   p.globalCompositeOperation='destination-out';p.fillStyle=gap;p.fillRect(-half,-R,half*2,R)
  }
 });
 draw('bar',p=>p.fillRect(-128,-128,256,256));
 draw('ring',(_,arc)=>arc(119,10));
 draw('seed',(_,arc)=>arc(121));
 draw('bubble',(_,arc)=>arc(93,40));
 draw('halo',(_,arc)=>{
  for(let a of [0,Math.PI])arc(120,8,a-.56,a+.56)
 });
 draw('star',p=>{
  p.beginPath();p.moveTo(0,-123);p.quadraticCurveTo(7,-9,116,0);p.quadraticCurveTo(7,9,0,123);
  p.quadraticCurveTo(-7,9,-116,0);p.quadraticCurveTo(-7,-9,0,-123);p.fill()
 });
 draw('dash',p=>{p.beginPath();p.roundRect(-125,-26,250,52,26);p.fill()})
}

function ease(k,x){
 if(!k)return x;
 let j=Math.floor((k-1)/3),m=(k-1)%3;
 const bounce=t=>t<1/2.75?7.5625*t*t:t<2/2.75?7.5625*(t-1.5/2.75)**2+.75:t<2.5/2.75?7.5625*(t-2.25/2.75)**2+.9375:7.5625*(t-2.625/2.75)**2+.984375;
 if(j===0)return m===0?1-Math.cos(x*Math.PI/2):m===1?Math.sin(x*Math.PI/2):.5-.5*Math.cos(Math.PI*x);
 if(x===0||x===1)return x;
 function into(u){
  switch(j){
   case 1:case 2:case 3:case 4:return u**(j+1);
   case 5:return 2**(10*(u-1));case 6:return 1-Math.sqrt(Math.max(0,1-u*u));
   case 7:{let v=1.70158*(m===2?1.525:1);return (v+1)*u**3-v*u**2}
   case 8:return -(2**(10*u-10))*Math.sin((10*u-10-(m===2?1.125:.75))*2*Math.PI/(m===2?4.5:3));
   case 9:return 1-bounce(1-u);default:return u
  }
 }
 return m===0?into(x):m===1?1-into(1-x):x<.5?into(2*x)*.5:1-into(2-2*x)*.5
}
function blend(a,b,u){return a.map((x,i)=>x+(b[i]-x)*u)}
function pathAt(p,u,bez){
 if(p.length===1)return p[0];if(p.length===2)return blend(p[0],p[1],u);
 if(!bez){let t=u*(p.length-1),i=clamp(Math.floor(t),0,p.length-2);return blend(p[i],p[i+1],t-i)}
 let a=p.slice();for(let n=a.length-1;n>0;n--)for(let i=0;i<n;i++)a[i]=blend(a[i],a[i+1],u);return a[0]
}
function value(o,k,t){
 let a=o.eventList[keys[k]],e=a[upper(a,t,'startTime')-1];
 if(!e)return k===0?pos(o)[0]:k===1?o.angle||0:k===2?o._color||'FFFFFFFF':o[['','','','scaleX','scaleY','scale'][k]]??1;
 let u=t>=e.endTime?1:ease(e.type,(t-e.startTime)/(e.endTime-e.startTime));
 if(k===0){const p=pos(e);return u===1?p[p.length-1]:u===0?p[0]:pathAt(p,u,e.pathType)}
 if(k===2)return u===1?e._endcolor:u===0?e._startcolor:hex(blend(rgba(e._startcolor),rgba(e._endcolor),u));
 let s=k===1?'Angle':'Scale';return e['start'+s]+(e['end'+s]-e['start'+s])*u
}
function initGraphics(){
 if(gl){
 const shader=(k,s)=>{let a=gl.createShader(k);gl.shaderSource(a,s);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));return a};
 program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,`#version 300 es
 uniform vec4 box;uniform vec2 rot;uniform float width;out vec2 uv;
 void main(){uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));vec2 p=(uv-.5)*box.zw;vec2 q=box.xy+mat2(rot.x,rot.y,-rot.y,rot.x)*p;gl_Position=vec4(q.x*2./width-1.,1.-q.y/450.,0.,1.);}`));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;in vec2 uv;uniform sampler2D img;uniform vec4 col;out vec4 frag;
 void main(){vec4 c=texture(img,uv);frag=c*col;}`));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);for(let key of ['width','box','rot','col'])uniform[key]=gl.getUniformLocation(program,key);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 }
}
let tints=new Map(),tintArea=0,colors=new Map();
let boundImage=null;
function bindSprite(img){
  if(img===boundImage&&atlas.has(img))return;
  boundImage=img;
  let tex=atlas.get(img);if(!tex){
   tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   if(Object.values(sprites).includes(img)){
    // Pad transparent texels before filtering to avoid a grey seam over the ribbon.
    let source=img;
    if(img===sprites.tap&&img.naturalWidth){
     source=document.createElement('canvas');source.width=img.width;source.height=img.height;
     source.getContext('2d').drawImage(img,0,0)
    }
    const pixels=source.getContext('2d').getImageData(0,0,img.width,img.height).data;
    for(let i=0;i<pixels.length;i+=4)if(!pixels[i+3])pixels[i]=pixels[i+1]=pixels[i+2]=255;
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,img.width,img.height,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
   }else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
   gl.generateMipmap(gl.TEXTURE_2D);atlas.set(img,tex)
  }else gl.bindTexture(gl.TEXTURE_2D,tex);
}
function draw(img,x,y,w,h,a,c,m=1){
 if(!img?.width||!w||!h||m<=0)return;
 let u=Math.cos(a),v=Math.sin(a),dx=(Math.abs(w*u)+Math.abs(h*v))/2,dy=(Math.abs(h*u)+Math.abs(w*v))/2;
 if(x+dx<0||x-dx>worldW||y+dy<0||y-dy>900)return;
 let rgb=colors.get(c);if(!rgb){rgb=rgba(c);if(colors.size>4096)colors.clear();colors.set(c,rgb)}
 let alpha=rgb[3]/255*m;if(alpha<.002)return;
 const sourceId=img.src;img=img.bitmap||img;
 if(gl){
  bindSprite(img);
  gl.uniform4f(uniform.box,x,y,w,h);gl.uniform2f(uniform.rot,u,v);gl.uniform4f(uniform.col,rgb[0]/255,rgb[1]/255,rgb[2]/255,alpha);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
 }else{
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(Math.sign(w),Math.sign(h));ctx.globalAlpha=alpha;
  w=Math.abs(w);h=Math.abs(h);
  if(img===sprites.bar){ctx.fillStyle='#'+c.slice(0,6);ctx.fillRect(-w/2,-h/2,w,h)}
  else{
   if(c.slice(0,6).toUpperCase()!=='FFFFFF'){
    let key=(sourceId||Object.keys(sprites).find(k=>sprites[k]===img))+c.slice(0,6),cc=tints.get(key);
    if(!cc){
     cc=document.createElement('canvas');cc.width=img.width;cc.height=img.height;let p=cc.getContext('2d');p.drawImage(img,0,0);p.globalCompositeOperation='multiply';p.fillStyle='#'+c.slice(0,6);p.fillRect(0,0,cc.width,cc.height);p.globalCompositeOperation='destination-in';p.drawImage(img,0,0);
     tintArea+=cc.width*cc.height;tints.set(key,cc);
     while(tintArea>16e6&&tints.size>1){let [k,r]=tints.entries().next().value;tints.delete(k);tintArea-=r.width*r.height}
    }img=cc
   }
   ctx.drawImage(img,-w/2,-h/2,w,h)
  }ctx.restore()
 }
}

let stageReady=false,tapReady;
function initStage(){
 if(stageReady)return;
 resize();customSprites();initGraphics();
 tapReady=NoteShapes.loadTap(sprites);
 stageReady=true
}
function releaseAtlas(){
 warmToken++;boundImage=null;
 if(gl)for(const tex of atlas.values())gl.deleteTexture(tex);
 atlas.clear();tints.clear();tintArea=0;colors.clear()
}
function warmImages(chart,images){
 if(!gl||gl.isContextLost()||!window.requestIdleCallback)return;
 const token=++warmToken;
 const sequence=[...Object.values(sprites)];
 const seen=new Set(sequence);
 let budget=14e6;
 // Warm small, early layers during countdown. Do not allocate large textures
 // speculatively, and never render a duplicate frame just to upload assets.
 if(!images.advance)for(const o of chart.order.slice().sort((a,b)=>a.startTime-b.startTime)){
  const img=images.get(o.path);
  if(!img||seen.has(img))continue;
  const area=img.width*img.height;
  if(area>2e6||area>budget)continue;
  budget-=area;seen.add(img);sequence.push(img)
 }
 let i=0;
 function prepare(deadline){
  if(token!==warmToken||gl.isContextLost())return;
  const start=performance.now();
  while(i<sequence.length&&deadline.timeRemaining()>1){
   const img=sequence[i++];if(!atlas.has(img))bindSprite(img);
   if(performance.now()-start>1.2)break
  }
  if(i<sequence.length)requestIdleCallback(prepare)
 }
 requestIdleCallback(prepare)
}
async function artResources(chart,dir,signal){
 if(ArtStream.needed(chart,dir)){
  const [cache]=await Promise.all([ArtStream.open(chart,dir,signal,null,Math.max(0,-settings.offset)),tapReady]);
  return cache
 }
 const images=new Map(),queue=dir?Array.from(new Set(chart.order.map(o=>o.path))).filter(Boolean):[];
 // Decode in small groups instead of allocating every large PNG at once.
 async function worker(){
  while(queue.length&&!signal.aborted){
   const name=queue.shift();
   if(typeof name!=='string'||/[\\/:]/.test(name))continue;
   const img=new Image();
   img.src=dir+encodeURIComponent(name)+'.png';
   try{await img.decode();if(!signal.aborted)images.set(name,img)}
   catch(e){console.warn('未能读取图层图片',name)}
  }
 }
 await Promise.all([tapReady,...Array.from({length:Math.min(4,queue.length)},worker)]);
 return images
}
// Reserve the central corridor for incoming heads. Directions are measured
// from the side of the rail. The first pair is enough for a fast Drag.
const sparks=[
 ['star',.24,144,320,33,0,.55],['dash',-.44,155,242,31,0,-.09],
 ['seed',.78,118,283,12,13,.09],['star',-.12,130,345,24,16,-.74],
 ['dash',-.64,145,226,29,15,.07],['bubble',.68,159,347,17,21,-.12],
 ['seed',-.06,178,351,10,33,-.12],['dash',.27,134,228,32,18,.12],
 ['bubble',-.92,111,326,16,12,.09],['seed',.93,146,289,12,9,-.12],
 ['star',.56,170,389,21,26,.61],['star',-.79,174,378,26,18,-.58],
 ['dash',-.33,192,306,23,29,-.08],['seed',-.57,155,361,9,22,.12]
];
let sparkBudget=0,stageBeat=0;
function bloom(x,y,age,c,power,axis,seed,light,accent,release,reduced){
 if(age<0)return;
 const ms=light?135:release?172:accent?228:196;
 if(age<ms){
  const u=age/ms,r=reduced?115:102+(light?40:accent?121:88)*(1-(1-u)**2.9);
  draw(sprites.ring,x,y,r,r,0,c,power*(1-u)**1.52*(light?.67:1));
  if(!reduced&&!light){
   const h=r+12+37*u;
   draw(sprites.halo,x,y,h,h,axis-.18+.45*u,c,power*.86*(1-u)**1.25)
  }
 }
 if(reduced||!sparkBudget)return;
 const count=Math.min(sparkBudget,settings.quality==='low'?3:settings.quality==='medium'?6:light?3:release?6:accent?14:10);
 const mirrored=seed%2===1?-1:1,scale=light?.63:release?.84:accent?1.04:.92;
 const clock=age*(light?1.62:release?1.32:1);
 for(let i=0;i<count;i++){
  const [kind,a,range,life,w,delay,spin]=sparks[i],u=(clock-delay)/life;
  if(u<0||u>=1)continue;
  const side=(i%2===0?1:-1)*mirrored;
  const leap=1-(1-u)**5,glide=u*(2-u),push=leap*.63+glide*.37;
  const angle=axis+(side<0?Math.PI:0)+side*(a+((seed+i*3)%9-4)*.023+spin*.13*glide);
  const r=50+(range*scale-50)*push;
  const width=w*scale*(.5+Math.min(1,u*9)*.63)*(1-u*u);
  const h=kind==='dash'?Math.min(width*1.5,28*scale):width;
  const fade=power*(1-u*u)*(1-u*.44)*(light?.8:1);
  if(width<2||fade<.04)continue;
  draw(sprites[kind],x+Math.cos(angle)*r,y+Math.sin(angle)*r+8*u*u,width,h,
   kind==='star'?angle+spin*push:angle,c,fade);
  sparkBudget--
 }
}
function feedback(n,lane,live,t,reduced){
 if(!n.result||n.result==='miss'||n.hitEffectAlpha===0)return;
 const age=t-n.struck,release=t-n.end,light=n.type===1,accent=n.chord||n.type===2;
 const life=light?214:accent?416:374,k=n.hitEffectAlpha/255;
 if(age<0||age>=life&&(!n.duration||release>=300||reduced&&release<0))return;
 const c=n._color.slice(0,6)+'FF';
 const seed=(n.lineId*11+Math.floor(n.time/83))%29;
 if(age<life){
  const [x,y]=value(lane,0,n.struck);
  bloom(800+x*100,450-y*100,age,c,k,-value(lane,1,n.struck)*Math.PI/180,seed,light,accent,false,reduced)
 }
 if(n.duration&&release>=0&&release<300){
  const [x,y]=value(lane,0,n.end);
  bloom(800+x*100,450-y*100,release,c,k,-value(lane,1,n.end)*Math.PI/180,seed+1,false,false,true,reduced)
 }else if(n.duration&&age>145&&release<0&&!reduced&&sparkBudget>=3){
  const u=(age-145)%365/365,r=124+14*u;
  draw(sprites.halo,live.x,live.y,r,r,live.a,c,k*.58*(1-u));
  for(let s of [-1,1]){
   const a=live.a+s*(u-.5)*.88,sz=(1-u)*u*55;
   draw(sprites.star,live.x+s*Math.cos(a)*r*.5,live.y+s*Math.sin(a)*r*.5,sz,sz,a,c,k*.91)
  }
  sparkBudget-=3
 }
}

// Surface's inversion artwork covers the Tap. Only the glow takes its colour.
function visibleTapMasks(layers,images,t){
 const masks=[];
 for(const o of layers){
  if(t<o.startTime||t>o.endTime)continue;
  const img=images.get(o.path);
  if(!img)continue;
  const scale=o.eventList.scaleEvents.length?value(o,5,t):1;
  if(Math.abs(img.width*value(o,3,t)*.9*scale-89)>=3||Math.abs(img.height*value(o,4,t)*.9*scale-89)>=3)continue;
  const color=value(o,2,t);
  if(color.endsWith('00'))continue;
  const [x,y]=value(o,0,t);
  masks.push({x:worldW/2+x*100,y:450-y*100,color})
 }
 return masks
}
function chordTint(n,x,y,t,chart,images){
 const cores=chart.chordCores.get(n.time);
 let c=n._color,partner;
 if(cores)for(let i=cores.length-1;i>=0;i--){
  const {line,o}=cores[i];
  if(t>o.endTime||!images.has(o.path))continue;
  const at=Math.max(t,o.startTime),color=value(o,2,at);
  if(color.endsWith('00'))continue;
  if(line!==n.lineId){
   if(n.type===1)partner??=color;
   continue
  }
  // At non-default speed the game moves the linked core with its head.
  if(t>=o.startTime&&(!o.link||chart.rate===1)){
   const [px,py]=value(o,0,at);
   if(Math.abs(worldW/2+px*100-x)>5||Math.abs(450-py*100-y)>5)continue
  }
  c=color.slice(0,6)+c.slice(6);break
 }
 const [r,g,b]=rgba(c),peak=Math.max(r,g,b);
 if(peak>=48||peak-Math.min(r,g,b)>=16)return c;
 const tint=partner?partner.slice(0,6):hex(blend([r,g,b],[255,255,255],.72));
 return tint+c.slice(6)
}
function paint(chart,images,t,reduced){
 if(!chart)return;
 if(typeof beat==='number'&&beat>0&&stageBeat!==beat){
  stageBeat=beat;document.getElementById('count').style.setProperty('--tick',beat+'ms')
 }
 // A fixed draw budget favours fresh impacts, including when a frame spans
 // several dense chords. Notes and judgement are never subject to this cap.
 sparkBudget=reduced?0:settings.quality==='low'?8:settings.quality==='medium'?18:gl?38:24;
 if(gl){
  if(gl.isContextLost())return;
  gl.viewport(0,0,screenView.width,screenView.height);gl.clearColor(.074,.074,.109,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(uniform.width,worldW)
 }else{
  ctx.setTransform(screenView.width/worldW,0,0,screenView.height/900,0,0);ctx.fillStyle='#13131c';ctx.fillRect(0,0,worldW,900)
 }
 const {notes,lanes,order,spans,lead,tail,rate}=chart;
 // During the lead-in expose the opening composition while notes keep travelling.
 const sceneTime=Math.max(0,t);
 images.advance?.(sceneTime);
 const frames=spans.size?spans.get(Math.max(0,Math.floor(t/500)))||[]:order;
 // Constant lanes (especially invisible point targets) do not need three
 // event searches or trigonometric evaluation on every display refresh.
 const actual=chart.transforms??=lanes.map(o=>{
  const [x,y]=pos(o)[0],a=-finite(o.angle)*Math.PI/180;
  return {x:800+x*100,y:450-y*100,a,u:Math.sin(a),v:-Math.cos(a),c:o._color}
 });
 const moving=chart.movingLanes??=lanes.map((o,i)=>({i,e:o.eventList})).filter(({e})=>e.moveEvents.length||e.rotateEvents.length||e.colorModifyEvents.length);
 for(const {i,e}of moving){
  const o=lanes[i],dst=actual[i];
  if(e.moveEvents.length){
   const p=value(o,0,sceneTime);dst.x=800+p[0]*100;dst.y=450-p[1]*100
  }
  if(e.rotateEvents.length){
   const a=-value(o,1,sceneTime)*Math.PI/180;
   if(dst.a!==a){dst.a=a;dst.u=Math.sin(a);dst.v=-Math.cos(a)}
  }
  if(e.colorModifyEvents.length)dst.c=value(o,2,sceneTime)
 }
 let idx=0;
 function artwork(layer){
  while(idx<frames.length&&frames[idx].layer<=layer){
   const o=frames[idx++];
   if(sceneTime<o.startTime||sceneTime>o.endTime)continue;
   const img=images.get(o.path);if(!img)continue;
   const n=o.link;
   if(n&&t<0&&n.time-t>n.life)continue;
   if(n&&n.result&&(!n.duration||n.result==='miss'))continue;
   const c=value(o,2,sceneTime);if(c.endsWith('00'))continue;
   const scale=o.eventList.scaleEvents.length?value(o,5,sceneTime):1;
   let w=img.width*value(o,3,sceneTime)*.9*scale,h=img.height*value(o,4,sceneTime)*.9*scale;
   let x,y,a=-value(o,1,sceneTime)*Math.PI/180;
   if(n&&(t<0||rate!==1||n.result)){
    const lane=actual[n.lineId],dist=n.result?0:Math.max(0,n.time-t)*n.speedAt;
    const mid=o.stripe?((n.end-t)*n.speedAt+dist)*.5:dist;
    x=lane.x+lane.u*mid;y=lane.y+lane.v*mid;
    if(o.stripe){h=Math.abs((n.end-t)*n.speedAt-dist);a=lane.a+(n.speedAt<0?Math.PI:0)}
   }else{
    const p=value(o,0,sceneTime);x=800+p[0]*100;y=450-p[1]*100
   }
   draw(img,x,y,w,h,a,c)
  }
 }
 artwork(0);
 const rails=chart.visibleRails??=actual.filter((o,i)=>!lanes[i]._color.endsWith('00')||lanes[i].eventList.colorModifyEvents.length);
 for(const {x,y,u,v,c,a}of rails){
  if(c.endsWith('00'))continue;
  for(const d of [-1,1])draw(sprites.bar,x+u*d*1848,y+v*d*1848,4,3600,a,c);
  draw(sprites.ring,x,y,107,107,0,c)
 }
 artwork(1);
 const first=upper(notes,t-Math.max(tail,590)-1),last=upper(notes,t+lead),regular=[],inner=[];
 let masks;
 for(let i=last-1;i>=first;i--){
  const n=notes[i],{x,y,u,v,a}=actual[n.lineId];
  const dt=n.time-t;
  if(dt>n.life||n.end<t-420)continue;
  feedback(n,lanes[n.lineId],actual[n.lineId],t,reduced);
  if(n.end<t||n.result&&!n.duration||n._color.endsWith('00'))continue;
  const dist=n.result?0:Math.max(dt,0)*n.speedAt,px=x+u*dist,py=y+v*dist;
  const head={n,x:px,y:py,u,v,a,dist};
  (n.inner?inner:regular).push(head);
  if(n.chord&&dt>=0&&!n.result){
   const size=n.type===1?glowRadius:glowRadius*2;
   if(px< -size/2||px>worldW+size/2||py< -size/2||py>900+size/2)continue;
   let tint=chordTint(n,px,py,sceneTime,chart,images);
   if(n.type===0&&chart.tapMasks.length){
    masks??=visibleTapMasks(chart.tapMasks,images,sceneTime);
    for(const mask of masks)if(Math.abs(px-mask.x)<=5&&Math.abs(py-mask.y)<=5)tint=mask.color.slice(0,6)+tint.slice(6)
   }
   const ribbon=n.type===2&&Math.abs(n.duration*n.speedAt)>41;
   const rot=ribbon?a+(n.speedAt<0?Math.PI:0):0;
   draw(ribbon?sprites.chordHoldGlow:sprites.chordGlow,px,py,size,size,rot,tint)
  }
 }
 function note({n,x,y,u,v,a,dist}){
  const c=n._color,m=n.result==='miss'?.3:1;
  if(n.type===2){
   const len=(n.end-t)*n.speedAt-dist,rot=a+(n.speedAt<0?Math.PI:0);
   if(len)draw(sprites.holdBody,x+u*len/2,y+v*len/2,holdRadius*2,Math.abs(len),rot,c,m);
   draw(sprites.holdHead,x,y,89,89,rot,c,m)
  }else if(n.type===1)draw(sprites.drag,x,y,48,48,0,c,m);
  else draw(sprites.tap,x,y,89,89,0,c,m)
 }
 regular.forEach(note);artwork(2);inner.forEach(note);artwork(3)
}

