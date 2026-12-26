import * as THREE from 'three';
import * as X from './tex.js';import GD from './guada.json';import {rnd,rr,pick,seed} from './tex.js';
const V3=THREE.Vector3;
export const M=(x,y)=>[(x-512)*2,(y-768)*2];
const mp=a=>a.map(p=>M(p[0],p[1]));
export const LAND=[
 mp([[285,115],[255,135],[245,200],[215,255],[160,305],[120,350],[112,400],[130,470],[185,550],[250,590],[280,640],[292,700],[294,810],[290,900],[275,1000],[272,1100],[285,1190],[335,1260],[360,1340],[420,1400],[480,1460],[530,1482],[560,1470],[590,1400],[625,1330],[645,1270],[690,1190],[700,1130],[700,1050],[708,990],[698,930],[725,875],[790,860],[822,800],[850,695],[905,610],[960,520],[985,400],[975,340],[920,295],[860,285],[770,215],[700,235],[640,222],[580,238],[510,202],[410,203],[350,165]]),
 mp([[820,1045],[845,1085],[885,1145],[890,1215],[925,1245],[935,1330],[930,1420],[880,1440],[800,1445],[740,1430],[695,1395],[682,1350],[700,1290],[730,1200],[760,1120],[795,1080]]),
 mp([[90,725],[130,730],[175,765],[165,805],[135,860],[105,885],[100,840],[72,805],[80,765]]),
 [[-1520,330],[-1440,262],[-1240,276],[-1020,262],[-800,272],[-640,300],[-480,420],[-330,560],[-330,900],[-300,1120],[-330,1330],[-520,1372],[-760,1350],[-1000,1378],[-1260,1356],[-1470,1372],[-1530,1230],[-1505,980],[-1535,700]]];
export const PX=-1010,PZ=850;let urbF=null;export const setUrb=f=>urbF=f;export const urb=(x,z)=>urbF?urbF(x,z):false;
export const RIV=[
 [[275,250],[280,300],[325,325],[350,345],[430,340],[470,315],[520,308],[570,320],[598,350],[597,395],[570,430],[515,490],[478,555],[470,610],[495,655],[530,690],[537,760],[540,805],[565,818],[570,860],[588,905],[592,942],[590,1000],[583,1080],[600,1140],[625,1220],[645,1290],[665,1320]],
 [[470,600],[445,680],[415,765],[440,830],[460,900],[470,960],[520,1020],[575,1070],[585,1085]],
 [[278,500],[305,540],[312,585],[345,635],[430,645],[490,665]]].map(mp);
