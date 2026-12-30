export const keys={};
const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'boost',KeyH:'horn'};
addEventListener('keydown',e=>{if(map[e.code]){keys[map[e.code]]=true;e.preventDefault();}});
addEventListener('keyup',e=>{if(map[e.code])keys[map[e.code]]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
for(const b of document.querySelectorAll('[data-k]')){
  const set=v=>()=>{keys[b.dataset.k]=v;};
  b.addEventListener('pointerdown',set(true));
  for(const ev of['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,set(false));
  b.addEventListener('contextmenu',e=>e.preventDefault());
}
