# A raven in flight, 0.64 m long and 1.26 m across: every flight feather is its own leaf. Own work, CC0.
# blender -b --factory-startup -P raven.py -- OUT.glb young|old    (add --blend to keep the scene)
import bpy,bmesh,math,random,sys
import numpy as np
from mathutils import Vector,Matrix,Euler,noise
OUT,KIND=sys.argv[sys.argv.index('--')+1:][:2]; OLD=KIND=='old'
random.seed(9 if OLD else 4); rng=np.random.default_rng(9 if OLD else 4)
bpy.ops.wm.read_factory_settings(use_empty=True)
V=[];F=[];UV=[];W=[];C=[]
def add(verts,faces,uvs,w,c):
    b=len(V); V.extend(verts); W.extend(w); C.extend(c); UV.extend(uvs); F.extend([tuple(b+i for i in f) for f in faces])
tone=(lambda v:(v*1.0,v*.97,v*.94)) if OLD else (lambda v:(v*.90,v*.95,v*1.08))
def feather(base,d,up,length,width,w,shade=1.0,curl=.06,n=6):
    d=d.normalized(); side=d.cross(up).normalized(); up=side.cross(d).normalized(); vs=[];uv=[];cs=[]
    ragged=random.random()*(.35 if OLD else .08)
    for i in range(n+1):
        t=i/n; half=width*.5*min(1,(t*5+.25))*(1-max(0,(t-.72)/.28)**2.2*(.86-ragged*.4)); p=base+d*(length*t)-up*(curl*length*t*t)
        for k,s in ((0,-1),(1,0),(2,1)):
            vs.append(p+side*(s*half*(1.0 if s<0 else 1.0))+up*(.10*half if s==0 else 0)); uv.append((.02+.21*(k*.5),.02+.96*t)); v=shade*(.86+.14*t); cs.append(tone(v))
    fs=[(3*i+k,3*i+k+1,3*i+k+4,3*i+k+3) for i in range(n) for k in (0,1)]
    add(vs,fs,uv,[w]*len(vs),cs)
def loft(rings,seg,weights,shade,uvbox=(.27,.02,.98,.98)):
    vs=[];uv=[];ws=[];cs=[]
    for i,(c,ax,rx,rz) in enumerate(rings):
        # ax: direction of the loft there
        s=ax.cross(Vector((0,0,1))).normalized(); u=s.cross(ax).normalized()
        for j in range(seg+1):
            a=2*math.pi*j/seg; p=c+s*(rx*math.cos(a))+u*(rz*math.sin(a)); vs.append(p); uv.append((uvbox[0]+(uvbox[2]-uvbox[0])*j/seg,uvbox[1]+(uvbox[3]-uvbox[1])*i/(len(rings)-1))); ws.append(weights(p,i)); cs.append(tone(shade(p,i,a)))
    n=seg+1; fs=[(i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j) for i in range(len(rings)-1) for j in range(seg)]
    add(vs,fs,uv,ws,cs)
def sm(a,b,x): x=min(1,max(0,(x-a)/(b-a))); return x*x*(3-2*x)
# body: tail to brow; the head is ahead (-y)
def bw(p,i):
    h=sm(-.17,-.23,p.y); n=sm(-.09,-.17,p.y)*(1-h); t=sm(.12,.20,p.y); return {'head':h,'neck':n,'tail':t*(1-h-n),'spine':max(0,1-h-n-t*(1-h-n))}
prof=[(.215,.010,.012,-.004),(.18,.026,.022,-.004),(.13,.042,.036,-.006),(.07,.056,.054,-.008),(.0,.066,.066,-.008),(-.06,.066,.066,-.004),(-.11,.056,.056,.004),(-.15,.046,.048,.012),(-.185,.040,.044,.018),(-.215,.037,.038,.021),(-.245,.031,.032,.021),(-.268,.021,.022,.018),(-.276,.013,.015,.016)]
loft([(Vector((0,y,z)),Vector((0,-1,0)),rx,rz) for y,rx,rz,z in prof],18,bw,lambda p,i,a:.95-.18*math.sin(a) if p.z>0 else 1.0)
# shaggy throat and nape: short feathers lying backwards
for i in range(46):
    y=-.20+.13*random.random(); a=random.uniform(-2.7,-.4); r=.047; p=Vector((r*math.cos(a),y,.014+r*math.sin(a)*.98)); nrm=Vector((math.cos(a),0,math.sin(a)))
    feather(p,Vector((nrm.x*.25,1,nrm.z*.30)),nrm,.045+.02*random.random(),.018,bw(p,0),.95+.2*random.random(),.10,3)
