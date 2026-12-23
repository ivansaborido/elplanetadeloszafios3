import * as THREE from 'three';import {initPeople,Person,cast,idxInit,info} from './people.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
window.go=async(ids,st,w,h,cols,zoom)=>{
 const bin=new Uint8Array(await (await fetch('assets/people.bin')).arrayBuffer());const tex={};const L=new THREE.TextureLoader();
 const names=await (await fetch('texlist.json')).json();await Promise.all(names.map(async n=>{const t=await L.loadAsync('assets/'+n+'.webp');if(!n.endsWith('_n'))t.colorSpace='srgb';t.anisotropy=4;tex[n]=t}));
 await initPeople(bin,tex);idxInit();
 const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(w,h);document.body.append(r.domElement);r.toneMapping=THREE.ACESFilmicToneMapping;r.shadowMap.enabled=true;
 const s=new THREE.Scene();s.background=new THREE.Color('#8fa7b8');const pm=new THREE.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment()).texture;s.environmentIntensity=.6;
 const d=new THREE.DirectionalLight('#fff0dd',3);d.position.set(3,6,5);s.add(d);
 if(ids=='all')ids=cast.map(c=>c.id);
 const t0=performance.now();
 ids.forEach((id,i)=>{const p=new Person(id);p.root.position.set((i%cols)*1.25-(cols-1)*.625,-Math.floor(i/cols)*2.5,0);p.root.rotation.y=st.ry||0;s.add(p.root);for(let k=0;k<25;k++)p.pose(.05,st)});
 console.log('build ms',performance.now()-t0);
 const rows=Math.ceil(ids.length/cols),cam=new THREE.PerspectiveCamera(20,w/h,.1,100);const H=zoom?.6:rows*2.5+.2;const cy=zoom?1.6:1.25-(rows-1)*1.25;cam.position.set(0,cy+.1,H/2/Math.tan(10*Math.PI/180)+.3);cam.lookAt(0,cy,0);if(zoom)s.children.forEach(o=>{});r.render(s,cam);return r.info.render.triangles}
