"""Flag-relay hook preview, built to the rick-style-short rules (Blender 5.3 Cycles; CPU here).
blender -b -P build.py -- [--still F] [--out DIR] [--spp N] [--pct P]
Rules followed: painted 2D cards always parallel to the camera (Copy Rotation from camera), shadow twin facing the sun,
ONE hard key sun (2.5 deg) + soft bounce 0.4x, puresky HDRI split camera/lighting (lighting clamped), AgX Medium High
Contrast, DOF f/2.8-4, flicker lock (seed 0, no adaptive sampling, OIDN), eased camera move-land-hold, ink #141018."""
import bpy, math, sys, json, os
from mathutils import Vector, Euler, Matrix

A = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(k, d):
    return type(d)(A[A.index(k) + 1]) if k in A else d
STILL = arg("--still", -1); OUT = arg("--out", "/tmp/claude-0/s/941003759712/scratchpad/prev/frames")
SPP = arg("--spp", 20); PCT = arg("--pct", 50)
HERE = "/tmp/claude-0/s/941003759712/scratchpad/prev"; AS = "/tmp/claude-0/s/941003759712/scratchpad/assets"
INK = (0.0075, 0.0052, 0.0092, 1)   # #141018 linear

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = 24; sc.frame_start = 1; sc.frame_end = 96

def hexc(h, a=1.0):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (a,)

def smoother(t):
    t = max(0.0, min(1.0, t)); return t * t * t * (t * (t * 6 - 15) + 10)

# ---------------------------------------------------------------- world: puresky HDRI, camera branch vs lighting branch
w = bpy.data.worlds.new("sky"); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value[2] = math.radians(95)
env = nt.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(AS + "/dl_hdri/kloofendal_48d_partly_cloudy_puresky_2k.hdr")
hsv = nt.nodes.new("ShaderNodeHueSaturation"); hsv.inputs["Saturation"].default_value = 1.3
warm = nt.nodes.new("ShaderNodeMix"); warm.data_type = "RGBA"; warm.blend_type = "MULTIPLY"; warm.inputs["Factor"].default_value = 0.55
warm.inputs[7].default_value = hexc("#ffc89a")
clamp = nt.nodes.new("ShaderNodeVectorMath"); clamp.operation = "MINIMUM"; clamp.inputs[1].default_value = (3, 3, 3)
lp = nt.nodes.new("ShaderNodeLightPath"); mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
bg = nt.nodes.new("ShaderNodeBackground"); bg.inputs["Strength"].default_value = 0.85; wo = nt.nodes.new("ShaderNodeOutputWorld")
L = nt.links.new
L(tc.outputs["Generated"], mp.inputs["Vector"]); L(mp.outputs[0], env.inputs[0]); L(env.outputs[0], hsv.inputs["Color"])
L(hsv.outputs[0], warm.inputs[6]); L(env.outputs[0], clamp.inputs[0])
L(lp.outputs["Is Camera Ray"], mix.inputs["Factor"]); L(clamp.outputs[0], mix.inputs[6]); L(warm.outputs[2], mix.inputs[7])
L(mix.outputs[2], bg.inputs[0]); L(bg.outputs[0], wo.inputs[0])

# ---------------------------------------------------------------- lights: ONE hard sun + soft bounce
SUN_AZ, SUN_EL = -42.0, 15.0          # low morning sun, front-right of camera, rakes across the summit
def sun(name, az, el, energy, col, angle):
    d = bpy.data.lights.new(name, "SUN"); d.energy = energy; d.color = hexc(col)[:3]; d.angle = math.radians(angle)
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o)
    v = Vector((math.cos(math.radians(el)) * math.cos(math.radians(az)), math.cos(math.radians(el)) * math.sin(math.radians(az)), math.sin(math.radians(el))))
    o.rotation_euler = v.to_track_quat("Z", "Y").to_euler(); return o, v
