# ===== شخصيات عالم ترتيب ببليندر: جسم + هيكل عظمي + حركات + قطع لبس كثيرة بملف GLB واحد =====
# كل قطعة mesh باسم ثابت (اللعبة تظهر/تخفي القطع وتلوّنها حسب الخامة: skin, hair, main, second, shoe، والباقي ثابت).
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix, Quaternion, Euler
A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = A[0] if A else '/tmp/bl/av.glb'
RENDER = A[1] if len(A) > 1 else None   # لقطة اختبار
SHOW = A[2].split(',') if len(A) > 2 else None
POSE = A[3] if len(A) > 3 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; C = bpy.context
def link(o): sc.collection.objects.link(o); return o
def mesh_obj(name, bm): me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return link(bpy.data.objects.new(name, me))
def apply_mods(o):
    dg = C.evaluated_depsgraph_get(); ev = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(ev); o.modifiers.clear(); old = o.data; o.data = me; bpy.data.meshes.remove(old)
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
def to_mesh(o):  # منحنى ← mesh
    dg = C.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); nm = o.name; bpy.data.objects.remove(o); n = link(bpy.data.objects.new(nm, me)); n.name = nm; return n
def sphere(bm, r, loc, scale=(1, 1, 1), seg=24):
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r, matrix=Matrix.Translation(loc) @ Matrix.Diagonal((*scale, 1)))
def remesh(o, vs=.006, it=4):
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = vs; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = it; s.factor = .8; apply_mods(o); smooth(o)
def decimate(o, faces):
    n = len(o.data.polygons)
    if n > faces: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = faces / n; apply_mods(o); smooth(o)
def hexc(h): h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
MATS = {}
def mat(name, col='#ffffff', rough=.6, metal=0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*hexc(col), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    MATS[name] = m; return m
def setmat(o, m): o.data.materials.clear(); o.data.materials.append(m)
def curve(name, pts_r, depth, res=4, caps=True):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts_r) - 1)
    for bp, (p, r) in zip(sp.bezier_points, pts_r): bp.co = p; bp.radius = r; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    cu.bevel_depth = depth; cu.bevel_resolution = res; cu.use_fill_caps = caps; return to_mesh(link(bpy.data.objects.new(name, cu)))
PARTS = []  # (obj, kind) kind: rigid bone name أو None = وزن حسب المسافة
def part(o, m=None, bone=None, robe=False):
    if m: setmat(o, m)
    smooth(o); PARTS.append((o, bone, robe)); return o

# ===== الهيكل =====
J = {'pel': (0, 0, .98), 'sp': (0, 0, 1.15), 'ch': (0, 0, 1.33), 'nk': (0, 0, 1.52), 'hd': (0, 0, 1.6), 'top': (0, 0, 1.9),
     'shL': (.2, 0, 1.45), 'elL': (.29, .01, 1.19), 'wrL': (.33, .03, .95), 'haL': (.345, .035, .84),
     'hiL': (.1, 0, .93), 'knL': (.115, -.01, .52), 'anL': (.12, .02, .1), 'toL': (.12, -.12, .03)}
for k in list(J):
    if k.endswith('L'): x, y, z = J[k]; J[k[:-1] + 'R'] = (-x, y, z)
BONES = [('root', (0, 0, 0), (0, 0, .3), None), ('pelvis', 'pel', 'sp', 'root'), ('spine', 'sp', 'ch', 'pelvis'), ('chest', 'ch', 'nk', 'spine'), ('neck', 'nk', 'hd', 'chest'), ('head', 'hd', 'top', 'neck')]
for s in 'LR':
    BONES += [(f'upperarm_{s}', 'sh' + s, 'el' + s, 'chest'), (f'forearm_{s}', 'el' + s, 'wr' + s, f'upperarm_{s}'), (f'hand_{s}', 'wr' + s, 'ha' + s, f'forearm_{s}'),
              (f'thigh_{s}', 'hi' + s, 'kn' + s, 'pelvis'), (f'shin_{s}', 'kn' + s, 'an' + s, f'thigh_{s}'), (f'foot_{s}', 'an' + s, 'to' + s, f'shin_{s}')]
P = lambda v: Vector(J[v]) if isinstance(v, str) else Vector(v)
arm_d = bpy.data.armatures.new('rig'); rig = link(bpy.data.objects.new('rig', arm_d)); C.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
for n, a, b, par in BONES:
    e = arm_d.edit_bones.new(n); e.head = P(a); e.tail = P(b)
    if par: e.parent = arm_d.edit_bones[par]; e.use_connect = False
bpy.ops.object.mode_set(mode='OBJECT')
SEG = {n: (P(a), P(b)) for n, a, b, _ in BONES if n != 'root'}

# ===== الجسم =====
R = {'pel': (.15, .11), 'sp': (.15, .1), 'ch': (.19, .12), 'nk': (.055, .055), 'hd': (.05, .05), 'shL': (.07, .07), 'elL': (.05, .05), 'wrL': (.038, .035), 'haL': (.04, .03),
     'hiL': (.085, .085), 'knL': (.06, .06), 'anL': (.045, .045), 'toL': (.045, .03)}
for k in list(R):
    if k.endswith('L'): R[k[:-1] + 'R'] = R[k]
names = list(R); ed = [('pel', 'sp'), ('sp', 'ch'), ('ch', 'nk'), ('nk', 'hd')] + [e for s in 'LR' for e in [('ch', 'sh' + s), ('sh' + s, 'el' + s), ('el' + s, 'wr' + s), ('wr' + s, 'ha' + s), ('pel', 'hi' + s), ('hi' + s, 'kn' + s), ('kn' + s, 'an' + s), ('an' + s, 'to' + s)]]
me = bpy.data.meshes.new('body'); me.from_pydata([J[n] for n in names], [(names.index(a), names.index(b)) for a, b in ed], []); body = link(bpy.data.objects.new('body', me))
body.modifiers.new('skin', 'SKIN'); body.data.skin_vertices[0].data[names.index('pel')].use_root = True
for i, n in enumerate(names): body.data.skin_vertices[0].data[i].radius = R[n]
sd = body.modifiers.new('sub', 'SUBSURF'); sd.levels = 2; apply_mods(body)
bm = bmesh.new(); bm.from_mesh(body.data)
for s in (-1, 1): sphere(bm, .045, (s * .345, .03, .855), (.55, .95, 1.15), 16); sphere(bm, .018, (s * .33, 0, .87), (1, 1, 1.6), 10)
bm.to_mesh(body.data); bm.free(); remesh(body, .008, 6); decimate(body, 5000); part(body, mat('skin', '#c68b5e', .5))

