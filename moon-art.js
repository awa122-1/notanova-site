'use strict';
// Night sky, silver lake and the print that becomes the centre of the record.
// The PC layout uses 1440 × 810. The web composition anchors the
// reflection to the centre of its responsive hero instead of the PC disc.
window.MoonArt=(()=>{
 const {sin,cos,PI}=Math,turn=PI*2;
 const ease=(t,a,b)=>.5-.5*cos(PI*Math.max(0,Math.min(1,(t-a)/(b-a))));
 const paths=new Map();
 function shape(c,d,color){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  c.fillStyle=color;c.fill(paths.get(d))
 }
 function dot(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,turn);c.fillStyle=color;c.fill()
 }
 function line(c,x,y,u,v,width,color){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function gradient(g,...stops){for(const [at,col] of stops)g.addColorStop(at,col);return g}
 function halo(c,x,y,r,color){
  dot(c,x,y,r,gradient(c.createRadialGradient(x,y,0,x,y,r),[0,color],[1,color.slice(0,7)+'00']))
 }
 function spark(c,x,y,r,color,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r/10,r/10);
  shape(c,'M0-11Q1.6-1.6 10 0Q1.6 1.6 0 11Q-1.6 1.6-10 0Q-1.6-1.6 0-11Z',color);
  c.restore()
 }
 const seed=i=>{const k=sin(i*334.3+7.4)*25937;return k-Math.floor(k)};
 const stars=Array.from({length:158},(_,i)=>[seed(i+11),seed(i+201),.55+1.4*seed(i+390),seed(i+582)*turn]);
 const glints=[[92,195,6],[181,142,3],[328,165,6],[516,112,5],[648,205,9],[1288,218,7],[1343,470,4],[92,566,6],[558,576,5],[689,431,4]];
 let plate,plateKey;
 function horizon(c,left,top,right,bottom,water,web){
  c.fillStyle=gradient(c.createLinearGradient(0,top,0,water),[0,'#181b29'],[.55,'#242c40'],[.86,'#394761'],[1,'#627c9f']);
  c.fillRect(left,top,right-left,bottom-top);
  halo(c,992,411,497,'#88b5f340');
  halo(c,992,411,308,'#b4d4fa6b');
  c.save();c.translate(0,water);
  // Broad, low silhouettes keep the entire wordmark clear.
  c.save();
  if(web){c.translate(left,0);c.scale((right-left)/1440,.74)}
  shape(c,'M-3000 0V-101L0-101Q74-97 139-66T253-59Q318-76 408-40T557-31Q635-61 695-41T808-15L913-7 1016-4Q1163-10 1224-47T1370-96L1432-113H4200V1Z','#3c4b68');
  shape(c,'M-3000 1V-73H0Q57-83 126-51T284-29Q393-47 496-5L554 0H1152Q1211-9 1285-50T1435-72H4200V1Z','#2d3850');
  shape(c,'M-3000 0V-62H-27Q46-64 119-35T282-5L318 0H1202Q1270-33 1365-33L1440-46H4200V3H-3000Z','#21283d');
  c.restore();
  c.fillStyle=gradient(c.createLinearGradient(0,0,0,bottom-water),[0,'#344663'],[.34,'#263247'],[1,'#181e2c']);
  c.fillRect(left,0,right-left,bottom-water);
  c.save();c.beginPath();c.rect(left,0,right-left,bottom-water);c.clip();
  c.translate(992,0);c.scale(1,.52);halo(c,0,0,432,'#88abd856');halo(c,0,0,165,'#b3dafa43');c.restore();
  line(c,566,0,1331,0,1.4,gradient(c.createLinearGradient(566,0,1331,0),[0,'#8cc6ff00'],[.56,'#d4e7ffb5'],[1,'#8cc6ff00']));
  for(const u of [162,179,190,197,204,300,312,318,1331,1346,1352,1371,1380,1386,1400]){
   const x=web?left+(right-left)*u/1440:u;
   const y=-(4+seed(x)*8);
   dot(c,x,y,1.4,'#ffd798');halo(c,x,y,7,'#ffc77346');
   line(c,x,5,x+.5,9,1.2,'#fddab032')
  }
  c.restore()
 }
 function meteor(c,t,x,y,len){
  if(t<=0||t>=1)return;
  c.save();c.translate(x-len*t,y+len*.45*t);c.rotate(-.424);
  c.globalAlpha*=sin(t*PI)**1.8;
  const tail=gradient(c.createLinearGradient(0,0,112,0),[0,'#dbf9ff'],[1,'#8fbfff00']);
  shape(c,'M0-1.6 114 0 0 1.6Z',tail);spark(c,0,0,5,'#fcffff');c.restore()
 }
 function boat(c,t,x,y){
  c.save();c.translate(x+sin(t*.37)*9,y+sin(t*1.25)*1.6);c.rotate(.03*sin(t*1.14));
  line(c,-36,8,34,8,1.6,'#9accff4a');
  line(c,-19,13,10,13,1.5,'#bfd6ff48');
  shape(c,'M-29-10 0-3 32-11 17 6H-15Z','#99b9e3');
  shape(c,'M-29-10 4-1 17 6H-15Z','#d9ebff');
  shape(c,'M-11-5 2-22 13-5 1-1Z','#ffe4ad');
  shape(c,'M-11-5 2-22 1-1Z','#fff6d6');
  halo(c,1,-11,27,'#ffd88865');
  spark(c,1,-33+sin(t*1.7)*2,4.3,'#ffdc94');
  c.restore()
 }
 function background(c,w,h,{night,lunar:t,x,y},age,web=null){
  if(night<=0)return;
  const s=web?Math.max(w/2300,h/810):Math.min(w/1440,h/810),half=w/(2*s),tall=h/(2*s);
  const left=(web?992:720)-half,top=web?411-web.cy/s:405-tall;
  const right=left+half*2,bottom=top+tall*2,unit=web?web.size/(800*s):1;
  const water=web?top+1.47*tall:672+.52*(tall-405);
  const key=[w,h,top,s].join('/');
  if(!plate||plateKey!==key){
   plate??=document.createElement('canvas');plate.width=w;plate.height=h;plateKey=key;
   const p=plate.getContext('2d',{alpha:false});
   p.setTransform(s,0,0,s,-s*left,-s*top);horizon(p,left,top,right,bottom,water,web);
  }
  c.save();c.resetTransform();c.globalAlpha=night;c.drawImage(plate,0,0);
  if(night<1){
   // A veil of twilight keeps the bright snow and the night sky from mixing to a flat grey.
   c.globalAlpha=1.22*night*(1-night);
   c.fillStyle=gradient(c.createLinearGradient(0,0,0,h),[0,'#62769c'],[.62,'#97adcf'],[1,'#c5cde2']);
   c.fillRect(0,0,w,h)
  }
  c.setTransform(s,0,0,s,-s*left,-s*top);c.lineCap='round';
  const dx=x*4,dy=y*3;
  for(const [u,v,r,phase] of stars){
   const a=left+u*(right-left),b=top+v*(water-top-66);
   if((a-992)**2+(b-411)**2<(unit*208)**2)continue;
   const spare=web?Math.abs(a-992)<370*unit&&b>411+unit*200:a>90&&a<675&&b>205&&b<540;
   c.globalAlpha=night*(.47+.31*sin(t*.91+phase))*(spare?.21:1);
   dot(c,a+dx*r,b+dy*r,r,r>1.64?'#d2ebff':'#aacdff')
  }
  for(const [a,b,r] of glints){
   const u=web?left+(right-left)*a/1440:a,v=web?top+(water-top)*b/672:b;
   if(web&&Math.abs(u-992)<225*unit)continue;
   c.globalAlpha=night*(.71+.27*sin(t*1.47+a));spark(c,u+dx,v+dy,r,a%2?'#ffdc9f':'#beebff')
  }
  c.globalAlpha=night;
  // Clouds are sky elements. They neither bounce with a tap nor fold into the record.
  clouds(c,t,dx,dy,unit,web?half:Infinity);
  c.save();if(web)c.translate(268,top);
  meteor(c,((t+2)%12)/1.48,724,26,252);
  meteor(c,((t+6.1)%16)/1.43,1470,219,198);
  if(age<2){meteor(c,age/.94,1030,26,370);meteor(c,(age-.17)/1.21,888,29,314)}
  c.restore();
  const depth=bottom-water;
  for(let i=0;i<80;i++){
   const k=seed(940+i),b=water+2+k*depth;
   const a=left+seed(1100+i)*(right-left);
   const len=5+seed(70+i)*57;
   c.globalAlpha=night*(.09+.06*sin(t*1.2+i));
   line(c,a-len,b,a,b,1.2+k,'#91c9ff')
  }
  for(let i=0;i<50;i++){
   const k=(i+.1)/50,ang=t*1.6+i*2.24,b=water+1+k*k*depth;
   const a=992+(seed(i+760)-.5)*(92+183*k)+sin(ang)*9;
   const len=(10+seed(703+i)*45)*(1.03-.43*k);
   c.globalAlpha=night*(.54+.28*sin(ang+4))*(1-.9*k);
   line(c,a-len,b,a+len,b,1.4+k*1.5,i%4?'#badeff':'#ffefce')
  }
  c.globalAlpha=night;boat(c,t,web?992-half*.55:775,water+depth*(web?.28:.37));
  c.restore()
 }
 // A softly shaded print with rounded seas, a few bevelled craters and a pale rim.
 let face;
 function surface(){
  if(face)return face;
  face=document.createElement('canvas');face.width=face.height=1128;
  const p=face.getContext('2d');p.setTransform(3,0,0,3,564,564);
  p.beginPath();p.arc(0,0,188,0,turn);p.clip();
  p.fillStyle=gradient(p.createRadialGradient(-58,-89,8,-31,-44,245),
   [0,'#fffef0'],[.52,'#fff8e3'],[.82,'#e5efff'],[1,'#adcdf6']);
  p.fillRect(-188,-188,376,376);
  // Broad mare shapes and sunlit edges, leaving the middle open for the smile.
  shape(p,'M-186-36C-160-35-161-67-126-65C-118-71-125-95-99-96C-80-97-80-117-51-110C-25-102-33-78-48-67Q-66-57-73-36C-82-11-103-13-111 7Q-130 45-165 22L-199 49Z','#a2bee337');
  shape(p,'M43-180Q41-151 76-145C85-114 124-129 123-102C121-77 147-72 154-88L171-131Z','#93b7ed38');
  shape(p,'M183-67Q175-37 148-33C116-29 127-4 109 11C93 25 103 54 129 60C144 63 154 57 161 83L214 95Z','#87afe634');
  shape(p,'M-125 90Q-105 102-84 94C-36 82-58 118-17 120C4 121 2 144 20 148Q64 158 41 191H-158Z','#a1bfe944');
  for(const [a,b,r,k] of [[-94,-67,29,.86],[-126,-26,12,.83],[-50,-120,11,.75],[-25,-138,5,.76],
   [68,-119,18,.82],[103,-95,7,.91],[135,13,26,.82],[93,55,11,.95],[139,56,7,.9],
   [-116,71,17,.79],[-91,110,7,.9],[-54,115,23,.85],[-18,138,9,.87],[63,116,6,.87]]){
    p.save();p.translate(a,b);p.rotate(Math.atan2(b,a));p.scale(k,1);
    dot(p,0,0,r,'#8aa9d63e');
    const dir=.94-Math.atan2(b,a);
    p.beginPath();p.arc(0,0,r,dir-1.13,dir+1.13);p.strokeStyle='#ffffffe0';p.lineWidth=Math.max(1.3,r*.11);p.lineCap='round';p.stroke();
    p.restore()
  }
  p.lineCap='round';
  for(const [r,a,b,weight,color] of [[185,0,turn,6,'#fffefa'],[172,3.51,4.11,6,'#ffffffcf'],[172,4.19,4.25,6,'#ffffffcf'],[172,.36,.94,3,'#fff9']]){
   p.beginPath();p.arc(0,0,r,a,b);p.lineWidth=weight;p.strokeStyle=color;p.stroke()
  }
  return face
 }
 function clouds(c,t,dx,dy,unit,half){
  // Keep the bright tips outside the orbit, even at the innermost drift.
  // On narrow screens shorten the cloud tails and leave the moon full size.
  const width=Math.min(.79*unit,(half-238*unit)/266);
  if(width<=0)return;
  const silver=()=>gradient(c.createLinearGradient(-145,0,135,0),[0,'#61759700'],[.46,'#8faad0c7'],[.92,'#cddffaeb'],[1,'#eef7ff']);
  c.save();c.translate(992+dx*1.2*unit,411+dy*.56*unit);c.lineCap='round';
  c.save();c.translate(-(245*unit+137*width)+sin(t*.24)*13*unit,(129+3*sin(t*.38))*unit);
  c.scale(width,Math.min(width*1.22,.84*unit));
  shape(c,'M-147 18Q-70 8-45 8Q-27-11-2-8C25-52 69-42 84-11Q107-14 114 6Q136 8 137 18Z',silver());
  line(c,-76,23,75,23,2,'#96b8de9c');line(c,86,23,97,23,2,'#afceee9c');c.restore();
  c.save();c.translate(238*unit+115*width+sin(t*.19+1)*11*unit,(52+2*sin(t*.3+1))*unit);
  c.scale(-width*.85,Math.min(width*1.12,.74*unit));
  shape(c,'M-131 16Q-90 8-50 6Q-34-14-12-10Q22-56 58-18Q95-24 101 3Q123 0 131 16Z',silver());
  line(c,-33,23,108,23,2.6,'#afceee9c');c.restore();c.restore()
 }
 function disc(c,t,x,y,dusk,age){
  const u=ease(dusk,0,.99),phase=ease(age,0,.92)*(1-ease(age,1.44,2.57));
  c.save();
  if(u<1){
   // A circular sweep grows from the snowy sky. Its last edge clears the whole globe.
   c.beginPath();c.arc(71,-89,311*u,0,turn);c.clip();
  }
  c.drawImage(surface(),-188,-188,376,376);
  if(phase>0){
   c.save();c.beginPath();c.arc(0,0,185,0,turn);c.clip();
   const a=324-260*phase,b=-203+158*phase;
   dot(c,a,b,173,gradient(c.createRadialGradient(a,b,5,a,b,173),[0,'#283451'],[.94,'#405577'],[1,'#6580a6']));
   c.clip();c.globalAlpha*=phase;
   for(const [sx,sy,r] of [[-24,-70,5],[46,44,7],[103,-38,10],[-38,29,2],[9,68,3],[111,62,2],[41,-110,3]]){
    spark(c,sx,sy,r,'#ffe4a8',.15)
   }
   c.restore()
  }
  const smile=Expression.pet*(1-phase);
  if(smile>.01){
   c.save();c.translate(x*8,y*7);c.globalAlpha*=smile;
   for(const side of [-1,1]){
    c.strokeStyle='#354671';c.lineWidth=8;
    c.beginPath();c.moveTo(side*42-12,0);c.quadraticCurveTo(side*42,-21,side*42+12,0);c.stroke();
    line(c,side*60,18,side*76,18,9,'#ff9ea8')
   }
   c.strokeStyle='#354671';c.lineWidth=6;c.beginPath();c.arc(0,14,13,.17,PI-.17);c.stroke();c.restore()
  }
  c.restore()
 }
 function fringe(c,{lunar:t,exit,dusk,x,y},mix){
  const f=dusk*(1-exit)*(1-ease(mix,0,.37));
  if(f<=0)return;
  c.save();c.globalAlpha*=f;
  c.lineWidth=1.1;c.strokeStyle='#aecffe43';
  c.beginPath();c.arc(0,0,204,0,turn);c.stroke();
  c.translate(x*5,y*4);
  for(const [sx,sy,r,hue] of [[-172,-137,14,'#ffe1a0'],[-211,-104,5,'#d9f2ff'],[186,-148,9,'#fff4cf'],[211,137,13,'#ffdb8a'],[191,156,5,'#ceeaff'],[-260,19,6,'#b1daff']]){
   const k=sin(t*1.65+sy);
   halo(c,sx,sy,r*2.4,hue+'2f');spark(c,sx,sy,r*(1+.2*k),hue,k*.07)
  }
  c.restore()
 }
 return {background,disc,fringe}
})();
