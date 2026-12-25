import cv2,numpy as np,pickle,json,math
from shapely.geometry import *
from shapely.ops import unary_union
from shapely import affinity
from shapely.strtree import STRtree
K=.5984;OX,OY=700,900
G=pickle.load(open('g.pkl','rb'));M=cv2.imread('crop.png');R=M[...,::-1].astype(int);H,W=M.shape[:2]
near=lambda c,t:(np.abs(R-np.array(c)).max(2)<=t)
m=lambda p:((p[0]-OX)*K,(p[1]-OY)*K)
# ---- red de calles
nodes={n:list(m(d['p'])) for n,d in G.nodes(data=True)};edges=[]
for a,b,d in G.edges(data=True):edges.append([a,b,[list(m(p)) for p in d['l']],d['w']*K])
nid=max(nodes)+1
def nearest(p,md=9e9):
    q=min(nodes,key=lambda n:math.dist(nodes[n],p));return q if math.dist(nodes[q],p)<md else None
def add(pts,w=8):
    global nid
    P=[m(p) for p in pts];ids=[]
    for p in(P[0],P[-1]):
        q=nearest(p,9)
        if q is None:q=nid;nodes[nid]=list(p);nid+=1
        ids.append(q)
    P[0]=nodes[ids[0]];P[-1]=nodes[ids[1]];edges.append([ids[0],ids[1],[list(p) for p in P],w])
def split(p):# mete un nodo en la calle más cercana
    global nid
    p=m(p);i=min(range(len(edges)),key=lambda i:LineString(edges[i][2]).distance(Point(p)));a,b,l,w=edges[i];L=LineString(l);s=L.project(Point(p));q=L.interpolate(s)
    for n in(a,b):
        if math.dist(nodes[n],(q.x,q.y))<9:return
    nodes[nid]=[q.x,q.y];A=[c for c in l if L.project(Point(c))<s]+[[q.x,q.y]];B=[[q.x,q.y]]+[c for c in l if L.project(Point(c))>s]
    edges[i]=[a,nid,A,w];edges.append([nid,b,B,w]);nid+=1
add([(357,722),(400,787),(462,876)]);split((92,555));add([(92,555),(150,640),(213,745)],6);split((462,995));add([(462,995),(484,1050),(562,1130),(552,1150)],6);split((552,1150))
add([(947,1155),(872,1268)],6);split((872,1268))
for q in [(1073,222),(858,1178)]:split(q)
for a,b in [((1054,203),(1073,222)),((240,548),(260,578)),((357,722),(335,691)),((1100,808),(1118,784)),((919,1135),(946,1156)),((882,868),(862,882)),((923,928),(903,960)),((1039,749),(1050,737)),((836,1220),(858,1180)),((702,672),(718,660)),((702,585),(738,562)),((570,228),(590,205))]:add([a,b],6)
def deg():
    d={n:0 for n in nodes}
    for a,b,_,_ in edges:d[a]+=1;d[b]+=1
    return d
# unir puntas enfrentadas (huecos de los rótulos)
d=deg();ends=[n for n in d if d[n]==1];used=set();c=[]
for i,a in enumerate(ends):
    for b in ends[i+1:]:
        D=math.dist(nodes[a],nodes[b])
        if D<17:c.append((D,a,b))
for D,a,b in sorted(c):
    if a in used or b in used:continue
    used|={a,b};edges.append([a,b,[nodes[a],nodes[b]],8])
# puntas junto a otra calle
d=deg()
for n in [n for n in d if d[n]==1]:
    p=Point(nodes[n]);o=[(LineString(e[2]).distance(p),e) for e in edges if n not in e[:2]];D,e=min(o,key=lambda t:t[0])
    if D<9:
        q=nearest(LineString(e[2]).interpolate(LineString(e[2]).project(p)).coords[0])
        if q!=n and math.dist(nodes[q],nodes[n])<14:edges.append([n,q,[nodes[n],nodes[q]],7])