# ===== الراس =====
HZ = 1.72; bm = bmesh.new()
sphere(bm, .125, (0, 0, HZ), (.92, .98, 1.05), 32); sphere(bm, .09, (0, -.035, HZ - .07), (1, .9, .85), 24)
for s in (-1, 1): sphere(bm, .05, (s * .06, -.07, HZ - .03), (1, .8, .8), 16); sphere(bm, .028, (s * .118, .005, HZ - .005), (.45, 1, 1.25), 12)
sphere(bm, .022, (0, -.123, HZ - .005), (.8, 1.1, 1.3), 16); sphere(bm, .016, (0, -.128, HZ - .03), (1.5, 1, .9), 12); sphere(bm, .05, (0, 0, HZ - .17), (1, 1, 1.4), 16)
head = mesh_obj('headm', bm); remesh(head, .004, 5); decimate(head, 3200); part(head, mat('skin'), 'head')
BLK = mat('k_black', '#141414', .4); WHT = mat('k_white', '#f2f2ee', .25); IRIS = mat('k_iris', '#4a2a14', .3); LIP = mat('k_lip', '#7a3a2e', .5); HL = mat('k_hl', '#ffffff', .05)
def eyes(name, style):
    objs = []
    for s in (-1, 1):
        ex, ey, ez = s * .043, -.096, HZ + .012
        if style == 'happy':
            objs.append(curve('e', [((ex - .018, ey - .018, ez - .004), 1), ((ex, ey - .024, ez + .01), 1), ((ex + .018, ey - .018, ez - .004), 1)], .004))
            setmat(objs[-1], BLK)
        else:
            bm = bmesh.new(); sphere(bm, .024, (ex, ey, ez), (1, .8, 1.05), 18); o = mesh_obj('w', bm); setmat(o, WHT); objs.append(o)
            bm = bmesh.new(); sphere(bm, .0145, (ex, ey - .0145, ez), (1, .4, 1.05), 14); o = mesh_obj('i', bm); setmat(o, IRIS); objs.append(o)
            bm = bmesh.new(); sphere(bm, .007, (ex, ey - .0205, ez), (1, .3, 1), 10); o = mesh_obj('p', bm); setmat(o, BLK); objs.append(o)
            bm = bmesh.new(); sphere(bm, .0026, (ex + s * .005, ey - .0225, ez + .006), (1, 1, 1), 6); o = mesh_obj('h', bm); setmat(o, HL); objs.append(o)
            if style == 'sleepy':  # جفن نازل بلون البشرة
                bm = bmesh.new(); sphere(bm, .0255, (ex, ey - .001, ez), (1.02, .82, 1.07), 18, )
                bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < ez + .002], context='VERTS'); o = mesh_obj('l', bm); setmat(o, mat('skin')); objs.append(o)
    return join(objs, name)
def join(objs, name):
    bm = bmesh.new(); mats = []
    for o in objs:
        me = o.data; me.transform(o.matrix_world); o.matrix_world = Matrix()
        m = me.materials[0] if me.materials else None
        if m not in mats: mats.append(m)
        mi = mats.index(m)
        for p in me.polygons: p.material_index = mi
        bm.from_mesh(me)
    for o in objs: bpy.data.objects.remove(o)
    n = mesh_obj(name, bm)
    for m in mats: n.data.materials.append(m)
    return n
for i, st in enumerate(['dot', 'happy', 'sleepy']): part(eyes(f'eyes_{i}', st), None, 'head')
def brow(name, ang, thick):
    objs = []
    for s in (-1, 1):
        ex, ey, ez = s * .043, -.096, HZ + .012
        objs.append(curve('b', [((ex - s * .022, ey - .012 + .005, ez + .03 - ang * s * 0 - (-ang if s > 0 else -ang) * 0), 1), ((ex, ey - .014, ez + .036), 1), ((ex + s * .022, ey - .012 + .005, ez + .03 + ang), 1)], thick))
    return part(join(objs, name), mat('hair', '#1b1512', .7), 'head')
brow('brow_0', 0, .0055); brow('brow_1', -.012, .006); brow('brow_2', .004, .0085)
part(curve('mouth_0', [((-.026, -.115, HZ - .058), 1), ((0, -.122, HZ - .066), 1), ((.026, -.115, HZ - .058), 1)], .0028), LIP, 'head')
bm = bmesh.new(); cv = bm.verts.new((0, -.121, HZ - .06)); rim = [bm.verts.new((math.cos(a) * .022, -.119 + abs(math.cos(a)) * .006, HZ - .06 - math.sin(a) * .02)) for a in [i / 16 * math.pi for i in range(17)]]
for a, b in zip(rim, rim[1:]): bm.faces.new((cv, b, a))
o = mesh_obj('mouth_1', bm); part(o, mat('k_mouth', '#5a1a14', .5), 'head')
bm = bmesh.new(); sphere(bm, .009, (0, -.118, HZ - .066), (1, .5, 1.3), 12); part(mesh_obj('mouth_2', bm), mat('k_mouth'), 'head')
# اللحية
def beard(name, full):
    bm = bmesh.new()
    if full: sphere(bm, .086, (0, -.03, HZ - .078), (1.0, .88, .8), 24)
    else: sphere(bm, .03, (0, -.105, HZ - .1), (1, .8, 1.2), 16)
    o = mesh_obj(name, bm); remesh(o, .004, 3)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > HZ - .05 or v.co.y > 0 or (v.co.z > HZ - .088 and abs(v.co.x) < .07 + (v.co.z - HZ + .088) * .0)], context='VERTS'); bm.to_mesh(o.data); bm.free()
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .006; apply_mods(o); decimate(o, 1500); return part(o, mat('hair'), 'head')
beard('beard_1', False); beard('beard_2', True)
part(curve('mus', [((-.03, -.115, HZ - .057), 1), ((0, -.124, HZ - .045), 1.1), ((.03, -.115, HZ - .057), 1)], .007), mat('hair'), 'head')
# الشعر
def hairpart(name, kind):
    bm = bmesh.new()
    if kind == 'curly':
        for i in range(16): a = i / 16 * math.tau; sphere(bm, .045, (math.cos(a) * .1, math.sin(a) * .09 + .02, HZ + .06 + math.sin(i * 2.1) * .015), (1, 1, 1), 10)
        sphere(bm, .11, (0, .02, HZ + .06), (1, 1, .8), 20)
    elif kind == 'long': sphere(bm, .135, (0, .01, HZ + .02), (.97, 1.02, .95), 24); sphere(bm, .12, (0, .05, HZ - .1), (1.05, .7, 1.4), 20)
    elif kind == 'bun': sphere(bm, .133, (0, .008, HZ + .025), (.95, 1, .9), 24); sphere(bm, .05, (0, .07, HZ + .13), (1, 1, 1), 14)
    elif kind == 'spiky':
        sphere(bm, .132, (0, .008, HZ + .02), (.95, 1, .9), 24)
        for i in range(9): a = (i - 4) * .3; bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=.04, radius2=0, depth=.1, matrix=Matrix.Translation((math.sin(a) * .1, .02 + abs(math.sin(a)) * .02, HZ + .1 + math.cos(a) * .03)) @ Matrix.Rotation(-a * .9, 4, 'Y') @ Matrix.Rotation(.25, 4, 'X'))
    else: sphere(bm, .132, (0, .008, HZ + .03), (.95, 1, .9), 24)
    o = mesh_obj(name, bm)
    if kind != 'spiky': remesh(o, .005, 3)
    cut = {'long': lambda v: v.co.y < -.05 and v.co.z < HZ + .066, 'curly': lambda v: v.co.y < -.04 and v.co.z < HZ + .064}.get(kind, lambda v: (v.co.y < -.045 and v.co.z < HZ + .064) or (v.co.z < HZ - .03 and v.co.y < .06) or v.co.z < HZ - .09)   # الغرة فوق الحواجب
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if cut(v)], context='VERTS'); bm.to_mesh(o.data); bm.free()
    if kind == 'short': so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .012; apply_mods(o)
    decimate(o, 1500); return part(o, mat('hair'), 'head')
