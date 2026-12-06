"""레비아탄 007 계승 컷신 — 침몰 방파제에서 「승낙한다」를 누른 뒤.
   잠잠해진 밤바다 → 물 아래 푸른 빛 → 해룡이 솟아오름 → 눈의 빛 → 계약의 빛이 캐릭터에게 닿는다(약 20초).
   해룡은 방파제 NPC · 스킬 그림을 따른다 — 짙은 남색 비늘 · 파란 가시 볏 · 청록 눈.
   블렌더(bpy) 로 장면을 만들고 Cycles 로 프레임을 뽑는다. 사용:
     python3 design/cutscene/lv-contract/sea.py <출력 폴더> [가로] [샘플] [첫 프레임] [끝 프레임]
     python3 design/cutscene/lv-contract/sea.py <이름>.blend   — 렌더 없이 블렌더 원본 파일만 저장
   뒤이어 make.sh 가 빛 번짐 · 어둠 들고 나기를 얹고 mp4 로 묶는다. 타임라인(24fps)은 아래 T 한 곳."""
import math, sys, random
import bpy
from mathutils import Vector, Matrix

OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/lvc'
W = int(sys.argv[2]) if len(sys.argv) > 2 else 960
SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 16
F0 = int(sys.argv[4]) if len(sys.argv) > 4 else 1
F1 = int(sys.argv[5]) if len(sys.argv) > 5 else 0
FPS = 24
# 장면(초) — 잠잠한 바다 · 물 아래 빛 · 솟아오름 · 눈 · 계약의 빛 · 빛이 닿음 · 끝
T = dict(calm=0.0, glow=4.2, rise=7.0, eye=11.4, bond=14.4, touch=16.6, fin=20.5)
f = lambda s: 1 + round(s * FPS)
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = SPP
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 4
sc.render.resolution_x = W
sc.render.resolution_y = W * 9 // 16
sc.render.fps = FPS
sc.frame_start = F0
sc.frame_end = F1 or f(T['fin'])
sc.render.image_settings.file_format = 'PNG'
sc.render.filepath = OUT + '/f_'
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Punchy'

# ── 하늘: 수평선 쪽 남색 → 위로 짙은 밤, 작은 별 ──
world = bpy.data.worlds.new('W'); sc.world = world; world.use_nodes = True
wn, wl = world.node_tree.nodes, world.node_tree.links
bg = wn['Background']
tc = wn.new('ShaderNodeTexCoord'); sep = wn.new('ShaderNodeSeparateXYZ'); wl.new(tc.outputs['Generated'], sep.inputs[0])
ramp = wn.new('ShaderNodeValToRGB'); wl.new(sep.outputs['Z'], ramp.inputs[0])
ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = (0.012, 0.03, 0.07, 1)
ramp.color_ramp.elements[1].position = 0.45; ramp.color_ramp.elements[1].color = (0.002, 0.005, 0.016, 1)
vor = wn.new('ShaderNodeTexVoronoi'); vor.inputs['Scale'].default_value = 420
wl.new(tc.outputs['Generated'], vor.inputs['Vector'])
st = wn.new('ShaderNodeMapRange'); st.inputs['From Min'].default_value = 0.06; st.inputs['From Max'].default_value = 0.0
st.inputs['To Min'].default_value = 0; st.inputs['To Max'].default_value = 0.9
wl.new(vor.outputs['Distance'], st.inputs['Value'])
add = wn.new('ShaderNodeMix'); add.data_type = 'RGBA'; add.blend_type = 'ADD'; add.inputs['Factor'].default_value = 1
wl.new(ramp.outputs['Color'], add.inputs[6]); wl.new(st.outputs['Result'], add.inputs[7])
wl.new(add.outputs[2], bg.inputs['Color']); bg.inputs['Strength'].default_value = 1.0