# fundir nodos muy juntos
ch=1
while ch:
    ch=0
    for i,(a,b,l,w) in enumerate(edges):
        if a!=b and LineString(l).length<8.5:
            p=[(nodes[a][0]+nodes[b][0])/2,(nodes[a][1]+nodes[b][1])/2];edges.pop(i);nodes[a]=p
            for e in edges:
                if e[0]==b:e[0]=a
                if e[1]==b:e[1]=a
                if e[0]==a:e[2][0]=p
                if e[1]==a:e[2][-1]=p
            del nodes[b];ch=1;break
edges=[e for e in edges if not(e[0]==e[1] and LineString(e[2]).length<30)]
# grado 2 -> continuar
ch=1
while ch:
    ch=0
    for n in list(nodes):
        E=[e for e in edges if n in e[:2]]
        if len(E)==2 and E[0] is not E[1] and E[0][0]!=E[0][1] and E[1][0]!=E[1][1]:
            f=lambda e:(e[0],e[2]) if e[1]==n else (e[1],e[2][::-1])
            (a,p),(b,q)=f(E[0]),f(E[1])
            if a==b:continue
            edges=[e for e in edges if e is not E[0] and e is not E[1]];edges.append([a,b,p+q[::-1][1:],max(E[0][3],E[1][3])]);del nodes[n];ch=1
nodes={n:p for n,p in nodes.items() if any(n in e[:2] for e in edges)}
for e in edges:
    L=LineString(e[2]).simplify(.9);e[2]=[list(p) for p in L.coords]
# ---- nombres
T="""Avenida Nueva Jaramilla:850,1285;157,470;245,620;300,700;400,855;470,960;540,1050;700,1190;760,1230
Avenida Nueva Jarilla:335,400;500,265;210,505;560,215
Carretera de Guadalcacín a Las Mesas:700,95;780,30
Calle Jaén:440,340;770,75;255,500;300,455;520,275;620,190;660,155;300,640;720,105
Calle Huelva:335,570;300,515
Calle Cádiz:380,520;345,460;430,580
Calle Málaga:415,440;400,470;440,430
Calle Granada:510,345
Calle Córdoba:555,300
Calle Almería:560,357;525,378
Calle Dámaso Alonso:620,245
Calle José de Espronceda:715,175
Calle Gustavo Adolfo Bécquer:725,235;775,205
Calle Miguel de Unamuno:800,195;765,140;860,280
Calle San Juan de la Cruz:830,130;850,160
Calle Rafael Alberti:880,95;905,140
Calle Miguel Hernández:855,228;900,195;945,150
Avenida de las Viviendas:1090,235;1180,310;900,85;1250,365;1450,520;1300,405
Rotonda:70,380;105,420;140,380;420,85;395,115;450,115;420,145;440,1585;463,1600;412,1625
Calle Madrid:945,567;690,350;750,450;800,530;1010,610;1130,685;1190,727;1060,640
Calle Feria:530,560;810,365;600,508;480,593;420,632;700,440;365,672
Plaza de la Juventud Obrera:495,455;525,500
Calle Castaño:935,310;980,250;880,400
Avenida del Encinar:950,358;1000,395;1165,505;1225,545;1280,580;900,328
Calle Higuera:1000,335;940,430;1040,280
Calle Almendro:1090,320;980,490;1005,445
Plaza del Roble:1100,410;1060,470;1090,488
Calle Pinsapo:1150,470;1110,540;1190,410
Calle Manzano:1160,565;1245,440
Calle Olivo:1235,600;1290,520
Calle Álamo:1312,510;1300,600;1265,680
Calle Rosa:850,485
Calle Violeta:865,540;820,600
Calle Geranio:890,625
Calle Rosas:935,680
Calle Jazmín:985,725
Calle San Francisco:1035,755;1060,700;990,825
Calle Azahar:1085,765
Calle Albahaca:1050,818
Calle Sepúlveda:1100,805;965,1015;915,1085;850,1200;1060,870;1000,960
Plaza de Madrid:745,508
Calle Sevilla:665,570
Calle Alcalá de los Gazules:700,588
Calle Jerez:675,645;705,625
Calle San José del Valle:730,652
Calle Corrales:757,677;790,660;640,765;700,725
Calle Escuelas:755,715;735,610;800,770
Calle Alcalde Domingo Ruiz:835,695;870,760
Calle Olvera:850,805;840,768
Calle Juana Sánchez:575,680;550,640
Calle Santa María del Pino:530,730;740,1030;600,840;480,660;850,1095
Calle Coto:480,785;430,700;540,860
Calle Saturno:490,860
Calle Cañada Real:460,870;500,935;550,1010;680,1145;740,1185;400,785
Calle Caulina:555,945;590,920
Calle Júpiter:610,1040
Calle San Enrique:700,1080;780,1130
Calle San Isidro:795,885;720,935
Calle Divina Pastora:845,920;930,980
Calle Alcalde Antonio Ardila:850,1005
Plaza del Barbero:880,868;910,880
Calle Juan Cabanillas:930,915
Calle Guadairo:1080,925
Avenida del Guadalquivir:1180,850;1100,985;1030,1100;1240,770
Calle Guadiana:1005,1040
Calle Bidasoa:930,1150
Calle Santa Teresa:905,1220
Calle Piñón:310,775;200,610;490,1060;400,900
Calle Pinar:155,645
Calle Adelfas:70,570
Calle Pistacho:510,1210;500,1270
Carretera de Jerez:540,1250;500,1370;465,1480
Calle Tomasa Pinilla:330,1355
Calle Pichón:350,1400
Calle Carmen Fatou Bohórquez:400,1430
Calle Cerón:170,1435;90,1320
Calle Espino:770,1500;600,1555;250,1645
Acceso Sur a Guadalcacín:950,1360;1100,1465
Avenida de las Comunicaciones:300,215;200,300""".split('\n')
names=[];nm=[-1]*len(edges);bd=[9e9]*len(edges);LS=[LineString(e[2]) for e in edges]
for i,t in enumerate(T):
    n,p=t.split(':');names.append(n)
    for q in p.split(';'):
        q=Point(m([float(v) for v in q.split(',')]));j=min(range(len(LS)),key=lambda j:LS[j].distance(q));D=LS[j].distance(q)
        if D>14:print('lejos',n,D)
        if D<bd[j]:bd[j]=D;nm[j]=i
