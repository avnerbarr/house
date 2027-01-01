import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {mesh,box} from './materials.js';

function paint(draw){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  draw(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

export function artwork(style){
  const map=paint(c=>{
    c.fillStyle='#eee2c9';c.fillRect(0,0,512,512);
    if(style==='rhythm'){
      for(let i=0;i<19;i++){
        c.fillStyle=['#1c3937','#b85838','#dba451','#344e60'][i%4];
        c.beginPath();
        const h=80+280*Math.sin(.51*i)**2;
        c.roundRect(27+i*24,(512-h)/2,19,h,10);c.fill();
      }
      return;
    }
    if(style==='arch'){
      for(const [i,color] of ['#264b4d','#b4563e','#e3ac72','#f9e7c9'].entries()){
        c.fillStyle=color;c.beginPath();
        c.roundRect(54+i*41,48+i*45,404-i*82,506,202-i*41);c.fill();
      }
      return;
    }
    c.fillStyle='#c4734b';c.beginPath();c.arc(324,157,83,0,Math.PI*2);c.fill();
    for(const [i,color] of ['#cda77c','#989881','#526f65','#253e3b'].entries()){
      c.fillStyle=color;c.beginPath();c.moveTo(0,512);
      for(let x=0;x<=512;x++)c.lineTo(x,246+i*66+48*Math.sin(i*5+x*.009)+18*Math.cos(i+x*.018));
      c.lineTo(512,512);c.fill();
    }
    c.fillStyle='#ffeed933';
    for(let i=0;i<30000;i++)c.fillRect((i*207.521)%512,(i*i*.719)%512,1,1);
  });
  return new T.MeshStandardMaterial({map,roughness:.88});
}

const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,map:paint(c=>{
  c.filter='blur(29px)';c.fillStyle='#0007';
  c.beginPath();c.roundRect(72,72,368,368,72);c.fill();
})});
export function contact(g,w,d,y){
  const m=mesh(g,new T.PlaneGeometry(w*1.32,d*1.32),shade,0,y,0);
  m.rotation.x=-Math.PI/2;
  m.raycast=()=>{};
  return m;
}

export function panel(g,mat,x,y,z,w,h,d,cutout){
  const outline=new T.Shape();
  outline.moveTo(-w/2,-h/2);outline.lineTo(w/2,-h/2);
  outline.lineTo(w/2,h/2);outline.lineTo(-w/2,h/2);outline.closePath();
  if(cutout)outline.holes.push(cutout);
  const bevel=Math.min(.003,d*.2);
  const geo=new T.ExtrudeGeometry(outline,{depth:d-2*bevel,bevelEnabled:true,
    bevelThickness:bevel,bevelSize:bevel,bevelSegments:3});
  geo.translate(0,0,bevel-d/2);
  return mesh(g,geo,mat,x,y,z);
}

export function sink(g,M,w,h,d,island,wallGap=.015,marble=false,bowl){
  const [width,depth]=bowl??[.47,.32],a=width/2,b=depth/2;
  const x=island&&!bowl?-w*.25:0,steel=island?M.chrome:M.ceramic;
  const hole=new T.Path();
  hole.moveTo(x-a,-b);hole.lineTo(x-a,b);hole.lineTo(x+a,b);
  hole.lineTo(x+a,-b);hole.closePath();
  panel(g,marble&&M.marble?M.marble:M.ceramic,0,h-.02,0,w,.001+d,.04,hole).rotation.x=-Math.PI/2;
  box(g,steel,x,h-.158,0,width+.03,.016,depth+.032);
  for(const sign of [-1,1]){
    box(g,steel,x+sign*(a+.008),h-.096,0,.017,.115,depth+.032);
    box(g,steel,x,h-.096,sign*(b+.009),width,.115,.018);
  }
  mesh(g,new T.CylinderGeometry(.031,.031,.005,24),M.chrome,x,h-.148,0);
  const rise=island?.34:.22,tap=-b-.058;
  const path=new T.CatmullRomCurve3([[0,tap],[rise-.09,tap],[rise,-.165],[rise,-.07],[rise-.06,-.026]]
    .map(([y,z])=>new T.Vector3(x,h+y,z)));
  mesh(g,new T.TubeGeometry(path,40,.014,12,false),M.chrome,0,0,0);
  mesh(g,new T.CylinderGeometry(.025,.026,.088,24),M.chrome,x,h+.044,tap);
  box(g,M.chrome,x+.046,h+.069,tap,.065,.012,.013);
  if(!island){
    const radius=Math.min(.43,w*.43),z=-d/2-wallGap;
    mesh(g,new T.CylinderGeometry(radius,radius,.035,64),M.metal,0,1.62,z+.0175).rotation.x=Math.PI/2;
    const mirror=new Reflector(new T.CircleGeometry(radius-.015,64),{
      color:0xbfbfbf,textureWidth:512,textureHeight:512,multisample:0,clipBias:.002
    });
    mirror.name=mirror.userData.id=g.name+'-mirror';
    mirror.position.set(0,1.62,z+.036);
    const reflect=mirror.onBeforeRender;
    const pos=new T.Vector3();
    mirror.onBeforeRender=function(renderer,scene,camera,...args){
      if(renderer.userDataMoving||camera.position.distanceToSquared(this.getWorldPosition(pos))>12||renderer.getRenderTarget())return;
      reflect.call(this,renderer,scene,camera,...args);
    };
    g.add(mirror);
    if(w>.82){
      mesh(g,new T.CylinderGeometry(.047,.047,.135,24),M.ceramic,w*.36,h+.0675,-.1);
      mesh(g,new T.CylinderGeometry(.019,.019,.045,16),M.chrome,w*.36,h+.157,-.1);
      box(g,M.chrome,w*.36,h+.179,-.077,.018,.012,.064);
    }
  }else{
    panel(g,M.oak,.58,h+.014,0,.48,.32,.028).rotation.x=-Math.PI/2;
    mesh(g,new T.CylinderGeometry(.128,.074,.094,48),M.ceramic,.58,h+.075,0);
    for(let i=0;i<5;i++){
      const angle=i*2*Math.PI/5;
      mesh(g,new T.SphereGeometry(.045,20,14),i%2?M.clay:M.sprout,.58+.066*Math.cos(angle),h+.14,.066*Math.sin(angle));
    }
  }
}

export function botanical(g,M,w,h){
  const pot=h*.31;
  mesh(g,new T.CylinderGeometry(w*.34,w*.24,pot,40),M.ceramic,0,pot/2,0);
  mesh(g,new T.CylinderGeometry(w*.315,w*.315,.012,40),M.walnut,0,pot,0);
  for(let i=0;i<21;i++){
    const a=i*2.4,f=i/21,r=w*(.54-.33*f),length=h*(.19+.49*f);
    const points=[],faces=[];
    for(let j=0;j<=12;j++){
      const t=j/12,breadth=Math.sin(Math.PI*t)*.065;
      for(const side of [-1,0,1]){
        const u=r*t,v=side*breadth;
        points.push(u*Math.cos(a)-v*Math.sin(a),pot+length*(t+.23*Math.sin(Math.PI*t))-Math.abs(v)*.31,u*Math.sin(a)+v*Math.cos(a));
      }
      if(j)for(const k of [3*j,3*j+1])faces.push(k-3,k,k+1,k-3,k+1,k-2);
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geometry.setIndex(faces);geometry.computeVertexNormals();
    mesh(g,geometry,i%3?M.leaf:M.sprout,0,0,0);
  }
}
