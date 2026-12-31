let ac,master,engine,hornGain;
export function initAudio(){
  if(ac){ac.resume();return;}
  ac=new (window.AudioContext||window.webkitAudioContext)();
  master=ac.createGain();master.connect(ac.destination);
  const low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=380;
  const g=ac.createGain();g.gain.value=.12;low.connect(g);g.connect(master);
  engine=ac.createOscillator();engine.type='sawtooth';engine.connect(low);engine.start();
  hornGain=ac.createGain();hornGain.gain.value=0;hornGain.connect(master);
  for(const f of[420,510]){const o=ac.createOscillator();o.type='square';o.frequency.value=f;o.connect(hornGain);o.start();}
}
export function sound(speed,horn){
  if(!ac)return;
  engine.frequency.setTargetAtTime(38+speed*3.2,ac.currentTime,.08);
  hornGain.gain.setTargetAtTime(horn?.07:0,ac.currentTime,.01);
}
export function setMute(m){if(master)master.gain.value=m?0:1;}
export function beep(f,d){
  if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
  o.frequency.value=f;g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+d);
}
