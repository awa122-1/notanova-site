'use strict';
// Decode and resize in a separate realm. The page owns the transferred
// bitmap, including disposal on cancelled jumps or WebGL context loss.
self.onmessage=async({data:{id,blob,w,h,alpha}})=>{
 let bitmap;
 try{
  bitmap=await createImageBitmap(blob,{resizeWidth:w,resizeHeight:h,resizeQuality:'medium',premultiplyAlpha:alpha});
  if(bitmap.width!==w||bitmap.height!==h)throw Error('Unsupported bitmap scaling');
  self.postMessage({id,bitmap},[bitmap])
 }catch{bitmap?.close?.();self.postMessage({id})}
}
