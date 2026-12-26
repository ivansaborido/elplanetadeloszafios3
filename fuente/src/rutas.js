// Rutas a pie por Guadalcacín con Recast: la gente rodea las casas en vez de chocarse con ellas.
import {init,importNavMesh,NavMeshQuery} from 'recast-navigation';import {unzlibSync} from 'fflate';
let q=null,cupo=0;const EXT={x:2.5,y:4,z:2.5};export const activa=()=>!!q;export const nueva=()=>{cupo=4};
const R={x0:-1440,x1:-430,z0:302,z1:1312};const dentro=(x,z)=>x>R.x0&&x<R.x1&&z>R.z0&&z<R.z1;
export async function iniciar(){try{const d=unzlibSync(Uint8Array.from(atob(window.ASSETS.nav),c=>c.charCodeAt(0)));delete window.ASSETS.nav;await init();const {navMesh}=importNavMesh(d);if(!navMesh)throw Error('malla vacía');q=new NavMeshQuery(navMesh,{maxNodes:4096})}catch(e){console.warn('Sin rutas Recast, siguen las de siempre:',e);q=null}return!!q}
export function camino(a,b){if(!q)return null;const r=q.computePath({x:a.x,y:4.1,z:a.z},{x:b.x,y:4.1,z:b.z},{halfExtents:EXT});return r.success&&r.path.length>1?r.path:null}
export function cerca(x,z){if(!q||!dentro(x,z))return null;const r=q.findClosestPoint({x,y:4.1,z},{halfExtents:{x:6,y:4,z:6}});return r.success?r.point:null}
// siguiente esquina hacia (x,z), o el propio destino si no hace falta rodear nada
export function guia(a,x,z,t){const p=a.pos,D=Math.hypot(x-p.x,z-p.z);if(!q||D<2||p.y>6.2||!dentro(p.x,p.z)||!dentro(x,z))return[x,z];let n=a.nv;
  if(!n||Math.hypot(n.x-x,n.z-z)>Math.max(1.2,D*.12)||t-n.t>6||(a.blk&&t-n.t>1)){if(cupo<=0&&!n)return[x,z];if(cupo>0){cupo--;const c=camino(p,{x,z});n=a.nv={x,z,t,c,i:1}}}
  if(!n.c)return[x,z];while(n.i<n.c.length&&Math.hypot(n.c[n.i].x-p.x,n.c[n.i].z-p.z)<.55)n.i++;const k=n.c[n.i];return k?[k.x,k.z]:[x,z]}
