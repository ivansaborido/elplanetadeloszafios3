import sys,json,struct,os,numpy as np,cv2
sys.path.insert(0,'/home/claude/ext');import ogre
V='/home/claude/ext/v2/';S=V+'sr/data/';O='/home/claude/game/a2/'
for f in os.listdir(O):os.remove(O+f)
def rd(p,a=False):
    im=cv2.imread(p,cv2.IMREAD_UNCHANGED if a else 1);assert im is not None,p;return im
def wr(n,im,q=80):cv2.imwrite(O+n+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])
def norm(im,mean,k=1,sat=1):
    f=im.astype(np.float32);g=f.mean(2,keepdims=True);f=g+(f-g)*sat;m=f.mean((0,1));t=np.array(mean[::-1],np.float32);sm=cv2.resize(f,(64,64),interpolation=cv2.INTER_AREA);low=cv2.resize(cv2.GaussianBlur(np.tile(sm,(3,3,1)),(0,0),9)[63:129,63:129],None,fx=im.shape[0]/64,fy=im.shape[0]/64,interpolation=cv2.INTER_CUBIC);o_=im.shape[0]//64;low=low[o_:o_+im.shape[0],o_:o_+im.shape[0]]
    f=(f-low*.7-m*.3)*k*(t/m)+t;return np.clip(f,0,255).astype(np.uint8)
R=lambda im,n:cv2.resize(im,(n,n),interpolation=cv2.INTER_AREA)
T=S+'textures/terrain/';P=V+'pc/examples/assets/textures/'
wr('g_grass',norm(R(rd(T+'savanna_dry_d.jpg'),1024),(118,122,62),1.15,.8));wr('g_dirt',norm(R(rd(P+'terrain/rocky_trail_diff_1k.jpg') if os.path.exists(P+'terrain/rocky_trail_diff_1k.jpg') else rd(T+'ground_dry_d.jpg'),1024),(160,138,106),1,.7))
wr('g_rock',norm(R(rd(P+'terrain/rock_face_03_diff_1k.jpg'),1024),(152,140,124),1.1,.7));wr('g_sand',norm(R(rd(T+'island_sand_d.jpg'),1024),(216,196,156),1.2,.8))
wr('g_asph',norm(R(rd(V+'babylon/meshes/TrafficCone/asphalt_02_diff_1k.jpg'),1024),(84,84,86),1.1,.6));wr('g_stone',norm(R(rd(P+'bricks076a/color.webp'),1024),(168,156,134),1,.8))
wr('g_cliff',norm(R(rd(T+'mntn_white_d.jpg'),512),(170,160,145),.8,.3))
for n,f in dict(day='day_clouds_09',noon='day_clouds_07',eve='evening_01_orange',dusk='evening_02_dark',night='night_01_clear_blue').items():
    im=cv2.resize(rd(S+'textures/skies/'+f+'.jpg'),(4096,1024),interpolation=cv2.INTER_AREA);wr('s_'+n,im,84)
wr('g_pave',norm(R(rd(T+'space_m_concrete_d.jpg'),1024),(172,162,146),1.15,.4))
wn=rd(V+'threejs/examples/textures/waternormals.jpg');wr('w_n',R(wn,512),88)
# ---- mallas
H={'tree':{},'car':{}};BUF=bytearray()
def put(a):
    while len(BUF)%4:BUF.append(0)
    o=len(BUF);BUF.extend(a.tobytes());return[o,int(a.size)]
def simp(ix,p,n):
    import subprocess;open('/tmp/s_i','wb').write(ix.astype(np.uint32).tobytes());open('/tmp/s_p','wb').write(p.astype(np.float32).tobytes())
    subprocess.run(['node','/home/claude/game/simp2.mjs',str(n)],check=True);return np.frombuffer(open('/tmp/s_o','rb').read(),np.uint32).reshape(-1,3)
def part(m,lod,tex,flip=1,mx=0):
    ix=m['lods'][min(lod,len(m['lods'])-1)];ix=simp(ix,m['p'],4200) if len(ix)>7500 else ix;ix=simp(ix,m['p'],mx) if mx and len(ix)>mx else ix;u,inv=np.unique(ix.ravel(),return_inverse=True);p=m['p'][u].copy();n=m['n'][u].copy();uv=m['uv'][u];uv=uv.copy()
    q=float(np.abs(p).max())/32000;w=max(1,float(np.abs(uv).max()));return dict(t=tex,q=q,w=w/32000,p=put((p/q).round().astype(np.int16)),n=put(np.clip((n/np.maximum(1e-6,np.linalg.norm(n,axis=1,keepdims=True))*127).round(),-127,127).astype(np.int8)),u=put((uv/w*32000).round().astype(np.int16)),i=put(inv.astype(np.uint16 if len(u)<65536 else np.uint32)),b=int(len(u)>=65536))
M=S+'models/trees/';done=set()
def tex(p,n,sz=512,a=False,**k):
    if n in done:return n
    done.add(n);im=rd(p,a);im=cv2.resize(im,(sz,sz),interpolation=cv2.INTER_AREA)
    if a and im.shape[2]==4:# rellena color bajo el alfa
        al=im[...,3:].astype(np.float32)/255;c=im[...,:3].astype(np.float32);b=c*al;w=al.copy()
        for s in(2,6,20,60):
            bb=cv2.GaussianBlur(b,(0,0),s);ww=cv2.GaussianBlur(w,(0,0),s)[...,None] if w.ndim==2 or w.shape[2]==1 else cv2.GaussianBlur(w,(0,0),s);f=bb/np.maximum(ww,1e-4);c=np.where(al>.5,c,np.where(ww>.02,f,c)) if s==2 else np.where((al>.5)|(ww<.02),c,c)
        im=np.dstack([np.clip(c,0,255),im[...,3]]).astype(np.uint8)
    wr(n,im,82);return n
