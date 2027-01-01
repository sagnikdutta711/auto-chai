// Daily streak reward, result screen with instant retry, friend challenge links, fireworks
import * as THREE from 'three';
const read=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
const write=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
export function makeBonus(scene,extra,beep){
  const cover=document.createElement('div');cover.style.cssText='position:fixed;inset:0;z-index:6;display:none;flex-direction:column;gap:12px;align-items:center;justify-content:center;text-align:center;padding:20px;background:rgba(15,10,35,.82)';
  document.body.appendChild(cover);
  function show(lines,buttons){
    cover.textContent='';cover.style.display='flex';
    lines.forEach((t,i)=>{const d=document.createElement('div');d.textContent=t;d.style.cssText=i?'font-size:18px':'font-size:30px;color:#ffd400';cover.appendChild(d);});
    for(const [text,fn,bg] of buttons){const b=document.createElement('button');b.textContent=text;b.style.cssText='min-width:220px;background:'+bg;b.onclick=()=>{cover.style.display='none';fn();};cover.appendChild(b);}
  }
  const bursts=Array.from({length:6},()=>{
    const geo=new THREE.BufferGeometry(),pos=new Float32Array(180),vel=new Float32Array(180);geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const p=new THREE.Points(geo,new THREE.PointsMaterial({size:.5,transparent:true,fog:false,depthWrite:false}));p.visible=false;p.frustumCulled=false;scene.add(p);return{p,pos,vel,life:0};
  });
  let next=0,wait=0,party=0;
  function fire(){
    const b=bursts[next++%6],x=Math.random()*36-18,y=9+Math.random()*9,z=-35-Math.random()*30;
    for(let i=0;i<180;i+=3){const a=Math.random()*6.28,u=Math.random()*2-1,s=Math.sqrt(1-u*u)*7;b.pos[i]=x;b.pos[i+1]=y;b.pos[i+2]=z;b.vel[i]=Math.cos(a)*s;b.vel[i+1]=u*7;b.vel[i+2]=Math.sin(a)*s;}
    b.p.material.color.setHSL(Math.random(),1,.65);b.life=1.6;b.p.visible=true;
  }
  const q=new URLSearchParams(location.search),rival={level:Number(q.get('level')),money:Number(q.get('beat')),by:(q.get('by')||'A friend').slice(0,12)};
  const challenged=q.has('beat')&&rival.money>0;
  return{
    update(dt,night){
      party-=dt;wait-=dt;if((party>0||night)&&wait<=0){fire();wait=party>0?.3:2.5;}
      for(const b of bursts){
        if(!b.p.visible)continue;b.life-=dt;
        for(let i=0;i<180;i+=3){b.vel[i+1]-=5*dt;for(let n=0;n<3;n++)b.pos[i+n]+=b.vel[i+n]*dt;}
        b.p.geometry.attributes.position.needsUpdate=true;b.p.material.opacity=Math.max(0,Math.min(1,b.life));if(b.life<=0)b.p.visible=false;
      }
    },
    welcome(play){
      const day=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),last=Number(read('autoChaiLogin'));
      const challenge=()=>{if(challenged)show(['⚔ Challenge!',`${rival.by} earned ₹${rival.money}. Can you beat it?`],[['Accept',()=>play(rival.level),'#2e7d32'],['Later',()=>{},'#2b2b55']]);};
      if(last===day)return challenge();
      const streak=last===day-1?Number(read('autoChaiStreak'))+1:1,gift=50*Math.min(7,streak);
      write('autoChaiLogin',day);write('autoChaiStreak',streak);extra.reward(gift);
      show(['🎁 Daily reward',`Day ${streak} streak: +${gift} coins`,'Come back tomorrow for more (up to 350).'],[['Collect',challenge,'#2e7d32']]);
    },
    result(title,won,money,level,retry,nextLevel){
      if(won){party=3;beep(700,.2);setTimeout(()=>beep(1050,.4),200);}
      const lines=[title,`You earned ₹${money}`];
      if(challenged&&level===rival.level)lines.push(money>rival.money?`🏆 You beat ${rival.by}!`:`₹${rival.money-money+1} more to beat ${rival.by}`);
      const buttons=[['🔁 Retry',retry,'#e8356d']];
      if(nextLevel)buttons.unshift(['▶ Next level',nextLevel,'#2e7d32']);
      buttons.push(['⚔ Challenge a friend',async()=>{
        const url=`${location.origin}${location.pathname}?level=${level}&beat=${money}&by=${encodeURIComponent(read('autoChaiName')||'A friend')}`,text=`I earned ₹${money} in Auto Chai 3D. Beat me! ${url}`;
        try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);alert('Challenge copied! Send it to a friend.');}}catch(e){}
        cover.style.display='flex';
      },'#1565c0'],['☰ Menu',()=>{},'#2b2b55']);
      show(lines,buttons);
    }
  };
}
