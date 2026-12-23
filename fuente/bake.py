import re,json,os,struct,numpy as np,cv2,itertools
MH='/home/claude/ext/mh/makehuman/data/'
NP='/home/claude/ext/np/x_makehuman-data-0.0.2.tgz/package/public/data/'
OUT='/home/claude/game/assets/'; os.makedirs(OUT,exist_ok=True)
# ---------- base
V=[];VT=[];F=[];cur=None
for l in open(MH+'3dobjs/base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v':V.append([float(x) for x in p[1:4]])
    elif p[0]=='vt':VT.append([float(x) for x in p[1:3]])
    elif p[0]=='g':cur=p[1]
    elif p[0]=='f' and cur=='body':F.append([[int(a) for a in q.split('/')[:2]] for q in p[1:]])
V=np.array(V);NV=len(V)
def target(path):
    d=np.zeros((NV,3))
    for l in open(MH+'targets/'+path+'.target'):
        if l[0]=='#' or not l.strip():continue
        p=l.split();d[int(p[0])]=[float(x) for x in p[1:4]]
    return d
_c={}
def T(p):
    if p not in _c:_c[p]=target(p)
    return _c[p]
def lerp3(v,names):  # 0..1 with mid
    if v<.5:return {names[0]:1-2*v,names[1]:2*v}
    return {names[1]:2-2*v,names[2]:2*v-1}
def build(c):
    g=c.get('g','male');age=c.get('age',.3);mus=c.get('mus',.5);wt=c.get('wt',.5);h=c.get('h',.5)
    race=c.get('race','caucasian');P=V.copy()
    ag={'young':1-age,'old':age}
    mu=lerp3(mus,['minmuscle','averagemuscle','maxmuscle']);we=lerp3(wt,['minweight','averageweight','maxweight'])
    for a,aw in ag.items():
        if aw<=0:continue
        P+=aw*T(f'macrodetails/{race}-{g}-{a}')
        for m,mw in mu.items():
            for w,ww in we.items():
                k=aw*mw*ww
                if k<=0.001:continue
                P+=k*T(f'macrodetails/universal-{g}-{a}-{m}-{w}')
                if h>.5:P+=k*(2*h-1)*T(f'macrodetails/height/{g}-{a}-{m}-{w}-maxheight')
                if h<.5:P+=k*(1-2*h)*T(f'macrodetails/height/{g}-{a}-{m}-{w}-minheight')
    for t,w in c.get('t',{}).items():P+=w*T(t)
    return P
# ---------- characters
cast=json.load(open('/home/claude/game/cast.json'))
rng=np.random.RandomState(7)
FACE=['nose/nose-scale-vert-incr','nose/nose-scale-horiz-incr','nose/nose-hump-incr','nose/nose-point-up','nose/nose-point-down','nose/nose-width1-incr','head/head-fat-incr','head/head-square','head/head-oval','head/head-round','head/head-triangular','chin/chin-width-incr','chin/chin-prominent-incr','chin/chin-height-incr','cheek/l-cheek-volume-incr|cheek/r-cheek-volume-incr','mouth/mouth-scale-horiz-incr','mouth/mouth-upperlip-height-incr','eyes/l-eye-scale-decr|eyes/r-eye-scale-decr','ears/l-ear-scale-incr|ears/r-ear-scale-incr','forehead/forehead-scale-vert-incr','eyebrows/eyebrows-angle-down','eyebrows/eyebrows-trans-down']
def ok(t):return os.path.exists(MH+'targets/'+t+'.target')
for f in FACE:
    for q in f.split('|'):
        if not ok(q):print('MISSING',q)
FACE=[f for f in FACE if all(ok(q) for q in f.split('|'))]
bodies={}
for c in cast:
    b=c['body'];t=dict(b.get('t',{}))
    for f in rng.choice(FACE,6,replace=False):
        w=rng.uniform(.25,.7)
        for q in f.split('|'):t.setdefault(q,w)
    for q in list(t):
        if not ok(q):print('no target',q);t.pop(q)
    b['t']=t;P=build(b);bodies[c['id']]=P
    feet=P[:13380,1].min();print(c['id'],'altura %.2f m'%((P[:13380,1].max()-feet)/10))
# ---------- skeleton reduce
R=json.load(open(MH+'rigs/default.mhskel'));W=json.load(open(MH+'rigs/default_weights.mhw'))['weights']
B=['root','spine1','spine2','chest','neck','head','jaw']
for s in 'LR':B+=[x+s for x in ['clav','uarm','farm','hand','fingA','fingB','thumb','thigh','shin','foot','toe']]
PAR={'root':None,'spine1':'root','spine2':'spine1','chest':'spine2','neck':'chest','head':'neck','jaw':'head'}
HEADJ={'root':'root','spine1':'spine05','spine2':'spine03','chest':'spine02','neck':'neck01','head':'head','jaw':'jaw'}
for s in 'LR':
    PAR.update({'clav'+s:'chest','uarm'+s:'clav'+s,'farm'+s:'uarm'+s,'hand'+s:'farm'+s,'fingA'+s:'hand'+s,'fingB'+s:'fingA'+s,'thumb'+s:'hand'+s,'thigh'+s:'root','shin'+s:'thigh'+s,'foot'+s:'shin'+s,'toe'+s:'foot'+s})
    HEADJ.update({'clav'+s:'clavicle.'+s,'uarm'+s:'upperarm01.'+s,'farm'+s:'lowerarm01.'+s,'hand'+s:'wrist.'+s,'fingA'+s:'finger3-1.'+s,'fingB'+s:'finger3-2.'+s,'thumb'+s:'finger1-1.'+s,'thigh'+s:'upperleg01.'+s,'shin'+s:'lowerleg01.'+s,'foot'+s:'foot.'+s,'toe'+s:'toe1-1.'+s})
def mp(n):
    s=n[-1] if n[-2:] in('.L','.R') else '';k=n.split('.')[0]
    if k.startswith('finger1'):return 'thumb'+s
    if k.startswith('finger'):return ('fingA' if k[-1]=='1' else 'fingB')+s
    if k.startswith('metacarpal') or k=='wrist':return 'hand'+s
    for a,b in [('upperarm','uarm'),('lowerarm','farm'),('clavicle','clav'),('shoulder','clav'),('upperleg','thigh'),('lowerleg','shin'),('foot','foot'),('toe','toe'),('breast','chest')]:
        if k.startswith(a):return b+(s if b!='chest' else '')
    if k.startswith('pelvis') or k=='root':return 'root'
    if k in('spine05','spine04'):return 'spine1'
    if k=='spine03':return 'spine2'
    if k in('spine02','spine01'):return 'chest'
    if k.startswith('neck'):return 'neck'
    if k in('jaw','oris04','oris02','oris06','oris07','oris01') or k.startswith('tongue') or k in('special04',):
        return 'jaw' if k in('jaw','oris04','oris06','oris07','special04') or k.startswith('tongue') else 'head'
    return 'head'
WM=np.zeros((NV,len(B)))
for n,l in W.items():
    if n not in R['bones']:print('?',n);continue
    j=B.index(mp(n))
    for v,w in l:WM[v,j]+=w
WM[WM.sum(1)==0,0]=1;WM/=WM.sum(1,keepdims=True)
idx=np.argsort(-WM,1)[:,:4];ww=np.take_along_axis(WM,idx,1);ww/=ww.sum(1,keepdims=True)
joints=[R['joints'][R['bones'][HEADJ[b]]['head']] for b in B]
# ---------- parts
parts={};texs={};AVG={}
def quads(fs,uv):
    m={};pv=[];pu=[];tri=[]
    for f in fs:
        ids=[]
        for v,t in f:
            k=(v,t)
            if k not in m:m[k]=len(pv);pv.append(v);pu.append(uv[t])
            ids.append(m[k])
        for i in range(1,len(ids)-1):tri+= [ids[0],ids[i],ids[i+1]]
    return np.array(pv),np.array(pu),np.array(tri)
bf=[[(v-1,t-1) for v,t in f] for f in F]
pv,pu,tri=quads(bf,VT)
parts['body']=dict(ref=pv,uv=pu,tri=tri)
def proxy(kind,name,key):
    d=json.load(open(NP+f'proxies/{kind}/{name}/{name}.json'));fs=d['faces'];i=0;Q=[];nv=len(d['ref_vIdxs'])
    uv=np.array(d['uvs'][0]).reshape(-1,2)
    while i<len(fs):
        t=fs[i];i+=1;n=4 if t&1 else 3
        vs=fs[i:i+n];i+=n
        if t&2:i+=1
        if t&8:us=fs[i:i+n];i+=n
        else:us=[0]*n
        if t&16:i+=1
        if t&32:i+=n
        if t&64:i+=1
        if t&128:i+=n
        Q.append(list(zip(vs,us)))
    pv,pu,tri=quads(Q,uv)
    ref=np.array(d['ref_vIdxs'])[pv];w=np.array(d['weights'])[pv];o=np.array(d['offsets'],float)[pv]
    dl=[k for k,x in enumerate(d.get('deleteVerts') or d['metadata'].get('deleteVerts') or []) if x]
    parts[key]=dict(ref3=ref,w3=w,off=o,uv=pu,tri=tri,dele=dl)
    return d
SUITS={'ms1':'male_casualsuit01','ms2':'male_casualsuit02','ms3':'male_casualsuit03','ms4':'male_casualsuit04','ms5':'male_casualsuit05','ms6':'male_casualsuit06','me1':'male_elegantsuit01','mw1':'male_worksuit01','fs1':'female_casualsuit01','fs2':'female_casualsuit02','fe1':'female_elegantsuit01','fp1':'female_sportsuit01','fd1':'F_Dress_01','fd2':'F_Dress_02','fd4':'F_Dress_04','fb1':'F_Beach_Dress_01','coat':'Coat','vest':'Harvey_VestV1','camo':'Harvey_PantsBootsV1','sj':'ShortJeans','tank':'Tank_Top_01','sh1':'shoes01','sh3':'shoes03','sh5':'shoes05','fhat':'Fishing_Hat_01','fed':'fedora','pith':'pith_helmet','gla':'glasses'}
def texpath(d,kind,name):
    m=d['materials'][0].get('mapDiffuse')
    p=NP+f'proxies/{kind}/{name}/{m}' if m else None
    return p if p and os.path.exists(p) else None
def save(key,img,size,q=80):
    h,w=img.shape[:2];s=size/max(h,w)
    if s<1:img=cv2.resize(img,(int(w*s),int(h*s)),interpolation=cv2.INTER_AREA)
    cv2.imwrite(OUT+key+'.webp',img,[cv2.IMWRITE_WEBP_QUALITY,q]);texs[key]=os.path.getsize(OUT+key+'.webp')
for k,n in SUITS.items():
    d=proxy('clothes',n,k);p=texpath(d,'clothes',n)
    if not p:print('sin textura',k);continue
    im=cv2.imread(p,cv2.IMREAD_UNCHANGED)
    if im.ndim==2:im=cv2.cvtColor(im,cv2.COLOR_GRAY2BGR)
    H,Wd=im.shape[:2];bgr=im[:,:,:3].copy()
    if k in('ms2','ms4','fs1','fs2','ms6'): # quitar el logo
        hsv=cv2.cvtColor(bgr,cv2.COLOR_BGR2HSV);m=((hsv[:,:,0]<25)&(hsv[:,:,1]>70)&(hsv[:,:,2]>70)).astype(np.uint8)*255
        if k!='ms6':
            m|=0
        n_,lab,st,ce=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((9,9),np.uint8)))
        bgr=cv2.inpaint(bgr,cv2.dilate(m,np.ones((7,7),np.uint8)),7,cv2.INPAINT_TELEA)
    P=parts[k];mask=np.zeros((H,Wd),np.uint8)
    mt=d['materials'][0]
    base=os.path.dirname(p)
    import glob
    ao=[f for f in glob.glob(base+'/*_ao.png')]
    if ao:
        a=cv2.resize(cv2.imread(ao[0]),(Wd,H)).astype(np.float32)/255;bgr=(bgr*(.35+.65*a)).astype(np.uint8)
    nm=[f for f in glob.glob(base+'/*') if re.search('_n(ormal|rml|rm)',f.lower())]
    if nm:save(k+'_n',cv2.imread(nm[0])[:,:,:3],512,84)
    if k[0] in 'mf' and k not in('fhat','fed'):
        REC={'ms2':[(.48,.09,.64,.25)],'ms4':[(.48,.08,.63,.25)],'fs1':[(.7,.14,.88,.33)],'fs2':[(.7,.14,.88,.33)],'ms6':[(.44,.08,.6,.24),(.19,.1,.3,.19)]}
        for (x0,y0,x1,y1) in REC.get(k,[]):
            m2=np.zeros((H,Wd),np.uint8);m2[int(y0*H):int(y1*H),int(x0*Wd):int(x1*Wd)]=255
            bgr=cv2.inpaint(bgr,m2,5,cv2.INPAINT_TELEA);sm=cv2.GaussianBlur(bgr,(0,0),9);ns=rng.normal(0,3,(H,Wd,1))
            a=cv2.GaussianBlur(m2,(0,0),4)[...,None]/255.;bgr=np.clip(bgr*(1-a)+(sm+ns)*a,0,255).astype(np.uint8)
        par_=list(range(len(P['uv'])))
        def fd(a):
            while par_[a]!=a:par_[a]=par_[par_[a]];a=par_[a]
            return a
        for a in P['tri'].reshape(-1,3):
            r0=fd(a[0]);par_[fd(a[1])]=r0;par_[fd(a[2])]=r0
        y=(V[P['ref3']][:,:,1]*P['w3']).sum(1);roots=np.array([fd(a) for a in range(len(par_))])
        for r0 in np.unique(roots):y[roots==r0]=y[roots==r0].mean()
        uvp=np.stack([P['uv'][:,0]*Wd,(1-P['uv'][:,1])*H],1)
        wais={'mw1':-99}.get(k,.6)
        for a in P['tri'].reshape(-1,3):
            if y[a].mean()>wais or k in('fd1','fd2','fd4','fb1','me1'):cv2.fillConvexPoly(mask,uvp[a].astype(np.int32),255)
        mask=cv2.dilate(mask,np.ones((5,5),np.uint8))
        lum=cv2.cvtColor(bgr,cv2.COLOR_BGR2GRAY).astype(float)/255;al=np.zeros((H,Wd),np.uint8)
        for a in P['tri'].reshape(-1,3):cv2.fillConvexPoly(al,uvp[a].astype(np.int32),255)
        AVG[k]=[float(lum[(al>0)&(mask>0)].mean()) if ((al>0)&(mask>0)).any() else .5,float(lum[(al>0)&(mask==0)].mean()) if ((al>0)&(mask==0)).any() else .5]
        out=np.dstack([bgr,np.where(mask>0,255,128).astype(np.uint8)])
    else:out=np.dstack([bgr,im[:,:,3]]) if im.shape[2]==4 and k=='gla' else np.dstack([bgr,np.full((H,Wd),255,np.uint8)])
    save(k,out,1024 if k in('ms3','ms5','ms1','me1') else 1024 if k[0] in 'mf' else 512,88)