def mat(name, col, metal=0.0, rough=0.5, emit=None, strength=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = strength
    return m

def setmat(o, m):
    o.data.materials.clear(); o.data.materials.append(m); return o

def key(o, fr, **kw):
    for k, v in kw.items():
        setattr(o, k, v); o.keyframe_insert(data_path=k, frame=fr)

def emit(m, fr, v):
    s = m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; s.default_value = v; s.keyframe_insert('default_value', frame=fr)

def energy(L, fr, v): L.data.energy = v; L.data.keyframe_insert('energy', frame=fr)

def ease_all():
    for ad in [o.animation_data for o in bpy.data.objects] + [m.node_tree.animation_data for m in bpy.data.materials if m.node_tree] + \
              [l.animation_data for l in bpy.data.lights] + [c.animation_data for c in bpy.data.cameras] + [c.animation_data for c in bpy.data.curves]:
        if not ad or not ad.action: continue
        for layer in getattr(ad.action, 'layers', []):
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for fc in bag.fcurves:
                        for k in fc.keyframe_points: k.interpolation = 'BEZIER'; k.easing = 'AUTO'

# ── 재질 ──
TEAL = (0.2, 0.95, 0.9)
def scale_mat():
    """짙은 남색 비늘 — 보로노이 비늘 무늬 · 가장자리 밝은 파랑 · 비늘 결 돋음"""
    m = bpy.data.materials.new('scale'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord')
    v = n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 7; v.feature = 'F1'
    l.new(tc.outputs['Object'], v.inputs['Vector'])
    r = n.new('ShaderNodeValToRGB'); l.new(v.outputs['Distance'], r.inputs[0])
    r.color_ramp.elements[0].color = (0.01, 0.04, 0.15, 1); r.color_ramp.elements[0].position = 0.15
    r.color_ramp.elements[1].color = (0.06, 0.28, 0.82, 1); r.color_ramp.elements[1].position = 0.75
    lw = n.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.35
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'SCREEN'
    l.new(lw.outputs['Facing'], mx.inputs['Factor']); l.new(r.outputs['Color'], mx.inputs[6]); mx.inputs[7].default_value = (0.1, 0.45, 0.95, 1)
    l.new(mx.outputs[2], b.inputs['Base Color'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.55; l.new(v.outputs['Distance'], bp.inputs['Height'])
    l.new(bp.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Metallic'].default_value = 0.35; b.inputs['Roughness'].default_value = 0.3
    b.inputs['Coat Weight'].default_value = 0.6
    return m
SCALE = scale_mat()
SPIKE = mat('spike', (0.04, 0.32, 0.85), 0.2, 0.25, (0.1, 0.5, 1.0), 0.0)
EYE = mat('eye', (0, 0, 0), 0, 0.5, TEAL, 6.0)
FOAM = mat('foam', (0.85, 0.92, 0.95), 0, 0.4, (0.6, 0.9, 1.0), 0.25)
MIST = mat('mist', (0.8, 0.9, 0.95), 0, 0.5, (0.5, 0.85, 1.0), 0.3); MIST.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = 0.45   # 물막 — 반투명
STONE = mat('stone', (0.05, 0.055, 0.06), 0, 0.85)
CLOAK = mat('cloak', (0.02, 0.025, 0.04), 0, 0.7, TEAL, 0.0)
SKIN = mat('skin', (0.08, 0.08, 0.1), 0, 0.6)
BEAM = mat('beam', (0, 0, 0), 0, 0.5, (0.55, 1.0, 0.95), 0.0)
RING = mat('ring', (0, 0, 0), 0, 0.5, TEAL, 0.0)
MOON = mat('moon', (0, 0, 0), 0, 0.5, (0.75, 0.85, 1.0), 3.0)

def water_mat():
    """짙은 밤바다 — 거울에 가까운 반사, 해룡 아래에서 푸른 빛이 번진다(glowC 둘레, 세기는 GLOWV 값)"""
    m = bpy.data.materials.new('water'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (0.004, 0.014, 0.03, 1)
    b.inputs['Roughness'].default_value = 0.06; b.inputs['Specular IOR Level'].default_value = 0.6
    tc = n.new('ShaderNodeTexCoord'); tc.object = glowC   # glowC 는 해룡 뿌리 자리
    ln = n.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; l.new(tc.outputs['Object'], ln.inputs[0])
    mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0; mr.inputs['From Max'].default_value = 16
    mr.inputs['To Min'].default_value = 1; mr.inputs['To Max'].default_value = 0; mr.interpolation_type = 'SMOOTHSTEP'
    l.new(ln.outputs['Value'], mr.inputs['Value'])
    gv = n.new('ShaderNodeValue'); gv.name = 'GLOWV'; gv.outputs[0].default_value = 0
    mul = n.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; l.new(mr.outputs['Result'], mul.inputs[0]); l.new(gv.outputs[0], mul.inputs[1])
    b.inputs['Emission Color'].default_value = (0.05, 0.55, 0.75, 1)
    l.new(mul.outputs[0], b.inputs['Emission Strength'])
    return m, gv

# ── 바다 ──
bpy.ops.object.empty_add(location=(0, 27, 0)); glowC = bpy.context.object; glowC.name = 'glowC'
WATER, GLOWV = water_mat()
bpy.ops.mesh.primitive_plane_add(size=2, location=(0, 0, 0)); sea = bpy.context.object; sea.name = 'sea'
oc = sea.modifiers.new('ocean', 'OCEAN')
oc.geometry_mode = 'GENERATE'; oc.spatial_size = 60; oc.resolution = 14; oc.repeat_x = 5; oc.repeat_y = 5
oc.wave_scale = 0.55; oc.choppiness = 0.9; oc.wind_velocity = 9; oc.random_seed = 3; oc.wave_alignment = 0.3
sea.location = (0, 40, 0)
bpy.ops.object.shade_smooth(); setmat(sea, WATER)
# 먼 바다 — 수평선까지 잇는 잔잔한 판
bpy.ops.mesh.primitive_plane_add(size=1200, location=(0, 300, -0.05)); far = setmat(bpy.context.object, WATER)

# ── 달 · 빛 ──
bpy.ops.mesh.primitive_uv_sphere_add(radius=9, location=(-55, 260, 48)); setmat(bpy.context.object, MOON)
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(76), 0, math.radians(192))); sun = bpy.context.object
sun.data.energy = 0.55; sun.data.color = (0.6, 0.72, 1.0); sun.data.angle = math.radians(1.5)
# 앞빛 — 캐릭터 쪽 하늘에서 해룡 비늘을 비추는 차가운 달빛, 뒤빛 — 윤곽을 따는 청록
for d, e, col in (((0.35, 1, -0.45), 1.6, (0.55, 0.7, 1.0)), ((0.1, -1, -0.25), 2.2, (0.3, 0.85, 1.0))):
    bpy.ops.object.light_add(type='SUN'); Ls = bpy.context.object; Ls.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler()
    Ls.data.energy = e; Ls.data.color = col; Ls.data.angle = math.radians(8)
    Ls.visible_glossy = False                                 # 물에 해 모양 반사가 생기지 않게(비늘만 비춘다)
bpy.ops.object.light_add(type='POINT', location=(0, 27, -2.5)); deepL = bpy.context.object
deepL.data.color = TEAL; deepL.data.shadow_soft_size = 3

# ── 방파제 · 캐릭터(뒷모습 실루엣) ──
def box(s, loc, rot=(0, 0, 0), m=STONE):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = s; return setmat(o, m)
box((4.2, 34, 2.4), (0, -24, -0.3))
for i in range(22):   # 무너진 돌 — 가장자리 들쭉날쭉
    y = -40 + i * 1.6; s = random.choice((-1, 1))
    box((random.uniform(0.6, 1.4), random.uniform(0.7, 1.5), random.uniform(0.4, 0.9)),
        (s * random.uniform(1.8, 2.4), y, random.uniform(0.7, 1.0)), (random.uniform(-.2, .2), random.uniform(-.2, .2), random.uniform(0, 1)))
box((1.6, 1.2, 0.8), (0.4, -6.5, 0.2), (0.2, 0.1, 0.3)); box((1.2, 1.0, 0.6), (-1.1, -6.0, 0.1), (-0.15, 0.2, 0.8))
HX, HY, HZ = 0.0, -7.2, 0.9          # 캐릭터 발밑(방파제 끝)
bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.42, radius2=0.16, depth=1.25, location=(HX, HY, HZ + 0.62)); setmat(bpy.context.object, CLOAK)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.15, location=(HX, HY, HZ + 1.42)); setmat(bpy.context.object, SKIN)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.22, location=(HX, HY + 0.02, HZ + 1.22)); o = bpy.context.object; o.scale = (1.1, 0.7, 0.55); setmat(o, CLOAK)
heroC = Vector((HX, HY, HZ + 1.15))   # 가슴 — 계약의 빛이 닿는 곳

# ── 해룡 ──
DS = 2.1                              # 해룡 크기(뿌리 배율) — 머리 높이 약 35m, 방파제의 캐릭터가 올려다본다
DY = 27.0                             # 해룡 뿌리 자리(y)
bpy.ops.object.empty_add(location=(0, DY, 0)); root = bpy.context.object; root.name = 'drake'; root.scale = (DS, DS, DS)
# 등뼈(뿌리 기준, YZ 판 위 S 자 — NPC 그림처럼 물에서 솟아 목이 꺾이고 머리가 캐릭터 쪽(−Y)을 내려다본다). 끝 다섯 점이 머리
CP = [(0.0, 1.0, -8), (0.2, 3.4, -2), (-0.3, -0.4, 3.5), (0.2, 4.0, 8.5), (0.0, 3.6, 12.4), (-0.05, 1.2, 15.2),
      (0.0, -0.4, 15.4), (0.0, -1.8, 15.0), (0.0, -3.1, 14.4), (0.0, -4.1, 13.9)]
RAD = [2.0, 1.9, 1.7, 1.45, 1.15, 0.95, 1.2, 1.0, 0.62, 0.2]     # 점마다 굵기 — 목 0.86 → 뒤통수 0.95 → 주둥이 끝 0.16
FLAT = [1.0, 1.0, 1.0, 1.0, 0.95, 0.9, 0.78, 0.66, 0.55, 0.5]     # 위아래 눌림(머리는 납작하게)
SEG = 20
def catmull(P, n):
    P = [Vector(p) for p in P]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-2]); return out
