import * as THREE from 'three';
import {M} from './materials.js';
import {mesh,box} from './auto.js';
import {M as mats} from './materials.js';
import {makeDriver,animateDriver} from './driver.js';
export const VEHICLES=[
 {name:'Tuk-Tuk Auto',cost:0,speed:1,spill:1},
 {name:'E-Rickshaw (less spill)',cost:150,speed:.95,spill:.6},
 {name:'Delivery Scooter (fast)',cost:300,speed:1.15,spill:1.3},
 {name:'Yellow Taxi',cost:500,speed:1.1,spill:.8},
 {name:'Mini Truck (steady)',cost:800,speed:1,spill:.4},
 {name:'Classic Ambassador',cost:1000,speed:1.12,spill:.6},
 {name:'Bullet Bike (very fast)',cost:1500,speed:1.3,spill:1.4},
 {name:'City Mini Bus',cost:2000,speed:.95,spill:.3,tall:1.4},
 {name:'Ice Cream Van',cost:2500,speed:1.15,spill:.3,tall:1.6},
 {name:'Heavy Truck',cost:3500,speed:.95,spill:.25,tall:1.8}
];
export function makeVehicles(auto,top,base){
  const original=auto.root.children.filter(c=>c.isGroup);
  let current=0,model=null,body,wheels,rider;
  const seat=original[0];seat.children.filter(o=>o.material===mats.shirt||o.material===mats.skin).forEach(o=>{o.visible=false;});
  const sitting=makeDriver(seat);sitting.position.set(0,.25,-.2);sitting.rotation.y=Math.PI;sitting.userData.legs.forEach(l=>l.rotation.x=-1.4);sitting.userData.arms.forEach(a=>a.rotation.x=-1.2);
  const hub=new THREE.CylinderGeometry(.2,.2,.28,16);
  const tyre=new THREE.CylinderGeometry(.36,.36,.24,20);
  function build(i){
    model=new THREE.Group();auto.root.add(model);body=new THREE.Group();model.add(body);wheels=[];rider=null;
    const b=(w,h,d,m,x,y,z)=>mesh(box(w,h,d,Math.min(w,h,d)*.3),m,x,y,z,body);
    const wheel=(x,z)=>{const w=new THREE.Group();w.position.set(x,.36,z);model.add(w);mesh(tyre,M.black,0,0,0,w).rotation.z=Math.PI/2;mesh(box(.26,.08,.45,.02),M.metal,0,0,0,w);mesh(hub,M.metal,0,0,0,w).rotation.z=Math.PI/2;wheels.push(w);return w;};
    const person=(x,y,z)=>{rider=makeDriver(body);rider.position.set(x,y,z);rider.rotation.y=Math.PI;rider.userData.legs.forEach(l=>l.rotation.x=-1.4);rider.userData.arms.forEach(a=>a.rotation.x=-1.1);};
    if(i===1){b(1.4,.35,2.3,base,0,.65,0);b(1.5,.12,1.9,top,0,2.1,.15);for(const x of[-.65,.65])for(const z of[-.7,1])b(.07,1.4,.07,M.metal,x,1.4,z);b(1.2,.55,.4,M.cloth,0,1.05,.85);person(0,.2,-.35);wheel(0,-1.1);wheel(-.75,.8);wheel(.75,.8);}
    if(i===2){b(.45,.4,1.5,top,0,.7,0);b(.5,.8,.2,top,0,1,-.75);b(.9,.07,.07,M.metal,0,1.45,-.75);b(.8,.75,.7,M.cloth,0,1.4,.75);person(0,.25,.05);wheel(0,-.85);wheel(0,.75);}
    if(i===3||i===4){const truck=i===4;b(1.7,.6,3.1,top,0,.75,0);b(1.6,.75,truck?1:1.6,top,0,1.4,truck?-.95:-.05);b(1.45,.45,.05,M.glass,0,1.5,truck?-1.47:-.87);
      if(truck){for(let n=0;n<6;n++)b(.65,.55,.55,n%2?M.cloth:base,(n%2?.38:-.38),1.35,.05+Math.floor(n/2)*.55);}else b(.7,.22,.35,base,0,1.9,0);
      for(const x of[-.82,.82])for(const z of[-1,1.05])wheel(x,z);}
    if(i===5){b(1.7,.6,3.2,top,0,.75,0);b(1.5,.7,1.6,top,0,1.35,.15);b(1.35,.45,.05,M.glass,0,1.42,-.68);b(.9,.25,.08,M.metal,0,.75,-1.62);for(const x of[-.82,.82])for(const z of[-1.05,1.1])wheel(x,z);}
    if(i===6){b(.35,.35,1.6,base,0,.75,0);b(.45,.35,.6,top,0,1.05,-.3);b(.95,.07,.07,M.metal,0,1.4,-.7);b(.12,.12,.9,M.metal,.3,.5,.55);person(0,.3,.2);wheel(0,-.95);wheel(0,.9);}
    if(i===9){
      b(1.9,1.9,1.5,top,0,1.95,-1.45);b(1.7,.75,.05,M.glass,0,2.35,-2.22);for(const x of[-.97,.97]){b(.05,.65,.8,M.glass,x,2.35,-1.5);b(.04,.14,1.4,base,x,1.65,-1.45);b(.04,.1,1.1,M.cloth,x,1.45,-1.3);b(.1,.5,.18,M.black,x*1.2,2.3,-2.1);b(.5,.7,.9,M.black,x*.75,.8,-.15);}
      for(let n=0;n<4;n++)b(1.3,.07,.06,M.metal,0,1.25+n*.17,-2.23);b(2,.4,.3,base,0,.8,-2.2);for(const x of[-.7,.7])b(.3,.18,.06,M.head,x,.85,-2.37);
      b(1.7,.5,.9,top,0,3.08,-1.2).rotation.x=.35;b(.18,1.9,.18,M.metal,.8,2.2,-.55);
      for(const x of[-.5,.5])b(.18,.25,4.9,M.black,x,.75,.35);b(1.2,.1,1,M.metal,0,.95,1.8);for(const x of[-.92,.92])b(.4,.08,2.1,M.black,x,1.02,1.95);
      for(const x of[-.92,.92])for(const z of[-1.6,1.4,2.5])wheel(x,z).scale.setScalar(1.18);
    }
    if(i===7||i===8){b(1.8,1.7,3.4,i===7?top:base,0,1.5,0);b(1.6,.7,.05,M.glass,0,1.85,-1.72);for(const x of[-.9,.9])for(let n=0;n<3;n++)b(.05,.6,.8,i===7?M.glass:M.cloth,x,1.9,-1+n);
      if(i===8){const c=new THREE.Mesh(new THREE.ConeGeometry(.35,.8,12),M.yellow);c.rotation.x=Math.PI;c.position.set(0,2.75,0);body.add(c);mesh(new THREE.SphereGeometry(.42,16,12),M.cloth,0,3.3,0,body);}
      for(const x of[-.85,.85])for(const z of[-1.15,1.15])wheel(x,z);}
    for(const x of[-.45,.45])b(.18,.14,.06,M.tail,x,.75,i===2?.78:i===6?.82:i===1?1.17:i===9?2.86:i>6?1.72:1.62);
  }
  return{
    stats:()=>VEHICLES[current],
    select(i){current=i;if(model)auto.root.remove(model);model=null;original.forEach(o=>o.visible=i===0);if(i)build(i);},
    update(dt,speed,steer,t){
      animateDriver(rider&&model?rider:sitting,t,steer);
      if(!model)return;const f=Math.min(1,speed/18);
      body.position.y=Math.sin(t*20)*.015*f;
      body.rotation.z+=(steer*f*(current===2||current===6?.35:.08)-body.rotation.z)*Math.min(1,dt*8);
      wheels.forEach(w=>{w.rotation.x-=speed*dt/.36;});
      if(rider)rider.rotation.z=Math.sin(t*3)*.03+steer*f*.08;
    }
  };
}