const REG={mamazonia:mp([[285,115],[350,165],[305,190],[365,250],[375,320],[430,342],[402,370],[408,440],[375,560],[372,670],[300,810],[60,800],[60,300],[240,100]]),jubilandia:mp([[350,165],[1010,150],[1010,650],[855,695],[710,600],[640,440],[580,405],[430,342],[375,320],[365,250],[305,190]]),mistery:mp([[200,810],[300,812],[430,835],[500,882],[600,920],[665,990],[712,1000],[715,1200],[620,1520],[200,1500]])};
export const RNAME={mamazonia:'Reino de Mamazonia',jubilandia:'Reino de Jubilandia',mistery:'Reino de Mistery',guada:'Guadalcacín',lavalandia:'Reino de Lavalandia',cerealia:'Reino de Cerealia',isla:'Isla de los Endebles',atolon:'Atolón de los Enamorados',mar:'Calzón Sea'};
export const ATOL=M(162,638);
const inP=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const sdP=(p,x,z,cl=1)=>{let d=1e18;for(let i=cl?0:1,n=p.length;i<n;i++){const a=p[(i-1+n)%n],b=p[i],ex=b[0]-a[0],ez=b[1]-a[1],wx=x-a[0],wz=z-a[1],t=Math.max(0,Math.min(1,(wx*ex+wz*ez)/(ex*ex+ez*ez))),dx=wx-ex*t,dz=wz-ez*t;d=Math.min(d,dx*dx+dz*dz)}return Math.sqrt(d)};
export function region(x,z){if(Math.hypot(x-ATOL[0],z-ATOL[1])<120)return'atolon';if(inP(LAND[1],x,z))return'cerealia';if(inP(LAND[2],x,z))return'isla';if(!inP(LAND[0],x,z))return inP(LAND[3],x,z)?'guada':'mar';for(const k in REG)if(inP(REG[k],x,z))return k;return'lavalandia'}
// ruido
const P=new Uint8Array(512);{let s=9;const a=[...Array(256).keys()];for(let i=255;i>0;i--){s=(s*16807)%2147483647;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)P[i]=a[i&255]}
const n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>P[P[a&255]+(b&255)]/255;return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v};
export const fbm=(x,y,o=4)=>{let v=0,a=.5;for(let i=0;i<o;i++){v+=a*n2(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return v};
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
// ---- lugares
export const L={};const place=(k,x,y,n)=>{const p=M(x,y);L[k]={x:p[0],z:p[1],n}};
L.town={x:PX-27,z:PZ-30,n:'Guadalcacín'};place('cortijo',556,1172,'Cortijo de Lily');L.jardin={x:PX+(930-700)*.5984,z:PZ+(214-900)*.5984,n:'Jardín de los Caídos'};place('casatono',612,1312,'Casa de Toño');place('hacienda',645,985,'Hacienda del Patrón');place('catedral',645,985,'La Catedral');place('charca',592,942,'La Charca');place('aeropuerto',352,878,'Aeropuerto BdE');place('ensaimada',345,1010,'La Ensaimada Caliente');place('campamento',470,1255,'Patrulla Malina');place('chabolo',492,790,'Mundo Chabolo');place('castillo',575,625,'Castillo Real');place('capital',640,715,'Lavalandia');place('jubilandia',660,345,'Jubilandia City');place('pelito',240,268,'Aldea de Pelito');place('anacardo',262,560,'Monte Anacardo');place('atolon',162,638,'Atolón');place('isla',118,790,'Isla de los Endebles');place('cerealia',735,1325,'Cerealia City');L.feria={x:-549,z:760,n:'Feria de Guadalcacín'};place('bosque',520,930,'Bosque de eucaliptos');place('minas',330,240,'Minas');L.mistery=L.town;
const PADS=[{k:'town',x:-938,z:810,hw:500,hd:498,y:3.9,b:34},...[['cortijo',42,46,5.2,26],['hacienda',74,92,5,26],['aeropuerto',150,44,4.4,30],['ensaimada',38,34,4.6,24],['campamento',36,30,4.6,22],['chabolo',44,40,4,22],['castillo',62,56,17,60],['capital',92,64,7,34],['jubilandia',104,82,7,34],['pelito',46,46,6,26],['cerealia',72,60,3.8,28],['feria',92,62,3.8,24],['casatono',20,17,2.3,16],['anacardo',30,30,5,24]].map(([k,hw,hd,y,b])=>({k,x:L[k].x,z:L[k].z,hw,hd,y,b}))];
// ---- red de carreteras
export const nodes={},edges=[];const N=(k,x,z)=>nodes[k]={k,x,z,e:[]};
GD.n.forEach((p,i)=>N('g'+i,PX+p[0],PZ+p[1]));
const pn=(k,x,y)=>{const p=M(x,y);N(k,p[0],p[1])};
pn('air',352,912);pn('m0',415,1120);pn('w1',303,1000);pn('w2',302,1120);pn('nor',408,985);pn('cor',545,1146);pn('cas',596,1296);pn('fer',415,1222);pn('camp',470,1226);pn('hac',664,1040);pn('hacN',672,930);pn('brS',628,1100);pn('chb',455,765);pn('chb2',520,775);pn('cap',640,752);pn('capN',640,676);pn('cst',612,626);pn('jS',660,392);pn('jW',620,345);pn('cj',521,1205);pn('cg',556,1202);pn('catN',645,1003);pn('cgt',577,663);pn('jN',660,298);pn('jE',718,345);pn('mam',430,395);pn('mam2',270,395);pn('pel',240,292);pn('ana',234,520);pn('c1',735,1292);pn('c2',776,1325);pn('c3',735,1358);pn('c4',694,1325);pn('cE',850,1250);pn('cE2',870,1360);pn('S1',415,1300);pn('S2',470,1400);pn('S3',345,1250);pn('jF',860,400);pn('jF2',830,560);
const E=(a,b,via=[],w=9,o={})=>{const A=nodes[a],B=nodes[b];const pts=[[A.x,A.z],...via.map(v=>M(v[0],v[1])),[B.x,B.z]];const e={a,b,w,o,pts:smooth(pts,o.st)};e.len=0;for(let i=1;i<e.pts.length;i++)e.len+=Math.hypot(e.pts[i][0]-e.pts[i-1][0],e.pts[i][1]-e.pts[i-1][1]);edges.push(e);A.e.push(e);B.e.push(e)};
function smooth(p,st){if(p.length<3){const [a,b]=p,n=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/4)),o=[];for(let i=0;i<=n;i++)o.push([mix(a[0],b[0],i/n),mix(a[1],b[1],i/n)]);return o}const c=new THREE.CatmullRomCurve3(p.map(q=>new V3(q[0],0,q[1])),false,'centripetal');const n=Math.round(c.getLength()/4);return c.getSpacedPoints(n).map(q=>[q.x,q.z])}
GD.e.forEach(([a,b,w,n,p])=>{const v=[];for(let i=2;i<p.length-2;i+=2)v.push([(PX+p[i])/2+512,(PZ+p[i+1])/2+768]);E('g'+a,'g'+b,v,w,{st:1,g:1,i:n})});
const gN=(x,y)=>{const X=PX+(x-700)*.5984,Z=PZ+(y-900)*.5984;let b,d=1e9;GD.n.forEach((p,i)=>{const q=Math.hypot(PX+p[0]-X,PZ+p[1]-Z);if(q<d){d=q;b='g'+i}});return b};
E(gN(1648,667),'w2',[],8);E(gN(1278,1571),'S3',[[205,1388],[268,1362],[318,1300]],8);E('w2','m0',[[355,1132]]);E('m0','S3',[[362,1190]]);
E('m0','nor',[[402,1010]]);E('nor','air',[[380,935]]);E('air','w1',[[315,935]]);E('w1','w2',[[298,1060]]);E('nor','chb',[[440,930],[462,860],[455,800]]);E('chb','chb2',[[485,760]]);E('chb2','cap',[[560,768],[600,762]]);
E('m0','cor',[[525,1130]]);E('cor','brS',[[580,1125]]);E('cor','cj',[[523,1172]]);E('cj','cas',[[534,1240],[566,1276]]);E('cj','cg',[[538,1206]],7);E('catN','hac',[[672,1012]],8);E('capN','cgt',[[612,670]],8);E('brS','hac',[[655,1075]]);E('hac','hacN',[[692,1000],[690,960]]);E('hacN','cap',[[690,880],[694,800]]);E('cap','capN',[[690,745],[694,690]]);E('capN','cst',[[630,650]]);E('cst','jS',[[618,560],[630,480]]);E('jS','jW',[[624,392]]);E('jS','jE',[[712,392]]);E('jE','jN',[[712,300]]);E('jN','jW',[[624,300]]);E('jW','mam',[[540,368],[480,380]]);E('mam','mam2',[[350,410]]);E('mam2','pel',[[246,350]],7);E('mam2','ana',[[236,450]],7);
E('m0','fer');E('fer','camp',[[445,1220]],8);E('fer','S1',[[362,1228],[360,1290]],8);E('S1','S2',[[430,1360]]);E('S2','cas',[[540,1390],[575,1335]]);E('S3','S1',[[372,1312]]);
E('c1','c2',[[775,1293]],8);E('c2','c3',[[775,1357]],8);E('c3','c4',[[695,1357]],8);E('c4','c1',[[695,1293]],8);E('c2','cE',[[820,1290]],8);E('cE','cE2',[[895,1300]],8);E('cE2','c3',[[800,1395]],8);E('jE','jF',[[790,350]]);E('jF','jF2',[[890,480]]);E('jF2','capN',[[740,640]]);