lerpL = lambda A, i: A[min(len(A) - 1, int(i / SEG))] * (1 - (i / SEG) % 1) + A[min(len(A) - 1, int(i / SEG) + 1)] * ((i / SEG) % 1)
pts = catmull(CP, SEG); N = len(pts)
rads = [lerpL(RAD, i) for i in range(N)]; flats = [lerpL(FLAT, i) for i in range(N)]
frames = []
for i in range(N):
    t = (pts[min(N - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
    side = (Vector((1, 0, 0)) - t * t.x).normalized()
    frames.append((t, side, t.cross(side).normalized()))      # 앞 · 옆 · 등(바깥 · 머리에선 위)
HEAD0 = SEG * 5                                               # 머리가 시작하는 등뼈 칸
RING_N = 32
verts, faces = [], []
for i, (p, r, fl, (t, s, nv)) in enumerate(zip(pts, rads, flats, frames)):
    for j in range(RING_N):
        a = 2 * math.pi * j / RING_N
        jag = 1 + 0.06 * math.sin(a * 7 + i * 0.9)            # 비늘 겹이 만드는 울퉁불퉁한 단면
        verts.append(p + s * math.cos(a) * r * 1.05 * jag + nv * math.sin(a) * r * fl * jag)
verts.append(pts[-1] + frames[-1][0] * 0.25)                   # 주둥이 끝 마개
for i in range(N - 1):
    for j in range(RING_N):
        a, b = i * RING_N + j, i * RING_N + (j + 1) % RING_N
        faces.append((a, b, b + RING_N, a + RING_N))
tip = len(verts) - 1
for j in range(RING_N): faces.append(((N - 1) * RING_N + j, (N - 1) * RING_N + (j + 1) % RING_N, tip))
me = bpy.data.meshes.new('body'); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
body = bpy.data.objects.new('body', me); sc.collection.objects.link(body); body.parent = root
for p in me.polygons: p.use_smooth = True
setmat(body, SCALE)

def cone_between(base, tip, r, m, parent, v=6):
    d = tip - base; L = d.length
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=0, depth=L, location=base + d / 2)
    o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
    o.scale = (1, 0.35, 1)                                    # 납작한 잎 모양 비늘 가시
    o.parent = parent; setmat(o, m); return o
# 가시 볏 · 잎 비늘 — 등 가운데 큰 가시, 둘레에 뒤로 젖힌 잎 비늘이 겹겹이(물속 아래쪽은 생략)
for i in range(SEG + 6, HEAD0 + 4, 2):
    p, r, (t, s, nv) = pts[i], rads[i], frames[i]
    u = (i - SEG) / (HEAD0 - SEG)
    big = 1.4 + 2.2 * math.sin(math.pi * min(1, u * 1.1))
    if i % 4 == 0: cone_between(p + nv * r * 0.7, p + nv * (r + big * 1.2) - t * big * 1.1, 0.5 * r, SPIKE, root)
    for a in (-1.7, -1.15, -0.6, 0.6, 1.15, 1.7):             # 등에서 벌어진 각(라디안)
        a += (i % 4) * 0.12
        dirv = s * math.sin(a) + nv * math.cos(a)
        base = p + dirv * r * 0.92
        L = big * (0.75 - abs(a) * 0.12)
        cone_between(base, base + (dirv * 0.55 - t * 1.0).normalized() * L, 0.34 * r, SPIKE if abs(a) < 1.2 else SCALE, root)
# 머리 — 눈 · 눈썹뼈 · 뒤로 젖힌 볏 · 뺨 가시
def at(i, side, up, fwd=0.0):
    p, (t, s, nv) = pts[i], frames[i]; return p + s * side + nv * up + t * fwd
iE = HEAD0 + int(SEG * 1.9)                                   # 눈 자리(머리 앞쪽)
rE = rads[iE]
eyes = []
for sg in (-1, 1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=1)
    o = bpy.context.object; o.location = at(iE, sg * rE * 0.98, rE * 0.18); o.scale = (0.1, 0.17, 0.09); o.parent = root; setmat(o, EYE); eyes.append(o)
    cone_between(at(iE + 6, sg * rE * 0.85, rE * 0.5), at(iE - 14, sg * rE * 1.1, rE * 0.75), 0.16, SCALE, root)   # 눈썹뼈
for k in range(9):    # 뒤통수에서 뒤로 길게 젖힌 볏(가운데 · 양옆)
    i = iE - 6 - k * 3; L = 2.9 - abs(k - 3) * 0.28
    cone_between(at(i, 0, rads[i] * 0.6), at(i, 0, rads[i] * 0.6 + L * 0.55, -L), 0.34, SPIKE, root)
    for sg in (-1, 1):
        cone_between(at(i, sg * rads[i] * 0.7, rads[i] * 0.4), at(i, sg * (rads[i] + 0.5 + k * 0.08), rads[i] * 0.4 + L * 0.35, -L * 0.85), 0.26, SPIKE, root)
for sg in (-1, 1):    # 뺨 · 턱 가시
    for q in range(3):
        i = iE - 8 - q * 4
        cone_between(at(i, sg * rads[i] * 0.9, -rads[i] * 0.35), at(i, sg * (rads[i] + 0.7), -rads[i] * 0.6, -1.3), 0.12, SCALE, root)
eyeL = []
for sg in (-1, 1):
    bpy.ops.object.light_add(type='POINT', location=at(iE, sg * rE * 1.25, rE * 0.18)); L = bpy.context.object
    L.data.color = TEAL; L.data.shadow_soft_size = 0.1; L.parent = root; eyeL.append(L)
eyeW = at(iE, 0, rE * 0.18, 0.4)                               # 두 눈 사이(뿌리 기준) — 계약의 빛이 나가는 곳
BOND_RX = 14                                                   # 계약 때 머리를 캐릭터 쪽으로 숙인 각(도)
def world(p, rx=0.0, rz=0.0):                                   # 뿌리 자세(rx · rz 도)일 때 해룡 안 점의 세계 자리
    return Vector((0, DY, 0)) + Matrix.Rotation(math.radians(rz), 3, 'Z') @ Matrix.Rotation(math.radians(rx), 3, 'X') @ (Vector(p) * DS)

# ── 물보라 — 몸이 솟을 때 둘레로 튀는 물방울(직접 포물선 키, 조각 렌더에도 같은 결과) ──
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.12); drop = bpy.context.object; setmat(drop, FOAM); dmesh = drop.data
drop.location = (0, 0, -50)
G = 9.8
for i in range(420):
    o = bpy.data.objects.new('d', dmesh); sc.collection.objects.link(o)
    a = random.uniform(0, 2 * math.pi); rr = random.uniform(1.8, 3.2) * DS
    t0 = T['rise'] + random.uniform(0.1, 2.6); life = random.uniform(0.9, 1.8)
    v = random.uniform(3, 10); up = random.uniform(7, 19)
    x0, y0 = math.cos(a) * rr, DY + math.sin(a) * rr
    sz = random.uniform(0.8, 3.2); o.scale = (sz, sz, sz)
    key(o, f(t0) - 1, location=(x0, y0, -3))
    for k in range(0, int(life * FPS) + 1, 3):
        tt = k / FPS
        key(o, f(t0) + k, location=(x0 + math.cos(a) * v * tt, y0 + math.sin(a) * v * tt, max(-3, up * tt - G * tt * tt / 2)))
    key(o, f(t0 + life) + 2, location=(x0, y0, -3))
# 물기둥 — 솟을 때 몸을 감싸는 흰 물막(위로 커졌다 무너짐)
bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=1.9 * DS, radius2=1.2 * DS, depth=1, end_fill_type='NOTHING', location=(0, DY, 0)); crown = bpy.context.object
setmat(crown, MIST); crown.scale = (1, 1, 0.01)
key(crown, f(T['rise']), scale=(0.8, 0.8, 0.01)); key(crown, f(T['rise'] + 0.7), scale=(1.0, 1.0, 10)); key(crown, f(T['rise'] + 2.2), scale=(1.5, 1.5, 0.5)); key(crown, f(T['rise'] + 2.6), scale=(1.6, 1.6, 0.01))
# 수면 고리 — 물 아래 빛이 차오를 때 번지는 잔물결(청록 빛 고리)
rings = []
for i in range(3):
    bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=0.012, location=(0, DY, 0.15), major_segments=96, minor_segments=8)
    o = bpy.context.object; setmat(o, RING); rings.append(o)
    t0 = T['glow'] + 0.6 + i * 0.75
    key(o, f(t0) - 1, scale=(0.01, 0.01, 0.01)); key(o, f(t0), scale=(1, 1, 1)); key(o, f(t0 + 2.4), scale=(16, 16, 1))