for i in range(120):
    y=-.10+.26*random.random(); a=random.uniform(0,2*math.pi); k=1-abs(y-.0)/.35; r=.060*k; p=Vector((r*math.cos(a),y,-.006+r*math.sin(a))); nrm=Vector((math.cos(a),0,math.sin(a)))
    feather(p,Vector((nrm.x*.10,1,nrm.z*.10)),nrm,.06,.030,bw(p,0),.8+.35*random.random(),.10,3)
FEATHERS=len(F)
# beak, heavy, the upper hooked
bk=[(-.262,.014,.015,.018),(-.29,.012,.013,.017),(-.315,.009,.010,.014),(-.335,.005,.006,.009),(-.345,.0015,.002,.004)]
bf=len(V)
loft([(Vector((0,y,z)),Vector((0,-1,0)),rx,rz) for y,rx,rz,z in bk],10,lambda p,i:{'head':1},lambda p,i,a:.75)
for s in (-1,1):   # eyes
    c=Vector((s*.0295,-.243,.030)); loft([(c+Vector((0,-.006+.012*t,0)),Vector((0,1,0)),.0055*math.sin(math.pi*min(.98,max(.02,t))),.0055*math.sin(math.pi*min(.98,max(.02,t)))) for t in (0,.25,.5,.75,1)],8,lambda p,i:{'head':1},lambda p,i,a:.25)
# tail: a wedge
for i in range(12):
    k=(i-5.5)/5.5; w={'tail':1}
    if OLD and i==3: continue
    feather(Vector((k*.022,.165,.002+.002*(6-abs(i-5.5)))),Vector((k*.42,1,0)),Vector((0,0,1)),.215-.050*abs(k)**1.4,.036,w,.9+.15*random.random(),.03)
S_=Vector((.045,-.055,.028)); E_=Vector((.205,.010,.030)); K_=Vector((.355,-.075,.030)); T_=Vector((.455,-.050,.028))
def wing(s):
    n='L' if s>0 else 'R'; M=lambda v:Vector((v.x*s,v.y,v.z)); up=Vector((0,0,1)); u,f,h='upper'+n,'fore'+n,'hand'+n
    pts=[]; 
    for a,b,k0,k1 in ((S_,E_,0,1),(E_,K_,1,2),(K_,T_,2,3)):
        for t in (0,.33,.66): pts.append((a.lerp(b,t),k0+t))
    pts.append((T_,3)); rr=[.026,.022,.018,.015,.013,.011,.009,.008,.006,.002]
    def aw(p,i):
        k=pts[i][1]; a=sm(.75,1.25,k); b=sm(1.75,2.25,k); return {u:1-a,f:a*(1-b),h:a*b}
    rings=[]
    for i,(p,k) in enumerate(pts):
        q=pts[min(i+1,len(pts)-1)][0]-pts[max(i-1,0)][0]; rings.append((M(p),M(q).normalized(),rr[i]*1.35,rr[i]*.62))
    loft(rings,8,aw,lambda p,i,a:1.0)
    for i in range(10):                                   # primaries, a hand of separate fingers
        t=i/9; b=K_.lerp(T_,t); a=math.radians(92-80*t**.85)
        if OLD and s>0 and i==6: continue
        L=.17+.145*math.sin(math.pi*min(1,.18+.62*t)); feather(M(b)+up*(-.004+.0012*i),M(Vector((math.cos(a),math.sin(a),0))),up,L*(.97+.05*random.random()),.050-.012*t,{h:1},.84+.2*random.random(),.05)
    for i in range(10):                                   # secondaries
        t=(i+.3)/10; b=E_.lerp(K_,t); a=math.radians(98-4*t); k=sm(.0,.25,t); feather(M(b)+up*-.004,M(Vector((math.cos(a),math.sin(a),0))),up,.168+.012*t,.036,{f:k,u:1-k} if t<.25 else {f:1},.84+.2*random.random(),.09)
    for i in range(6):                                    # tertials
        t=(i+.2)/6; b=S_.lerp(E_,t); a=math.radians(100); feather(M(b)+up*-.002,M(Vector((math.cos(a),math.sin(a),0))),up,.15+.02*t,.042,{u:1},.86+.2*random.random(),.12)
    for row,(L,wd,dy,dz) in enumerate(((.095,.030,.0,.012),(.060,.026,-.010,.019))):   # coverts over them
        for i in range(24):
            k=i/23*2.75; seg=int(k); t=k-seg; a_,b_=((S_,E_),(E_,K_),(K_,T_))[seg]; b=a_.lerp(b_,t)+Vector((0,dy,0)); a=math.radians(96-(62*t if seg==2 else 0)); x=sm(.8,1.2,k); y=sm(1.8,2.2,k)
            feather(M(b)+up*dz,M(Vector((math.cos(a),math.sin(a),-.12))),up,L*(.9+.2*random.random()),wd,{u:1-x,f:x*(1-y),h:x*y},.95+.3*random.random(),.10,3)