def dirn(e,n):
    p=e[2] if e[0]==n else e[2][::-1];a=np.array(p[1])-p[0];return a/np.hypot(*a)
for _ in range(12):
    new=dict()
    for j,e in enumerate(edges):
        if nm[j]>=0:continue
        best=None
        for n in e[:2]:
            for k,f in enumerate(edges):
                if k!=j and nm[k]>=0 and n in f[:2]:
                    c=-float(np.dot(dirn(e,n),dirn(f,n)))
                    if c>.8 and(best is None or c>best[0]):best=(c,nm[k])
        if best:new[j]=best[1]
    for j,v in new.items():nm[j]=v
print('sin nombre',sum(n<0 for n in nm),'de',len(nm),'nodos',len(nodes))
MAIN={'Rotonda','Avenida Nueva Jaramilla','Avenida Nueva Jarilla','Carretera de Guadalcacín a Las Mesas','Avenida de las Viviendas','Carretera de Jerez','Acceso Sur a Guadalcacín','Avenida de las Comunicaciones','Calle Espino'}
NARROW={'Calle Pinar','Calle Alcalá de los Gazules','Calle San José del Valle','Calle Sevilla','Calle Jerez','Calle Santa Teresa'}
W_=[]
for j,e in enumerate(edges):
    n=names[nm[j]] if nm[j]>=0 else '';W_.append(7.4 if n in MAIN else 5 if n in NARROW or n=='' else 5.8)
