// Física de verdad con Jolt: coches que vuelcan, trastos que salen volando y cuerpos que ruedan.
// La conducción normal sigue siendo la de siempre (game.js); Jolt entra cuando hay un golpe fuerte o una explosión.
import * as THREE from 'three';import initJolt from 'jolt-physics/wasm';import {unzlibSync} from 'fflate';
import * as W from './world.js';import {GE,sideP} from './guada.js';
const V3=THREE.Vector3,Q4=THREE.Quaternion;
let J,jolt,bi,v1,v2,r1,q1,acc=0,G=null,ok=false,grp=null;
const EST=0,MOV=1,CHA=2; // capas: fijo, móvil, chatarra
const rr=(a,b)=>a+(b-a)*Math.random();
const CEL=32,RAD=2;const celdas=new Map(),fijos=new Map();let cola=[],cX=null,cZ=null;
const eu=new THREE.Euler(0,0,0,'YXZ'),qa=new Q4(),va=new V3(),up=new V3(),M4=new THREE.Matrix4(),ONE=new V3(1,1,1);
export const activa=()=>ok;
export const stats=()=>({ok,cuerpos:ok?jolt.GetPhysicsSystem().GetNumBodies():0,celdas:celdas.size,trastos:vivos.length,coches:coches.size,chatarra:chat.length});

function cuerpo(shape,x,y,z,q,tipo,capa,o={}){r1.Set(x,y,z);q1.Set(q.x,q.y,q.z,q.w);const c=new J.BodyCreationSettings(shape,r1,q1,tipo,capa);
  if(tipo!=J.EMotionType_Static){c.mAllowDynamicOrKinematic=true;c.mOverrideMassProperties=J.EOverrideMassProperties_CalculateInertia;c.mMassPropertiesOverride.mMass=o.m||20;c.mLinearDamping=o.ld??.05;c.mAngularDamping=o.ad??.25}
  c.mFriction=o.f??.6;c.mRestitution=o.r??.15;const b=bi.CreateBody(c);J.destroy(c);bi.AddBody(b.GetID(),tipo==J.EMotionType_Static||o.duerme?J.EActivation_DontActivate:J.EActivation_Activate);return b}
const borra=b=>{const id=b.GetID();bi.RemoveBody(id);bi.DestroyBody(id)};
const vel=(b,x,y,z,ax,ay,az)=>{const id=b.GetID();v1.Set(x,y,z);v2.Set(ax,ay,az);bi.SetLinearAndAngularVelocity(id,v1,v2);bi.ActivateBody(id)};
const lee=(b,p,q)=>{const a=b.GetPosition();p.set(a.GetX(),a.GetY(),a.GetZ());if(q){const c=b.GetRotation();q.set(c.GetX(),c.GetY(),c.GetZ(),c.GetW())}return p};
const forma={};
const caja=(hx,hy,hz)=>{const k=[hx,hy,hz].map(n=>n.toFixed(2)).join('_');if(forma[k])return forma[k];v1.Set(Math.max(.03,hx),Math.max(.03,hy),Math.max(.03,hz));const s=new J.BoxShape(v1,.02);s.AddRef();return forma[k]=s};
const cilin=(h,r)=>{const k='c'+h+'_'+r;if(forma[k])return forma[k];const s=new J.CylinderShape(h,r,.02);s.AddRef();return forma[k]=s};
const capsula=(h,r)=>{const k='p'+h+'_'+r;if(forma[k])return forma[k];const s=new J.CapsuleShape(h,r);s.AddRef();return forma[k]=s};
// centro de gravedad bajo: los coches tienden a caer de pie, como los de verdad
const chasis=(hw,h,hl)=>{const k='v'+[hw,h,hl].map(n=>n.toFixed(2)).join('_');if(forma[k])return forma[k];const b=caja(hw,h,hl);v1.Set(0,-h*.45,0);const s=new J.OffsetCenterOfMassShape(b,v1);s.AddRef();return forma[k]=s};

