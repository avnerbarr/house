import * as T from 'three';
import {group,mesh} from './materials.js';

export function environmentBuilder(parent,data){
  const root=group(parent,'context-environment');
  function surface(parent,spec,material){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(spec.positions,3));
    geometry.setIndex(spec.indices);geometry.computeVertexNormals();
    const object=mesh(parent,geometry,material,0,0,0);
    object.castShadow=false;
    return object;
  }
  surface(root,data.terrain,new T.MeshStandardMaterial({color:0x96a17f,roughness:1}));
  // Existing boundary walls can share the cut/fill plane; favor their faces.
  surface(root,data.retainingEdges,new T.MeshStandardMaterial({color:0xa9a28e,roughness:1,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2}));
  const roads=group(root,'context-roads');
  const materials={major_roads:0x686c69,minor_roads:0x777b75,paths:0xc5bda6};
  for(const kind of Object.keys(materials))materials[kind]=new T.MeshStandardMaterial({color:materials[kind],roughness:1});
  for(const road of data.roads)surface(roads,road,materials[road.kind]);
  const credit=document.createElement('details');credit.id='environment-credit';credit.className='panel';
  const summary=document.createElement('summary');summary.textContent='Map © OpenStreetMap contributors · Cadmapper';
  const description=document.createElement('p');
  description.textContent='Aligned using '+data.registration.matches.length+' buildings · '+data.registration.rmsMetres.toFixed(2)+' m RMS. Terrain grid: '+data.sourceTerrainGridMetres+' m. Acquisition date unknown.';
  const link=document.createElement('a');link.href='https://www.openstreetmap.org/copyright';link.target='_blank';link.rel='noopener';link.textContent='OpenStreetMap license';
  const license=document.createElement('pre');license.textContent=data.license;
  credit.append(summary,description,link,license);document.body.append(credit);
  return root;
}