// ---- rejillas
const S=8,NX=337,NZ=393,X0=-1600,Z0=-1568;const HT=new Float32Array(NX*NZ),RD=new Float32Array(NX*NZ).fill(99);export const GRID={S,NX,NZ,X0,Z0,HT};
const RS=4,RNX=673,RNZ=785;const rD=new Float32Array(RNX*RNZ).fill(99),rY=new Float32Array(RNX*RNZ),rB=new Uint8Array(RNX*RNZ);
function rawH(x,z){let d=-1e9;for(const p of LAND){const s=sdP(p,x,z);d=Math.max(d,inP(p,x,z)?s:-s)}
  const ar=Math.hypot(x-ATOL[0],z-ATOL[1]),ang=Math.atan2(z-ATOL[1],x-ATOL[0]);if(ar<130){const gap=ss(.25,.55,Math.abs(ang-1.2));const w=16-Math.abs(ar-62)+fbm(x*.05,z*.05)*8;if(gap>.5)d=Math.max(d,w*.9);else d=Math.max(d,-6)}
  if(d<0)return -Math.min(16,.35-d*.13);
  const r=region(x,z);const am={mistery:9,lavalandia:17,mamazonia:20,jubilandia:22,cerealia:6,guada:5,isla:12,atolon:1}[r]||8;
  let h=1.1+Math.min(1,d/16)*2+ss(25,150,d)*(fbm(x*.0062+3,z*.0062)*am*1.5-am*.42);
  const m=M(300,185),md=Math.hypot((x-m[0])*.85,z-m[1]);h+=Math.pow(ss(210,0,md),1.35)*(105+75*Math.abs(fbm(x*.016,z*.016,5)-.5)*2.6)*ss(8,70,d);
  for(const [hx,hy,hh,hr] of[[820,300,42,150],[900,480,30,130],[760,520,26,120],[440,480,22,110],[330,1160,0,1],[620,860,0,1]])h+=ss(hr,0,Math.hypot(x-M(hx,hy)[0],z-M(hx,hy)[1]))*hh*(.7+fbm(x*.02,z*.02)*.6);
  if(r=='isla')h+=ss(60,0,Math.hypot(x-L.isla.x-10,z-L.isla.z+50))*24;
  return Math.max(1,h)}
