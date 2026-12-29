import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {group,mesh,materials} from './builders/materials.js';
import {grove} from './builders/grove.js';
import {olive} from './builders/olive.js';
import {furnitureBuilder} from './builders/furnitureBuilder.js';

export function startWalkthrough(data,furniture,config){
const $=id=>document.getElementById(id)
document.querySelector('header h1').textContent=config.brand;
document.querySelector('header small').textContent=config.subtitle;
$('report').innerHTML=config.reportHtml;
$('open-notes').onclick=()=>$('notes').showModal();
$('close').onclick=()=>$('notes').close();
const renderer=new T.WebGLRenderer({antialias:true,canvas:$('scene'),preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=.97
const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.035,220),orbit=new OrbitControls(camera,renderer.domElement)
const env=new T.PMREMGenerator(renderer)
scene.environment=env.fromScene(new RoomEnvironment(),.04).texture
scene.environmentIntensity=.32
scene.background=new T.Color(0xe1ecee)
scene.fog=new T.FogExp2(0xe9ede8,.012)
scene.add(new T.HemisphereLight(0xfff7eb,0xe9c3a7,1.03))
const sun=new T.DirectionalLight(0xffebc7,2.45)
sun.target.position.set(-4,0,-11);sun.position.set(-19,25,-23)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-22,right:22,top:19,bottom:-19,near:.5,far:68})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018;sun.shadow.bias=-.00016
scene.add(sun,sun.target)
const M=materials(data.materials)
const sky=mesh(scene,new T.SphereGeometry(115,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying float h; void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying float h; void main(){gl_FragColor=vec4(mix(vec3(.94,.94,.89),vec3(.37,.68,.88),smoothstep(-.05,.55,h)),1.);}'
}),0,0,0)
sky.castShadow=false

