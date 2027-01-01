import * as THREE from 'three';
import {makeGraphics} from './graphics.js';
import {makeAuto} from './auto.js';
import {makeWorld} from './world.js';
import {makeTraffic} from './traffic.js';
import {makeDelivery} from './delivery.js';
import {LEVELS,record,unlocked,save} from './levels.js';
import {M} from './materials.js';
import {keys} from './input.js';
import './guide.js';
import {board} from './online.js';
import {makeExtras} from './extras.js';
import {makeCity} from './city.js';
import {makeFriends} from './friends.js';
import {makeMissions} from './missions.js';
import {driverEditor} from './driver.js';
import {makeLife} from './animate.js';
import {makeBonus} from './bonus.js';
import {makeRegions} from './regions.js';
import {makeEmpire} from './empire.js';
import {makeFx} from './fx.js';
import {makeControls} from './controls.js';
import {initAudio,sound,setMute,beep} from './audio.js';
const $=id=>document.getElementById(id);
const gfx=makeGraphics(),auto=makeAuto(gfx.scene),before=gfx.scene.children.length,world=makeWorld(gfx.scene),traffic=makeTraffic(gfx.scene),job=makeDelivery(gfx.scene);
const lamp=new THREE.SpotLight(0xfff0c0,0,45,.5,.6,1);lamp.position.set(0,1.2,-1.4);lamp.target.position.set(0,0,-15);auto.root.add(lamp,lamp.target);
const drops=new Float32Array(1500*3).map((v,i)=>i%3===0?Math.random()*30-15:i%3===1?Math.random()*14:5-Math.random()*40);
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(drops,3));
const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xbcd4ff,size:.07,transparent:true,opacity:.7}));gfx.scene.add(rain);
let quality=matchMedia('(pointer:coarse)').matches?'Medium':'High',muted=false,playing=false,id=0,L=LEVELS[0];
let speed=0,side=0,nitro=1,shake=0,left=0,msgT=0,last=performance.now();
try{quality=localStorage.getItem('autoChai3dQ')||quality;}catch(e){}
function applyQuality(){gfx.setQuality(quality);$('quality').textContent=quality;try{localStorage.setItem('autoChai3dQ',quality);}catch(e){}}
$('quality').onclick=e=>{quality={Low:'Medium',Medium:'High',High:'Low'}[quality];applyQuality();e.target.blur();};
$('mute').onclick=e=>{muted=!muted;setMute(muted);e.target.textContent=muted?'Sound off':'Sound on';e.target.blur();};
const say=t=>{$('msg').textContent=t;msgT=2.5;};
const extra=makeExtras(gfx.scene,auto,say,beep);
const worldObjects=gfx.scene.children.slice(before);
const cityStart=gfx.scene.children.length,city=makeCity(gfx.scene);
const ground=worldObjects.find(o=>o.material===M.dirt);
const regions=makeRegions(gfx.scene,[...worldObjects.filter(o=>o!==ground&&o.material!==M.road&&o.isGroup&&!world.holes.includes(o)),...gfx.scene.children.slice(cityStart)],ground);
const garage=document.createElement('div');garage.style.cssText='text-align:center;flex:none';
let stage=0,lives=0,paused=false;
const button=(text,fn,parent)=>{const b=document.createElement('button');b.textContent=text;b.onclick=()=>{b.blur();fn();};parent.appendChild(b);return b;};
const cover=document.createElement('div');cover.style.cssText='position:fixed;inset:0;z-index:4;display:none;flex-direction:column;gap:14px;align-items:center;justify-content:center;background:rgba(0,0,0,.6)';
document.body.appendChild(cover);
function pause(on){if(on&&!playing)return;paused=on;cover.style.display=on?'flex':'none';for(const k in keys)keys[k]=false;sound(0,false);}
button('▶ Resume',()=>pause(false),cover);
button('☰ Menu',()=>{pause(false);if(L.free){save(id,0,job.money,999);}menu('Auto Chai 3D',id);},cover);
button('⏸',()=>pause(true),$('top'));
addEventListener('keydown',e=>{if((e.code==='KeyP'||e.code==='Escape')&&e.target.tagName!=='INPUT')pause(!paused);});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true);});
let best=0,travelled=0;
const play=i=>{initAudio();setMute(muted);pause(false);setup(i);travelled=0;regions.set(id%5);playing=true;$('start').style.display='none';say(L.tip);};
const missions=makeMissions(extra,say);
const bonus=makeBonus(gfx.scene,extra,beep);
const empire=makeEmpire(extra,say,beep);
const fx=makeFx(gfx.scene,auto,gfx);
let view=0;
const controls=makeControls(()=>{view=(view+1)%4;say(['Chase camera','High camera','Side camera','Close camera'][view]);});
addEventListener('keydown',e=>{if(e.code==='KeyC'&&e.target.tagName!=='INPUT')view=(view+1)%4;});
const life=makeLife(gfx.scene),editDriver=driverEditor();
const who=document.createElement('button');who.textContent='🧑 My Driver';who.style.cssText='background:#7b4fa0;flex:none';who.onclick=()=>{who.blur();editDriver();};
$('levels').parentNode.insertBefore(who,$('levels'));
const friends=makeFriends(gfx.scene,()=>play(LEVELS.findIndex(l=>l.name.includes('Time Attack'))),say);
const share=document.createElement('div');share.style.flex='none';
button('📤 Share my score',async()=>{
  const text=`I earned ₹${best} delivering chai in Auto Chai 3D! Can you beat me? ${location.href}`;
  try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);alert('Copied! Paste it anywhere.');}}catch(e){}
},share);
function setup(i){
  id=i;L=LEVELS[i];speed=side=shake=0;nitro=1;left=L.time;auto.root.position.x=0;
  gfx.setTheme(L);traffic.reset(L);job.reset();extra.reset();stage=0;lives=L.lives||0;
  world.holes.forEach((h,n)=>{h.visible=n<L.holes;h.hit=false;});
  M.road.roughness=L.rain?.18:.82;M.road.metalness=L.rain?.45:0;
  rain.visible=!!L.rain;lamp.intensity=L.night?90:0;
}
function menu(title,next){
  playing=false;extra.save();empire.draw();missions.store();missions.draw();$('start').style.display='flex';$('title').textContent=title;
  best=Math.min(99999,LEVELS.reduce((sum,l,i)=>sum+(l.relax?0:record(i)?.score||0),0));
  garage.after(share);board(best);
  extra.menu(garage);$('levels').after(garage);
  const list=$('levels');list.textContent='';
  LEVELS.forEach((l,i)=>{
    const b=document.createElement('button'),r=record(i);
    b.textContent=unlocked(i)||l.free?`${i+1}. ${l.name} ${r?'★'.repeat(r.stars)+' ₹'+r.score+' · '+r.time+'s':''}`:`🔒 Level ${i+1}`;
    b.disabled=!unlocked(i)&&!l.free;if(i===next)b.className='next';
    b.onclick=()=>{b.blur();play(i);};
    list.appendChild(b);
  });
}
function finish(why){
  if(!playing)return;
  const level=id,won=!why||!!L.free,money=job.money;
  settle(why);
  const title=L.free?job.done+' deliveries!':why||'Level clear!';
  bonus.result(title,won&&money>0,money,level,()=>play(level),!why&&!L.free&&level<4?()=>play(level+1):null);
}
function settle(why){
  if(L.free){save(id,0,job.money,999);return menu(job.done+' deliveries · ₹'+job.money,id);}
  if(why)return menu(why,id);
  const avg=job.quality/job.done,stars=avg>=125?3:avg>=105?2:1;
  save(id,stars,job.money,Math.round(L.time-left));beep(900,.4);
  menu('Level clear! '+'★'.repeat(stars)+' ₹'+job.money,Math.min(id+1,LEVELS.length-1));
}
function hit(kind){
  if(extra.shield>0)return;
  if(L.relax){shake=.4;return;}
  if(kind!=='breaker'||speed>=9)extra.crash();
  if(kind==='breaker'&&speed<9){shake=.4;return;}
  shake=1;job.chai=Math.max(0,job.chai-(job.carrying?.25*extra.rides.stats().spill:0));speed*=kind==='car'?.3:.6;
  say(job.carrying?'Chai spilled!':'Ouch!');beep(90,.3);if(navigator.vibrate&&!muted)navigator.vibrate(120);
  if(L.lives&&kind!=='breaker'&&--lives<=0)finish('Out of lives!');
}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(paused){gfx.render();return requestAnimationFrame(frame);}
  if(extra.garage.isOpen()){
    const cam=gfx.camera,a=now/3500,d=cam.aspect<1?8.5:7;auto.root.position.x=0;auto.root.rotation.set(0,0,0);
    cam.position.set(Math.sin(a)*d,3,Math.cos(a)*d);cam.lookAt(0,-.6,0);cam.fov=55;cam.updateProjectionMatrix();
    extra.rides.update(dt,0,0,now/1000);gfx.focus(cam.position.length());gfx.render();return requestAnimationFrame(frame);
  }
  gfx.focus(0);
  const wheel=controls.update(dt,extra.rides.index(),playing);
  const R=extra.rides.stats(),p=auto.root.position,steer=playing?wheel:0,boost=playing&&keys.boost&&nitro>0;
  const target=!playing||keys.down?0:(boost?30:keys.up?20:11)*(L.pace||1)*extra.rides.stats().speed*(L.endless?1+Math.min(.8,job.done*.08):1);
  speed+=(target-speed)*Math.min(1,dt*(keys.down?(L.rain?1.1:2.5)*R.brake:1.1*R.accel));
  nitro=Math.max(0,Math.min(1,nitro+(boost?-.35:.08)*dt));
  side+=(steer*Math.min(speed,12)*.6*R.handle-side)*Math.min(1,dt*(L.rain?3:14));
  p.x=Math.max(-5.2,Math.min(5.2,p.x+side*dt));
  world.update(speed*dt);
  life.update(dt,speed,speed*dt,now/1000,p.x,!!rain.visible,playing&&!!keys.down,auto.root);
  bonus.update(dt,playing&&!!L.night);
  fx.update(dt,speed,speed*dt,!!rain.visible,playing&&!!L.night,id===0);
  regions.update(dt,speed*dt,now/1000);life.show(!playing||regions.current()!==4);
  if(playing){const n=(id+Math.floor(travelled/350))%5;if(n!==regions.current()){regions.set(n);empire.visit(n);}else if(travelled>30&&travelled<30+speed*dt)empire.visit(n);}
  if(playing){travelled+=speed*dt;missions.update();}
  friends.update(dt,{money:job.money,dist:travelled,x:p.x,racing:playing});
  city.update(dt,speed*dt,now/1000);extra.rides.update(dt,speed,steer,now/1000);
  if(playing){
    traffic.update(dt,speed,p,hit);
    for(const h of world.holes)if(h.visible&&!h.hit&&Math.abs(h.position.z)<1&&Math.abs(h.position.x-p.x)<1.2){h.hit=true;hit('hole');}
    if(job.update(dt,speed*dt,p,L,say)){beep(job.carrying?500:800,.2);if(!job.carrying)extra.delivered();}
    left-=dt;
    extra.update(dt,speed*dt,p,keys.horn,traffic,n=>job.money+=n,n=>left+=n);
    if(L.endless&&job.done>stage){
      stage=job.done;left+=20;const t=LEVELS[[0,2,4,3][stage%4]];
      gfx.setTheme(t);rain.visible=!!t.rain;lamp.intensity=t.night?90:0;
    }
    if(job.done>=L.need)finish();
    else if(left<=0)finish('Time up! Try again');
    else if(job.carrying&&job.chai<=0)finish('All chai spilled! Try again');
    $('info').textContent=`${job.hud()} | ${L.endless?job.done:job.done+'/'+L.need} | ₹${job.money} | ${L.lives?'❤'.repeat(Math.max(0,lives)):L.relax?'Relax':Math.ceil(left)+'s'}`+(extra.combo>1?` | 🔥${extra.combo} x${extra.mult()}`:'')+(extra.shield>0?' | 🛡':'')+(job.carrying?` | Chai ${Math.round(job.chai*100)}% Hot ${Math.round(job.heat*100)}%`:'');
  }
  if(rain.visible){for(let i=1;i<drops.length;i+=3){drops[i]-=dt*18;if(drops[i]<0)drops[i]+=14;}rainGeo.attributes.position.needsUpdate=true;}
  shake=Math.max(0,shake-dt*2.5);msgT-=dt;if(msgT<=0)$('msg').textContent='';
  auto.update(dt,speed,steer,boost,shake);
  const cam=gfx.camera,tall=cam.aspect<1;
  cam.position.set(p.x*.75,(tall?4.4:3.2)+(extra.rides.stats().tall||0)+Math.sin(now/18)*shake*.15,tall?8.6:6.4);
  cam.lookAt(p.x*.85,1.2,-6);
  cam.fov+=((tall?68:58)+(boost?10:0)-cam.fov)*Math.min(1,dt*5);cam.updateProjectionMatrix();
  if(view){
    const h=extra.rides.stats().tall||0,[x,y,z,ly,lz]=[[0,7+h,10,0,-8],[7,2.6+h*.5,1.5,1.2,-1],[2.6,2.3+h*.5,4.2,1.4,-2]][view-1];
    cam.position.set(Math.min(9.3,p.x+x),y,z);cam.lookAt(p.x,ly,lz);
  }
  sound(speed,playing&&keys.horn);
  $('speed').textContent=Math.round(speed*3.6)+' km/h';$('nitro').style.width=nitro*80+'px';
  gfx.render();requestAnimationFrame(frame);
}
applyQuality();setup(0);menu('Auto Chai 3D',0);bonus.welcome(play);requestAnimationFrame(frame);
