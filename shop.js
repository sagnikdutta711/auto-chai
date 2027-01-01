// Garage (vehicles, paint, accessories, horns) and prizes
import * as THREE from 'three';
import {VEHICLES} from './vehicles.js';
export const EXTRAS=[['flag','Roof Flag',80],['neon','Neon Underglow',300],['lamp','Disco Roof Light',200],['balloon','Balloons',150]];
export const HORNS=[['Normal',0,[]],['Pom Pom',120,[392,392]],['Musical',350,[523,659,784,1047]],['Truck Tune',600,[220,277,330,277,220]]];
const PRIZES=[
 ['deliveries',5,50,'Deliver 5 chais'],['deliveries',25,200,'Deliver 25 chais'],['deliveries',100,800,'Deliver 100 chais'],
 ['coins',100,60,'Collect 100 coins'],['coins',1000,400,'Collect 1000 coins'],
 ['metres',5000,100,'Drive 5 km'],['metres',50000,700,'Drive 50 km'],
 ['horns',50,40,'Honk 50 times'],['gifts',10,120,'Grab 10 gems']
];
export function makeShop(data,auto,rides,paints,paint,store,beep){
  data.acc=data.acc||[];data.on=data.on||{};data.horns=data.horns||[0];data.horn=data.horn||0;data.claimed=data.claimed||[];
  data.stats=Object.assign({deliveries:0,coins:0,metres:0,horns:0,gifts:0},data.stats);
  const mat=c=>new THREE.MeshBasicMaterial({color:c});
  const add=(geo,m,x,y,z,g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;};
  const acc={};for(const [k] of EXTRAS){acc[k]=new THREE.Group();auto.root.add(acc[k]);}
  add(new THREE.BoxGeometry(.04,.9,.04),mat(0xdddddd),.55,.45,.6,acc.flag);
  const cloth=add(new THREE.BoxGeometry(.03,.28,.5),mat(0xff7a00),.55,.75,.87,acc.flag);
  const ring=add(new THREE.TorusGeometry(1.25,.07,6,32),mat(0x00ffee),0,.1,0,acc.neon);ring.rotation.x=Math.PI/2;ring.scale.y=1.3;
  const disco=add(new THREE.SphereGeometry(.18,12,8),mat(0xff0000),0,.2,0,acc.lamp);
  [0xff3366,0x33ccff,0xffdd00].forEach((c,i)=>add(new THREE.SphereGeometry(.2,12,10),mat(c),-.6+i*.18,.7+i%2*.25,.9,acc.balloon));
  const apply=(on=data.on,v=data.vehicle)=>{const h=v===2||v===6?1.7:v>6?2.6:2.15;
    for(const [k] of EXTRAS){acc[k].visible=!!on[k];acc[k].position.y=k==='neon'?0:h;}};
  apply();
  const panel=document.createElement('div');panel.style.cssText='position:fixed;inset:0;z-index:5;display:none;overflow-y:auto;touch-action:pan-y;background:#141432;padding:20px 12px;text-align:center';
  document.body.appendChild(panel);
  const el=(tag,text,parent)=>{const e=document.createElement(tag);e.textContent=text;e.style.margin='4px';parent.appendChild(e);return e;};
  const btn=(text,off,fn,parent)=>{const b=el('button',text,parent);b.disabled=off;b.style.background='#2b2b55';b.onclick=fn;return b;};
  const buy=(cost,list,id)=>{if(!list.includes(id)){if(data.wallet<cost)return false;data.wallet-=cost;list.push(id);}return true;};
  let page='garage',refresh=()=>{};
  function draw(){
    store();apply();refresh();panel.textContent='';
    btn('✖ Close',false,()=>{panel.style.display='none';},panel).style.background='#e8356d';
    el('h2',`${page==='garage'?'🔧 Garage':'🏆 Prizes'} · 🪙 ${data.wallet}`,panel);
    const section=title=>{el('h3',title,panel);return el('div','',panel);};
    const item=(box,name,cost,owned,used,fn)=>btn((used?'✔ ':'')+name+(owned?'':' 🪙'+cost),!owned&&data.wallet<cost,()=>{fn();draw();},box);
    if(page==='garage'){
      let box=section('Vehicles');
      VEHICLES.forEach((v,i)=>item(box,v.name,v.cost,data.rides.includes(i),data.vehicle===i,()=>{if(buy(v.cost,data.rides,i)){data.vehicle=i;rides.select(i);}}));
      box=section('Paint');
      paints.forEach(([n,c],i)=>item(box,n,c,data.owned.includes(i),data.paint===i,()=>{if(buy(c,data.owned,i)){data.paint=i;paint();}}));
      box=section('Accessories (tap again to remove)');
      EXTRAS.forEach(([k,n,c])=>item(box,n,c,data.acc.includes(k),data.on[k],()=>{if(buy(c,data.acc,k))data.on[k]=!data.on[k];}));
      box=section('Horn');
      HORNS.forEach(([n,c,notes],i)=>item(box,n,c,data.horns.includes(i),data.horn===i,()=>{if(buy(c,data.horns,i)){data.horn=i;play();}}));
    }else PRIZES.forEach(([k,goal,reward,name],i)=>{
      const have=Math.min(goal,Math.floor(data.stats[k])),done=data.claimed.includes(i),box=el('div','',panel);
      el('div',`${name}: ${have}/${goal}`,box);
      btn(done?'✔ Claimed':`Claim 🪙${reward}`,done||have<goal,()=>{data.claimed.push(i);data.wallet+=reward;beep(1000,.3);draw();},box);
    });
  }
  const play=()=>HORNS[data.horn][2].forEach((f,i)=>setTimeout(()=>beep(f,.16),i*150));
  return{play,apply,
    tick(t){cloth.rotation.y=Math.sin(t*8)*.3;disco.material.color.setHSL(t%1,1,.55);ring.material.color.setHSL(t*.1%1,1,.55);acc.balloon.rotation.z=Math.sin(t*2)*.08;},
    menu(box,again,openGarage){
      refresh=again;box.textContent='';
      el('div',`🪙 ${data.wallet} coins · Daily mission: ${Math.min(data.daily,50)}/50 coins`,box);
      for(const [p,n] of [['garage','🔧 Garage'],['prizes','🏆 Prizes']])btn(n,false,()=>{if(p==='garage')return openGarage();page=p;panel.style.display='block';draw();},box);
    }
  };
}
