import * as THREE from 'three';
import {MeshoptSimplifier} from 'meshoptimizer';
let H,BUF,T={},CH={},cache={};
const G=k=>{const [o,n,t]=k;const a={u1:Uint8Array,u2:Uint16Array,i2:Int16Array}[t];return new a(BUF,o,n)};
export const cast=[];
export async function initPeople(bin,tex){
  await MeshoptSimplifier.ready;
  const u=bin.byteOffset%4?bin.slice():bin;const n=new DataView(u.buffer,u.byteOffset).getUint32(0,true);
  H=JSON.parse(new TextDecoder().decode(u.subarray(4,4+n)));BUF=u.slice(4+n).buffer;T=tex;
  for(const c of H.chars){CH[c.id]=c;if(!c.x)cast.push(c)}
}
export const info=id=>CH[id];
const V3=THREE.Vector3,Q4=THREE.Quaternion;
const tmpQ=new Q4(),tmpQ2=new Q4();
function normals(pos,idx,nv){
  const N=new Float32Array(nv*3);
  for(let i=0;i<idx.length;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
    const x1=pos[b]-pos[a],y1=pos[b+1]-pos[a+1],z1=pos[b+2]-pos[a+2],x2=pos[c]-pos[a],y2=pos[c+1]-pos[a+1],z2=pos[c+2]-pos[a+2];
    const nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2;
    for(const k of[a,b,c]){N[k]+=nx;N[k+1]+=ny;N[k+2]+=nz}}
  const m=new Map();
  for(let i=0;i<nv;i++){const k=Math.round(pos[i*3]*5e3)+'_'+Math.round(pos[i*3+1]*5e3)+'_'+Math.round(pos[i*3+2]*5e3);const j=m.get(k);if(j===undefined)m.set(k,[i]);else j.push(i)}
  for(const l of m.values()){let x=0,y=0,z=0;for(const i of l){x+=N[i*3];y+=N[i*3+1];z+=N[i*3+2]}const d=Math.hypot(x,y,z)||1;for(const i of l){N[i*3]=x/d;N[i*3+1]=y/d;N[i*3+2]=z/d}}
  return N}
function baseVerts(c){const m=G(H.mean),d=G(c.p),n=H.nv,P=new Float32Array(n*3);let my=1e9;
  for(let i=0;i<n;i++)for(let k=0;k<3;k++)P[i*3+k]=(m[k*n+i]+d[k*n+i])/4000;
  const b=G(H.parts.body.r);for(const i of b)my=Math.min(my,P[i*3+1]);
  for(let i=0;i<n;i++)P[i*3+1]-=my;return P}