HAIR={'h1':'short01','h2':'short02','h3':'short03','h4':'short04','haf':'afro01','hbob':'bob02','hcu':'curly2','hlo':'long01','hpo':'ponytail01','hbun':'Wig_bun_blonde','mou':'Moustache','bea':'Full_beard'}
for k,n in HAIR.items():
    d=proxy('hair',n,k);p=texpath(d,'hair',n)
    im=cv2.imread(p,cv2.IMREAD_UNCHANGED);print(k,im.shape,'a' if im.shape[2]==4 else '-')
    save(k,im,512,75)
for k,n in {'b1':'eyebrow001','b2':'eyebrow006','b3':'eyebrow010'}.items():
    d=proxy('eyebrows',n,k);im=cv2.imread(texpath(d,'eyebrows',n),cv2.IMREAD_UNCHANGED);save(k,im,256,80)
d=proxy('eyes','Low-Poly' if os.path.isdir(NP+'proxies/eyes/Low-Poly') else 'low-poly','eye')
im=cv2.imread(MH+'eyes/materials/brown_eye.png',cv2.IMREAD_UNCHANGED);save('eye',im,256,85)
for k,(a,b) in {'sk_my':('young_caucasian_male','young_lightskinned_male_diffuse2'),'sk_mm':('middleage_caucasian_male','middleage_lightskinned_male_diffuse'),'sk_mo':('old_caucasian_male','old_lightskinned_male_diffuse'),'sk_fy':('young_caucasian_female','young_lightskinned_female_diffuse'),'sk_fm':('middleage_caucasian_female','middleage_lightskinned_female_diffuse'),'sk_fo':('old_caucasian_female','old_lightskinned_female_diffuse')}.items():
    im=cv2.imread(NP+f'skins/{a}/textures/{b}.png')[:,:,:3]
    im=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
    n1=cv2.GaussianBlur(rng.normal(0,1,(1024,1024)).astype(np.float32),(0,0),1.1)*3;n2=cv2.GaussianBlur(rng.normal(0,1,(1024,1024)).astype(np.float32),(0,0),6)*16
    bl=cv2.GaussianBlur(im,(0,0),2);im=im+(im-bl)*.9
    im[:,:,0]+=n1*3-n2*.5;im[:,:,1]+=n1*3.4-n2*.9;im[:,:,2]+=n1*2.4+n2*.35
    save(k,np.clip(im,0,255).astype(np.uint8),1024,80)
