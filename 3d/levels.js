export const LEVELS=[
 {name:'Morning Market Run',tip:'Yellow ring = pick up chai, green ring = deliver.',need:2,time:120,cars:3,holes:2,people:0,breakers:0,top:0x7fa6d8,low:0xf6d3a8,sun:2.2,fog:110},
 {name:'College & Station Rush',tip:'Watch for people crossing and speed breakers.',need:3,time:115,cars:7,holes:3,people:4,breakers:2,top:0x2f6fd0,low:0xbfe0ff,sun:2.8,fog:170},
 {name:'Monsoon Pothole Sprint',tip:'Wet road: brake and steer early.',need:3,time:105,cars:4,holes:7,people:1,breakers:1,rain:true,top:0x39434f,low:0x7d8a96,sun:.9,fog:100},
 {name:'Flyover & Highway Express',tip:'Trucks change lanes. Go fast!',need:4,time:95,cars:8,holes:1,people:0,breakers:0,trucks:true,pace:1.3,top:0x1f3f8f,low:0xf59a5a,sun:2.6,fog:180},
 {name:'Late-Night Chai Master',tip:'VIP bulk orders pay triple.',need:5,time:140,cars:5,holes:4,people:2,breakers:1,night:true,vip:true,top:0x02030a,low:0x1b2147,sun:.25,fog:120}
];
let data={};
try{data=JSON.parse(localStorage.getItem('autoChai3dSave'))||{};}catch(e){}
export const record=i=>data[i];
export const unlocked=i=>i===0||!!data[i-1];
export function save(i,stars,score,time){
  const o=data[i]||{stars:0,score:0,time:999};
  data[i]={stars:Math.max(o.stars,stars),score:Math.max(o.score,score),time:Math.min(o.time,time)};
  try{localStorage.setItem('autoChai3dSave',JSON.stringify(data));}catch(e){}
}