export async function iniciar(g){G=g;try{
  const z=Uint8Array.from(atob(window.ASSETS.jolt),c=>c.charCodeAt(0));const url=URL.createObjectURL(new Blob([unzlibSync(z)],{type:'application/wasm'}));J=await initJolt({locateFile:()=>url});URL.revokeObjectURL(url);delete window.ASSETS.jolt;
  const st=new J.JoltSettings();st.mMaxBodies=2500;st.mMaxBodyPairs=6000;st.mMaxContactConstraints=4000;
  const f=new J.ObjectLayerPairFilterTable(3);f.EnableCollision(EST,MOV);f.EnableCollision(EST,CHA);f.EnableCollision(MOV,MOV);f.EnableCollision(MOV,CHA);
  const bp=new J.BroadPhaseLayerInterfaceTable(3,2);const b0=new J.BroadPhaseLayer(0),b1=new J.BroadPhaseLayer(1);bp.MapObjectToBroadPhaseLayer(EST,b0);bp.MapObjectToBroadPhaseLayer(MOV,b1);bp.MapObjectToBroadPhaseLayer(CHA,b1);
  st.mObjectLayerPairFilter=f;st.mBroadPhaseLayerInterface=bp;st.mObjectVsBroadPhaseLayerFilter=new J.ObjectVsBroadPhaseLayerFilterTable(bp,2,f,3);
  jolt=new J.JoltInterface(st);J.destroy(st);bi=jolt.GetPhysicsSystem().GetBodyInterface();v1=new J.Vec3(0,0,0);v2=new J.Vec3(0,0,0);r1=new J.RVec3(0,0,0);q1=new J.Quat(0,0,0,1);
  v1.Set(0,-16,0);jolt.GetPhysicsSystem().SetGravity(v1);trastosInit();ok=true}catch(e){console.warn('Sin física Jolt, sigue la de siempre:',e);ok=false}return ok}

// ---------- mundo fijo: solo lo que rodea al jugador
const IQ=new Q4();
function cargaCelda(k,i,j){const c={b:[],o:[]};celdas.set(k,c);const x0=i*CEL,z0=j*CEL,n=16,s=CEL/n,H=[];for(let b=0;b<=n;b++)for(let a=0;a<=n;a++)H.push(W.suelo(x0+a*s,z0+b*s));
  if(Math.max(...H)>-3){const L=new J.TriangleList();L.resize(n*n*2);let t=0;const P=(T,m,a,b)=>{const v=T.get_mV(m);v.x=a*s;v.y=H[b*(n+1)+a];v.z=b*s};for(let b=0;b<n;b++)for(let a=0;a<n;a++){let T=L.at(t++);P(T,0,a,b);P(T,1,a,b+1);P(T,2,a+1,b);T=L.at(t++);P(T,0,a+1,b);P(T,1,a,b+1);P(T,2,a+1,b+1)}
    const m=new J.PhysicsMaterialList(),S=new J.MeshShapeSettings(L,m),R=S.Create();if(R.IsValid())c.b.push(cuerpo(R.Get(),x0,0,z0,IQ,J.EMotionType_Static,EST,{f:.8}));J.destroy(S);J.destroy(L);J.destroy(m)}
  for(const [o,pl] of W.solidosEn(x0+CEL/2,z0+CEL/2)){let e=fijos.get(o);if(!e){if(!pl&&o.y1<o.y0)continue;const y0=pl?o.y-.4:Math.max(o.y0,-20),y1=pl?o.y:Math.min(o.y1,120),hy=(y1-y0)/2;if(hy<.03||o.hw<.03||o.hd<.03)continue;eu.set(pl?-Math.atan(o.slope||0):0,Math.atan2(o.s,o.c),0);qa.setFromEuler(eu);e={n:0,b:cuerpo(caja(o.hw,hy,o.hd),o.x,(y0+y1)/2,o.z,qa,J.EMotionType_Static,EST,{f:.7}),o};fijos.set(o,e)}e.n++;c.o.push(o)}}
