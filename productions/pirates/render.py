"""Render one shot inside Blender.
blender -b pirates.blend -P render.py -- SHOT SPRITES_DIR OUT_DIR [--preview f1,f2,..] [--res 360] [--samples 8]
"""
import bpy, sys, os, math, json, random
from mathutils import Vector, Matrix, Quaternion, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from layout import *
from shots import shot, render_range, cam_at, char_pos, U, SHOTS
from looks import apply_look, srgb

argv = sys.argv[sys.argv.index('--') + 1:]
SNAME, SPR, OUT = argv[0], argv[1], argv[2]
PREVIEW = [int(x) for x in argv[argv.index('--preview') + 1].split(',')] if '--preview' in argv else None
RES = int(argv[argv.index('--res') + 1]) if '--res' in argv else 720
SAMPLES = int(argv[argv.index('--samples') + 1]) if '--samples' in argv else 10
s = shot(SNAME)
A, B = render_range(s)
if '--range' in argv:
    A, B = [int(x) for x in argv[argv.index('--range') + 1].split('-')]
sc = bpy.context.scene
sc.render.resolution_x, sc.render.resolution_y = RES, RES * 16 // 9
sc.eevee.taa_render_samples = SAMPLES
sc.frame_start, sc.frame_end = A, B
cam = bpy.data.objects['cam']
cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 36.0
look = s['look']
apply_look(look, s.get('sun'))
FILL = {'day': (0.42, '#b8c8ff'), 'golden': (0.45, '#ffd8b8'), 'golden_low': (0.5, '#ffd0b0'), 'sunset': (0.62, '#ffb8a0'),
        'sunset_hi': (0.62, '#ffb8a0'), 'night': (0.42, '#8898e8')}[look]
meta = json.load(open(os.path.join(SPR, SNAME, 'meta.json'))) if os.path.exists(os.path.join(SPR, SNAME, 'meta.json')) else {}
frames = PREVIEW or list(range(A, B + 1))


def keyall(ob, f, paths=('location', 'rotation_euler', 'scale')):
    for p in paths:
        ob.keyframe_insert(p, frame=f)


def const_interp(ob):
    if ob.animation_data and ob.animation_data.action:
        for fc in ob.animation_data.action.fcurves:
            for k in fc.keyframe_points:
                k.interpolation = 'CONSTANT'


# ------------------------------------------------------------------ camera
def cam_pose(f):
    p, t, lens, roll = cam_at(s['cam'], f)
    return Vector(p), Vector(t), lens, roll


for f in frames:
    p, t, lens, roll = cam_pose(f)
    cam.location = p
    q = (t - p).to_track_quat('-Z', 'Y')
    if roll:
        q = q @ Quaternion((0, 0, 1), math.radians(roll))
    cam.rotation_euler = q.to_euler()
    cam.data.lens = lens
    cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_euler', frame=f)
    cam.data.keyframe_insert('lens', frame=f)


# ------------------------------------------------------------------ sprites
def sprite_material(name, seq_dir, first):
    m = bpy.data.materials.new(name); m.use_nodes = True
    m.blend_method = 'CLIP'; m.shadow_method = 'CLIP'; m.alpha_threshold = 0.5
    m.show_transparent_back = False; m.use_backface_culling = False
    nt = m.node_tree; n = nt.nodes; L = nt.links
    for x in list(n):
        if x.type != 'OUTPUT_MATERIAL':
            n.remove(x)
    out = [x for x in n if x.type == 'OUTPUT_MATERIAL'][0]
    im = bpy.data.images.load(os.path.join(seq_dir, '%04d.png' % first))
    im.source = 'SEQUENCE'; im.alpha_mode = 'STRAIGHT'
    tex = n.new('ShaderNodeTexImage'); tex.image = im; tex.interpolation = 'Cubic'
    tex.image_user.frame_start = 1; tex.image_user.frame_offset = 0; tex.image_user.frame_duration = 5000
    tex.image_user.use_auto_refresh = True
    geo = n.new('ShaderNodeNewGeometry')
    sc_ = n.new('ShaderNodeVectorMath'); sc_.operation = 'SCALE'; sc_.inputs[3].default_value = 0.8
    L.new(geo.outputs['Incoming'], sc_.inputs[0])
    ad = n.new('ShaderNodeVectorMath'); ad.operation = 'ADD'; ad.inputs[1].default_value = (0, 0, 1)
    L.new(sc_.outputs[0], ad.inputs[0])
    nm = n.new('ShaderNodeVectorMath'); nm.operation = 'NORMALIZE'; L.new(ad.outputs[0], nm.inputs[0])
    dif = n.new('ShaderNodeBsdfDiffuse'); L.new(tex.outputs['Color'], dif.inputs['Color']); L.new(nm.outputs[0], dif.inputs['Normal'])
    mul = n.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs[0].default_value = 1.0
    L.new(tex.outputs['Color'], mul.inputs[6]); mul.inputs[7].default_value = srgb(FILL[1])
    em = n.new('ShaderNodeEmission'); L.new(mul.outputs[2], em.inputs[0]); em.inputs[1].default_value = FILL[0]
    add = n.new('ShaderNodeAddShader'); L.new(dif.outputs[0], add.inputs[0]); L.new(em.outputs[0], add.inputs[1])
    tr = n.new('ShaderNodeBsdfTransparent')
    mix = n.new('ShaderNodeMixShader'); L.new(tex.outputs['Alpha'], mix.inputs[0]); L.new(tr.outputs[0], mix.inputs[1]); L.new(add.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], out.inputs[0])
    return m


