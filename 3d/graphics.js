import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
export function makeGraphics(){
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);
  const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xf3b58a,40,170);
  scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
  const sky=new THREE.Mesh(new THREE.SphereGeometry(400,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()}},
    vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 a,b;varying vec3 p;void main(){float h=clamp(normalize(p).y*2.5,0.,1.);gl_FragColor=vec4(mix(b,a,h),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
  const hemi=new THREE.HemisphereLight(0xbfd4ff,0x7a5a3a,.8);scene.add(sky,hemi);
  const sun=new THREE.DirectionalLight(0xffd2a0,2.6);sun.position.set(-14,18,8);
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-22,right:22,top:30,bottom:-22});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
  scene.add(sun);
  const camera=new THREE.PerspectiveCamera(60,1,.1,600);
  const composer=new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene,camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(256,256),.35,.4,.92));
  composer.addPass(new OutputPass());
  let level='Medium';
  function resize(){
    const w=innerWidth,h=innerHeight,pr=Math.min(devicePixelRatio,{Low:1,Medium:1.5,High:2}[level]);
    renderer.setPixelRatio(pr);renderer.setSize(w,h);composer.setPixelRatio(pr);composer.setSize(w,h);
    camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  addEventListener('resize',resize);
  return{scene,camera,
    setTheme(t){
      sky.material.uniforms.a.value.set(t.top);sky.material.uniforms.b.value.set(t.low);
      scene.fog.color.set(t.low);scene.fog.far=t.fog;sun.intensity=t.sun;
      hemi.intensity=t.night?.15:.8;renderer.toneMappingExposure=t.night?.75:1;
      scene.traverse(o=>{if(o.material&&o.material.isMeshStandardMaterial)o.material.envMapIntensity=t.night?.2:1;});
    },
    setQuality(q){level=q;sun.castShadow=q!=='Low';resize();},
    render(){level==='High'?composer.render():renderer.render(scene,camera);}};
}