function sueltaCelda(k){const c=celdas.get(k);celdas.delete(k);for(const b of c.b)borra(b);for(const o of c.o){const e=fijos.get(o);if(--e.n<=0){borra(e.b);fijos.delete(o)}}}
function mundo(p,todo){const i=Math.floor(p.x/CEL),j=Math.floor(p.z/CEL);if(i!==cX||j!==cZ){cX=i;cZ=j;cola=[];for(let b=-RAD;b<=RAD;b++)for(let a=-RAD;a<=RAD;a++){const k=(i+a)+','+(j+b);if(!celdas.has(k))cola.push([k,i+a,j+b,a*a+b*b])}cola.sort((a,b)=>a[3]-b[3]);for(const k of [...celdas.keys()]){const [a,b]=k.split(',').map(Number);if(Math.abs(a-i)>RAD+1||Math.abs(b-j)>RAD+1)sueltaCelda(k)}}
  let n=todo?99:2;while(cola.length&&n-->0){const q=cola.shift();if(!celdas.has(q[0]))cargaCelda(q[0],q[1],q[2])}}
const hayMundo=p=>celdas.has(Math.floor(p.x/CEL)+','+Math.floor(p.z/CEL));

// ---------- coches
const coches=new Map();const vale=v=>(v.kind=='car'||v.kind=='bike')&&!v.gone;
const alto=v=>Math.max(.35,v.m.H/2);
function cocheCuerpo(v){const h=alto(v);qa.copy(v.g.quaternion);up.set(0,h,0).applyQuaternion(qa);const b=cuerpo(chasis(v.m.hw*.96,h*.94,v.m.hl*.97),v.pos.x+up.x,v.pos.y+up.y+.04,v.pos.z+up.z,qa,J.EMotionType_Kinematic,MOV,{m:v.kind=='bike'?190:v.m.slow?2200:1250,f:.55,r:.12,ad:.35});const e={v,b,h};coches.set(v,e);return e}
// lanza un coche: pasa de la conducción normal a la física
export function lanza(v,vx,vy,vz,ax,ay,az){if(!ok||!vale(v)||!hayMundo(v.pos))return false;const e=coches.get(v)||cocheCuerpo(v);if(!v.phy){bi.SetMotionType(e.b.GetID(),J.EMotionType_Dynamic,J.EActivation_Activate);v.phy={t:0,q:0,cop:v.ai?.k=='chase',tr:v.ai?.k=='road'||v.phyTr};v.ai=null;v.park=0;v.slide=0}else v.phy.t=v.phy.q=0;v.phy.rest=0;
  const m=Math.hypot(ax,ay,az),k=m>7?7/m:1;vel(e.b,vx,Math.min(vy,13),vz,ax*k,ay*k,az*k);return true}
export function empuja(v,x,y,z,r,f){const dx=v.pos.x-x,dz=v.pos.z-z,d=Math.hypot(dx,dz)||.01,k=Math.max(.25,1-d/(r+3))*f*(v.kind=='bike'?1.3:1);const nx=d<.3?0:dx/d,nz=d<.3?0:dz/d;return lanza(v,v.vel.x+nx*8*k,4+5.5*k,v.vel.z+nz*8*k,nz*3.6*k+rr(-1,1),rr(-1.6,1.6),-nx*3.6*k+rr(-1,1))}
export function endereza(v){const e=coches.get(v);if(!v.phy)return;v.phy=null;if(e)bi.SetMotionType(e.b.GetID(),J.EMotionType_Kinematic,J.EActivation_Activate);v.pitch=v.roll=0;v.vy=0;v.vel.set(0,0,0);v.pos.y=W.ground(v.pos.x,v.pos.z,v.pos.y+.8)+.35;v.park=0;v.slide=1;v.volcado=0;v.g.position.copy(v.pos);v.g.rotation.set(0,v.yaw,0,'YXZ')}
function leeCoche(e){const v=e.v;lee(e.b,va,v.g.quaternion);up.set(0,1,0).applyQuaternion(v.g.quaternion);v.pos.set(va.x-up.x*e.h,va.y-up.y*e.h,va.z-up.z*e.h);v.g.position.copy(v.pos);eu.setFromQuaternion(v.g.quaternion,'YXZ');v.yaw=eu.y;v.pitch=eu.x;v.roll=eu.z;const l=e.b.GetLinearVelocity();v.vel.set(l.GetX(),0,l.GetZ());v.vy=l.GetY();v.fw=v.vel.x*Math.sin(v.yaw)+v.vel.z*Math.cos(v.yaw);v.sp=0;return up.y}
// un paso de un coche suelto. Devuelve: nada, 'pie' (ha caído bien) o 'vuelco'
export function sigueCoche(v,dt){const e=coches.get(v);if(!e){v.phy=null;return}const P=v.phy,uy=leeCoche(e);P.t+=dt;const a=e.b.GetAngularVelocity(),w=Math.hypot(a.GetX(),a.GetY(),a.GetZ()),s=Math.hypot(v.vel.x,v.vy,v.vel.z),gy=W.ground(v.pos.x,v.pos.z,v.pos.y+1);
  if(v.pos.y<-5||va.y<gy-3){endereza(v);return}if(v.dead)return;const bajo=v.pos.y-gy;
  if(uy>.86&&bajo<.45&&P.t>.45&&w<1.7&&Math.abs(v.vy)<2.5){v.phy=null;bi.SetMotionType(e.b.GetID(),J.EMotionType_Kinematic,J.EActivation_Activate);v.vy=0;v.park=0;v.slide=2;return{r:'pie',cop:P.cop,tr:P.tr}}
  P.q=s<.8&&w<.8?P.q+dt:0;if(!P.rest&&(P.q>.8||P.t>9)){P.rest=1;return{r:'vuelco',cop:P.cop,tr:P.tr}}}

