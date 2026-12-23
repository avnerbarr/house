import * as T from 'three';
import {atlas} from './irradiance.js';

// Three projected lightmaps per storey. Interpolating in Y also lights moving objects.
export function indirect(scene,models,materials,height){
  const {width,depth,hours,step,bytes}=atlas;
  const decode=value=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));
  const raw=decode(bytes),indices=decode(atlas.indices),probes=decode(atlas.probes);
  const rooms=new T.DataTexture(probes,atlas.size,probes.length/(atlas.size*4));
  rooms.magFilter=rooms.minFilter=T.LinearFilter;
  rooms.wrapS=T.RepeatWrapping;
  rooms.needsUpdate=true;
  const slice=width*depth*3;
  const pixels=new Uint8Array(slice*3*4);
  for(let i=0;i<pixels.length/4;i++){
    const storey=Math.floor(i/slice);
    pixels[i*4+3]=indices[storey*width*depth+i%(width*depth)];
  }
  const map=new T.DataTexture(pixels,width,depth*9);
  map.magFilter=map.minFilter=T.LinearFilter;
  const bases=new T.Vector3();
  const uniforms={roomMaps:{value:rooms},reflectionGain:{value:0},bakedMap:{value:map},bases:{value:bases},bakeGain:{value:0}};
  const used=new Set(Object.values(materials));
  scene.traverse(o=>{if(o.isMesh)used.add(o.material)});
  for(const m of used){
    if(!m?.isMeshStandardMaterial||m.transparent)continue;
    m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,uniforms);
      shader.vertexShader='varying vec3 housePos;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',`
        #include <worldpos_vertex>
        housePos=(modelMatrix*vec4(transformed,1.)).xyz;`);
      shader.fragmentShader=`
        varying vec3 housePos;
        uniform sampler2D bakedMap,roomMaps;
        uniform float reflectionGain;
        uniform vec3 bases;
        uniform float bakeGain;
        vec3 houseLight(vec3 p,out float probe){
          probe=0.;
          float level=p.y>=bases.z-.03?2.:p.y>=bases.y-.03?1.:0.;
          float base=level==2.?bases.z:level==1.?bases.y:bases.x;
          vec2 grid=p.xz/${step.toFixed(3)};
          vec2 size=vec2(${width}.,${depth}.);
          if(any(lessThan(grid,vec2(0.)))||any(greaterThan(grid,size)))return vec3(0.);
          probe=round(texelFetch(bakedMap,ivec2(grid.x,grid.y+level*3.*size.y),0).a*255.);
          vec2 uv=clamp(grid,vec2(.5),size-.5)/size;
          float y=clamp((p.y-base)/${height.toFixed(3)}*2.,0.,2.);
          vec2 a=vec2(uv.x,(uv.y+level*3.+floor(y))/9.);
          vec3 light=mix(texture2D(bakedMap,a).rgb,texture2D(bakedMap,a+vec2(0.,1./9.)).rgb,fract(y));
          return 4.*light*light;
        }
      `+shader.fragmentShader.replace('#include <lights_fragment_maps>',`
        #include <lights_fragment_maps>
        float probe;
        irradiance+=bakeGain*houseLight(housePos+.09*transformDirectionByInverseViewMatrix(normal,viewMatrix),probe);
        if(probe>0.&&material.roughness<.75){
          vec3 dir=transformDirectionByInverseViewMatrix(reflect(-geometryViewDir,normal),viewMatrix);
          float rows=float(textureSize(roomMaps,0).y)/${atlas.size/2}.;
          vec2 uv=vec2(atan(dir.z,dir.x)/6.283185+.5,
            (probe-.5+clamp(asin(clamp(dir.y,-1.,1.))/3.141593,-.47,.47))/rows);
          vec3 local=texture2D(roomMaps,uv).rgb;
          radiance+=reflectionGain*local*local*(1.-smoothstep(.15,.75,material.roughness));
        }`);
    };
  }
  const levels=[models.basement,models.ground,models.upper];
  let lastHour,lastDusk;
  return (hour,dusk,enabled)=>{
    uniforms.bakeGain.value=enabled?.58:0;
    uniforms.reflectionGain.value=enabled?1.3-dusk:0;
    if(!enabled)return;
    levels.forEach(({root},i)=>bases.setComponent(i,root.visible?root.position.y:1000));
    if(hour===lastHour&&dusk===lastDusk)return;
    lastHour=hour;lastDusk=dusk;
    const a=hour<hours[1]?0:1;
    const t=T.MathUtils.clamp((hour-hours[a])/(hours[a+1]-hours[a]),0,1);
    const daylight=(1-dusk)*T.MathUtils.smoothstep(hour,5,8)*(1-T.MathUtils.smoothstep(hour,17,20));
    for(let floor=0;floor<3;floor++){
      const start=floor*4*slice*3;
      for(let i=0;i<slice*3;i++){
        const offset=start+i;
        const lo=raw[offset+a*slice*3],hi=raw[offset+(a+1)*slice*3],night=raw[offset+3*slice*3];
        const dest=(floor*slice+Math.floor(i/3))*4+i%3;
        pixels[dest]=Math.round(Math.sqrt(daylight*((1-t)*lo*lo+t*hi*hi)+dusk*night*night));
      }
    }
    map.needsUpdate=true;
  };
}