for i, k in enumerate(['short', 'curly', 'long', 'bun', 'spiky']): hairpart(f'hair_{i}', k)

# ===== اللبس =====
def robe(name, rw, rh, zh, folds, m, K0=None, open_front=0, z_top=1.535, depth=(.62, .78)):
    bm = bmesh.new(); N, RR = 64, 40; rings = []
    K = K0 or [(1.535, .075), (1.5, .16), (1.45, .255), (1.36, .25), (1.15, rw), (zh, rh)]
    def prof(z):
        if z >= K[0][0]: return K[0][1]
        for (z0, r0), (z1, r1) in zip(K, K[1:]):
            if z1 <= z <= z0: u = (z0 - z) / (z0 - z1); return r0 + (r1 - r0) * (u if z1 > 1 else u ** 1.3)
        return K[-1][1]
    for j in range(RR + 1):
        t = j / RR; z = z_top + (zh - z_top) * t; r = prof(z); ring = []
        for i in range(N):
            a = i / N * math.tau; f = folds * (t ** 1.6) * (math.sin(a * 9) * .7 + math.sin(a * 5 + 1.3) * .5); rr = r + f
            ring.append(bm.verts.new((math.sin(a) * rr, -math.cos(a) * rr * (depth[0] if z > 1.3 else depth[1]), z)))
        rings.append(ring)
    for j in range(RR):
        for i in range(N):
            if open_front and (i < open_front or i >= N - open_front): continue
            bm.faces.new((rings[j][i], rings[j][(i + 1) % N], rings[j + 1][(i + 1) % N], rings[j + 1][i]))
    bm.normal_update(); inward = sum(1 for f in bm.faces if f.normal.dot(Vector((f.calc_center_median().x, f.calc_center_median().y, 0))) < 0)
    if inward > len(bm.faces) / 2: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    o = mesh_obj(name, bm); return part(o, m, None, True)
def sleeve(s, r0, r1, z_end=None):
    a = Vector(J['shL']) * Vector((s, 1, 1)) + Vector((-s * .06, 0, 0)); e = Vector(J['elL']) * Vector((s, 1, 1)) + Vector((s * .005, 0, 0)); b = Vector(J['wrL']) * Vector((s, 1, 1)) + Vector((0, 0, .04))
    if z_end: b = e.lerp(b, z_end)
    return curve('sl', [(a, r0 / .05), (e, (r0 + r1) / 2 / .05), (b, r1 / .05)], .05, 6, False)
def with_sleeves(name, body_o, r0, r1, m, z_end=None):
    PARTS[:] = [p for p in PARTS if p[0] is not body_o]
    nb = len(body_o.data.vertices)
    o = join([body_o] + [sleeve(s, r0, r1, z_end) for s in (-1, 1)], name); setmat(o, m); o['nb'] = nb   # النقاط بعد nb = أكمام
    return part(o, None, None, True)