// ---------- cuerpos de personas que salen volando
const munecos=new Map();
export function vuela(a,vx,vy,vz){if(!ok||munecos.size>9||!hayMundo(a.pos))return false;let e=munecos.get(a);if(e)return true;const h=a.p.h*.5;eu.set(0,a.yaw,0);qa.setFromEuler(eu);e={b:cuerpo(capsula(+(Math.max(.2,h-.3)).toFixed(1),.28),a.pos.x,a.pos.y+h+.05,a.pos.z,qa,J.EMotionType_Dynamic,CHA,{m:75,f:.8,r:.2,ad:.5}),h,t:0,q:0};const s=Math.hypot(vx,vz),k=s>16?16/s:1;vel(e.b,vx*k,Math.min(8,vy),vz*k,vz*.35+rr(-1,1),rr(-2,2),-vx*.35+rr(-1,1));munecos.set(a,e);return true}
export function sigueMuneco(a,dt){const e=munecos.get(a);if(!e)return false;e.t+=dt;const r=a.p.root;lee(e.b,va,r.quaternion);up.set(0,e.h,0).applyQuaternion(r.quaternion);r.position.set(va.x-up.x,va.y-up.y,va.z-up.z);a.pos.set(va.x,Math.max(W.ground(va.x,va.z,va.y+.5),va.y-e.h),va.z);const l=e.b.GetLinearVelocity(),s=Math.hypot(l.GetX(),l.GetY(),l.GetZ());e.q=s<1?e.q+dt:0;
  if(e.q>.25||e.t>3.5||va.y<-1){a.pos.y=W.ground(va.x,va.z,va.y+.5);up.set(0,1,0).applyQuaternion(r.quaternion);if(Math.hypot(up.x,up.z)>.3)a.yaw=Math.atan2(-up.x,-up.z);a.vel.set(0,0,0);a.vy=0;r.rotation.set(0,a.yaw,0);r.position.copy(a.pos);borra(e.b);munecos.delete(a);return false}return true}