key, SUNDIR = sun("sun", SUN_AZ, SUN_EL, 8.5, "#ffc27a", 2.5)
sun("bounce_fill", SUN_AZ + 180, 22, 8.5 * 0.4, "#ffd8b0", 60)
keyE = bpy.data.objects.new("key_empty", None); keyE.location = SUNDIR * 60; sc.collection.objects.link(keyE)

# ---------------------------------------------------------------- terrain material: Poly Haven layers + aerial haze
def tex_layers_mat(name, layers, scale, haze=hexc("#f2c89c"), haze_d=(60.0, 1400.0), bump=0.35):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    out = t.nodes.new("ShaderNodeOutputMaterial"); bs = t.nodes.new("ShaderNodeBsdfPrincipled")
    bs.inputs["Roughness"].default_value = 0.9; bs.inputs["Specular IOR Level"].default_value = 0.15
    tco = t.nodes.new("ShaderNodeTexCoord"); mpn = t.nodes.new("ShaderNodeMapping"); mpn.inputs["Scale"].default_value = (scale, scale, scale)
    t.links.new(tco.outputs["Object"], mpn.inputs[0])
    cols = []; nors = []
    for lid in layers:
        it = t.nodes.new("ShaderNodeTexImage"); it.image = bpy.data.images.load(f"{AS}/{lid}/Diffuse.jpg"); it.projection = "BOX"; it.projection_blend = 0.3
        t.links.new(mpn.outputs[0], it.inputs[0]); cols.append(it)
        nn = t.nodes.new("ShaderNodeTexImage"); nn.image = bpy.data.images.load(f"{AS}/{lid}/nor_gl.jpg"); nn.image.colorspace_settings.name = "Non-Color"
        nn.projection = "BOX"; nn.projection_blend = 0.3; t.links.new(mpn.outputs[0], nn.inputs[0]); nors.append(nn)
    noise = t.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 0.35; noise.inputs["Detail"].default_value = 6
    t.links.new(tco.outputs["Object"], noise.inputs[0])
    mr = t.nodes.new("ShaderNodeMapRange"); mr.inputs[1].default_value = 0.45; mr.inputs[2].default_value = 0.58
    t.links.new(noise.outputs[0], mr.inputs[0])
    cm = t.nodes.new("ShaderNodeMix"); cm.data_type = "RGBA"; t.links.new(mr.outputs[0], cm.inputs[0])
    t.links.new(cols[0].outputs[0], cm.inputs[6]); t.links.new(cols[1].outputs[0], cm.inputs[7])
    nm_mix = t.nodes.new("ShaderNodeMix"); nm_mix.data_type = "RGBA"; t.links.new(mr.outputs[0], nm_mix.inputs[0])
    t.links.new(nors[0].outputs[0], nm_mix.inputs[6]); t.links.new(nors[1].outputs[0], nm_mix.inputs[7])
    nmap = t.nodes.new("ShaderNodeNormalMap"); nmap.inputs["Strength"].default_value = bump; t.links.new(nm_mix.outputs[2], nmap.inputs["Color"])
    t.links.new(nmap.outputs[0], bs.inputs["Normal"])
    # painterly lift: saturate a touch, warm
    hs = t.nodes.new("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value = 1.35; hs.inputs["Value"].default_value = 1.05; hs.inputs["Hue"].default_value = 0.52
    t.links.new(cm.outputs[2], hs.inputs["Color"])
    # aerial haze by camera distance (cheap stand-in for the skill's haze volume)
    cd = t.nodes.new("ShaderNodeCameraData"); hr = t.nodes.new("ShaderNodeMapRange"); hr.inputs[1].default_value = haze_d[0]; hr.inputs[2].default_value = haze_d[1]
    hr.inputs[4].default_value = 0.72; t.links.new(cd.outputs["View Distance"], hr.inputs[0])
    hm = t.nodes.new("ShaderNodeMix"); hm.data_type = "RGBA"; t.links.new(hr.outputs[0], hm.inputs[0]); t.links.new(hs.outputs[0], hm.inputs[6])
    hm.inputs[7].default_value = haze; t.links.new(hm.outputs[2], bs.inputs["Base Color"])
    em = t.nodes.new("ShaderNodeEmission"); em.inputs[0].default_value = haze; hm2 = t.nodes.new("ShaderNodeMath"); hm2.operation = "MULTIPLY"; hm2.inputs[1].default_value = 0.22; t.links.new(hr.outputs[0], hm2.inputs[0]); t.links.new(hm2.outputs[0], em.inputs["Strength"])
    ad = t.nodes.new("ShaderNodeAddShader"); t.links.new(bs.outputs[0], ad.inputs[0]); t.links.new(em.outputs[0], ad.inputs[1])
    t.links.new(ad.outputs[0], out.inputs[0])
    return m

def painted_mat(name, c1, c2, haze, haze_d, hmax=0.7):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    out = t.nodes.new("ShaderNodeOutputMaterial"); bs = t.nodes.new("ShaderNodeBsdfPrincipled")
    bs.inputs["Roughness"].default_value = 1.0; bs.inputs["Specular IOR Level"].default_value = 0.0
    tco = t.nodes.new("ShaderNodeTexCoord"); nz = t.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 0.04; nz.inputs["Detail"].default_value = 8
    t.links.new(tco.outputs["Object"], nz.inputs[0])
    cm = t.nodes.new("ShaderNodeMix"); cm.data_type = "RGBA"; t.links.new(nz.outputs[0], cm.inputs[0]); cm.inputs[6].default_value = hexc(c1); cm.inputs[7].default_value = hexc(c2)
    cd = t.nodes.new("ShaderNodeCameraData"); hr = t.nodes.new("ShaderNodeMapRange"); hr.inputs[1].default_value = haze_d[0]; hr.inputs[2].default_value = haze_d[1]; hr.inputs[4].default_value = hmax
    t.links.new(cd.outputs["View Distance"], hr.inputs[0])
    hm = t.nodes.new("ShaderNodeMix"); hm.data_type = "RGBA"; t.links.new(hr.outputs[0], hm.inputs[0]); t.links.new(cm.outputs[2], hm.inputs[6]); hm.inputs[7].default_value = hexc(haze)
    t.links.new(hm.outputs[2], bs.inputs["Base Color"]); t.links.new(bs.outputs[0], out.inputs[0]); return m
ground_mat = tex_layers_mat("summit", ["sparse_grass", "rocky_trail"], 0.5)
far_mat = painted_mat("ridges", "#3f6a3a", "#6a8a44", "#8ea4cc", (60.0, 900.0), 0.75)

def hill(name, cx, cy, r, h, res, mat, seed, rough=0.18, pw=1.6):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=res, y_subdivisions=res, size=2 * r, location=(cx, cy, 0))
    o = bpy.context.object; o.name = name
    import random; rnd = random.Random(seed)
    ph = [rnd.uniform(0, 6.28) for _ in range(6)]
    for v in o.data.vertices:
        x, y = v.co.x / r, v.co.y / r; d = math.sqrt(x * x + y * y)
        k = 4.8 * pw / 1.3
        base = max(0.0, (math.exp(-k * d * d) - math.exp(-k)) / (1 - math.exp(-k)))
        n = (math.sin(x * 5.1 + ph[0]) * math.cos(y * 4.3 + ph[1]) * 0.5 + math.sin(x * 11.7 + ph[2] + y * 3) * 0.25
             + math.cos(y * 13.1 + ph[3] - x * 2) * 0.18 + math.sin((x + y) * 23 + ph[4]) * 0.07)
        ridge = 1 - abs(math.sin(x * 3.3 + ph[5] + math.sin(y * 2.1) * 1.5))
        v.co.z = h * base * (1 + rough * n + rough * 0.8 * (ridge - 0.5))
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(mat); return o

