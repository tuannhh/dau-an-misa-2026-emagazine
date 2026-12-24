import sys; from PIL import Image
ra,n,cot,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); im=[Image.open(f'{ra}-{i:02d}.jpg') for i in range(n)]
h=int(w*im[0].height/im[0].width); s=Image.new('RGB',(cot*(w+6),-(-n//cot)*(h+6)),'#f0f')
for i,f in enumerate(im): s.paste(f.resize((w,h)),(i%cot*(w+6),i//cot*(h+6)))
s.save(ra+'-tam.jpg',quality=86)
