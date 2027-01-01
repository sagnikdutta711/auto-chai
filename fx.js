// Wet road, mirror puddles, tyre spray, headlight beams, contact shadow, stone texture
import * as THREE from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {M} from './materials.js';
function tex(size,draw){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
const blobs=(g,s,n,r,colour)=>{for(let i=0;i<n;i++){g.fillStyle=colour();g.beginPath();g.ellipse(Math.random()*s,Math.random()*s,r*(.4+Math.random()),r*(.3+Math.random()*.6),Math.random()*3,0,7);g.fill();}};
export const stoneTex=()=>tex(256,(g,s)=>{g.fillStyle='#222';g.fillRect(0,0,s,s);blobs(g,s,260,15,()=>{const v=90+Math.random()*165|0;return `rgb(${v},${v},${v})`;});});
export const shadowMat=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(64,(g,s)=>{const r=g.createRadialGradient(32,32,4,32,32,32);r.addColorStop(0,'rgba(0,0,0,.75)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,s,s);})});
export function contactShadow(parent,w,l){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),shadowMat);m.rotation.x=-Math.PI/2;m.position.y=.025;parent.add(m);}
export function makeFx(scene,auto,gfx){
  contactShadow(auto.root,2.8,3.8);
  const rough=tex(256,(g,s)=>{g.fillStyle='#777';g.fillRect(0,0,s,s);blobs(g,s,45,22,()=>'#111');});rough.repeat.set(2,16);
  const mask=tex(256,(g,s)=>{g.fillStyle='#000';g.fillRect(0,0,s,s);blobs(g,s,26,18,()=>'#fff');});mask.repeat.set(1,4);
  const mirror=new Reflector(new THREE.PlaneGeometry(12,70),{textureWidth:512,textureHeight:512,color:0x8899aa,shader:{name:'Puddle',
    uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},mask:{value:null},shift:{value:0}},
    vertexShader:'uniform mat4 textureMatrix;varying vec4 q;varying vec2 v;void main(){q=textureMatrix*vec4(position,1.);v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 color;uniform sampler2D tDiffuse,mask;uniform float shift;varying vec4 q;varying vec2 v;void main(){float m=texture2D(mask,v*vec2(1.,4.)+vec2(0.,shift)).r;gl_FragColor=vec4(texture2DProj(tDiffuse,q).rgb*color*1.4,m*.75+.08);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}});
  mirror.material.transparent=true;mirror.material.uniforms.mask.value=mask;mirror.rotation.x=-Math.PI/2;mirror.position.set(0,.018,-25);mirror.visible=false;scene.add(mirror);
  const N=600,pos=new Float32Array(N*3).fill(-50),vel=new Float32Array(N*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const spray=new THREE.Points(geo,new THREE.PointsMaterial({color:0xcfe4ff,size:.09,transparent:true,opacity:.75,depthWrite:false}));spray.frustumCulled=false;scene.add(spray);
  const beamMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{power:{value:0}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float power;varying vec2 v;void main(){gl_FragColor=vec4(1.,.92,.7,pow(v.y,2.)*power);}'});
  const beams=[-.35,.35].map(x=>{const b=new THREE.Mesh(new THREE.ConeGeometry(1.5,11,20,1,true),beamMat);b.rotation.x=Math.PI/2;b.position.set(x,.75,-6.9);auto.root.add(b);return b;});
  const at=new THREE.Vector3();let next=0,wet=null,shift=0;
  return{update(dt,speed,dist,rain,night,mist){
    if(rain!==wet){wet=rain;M.road.roughnessMap=rain?rough:null;M.road.needsUpdate=true;}
    if(rain){M.road.roughness=1;M.road.metalness=.35;rough.offset.y=(rough.offset.y+dist/18.75)%1;}
    mirror.visible=rain&&gfx.quality()==='High';shift=(shift+dist/70*4)%1;mirror.material.uniforms.shift.value=shift;
    beamMat.uniforms.power.value=night?.22:rain?.16:mist?.08:0;beams.forEach(b=>{b.visible=beamMat.uniforms.power.value>0;});
    if(rain&&speed>2){
      const wheels=[];auto.root.traverseVisible(o=>{if(o.isGroup&&Math.abs(o.position.y-.37)<.015)wheels.push(o);});
      for(let n=Math.min(40,speed*1.4|0);n>0&&wheels.length;n--){
        const i=(next++%N)*3;wheels[n%wheels.length].getWorldPosition(at);pos[i]=at.x+(Math.random()-.5)*.25;pos[i+1]=.08;pos[i+2]=at.z+.3;
        vel[i]=(Math.random()-.5)*2;vel[i+1]=1+Math.random()*speed*.12;vel[i+2]=speed*(.2+Math.random()*.25);
      }
    }
    for(let i=0;i<N*3;i+=3){vel[i+1]-=9*dt;for(let n=0;n<3;n++)pos[i+n]+=vel[i+n]*dt;if(pos[i+1]<0)pos[i+1]=-50;}
    geo.attributes.position.needsUpdate=true;
  }};
}
