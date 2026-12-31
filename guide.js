// How to Play screen 
const rows=[
['◀ ▶  /  A D','Steer left and right'],
['Gas · Brake · Nitro  /  W S Space','Speed up, slow down, boost'],
['Horn / H','Clears vehicles and people ahead'],
['🟡 Yellow ring','Drive into it to pick up chai'],
['🟢 Green ring','Deliver the chai and earn money'],
['Chai % · Hot %','Fewer crashes and faster delivery pay more'],
['🟠 Orange circle','Pothole. Go around it!'],
['Yellow-black bar','Speed breaker. Brake below 32 km/h'],
['🪙 Coins','Collect in a row for combo money. Buy vehicles and paint'],
['💎 Spinning gem','Green: shield. Pink: magnet. Blue: +10 seconds'],
['⏸ / P','Pause']
];
const make=(tag,text,css,parent)=>{const e=document.createElement(tag);e.textContent=text;e.style.cssText=css;parent.appendChild(e);return e;};
const cover=make('div','','position:fixed;inset:0;z-index:5;display:none;overflow-y:auto;touch-action:pan-y;background:#141432;padding:24px 16px',document.body);
make('h2','How to Play','color:#ffd400;text-align:center;margin-bottom:12px',cover);
for(const [key,en] of rows){
  const card=make('div','','max-width:460px;margin:0 auto 10px;padding:10px;border-radius:12px;background:#2b2b55',cover);
  make('div',key,'color:#7cff6b',card);make('div',en,'font-weight:400',card);
}
const close=make('button','Got it!','display:block;margin:12px auto;background:#e8356d',cover);
close.onclick=()=>{cover.style.display='none';try{localStorage.setItem('autoChaiGuide','1');}catch(e){}};
const open=()=>{cover.style.display='block';cover.scrollTop=0;};
const help=document.createElement('button');help.textContent='❓ How to Play';help.style.cssText='background:#e8356d;flex:none';
help.onclick=()=>{help.blur();open();};
const levels=document.getElementById('levels');levels.parentNode.insertBefore(help,levels);
try{if(!localStorage.getItem('autoChaiGuide'))open();}catch(e){open();}