MAIN, SEC, SHOE, GOLD = mat('main', '#f4f1ea', .75), mat('second', '#2b3245', .85), mat('shoe', '#3a2a22', .55), mat('k_gold', '#c9a227', .3, .9)
th = robe('_t', .2, .31, .02, .014, MAIN); th = with_sleeves('thobe', th, .088, .085, MAIN)
bpy.ops.mesh.primitive_torus_add(major_radius=.075, minor_radius=.012, location=(0, 0, 1.5)); col = C.object; col.scale = (1, .85, 1); apply_mods(col)
bts = []
for i in range(4): bm = bmesh.new(); sphere(bm, .007, (0, -.118 - i * .004, 1.44 - i * .045), (1, 1, 1), 8); bts.append(mesh_obj('b', bm))
setmat(col, MAIN); bt = join(bts, 'x'); setmat(bt, mat('k_btn', '#d9cfbf', .3)); part(join([col, bt], 'thobe_collar'), None, 'chest')
ab = robe('_a', .22, .36, .02, .02, MAIN); with_sleeves('abaya', ab, .088, .105, MAIN)
bi = robe('bisht', .23, .34, .04, .012, SEC, [(1.5, .14), (1.46, .24), (1.36, .245), (1.15, .23), (.04, .34)], 9, 1.5)
tr = []
for s in (-1, 1): tr.append(curve('tr', [((s * .1, -.15, 1.47), 1), ((s * .14, -.2, 1.0), 1), ((s * .2, -.25, .1), 1)], .006, 2))
part(join(tr, 'bisht_trim'), GOLD, None, True)
fa = robe('farwa', .24, .32, .3, .01, mat('k_farwa', '#6b4a2e', .9), [(1.5, .15), (1.46, .245), (1.36, .25), (1.15, .245), (.3, .32)], 8, 1.5)
fur = [curve('f', [((s * .09, -.17, 1.48), 1.4), ((s * .15, -.22, .9), 1.4), ((s * .19, -.26, .31), 1.4)], .025, 4) for s in (-1, 1)]
bpy.ops.mesh.primitive_torus_add(major_radius=.12, minor_radius=.04, location=(0, 0, 1.49)); fc = C.object; fc.scale = (1, .8, 1); apply_mods(fc)
part(join(fur + [fc], 'farwa_fur'), mat('k_fur', '#efe2c6', .95), None, True)
# فوق: هودي، تيشيرت، قميص رياضي، جاكيت
TOPK = [(1.535, .075), (1.5, .16), (1.45, .255), (1.36, .25), (1.15, .215), (.86, .22)]
ho = robe('_h', .21, .215, .86, .006, MAIN, TOPK); ho = with_sleeves('hoodie', ho, .088, .065, MAIN)
bpy.ops.mesh.primitive_torus_add(major_radius=.13, minor_radius=.05, location=(0, .05, 1.5), rotation=(.45, 0, 0)); hd = C.object; hd.scale = (1, .8, .7); apply_mods(hd); setmat(hd, MAIN); part(hd, None, 'chest'); hd.name = 'hoodie_hood'
ts = robe('_s', .21, .215, .88, .004, MAIN, TOPK); with_sleeves('tshirt', ts, .088, .07, MAIN, .45)
js = robe('_j', .21, .215, .88, .004, MAIN, TOPK); with_sleeves('jersey', js, .088, .07, MAIN, .45)
jk = robe('jacket', .235, .24, .84, .004, SEC, [(1.535, .085), (1.5, .175), (1.45, .272), (1.36, .267), (1.15, .235), (.84, .24)])
jk = with_sleeves('jacket', jk, .095, .072, SEC)
# تحت: بنطلون، شورت
def legs(name, z_end, r_top=.098, r_bot=.07):
    objs = []
    for s in (-1, 1):
        objs.append(curve('l', [((s * .1, 0, .97), r_top / .05), ((s * .115, -.01, .52), (r_top + r_bot) / 2 / .05), ((s * .12, .015, .1 + (.42 * (1 - z_end))), r_bot / .05)], .05, 6, False))
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=32, radius1=.19, radius2=.155, depth=.12, matrix=Matrix.Translation((0, 0, .95)) @ Matrix.Diagonal((1, .72, 1, 1))); objs.append(mesh_obj('w', bm))
    o = join(objs, name); setmat(o, SEC); return part(o, None, None)
legs('pants', 1); legs('shorts', .25, .1, .085)
# أحذية
def shoes(name, kind, m):
    objs = []
    for s in (-1, 1):
        bm = bmesh.new()
        if kind == 'sandal': sphere(bm, .05, (s * .12, -.05, .03), (1, 1.8, .45), 16)
        elif kind == 'boot': sphere(bm, .058, (s * .12, -.04, .05), (1, 1.75, .8), 18); bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=.06, radius2=.058, depth=.14, matrix=Matrix.Translation((s * .12, .01, .14)))
        else: sphere(bm, .062, (s * .12, -.04, .045), (1, 1.9, .75), 18)
        objs.append(mesh_obj('s', bm))
    o = join(objs, name); remesh(o, .005, 2) if kind != 'sandal' else None; decimate(o, 700); return part(o, m, None)
shoes('sandals', 'sandal', SHOE); shoes('sneakers', 'sneaker', SHOE); shoes('boots', 'boot', SHOE)

# ===== على الراس =====
def drape(name, m, size, front, ztop, bend, pin_w=.11):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=38, y_subdivisions=38, size=size, location=(0, front + size / 2, ztop + .05)); cl = C.object; cl.name = name
    vg = cl.vertex_groups.new(name='pin'); vg.add([v.index for v in cl.data.vertices if (cl.matrix_world @ v.co).y < front + .012 and abs((cl.matrix_world @ v.co).x) < pin_w], 1, 'REPLACE')
    for v in cl.data.vertices:
        w = cl.matrix_world @ v.co
        if w.y < front + .012: x = w.x; v.co.z -= x * x * 1.6; v.co.y += abs(x) * .55 * min(1, abs(x) / .12)
    for o in (head, body): o.modifiers.new('col', 'COLLISION'); o.collision.thickness_outer = .006
    cm = cl.modifiers.new('cloth', 'CLOTH'); s = cm.settings; s.quality = 8; s.mass = .25; s.tension_stiffness = 10; s.compression_stiffness = 10; s.bending_stiffness = bend; s.vertex_group_mass = 'pin'
    cm.collision_settings.distance_min = .004
    sc.frame_start = 1; sc.frame_end = 110; sc.frame_set(1)
    for f in range(1, 111): sc.frame_set(f)
    apply_mods(cl)
    for o in (head, body):
        for mm in list(o.modifiers):
            if mm.type == 'COLLISION': o.modifiers.remove(mm)
    sc.frame_set(1)
    so = cl.modifiers.new('so', 'SOLIDIFY'); so.thickness = .005; apply_mods(cl); return part(cl, m, 'head')
