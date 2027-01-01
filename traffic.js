import * as THREE from 'three';
import {M} from './materials.js';
import {mesh,box} from './auto.js';
import {contactShadow} from './fx.js';
const carPaint=[0xd32f2f,0x1565c0,0xf5f5f5,0x2e7d32,0xff8f00].map(color=>new THREE.MeshPhysicalMaterial({color,roughness:.3,clearcoat:1,clearcoatRoughness:.08}));
import {makeHuman,walk} from './people.js';
const rnd=(a,b)=>a+Math.random()*(b-a),LANES=[-4,-1.4,1.4,4];
export function makeTraffic(scene){
  let list=[];
  const add=(kind,z,x)=>{const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const o={g,kind,half:1.6,v:0,to:x};list.push(o);return o;};
  return{
    honk(p){
      for(const o of list){
        const q=o.g.position;
        if(q.z<-35||q.z>-1||Math.abs(q.x-p.x)>2)continue;
        if(o.kind==='car'){o.lanes=true;o.to=LANES[q.x<0?LANES.findIndex(l=>l>q.x+1):Math.max(0,LANES.findIndex(l=>l>=q.x-.5)-1)];}
        if(o.kind==='person')o.v=Math.abs(o.v)*(q.x<p.x?-3:3);
      }
    },
    reset(L){
      for(const o of list)scene.remove(o.g);
      list=[];
      for(let i=0;i<L.cars;i++){
        const truck=L.trucks&&i%2===0,o=add('car',-35-i*(160/L.cars),LANES[i%4]),paint=carPaint[i%5];contactShadow(o.g,truck?3:2.6,truck?7:4.6);
        o.v=rnd(3,8)*(L.pace||1);o.half=truck?3.6:1.9;o.lanes=!!L.trucks;
        if(truck){mesh(box(2,2.2,4.4,.1),paint,0,1.8,.8,o.g);mesh(box(2,1.6,1.6,.3),M.yellow,0,1.4,-2.3,o.g);}
        else{mesh(box(1.7,.7,3.4,.25),paint,0,.7,0,o.g);mesh(box(1.5,.6,1.8,.25),M.glass,0,1.3,.2,o.g);}
        for(const x of[-.85,.85])for(const z of truck?[-2.3,.2,2.4]:[-1.1,1.1])mesh(box(.25,.65,.65,.3),M.black,x,.33,z,o.g);
        for(const x of[-.6,.6])mesh(box(.3,.16,.08,.02),M.tail,x,.8,truck?3.03:1.72,o.g);
      }
      for(let i=0;i<L.people;i++){
        const o=add('person',-50-i*45,rnd(-6,6));o.half=.6;o.v=rnd(1,2)*(i%2?1:-1);
        makeHuman(o.g);
      }
      for(let i=0;i<L.breakers;i++){
        const o=add('breaker',-70-i*90,0);o.half=.5;
        for(let n=0;n<12;n++)mesh(box(1.05,.14,.7),n%2?M.yellow:M.black,-5.8+n*1.05,.03,0,o.g);
      }
    },
    update(dt,speed,p,hit){
      for(const o of list){
        const q=o.g.position;
        q.z+=(speed-(o.kind==='car'?o.v:0))*dt;
        if(o.kind==='person'){o.g.children[0].rotation.y=o.v>0?Math.PI/2:-Math.PI/2;walk(o.g.children[0],performance.now()/1000);q.x+=o.v*dt;if(Math.abs(q.x)>7)o.v*=-1;}
        if(o.kind==='car')o.g.position.y=Math.abs(Math.sin(performance.now()/90+o.v*7))*.035;
        if(o.lanes){if(Math.random()<dt*.15&&q.z<-25)o.to=LANES[Math.random()*4|0];q.x+=(o.to-q.x)*dt*.8;}
        if(q.z>18){q.z=-170-rnd(0,30);o.done=false;}
        if(q.z<-205)q.z=-205;
        const wide=o.kind==='breaker'?9:o.kind==='car'?1.55:1.1;
        if(!o.done&&Math.abs(q.z)<o.half+1&&Math.abs(q.x-p.x)<wide){o.done=true;hit(o.kind);}
      }
    }
  };
}
