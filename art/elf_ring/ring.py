# The ring of lights: seven crooked staffs with horn lanterns that go round with nobody holding them.
# blender -b --factory-startup -P ring.py -- FOLDER OUT.glb    (FOLDER has wood.jpg and wood_n.jpg; add --blend to keep the scene)
import bpy, math, random, sys, tempfile
from mathutils import Vector, Matrix, Quaternion, noise
O, OUT = sys.argv[sys.argv.index('--') + 1:][:2]
WORK = tempfile.mkdtemp()
N, ROUND, FPS, RADIUS = 7, 24.0, 6, 2.9      # few keys: a pack may bring 20 000
random.seed(5)
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc = bpy.context.scene; sc.render.fps = FPS

def image(name, size, f):
    im = bpy.data.images.new(name, size, size); px = [0.0] * (size * size * 4)
    for y in range(size):
        for x in range(size):
            i = 4 * (y * size + x); px[i:i + 4] = (*f(x / size, y / size), 1.0)
    im.pixels = px; im.file_format = 'JPEG'; im.filepath_raw = f'{WORK}/{name}.jpg'; im.save(); return bpy.data.images.load(f'{WORK}/{name}.jpg')
def torus(u, v, s): a, b = math.tau * u, math.tau * v; return Vector((math.cos(a), math.sin(a), math.cos(b))) * s + Vector((0, 0, math.sin(b) * s * .7))
def horn(u, v):      # thin scraped horn: long streaks, brown blotches, clearer towards the middle
    s = noise.noise(Vector((u * 26, v * 3, 1))) * .5 + noise.noise(torus(u, v, 1.6)) * .8
    soot = max(0, (v - .72) / .28) ** 1.5; k = max(0, min(1, .62 + .30 * s - .55 * soot)); return (.30 + .60 * k, .15 + .56 * k, .05 + .30 * k)
def iron(u, v):
    r = noise.noise(torus(u, v, 3.1)) + .5 * noise.noise(torus(u, v, 8.0)); t = max(0, min(1, r * 1.6)); return (.10 + .20 * t, .095 + .09 * t, .09 + .03 * t)
def mat(name, img, normal=None, rough=.9, glow=None, power=1.0, glow_img=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    if img: t = nt.nodes.new('ShaderNodeTexImage'); t.image = img; nt.links.new(t.outputs[0], b.inputs['Base Color'])
    if normal:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = normal; t.image.colorspace_settings.name = 'Non-Color'; q = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t.outputs[0], q.inputs['Color']); nt.links.new(q.outputs[0], b.inputs['Normal'])
    if glow: b.inputs['Emission Color'].default_value = (*glow, 1); b.inputs['Emission Strength'].default_value = power
    return m
WOOD = mat('wood', bpy.data.images.load(O + '/wood.jpg'), bpy.data.images.load(O + '/wood_n.jpg'))
IRON = mat('iron', image('iron', 128, iron), rough=.7)
HORN = mat('horn', image('horn', 256, horn), rough=.5, glow=(.95, .60, .22), power=2.2)
FLAME = mat('flame', None, glow=(1.0, .80, .42), power=14.0)

class Mesh:      # vertices with a bone each, faces with a material and uvs
    def __init__(self): self.v, self.b, self.f, self.m, self.uv = [], [], [], [], []
    def tube(self, rings, sides, mat, bone, us=1.0, vs=1.0, cap=True):   # rings: (centre, radius, frame) from one end to the other
        base = len(self.v); L = 0
        for k, (c, r, q, lump) in enumerate(rings):
            for s in range(sides):
                a = math.tau * s / sides; p = c + q @ Vector((math.cos(a), math.sin(a), 0)) * r * (1 + lump * noise.noise(Vector((math.cos(a) * 1.3, math.sin(a) * 1.3, k * .55 + c.x * 9))))
                self.v.append(p); self.b.append(bone)
        for k in range(len(rings) - 1):
            d = (rings[k + 1][0] - rings[k][0]).length + abs(rings[k + 1][1] - rings[k][1])
            for s in range(sides):
                t = (s + 1) % sides; self.f.append((base + k * sides + s, base + k * sides + t, base + (k + 1) * sides + t, base + (k + 1) * sides + s)); self.m.append(mat)
                self.uv.append(((s / sides * us, L * vs), ((s + 1) / sides * us, L * vs), ((s + 1) / sides * us, (L + d) * vs), (s / sides * us, (L + d) * vs)))
            L += d
        if cap:
            for k, rev in ((0, True), (len(rings) - 1, False)):
                ids = [base + k * sides + s for s in range(sides)]; self.f.append(tuple(reversed(ids)) if rev else tuple(ids)); self.m.append(mat); self.uv.append(tuple((.5 + .4 * math.cos(math.tau * s / sides), .5 + .4 * math.sin(math.tau * s / sides)) for s in range(sides)))
