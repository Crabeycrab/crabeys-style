"""Builds the cove for "The Crab's Doubloon" in Blender 4.0 (run: blender -b --factory-startup -P world.py -- out.blend)

Island beach with a bent palm, a fishing hut and a jetty; a pirate ship anchored in the cove; sea, sky,
clouds, far islands. Every set object gets a tinted inverted-hull ink line (thin, maroon-brown / navy-violet,
never black), hand-painted procedural textures, and casts/receives shadows from one sun.
"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix, Euler, Quaternion

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from layout import *          # shared coordinates (pure python)

R = random.Random(7)
INK_WARM = (0x42 / 255, 0x2a / 255, 0x2d / 255)
INK_COOL = (0x49 / 255, 0x4e / 255, 0x6e / 255)


def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)


# ------------------------------------------------------------------ scene reset
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
for m in list(bpy.data.meshes):
    bpy.data.meshes.remove(m)
SC = bpy.context.scene


def coll(name):
    c = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    if c.name not in SC.collection.children:
        SC.collection.children.link(c)
    return c


# ------------------------------------------------------------------ materials
_mats = {}


def outline_mat(col=INK_WARM, name=None):
    name = name or 'ink_%d%d%d' % tuple(int(c * 99) for c in col)
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; m.use_backface_culling = True
    nt = m.node_tree; n = nt.nodes
    n.remove(n['Principled BSDF'])
    e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = tuple(c ** 2.2 for c in col) + (1,); e.inputs[1].default_value = 1.0
    nt.links.new(e.outputs[0], n['Material Output'].inputs[0])
    m.shadow_method = 'NONE'
    _mats[name] = m
    return m


def pmat(name, c1, c2=None, scale=3.0, rough=0.8, kind='noise', bump=0.25, spec=0.25, metal=0.0, emit=None, emit_str=0.0,
         c3=None, stripe=None, coat=0.0, alpha=None, vcol=False, zmix=None):
    """hand-painted procedural material: soft two/three-tone colour drift, optional wood grain or stripes, light bump"""
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; n = nt.nodes; L = nt.links
    bsdf = n['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    bsdf.inputs['Specular IOR Level'].default_value = spec
    tc = n.new('ShaderNodeTexCoord')
    mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale, scale, scale)
    L.new(tc.outputs['Object'], mp.inputs[0])
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.2; nz.inputs['Detail'].default_value = 4; nz.inputs['Roughness'].default_value = 0.62
    L.new(mp.outputs[0], nz.inputs[0])
    ramp = n.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.32; ramp.color_ramp.elements[1].position = 0.7
    ramp.color_ramp.elements[0].color = srgb(c1); ramp.color_ramp.elements[1].color = srgb(c2 or c1)
    fac = nz.outputs['Fac']
    if kind == 'wood':
        wv = n.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'Z'
        wv.inputs['Scale'].default_value = 3.0; wv.inputs['Distortion'].default_value = 6; wv.inputs['Detail'].default_value = 3
        L.new(mp.outputs[0], wv.inputs[0])
        mx = n.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = 0.45
        L.new(wv.outputs['Fac'], mx.inputs[0]); L.new(nz.outputs['Fac'], mx.inputs[2])
        fac = mx.outputs[0]
    elif kind == 'planks':   # boards along X with dark seams
        wv = n.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'Y'; wv.wave_profile = 'SAW'
        wv.inputs['Scale'].default_value = stripe or 1.0; wv.inputs['Distortion'].default_value = 0.0
        L.new(tc.outputs['Object'], wv.inputs[0])
        sm = n.new('ShaderNodeMapRange'); sm.inputs[1].default_value = 0.0; sm.inputs[2].default_value = 0.06
        L.new(wv.outputs['Fac'], sm.inputs[0])
        mx = n.new('ShaderNodeMath'); mx.operation = 'MULTIPLY'
        L.new(sm.outputs[0], mx.inputs[0]); L.new(nz.outputs['Fac'], mx.inputs[1])
        fac = mx.outputs[0]
        ramp.color_ramp.elements[0].position = 0.0
        e = ramp.color_ramp.elements.new(0.08); e.color = srgb(c3 or c1)
        ramp.color_ramp.elements[0].color = srgb('#3a2418')
    L.new(fac, ramp.inputs[0])
    col = ramp.outputs[0]
    if vcol:
        at = n.new('ShaderNodeVertexColor'); at.layer_name = 'col'
        mm = n.new('ShaderNodeMix'); mm.data_type = 'RGBA'; mm.blend_type = 'MULTIPLY'; mm.inputs[0].default_value = 1.0
        L.new(at.outputs[0], mm.inputs[6]); L.new(ramp.outputs[0], mm.inputs[7])
        col = mm.outputs[2]
    if zmix:   # (z_threshold, colour above, softness) e.g. black band on the hull above the waterline
        sep = n.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
        mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = zmix[0]; mr.inputs[2].default_value = zmix[0] + zmix[2]
        L.new(sep.outputs[2], mr.inputs[0])
        mm = n.new('ShaderNodeMix'); mm.data_type = 'RGBA'
        L.new(mr.outputs[0], mm.inputs[0]); L.new(col, mm.inputs[6]); mm.inputs[7].default_value = srgb(zmix[1])
        col = mm.outputs[2]
    L.new(col, bsdf.inputs['Base Color'])
    if bump:
        bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = 0.05
        L.new(nz.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs[0], bsdf.inputs['Normal'])
    if emit:
        bsdf.inputs['Emission Color'].default_value = srgb(emit); bsdf.inputs['Emission Strength'].default_value = emit_str
    if coat:
        bsdf.inputs['Coat Weight'].default_value = coat
    _mats[name] = m
    return m


def emit_mat(name, col, strength):
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; n = nt.nodes
    n.remove(n['Principled BSDF'])
    e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = srgb(col); e.inputs[1].default_value = strength
    nt.links.new(e.outputs[0], n['Material Output'].inputs[0])
    _mats[name] = m
    return m


# ------------------------------------------------------------------ mesh builder
class MB:
    def __init__(self, name, mat, ink=0.02, ink_col=INK_WARM, smooth=False, coll_name='set', shadow=True):
        self.name, self.mat, self.ink, self.ink_col, self.smooth, self.cn = name, mat, ink, ink_col, smooth, coll_name
        self.bm = bmesh.new()
        self.col_layer = None

    def _M(self, c, rot=(0, 0, 0), scale=(1, 1, 1)):
        R_ = rot.to_matrix().to_4x4() if isinstance(rot, (Quaternion, Euler)) else Euler(rot).to_matrix().to_4x4()
        return Matrix.Translation(Vector(c)) @ R_ @ Matrix.Diagonal(Vector(tuple(scale) + (1,)))

    def box(self, c, size, rot=(0, 0, 0)):
        bmesh.ops.create_cube(self.bm, size=1.0, matrix=self._M(c, rot, size))

    def cyl(self, p0, p1, r0, r1=None, seg=10, cap=True):
        p0, p1 = Vector(p0), Vector(p1)
        d = p1 - p0
        q = Vector((0, 0, 1)).rotation_difference(d.normalized())
        bmesh.ops.create_cone(self.bm, cap_ends=cap, cap_tris=False, segments=seg, radius1=r0, radius2=r1 if r1 is not None else r0,
                              depth=d.length, matrix=Matrix.Translation((p0 + p1) / 2) @ q.to_matrix().to_4x4())

    def sphere(self, c, r, scale=(1, 1, 1), rot=(0, 0, 0), seg=14):
        bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=max(6, seg // 2), radius=r, matrix=self._M(c, rot, scale))

    def ico(self, c, r, scale=(1, 1, 1), rot=(0, 0, 0), sub=2, jitter=0.0):
        res = bmesh.ops.create_icosphere(self.bm, subdivisions=sub, radius=r, matrix=self._M(c, rot, scale))
        if jitter:
            cv = Vector(c)
            for v in res['verts']:
                dv = v.co - cv
                v.co += dv * R.uniform(-jitter, jitter)

    def torus(self, c, R0, r, rot=(0, 0, 0), seg=16, sseg=6):
        M = self._M(c, rot)
        verts = []
        for i in range(seg):
            a = 2 * math.pi * i / seg
            ring = []
            for j in range(sseg):
                b = 2 * math.pi * j / sseg
                p = Vector(((R0 + r * math.cos(b)) * math.cos(a), (R0 + r * math.cos(b)) * math.sin(a), r * math.sin(b)))
                ring.append(self.bm.verts.new(M @ p))
            verts.append(ring)
        for i in range(seg):
            for j in range(sseg):
                a, b = verts[i][j], verts[i][(j + 1) % sseg]
                c2, d = verts[(i + 1) % seg][(j + 1) % sseg], verts[(i + 1) % seg][j]
                self.bm.faces.new((a, b, c2, d))

    def poly(self, pts, z0=None):
        vs = [self.bm.verts.new(Vector(p)) for p in pts]
        return self.bm.faces.new(vs)

    def prism(self, pts2d, z0, z1, M=Matrix()):
        """extrude a 2D polygon (xy) from z0 to z1, closed"""
        bot = [self.bm.verts.new(M @ Vector((x, y, z0))) for x, y in pts2d]
        top = [self.bm.verts.new(M @ Vector((x, y, z1))) for x, y in pts2d]
        self.bm.faces.new(list(reversed(bot))); self.bm.faces.new(top)
        n = len(pts2d)
        for i in range(n):
            self.bm.faces.new((bot[i], bot[(i + 1) % n], top[(i + 1) % n], top[i]))

    def finish(self, loc=(0, 0, 0), rot=(0, 0, 0)):
        me = bpy.data.meshes.new(self.name)
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        self.bm.to_mesh(me); self.bm.free()
        for p in me.polygons:
            p.use_smooth = self.smooth
        ob = bpy.data.objects.new(self.name, me)
        coll(self.cn).objects.link(ob)
        ob.location = loc; ob.rotation_euler = rot
        mats = self.mat if isinstance(self.mat, (list, tuple)) else [self.mat]
        for m in mats:
            me.materials.append(m)
        if self.ink:
            me.materials.append(outline_mat(self.ink_col))
            md = ob.modifiers.new('ink', 'SOLIDIFY')
            md.thickness = self.ink; md.offset = 1.0; md.use_flip_normals = True; md.use_rim = False
            md.material_offset = len(mats)
        return ob


def mesh_obj(name, verts, faces, mat, cols=None, ink=0.0, smooth=False, cn='set'):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    if cols is not None:
        ca = me.color_attributes.new('col', 'BYTE_COLOR', 'POINT')
        for i, c in enumerate(cols):
            ca.data[i].color = c
    for p in me.polygons:
        p.use_smooth = smooth
    ob = bpy.data.objects.new(name, me)
    coll(cn).objects.link(ob)
    mats = mat if isinstance(mat, (list, tuple)) else [mat]
    for m in mats:
        me.materials.append(m)
    if ink:
        me.materials.append(outline_mat(INK_WARM))
        md = ob.modifiers.new('ink', 'SOLIDIFY'); md.thickness = ink; md.offset = 1.0; md.use_flip_normals = True; md.use_rim = False
        md.material_offset = len(mats)
    return ob


def lin(c):
    return c[:3] + (1.0,)


# ================================================================== ISLAND
def build_ground():
    # dense near the beach shots, coarser further out: a 140 x 120 m grid
    x0, x1, y0, y1 = -60, 60, -36, 62
    nx, ny = 240, 196
    verts, faces, cols = [], [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x = x0 + (x1 - x0) * i / nx; y = y0 + (y1 - y0) * j / ny
            z = ground_h(x, y)
            verts.append((x, y, z))
            d = island_d(x, y)
            g = max(0.0, min(1.0, (d - 9.5 + 1.2 * math.sin(x * 0.7) * math.cos(y * 0.5)) / 2.0))   # jungle floor
            wet = max(0.0, min(1.0, 1 - (z - 0.02) / 0.22))
            cols.append((g, wet, 0.0, 1.0))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            faces.append((a, a + 1, a + nx + 2, a + nx + 1))
    m = bpy.data.materials.new('ground'); m.use_nodes = True
    nt = m.node_tree; n = nt.nodes; L = nt.links
    bsdf = n['Principled BSDF']; bsdf.inputs['Roughness'].default_value = 0.92; bsdf.inputs['Specular IOR Level'].default_value = 0.15
    tc = n.new('ShaderNodeTexCoord')
    at = n.new('ShaderNodeVertexColor'); at.layer_name = 'col'
    sep = n.new('ShaderNodeSeparateColor'); L.new(at.outputs[0], sep.inputs[0])
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.35; nz.inputs['Detail'].default_value = 5
    L.new(tc.outputs['Object'], nz.inputs[0])
    nz2 = n.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 3.0; nz2.inputs['Detail'].default_value = 3
    L.new(tc.outputs['Object'], nz2.inputs[0])
    # wind ripples on dry sand
    wv = n.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'X'
    wv.inputs['Scale'].default_value = 1.6; wv.inputs['Distortion'].default_value = 7; wv.inputs['Detail'].default_value = 2; wv.inputs['Detail Scale'].default_value = 1.5
    mpw = n.new('ShaderNodeMapping'); mpw.inputs['Rotation'].default_value = (0, 0, 0.5); mpw.inputs['Scale'].default_value = (0.6, 1.3, 1)
    L.new(tc.outputs['Object'], mpw.inputs[0]); L.new(mpw.outputs[0], wv.inputs[0])
    sand = n.new('ShaderNodeValToRGB')
    sand.color_ramp.elements[0].color = srgb('#e7c58a'); sand.color_ramp.elements[1].color = srgb('#f6dcab')
    sand.color_ramp.elements[0].position = 0.3; sand.color_ramp.elements[1].position = 0.72
    L.new(nz.outputs['Fac'], sand.inputs[0])
    rip = n.new('ShaderNodeMix'); rip.data_type = 'RGBA'; rip.blend_type = 'MULTIPLY'
    rmr = n.new('ShaderNodeMapRange'); rmr.inputs[1].default_value = 0.55; rmr.inputs[2].default_value = 1.0; rmr.inputs[3].default_value = 0; rmr.inputs[4].default_value = 0.22
    L.new(wv.outputs['Fac'], rmr.inputs[0]); L.new(rmr.outputs[0], rip.inputs[0])
    L.new(sand.outputs[0], rip.inputs[6]); rip.inputs[7].default_value = srgb('#c79a62')
    wet = n.new('ShaderNodeMix'); wet.data_type = 'RGBA'
    L.new(sep.outputs[1], wet.inputs[0]); L.new(rip.outputs[2], wet.inputs[6]); wet.inputs[7].default_value = srgb('#b48a5a')
    jung = n.new('ShaderNodeValToRGB')
    jung.color_ramp.elements[0].color = srgb('#4f6a2a'); jung.color_ramp.elements[1].color = srgb('#7a8a36')
    e = jung.color_ramp.elements.new(0.5); e.color = srgb('#6a5a34')
    L.new(nz2.outputs['Fac'], jung.inputs[0])
    gm = n.new('ShaderNodeMix'); gm.data_type = 'RGBA'
    L.new(sep.outputs[0], gm.inputs[0]); L.new(wet.outputs[2], gm.inputs[6]); L.new(jung.outputs[0], gm.inputs[7])
    L.new(gm.outputs[2], bsdf.inputs['Base Color'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.35; bp.inputs['Distance'].default_value = 0.02
    L.new(wv.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs[0], bsdf.inputs['Normal'])
    rr = n.new('ShaderNodeMapRange'); rr.inputs[3].default_value = 0.92; rr.inputs[4].default_value = 0.35
    L.new(sep.outputs[1], rr.inputs[0]); L.new(rr.outputs[0], bsdf.inputs['Roughness'])
    ob = mesh_obj('ground', verts, faces, m, cols=cols, smooth=True)
    # the dig pit: boolean a sloped cylinder out of the beach
    pit = MB('pit_cutter', pmat('tmp', '#000000'), ink=0)
    pit.cyl((0, 0, -1.25), (0, 0, 0.9), PIT_R * 0.72, PIT_R * 1.05, seg=28)
    pc = pit.finish(loc=(DIG[0], DIG[1], 0))
    bo = ob.modifiers.new('pit', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.object = pc; bo.solver = 'EXACT'
    bpy.context.view_layer.objects.active = ob
    with bpy.context.temp_override(object=ob, active_object=ob):
        bpy.ops.object.modifier_apply(modifier='pit')
    bpy.data.objects.remove(pc)
    # pit walls get darker damp sand via a second material on faces below the beach surface
    damp = pmat('damp_sand', '#a77d4c', '#c49562', scale=2.0, bump=0.4)
    ob.data.materials.append(damp)
    zt = ground_h(*DIG)
    for p in ob.data.polygons:
        c = p.center
        if (c.x - DIG[0]) ** 2 + (c.y - DIG[1]) ** 2 < (PIT_R * 1.1) ** 2 and c.z < zt - 0.05:
            p.material_index = 1
    return ob


def build_sea():
    x0, x1, y0, y1 = -260, 260, -300, 230
    verts, faces, cols = [], [], []
    xs = sorted(set([x0 + i * 8 for i in range(66)] + [x / 2 for x in range(-90, 91)]))
    ys = sorted(set([y0 + i * 8 for i in range(67)] + [y / 2 for y in range(-150, 41)]))
    xs = [x for x in xs if x0 <= x <= x1]; ys = [y for y in ys if y0 <= y <= y1]
    for y in ys:
        for x in xs:
            g = ground_h(x, y) if (-60 < x < 60 and -36 < y < 62) else -2.0
            sh = max(0.0, min(1.0, (g + 1.9) / 1.9))
            verts.append((x, y, 0.0)); cols.append((sh, 0, 0, 1))
    nx = len(xs)
    for j in range(len(ys) - 1):
        for i in range(nx - 1):
            a = j * nx + i
            faces.append((a, a + 1, a + nx + 1, a + nx))
    m = bpy.data.materials.new('sea'); m.use_nodes = True
    nt = m.node_tree; n = nt.nodes; L = nt.links
    bsdf = n['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = 0.08; bsdf.inputs['Specular IOR Level'].default_value = 0.6
    at = n.new('ShaderNodeVertexColor'); at.layer_name = 'col'
    sep = n.new('ShaderNodeSeparateColor'); L.new(at.outputs[0], sep.inputs[0])
    tc = n.new('ShaderNodeTexCoord')
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.08; nz.inputs['Detail'].default_value = 3
    L.new(tc.outputs['Object'], nz.inputs[0])
    mxs = n.new('ShaderNodeMath'); mxs.operation = 'MULTIPLY_ADD'; mxs.inputs[1].default_value = 0.25; mxs.inputs[2].default_value = -0.1
    L.new(nz.outputs['Fac'], mxs.inputs[0])
    add = n.new('ShaderNodeMath'); add.operation = 'ADD'; L.new(sep.outputs[0], add.inputs[0]); L.new(mxs.outputs[0], add.inputs[1])
    ramp = n.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = srgb('#16457e'); ramp.color_ramp.elements[0].position = 0.05
    e = ramp.color_ramp.elements.new(0.45); e.color = srgb('#1a83a6')
    e = ramp.color_ramp.elements.new(0.78); e.color = srgb('#27b7b4')
    ramp.color_ramp.elements[1].color = srgb('#7fe0c8'); ramp.color_ramp.elements[1].position = 0.97
    L.new(add.outputs[0], ramp.inputs[0])
    L.new(ramp.outputs[0], bsdf.inputs['Base Color'])
    # small wave normals (animated by an empty that slides the texture)
    drv = bpy.data.objects.new('wave_drv', None); coll('set').objects.link(drv)
    w1 = n.new('ShaderNodeTexWave'); w1.wave_type = 'BANDS'; w1.inputs['Scale'].default_value = 0.9; w1.inputs['Distortion'].default_value = 5
    w1.inputs['Detail'].default_value = 2
    tco = n.new('ShaderNodeTexCoord'); tco.object = drv
    L.new(tco.outputs['Object'], w1.inputs[0])
    nz3 = n.new('ShaderNodeTexNoise'); nz3.inputs['Scale'].default_value = 1.4; L.new(tco.outputs['Object'], nz3.inputs[0])
    mxb = n.new('ShaderNodeMath'); mxb.operation = 'ADD'; L.new(w1.outputs['Fac'], mxb.inputs[0]); L.new(nz3.outputs['Fac'], mxb.inputs[1])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.22; bp.inputs['Distance'].default_value = 0.15
    L.new(mxb.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], bsdf.inputs['Normal'])
    # wave crest highlights (painted white flecks)
    wmr = n.new('ShaderNodeMapRange'); wmr.inputs[1].default_value = 0.93; wmr.inputs[2].default_value = 0.985
    L.new(w1.outputs['Fac'], wmr.inputs[0])
    nz4 = n.new('ShaderNodeTexNoise'); nz4.inputs['Scale'].default_value = 0.5; L.new(tco.outputs['Object'], nz4.inputs[0])
    nm = n.new('ShaderNodeMapRange'); nm.inputs[1].default_value = 0.58; nm.inputs[2].default_value = 0.7
    L.new(nz4.outputs['Fac'], nm.inputs[0])
    fl = n.new('ShaderNodeMath'); fl.operation = 'MULTIPLY'; L.new(wmr.outputs[0], fl.inputs[0]); L.new(nm.outputs[0], fl.inputs[1])
    mm = n.new('ShaderNodeMix'); mm.data_type = 'RGBA'
    L.new(fl.outputs[0], mm.inputs[0]); L.new(ramp.outputs[0], mm.inputs[6]); mm.inputs[7].default_value = srgb('#e8fbff')
    L.new(mm.outputs[2], bsdf.inputs['Base Color'])
    ob = mesh_obj('sea', verts, faces, m, cols=cols, smooth=True)
    # real swell: two displace modifiers driven by moving empties
    for k, (sc_, amp) in enumerate(((9.0, 0.16), (3.5, 0.06))):
        tex = bpy.data.textures.new('swell%d' % k, 'CLOUDS'); tex.noise_scale = sc_; tex.noise_depth = 1
        e = bpy.data.objects.new('swell_drv%d' % k, None); coll('set').objects.link(e)
        md = ob.modifiers.new('swell%d' % k, 'DISPLACE'); md.texture = tex; md.strength = amp; md.mid_level = 0.5
        md.texture_coords = 'OBJECT'; md.texture_coords_object = e
        e.location = (0, 0, 0); e.keyframe_insert('location', frame=1)
        e.location = (14 * (1 if k == 0 else -0.7), 9 * (1 if k == 0 else 1.3), 0); e.keyframe_insert('location', frame=1700)
        for fc in e.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR'
    drv.location = (0, 0, 0); drv.keyframe_insert('location', frame=1)
    drv.location = (6, 10, 0); drv.keyframe_insert('location', frame=1700)
    for fc in drv.animation_data.action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = 'LINEAR'
    return ob


def build_foam():
    """white surf ribbon along the shoreline contour + a softer outer ring"""
    m = bpy.data.materials.new('foam'); m.use_nodes = True; m.blend_method = 'HASHED'; m.shadow_method = 'NONE'
    nt = m.node_tree; n = nt.nodes; L = nt.links
    bsdf = n['Principled BSDF']; bsdf.inputs['Base Color'].default_value = srgb('#f4fbfa'); bsdf.inputs['Roughness'].default_value = 0.6
    tc = n.new('ShaderNodeTexCoord')
    drv = bpy.data.objects['wave_drv']; tco = n.new('ShaderNodeTexCoord'); tco.object = drv
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.5; nz.inputs['Detail'].default_value = 4
    L.new(tco.outputs['Object'], nz.inputs[0])
    uv = n.new('ShaderNodeUVMap')
    sep = n.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs[0], sep.inputs[0])
    # alpha: strong at the shore edge (v=0.5), broken by noise outward
    mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 0.0; mr.inputs[2].default_value = 1.0; mr.inputs[3].default_value = 1.0; mr.inputs[4].default_value = 0.0
    L.new(sep.outputs[1], mr.inputs[0])
    mul = n.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; L.new(mr.outputs[0], mul.inputs[0])
    nmr = n.new('ShaderNodeMapRange'); nmr.inputs[1].default_value = 0.35; nmr.inputs[2].default_value = 0.6
    L.new(nz.outputs['Fac'], nmr.inputs[0]); L.new(nmr.outputs[0], mul.inputs[1])
    st = n.new('ShaderNodeMath'); st.operation = 'GREATER_THAN'; st.inputs[1].default_value = 0.25
    L.new(mul.outputs[0], st.inputs[0])
    L.new(st.outputs[0], bsdf.inputs['Alpha'])
    verts, faces, uvs = [], [], []
    N = 520
    for i in range(N):
        th = 2 * math.pi * i / N
        r = shore_r(th)
        cx, cy = ISL_C
        for k, dr in enumerate((-0.9, -0.2, 1.6)):
            rr = r + dr
            verts.append((cx + rr * math.cos(th), cy + rr * math.sin(th), 0.045 + (0.01 if k == 0 else 0)))
    for i in range(N):
        a, b = i * 3, ((i + 1) % N) * 3
        faces.append((a, b, b + 1, a + 1)); faces.append((a + 1, b + 1, b + 2, a + 2))
    ob = mesh_obj('foam', verts, faces, m)
    uvl = ob.data.uv_layers.new(name='UVMap')
    for p in ob.data.polygons:
        for li in p.loop_indices:
            vi = ob.data.loops[li].vertex_index
            k = vi % 3
            uvl.data[li].uv = ((vi // 3) / N, {0: 0.0, 1: 0.3, 2: 1.0}[k])
    return ob


# ------------------------------------------------------------------ vegetation
def palm(name, base, height, lean, seed, frond_n=9, xmark=False):
    rnd = random.Random(seed)
    bx, by = base; bz = ground_h(bx, by) - 0.1
    lx, ly = lean
    trunk = MB(name + '_trunk', pmat('palm_bark', '#9a6b3e', '#c39056', scale=5, kind='wood', bump=0.4), ink=0.018)
    N = 11
    pts = []
    for i in range(N + 1):
        t = i / N
        bend = t * t
        pts.append(Vector((bx + lx * bend * height, by + ly * bend * height, bz + height * (t - 0.18 * bend * math.hypot(lx, ly)))))
    for i in range(N):
        r0 = 0.2 * (1 - 0.45 * i / N) + 0.04
        r1 = 0.2 * (1 - 0.45 * (i + 1) / N) + 0.06
        trunk.cyl(pts[i], pts[i + 1] + (pts[i + 1] - pts[i]) * 0.04, r0, r1, seg=10)
    trunk.finish()
    top = pts[-1]
    # coconuts
    nuts = MB(name + '_nuts', pmat('coconut', '#5c3a1e', '#7a5028', scale=8), ink=0.012, smooth=True)
    for k in range(4):
        a = rnd.uniform(0, 6.28)
        nuts.sphere(top + Vector((0.18 * math.cos(a), 0.18 * math.sin(a), -0.22)), 0.13, seg=10)
    nuts.finish()
    # fronds: arching ribbons with serrated leaflets, two-tone (dark base -> lime tip) via vertex colours
    verts, faces, cols = [], [], []
    for f in range(frond_n):
        a = 2 * math.pi * f / frond_n + rnd.uniform(-0.2, 0.2)
        L = rnd.uniform(2.2, 2.9)
        rise = rnd.uniform(0.35, 0.8)
        d = Vector((math.cos(a), math.sin(a), 0))
        side = Vector((-math.sin(a), math.cos(a), 0))
        M = 14
        base_i = len(verts)
        for s in range(M + 1):
            t = s / M
            p = top + d * L * t + Vector((0, 0, rise * math.sin(math.pi * t * 0.8) - 1.5 * t * t))
            w = 0.55 * math.sin(math.pi * min(1, t * 1.1 + 0.05)) * (1.0 if s % 2 == 0 else 0.72)
            droop = -0.16 * (w / 0.55)
            verts += [tuple(p + side * w + Vector((0, 0, droop))), tuple(p + Vector((0, 0, 0.03))), tuple(p - side * w + Vector((0, 0, droop)))]
            g = t
            c = (0.12 + 0.55 * g, 0.32 + 0.5 * g, 0.08 + 0.12 * g, 1)
            cols += [c, (c[0] * 0.8, c[1] * 0.8, c[2] * 0.8, 1), c]
        for s in range(M):
            i0 = base_i + s * 3; i1 = i0 + 3
            faces.append((i0, i1, i1 + 1, i0 + 1)); faces.append((i0 + 1, i1 + 1, i1 + 2, i0 + 2))
    fm = pmat('frond', '#ffffff', '#e4ffd0', scale=2, rough=0.7, bump=0.1, vcol=True)
    fo = mesh_obj(name + '_fronds', verts, faces, fm, cols=cols, ink=0.012, smooth=True)
    if xmark:
        # carved X on the trunk facing the beach, lighter fresh wood
        xm = MB(name + '_x', pmat('fresh_wood', '#f2d3a0', '#e6be86', scale=6), ink=0.006)
        p = pts[2]; q = (pts[3] - pts[2]).normalized()
        fwd = Vector((DIG[0] - bx, DIG[1] - by, 0)).normalized()
        c = p + fwd * 0.21 + q * 0.1
        rot = Vector((0, 0, 1)).rotation_difference(fwd)
        for ang in (0.7, -0.7):
            m_ = Matrix.Translation(c) @ Quaternion(fwd, ang).to_matrix().to_4x4() @ rot.to_matrix().to_4x4()
            bmesh.ops.create_cube(xm.bm, size=1.0, matrix=m_ @ Matrix.Diagonal((0.05, 0.4, 0.03, 1)))
        xm.finish()
    return top


def bush(name, c, size, seed, col=('#2f6b2e', '#4f8f36')):
    rnd = random.Random(seed)
    mb = MB(name, pmat('bush_%s' % col[0], col[0], col[1], scale=4, bump=0.5), ink=0.016, smooth=True)
    z = ground_h(*c)
    for k in range(rnd.randint(5, 9)):
        o = Vector((rnd.uniform(-0.6, 0.6) * size, rnd.uniform(-0.6, 0.6) * size, rnd.uniform(0.0, 0.5) * size))
        r = size * rnd.uniform(0.35, 0.6)
        mb.ico(Vector((c[0], c[1], z)) + o + Vector((0, 0, r * 0.6)), r, sub=2, jitter=0.12)
    return mb.finish()


def grass_clumps(name, centers, seed, tall=0.5, n_range=(5, 8)):
    """bunched blades: 5-8 per clump, dark green base -> bright lime tip"""
    rnd = random.Random(seed)
    verts, faces, cols = [], [], []
    for (x, y) in centers:
        z = ground_h(x, y) - 0.02
        for b in range(rnd.randint(*n_range)):
            a = rnd.uniform(0, 6.28); lean = rnd.uniform(0.1, 0.55)
            h = tall * rnd.uniform(0.6, 1.25)
            w = 0.045 * rnd.uniform(0.8, 1.3)
            ox, oy = rnd.uniform(-0.08, 0.08), rnd.uniform(-0.08, 0.08)
            d = (math.cos(a), math.sin(a)); s = (-d[1], d[0])
            p0 = (x + ox + s[0] * w, y + oy + s[1] * w, z)
            p1 = (x + ox - s[0] * w, y + oy - s[1] * w, z)
            pm = (x + ox + d[0] * lean * h * 0.4, y + oy + d[1] * lean * h * 0.4, z + h * 0.55)
            pt = (x + ox + d[0] * lean * h, y + oy + d[1] * lean * h, z + h)
            i = len(verts)
            verts += [p0, p1, (pm[0] + s[0] * w * 0.6, pm[1] + s[1] * w * 0.6, pm[2]), (pm[0] - s[0] * w * 0.6, pm[1] - s[1] * w * 0.6, pm[2]), pt]
            dark = (0.05, 0.16, 0.04, 1); mid = (0.2, 0.42, 0.06, 1); tip = (0.62, 0.86, 0.16, 1)
            cols += [dark, dark, mid, mid, tip]
            faces += [(i, i + 1, i + 3, i + 2), (i + 2, i + 3, i + 4)]
    m = pmat('grass', '#ffffff', '#e8f0d0', scale=3, rough=0.8, bump=0.0, vcol=True)
    ob = mesh_obj(name, verts, faces, m, cols=cols, smooth=False)
    return ob


def rock(mb, c, size, seed, sink=0.35, scale=(1, 1, 0.7)):
    rnd = random.Random(seed)
    z = ground_h(c[0], c[1]) if len(c) == 2 else c[2]
    mb.ico(Vector((c[0], c[1], z - size * sink)), size, scale=scale, rot=(rnd.uniform(0, 0.4), rnd.uniform(0, 0.4), rnd.uniform(0, 6)), sub=2, jitter=0.22)


def scatter_beach():
    """3rd ground layer: shells, pebbles, starfish, driftwood, seaweed, leaves"""
    rnd = random.Random(31)
    peb = MB('pebbles', pmat('pebble', '#8c8478', '#b8ad9c', scale=6), ink=0.006, smooth=True)
    shell = MB('shells', pmat('shell', '#f4e2cc', '#f0b9a0', scale=9, rough=0.5), ink=0.006, smooth=True)
    star = MB('starfish', pmat('starfish', '#e8743a', '#f09a52', scale=8), ink=0.006)
    leaf = MB('dry_leaves', pmat('dry_leaf', '#8a6a2a', '#b38b3c', scale=6), ink=0.0)
    areas = [((DIG[0], DIG[1]), 7.5, 260), ((5.5, -6.5), 6.0, 160), ((-1.0, -5.0), 5.0, 120), ((ISL_C[0] - 14, ISL_C[1] - 14), 8.0, 90),
             ((CHEST_OPEN[0], CHEST_OPEN[1]), 3.0, 60), ((12, -1), 4.0, 60)]
    for (cx, cy), rad, n in areas:
        for k in range(n):
            x = cx + rnd.uniform(-rad, rad); y = cy + rnd.uniform(-rad, rad)
            if (x - DIG[0]) ** 2 + (y - DIG[1]) ** 2 < (PIT_R + 0.35) ** 2:
                continue
            z = ground_h(x, y)
            if z < 0.02:
                continue
            r = rnd.random()
            if r < 0.55:
                s = rnd.uniform(0.02, 0.07)
                peb.ico((x, y, z), s, scale=(1, rnd.uniform(0.6, 1), 0.55), rot=(0, 0, rnd.uniform(0, 6)), sub=1, jitter=0.15)
            elif r < 0.8:
                s = rnd.uniform(0.04, 0.08)
                shell.sphere((x, y, z + 0.005), s, scale=(1, 0.8, 0.35), rot=(rnd.uniform(-0.3, 0.3), 0, rnd.uniform(0, 6)), seg=8)
            elif r < 0.86:
                s = rnd.uniform(0.07, 0.12); a0 = rnd.uniform(0, 6)
                for arm in range(5):
                    a = a0 + arm * 2 * math.pi / 5
                    star.box((x + math.cos(a) * s * 0.5, y + math.sin(a) * s * 0.5, z + 0.01), (s, s * 0.32, 0.025), rot=(0, 0, a))
            elif island_d(x, y) > 6:
                s = rnd.uniform(0.06, 0.12)
                leaf.box((x, y, z + 0.005), (s, s * 0.45, 0.006), rot=(rnd.uniform(-0.2, 0.2), rnd.uniform(-0.2, 0.2), rnd.uniform(0, 6)))
    peb.finish(); shell.finish(); star.finish(); leaf.finish()
    drift = MB('driftwood', pmat('driftwood', '#a89a86', '#cfc3ae', scale=4, kind='wood'), ink=0.012)
    for (x, y, a, L) in ((-0.5, -3.8, 0.4, 1.6), (8.2, -4.6, 2.2, 1.2), (-9, -1.5, 1.2, 2.0), (2.5, -1.0, 2.9, 0.9)):
        z = ground_h(x, y) + 0.05
        drift.cyl((x - math.cos(a) * L / 2, y - math.sin(a) * L / 2, z), (x + math.cos(a) * L / 2, y + math.sin(a) * L / 2, z + 0.05), 0.07, 0.045, seg=7)
        drift.cyl((x, y, z + 0.03), (x + math.cos(a + 0.8) * 0.4, y + math.sin(a + 0.8) * 0.4, z + 0.12), 0.03, 0.015, seg=5)
    drift.finish()
    weed = MB('seaweed', pmat('seaweed', '#3c5a24', '#5e7a2c', scale=5), ink=0.0)
    for k in range(70):
        th = rnd.uniform(-2.6, -0.6)
        r = shore_r(th) + rnd.uniform(-0.2, 1.2)
        x, y = ISL_C[0] + r * math.cos(th), ISL_C[1] + r * math.sin(th)
        z = max(0.03, ground_h(x, y) + 0.01)
        weed.box((x, y, z), (rnd.uniform(0.2, 0.5), 0.05, 0.01), rot=(0, 0, rnd.uniform(0, 6)))
    weed.finish()


def build_vegetation():
    palms = [((-5.6, 0.7), 5.6, (0.55, -0.55), 1, True), ((-9.5, 3.5), 6.4, (-0.1, -0.2), 2, False), ((-2.0, 5.0), 7.2, (0.15, -0.1), 3, False),
             ((1.8, 2.2), 5.0, (0.3, -0.35), 4, False), ((-13, 1.5), 5.8, (-0.35, -0.2), 5, False), ((6.5, 4.5), 6.8, (0.2, -0.15), 6, False),
             ((13.5, 1.0), 5.4, (0.35, -0.3), 7, False), ((-7.0, 8.5), 7.6, (0.0, -0.1), 8, False), ((3.0, 10.0), 8.0, (-0.1, -0.1), 9, False),
             ((-17, 6.5), 6.2, (-0.3, -0.1), 10, False), ((17.5, 6.0), 6.4, (0.3, -0.2), 11, False), ((10.0, 12.0), 7.0, (0.1, 0.0), 12, False),
             ((-12, 13.0), 7.4, (-0.1, 0.0), 13, False), ((-21, 12.0), 6.0, (-0.3, 0.1), 14, False), ((21, 14.0), 6.0, (0.3, 0.1), 15, False),
             ((0.0, 17.0), 8.5, (0.0, 0.1), 16, False), ((-4.0, 22.0), 8.0, (0.0, 0.0), 17, False), ((7.0, 21.0), 7.5, (0.1, 0.0), 18, False),
             ((-15.0, -2.5), 5.0, (-0.45, -0.3), 19, False), ((15.0, -3.5), 4.6, (0.5, -0.4), 20, False)]
    for (b, h, l, s, x) in palms:
        palm('palm%d' % s, b, h, l, s, xmark=x)
    rnd = random.Random(5)
    k = 0
    for i in range(80):
        th = rnd.uniform(-math.pi, math.pi)
        r = shore_r(th) - rnd.uniform(9.5, 17)
        x, y = ISL_C[0] + r * math.cos(th), ISL_C[1] + r * math.sin(th)
        if (x - DIG[0]) ** 2 + (y - DIG[1]) ** 2 < 9:
            continue
        cols = rnd.choice((('#2f6b2e', '#4f8f36'), ('#3d7a2a', '#6aa23a'), ('#28582e', '#3f7c3c')))
        bush('bush%d' % k, (x, y), rnd.uniform(0.8, 1.6), k, cols); k += 1
    # jungle hill canopy: big lumpy tree crowns behind the beach
    crowns = MB('canopy', pmat('canopy', '#2c5e2a', '#4e8a34', scale=1.5, bump=0.6), ink=0.03, smooth=True)
    trunks = MB('canopy_trunks', pmat('trunk_dark', '#5a3e2a', '#7a573a', scale=4, kind='wood'), ink=0.02)
    for i in range(46):
        th = rnd.uniform(-math.pi, math.pi)
        r = rnd.uniform(0, shore_r(th) - 15)
        x, y = ISL_C[0] + r * math.cos(th), ISL_C[1] + r * math.sin(th)
        z = ground_h(x, y)
        h = rnd.uniform(3.5, 6)
        trunks.cyl((x, y, z - 0.2), (x, y, z + h), 0.25, 0.15, seg=8)
        for c in range(5):
            o = Vector((rnd.uniform(-1.4, 1.4), rnd.uniform(-1.4, 1.4), rnd.uniform(-0.4, 0.8)))
            crowns.ico(Vector((x, y, z + h)) + o, rnd.uniform(1.3, 2.1), scale=(1, 1, 0.8), sub=2, jitter=0.1)
    crowns.finish(); trunks.finish()
    # grass clumps: jungle edge + beach dune tufts (never in rows, never on paths)
    centers = []
    for i in range(900):
        th = rnd.uniform(-math.pi, math.pi)
        r = shore_r(th) - rnd.uniform(7.0, 14)
        x, y = ISL_C[0] + r * math.cos(th) + rnd.gauss(0, 0.6), ISL_C[1] + r * math.sin(th) + rnd.gauss(0, 0.6)
        if (x - DIG[0]) ** 2 + (y - DIG[1]) ** 2 < 4.0 or (x - CHEST_OPEN[0]) ** 2 + (y - CHEST_OPEN[1]) ** 2 < 2.0:
            continue
        if abs(x - JETTY_X) < 2.2 and y < -4:
            continue
        if any((x - cx) ** 2 + (y - cy) ** 2 < 1.6 ** 2 for cx, cy in ((-0.5, -4.5), (-1.05, -2.2), (-2.4, -4.35), (-1.6, -3.4))):
            continue
        centers.append((x, y))
    # extra dense tufts in the foreground of the dig and chest shots
    for (cx, cy, n) in ((-6.6, -2.8, 14), (-7.5, 0.5, 14), (-2.4, 1.6, 10), (-5.6, -4.6, 6)):
        for i in range(n):
            centers.append((cx + rnd.gauss(0, 0.5), cy + rnd.gauss(0, 0.5)))
    grass_clumps('grass', centers, 3)
    rk = MB('rocks', pmat('rock', '#6f6a66', '#9a9188', scale=1.5, bump=0.6), ink=0.025, smooth=False)
    for i, (x, y, s) in enumerate(((-16, -6, 1.4), (-14.5, -7.5, 0.9), (-18, -4, 1.1), (17, -8, 1.6), (19, -6.5, 1.0), (15.5, -9.5, 0.8),
                                    (-8.5, -4.5, 0.45), (0.5, 1.0, 0.35), (-7.2, -0.6, 0.3), (-3.0, 2.6, 0.5), (11.5, -6.5, 0.5),
                                    (2.0, -9.6, 0.6), (8.0, -9.0, 0.5), (-22, 2, 1.8), (24, 4, 2.0), (-11, -8.5, 0.7), (25, -14, 2.6), (-26, -10, 2.2))):
        rock(rk, (x, y), s, i)
    rk.finish()


# ------------------------------------------------------------------ hut, jetty, rowboat, signs
def text_obj(name, body, loc, rot, size, mat, extrude=0.01, font=None):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = body; cu.size = size; cu.extrude = extrude
    cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    if font:
        cu.font = bpy.data.fonts.load(font)
    ob = bpy.data.objects.new(name, cu); coll('set').objects.link(ob)
    ob.location = loc; ob.rotation_euler = rot
    cu.materials.append(mat)
    return ob


FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'


def build_hut():
    hx, hy = HUT
    rot = HUT_ROT
    M = Matrix.Translation((hx, hy, 0)) @ Matrix.Rotation(rot, 4, 'Z')
    g = ground_h(hx, hy)
    floor_z = g + 0.7
    W, D, Hh = 3.4, 2.8, 2.1
    wood = pmat('hut_wood', '#8a5a34', '#b07a48', scale=3, kind='wood', bump=0.35)
    pale = pmat('hut_pale', '#c9a77a', '#dcc29a', scale=3, kind='wood', bump=0.35)
    posts = MB('hut_posts', wood, ink=0.02)
    for x in (-W / 2, W / 2):
        for y in (-D / 2, D / 2):
            posts.box((x, y, (g - 0.4 + floor_z) / 2), (0.16, 0.16, floor_z - g + 0.4))
    # porch posts
    for x in (-W / 2, W / 2):
        posts.box((x, -D / 2 - 1.1, (g - 0.4 + floor_z + 2.0) / 2), (0.14, 0.14, floor_z - g + 2.4))
    posts.finish(loc=(hx, hy, 0), rot=(0, 0, rot))
    fl = MB('hut_floor', pale, ink=0.012)
    for i in range(int((D + 1.2) / 0.22)):
        y = -D / 2 - 1.2 + i * 0.22 + 0.1
        fl.box((0, y, floor_z), (W + 0.3, 0.2, 0.06))
    # steps down to the sand
    for s in range(4):
        fl.box((0.6, -D / 2 - 1.35 - s * 0.28, floor_z - 0.18 - s * 0.17), (1.0, 0.26, 0.05))
    fl.finish(loc=(hx, hy, 0), rot=(0, 0, rot))
    walls = MB('hut_walls', pmat('hut_wall', '#5f8fa0', '#7aa8b4', scale=2.5, kind='wood', bump=0.35), ink=0.014)
    # vertical boards on 4 walls, with a door gap (front) and a window gap (front + side)
    n = int(W / 0.24)
    for i in range(n):
        x = -W / 2 + 0.12 + i * W / n
        if -0.45 < x < 0.35:      # door
            walls.box((x, -D / 2, floor_z + Hh - 0.15), (0.22, 0.06, 0.3)); continue
        if 0.75 < x < 1.45:       # window
            walls.box((x, -D / 2, floor_z + 0.4), (0.22, 0.06, 0.8)); walls.box((x, -D / 2, floor_z + Hh - 0.2), (0.22, 0.06, 0.4)); continue
        walls.box((x, -D / 2, floor_z + Hh / 2), (0.22, 0.06, Hh))
        walls.box((x, D / 2, floor_z + Hh / 2), (0.22, 0.06, Hh))
    for i in range(int(D / 0.24)):
        y = -D / 2 + 0.12 + i * D / int(D / 0.24)
        for x in (-W / 2, W / 2):
            if x > 0 and -0.4 < y < 0.4:
                walls.box((x, y, floor_z + 0.4), (0.06, 0.22, 0.8)); walls.box((x, y, floor_z + Hh - 0.2), (0.06, 0.22, 0.4)); continue
            walls.box((x, y, floor_z + Hh / 2), (0.06, 0.22, Hh))
    # back wall behind the door/window gaps so they never show a void
    walls.box((0, D / 2 - 0.05, floor_z + Hh / 2), (W - 0.1, 0.04, Hh))
    walls.finish(loc=(hx, hy, 0), rot=(0, 0, rot))
    # gable ends closing the roof triangle (front and back)
    gab = MB('hut_gables', pmat('hut_wall', '#5f8fa0'), ink=0.014)
    ridge = 1.2
    for y in (-D / 2, D / 2):
        pts = [(-W / 2 - 0.02, floor_z + Hh), (W / 2 + 0.02, floor_z + Hh), (0, floor_z + Hh + ridge)]
        v = [gab.bm.verts.new((x, y + s, z)) for s in (-0.03, 0.03) for (x, z) in pts]
        gab.bm.faces.new(v[:3]); gab.bm.faces.new(v[3:][::-1])
        for i in range(3):
            j = (i + 1) % 3
            gab.bm.faces.new((v[i], v[j], v[3 + j], v[3 + i]))
    gab.finish(loc=(hx, hy, 0), rot=(0, 0, rot))
    # thatched roof: two thick slabs meeting at the ridge, overhanging, plus a ridge roll
    th = pmat('thatch', '#b8903e', '#d9b25a', scale=6, kind='wood', bump=0.8)
    roof = MB('hut_roof', th, ink=0.025)
    half = W / 2 + 0.45
    ang = math.atan2(ridge, W / 2)
    sl = math.hypot(half, ridge * half / (W / 2))
    for s in (-1, 1):
        cx = s * half / 2; cz = floor_z + Hh + ridge - ridge * (half / 2) / (W / 2)
        roof.box((cx, -0.6, cz + 0.08), (sl, D + 2.5, 0.22), rot=(0, s * ang, 0))
    roof.cyl((0, -D / 2 - 1.85, floor_z + Hh + ridge + 0.1), (0, D / 2 + 0.6, floor_z + Hh + ridge + 0.1), 0.17, seg=10)
    roof.finish(loc=(hx, hy, 0), rot=(0, 0, rot))
    # door, shutters, window glass (lit at night), lantern, sign, nets, barrels, crab traps
    det = MB('hut_door', pmat('hut_door', '#a4402c', '#c0583a', scale=3, kind='wood'), ink=0.012)
    det.box((-0.05, -D / 2 - 0.02, floor_z + 0.85), (0.8, 0.06, 1.7))
    det.box((1.1, -D / 2 - 0.09, floor_z + 1.25), (0.7, 0.04, 0.08))
    for sx in (0.62, 1.58):
        det.box((sx, -D / 2 - 0.08, floor_z + 1.25), (0.32, 0.04, 0.68))
    det.finish(loc=(hx, hy, 0), rot=(0, 0, rot))
    glass = MB('hut_glass', emit_mat('window_glow', '#ffb45a', 0.0), ink=0.0)
    glass.box((1.1, -D / 2 + 0.06, floor_z + 1.25), (0.68, 0.02, 0.66))
    glass.box((W / 2 - 0.06, 0, floor_z + 1.25), (0.02, 0.7, 0.66))
    glass.finish(loc=(hx, hy, 0), rot=(0, 0, rot))
    sign = MB('hut_sign', pmat('sign_board', '#e9d6a8', '#f3e5bf', scale=4, kind='wood'), ink=0.014)
    sign.box((-0.05, -D / 2 - 0.07, floor_z + Hh + 0.35), (1.6, 0.06, 0.5))
    sign.finish(loc=(hx, hy, 0), rot=(0, 0, rot))
    t = text_obj('hut_sign_txt', 'BAIT', M @ Vector((-0.05, -D / 2 - 0.11, floor_z + Hh + 0.35)), (math.pi / 2, 0, rot), 0.36,
                 pmat('paint_red', '#a8282a'), font=FONT)
    bar = MB('hut_barrels', pmat('barrel', '#8a5630', '#a8703e', scale=4, kind='wood'), ink=0.016, smooth=True)
    hoops = MB('hut_hoops', pmat('iron', '#3a3a40', '#55555c', scale=6, metal=0.6, rough=0.45), ink=0.0, smooth=True)
    for (x, y, zt) in ((-W / 2 - 0.3, -D / 2 - 0.5, g), (-W / 2 - 0.85, -D / 2 - 0.2, g), (-W / 2 + 0.5, -D / 2 - 0.85, floor_z)):
        p = M @ Vector((x, y, 0))
        z0 = ground_h(p.x, p.y) - 0.05 if zt == g else zt
        bar.cyl((p.x, p.y, z0), (p.x, p.y, z0 + 0.8), 0.3, 0.3, seg=14)
        bar.sphere((p.x, p.y, z0 + 0.4), 0.34, scale=(1, 1, 0.9), seg=14)
        for hz in (0.12, 0.68):
            hoops.cyl((p.x, p.y, z0 + hz - 0.025), (p.x, p.y, z0 + hz + 0.025), 0.335, 0.335, seg=14, cap=False)
    bar.finish(); hoops.finish()
    # hanging fishing net between porch posts (thin grid of ropes) and floats
    net = MB('hut_net', pmat('rope', '#6b5034', '#8a6a44', scale=6), ink=0.0)
    x0, x1 = -W / 2 + 0.05, -W / 2 + 1.4
    for i in range(9):
        x = x0 + (x1 - x0) * i / 8
        net.cyl((x, -D / 2 - 1.1, floor_z + 2.0), (x + 0.05, -D / 2 - 1.1, floor_z + 0.9 + 0.15 * math.sin(i)), 0.008, seg=4)
    for j in range(7):
        z = floor_z + 1.95 - j * 0.16
        net.cyl((x0, -D / 2 - 1.1, z - 0.04 * math.sin(j)), (x1, -D / 2 - 1.1, z), 0.008, seg=4)
    net.finish(loc=(hx, hy, 0), rot=(0, 0, rot))
    fl2 = MB('hut_floats', pmat('float', '#e8562e', '#f07a3a', scale=4, rough=0.4), ink=0.01, smooth=True)
    for i in range(4):
        fl2.sphere((x0 + 0.2 + i * 0.35, -D / 2 - 1.14, floor_z + 1.0 + 0.08 * (i % 2)), 0.09, seg=10)
    fl2.finish(loc=(hx, hy, 0), rot=(0, 0, rot))
    lamp_post_lantern('hut_lantern', M @ Vector((W / 2 - 0.1, -D / 2 - 1.15, floor_z + 1.7)), hang=True)
    # crab traps / crates on the porch
    cr = MB('hut_crates', pmat('crate', '#b0824a', '#c99a5c', scale=3, kind='wood'), ink=0.014)
    for (x, y, s) in ((W / 2 - 0.45, -D / 2 - 0.55, 0.5), (W / 2 - 0.45, -D / 2 - 0.55 - 0.0, 0.0)):
        if s:
            cr.box((x, y, floor_z + s / 2 + 0.03), (s, s, s), rot=(0, 0, 0.2))
    p = M @ Vector((W / 2 + 0.9, -D / 2 - 0.4, 0))
    cr.box((p.x, p.y, ground_h(p.x, p.y) + 0.25), (0.6, 0.45, 0.5), rot=(0, 0, rot + 0.4))
    cr.box((p.x + 0.1, p.y + 0.05, ground_h(p.x, p.y) + 0.72), (0.45, 0.4, 0.42), rot=(0, 0, rot - 0.2))
    cr.finish()


_lanterns = []


def lamp_post_lantern(name, pos, hang=False, post_h=0.0, scale=1.0):
    """a lantern: iron frame, glass that glows (strength animated per shot), a point light"""
    pos = Vector(pos)
    fr = MB(name + '_frame', pmat('lantern_iron', '#2c2a30', '#45424a', scale=6, metal=0.7, rough=0.4), ink=0.008)
    s = 0.12 * scale
    if post_h:
        fr.cyl(pos - Vector((0, 0, post_h)), pos - Vector((0, 0, s * 1.4)), 0.04, seg=8)
    fr.box(pos + Vector((0, 0, s * 1.35)), (s * 2.3, s * 2.3, s * 0.4))
    fr.cyl(pos + Vector((0, 0, s * 1.5)), pos + Vector((0, 0, s * 2.1)), s * 0.9, s * 0.2, seg=8)
    fr.box(pos - Vector((0, 0, s * 1.35)), (s * 2.1, s * 2.1, s * 0.3))
    for dx in (-1, 1):
        for dy in (-1, 1):
            fr.box(pos + Vector((dx * s, dy * s, 0)), (s * 0.18, s * 0.18, s * 2.6))
    if hang:
        fr.torus(pos + Vector((0, 0, s * 2.3)), s * 0.35, s * 0.06, rot=(math.pi / 2, 0, 0), seg=10, sseg=4)
    fr.finish()
    gl = MB(name + '_glass', emit_mat('lantern_glass', '#ffc46a', 0.0), ink=0.0, smooth=True)
    gl.cyl(pos - Vector((0, 0, s * 1.2)), pos + Vector((0, 0, s * 1.2)), s * 0.85, seg=10)
    gl.finish()
    li = bpy.data.lights.new(name + '_light', 'POINT'); li.energy = 0.0; li.color = (1.0, 0.68, 0.36)
    li.shadow_soft_size = 0.08; li.use_contact_shadow = True
    lo = bpy.data.objects.new(name + '_light', li); coll('set').objects.link(lo); lo.location = pos
    _lanterns.append(lo.name)
    return lo


def build_jetty():
    x = JETTY_X; y0, y1 = JETTY_Y0, JETTY_Y1
    z = JETTY_Z
    wood = pmat('jetty_wood', '#7a5434', '#9c7048', scale=3, kind='wood', bump=0.4)
    deck = pmat('jetty_deck', '#a98458', '#c7a274', scale=2.5, kind='wood', bump=0.4)
    posts = MB('jetty_posts', wood, ink=0.02)
    n = int((y0 - y1) / 2.0) + 1
    for i in range(n):
        y = y0 - i * 2.0
        for sx in (-1.15, 1.15):
            gz = min(ground_h(x + sx, y), 0.0) - 1.5
            posts.cyl((x + sx, y, gz), (x + sx, y, z + (0.95 if i % 2 == 0 else 0.25)), 0.13, 0.12, seg=10)
        # cross beam under the deck
        posts.box((x, y, z - 0.18), (2.6, 0.18, 0.16))
    # rails: rope lines between tall posts
    posts.finish()
    pl = MB('jetty_planks', deck, ink=0.01)
    k = 0
    yy = y0 + 0.5
    rnd = random.Random(4)
    while yy > y1 - 0.4:
        w = 0.24 + rnd.uniform(-0.02, 0.03)
        if not (k == 17):     # one missing plank (gap shows the water below)
            pl.box((x + rnd.uniform(-0.03, 0.03), yy, z + rnd.uniform(-0.01, 0.01)), (2.45 + rnd.uniform(-0.1, 0.1), w - 0.035, 0.07),
                   rot=(0, 0, rnd.uniform(-0.02, 0.02)))
        yy -= w; k += 1
    for sx in (-0.9, 0.9):    # stringers
        pl.box((x + sx, (y0 + y1) / 2, z - 0.07), (0.14, y0 - y1 + 0.6, 0.12))
    pl.finish()
    rope = MB('jetty_rope', pmat('rope', '#6b5034', '#8a6a44', scale=6), ink=0.006)
    for i in range(0, n - 2, 2):
        ya, yb = y0 - i * 2.0, y0 - (i + 2) * 2.0
        for sx in (-1.15, 1.15):
            pa = Vector((x + sx, ya, z + 0.85)); pb = Vector((x + sx, yb, z + 0.85))
            prev = pa
            for s in range(1, 9):
                t = s / 8
                p = pa.lerp(pb, t) - Vector((0, 0, 0.22 * math.sin(math.pi * t)))
                rope.cyl(prev, p, 0.022, seg=5); prev = p
    rope.finish()
    # props on the jetty: bollards, crates, lobster trap, coiled rope, a bucket, end lantern post
    bol = MB('jetty_props', pmat('crate', '#b0824a', '#c99a5c', scale=3, kind='wood'), ink=0.014)
    bol.box((x - 0.6, y1 + 1.0, z + 0.3), (0.55, 0.55, 0.55), rot=(0, 0, 0.3))
    bol.box((x - 0.55, y1 + 1.05, z + 0.78), (0.42, 0.42, 0.42), rot=(0, 0, -0.1))
    bol.box((x + 0.7, y0 - 7.0, z + 0.25), (0.5, 0.7, 0.45), rot=(0, 0, 0.1))
    bol.finish()
    trap = MB('jetty_trap', pmat('trap_slat', '#c9b08a', '#ddc8a0', scale=4, kind='wood'), ink=0.008)
    tx, ty = x + 0.6, y1 + 2.6
    for i in range(6):
        trap.box((tx - 0.3 + i * 0.12, ty, z + 0.42), (0.04, 0.8, 0.04))
        trap.box((tx - 0.3 + i * 0.12, ty, z + 0.06), (0.04, 0.8, 0.04))
    for yy in (-0.38, 0.38):
        trap.box((tx, ty + yy, z + 0.24), (0.7, 0.04, 0.4))
    trap.finish()
    coil = MB('jetty_coils', pmat('rope', '#6b5034'), ink=0.006, smooth=True)
    for k2 in range(4):
        coil.torus((x - 0.5, y1 + 3.6, z + 0.05 + k2 * 0.05), 0.32 - k2 * 0.03, 0.03, seg=16)
    coil.torus((x + 0.75, y0 - 3.0, z + 0.05), 0.25, 0.03, seg=14)
    coil.finish()
    buck = MB('jetty_bucket', pmat('bucket', '#5a7aa0', '#6c8cb4', scale=4), ink=0.008, smooth=True)
    buck.cyl((x + 0.75, y0 - 5.0, z + 0.03), (x + 0.75, y0 - 5.0, z + 0.4), 0.16, 0.2, seg=12)
    buck.finish()
    lamp_post_lantern('jetty_lantern', (x + 1.15, y1 + 0.2, z + 1.55), post_h=0.6)
    # the rowboat tied on the west side near the end
    rowboat((x - 2.1, y1 + 3.2, 0.12), 0.08)


def hull_section(w, zk, zg, n=9, ne=2.6):
    pts = []
    for j in range(n + 1):
        a = -math.pi / 2 + (math.pi / 2) * j / n
        y = w * abs(math.cos(a)) ** (2 / ne)
        z = zg + (zg - zk) * math.copysign(abs(math.sin(a)) ** (2 / ne), math.sin(a))
        pts.append((y, z))
    return pts


def loft_hull(mb, xs, wf, zkf, zgf, M=Matrix(), n=9, transom=True):
    rings = []
    for x in xs:
        w = wf(x); sec = hull_section(max(w, 0.02), zkf(x), zgf(x), n)
        left = [(x, -y, z) for (y, z) in reversed(sec)]
        right = [(x, y, z) for (y, z) in sec[1:]]
        rings.append([mb.bm.verts.new(M @ Vector(p)) for p in left + right])
    for i in range(len(rings) - 1):
        a, b = rings[i], rings[i + 1]
        for j in range(len(a) - 1):
            mb.bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
    if transom:
        mb.bm.faces.new(rings[0])
    return rings


def rowboat(pos, rot):
    M = Matrix.Translation(Vector(pos)) @ Matrix.Rotation(rot + math.pi / 2, 4, 'Z')
    hull = MB('rowboat_hull', pmat('rowboat', '#3f7fae', '#5a98c4', scale=2, kind='wood', zmix=(0.42, '#f1e8d2', 0.02)), ink=0.018)
    xs = [-1.6 + 3.3 * i / 16 for i in range(17)]
    loft_hull(hull, xs, lambda x: 0.72 * math.sqrt(max(0, 1 - ((x + 0.1) / 1.72) ** 2)) + (0.12 if x < -1.2 else 0),
              lambda x: -0.25 + max(0, x - 0.9) * 0.3, lambda x: 0.5 + 0.08 * (x / 1.6) ** 2, M=M, n=6)
    hull.finish()
    inner = MB('rowboat_seats', pmat('jetty_deck', '#a98458'), ink=0.01)
    for x in (-0.9, 0.0, 0.8):
        inner.box(M @ Vector((x, 0, 0.32)), (0.25, 1.1 if x < 0.5 else 0.8, 0.05), rot=(0, 0, rot + math.pi / 2))
    inner.box(M @ Vector((0, 0, -0.12)), (2.6, 0.7, 0.04), rot=(0, 0, rot + math.pi / 2))
    inner.cyl(M @ Vector((-0.3, 0.45, 0.42)), M @ Vector((1.3, 0.75, 0.33)), 0.03, seg=6)
    inner.box(M @ Vector((1.35, 0.78, 0.33)), (0.4, 0.04, 0.13), rot=(0, 0, rot + math.pi / 2 + 0.2))
    inner.finish()
    rope = MB('rowboat_rope', pmat('rope', '#6b5034'), ink=0.0)
    p0 = M @ Vector((1.55, 0, 0.5)); p1 = Vector((JETTY_X - 1.15, pos[1] + 1.0, JETTY_Z + 0.5))
    prev = p0
    for s in range(1, 9):
        t = s / 8
        p = p0.lerp(p1, t) - Vector((0, 0, 0.3 * math.sin(math.pi * t)))
        rope.cyl(prev, p, 0.02, seg=5); prev = p
    rope.finish()


def build_sign():
    x, y = SIGN
    z = ground_h(x, y)
    post = MB('dig_sign', pmat('sign_post', '#7a5434', '#9c7048', scale=3, kind='wood'), ink=0.016)
    post.box((x, y, z + 0.5), (0.09, 0.09, 1.4), rot=(0.05, 0.08, SIGN_ROT))
    post.box((x, y - 0.05, z + 1.05), (1.0, 0.05, 0.42), rot=(0.05, 0.04, SIGN_ROT - 0.08))
    post.finish()
    M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(SIGN_ROT - 0.08, 4, 'Z')
    p = M @ Vector((0, -0.09, z + 1.05))
    text_obj('dig_sign_txt', 'NO\nDIGGING', p, (math.pi / 2 + 0.05, 0.04, SIGN_ROT - 0.08), 0.15, pmat('paint_red', '#a8282a'), font=FONT)


def build_pit_parts():
    """sand fill disc (lowered while digging), growing spoil heap, the chest, sand spray clumps"""
    zt = ground_h(*DIG)
    fill = MB('pit_fill', bpy.data.materials['ground'] if False else pmat('fill_sand', '#d9b27a', '#ecc993', scale=2.0, bump=0.4), ink=0.0, smooth=True)
    fill.cyl((0, 0, -0.06), (0, 0, 0.0), PIT_R * 1.02, PIT_R * 1.04, seg=28)
    for k in range(7):
        a = k * 0.9
        fill.ico((math.cos(a) * PIT_R * 0.5, math.sin(a) * PIT_R * 0.5, 0.0), 0.12, scale=(1, 1, 0.3), sub=1, jitter=0.2)
    fo = fill.finish(loc=(DIG[0], DIG[1], zt + 0.005))
    heap = MB('spoil_heap', pmat('fill_sand', '#d9b27a'), ink=0.012, smooth=True)
    for k in range(6):
        heap.ico((R.uniform(-0.3, 0.3), R.uniform(-0.25, 0.25), 0.0), R.uniform(0.3, 0.45), scale=(1.2, 1, 0.55), sub=2, jitter=0.15)
    ho = heap.finish(loc=HEAP + (ground_h(*HEAP) - 0.02,))
    ho.scale = (0.01, 0.01, 0.01)
    # treasure chest (lid separate, hinged)
    wood = pmat('chest_wood', '#6e3f22', '#8e5630', scale=3, kind='wood', bump=0.4)
    iron = pmat('chest_iron', '#3b3540', '#57505c', scale=6, metal=0.6, rough=0.45)
    brass = pmat('brass', '#c99a2e', '#e8c25a', scale=6, metal=0.85, rough=0.3, coat=0.3)
    W, D, H = 0.9, 0.56, 0.44
    body = MB('chest_body', [wood, iron, brass], ink=0.016)
    bm = body.bm
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((0, 0, H / 2)) @ Matrix.Diagonal((W, D, H, 1)))
    body.finish_mat = None
    ob = body.finish()
    ironb = MB('chest_bands', iron, ink=0.008)
    for x in (-W * 0.32, W * 0.32):
        ironb.box((x, 0, H / 2), (0.07, D + 0.03, H + 0.02))
    ironb.box((0, -D / 2 - 0.01, 0.04), (W + 0.02, 0.03, 0.06))
    ironb.finish().parent = ob
    lock = MB('chest_lock', brass, ink=0.008)
    lock.box((0, -D / 2 - 0.02, H - 0.08), (0.14, 0.04, 0.16))
    lock.finish().parent = ob
    # inside: dark velvet + one gold doubloon (the crab sits on it)
    inside = MB('chest_inside', pmat('velvet', '#4a1430', '#6a1c40', scale=5, rough=0.9), ink=0.0)
    inside.box((0, 0, H - 0.02), (W - 0.08, D - 0.08, 0.02))
    inside.finish().parent = ob
    coin = MB('chest_coin', emit_mat('coin_glint', '#ffd45a', 0.6), ink=0.006, smooth=True)
    coin.cyl((0.12, 0.02, H - 0.005), (0.12, 0.02, H + 0.015), 0.07, seg=18)
    coin.finish().parent = ob
    lid = MB('chest_lid', [wood], ink=0.016, smooth=False)
    # half-cylinder lid, hinge along the back edge (+y)
    segs = 10
    rings = []
    for i in range(segs + 1):
        a = math.pi * i / segs
        rings.append((-(D / 2) * math.cos(a), (D / 2) * 0.55 * math.sin(a)))
    for x in (-W / 2, W / 2):
        pass
    vl = [[lid.bm.verts.new((x, y - D / 2, z)) for (y, z) in rings] for x in (-W / 2, W / 2)]
    for i in range(segs):
        lid.bm.faces.new((vl[0][i], vl[0][i + 1], vl[1][i + 1], vl[1][i]))
    lid.bm.faces.new(vl[0]); lid.bm.faces.new(list(reversed(vl[1])))
    lo = lid.finish()
    lid_b = MB('chest_lid_bands', iron, ink=0.008)
    for x in (-W * 0.32, W * 0.32):
        for i in range(segs):
            a0, a1 = math.pi * i / segs, math.pi * (i + 1) / segs
            p0 = Vector((x, -(D / 2) * math.cos(a0) * 1.03 - D / 2, (D / 2) * 0.55 * math.sin(a0) * 1.05))
            p1 = Vector((x, -(D / 2) * math.cos(a1) * 1.03 - D / 2, (D / 2) * 0.55 * math.sin(a1) * 1.05))
            lid_b.cyl(p0, p1, 0.035, seg=4)
    lid_b.finish().parent = lo
    lo.parent = ob
    lo.location = (0, D / 2, H)
    ob.location = (DIG[0], DIG[1], zt - PIT_DEPTH)
    ob.rotation_euler = (0, 0, CHEST_ROT)
    # sand spray clumps
    spr = MB('sand_spray', pmat('fill_sand', '#d9b27a'), ink=0.006, smooth=True)
    for k in range(9):
        spr.ico((0, 0, 0), 0.05, sub=1, jitter=0.25)
    for k in range(6):
        sp = MB('spray%d' % k, pmat('fill_sand', '#d9b27a'), ink=0.006, smooth=True)
        for j in range(3):
            sp.ico((R.uniform(-0.06, 0.06), R.uniform(-0.06, 0.06), R.uniform(-0.04, 0.04)), R.uniform(0.03, 0.06), sub=1, jitter=0.25)
        so = sp.finish(loc=(0, 0, -50))
    spr.bm.free()


# ================================================================== SHIP
def ship_w(x):
    if x <= 0:
        return 3.0 * (1 - 0.16 * (x / 9.0) ** 2)
    return 3.0 * math.sqrt(max(0.0, 1 - (x / 9.8) ** 2))


def ship_zg(x):
    return 2.95 + 0.45 * (x / 9.0) ** 2 + (0.35 if x < -4.6 else 0.0) * min(1, (-4.6 - x) / 0.6)


def build_ship():
    S = Matrix.Translation(Vector(SHIP + (0.0,))) @ Matrix.Rotation(SHIP_ROT, 4, 'Z')
    hullm = pmat('hull', '#5a3620', '#74472a', scale=1.2, kind='planks', stripe=2.2, c3='#6a4126', bump=0.3, zmix=(2.2, '#1f4a5e', 0.02))
    hull = MB('ship_hull', hullm, ink=0.04)
    xs = [-9.0 + 18.7 * i / 40 for i in range(41)]
    loft_hull(hull, xs, ship_w, lambda x: -1.2 + max(0, x - 5) * 0.32, ship_zg, M=S, n=10)
    ob = hull.finish()
    sd = ob.modifiers.new('thick', 'SOLIDIFY'); sd.thickness = 0.14; sd.offset = -1
    ob.modifiers.move(1, 0)
    # gold trim line + gunports along both sides
    trim = MB('ship_trim', pmat('gold_paint', '#d8a83a', '#eac25a', scale=5, rough=0.4, metal=0.3), ink=0.0)
    ports = MB('ship_ports', pmat('port_red', '#a8302a', '#c24030', scale=4, kind='wood'), ink=0.012)
    for side in (-1, 1):
        prev = None
        for i in range(41):
            x = xs[i]
            if x > 9.5:
                break
            w = ship_w(x)
            p = S @ Vector((x, side * (w + 0.075), 2.25))
            if prev:
                trim.cyl(prev, p, 0.05, seg=5)
            prev = p
        for x in (-6.8, -2.2, 0.8, 3.8, 6.4):
            w = ship_w(x)
            ports.box(S @ Vector((x, side * (w + 0.09), 2.6)), (0.62, 0.08, 0.52), rot=(0, 0, SHIP_ROT))
            ports.box(S @ Vector((x, side * (w + 0.12), 2.6)), (0.4, 0.06, 0.3), rot=(0, 0, SHIP_ROT))
    trim.finish(); ports.finish()
    hole = MB('ship_porthole_black', pmat('dark', '#151218'), ink=0.0)
    for side in (-1, 1):
        for x in (-6.8, -2.2, 0.8, 3.8, 6.4):
            w = ship_w(x)
            hole.box(S @ Vector((x, side * (w + 0.155), 2.6)), (0.3, 0.02, 0.22), rot=(0, 0, SHIP_ROT))
    hole.finish()
    # main deck
    deck = MB('ship_deck', pmat('deck', '#b88a58', '#d0a46c', scale=1.0, kind='planks', stripe=3.2, c3='#c69a62', bump=0.25), ink=0.0)
    pts = []
    for i in range(30):
        x = -4.55 + (9.4 + 4.55) * i / 29
        pts.append((x, ship_w(x) - 0.12))
    outline = pts + [(x, -y) for (x, y) in reversed(pts)]
    deck.prism(outline, 1.9, 2.0, M=S)
    deck.finish()
    # stern castle (raised deck with cabin wall facing the main deck)
    castle = MB('ship_castle', pmat('castle', '#6a3f24', '#80502e', scale=1.5, kind='planks', stripe=2.5, c3='#74462a'), ink=0.03)
    cp = []
    for i in range(16):
        x = -9.0 + 4.45 * i / 15
        cp.append((x, ship_w(x) - 0.1))
    cout = cp + [(x, -y) for (x, y) in reversed(cp)]
    castle.prism(cout, 1.9, 3.3, M=S)
    castle.finish()
    cdeck = MB('ship_castle_deck', pmat('deck', '#b88a58'), ink=0.0)
    cdeck.prism(cout, 3.3, 3.36, M=S)
    cdeck.finish()
    wall = MB('ship_cabin_front', pmat('cabin_front', '#2f5e7a', '#3c7090', scale=2, kind='planks', stripe=2.8, c3='#356884'), ink=0.016)
    wall.box(S @ Vector((-4.5, 0, 2.65)), (0.1, 5.0, 1.3), rot=(0, 0, SHIP_ROT))
    wall.finish()
    door = MB('ship_cabin_door', pmat('cabin_door', '#7a3a22', '#94482a', scale=3, kind='wood'), ink=0.012)
    door.box(S @ Vector((-4.43, 0, 2.6)), (0.06, 0.8, 1.2), rot=(0, 0, SHIP_ROT))
    door.finish()
    winf = MB('ship_window_frames', pmat('gold_paint', '#d8a83a'), ink=0.01)
    wg = MB('ship_windows', emit_mat('cabin_glow', '#ffb45a', 0.0), ink=0.0)
    for y in (-1.6, 1.6):
        winf.box(S @ Vector((-4.44, y, 2.75)), (0.06, 0.78, 0.68), rot=(0, 0, SHIP_ROT))
        wg.box(S @ Vector((-4.4, y, 2.75)), (0.04, 0.6, 0.5), rot=(0, 0, SHIP_ROT))
    # stern windows (back of the ship)
    for y in (-1.5, -0.5, 0.5, 1.5):
        winf.box(S @ Vector((-9.02, y, 2.9)), (0.06, 0.66, 0.6), rot=(0, 0, SHIP_ROT))
        wg.box(S @ Vector((-9.06, y, 2.9)), (0.04, 0.5, 0.45), rot=(0, 0, SHIP_ROT))
    winf.finish(); wg.finish()
    plaque = MB('ship_plaque', pmat('sign_board', '#e9d6a8'), ink=0.012)
    plaque.box(S @ Vector((-4.42, 0, 3.12)), (0.05, 2.4, 0.3), rot=(0, 0, SHIP_ROT))
    plaque.finish()
    text_obj('ship_name', 'SALTY MARGOT', S @ Vector((-4.38, 0, 3.12)), (math.pi / 2, 0, SHIP_ROT + math.pi / 2), 0.2,
             pmat('paint_navy', '#1d2a50'), font=FONT)
    text_obj('ship_name_stern', 'SALTY MARGOT', S @ Vector((-9.1, 0, 2.35)), (math.pi / 2, 0, SHIP_ROT - math.pi / 2), 0.32,
             pmat('gold_paint', '#d8a83a'), font=FONT)
    # stairs up to the castle on both sides
    st = MB('ship_stairs', pmat('deck', '#b88a58'), ink=0.012)
    for side in (-1, 1):
        for s in range(6):
            st.box(S @ Vector((-4.0 - s * 0.0 + 0.0 - (5 - s) * 0.0, side * 2.0, 2.1 + s * 0.22)), (0.3, 0.7, 0.06), rot=(0, 0, SHIP_ROT))
    st.finish()
    stw = MB('ship_stair_side', pmat('castle', '#6a3f24'), ink=0.012)
    stw.finish()
    # railings: balusters + top rail along the gunwale; castle front rail
    bal = MB('ship_balusters', pmat('rail', '#e6d2a8', '#f0e0bc', scale=4, kind='wood'), ink=0.008)
    rail = MB('ship_rail', pmat('rail_dark', '#5a3620', '#6e4428', scale=3, kind='wood'), ink=0.012)
    for side in (-1, 1):
        x = -8.9
        prev = None
        while x < 8.6:
            w = ship_w(x) - 0.05
            zg = ship_zg(x)
            if not (-1.0 < x < -0.2):
                bal.cyl(S @ Vector((x, side * w, zg)), S @ Vector((x, side * w, zg + 0.42)), 0.035, 0.03, seg=6)
            top = S @ Vector((x, side * w, zg + 0.45))
            if prev:
                rail.cyl(prev, top, 0.06, seg=6)
            prev = top
            x += 0.32
    y = -2.4
    while y <= 2.41:
        if abs(y - 2.0) > 0.45 and abs(y + 2.0) > 0.45:
            bal.cyl(S @ Vector((-4.55, y, 3.36)), S @ Vector((-4.55, y, 3.8)), 0.035, 0.03, seg=6)
        y += 0.3
    for (ya, yb) in ((-2.6, -2.45), (-1.55, 1.55), (2.45, 2.6)):
        rail.cyl(S @ Vector((-4.55, ya, 3.83)), S @ Vector((-4.55, yb, 3.83)), 0.06, seg=6)
    bal.finish(); rail.finish()
    # masts, yards, furled sails, a half-set mainsail, crow's nest, flag
    mast = MB('ship_masts', pmat('mast', '#8a5c34', '#a8743e', scale=3, kind='wood'), ink=0.025)
    for (mx, h, r) in ((0.6, 16.5, 0.24), (5.6, 13.0, 0.2), (-6.6, 10.5, 0.16)):
        z0 = 2.0 if mx > -4.5 else 3.36
        mast.cyl(S @ Vector((mx, 0, z0 - 0.5)), S @ Vector((mx, 0, z0 + h)), r, r * 0.55, seg=12)
        for (yh, yl) in ((0.38, 4.6), (0.66, 3.6), (0.86, 2.6)):
            zz = z0 + h * yh
            mast.cyl(S @ Vector((mx + 0.25, -yl, zz)), S @ Vector((mx + 0.25, yl, zz)), r * 0.45, r * 0.45, seg=8)
    mast.cyl(S @ Vector((9.0, 0, 3.2)), S @ Vector((14.0, 0, 5.2)), 0.16, 0.08, seg=10)   # bowsprit
    mast.finish()
    sail = MB('ship_furled', pmat('canvas', '#efe4c8', '#f8f0dc', scale=3, bump=0.5), ink=0.014, smooth=True)
    for (mx, h, z0) in ((0.6, 16.5, 2.0), (5.6, 13.0, 2.0), (-6.6, 10.5, 3.36)):
        for (yh, yl) in ((0.66, 3.6), (0.86, 2.6)):
            zz = z0 + h * yh
            for k in range(5):
                y = -yl * 0.85 + k * yl * 0.85 * 2 / 4
                sail.sphere(S @ Vector((mx + 0.38, y, zz - 0.12)), 0.22, scale=(1, 2.0, 0.9), seg=10)
    sail.finish()
    # mainsail lowered (billowing, patched), on the main and fore lower yards
    for (mx, h, z0, nm) in ((5.6, 13.0, 2.0, 'fore'),):
        zt = z0 + h * 0.38; yl = 4.4 if nm == 'main' else 3.4
        zb = zt - (4.2 if nm == 'main' else 3.4)
        verts, faces, cols = [], [], []
        NX, NY = 12, 8
        for j in range(NY + 1):
            for i in range(NX + 1):
                u, v = i / NX, j / NY
                y = -yl + 2 * yl * u
                y *= 1 - 0.1 * v
                z = zt - (zt - zb) * v + 0.25 * math.sin(math.pi * u) * v
                x = mx + 0.3 + 1.1 * math.sin(math.pi * u) * math.sin(math.pi * min(1, v * 0.9 + 0.1))
                verts.append(tuple(S @ Vector((x, y, z))))
                patch = 1.0 if (nm == 'main' and 0.58 < u < 0.75 and 0.45 < v < 0.65) else 0.0
                cols.append((1 - patch * 0.25, 1 - patch * 0.35, 1 - patch * 0.5, 1))
        for j in range(NY):
            for i in range(NX):
                a = j * (NX + 1) + i
                faces.append((a, a + 1, a + NX + 2, a + NX + 1))
        so = mesh_obj('ship_sail_' + nm, verts, faces, pmat('sail', '#f2e8cf', '#fbf4e2', scale=1.5, bump=0.3, vcol=True), cols=cols, ink=0.03, smooth=True)
    nest = MB('ship_nest', pmat('barrel', '#8a5630'), ink=0.016)
    nest.cyl(S @ Vector((0.6, 0, 13.2)), S @ Vector((0.6, 0, 14.1)), 0.75, 0.82, seg=14)
    nest.finish()
    # rigging: shrouds with ratlines, stays
    rig = MB('ship_rigging', pmat('rope_dark', '#3a2a20', '#4a3628', scale=4), ink=0.0)
    for (mx, top, z0) in ((0.6, 14.0, 2.0), (5.6, 11.5, 2.0)):
        for side in (-1, 1):
            lines = []
            for k in range(4):
                bx = mx - 0.9 + k * 0.6
                b = S @ Vector((bx, side * (ship_w(bx) + 0.08), ship_zg(bx) + 0.4))
                t = S @ Vector((mx, side * 0.2, top))
                rig.cyl(b, t, 0.022, seg=4)
                lines.append((b, t))
            for r in range(1, 18):
                f = r / 19
                pa = lines[0][0].lerp(lines[0][1], f); pb = lines[-1][0].lerp(lines[-1][1], f)
                rig.cyl(pa, pb, 0.014, seg=4)
    for (a, b) in (((14.0, 0, 5.2), (5.6, 0, 15.0)), ((9.4, 0, 3.4), (5.6, 0, 12.0)), ((5.6, 0, 15.0), (0.6, 0, 18.3)),
                   ((0.6, 0, 18.3), (-6.6, 0, 13.8)), ((-6.6, 0, 13.8), (-9.0, 0, 3.9))):
        rig.cyl(S @ Vector(a), S @ Vector(b), 0.025, seg=4)
    rig.finish()
    # flag: black with a white crab emblem (texture painted with PIL beforehand)
    fl = bpy.data.materials.new('flag'); fl.use_nodes = True
    nt = fl.node_tree; n = nt.nodes
    im = n.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(HERE, 'tex', 'flag.png'))
    nt.links.new(im.outputs[0], n['Principled BSDF'].inputs['Base Color'])
    n['Principled BSDF'].inputs['Roughness'].default_value = 0.8
    verts, faces, uvs = [], [], []
    NX, NY = 10, 6
    for j in range(NY + 1):
        for i in range(NX + 1):
            verts.append(tuple(S @ Vector((0.6 - 1.9 * i / NX, 0.0, 19.2 - 1.2 * j / NY))))
    for j in range(NY):
        for i in range(NX):
            a = j * (NX + 1) + i
            faces.append((a, a + 1, a + NX + 2, a + NX + 1))
    fo = mesh_obj('ship_flag', verts, faces, fl, smooth=True)
    uv = fo.data.uv_layers.new(name='UVMap')
    for p in fo.data.polygons:
        for li in p.loop_indices:
            vi = fo.data.loops[li].vertex_index
            uv.data[li].uv = ((vi % (NX + 1)) / NX, 1 - (vi // (NX + 1)) / NY)
    wm = fo.modifiers.new('wave', 'WAVE'); wm.use_normal = False; wm.use_x = False; wm.use_y = True
    wm.height = 0.22; wm.width = 1.2; wm.speed = 0.05; wm.narrowness = 1.0
    wm.start_position_object = None
    mast_top = MB('ship_flagpole', pmat('mast', '#8a5c34'), ink=0.01)
    mast_top.cyl(S @ Vector((0.6, 0, 18.0)), S @ Vector((0.6, 0, 19.5)), 0.05, seg=6)
    mast_top.sphere(S @ Vector((0.6, 0, 19.55)), 0.1, seg=8)
    mast_top.finish()
    # deck props: cannons, barrels, crates, rope coils, cannonball pyramid, capstan, hatch grating, bucket, bell, wheel
    can = MB('ship_cannons', pmat('cannon', '#2c2a30', '#45424a', scale=4, metal=0.7, rough=0.35), ink=0.012, smooth=True)
    car = MB('ship_carriages', pmat('carriage', '#7a3a22', '#94482a', scale=3, kind='wood'), ink=0.012)
    for side in (-1, 1):
        for x in (-2.2, 3.8):
            w = ship_w(x) - 0.12
            base = Vector((x, side * (w - 0.75), 2.0))
            car.box(S @ (base + Vector((0, 0, 0.22))), (0.62, 0.8, 0.3), rot=(0, 0, SHIP_ROT))
            for dx in (-0.3, 0.3):
                for dy in (-0.28, 0.28):
                    can.cyl(S @ (base + Vector((dx - 0.05, dy, 0.14))), S @ (base + Vector((dx + 0.05, dy, 0.14))), 0.14, seg=10)
            can.cyl(S @ (base + Vector((0, -side * 0.45, 0.48))), S @ (base + Vector((0, side * 0.95, 0.55))), 0.2, 0.15, seg=12)
            can.sphere(S @ (base + Vector((0, -side * 0.5, 0.48))), 0.15, seg=10)
    can.finish(); car.finish()
    balls = MB('ship_cannonballs', pmat('cannon', '#2c2a30'), ink=0.008, smooth=True)
    for (bx, by) in ((-1.4, 1.75), (3.0, -1.9)):
        k = 0
        for lvl, nn in enumerate((3, 2, 1)):
            for i in range(nn):
                for j in range(nn):
                    balls.sphere(S @ Vector((bx + (i - (nn - 1) / 2) * 0.2, by + (j - (nn - 1) / 2) * 0.2, 2.1 + lvl * 0.16)), 0.1, seg=8)
    balls.finish()
    bar = MB('ship_barrels', pmat('barrel', '#8a5630'), ink=0.016, smooth=True)
    hoop = MB('ship_hoops', pmat('iron', '#3a3a40'), ink=0.0, smooth=True)
    for (bx, by, lay) in ((1.6, -1.2, 0), (2.25, -1.1, 0), (1.9, -0.55, 0), (-3.6, 0.9, 0), (-3.4, 1.65, 0), (7.4, 0.7, 0), (7.2, -0.1, 1)):
        p = Vector((bx, by, 2.0))
        if lay:
            bar.cyl(S @ (p + Vector((-0.4, 0, 0.32))), S @ (p + Vector((0.4, 0, 0.32))), 0.3, seg=14)
            continue
        bar.cyl(S @ p, S @ (p + Vector((0, 0, 0.85))), 0.3, seg=14)
        bar.sphere(S @ (p + Vector((0, 0, 0.42))), 0.34, scale=(1, 1, 0.95), seg=14)
        for hz in (0.14, 0.72):
            hoop.cyl(S @ (p + Vector((0, 0, hz - 0.025))), S @ (p + Vector((0, 0, hz + 0.025))), 0.335, seg=14, cap=False)
    bar.finish(); hoop.finish()
    crate = MB('ship_crates', pmat('crate', '#b0824a'), ink=0.014)
    for (cx, cy, s, rz, z) in ((6.6, -1.6, 0.6, 0.1, 0), (6.9, -0.95, 0.5, -0.2, 0), (6.65, -1.5, 0.45, 0.3, 0.6), (-2.6, -2.0, 0.55, 0.2, 0),
                                (-3.3, 0.2, 0.55, 0.05, 0), (-2.9, -1.4, 0.45, -0.3, 0)):
        crate.box(S @ Vector((cx, cy, 2.0 + z + s / 2)), (s, s, s), rot=(0, 0, SHIP_ROT + rz))
    crate.finish()
    coil = MB('ship_coils', pmat('rope', '#6b5034'), ink=0.006, smooth=True)
    for (cx, cy) in ((4.4, 2.1), (-1.0, -2.25), (2.2, 2.3), (-4.0, -0.9)):
        for k in range(4):
            coil.torus(S @ Vector((cx, cy, 2.06 + k * 0.05)), 0.34 - k * 0.03, 0.035, seg=16)
    coil.finish()
    misc = MB('ship_misc', pmat('carriage', '#7a3a22'), ink=0.012)
    # capstan
    misc.cyl(S @ Vector((-1.9, 0, 2.0)), S @ Vector((-1.9, 0, 2.75)), 0.32, 0.26, seg=12)
    for a in range(4):
        an = a * math.pi / 4
        misc.cyl(S @ Vector((-1.9 - math.cos(an) * 0.8, -math.sin(an) * 0.8, 2.6)), S @ Vector((-1.9 + math.cos(an) * 0.8, math.sin(an) * 0.8, 2.6)), 0.04, seg=6)
    misc.finish()
    grate = MB('ship_grating', pmat('deck', '#b88a58'), ink=0.008)
    for i in range(7):
        grate.box(S @ Vector((3.0 - 0.6 + i * 0.2, 0.0, 2.05)), (0.06, 1.3, 0.07), rot=(0, 0, SHIP_ROT))
        grate.box(S @ Vector((3.0, -0.6 + i * 0.2, 2.06)), (1.3, 0.06, 0.07), rot=(0, 0, SHIP_ROT))
    grate.box(S @ Vector((3.0, 0, 2.0)), (1.45, 1.45, 0.08), rot=(0, 0, SHIP_ROT))
    grate.finish()
    bell = MB('ship_bell', pmat('brass', '#c99a2e'), ink=0.01, smooth=True)
    bell.cyl(S @ Vector((5.25, 0, 4.2)), S @ Vector((5.25, 0, 4.6)), 0.2, 0.1, seg=12)
    bell.sphere(S @ Vector((5.25, 0, 4.18)), 0.05, seg=8)
    bell.finish()
    wheel = MB('ship_wheel', pmat('carriage', '#7a3a22'), ink=0.01, smooth=True)
    wc = S @ Vector((-7.0, 0, 4.4))
    wheel.torus(wc, 0.55, 0.05, rot=(0, math.pi / 2, SHIP_ROT), seg=20, sseg=6)
    for a in range(8):
        an = a * math.pi / 4
        d = Vector((0, math.cos(an), math.sin(an)))
        wheel.cyl(S @ (Vector((-7.0, 0, 4.4)) - d * 0.75), S @ (Vector((-7.0, 0, 4.4)) + d * 0.75), 0.03, seg=6)
    wheel.box(S @ Vector((-7.15, 0, 3.85)), (0.18, 0.25, 1.0), rot=(0, 0, SHIP_ROT))
    wheel.finish()
    mop = MB('ship_mop', pmat('jetty_deck', '#a98458'), ink=0.008)
    mop.cyl(S @ Vector((-0.4, 2.45, 2.0)), S @ Vector((-0.2, 2.35, 3.5)), 0.03, seg=6)
    mop.finish()
    mopb = MB('ship_bucket', pmat('bucket', '#5a7aa0'), ink=0.008, smooth=True)
    mopb.cyl(S @ Vector((-0.55, 2.1, 2.0)), S @ Vector((-0.55, 2.1, 2.36)), 0.17, 0.21, seg=12)
    mopb.finish()
    # anchor chain from the bow into the water
    ch = MB('ship_chain', pmat('iron', '#3a3a40'), ink=0.0, smooth=True)
    p0 = S @ Vector((8.6, 1.2, 2.3)); p1 = S @ Vector((12.5, 2.2, -0.5))
    for k in range(26):
        t = k / 25
        p = p0.lerp(p1, t) - Vector((0, 0, 0.6 * math.sin(math.pi * t)))
        ch.torus(p, 0.06, 0.02, rot=(0 if k % 2 else math.pi / 2, 0.4, SHIP_ROT), seg=8, sseg=4)
    ch.finish()
    # crab figurehead under the bowsprit
    fig = MB('ship_figurehead', pmat('gold_paint', '#d8a83a'), ink=0.014, smooth=True)
    fc = S @ Vector((9.5, 0, 2.7))
    fig.sphere(fc, 0.42, scale=(0.8, 1.2, 0.6), seg=14)
    for side in (-1, 1):
        fig.sphere(S @ Vector((9.85, side * 0.55, 3.1)), 0.2, scale=(1, 0.6, 1.4), seg=10)
        fig.sphere(S @ Vector((9.8, side * 0.18, 3.05)), 0.07, seg=8)
    fig.finish()
    # lanterns: stern corners, main mast, rail posts near the night shot
    for (lx, ly, lz, hang) in ((-8.8, 2.35, 4.35, False), (-8.8, -2.35, 4.35, False), (0.95, 0.0, 4.3, True), (-4.55, 2.55, 4.15, False),
                               (-4.55, -2.55, 4.15, False), (4.0, 2.65, 3.95, False)):
        lamp_post_lantern('ship_lantern_%d' % len(_lanterns), S @ Vector((lx, ly, lz)), hang=hang, post_h=0.0 if hang else 0.35)
    # interior cabin light behind the windows (so lit windows light the deck at night)
    for (x, y) in ((-5.0, -1.6), (-5.0, 1.6)):
        li = bpy.data.lights.new('cabin_spill', 'POINT'); li.energy = 0.0; li.color = (1.0, 0.66, 0.34); li.shadow_soft_size = 0.4
        lo = bpy.data.objects.new('cabin_spill_%d' % (y > 0), li); coll('set').objects.link(lo); lo.location = S @ Vector((x + 0.9, y, 2.8))
        _lanterns.append(lo.name)


# ================================================================== far world: islands, clouds, gulls, sun, moon, stars
def build_far():
    rnd = random.Random(11)
    hz = pmat('far_island', '#5f8a8a', '#6f9a94', scale=0.05, bump=0.0, rough=1.0)
    hzc = pmat('far_canopy', '#4f7e7c', '#5f8c86', scale=0.08, bump=0.0, rough=1.0)
    for i, (x, y, r, h) in enumerate(((-150, 150, 60, 22), (120, 190, 70, 30), (-230, -40, 50, 18), (230, -80, 60, 20), (40, 260, 55, 26),
                                      (-90, -230, 45, 14), (160, -220, 50, 16))):
        mb = MB('far_island%d' % i, hz, ink=0.25, ink_col=INK_COOL, smooth=True)
        mb.sphere((x, y, -h * 0.35), r, scale=(1, 0.6, h / r), seg=24)
        mb.finish()
        cn = MB('far_trees%d' % i, hzc, ink=0.18, ink_col=INK_COOL, smooth=True)
        for k in range(12):
            a = rnd.uniform(0, 6.28); rr = rnd.uniform(0, r * 0.6)
            cn.ico((x + math.cos(a) * rr, y + math.sin(a) * rr * 0.6, h * 0.55 * (1 - (rr / r) ** 2) + 2), rnd.uniform(5, 9), scale=(1, 1, 0.7), sub=1, jitter=0.1)
        cn.finish()
    cm = bpy.data.materials.new('cloud'); cm.use_nodes = True
    n = cm.node_tree.nodes; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb('#ffffff'); b.inputs['Roughness'].default_value = 1.0
    b.inputs['Emission Color'].default_value = srgb('#9fb4e8'); b.inputs['Emission Strength'].default_value = 0.35
    cm.shadow_method = 'NONE'
    for i in range(18):
        a = rnd.uniform(0, 6.28); dist = rnd.uniform(260, 420)
        cx, cy = math.cos(a) * dist, math.sin(a) * dist - 20
        cz = rnd.uniform(45, 110)
        mb = MB('cloud%d' % i, cm, ink=0.5, ink_col=INK_COOL, smooth=True)
        w = rnd.uniform(25, 55)
        for k in range(rnd.randint(6, 10)):
            o = Vector((rnd.uniform(-w, w), rnd.uniform(-w * 0.3, w * 0.3), 0))
            rr = rnd.uniform(9, 18) * (1 - abs(o.x) / w * 0.5)
            mb.sphere(Vector((cx, cy, cz)) + o + Vector((0, 0, rr * 0.3)), rr, scale=(1.2, 1, 0.75), seg=16)
        mb.finish()
    # sun disc + moon disc (emissive, glow allowed), stars
    sd = MB('sun_disc', emit_mat('sun_disc', '#ffd28a', 8.0), ink=0.0, smooth=True)
    sd.sphere((0, 0, 0), 9, seg=24); sdo = sd.finish(); sdo.location = (-450, -60, 30)
    md = MB('moon_disc', emit_mat('moon_disc', '#eef0ff', 3.5), ink=0.0, smooth=True)
    md.sphere((0, 0, 0), 7, seg=24); mdo = md.finish(); mdo.location = (-300, 260, 160)
    cr = MB('moon_craters', emit_mat('moon_crater', '#b9bfdc', 2.2), ink=0.0, smooth=True)
    for (dx, dz, r) in ((2, 2, 1.6), (-2.5, -1, 1.2), (1, -3, 0.9)):
        cr.sphere((0, 0, 0), r, scale=(0.3, 1, 1), seg=10)
        cr.bm.verts.ensure_lookup_table()
        for v in cr.bm.verts[-len(cr.bm.verts) // 1:]:
            pass
    cr.bm.free()
    verts, faces = [], []
    for i in range(700):
        th = rnd.uniform(0, 6.28); ph = rnd.uniform(0.08, 1.4)
        d = 600
        c = Vector((math.cos(th) * math.cos(ph) * d, math.sin(th) * math.cos(ph) * d - 20, math.sin(ph) * d))
        s = rnd.uniform(0.6, 1.6)
        u = c.cross(Vector((0, 0, 1))).normalized() * s; v = c.cross(u).normalized() * s
        k = len(verts)
        verts += [tuple(c + u), tuple(c + v), tuple(c - u), tuple(c - v)]
        faces.append((k, k + 1, k + 2, k + 3))
    so = mesh_obj('stars', verts, faces, emit_mat('star', '#fff6e0', 4.0))
    # gulls: simple two-wing shapes, flap animated by shape (rotation keyed in the shot script)
    gm = pmat('gull', '#f4f4f0', '#ffffff', scale=4, rough=0.9)
    for i in range(5):
        mb = MB('gull%d' % i, gm, ink=0.02, ink_col=INK_COOL, smooth=False)
        mb.sphere((0, 0, 0), 0.18, scale=(1.6, 0.6, 0.6), seg=8)
        for side in (-1, 1):
            v0 = mb.bm.verts.new((0.05, side * 0.08, 0.03)); v1 = mb.bm.verts.new((-0.2, side * 0.08, 0.03))
            v2 = mb.bm.verts.new((-0.15, side * 0.55, 0.12)); v3 = mb.bm.verts.new((-0.35, side * 0.95, 0.0))
            mb.bm.faces.new((v0, v1, v2) if side > 0 else (v2, v1, v0)); mb.bm.faces.new((v1, v3, v2) if side > 0 else (v2, v3, v1))
        go = mb.finish()
        go.location = (0, 0, -100)


# ================================================================== render settings / world / lights
def setup_render():
    SC.render.engine = 'BLENDER_EEVEE'
    SC.render.resolution_x, SC.render.resolution_y = 720, 1280
    SC.render.fps = 30
    ee = SC.eevee
    ee.taa_render_samples = 24
    ee.use_gtao = True; ee.gtao_distance = 1.2; ee.gtao_factor = 1.0
    ee.use_soft_shadows = True
    ee.shadow_cascade_size = '4096'; ee.shadow_cube_size = '1024'
    ee.use_bloom = True; ee.bloom_threshold = 1.6; ee.bloom_intensity = 0.04; ee.bloom_radius = 5.0
    ee.use_ssr = True; ee.use_ssr_refraction = False; ee.ssr_quality = 0.5
    ee.light_threshold = 0.02
    SC.view_settings.view_transform = 'Filmic'; SC.view_settings.look = 'Medium High Contrast'
    SC.render.film_transparent = False
    SC.render.image_settings.file_format = 'PNG'
    w = bpy.data.worlds.new('sky'); SC.world = w; w.use_nodes = True
    nt = w.node_tree; n = nt.nodes; L = nt.links
    bg = n['Background']
    tc = n.new('ShaderNodeTexCoord')
    sep = n.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sep.inputs[0])
    ramp = n.new('ShaderNodeValToRGB'); ramp.name = 'skyramp'
    L.new(sep.outputs[2], ramp.inputs[0]); L.new(ramp.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = 1.0
    # sun + fill
    sl = bpy.data.lights.new('sun', 'SUN'); sl.energy = 4.0; sl.angle = math.radians(2.0)
    sl.shadow_cascade_count = 4; sl.shadow_cascade_max_distance = 80; sl.shadow_cascade_exponent = 0.75
    sl.use_contact_shadow = True
    so = bpy.data.objects.new('sun', sl); coll('set').objects.link(so)
    cam = bpy.data.cameras.new('cam'); cam.lens = 26; cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36 * 16 / 9 * 0 + 36
    co = bpy.data.objects.new('cam', cam); coll('set').objects.link(co); SC.camera = co
    cam.clip_start = 0.05; cam.clip_end = 2000


if __name__ == '__main__':
    out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else os.path.join(HERE, 'pirates.blend')
    setup_render()
    build_ground(); build_sea(); build_foam()
    build_vegetation(); scatter_beach()
    build_hut(); build_jetty(); build_sign(); build_pit_parts()
    build_ship(); build_far()
    bpy.context.scene['lanterns'] = _lanterns
    bpy.ops.wm.save_as_mainfile(filepath=out)
    print('SAVED', out, len(bpy.data.objects), 'objects')
