import cv2,numpy as np
D='D:/MISA-project/dau-an-misa-2026-emagazine/media-goc/ve/'
a=cv2.imread(D+'mau/mau-bia.png'); k=a.shape[1]/1932
x0,y0,x1,y1=[int(v*k) for v in (205,1370,1715,1810)]
c=a[y0:y1,x0:x1]; Z=3; C=cv2.resize(c,None,fx=Z,fy=Z,interpolation=cv2.INTER_LANCZOS4).astype(np.float32); H,W=C.shape[:2]
b,g,r=C[...,0],C[...,1],C[...,2]
vang=np.clip((r-b+0)/90,0,1); vang[:int(.05*H)][:, int(.45*W):]=0
# chữ thủy tinh: viền sáng -> loang nền từ ngoài vào
v=np.zeros((H,W),bool); v[int(158*Z):, :]=True; v[:int(272*Z), :int(1070*Z)]=False
rim=((g>118)&v).astype(np.uint8)
rim=cv2.morphologyEx(rim,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
m=np.zeros((H+2,W+2),np.uint8); f=rim.copy()
for s in [(5,H-5),(W-5,H-5),(195*Z,345*Z),(1262*Z,350*Z),(W-5,100*Z),(1100*Z,280*Z)]:
    if f[s[1],s[0]]==0: cv2.floodFill(f,m,(int(s[0]),int(s[1])),2)
    else: print('seed on rim',s)
kinh=((f!=2)&v).astype(np.uint8)
n,lb,st,_=cv2.connectedComponentsWithStats(kinh)
for i in range(1,n):
    if st[i,4]<3000*Z: kinh[lb==i]=0
kinh=cv2.morphologyEx(kinh,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
np.save('kinh.npy',kinh)
o=np.where(kinh[...,None]>0,C,np.array([60,200,60],np.float32)); o=np.where(vang[...,None]>.5,C,o)
cv2.imwrite('t2.png',cv2.resize(o.clip(0,255).astype(np.uint8),(W//2,H//2)))
yy,xx=np.mgrid[:H,:W]; X=xx/Z; Y=yy/Z
def muot(m,b,t=.5): return cv2.GaussianBlur(m.astype(np.float32),(0,0),b)
kinh[(X<1078)&(Y<279)]=0; kinh[(X>=1078)&(X<1175)&(Y<272-(X-1078)*1.15)]=0
kk=cv2.morphologyEx(kinh.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)))
s=muot(kk,7); al=np.clip((s-.56)/.16,0,1)           # làm mượt mép và thu vào một chút để bỏ quầng nền
trang=np.clip((np.minimum(np.minimum(r,g),b)-165)/60,0,1); trang[(Y<140)|(Y>266)|(X<365)|(X>1118)]=0
vang=np.clip((r-b-10)/80,0,1); vang[(Y<48)&(X>680)]=0; vang[(X>945)]=0
n,lb,st,_=cv2.connectedComponentsWithStats((vang>.5).astype(np.uint8))
for i in range(1,n):
    if st[i,4]<900: vang[lb==i]=0
vang=cv2.erode(vang,np.ones((3,3)));
def lop(A,mau): return np.dstack([np.full((H,W),mau[0],np.float32),np.full((H,W),mau[1],np.float32),np.full((H,W),mau[2],np.float32)]),A
kq=np.zeros((H,W,4),np.float32)
def de(mau,A):
    global kq
    kq[...,:3]=mau*A[...,None]+kq[...,:3]*(1-A[...,None]); kq[...,3]=A+kq[...,3]*(1-A)
de(C.clip(0,255),al); de(np.full((H,W,3),255,np.float32),cv2.dilate(trang,np.ones((3,3))))
gm=np.zeros((H,W,3),np.float32); t=np.clip(Y/260,0,1)[...,None]; gm=np.array([88,206,255],np.float32)*(1-t)+np.array([42,172,238],np.float32)*t
de(gm,vang)
A=kq[...,3:]; ra=np.dstack([np.where(A>0,kq[...,:3]/np.maximum(A,1e-3),0),A*255]).clip(0,255).astype(np.uint8)
ys,xs=np.where(ra[...,3]>20); ra=ra[ys.min():ys.max()+1,xs.min():xs.max()+1]; ra=cv2.resize(ra,(2000,round(2000*ra.shape[0]/ra.shape[1])),interpolation=cv2.INTER_AREA)
cv2.imwrite(D+'cum-chu.png',ra); print(ra.shape)
bg=np.zeros(ra.shape[:2]+(3,),np.float32); bg[:,:1000]=(70,20,4); bg[:,1000:]=(60,60,200); a_=ra[...,3:]/255.
cv2.imwrite('t3.png',(ra[...,:3]*a_+bg*(1-a_)).astype(np.uint8))
