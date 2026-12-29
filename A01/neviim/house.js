import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {group,box,mesh,materials} from '../src/builders/materials.js'
import {olive} from '../src/builders/olive.js'
import {furnitureBuilder} from '../src/builders/furnitureBuilder.js'
import {materials as presets} from '../data/structure.json'
const $=id=>document.getElementById(id)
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
const M=materials(presets)
const sky=mesh(scene,new T.SphereGeometry(115,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying float h; void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying float h; void main(){gl_FragColor=vec4(mix(vec3(.94,.94,.89),vec3(.37,.68,.88),smoothstep(-.05,.55,h)),1.);}'
}),0,0,0)
sky.castShadow=false
const mat=color=>new T.MeshStandardMaterial({color,roughness:.82})
const frame=mat(0x302e28),terra=mat(0xad5032),brass=mat(0xb68c52),lime=M.wall
const warm=new T.MeshBasicMaterial({color:0xffda93})
const garden=group(scene,'Garden'),low=group(scene,'Ground'),high=group(scene,'Upper'),roof=group(scene,'Roof'),trees=group(scene,'Grove'),steps=group(scene,'Steps')
const H=3.04,C=2.84,back=15.5,step=5.2
high.position.y=H
const obstacles=[[],[]],overhead=[],items=[[],[]]
let level=0,parent=low
// Dimensions use the shared wall as x=0 and positive depth toward the rear.
function block(m,x,d,w,l,y,h,g=parent){
 return box(g,m,x+w/2,y+h/2,-d-l/2,w,h,l)
}
function solid(x,d,w,l){obstacles[level].push([x,d,x+w,d+l])}
function furnish(builder,x,d,w,h,l,material='oak',turn=0,style={},y=0){
 items[level].push({builder,id:builder+items[level].length,roomId:'home',position:[x,y,-d],dimensions:[w,h,l],style:{material,...style},rotationY:turn*Math.PI/2})
 if(!['rug','art','hob'].includes(builder)&&y<1){
 const [a,b]=turn%2?[l,w]:[w,l];solid(x-a/2,d-b/2,a,b)
 }
}
// A wall is split at each window or open doorway. Plan mode removes the lintels.
function wall(x,d,len,side=false,gaps=[],th=.12,m=lime){
 function piece(start,end,y,h,material=m,t=th){
 if(end<=start)return
 const a=side?x-t/2:x+start,b=side?d+start:d-t/2,w=side?t:end-start,l=side?end-start:t
 const obj=block(material,a,b,w,l,y,h)
 if(y>1.6)overhead.push(obj)
 if(y<1.6&&h>.26&&material!==M.glass)solid(a,b,w,l)
 }
 let prev=0
 for(const [a,b,sill,top=2.48] of gaps){
 piece(prev,a,0,C)
 piece(a,b,top,C-top)
 if(sill!=null){
 piece(a,b,0,sill);piece(a,b,sill,top-sill,M.glass,.018)
 solid(side?x-.035:x+a,side?d+a:d-.035,side?.07:b-a,side?b-a:.07)
 const n=Math.ceil((b-a)/1.5)
 for(let i=0;i<=n;i++){const t=a+i*(b-a)/n;piece(t-.022,t+.022,sill,top-sill,frame,.085)}
 for(const t of [sill,top-.045])piece(a,b,t,.045,frame,.088)
 }else{
 for(const t of [a,b])piece(t-.032,t+.032,0,top,M.walnut,th+.03)
 piece(a,b,top-.055,.055,M.walnut,th+.03)
 }
 prev=b
 }
 piece(prev,len,0,C)
}
function deck(g,y,m,upper=false){
 const tile=(x,d,w,l)=>block(m,x,d,w,l,y-.2,.2,g)
 tile(-9,0,9,4.8)
 tile(-9,4.8,3.5,.4);tile(-8.3,step,2.8,3.35)
 tile(-3.25,4.8,upper?1.15:3.25,3.75)
 if(upper)tile(-8.3,8.55,6.2,3.45)
 else tile(-8.3,8.55,8.3,back-8.55)
}
function bedroom(x,d,w,kind,i){
 const size=kind==='primary'?1.8:kind==='single'?1.15:1.5
 furnish('bed',x,d,size,.99,2.08,['clay','green','blue'][i%3],0,{single:size<1.3})
 furnish('nightstand',x-size/2-.29,d+.72,.42,.43,.4,'oak')
 if(w>3.4)furnish('nightstand',x+size/2+.29,d+.72,.42,.43,.4,'oak')
}
function bath(x,d){
 furnish('shower',x+.64,d+.64,.99,2.06,1,'stone')
 furnish('toilet',x+1.66,d+.55,.43,.86,.67,'white',2)
 furnish('basin',x+.44,d+1.69,.86,.86,.51,'oak',1)
}
for(level=0;level<2;level++){
 parent=level?high:low
 deck(parent,0,level?M.oak:M.stone,level)
 wall(-9,.1,9,false,[[.62,2.98,.56],level?[3.99,5.01,1.68]:[3.85,5.15],[6.03,8.4,.56]],.2)
 wall(-8.9,.2,5,true,[[1,2.8,.82]],.2)
 wall(-9,5.1,.8,false,[],.2)
 wall(-8.2,step,10.3,true,[[.42,2.73,level?.7:1.65],[3.98,6.08,.95],...(level?[[7,9.9,.04]]:[[7,8.2,.04],[8.2,9.86]])],.2)
 wall(-.1,.2,15.3,true,[],.2)
 wall(-8.3,15.4,8.3,false,level?[[.38,7.95,.01,2.72]]:[[.38,2.4,.02,2.72],[2.4,5.7,null,2.72],[5.7,7.95,.02,2.72]],.2)
 wall(-5.55,.2,3.4,true);wall(-3.45,.2,3.4,true)
 wall(-8.85,3.6,3.3,false,[[2.1,3.06]])
 wall(-3.45,3.6,3.3,false,[[.24,1.2]])
 if(level){
 wall(-5.55,2.91,2.1,false,[[1.06,1.95]])
 bath(-5.55,.27)
 }else{
 furnish('cabinet',-5.22,1.66,1.78,2.45,.45,'oak',1,{wardrobe:true})
 }
 bedroom(-7.35,2.42,3.2,level?'single':'guest',level)
 bedroom(-1.68,2.42,3.2,level?'single':'guest',level+1)
 if(level)for(const x of [-6.26,-2.74]){
  furnish('table',x,.59,1.23,.74,.57,'oak')
  furnish('chair',x,1.05,.44,.81,.42,'green')
 }
 for(const x of [-8.43,-.56])furnish('cabinet',x,.99,1.38,2.34,.53,'oak',x<-5?1:-1,{wardrobe:true})
 wall(-8.85,4.8,3.35,false,[[2,3]])
 wall(-5.5,4.8,3.75,true)
 wall(-5.5,4.8,2.25,false,level?[[.07,2.18,.14]]:[[.07,.87,.02],[.87,2.18]])
 wall(-3.25,4.8,3.75,true,[[.06,3.69,.02]])
 wall(-5.5,8.55,2.25,false,level?[[.07,2.18,1.28]]:[[.07,1.1,.02],[1.1,2.18]])
 wall(-2.1,4.8,3.75,true,[[1.3,3.5,.22]])
 if(!level){
 wall(-8.3,8.55,2.8,false,[[.22,1.17]])
 wall(-8.3,7.25,2.8)
 bath(-8.12,4.94)
 furnish('washer',-5.95,7.89,.65,.9,.63,'white',-1)
 furnish('cabinet',-6.75,7.59,.85,2.24,.44,'oak')
 wall(-2.1,8.55,2.1)
 }else{
 bedroom(-6.95,7.34,2.8,'single',2)
 furnish('cabinet',-7.82,5.57,1.12,2.3,.5,'oak',1,{wardrobe:true})
 wall(-8.3,8.55,2.8)
 wall(-3.25,8.55,1.15,false,[[.09,1.06]])
 wall(-8.3,12,6.2,false,[[.7,3.58,1.22]])
 wall(-2.1,8.55,3.45,true)
 wall(-4.38,9.77,2.28,false,[[1.17,2.08]])
 wall(-4.38,9.77,2.23,true)
 bath(-4.39,9.78)
 bedroom(-6.25,10.86,3.8,'primary',4)
 furnish('cabinet',-7.87,9.46,1.52,2.4,.5,'oak',1,{wardrobe:true})
 }
}
// The upper deck ends at the gallery. Close only the exposed slab edges around the void.
for(const [x,d,w,l] of [[-.2,4.8,.2,10.7],[-8.3,12,.2,3.5],[-8.3,15.3,8.1,.2],[-2.1,8.49,1.9,.12]])
 block(lime,x,d,w,l,-.2,.2,high)