const rivD=(x,z)=>{let d=1e9;for(const r of RIV)d=Math.min(d,sdP(r,x,z,0));return d};
export function genTerrain(){
  const RV=new Float32Array(NX*NZ);
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*S,z=Z0+j*S,k=j*NX+i;let h=rawH(x,z);for(const p of PADS){const dx=Math.max(0,Math.abs(x-p.x)-p.hw),dz=Math.max(0,Math.abs(z-p.z)-p.hd),d=Math.hypot(dx,dz);if(d<p.b)h=mix(p.y,h,ss(0,p.b,d))}HT[k]=h;RV[k]=(x>-900&&h>-3)?rivD(x,z):999}
  const cd=L.charca;
  // perfil de carreteras
  for(const e of edges){const n=e.pts.length;let y=e.pts.map(p=>Math.max(3.1,sample(HT,p[0],p[1])));const br=e.pts.map(p=>{const d=rivD(p[0],p[1]);return d<24?1:0});e.br=br;
    for(let i=0;i<n;i++)if(br[i])y[i]=Math.max(5.2,Math.min(y[i],7));
    if(!e.o.st){const a=nodes[e.a],b=nodes[e.b];for(let q=0;q<14;q++){const c=y.slice();for(let i=1;i<n-1;i++){if(br[i]){y[i]=Math.max(5.2,(c[i-1]+c[i]*2+c[i+1])/4);continue}y[i]=(c[i-1]+c[i]*2+c[i+1])/4}}}
    e.y=y}
  // nodos: misma altura
  for(const k in nodes){const nd=nodes[k];let s=0,c=0;for(const e of nd.e){s+=e.a==k?e.y[0]:e.y[e.y.length-1];c++}nd.y=k[0]=='g'?4:s/c}
  for(const e of edges){const n=e.y.length,A=nodes[e.a].y-e.y[0],B=nodes[e.b].y-e.y[n-1],q=Math.min(n-1,14);for(let i=0;i<n;i++){e.y[i]+=A*ss(q,0,i)+B*ss(q,0,n-1-i)}
    for(let i=0;i<n;i++){const [x,z]=e.pts[i],R=26,i0=Math.floor((x-R-X0)/S),j0=Math.floor((z-R-Z0)/S);
      if(!e.br[i])for(let j=j0;j<=j0+8;j++)for(let a=i0;a<=i0+8;a++){if(a<0||j<0||a>=NX||j>=NZ)continue;const d=Math.hypot(X0+a*S-x,Z0+j*S-z),k=j*NX+a;if(d<RD[k]){RD[k]=d;(genTerrain.y||(genTerrain.y=new Float32Array(NX*NZ)))[k]=e.y[i]}}
      const R2=e.w/2+3,a0=Math.floor((x-R2-X0)/RS),b0=Math.floor((z-R2-Z0)/RS),c=Math.ceil(R2*2/RS);for(let j=b0;j<=b0+c;j++)for(let a=a0;a<=a0+c;a++){if(a<0||j<0||a>=RNX||j>=RNZ)continue;const d=Math.hypot(X0+a*RS-x,Z0+j*RS-z)-e.w/2,k=j*RNX+a;if(d<rD[k]){rD[k]=d;rY[k]=e.y[i];rB[k]=e.br[i]}}}}
  const RYy=genTerrain.y;
  for(let k=0;k<HT.length;k++){if(RD[k]<26)HT[k]=mix(RYy[k]-.06,HT[k],ss(9,26,RD[k]));const d=RV[k];if(d<60&&HT[k]>-3){const x=X0+(k%NX)*S,z=Z0+Math.floor(k/NX)*S;const w=13+44*ss(75,20,Math.hypot(x-cd.x,(z-cd.z)*1.2));HT[k]=mix(-3.4,HT[k],ss(w,w+19,d))}}
  // muros de la charca: risco al norte
  for(let k=0;k<HT.length;k++){const x=X0+(k%NX)*S,z=Z0+Math.floor(k/NX)*S;}
  GRID.RV=RV}