def sprite_plane(who):
    u = U[who]
    w, h0, h1 = 3.8 * u / 2, -0.42 * u, (5.0 - 0.42) * u
    me = bpy.data.meshes.new('spr_' + who)
    me.from_pydata([(-w, 0, h0), (w, 0, h0), (w, 0, h1), (-w, 0, h1)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name='UVMap')
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[i].uv = c
    ob = bpy.data.objects.new('spr_' + who, me)
    sc.collection.objects.link(ob)
    d = os.path.join(SPR, SNAME, who)
    first = sorted(os.listdir(d))[0]
    me.materials.append(sprite_material('mat_' + who, d, int(first[:4])))
    return ob


TILT = {'s07_pit': 0.75, 's08_hole': 1.0, 's01_cove': 0.0, 's12_finale': 0.0}.get(SNAME, 0.35)
planes = {}
for who in ('captain', 'pip', 'crab'):
    if who in s['chars'] and os.path.isdir(os.path.join(SPR, SNAME, who)):
        planes[who] = sprite_plane(who)


def face_cam(pos, campos, tilt=TILT):
    v = campos - pos
    rz = math.atan2(v.y, v.x) + math.pi / 2
    pitch = math.atan2(v.z, math.hypot(v.x, v.y))
    return Euler((-pitch * tilt, 0, rz), 'XYZ')


def anchor_world(ob_mat, who, anc):
    u = U[who]
    return ob_mat @ Vector((anc[0] * u, 0, -anc[1] * u))


for f in frames:
    campos = cam_pose(f)[0]
    mats = {}
    for who in ('captain', 'pip'):
        ob = planes.get(who)
        if not ob:
            continue
        p = char_pos(s, who, f)
        if p is None:
            ob.location = (0, 0, -100)
        else:
            ob.location = Vector(p)
            ob.rotation_euler = face_cam(Vector(p), campos)
        ob.scale = (1, 1, 1)
        keyall(ob, f)
        mats[who] = Matrix.LocRotScale(ob.location, ob.rotation_euler.to_quaternion(), Vector((1, 1, 1)))
    cob = planes.get('crab')
    if cob:
        m = meta.get(str(f), {}).get('crab')
        if not m:
            cob.location = (0, 0, -100)
        else:
            uc = U['crab']
            def attach_origin(m):
                anc = meta[str(f)]['anch'][m['to']][m['anchor']]
                pw = anchor_world(mats[m['to']], m['to'], anc)
                M = mats[m['to']]
                right = M.to_3x3() @ Vector((1, 0, 0)); up = M.to_3x3() @ Vector((0, 0, 1)); tocam = (campos - pw).normalized()
                if m.get('hang'):
                    # hang the crab from the nose by the tip of its big claw (face=-1: claw on the crab's screen-left)
                    tip = Vector((0.75 * m.get('face', -1), 0, 1.45)) * uc
                    sw = math.radians(m.get('swing', 0.0))
                    tip = Vector((tip.x * math.cos(sw) - tip.z * math.sin(sw), 0, tip.x * math.sin(sw) + tip.z * math.cos(sw)))
                    return pw - right * tip.x - up * tip.z + tocam * 0.07, sw
                return pw + tocam * 0.05 - up * 0.03, 0.0
            if m['mode'] == 'world':
                pos, roll = Vector(m['p']), 0.0
            elif m['mode'] == 'attach':
                pos, roll = attach_origin(m)
            else:
                p0 = Vector(m['p']); p1, roll = attach_origin(dict(m, hang=True))
                t = m['t']
                pos = p0.lerp(p1, t) + Vector((0, 0, m['h'] * 4 * t * (1 - t)))
                roll *= t
            cob.location = pos
            e = face_cam(pos, campos)
            cob.rotation_euler = (e.to_matrix() @ Matrix.Rotation(-roll, 3, 'Y')).to_euler('XYZ')
            cob.scale = (1, 1, m.get('squash', 1.0))
        keyall(cob, f)
for ob in planes.values():
    const_interp(ob)


# ------------------------------------------------------------------ world events
OB = bpy.data.objects
chest, lid, fill, heap = OB['chest_body'], OB['chest_lid'], OB['pit_fill'], OB['spoil_heap']
DZ = ground_h(*DIG)
order = [x['name'] for x in SHOTS]
idx = order.index(SNAME)
i_dig, i_pit, i_hole, i_chest = order.index('s06_dig'), order.index('s07_pit'), order.index('s08_hole'), order.index('s09_chest')


def strikes_before(f):
    n = 0
    for sh in SHOTS:
        for d in sh.get('digs', []):
            if d[1] <= f:
                n += 1
    return n


def throws_landed(f):
    n = 0
    for sh in SHOTS:
        for d in sh.get('digs', []):
            if d[2] and d[2] + 11 <= f:
                n += 1
    return n


for f in frames:
    # chest
    if idx >= i_chest:
        chest.location = (CHEST_OPEN[0], CHEST_OPEN[1], ground_h(*CHEST_OPEN) - 0.01)
        chest.rotation_euler = (0, 0, CHEST_OPEN_ROT)
    else:
        chest.location = (DIG[0], DIG[1], DZ - PIT_DEPTH); chest.rotation_euler = (0, 0, CHEST_ROT)
    keyall(chest, f, ('location', 'rotation_euler'))
    # lid
    ang = 0.0
    if SNAME == 's09_chest':
        lo = s['lid_open']
        if lo <= f < lo + 8:
            t = (f - lo) / 8
            ang = -1.95 * (1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2)
        if lo - 3 <= f < lo:
            ang = -0.05 * (f - lo + 3)        # the lid rattles up before it flies open
        if f >= lo + 8:
            k = f - lo - 8
            ang = -1.95 + 0.12 * math.exp(-k / 4) * math.cos(k * 0.9)
    elif SNAME == 's10_flail':
        ang = -1.95
    lid.rotation_euler = (ang, 0, 0); lid.keyframe_insert('rotation_euler', frame=f)
    # fill disc (sand surface inside the pit)
    n = strikes_before(f)
    fz = -0.035 * min(n, 5)
    if any(sh.get('clunk') and f >= sh['clunk'] for sh in SHOTS):
        fz = -0.33
    if idx >= i_chest:
        fz = -0.9
    fill.location = (DIG[0], DIG[1], DZ + 0.005 + fz); fill.keyframe_insert('location', frame=f)
    # spoil heap grows with each landed throw
    k = throws_landed(f)
    sc_ = 0.12 if k == 0 and idx <= i_dig else min(1.0, 0.3 + 0.17 * k) if idx <= i_dig else 1.0
    if idx < i_dig:
        sc_ = 0.001
    heap.scale = (sc_, sc_, sc_ * 0.9); heap.keyframe_insert('scale', frame=f)
for x in (chest, lid, fill, heap):
    const_interp(x)

# sand spray from each throw: clumps fly in arcs from the shovel to the heap (gravity in z, ease-out in xy)
sprays = [OB['spray%d' % i] for i in range(6)]
digs = s.get('digs', [])
cap0 = char_pos(s, 'captain', A) if 'captain' in s['chars'] else None
for i, sp in enumerate(sprays):
    rnd = random.Random(i)
    for f in frames:
        sp.location = (0, 0, -50); sp.scale = (1, 1, 1)
        for (r, st, rel) in digs:
            if not rel:
                continue
            d = f - (rel + i % 3)
            if 0 <= d <= 12 and cap0:
                t = d / 12
                p0 = Vector((cap0[0] + 0.05, cap0[1] - 0.1, cap0[2] + 1.75))
                p1 = Vector((HEAP[0] + rnd.uniform(-0.3, 0.3), HEAP[1] + rnd.uniform(-0.2, 0.2), ground_h(*HEAP) + 0.25))
                xy = p0.lerp(p1, 1 - (1 - t) ** 2)
                z = p0.z + (p1.z - p0.z) * t + 0.7 * 4 * t * (1 - t) * (1 + 0.2 * (i % 2))
                sp.location = (xy.x + rnd.uniform(-0.05, 0.05), xy.y, z)
                sp.scale = (1 + 0.3 * (1 - t), 1 + 0.3 * (1 - t), 1 - 0.2 * (1 - t))
        keyall(sp, f, ('location', 'scale'))
    const_interp(sp)

# gulls (day shots only): loose circles, uneven flaps, random stagger
for i in range(5):
    g = OB['gull%d' % i]
    rnd = random.Random(40 + i)
    if look not in ('day', 'golden') or SNAME in ('s03_scope',):
        g.location = (0, 0, -100); keyall(g, A, ('location',)); continue
    if SNAME == 's01_cove':
        c, r, z = Vector((10 + rnd.uniform(-6, 6), -40 + rnd.uniform(-6, 6), 0)), rnd.uniform(6, 12), rnd.uniform(14, 22)
    elif SNAME == 's05_jetty':
        c, r, z = Vector((6 + rnd.uniform(-4, 4), -24 + rnd.uniform(-4, 4), 0)), rnd.uniform(4, 8), rnd.uniform(5, 9)
    else:
        c, r, z = Vector((2 + rnd.uniform(-5, 5), -30 + rnd.uniform(-5, 5), 0)), rnd.uniform(5, 9), rnd.uniform(9, 14)
    w = rnd.uniform(0.012, 0.02) * rnd.choice((-1, 1)); ph = rnd.uniform(0, 6.3)
    for f in frames:
        a = ph + w * f
        g.location = (c.x + r * math.cos(a), c.y + r * math.sin(a), z + 0.6 * math.sin(f * 0.03 + i))
        g.rotation_euler = (0.35 * math.sin(f * 0.45 + i * 1.7) * (1 if (f // 40 + i) % 3 else 0.2), 0, a + (math.pi if w > 0 else 0) + math.pi / 2)
        g.scale = (1.4, 1.4, 1.4)
        keyall(g, f)

# ------------------------------------------------------------------ depth of field (slight, background only)
cam.data.dof.use_dof = s.get('focus') not in ('ship', 'far')
cam.data.dof.aperture_fstop = 3.2
for f in frames:
    foc = s.get('focus')
    if foc in ('captain', 'pip') and foc in s['chars']:
        p = char_pos(s, foc, f)
        tgt = Vector(p) + Vector((0, 0, 1.3)) if p else Vector(cam_at(s['cam'], f)[1])
    elif foc == 'pit':
        tgt = Vector((DIG[0], DIG[1], DZ))
    elif foc == 'chest':
        tgt = Vector((CHEST_OPEN[0], CHEST_OPEN[1], ground_h(*CHEST_OPEN) + 0.6))
    else:
        tgt = Vector(cam_at(s['cam'], f)[1])
    cam.data.dof.focus_distance = (tgt - cam_pose(f)[0]).length
    cam.data.dof.keyframe_insert('focus_distance', frame=f)

# ------------------------------------------------------------------ render
os.makedirs(OUT, exist_ok=True)
sc.render.image_settings.file_format = 'PNG'
if PREVIEW:
    for f in PREVIEW:
        sc.frame_set(f)
        sc.render.filepath = os.path.join(OUT, '%s_%04d.png' % (SNAME, f))
        bpy.ops.render.render(write_still=True)
else:
    sc.render.filepath = os.path.join(OUT, SNAME, '')
    sc.render.use_overwrite = False; sc.render.use_placeholder = True
    bpy.ops.render.render(animation=True)
print('DONE', SNAME)
