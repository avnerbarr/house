import * as T from 'three';

export function skybox(){
  const sky=new T.Mesh(new T.BoxGeometry(2,2,2),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{sunDirection:{value:new T.Vector3(-.82,.65,.5).normalize()},dusk:{value:0}},
    vertexShader:`varying vec3 v;
      void main(){
        v=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`varying vec3 v;
      uniform float dusk;
      uniform vec3 sunDirection;
      float hash(vec2 p){return fract(sin(dot(p,vec2(32.3,93.51)))*43758.5453);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 n=normalize(v);
        vec3 horizon=mix(vec3(.91,.94,.99),vec3(1.,.39,.16),dusk);
        vec3 top=mix(vec3(.06,.29,.65),vec3(.008,.015,.062),dusk);
        vec3 c=mix(horizon,top,smoothstep(0.,.68,n.y));
        vec2 p=n.xz*2.1/(.12+max(n.y,0.));
        float cloud=noise(p)*.56+noise(p*2.13)*.28+noise(p*4.06)*.12+noise(p*9.)*.04;
        vec3 vapor=mix(vec3(1.),mix(vec3(.93,.43,.28),vec3(.16,.12,.23),smoothstep(.03,.47,n.y)),dusk);
        c=mix(c,vapor,smoothstep(.48,.79,cloud)*smoothstep(.0,.25,n.y));
        float sun=max(0.,dot(n,sunDirection));
        c+=vec3(1.,.71,.36)*(pow(sun,48.)*.47+pow(sun,1200.)*1.7+smoothstep(.99977,.99986,sun)*4.);
        if(n.y>.18)c+=vec3(.8)*dusk*step(.9994,hash(floor(n.xz*480.)));
        // Layered, hazy ridgelines wrap continuously around the horizon.
        vec2 dir=n.xz/max(.001,length(n.xz));
        for(int i=0;i<3;i++){
          float f=float(i);
          float ridge=.088-.039*f+.052*(noise(dir*9.+f)-.5)+.017*noise(dir*47.);
          vec3 mountain=mix(vec3(.51,.64,.66),vec3(.105,.15,.21),dusk)*(1.-.18*f);
          c=mix(c,mountain,1.-smoothstep(ridge-.002,ridge+.002,n.y));
        }
        vec3 land=mix(vec3(.42,.52,.35),vec3(.036,.054,.063),dusk);
        c=mix(land,c,smoothstep(-.22,.007,n.y));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=-10;sky.raycast=()=>{};
  return sky;
}