function sample(A,x,z){const u=(x-X0)/S,v=(z-Z0)/S,i=Math.max(0,Math.min(NX-2,Math.floor(u))),j=Math.max(0,Math.min(NZ-2,Math.floor(v))),f=Math.max(0,Math.min(1,u-i)),g=Math.max(0,Math.min(1,v-j)),k=j*NX+i,a=A[k],b=A[k+1],c=A[k+NX],d=A[k+NX+1];return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g)}
export const terr=(x,z)=>x<X0||z<Z0||x>X0+S*(NX-1)||z>Z0+S*(NZ-1)?-14:sample(HT,x,z);
export const plats=[];// plataformas {x,z,hw,hd,c,s,y}
const pg=new Map(),cg=new Map();const CK=(x,z)=>((x+4000)>>5)*4096+((z+4000)>>5);
const reg=(g,o,r)=>{for(let x=o.x-r;x<=o.x+r+31;x+=32)for(let z=o.z-r;z<=o.z+r+31;z+=32){const k=CK(Math.min(x,o.x+r),Math.min(z,o.z+r));let a=g.get(k);if(!a)g.set(k,a=[]);if(!a.includes(o))a.push(o)}};
export function plat(x,z,w,d,y,rot=0,slope=0){const o={x,z,hw:w/2,hd:d/2,c:Math.cos(rot),s:Math.sin(rot),y,slope};plats.push(o);reg(pg,o,Math.hypot(w,d)/2);return o}
// suelo sin edificios y lista de sólidos por celda, para la física
export function suelo(x,z){let h=terr(x,z);if(h<4.12&&h>3&&urb(x,z))h=4.12;const i=Math.round((x-X0)/RS),j=Math.round((z-Z0)/RS);if(i>=0&&j>=0&&i<RNX&&j<RNZ){const k=j*RNX+i;if(rD[k]<.8)h=Math.max(h,rY[k]+.09)}return h}
export const solidosEn=(x,z)=>{const k=CK(x,z);return[...(cg.get(k)||[]).map(o=>[o,0]),...(pg.get(k)||[]).map(o=>[o,1])]};
export const todosSolidos=()=>[...new Set([...cg.values()].flat())];
export function ground(x,z,y=1e3){let h=terr(x,z);if(h<4.12&&h>3&&urb(x,z))h=4.12;const i=Math.round((x-X0)/RS),j=Math.round((z-Z0)/RS);if(i>=0&&j>=0&&i<RNX&&j<RNZ){const k=j*RNX+i;if(rD[k]<.8){const ry=rY[k]+.09;if(rB[k]){if(y>ry-2.2)h=Math.max(h,ry)}else h=Math.max(h,ry)}}
  const a=pg.get(CK(x,z));if(a)for(const o of a){const dx=x-o.x,dz=z-o.z,u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c;if(Math.abs(u)<=o.hw&&Math.abs(v)<=o.hd){const py=o.y+o.slope*v;if(y>py-1.1&&py>h)h=py}}
  const b=cg.get(CK(x,z));if(b)for(const o of b){if(y<o.y1-.5||o.y1<=h)continue;const dx=x-o.x,dz=z-o.z,u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c;if(Math.abs(u)<=o.hw&&Math.abs(v)<=o.hd)h=o.y1}
  return h}
