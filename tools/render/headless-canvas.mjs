// Only geometry is exported; canvas-only textures are supplied by the final renderer.
const noop=()=>{},gradient={addColorStop:noop};
const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,measureText:()=>({width:10}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??noop});
global.document={body:{append:noop},createElement:()=>({getContext:()=>ctx,append:noop,add:noop,addEventListener:noop,style:{}}),querySelector:()=>({after:noop})};

global.Option=class Option{};