emit(RING, f(T['glow']), 0); emit(RING, f(T['glow'] + 0.8), 3); emit(RING, f(T['rise'] + 0.5), 4); emit(RING, f(T['rise'] + 1.4), 0)

# ── 계약의 빛 — 눈에서 캐릭터 가슴까지 세 갈래로 꼬이며 내려온다 ──
beams = []
def beam_curve(phase):
    cu = bpy.data.curves.new('beam', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.05; cu.bevel_resolution = 3
    sp = cu.splines.new('POLY'); K = 60; sp.points.add(K - 1)
    a = world(eyeW, BOND_RX); b = heroC   # 계약 때 뿌리 자세(아래 키)의 눈 자리
    for k in range(K):
        u = k / (K - 1); p = a.lerp(b, u) + Vector((0, 0, math.sin(math.pi * u) * 4.5))
        tw = math.sin(math.pi * u) * 0.9
        p += Vector((math.cos(phase + u * 9) * tw, 0, math.sin(phase + u * 9) * tw * 0.6))
        sp.points[k].co = (*p, 1)
    o = bpy.data.objects.new('beam', cu); sc.collection.objects.link(o); cu.materials.append(BEAM)
    return o, cu
for ph in (0, 2.1, 4.2):
    o, cu = beam_curve(ph); beams.append(cu)
    cu.bevel_factor_end = 0; cu.keyframe_insert('bevel_factor_end', frame=f(T['bond']) + 4)
    cu.bevel_factor_end = 1; cu.keyframe_insert('bevel_factor_end', frame=f(T['touch']))
    cu.bevel_factor_start = 0; cu.keyframe_insert('bevel_factor_start', frame=f(T['touch']) + 6)
    cu.bevel_factor_start = 1; cu.keyframe_insert('bevel_factor_start', frame=f(T['touch'] + 1.6))
emit(BEAM, f(T['bond']), 0); emit(BEAM, f(T['bond']) + 5, 30); emit(BEAM, f(T['touch'] + 1.6), 30)
# 발밑 빛 고리 · 빛 기둥 — 빛이 닿으면 캐릭터 둘레로 퍼진다
HR = mat('heroRing', (0, 0, 0), 0, 0.5, TEAL, 0.0)
for i in range(3):
    bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=0.025, location=(HX, HY, HZ + 0.05), major_segments=96, minor_segments=8)
    o = bpy.context.object; setmat(o, HR); t0 = T['touch'] + i * 0.45
    key(o, f(t0) - 1, scale=(0.01, 0.01, 1)); key(o, f(t0), scale=(0.5, 0.5, 1)); key(o, f(t0 + 2.2), scale=(5.5 + i, 5.5 + i, 1))
