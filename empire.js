// Your chai business (earns while you are away) and the travel passport
import {REGIONS} from './regions.js';
const STALLS=[['Footpath Tapri',200,10],['Station Stall',500,30],['Village Dhaba',1200,80],['Hill Cafe',2500,180],['River Resort Cafe',5000,400]];
export function makeEmpire(extra,say,beep){
  let d={owned:0,last:Date.now(),stamps:[]};
  try{Object.assign(d,JSON.parse(localStorage.getItem('autoChaiEmpire'))||{});}catch(e){}
  const save=()=>{try{localStorage.setItem('autoChaiEmpire',JSON.stringify(d));}catch(e){}};
  const rate=()=>STALLS.slice(0,d.owned).reduce((s,x)=>s+x[2],0);
  const waiting=()=>Math.floor(Math.min(8,(Date.now()-d.last)/36e5)*rate());
  const box=document.createElement('div');box.style.cssText='flex:none;background:rgba(0,0,0,.45);border-radius:12px;padding:10px;font-size:14px;width:min(92vw,420px)';
  const levels=document.getElementById('levels');levels.parentNode.insertBefore(box,levels);
  const line=t=>{const e=document.createElement('div');e.textContent=t;box.appendChild(e);};
  const button=(t,off,fn)=>{const b=document.createElement('button');b.textContent=t;b.disabled=off;b.style.cssText='margin:4px;background:#2e7d32';b.onclick=fn;box.appendChild(b);};
  function draw(){
    box.textContent='';line(`🏪 My Chai Business: ${d.owned}/5 stalls · ${rate()} coins/hour`);
    const got=waiting();if(d.owned)button(`Collect 🪙${got}`,got<1,()=>{extra.reward(waiting());d.last=Date.now();save();beep(900,.3);draw();});
    const next=STALLS[d.owned];
    if(next)button(`Open ${next[0]} 🪙${next[1]}`,extra.wallet()<next[1],()=>{extra.reward(waiting()-next[1]);d.last=Date.now();d.owned++;save();beep(1100,.4);draw();});
    line(`🛂 Passport: ${REGIONS.map((r,i)=>(d.stamps.includes(i)?'✅':'⬜')+r).join('  ')}`);
  }
  draw();
  return{draw,visit(i){
    say('📍 '+REGIONS[i]);
    if(d.stamps.includes(i))return;
    d.stamps.push(i);const gift=d.stamps.length===REGIONS.length?600:100;extra.reward(gift);save();say(`New stamp: ${REGIONS[i]}! +${gift} coins`);beep(1000,.4);
  }};
}
