import * as THREE from 'three';
import {M,roadTex,dirtTex} from './materials.js';
import {mesh,box} from './auto.js';
const rnd=(a,b)=>a+Math.random()*(b-a);
export function makeWorld(scene){
  const flat=(w,mat,y)=>{const m=mesh(new THREE.PlaneGeometry(w,300),mat,0,y,-120,scene);m.rotation.x=-Math.PI/2;m.castShadow=false;};
  flat(120,M.dirt,-.02);flat(13,M.road,0);
  const movers=[],holes=[],LOOP=200;
  const group=(x,z)=>{const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);movers.push(g);return g;};
  for(let i=0;i<16;i++)for(const s of[-1,1]){
    const g=group(s*rnd(12,14),-i*12.5),h=rnd(4,11);
    mesh(box(6,h,9,.1),M.walls[(i+(s>0?2:0))%5],s*1,h/2,0,g);
    for(let y=2.4;y<h-.8;y+=2)for(const z of[-2.5,0,2.5])mesh(box(.1,1,1.2,.02),M.glass,-s*2.05,y,z,g);
    mesh(box(1.4,.12,7,.04),M.cloth,-s*2.4,2,0,g);
  }
  for(let i=0;i<8;i++){
    const s=i%2?1:-1,l=group(s*7.2,-i*25);
    mesh(new THREE.CylinderGeometry(.08,.12,5,8),M.metal,0,2.5,0,l);
    mesh(box(1.2,.1,.3,.03),M.metal,-s*.5,5,0,l);
    mesh(box(.4,.16,.28,.05),M.bulb,-s*1,4.9,0,l);
  }
  for(let i=0;i<4;i++){
    const s=i%2?-1:1,t=group(s*8.3,-20-i*50);
    mesh(box(1.4,1,2.4),M.green,0,.5,0,t);
    mesh(box(2,.12,3),M.cloth,0,2.5,0,t);
    for(const z of[-1.3,1.3])mesh(box(.08,2.5,.08),M.metal,-s*.7,1.25,z,t);
    mesh(new THREE.CylinderGeometry(.25,.3,.45,16),M.metal,0,1.25,.5,t);
    for(const z of[-.8,0,.8])mesh(new THREE.SphereGeometry(.09,8,6),M.bulb,-s*.9,2.3,z,t);
  }
  for(let i=0;i<7;i++){
    const p=group(rnd(-4.5,4.5),-30-i*28);
    const d=mesh(new THREE.CircleGeometry(.8,18),M.hole,0,.012,0,p);
    d.rotation.x=-Math.PI/2;d.castShadow=false;holes.push(p);
    const rim=new THREE.Mesh(new THREE.RingGeometry(.8,1.05,24),new THREE.MeshBasicMaterial({color:0xffa000,fog:false}));
    rim.rotation.x=-Math.PI/2;rim.position.y=.03;p.add(rim);
  }
  return{holes,update(dist){
    roadTex.offset.y=(roadTex.offset.y+dist/10)%1;
    dirtTex.offset.y=(dirtTex.offset.y+dist/3.75)%1;
    for(const g of movers){
      g.position.z+=dist;
      if(g.position.z>15){g.position.z-=LOOP;if(holes.includes(g)){g.position.x=rnd(-4.5,4.5);g.hit=false;}}
    }
  }};
}
