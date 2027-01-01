// Coins, combo, power-ups, horn, garage and daily mission
import * as THREE from 'three';
import {M} from './materials.js';
import {makeShop} from './shop.js';
import {makeGarage} from './garage.js';
import {makeVehicles} from './vehicles.js';
const rnd=(a,b)=>a+Math.random()*(b-a),LANES=[-4,-1.4,1.4,4];
const PAINTS=[['Classic',0,0xffc400,0x137a46],['Pink Rani',100,0xff4f9a,0x6a1b9a],['Sky Blue',250,0x29b6f6,0x0d47a1],['Black Gold',500,0xd4af37,0x111111],['Lime Punch',150,0xc6ff00,0x2e7d32],['Red Hot',200,0xff3d00,0x8e0000],['Purple Night',350,0xb388ff,0x311b92],['White Pearl',700,0xfafafa,0x90a4ae]];
const today=new Date().toDateString();
let data={wallet:0,owned:[0],paint:0,day:today,daily:0,vehicle:0,rides:[0]};
try{Object.assign(data,JSON.parse(localStorage.getItem('autoChaiExtra'))||{});}catch(e){}
if(data.day!==today){data.day=today;data.daily=0;}
const store=()=>{try{localStorage.setItem('autoChaiExtra',JSON.stringify(data));}catch(e){}};
export function makeExtras(scene,auto,say,beep){
  const top=M.yellow.clone(),base=M.green.clone();
  auto.root.traverse(o=>{if(o.material===M.yellow)o.material=top;if(o.material===M.green)o.material=base;});
  const paint=()=>{const c=data.paint<0?[0,0,data.custom,data.custom]:PAINTS[data.paint];top.color.set(c[2]);base.color.set(c[3]);};
  paint();
  const rides=makeVehicles(auto,top,base);rides.select(data.vehicle);
  const shop=makeShop(data,auto,rides,PAINTS,paint,store,beep);
  const garage=makeGarage(data,auto,rides,PAINTS,top,base,shop,store,beep);
  rides.index=()=>data.vehicle;
  const glow=c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.8,metalness:.6,roughness:.3});
  const coinGeo=new THREE.TorusGeometry(.32,.12,8,20),gold=glow(0xffc61a);
  const coins=Array.from({length:18},(_,i)=>{const m=new THREE.Mesh(coinGeo,gold);scene.add(m);return m;});
  const KINDS=[['SHIELD 8s',0x33ff66],['MAGNET 8s',0xff3366],['+10 SECONDS',0x33ccff]];
  const gift=new THREE.Mesh(new THREE.OctahedronGeometry(.6),glow(KINDS[0][1]));scene.add(gift);
  let row=0,x=0,kind=0,horned=false,dirty=0;
  const place=(c,z)=>{if(row++%6===0)x=LANES[Math.random()*4|0];c.position.set(x,.9,z);c.visible=true;};
  const dropGift=()=>{kind=Math.random()*3|0;gift.material.color.set(KINDS[kind][1]);gift.material.emissive.set(KINDS[kind][1]);gift.position.set(LANES[Math.random()*4|0],1.1,-rnd(100,190));gift.visible=true;};
  const e={garage,rides,shield:0,magnet:0,combo:0,
    reset(){e.shield=e.magnet=e.combo=0;row=0;coins.forEach((c,i)=>place(c,-30-i*4-Math.floor(i/6)*20));dropGift();},
    crash(){e.combo=0;},
    mult:()=>Math.min(5,1+Math.floor(e.combo/10)),
    update(dt,dist,p,horn,traffic,addMoney,addTime){
      e.shield=Math.max(0,e.shield-dt);e.magnet=Math.max(0,e.magnet-dt);
      data.stats.metres+=dist;shop.tick(performance.now()/1000);
      for(const c of coins){
        const q=c.position;q.z+=dist;c.rotation.y+=dt*4;
        if(e.magnet>0&&q.z>-14&&q.z<2){q.x+=(p.x-q.x)*Math.min(1,dt*8);}
        if(c.visible&&Math.abs(q.z)<1.2&&Math.abs(q.x-p.x)<1.2){
          c.visible=false;e.combo++;data.stats.coins++;addMoney(2*e.mult());data.wallet++;data.daily++;dirty++;beep(900+Math.min(e.combo,30)*25,.08);
          if(e.combo%10===0)say('COMBO x'+e.mult()+'!');
          if(data.daily===50){data.wallet+=100;say('Daily mission done! +100 coins');}
        }
        if(q.z>10)place(c,q.z-130);
      }
      const g=gift.position;g.z+=dist;gift.rotation.y+=dt*3;
      if(gift.visible&&Math.abs(g.z)<1.4&&Math.abs(g.x-p.x)<1.4){
        gift.visible=false;data.stats.gifts++;say(KINDS[kind][0]);beep(1200,.4);
        if(kind===0)e.shield=8;else if(kind===1)e.magnet=8;else addTime(10);
      }
      if(g.z>10)dropGift();
      if(horn&&!horned){traffic.honk(p);data.stats.horns++;shop.play();}
      horned=horn;
      if(dirty>=5){dirty=0;store();}
    },
    save:store,
    menu(box){store();shop.menu(box,()=>e.menu(box),()=>{
      const start=document.getElementById('start');start.style.display='none';
      garage.open(()=>{start.style.display='flex';e.menu(box);});
    });},
    stats:()=>data.stats,
    wallet:()=>data.wallet,
    reward(n){data.wallet+=n;store();},
    delivered(){data.stats.deliveries++;store();}
  };
  return e;
}
