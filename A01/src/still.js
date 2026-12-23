import * as T from 'three';

// Cache the finished, antialiased frame (including mirrors and glazing).
// Cinematic averages four subpixel views before the remaining lighting samples.
export function stillLighting(renderer){
  const toggle=document.createElement('button');
  toggle.id='trace';
  const modes=['Interactive','Realistic','Cinematic'];
  const basic=new URLSearchParams(location.search).has('basic');
  let mode=basic||matchMedia('(pointer:coarse)').matches?0:1;
  function label(done=false){
    toggle.textContent=modes[mode]+(done?' ✓':'');
    toggle.title='Lighting quality. Switch to '+modes[(mode+1)%3];
    toggle.setAttribute('aria-label',modes[mode]+' lighting. Switch to '+modes[(mode+1)%3]);
  }
  label();
  const narrow=matchMedia('(max-width: 990px)');
  function place(){document.querySelector(narrow.matches?'aside':'nav').prepend(toggle)}
  place();narrow.addEventListener('change',place);
  let frame=0,base,limit,current,view;

  toggle.onclick=()=>{
    mode=(mode+1)%3;
    label();
    current?.dispose();current=null;
    if(!mode){
      base?.dispose();base=null;
      surface.dispose();indirect.dispose();filtered.dispose();
    }
  };
  const surface=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),
    minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  const indirect=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const filtered=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const normals=new T.MeshNormalMaterial();
  const uniforms={
    photo:{value:null},depth:{value:surface.depthTexture},normalMap:{value:surface.texture},
    lightMapPass:{value:indirect.texture},clean:{value:filtered.texture},moving:{value:false},proj:{value:null},inv:{value:null},sampleIndex:{value:0}
  };
  const vertexShader=`varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`;
  const trace=new T.ShaderMaterial({uniforms,vertexShader,transparent:true,depthTest:false,
    fragmentShader:`
    varying vec2 coord;
    uniform sampler2D photo,depth,normalMap;
    uniform mat4 proj,inv;
    uniform float sampleIndex;
    uniform bool moving;
    vec3 positionAt(vec2 uv,float d){
      vec4 p=inv*vec4(uv*2.-1.,d*2.-1.,1.);
      return p.xyz/p.w;
    }
    void main(){
      float d=texture2D(depth,coord).r;
      vec3 contribution=vec3(.5);
      if(d<1.){
        vec3 p=positionAt(coord,d);
        vec3 n=normalize(texture2D(normalMap,coord).xyz*2.-1.);
        vec3 t=normalize(cross(n,abs(n.y)<.95?vec3(0,1,0):vec3(1,0,0)));
        // A rotated low-discrepancy sequence on the cosine-weighted hemisphere.
        float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        float count=moving?1.:2.;
        for(int k=0;k<2;k++){
          if(moving&&k==1)break;
          float index=sampleIndex*count+float(k);
          float angle=6.2831853*fract(seed+index*.618034);
          float r=fract(seed*13.7+index*.414214);
          vec3 ray=sqrt(1.-r)*n+sqrt(r)*(cos(angle)*t+sin(angle)*cross(n,t));
          float bias=max(.014,-p.z*.002);
          for(int i=1;i<=12;i++){
            float s=float(i)-.5*seed;
            float travel=.022*s+.012*s*s;
            vec3 q=p+n*bias+ray*travel;
            if(q.z>=-.04)break;
            vec4 clip=proj*vec4(q,1.);
            vec2 uv=clip.xy/clip.w*.5+.5;
            if(any(lessThan(uv,vec2(0)))||any(greaterThan(uv,vec2(1))))break;
            float hit=texture2D(depth,uv).r;
            float gap=positionAt(uv,hit).z-q.z;
            if(gap>0.&&gap<.06+.025*s){
              // Reject same-plane self hits and surfaces facing away from the ray.
              vec3 other=texture2D(normalMap,uv).xyz*2.-1.;
              float facing=smoothstep(.0,.4,-dot(ray,other));
              if(dot(n,other)>.98)continue;
              vec3 color=texture2D(photo,uv).rgb;
              float weight=exp(-1.55*travel)*smoothstep(0.,.045,length(uv-coord)*10.);
              contribution+=facing*weight/count*(.52*color*color-.41);
              break;
            }
          }
        }
      }
      gl_FragColor=vec4(contribution,1./(sampleIndex+1.));
    }`});
  // Filter only indirect light at its native resolution. The main image stays sharp.
  const denoise=new T.ShaderMaterial({uniforms,vertexShader,depthTest:false,
    fragmentShader:`
    varying vec2 coord;
    uniform sampler2D lightMapPass,depth,normalMap;
    uniform mat4 inv;
    uniform bool moving;
    float eyeZ(vec2 p){
      vec4 v=inv*vec4(p*2.-1.,texture2D(depth,p).r*2.-1.,1.);
      return v.z/v.w;
    }
    void main(){
      vec2 texel=1./vec2(textureSize(lightMapPass,0));
      float z=eyeZ(coord),weights=0.;
      vec3 n=texture2D(normalMap,coord).xyz*2.-1.;
      vec3 sum=vec3(0.);
      int radius=moving?1:2;
      for(int j=-radius;j<=radius;j++)for(int i=-radius;i<=radius;i++){
        vec2 offset=vec2(float(i),float(j));
        vec2 p=coord+texel*offset;
        vec3 other=texture2D(normalMap,p).xyz*2.-1.;
        float weight=smoothstep(.65,.96,dot(n,other))/(1.+abs(eyeZ(p)-z)*22.+.28*dot(offset,offset));
        sum+=texture2D(lightMapPass,p).rgb*weight;
        weights+=weight;
      }
      gl_FragColor=vec4(weights>0.?sum/weights:vec3(.5),1.);
    }`});
  const composite=new T.ShaderMaterial({uniforms,vertexShader,depthTest:false,
    fragmentShader:`
    varying vec2 coord;
    uniform sampler2D photo,clean;
    uniform bool moving;
    void main(){
      vec3 c=texture2D(photo,coord).rgb;
      vec3 delta=(texture2D(clean,coord).rgb-vec3(128./255.))*(moving?.38:1.);
      gl_FragColor=vec4(c*(1.+delta)+max(delta,vec3(0))*.18,1.);
    }`});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),trace);
  quad.frustumCulled=false;
  const camera=new T.Camera();
  const blend=new T.ShaderMaterial({vertexShader,depthTest:false,
    uniforms:{photo:uniforms.photo,current:{value:null},weight:{value:0}},
    fragmentShader:`varying vec2 coord;
      uniform sampler2D photo,current;
      uniform float weight;
      void main(){
        vec3 a=texture2D(photo,coord).rgb,b=texture2D(current,coord).rgb;
        gl_FragColor=vec4(sqrt(mix(a*a,b*b,weight)),1.);
      }`});
  const jitter=[[.375,.125],[-.125,-.375],[-.25,.25]];
  function antialias(){
    const {scene,cam,w,h}=view;
    const projection=cam.projectionMatrix,original=projection.clone();
    const [x,y]=jitter[frame-1];
    try{
      projection.elements[8]+=2*x/w;
      projection.elements[9]+=2*y/h;
      cam.projectionMatrixInverse.copy(projection).invert();
      renderer.render(scene,cam);
      renderer.copyFramebufferToTexture(current);
    }finally{
      projection.copy(original);
      cam.projectionMatrixInverse.copy(original).invert();
    }
    blend.uniforms.current.value=current;
    blend.uniforms.weight.value=1/(frame+1);
    quad.material=blend;
    renderer.render(quad,camera);
    renderer.copyFramebufferToTexture(base);
  }
  function capture(scene,cam,fast){
    frame=0;
    toggle.disabled=!cam.isPerspectiveCamera;
    label();
    if(!mode||toggle.disabled)return;
    limit=fast?1:mode===1?6:18;
    const {width:w,height:h}=renderer.domElement;
    if(!base||base.image.width!==w||base.image.height!==h){
      base?.dispose();
      current?.dispose();current=null;
      base=new T.FramebufferTexture(w,h);
      uniforms.photo.value=base;
    }
    renderer.copyFramebufferToTexture(base);
    if(mode===2&&!fast){
      current??=new T.FramebufferTexture(w,h);
      view={scene,cam,w,h};
    }
    const budget=fast?80000:mode===1?180000:360000;
    const scale=Math.min(fast?.38:.65,Math.sqrt(budget/(w*h)));
    const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale));
    surface.setSize(width,height);indirect.setSize(width,height);filtered.setSize(width,height);
    uniforms.moving.value=fast;
    uniforms.proj.value=cam.projectionMatrix;
    uniforms.inv.value=cam.projectionMatrixInverse;
    const hidden=[],previous=scene.overrideMaterial;
    scene.traverseVisible(o=>{
      if(o.material&&(o.material.transparent||!o.material.depthWrite||o.isReflector)){
        hidden.push(o);o.visible=false;
      }
    });
    try{
      scene.overrideMaterial=normals;
      renderer.setRenderTarget(surface);
      renderer.render(scene,cam);
    }finally{
      renderer.setRenderTarget(null);
      scene.overrideMaterial=previous;
      for(const o of hidden)o.visible=true;
    }
    frame=1;
    if(fast)refine();
  }
  function refine(){
    if(!frame||frame>limit)return;
    if(mode===2&&limit>1&&frame<=jitter.length)antialias();
    uniforms.sampleIndex.value=frame-1;
    quad.material=trace;
    renderer.setRenderTarget(indirect);
    const clear=renderer.autoClear;
    try{
      renderer.autoClear=false;
      renderer.render(quad,camera);
    }finally{
      renderer.autoClear=clear;
      renderer.setRenderTarget(null);
    }
    // Present progressive previews, keeping intermediate samples offscreen.
    if(frame!==limit&&frame%3!==0){frame++;return}
    quad.material=denoise;
    renderer.setRenderTarget(filtered);
    renderer.render(quad,camera);
    renderer.setRenderTarget(null);
    quad.material=composite;
    renderer.render(quad,camera);
    if(limit>1&&frame===limit)label(true);
    frame++;
  }
  return {capture,refine,get pending(){return frame>0&&frame<=limit}};
}