export const onRoad=(x,z)=>{const i=Math.round((x-X0)/RS),j=Math.round((z-Z0)/RS);return i>=0&&j>=0&&i<RNX&&j<RNZ&&rD[j*RNX+i]<.5};
export function col(x,z,w,d,y0,y1,rot=0,tag){const o={x,z,hw:w/2,hd:d/2,c:Math.cos(rot),s:Math.sin(rot),y0,y1,tag};reg(cg,o,Math.hypot(w,d)/2+1);return o}
export const uncol=o=>{o.y0=1e6;o.y1=-1e6};
// empuja un círculo fuera de los sólidos; devuelve la normal si tocó
export function collide(p,r,y0,y1,out){let hit=null;const a=cg.get(CK(p.x,p.z));if(a)for(const o of a){if(y1<o.y0||y0>o.y1-.45)continue;const dx=p.x-o.x,dz=p.z-o.z,u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c,cu=Math.max(-o.hw,Math.min(o.hw,u)),cv=Math.max(-o.hd,Math.min(o.hd,v));let eu=u-cu,ev=v-cv,d=Math.hypot(eu,ev);if(d>=r)continue;let nu,nv,pen;if(d>1e-4){nu=eu/d;nv=ev/d;pen=r-d}else{const a1=o.hw-Math.abs(u),a2=o.hd-Math.abs(v);if(a1<a2){nu=Math.sign(u)||1;nv=0;pen=a1+r}else{nu=0;nv=Math.sign(v)||1;pen=a2+r}}
    const nx=nu*o.c+nv*o.s,nz=-nu*o.s+nv*o.c;p.x+=nx*pen;p.z+=nz*pen;hit={x:nx,z:nz,o}}return hit}
export function rayHit(ax,ay,az,bx,by,bz){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/1.2);for(let i=1;i<n;i++){const t=i/n,x=mix(ax,bx,t),y=mix(ay,by,t),z=mix(az,bz,t);if(terr(x,z)>y)return t;const a=cg.get(CK(x,z));if(a)for(const o of a){if(y<o.y0||y>o.y1)continue;const dx=x-o.x,dz=z-o.z;if(Math.abs(dx*o.c-dz*o.s)<=o.hw&&Math.abs(dx*o.s+dz*o.c)<=o.hd)return t}}return 1}
// ---- constructor de geometría fundida
export const MAT={};const CELL=230;const bk=new Map();
const tmpM=new THREE.Matrix4(),tq=new THREE.Quaternion(),tv=new V3(),ts=new V3();
function bucket(m,x,z){const k=m+'|'+Math.floor(x/CELL)+'|'+Math.floor(z/CELL);let b=bk.get(k);if(!b)bk.set(k,b={m,p:[],n:[],u:[],c:[],i:[]});return b}
const cc=new THREE.Color();
export function geo(m,g,mat,color='#fff',us=1,ox,oz){if(ox===undefined){ox=mat.elements[12];oz=mat.elements[14]}const b=bucket(m,ox,oz),o=b.p.length/3,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;cc.set(color);const nm=new THREE.Matrix3().getNormalMatrix(mat);for(let i=0;i<p.count;i++){tv.fromBufferAttribute(p,i).applyMatrix4(mat);b.p.push(tv.x,tv.y,tv.z);tv.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();b.n.push(tv.x,tv.y,tv.z);b.u.push(u?u.getX(i)*us:0,u?u.getY(i)*us:0);b.c.push(cc.r,cc.g,cc.b)}if(g.index)for(let i=0;i<g.index.count;i++)b.i.push(o+g.index.getX(i));else for(let i=0;i<p.count;i++)b.i.push(o+i)}
export const TR=(x,y,z,ry=0,sx=1,sy=1,sz=1,rx=0,rz=0)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new V3(sx,sy,sz));
// caja con uv en metros (us = metros por textura). y = base
export function box(m,x,y,z,w,h,d,ry=0,o={}){const b=bucket(m,x,z),us=o.us||4,uh=o.uh||us,uo=o.uo||0,vo=o.vo||0;const c=Math.cos(ry),s=Math.sin(ry);cc.set(o.c||'#fff');const hw=w/2,hd=d/2;
  const face=(a,nx,ny,nz,uw,uh_,mm)=>{const k=b.p.length/3;for(const q of a){b.p.push(x+q[0]*c+q[2]*s,y+q[1],z-q[0]*s+q[2]*c);b.n.push(nx*c+nz*s,ny,-nx*s+nz*c);b.c.push(cc.r,cc.g,cc.b)}b.u.push(uo,vo,uo+uw,vo,uo+uw,vo+uh_,uo,vo+uh_);b.i.push(k,k+1,k+2,k,k+2,k+3)};
  const T=o.t??0;// remate estrecho
  const tw=hw-T,td=hd-T;const U=w/us,Ud=d/us,V=h/uh;
  if(!o.no?.includes('f'))face([[-hw,0,hd],[hw,0,hd],[tw,h,td],[-tw,h,td]],0,0,1,U,V);
  if(!o.no?.includes('b'))face([[hw,0,-hd],[-hw,0,-hd],[-tw,h,-td],[tw,h,-td]],0,0,-1,U,V);
  if(!o.no?.includes('r'))face([[hw,0,hd],[hw,0,-hd],[tw,h,-td],[tw,h,td]],1,0,0,Ud,V);
  if(!o.no?.includes('l'))face([[-hw,0,-hd],[-hw,0,hd],[-tw,h,td],[-tw,h,-td]],-1,0,0,Ud,V);
  if(!o.no?.includes('t'))face([[-tw,h,td],[tw,h,td],[tw,h,-td],[-tw,h,-td]],0,1,0,U,Ud);
  if(o.bot)face([[-hw,0,-hd],[hw,0,-hd],[hw,0,hd],[-hw,0,hd]],0,-1,0,U,Ud);
  if(o.col)col(x,z,w,d,y,y+h,ry,o.tag)}
