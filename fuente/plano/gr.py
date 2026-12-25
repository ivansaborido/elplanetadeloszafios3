import cv2,numpy as np,networkx as nx,json
from shapely.geometry import LineString,Point
sk=np.load('sk.npy');dt=np.load('dt.npy');M=cv2.imread('crop.png');h,w=sk.shape
P=set(map(tuple,np.argwhere(sk)))
nb=lambda p:[(p[0]+a,p[1]+b) for a in(-1,0,1) for b in(-1,0,1) if (a or b) and (p[0]+a,p[1]+b) in P]
deg={p:len(nb(p)) for p in P}
J={p for p in P if deg[p]!=2}
# agrupar píxeles de cruce
G=nx.Graph();G.add_nodes_from(J)
for p in J:
    for q in nb(p):
        if q in J:G.add_edge(p,q)
cl={};cen=[]
for i,c in enumerate(nx.connected_components(G)):
    for p in c:cl[p]=i
    cen.append(np.mean(list(c),0))
E=[];seen=set()
for p in J:
    for q in nb(p):
        if q in J or (p,q) in seen:continue
        path=[p,q];seen.add((p,q))
        while path[-1] not in J:
            n=[r for r in nb(path[-1]) if r!=path[-2] and (r not in path[-4:])]
            if not n:break
            nj=[r for r in n if r in J];path.append(nj[0] if nj else n[0])
            if len(path)>6000:break
        if path[-1] in J:
            seen.add((path[-1],path[-2]));E.append([cl[p],cl[path[-1]],path])
seen2=set();E2=[]
for a,b,p in E:
    k=(min(a,b),max(a,b),len(p));
    if k in seen2 and a!=b:continue
    seen2.add(k);E2.append([a,b,p])
G=nx.MultiGraph()
for i,c in enumerate(cen):G.add_node(i,p=(c[1],c[0]))
for a,b,p in E2:G.add_edge(a,b,pts=[(y,x) for x,y in p],w=float(np.median([dt[q] for q in p])*2))
# quitar espolones cortos
ch=1
while ch:
    ch=0
    for a,b,k,d in list(G.edges(keys=True,data=True)):
        L=len(d['pts'])
        if L<17 and (G.degree(a)==1 or G.degree(b)==1) or (a==b and L<40):G.remove_edge(a,b,k);ch=1
    for n in list(G.nodes):
        if G.degree(n)==0:G.remove_node(n)
        elif G.degree(n)==2:
            ed=list(G.edges(n,keys=True,data=True))
            if len(ed)==2 and ed[0][1]!=ed[1][1] and n not in(ed[0][1],ed[1][1]):
                f=lambda e:e[3]['pts'] if np.hypot(*(np.array(e[3]['pts'][-1])-G.nodes[n]['p']))<np.hypot(*(np.array(e[3]['pts'][0])-G.nodes[n]['p'])) else e[3]['pts'][::-1]
                p=f(ed[0])+f(ed[1])[::-1];G.add_edge(ed[0][1],ed[1][1],pts=p,w=max(ed[0][3]['w'],ed[1][3]['w']));G.remove_node(n);ch=1
import pickle;pickle.dump(G,open('g.pkl','wb'))
v=M.copy()
for a,b,d in G.edges(data=True):
    A=np.array(G.nodes[a]['p']);B=np.array(G.nodes[b]['p']);p=d['pts'] if np.hypot(*(np.array(d['pts'][0])-A))<=np.hypot(*(np.array(d['pts'][0])-B)) else d['pts'][::-1]
    l=np.array(LineString([A]+p[2:-2]+[B]).simplify(2.2).coords);d['l']=l
    cv2.polylines(v,[l.astype(int)],0,(0,0,255),2)
for n,d in G.nodes(data=True):cv2.circle(v,tuple(int(q) for q in d['p']),4,(255,0,0),-1)
pickle.dump(G,open('g.pkl','wb'));cv2.imwrite('gr.png',v);print(len(G),G.size())
