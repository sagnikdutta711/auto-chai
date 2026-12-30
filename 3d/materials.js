import * as THREE from 'three';
const std=(color,roughness,metalness=0,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
function canvasTex(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
function noise(g,w,h,n,base){
  g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let i=0;i<n;i++){g.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},.12)`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}
}
export const roadTex=canvasTex(512,512,(g,w,h)=>{
  noise(g,w,h,14000,'#3b3b40');
  g.fillStyle='#e8e4d8';g.fillRect(14,0,8,h);g.fillRect(w-22,0,8,h);
  g.fillStyle='#f2c230';g.fillRect(w/2-4,0,8,h*.55);
});
roadTex.repeat.set(1,30);
export const dirtTex=canvasTex(256,256,(g,w,h)=>noise(g,w,h,5000,'#a9835a'));
dirtTex.repeat.set(20,80);
export const M={
  road:std(0xffffff,.82,0,{map:roadTex}),
  dirt:std(0xffffff,1,0,{map:dirtTex}),
  yellow:new THREE.MeshPhysicalMaterial({color:0xffc400,roughness:.38,clearcoat:.8,clearcoatRoughness:.25}),
  green:new THREE.MeshPhysicalMaterial({color:0x137a46,roughness:.4,clearcoat:.7}),
  black:std(0x141414,.85), metal:std(0xb8b8bc,.35,1),
  glass:std(0x9fd4ee,.05,.6,{transparent:true,opacity:.35}),
  head:std(0xfff6d0,.3,0,{emissive:0xffe9a0,emissiveIntensity:3}),
  tail:std(0xff2222,.4,0,{emissive:0xff1111,emissiveIntensity:1.5}),
  bulb:std(0xffc070,.4,0,{emissive:0xffa040,emissiveIntensity:2.5}),
  hole:std(0x17100b,1), skin:std(0x8d5524,.8), shirt:std(0x35507a,.9),
  walls:[0xe0795a,0x5aa7a0,0xe6c36a,0xb784a7,0xd9d0c1].map(c=>std(c,.9)),
  cloth:std(0xc8202f,.9)
};