drape('shmagh', mat('k_shmagh', '#ffffff', .8), .74, -.125, HZ + .1, .15)
drape('shayla', mat('k_shayla', '#17151b', .7), .84, -.13, HZ + .08, .02, .13)
ag = []
for z, r in ((HZ + .1, .118), (HZ + .125, .11)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=.011, location=(0, .012, z)); o = C.object; o.scale = (.95, 1.02, 1); o.rotation_euler = (math.radians(-8), 0, 0); apply_mods(o); ag.append(o)
part(join(ag, 'agal'), BLK, 'head')
CZ = HZ + .078   # الكاب فوق الحواجب
bm = bmesh.new(); sphere(bm, .14, (0, .005, CZ), (.96, 1.02, .8), 28); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < CZ], context='VERTS')
bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=.1, radius2=.1, depth=.008, matrix=Matrix.Translation((0, -.13, CZ + .006)) @ Matrix.Diagonal((1, .72, 1, 1)) @ Matrix.Rotation(-.22, 4, 'X'))
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > -.06 and v.co.z < CZ + .011 and abs(v.co.z - (CZ + .006)) < .01 and math.hypot(v.co.x, v.co.y + .13) < .101 and v.co.y > -.02], context='VERTS')
o = mesh_obj('cap', bm); so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .008; apply_mods(o); part(o, MAIN, 'head')
bm = bmesh.new(); sphere(bm, .145, (0, .005, HZ + .068), (.96, 1.02, .9), 28); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < HZ + .055], context='VERTS')
sphere(bm, .03, (0, .005, HZ + .2), (1, 1, 1), 12); bmesh.ops.create_cone(bm, cap_ends=False, segments=28, radius1=.141, radius2=.141, depth=.032, matrix=Matrix.Translation((0, .005, HZ + .07)) @ Matrix.Diagonal((.96, 1.02, 1, 1)))
o = mesh_obj('beanie', bm); so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .01; apply_mods(o); part(o, MAIN, 'head')
bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=40, radius1=.1, radius2=.105, depth=.05, matrix=Matrix.Translation((0, .005, HZ + .13)))
for i in range(6): a = i / 6 * math.tau; bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=.018, radius2=0, depth=.05, matrix=Matrix.Translation((math.cos(a) * .102, math.sin(a) * .102 + .005, HZ + .175)))
o = mesh_obj('crown', bm); so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .006; apply_mods(o); part(o, GOLD, 'head')
# سماعات
hp = [curve('band', [((-.13, .0, HZ + .0), 1), ((0, .0, HZ + .16), 1), ((.13, .0, HZ + .0), 1)], .008, 3)]
for s in (-1, 1): bm = bmesh.new(); sphere(bm, .035, (s * .128, .0, HZ - .005), (.6, 1, 1), 14); hp.append(mesh_obj('c', bm))
part(join(hp, 'headphones'), mat('k_hp', '#ff5a52', .4), 'head')
# نظارات
def glasses(name, sun):
    objs = []
    for s in (-1, 1):
        bpy.ops.mesh.primitive_torus_add(major_radius=.022, minor_radius=.003, location=(s * .043, -.123, HZ + .012), rotation=(math.pi / 2, 0, 0)); o = C.object; apply_mods(o); setmat(o, BLK); objs.append(o)
        if sun: bpy.ops.mesh.primitive_cylinder_add(radius=.021, depth=.002, location=(s * .043, -.123, HZ + .012), rotation=(math.pi / 2, 0, 0)); o = C.object; apply_mods(o); setmat(o, mat('k_lens', '#101418', .1)); objs.append(o)
        objs.append(curve('arm', [((s * .065, -.12, HZ + .014), 1), ((s * .112, -.03, HZ + .014), 1)], .0025, 2)); setmat(objs[-1], BLK)
    objs.append(curve('br', [((-.021, -.124, HZ + .014), 1), ((.021, -.124, HZ + .014), 1)], .0025, 2)); setmat(objs[-1], BLK)
    return part(join(objs, name), None, 'head')
glasses('glasses_1', False); glasses('glasses_2', True)
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((0, .2, 1.25)) @ Matrix.Diagonal((.3, .13, .36, 1))); bp = mesh_obj('backpack', bm)
bv = bp.modifiers.new('bv', 'BEVEL'); bv.width = .04; bv.segments = 3; apply_mods(bp); part(bp, mat('k_bag', '#ff8a1f', .7), 'chest')

# ===== زي القائدة (جائزة) =====
BLKC, GOLDC = mat('k_off', '#17171c', .55), GOLD
oj = robe('_oj', .215, .225, .86, .003, MAIN, [(1.535, .08), (1.5, .17), (1.45, .262), (1.36, .258), (1.2, .218), (1.08, .2), (.86, .232)])
oj = with_sleeves('officer_jacket', oj, .09, .068, MAIN)
d = []
for i in range(4):
    z_ = 1.36 - i * .075; K_ = [(1.45, .262), (1.36, .258), (1.2, .218), (1.08, .2)]
    r_ = next(r0 + (r1 - r0) * (z0 - z_) / (z0 - z1) for (z0, r0), (z1, r1) in zip(K_, K_[1:]) if z1 <= z_ <= z0) * (.62 if z_ > 1.3 else .78)
    for s_ in (-1, 1): bm = bmesh.new(); sphere(bm, .011, (s_ * .055, -(math.sqrt(max(0, r_ * r_ - (.055 * .62) ** 2)) + .006), z_), (1, .6, 1), 8); d.append(mesh_obj('b', bm))
for s_ in (-1, 1):
    bm = bmesh.new(); sphere(bm, .07, (s_ * .22, 0, 1.47), (1, 1.1, .3), 14); d.append(mesh_obj('ep', bm))
    for k in range(7): a = (k / 6 - .5) * 2.2; d.append(curve('fr', [((s_ * (.22 + math.sin(a) * .06 * s_), math.cos(a) * -.06, 1.455), 1), ((s_ * (.23 + math.sin(a) * .07 * s_), math.cos(a) * -.07, 1.41), 1)], .006, 2))
    bpy.ops.mesh.primitive_torus_add(major_radius=.07, minor_radius=.008, location=(s_ * .33, .03, 1.0)); o = C.object; o.rotation_euler = (0, s_ * .15, 0); apply_mods(o); d.append(o)