emit(HR, f(T['touch']) - 1, 0); emit(HR, f(T['touch']), 18); emit(HR, f(T['fin']), 5)
emit(CLOAK, f(T['touch']), 0); emit(CLOAK, f(T['touch'] + 0.5), 0.35); emit(CLOAK, f(T['fin']), 0.5)
bpy.ops.object.light_add(type='POINT', location=(HX, HY, HZ + 1.0)); heroL = bpy.context.object; heroL.data.color = TEAL; heroL.data.shadow_soft_size = 0.5
energy(heroL, f(T['touch']) - 1, 0); energy(heroL, f(T['touch']) + 3, 900); energy(heroL, f(T['fin']), 500)

# ── 움직임 ──
# 바다: 처음엔 물결 → 잠잠해짐 → 솟을 때 다시 일렁임
key(oc, f(0), time=0, wave_scale=0.55); key(oc, f(T['glow']), wave_scale=0.18); key(oc, f(T['rise']), wave_scale=0.2)
key(oc, f(T['rise'] + 1.2), wave_scale=0.75); key(oc, f(T['bond']), wave_scale=0.4); key(oc, f(T['fin']), time=T['fin'] * 0.8, wave_scale=0.3)
# 물 아래 빛 · 깊은 빛
GLOWV.outputs[0].default_value = 0; GLOWV.outputs[0].keyframe_insert('default_value', frame=f(T['glow']))
GLOWV.outputs[0].default_value = 0.4; GLOWV.outputs[0].keyframe_insert('default_value', frame=f(T['rise']))
GLOWV.outputs[0].default_value = 0.6; GLOWV.outputs[0].keyframe_insert('default_value', frame=f(T['rise'] + 1.5))
GLOWV.outputs[0].default_value = 0.8; GLOWV.outputs[0].keyframe_insert('default_value', frame=f(T['touch']))
energy(deepL, f(T['glow']), 0); energy(deepL, f(T['rise']), 20000); energy(deepL, f(T['rise'] + 1.2), 600)
# 해룡: 물속 → 솟아 → 숨 쉬듯 흔들림 → 캐릭터 쪽으로 머리를 숙임
key(root, f(T['rise']), location=(0, DY, -58), rotation_euler=(math.radians(12), 0, 0))
key(root, f(T['rise'] + 2.8), location=(0, DY, 0.8), rotation_euler=(math.radians(-6), 0, math.radians(4)))
key(root, f(T['eye']), location=(0, DY, 0.3), rotation_euler=(math.radians(-2), 0, math.radians(-3)))
key(root, f(T['bond']), location=(0, DY, 0.0), rotation_euler=(math.radians(BOND_RX), 0, 0))
key(root, f(T['fin']), location=(0, DY, -0.3), rotation_euler=(math.radians(BOND_RX + 2), 0, math.radians(1)))
emit(EYE, f(T['eye']), 6); emit(EYE, f(T['eye'] + 1.2), 9); emit(EYE, f(T['bond']), 12); emit(EYE, f(T['fin']), 8)
for L in eyeL: energy(L, f(T['eye']), 20); energy(L, f(T['eye'] + 1.2), 260); energy(L, f(T['fin']), 120)
emit(SPIKE, f(T['eye']), 0); emit(SPIKE, f(T['eye'] + 1.6), 0.8); emit(SPIKE, f(T['bond']), 1.4)

