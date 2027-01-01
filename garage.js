import * as THREE from 'three';
import {M} from './materials.js';
import {VEHICLES} from './vehicles.js';
import {EXTRAS,HORNS} from './shop.js';
import {NAMES,UPGRADES,PRICES,LOOKS,statsFor} from './vehicledata.js';
const WIDTH=[.77,.72,.26,.87,.87,.87,.2,.92,.92,.98],REAR=[1.2,1.15,.9,1.5,1.5,1.55,.8,1.65,1.65,2.6];
export function makeGarage(data,auto,rides,paints,top,base,shop,store,beep){
  data.up=data.up||{};data.looks=Object.assign({finish:0,rim:0,spoiler:0,decal:0},data.looks);data.bought=data.bought||[];
  const rim=new THREE.MeshStandardMaterial({metalness:1,roughness:.25});
  const spoiler=new THREE.Group(),decal=new THREE.Group();auto.root.add(spoiler,decal);
  const decalMat=new THREE.MeshStandardMaterial({roughness:.3});
  const cube=new THREE.BoxGeometry(1,1,1);
  const part=(g,m,sx,sy,sz,x,y,z)=>{const o=new THREE.Mesh(cube,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);g.add(o);};
  let shown=-1,isOpen=false,tab='Vehicles',state=null,pick=null,closed=()=>{};
  const current=()=>({vehicle:data.vehicle,paint:data.paint,custom:data.custom||'#ff8800',on:{...data.on},horn:data.horn,...data.looks});
  function apply(s){
    if(s.vehicle!==shown){shown=s.vehicle;rides.select(s.vehicle);}
    auto.root.traverse(g=>{if(g.isGroup&&Math.abs(g.position.y-.37)<.015)g.children.forEach(o=>{if(o.material===M.metal)o.material=rim;});});
    if(s.paint<0){top.color.set(s.custom);base.color.set(s.custom);}else{top.color.set(paints[s.paint][2]);base.color.set(paints[s.paint][3]);}
    for(const m of[top,base]){m.roughness=[.25,.85,.3][s.finish];m.metalness=[.1,0,.85][s.finish];m.clearcoat=[1,0,.6][s.finish];m.clearcoatRoughness=.1;}
    rim.color.set(LOOKS.rim[1][s.rim][2]);shop.apply(s.on,s.vehicle);
    const w=WIDTH[s.vehicle],z=REAR[s.vehicle];spoiler.clear();decal.clear();
    if(s.spoiler){const y=s.spoiler===2?1.55:1.2;part(spoiler,base,w*2,.07,.35,0,y,z+.15);for(const x of[-w*.6,w*.6])part(spoiler,M.black,.06,.35,.08,x,y-.18,z+.1);}
    if(s.decal){decalMat.color.set([0,0xffffff,0xff4500,0xffd700][s.decal]);for(const x of[-w,w])part(decal,decalMat,.03,s.decal===2?.2:.09,1.6,x,.82,.15);}
  }
  const panel=document.createElement('div');panel.style.cssText='position:fixed;left:0;right:0;bottom:0;height:56vh;z-index:5;display:none;overflow-y:auto;touch-action:pan-y;background:rgba(20,20,50,.94);border-radius:20px 20px 0 0;padding:10px;text-align:center';
  document.body.appendChild(panel);
  const el=(tag,text,parent,css='')=>{const e=document.createElement(tag);e.textContent=text;e.style.cssText=css;parent.appendChild(e);return e;};
  const btn=(text,fn,parent,bg='#2b2b55')=>{const b=el('button',text,parent,'margin:3px;padding:10px;background:'+bg);b.onclick=fn;return b;};
  const has=(list,i)=>list.includes(i);
  function choose(patch,owned,cost,name,buy){
    state={...current(),...patch};
    pick=owned?null:{name,cost,buy};
    if(owned){buy();store();state=current();}
    draw();
  }
  function draw(){
    apply(state);panel.textContent='';
    const head=el('div','',panel);
    btn('✖',()=>{isOpen=false;panel.style.display='none';apply(current());closed();},head,'#8e2430');
    el('b',` 🪙 ${data.wallet} `,head);
    for(const t of['Vehicles','Looks','Performance'])btn(t,()=>{tab=t;pick=null;state=current();draw();},head,tab===t?'#e8356d':'#2b2b55');
    if(pick){
      const b=btn(`Buy ${pick.name} · 🪙${pick.cost}`,()=>{if(data.wallet<pick.cost)return;data.wallet-=pick.cost;pick.buy();store();beep(900,.3);pick=null;state=current();draw();},panel,'#2e7d32');
      b.disabled=data.wallet<pick.cost;el('div','Previewing. Not bought yet.',panel,'font-size:12px;color:#ffd400');
    }
    const v=state.vehicle,now=statsFor(data.vehicle,data.up[data.vehicle]),next=statsFor(v,data.up[v]);
    NAMES.forEach((n,i)=>{
      const row=el('div','',panel,'display:flex;align-items:center;gap:8px;max-width:420px;margin:2px auto;font-size:12px');
      el('span',n,row,'width:80px;text-align:left');
      const bar=el('span','',row,'flex:1;height:8px;background:#444;border-radius:4px');
      el('i','',bar,`display:block;height:8px;border-radius:4px;width:${Math.min(100,next[i])}%;background:${next[i]>now[i]?'#7cff6b':next[i]<now[i]?'#ff7043':'#4dd0e1'}`);
      el('span',String(next[i]),row,'width:24px');
    });
    const title=t=>{el('h3',t,panel);return el('div','',panel);};
    const item=(box,name,cost,owned,used,patch,buy)=>btn((used?'✔ ':'')+name+(owned?'':' 🪙'+cost),()=>choose(patch,owned,cost,name,buy),box,used?'#e8356d':'#2b2b55');
    if(tab==='Vehicles'){
      const box=title(VEHICLES[v].name);
      VEHICLES.forEach((x,i)=>item(box,x.name,x.cost,has(data.rides,i),data.vehicle===i,{vehicle:i},()=>{if(!has(data.rides,i))data.rides.push(i);data.vehicle=i;}));
    }else if(tab==='Looks'){
      let box=title('Paint');
      paints.forEach(([n,c],i)=>item(box,n,c,has(data.owned,i),data.paint===i,{paint:i},()=>{if(!has(data.owned,i))data.owned.push(i);data.paint=i;}));
      const colour=el('input','',box,'width:60px;height:40px;vertical-align:middle');colour.type='color';colour.value=state.custom;
      colour.onchange=()=>{const hex=colour.value;choose({paint:-1,custom:hex},has(data.bought,'custom'),100,'custom colour',()=>{if(!has(data.bought,'custom'))data.bought.push('custom');data.paint=-1;data.custom=hex;});};
      for(const [key,[label,list]] of Object.entries(LOOKS)){
        box=title(label);
        list.forEach(([n,c],i)=>{const id=key+i;item(box,n,c,!c||has(data.bought,id),data.looks[key]===i,{[key]:i},()=>{if(c&&!has(data.bought,id))data.bought.push(id);data.looks[key]=i;});});
      }
      box=title('Accessories (tap again to remove)');
      EXTRAS.forEach(([k,n,c])=>item(box,n,c,has(data.acc,k),data.on[k],{on:{...data.on,[k]:!data.on[k]}},()=>{if(!has(data.acc,k))data.acc.push(k);data.on[k]=!data.on[k];}));
      box=title('Horn');
      HORNS.forEach(([n,c,notes],i)=>item(box,n,c,has(data.horns,i),data.horn===i,{horn:i},()=>{if(!has(data.horns,i))data.horns.push(i);data.horn=i;shop.play();}));
    }else{
      const up=data.up[data.vehicle]=data.up[data.vehicle]||{};
      el('div','Upgrades for '+VEHICLES[data.vehicle].name,panel,'margin:8px');
      UPGRADES.forEach(([key,name])=>{
        const level=up[key]||0,row=el('div','',panel);
        const b=btn(`${name} ${'●'.repeat(level)}${'○'.repeat(5-level)} ${level<5?'🪙'+PRICES[level]:'MAX'}`,()=>{if(data.wallet<PRICES[level])return;data.wallet-=PRICES[level];up[key]=level+1;store();beep(700+level*150,.25);draw();},row);
        b.disabled=level>=5||data.wallet<PRICES[level];
      });
    }
  }
  rides.stats=()=>{
    const v=data.vehicle,up=data.up[v]||{},s=statsFor(v,up),x=VEHICLES[v];
    return{speed:s[0]/50,accel:s[1]/50,handle:s[2]/55,brake:s[3]/50,spill:x.spill*(1-.06*(up.suspension||0)),tall:x.tall};
  };
  apply(current());
  return{isOpen:()=>isOpen,open(done){closed=done;isOpen=true;state=current();pick=null;panel.style.display='block';draw();}};
}