road=unary_union([LS[j].buffer(W_[j]/2,cap_style=1) for j in range(len(edges))])
walk=unary_union([LS[j].buffer(W_[j]/2+1.7,cap_style=1) for j in range(len(edges))])
# ---- manchas de color
def polys(mask,close,mn,simp=1.0,op=0):
    k=np.ones((close,close),np.uint8);q=cv2.morphologyEx(mask.astype(np.uint8),cv2.MORPH_CLOSE,k)
    if op:q=cv2.morphologyEx(q,cv2.MORPH_OPEN,np.ones((op,op),np.uint8))
    cs,h=cv2.findContours(q,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);out=[]
    if h is None:return out
    for i,c in enumerate(cs):
        if h[0][i][3]>=0 or len(c)<4:continue
        ho=[];j=h[0][i][2]
        while j>=0:
            if cv2.contourArea(cs[j])*K*K>12 and len(cs[j])>3:ho.append([m(p[0]) for p in cs[j]])
            j=h[0][j][0]
        p=Polygon([m(p[0]) for p in c],ho).buffer(.3).simplify(simp).buffer(0)
        for g in getattr(p,'geoms',[p]):
            if g.area>mn:out.append(g)
    return out
core=Polygon([m(p) for p in [(205,520),(395,385),(590,225),(815,30),(850,55),(1330,430),(1310,610),(1235,740),(1240,770),(975,1175),(870,1300),(620,1110),(520,970),(340,690)]])
bm=near((217,208,201),9)
# edificios con rótulo encima: cerrar dentro de zonas marcadas
bm2=bm.astype(np.uint8)
for (x0,y0,x1,y1) in [(570,1205,665,1310),(670,255,770,405),(570,370,660,445),(540,465,605,520),(800,480,870,530),(720,805,790,900),(660,890,735,945),(745,900,795,935),(470,480,535,560),(530,670,580,715),(680,765,765,812),(775,775,825,855),(230,510,300,580)]:
    s=bm2[y0:y1,x0:x1];bm2[y0:y1,x0:x1]=cv2.morphologyEx(s,cv2.MORPH_CLOSE,np.ones((11,11),np.uint8))
B=polys(bm2.astype(bool),1,18,1.0,2)
roadc=road.buffer(.6)
B2=[]
for b in B:
    b=b.buffer(.25).difference(roadc)
    for g in getattr(b,'geoms',[b]):
        if g.area>18:B2.append(g)
church=Polygon([m(p) for p in [(680,794),(722,767),(739,793),(697,816)]])
cuts=unary_union([LineString([m(a),m(b)]).buffer(.35) for a,b in [((712,945),(686,885)),((752,915),(716,858))]]+[church.buffer(.6)])
B=[]
for b in B2:
    b=b.difference(cuts)
    for g in getattr(b,'geoms',[b]):
        if g.area>18:B.append(g)
B.append(church)
park=polys(near((200,250,204),7)|near((205,235,176),7)|near((173,209,158),9)|near((168,214,137),9)|near((222,251,226),6),19,120,1.2,3)
pitch=polys(near((136,224,190),9)|near((170,224,203),6),11,120,1.2,3)
plaza=polys(near((221,221,232),5),9,40,1.0,3)
sch=polys(near((255,255,229),6),19,200,1.2,3)
pool=polys(near((170,211,223),8),5,20,.8,3)
allb=unary_union(B)
# setos y césped oscuros quedan dentro de park
green=unary_union(park).difference(walk);pit=unary_union(pitch);pz=unary_union([p for p in plaza if core.contains(p.centroid)]+[Polygon([m(p) for p in [(600,812),(688,792),(735,860),(655,915),(632,888)]])]).difference(road)
# ---- manzanas sin dibujar: casas de relleno
bad=unary_union([green.buffer(1),pit.buffer(2),pz.buffer(.3),unary_union(sch).buffer(1),allb.buffer(1.2),walk])
free=core.difference(bad).buffer(-.8).buffer(.8);new=[]
tree=[];rng=np.random.default_rng(5)
walkb=walk.boundary
def ok(r,F):
    if F.intersection(r).area<r.area*.965:return False
    return all(r.intersection(t).area<.6 for t in tree if t.distance(r)<.1)
