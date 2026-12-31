import * as THREE from 'three';
import {M} from './materials.js';
import {mesh,box} from './auto.js';
const cloth=[0x35507a,0xd1495b,0x2e8b57,0xf2a541,0x7b4fa0,0xeeeeee].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.9}));
const head=new THREE.SphereGeometry(.19,12,10),hair=new THREE.SphereGeometry(.2,12,8,0,6.3,0,1.4),limb=box(.15,.62,.16,.06),arm=box(.11,.55,.12,.05),torso=box(.46,.66,.28,.12);
export function makeHuman(parent){
  const g=new THREE.Group();parent.add(g);
  const shirt=cloth[Math.random()*6|0];
  mesh(torso,shirt,0,1.08,0,g);mesh(head,M.skin,0,1.62,0,g);mesh(hair,M.black,0,1.65,0,g);
  const pivot=(x,y,geo,mat,len)=>{const p=new THREE.Group();p.position.set(x,y,0);g.add(p);mesh(geo,mat,0,-len,0,p);return p;};
  g.userData={legs:[-.12,.12].map(x=>pivot(x,.76,limb,M.black,.31)),arms:[-.31,.31].map(x=>pivot(x,1.36,arm,shirt,.27)),phase:Math.random()*6};
  return g;
}
export function walk(g,t,wave){
  const u=g.userData,s=Math.sin(t*7+u.phase)*.6;
  u.legs[0].rotation.x=wave?0:s;u.legs[1].rotation.x=wave?0:-s;
  u.arms[0].rotation.x=wave?0:-s;u.arms[1].rotation.x=wave?0:s;
  u.arms[1].rotation.z=wave?2.5+Math.sin(t*6+u.phase)*.35:0;
}