export function quad(m,p,uv,color){const b=bucket(m,p[0][0],p[0][2]),k=b.p.length/3;const a=new V3(...p[0]),e=new V3(...p[1]).sub(a),f=new V3(...p[2]).sub(a),n=e.cross(f).normalize();cc.set(color||'#fff');p.forEach((q,i)=>{b.p.push(...q);b.n.push(n.x,n.y,n.z);b.u.push(...(uv?uv[i]:[[0,0],[1,0],[1,1],[0,1]][i]));b.c.push(cc.r,cc.g,cc.b)});b.i.push(k,k+1,k+2,k,k+2,k+3)}
const CYL=new THREE.CylinderGeometry(1,1,1,14),CYL6=new THREE.CylinderGeometry(1,1,1,7),SPH=new THREE.SphereGeometry(1,14,10),CONE=new THREE.ConeGeometry(1,1,18);
export const cyl=(m,x,y,z,r,h,o={})=>{geo(m,o.lo?CYL6:CYL,TR(x,y+h/2,z,o.ry||0,r,h,o.rz2||r,o.rx||0,o.rz||0),o.c,o.us||1);if(o.col)col(x,z,r*1.8,r*1.8,y,y+h)};
export const cone=(m,x,y,z,r,h,o={})=>geo(m,CONE,TR(x,y+h/2,z,0,r,h,r),o.c,o.us||1);
export const sph=(m,x,y,z,r,o={})=>geo(m,SPH,TR(x,y,z,0,r*(o.sx||1),r*(o.sy||1),r*(o.sz||1)),o.c,o.us||1);
// tejado a dos/cuatro aguas
export function hip(m,x,y,z,w,d,h,ry=0,ov=.5){const c=Math.cos(ry),s=Math.sin(ry),hw=w/2+ov,hd=d/2+ov,R=Math.max(0,(w>=d?hw-hd:0)),Rz=Math.max(0,(d>w?hd-hw:0));const W=(a,b,q)=>[x+a*c+q*s,y+b,z-a*s+q*c];const sl=Math.hypot(Math.min(hw,hd),h)/3;
  quad(m,[W(-hw,0,hd),W(hw,0,hd),W(R,h,Rz),W(-R,h,Rz)],[[0,0],[2*hw/3,0],[(hw+R)/3,sl],[(hw-R)/3,sl]]);quad(m,[W(hw,0,-hd),W(-hw,0,-hd),W(-R,h,-Rz),W(R,h,-Rz)],[[0,0],[2*hw/3,0],[(hw+R)/3,sl],[(hw-R)/3,sl]]);
  quad(m,[W(hw,0,hd),W(hw,0,-hd),W(R,h,-Rz),W(R,h,Rz)],[[0,0],[2*hd/3,0],[(hd+Rz)/3,sl],[(hd-Rz)/3,sl]]);quad(m,[W(-hw,0,-hd),W(-hw,0,hd),W(-R,h,Rz),W(-R,h,-Rz)],[[0,0],[2*hd/3,0],[(hd+Rz)/3,sl],[(hd-Rz)/3,sl]])}