function matFor(c,key,kind){
  const o=c.o;const col=h=>new THREE.Color(h||'#fff');
  const m=new THREE.MeshStandardMaterial({map:T[key]||null,roughness:.86,metalness:0});
  if(T[key+'_n']){m.normalMap=T[key+'_n'];m.normalScale.set(1,1)}
  const U={uTop:{value:col(o.top)},uBot:{value:col(o.bot)},uUse:{value:new THREE.Vector2(0,0)},uAvg:{value:new THREE.Vector2(.5,.5)},uPat:{value:0},uFx:{value:0},uFur:{value:col(o.ape)},uHead:{value:c._head||new THREE.Vector4(0,1.6,0,.1)}};
  if(kind=='hair'){m.alphaTest=.45;m.side=2;m.roughness=.6;U.uTop.value=col(o.hc);U.uUse.value.set(1,1);U.uAvg.value.set(.33,.33)}
  if(kind=='skin'){m.roughness=o.porc?.18:.58;U.uTop.value=col(o.sc||'#ffe6d6');U.uFx.value=o.ape?1:o.robot?2:o.platino?3:o.porc?4:5;}
  if(kind=='suit'){const a=H.avg[key];U.uUse.value.set(o.top?1:0,o.bot?1:0);if(a)U.uAvg.value.set(a[0],a[1]);
    if(key=='vest'){U.uTop.value=col(o.vest);U.uUse.value.set(1,1);U.uAvg.value.set(.25,.25)}
    if(key=='sj'){U.uTop.value=col(o.bot);U.uUse.value.set(1,1);U.uAvg.value.set(.4,.4)}
    if(key=='tank'){U.uUse.value.set(1,1);U.uAvg.value.set(.16,.16);U.uTop.value=col(o.top);U.uBot.value=col(o.top)}
    if(key=='camo'&&(c.id=='falky'||c.id=='kuki')){U.uUse.value.set(1,1);U.uTop.value=col(c.id=='kuki'?'#26262e':'#8b7a5a');U.uAvg.value.set(.4,.4);U.uBot.value=U.uTop.value}}
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vR;uniform vec3 uTop,uBot,uFur;uniform vec2 uUse,uAvg;uniform float uPat,uFx;uniform vec4 uHead;
float h31(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
     .replace('#include <map_fragment>',kind=='hair'?`#include <map_fragment>
 {float l=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=uTop*(.35+l/uAvg.x*.9);}`:kind=='skin'?`#include <map_fragment>
 float fxM=0.,fxR=roughness;
 diffuseColor.rgb*=uTop;
 vec3 hp=(vR-uHead.xyz)/uHead.w;
 if(uFx<1.5&&uFx>.5){float st=n3(vec3(vR.x*160.,vR.y*28.,vR.z*160.));float face=(1.-smoothstep(.7,1.02,length(vec3(hp.x*1.12,(hp.y+.12)*.92,hp.z-.72))));face=max(face,smoothstep(.62,.7,abs(vR.x)));vec3 f=uFur*(.35+1.1*st);diffuseColor.rgb=mix(f,diffuseColor.rgb*vec3(.42,.33,.3),face);fxR=mix(.95,.6,face);}
 else if(uFx<2.5&&uFx>1.5){float b=step(.012+.01*sin(vR.y*60.),vR.x);float l=step(.5,fract(vR.y*34.))*.25+step(.93,fract(vR.x*42.))*.4;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.43,.46)*(1.-l*.6),b);fxM=b*.95;fxR=mix(roughness,.32,b);}
 else if(uFx<3.5&&uFx>2.5){float b=step(-.18,hp.y)*step(-.05,hp.z)*step(.0,hp.x+.05)*step(hp.y,.75);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.87,.9),b);fxM=b;fxR=mix(roughness,.2,b);}
 else if(uFx>4.5){float n=n3(vR*900.);diffuseColor.rgb*=.93+.14*n;}`:`#include <map_fragment>
 {float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));float tp=step(.7,diffuseColor.a);vec3 t=uTop*min(l/uAvg.x,1.9),b=uBot*min(l/uAvg.y,1.9);
 diffuseColor.rgb=mix(mix(diffuseColor.rgb,b,uUse.y),mix(diffuseColor.rgb,t,uUse.x),tp);
 if(uPat>.5&&uPat<1.5){float k=step(.5,fract(vR.y*9.));diffuseColor.rgb=mix(vec3(.05),vec3(.78,.76,.7),k)*min(l/mix(uAvg.y,uAvg.x,tp)*.5+.5,1.4);}
 if(uPat>1.5){vec2 g=vec2(atan(vR.x,vR.z)*.17,vR.y)*16.;g.x+=.5*mod(floor(g.y),2.);float k=(1.-smoothstep(.24,.3,length(fract(g)-.5)));diffuseColor.rgb=mix(uTop*min(l/uAvg.x,1.5),vec3(.95),k);}
 diffuseColor.a=1.;}`);
    if(kind=='skin')s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=fxR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=fxM;')
      .replace('#include <opaque_fragment>','if(uFx>4.5){vec3 vv=normalize(vViewPosition);float rim=pow(1.-saturate(dot(vv,normal)),3.);outgoingLight+=vec3(.5,.12,.06)*rim*.35*dot(outgoingLight,vec3(.5));}\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey=()=>'p'+kind;m.userData.U=U;return m}
function build(id){
  if(cache[id])return cache[id];
  const c=CH[id],o=c.o,P=baseVerts(c),n=H.nv,bw=G(H.bw),bi=G(H.bi);
  // articulaciones
  const jv=G(H.jv),jo=G(H.jo),J=[];
  for(let b=0;b<H.bones.length;b++){const p=new V3();for(let k=jo[b];k<jo[b+1];k++){const i=jv[k]*3;p.x+=P[i];p.y+=P[i+1];p.z+=P[i+2]}J.push(p.multiplyScalar(1/(jo[b+1]-jo[b])))}
  // cabeza
  let hy=0,hmn=new V3(9,9,9),hmx=new V3(-9,-9,-9);const hb=H.bones.indexOf('head');
  for(const i of G(H.parts.body.r)){if(bi[i]==hb&&bw[i]>200){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];hmn.min({x,y,z});hmx.max({x,y,z})}}
  c._head=new THREE.Vector4(0,(hmn.y+hmx.y)/2,(hmn.z+hmx.z)/2,(hmx.x-hmn.x)/2);
  const hd={min:hmn,max:hmx};
  const list=[];const del=new Set();
  const add=(k,kind,f)=>list.push([k,kind,f]);
  if(o.s&&o.s!='tank'&&o.s!='vest')add(o.s,'suit');if(o.s=='vest'||o.vest)add('vest','suit');if(o.s=='tank')add('tank','suit');
  if(o.pants)add(o.pants,'suit');if(o.sh)add(o.sh,'shoe');if(o.hair)add(o.hair,'hair');if(o.mou)add('mou','hair',o.mou);if(o.bea)add('bea','hair',o.bea);
  if(o.gla)add('gla','gla');if(o.hat=='fhat')add('fhat','hat');if(o.hat=='fed')add('fed','hat');
  add(o.g||c.body.g=='female'?'b1':'b2','hair');add('eye','eye');
  const parts=[];
  const top4=(map)=>{const a=[...map].sort((x,y)=>y[1]-x[1]).slice(0,4);let s=0;for(const q of a)s+=q[1];while(a.length<4)a.push([0,0]);return a.map(q=>[q[0],q[1]/(s||1)])};
  for(const [k,kind,f] of list){const e=H.parts[k];const r=G(e.r),w=G(e.w),of=G(e.o),uv=G(e.u),tri=G(e.t),nv=r.length/3;
    if(e.d)for(const i of G(e.d))del.add(i);
    const p=new Float32Array(nv*3),si=new Uint8Array(nv*4),sw=new Float32Array(nv*4),u=new Float32Array(nv*2);
    for(let i=0;i<nv;i++){const mp=new Map();for(let j=0;j<3;j++){const a=r[j*nv+i],ww=w[j*nv+i]/4000;for(let q=0;q<3;q++)p[i*3+q]+=P[a*3+q]*ww;for(let q=0;q<4;q++){const b=bi[q*n+a],x=bw[q*n+a]*Math.max(0,ww);if(x)mp.set(b,(mp.get(b)||0)+x)}}
      for(let q=0;q<3;q++)p[i*3+q]+=of[q*nv+i]/20000;
      if((k=='bea')&&f>1){const cy=hd.min.y+.05;const d=cy+.03-p[i*3+1];if(d>0){p[i*3+1]-=d*(f-1)*2.1;p[i*3+2]+=d*.95+.012}}
      if(k=='mou'&&f>1){p[i*3]*=1.15;const cy=P[H.nv]||0}
      const t=(['bea','mou','gla','fhat','fed','eye','b1','b2'].includes(k))?[[hb,1],[0,0],[0,0],[0,0]]:top4(mp);
      for(let q=0;q<4;q++){si[i*4+q]=t[q][0];sw[i*4+q]=t[q][1]}
      u[i*2]=uv[i]/65535;u[i*2+1]=uv[nv+i]/65535}
    let tt=tri;if(kind=='hair'){tt=[];const bad=i=>p[i*3+1]<hd.min.y-.75||Math.abs(p[i*3])>.55||p[i*3+1]>hd.max.y+.3;for(let i=0;i<tri.length;i+=3)if(!bad(tri[i])&&!bad(tri[i+1])&&!bad(tri[i+2]))tt.push(tri[i],tri[i+1],tri[i+2])}
    parts.push({k,kind,p,si,sw,u,tri:new Uint32Array(tt)})}
  {const e=H.parts.body,r=G(e.r),uv=G(e.u),t=G(e.t),nv=r.length,p=new Float32Array(nv*3),si=new Uint8Array(nv*4),sw=new Float32Array(nv*4),u=new Float32Array(nv*2);
    for(let i=0;i<nv;i++){const a=r[i];for(let q=0;q<3;q++)p[i*3+q]=P[a*3+q];let s=0;for(let q=0;q<4;q++){si[i*4+q]=bi[q*n+a];s+=sw[i*4+q]=bw[q*n+a]}for(let q=0;q<4;q++)sw[i*4+q]/=s;u[i*2]=uv[i]/65535;u[i*2+1]=uv[nv+i]/65535}
    const N=normals(p,t,nv);const ix=[];for(let i=0;i<t.length;i+=3)if(!(del.has(r[t[i]])&&del.has(r[t[i+1]])&&del.has(r[t[i+2]])))ix.push(t[i],t[i+1],t[i+2]);
    parts.unshift({k:o.skin,kind:'skin',p,si,sw,u,tri:new Uint32Array(ix),N})}
  const geos=[],mats=[];
  for(const q of parts){const g=[],nv=q.p.length/3;const at={position:new THREE.BufferAttribute(q.p,3),normal:new THREE.BufferAttribute(q.N||normals(q.p,q.tri,nv),3),uv:new THREE.BufferAttribute(q.u,2),skinIndex:new THREE.BufferAttribute(q.si,4),skinWeight:new THREE.BufferAttribute(q.sw,4)};
    const lods=[q.tri];const small=q.kind=='gla'||q.k=='eye'||q.k[0]=='b';
    for(const [f,er] of [[.42,.006],[.12,.03]]){if(small&&q.tri.length<1500){lods.push(q.tri);continue}try{lods.push(MeshoptSimplifier.simplify(q.tri,q.p,3,Math.floor(q.tri.length*f/3)*3,q.kind=='hair'?.3:er,[])[0])}catch(e){lods.push(q.tri)}}
    lods.forEach(ix=>{const ge=new THREE.BufferGeometry();for(const a in at)ge.setAttribute(a,at[a]);ge.setIndex(new THREE.BufferAttribute(nv<65535?new Uint16Array(ix):ix,1));ge.boundingSphere=new THREE.Sphere(new V3(0,1,0),2.2);g.push(ge)});
    const m=matFor(c,q.k,q.kind);if(q.k=='bea'&&o.bea<2)m.userData.U.uAvg.value.set(.2,.2);geos.push(g);mats.push(m)}
  // pre-rotaciones brazos abajo
  const B=H.bones,ix=k=>B.indexOf(k),pre=B.map(()=>new Q4());const wt=J[ix('uarmL')].x;
  let belly=0;for(const i of G(H.parts.body.r)){const y=P[i*3+1];if(y>J[ix('spine1')].y-.1&&y<J[ix('spine2')].y+.1&&bi[i]<4)belly=Math.max(belly,Math.abs(P[i*3]))}
  const out=THREE.MathUtils.clamp((belly-.165)*2.1,.1,.52);
  for(const s of['L','R']){const g=s=='L'?1:-1,d=(a,b)=>J[ix(b+s)].clone().sub(J[ix(a+s)]).normalize();
    pre[ix('uarm'+s)].setFromUnitVectors(d('uarm','farm'),new V3(g*out,-1,-.02).normalize());
    pre[ix('farm'+s)].setFromUnitVectors(d('farm','hand'),new V3(g*(out*.35+.02),-1,.12).normalize());
    const hq=new Q4().setFromUnitVectors(d('hand','fingA'),new V3(g*.02,-1,.08).normalize());const tw=new Q4().setFromAxisAngle(new V3(0,1,0),-g*.35);
    for(const k of['hand','fingA','fingB','thumb'])pre[ix(k+s)].copy(tw).multiply(hq)}
  for(const s of['L','R']){const g=s=='L'?1:-1,d=(a,b)=>J[ix(b+s)].clone().sub(J[ix(a+s)]).normalize();const lo=.03+Math.max(0,belly-.2)*.25;
    pre[ix('thigh'+s)].setFromUnitVectors(d('thigh','shin'),new V3(g*lo,-1,d('thigh','shin').z).normalize());pre[ix('shin'+s)].setFromUnitVectors(d('shin','foot'),new V3(g*lo*.4,-1,d('shin','foot').z).normalize())}
  const ipre=pre.map(q=>q.clone().invert());
  const off=J.map((p,i)=>H.par[i]<0?p.clone():p.clone().sub(J[H.par[i]]));
  let top=0;for(let i=1;i<P.length;i+=3)top=Math.max(top,P[i]);
  return cache[id]={c,J,geos,mats,parts,pre,ipre,off,hd,h:hd.max.y,belly}}
const metal=(c,r=.25)=>new THREE.MeshStandardMaterial({color:c,metalness:1,roughness:r}),cloth=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85,side:2});
let M_={};const mm=(k,f)=>M_[k]||(M_[k]=f());
export function crownMesh(r){const g=new THREE.Group(),m=mm('gold',()=>new THREE.MeshStandardMaterial({color:'#ffc53a',metalness:1,roughness:.22,emissive:'#5a3600',emissiveIntensity:.25}));
  const b=new THREE.Mesh(new THREE.CylinderGeometry(r*1.04,r,r*.38,28,1,true),m);b.material.side=2;g.add(b);
  for(let i=0;i<9;i++){const a=i/9*6.283,s=new THREE.Mesh(new THREE.ConeGeometry(r*.2,r*.62,4),m);s.position.set(Math.sin(a)*r*1.03,r*.46,Math.cos(a)*r*1.03);g.add(s);
    const j=new THREE.Mesh(new THREE.SphereGeometry(r*.1,8,6),mm('g'+i%3,()=>new THREE.MeshStandardMaterial({color:['#d3122f','#1a62e0','#13a35a'][i%3],roughness:.1,metalness:.2,emissive:['#400','#003','#031'][i%3]})));j.position.set(Math.sin(a)*r*1.06,0,Math.cos(a)*r*1.06);g.add(j)}
  return g}