// ---------- trastos de la calle
const T={};const tm=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:.75,...o});
function tinta(g,c){g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,a=new Float32Array(n*3),k=new THREE.Color(c);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g}
const junta=l=>{let n=0;for(const g of l)n+=g.attributes.position.count;const r=new THREE.BufferGeometry();for(const k of['position','normal','color']){const a=new Float32Array(n*3);let o=0;for(const g of l){a.set(g.attributes[k].array,o);o+=g.attributes[k].array.length}r.setAttribute(k,new THREE.BufferAttribute(a,3))}return r};
const B=(w,h,d,x,y,z,c)=>tinta(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c),C=(a,b,h,y,c,s=12)=>tinta(new THREE.CylinderGeometry(a,b,h,s).translate(0,y,0),c);
let todos=[];const vivos=[],chat=[];const CAP=72;
function tipo(k,g,shape,m,h,o={}){const mt=tm('#fff',{vertexColors:true,...o.mt});const I=new THREE.InstancedMesh(g,mt,CAP);I.count=0;I.castShadow=I.receiveShadow=true;I.frustumCulled=false;grp.add(I);T[k]={I,shape,m,h,o,l:[]}}
function trastosInit(){grp=new THREE.Group();G.scene.add(grp);
  tipo('cono',junta([B(.4,.04,.4,0,-.29,0,'#1b1b1b'),C(.035,.15,.56,.02,'#ff5a12'),C(.075,.1,.13,.08,'#f4f4f4')]),()=>caja(.17,.31,.17),4,.31);
  {const l=[];for(const y of[-.12,.0,.12]){for(const z of[-.19,.19])l.push(B(.56,.08,.025,0,y,z,'#a87a45'));for(const x of[-.27,.27])l.push(B(.025,.08,.38,x,y,0,'#966a3a'))}l.push(B(.54,.03,.36,0,-.16,0,'#8a6236'));for(let i=0;i<8;i++)l.push(tinta(new THREE.IcosahedronGeometry(.075,1).translate((i%4-1.5)*.125,.12,(i>3?1:-1)*.085),i%3?'#ff8a12':'#ffa22a'));tipo('caja',junta(l),()=>caja(.29,.18,.2),9,.18)}
  tipo('cubo',junta([C(.27,.22,.78,-.05,'#2f6b45',14),C(.29,.29,.07,.37,'#214d32',14),C(.05,.05,.05,.43,'#214d32',8)]),()=>cilin(.44,.27),14,.44);
  tipo('silla',junta([B(.42,.04,.42,0,0,0,'#c9302c'),B(.42,.44,.04,0,.26,-.2,'#c9302c'),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>B(.035,.44,.035,a*.18,-.23,b*.18,'#d9d9d9'))]),()=>caja(.21,.45,.21),5,.45);
  tipo('mesa',junta([C(.4,.4,.035,.35,'#f0f0ee',18),C(.03,.03,.68,0,'#b9bcc0',8),C(.24,.27,.04,-.35,'#8f9296',14)]),()=>cilin(.37,.36),11,.37);
  tipo('conte',junta([B(1.25,1.0,.85,0,-.03,0,'#2f7a3c'),B(1.32,.1,.92,0,.52,0,'#1f5a2a'),B(.5,.16,.01,0,.2,.43,'#f1f1ea'),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>B(.1,.12,.1,a*.5,-.57,b*.32,'#151515'))]),()=>caja(.64,.6,.44),85,.63);
  tipo('rueda',junta([tinta(new THREE.TorusGeometry(.24,.1,8,16).rotateX(Math.PI/2),'#141414'),C(.19,.19,.12,0,'#9a9ea3',12)]),()=>cilin(.1,.33),18,.1);
  tipo('chapa',junta([B(1.0,.04,.75,0,0,0,'#1a1918'),B(.9,.05,.08,0,.02,.3,'#2b2927')]),()=>caja(.5,.05,.37),14,.03);
  // reparto fijo por las aceras del pueblo, siempre en el mismo sitio
  let s=77;const R=()=>(s=s*16807%2147483647)/2147483647;const pon=(k,x,z,y,ry=0)=>todos.push({k,x,y,z,ry});
  const libre=(x,z,r)=>!W.collide({x,z},r,4.6,6)&&!W.onRoad(x,z)&&Math.abs(W.suelo(x,z)-4.12)<.3;const D=[];
  // veladores del bar de la plaza, junto a los soportales
  for(const [x,z] of[[-1010,836],[-1006.5,833.6],[-1003,831.2],[-1012.5,832],[-1009,829.6],[-1005.5,827.2]]){if(!libre(x,z,1))continue;const y=W.suelo(x,z);D.push([x,z]);pon('mesa',x,z,y);for(let n=0;n<4;n++){const a=n*1.5708+.4;pon('silla',x+Math.sin(a)*.8,z+Math.cos(a)*.8,y,a+Math.PI)}}
  for(const e of GE()){if(e.len<34)continue;for(let i=5;i<e.pts.length-5;i+=5){if(R()<.15)continue;const s_=R()<.5?1:-1,[x,z]=sideP(e,i,s_),a=e.pts[i-1],b=e.pts[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,ry=Math.atan2(ux,uz),y=W.suelo(x,z);if(!libre(x,z,.5)||D.some(q=>Math.hypot(q[0]-x,q[1]-z)<9.5))continue;D.push([x,z]);const q=R(),en=(d,o)=>[x+ux*d-uz*o*s_,z+uz*d+ux*o*s_];
    if(q<.27){for(let n=0;n<2;n++){const p=en(n*.75,0);if(libre(...p,.3))pon('cubo',p[0],p[1],y)}}
    else if(q<.5){for(const [d,h] of[[-.62,0],[0,0],[.62,0],[-.31,1],[.31,1],[0,2]]){const p=en(d,0);pon('caja',p[0],p[1],y+h*.365,ry+Math.PI/2)}}
    else if(q<.72){const p=en(0,.2);if(libre(...p,.95)){pon('mesa',p[0],p[1],y);for(let n=0;n<3;n++){const an=ry+n*2.1;pon('silla',p[0]+Math.sin(an)*.78,p[1]+Math.cos(an)*.78,y,an+Math.PI)}}else pon('cubo',x,z,y)}
    else if(q<.87){for(let n=0;n<4;n++){const p=en((n-1.5)*1.1,-.35);if(libre(...p,.2))pon('cono',p[0],p[1],y)}}
    else{const p=en(0,.1);if(libre(...p,.75))pon('conte',p[0],p[1],y,ry+Math.PI/2)}}}}