for F in sorted(getattr(free,'geoms',[free]),key=lambda g:-g.area):
    if F.area<70:continue
    Fb=F.buffer(.35);rings=[F.exterior.simplify(1.6)]+[r.simplify(1.6) for r in F.interiors]
    for ring in rings:
        c=np.array(ring.coords);segs=sorted([(math.dist(c[i],c[i+1]),i) for i in range(len(c)-1)],reverse=True)
        for L,i in segs:
            if L<6:continue
            a,b=c[i],c[i+1];u=(b-a)/L;n=np.array([-u[1],u[0]])
            if not F.contains(Point(*( (a+b)/2+n*.8))):n=-n
            s=0.
            while s<L-5:
                w=float(rng.choice([6.5,7,7.5,8]));w=min(w,L-s) if L-s<w+3 else w
                placed=0
                for dep in(11,9.5,8,6.2):
                    p=a+u*s;q=a+u*(s+w);r=Polygon([p,q,q+n*dep,p+n*dep])
                    if walkb.distance(Point(*((p+q)/2)))<3.2 and ok(r.buffer(-.05),Fb):
                        mid=(p+q)/2+n*dep/2;new.append([mid,w,dep,n,placed]);tree.append(r);placed=1;break
                s+=w if placed else 1.2
print('edificios del mapa',len(B),'casas de relleno',len(new))
# ---- volúmenes: caja orientada o polígono
def cut_(p,ang,st0):
    q=affinity.rotate(p,-ang,origin=(0,0),use_radians=True);x0,y0,x1,y1=q.bounds;out=[];n=max(1,int(math.ceil((x1-x0)/st0)));st=(x1-x0)/n;act={}
    for i in range(n):
        s=q.intersection(box(x0+i*st+.05,y0-1,x0+(i+1)*st-.05,y1+1));cur={}
        for g in getattr(s,'geoms',[s]):
            if g.is_empty or g.area<st*1.2:continue
            # franja robusta: mitad del área exterior fuera
            lo,hi=g.bounds[1],g.bounds[3];f=(hi-lo)-g.area/st;c=g.centroid.y;lo+=f/2;hi-=f/2;h=None
            for key,o in act.items():
                if abs(o[2]-lo)<1.3 and abs(o[3]-hi)<1.3:h=key
            if h is not None and h not in cur:o=act[h];o[1]=x0+(i+1)*st;cur[h]=o
            else:o=[x0+i*st,x0+(i+1)*st,lo,hi];out.append(o);cur[len(out)*1000+i]=o
        act=cur
    return out
def obbs(p):
    c=np.array(p.simplify(1.2).exterior.coords);L=sorted([(math.dist(c[i],c[i+1]),math.atan2(*(c[i+1]-c[i])[::-1])) for i in range(len(c)-1)],reverse=True)[:3]
    best=None
    for _,a in L:
        for a2 in(a,a+math.pi/2):
            o=cut_(p,a2,2.6)
            U=unary_union([box(q[0],q[2],q[1],q[3]) for q in o]) if o else Polygon();er=U.symmetric_difference(affinity.rotate(p,-a2,origin=(0,0),use_radians=True)).area
            sc=len(o)*9+er
            if best is None or sc<best[0]:best=(sc,a2,o)
    return best[1],best[2]