# ── 카메라 — 장면마다 한 대, 표지(marker)로 바꾼다 ──
def camera(name, lens):
    bpy.ops.object.camera_add(); c = bpy.context.object; c.name = name; c.data.lens = lens; c.data.clip_end = 2000; return c
def look(c, fr, loc, tgt, roll=0.0):
    loc, tgt = Vector(loc), Vector(tgt); q = (tgt - loc).to_track_quat('-Z', 'Y').to_euler(); q.y += roll
    key(c, fr, location=loc, rotation_euler=q)
def shot(c, t):
    m = sc.timeline_markers.new(c.name, frame=f(t)); m.camera = c
# 1. 잠잠한 바다 — 캐릭터 어깨 너머로 넓게(캐릭터는 왼쪽 삼분), 천천히 다가간다
c1 = camera('c1', 28); shot(c1, T['calm'])
look(c1, f(0), (2.6, -15, 2.9), (-1.5, 30, 4.5)); look(c1, f(T['glow']), (2.2, -12.6, 2.5), (-1.2, 30, 3.8))
# 2. 물 아래 빛 — 수면에 바짝, 빛이 차오르는 자리
c2 = camera('c2', 32); shot(c2, T['glow'])
look(c2, f(T['glow']), (-9, 9, 1.1), (0, DY, 0.0)); look(c2, f(T['rise']), (-8, 11, 0.9), (0, DY, 0.6))
# 3. 솟아오름 — 방파제 끝 낮은 자리에서 올려다본다(흔들림)
c3 = camera('c3', 20); shot(c3, T['rise'])
look(c3, f(T['rise']), (7, -3, 1.3), (0, DY, 6)); look(c3, f(T['rise'] + 2.6), (6.4, -2, 1.1), (0, DY, 20)); look(c3, f(T['eye']), (6, -1.4, 1.0), (0, DY, 26))
# 4. 눈 — 머리 옆모습을 가까이, 천천히 돈다
c4 = camera('c4', 40); shot(c4, T['eye'])
hd = world(at(iE - 8, 0, 0), -2, -3)
look(c4, f(T['eye']), hd + Vector((-13, -5, -2.5)), hd + Vector((0, -1.0, 0.3))); look(c4, f(T['bond']), hd + Vector((-10.5, -8.5, -2.0)), hd + Vector((0, -1.5, 0.2)))
# 5. 계약의 빛 — 옆에서 낮게, 캐릭터(오른쪽)와 머리를 숙인 해룡(왼쪽 위)을 함께 올려다보며 빛이 내려온다 → 끝에 살짝 물러난다
c5 = camera('c5', 18); shot(c5, T['bond'])
hb = world(eyeW, BOND_RX)
look(c5, f(T['bond']), (-22, -2, 1.6), (0, 5, 16)); look(c5, f(T['touch']), (-22.5, -3, 1.5), (0, 4, 14.5)); look(c5, f(T['fin']), (-24, -4, 1.8), (0, 3.5, 14))
ease_all()
# 흔들림 — 솟아오를 때만(c3 회전에 잡음)
for bagcam in (c3,):
    ad = bagcam.animation_data
    for layer in ad.action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for fc in bag.fcurves:
                    if fc.data_path == 'rotation_euler' and fc.array_index in (0, 2):
                        nm = fc.modifiers.new('NOISE'); nm.strength = 0.035; nm.scale = 3
                        nm.use_restricted_range = True; nm.frame_start = f(T['rise'] + 0.3); nm.frame_end = f(T['rise'] + 3.4); nm.blend_in = 4; nm.blend_out = 10
# 바다 시간은 곧게 흐른다
ad = sea.animation_data
for layer in ad.action.layers:
    for strip in layer.strips:
        for bag in strip.channelbags:
            for fc in bag.fcurves:
                if 'time' in fc.data_path:
                    for k in fc.keyframe_points: k.interpolation = 'LINEAR'
sc.frame_set(F0)
# 빛 번짐 · 어둠 들고 나기는 post.py 가 렌더 뒤에 얹는다(이 컨테이너의 bpy 는 GPU 가 없어 합성 노드가 멈춘다)
if OUT.endswith('.blend'):
    bpy.ops.wm.save_as_mainfile(filepath=OUT)
else:
    bpy.ops.render.render(animation=True)
