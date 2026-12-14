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
wall=[208,159,83,255]; green=[72,101,77,255]; dark=[48,72,55,255]; red=[115,55,55,255]; glass=[58,77,82,255]; snow=[235,242,244,255]; cream=[221,204,159,255]
box(155,85,45,310,170,90,wall,1.5);box(155,85,3,311,171,6,[150,145,128,255]);box(155,85,91,316,176,5,dark,1)
rings=[(0,0,94),(5,5,97),(10,10,102),(15,15,110),(20,20,121),(24,24,133),(30,30,145),(45,42,155),(70,60,162),(100,84,166)]
verts=[]
for x,y,z in rings:verts.extend([(x,y,z),(310-x,y,z),(310-x,170-y,z),(x,170-y,z)])
faces=[]
for i in range(len(rings)-1):
 for j in range(4):
  a=i*4+j;b=i*4+(j+1)%4;faces.extend([[a,b,b+4],[a,b+4,a+4]])
n=(len(rings)-1)*4;faces.extend([[n,n+1,n+2],[n,n+2,n+3]])
add(t.Trimesh(verts,faces,process=False),green)
for x in range(35,280,12):
 for i in range(len(rings)-1):
  _,y,z=rings[i];_,yy,zz=rings[i+1];a=np.array([np.clip(x,rings[i][0],310-rings[i][0]),170-y,z+.6]);b=np.array([np.clip(x,rings[i+1][0],310-rings[i+1][0]),170-yy,zz+.6]);add(t.creation.cylinder(radius=.55,segment=[a,b],sections=5),dark)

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
# Continuous curved fabric surfaces and recessed-looking display glazing
for x,w in [(28,39),(82,48),(145,58),(215,48),(274,42)]:
 box(x,173,23,w,2,37,[83,59,46,255],.5)
 box(x,174.2,23,w-4,1,33,[103,125,124,255],.3)
 for j in [-1,1]:
  box(x+j*w*.24,175,16,w*.37,.7,15,[189,146,85,255])
  box(x+j*w*.24,175.5,12,w*.37,.7,1.3,[228,190,115,255])
 box(x,176,23,1.5,1.5,34,red)
 box(x,176,38,w-3,1.5,2,red)
 vv=[];ff=[]
 for i in range(17):
  u=i/16; y=174+15*u;z=48-9*u*u
  vv.extend([[x-w/2,y,z],[x+w/2,y,z]])
 for i in range(16):
  k=i*2;ff.extend([[k,k+1,k+3],[k,k+3,k+2]])
 add(t.Trimesh(vv,ff,process=False),red)
 box(x,189,38,w,1.5,4,red,.4)
# Main entrance
box(177,176,21,23,3,40,red,.5)
box(177,178,23,19,1,33,[69,94,100,255])
box(177,179,23,1.5,1,33,cream)
# Cornice and balcony
for z,w in [(91,314),(94,318),(97,320)]:box(155,85,z,w,176,2,green,.5)
box(32,182,52,48,20,3,[128,103,67,255],.6)
for x in range(10,56,5):box(x,191,60,1,1,14,dark)
box(32,191,67,48,2,2,dark,.4)
# Continuous snow cap on the roof ridge, no scattered spheres
vv=[];ff=[]
for i in range(41):
 x=98+i*114/40; z=166+1.1*np.sin(i*.47)
 for j in range(9):
  u=j/8;vv.append([x,85+(u-.5)*8,z+2*np.sin(np.pi*u)])
for i in range(40):
 for j in range(8):
  k=i*9+j;ff.extend([[k,k+9,k+10],[k,k+10,k+1]])
add(t.Trimesh(vv,ff,process=False),snow)
im=Image.new('RGBA',(1024,64),(141,157,110,255));dr=ImageDraw.Draw(im);font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',34);dr.text((512,32),'FÄRG   PRESENT   HUSHÅLL       EKMANS',font=font,anchor='mm',fill=(250,246,224,255));m=t.Trimesh([[0,175,44],[310,175,44],[310,175,54],[0,175,54]],[[0,1,2],[0,2,3]],process=False);m.visual=t.visual.texture.TextureVisuals(uv=[[0,0],[1,0],[1,1],[0,1]],image=im);S.add_geometry(m)
S.apply_transform(t.transformations.rotation_matrix(-np.pi/2,[1,0,0]));S.export('ekmans-v039.glb')