export class Person{
  constructor(id,lod=0){this.id=id;const d=this.d=build(id);this.c=d.c;this.root=new THREE.Group();this.bones=H.bones.map(n=>{const b=new THREE.Bone();b.name=n;return b});this.b={};
    this.bones.forEach((b,i)=>{this.b[b.name]=b;const p=H.par[i];if(p<0){b.position.copy(d.off[i]);this.root.add(b)}else{b.position.copy(d.off[i]);this.bones[p].add(b)}
      b.quaternion.copy(p<0?d.pre[i]:tmpQ.copy(d.ipre[p]).multiply(d.pre[i]))});
    this.a=this.bones.map(()=>new Q4());this.e=this.bones.map(()=>new THREE.Euler());
    // bind en la pose de reposo (A)
    const inv=d.J.map(p=>new THREE.Matrix4().makeTranslation(-p.x,-p.y,-p.z));this.sk=new THREE.Skeleton(this.bones,inv);
    this.meshes=d.geos.map((g,i)=>{const m=new THREE.SkinnedMesh(g[lod],d.mats[i]);m.bind(this.sk,new THREE.Matrix4());m.frustumCulled=true;m.castShadow=true;m.receiveShadow=true;this.root.add(m);return m});
    this.lod=lod;this.h=d.h;this.ph=Math.random()*9;this.t=Math.random()*9;this.extras();this.hold=null;this.st='idle';this.spd=0;this.lean=0}
  setLOD(l){if(l==this.lod)return;this.lod=l;this.meshes.forEach((m,i)=>m.geometry=this.d.geos[i][l])}
  stripes(v){this.meshes.forEach((m,i)=>{if(this.d.parts[i].kind=='suit'){m.material=m.material.clone();const U=this.d.mats[i].userData.U;m.material.onBeforeCompile=this.d.mats[i].onBeforeCompile;m.material.customProgramCacheKey=this.d.mats[i].customProgramCacheKey;const u2={...U,uPat:{value:v}};const f=this.d.mats[i].onBeforeCompile;m.material.onBeforeCompile=s=>{f(s);s.uniforms.uPat=u2.uPat}}})}
  extras(){const o=this.c.o,hd=this.d.hd,hj=this.d.J[H.bones.indexOf('head')],hb=this.b.head,r=(hd.max.x-hd.min.x)/2*.93,ctr=new V3(0,hd.max.y-hj.y,(hd.min.z+hd.max.z)/2-hj.z-.012);
    const put=(m,y=0,z=0)=>{m.position.copy(ctr);m.position.y+=y;m.position.z+=z;m.traverse(q=>{q.castShadow=true});hb.add(m);return m};
    if(o.crown)this.crown=put(crownMesh(r*.92),-.035);if(o.tiara){const t=put(crownMesh(r*.62),.0,.02);t.scale.y=.6}
    if(o.cap){const g=new THREE.Group(),m=cloth(o.cap),s=new THREE.Mesh(new THREE.SphereGeometry(r*1.2,24,12,0,6.283,0,1.62),m);s.scale.set(1,.9,1.19);g.add(s);const v=new THREE.Mesh(new THREE.CylinderGeometry(r*1.05,r*1.05,.012,20,1,false,-1.25,2.5),m);v.position.set(0,.0,r*.82);v.scale.z=1.25;v.rotation.x=.12;g.add(v);this.cap=put(g,-.088)}
    if(o.hat=='boina'){const s=new THREE.Mesh(new THREE.SphereGeometry(r*1.25,20,10,0,6.283,0,1.6),cloth('#5b1c22'));s.scale.set(1.05,.5,1.2);s.rotation.z=.18;put(s,-.055)}
    if(o.hat=='band'){const s=new THREE.Mesh(new THREE.SphereGeometry(r*1.14,20,12,0,6.283,0,1.5),cloth('#a3161f'));s.scale.set(1,.85,1.18);put(s,-.095)}
    if(o.helm){const m=metal('#c9b06a',.3),s=new THREE.Mesh(new THREE.SphereGeometry(r*1.2,24,14,0,6.283,0,1.75),m);s.scale.set(1,1,1.17);put(s,-.09);const c=new THREE.Mesh(new THREE.TorusGeometry(r*1.05,.02,8,20,3.1),cloth('#a81020'));c.rotation.y=1.57;c.scale.y=1.25;put(c,-.05)}
    if(o.plume)for(let i=0;i<5;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.018,.24,5),cloth(['#e33','#2a8','#28f','#fb2','#a3e'][i]));f.scale.z=.3;f.rotation.set(-.5,0,(i-2)*.28);put(f,.06,-.06);f.position.x+=(2-i)*.03}
    if(o.robot){const e=new THREE.Mesh(new THREE.SphereGeometry(.013,10,8),new THREE.MeshStandardMaterial({color:'#200',emissive:'#ff1400',emissiveIntensity:9}));e.position.set(r*.38,ctr.y-(hd.max.y-hd.min.y)*.47,hd.max.z-hj.z-.022);hb.add(e)}
    if(o.cigar){const e=new THREE.Mesh(new THREE.CylinderGeometry(.0042,.0042,.075,6),cloth('#f2eee4'));e.rotation.set(1.45,0,.35);e.position.set(.028,ctr.y-(hd.max.y-hd.min.y)*.755,hd.max.z-hj.z+.022);hb.add(e);const f=new THREE.Mesh(new THREE.SphereGeometry(.0052,6,5),new THREE.MeshStandardMaterial({color:'#300',emissive:'#ff5a10',emissiveIntensity:6}));f.position.copy(e.position).add(new V3(-.012,-.002,.036));hb.add(f)}
    if(o.cape){const g=new THREE.PlaneGeometry(.62,1.18,8,10);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=(p.getY(i)+.59)/1.18,x=p.getX(i);p.setX(i,x*(1.15-.35*y));p.setZ(i,-.05*Math.cos(x*20)*(1-y)-.16*(1-y)+Math.abs(x)*.25*y)}g.computeVertexNormals();const m=new THREE.Mesh(g,cloth(o.cape));m.position.set(0,-.5,-.15);m.castShadow=true;this.b.chest.add(m);this.capeM=m}
  }
  giveCrown(v){if(v&&!this.crown){const hd=this.d.hd,hj=this.d.J[H.bones.indexOf('head')],r=(hd.max.x-hd.min.x)/2;this.crown=crownMesh(r*(this.cap?1.05:.95));this.crown.position.set(0,hd.max.y-hj.y+(this.cap?.0:-.03),(hd.min.z+hd.max.z)/2-hj.z-.012);this.b.head.add(this.crown)}if(this.crown)this.crown.visible=!!v}
  // --- animación procedural
  pose(dt,s){ // s:{st,spd,air,aim,punch,talk,steer,pitch}
    const E=this.e,I=PIDX,set=(k,x,y=0,z=0)=>{const e=E[I[k]];e.x=x;e.y=y;e.z=z};for(const e of E){e.x=e.y=e.z=0}
    this.t+=dt;const t=this.t,sp=s.spd||0;let rp=0,ry=0,rate=12,ryw=0,rpx=0;const H_=this.h/1.78;
    const st=s.st||'idle';const breathe=Math.sin(t*1.7)*.02;
    const arm=(S,x,z,el,tw=0)=>{const g=S=='L'?1:-1;set('uarm'+S,x,tw*g,z*g);set('farm'+S,-el,0,0)};const fist=(S,f=1)=>{set('fingA'+S,-1.1*f*0,0,(S=='L'?-1:1)*1.25*f);set('fingB'+S,0,0,(S=='L'?-1:1)*1.5*f)};
    fist('L',.35);fist('R',.35);
    if(st=='walk'||st=='run'){const k=THREE.MathUtils.clamp((sp-2)/4,0,1),L=THREE.MathUtils.lerp(1.45,3.1,k)*H_;this.ph+=dt*sp/L*6.283;const p=this.ph,A=THREE.MathUtils.lerp(.44,.82,k)*Math.min(1,.35+sp/2);
      for(const [S,o] of[['L',0],['R',Math.PI]]){const q=p+o,sn=Math.sin(q),cs=Math.cos(q);
        const swing=Math.max(0,cs);const th=-A*sn-.1*k-(swing*.22*k),kn=.12+.18*k+Math.pow(Math.max(0,Math.sin(q+2.05)*.5+.5),2)*0+ (cs>0?Math.pow(cs,.8)*(.85+1.05*k):Math.max(0,-sn)*.12);
        set('thigh'+S,th+.02,0,(S=='L'?1:-1)*.015);set('shin'+S,kn);set('foot'+S,-th*.35-kn*.32+(sn<0&&cs>-.6?.28:-.08));set('toe'+S,sn<-.6?-.4:0);
        const as=Math.sin(q+Math.PI);arm(S,-as*(.42+.42*k)-.04,.02+.05*k,.28+.95*k+Math.max(0,as)*.35);if(k>.4)fist(S,.75)}
      set('root',.03+.13*k,Math.sin(p)*.1,Math.cos(p)*.025);set('spine1',.01,-Math.sin(p)*.07);set('spine2',0,-Math.sin(p)*.07);set('chest',-.02-.03*k,-Math.sin(p)*.05);set('neck',-.05*k);
      rp=(Math.cos(2*p)*-.5-.5)*(.025+.045*k)}
    else if(st=='idle'){const w=Math.sin(t*.55+this.d.belly*9);set('root',0,0,w*.022);set('spine1',.01+breathe,0,-w*.03);set('chest',breathe*.7-.01,Math.sin(t*.4)*.05);set('head',.02+Math.sin(t*.3)*.03,Math.sin(t*.37+this.ph)*.22);
      arm('L',.05+breathe,.02,.22);arm('R',.03-breathe,.02,.26);set('thighL',-.02,.1,.055-w*.022);set('thighR',.0,-.1,-.055-w*.022);set('footL',0,.1,-.04);set('footR',0,-.1,.04)}
    else if(st=='air'){set('thighL',-.7);set('shinL',.95);set('thighR',-.15);set('shinR',.55);arm('L',-.5,.7,.6);arm('R',-.3,.8,.5);set('root',.08)}
    else if(st=='fall'){const w=Math.sin(t*7)*.2;set('root',1.25);ry=.0;arm('L',-1.6+w,.9,.5);arm('R',-1.6-w,.9,.5);set('thighL',.25+w,0,.2);set('thighR',.25-w,0,-.2);set('shinL',.7);set('shinR',.7);set('neck',-.6)}
    else if(st=='chute'){arm('L',-2.7,.25,.35);arm('R',-2.7,.25,.35);set('thighL',-.3+Math.sin(t*2)*.08);set('thighR',-.15);set('shinL',.4);set('shinR',.3)}
    else if(st=='swim'){this.ph+=dt*(1.5+sp*1.3);const p=this.ph,m=sp>.4;if(m){set('root',1.32,0,Math.sin(p)*.18);for(const [S,o]of[['L',0],['R',Math.PI]]){const q=p+o;set('uarm'+S,-q%6.283,0,(S=='L'?1:-1)*.22);set('farm'+S,-.35-.4*Math.max(0,Math.sin(q)));set('thigh'+S,Math.sin(p*3+o)*.28);set('shin'+S,.18+.15*Math.sin(p*3+o-1));set('foot'+S,.7)}set('neck',-.55,Math.sin(p)*.35);rate=30}else{set('root',.12);arm('L',-.7+Math.sin(p*2)*.3,.75,.6);arm('R',-.7-Math.sin(p*2)*.3,.75,.6);set('thighL',-.4+Math.sin(p*2)*.4);set('thighR',-.4-Math.sin(p*2)*.4);set('shinL',.6);set('shinR',.6)}ry=m?-.0:0}
    else if(st=='sit'||st=='row'){set('root',-.16);set('thighL',-1.42,0,.13);set('thighR',-1.42,0,-.13);set('shinL',1.15);set('shinR',1.15);const a=s.steer||0;if(st=='row'){const q=Math.sin(t*2.6)*(s.spd>.5?1:.15);set('spine1',.12+q*.22);for(const S of'LR')arm(S,-1.05+q*.5,.02,.75-q*.5)}else{arm('L',-1.12-a*.28,-.02,.62+a*.12);arm('R',-1.12+a*.28,-.02,.62-a*.12)}fist('L',.8);fist('R',.8);set('neck',.05);set('head',0,-a*.35)}
    else if(st=='ride'){set('root',.42);set('thighL',-1.55,0,.3);set('thighR',-1.55,0,-.3);set('shinL',1.55);set('shinR',1.55);set('footL',-.1);set('footR',-.1);arm('L',-1.25,.12,.42);arm('R',-1.25,.12,.42);set('neck',-.32);fist('L',.9);fist('R',.9)}
    else if(st=='stand'){set('root',.05);set('thighL',-.35,0,.08);set('shinL',.45);set('thighR',.12,0,-.08);set('shinR',.2);arm('L',-.95,.05,.75);arm('R',-.95,.05,.75);fist('L',.8);fist('R',.8)}
    else if(st=='down'){rp=0;set('root',-1.5);arm('L',-.4,.9,.4);arm('R',.0,1.1,.7);set('thighL',-.1,0,.18);set('thighR',-.35,0,-.14);set('shinL',.2);set('shinR',.6);set('head',0,.6);rate=7;ryw=1}
    else if(st=='knees'){set('thighL',-.12,0,.12);set('thighR',-.12,0,-.12);set('shinL',1.6);set('shinR',1.6);set('footL',.7);set('footR',.7);arm('L',.35,.35,1.0);arm('R',.35,.35,1.0);set('neck',.35)}
    else if(st=='cower'){set('root',.35);set('thighL',-1.2);set('thighR',-1.0);set('shinL',1.9);set('shinR',1.7);arm('L',-2.3,.1,1.9);arm('R',-2.3,.1,1.9);set('neck',.4)}
    else if(st=='dance'){const b=t*6.8,q=Math.sin(b),h=Math.sin(b/2);set('root',.04,h*.35,q*.09);set('spine1',0,-h*.2,-q*.12);set('chest',.03,h*.1,-q*.05);set('thighL',-.28-Math.max(0,q)*.35,0,.1);set('thighR',-.28-Math.max(0,-q)*.35,0,-.1);set('shinL',.45+Math.max(0,q)*.6);set('shinR',.45+Math.max(0,-q)*.6);const u=Math.sin(t*.8+this.ph)>0;if(u){arm('L',-2.5+q*.25,.35,.7);arm('R',-2.5-q*.25,.35,.7)}else{arm('L',-1+q*.5,.35,1.4);arm('R',-1-q*.5,.35,1.4)}set('head',.1*q,h*.3)}
    else if(st=='hands'){arm('L',-2.75,.25,.55);arm('R',-2.75,.25,.55);set('thighL',-.02,0,.06);set('thighR',0,0,-.06)}
    else if(st=='keeper'){set('root',.32);set('thighL',-.75,0,.3);set('thighR',-.75,0,-.3);set('shinL',.95);set('shinR',.95);arm('L',-.8,.75,.5);arm('R',-.8,.75,.5);set('neck',-.3)}
    else if(st=='dive'){const g=s.steer||1;set('root',0,0,-1.15*g);arm('L',-2.9,.1,.1);arm('R',-2.9,.1,.1);set('thighL',-.2);set('shinL',.5);rate=20}
    if(s.talk){const q=Math.sin(t*4.3+this.ph),w=Math.sin(t*2.7);arm('R',-.75+q*.22,.12,1.2+w*.3);if(w>.1)arm('L',-.6-q*.2,.15,1.1);set('jaw',Math.max(0,Math.sin(t*15)*Math.sin(t*6.1))*.22+.03);set('head',q*.06,w*.14,q*.05)}
    if(s.guard){arm('L',-1.05,-.02,1.95);arm('R',-1.0,-.05,2.0);fist('L');fist('R');set('chest',.1,.18);set('spine1',.08,.12)}
    if(s.act){const a=s.act,k=a.t/a.d,b=Math.sin(Math.min(1,k)*Math.PI);rate=34;
      if(a.k=='jab'){arm('L',-1.0-.55*b,-.05,1.95*(1-b)+.08);arm('R',-.95,-.05,2);fist('L');fist('R');set('chest',.1,-.45*b);set('spine2',.05,-.3*b)}
      if(a.k=='cross'){arm('R',-1.0-.55*b,-.05,1.95*(1-b)+.08);arm('L',-.95,-.05,2);fist('L');fist('R');set('chest',.1,.6*b);set('spine2',.05,.4*b)}
      if(a.k=='kick'){set('root',-.28*b,.5*b);set('thighR',-1.75*b);set('shinR',1.4*Math.sin(k*6.28)*(k<.5?1:-1)*.6+.1);set('thighL',.08);set('shinL',.2);arm('L',-.9,.5,1.4);arm('R',.4,.5,1)}
      if(a.k=='swing'){arm('R',-2.7+2.6*k,.2,.7-.5*k);arm('L',-1.6+1.2*k,-.2,1);fist('R');fist('L');set('chest',.05+.3*k,-.6+1.2*k);set('spine1',.12*k,-.2+.4*k)}
      if(a.k=='throw'){arm('R',-3.1+2.4*k,.15,1.2*(1-k));set('chest',.2*k,-.5+.9*k)}
      if(a.k=='hit'){set('chest',-.35*b,.4*b);set('neck',-.4*b);set('root',-.15*b);arm('L',-.7,.4,1.2);arm('R',-.5,.5,1.2)}
      if(a.k=='shot'){}}
    if(s.aim){const p=s.pitch||0,rc=s.recoil||0;rate=26;if(s.aim==1){arm('R',-1.5+p-rc*.35,-.18,.06+rc*.2);arm('L',-1.42+p,-.52,.32);fist('R');fist('L',.8);set('chest',0,-.08)}else{arm('R',-1.2+p-rc*.12,.1,1.0);arm('L',-1.38+p,-.62,.5);fist('R');fist('L',.7);set('chest',0,-.42);set('neck',0,.25);set('head',.1,.15,-.12)}}
    if(s.leanz)E[0].z+=s.leanz;
    const d=this.d,f=1-Math.exp(-rate*dt);
    for(let i=0;i<this.bones.length;i++){tmpQ.setFromEuler(E[i]);this.a[i].slerp(tmpQ,f);const p=H.par[i];if(p<0)this.bones[i].quaternion.copy(this.a[i]).multiply(d.pre[i]);else this.bones[i].quaternion.copy(d.ipre[p]).multiply(this.a[i]).multiply(d.pre[i])}
    const by=d.off[0].y;let y=by+rp;if(st=='down')y=.16+d.belly*.35;if(st=='knees')y=by*.56;if(st=='cower')y=by*.55;if(st=='sit'||st=='row'||st=='ride')y=0.02;if(st=='keeper')y=by*.86;if(st=='dance')y=by*.965+Math.abs(Math.sin(t*6.8))*.02;if(st=='swim')y=by*.0+(sp>.4?.0:-.35)+.0;
    this.bones[0].position.y+=(y-this.bones[0].position.y)*Math.min(1,dt*(st=='down'?8:18));
    if(this.capeM)this.capeM.rotation.x=.08+Math.min(.7,sp*.08)+Math.sin(t*3+sp)*.03;
  }
  dispose(){this.root.removeFromParent();this.sk.dispose()}
}
let PIDX={};export function idxInit(){H.bones.forEach((b,i)=>PIDX[b]=i)}
