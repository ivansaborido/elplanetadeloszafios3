// Genera a2/nav.bin: la malla por la que anda la gente en Guadalcacín.
// Uso (solo si cambias calles, edificios o mobiliario): python3 build.py game.html && node nav.mjs && python3 build.py salida.html
// Necesita Playwright y Chrome:  npm i --no-save playwright
import {chromium} from 'playwright';import {writeFileSync} from 'fs';import {deflateSync} from 'zlib';
import {init,exportNavMesh,NavMeshQuery} from 'recast-navigation';import {generateTiledNavMesh} from 'recast-navigation/generators';
const R={x0:-1440,x1:-430,z0:302,z1:1312},S=5,html=process.argv[2]||new URL('./game.html',import.meta.url).pathname;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();await p.addInitScript(()=>{window.TEST=1});await p.goto('file://'+html);await p.waitForFunction('window.READY',null,{timeout:240000});
const d=await p.evaluate(({R,S})=>{const W=API.W,H=[];const n=(R.x1-R.x0)/S;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)H.push(+W.suelo(R.x0+i*S,R.z0+j*S).toFixed(2));return{n,H,B:W.todosSolidos().filter(o=>o.y1>o.y0&&o.x>R.x0&&o.x<R.x1&&o.z>R.z0&&o.z<R.z1&&o.y0<5.2&&o.y1>4.55).map(o=>[o.x,o.z,o.hw,o.hd,o.c,o.s,o.y1])}},{R,S});await b.close();
await init();const P=[],I=[];for(let j=0;j<=d.n;j++)for(let i=0;i<=d.n;i++)P.push(R.x0+i*S,Math.min(4.15,Math.max(3.4,d.H[j*(d.n+1)+i])),R.z0+j*S);
for(let j=0;j<d.n;j++)for(let i=0;i<d.n;i++){const a=j*(d.n+1)+i,c=a+d.n+1;I.push(a,c,a+1,a+1,c,c+1)}
for(const [x,z,hw,hd,c,s] of d.B){const o=P.length/3,q=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]];for(const y of[3,7])for(const [u,v] of q)P.push(x+u*c+v*s,y,z-u*s+v*c);P.push(x,7+3*Math.max(hw,hd),z);for(let i=0;i<4;i++){const j=(i+1)%4;I.push(o+i,o+4+i,o+j,o+j,o+4+i,o+4+j,o+4+i,o+8,o+4+j)}}
const cs=.3,r=generateTiledNavMesh(P,I,{cs,ch:.2,tileSize:128,walkableRadius:2,walkableHeight:9,walkableClimb:3,walkableSlopeAngle:45,maxEdgeLen:0,maxSimplificationError:1.6,minRegionArea:60,mergeRegionArea:60,maxVertsPerPoly:6,detailSampleDist:12,detailSampleMaxError:1});
if(!r.success)throw Error(r.error);const bin=exportNavMesh(r.navMesh);writeFileSync(new URL('./a2/nav.bin',import.meta.url),deflateSync(bin,{level:9}));
const q=new NavMeshQuery(r.navMesh,{maxNodes:4096}),E={x:3,y:4,z:3};let ok=0,t=performance.now();for(let i=0;i<200;i++){const f=()=>({x:-1200+Math.random()*350,y:4,z:600+Math.random()*350});const c=q.computePath(f(),f(),{halfExtents:E});if(c.success&&c.path.length>1)ok++}
console.log('obstáculos',d.B.length,'· malla',(bin.length/1024|0)+' KB · comprimida',(deflateSync(bin).length/1024|0)+' KB · rutas',ok+'/200 ·',((performance.now()-t)/200).toFixed(2)+' ms');
