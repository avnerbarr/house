import {extras} from './extras.js?v=suite2';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {artwork,botanical,contact,panel,sink} from './details.js?v=suite2';
import {group,mesh} from './materials.js';

export function furnitureBuilder(root,items,M){
  M.art??=artwork();
  M.rhythm??=artwork('rhythm');
  M.arch??=artwork('arch');
  const furniture=group(root,'furniture');
  for(const item of items){
    const {id,roomId,dimensions:[w,h,d],builder,position,rotationY,style}=item;
    const g=group(furniture,id);
    g.userData.roomId=roomId;
    g.userData.dimensions=item.dimensions;
    g.userData.builder=builder;
    g.position.set(...position);
    g.rotation.y=rotationY;
    const mat=roomId==='kitchen'&&style.material==='oak'&&M.veneer?'veneer':style.material;
    if(position[1]===0&&builder!=='rug')contact(g,w,d,roomId==='living'&&['round','sofa'].includes(builder)?.016:.002);
    if(!style.variant&&!style.custom&&M.props&&(builder==='plant'||(builder==='chair'&&roomId==='dining'))){
      for(const {geometry,material} of M.props[builder]){
        const prop=mesh(g,geometry,material,0,0,0);
        prop.scale.set(w,h,d);prop.userData.sharedGeometry=true;
      }
      continue;
    }
    function part(m,x,y,z,a,b,c,r=.018){
      const geometry=new RoundedBoxGeometry(a,b,c,1,r);
      // Use fabric and timber at a consistent scale on long and short cushions and panels.
      if(M[m].map&&(M[m].sheen||['oak','ash','walnut','veneer'].includes(m))){
        const {position,normal,uv}=geometry.attributes;
        const repeat=M[m].sheen?1.45:1;
        for(let i=0;i<uv.count;i++){
          const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i)),nz=Math.abs(normal.getZ(i));
          const u=position.getX(i)+x,v=position.getY(i)+y,t=position.getZ(i)+z;
          uv.setXY(i,(nx>ny&&nx>nz?t:u)*repeat,(ny>nx&&ny>nz?t:v)*repeat);
        }
      }
      return mesh(g,geometry,M[m],x,y,z);
    }
    function cylinder(m,x,y,z,r,height,bottom=r){
      return mesh(g,new T.CylinderGeometry(r,bottom,height,32),M[m],x,y,z);
    }
    function legs(height,inset=.08){
      for(const i of [-1,1])for(const j of [-1,1])
        cylinder('metal',i*(w/2-inset),height/2,j*(d/2-inset),.029,height,.022);
    }
    function counter(height){
      const hasSink=style.sink??(builder==='island'||builder==='basin');
      const body=height-(hasSink?.18:.04);
      const overhang=style.kneeSpace!=null?style.kneeSpace-.022:style.overhang??0;
      part(mat,0,body/2,overhang/2,w-.015,body,d-.044-overhang);
      if(!hasSink)part(roomId==='kitchen'&&M.marble?'marble':'ceramic',0,height-.02,0,w,.04,d);
      else{
        for(const sign of [-1,1]){
          part(mat,sign*(w/2-.022),height-.11,0,.027,.14,d-.025,.004);
          part(mat,0,height-.11,sign*(d/2-.023),w-.025,.14,.018,.004);
        }
      }
    }
    const v=style.variant;
    if(v&&builder==='sofa'){
      const soft=v===1,frame=soft?mat:'walnut';
      part(frame,0,.18,0,w-.04,.26,d-.04,soft?.115:.025);
      part(frame,0,h*.55,-d*.405,w,h*.87,d*.19,soft?.08:.025);
      const n=soft?Math.max(1,Math.round(w/1.12)):1,a=(w-.24)/n;
      for(let i=0;i<n;i++){
        const x=(i-(n-1)/2)*a;
        part(mat,x,.385,d*.09,a-.01,.22,d*.79,soft?.1:.045);
        part(mat,x,h-.18,-d*.21,a-.015,.36,d*.26,soft?.116:.06).rotation.x=-.11;
      }
      for(const s of [-1,1])part(frame,s*(w-.12)/2,.415,.025,.12,.38,d-.09,.055);
      continue;
    }
    if(v&&builder==='chair'){
      legs(.42,.058);
      part(mat,0,.443,0,w,.086,d,.04);
      if(v===1){
        for(let j=-2;j<=2;j++)cylinder('walnut',j*(w-.08)/4,(h+.46)/2,-d*.42,.014,h-.46);
        part('walnut',0,h-.04,-d*.42,w,.08,.06,.026);
      }else{
        part(mat,0,(h+.44)/2,-d*.4,w,h-.44,d*.2,.04);
        for(const s of [-1,1])part(mat,s*(w-.06)/2,.55,-d*.13,.06,.22,d*.64,.026);
      }
      continue;
    }
    switch(builder){
      case 'art':
        part(mat,0,h/2,-.004,w,h,d-.008,.004);
        part('white',0,h/2,.016,w-.039,h-.039,.007,.001);
        mesh(g,new T.PlaneGeometry(w-.14,h-.14),M[style.print??'art'],0,h/2,.02);
        break;
      case 'rug':
        part(mat,0,h/2,0,w,h,d);
        if(v===2)break;
        if(v===1){
          for(const sign of [-1,1]){
            part('walnut',sign*(w/2-.07),h+.001,0,.035,.002,d-.11);
            part('walnut',0,h+.001,sign*(d/2-.07),w-.11,.002,.035);
          }
          break;
        }
        for(const sign of [-1,1])for(let i=0;i<3;i++)
          part('linen',0,h+.001,sign*(d/2-.09-.042*i),w-.1,.002,.013);
        break;
      case 'sofa':{
        legs(.13);
        part(mat,0,.24,0,w,.22,d,.064);
        part(mat,0,(h+.32)/2,-d*.38,w,h-.32,d*.24,.074);
        const n=Math.max(1,Math.round(w/.76)),a=(w-.26)/n;
        for(let i=0;i<n;i++){
          const x=a*(i-(n-1)/2);
          part(mat,x,.42,d*.117,a-.011,.17,d*.75,.055);
          if(M.marble){
            part(mat,x,.49,d*.487,a-.058,.012,.012,.006);
            for(const side of [-1,1])part(mat,x+side*(a/2-.011),.49,d*.12,.012,.012,d*.65,.006);
          }
          part(mat,x,.65,-d*.195,a-.012,.33,d*.17,.055).rotation.x=-.16;
        }
        for(const i of [-1,1])part(mat,i*(w-.13)/2,.48,.09,.13,.29,d-.2,.048);
        if(n>1)for(const sign of [-1,1]){
          const pillow=part(sign===1?'clay':'linen',sign*(w/2-.365),.691,.045,.38,.4,.19,.09);
          pillow.rotation.set(-.24,sign*-.22,sign*.24);
        }
        break;
      }
      case 'coatRack':{
        const back=-d/2+.025;
        for(let i=0;i<10;i++)part(mat,(i-4.5)*w/10,h/2,back,w/10-.008,h,.045,.005);
        for(const y of [.12,.45])part('walnut',0,y,0,w,.045,d,.008);
        for(const side of [-1,1])part('walnut',side*(w/2-.022),.24,0,.044,.46,d,.006);
        for(const x of [-.36,-.12,.12,.36]){
          part('metal',x,1.61,back+.09,.023,.025,.15,.006);
          part('metal',x,1.64,back+.155,.025,.08,.026,.006);
          cylinder('oak',x,1.69,back+.155,.024,.025);
        }
        break;
      }
      case 'bed':
        part('walnut',0,.155,0,w,.31,d,.04);
        if(v){
          const n=Math.round(w/(v===1?.22:.095));
          for(let i=0;i<n;i++)part(v===1?mat:'oak',w*((i+.5)/n-.5),h/2,-d/2+.05,w/n-.009,h,.1,v===1?.04:.008);
        }else part('linen',0,h/2,-d/2+.05,w,h,.1,.045);
        part('white',0,.44,.05,w-.02,.26,d-.1,.07);
        part('linen',0,.57,d*.14,w,.14,d*.72,.065);
        part(mat,0,.65,d*.31,w,.047,d*.22,.02);
        for(const side of [-1,1]){
          part(mat,side*(w/2+.006),.49,d*.31,.037,.32,d*.22,.017);
          part(mat,side*w*.19,.784,-d*.19,.56,.34,.17,.083).rotation.x=-.35;
          for(let j=0;j<3;j++)part('linen',0,.674,d*.31+side*(.16+j*.016),w-.04,.002,.006);
        }
        for(const i of style.single?[0]:[-1,1])part('white',i*w*.24,.65,-d*.302,w*(style.single?.76:.43),.16,.46,.077);
        break;
      case 'nightstand':
        part(mat,0,h/2,0,w,h,d);
        cylinder('metal',0,h+.095,0,.025,.19);
        g.userData.bedsideLight=style.bedsideLight;
        cylinder(style.bedsideLight?'strip':'linen',0,h+.24,0,.11,.16,.15);
        break;
      case 'round':case 'stool':
        if(v===1)cylinder(mat,0,(h-.07)/2,0,w*.44,h-.07);
        else if(v===2)for(let j=0;j<3;j++)cylinder('walnut',w*.3*Math.cos(j*2.094),(h-.07)/2,w*.3*Math.sin(j*2.094),.035,h-.07);
        else cylinder('walnut',0,(h-.07)/2,0,w*.22,h-.07,w*.29);
        cylinder(mat,0,h-.035,0,w/2,.07);
        break;
      case 'table':case 'lounger':
        if(v===1)for(const s of [-1,1])part(mat,s*w*.3,(h-.09)/2,0,.09,h-.09,d*.78);
        else if(v===2)cylinder('metal',0,(h-.09)/2,0,.12,h-.09,Math.min(w,d)*.33);
        else legs(h-.09);
        part(mat,0,h-.045,0,w,.09,d,.028);
        if(builder==='lounger')part(mat,-w*.35,h+.098,0,w*.28,.08,d,.04).rotation.z=-.25;
        break;
      case 'tv':
        part(mat,0,.2,0,w,.4,d);
        part('metal',0,.47,0,.24,.14,.09);
        part('black',0,(h+.54)/2,0,w*.89,h-.54,.058);
        for(const sign of [-1,1])part('metal',sign*w/6,.2,d/2,.006,.34,.006);
        part('metal',0,.42,.15,.74,.04,.08);
        break;
      case 'cabinet':case 'island':{
        if(style.linen){
          const n=Math.floor(w/.55),bay=(w-.04)/n;
          part(mat,0,h/2,-d/2+.012,w,h,.024);
          for(let i=0;i<=n;i++)part(mat,(i-n/2)*bay,h/2,0,.035,h,d);
          for(const y of [.03,.72,1.05,1.38,1.82,h-.02])part(mat,0,y,0,w,.035,d);
          for(let i=0;i<n;i++){
            const x=(i+.5-n/2)*bay;
            for(const [y,height] of [[.375,.65],[(h+1.82)/2,h-1.89]]){
              part(mat,x,y,d/2-.01,bay-.03,height,.025);
              part('metal',x,y,d/2+.014,.14,.018,.025);
            }
            for(let row=0;row<2;row++)for(let j=0;j<3;j++)
              part(['linen','green','white'][(row+i)%3],x,.78+row*.33+j*.08,.04,bay-.13,.079,d-.15,.032);
            for(let j=-1;j<=1;j++){
              const a=x+j*.145,b=.21+.04*j;
              cylinder(['sage','white','blue'][j+1],a,1.4+b/2,.09,.059,b);
              cylinder('metal',a,1.425+b,.09,.035,.05);
            }
          }
          break;
        }
        if(h<1)counter(h);
        else part(mat,0,h/2,-.012,w,h,d-.024);
        // Leave a blind corner behind the perpendicular prep counter.
        const blind=style.blind??0;
        const run=w-blind;
        const n=style.lowerUnits?.length??Math.ceil(run/.58);
        let edge=blind-w/2;
        for(let i=0;i<n;i++){
          const span=style.lowerUnits?.[i]??run/n;
          const x=edge+span/2;
          edge+=span;
          if(style.lowerUnits&&style.oven!=null&&Math.abs(x-style.oven)<.001)continue;
          if(i===style.dishwasherBay){
            panel(g,M[mat],x,.47,d/2-.008,span-.012,.788,.021);
            part('metal',x,.806,d/2+.017,.44,.014,.032,.003);
            continue;
          }
          if(style.sink&&Math.abs(x)<.001){
            for(const sign of [-1,1]){
              panel(g,M[mat],sign*span/4,.47,d/2-.008,span/2-.012,.788,.021);
              part('metal',sign*.057,.66,d/2+.017,.014,.2,.032,.003);
            }
            continue;
          }
          if(style.drawers||style.upper){
            for(let j=0;j<3;j++){
              const y=.095+(.5+j)*.255;
              panel(g,M[mat],x,y,d/2-.008,span-.012,.239,.021);
              part('metal',x,y+.067,d/2+.017,.24,.012,.032,.003);
            }
            continue;
          }
          panel(g,M[mat],x,h*.49,d/2-.008,(style.lowerUnits?span:w/n)-.012,h-.068,.021);
          if(style.wardrobe||style.tall)part('metal',x+.14*(i%2?-1:1),h*.48,d/2+.016,.013,.46,.032,.004);
          else part('metal',x,h*.69,d/2+.014,.15,.014,.028,.004);
        }
        function uppers(x,span){
          const count=Math.ceil(span/.59);
          const back=-d/2+.012;
          part('walnut',x,2,back+.16,span,.88,.32,.006);
          for(let j=0;j<count;j++){
            const center=x+span*((j+.5)/count-.5);
            panel(g,M.veneer,center,1.995,back+.33,span/count-.012,.88,.024);
          }
          part('metal',x,1.552,back+.29,span-.025,.014,.04,.003);
          part('strip',x,1.548,back+.255,span-.04,.012,.028,.002);
        }
        if(style.upper){
          uppers(0,w);
          panel(g,M.marble,0,1.23,-d/2+.017,w-.01,.63,.018);
        }
        if(style.hoodUnits){
          // Leave the extractor and flue free between the two wall units.
          const left=style.oven-.48,right=style.oven+.48;
          uppers((left-w/2)/2,left+w/2);
          uppers((right+w/2)/2,w/2-right);
        }
        if(style.oven!==undefined){
          const z=d/2+.048,x=style.oven;
          part('black',x,.455,z,.73,.793,.092);
          part('metal',x,.4,z+.049,.63,.5,.014);
          part('chrome',x,.68,z+.078,.62,.033,.064);
          for(const sign of [-1,1])cylinder('chrome',x+sign*.238,.783,z+.056,.034,.04).rotation.x=Math.PI/2;
        }
        if(style.dishwasher!==undefined){
          const z=d/2+.048;
          part('chrome',style.dishwasher,.44,z,.605,.818,.083);
          part('metal',style.dishwasher,.76,z+.045,.472,.043,.009);
        }
        if(style.pantry)for(let i=0;i<5;i++)part('metal',0,.32+i*.32,d/2+.021,w-.04,.012,.012);
        if(style.filler)part(mat,(w+style.filler)/2,h/2,0,style.filler,h,d,.002);
        if(style.sink)sink(g,M,w,h,d,true,style.wallGap,true,style.sink);
        if(builder==='cabinet'||style.sink===false)break;
      }
      // The island and bathroom vanities share the same sink fittings.
      case 'basin':{
        if(builder==='basin')counter(h);
        sink(g,M,w,h,d,builder==='island',style.wallGap,style.marble||builder==='island');
        break;
      }
      case 'hob':{
        part('black',0,h/2,0,w,h,d,.009);
        for(const i of [-1,1])for(const j of [-1,1]){
          const ring=new T.TorusGeometry(i===j?.096:.076,.002,6,48);
          mesh(g,ring,M.chrome,i*.207,h+.001,j*.115).rotation.x=Math.PI/2;
        }
        for(let i=-2;i<=2;i++)cylinder('chrome',i*.028,h+.001,.207,.005,.002);
        part(M.marble?'marble':'stone',0,.325,-.295,1.82,.65,.022,.005);
        // The hood backs onto the kitchen wall above this counter.
        part('chrome',0,.79,-.013,.9,.083,.51,.012);
        part('metal',0,.745,.056,.79,.011,.322,.005);
        part('chrome',0,1.36,-.147,.36,1.06,.319,.018);
        for(let i=0;i<4;i++)part('metal',.26+.034*i,.79,.242,.016,.009,.005,.002);
        break;
      }
      case 'toilet':
        part('ceramic',0,h/2,-d*.36,w,h,d*.28,.045);
        cylinder('chrome',0,h+.004,-d*.36,.031,.009);
        cylinder('ceramic',0,.155,.024,.152,.31,.131).scale.z=1.28;
        cylinder('ceramic',0,.318,.062,.202,.168,.149).scale.z=1.27;
        part('ceramic',0,.421,.068,w,.038,.5,.018);
        part('white',0,.45,.068,w-.016,.022,.477,.011);
        break;
      case 'shower':{
        part(M.marble?'marble':'ceramic',0,.035,0,w,.07,d);
        part('metal',0,.071,d*.32,w*.72,.004,.045,.002);
        part('glass',0,h/2,-d/2+.01,w,h,.012,.002);
        part('glass',-w/2+.01,h/2,d*.19,.012,h,d*.61,.002);
        for(const x of [-1,1])part('chrome',x*(w/2-.013),h/2,-d/2+.01,.024,h,.025);
        part('chrome',0,h-.013,-d/2+.01,w,.026,.024);
        const rail=d/2-.067;
        cylinder('chrome',0,1.5,rail,.013,1.06);
        part('chrome',0,2.02,rail-.17,.028,.029,.355);
        cylinder('chrome',0,1.99,rail-.34,.145,.04);
        part('chrome',0,1,rail,.29,.049,.067);
        for(const y of [1,1.9])part('chrome',0,y,rail+.032,.036,.036,.075);
        break;
      }
      case 'washer':{
        const count=style.stackedDryer?2:1,unit=h/count;
        for(let i=0;i<count;i++){
          const y=i*unit;
          part(mat,0,y+unit/2,0,w,unit,d);
          cylinder('metal',0,y+unit*.47,d/2,.244,.05).rotation.x=Math.PI/2;
          cylinder(i?'chrome':'black',0,y+unit*.47,d/2+.026,.19,.012).rotation.x=Math.PI/2;
          if(style.stackedDryer){
            part('black',.125,y+unit-.085,d/2,.28,.065,.018,.005);
            cylinder('chrome',-.13,y+unit-.085,d/2,.044,.037).rotation.x=Math.PI/2;
          }
        }
        break;
      }
      case 'tank':cylinder(mat,0,h/2,0,w/2,h);break;
      case 'plant':
        botanical(g,M,w,h);
        break;
      default:extras(item,g,M,part,cylinder,legs);
    }
  }
  return furniture;
}