function saca(o){const t=T[o.k];if(t.l.length>=CAP)return false;eu.set(0,o.ry||0,0);qa.setFromEuler(eu);const e={o,t,b:cuerpo(t.shape(),o.x,o.y+t.h+.01,o.z,qa,J.EMotionType_Dynamic,MOV,{m:t.m,f:.65,r:.2,ad:.3,duerme:1})};t.l.push(e);vivos.push(e);o.e=e;return true}
function mete(e){borra(e.b);e.t.l.splice(e.t.l.indexOf(e),1);vivos.splice(vivos.indexOf(e),1);e.o.e=null}
let tT=0;function reparte(p,dt){if((tT-=dt)>0)return;tT=.35;const R1=[42,62,72][G.q],R2=R1+22;for(const e of [...vivos]){lee(e.b,va);if(Math.hypot(e.o.x-p.x,e.o.z-p.z)>R2&&Math.hypot(va.x-p.x,va.z-p.z)>R2*.7||va.y<-4)mete(e)}let n=0;for(const o of todos)if(!o.e&&n<26&&Math.hypot(o.x-p.x,o.z-p.z)<R1&&hayMundo(o)){if(saca(o))n++}}
export function trozo(k,x,y,z,vx,vy,vz){if(!ok)return;const t=T[k];if(chat.length>26||t.l.length>=CAP){const e=chat.shift();if(e){borra(e.b);e.t.l.splice(e.t.l.indexOf(e),1)}}eu.set(rr(0,6),rr(0,6),0);qa.setFromEuler(eu);const e={t,b:cuerpo(t.shape(),x,y,z,qa,J.EMotionType_Dynamic,CHA,{m:t.m,r:k=='rueda'?.45:.2,f:.6}),l:14};vel(e.b,vx,vy,vz,rr(-9,9),rr(-9,9),rr(-9,9));t.l.push(e);chat.push(e);return e}
export function chatarra(x,y,z,n=4){for(let i=0;i<n;i++){const a=i/n*6.283+rr(-.4,.4),s=rr(3,8);trozo('rueda',x+Math.cos(a),y+.7,z+Math.sin(a),Math.cos(a)*s,rr(5,10),Math.sin(a)*s)}for(let i=0;i<(G.q?4:2);i++){const a=rr(0,6.28),s=rr(3,9);trozo('chapa',x+Math.cos(a)*.6,y+1.2,z+Math.sin(a)*.6,Math.cos(a)*s,rr(6,11),Math.sin(a)*s)}}
export function onda(x,y,z,r,f=1){if(!ok)return;for(const e of [...vivos,...chat]){lee(e.b,va);const dx=va.x-x,dy=va.y-y,dz=va.z-z,d=Math.hypot(dx,dy,dz);if(d>r)continue;const k=(1-d/r)*f,h=Math.hypot(dx,dz)||.01,w=e.t.m>50?.55:1;vel(e.b,dx/h*13*k*w,(4+8*k)*w,dz/h*13*k*w,rr(-8,8)*k,rr(-8,8)*k,rr(-8,8)*k)}}
export function tiro(o,D,al){if(!ok)return 0;let b=null,m=al;for(const e of vivos){lee(e.b,va);va.sub(o);const t=va.dot(D);if(t<0||t>m)continue;if(va.addScaledVector(D,-t).length()<e.t.h+.05){m=t;b=e}}if(!b)return 0;const i=Math.min(b.t.m*6,60);v1.Set(D.x*i,D.y*i+i*.35,D.z*i);const p=lee(b.b,va);r1.Set(p.x+rr(-.1,.1),p.y+.1,p.z+rr(-.1,.1));bi.ActivateBody(b.b.GetID());bi.AddImpulse(b.b.GetID(),v1,r1);return m}

