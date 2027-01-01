import * as T from 'three';
import {mesh,box} from './materials.js';

export function extras(item,g,M,part,cylinder,legs){
  const {dimensions:[w,h,d],style:{material:mat}}=item;
  function ball(color,x,y,z,r){
    mesh(g,new T.SphereGeometry(r,16,12),M[color],x,y,z);
  }
  switch(item.builder){
    case 'shoeBench':
      part(mat,0,.2,0,w,.4,d);
      part('linen',0,.435,0,w-.04,.07,d-.02,.03);
      for(const sign of [-1,1])for(const y of [.12,.304]){
        part('oak',sign*w*.25,y,d/2,w/2-.02,.17,.019,.005);
        part('metal',sign*w*.25,y+.042,d/2+.013,.19,.016,.019);
      }
      break;
    case 'cleaningStore':
      part(mat,0,h/2,-d/2+.02,w,h,.04);
      for(const x of [-w/2+.02,0,w/2-.02])part(mat,x,h/2,0,.04,h,d);
      for(const y of [.035,1.84,h-.025])part(mat,0,y,0,w-.04,.05,d-.02);
      part(mat,w/4,h/2,d/2,w/2-.02,h-.02,.035);
      part('metal',.063,1.08,d/2+.025,.014,.38,.028);
      part('metal',-.29,.11,.05,.32,.1,.2);
      cylinder('chrome',-.29,.78,.04,.018,1.31);
      part('green',-.29,1.38,.04,.17,.32,.19,.05);
      for(let i=0;i<3;i++){
        cylinder(i?'white':'blue',-.43+i*.14,1.995,0,.055,.26);
        cylinder('metal',-.43+i*.14,2.15,0,.021,.05);
      }
      break;
    case 'ping-pong':
      legs(h-.06,.18);
      part(mat,0,h-.03,0,w,.06,d,.006);
      for(const s of [-1,1]){
        part('white',s*(w/2-.015),h,0,.02,.003,d);
        part('white',0,h,s*(d/2-.015),w,.003,.02);
        part('metal',s*.82,h+.06,0,.025,.2,.025);
        cylinder(s>0?'clay':'black',s*.34,h+.012,s*.95,.085,.024);
        part('oak',s*.34,h+.012,s*1.08,.036,.023,.13);
      }
      part('white',0,h,0,.009,.003,d);
      part('metal',0,h+.076,0,1.64,.152,.008);
      part('white',0,h+.153,0,1.66,.012,.012);
      ball('white',.19,h+.02,.91,.02);
      break;
    case 'treadmill':
      part('metal',0,.1,0,w,.18,d,.06);
      part(mat,0,.19,.12,.66,.034,1.68);
      part(mat,0,.22,-.84,w,.15,.3,.05);
      for(const s of [-1,1]){
        part('chrome',s*.4,.67,-.61,.074,1.1,.08).rotation.x=-.18;
        part(mat,s*.4,1.04,-.24,.088,.08,.62);
        part('clay',s*.394,.195,.25,.021,.016,1.32);
      }
      part(mat,0,1.22,-.52,w,.31,.09).rotation.x=-.42;
      part('blue',0,1.24,-.46,.42,.19,.018).rotation.x=-.42;
      break;
    case 'weights':
      for(const s of [-1,1]){
        part(mat,s*.77,.4,0,.055,.8,.06);
        part(mat,s*.77,.04,0,.08,.08,d);
      }
      for(const y of [.29,.7]){
        part(mat,0,y,0,w,.045,.35);
        for(let i=-2;i<=2;i++){
          cylinder('chrome',i*.3,y+.103,0,.019,.255).rotation.x=Math.PI/2;
          for(const s of [-1,1])cylinder('black',i*.3,y+.103,s*.1,.08,.065).rotation.x=Math.PI/2;
        }
      }
      break;
    case 'gym-bench':
      for(const s of [-1,1]){
        part('metal',0,.045,s*.52,w,.09,.09);
        part('metal',0,.245,s*.52,.075,.4,.08);
      }
      part('metal',0,.37,0,.075,.08,1.28);
      part(mat,0,.45,-.23,.35,.1,1.02,.04);
      part(mat,0,.45,.52,.38,.1,.44,.04);
      break;
    case 'play-tent':
      for(const s of [-1,1]){
        part(mat,s*.32,.68,0,.04,1.48,d).rotation.z=s*.45;
        for(const z of [-.55,.55])
          cylinder('oak',s*.31,.71,z,.026,1.54).rotation.z=s*.45;
        part(s>0?'sage':'linen',s*.21,.116,-.18,.43,.2,.49,.09);
      }
      cylinder('oak',0,1.35,0,.035,d).rotation.x=Math.PI/2;
      break;
    case 'blocks':
      for(const s of [-1,1]){
        for(let i=0;i<2;i++)part(i?'blue':mat,s*.19,.09+i*.15,0,.16,.15,.16);
        cylinder('clay',s*.19,.486,0,0,.18,.12);
      }
      part('sage',0,.354,0,.56,.08,.17);
      ball('clay',-.36,.135,.18,.12);
      part('blue',.37,.1,-.18,.16,.17,.16).rotation.y=.4;
      break;
    case 'bookcase':{
      const pitch=(h-.51)/5;
      part(mat,0,h/2,-d/2+.02,w,h,.04);
      part(mat,0,.25,0,w,.5,d);
      for(const sign of [-1,1]){
        part(mat,sign*(w/2-.02),h/2,0,.04,h,d);
        part('metal',sign*.072,.32,d/2,.015,.16,.03);
      }
      for(let j=0;j<=5;j++){
        const y=.5+j*pitch;
        box(g,M[mat],0,y,0,w-.08,.02,d);
        if(j===5)break;
        const colors=['clay','green','linen','blue','stone','walnut'];
        for(let i=0;i<Math.floor((w-.13)/.061);i++){
          if((i+5*j)%17>12)continue;
          const a=pitch*(.54+.33*Math.sin(12*i+j)**2);
          box(g,M[colors[(i*7+j)%6]],.078-w/2+i*.061,y+.01+a/2,.028,.058,a,d*.66);
        }
      }
      break;
    }
    case 'lamp':
      cylinder('metal',0,.024,0,.17,.048);
      cylinder('chrome',0,h/2,0,.014,h-.06);
      cylinder('strip',0,h-.162,0,w*.36,.324,w*.5);
      cylinder('metal',0,h-.008,0,w*.37,.016);
      break;
    case 'piano':{
      part(mat,0,h/2,-.15,w,h,d-.3);
      part('black',0,h-.026,-.15,w+.016,.052,d-.27);
      part(mat,0,.692,.2,w,.104,.32);
      for(const sign of [-1,1]){
        part(mat,sign*(w/2-.05),.409,.241,.094,.818,.199);
        part('chrome',sign*.068,.06,.13,.041,.03,.18);
      }
      const pitch=(w-.22)/52;
      for(let i=0;i<52;i++){
        const x=(i-25.5)*pitch;
        box(g,M.white,x,.759,.21,pitch-.001,.03,.286);
        if(![1,4].includes(i%7)&&i<51)box(g,M.black,x+pitch/2,.789,.155,pitch*.62,.036,.163);
      }
      part(mat,0,.884,.09,.72,.04,.06);
      for(const s of [-1,1]){
        box(g,M.linen,s*.123,1.014,.067,.242,.24,.008);
        for(let j=0;j<9;j++)box(g,M.metal,s*.123,.94+j*.018,.072,.192,.002,.002);
      }
      break;
    }
    case 'workstation':
      legs(.73);
      part(mat,0,.76,0,w,.06,d);
      part('metal',0,.81,-.22,.49,.04,.24);
      part('metal',0,1,-.22,.08,.38,.064);
      part('black',0,1.237,-.17,1.24,.54,.054);
      part('blue',0,1.24,-.14,1.209,.508,.008);
      part('black',0,.81,.206,.52,.04,.186);
      for(let j=0;j<5;j++)box(g,M.metal,0,.832,.14+j*.032,.49,.004,.023);
      part('white',.405,.813,.21,.071,.046,.126,.022);
      for(const sign of [-1,1]){
        part('black',sign*.821,.955,-.165,.205,.33,.22);
        for(const y of [.894,1.041])cylinder('metal',sign*.821,y,-.056,y<1?.074:.038,.022).rotation.x=Math.PI/2;
      }
      break;
    case 'fridge':
      part('metal',0,h/2,-.04,w,h,d-.08,.034);
      for(const side of [-1,1]){
        part('chrome',side*w*.25,h*.625,d/2-.04,w*.49,h*.74,.08);
        part('metal',side*.049,1.21,d/2+.024,.022,.56,.052);
      }
      part('chrome',0,h*.129,d/2-.04,w,h*.24,.08);
      part('metal',0,.45,d/2+.025,w*.74,.028,.052);
      part('black',-.221,1.23,d/2,.21,.34,.012);
      part('chrome',-.221,1.094,d/2+.022,.2,.016,.06);
      break;
    case 'chair':
      legs(.42,.058);
      part(mat,0,.447,0,w,.088,d,.04);
      part(mat,0,(h+.44)/2,-d/2+.025,w,h-.44,.078,.035).rotation.x=-.11;
      break;
    case 'desk':
      legs(.68);
      part('oak',0,.716,0,w,.072,d);
      part(mat,0,1.1,-.26,w,.7,.052);
      part('oak',0,1.23,-.184,w,.034,.21);
      for(let i=0;i<7;i++){
        const size=.123+.047*Math.sin(i*2);
        part(['linen','blue','clay','green'][i%4],-.58+i*.073,1.247+size/2,-.161,.062,size,.13,.005);
      }
      part('white',.18,.763,.08,.32,.022,.23,.006);
      cylinder('metal',.51,.835,.05,.058,.17);
      for(let i=-1;i<=1;i++)cylinder(['clay','green','oak'][i+1],.51+.023*i,.928,.05,.009,.118);
      break;
    case 'grill':
      part('metal',0,.445,0,w,.89,d);
      for(const i of [-1,1]){
        part('chrome',i*.29,.43,.39,.56,.65,.024);
        part('metal',i*.095,.56,.423,.024,.18,.044);
        part('chrome',i*.624,.92,0,.18,.062,d);
      }
      part('black',0,.96,0,1.06,.11,.72);
      for(let i=-10;i<=10;i++)part('chrome',i*.047,1.021,.154,.014,.024,.354);
      part('metal',0,1.216,-.23,1.07,.44,.27,.096).rotation.x=-.26;
      part('chrome',0,1.36,-.096,.86,.044,.057);
      for(let i=-2;i<=2;i++)cylinder('chrome',i*.18,.85,.398,.051,.06).rotation.x=Math.PI/2;
      break;
    case 'billiards':
      legs(.62,.2);
      part('walnut',0,.69,0,w,.16,d);
      part('green',0,.774,0,w-.12,.012,d-.12);
      for(const side of [-1,1]){
        part('walnut',0,.795,side*(d/2-.04),w,.05,.08);
        part('walnut',side*(w/2-.04),.795,0,.08,.05,d-.16);
        for(let i=-1;i<=1;i++)cylinder('black',i*(w/2-.07),.82,side*(d/2-.07),.06,.009);
      }
      for(let i=0;i<6;i++)mesh(g,new T.SphereGeometry(.034,16,12),M[['white','black','clay','blue','linen','oak'][i]],.68*Math.cos(i),.814,.38*Math.sin(3*i));
      break;
    case 'car':{
      // Cross sections run from the nose to the rear hatch.
      const shell=(material,rows)=>{
        const vertices=[],indices=[];
        for(const [x,bottom,top,r] of rows){
          const a=vertices.length/3;
          for(const [y,k] of [[bottom,-1],[top,-.86],[top,.86],[bottom,1]])vertices.push(x*w,y*h,k*r*d);
          if(a)for(let j=0;j<4;j++){
            const u=a+j,v=a+(j+1)%4;
            indices.push(u-4,v-4,v,u-4,v,u);
          }
        }
        const end=vertices.length/3-4;
        indices.push(0,2,1,0,3,2,end,end+1,end+2,end,end+2,end+3);
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
        geo.setIndex(indices);geo.computeVertexNormals();
        mesh(g,geo,M[material],0,0,0);
      };
      part(mat,0,.488,0,w,.59,d,.192);
      shell(mat,[[-.475,.4,.48,.44],[-.26,.43,.598,.49],[.39,.42,.62,.49],[.48,.42,.53,.43]]);
      shell('metal',[[-.256,.573,.59,.476],[-.093,.576,.955,.423],[.213,.581,.962,.42],[.393,.57,.608,.46]]);
      part(mat,.269,h-.069,0,1.47,.136,1.395,.065);
      for(const side of [-1,1]){
        part(mat,.246,1.16,side*.705,.09,.536,.067).rotation.x=-side*.19;
        part(mat,-.62,.977,side*.944,.23,.12,.155,.05);
        part('chrome',.17,.826,side*.887,2.36,.027,.025);
        for(const dir of [-1,1]){
          const x=dir*w*.317;
          for(const [m,r,z] of [['black',.343,.846],['chrome',.236,.959],['metal',.18,.973],['chrome',.076,.99]])
            cylinder(m,x,.343,side*z,r,m==='black'?.207:.024).rotation.x=Math.PI/2;
          part('chrome',dir*.575,.69,side*.916,.158,.022,.023);
        }
        part('white',-w/2+.015,.59,side*.55,.054,.104,.45);
        part('clay',w/2-.008,.604,side*.521,.041,.089,.49);
      }
      part('black',-w/2,.411,0,.042,.252,.98);
      for(const end of [-1,1])part('linen',end*(w/2+.03),.45,0,.025,.12,.47);
      break;
    }
    default:throw Error('Unknown builder '+item.builder);
  }
}
