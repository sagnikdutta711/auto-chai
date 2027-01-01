// Road trip regions: City, Village, Forest, Mountains, River Bridge
import * as THREE from 'three';
import {stoneTex} from './fx.js';
export const REGIONS=['Chai City','Palm Village','Deep Forest','Mountain Road','River Bridge'];
const rnd=(a,b)=>a+Math.random()*(b-a),side=()=>Math.random()<.5?-1:1;
const std=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.95,...extra});
export function makeRegions(scene,cityObjects,ground){
  const dummy=new THREE.Object3D();
  function scatter(g,geo,mat,count,place){
    const m=new THREE.InstancedMesh(geo,mat,count);
    for(let i=0;i<count;i++){dummy.position.set(0,0,0);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);place(dummy,i);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);}
    m.castShadow=false;m.frustumCulled=false;g.add(m);
  }
  function peak(){
    const geo=new THREE.ConeGeometry(1,1,40,24),p=geo.attributes.position,col=[],c=new THREE.Color();
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.22*Math.sin(x*11+y*17)+.14*Math.sin(z*23-y*9);
      p.setXYZ(i,x*n,y,z*n);c.set(y>.22?0xf4f7ff:y>-.15?0x8a7f78:0x4f6b43);col.push(c.r,c.g,c.b);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();return geo;
  }
  const stones=stoneTex();stones.repeat.set(6,3);
  const cliff=stoneTex();cliff.repeat.set(40,1);
  const hill=peak(),rock=std(0xffffff,{vertexColors:true,flatShading:true,map:stones,displacementMap:stones,displacementScale:.07}),trunk=std(0x6b4226),leaf=std(0x2f7d3a,{flatShading:true}),pine=std(0x1f5e38,{flatShading:true});
  const cyl=new THREE.CylinderGeometry(.18,.28,1,7),cone=new THREE.ConeGeometry(1,1,8),ball=new THREE.IcosahedronGeometry(1,1),cube=new THREE.BoxGeometry(1,1,1);
  const mountains=(g,n,near,far,h)=>scatter(g,hill,rock,n,(d,i)=>{const s=i%2?1:-1,y=rnd(h*.6,h);d.position.set(s*rnd(near,far),y/2-1,-i/n*200-rnd(0,8));d.scale.set(y*.5,y,y*.5);});
  const trees=(g,n,min,max,geo,mat,tall)=>{
    const spots=Array.from({length:n},()=>[side()*rnd(min,max),-rnd(0,200),rnd(.7,1.3)]);
    scatter(g,cyl,trunk,n,(d,i)=>{const[x,z,k]=spots[i];d.position.set(x,k,z);d.scale.set(k,2*k,k);});
    scatter(g,geo,mat,n,(d,i)=>{const[x,z,k]=spots[i];d.position.set(x,2*k+tall*k*.5,z);d.scale.set(1.3*k,tall*k,1.3*k);});
  };
  const builders=[null,
    g=>{ // village
      const spots=Array.from({length:18},(_,i)=>[(i%2?1:-1)*rnd(11,20),-i*11]);
      [[0xd9a066,0],[0xf2e2c0,1]].forEach(([c,k])=>scatter(g,cube,std(c),9,(d,i)=>{const[x,z]=spots[i*2+k];d.position.set(x,1.2,z);d.scale.set(3.6,2.4,4);}));
      scatter(g,new THREE.ConeGeometry(1,1,4),std(0x9c4a2a),18,(d,i)=>{const[x,z]=spots[i];d.position.set(x,3.2,z);d.scale.set(3.4,1.7,3.4);d.rotation.y=Math.PI/4;});
      scatter(g,ball,std(0xe0b84c),16,d=>{d.position.set(side()*rnd(8,10),.5,-rnd(0,200));d.scale.set(1,.8,1);});
      trees(g,30,9,30,ball,leaf,.9);mountains(g,8,60,90,16);
    },
    g=>{trees(g,170,8,40,cone,pine,3);trees(g,60,8,30,ball,leaf,1.4);scatter(g,ball,std(0x3f8f3f),90,d=>{d.position.set(side()*rnd(7.5,14),.3,-rnd(0,200));d.scale.setScalar(rnd(.3,.8));});},
    g=>{const wall=std(0x9a8f86,{map:cliff,displacementMap:cliff,displacementScale:.9,flatShading:true}),face=new THREE.PlaneGeometry(200,4,600,16);
      for(const s of[-1,1]){const w=new THREE.Mesh(face,wall);w.position.set(s*14.5,1.6,-100);w.rotation.y=-s*Math.PI/2;g.add(w);}
      mountains(g,20,33,48,28);mountains(g,10,55,90,45);trees(g,45,9,20,cone,pine,2.4);
      scatter(g,new THREE.DodecahedronGeometry(1),std(0x8d8580,{flatShading:true}),70,d=>{d.position.set(side()*rnd(7.6,13),.3,-rnd(0,200));d.scale.setScalar(rnd(.4,1.5));d.rotation.set(rnd(0,3),rnd(0,3),0);});},
    g=>{ // bridge
      const red=std(0xc0392b),stone=std(0x9e9284);
      scatter(g,cube,stone,1,d=>{d.position.set(0,-.65,-100);d.scale.set(14,1.2,200);});
      for(const s of[-6.8,6.8])for(const y of[.6,1.15])scatter(g,cube,red,1,d=>{d.position.set(s,y,-100);d.scale.set(.15,.12,200);});
      scatter(g,cube,red,100,(d,i)=>{d.position.set(i%2?6.8:-6.8,.6,-Math.floor(i/2)*4);d.scale.set(.18,1.2,.18);});
      scatter(g,new THREE.TorusGeometry(7,.35,6,24,Math.PI),red,10,(d,i)=>{d.position.set(i%2?7:-7,0,-Math.floor(i/2)*40-20);d.rotation.y=Math.PI/2;});
      scatter(g,cube,stone,10,(d,i)=>{d.position.set(0,-2.5,-i*20);d.scale.set(11,4,2);});
      const bank=new THREE.Group();bank.position.y=-3;g.add(bank);
      for(const s of[-48,48])scatter(bank,cube,std(0x5c8a3c),1,d=>{d.position.set(s,0,-100);d.scale.set(32,1,200);});
      trees(bank,40,35,60,ball,leaf,1.2);mountains(bank,12,55,90,30);
    }];
  const chunks=builders.map(build=>{if(!build)return null;const a=new THREE.Group();build(a);const b=a.clone();scene.add(a,b);a.visible=b.visible=false;return[a,b];});
  const water=new THREE.Mesh(new THREE.PlaneGeometry(300,300,60,60),std(0x1f7fb8,{metalness:.55,roughness:.12,flatShading:true}));
  water.rotation.x=-Math.PI/2;water.position.set(0,-3,-120);water.visible=false;scene.add(water);
  const boats=[-1,1].map((s,i)=>{const b=new THREE.Mesh(cube,std(0x7a4a20));b.scale.set(2,.7,5);b.position.set(s*(12+i*5),-2.6,-40-i*40);water.parent.add(b);b.visible=false;return b;});
  const tint=[0xffffff,0xa5d66a,0x5f9a4a,0xb7b0a5,0xffffff];
  let current=0,travel=0;
  return{
    set(n){
      current=n;chunks.forEach((c,i)=>{if(c)c[0].visible=c[1].visible=i===n;});
      cityObjects.forEach(o=>{o.visible=n===0;});ground.visible=n!==4;water.visible=n===4;boats.forEach(b=>{b.visible=n===4;});ground.material.color.set(tint[n]);
    },
    current:()=>current,
    update(dt,dist,t){
      travel=(travel+dist)%200;const c=chunks[current];if(c){c[0].position.z=travel+10;c[1].position.z=travel-190;}
      if(current===4){
        const p=water.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*.35+t*2)*.22+Math.sin(p.getY(i)*.25+t*3)*.18);p.needsUpdate=true;
        boats.forEach((b,i)=>{b.position.z+=dist+dt*(i?2:-1.5);if(b.position.z>15)b.position.z-=150;if(b.position.z<-160)b.position.z+=150;b.position.y=-2.6+Math.sin(t*2+i)*.15;});
      }
    }
  };
}