part(join(d, 'officer_gold'), GOLDC, None)
bpy.ops.mesh.primitive_cylinder_add(radius=.085, depth=.07, location=(0, -.012, 1.51)); col = C.object; col.scale = (1, 1.15, 1); apply_mods(col); setmat(col, WHT)
tie = []
for s_ in (-1, 1): bm = bmesh.new(); sphere(bm, .036, (s_ * .034, -.118, 1.475), (1, .5, .62), 10); tie.append(mesh_obj('t', bm))
bm = bmesh.new(); sphere(bm, .014, (0, -.118, 1.475), (1, .7, 1), 8); tie.append(mesh_obj('t', bm))
for s_ in (-1, 1): tie.append(curve('tt', [((s_ * .006, -.122, 1.465), 1), ((s_ * .034, -.135, 1.38), 1)], .012, 2))
tj = join(tie, 'x'); setmat(tj, mat('k_tie', '#c8141e', .5)); part(join([col, tj], 'officer_tie'), None, 'chest')
# العباءة: وجه أسود وبطانة حمرا، مفتوحة من قدام
cp = robe('cape', .27, .34, .42, .01, mat('k_cape', '#141418', .6), [(1.5, .2), (1.46, .29), (1.36, .3), (1.15, .29), (.42, .34)], 10, 1.5)
ci = robe('cape_in', .262, .332, .43, .01, mat('k_capein', '#8a1424', .6), [(1.5, .19), (1.46, .282), (1.36, .292), (1.15, .282), (.43, .332)], 10, 1.5)
# سيف على اليسار
sw = [curve('bl', [((.2, -.02, .95), 1), ((.235, .02, .45), 1)], .009, 1)]; setmat(sw[0], mat('k_steel', '#c9ccd2', .2, .9))
h = [curve('hl', [((.19, -.035, 1.08), 1), ((.2, -.02, .96), 1)], .012, 2)]
bpy.ops.mesh.primitive_torus_add(major_radius=.035, minor_radius=.007, location=(.2, -.022, .965)); o = C.object; o.rotation_euler = (math.pi / 2, 0, .1); apply_mods(o); h.append(o)
hj = join(h, 'x'); setmat(hj, GOLDC); part(join(sw + [hj], 'sword'), None, 'pelvis')
gl = []
for s_ in (-1, 1): bm = bmesh.new(); sphere(bm, .05, (s_ * .345, .03, .865), (.62, 1.0, 1.2), 14); sphere(bm, .046, (s_ * .335, .02, .95), (1, 1, 1), 12); gl.append(mesh_obj('g', bm))
part(join(gl, 'gloves'), BLKC, None)
bt = []
for s_ in (-1, 1):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=.062, radius2=.072, depth=.4, matrix=Matrix.Translation((s_ * .12, .01, .3))); sphere(bm, .06, (s_ * .12, -.05, .05), (1, 1.8, .75), 16); bt.append(mesh_obj('b', bm))
o = join(bt, 'boots_tall'); remesh(o, .006, 2); decimate(o, 900); part(o, SHOE, None)
# كاب الضابط
bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=32, radius1=.125, radius2=.128, depth=.06, matrix=Matrix.Translation((0, .008, HZ + .135)) @ Matrix.Diagonal((.96, 1.04, 1, 1)))
bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=.17, radius2=.15, depth=.045, matrix=Matrix.Translation((0, .02, HZ + .185)) @ Matrix.Diagonal((1, 1.08, 1, 1)) @ Matrix.Rotation(.12, 4, 'X'))
bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=.11, radius2=.11, depth=.008, matrix=Matrix.Translation((0, -.115, HZ + .112)) @ Matrix.Diagonal((1, .6, 1, 1)) @ Matrix.Rotation(-.28, 4, 'X'))
o = mesh_obj('x', bm); setmat(o, mat('k_off'))
bpy.ops.mesh.primitive_torus_add(major_radius=.126, minor_radius=.009, location=(0, .008, HZ + .13)); band = C.object; band.scale = (.96, 1.04, 1); apply_mods(band)
bm = bmesh.new(); sphere(bm, .022, (0, -.13, HZ + .17), (1, .4, 1), 10); bg = mesh_obj('bd', bm); bj = join([band, bg], 'y'); setmat(bj, GOLDC)
part(join([o, bj], 'officer_cap'), None, 'head')
# شعر طويل ناعم لين الخصر
bm = bmesh.new(); sphere(bm, .134, (0, .008, HZ + .025), (.96, 1.02, .93), 24)
for i in range(9):
    x = (i - 4) * .03; bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((x * 1.1, .085 + abs(x) * .3, HZ - .2)) @ Matrix.Diagonal((.045, .035, .42, 1)))
for s_ in (-1, 1): bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((s_ * .12, -.02, HZ - .12)) @ Matrix.Diagonal((.03, .05, .26, 1)))
o = mesh_obj('hair_5', bm); remesh(o, .007, 4)
bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -.05 and v.co.z < HZ + .066 and abs(v.co.x) < .1], context='VERTS'); bm.to_mesh(o.data); bm.free(); decimate(o, 2000)
part(o, mat('hair'), None)

# ===== الأوزان =====
# الجسم: أقرب عظمتين. اللبس: ينسخ أوزان الجسم من أقرب نقطة (data transfer). ذيل الثوب: خليط ناعم حوض/فخذين. القطع الصلبة: عظمة وحدة.
def seg_dist(p, a, b):
    ab = b - a; t = max(0, min(1, (p - a).dot(ab) / ab.length_squared)); return (p - (a + ab * t)).length
def mkgroups(o): return {n: o.vertex_groups.new(name=n) for n in SEG}
G = mkgroups(body)
for v in body.data.vertices:
    p = body.matrix_world @ v.co; ds = sorted((seg_dist(p, *SEG[n]), n) for n in SEG)[:2]
    ws = [(n, 1 / (d + .01) ** 6) for d, n in ds]; tot = sum(w for _, w in ws)
    for n, w in ws: G[n].add([v.index], w / tot, 'REPLACE')
def skirt_w(p):
    k = min(.62, (.98 - p.z) / .55 * .62); sl = max(0, min(1, .5 + p.x / .22)); return [('pelvis', 1 - k), ('thigh_L', k * sl), ('thigh_R', k * (1 - sl))]
