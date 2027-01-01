// Touch controls: steering wheel for cars and trucks, handlebar for autos and bikes, pedals
import {keys} from './input.js';
const BARS=[0,1,2,6];
const css=`#pad{display:none!important}
#drive{position:fixed;inset:0;z-index:2;pointer-events:none}
#drive>div,#drive button{pointer-events:auto;touch-action:none}
#steer{position:absolute;left:10px;bottom:calc(14px + env(safe-area-inset-bottom));width:150px;height:150px;opacity:.85}
#steer svg{width:100%;height:100%;pointer-events:none}
#pedals{position:absolute;right:10px;bottom:calc(14px + env(safe-area-inset-bottom));display:flex;gap:10px;align-items:flex-end}
#pedals button{border:3px solid #999;width:58px}
#extraKeys{position:absolute;right:10px;bottom:calc(170px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px}`;
const WHEEL='<svg viewBox="0 0 100 100" fill="none" stroke="#222" stroke-linecap="round"><circle cx="50" cy="50" r="43" stroke-width="10"/><circle cx="50" cy="50" r="43" stroke="#777" stroke-width="2"/><path d="M12 52H38M62 52H88M50 62V90" stroke-width="9"/><circle cx="50" cy="51" r="14" fill="#333" stroke="#ccc" stroke-width="2"/><path d="M50 3v10" stroke="#ffd400" stroke-width="5"/></svg>';
const BAR='<svg viewBox="0 0 100 100" fill="none" stroke-linecap="round"><path d="M10 40Q28 58 50 55Q72 58 90 40" stroke="#bbb" stroke-width="7"/><path d="M6 36l14 11M94 36l-14 11" stroke="#111" stroke-width="13"/><path d="M50 55v30" stroke="#888" stroke-width="10"/><circle cx="50" cy="50" r="12" fill="#ffd400" stroke="#222" stroke-width="3"/><path d="M23 37l-6-14M77 37l6-14" stroke="#999" stroke-width="3"/><circle cx="16" cy="20" r="6" fill="#444"/><circle cx="84" cy="20" r="6" fill="#444"/></svg>';
export function makeControls(onCamera){
  const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
  const root=document.createElement('div');root.id='drive';root.innerHTML='<div id="steer"></div><div id="extraKeys"></div><div id="pedals"></div>';document.body.appendChild(root);
  const [steer,extra,pedals]=root.children;
  function hold(parent,text,key,height){
    const b=document.createElement('button');b.textContent=text;b.style.height=height+'px';parent.appendChild(b);
    b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);keys[key]=true;});
    for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{keys[key]=false;});
    b.addEventListener('contextmenu',e=>e.preventDefault());return b;
  }
  const cam=document.createElement('button');cam.textContent='🎥';cam.onclick=()=>{cam.blur();onCamera();};extra.appendChild(cam);
  hold(extra,'📯','horn',52);hold(extra,'🔥','boost',52);
  hold(pedals,'Brake','down',80);hold(pedals,'Gas','up',120);
  let bar=null,id=null,value=0,start=0,last=0,angle=0;
  const pointerAngle=e=>{const r=steer.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI;};
  steer.addEventListener('pointerdown',e=>{id=e.pointerId;steer.setPointerCapture(id);start=e.clientX;last=pointerAngle(e);angle=value*120;});
  steer.addEventListener('pointermove',e=>{
    if(e.pointerId!==id)return;
    if(bar)value=Math.max(-1,Math.min(1,(e.clientX-start)/55));
    else{const a=pointerAngle(e);let d=a-last;if(d>180)d-=360;if(d<-180)d+=360;last=a;angle=Math.max(-120,Math.min(120,angle+d));value=angle/120;}
  });
  for(const n of['pointerup','pointercancel','lostpointercapture'])steer.addEventListener(n,()=>{id=null;});
  return{update(dt,vehicle,playing){
    const isBar=BARS.includes(vehicle);
    if(isBar!==bar){bar=isBar;steer.innerHTML=bar?BAR:WHEEL;}
    root.style.display=playing?'block':'none';
    if(id===null||!playing)value*=Math.max(0,1-dt*8);
    const key=(keys.right?1:0)-(keys.left?1:0),out=key||value;
    steer.style.transform=`rotate(${out*(bar?30:120)}deg)`;
    return Math.abs(out)<.04?0:out;
  }};
}
