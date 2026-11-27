import {pack} from './vendor/pack.mjs';
import {deflateSync,constants} from 'node:zlib';
import {formsOf,filtered,pngOfForm} from './vendor/scale.mjs';

// Bounded, deterministic search: retain the baseline as an upper bound,
// enumerate lossless representations, then refine two promising byte streams.
export function optimizeDetailed(rgba,width,height,{brute='grey'}={}) {
  if (!(rgba instanceof Uint8Array) || !Number.isInteger(width) || !Number.isInteger(height) || width<1 || height<1 || rgba.length!==width*height*4) throw new TypeError('invalid RGBA dimensions');
  let best=pack(rgba,width,height),choice={baseline:true},trials=1;
  const finalists=[];
  function trial(form,raw,filter,memLevel=9,strategy=constants.Z_DEFAULT_STRATEGY,retain=false,level=9) {
    const compressed=deflateSync(raw,{level,memLevel,strategy,windowBits:15});
    const png=pngOfForm(width,height,form,new Uint8Array(compressed));trials++;
    if(png.length<best.length) {
      best=png;choice={colourType:form.colourType,filter,memLevel,strategy,level};
    }
    if(retain) {
      finalists.push({form,raw,filter,bytes:png.length});
      finalists.sort((a,b)=>a.bytes-b.bytes);
      if(finalists.length>2)finalists.pop();
    }
  }
  const forms=formsOf(rgba);
  for(const form of forms) {
    for(const filter of [0,1,2,3,4,'minsum','pairs']) {
      const raw=filtered(form.samples,width,height,form.bpp,filter);
      trial(form,raw,filter,9,constants.Z_DEFAULT_STRATEGY,true);
    }
    if(brute===true || brute==='grey' && (form.colourType===0 || form.colourType===4)) {
      const raw=filtered(form.samples,width,height,form.bpp,'brute');
      trial(form,raw,'brute',9,constants.Z_DEFAULT_STRATEGY,true);
    }
  }
  for(const {form,raw,filter} of finalists) {
    trial(form,raw,filter,8,constants.Z_DEFAULT_STRATEGY);
    trial(form,raw,filter,8,constants.Z_FILTERED);
    trial(form,raw,filter,9,constants.Z_FILTERED);
    trial(form,raw,filter,9,constants.Z_RLE);
  }
  return {png:best,choice,trials};
}
export function optimize(rgba,width,height,options) {
  return optimizeDetailed(rgba,width,height,options).png;
}