for o, bone, is_robe in PARTS:
    if o is body or o.name not in bpy.data.objects: continue
    gs = mkgroups(o)
    if bone:
        gs[bone].add([v.index for v in o.data.vertices], 1, 'REPLACE'); continue
    C.view_layer.objects.active = o
    dt = o.modifiers.new('dt', 'DATA_TRANSFER'); dt.object = body; dt.use_vert_data = True; dt.data_types_verts = {'VGROUP_WEIGHTS'}; dt.vert_mapping = 'POLYINTERP_NEAREST'
    dt.layers_vgroup_select_src = 'ALL'; dt.layers_vgroup_select_dst = 'NAME'
    bpy.ops.object.modifier_apply(modifier='dt'); gs = {n: o.vertex_groups[n] for n in SEG}
    if o.name in ('pants', 'shorts', 'sandals', 'sneakers', 'boots', 'boots_tall'):   # تحت: يتبع الحوض والرجلين بس (ما يطلع شوك مع اليد)
        OKB = ('pelvis', 'thigh_L', 'thigh_R', 'shin_L', 'shin_R', 'foot_L', 'foot_R')
        for v in o.data.vertices:
            cur = {o.vertex_groups[g.group].name: g.weight for g in v.groups}; bad = sum(w for k, w in cur.items() if k not in OKB)
            if not bad: continue
            vi = v.index
            for gi in [g.group for g in v.groups]: o.vertex_groups[gi].remove([vi])
            cur = {k: w for k, w in cur.items() if k in OKB}; cur['pelvis'] = cur.get('pelvis', 0) + bad
            for k, w in cur.items(): gs[k].add([vi], w, 'REPLACE')
        continue
    for v in o.data.vertices:   # الأكمام: تتبع سلسلة الذراع بس (ما تنشق لما يرفع يده)
        p = o.matrix_world @ v.co
        nb = o.get('nb')
        if nb is not None:   # جسم الثوب/الهودي: ما يتبع الذراع أبد (عشان ما يطلع جناح تحت الإبط)
            if v.index < nb:
                cur = {o.vertex_groups[g.group].name: g.weight for g in v.groups}; arm = sum(w for k, w in cur.items() if k.startswith(('upperarm', 'forearm', 'hand')))
                if arm:
                    vi = v.index
                    for gi in [g.group for g in v.groups]: o.vertex_groups[gi].remove([vi])
                    cur = {k: w for k, w in cur.items() if not k.startswith(('upperarm', 'forearm', 'hand'))}; cur['chest'] = cur.get('chest', 0) + arm
                    for k, w in cur.items(): gs[k].add([vi], w, 'REPLACE')
                continue
        elif abs(p.x) < .19 or p.z < .8 or o.name in ('cape', 'cape_in'): continue
        sd = 'L' if p.x > 0 else 'R'; ua, fa = SEG['upperarm_' + sd], SEG['forearm_' + sd]
        du, dfa = seg_dist(p, *ua), seg_dist(p, *fa)
        if min(du, dfa) > .14: continue
        ab = ua[1] - ua[0]; t = (p - ua[0]).dot(ab) / ab.length_squared
        ws = {'upperarm_' + sd: 1 / (du + .02) ** 4, 'forearm_' + sd: 1 / (dfa + .02) ** 4}; tot = sum(ws.values()); ws = {k: w / tot for k, w in ws.items()}
        sh = max(0, min(1, (.3 - t) / .4))   # قرب الكتف: يخلط مع الصدر
        if sh: ws = {k: w * (1 - sh) for k, w in ws.items()}; ws['chest'] = sh
        vi = v.index; old = [g.group for g in v.groups]
        for gi in old: o.vertex_groups[gi].remove([vi])
        for k, w in ws.items(): gs[k].add([vi], w, 'REPLACE')
    if o.name in ('cape', 'cape_in'):   # العباءة ما تتبع اليدين (تبقى على الكتوف)
        for v in o.data.vertices:
            vi = v.index; cur = {o.vertex_groups[g.group].name: g.weight for g in v.groups}
            arm = sum(w for k, w in cur.items() if k.startswith(('upperarm', 'forearm', 'hand')))
            if not arm: continue
            for gi in [g.group for g in v.groups]: o.vertex_groups[gi].remove([vi])
            cur = {k: w for k, w in cur.items() if not k.startswith(('upperarm', 'forearm', 'hand'))}; cur['chest'] = cur.get('chest', 0) + arm
            for k, w in cur.items(): gs[k].add([vi], w, 'REPLACE')
    if o.name == 'hair_5':   # الشعر الطويل: الفوق يتبع الراس والأطراف تتبع الصدر
        for v in o.data.vertices:
            p = o.matrix_world @ v.co; f = max(0, min(1, (p.z - (HZ - .17)) / .12)); vi = v.index
            cur = {o.vertex_groups[g.group].name: g.weight for g in v.groups}
            for gi in [g.group for g in v.groups]: o.vertex_groups[gi].remove([vi])
            ws = {k: w * (1 - f) for k, w in cur.items() if k in ('chest', 'spine', 'neck')}; tot = sum(ws.values()) or 1
            ws = {k: w / tot * (1 - f) for k, w in ws.items()}
            if not ws: ws = {'chest': 1 - f}
            ws['head'] = ws.get('head', 0) + f
            for k, w in ws.items(): gs[k].add([vi], w, 'REPLACE')
    if is_robe:
        for v in o.data.vertices:
            p = o.matrix_world @ v.co
            if p.z > 1.08 or abs(p.x) > .2 and p.z > .9: continue
            f = max(0, min(1, (1.08 - p.z) / .16)); cur = {gs[g.group].name if False else o.vertex_groups[g.group].name: g.weight for g in v.groups}
            sk = dict(skirt_w(p)); keys = set(cur) | set(sk)
            for n in keys: gs[n].add([v.index], cur.get(n, 0) * (1 - f) + sk.get(n, 0) * f, 'REPLACE')
for o, bone, is_robe in PARTS:
    if o.name not in bpy.data.objects: continue
    o.parent = rig; md = o.modifiers.new('arm', 'ARMATURE'); md.object = rig
# الجسم يتقسم مناطق عشان اللبس يخفي اللي تحته (ما يطلع الجلد من خلال القماش)
REG = {'b_torso': lambda c: .86 < c.z < 1.5 and abs(c.x) < .215, 'b_uarm': lambda c: c.z >= 1.16 and c.z < 1.5 and abs(c.x) >= .215, 'b_farm': lambda c: .925 < c.z < 1.16 and abs(c.x) >= .215,
       'b_thigh': lambda c: .5 < c.z <= .86 and abs(c.x) < .215, 'b_shin': lambda c: .13 < c.z <= .5, 'b_feet': lambda c: c.z <= .13}
def region(c):
    for k, f in REG.items():
        if f(c): return k
    return 'b_base'
for k in list(REG) + ['b_base']:
    o = body.copy(); o.data = body.data.copy(); o.name = k; sc.collection.objects.link(o)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if region(f.calc_center_median()) != k], context='FACES'); bm.to_mesh(o.data); bm.free()
bpy.data.objects.remove(body)

# ===== الحركات =====
pb = rig.pose.bones
for b in pb: b.rotation_mode = 'XYZ'
def key(frame, rots, loc=None):
    for b in pb: b.rotation_euler = (0, 0, 0)
    pb['root'].location = (0, 0, 0)
    for n, r in rots.items(): pb[n].rotation_euler = r
    if loc: pb['root'].location = (loc[0], loc[2], -loc[1])   # عظمة root واقفة: محورها Y = فوق
    for b in pb: b.keyframe_insert('rotation_euler', frame=frame)
    pb['root'].keyframe_insert('location', frame=frame)
def action(name, frames, fn):
    act = bpy.data.actions.new(name); rig.animation_data_create(); rig.animation_data.action = act
    for f in range(frames + 1): r, l = fn(f / frames); key(f + 1, r, l)
    act.use_fake_user = True
    tr = rig.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, 1, act); rig.animation_data.action = None
