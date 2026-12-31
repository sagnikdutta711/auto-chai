// Three missions per day, picked from a pool
const POOL=[
 ['deliveries',3,80,'Deliver 3 chais'],['deliveries',6,180,'Deliver 6 chais'],
 ['coins',30,60,'Collect 30 coins'],['coins',80,150,'Collect 80 coins'],
 ['metres',1500,70,'Drive 1.5 km'],['metres',4000,160,'Drive 4 km'],
 ['horns',10,40,'Honk 10 times'],['gifts',2,90,'Grab 2 gems']
];
export function makeMissions(extra,say){
  const day=new Date().toDateString(),seed=Math.floor(Date.now()/864e5);
  const today=[0,1,2].map(i=>POOL[(seed+i*3)%POOL.length]);
  let save={day,progress:[0,0,0]},last=null;
  try{const s=JSON.parse(localStorage.getItem('autoChaiMissions'));if(s&&s.day===day)save=s;}catch(e){}
  const box=document.createElement('div');box.style.cssText='flex:none;background:rgba(0,0,0,.45);border-radius:12px;padding:10px;font-size:14px';
  const levels=document.getElementById('levels');levels.parentNode.insertBefore(box,levels);
  const draw=()=>{box.textContent='';['🎯 Today\'s missions',...today.map(([k,goal,reward,name],i)=>`${save.progress[i]>=goal?'✅':'⬜'} ${name} (${Math.floor(save.progress[i])}/${goal}) 🪙${reward}`)].forEach(t=>{const e=document.createElement('div');e.textContent=t;box.appendChild(e);});};
  draw();
  return{draw,update(){
    const now={...extra.stats()};
    if(last)today.forEach(([k,goal,reward,name],i)=>{
      if(save.progress[i]>=goal)return;
      save.progress[i]=Math.min(goal,save.progress[i]+now[k]-last[k]);
      if(save.progress[i]>=goal){extra.reward(reward);say('Mission done! +'+reward+' coins');}
    });
    last=now;
  },store(){try{localStorage.setItem('autoChaiMissions',JSON.stringify(save));}catch(e){}}};
}
