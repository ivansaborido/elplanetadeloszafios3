import struct,numpy as np
def load(p):
    d=open(p,'rb').read();o=d.index(b'\n')+1;U=lambda f,o:struct.unpack_from('<'+f,d,o)
    def st(o):
        e=d.index(b'\n',o);return d[o:e].decode('latin1'),e+1
    o+=6;_,o=st(o);o+=1;S=[]
    while o<len(d)-6 and U('H',o)[0]==0x4000:
        o+=6;name,o=st(o);o+=1+2*d[o];o+=1;got=None;geos=0;lods=[]
        while o<len(d)-6:
            c,l=U('HI',o)
            if c==0x4300:
                ni,=U('I',o+6);q=o+10;ix=None
                if ni:
                    b=d[q];q+=1;ix=np.frombuffer(d,'<u4' if b else '<u2',ni,q).astype(np.uint32);q+=ni*(4 if b else 2)
                o=q
                if geos<2:lods.append(ix)
            elif c==0x4330:
                geos+=1
                if geos==2:lods.pop()
                nv,=U('I',o+6);q=o+11+6;ne=d[q];q+=1;dec=[(d[q+2*i],d[q+2*i+1]) for i in range(ne)];q+=2*ne+6;bpv=d[q+1];q+=2
                if got is None:got=(ix,nv,dec,bpv,np.frombuffer(d,np.uint8,nv*bpv,q).reshape(nv,bpv))
                o+=l
            elif 0x4300<c<=0x4340:o+=l
            else:break
        S.append((name,)+got+([x for x in lods if x is not None],))
    return S
SZ={0x0a:4,0x0b:4,0x20:8,0x23:4,0x24:8,0:4,1:8,2:12,3:16}
def mesh(p):
    out=[]
    for name,ix,nv,dec,bpv,b,lods in load(p):
        off=0;r={}
        for t,s in dec:
            n=SZ[t];a=b[:,off:off+n].copy();off+=n
            v=a if t in(10,11) else a.view('<i2').astype(np.float32)/32767 if t==0x20 else a.view('<f4') if t<4 else a.view('<f2').astype(np.float32)
            r.setdefault(s,[]).append(v)
        assert off==bpv,(dec,bpv)
        N=r[4][0]
        if N.shape[1]==4:x,y,z,w=N.T;N=np.stack([1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y)],1)
        out.append(dict(m=name,ix=ix.reshape(-1,3),lods=[l.reshape(-1,3) for l in lods],p=r[1][0][:,:3],n=N,uv=r[7][0][:,:2] if 7 in r else np.zeros((nv,2),np.float32)))
    return out