# summit the man stands on (his feet at z ~ 0 at origin); its top is flattened a little
summit = hill("summit", 0, 2, 40, 24, 160, ground_mat, 1, rough=0.02, pw=1.0)
_v = min(summit.data.vertices, key=lambda v: (v.co.x) ** 2 + (v.co.y + 2) ** 2); summit.location.z = -_v.co.z
# far relay peak (where the next flag man stands), and ranges behind
PEAK = Vector((25.0, 95.0, 0.0))
peak_mat = painted_mat("peak", "#5a7a34", "#8a9a4a", "#a0b0d0", (40.0, 600.0), 0.45)
peak = hill("far_peak", PEAK.x, PEAK.y, 55, 30, 110, peak_mat, 2, rough=0.06, pw=1.6)
peak.location.z = -14.0
for i, (x, y, r, h, s) in enumerate([(60, 210, 120, 70, 3), (-140, 260, 150, 85, 4), (20, 520, 260, 150, 5), (-320, 700, 300, 190, 6), (330, 640, 280, 160, 7), (-60, -10, 60, 6, 8)]):
    o = hill(f"range{i}", x, y, r, h, 90, far_mat, s, rough=0.18, pw=1.1); o.location.z = -26
# sea of morning cloud in the valleys
cl = bpy.data.materials.new("valley_mist"); cl.use_nodes = True; t = cl.node_tree; t.nodes.clear()
o_ = t.nodes.new("ShaderNodeOutputMaterial"); vs = t.nodes.new("ShaderNodeVolumePrincipled"); vs.inputs["Density"].default_value = 0.0
em_ = t.nodes.new("ShaderNodeBsdfPrincipled"); em_.inputs["Base Color"].default_value = hexc("#ffe6c8"); em_.inputs["Roughness"].default_value = 1
tr = t.nodes.new("ShaderNodeBsdfTransparent"); nz = t.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 0.025; nz.inputs["Detail"].default_value = 4
tco = t.nodes.new("ShaderNodeTexCoord"); t.links.new(tco.outputs["Object"], nz.inputs[0])
mr = t.nodes.new("ShaderNodeMapRange"); mr.inputs[1].default_value = 0.42; mr.inputs[2].default_value = 0.62; t.links.new(nz.outputs[0], mr.inputs[0])
ms = t.nodes.new("ShaderNodeMixShader"); t.links.new(mr.outputs[0], ms.inputs[0]); t.links.new(tr.outputs[0], ms.inputs[1]); t.links.new(em_.outputs[0], ms.inputs[2])
t.links.new(ms.outputs[0], o_.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=2400, location=(0, 600, -17)); bpy.context.object.data.materials.append(cl); bpy.context.object.name = "cloud_sea"

