import * as THREE from 'three';
import {M} from './materials.js';
import {mesh,box} from './auto.js';
import {stoneTex} from './fx.js';
import {makeHuman,walk} from './people.js';
const rnd=(a,b)=>a+Math.random()*(b-a),std=c=>new THREE.MeshStandardMaterial({color:c,roughness:.95});
function sign(text,color){
  const c=document.createElement('canvas');c.width=256;c.height=80;const g=c.getContext('2d');
  g.fillStyle=color;g.fillRect(0,0,256,80);g.fillStyle='#fff';g.font='bold 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,42);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.35});
}
export function makeCity(scene){
  const movers=[],trees=[],walkers=[],wavers=[],steam=[],flags=[],birds=[];
  const group=(x,z)=>{const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);movers.push(g);return g;};
  const pave=std(0xb9aa98),leaf=[0x2f8f46,0x4aa84a,0x1f6f3f].map(std),wood=std(0x6b4226);
  for(const s of[-1,1]){
    mesh(box(3.6,.14,300,.02),pave,s*8.5,.02,-120,scene);
    for(let i=0;i<20;i++){const g=group(s*6.65,-i*10);mesh(box(.25,.26,5,.03),i%2?M.yellow:M.black,0,.08,0,g);}
    for(let i=0;i<12;i++)mesh(box(rnd(7,12),rnd(9,26),9,.2),M.walls[i%5],s*rnd(24,34),5,-i*19,scene);
  }
  const stones=stoneTex();stones.repeat.set(16,1);
  const wallMat=new THREE.MeshStandardMaterial({color:0xb5754f,roughness:.95,map:stones,displacementMap:stones,displacementScale:.22});
  const wallGeo=new THREE.PlaneGeometry(50,1.1,300,8);
  for(const s of[-1,1])for(let i=0;i<4;i++){const w=mesh(wallGeo,wallMat,0,.6,0,group(s*10.5,-i*50));w.rotation.y=-s*Math.PI/2;w.castShadow=false;}
  const leafGeo=new THREE.IcosahedronGeometry(1,1);
  for(let i=0;i<14;i++){
    const g=group((i%2?1:-1)*9.8,-i*14-6);mesh(box(.3,2.2,.3,.1),wood,0,1.1,0,g);
    const crown=new THREE.Group();crown.position.y=2.2;g.add(crown);
    mesh(leafGeo,leaf[i%3],0,.6,0,crown);mesh(leafGeo,leaf[(i+1)%3],.6,.2,.3,crown).scale.setScalar(.7);
    trees.push(crown);
  }
  const names=['CHAI ADDA','MISHTI','BOOKS','MEDICAL','MOBILE','PHUCHKA','TAILOR','BAZAAR'],cols=['#c8202f','#1565c0','#2e7d32','#6a1b9a'];
  names.forEach((n,i)=>{const s=i%2?1:-1,g=group(s*10.3,-i*25-12);mesh(box(2.6,.8,.1,.02),sign(n,cols[i%4]),0,3.2,0,g);mesh(box(.12,3,.12,.02),M.metal,0,1.5,-.1,g);});
  for(let i=0;i<14;i++){
    const h=makeHuman(scene);h.position.set((i%2?1:-1)*rnd(7.4,9.2),.08,-i*14);
    const v=(i%3?1:-1)*rnd(.9,1.6);h.rotation.y=v>0?0:Math.PI;walkers.push({h,v});
  }
  const puff=new THREE.SphereGeometry(.12,8,6);
  for(let i=0;i<4;i++){
    const s=i%2?-1:1,g=group(s*8.3,-20-i*50);
    const h=makeHuman(g);h.position.set(-s*1.2,.08,1.6);h.rotation.y=-s*Math.PI/3;wavers.push(h);
    for(let n=0;n<4;n++){const p=new THREE.Mesh(puff,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));g.add(p);steam.push({p,o:n/4});}
  }
  const tri=new THREE.ConeGeometry(.22,.5,3),fc=[M.yellow,M.cloth,M.green];
  for(let i=0;i<4;i++){const g=group(0,-25-i*50);for(let n=0;n<17;n++){const f=mesh(tri,fc[n%3],-8+n,5.6-Math.sin(n/16*Math.PI)*.5,0,g);f.rotation.x=Math.PI;flags.push(f);}}
  for(let i=0;i<9;i++){
    const b=new THREE.Group();scene.add(b);
    const w=[-1,1].map(s=>{const p=new THREE.Group();b.add(p);mesh(box(.5,.04,.18,.01),M.black,s*.25,0,0,p).castShadow=false;return p;});
    b.position.set(rnd(-14,14),rnd(8,13),rnd(-60,-20));birds.push({b,w,i});
  }
  return{update(dt,dist,t){
    for(const g of movers){g.position.z+=dist;if(g.position.z>15)g.position.z-=200;}
    for(const w of walkers){w.h.position.z+=dist+w.v*dt;walk(w.h,t);if(w.h.position.z>15)w.h.position.z-=190;if(w.h.position.z<-190)w.h.position.z+=190;}
    wavers.forEach(h=>walk(h,t,true));
    trees.forEach((c,i)=>{c.rotation.z=Math.sin(t*1.4+i)*.07;});
    flags.forEach((f,i)=>{f.rotation.z=Math.sin(t*5+i)*.35;});
    for(const s of steam){const k=(t*.6+s.o)%1;s.p.position.set(Math.sin(k*6)*.15,1.55+k*1.3,.5);s.p.scale.setScalar(.6+k*1.6);s.p.material.opacity=.5*(1-k);}
    for(const {b,w,i} of birds){b.position.x+=dt*2.5;if(b.position.x>18)b.position.x=-18;const a=Math.sin(t*10+i)*.7;w[0].rotation.z=-a;w[1].rotation.z=a;}
  }};
}
