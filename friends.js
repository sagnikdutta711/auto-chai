// Race friends: same room code, live money, distance and ghost autos
import * as THREE from 'three';
const DB='https://auto-chai-default-rtdb.asia-southeast1.firebasedatabase.app/rooms/';
const read=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
export function makeFriends(scene,start,say){
  let id=read('autoChaiId')||Math.random().toString(36).slice(2,10),room='',token=null,beat=0,wait=0,busy=false;
  const seen={},ghosts={};
  const panel=document.createElement('div');
  panel.style.cssText='position:fixed;right:8px;top:70px;z-index:4;display:none;background:rgba(0,0,0,.6);border-radius:12px;padding:8px;font-size:13px;max-width:48vw';
  document.body.appendChild(panel);
  const list=document.createElement('div');panel.appendChild(list);
  const button=(text,fn,parent,color)=>{const b=document.createElement('button');b.textContent=text;b.style.cssText='margin:4px;flex:none;background:'+color;b.onclick=()=>{b.blur();fn();};parent.appendChild(b);return b;};
  const call=async(path,body)=>{const r=await fetch(DB+room+path+'.json',body?{method:'PUT',body:JSON.stringify(body)}:{});if(!r.ok)throw 0;return r.json();};
  const go=button('🏁 Start race',async()=>{try{await call('/_start',{n:'start',h:Math.floor(Math.random()*1e9)});}catch(e){say('Could not start. Check internet');}},panel,'#2e7d32');
  button('Leave room',()=>{room='';panel.style.display='none';for(const k in ghosts){scene.remove(ghosts[k]);delete ghosts[k];}},panel,'#8e2430');
  async function join(code){
    if(!read('autoChaiName'))return alert('Type your nickname first (on the main screen).');
    room=code;token=null;
    try{const d=await call('')||{};token=d._start?d._start.h:0;panel.style.display='block';list.textContent='Room '+room;}
    catch(e){room='';alert('Could not connect. Check internet and Firebase rules.');}
  }
  const home=document.createElement('div');home.style.cssText='flex:none;text-align:center';
  button('👫 Create friend room',()=>{const c=String(1000+Math.random()*9000|0);join(c);alert('Tell your friends this code: '+c);},home,'#1565c0');
  button('🔑 Join with code',()=>{const c=(prompt('Enter the 4 digit room code')||'').trim();if(/^\d{4}$/.test(c))join(c);},home,'#1565c0');
  const levels=document.getElementById('levels');levels.parentNode.insertBefore(home,levels);
  function ghost(k){
    const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:new THREE.Color().setHSL(Math.random(),.9,.6),transparent:true,opacity:.45,depthWrite:false});
    const a=new THREE.Mesh(new THREE.BoxGeometry(1.4,.7,2.2),m),b=new THREE.Mesh(new THREE.BoxGeometry(1.4,.15,2),m);a.position.y=.75;b.position.y=2;g.add(a,b);scene.add(g);return ghosts[k]=g;
  }
  return{async update(dt,me){
    if(!room||(wait-=dt)>0||busy)return;
    wait=.7;busy=true;
    try{
      await call('/'+id,{n:read('autoChaiName').slice(0,12),h:++beat,m:me.money,s:Math.round(me.dist),x:Math.round(me.x*10)/10,p:me.racing?1:0});
      const d=await call('')||{};
      if(room){
        if(d._start&&d._start.h!==token){token=d._start.h;let n=3;say('Race starts in 3...');const t=setInterval(()=>{if(--n)say(n+'...');else{clearInterval(t);start();}},1000);}
        const rows=[];
        for(const k in d){
          if(k==='_start')continue;
          const p=d[k];if(!seen[k]||seen[k].h!==p.h)seen[k]={h:p.h,at:Date.now(),fresh:!!seen[k]};
          if(k!==id&&(!seen[k].fresh||Date.now()-seen[k].at>8000)){if(ghosts[k])ghosts[k].visible=false;continue;}
          rows.push(p);
          if(k!==id){const g=ghosts[k]||ghost(k),z=me.dist-p.s;g.visible=me.racing&&!!p.p&&z<8&&z>-90;g.position.set(p.x,0,z);}
        }
        rows.sort((a,b)=>b.m-a.m);
        list.textContent='';
        for(const text of['Room '+room+' · '+rows.length+' online',...rows.map((p,i)=>(i+1)+'. '+p.n+' ₹'+p.m)]){const e=document.createElement('div');e.textContent=text;list.appendChild(e);}
        go.style.display=me.racing?'none':'inline-block';
      }
    }catch(e){list.textContent='Room '+room+': reconnecting...';}
    busy=false;
  }};
}
