"""Lighting / grade presets and helpers that run inside Blender."""
import bpy, math
from mathutils import Vector


def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)


LOOKS = {
    # sun azimuth = compass direction TO the sun (deg, 0 = +x, 90 = +y), elevation deg
    'day': dict(az=228, el=34, sun='#fff1da', sun_e=4.2, sky=[(0.0, '#9cc9e6'), (0.5, '#c9e6f4'), (0.56, '#8cc2ec'), (1.0, '#3b7fd0')],
                amb=0.75, lantern=0.0, window=0.0, sun_disc=False, moon=False, stars=0.0, cloud_em='#a9bce8', cloud_es=0.45,
                exposure=0.0, fog=None),
    'golden': dict(az=205, el=17, sun='#ffd9a0', sun_e=4.6, sky=[(0.0, '#d9b48a'), (0.5, '#f4cfa0'), (0.56, '#e9c7a6'), (0.75, '#8fb0d8'), (1.0, '#4d74c0')],
                   amb=0.6, lantern=0.0, window=0.0, sun_disc=False, moon=False, stars=0.0, cloud_em='#f0c8a8', cloud_es=0.35, exposure=0.0),
    'golden_low': dict(az=200, el=11, sun='#ffc888', sun_e=4.8, sky=[(0.0, '#d9a07a'), (0.5, '#f8c090'), (0.55, '#f0b890'), (0.7, '#b8a0c0'), (1.0, '#5a64b0')],
                       amb=0.55, lantern=0.0, window=2.0, sun_disc=False, moon=False, stars=0.0, cloud_em='#f0b098', cloud_es=0.4, exposure=0.0),
    'sunset_hi': dict(az=185, el=8, sun='#ffa050', sun_e=5.2, sky=[(0.0, '#7a4a5a'), (0.5, '#ff9a48'), (0.53, '#f6a050'), (0.62, '#d8705a'),
                                                                   (0.75, '#8a4f86'), (1.0, '#3a2d6a')],
                      amb=0.6, lantern=0.0, window=6.0, sun_disc=True, moon=False, stars=0.0, cloud_em='#c86a7a', cloud_es=0.45, exposure=0.05),
    'sunset': dict(az=182, el=6.5, sun='#ff9a4a', sun_e=5.5, sky=[(0.0, '#7a4a5a'), (0.5, '#ff9a48'), (0.53, '#f6a050'), (0.6, '#d8705a'),
                                                                   (0.72, '#8a4f86'), (1.0, '#3a2d6a')],
                   amb=0.55, lantern=0.0, window=6.0, sun_disc=True, moon=False, stars=0.0, cloud_em='#c86a7a', cloud_es=0.45, exposure=0.05),
    'night': dict(az=118, el=21, sun='#b8c4f0', sun_e=0.75, sky=[(0.0, '#0e1230'), (0.5, '#1d2560'), (0.53, '#202a66'), (0.7, '#151c4a'), (1.0, '#080b24')],
                  amb=0.5, lantern=60.0, window=10.0, sun_disc=False, moon=True, stars=1.0, cloud_em='#3a4590', cloud_es=0.35, exposure=0.15),
}


def apply_look(name, sun_override=None):
    L = dict(LOOKS[name])
    if sun_override:
        L.update(sun_override)
    sc = bpy.context.scene
    sun = bpy.data.objects['sun']
    az, el = math.radians(L['az']), math.radians(L['el'])
    to_sun = Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el)))
    sun.rotation_euler = (-to_sun).to_track_quat('-Z', 'Y').to_euler()
    sun.data.color = srgb(L['sun'])[:3]; sun.data.energy = L['sun_e']
    w = sc.world; ramp = w.node_tree.nodes['skyramp'].color_ramp
    while len(ramp.elements) > 2:
        ramp.elements.remove(ramp.elements[-1])
    stops = L['sky']
    ramp.elements[0].position, ramp.elements[0].color = stops[0][0], srgb(stops[0][1])
    ramp.elements[1].position, ramp.elements[1].color = stops[-1][0], srgb(stops[-1][1])
    for p, c in stops[1:-1]:
        e = ramp.elements.new(p); e.color = srgb(c)
    w.node_tree.nodes['Background'].inputs[1].default_value = L['amb']
    for nm in sc.get('lanterns', []):
        o = bpy.data.objects.get(nm)
        if o:
            o.data.energy = L['lantern'] * (2.2 if 'cabin' in nm else 1.0)
    for mn, k in (('lantern_glass', L['lantern'] / 6), ('window_glow', L['window']), ('cabin_glow', L['window'])):
        m = bpy.data.materials.get(mn)
        if m:
            m.node_tree.nodes['Emission'].inputs[1].default_value = k
    # the sun disc sits along the sun direction, far away (only visible when the camera looks at it)
    sd = bpy.data.objects['sun_disc']
    sd.hide_render = not L['sun_disc']
    sd.location = to_sun * 900 + Vector((0, 0, -20))
    sd.scale = (2.6, 2.6, 2.6)
    md = bpy.data.objects['moon_disc']; md.hide_render = not L['moon']
    md.location = to_sun * 700
    st = bpy.data.objects['stars']; st.hide_render = L['stars'] <= 0
    cm = bpy.data.materials['cloud'].node_tree.nodes['Principled BSDF']
    cm.inputs['Emission Color'].default_value = srgb(L['cloud_em']); cm.inputs['Emission Strength'].default_value = L['cloud_es']
    sc.view_settings.exposure = L['exposure']
    return to_sun


def place_camera(pos, target, lens=26, roll=0.0):
    cam = bpy.data.objects['cam']
    cam.location = pos
    d = Vector(target) - Vector(pos)
    q = d.to_track_quat('-Z', 'Y')
    if roll:
        from mathutils import Quaternion
        q = q @ Quaternion((0, 0, 1), math.radians(roll))
    cam.rotation_euler = q.to_euler()
    cam.data.lens = lens
