// Clouds, dogs, cows, road spray and vehicle weight transfer
import * as THREE from 'three';
import {M} from './materials.js';
import {mesh,box} from './auto.js';
export function makeLife(scene){
  const clouds=[],animals=[],spray=[];
  const white=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,depthWrite:false,fog:false}),ball=new THREE.IcosahedronGeometry(1,1);
  for(let i=0;i<8;i++){const g=new THREE.Group();g.position.set(-90+i*25,28+i%3*5,-140-i%2*30);scene.add(g);for(let n=0;n<4;n++){const c=new THREE.Mesh(ball,white);c.position.set(n*4-6,n%2*1.5,0);c.scale.set(5,2.5,3);g.add(c);}clouds.push(g);}
  const brown=new THREE.MeshStandardMaterial({color:0x9c6b3f,roughness:1}),cow=new THREE.MeshStandardMaterial({color:0xe8e2d6,roughness:1});
  for(let i=0;i<5;i++){
    const big=i<2,k=big?1:.5,m=big?cow:brown,g=new THREE.Group();g.position.set((i%2?1:-1)*8.6,.1,-20-i*38);g.scale.setScalar(k);scene.add(g);
    mesh(box(.7,.7,1.5,.25),m,0,1.05,0,g);mesh(box(.45,.45,.55,.15),m,0,1.45,.9,g);
    const tail=new THREE.Group();tail.position.set(0,1.3,-.75);g.add(tail);mesh(box(.09,.7,.09,.03),M.black,0,-.3,0,tail);
    const legs=[[-.25,.55],[.25,.55],[-.25,-.55],[.25,-.55]].map(([x,z])=>{const p=new THREE.Group();p.position.set(x,.75,z);g.add(p);mesh(box(.15,.75,.15,.05),m,0,-.35,0,p);return p;});
    animals.push({g,legs,tail,v:big?.5:2});
  }
  const drop=new THREE.SphereGeometry(.09,6,5);
  for(let i=0;i<30;i++){const p=new THREE.Mesh(drop,new THREE.MeshBasicMaterial({color:0xcbb89a,transparent:true,opacity:0,depthWrite:false}));p.life=1;scene.add(p);spray.push(p);}
  let next=0,wait=0,prev=0,pitch=0;
  return{show(v){animals.forEach(a=>{a.g.visible=v;});},update(dt,speed,dist,t,x,rain,braking,root){
    for(const g of clouds){g.position.x+=dt*1.2;if(g.position.x>110)g.position.x=-110;}
    for(const a of animals){const p=a.g.position;p.z+=dist+a.v*dt;if(p.z>15)p.z-=190;a.legs.forEach((l,i)=>{l.rotation.x=Math.sin(t*(a.v>1?9:3))*.45*(i===0||i===3?1:-1);});a.tail.rotation.z=Math.sin(t*(a.v>1?11:2))*.5;}
    wait-=dt;
    if(wait<=0&&speed>5){wait=.04;const p=spray[next++%30];p.life=0;p.position.set(x+(next%2?.8:-.8),.15,1.2);p.material.color.set(rain?0xbcd4ff:0xcbb89a);}
    for(const p of spray){p.life+=dt*2.5;p.position.z+=speed*dt*.5;p.position.y+=dt*(rain?1.8:.6);p.scale.setScalar(1+p.life*2);p.material.opacity=Math.max(0,(rain?.7:.35)*(1-p.life));}
    const accel=(speed-prev)/Math.max(dt,.001);prev=speed;
    pitch+=(Math.max(-.05,Math.min(.05,accel*.004))-pitch)*Math.min(1,dt*6);root.rotation.x=pitch;
    M.tail.emissiveIntensity=braking?5:1.5;
  }};
}