# rocks on the summit (code-built, ink hull per world rules)
ink = bpy.data.materials.new("ink_hull"); ink.use_nodes = True; t = ink.node_tree; t.nodes.clear()
g = t.nodes.new("ShaderNodeNewGeometry"); trn = t.nodes.new("ShaderNodeBsdfTransparent"); e = t.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = INK
mx = t.nodes.new("ShaderNodeMixShader"); oo = t.nodes.new("ShaderNodeOutputMaterial")
t.links.new(g.outputs["Backfacing"], mx.inputs[0]); t.links.new(trn.outputs[0], mx.inputs[1]); t.links.new(e.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], oo.inputs[0])
rock_mat = tex_layers_mat("rock", ["rocky_trail", "rocky_trail"], 1.2, bump=0.6)
import random; rr = random.Random(9)
for i, (x, y, s) in enumerate([(1.6, 1.2, 0.55), (-1.9, 0.6, 0.35), (2.4, 3.5, 0.8), (-1.2, 3.0, 0.45), (0.9, -1.2, 0.25), (-2.8, -0.6, 0.3)]):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=s, location=(x, y, -0.05 - 0.002 * (x * x + y * y) + s * 0.25))
    o = bpy.context.object; o.name = f"rock{i}"; o.scale = (1.0, rr.uniform(0.7, 1.2), rr.uniform(0.5, 0.75))
    for v in o.data.vertices: v.co *= 1 + rr.uniform(-0.12, 0.12)
    o.data.materials.append(rock_mat)
    sol = o.modifiers.new("ink", "SOLIDIFY"); sol.thickness = 0.03; sol.offset = 1; sol.material_offset = 1
    o.data.materials.append(ink)

