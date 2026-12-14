import trimesh as t, numpy as np, cadquery as cq
from PIL import Image,ImageDraw,ImageFont
S=t.Scene()
def add(m,c):
 m.visual.face_colors=c; S.add_geometry(m);return m
def box(x,y,z,w,d,h,c,bevel=0):
 if bevel:
  a=cq.Workplane('XY').box(w,d,h).edges().fillet(bevel).val();v,f=a.tessellate(.35);m=t.Trimesh(vertices=[p.toTuple() for p in v],faces=f,process=False)
 else:m=t.creation.box([w,d,h])
 m.apply_translation([x,y,z]);return add(m,c)
wall=[208,159,83,255]; green=[72,101,77,255]; dark=[48,72,55,255]; red=[115,55,55,255]; glass=[112,99,75,255]; snow=[235,242,244,255]; cream=[221,204,159,255]
box(155,85,45,310,170,90,wall,1.5);box(155,85,3,311,171,6,[150,145,128,255]);box(155,85,91,316,176,5,dark,1)
rings=[(0,0,94),(8,8,98),(17,17,109),(23,23,126),(30,30,137),(52,48,147)]
verts=[]
for x,y,z in rings:verts.extend([(x,y,z),(310-x,y,z),(310-x,170-y,z),(x,170-y,z)])
faces=[]
for i in range(len(rings)-1):
 for j in range(4):
  a=i*4+j;b=i*4+(j+1)%4;faces.extend([[a,b,b+4],[a,b+4,a+4]])
faces.extend([[20,21,22],[20,22,23]])
add(t.Trimesh(verts,faces,process=False),green)
for x in range(35,280,12):
 for i in range(len(rings)-1):
  _,y,z=rings[i];_,yy,zz=rings[i+1];a=np.array([x,170-y,z+.6]);b=np.array([x,170-yy,zz+.6]);add(t.creation.cylinder(radius=.55,segment=[a,b],sections=5),dark)
box(155,85,148,202,72,2,snow,.5)
def win(x,y,z,w,h,side=False):
 if not side:
  box(x,y,z,w+4,3,h+4,red,.6);box(x,y+2,z,w,1.2,h,glass);box(x,y+3,z,1.5,1.5,h,cream);box(x,y+3,z+h*.22,w,1.5,1.4,cream);box(x,y+3,z-h/2-2,w+6,5,2,cream)
 else:
  box(x,y,z,3,w+4,h+4,red);box(x+2,y,z,1.2,w,h,glass);box(x+3,y,z,1.5,1.5,h,cream)
for x in [27,76,125,174,223,272]:
 win(x,171,69,18,24);win(x,171,23,35,34);box(x,177,44,40,12,3,red,.8);box(x,177,46,39,11,1.5,snow,.4)
for y in [30,85,140]:win(311,y,67,22,29,True)
box(155,172,49,310,4,10,[141,157,110,255])
for x in [34,250]:
 box(x,139,125,44,42,37,green,1);win(x,161,128,15,23)
 v=[[x-26,115,143],[x+26,115,143],[x,115,163],[x-26,164,143],[x+26,164,143],[x,164,163]]
 add(t.Trimesh(v,[[0,1,2],[3,5,4],[0,2,5],[0,5,3],[2,1,4],[2,4,5]],process=False),dark)
for x,y,h in [(210,75,30),(110,65,17)]:
 box(x,y,147+h/2,15,17,h,green,1);box(x,y,147+h,20,22,4,snow,.6)
# refined storefronts, balcony, terrace and snow
for x in [27,76,125,174,223,272]:
 for j in [-9,9]:
  box(x+j,175,17,13,1,18,[190,151,94,255],.3)
  for k in range(3):box(x+j,176,10+k*5,12,1,1,[104,74,54,255])
 for j in range(9):
  yy=174+j*1.6;zz=47-5*(j/8)**1.5
  box(x,yy,zz,40,2,1.8,[133+j*2,56+j,58+j,255],.35)
 for j in range(9):box(x-18+j*4.5,188,40,3.8,1.5,4,red,.5)
box(32,182,52,48,20,3,[128,103,67,255],.6)
for x in range(10,56,5):box(x,191,60,1,1,14,dark)
box(32,191,67,48,2,2,dark,.4)
box(150,143,113,145,26,22,wall,.6)
for x in [98,150,202]:win(x,157,117,20,13)
box(150,163,105,150,15,3,green,.5)
box(150,169,112,150,2,13,green,.5)
rng=np.random.default_rng(42)
for x in range(60,251,8):
 m=t.creation.icosphere(subdivisions=2,radius=1);m.apply_scale([rng.uniform(7,12),rng.uniform(9,16),rng.uniform(1.2,2.7)]);m.apply_translation([x,85+rng.uniform(-15,15),149]);add(m,snow)
for x in range(12,300,9):
 m=t.creation.icosphere(subdivisions=1,radius=1);m.apply_scale([6,3,rng.uniform(.7,1.7)]);m.apply_translation([x,172,92]);add(m,snow)
im=Image.new('RGBA',(1024,64),(141,157,110,255));dr=ImageDraw.Draw(im);font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',34);dr.text((512,32),'FÄRG   PRESENT   HUSHÅLL       EKMANS',font=font,anchor='mm',fill=(250,246,224,255));m=t.Trimesh([[0,175,44],[310,175,44],[310,175,54],[0,175,54]],[[0,2,1],[0,3,2]],process=False);m.visual=t.visual.texture.TextureVisuals(uv=[[0,0],[1,0],[1,1],[0,1]],image=im);S.add_geometry(m)
S.apply_transform(t.transformations.rotation_matrix(-np.pi/2,[1,0,0]));S.export('ekmans-refined.glb')
