import * as T from 'three';

export function skybox(){
  const sky=new T.Mesh(new T.BoxGeometry(2,2,2),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{evening:{value:false}},
    vertexShader:`varying vec3 v;
      void main(){
        v=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`varying vec3 v;
      uniform bool evening;
      float hash(vec2 p){return fract(sin(dot(p,vec2(32.3,93.51)))*43758.5453);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 n=normalize(v);
        vec3 horizon=evening?vec3(.65,.229,.105):vec3(.92,.95,1.);
        vec3 top=evening?vec3(.009,.018,.058):vec3(.095,.36,.72);
        vec3 c=mix(horizon,top,smoothstep(0.,.66,n.y));
        vec2 p=n.xz*2.1/(.12+max(n.y,0.));
        float cloud=noise(p)*.56+noise(p*2.13)*.28+noise(p*4.06)*.12+noise(p*9.)*.04;
        c=mix(c,evening?vec3(.165,.121,.17):vec3(1.),smoothstep(.51,.8,cloud)*smoothstep(.0,.25,n.y));
        float sun=max(0.,dot(n,normalize(vec3(-.82,evening?.09:.67,.5))));
        c+=vec3(1.,.78,.43)*(pow(sun,64.)*.43+pow(sun,1700.)*3.);
        if(evening&&n.y>.18)c+=vec3(.75)*step(.9994,hash(floor(n.xz*480.)));
        vec3 land=evening?vec3(.041,.058,.061):vec3(.48,.57,.415);
        c=mix(land,c,smoothstep(-.22,.01,n.y));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=-10;sky.raycast=()=>{};
  return sky;
}