# ---------------------------------------------------------------- camera: wide over his shoulder -> push in, land, hold
cam_d = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam_d.sensor_fit = "VERTICAL"; cam_d.sensor_height = 24 * 16 / 9 * 0.5625 * 1.0
cam_d.dof.use_dof = True; cam_d.dof.aperture_fstop = 3.2; cam_d.clip_end = 5000
KEYS = [  # (frame, loc, look_at, lens)  - EaseCam style
    (1,  (3.4, -10.5, 1.15), (1.17, 29.4, 3.95), 18.0),
    (62, (0.6, -6.4, 1.5), (3.39, 33.5, -0.6), 22.0),
]
HOLD_DRIFT = Vector((-0.012, 0.03, 0.004))   # moving hold: ~0.03 frame widths/s
def cam_at(f):
    f0, l0, a0, z0 = KEYS[0]; f1, l1, a1, z1 = KEYS[1]
    if f <= f1:
        s = smoother((f - f0) / (f1 - f0))
        loc = Vector(l0).lerp(Vector(l1), s); at = Vector(a0).lerp(Vector(a1), s); lens = z0 + (z1 - z0) * s
    else:
        k = (f - f1) / 24.0; loc = Vector(l1) + HOLD_DRIFT * k; at = Vector(a1) + HOLD_DRIFT * k * 0.6; lens = z1
    return loc, at, lens
for f in range(1, 97):
    loc, at, lens = cam_at(f)
    cam.location = loc; cam.rotation_euler = (at - loc).to_track_quat("-Z", "Y").to_euler(); cam_d.lens = lens
    cam_d.dof.focus_distance = (loc - Vector((0, 0, 1.2))).length
    cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f)
    cam_d.keyframe_insert("lens", frame=f); cam_d.keyframe_insert("dof.focus_distance", frame=f)