def gait(sw, bob, lean, armb):
    def f(t):
        a = math.sin(t * math.tau); c = math.cos(t * math.tau)
        r = {'thigh_L': (a * sw, 0, 0), 'thigh_R': (-a * sw, 0, 0), 'shin_L': (max(0, -c) * sw * 1.5 + .08, 0, 0), 'shin_R': (max(0, c) * sw * 1.5 + .08, 0, 0),
             'upperarm_L': (-a * sw * .8, 0, .06), 'upperarm_R': (a * sw * .8, 0, -.06), 'forearm_L': (-armb, 0, 0), 'forearm_R': (-armb, 0, 0), 'spine': (-lean, a * .07, 0), 'chest': (0, -a * .05, 0), 'pelvis': (0, -a * .09, 0), 'head': (lean * .6, 0, 0)}
        return r, (0, 0, abs(math.cos(t * math.tau)) * bob)
    return f
action('Idle', 48, lambda t: ({'spine': (math.sin(t * math.tau) * .02, 0, 0), 'upperarm_L': (0, 0, .05), 'upperarm_R': (0, 0, -.05), 'head': (0, math.sin(t * math.tau) * .05, 0)}, (0, 0, math.sin(t * math.tau) * .006)))
action('Walk', 32, gait(.5, .03, .04, .25)); action('Jog', 24, gait(.75, .05, .1, .8)); action('Run', 18, gait(.95, .07, .18, 1.2))
def aim_eulers(targets):   # نوجّه العظام لاتجاهات بفضاء الهيكل ونقرأ زواياها
    for p_ in pb: p_.rotation_euler = (0, 0, 0)
    C.view_layer.update(); out = {}
    for n, d in targets:
        p_ = pb[n]; rest = p_.bone.matrix_local.to_3x3(); q = rest.col[1].rotation_difference(Vector(d).normalized())
        p_.matrix = Matrix.Translation(p_.matrix.translation) @ (q.to_matrix() @ rest).to_4x4(); C.view_layer.update(); out[n] = tuple(p_.rotation_euler)
    for p_ in pb: p_.rotation_euler = (0, 0, 0)
    return out
SAL = aim_eulers([('upperarm_R', (-.9, -.32, .12)), ('forearm_R', (.78, -.12, .62)), ('hand_R', (.75, -.2, .62))])
WV1 = aim_eulers([('upperarm_R', (-.8, -.2, .5)), ('forearm_R', (-.45, -.15, .88)), ('hand_R', (-.45, -.15, .88))])
WV2 = aim_eulers([('upperarm_R', (-.8, -.2, .5)), ('forearm_R', (.12, -.15, .98)), ('hand_R', (.12, -.15, .98))])
def mixE(A, B, u): return {k: tuple(a + (b - a) * u for a, b in zip(A[k], B[k])) for k in A}
action('Wave', 30, lambda t: (dict(mixE(WV1, WV2, .5 + .5 * math.sin(t * math.tau * 2)), head=(0, 0, .08)), None))
action('Salute', 30, lambda t: (dict(SAL, head=(.04, 0, 0), chest=(-.02, 0, 0)), None))
SITL = aim_eulers([('thigh_L', (.62, -.72, -.12)), ('shin_L', (-.95, -.25, -.05)), ('thigh_R', (-.62, -.72, -.1)), ('shin_R', (.95, -.3, -.02)), ('upperarm_L', (.25, -.45, -.86)), ('forearm_L', (.15, -.85, -.5)), ('upperarm_R', (-.25, -.45, -.86)), ('forearm_R', (-.15, -.85, -.5))])
action('Sit', 20, lambda t: (dict(SITL, spine=(-.06 + math.sin(t * math.tau) * .015, 0, 0), head=(.05, 0, 0)), (0, 0, -.8)))   # تربيعة على الأرض
DA = aim_eulers([('upperarm_R', (-.55, -.2, .8)), ('forearm_R', (-.15, -.1, 1)), ('upperarm_L', (.85, -.25, -.35)), ('forearm_L', (.85, -.4, .25))])
DB = aim_eulers([('upperarm_L', (.55, -.2, .8)), ('forearm_L', (.15, -.1, 1)), ('upperarm_R', (-.85, -.25, -.35)), ('forearm_R', (-.85, -.4, .25))])
def dance(t):
    u = .5 + .5 * math.sin(t * math.tau * 2); r = mixE(DA, DB, u); b = abs(math.sin(t * math.tau * 2))
    r.update({'spine': (0, math.sin(t * math.tau * 2) * .18, math.sin(t * math.tau * 2) * .08), 'pelvis': (0, -math.sin(t * math.tau * 2) * .15, 0), 'head': (0, math.sin(t * math.tau * 2) * .12, -math.sin(t * math.tau * 4) * .06),
              'thigh_L': (-b * .3, 0, 0), 'thigh_R': (-(1 - b) * .3, 0, 0), 'shin_L': (b * .55, 0, 0), 'shin_R': ((1 - b) * .55, 0, 0)})
    return r, (0, 0, -b * .05 + .02)
action('Dance', 40, dance)
action('Chair', 20, lambda t: ({'thigh_L': (-1.5, 0, 0), 'thigh_R': (-1.5, 0, 0), 'shin_L': (1.5, 0, 0), 'shin_R': (1.5, 0, 0), 'upperarm_L': (-.5, 0, 0), 'upperarm_R': (-.5, 0, 0)}, (0, 0, -.5)))

if RENDER:  # لقطة اختبار
    for o in sc.objects:
        if o.type == 'MESH': o.hide_render = SHOW is not None and o.name not in SHOW
    if POSE:
        tr = rig.animation_data.nla_tracks
        for t in tr: t.mute = t.name != POSE.split(':')[0]
        sc.frame_set(int(POSE.split(':')[1]))
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*hexc('#f3ead8'), 1)
    def light(loc, e, sz):
        ld = bpy.data.lights.new('l', 'AREA'); ld.energy = e; ld.size = sz; o = link(bpy.data.objects.new('l', ld)); o.location = loc; o.rotation_euler = (Vector((0, 0, 1.2)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    light((-1.6, -2.2, 2.6), 170, 2.2); light((2.2, -1.2, 1.6), 50, 2); light((0, 2.2, 2.4), 140, 1.5)
    cam = bpy.data.cameras.new('c'); cam.lens = 70; co = link(bpy.data.objects.new('cam', cam)); sc.camera = co; co.location = (1.6, -4.4, 1.35); co.rotation_euler = (Vector((0, 0, .92)) - co.location).to_track_quat('-Z', 'Y').to_euler()
    r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True; r.resolution_x, r.resolution_y = 420, 640; r.filepath = RENDER; sc.view_settings.view_transform = 'AgX'
    bpy.ops.render.render(write_still=True)
else:
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_yup=True, export_apply=False, export_skins=True, export_morph=False)
print('done')