def tree(name,mesh,mats,lods):
    ps=[]
    for m in ogre.mesh(M+mesh+'.mesh' if '/' not in mesh else S+'models/'+mesh+'.mesh'):
        k=m['m']
        if k not in mats:print('  sin material',mesh,k,len(m['ix']));continue
        f,al=mats[k];ps.append({**part(m,lods.get(k,0),tex((M if '/' not in f else S+'models/')+f,'t_'+f.split('/')[-1].split('.')[0].replace(' ','_'),512,al)),'a':int(al)})
    H['tree'][name]=ps;print(name,[p['i'][1]//3 for p in ps])
tree('palm','palm_date',{'palm_date_trunk':('palm_date.jpg',0),'palm_date_stem':('palm_date_stem.png',1),'palm_date_leaves':('palm_date_leaf.png',1)},{'palm_date_trunk':1,'palm_date_stem':3})
O1={'oak_bark':('oak_bark.jpg',0),'oak_leaves':('oak_leaves.png',1)};tree('oak','oak2',O1,{'oak_bark':2})
E1={'elm_bark':('elm_bark.jpg',0),'elm_leaves':('elm_leaves.png',1)};tree('elm','elm1',E1,{'elm_bark':2})
tree('jungle','jungle4_mango',{m['m']:(('jungle4_leaves.png',1) if 'lea' in m['m'] else ('jungle4_bark.jpg',0)) for m in ogre.mesh(M+'jungle4_mango.mesh')},{'jungle4_trunk':2})
tree('trop','bush/plant_tropical',{'plant_tropical':('bush/plant_tropical_m.png',1)},{})
# hierba
for i,n in enumerate(['grass12y-','grass5','grass18s']):
    im=rd(S+'textures/grass/'+n+'.png',True);c_=im[...,:3].astype(np.float32);mk=im[...,3]>100;m_=c_[mk].mean(0);im[...,:3]=np.clip(c_*(np.array([110,165,160])/m_),0,255);wr('b_%d'%i,cv2.resize(im,(256,256),interpolation=cv2.INTER_AREA),84)
# ---- coches
import re
def car(name,c,lod,wt,rear=None,**k):
    txt=open(S+f'carsim/normal/cars/{c}.car').read();W={}
    for a,b in re.findall(r'\[ *wheel-(\w\w) *\][^\[]*?position *= *([-\d., ]+)',txt):W[a]=[float(x) for x in b.split(',')]
    r={'w':W,'p':{}}
    for part_,f in dict(body='body',glass='glass',inter='interior').items():
        for m in ogre.mesh(S+f'cars/{c}/{c}_{f}.mesh'):r['p'].setdefault(part_,[]).append(part(m,lod[part_],None))
    fs=[f for f in os.listdir(S+f'cars/{c}') if 'wheel' in f];fr=[f for f in fs if 'rear' not in f][0];rr=[f for f in fs if 'rear' in f] or [fr]
    r['p']['wf']=[part(m,lod['wheel'],None) for m in ogre.mesh(S+f'cars/{c}/{fr}')];r['p']['wr']=[part(m,lod['wheel'],None) for m in ogre.mesh(S+f'cars/{c}/{rr[0]}')]
    F=lambda f,n:[part(max(ogre.mesh(S+f'cars/{c}/{c}_{f}.mesh'),key=lambda q:len(q['ix'])),9,None,mx=n)]
    r['far']=dict(body=F('body',900),inter=F('interior',700),glass=F('glass',150),wf=F(fr[len(c)+1:-5],130),wr=F(rr[0][len(c)+1:-5],130))
    ts=os.listdir(S+f'cars/{c}/textures');D=S+f'cars/{c}/textures/'
    def ao(n):
        im=rd(D+n);h=min(1024,im.shape[0]);return cv2.resize(im,(h,h),interpolation=cv2.INTER_AREA)
    b=ao(f'{c}_body_red.png') if f'{c}_body_red.png' in ts else np.full((4,4,3),255,np.uint8);wr(f'c_{name}_b',b,84) if b.shape[0]>16 else None;r['bt']=int(b.shape[0]>16);wr(f'c_{name}_i',ao(f'{c}_interior.png' if f'{c}_interior.png' in ts else f'{c}_diff.jpg'),84);wt=[t for t in ts if re.fullmatch(c+r'_(wheel|Tire|tire_diff|wheel_front)\.png',t)];wr(f'c_{name}_w',cv2.resize(ao(wt[0]),(512,512)),84);H['car'][name]=r
    print(name,W,{a:[q['i'][1]//3 for q in v] for a,v in r['p'].items()},wt,b.shape,b.mean((0,1)))
L=dict(body=1,glass=1,inter=3,wheel=3)
car('suv','LK4',L,1);car('goblin','YG',dict(body=4,glass=3,inter=4,wheel=4),1);car('truck','OT',dict(body=3,glass=0,inter=4,wheel=4),1)
h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open('/home/claude/game/a2/mesh.bin','wb').write(struct.pack('<I',len(h))+h+bytes(BUF));print('mallas',len(BUF)//1024,'KB; texturas',sum(os.path.getsize(O+f) for f in os.listdir(O) if f.endswith('webp'))//1024,'KB')