// ---------- personas: empujan sillas y cubos al pasar
const gente=new Map();
function mueve(b,x,y,z,q,dt){r1.Set(x,y,z);q1.Set(q.x,q.y,q.z,q.w);const p=b.GetPosition();if(Math.hypot(p.GetX()-x,p.GetY()-y,p.GetZ()-z)>4)bi.SetPositionAndRotation(b.GetID(),r1,q1,J.EActivation_Activate);else bi.MoveKinematic(b.GetID(),r1,q1,Math.max(dt,.004))}
export function paso(dt){if(!ok||!G.P||dt<=0)return;const p=G.P.pos;mundo(p);reparte(p,dt);
  for(const v of G.vehs){if(!vale(v))continue;const d=Math.hypot(v.pos.x-p.x,v.pos.z-p.z),e=coches.get(v);if(!e&&d<58&&hayMundo(v.pos))cocheCuerpo(v);else if(e&&!v.phy&&d>72){borra(e.b);coches.delete(v)}}
  acc=Math.min(acc+dt,.05);const n=Math.floor(acc*60+1e-6);if(n>0){const h=n/60;acc-=h;
    for(const [v,e] of [...coches]){if(v.gone){borra(e.b);coches.delete(v);continue}if(v.phy)continue;up.set(0,e.h,0).applyQuaternion(v.g.quaternion);mueve(e.b,v.pos.x+up.x,v.pos.y+up.y+.04,v.pos.z+up.z,v.g.quaternion,h)}
    const lim=[8,14,22][G.q];for(const a of G.actors){const cerca=!a.veh&&!a.dead&&Math.hypot(a.pos.x-p.x,a.pos.z-p.z)<34;let b=gente.get(a);if(cerca&&!b&&gente.size<lim)gente.set(a,b=cuerpo(capsula(.5,.3),a.pos.x,a.pos.y+.85,a.pos.z,IQ,J.EMotionType_Kinematic,MOV,{m:70}));if(b&&cerca)mueve(b,a.pos.x,a.pos.y+.85,a.pos.z,IQ,h)}
    for(const [a,b] of [...gente])if(a.gone||a.dead||a.veh||Math.hypot(a.pos.x-p.x,a.pos.z-p.z)>40){borra(b);gente.delete(a)}
    for(const [a,e] of [...munecos])if(a.gone){borra(e.b);munecos.delete(a)}
    jolt.Step(h,n)}
  for(const e of [...chat])if((e.l-=dt)<0){borra(e.b);e.t.l.splice(e.t.l.indexOf(e),1);chat.splice(chat.indexOf(e),1)}
  for(const k in T){const t=T[k];let i=0;for(const e of t.l){lee(e.b,va,qa);const s=e.l<1?Math.max(.01,e.l):1;M4.compose(va,qa,ONE.setScalar(s));t.I.setMatrixAt(i++,M4)}ONE.setScalar(1);t.I.count=i;t.I.visible=i>0;t.I.instanceMatrix.needsUpdate=true}}
export const precarga=p=>{if(ok)mundo(p,true)};export const _=()=>({vivos,chat,coches,munecos,todos,T,lee});
