import * as THREE from 'three';
export function makeDelivery(scene){
  const g=new THREE.Group();scene.add(g);
  const mat=new THREE.MeshBasicMaterial({color:0xffcc00}),beam=new THREE.MeshBasicMaterial({color:0xffcc00,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.5,.14,8,32),mat);ring.rotation.x=Math.PI/2;ring.position.y=.15;
  const tube=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.5,7,24,1,true),beam);tube.position.y=3.5;
  g.add(ring,tube);
  const d={carrying:false,heat:1,chai:1,done:0,money:0,quality:0,
    reset(){d.done=d.money=d.quality=0;d.carrying=false;d.chai=d.heat=1;place(-70);},
    update(dt,dist,p,L,say){
      g.position.z+=dist;
      if(d.carrying)d.heat=Math.max(0,d.heat-dt/35);
      if(Math.abs(g.position.z)<1.8&&Math.abs(g.position.x-p.x)<1.9){
        if(!d.carrying){d.carrying=true;d.chai=d.heat=1;say(L.vip?'VIP bulk order loaded!':'Kulhad chai loaded!');place(-130);}
        else{
          const q=Math.round(50+50*d.chai+40*d.heat),pay=q*(L.vip?3:1);
          d.carrying=false;d.done++;d.quality+=q;d.money+=pay;say('Delivered! +₹'+pay);place(-90);
        }
        return true;
      }
      if(g.position.z>6){say('Missed it! Another chance ahead');place(-90);}
      return false;
    },
    hud(){return (d.carrying?'Deliver':'Pick up')+(g.position.x<0?' ◀ ':' ▶ ')+Math.max(0,Math.round(-g.position.z))+' m';}
  };
  function place(z){g.position.set(Math.random()<.5?-4:4,0,z);const c=d.carrying?0x33ff77:0xffcc00;mat.color.set(c);beam.color.set(c);}
  return d;
}