roadl=unary_union(LS)
data=[]
big={'iglesia':(705,790),'ayto':(672,905),'teatro':(745,850),'mercado':(830,508),'pabellon':(620,1257)}
def f1(v):return round(float(v),1)
for b in B:
    r=b.minimum_rotated_rectangle;fill=b.area/r.area;c=b.centroid;kind=0
    for i,(k,p) in enumerate(big.items()):
        if b.distance(Point(m(p)))<1.5:kind=i+1;print(k,round(b.area),round(fill,2))
    if kind==5:b=r.buffer(-1.2);r=b;fill=1
    ang,o=obbs(b);bx=[]
    if fill>.86 and not b.interiors:
        q=affinity.rotate(b,-ang,origin=(0,0),use_radians=True);x0,y0,x1,y1=affinity.rotate(r,-ang,origin=(0,0),use_radians=True).bounds;o=[[x0,x1,y0,y1]]
    ca,sa=math.cos(ang),math.sin(ang)
    for x0,x1,y0,y1 in o:
        cx,cy=(x0+x1)/2,(y0+y1)/2;X,Y=cx*ca-cy*sa,cx*sa+cy*ca;w_,d_=x1-x0,y1-y0;f=0
        for i,(u,v) in enumerate([(0,d_/2),(0,-d_/2),(w_/2,0),(-w_/2,0)]):
            t=math.hypot(u,v);e=(t+.8)/t;q=Point(X+u*e*ca-v*e*sa,Y+u*e*sa+v*e*ca)
            if allb.contains(q):f|=16<<i
            elif walk.distance(q)<5 or pz.distance(q)<1:f|=1<<i
        bx.append([f1(X),f1(Y),f1(w_),f1(d_),f])
    data.append([kind,round(ang,3),f1(b.area),bx,int(core.contains(c))])
H_=[]
for mid,w,dep,n,_ in new:# frente hacia la calle: -n
    H_.append([f1(mid[0]),f1(mid[1]),f1(w),f1(dep),round(math.atan2(-n[0],-n[1]),3)])
def ring(p):return [round(float(v),1) for q in list(p.coords)[:-1] for v in q]
def P(g,mn=6,s=.25):
    g=g.simplify(s);return [[ring(q.exterior)]+[ring(i) for i in q.interiors if Polygon(i).area>1.5] for q in getattr(g,'geoms',[g]) if q.geom_type=='Polygon' and q.area>mn]
base=unary_union([core.buffer(3),walk]).difference(pit)
side=walk.difference(road).difference(allb)
ix={n:i for i,n in enumerate(nodes)}
out=dict(n=[[f1(v) for v in p] for p in nodes.values()],names=names,e=[[ix[e[0]],ix[e[1]],W_[j],nm[j],[f1(v) for p in e[2] for v in p]] for j,e in enumerate(edges)],
 road=P(road),side=P(side),base=P(base),green=P(unary_union([g for g in getattr(green,'geoms',[green]) if g.area<16000]),20,.6),pitch=P(pit,20,.6),plaza=P(pz.difference(allb),6,.5),pool=P(unary_union(pool),6,.6),b=data,h=H_)
json.dump(out,open('/home/claude/elplanetadeloszafios3/fuente/src/guada.json','w'),separators=(',',':'),ensure_ascii=False)
import os;print(os.path.getsize('/home/claude/elplanetadeloszafios3/fuente/src/guada.json')//1024,'KB')
# dibujo de control
S=1.0/K;V=np.full((H,W,3),235,np.uint8);px=lambda c:(np.array(c)*S+[OX,OY]).astype(np.int32)
def fl(gs,col):
    for g in gs:
        for i,r in enumerate(g):cv2.fillPoly(V,[px(np.array(r).reshape(-1,2))],col if i==0 else (225,225,235))
fl(out['green'],(120,200,120));fl(out['pitch'],(150,200,90));fl(out['plaza'],(230,190,190));fl(out['pool'],(230,180,90))
for e in out['e']:cv2.polylines(V,[px(np.array(e[4]).reshape(-1,2))],0,(120,120,120) if e[3]>=0 else (0,0,255),int(e[2]*S))
def bxd(x,y,w,d,a,col):
    c,s=math.cos(a),math.sin(a);p=[(x+i*w/2*c-j*d/2*s,y+i*w/2*s+j*d/2*c) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))];cv2.fillPoly(V,[px(p)],col);cv2.polylines(V,[px(p)],1,(40,40,40),1)
for k,a,ar,bx,_ in data:
    for x,y,w,d,_f in bx:bxd(x,y,w,d,a,(60,60,220) if k else (90,130,200))
for x,y,w,d,ry in H_:bxd(x,y,w,d,-ry,(200,170,120))
for n in out['n']:cv2.circle(V,tuple(int(v) for v in px(n)),3,(255,0,0),-1)
cv2.imwrite('chk.png',V)