# ---------------------------------------------------------------- painted card material (flatshade-style, simplified)
def card_mat(name, png, nrm, emit=0.55):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    it = t.nodes.new("ShaderNodeTexImage"); it.image = bpy.data.images.load(png); it.interpolation = "Cubic"; it.extension = "CLIP"
    hs = t.nodes.new("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value = 1.3; hs.inputs["Value"].default_value = 1.04
    t.links.new(it.outputs[0], hs.inputs["Color"])
    bs = t.nodes.new("ShaderNodeBsdfPrincipled"); bs.inputs["Roughness"].default_value = 0.7; bs.inputs["Specular IOR Level"].default_value = 0.1
    t.links.new(hs.outputs[0], bs.inputs["Base Color"])
    if nrm:
        nt_ = t.nodes.new("ShaderNodeTexImage"); nt_.image = bpy.data.images.load(nrm); nt_.image.colorspace_settings.name = "Non-Color"; nt_.extension = "CLIP"
        nm = t.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 0.8; t.links.new(nt_.outputs[0], nm.inputs["Color"]); t.links.new(nm.outputs[0], bs.inputs["Normal"])
    em = t.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = emit; t.links.new(hs.outputs[0], em.inputs[0])
    ad = t.nodes.new("ShaderNodeAddShader"); t.links.new(bs.outputs[0], ad.inputs[0]); t.links.new(em.outputs[0], ad.inputs[1])
    am = t.nodes.new("ShaderNodeMapRange"); am.inputs[1].default_value = 0.35; am.inputs[2].default_value = 0.65; t.links.new(it.outputs["Alpha"], am.inputs[0])
    tr = t.nodes.new("ShaderNodeBsdfTransparent"); ms = t.nodes.new("ShaderNodeMixShader")
    t.links.new(am.outputs[0], ms.inputs[0]); t.links.new(tr.outputs[0], ms.inputs[1]); t.links.new(ad.outputs[0], ms.inputs[2])
    out = t.nodes.new("ShaderNodeOutputMaterial"); t.links.new(ms.outputs[0], out.inputs[0]); return m

def quad(name, w_m, h_m, ox, oy, mat):
    """card plane in local XZ? no: local XY with +Z = card normal (camera-facing); origin at pixel (ox, oy) of the art"""
    me = bpy.data.meshes.new(name)
    x0, x1 = -ox, w_m - ox; y1, y0 = oy, oy - h_m
    me.from_pydata([(x0, y0, 0), (x1, y0, 0), (x1, y1, 0), (x0, y1, 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new();
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[i].uv = c
    me.materials.append(mat); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o

def person(tag, feet_world, height, emit=0.55, swing_keys=None, flag_scale=1.0):
    meta = json.load(open(f"{HERE}/cards/{tag}.json"))
    mpp = (height / 6.02) / meta["R"]
    W, H = meta["w"] * mpp, meta["h"] * mpp
    ox, oy = meta["cx"] * mpp, meta["feet"] * mpp            # feet pixel -> origin
    mat = card_mat(tag, f"{HERE}/cards/{tag}.png", f"{HERE}/cards/{tag}_n.png", emit)
    root = bpy.data.objects.new(tag + "_root", None); root.location = feet_world; sc.collection.objects.link(root)
    c = root.constraints.new("COPY_ROTATION"); c.target = cam                       # face-camera rule
    body = bpy.data.objects.new(tag + "_life", None); body.parent = root; sc.collection.objects.link(body)
    card = quad(tag, W, H, ox, oy, mat); card.parent = body
    card.visible_shadow = False
    # pixel -> local (x right, y up), origin at feet
    def P(px, py): return Vector((px * mpp - ox, (meta["feet"] - py) * mpp, 0))
    lo, hi = P(*meta["hand_lo"]), P(*meta["hand_hi"])
    piv = bpy.data.objects.new(tag + "_swing", None); piv.parent = body; piv.location = lo + Vector((0, 0, 0.02)); sc.collection.objects.link(piv)
    axis = (hi - lo).normalized()
    # pole: dark wood cylinder along the hand line, extended up
    plen = 3.1 * flag_scale
    bpy.ops.mesh.primitive_cylinder_add(radius=0.022 * flag_scale ** 0.5, depth=plen, vertices=10)
    pole = bpy.context.object; pole.name = tag + "_pole"
    pm = bpy.data.materials.new("pole"); pm.use_nodes = True; pb = pm.node_tree.nodes["Principled BSDF"]; pb.inputs["Base Color"].default_value = hexc("#5a3a22"); pb.inputs["Roughness"].default_value = 0.6
    pole.data.materials.append(pm); pole.data.materials.append(ink)
    sol = pole.modifiers.new("ink", "SOLIDIFY"); sol.thickness = 0.012; sol.offset = 1; sol.material_offset = 1
    pole.parent = piv; ang = math.atan2(axis.y, axis.x)
    pole.rotation_euler = (0, 0, ang - math.pi / 2); pole.location = axis * (plen / 2 - 0.35)
    pole.rotation_mode = "XYZ"
    pole.matrix_parent_inverse.identity()
    pole.rotation_euler = Euler((0, 0, ang - math.pi / 2));
    # cylinder is along local Z: rotate so its Z lies along the hand axis in the card plane
    pole.rotation_euler = (Vector((0, 0, 1)).rotation_difference(axis.to_3d())).to_euler()
    # flag cloth at the top, waving (wave modifier), on the right of the pole
    fw, fh = 1.15 * flag_scale, 0.8 * flag_scale
    top = axis * (plen - 0.4)
    fm = card_mat(tag + "_flagm", f"{HERE}/cards/flag.png", None, emit * 0.9)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=24, y_subdivisions=10, size=1)
    fl = bpy.context.object; fl.name = tag + "_flag"; fl.data.materials.append(fm); fl.parent = piv
    rot = Matrix.Rotation(ang - math.pi / 2, 3, "Z")
    fl.scale = (fw, fh, 1); fl.location = top + rot @ Vector((fw / 2 + 0.02, -fh / 2, 0.01))
    fl.rotation_euler = (0, 0, ang - math.pi / 2)
    wv = fl.modifiers.new("flutter", "WAVE"); wv.use_x = True; wv.use_y = False; wv.height = 0.06 * flag_scale; wv.width = 0.38 * flag_scale
    wv.narrowness = 1.2; wv.speed = 0.045; wv.start_position_x = -0.6; wv.falloff_radius = 0
    # shadow twins: full silhouette upright, yawed to face the sun (cast from the feet)
    tw = quad(tag + "_shadow", W, H, ox, oy, mat); tw.location = feet_world
    tw.visible_camera = False; tw.visible_diffuse = False; tw.visible_glossy = False; tw.visible_transmission = False; tw.visible_volume_scatter = False
    yaw = math.atan2(SUNDIR.y, SUNDIR.x)
    tw.rotation_euler = (math.radians(90), 0, yaw - math.pi / 2)
    # automatic life: breathing squash + slow sway; swing of the flag on keys
    for f in range(1, 97):
        br = 1 + 0.014 * math.sin(f / 46 * 2 * math.pi)
        body.scale = (1 / math.sqrt(br), br, 1)
        body.rotation_euler = (0, 0, math.radians(1.1 * math.sin(f / 71 * 6.283) + 0.5 * math.sin(f / 23 * 6.283 + 1)))
        body.keyframe_insert("scale", frame=f); body.keyframe_insert("rotation_euler", frame=f)
    for f, deg in (swing_keys or []):
        piv.rotation_euler = (0, 0, math.radians(deg)); piv.keyframe_insert("rotation_euler", frame=f)
    return root

def ground_z(x, y):
    dg = bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update()
    hit, loc, *_ = sc.ray_cast(dg, Vector((x, y, 600)), Vector((0, 0, -1)))
    return loc.z if hit else 0.0
# the signalman on our summit; the next relay man far away on the other peak (answers his signal)
person("signal", Vector((0, 0, 0)), 1.9, swing_keys=[(1, 4), (14, 4), (22, -16), (27, -13), (34, 10), (40, 7), (50, 7), (58, -16), (63, -13), (70, 10), (76, 7), (96, 5)])
for o in [o for o in sc.objects if o.name.startswith("rock")]: o.hide_viewport = True
_pv = max(peak.data.vertices, key=lambda v: v.co.z); _px, _py = PEAK.x + _pv.co.x, PEAK.y + _pv.co.y
pk_top = Vector((_px, _py, ground_z(_px, _py) - 0.1))
for o in [o for o in sc.objects if o.name.startswith("rock")]: o.hide_viewport = False
print("PEAK TOP", pk_top, "ORIGIN Z", ground_z(0, 0))
person("far", pk_top, 1.9 * 2.6, emit=0.5, flag_scale=1.8,
       swing_keys=[(1, -6), (38, -6), (46, 14), (52, 11), (60, -12), (66, -9), (80, 12), (86, 9), (96, 9)])

# ---------------------------------------------------------------- render settings (render_settings rules; CPU preview)
sc.render.engine = "CYCLES"; cy = sc.cycles; cy.device = "CPU"
cy.samples = SPP; cy.use_adaptive_sampling = False; cy.seed = 0; cy.use_animated_seed = False
cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"
cy.max_bounces = 6; cy.diffuse_bounces = 3; cy.glossy_bounces = 2; cy.transparent_max_bounces = 16; cy.transmission_bounces = 2
cy.volume_bounces = 0; cy.caustics_reflective = False; cy.caustics_refractive = False
sc.render.use_motion_blur = False
sc.render.resolution_x = 1080; sc.render.resolution_y = 1920; sc.render.resolution_percentage = PCT
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = 0.3
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_depth = "8"
sc.render.use_persistent_data = True
os.makedirs(OUT, exist_ok=True)
if STILL > 0:
    sc.frame_set(STILL); sc.render.filepath = f"{OUT}/still_{STILL:03d}.png"; bpy.ops.render.render(write_still=True)
else:
    sc.render.filepath = OUT + "/f_"; bpy.ops.render.render(animation=True)