const {H,C,stops,tags,navigation,drawings}=data.meta;
const {stairs,bounds}=navigation;
const {rise,run}=stairs;
const groups=new Map();
for(const spec of data.groups){
 const node=group(scene,spec.id);node.position.fromArray(spec.position);groups.set(spec.id,node);
}
const loader=new T.ObjectLoader(),shapes=loader.parseShapes(data.shapes),overhead=[];
for(const part of data.parts){
 const geometry=loader.parseGeometries([{...part.geometry,uuid:part.id}],shapes)[part.id];
 const material=typeof part.material==='string'?M[part.material]:new ({MeshStandardMaterial:T.MeshStandardMaterial,MeshBasicMaterial:T.MeshBasicMaterial}[part.material.type])(part.material);
 const obj=mesh(groups.get(part.group),geometry,material,...part.position);
 obj.name=part.id;
 if(part.rotation)obj.rotation.fromArray(part.rotation);
 if(part.scale)obj.scale.fromArray(part.scale);
 if(part.overhead)overhead.push(obj);
}
for(const spec of data.lights){
 const light=new T.PointLight(spec.color,spec.intensity,spec.distance);light.position.fromArray(spec.position);scene.add(light);
}
const [garden,low,high,roof,trees,steps]=['Garden','Ground','Upper','Roof','Grove','Steps'].map(name=>groups.get(name));
grove(trees,M,data.meta.planting);
const obstacles=data.meta.obstacles;
for(const batch of furniture)furnitureBuilder(scene.getObjectByName(batch.group),batch.items,M);
const oliveTree=olive({root:garden,blocks:[]},M);
oliveTree.position.fromArray(data.meta.olive.position);oliveTree.scale.fromArray(data.meta.olive.scale);
for(const [id,html] of Object.entries(drawings))$(id).innerHTML=html;
$('rooms').add(new Option('Go to room…',''))
stops.forEach(([n],i)=>$('rooms').add(new Option(n,i)))
$('rooms').onchange=e=>{if(e.target.value!=='')walk(+e.target.value);e.target.blur()}
const keys=new Set(),canvas=renderer.domElement,buttons=[...document.querySelectorAll('nav button')]
let mode=0,fly=false,yaw=0,pitch=0,floor=0,drag,dirty=true,plan=false
const ortho=new T.OrthographicCamera(-9,9,9,-9,.1,90)
let active=camera
function updateView(){
 dirty=true
 renderer.shadowMap.needsUpdate=true
 sky.visible=fly;orbit.enabled=!fly
 $('pad').hidden=$('place').hidden=!fly
 $('enter').textContent=fly?'Exit walk':'Walk inside'
 $('hint').textContent=fly?'Drag to look · WASD or arrows to walk · Esc to exit':plan?'Scroll to zoom · Drag to pan · Street below':'Drag to orbit · Scroll to zoom · Right-drag to pan'
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',!fly&&mode===i))
 $('labels').replaceChildren()
 const above=mode===2||mode===4
 roof.visible=trees.visible=fly||mode===0||mode===5
 garden.visible=!above||fly
 low.visible=!above||fly
 high.visible=fly||![1,3].includes(mode)
 for(const o of overhead)o.visible=!plan
 if(plan){
 for(const [x,d,t] of [...tags[+above],...data.meta.planLabels[+above]]){
 const span=document.createElement('span');span.textContent=t;span.pt=new T.Vector3(x,0,-d);$('labels').append(span)
 }
 }
}
function resize(){
 renderer.setSize(innerWidth,innerHeight,false)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 const h=Math.max(13,7.7/camera.aspect)
 Object.assign(ortho,{left:-h*camera.aspect,right:h*camera.aspect,top:h,bottom:-h})
 ortho.updateProjectionMatrix();dirty=true
}
function view(i){
 mode=i;fly=false;plan=i===3||i===4;active=plan?ortho:camera;keys.clear();drag=null
 $('rooms').value=''
 orbit.object=active;orbit.enableRotate=!plan
 orbit.mouseButtons.LEFT=plan?T.MOUSE.PAN:T.MOUSE.ROTATE
 orbit.touches.ONE=plan?T.TOUCH.PAN:T.TOUCH.ROTATE
 orbit.maxPolarAngle=Math.PI*.499
 orbit.minDistance=1;orbit.maxDistance=75
 const scale=Math.max(1,1.12/camera.aspect)
 orbit.target.set(-4.48,plan?0:1.55,i===5?-19:plan?-8.87:-7.85)
 if(plan){ortho.zoom=1;ortho.updateProjectionMatrix();ortho.position.set(-4.48,36,-8.869)}
 else{
 camera.fov=44;camera.updateProjectionMatrix()
 const offset=i===5?[-17,23,-23]:i===0?[-10.7,13.6,-23.8]:[-8,23,10]
 camera.position.copy(orbit.target).addScaledVector(new T.Vector3(...offset),scale)
 }
 updateView();orbit.update()
}
function look(){camera.rotation.set(pitch,-yaw,0,'YXZ');dirty=true}
function walk(i){
 const [name,x,d,l,angle]=stops[i]
 fly=true;plan=false;active=camera;floor=l;yaw=angle;pitch=-.115
 camera.fov=74;camera.updateProjectionMatrix();camera.position.set(x,navigation.eyeHeight+H*l,-d)
 $('place').textContent=name;$('rooms').value=i
 updateView();look()
}
buttons.forEach((b,i)=>b.onclick=()=>view(i))
$('enter').onclick=()=>fly?view(mode):walk(0)
orbit.addEventListener('change',()=>dirty=true)
canvas.onpointerdown=e=>{if(fly){drag=e.pointerId;canvas.setPointerCapture(drag)}}
canvas.onpointermove=e=>{if(fly&&drag===e.pointerId){
 yaw+=e.movementX*.005;pitch=T.MathUtils.clamp(pitch-e.movementY*.005,-1.38,1.38);look()
}}
canvas.onlostpointercapture=()=>drag=null
const aliases={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}
const key=e=>aliases[e.key]||e.key.toLowerCase()
window.onkeydown=e=>{
 if($('notes').open||e.target.tagName==='SELECT')return
 if(e.key==='Escape'&&fly)view(mode)
 if(fly&&['w','a','s','d'].includes(key(e))){keys.add(key(e));e.preventDefault()}
}
window.onkeyup=e=>keys.delete(key(e))
window.onblur=()=>keys.clear()
for(const b of $('pad').children){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
}
const onStair=(x,d)=>x>stairs.bounds[0]&&x<stairs.bounds[2]&&d>=stairs.bounds[1]&&d<stairs.bounds[3]
function blocked(level,x,d){
 return obstacles[level].some(([a,b,c,e])=>x>a-.16&&x<c+.16&&d>b-.16&&d<e+.16)
}
for(const [name,x,d,l] of stops)console.assert(!blocked(l,x,d),'Blocked viewpoint: '+name)
function move(x,d){
 const px=camera.position.x,pd=-camera.position.z
 if(x>bounds.right||d<bounds.front||d>bounds.back||x<bounds.left+bounds.leftSlope*d)return
 let height=floor*H
 if(onStair(x,d)){
 if(x<stairs.clearBounds[0]||x>stairs.clearBounds[2]||d>stairs.clearBounds[3]||d<stairs.landing&&Math.abs(x-stairs.split)<stairs.centerGap)return
 if(!onStair(px,pd)&&(pd>stairs.start||Number(x>stairs.split)!==floor))return
 const half=Math.min(H/2,(d-stairs.start)*rise/run)
 height=x<stairs.split?half:H-half
 }else{
 if(onStair(px,pd)){
 if(d>=stairs.start)return
 floor=Number(px>stairs.split);height=floor*H
 }
 if(blocked(floor,x,d))return
 }
 camera.position.set(x,navigation.eyeHeight+height,-d)
 $('place').textContent=onStair(x,d)?'Staircase':floor?'Upper floor':d>navigation.gardenStart?'Garden':'Ground floor'
 dirty=true
}
let last=0
function frameLoop(now){
 const dt=Math.min(.05,(now-last)/1000);last=now
 if(fly&&keys.size&&!$('notes').open){
 const f=keys.has('w')-keys.has('s'),r=keys.has('d')-keys.has('a')
 const speed=dt*2.45/Math.max(1,Math.hypot(f,r))
 move(camera.position.x+(f*Math.sin(yaw)+r*Math.cos(yaw))*speed,-camera.position.z)
 move(camera.position.x,-camera.position.z+(f*Math.cos(yaw)-r*Math.sin(yaw))*speed)
 }
 if(dirty){
 dirty=false;renderer.render(scene,active)
 for(const el of $('labels').children){
 const p=el.pt.clone().project(active)
 el.style.left=(p.x+1)*innerWidth/2+'px';el.style.top=(1-p.y)*innerHeight/2+'px'
 }
 }
 requestAnimationFrame(frameLoop)
}
window.onresize=resize
resize();view(0);requestAnimationFrame(frameLoop)

}