# ---------- escribir
blob=bytearray();head={'parts':{},'chars':[],'bones':B,'par':[B.index(PAR[b]) if PAR[b] else -1 for b in B]}
def put(a,t):
    while len(blob)%4:blob.append(0)
    o=len(blob);a=np.asarray(a).astype(t).ravel();blob.extend(a.tobytes());return [o,len(a),t]
def pl(a,t): # planar para comprimir mejor
    a=np.asarray(a);return put(a.T.ravel(),t)
used=np.zeros(NV,bool);used[parts['body']['ref']]=True
for k,p in parts.items():
    if 'ref3' in p:used[p['ref3'].ravel()]=True
for j in joints:used[j]=True
remap=-np.ones(NV,int);remap[used]=np.arange(used.sum());nu=int(used.sum());print('verts',nu)
head['nv']=nu;head['avg']=AVG
head['bw']=pl(np.round(ww[used]*255),'u1');head['bi']=pl(idx[used],'u1')
jj=[];jo=[0]
for j in joints:jj+=list(remap[j]);jo.append(len(jj))
head['jv']=put(jj,'u2');head['jo']=put(jo,'u2')
for k,p in parts.items():
    e={}
    if 'ref3' in p:
        e['r']=pl(remap[p['ref3']],'u2');e['w']=pl(np.round(np.clip(p['w3'],-8,8)*4000),'i2');e['o']=pl(np.round(p['off']*2000),'i2')
        e['d']=put(remap[[x for x in p['dele'] if used[x]]],'u2')
    else:e['r']=put(remap[p['ref']],'u2')
    e['u']=pl(np.round(np.clip(p['uv'],0,1)*65535),'u2');e['t']=put(p['tri'],'u2')
    head['parts'][k]=e
mean=np.mean([bodies[c['id']] for c in cast],0)
q=lambda a:np.round(a*400)
head['mean']=pl(q(mean)[used],'i2')
for c in cast:
    P=bodies[c['id']];d=q(P)-q(mean);head['chars'].append(dict(c,p=pl(d[used],'i2')))
    head['chars'][-1]['body']={'g':c['body'].get('g','male')}
hj=json.dumps(head,ensure_ascii=False,separators=(',',':')).encode()
while len(hj)%4:hj+=b' '
open(OUT+'people.bin','wb').write(struct.pack('<I',len(hj))+hj+bytes(blob))
import zlib
raw=open(OUT+'people.bin','rb').read();print('people',len(raw)//1024,'KB ->',len(zlib.compress(raw,9))//1024,'KB; tex',sum(texs.values())//1024,'KB',texs)
