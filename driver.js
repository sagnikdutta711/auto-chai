// Customisable driver with a blinking face, and the editor with a 3D preview
import * as THREE from 'three';
const CHOICES={
 skin:['Skin',[0xf1c7a5,0xd9a074,0xb97a50,0x8d5524,0x5c3818]],
 hair:['Hair style',['Short','Long','Bun','Spiky','Bald']],
 hairColor:['Hair colour',[0x111111,0x4a2c17,0xa0522d,0xbdbdbd,0xc62828]],
 shirt:['Clothes',[0x35507a,0xd1495b,0x2e8b57,0xf2a541,0x7b4fa0,0xf2f2f2,0x222222]],
 hat:['Hat',['None','Cap','Turban']],
 glasses:['Glasses',['None','Clear','Shades']],
 face:['Face hair',['None','Moustache','Beard']],
 mouth:['Mouth',['Smile','Serious','Surprised']]
};
const look={skin:2,hair:0,hairColor:0,shirt:0,hat:0,glasses:0,face:0,mouth:0};
try{Object.assign(look,JSON.parse(localStorage.getItem('autoChaiDriver'))||{});}catch(e){}
const all=[],std=(c,r=.7)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const mats={skin:std(0),hair:std(0,.6),shirt:std(0,.9),dark:std(0x151515,.4),white:std(0xffffff,.3),lip:std(0x9c3d3d),hat:std(0xc8202f),lens:new THREE.MeshStandardMaterial({color:0x99ddff,transparent:true,opacity:.35,roughness:.05})};
const sphere=new THREE.SphereGeometry(1,16,12),cube=new THREE.BoxGeometry(1,1,1),arc=new THREE.TorusGeometry(1,.22,6,16,Math.PI),ring=new THREE.TorusGeometry(1,.16,6,18),dome=new THREE.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2);
function part(g,m,x,y,z,sx,sy=sx,sz=sx,geo=sphere){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o;}
function dress(g){
  const u=g.userData,h=u.head;h.clear();u.eyes=[];
  part(h,mats.skin,0,0,0,.2,.22,.2);
  for(const x of[-.075,.075]){u.eyes.push(part(h,mats.white,x,.035,.175,.045,.032,.02));part(h,mats.dark,x,.033,.197,.018);part(h,mats.hair,x,.09,.185,.08,.016,.02,cube);part(h,mats.skin,x*2.7,0,0,.035,.055,.035);}
  part(h,mats.skin,0,-.015,.2,.028,.045,.035);
  if(look.mouth===2)part(h,mats.lip,0,-.09,.182,.035,.045,.02);else if(look.mouth===1)part(h,mats.lip,0,-.09,.19,.09,.018,.02,cube);else part(h,mats.lip,0,-.07,.187,.05,.04,.04,arc).rotation.z=Math.PI;
  if(look.hair!==4){const c=part(h,mats.hair,0,.035,-.018,.217,.22,.22,dome);c.rotation.x=-.35;
    if(look.hair===1)part(h,mats.hair,0,-.1,-.12,.2,.28,.1);
    if(look.hair===2)part(h,mats.hair,0,.19,-.13,.1);
    if(look.hair===3)for(let i=-2;i<3;i++)part(h,mats.hair,i*.07,.24,0,.04,.1,.04);}
  if(look.hat){part(h,mats.hat,0,.09,0,.23,look.hat===2?.23:.15,.23,dome);if(look.hat===1)part(h,mats.hat,0,.1,.23,.26,.025,.16,cube);else{const t=part(h,mats.hat,0,.12,0,.2,.2,.4,ring);t.rotation.x=Math.PI/2;}}
  if(look.glasses){for(const x of[-.075,.075]){part(h,mats.dark,x,.035,.215,.055,.05,.04,ring);part(h,look.glasses===2?mats.dark:mats.lens,x,.035,.21,.05,.045,.006);}part(h,mats.dark,0,.045,.22,.045,.01,.01,cube);}
  if(look.face===1)part(h,mats.hair,0,-.055,.2,.11,.025,.03);
  if(look.face===2){part(h,mats.hair,0,-.15,.11,.14,.09,.1);part(h,mats.hair,0,-.055,.2,.11,.022,.03);}
}
function colours(){mats.skin.color.set(CHOICES.skin[1][look.skin]);mats.hair.color.set(CHOICES.hairColor[1][look.hairColor]);mats.shirt.color.set(CHOICES.shirt[1][look.shirt]);}
export function makeDriver(parent){
  const g=new THREE.Group();parent.add(g);
  part(g,mats.shirt,0,1.1,0,.24,.34,.17);part(g,mats.skin,0,1.43,0,.07);
  const head=new THREE.Group();head.position.y=1.66;g.add(head);
  const limb=(x,y,m,len)=>{const p=new THREE.Group();p.position.set(x,y,0);g.add(p);part(p,m,0,-len,0,.075,len+.04,.075);if(m===mats.shirt)part(p,mats.skin,0,-len*2,0,.065);return p;};
  g.userData={head,eyes:[],legs:[-.12,.12].map(x=>limb(x,.8,mats.dark,.3)),arms:[-.28,.28].map(x=>limb(x,1.33,mats.shirt,.26))};
  colours();dress(g);all.push(g);return g;
}
export function animateDriver(g,t,steer){
  const u=g.userData;u.head.rotation.y+=(-steer*.6+Math.sin(t*.7)*.15-u.head.rotation.y)*.1;
  u.head.rotation.z=Math.sin(t*2.3)*.03;
  const blink=t%3.4<.13?.004:.032;u.eyes.forEach(e=>{e.scale.y=blink;});
}
export function driverEditor(){
  const panel=document.createElement('div');panel.style.cssText='position:fixed;inset:0;z-index:5;display:none;overflow-y:auto;touch-action:pan-y;background:#141432;padding:14px;text-align:center';
  document.body.appendChild(panel);
  const view=document.createElement('div'),options=document.createElement('div');panel.appendChild(view);panel.appendChild(options);
  view.style.cssText='position:sticky;top:-14px;background:#141432';
  let renderer,scene,camera,model,open=false;
  const button=(text,fn,parent,bg)=>{const b=document.createElement('button');b.textContent=text;b.style.cssText='margin:3px;background:'+bg;b.onclick=fn;parent.appendChild(b);return b;};
  function draw(){
    options.textContent='';
    for(const [key,[label,values]] of Object.entries(CHOICES)){
      const t=document.createElement('h3');t.textContent=label;options.appendChild(t);
      values.forEach((v,i)=>{const b=button(typeof v==='string'?v:'⬤',()=>{look[key]=i;colours();all.forEach(dress);try{localStorage.setItem('autoChaiDriver',JSON.stringify(look));}catch(e){}draw();},options,look[key]===i?'#e8356d':'#2b2b55');if(typeof v!=='string'){b.style.color='#'+v.toString(16).padStart(6,'0');b.style.fontSize='22px';}});
    }
  }
  function loop(now){if(!open)return;model.rotation.y=Math.sin(now/1400)*.7;animateDriver(model,now/1000,0);renderer.render(scene,camera);requestAnimationFrame(loop);}
  button('✔ Done',()=>{open=false;panel.style.display='none';},view,'#2e7d32');
  return()=>{
    panel.style.display='block';open=true;draw();
    if(!renderer){
      renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(220,220);view.appendChild(renderer.domElement);
      Object.assign(renderer.domElement.style,{position:'static',display:'block',margin:'auto'});
      scene=new THREE.Scene();scene.add(new THREE.HemisphereLight(0xffffff,0x554433,1.8));const l=new THREE.DirectionalLight(0xffe0c0,1.6);l.position.set(2,3,4);scene.add(l);
      camera=new THREE.PerspectiveCamera(32,1,.1,20);camera.position.set(0,1.62,1.75);camera.lookAt(0,1.5,0);
      model=makeDriver(scene);
    }
    requestAnimationFrame(loop);
  };
}