deck(roof,2*H,M.sand)
for(const [x,d,w,l] of [[-9,0,9,.16],[-9,0,.16,5.2],[-9,5.04,.86,.16],[-8.3,5.2,.16,10.3],[-8.3,15.34,8.3,.16],[-.16,0,.16,15.5],[-5.65,4.65,2.55,.15],[-5.65,8.55,2.55,.15],[-5.65,4.8,.15,3.75],[-3.25,4.8,.15,3.75]]){
 block(lime,x,d,w,l,H*2,.31,roof);block(terra,x,d,w,l,H*2+.31,.05,roof)
}
level=0; parent=low
// Family kitchen faces the garden across the island.
furnish('cabinet',-7.77,10.27,3.22,.92,.64,'oak',1,{oven:0,dishwasher:1.04})
furnish('hob',-7.75,10.27,.76,.03,.56,'black',1,{},.925)
furnish('cabinet',-5.85,8.97,.66,2.48,.66,'oak',2,{tall:true})
furnish('island',-5.8,10.88,2.3,.92,.98,'green',1,{overhang:.16})
for(let i=0;i<3;i++)furnish('stool',-5.03,10.1+i*.74,.38,.64,.38,'oak')
furnish('table',-2.03,10.59,2.28,.76,1,'walnut')
for(let i=0;i<3;i++)for(let j of [-1,1])furnish('chair',-2.83+i*.8,10.59+j*.77,.49,.84,.5,'linen',j>0?0:2)
furnish('rug',-3.08,13.52,4.62,.016,2.93,'rug')
furnish('sofa',-2.99,12.43,3.23,.9,.95,'linen',2)
furnish('sofa',-1,13.82,1.55,.86,.88,'green',-1)
furnish('round',-2.97,13.79,1.19,.37,1.19,'walnut')
furnish('art',-.22,13.32,2,1.98,.05,'oak',-1,{print:'rhythm'},1.14)
furnish('plant',-7.57,14.95,.69,1.56,.69)
for(const x of [-2.83,-2.03,-1.23])for(const d of [10.28,10.9]){
 mesh(low,new T.CylinderGeometry(.144,.126,.019,32),M.ceramic,x,.773,-d)
 mesh(low,new T.CylinderGeometry(.039,.034,.117,16),M.glass,x+.22,.821,-d)
}
for(let i=0;i<2;i++)furnitureBuilder(i?high:low,items[i],M)
const rise=H/18,run=.3
for(let i=0;i<9;i++){
 for(const sign of [1,-1]){
 const y=sign===1?(i+1)*rise:H-i*rise,x=sign===1?-2.04:-1.08
 block(M.oak,x,4.8+i*run,.92,run,y-.18,.18,steps)
 block(frame,-1.12,4.8+i*run,.038,.035,y,.91,steps)
 }
}
block(M.oak,-2.04,7.5,1.84,.99,H/2-.2,.2,steps)
for(const [x,d,w,l] of [[-2.08,4.8,1,.05],[-2.08,8.49,1.9,.05],[-1.12,4.8,.045,2.74]]){
 block(M.glass,x,d,w,l,0,1,high);block(frame,x,d,w,l,1,.045,high)
 obstacles[1].push([x,d,x+w,d+l])
}
block(lime,-2.1,8.49,1.9,.1,0,.22,high)
function arch(x,d,w,h,depth,g){
 const r=w/2,s=new T.Shape()
 s.moveTo(-r,h);s.lineTo(-r,h-r-.16)
 s.absarc(0,h-r-.16,r,Math.PI,0,true);s.lineTo(r,h);s.closePath()
 mesh(g,new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:28}),lime,x,0,-d)
}
arch(-4.5,-.1,1.68,2.85,.25,low)
for(const x of [-5.46,-3.8])block(lime,x,-.35,.26,.4,0,2.85)
for(const x of [-7.2,-1.8]){
 for(const g of [low,high]){
  block(M.sand,x-1.36,-.16,2.72,.19,.46,.1,g)
  for(let j=0;j<4;j++)block(M.walnut,x-1.28+j*.84,-.31,.072,.31,2.52,.16,g)
  block(M.walnut,x-1.42,-.43,2.84,.45,2.68,.075,g)
  for(let j=0;j<8;j++)block(terra,x-1.38+j*.35,-.44,.34,.46,2.76,.065,g)
 }
}
for(const x of [-7.24,-1.79]){
 for(let i=0;i<11;i++){
  const slat=block(M.walnut,x-1.18+i*.232,-.109,.048,.16,.55,1.9,low)
  slat.rotation.y=.62
 }
 block(M.walnut,x-1.24,-.115,2.48,.18,2.45,.055,low)
}
block(M.walnut,-3.94,.21,.062,1.21,0,2.42,low)
block(brass,-3.99,1.23,.05,.035,.88,.48,low)
for(const x of [-5.73,-3.27]){
 block(frame,x,-.14,.17,.16,1.52,.46)
 block(warm,x+.024,-.15,.122,.035,1.58,.32)
}
for(let i=0;i<14;i++)block(M.walnut,-5.08+i*.088,-.055,.058,.1,.28,2.4,high)
function pendant(x,d,y,ceiling,r,g){
 mesh(g,new T.CylinderGeometry(.013,.013,ceiling-y),frame,x,(ceiling+y)/2,-d)
 mesh(g,new T.CylinderGeometry(.09,r,.32,32),brass,x,y,-d)
 mesh(g,new T.SphereGeometry(.126),warm,x,y-.145,-d)
}
for(const d of [10.27,11.38])pendant(-5.8,d,2.17,C,.2,low)
for(const [x,d,y] of [[-1.52,10.5,-.66],[-1.79,11.08,-.22],[-1.8,10.05,-.51]])pendant(x,d,y,C,.32,high)
for(const [x,d,y] of [[-4.5,3,2.45],[-5.4,11,2.65],[-2,13,4],[-4.5,3.7,5.3]]){
 const light=new T.PointLight(0xffdbad,5,8);light.position.set(x,y,-d);scene.add(light)
}
const site=siteDrawing()
const land=new T.Shape(site.map(([x,d])=>new T.Vector2(x,d-5.6)))
const lawn=mesh(garden,new T.ShapeGeometry(land),mat(0x879963),0,-.055,0)
lawn.rotation.x=-Math.PI/2
block(mat(0xd8d3c3),-90,-90,180,180,-.32,.2,garden)
block(mat(0x7d807d),-40,-13,80,6,-.19,.1,garden)
function fence(a,b,h){
 const [x,d]=a,[u,v]=b
 const obj=box(garden,M.sand,(x+u)/2,h/2-.06,5.6-(d+v)/2,Math.hypot(u-x,v-d),h,.105)
 obj.rotation.y=Math.atan2(v-d,u-x)
}
for(let i=1;i<3;i++)fence(site[i],site[i+1],1.78)
fence(site[3],[0,21.1],1.78);fence([0,5.6],site[0],1.78)
for(const [x,d,w,l] of [[-7.28,15.96,.88,2.28],[-6.06,16.66,.88,.88],[-2.4,20,.8,2],[-3.62,20,.8,2]])solid(x,d,w,l)
block(M.stone,-5.55,4.74,2.37,3.86,-.15,.15,garden)
block(M.stone,-8.28,back,8.26,4,-.18,.18,garden)
block(M.paver,-5.4,-5.5,1.8,5.5,-.14,.14,garden)
block(M.paver,-11.64,-4.84,5.2,4.68,-.15,.12,garden)
for(let i=0;i<19;i++)block(M.stone,-10.72+i*.067,.6+i*.91,1.08,.82,-.1,.1,garden)
for(let j=0;j<16;j++)block(M.stone,-6.3+Math.sin(j*.52)*1.13,19.65+j*1.04,1.46,.85,-.1,.1,garden)
for(const x of [-8.18,-5.83,-3.07,-.32]){
 block(lime,x,18.5,.28,.32,0,2.98,garden);solid(x,18.5,.28,.32)
}
for(const [x,w] of [[-6.87,2.08],[-4.31,2.48],[-1.56,2.47]])arch(x,18.82,w,3.02,.32,garden)
for(let i=0;i<24;i++)block(M.walnut,-8.21+i*.348,15.51,.085,3.56,3.03,.15,garden)
block(M.walnut,-8.25,15.52,8.22,.15,2.88,.15,garden)
block(M.walnut,-8.25,18.51,8.22,.32,2.96,.12,garden)
furnitureBuilder(garden,[['sofa',-6.84,17.1,2.28,.84,.87,1],['round',-5.62,17.1,.88,.39,.88,0],['lounger',-2,21,2,.41,.79,1],['lounger',-3.22,21,2,.41,.79,1]].map(([builder,x,d,w,h,l,t],i)=>({id:'patio'+i,builder,roomId:'garden',dimensions:[w,h,l],position:[x,0,-d],rotationY:t*Math.PI/2,style:{material:i?'oak':'linen'}})),M)
const oliveTree=olive({root:garden,blocks:[]},M)
oliveTree.position.set(-4.56,0,-6.75);oliveTree.scale.set(.81,1,.81)
solid(-5.17,6.16,1.22,1.18)
let seed=37
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const foliage=new T.IcosahedronGeometry(1,1)
const leaves=[]
function leaf(x,y,d,w,h,l,color){
 const obj=new T.Object3D();obj.position.set(x,y,-d);obj.scale.set(w,h,l);obj.rotation.y=rand()*6;obj.updateMatrix()
 leaves.push([obj.matrix,color])
}
function tree(x,d,h,pine=false){
 const top=pine?h*.74:h*.55
 mesh(trees,new T.CylinderGeometry(.08,.19,top,9),M.walnut,x,top/2,-d)
 solid(x-.17,d-.17,.34,.34)
 for(let i=0;i<41;i++){
 const t=i/41,a=i*2.4,r=pine?rand()*1.69:(1-t)*.32
 const w=pine?.72+rand()*.6:(.48+rand()*.26)*(1-t**3*.84)
 const cx=x+r*Math.cos(a),cy=pine?top+.89-r*.32+rand()*.6:h*(.2+.78*t),cd=d+r*Math.sin(a)
 const greens=[0x1b3928,0x415b2b,0x2d5032,0x53683c]
 leaf(cx,cy,cd,w,pine?.75:h*(.13-t*.073),w,greens[i%4])
 for(let j=0;j<10;j++){
  const angle=j*2.4,sz=.07+w*.14
  leaf(cx+w*Math.cos(angle),cy+rand()*.52-.26,cd+w*Math.sin(angle),sz,sz*(pine?1:2.1),sz,greens[j%4])
 }
 }
}
for(let i=0;i<7;i++)tree(-1.02,21+i*3,6.6+rand()*3)
for(const [x,d,h] of [[-11.35,2,6.8],[-10.8,10,7.5],[-9.94,18,6.2],[-8.55,31,7.7],[-8.8,35,8.8],[-5,40,8.5],[-3,39,7.2],[-.91,-2.6,6.1]])tree(x,d,h)
for(const [x,d,h] of [[-7.63,28,6.2],[-4,33,7.6],[-7,38,5.9],[-2.9,27,6.4]])tree(x,d,h,true)
for(let i=0;i<360;i++){
 const d=rand()*43-3,x=i%2?-.5-rand()*.79:-11.64+.064*d+rand()*.65
 if(x>-3&&d>=0&&d<19.6)continue
 leaf(x,.24,d,.41,.32+rand()*.54,.46,[0x658343,0x7c9456,0x486638][i%3])
 for(let k=0;k<6;k++)leaf(x+rand()*.7-.35,.6+rand()*.29,d+rand()*.56-.28,.071,.113,.071,[0xac84bc,0xe4b8ce,0xfff1cc][i%3])
}
const plants=new T.InstancedMesh(foliage,mat(0xffffff),leaves.length)
leaves.forEach(([matrix,color],i)=>{plants.setMatrixAt(i,matrix);plants.setColorAt(i,new T.Color(color))})
plants.castShadow=plants.receiveShadow=true;trees.add(plants)
function siteDrawing(){
const ink='#213c35',rust='#ad5934',teal='#008e99',green='#e2ebdd',paper='#fffef9',wood='#eadac3',wet='#dce9e9'
let s=''
function box(x,y,w,h,c,edge='none',r=0){s+='<rect x="'+x+'" y="'+(-y-h)+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width=".025"/>'}
function line(x,y,u,v,w=.12,c=ink,d=''){s+='<path d="M'+x+' '+(-y)+'L'+u+' '+(-v)+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'"/>'}
function label(x,y,t,z=.25,c=ink,a=0){s+='<text class="tag" transform="translate('+x+' '+(-y)+') rotate('+a+')" text-anchor="middle" dominant-baseline="central" style="fill:'+c+'" font-size="'+z+'" font-weight="550">'+t+'</text>'}
function mount(id,view,title){document.getElementById(id).innerHTML='<svg role="img" aria-label="'+title+'" viewBox="'+view+'">'+s+'</svg>';s=''}
function tree(x,y,r){for(let i=0;i<3;i++)s+='<circle cx="'+(x+i*.18)+'" cy="'+(-y+i*.12)+'" r="'+(r-i*.24)+'" fill="'+['#bdcfac','#d0debd','#aec59e'][i]+'"/>'}

const survey=[[136494.81,170771.56],[136503.30,170764.07],[136512.60,170755.41],[136479.59,170721.02],[136464.52,170735.73]]
const sub=([x,y],[u,v])=>[x-u,y-v]
const dist=(a,b)=>Math.hypot(...sub(a,b))
const cross=([x,y],[u,v])=>x*v-y*u
const [dx,dy]=sub(survey[4],survey[0]),length=Math.hypot(dx,dy)
// Local X points toward No. 28 and Y toward the rear, with 2G at the origin.
const [right,origin,front,rear,far]=survey.map(p=>{
 const [x,y]=sub(p,survey[1])
 return [(dy*x-dx*y)/length,(dx*x+dy*y)/length]
})
const end=[0,rear[1]-rear[0]*(far[1]-rear[1])/(far[0]-rear[0])]
const area=(cross(end,rear)+cross(rear,front))/2
const row=(...cells)=>'<tr>'+cells.map(t=>'<td>'+t+'</td>').join('')+'</tr>'
document.getElementById('coords').innerHTML=survey.map(([x,y],i)=>row([1,2,3,10,7][i]+'G',x.toFixed(2),y.toFixed(2))).join('')
document.getElementById('sizes').innerHTML=[
 row('Front',dist(front,origin).toFixed(2)+' m','2G–3G'),
 row('Left',dist(front,rear).toFixed(2)+' m','3G–10G'),
 row('Rear','≈ '+dist(rear,end).toFixed(1)+' m','Inferred endpoint'),
 row('Shared side','≈ '+end[1].toFixed(1)+' m','Inferred line'),
 row('Land','≈ '+Math.round(area)+' m²','Model area')].join('')
const corners=[[-9,5.6],[0,5.6],[0,21.1],[-8.3,21.1],[-8.3,10.8],[-9,10.8]]
// Inward unit normals give signed perpendicular distances and the offset building lines.
function limit(a,b,min){
 const [x,y]=sub(b,a),d=dist(a,b),u=-y/d,v=x/d,k=u*a[0]+v*a[1]
 return {u,v,k:k+min,min,actual:Math.min(...corners.map(([x,y])=>u*x+v*y-k))}
}
const limits=[limit(front,origin,5),limit(rear,front,3),limit(far,rear,5)]
const [f,l,r]=limits
document.getElementById('limits').innerHTML=limits.map(({actual,min},i)=>row(['Front','Left','Rear'][i],min.toFixed(2),actual.toFixed(2),(actual-min).toFixed(2))).join('')+row('Right','Attached only','0.00','Review')
function intersection(a,b){
 const det=a.u*b.v-a.v*b.u
 return [(a.k*b.v-a.v*b.k)/det,(a.u*b.k-a.k*b.u)/det]
}
const outline=[origin,front,rear,end,far,right]
s+='<polygon points="'+outline.map(([x,y])=>x+','+(-y)).join(' ')+'" fill="#ebe9e1" stroke="'+ink+'" stroke-width=".12"/>'
s+='<polygon points="'+outline.slice(0,4).map(([x,y])=>x+','+(-y)).join(' ')+'" fill="'+green+'"/>'
const fl=intersection(f,l),rl=intersection(r,l)
box(-10.45,1,1.32,20.6,'#f7f3e9')
for(const p of [[-8,44,1.35],[-3,44,1.55],[-7,33,1.6],[-2,29,1.4],[-10.1,14,1.05]])tree(...p)
for(const [a,b] of [[[0,f.k/f.v],fl],[fl,rl],[rl,[0,r.k/r.v]]])line(...a,...b,.11,'#37754d','.45 .24')
box(-8.3,21.1,8.3,4,wood)
s+='<polygon points="'+corners.map(([x,y])=>x+','+(-y)).join(' ')+'" fill="'+paper+'" stroke="'+ink+'" stroke-width=".15"/>'
box(-5.5,10.4,2.25,3.75,green,ink)
line(0,0,0,end[1],.13,rust,'.45 .3')
line(0,5.6,0,21.1,.28,rust)
label(-4.15,18,'8.30 m',.95);label(-4.5,8,'9.00 m',.95)
label(5.6,17.8,'28',1.6);label(5.6,16.2,'Neighbour',.84)
label(-3.7,23.5,'Terrace',.87);label(-5.2,37.6,'Rear garden',1)
label(-5.2,36,'≈ '+r.actual.toFixed(2)+' m',.9)
label(-10.55,11.8,'≈ '+l.actual.toFixed(2)+' m',.84,ink,-90)
label(-4.9,3.3,'≈ '+f.actual.toFixed(2)+' m',.95)
label(-6.4,-.85,dist(front,origin).toFixed(2)+' m',.91)
label(-5,49.2,'≈ '+dist(rear,end).toFixed(1)+' m',.95)
label(-12.35,30,dist(front,rear).toFixed(2)+' m',.9,ink,-86.4)
label(-.6,-2.7,'HA NEVIIM    /    STREET',1.02)
label(5.3,40,'↘  N',1.4);label(4.8,35,'Estimated',.86,rust);label(4.8,33.7,'← division',.86,rust)
line(3,4,8,4,.17);label(5.5,5,'5 m',.8)
mount('site','-14 -50.5 26.5 54.5','Survey outline with green setback limits and estimated orange division')
console.assert(l.actual>=3&&f.actual>=5&&r.actual>=5&&corners.every(([x])=>x<=0))
return outline.slice(0,4)
}
const stops=[
 ['Entry',-4.41,-3.96,0,0],['Olive court',-3.73,5.31,0,-.165],['Kitchen',-6.74,9.53,0,.72],['Dining',-3.89,9.28,0,.62],['Living',-4.95,12.31,0,.42],['Terrace',-4.32,18.13,0,3.1],['Grove',-5.2,24,0,3.15],
 ['Bedroom 1',-6.21,3.16,0,-2.54],['Bedroom 2',-3.09,2.54,0,-.51],['Upper gallery',-2.7,7.98,1,-2.85],['Bedroom 3',-6.19,3.15,1,-2.55],['Bedroom 4',-2.91,2.55,1,2.56],['Bedroom 5',-6.03,5.3,1,-.58],['Primary suite',-4.71,9.21,1,-.78]
]
$('rooms').add(new Option('Go to room…',''))
stops.forEach(([n],i)=>$('rooms').add(new Option(n,i)))
$('rooms').onchange=e=>{if(e.target.value!=='')walk(+e.target.value);e.target.blur()}
const tags=[
 [[-7.28,1.9,'Bedroom 1'],[-1.74,1.9,'Bedroom 2'],[-4.5,2,'Entry'],[-6.99,6,'Shower'],[-6.9,7.88,'Laundry'],[-6.51,10.52,'Kitchen'],[-2.1,10.5,'Dining'],[-3,13.72,'Living'],[-4.3,17,'Arcade']],
 [[-7.25,1.9,'Bedroom 3'],[-1.7,1.9,'Bedroom 4'],[-4.5,1.5,'Bath'],[-6.92,6.9,'Bedroom 5'],[-6.02,10.48,'Primary suite'],[-3.14,10.82,'Bath'],[-4.12,13.74,'Open to living']]
]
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
 for(const [x,d,t] of [...tags[+above],[-4.4,6.3,'Court'],[-1.1,6.2,above?'Down':'Up'],[-4.5,-.82,'9.00 m  ·  Street'],[-4.15,above?15.64:18.7,'8.30 m  ·  Garden']]){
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
 camera.fov=74;camera.updateProjectionMatrix();camera.position.set(x,1.58+H*l,-d)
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
const onStair=(x,d)=>x>-2.1&&x<-.14&&d>=4.8&&d<8.55
function blocked(level,x,d){
 return obstacles[level].some(([a,b,c,e])=>x>a-.16&&x<c+.16&&d>b-.16&&d<e+.16)
}
for(const [name,x,d,l] of stops)console.assert(!blocked(l,x,d),'Blocked viewpoint: '+name)
function move(x,d){
 const px=camera.position.x,pd=-camera.position.z
 if(x>-.25||d< -5||d>40.9||x< -12+.064*d)return
 let height=floor*H
 if(onStair(x,d)){
 if(x< -1.89||x>-.36||d>8.29||d<7.7&&Math.abs(x+1.1)<.18)return
 if(!onStair(px,pd)&&(pd>4.8||Number(x>-1.1)!==floor))return
 const half=Math.min(H/2,(d-4.8)*rise/run)
 height=x<-1.1?half:H-half
 }else{
 if(onStair(px,pd)){
 if(d>=4.8)return
 floor=Number(px>-1.1);height=floor*H
 }
 if(blocked(floor,x,d))return
 }
 camera.position.set(x,1.58+height,-d)
 $('place').textContent=onStair(x,d)?'Staircase':floor?'Upper floor':d>15.5?'Garden':'Ground floor'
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
