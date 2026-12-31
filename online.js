// Online ranking: total of each player's best money on every level
const URL_='https://auto-chai-default-rtdb.asia-southeast1.firebasedatabase.app/scores';
const get=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
const put=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
let id=get('autoChaiId');
if(!id){id=Math.random().toString(36).slice(2,10);put('autoChaiId',id);}
let total=0,input,list;
const key=()=>'3d-'+id+'-'+(input.value.trim()).replace(/[.$#\[\]\/%?]/g,'_');
function build(){
  const start=document.getElementById('start');
  start.style.justifyContent='flex-start';start.style.padding='70px 10px 30px';
  input=document.createElement('input');input.maxLength=12;input.placeholder='Your nickname';
  input.value=get('autoChaiName')||'';
  input.style.cssText='font:700 18px system-ui;padding:10px;border-radius:12px;border:3px solid #ffd400;text-align:center;user-select:text;-webkit-user-select:text;flex:none';
  input.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')input.blur();});
  input.addEventListener('change',()=>{put('autoChaiName',input.value.trim());refresh();});
  list=document.createElement('div');
  list.style.cssText='width:min(92vw,420px);max-height:240px;overflow-y:auto;touch-action:pan-y;flex:none;text-align:left;background:rgba(0,0,0,.45);border-radius:14px;padding:10px';
  const levels=document.getElementById('levels');
  start.insertBefore(input,levels);levels.after(list);
}
function line(text,mine){
  const d=document.createElement('div');d.textContent=text;
  if(mine)d.style.color='#7cff6b';
  list.appendChild(d);
}
async function refresh(){
  const name=input.value.trim();
  try{
    if(name&&total>0)await fetch(URL_+'/'+encodeURIComponent(key())+'.json',{method:'PUT',body:JSON.stringify({n:name,s:total})});
    const res=await fetch(URL_+'.json');
    if(!res.ok)throw 0;
    const data=await res.json()||{};
    const rows=Object.keys(data).filter(k=>k.startsWith('3d-')).map(k=>({k,n:data[k].n,s:data[k].s})).sort((a,b)=>b.s-a.s);
    list.textContent='';
    line('🏆 Ranking ('+rows.length+' players)');
    if(!name)line('Type a nickname to join the ranking.');
    rows.forEach((r,i)=>line((i+1)+'. '+r.n+' — ₹'+r.s,name&&r.k===key()));
  }catch(e){list.textContent='';line('Ranking needs internet.');}
}
export function board(t){total=t;if(!input)build();refresh();}