export function flush(scene){for(const b of bk.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.setIndex(b.p.length/3>65535?new THREE.Uint32BufferAttribute(b.i,1):new THREE.Uint16BufferAttribute(b.i,1));g.computeBoundingSphere();const m=new THREE.Mesh(g,MAT[b.m]);m.castShadow=!MAT[b.m].userData.noShadow;m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)}bk.clear()}
export const NIGHT=[];// materiales que se encienden
export const FX={upd:[]};
export function materials(){seed(5);const S_=(k,c,n,r=.9,mt=0,o={})=>{MAT[k]=new THREE.MeshStandardMaterial({map:X.tex(c),normalMap:n?X.normalFrom(c,n):null,roughness:r,metalness:mt,vertexColors:true,...o})};
  const [w1,wg]=X.canvas(256);const wall=X.noiseCanvas(256,6,4,v=>{const q=238+v*18;return[q,q*.985,q*.95]});
  S_('wall',wall,1.2,.9);S_('stone',X.stoneTex(),2.2,.92);S_('roof',X.roofTex(),2.2,.8);S_('wood',X.woodTex(),1.4,.75);S_('tin',X.metalTex(),1.5,.55,.55);S_('pave',X.paveTex(),1.5,.85);S_('cobble',X.cobbleTex(),2.4,.85);S_('asph',X.asphaltTex(),1.2,.92);S_('rock',X.rockTex(),3,.95);
  MAT.plain=new THREE.MeshStandardMaterial({roughness:.7,vertexColors:true});MAT.metal=new THREE.MeshStandardMaterial({roughness:.35,metalness:.85,vertexColors:true});MAT.gold=new THREE.MeshStandardMaterial({color:'#ffcb52',roughness:.28,metalness:1,vertexColors:true});
  MAT.glass=new THREE.MeshStandardMaterial({color:'#5f7f92',roughness:.06,metalness:.9,vertexColors:true});MAT.glow=new THREE.MeshStandardMaterial({color:'#000',emissive:'#fff',emissiveIntensity:1.5,vertexColors:true});MAT.glow.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=vColor.rgb;')};MAT.glow.userData.noShadow=1;
  MAT.lamp=MAT.glow.clone();MAT.lamp.onBeforeCompile=MAT.glow.onBeforeCompile;MAT.lamp.emissiveIntensity=0;MAT.lamp.userData={noShadow:1,n:3.2};NIGHT.push(MAT.lamp);
  const F=(k,o)=>{const m=X.facade(o);m.userData.n=1.25;MAT[k]=m;NIGHT.push(m)};
  F('f1',{wall:[244,240,230],w:.36,h:.56,y:.2,sash:'#5a4632',bars:1,pots:1,band:'#d8a93a'});F('f2',{wall:[226,196,140],w:.34,h:.6,y:.18,sash:'#efe9dc',shut:'#3d6b52',frame:'#f1ebdd',band:'#f4eee0'});F('f3',{wall:[198,122,92],w:.5,h:.44,y:.26,sash:'#e9e6e0',blind:1,ac:1,band:'#e7dccb'});F('f4',{wall:[222,222,216],w:.62,h:.46,y:.24,sash:'#3a3f46',blind:1,ac:1,band:'#9aa0a4'});F('f5',{wall:[168,192,204],w:.34,h:.58,y:.2,sash:'#fff',shut:'#2f4d6e',frame:'#fff',pots:1});
  MAT.shop=X.shops(['BAR MANTECA','LITRONAS NINA','PELUQUERÍA ESTRESY','CHURROS CANGRENAS','CASA KUKI MUEBLES','ESTANCO','PIKOLO','CACHIMBAS SAKY','FARMACIA','BICIS BLACKY','GIMNASIO VARY','INSECTOS FRANKY','PANADERÍA','ULTRAMARINOS TOÑO','LOTERÍA','LOS PATITOS']);MAT.shop.vertexColors=true;MAT.shop.userData.n=1.3;NIGHT.push(MAT.shop);
  MAT.f1.userData.st=1}