wing(1); wing(-1)
me=bpy.data.meshes.new('raven'); me.from_pydata([tuple(v) for v in V],[],F); uvl=me.uv_layers.new(name='UVMap')
for l in me.loops: uvl.data[l.index].uv=UV[l.vertex_index]
ca=me.color_attributes.new('Color','FLOAT_COLOR','POINT')
for i,c in enumerate(C):
    g=1.0
    if OLD: g=1+1.6*max(0,noise.noise(Vector(V[i])*23)-.12)
    ca.data[i].color=(min(1,c[0]*.72*g),min(1,c[1]*.72*g),min(1,c[2]*.72*g),1)
for p in me.polygons: p.use_smooth=True
o=bpy.data.objects.new('raven',me); bpy.context.collection.objects.link(o)
# feather texture: left quarter a vane with its shaft, the rest lapped small feathers
n=512; yy,xx=np.mgrid[0:n,0:n]/n; img=np.ones((n,n,4),np.float32); base=np.full((n,n),.060)
v=xx/.25; shaft=np.exp(-((v-.5)/.035)**2); barbs=.5+.5*np.sin((yy*150+np.abs(v-.5)*46)*2*np.pi/2.0+rng.normal(0,.6,(n,1))); vane=.050+.022*barbs+.05*shaft+.018*rng.random((n,n))
rows=np.floor(yy*26); xo=(xx*22+.5*(rows%2)); fx=(xo%1)-.5; fy=(yy*26)%1; scale=np.clip(1-(fx*fx*3.4+fy*fy*.75),0,1); lap=.032+.058*scale+.014*rng.random((n,n))
base=np.where(xx<.25,vane,lap); tint=(1.0,.97,.93) if OLD else (.86,.94,1.14)
for k in range(3): img[...,k]=np.clip(base*tint[k]*.42,0,1)**(1/2.2)
im=bpy.data.images.new('raven_feathers',n,n); im.pixels.foreach_set(img.ravel()); im.pack()
m=bpy.data.materials.new('raven'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; t=nt.nodes.new('ShaderNodeTexImage'); t.image=im; vc=nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name='Color'; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1
nt.links.new(t.outputs[0],mx.inputs[6]); nt.links.new(vc.outputs[0],mx.inputs[7]); nt.links.new(mx.outputs[2],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.62 if OLD else .42; b.inputs['Metallic'].default_value=0; m.use_backface_culling=False; me.materials.append(m)
arm=bpy.data.armatures.new('rig'); a=bpy.data.objects.new('rig',arm); bpy.context.collection.objects.link(a); bpy.context.view_layer.objects.active=a; bpy.ops.object.mode_set(mode='EDIT')
B={'spine':((0,.12,0),(0,-.10,0),None),'neck':((0,-.10,.005),(0,-.18,.016),'spine'),'head':((0,-.18,.016),(0,-.30,.02),'neck'),'tail':((0,.13,0),(0,.34,0),'spine')}
for s,n_ in ((1,'L'),(-1,'R')):
    f=lambda v:(v.x*s,v.y,v.z); B['upper'+n_]=(f(S_),f(E_),'spine'); B['fore'+n_]=(f(E_),f(K_),'upper'+n_); B['hand'+n_]=(f(K_),f(T_),'fore'+n_)
for k,(h,t_,p) in B.items():
    e=arm.edit_bones.new(k); e.head=h; e.tail=t_; e.roll=0
    if p: e.parent=arm.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT')
for k in B: o.vertex_groups.new(name=k)
for i,w in enumerate(W):
    for k,x in w.items():
        if x>.001: o.vertex_groups[k].add([i],x,'REPLACE')
o.parent=a; o.modifiers.new('a','ARMATURE').object=a
FPS=20; LEN=7.0 if not OLD else 8.0; sc=bpy.context.scene; sc.render.fps=FPS; N=int(FPS*LEN)
act=bpy.data.actions.new('fly'); a.animation_data_create(); a.animation_data.action=act
rest={k:a.data.bones[k].matrix_local.to_quaternion() for k in B}
def setrot(k,axis_angles,f):    # rotations about the bird's own axes
    q=Matrix.Identity(3).to_quaternion()
    for ax,ang in axis_angles: q=(Matrix.Rotation(ang,3,ax).to_quaternion())@q
    pb=a.pose.bones[k]; pb.rotation_mode='QUATERNION'; pb.rotation_quaternion=rest[k].inverted()@q@rest[k]; pb.keyframe_insert('rotation_quaternion',frame=f)
beats=11 if not OLD else 12
for f in range(N+1):
    t=f/N; ph=0
    # beats for the first 5/8 of the round, then it holds its wings and glides
    flapT=.62; g=sm(0,.06,t)*(1-sm(flapT-.08,flapT,t)); ph=2*math.pi*beats*min(t,flapT)/flapT; w1=2*math.pi*t
    up_=g*math.radians(34)*math.sin(ph)+math.radians(7+3*(1-g)+2*(1-g)*math.sin(3*w1))
    lag=g*math.sin(ph-.9); fold=g*max(0,math.cos(ph))     # rising wing: half shut at the wrist
    for s,n_ in ((1,'L'),(-1,'R')):
        q=s*(1-g)*.03*math.sin(2*w1)
        setrot('upper'+n_,((Vector((0,1,0)),-s*(up_+q)),(Vector((1,0,0)),g*.16*math.cos(ph))),f)
        setrot('fore'+n_,((Vector((0,1,0)),-s*(g*.22*lag-.05*(1-g))),(Vector((0,0,1)),-s*(-.16*fold))),f)
        setrot('hand'+n_,((Vector((0,1,0)),-s*(g*.42*lag+.12*(1-g))),(Vector((0,0,1)),s*(-.42*fold))),f)
    setrot('spine',((Vector((1,0,0)),-.03*g*math.cos(ph)-.04),),f)
    pb=a.pose.bones['spine']; pb.location=(0,0,0); off=Vector((0,0,-.014*g*math.sin(ph))); pb.location=rest['spine'].inverted()@off; pb.keyframe_insert('location',frame=f)
    look=.35*sm(.66,.72,t)*(1-sm(.86,.95,t))*(1 if not OLD else -1)
    setrot('neck',((Vector((1,0,0)),.05),(Vector((0,0,1)),look*.4)),f); setrot('head',((Vector((1,0,0)),.10),(Vector((0,0,1)),look*.7)),f)
    setrot('tail',((Vector((1,0,0)),-.05*g*math.cos(ph)),(Vector((0,1,0)),.18*(1-g)*math.sin(2*w1))),f)
sc.frame_start=0; sc.frame_end=N; sc.frame_set(3)
if '--blend' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb','.blend'))
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_animations=True,export_animation_mode='ACTIONS',export_yup=True,export_image_format='JPEG',export_image_quality=88,export_vertex_color='MATERIAL',export_frame_range=False,export_optimize_animation_size=True)
print('RAVEN',len(V),len(F))
