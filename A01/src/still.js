import * as T from 'three';

// Cache the finished, antialiased frame (including mirrors and glazing).
// Only the small indirect-light buffer is sampled again as the view settles.
export function stillLighting(renderer){
  const toggle=document.createElement('button');
  toggle.id='trace';
  toggle.setAttribute('aria-label','Ray trace');
  toggle.title='Progressive screen-space ray tracing when stationary in 3D';
  toggle.setAttribute('aria-pressed','false');
  toggle.textContent='Ray trace';
  const narrow=matchMedia('(max-width: 990px)');
  function place(){document.querySelector(narrow.matches?'aside':'nav').prepend(toggle)}
  place();narrow.addEventListener('change',place);
  let enabled=false,frame=0,base;
  const limit=12;
  toggle.onclick=()=>{
    enabled=!enabled;
    toggle.setAttribute('aria-pressed',String(enabled));
    if(!enabled){
      base?.dispose();base=null;
      surface.dispose();indirect.dispose();
    }
  };
  const surface=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),
    minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  const indirect=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const normals=new T.MeshNormalMaterial();
  const uniforms={
    photo:{value:null},depth:{value:surface.depthTexture},normalMap:{value:surface.texture},
    lightMapPass:{value:indirect.texture},proj:{value:null},inv:{value:null},sampleIndex:{value:0}
  };
  const vertexShader=`varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`;
  const trace=new T.ShaderMaterial({uniforms,vertexShader,transparent:true,depthTest:false,
    fragmentShader:`
    varying vec2 coord;
    uniform sampler2D photo,depth,normalMap;
    uniform mat4 proj,inv;
    uniform float sampleIndex;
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
        float angle=6.2831853*fract(seed+sampleIndex*.618034);
        float r=fract(seed*13.7+sampleIndex*.414214);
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
            vec3 color=texture2D(photo,uv).rgb;
            float weight=exp(-1.55*travel)*smoothstep(0.,.045,length(uv-coord)*10.);
            contribution+=weight*(.52*color*color-.41);
            break;
          }
        }
      }
      gl_FragColor=vec4(contribution,1./(sampleIndex+1.));
    }`});
  const composite=new T.ShaderMaterial({uniforms,vertexShader,depthTest:false,
    fragmentShader:`
    varying vec2 coord;
    uniform sampler2D photo,lightMapPass;
    void main(){
      vec3 c=texture2D(photo,coord).rgb;
      // Filter the lighting alone so fine wood grain stays sharp.
      vec2 offset=.65/vec2(textureSize(lightMapPass,0));
      vec3 average=texture2D(lightMapPass,coord+offset).rgb+
                   texture2D(lightMapPass,coord-offset).rgb+
                   texture2D(lightMapPass,coord+vec2(offset.x,-offset.y)).rgb+
                   texture2D(lightMapPass,coord+vec2(-offset.x,offset.y)).rgb;
      vec3 delta=average*.25-vec3(128./255.);
      gl_FragColor=vec4(c*(1.+delta)+max(delta,vec3(0))*.18,1.);
    }`});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),trace);
  quad.frustumCulled=false;
  const camera=new T.Camera();
  function capture(scene,cam,fast){
    frame=0;
    toggle.disabled=!cam.isPerspectiveCamera;
    const label=enabled&&fast?'Paused':'Ray trace';
    if(toggle.textContent!==label)toggle.textContent=label;
    if(!enabled||fast||toggle.disabled)return;
    const {width:w,height:h}=renderer.domElement;
    if(!base||base.image.width!==w||base.image.height!==h){
      base?.dispose();
      base=new T.FramebufferTexture(w,h);
      uniforms.photo.value=base;
    }
    renderer.copyFramebufferToTexture(base);
    const scale=Math.min(.52,Math.sqrt(200000/(w*h)));
    const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale));
    surface.setSize(width,height);indirect.setSize(width,height);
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
  }
  function refine(){
    if(!frame||frame>limit)return;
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
    // Present four progressive previews, keeping intermediate samples offscreen.
    if(frame%3!==0){frame++;return}
    quad.material=composite;
    renderer.render(quad,camera);
    toggle.textContent=frame===limit?'Traced ✓':'Trace '+Math.round(frame/limit*100)+'%';
    frame++;
  }
  return {capture,refine};
}
