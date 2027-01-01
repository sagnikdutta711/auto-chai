import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
// HDR sky made in code: float values, with a sun far brighter than white
function hdri(renderer,top,low,sunColor,height){
  const w=256,h=128,d=new Float32Array(w*h*4),a=new THREE.Color(top),b=new THREE.Color(low),s=new THREE.Color(sunColor);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const up=y/h*2-1,k=Math.max(0,up),glow=Math.exp(-((x/w-.7)**2*900+(up-height)**2*400))*30,i=(y*w+x)*4,g=up<0?.35:1;
    d[i]=(b.r+(a.r-b.r)*k)*g+s.r*glow;d[i+1]=(b.g+(a.g-b.g)*k)*g+s.g*glow;d[i+2]=(b.b+(a.b-b.b)*k)*g+s.b*glow;d[i+3]=1;
  }
  const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat,THREE.FloatType);t.mapping=THREE.EquirectangularReflectionMapping;t.needsUpdate=true;
  return new THREE.PMREMGenerator(renderer).fromEquirectangular(t).texture;
}
export function makeGraphics(){
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);
  const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xf3b58a,40,170);
  const day=hdri(renderer,0x3f7fd0,0xcfe3ff,0xfff2d0,.6),sunset=hdri(renderer,0x2b2f6b,0xff8a3d,0xff9040,.08);
  const sky=new THREE.Mesh(new THREE.SphereGeometry(400,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()}},
    vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 a,b;varying vec3 p;void main(){float h=clamp(normalize(p).y*2.5,0.,1.);gl_FragColor=vec4(mix(b,a,h),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
  const hemi=new THREE.HemisphereLight(0xbfd4ff,0x7a5a3a,.6),sun=new THREE.DirectionalLight(0xffd2a0,2.6);scene.add(sky,hemi,sun);
  sun.position.set(-14,18,8);sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-22,right:22,top:30,bottom:-22});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
  const camera=new THREE.PerspectiveCamera(60,1,.1,600);
  const composer=new EffectComposer(renderer);
  const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.4,.4,.9);
  const bokeh=new BokehPass(scene,camera,{focus:7,aperture:.004,maxblur:.01});bokeh.enabled=false;
  const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},tint:{value:new THREE.Vector3(1,1,1)},sat:{value:1.1}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D tDiffuse;uniform vec3 tint;uniform float sat;varying vec2 v;void main(){vec3 c=texture2D(tDiffuse,v).rgb;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat)*tint;c=(c-.5)*1.06+.5;c*=1.-.35*pow(distance(v,vec2(.5)),2.);gl_FragColor=vec4(c,1.);}'});
  composer.addPass(new RenderPass(scene,camera));
  let ao=null;
  import('three/addons/postprocessing/GTAOPass.js').then(({GTAOPass})=>{ao=new GTAOPass(scene,camera,innerWidth,innerHeight);composer.insertPass(ao,1);resize();}).catch(()=>{});
  for(const p of[bloom,bokeh,new OutputPass(),grade])composer.addPass(p);
  let level='Medium',theme=null,time='Auto';
  function resize(){
    const w=innerWidth,h=innerHeight,pr=Math.min(devicePixelRatio,{Low:1,Medium:1.25,High:1.75}[level]);
    renderer.setPixelRatio(pr);renderer.setSize(w,h);composer.setPixelRatio(pr);composer.setSize(w,h);
    if(ao)ao.enabled=level==='High';bloom.enabled=level!=='Low';
    camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  addEventListener('resize',resize);
  function light(){
    const t=theme,cold=t.night||t.rain,evening=!cold&&(time==='Sunset'||(time==='Auto'&&(t.low>>16)>225&&(t.low&255)<160));
    sky.material.uniforms.a.value.set(evening?0x2b2f6b:t.top);sky.material.uniforms.b.value.set(evening?0xff9a55:t.low);
    scene.fog.color.set(evening?0xffa66b:t.low);scene.fog.far=t.fog;sun.color.set(evening?0xff9b55:cold?0x9db8ff:0xfff0d8);sun.intensity=t.sun;
    sun.position.set(-14,evening?8:18,8);hemi.intensity=t.night?.2:.6;renderer.toneMappingExposure=t.night?.8:1;
    scene.environment=evening?sunset:day;
    scene.traverse(o=>{if(o.material&&o.material.isMeshStandardMaterial)o.material.envMapIntensity=t.night?.15:t.rain?.6:.8;});
    grade.uniforms.tint.value.set(...(cold?[.86,.96,1.18]:evening?[1.14,1,.86]:[1.07,1.01,.94]));
  }
  const pick=document.createElement('button');pick.textContent='Sky: Auto';document.getElementById('top').appendChild(pick);
  pick.onclick=()=>{pick.blur();time={Auto:'Day',Day:'Sunset',Sunset:'Auto'}[time];pick.textContent='Sky: '+time;if(theme)light();};
  return{scene,camera,
    setTheme(t){theme=t;light();},
    setQuality(q){level=q;sun.castShadow=q!=='Low';resize();},
    quality:()=>level,
    focus(d){bokeh.enabled=d>0&&level!=='Low';if(d>0)bokeh.uniforms.focus.value=d;},
    render(){level==='Low'?renderer.render(scene,camera):composer.render();}};
}
