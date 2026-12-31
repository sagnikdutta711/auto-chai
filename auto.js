import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {M} from './materials.js';
export function mesh(geo,mat,x,y,z,parent){
  const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
}
export const box=(w,h,d,r=.05)=>new RoundedBoxGeometry(w,h,d,3,r);
export function makeAuto(scene){
  const root=new THREE.Group(),body=new THREE.Group();scene.add(root);root.add(body);
  mesh(box(1.5,.6,2.2,.22),M.green,0,.75,.15,body);
  mesh(box(.9,.55,.6,.2),M.yellow,0,.85,-1.1,body);
  mesh(box(1.56,.18,2.1,.09),M.yellow,0,2.05,.1,body);
  mesh(box(1.5,.95,.14),M.yellow,0,1.5,1.12,body);
  for(const x of[-.7,.7])for(const z of[-.82,.3])mesh(box(.07,1,.07),M.black,x,1.52,z,body);
  mesh(box(1.34,.75,.03,.01),M.glass,0,1.55,-.84,body);
  mesh(box(.8,.3,.03,.01),M.glass,0,1.7,1.2,body);
  mesh(box(1.3,.5,.25),M.black,0,1.25,.85,body);
  mesh(box(.45,.6,.3,.12),M.shirt,0,1.3,-.2,body);
  mesh(new THREE.SphereGeometry(.18,16,12),M.skin,0,1.75,-.23,body);
  const handle=new THREE.Group();handle.position.set(0,1.22,-.62);body.add(handle);
  mesh(box(.65,.06,.06,.02),M.metal,0,0,0,handle);
  mesh(new THREE.SphereGeometry(.14,16,10),M.head,0,.92,-1.42,body);
  for(const x of[-.55,.55])mesh(box(.18,.14,.06,.02),M.tail,x,.8,1.27,body);
  const tyre=new THREE.CylinderGeometry(.38,.38,.24,24),hub=new THREE.CylinderGeometry(.16,.16,.26,12),wheels=[];
  for(const [x,z] of[[0,-1.15],[-.78,.75],[.78,.75]]){
    const w=new THREE.Group();w.position.set(x,.38,z);w.rotation.order='YXZ';root.add(w);
    mesh(tyre,M.black,0,0,0,w).rotation.z=Math.PI/2;
    mesh(hub,M.metal,0,0,0,w).rotation.z=Math.PI/2;
    mesh(box(.27,.06,.5,.02),M.metal,0,0,0,w);
    wheels.push(w);
  }
  const puffGeo=new THREE.SphereGeometry(.14,8,6);
  const puffs=Array.from({length:24},()=>{
    const p=new THREE.Mesh(puffGeo,new THREE.MeshBasicMaterial({color:0x999999,transparent:true,opacity:0,depthWrite:false}));
    p.life=1;scene.add(p);return p;
  });
  let next=0,wait=0,t=0;
  return{root,update(dt,speed,steer,boost,shake){
    t+=dt;const k=Math.min(1,dt*8),f=Math.min(1,speed/18);
    body.rotation.z+=(steer*f*.13-body.rotation.z)*k;
    body.position.y=Math.sin(t*22)*.012*f+Math.sin(t*45)*shake*.15;
    body.rotation.x=Math.sin(t*30)*shake*.08-(boost?.04:0)*-1;
    root.rotation.y+=(-steer*.18*f-root.rotation.y)*k;
    handle.rotation.y+=(-steer*.6-handle.rotation.y)*k;
    wheels[0].rotation.y=handle.rotation.y*.6;
    for(const w of wheels)w.rotation.x-=speed*dt/.38;
    wait-=dt;
    if(wait<=0){
      wait=boost?.03:.09;const p=puffs[next++%puffs.length];
      p.life=0;p.position.set(root.position.x+.5,.55,1.4);p.material.color.set(boost?0x55ccff:0x999999);
    }
    for(const p of puffs){
      p.life+=dt*1.6;p.position.z+=(1+speed*.3)*dt;p.position.y+=dt*.6;
      p.scale.setScalar(1+p.life*2.5);p.material.opacity=Math.max(0,.45*(1-p.life));
    }
  }};
}