M = Mesh(); I = Quaternion()
def along(pts, radius, sides, mat, bone, lump=.18, vs=1.0, us=1.0):
    rings = []
    for k, p in enumerate(pts):
        d = (pts[min(k + 1, len(pts) - 1)] - pts[max(k - 1, 0)]).normalized(); rings.append((p, radius(k / (len(pts) - 1)), Vector((0, 0, 1)).rotation_difference(d), lump))
    M.tube(rings, sides, mat, bone, us, vs)
BONES = {'root': (Vector(), None)}
HANG = []
for i in range(N):
    # At rest every staff stands at the middle of the ring; its bone carries it round.
    h = (1.72, 1.55, 1.98, 1.36, 1.80, 1.62, 1.44)[i]; lean = random.uniform(-.05, .05); w = [random.uniform(-9, 9) for _ in range(2)]
    pts = [Vector((.035 * noise.noise(Vector((w[0], t * 3, 0))) + lean * t, .035 * noise.noise(Vector((w[1], t * 3, 4))), h * t)) for t in [k / 13 for k in range(14)]]
    end = pts[-1]; reach = random.uniform(.17, .23)
    crook = [end + Vector((reach * (1 - math.cos(a)) / 2 - .02 * math.sin(a), .012 * math.sin(3 * a), .105 * math.sin(a) * (1 if a < 1.6 else .8 + .2 * math.sin(a)))) for a in [math.pi * k / 9 for k in range(1, 10)]]
    pts += crook; tip = pts[-1]
    along(pts, lambda t: .0175 - .0085 * t + .003 * math.sin(t * 40 + i), 9, 0, f'staff{i}', .30, 1.5)
    stub = pts[4 + i % 5]; d = Vector((math.cos(i * 2.1), math.sin(i * 2.1), .7)).normalized(); along([stub, stub + d * .03, stub + d * .055], lambda t: .009 - .005 * t, 6, 0, f'staff{i}', .3)
    BONES[f'staff{i}'] = (Vector((0, 0, 0)), 'root'); top = tip + Vector((0, 0, .004)); BONES[f'lamp{i}'] = (top, f'staff{i}')
    b = f'lamp{i}'; s = (1.0, .92, 1.1, .82, 1.04, .95, .88)[i]; c = lambda z: top + Vector((0, 0, z * s))
    along([c(.0) + Vector((.008 * math.sin(a), 0, -.03 + .03 * math.cos(a))) * 1.0 for a in [math.pi * 2 * k / 10 for k in range(11)]], lambda t: .0022, 5, 1, b, 0)   # the ring it hangs by
    M.tube([(c(z), r * s, I, .05) for z, r in ((-.055, .006), (-.062, .020), (-.092, .045), (-.110, .064), (-.116, .068), (-.120, .062))], 18, 1, b, 2, 3)              # iron cap
    M.tube([(c(z), r * s, I, .035) for z, r in ((-.119, .050), (-.150, .0545), (-.190, .056), (-.230, .0545), (-.262, .050))], 20, 2, b, 1, 1 / (.15 * s), False)        # horn pane
    M.tube([(c(z), r * s, I, .06) for z, r in ((-.258, .056), (-.262, .064), (-.280, .066), (-.290, .058), (-.292, .030))], 18, 0, b, 1, 4)                             # turned foot
    for k in range(4):
        a = math.tau * k / 4 + .4; x = Vector((math.cos(a), math.sin(a), 0)) * .0585 * s
        along([c(-.116) + x, c(-.19) + x * 1.03, c(-.264) + x], lambda t: .0042 * s, 6, 0 if k % 2 else 1, b, .2, 3)
    BONES[f'flame{i}'] = (c(-.245), b); M.tube([(c(z), r * s, I, .10) for z, r in ((-.245, .004), (-.236, .0105), (-.222, .0125), (-.204, .0085), (-.188, .0035), (-.178, .0008))], 9, 3, f'flame{i}')
