import cv2,numpy as np,networkx as nx,json
from skimage.morphology import skeletonize
M=cv2.imread('mos.png')[250:1910,500:2150]   # crop: origen plaza = (700,900)
cv2.imwrite('crop.png',M)
h,w=M.shape[:2];R=M[...,::-1].astype(int)
def near(c,t): return (np.abs(R-np.array(c)).max(2)<=t)
white=near((255,255,255),6)
dark=R.sum(2)<430
bl=lambda a,k:cv2.blur(a.astype(np.float32),(k,k))
wn=bl(white,19)
road=white|(dark&(wn>.33))
road=cv2.morphologyEx(road.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
# quitar halos de texto: apertura
road=cv2.morphologyEx(road,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(4,4)))
# escudos de carretera
for (x,y) in [(385,820),(387,360),(1172,1502)]: cv2.circle(road,(x,y),17,1,-1)
n,l,s,_=cv2.connectedComponentsWithStats(road)
big=[i for i in range(1,n) if s[i,4]>420];road=np.isin(l,big).astype(np.uint8)
inv,li,si,_=cv2.connectedComponentsWithStats(1-road);
for i in range(1,inv):
    if si[i,4]<60: road[li==i]=1
cv2.imwrite('road.png',road*255)
b=cv2.GaussianBlur(road.astype(np.float32),(0,0),2.2)>.5
dt=cv2.distanceTransform(b.astype(np.uint8),cv2.DIST_L2,5)
sk=skeletonize(b)
v=M.copy();v[sk]=(0,0,255);v[cv2.dilate(sk.astype(np.uint8),np.ones((2,2)))>0]=(0,0,255)
cv2.imwrite('sk.png',v);np.save('sk.npy',sk);np.save('dt.npy',dt)
bd=near((217,208,201),7);cv2.imwrite('bld.png',bd.astype(np.uint8)*255)
print(h,w,sk.sum())