me = bpy.data.meshes.new('ring'); me.from_pydata(M.v, [], M.f); [me.materials.append(m) for m in (WOOD, IRON, HORN, FLAME)]
uv = me.uv_layers.new(name='uv')
for p, m, u in zip(me.polygons, M.m, M.uv):
    p.material_index = m; p.use_smooth = len(p.vertices) == 4
    for l, q in zip(p.loop_indices, u): uv.data[l].uv = q
me.validate(); ob = bpy.data.objects.new('ring', me); sc.collection.objects.link(ob)
for b in BONES: ob.vertex_groups.new(name=b).add([i for i, x in enumerate(M.b) if x == b], 1, 'REPLACE')
arm = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('rig', arm); sc.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
for b, (h, p) in BONES.items():
    e = arm.edit_bones.new(b); e.head = h; e.tail = h + Vector((0, .1, 0)); e.roll = 0
    if p: e.parent = arm.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT'); ob.parent = rig; ob.modifiers.new('a', 'ARMATURE').object = rig
rig.animation_data_create()
for pb in rig.pose.bones: pb.rotation_mode = 'QUATERNION'
REST = {b.name: b.matrix_local.to_3x3() for b in arm.bones}
def put(name, frame, loc=None, rot=None, scale=None):     # loc and rot in the model's axes
    pb = rig.pose.bones[name]; R = REST[name]
    if loc is not None: pb.location = R.inverted() @ loc; pb.keyframe_insert('location', frame=frame)
    if rot is not None: pb.rotation_quaternion = (R.inverted() @ rot.to_matrix() @ R).to_quaternion(); pb.keyframe_insert('rotation_quaternion', frame=frame)
    if scale is not None: pb.scale = (scale,) * 3; pb.keyframe_insert('scale', frame=frame)
ease = lambda x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, x)))
def clip(name, seconds, up, lit, step=1 / FPS):
    act = bpy.data.actions.new(name); rig.animation_data.action = act
    for k in range(int(round(seconds / step)) + 1):
        t = k * step; f = t * FPS
        for i in range(N):
            a = math.tau * (t / ROUND + i / N) + .09 * math.sin(math.tau * (2 * t / ROUND) + i); r = RADIUS + .22 * math.sin(math.tau * (3 * t / ROUND + i * .37)); beat = math.tau * (t * 20 / ROUND + i * .31)      # whole steps in a round, so that it closes
            put(f'staff{i}', f, Vector((r * math.cos(a), r * math.sin(a), .10 + .035 * math.sin(beat) - (1 - up(t, i)) * 1.1)), Quaternion((0, 0, 1), a + math.pi / 2) @ Quaternion((0, 1, 0), .05 * math.sin(beat * .5)) @ Quaternion((1, 0, 0), .06))
            put(f'lamp{i}', f, rot=Quaternion((0, 1, 0), .13 * math.sin(beat * .5 + 1.1)) @ Quaternion((1, 0, 0), .09 * math.sin(beat - .6)))
            put(f'flame{i}', f, scale=max(.001, lit(t, i) * (1 + .16 * noise.noise(Vector((3 * math.cos(math.tau * t / ROUND * 1), 3 * math.sin(math.tau * t / ROUND), i * 7))) + .10 * math.sin(math.tau * t * 31 / ROUND + i * 2))))
    try: curves = act.fcurves
    except AttributeError: curves = [c for l in act.layers for s in l.strips for g in s.channelbags for c in g.fcurves]
    for c in curves:
        for q in c.keyframe_points: q.interpolation = 'LINEAR'
    tr = rig.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, 0, act); rig.animation_data.action = None
sc.frame_start = 0
clip('idle', ROUND, lambda t, i: 1, lambda t, i: 1)
clip('appear', 6.5, lambda t, i: 1, lambda t, i: ease((t - .8 - i * .62) / .7))                       # lit one after another
clip('vanish', 4.5, lambda t, i: 1, lambda t, i: 1 - ease((t - .1 - ((i * 3) % N) * .33) / .35))       # and out, here and there
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animation_mode='NLA_TRACKS', export_image_format='JPEG', export_image_quality=85, export_yup=True, export_force_sampling=False, export_optimize_animation_size=False)
if '--blend' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb', '.blend'))
print('DONE', len(me.vertices), len(me.polygons))
