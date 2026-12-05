"""엔지니어 003 최종 시험 뒤 컷신 — 「관리자 금고 문」이 차례로 풀리며 열린다.
   블렌더(bpy) 로 장면을 만들고 Cycles 로 프레임을 뽑는다. 사용:
     python3 design/cutscene/eq-vault/vault.py <출력 폴더> [가로] [샘플] [첫 프레임] [끝 프레임]
     python3 design/cutscene/eq-vault/vault.py <이름>.blend   — 렌더 없이 블렌더 원본 파일만 저장
   뒤이어 make.sh 가 ffmpeg 로 mp4 를 만든다. 타임라인(24fps)은 아래 T 한 곳."""
import math, sys
import bpy

OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/eqv'
W = int(sys.argv[2]) if len(sys.argv) > 2 else 960
SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 24
F0 = int(sys.argv[4]) if len(sys.argv) > 4 else 1
F1 = int(sys.argv[5]) if len(sys.argv) > 5 else 0
FPS = 24
# 단계(초) — 불 켜짐 · 톱니 · 분절 잠금 · 주 볼트 · 잠금 고리 · 피스톤 · 문 빠짐 · 문 열림 · 끝
T = dict(lights=0.0, gears=0.8, seg=1.6, bolts=2.6, ring=3.5, piston=4.3, pull=5.1, swing=5.9, end=8.5,
         # 2 · 3장(12월 5일 사용자 「금고문 안으로 들어가면 2, 3번」) — 굴 지나기 · 동력핵 상승 · 장치 회전 · 푸른 에너지 확산 · 권한 승인 · 끝
         enter=8.5, rise=10.8, spin=12.6, burst=14.6, ok=16.4, fin=19.0)
f = lambda s: 1 + round(s * FPS)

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
world = bpy.data.worlds.new('W'); sc.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.004, 0.008, 0.012, 1)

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

STEEL = mat('steel', (0.16, 0.18, 0.2), 1.0, 0.38)
DARK = mat('dark', (0.03, 0.035, 0.04), 0.6, 0.6)
BRASS = mat('brass', (0.62, 0.42, 0.16), 1.0, 0.3)
CHROME = mat('chrome', (0.75, 0.78, 0.8), 1.0, 0.15)
TEAL = mat('teal', (0.0, 0.0, 0.0), 0.0, 0.5, (0.15, 0.95, 0.85), 0.0)   # 불 켜짐에 맞춰 세기를 올린다
CORE = mat('core', (0, 0, 0), 0, 0.5, (0.35, 1.0, 0.92), 0.0)
GOLDL = mat('goldl', (0, 0, 0), 0, 0.5, (1.0, 0.62, 0.22), 0.0)

def setmat(o, m):
    o.data.materials.clear(); o.data.materials.append(m); return o

def cyl(r, d, loc, rot=(0, 0, 0), m=STEEL, v=48, name='c', cap='NGON'):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=d, location=loc, rotation=rot, end_fill_type=cap)
    o = bpy.context.object; o.name = name; bpy.ops.object.shade_auto_smooth(angle=math.radians(35)); return setmat(o, m)

def box(s, loc, rot=(0, 0, 0), m=STEEL, name='b'):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = s; o.name = name; return setmat(o, m)

def torus(R, r, loc, rot=(math.pi / 2, 0, 0), m=STEEL, name='t'):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=96, minor_segments=16)
    o = bpy.context.object; o.name = name; bpy.ops.object.shade_smooth(); return setmat(o, m)

def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join(); o = bpy.context.object; o.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True); return o

def gear(R, teeth, depth, loc, m=BRASS, name='g'):
    """문 면(XZ)에 놓인 톱니바퀴 — 몸통 + 이 + 바퀴살 구멍 대신 살 네 개"""
    parts = [cyl(R, depth, (0, 0, 0), (math.pi / 2, 0, 0), m, 64)]
    tw = 2 * math.pi * R / teeth * 0.5
    for i in range(teeth):
        a = 2 * math.pi * i / teeth
        parts.append(box((tw, depth, R * 0.18), (math.sin(a) * (R + R * 0.07), 0, math.cos(a) * (R + R * 0.07)), (0, a, 0), m))
    parts.append(cyl(R * 0.3, depth * 1.6, (0, 0, 0), (math.pi / 2, 0, 0), STEEL, 32))
    g = join(parts, name); g.location = loc; return g

def key(o, fr, **kw):
    for k, v in kw.items():
        setattr(o, k, v); o.keyframe_insert(data_path=k, frame=fr)

def ease_all():
    for o in bpy.data.objects:
        ad = o.animation_data
        if not ad or not ad.action: continue
        for layer in getattr(ad.action, 'layers', []):
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for fc in bag.fcurves:
                        for k in fc.keyframe_points: k.interpolation = 'BEZIER'; k.easing = 'AUTO'

# ── 방: 벽 · 바닥 · 문틀 ──
wall = box((14, 0.6, 9), (0, 0.9, 1.6), m=DARK, name='wall')
hole = cyl(2.25, 3, (0, 0.9, 0), (math.pi / 2, 0, 0), DARK, 64, 'hole')   # 벽에 문 구멍을 뚫는다
bo = wall.modifiers.new('hole', 'BOOLEAN'); bo.object = hole; bo.operation = 'DIFFERENCE'; hole.hide_render = True
box((14, 10, 0.2), (0, -3, -2.75), m=mat('floor', (0.02, 0.025, 0.03), 0.7, 0.35), name='floor')
frame = torus(2.55, 0.32, (0, 0.35, 0), m=STEEL, name='frame')
torus(2.95, 0.12, (0, 0.45, 0), m=BRASS, name='frame2')
for i in range(24):   # 문틀 둘레 리벳
    a = 2 * math.pi * i / 24
    cyl(0.08, 0.2, (math.sin(a) * 2.95, 0.25, math.cos(a) * 2.95), (math.pi / 2, 0, 0), CHROME, 12)
# 문 뒤 굴 — 문이 열리면 청록 빛 코어가 보인다
tun = cyl(2.25, 6, (0, 3.6, 0), (math.pi / 2, 0, 0), DARK, 64, 'tunnel', 'NOTHING')
PANEL = mat('panel', (0.05, 0.06, 0.07), 0.8, 0.45)
PIPE = mat('pipe', (0.22, 0.2, 0.18), 1.0, 0.35)
STRIPE = mat('stripe', (0.55, 0.4, 0.12), 0.2, 0.6)
SCREEN = mat('screen', (0.01, 0.04, 0.04), 0.2, 0.25, (0.12, 0.7, 0.62), 0.0)
# ── 동력핵 방(2 · 3장) — 굴 끝의 둥근 방. 가운데 구덩이에서 중앙 동력핵이 떠오른다 ──
CY = 13                                                     # 방 가운데 y
BLUE = (0.3, 0.65, 1.0)
WALLG = mat('wallg', (0.02, 0.03, 0.05), 0.5, 0.4, BLUE, 0.0)      # 3장에 켜지는 벽 빛 띠
RUNE = [mat(f'rune{i}', (0.01, 0.02, 0.03), 0.3, 0.4, BLUE, 0.0) for i in range(4)]   # 바닥 고리 — 안에서 바깥으로 차례로 켜진다
WAVE = mat('wave', (0, 0, 0), 0, 0.5, BLUE, 0.0)                     # 퍼지는 에너지 고리
NAVY = mat('navy', (0.025, 0.04, 0.075), 0.7, 0.45)                 # 참고 그림의 남청색 기계 벽
room = cyl(7, 10.4, (0, CY, 2.4), (0, 0, 0), NAVY, 128, 'room', 'NOTHING')
sd = room.modifiers.new('thick', 'SOLIDIFY'); sd.thickness = 0.3
rh = cyl(2.25, 3, (0, CY - 7, 0), (math.pi / 2, 0, 0), DARK, 64, 'roomhole'); rh.hide_render = True
bo = room.modifiers.new('hole', 'BOOLEAN'); bo.object = rh; bo.operation = 'DIFFERENCE'
floor2 = cyl(7, 0.2, (0, CY, -2.7), (0, 0, 0), mat('floor2', (0.03, 0.035, 0.04), 0.7, 0.3), 128, 'floor2')
ph = cyl(1.45, 1, (0, CY, -2.7), (0, 0, 0), DARK, 64, 'pithole'); ph.hide_render = True
bo = floor2.modifiers.new('pit', 'BOOLEAN'); bo.object = ph; bo.operation = 'DIFFERENCE'
cyl(1.5, 3, (0, CY, -4.2), (0, 0, 0), DARK, 64, 'pitwall', 'NOTHING')
cyl(7, 0.2, (0, CY, 7.6), (0, 0, 0), NAVY, 96, 'ceil')
torus(1.55, 0.1, (0, CY, -2.58), (0, 0, 0), TEAL, 'pitring')
for i, R in enumerate((2.4, 3.4, 4.4, 5.5)):
    torus(R, 0.05, (0, CY, -2.58), (0, 0, 0), RUNE[i], f'rune{i}')
for z in (-1.6, 1.2, 4.0, 6.6):
    torus(6.85, 0.06, (0, CY, z), (0, 0, 0), WALLG, 'wallband')
for i in range(28):                                          # 벽 갈비 · 벽 판
    a = 2 * math.pi * i / 28
    if abs(math.sin(a)) < 0.35 and math.cos(a) < 0: continue  # 굴 입구 쪽은 비운다
    box((0.22, 0.4, 10.2), (math.sin(a) * 6.75, CY + math.cos(a) * 6.75, 2.4), (0, 0, -a), m=STEEL)
    box((1.1, 0.12, 1.4), (math.sin(a + .11) * 6.85, CY + math.cos(a + .11) * 6.85, 2.6 + (i % 3)), (0, 0, -a), m=PANEL)
# 들어 올림 빈 물체 — 동력핵 · 받침 · 고리 셋이 함께 오른다
lift = bpy.data.objects.new('lift', None); sc.collection.objects.link(lift); lift.location = (0, CY, -3.6)
def onlift(o):
    o.parent = lift; o.matrix_parent_inverse = lift.matrix_world.inverted(); return o
HOT = mat('hot', (0, 0, 0), 0, 0.5, (0.8, 0.92, 1.0), 0.0)        # 핵 한가운데 흰청색
bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.42, location=(0, CY, -3.6)); onlift(setmat(bpy.context.object, HOT)).name = 'hot'
bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.58, location=(0, CY, -3.6)); core = onlift(setmat(bpy.context.object, CORE)); core.name = 'core'
core.modifiers.new('wire', 'WIREFRAME').thickness = 0.05        # 핵 껍질은 격자 — 안의 흰 빛이 새어 나온다
onlift(cyl(0.3, 6, (0, CY, -7.2), (0, 0, 0), CHROME, 32, 'shaft'))
for k in range(3):
    onlift(torus(0.4, 0.06, (0, CY, -4.6 - k * 1.6), (0, 0, 0), BRASS, 'shaftband'))
orb = [onlift(torus(0.85, 0.035, (0, CY, -3.6), (math.radians(90), 0, 0), GOLDL, 'orb0')),
       onlift(torus(0.95, 0.03, (0, CY, -3.6), (0, math.radians(90), 0), CORE, 'orb1')),
       onlift(torus(1.05, 0.04, (0, CY, -3.6), (math.radians(60), math.radians(30), 0), CHROME, 'orb2'))]
# ── 동력 바퀴(12월 5일 사용자 참고 그림) — 핵 뒤에 선 큰 원판. 놋쇠 고리 · 방사형 기계 팔 · 바깥 고리의 푸른 빛 띠 ──
Z0 = 2.2                                                     # 핵이 멈추는 높이 = 바퀴 가운데
WY = CY + 1.3                                                # 바퀴 자리(핵 바로 뒤)
SPOKE = mat('spoke', (0.02, 0.03, 0.05), 0.3, 0.4, BLUE, 0.0)        # 팔 위의 빛 줄
wheel = bpy.data.objects.new('wheel', None); sc.collection.objects.link(wheel); wheel.location = (0, WY, Z0)
def onwheel(o):
    o.parent = wheel; o.matrix_parent_inverse = wheel.matrix_world.inverted(); return o
cyl(4.3, 0.2, (0, WY + 0.55, Z0), (math.pi / 2, 0, 0), DARK, 96, 'wheelback')
onwheel(torus(4.15, 0.32, (0, WY, Z0), m=STEEL, name='wrim'))
onwheel(torus(3.75, 0.08, (0, WY - 0.1, Z0), m=PANEL, name='wrim2'))
onwheel(torus(1.25, 0.24, (0, WY - 0.15, Z0), m=BRASS, name='collar'))
onwheel(torus(0.98, 0.09, (0, WY - 0.3, Z0), m=CHROME, name='collar2'))
for i in range(16):
    a = 2 * math.pi * i / 16
    sa, ca = math.sin(a), math.cos(a)
    onwheel(box((0.36, 0.3, 2.5), (sa * 2.55, WY, Z0 + ca * 2.55), (0, a, 0), m=STEEL if i % 2 else PANEL))   # 기계 팔
    onwheel(box((0.07, 0.05, 2.1), (sa * 2.6, WY - 0.17, Z0 + ca * 2.6), (0, a, 0), m=SPOKE))                # 팔 위 빛 줄
    onwheel(box((0.5, 0.35, 0.3), (sa * 1.6, WY - 0.1, Z0 + ca * 1.6), (0, a, 0), m=DARK))                    # 팔 뿌리 마디
    onwheel(cyl(0.08, 0.1, (sa * 1.25, WY - 0.42, Z0 + ca * 1.25), (math.pi / 2, 0, 0), CHROME, 12))          # 놋쇠 고리 볼트
for i in range(12):                                          # 바깥 고정 고리 — 둥근 구멍 판 · 푸른 빛 띠(돌지 않는다)
    a = 2 * math.pi * (i + 0.5) / 12
    sa, ca = math.sin(a), math.cos(a)
    box((0.9, 0.3, 0.12), (sa * 4.85, WY + 0.1, Z0 + ca * 4.85), (0, a, 0), m=SPOKE)
    for k in (-1, 1):
        b2 = a + k * 0.13
        cyl(0.22, 0.2, (math.sin(b2) * 4.85, WY + 0.05, Z0 + math.cos(b2) * 4.85), (math.pi / 2, 0, 0), DARK, 20)
torus(4.85, 0.5, (0, WY + 0.3, Z0), m=NAVY, name='outer')
# 둘레 장치 — 큰 톱니 넷(핵을 향해 선다) · 피스톤 기둥 여섯
rgears = []
for k in range(4):
    a = math.pi / 4 + k * math.pi / 2
    g = gear(1.1, 20, 0.22, (math.sin(a) * 4.6, CY + math.cos(a) * 4.6, -1.3), BRASS if k % 2 else STEEL, f'rgear{k}')
    g.rotation_euler = (0, 0, -a); rgears.append((g, a, 1 if k % 2 else -1))
    box((0.5, 0.5, 1.5), (math.sin(a) * 5.0, CY + math.cos(a) * 5.0, -2.0), (0, 0, -a), m=DARK)
rpist = []
for k in range(6):
    a = k * math.pi / 3
    x, y = math.sin(a) * 3.3, CY + math.cos(a) * 3.3
    cyl(0.22, 1.6, (x, y, -1.9), (0, 0, 0), DARK, 24)
    rpist.append((cyl(0.11, 1.8, (x, y, -1.4), (0, 0, 0), CHROME, 16), x, y, k))
    cyl(0.12, 0.08, (x, y, -1.05), (0, 0, 0), TEAL, 16)
# 퍼지는 에너지 — 고리 둘과 둥근 껍질
waves = [torus(1.0, 0.06, (0, CY - 0.3, Z0), m=WAVE, name=f'wave{i}') for i in range(2)]   # 바퀴 면을 따라 퍼진다
SHELL = mat('shell', (0, 0, 0), 0, 0.5, BLUE, 0.0)
SHELL.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = 0.18
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1, location=(0, CY, Z0)); shell = setmat(bpy.context.object, SHELL); shell.name = 'shell'
bpy.ops.object.shade_smooth(); shell.scale = (0.01, 0.01, 0.01)
for i in range(6):
    torus(2.1, 0.04, (0, 1.4 + i * 0.85, 0), m=TEAL, name=f'tring{i}')
# 바닥 빛 고리
for i, (R, r) in enumerate([(1.1, 0.03), (1.7, 0.05), (2.4, 0.03)]):
    torus(R, r, (0, -2.6, -2.62), (0, 0, 0), TEAL, f'floorring{i}').scale = (1, 0.55, 1)


# ── 배경 장치(12월 5일 사용자 「배경이 너무 단순」) — 벽 판 · 관 · 기둥 · 단말기 · 천장 보 · 경고 띠 ──
for ix in range(-6, 7):
    for iz in range(-2, 6):
        x, z = ix * 1.05, iz * 1.05 + 0.3
        if x * x + z * z < 3.4 ** 2 or abs(ix) == 6: continue   # 문 둘레 · 기둥 자리는 비운다
        box((0.92, 0.08 + 0.06 * ((ix * 7 + iz * 3) % 3), 0.92), (x, 0.55, z), m=PANEL)
        if (ix * 5 + iz * 11) % 7 == 0:   # 판 몇 장에 작은 불
            cyl(0.05, 0.06, (x + 0.3, 0.45, z + 0.3), (math.pi / 2, 0, 0), TEAL, 10)
for sx in (-1, 1):
    box((0.7, 0.9, 9), (sx * 6.3, 0.2, 1.6), m=STEEL)                       # 기둥
    box((0.06, 0.1, 7.5), (sx * 5.93, -0.27, 1.4), m=TEAL)                    # 기둥 빛 줄
    for zz in (-1.8, 4.6):
        cyl(0.18, 12.6, (0, 0.25, zz), (0, math.pi / 2, 0), PIPE, 24)       # 가로 관
    cyl(0.14, 8.5, (sx * 5.35, 0.3, 1.4), (0, 0, 0), PIPE, 24)               # 세로 관
    for zz in (-1.8, 4.6):
        cyl(0.24, 0.18, (sx * 5.35, 0.3, zz), (0, math.pi / 2, 0), DARK, 24)   # 관 이음쇠
    # 단말기 — 바닥에 선 받침 + 기울인 화면
    box((1.2, 0.8, 1.1), (sx * 4.3, -1.6, -2.1), m=STEEL)
    box((1.1, 0.06, 0.7), (sx * 4.3, -1.95, -1.35), (math.radians(-35), 0, 0), m=SCREEN)
    for i in range(6):                                                         # 바닥 경고 띠
        box((0.32, 0.6, 0.04), (sx * (2.9 + i * 0.36), -0.6, -2.64), (0, 0, math.radians(35)), m=STRIPE if i % 2 == 0 else DARK)
for x in (-3.5, 0, 3.5):
    box((0.5, 3.2, 0.4), (x, -0.9, 5.4), m=STEEL)                               # 천장 보
for i in range(-6, 7):
    box((0.04, 9, 0.02), (i * 1.0, -3, -2.64), m=PANEL)                           # 바닥 격자

# ── 문(경첩 빈 물체에 묶는다 — 경첩은 오른쪽) ──
hinge = bpy.data.objects.new('hinge', None); sc.collection.objects.link(hinge); hinge.location = (2.3, 0, 0)
def door(o):
    o.parent = hinge; o.matrix_parent_inverse = hinge.matrix_world.inverted(); return o
door(cyl(2.22, 0.55, (0, 0, 0), (math.pi / 2, 0, 0), STEEL, 96, 'door'))
door(torus(2.0, 0.08, (0, -0.3, 0), m=CHROME, name='drim'))
door(torus(1.45, 0.06, (0, -0.3, 0), m=BRASS, name='drim2'))
for i in range(8):   # 바퀴살
    a = 2 * math.pi * i / 8
    door(box((0.16, 0.12, 1.3), (math.sin(a) * 0.95, -0.32, math.cos(a) * 0.95), (0, a, 0), m=CHROME))
hub = door(cyl(0.55, 0.3, (0, -0.42, 0), (math.pi / 2, 0, 0), BRASS, 48, 'hub'))
door(cyl(0.28, 0.32, (0, -0.48, 0), (math.pi / 2, 0, 0), TEAL, 32, 'lens'))
# 잠금 고리 — 문 위에서 돈다(홈 12)
ring = door(join([torus(1.75, 0.1, (0, 0, 0), (math.pi / 2, 0, 0), STEEL)] +
                 [box((0.18, 0.18, 0.3), (math.sin(2 * math.pi * i / 12) * 1.75, 0, math.cos(2 * math.pi * i / 12) * 1.75), (0, 2 * math.pi * i / 12, 0), BRASS) for i in range(12)], 'lockring'))
ring.location = (0, -0.38, 0); ring.parent = hinge; ring.matrix_parent_inverse = hinge.matrix_world.inverted()
# 문 둘레 청록 불(8개) — 단계마다 켜진다
pips = [door(cyl(0.07, 0.1, (math.sin(2 * math.pi * (i + .5) / 8) * 2.1, -0.3, math.cos(2 * math.pi * (i + .5) / 8) * 2.1), (math.pi / 2, 0, 0), mat(f'pip{i}', (0, 0, 0), 0, .5, (0.15, 0.95, 0.85), 0), 12)) for i in range(8)]

# ── 문 겉면 부품(12월 5일 사용자 「금고 겉면에 여러 부품」) ──
for i in range(32):   # 가장자리 리벳
    a = 2 * math.pi * i / 32
    door(cyl(0.055, 0.12, (math.sin(a) * 2.12, -0.3, math.cos(a) * 2.12), (math.pi / 2, 0, 0), CHROME, 10))
for i in range(8):    # 바퀴살 사이 장갑판
    a = 2 * math.pi * (i + .5) / 8
    door(box((0.5, 0.08, 0.42), (math.sin(a) * 1.25, -0.34, math.cos(a) * 1.25), (0, a, 0), m=PANEL if i % 2 else DARK))
hubgear = door(gear(0.78, 18, 0.12, (0, -0.4, 0), BRASS, 'hubgear'))                # 중심 톱니(돈다)
wheel = door(join([torus(0.95, 0.05, (0, 0, 0), (math.pi / 2, 0, 0), CHROME)] +
                  [box((0.08, 0.08, 1.9), (0, 0, 0), (0, a, 0), CHROME) for a in (0, math.pi / 3, 2 * math.pi / 3)], 'wheel'))
wheel.location = (0, -0.68, 0)                                                         # 손잡이 바퀴(돈다)
gauges = []
for gx, gz in ((-1.05, 1.55), (1.05, 1.55)):                                           # 압력계 둘
    door(cyl(0.2, 0.12, (gx, -0.4, gz), (math.pi / 2, 0, 0), BRASS, 24))
    door(cyl(0.16, 0.13, (gx, -0.41, gz), (math.pi / 2, 0, 0), SCREEN, 24))
    nd = door(box((0.02, 0.02, 0.13), (gx, -0.49, gz), m=CHROME)); gauges.append(nd)
door(box((1.0, 0.1, 0.26), (0, -0.38, -1.55), m=DARK)); door(box((0.8, 0.12, 0.08), (0, -0.4, -1.55), m=SCREEN))   # 아래 표시창
lockp = []
for i in range(4):    # 문 가장자리 잠금 피스톤 넷(안으로 빠진다)
    a = math.pi / 4 + i * math.pi / 2
    door(cyl(0.11, 0.5, (math.sin(a) * 1.75, -0.36, math.cos(a) * 1.75), (math.pi / 2, 0, 0), DARK, 16))
    lockp.append((door(cyl(0.06, 0.6, (math.sin(a) * 1.95, -0.36, math.cos(a) * 1.95), (0, a, 0), CHROME, 12)), a))
for zz in (1.2, -1.2):   # 경첩 뭉치(문틀 오른쪽)
    cyl(0.22, 0.7, (2.55, -0.2, zz), (0, 0, 0), STEEL, 24); cyl(0.26, 0.1, (2.55, -0.2, zz + 0.36), (0, 0, 0), BRASS, 24)

# ── 분절 잠금 8 — 문 가장자리에서 문틀로 박혀 있다가 바깥으로 빠진다 ──
segs = []
for i in range(8):
    a = 2 * math.pi * i / 8
    o = box((0.34, 0.45, 0.62), (math.sin(a) * 2.3, -0.05, math.cos(a) * 2.3), (0, a, 0), m=CHROME, name=f'seg{i}')
    segs.append((o, a))
# ── 주 볼트 4 — 좌우로 굵은 원통이 문 속으로 들어가 있다 ──
bolts = []
for sx in (-1, 1):
    for z in (0.9, -0.9):
        o = cyl(0.28, 2.2, (sx * 2.5, -0.15, z), (0, math.pi / 2, 0), CHROME, 32, 'bolt')
        cyl(0.36, 0.4, (sx * 3.7, -0.15, z), (0, math.pi / 2, 0), DARK, 32)   # 볼트 집
        bolts.append((o, sx))
# ── 구석 큰 톱니 4 + 작은 톱니 ──
gears = []
for (x, z, R, n, d) in [(-4.4, 2.5, 1.25, 22, 1), (4.4, 2.5, 1.25, 22, -1), (-4.6, -1.5, 0.9, 16, -1), (4.6, -1.5, 0.9, 16, 1),
                        (-3.1, 3.4, 0.6, 12, -1), (3.1, 3.4, 0.6, 12, 1)]:
    gears.append((gear(R, n, 0.25, (x, 0.4, z), BRASS if R > 0.7 else STEEL), d * (1.25 / R)))
# ── 피스톤 2 — 위쪽 대각선, 바깥 통 + 안 막대 ──
pist = []
for sx in (-1, 1):
    ang = sx * math.radians(38)
    base = (sx * 2.2, -0.2, 3.25)
    cyl(0.22, 1.2, base, (0, ang, 0), DARK, 24)
    rod = cyl(0.12, 1.4, base, (0, ang, 0), CHROME, 24, 'rod')
    pist.append((rod, base, ang))

# ── 빛 ──
def area(name, loc, rot, size, col, e):
    bpy.ops.object.light_add(type='AREA', location=loc, rotation=rot); L = bpy.context.object; L.name = name
    L.data.size = size; L.data.color = col; L.data.energy = e; return L
key_l = area('key', (-3, -6, 4), (math.radians(60), 0, math.radians(-25)), 4, (0.75, 0.9, 1.0), 0)
warm = area('warm', (4, -4, -1), (math.radians(80), 0, math.radians(40)), 3, (1.0, 0.7, 0.4), 0)
top = area('top', (0, -1, 5.5), (0, 0, 0), 6, (0.4, 1.0, 0.9), 0)
bpy.ops.object.light_add(type='POINT', location=(0, CY - 0.8, 0.6)); coreL = bpy.context.object; coreL.data.color = (0.55, 0.8, 1.0); coreL.data.energy = 0; coreL.data.shadow_soft_size = 1

# ── 카메라 ──
bpy.ops.object.camera_add(location=(0, -13, 1.6), rotation=(math.radians(84), 0, 0)); cam = bpy.context.object; sc.camera = cam
cam.data.lens = 30

# ── 애니메이션 ──
def emit(m, fr, v):
    s = m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; s.default_value = v; s.keyframe_insert('default_value', frame=fr)
def energy(L, fr, v): L.data.energy = v; L.data.keyframe_insert('energy', frame=fr)

# 불 켜짐(0~0.8): 깜빡이며 들어온다
for fr, v in [(f(0), 0), (f(0.15), 3), (f(0.25), 0.4), (f(0.4), 4), (f(0.55), 1.2), (f(0.8), 5)]:
    emit(TEAL, fr, v)
for L, v in [(key_l, 420), (warm, 160), (top, 260)]:
    energy(L, f(0), 0); energy(L, f(0.4), v * 0.5); energy(L, f(0.8), v)
# 둘레 불이 단계마다 둘씩 켜진다
for i, m in enumerate(pips):
    st = [T['gears'], T['seg'], T['bolts'], T['ring']][i // 2] + 0.1 + (i % 2) * 0.2
    emit(m.data.materials[0], f(st) - 1, 0); emit(m.data.materials[0], f(st), 30)
# 톱니 — gears 부터 끝까지 돈다(빨라졌다 느려짐)
for g, d in gears:
    key(g, f(T['gears']), rotation_euler=(0, 0, 0))
    key(g, f(T['swing']), rotation_euler=(0, d * math.pi * 1.6, 0))
    key(g, f(T['end']), rotation_euler=(0, d * math.pi * 2.0, 0))
# 분절 잠금 — 차례로(위부터 시계 방향) 바깥으로 0.55
for i, (o, a) in enumerate(segs):
    s0 = T['seg'] + i * 0.08
    p = o.location.copy()
    key(o, f(s0), location=p)
    key(o, f(s0 + 0.35), location=(p.x + math.sin(a) * 0.62, p.y + 0.15, p.z + math.cos(a) * 0.62))
# 주 볼트 — 바깥으로 1.1
for i, (o, sx) in enumerate(bolts):
    p = o.location.copy(); s0 = T['bolts'] + (i % 2) * 0.12
    key(o, f(s0), location=p); key(o, f(s0 + 0.55), location=(p.x + sx * 1.15, p.y, p.z))
# 잠금 고리 — 15° 돌아 홈이 맞는다
key(ring, f(T['ring']), rotation_euler=(0, 0, 0)); key(ring, f(T['ring'] + 0.6), rotation_euler=(0, math.radians(15), 0))
# 피스톤 — 막대가 비스듬히 위로 밀려 나온다
for rod, base, ang in pist:
    key(rod, f(T['piston']), location=base)
    key(rod, f(T['piston'] + 0.5), location=(base[0] + math.sin(ang) * 0.75, base[1], base[2] + math.cos(ang) * 0.75))
# 문 — 앞으로 빠졌다가(pull) 경첩을 축으로 열린다(swing)
key(hinge, f(T['pull']), location=(2.3, 0, 0)); key(hinge, f(T['pull'] + 0.7), location=(2.3, -0.85, 0))
key(hinge, f(T['swing']), rotation_euler=(0, 0, 0)); key(hinge, f(T['end'] - 0.3), rotation_euler=(0, 0, math.radians(95)))
# 코어 빛 — 문이 빠질 때부터 새어 나온다
emit(CORE, f(T['pull']), 0); emit(CORE, f(T['swing'] + 0.6), 4); emit(CORE, f(T['end']), 7)
emit(GOLDL, f(T['pull']), 0); emit(GOLDL, f(T['swing'] + 0.6), 6)
energy(coreL, f(T['pull']), 0); energy(coreL, f(T['swing'] + 0.8), 300); energy(coreL, f(T['enter']), 400)
# 카메라 — 천천히 다가가고 마지막에 굴 쪽으로 밀고 들어간다
key(cam, f(0), location=(0, -13, 1.6)); key(cam, f(T['swing']), location=(0, -11.4, 1.2))
key(cam, f(T['end']), location=(-0.9, -10.2, 0.8))
key(cam.data, f(0), lens=30); key(cam.data, f(T['end']), lens=34)
R84 = (math.radians(84), 0, 0)
key(cam, f(0), rotation_euler=R84); key(cam, f(T['end']), rotation_euler=R84)

# ── 2장: 굴을 지나 방으로 · 중앙 동력핵 상승 · 장치 회전 ──
key(cam, f(T['enter'] + 1.1), location=(0, -3.0, 0.3), rotation_euler=(math.radians(88), 0, 0))
key(cam, f(T['rise']), location=(0, 6.5, 0.9), rotation_euler=(math.radians(92), 0, 0))
key(cam.data, f(T['enter'] + 1.1), lens=28); key(cam.data, f(T['rise']), lens=19)
key(cam, f(T['burst']), location=(0.5, 6.9, 1.5), rotation_euler=(math.radians(91), 0, math.radians(3)))
key(lift, f(T['rise']), location=(0, CY, -3.6)); key(lift, f(T['spin']), location=(0, CY, Z0))
key(coreL, f(T['rise']), location=(0, CY - 0.8, -1.5)); key(coreL, f(T['spin']), location=(0, CY - 0.8, Z0))
# 동력 바퀴 — 핵이 자리에 오면 돌기 시작해 빨라진다(바퀴 면 = XZ, 축 = y)
key(wheel, f(T['spin'] - 0.4), rotation_euler=(0, 0, 0)); key(wheel, f(T['burst']), rotation_euler=(0, math.radians(70), 0))
key(wheel, f(T['fin']), rotation_euler=(0, math.radians(400), 0))
emit(HOT, f(T['rise']), 2); emit(HOT, f(T['spin']), 6); emit(HOT, f(T['burst'] + 0.3), 22); emit(HOT, f(T['ok']), 10)
emit(SPOKE, f(T['spin']), 0); emit(SPOKE, f(T['burst']), 3)
emit(CORE, f(T['rise']), 1.5); emit(CORE, f(T['spin']), 4); emit(CORE, f(T['burst']), 6)
emit(GOLDL, f(T['rise']), 0); emit(GOLDL, f(T['spin']), 5)
energy(coreL, f(T['spin']), 1200)
key(core, f(T['rise']), rotation_euler=(0, 0, 0)); key(core, f(T['fin']), rotation_euler=(0.8, 0.3, math.pi * 3))
for i, o in enumerate(orb):   # 고리 셋은 축을 달리해 돈다 — 상승 뒤 빨라진다
    r0 = o.rotation_euler.copy(); ax = i % 3; d = [0, 0, 0]; d[ax] = (1 if i != 1 else -1) * math.pi * 4
    key(o, f(T['rise']), rotation_euler=r0); key(o, f(T['fin']), rotation_euler=(r0.x + d[0], r0.y + d[1], r0.z + d[2] + math.pi))
for g, a, d in rgears:
    key(g, f(T['rise'] - 0.3), rotation_euler=(0, 0, -a)); key(g, f(T['fin']), rotation_euler=(0, d * math.pi * 3, -a))
for o, x, y, k in rpist:   # 피스톤 — 차례로 두 번 오르내린다
    for n in range(2):
        t0 = T['rise'] + 0.25 * k + n * 1.6
        key(o, f(t0), location=(x, y, -1.4)); key(o, f(t0 + 0.4), location=(x, y, -0.7)); key(o, f(t0 + 0.9), location=(x, y, -1.4))

# ── 3장: 푸른 에너지 확산 · 관리자 권한 승인 ──
key(cam, f(T['ok']), location=(0, 7.2, Z0 - 0.1), rotation_euler=(math.radians(90), 0, 0))
key(cam, f(T['fin']), location=(0, 7.6, Z0 - 0.1), rotation_euler=(math.radians(90), 0, math.radians(-1)))
key(cam.data, f(T['fin']), lens=18)
emit(SPOKE, f(T['burst'] + 0.4), 25); emit(SPOKE, f(T['ok']), 10)
for i, w in enumerate(waves):
    t0 = T['burst'] + i * 0.7
    key(w, f(t0), scale=(0.3, 0.3, 0.3)); key(w, f(t0 + 1.6), scale=(6.0, 6.0, 6.0))
    emit(WAVE, f(T['burst']) - 1, 0)
emit(WAVE, f(T['burst']), 14); emit(WAVE, f(T['burst'] + 2.2), 0)
key(shell, f(T['burst']) - 1, scale=(0.01, 0.01, 0.01)); key(shell, f(T['burst']), scale=(0.9, 0.9, 0.9)); key(shell, f(T['burst'] + 1.6), scale=(4.6, 4.6, 4.6))
emit(SHELL, f(T['burst']) - 1, 0); emit(SHELL, f(T['burst']), 3); emit(SHELL, f(T['burst'] + 1.6), 0)
for i, m in enumerate(RUNE):
    t0 = T['burst'] + 0.25 + i * 0.25
    emit(m, f(t0) - 1, 0); emit(m, f(t0), 30); emit(m, f(T['ok']), 14)
emit(WALLG, f(T['burst'] + 0.6), 0); emit(WALLG, f(T['ok']), 12); emit(WALLG, f(T['fin']), 8)
energy(coreL, f(T['burst']), 1200); energy(coreL, f(T['burst'] + 0.25), 3500); energy(coreL, f(T['ok']), 2200)
bpy.ops.object.light_add(type='AREA', location=(0, CY, 7.2)); roomL = bpy.context.object; roomL.data.size = 8; roomL.data.color = BLUE
energy(roomL, f(T['enter']), 0); energy(roomL, f(T['rise']), 250); energy(roomL, f(T['burst']), 250); energy(roomL, f(T['ok']), 900)
# 문 겉면 부품 — 중심 톱니 · 손잡이 바퀴 · 압력계 바늘 · 잠금 피스톤
key(hubgear, f(T['gears']), rotation_euler=(0, 0, 0)); key(hubgear, f(T['pull']), rotation_euler=(0, -math.pi * 2.2, 0))
key(wheel, f(T['ring']), rotation_euler=(0, 0, 0)); key(wheel, f(T['ring'] + 0.8), rotation_euler=(0, math.radians(120), 0))
for nd in gauges:
    key(nd, f(T['lights']), rotation_euler=(0, math.radians(-70), 0)); key(nd, f(T['piston'] + 0.4), rotation_euler=(0, math.radians(75), 0))
for o, a in lockp:
    p = o.location.copy(); key(o, f(T['seg'] - 0.1), location=p)
    key(o, f(T['seg'] + 0.3), location=(p.x - math.sin(a) * 0.28, p.y, p.z - math.cos(a) * 0.28))
emit(SCREEN, f(0), 0); emit(SCREEN, f(0.6), 0.7)
ease_all()
# 빛 번짐 · 빛줄기는 glow.py 가 렌더 뒤에 얹는다(이 컨테이너의 bpy 는 GPU 가 없어 합성 노드가 멈춘다)
if OUT.endswith('.blend'):   # 출력 자리가 .blend 면 렌더 대신 블렌더 원본 파일로 저장한다(블렌더에서 열어 보기)
    bpy.ops.wm.save_as_mainfile(filepath=OUT)
else:
    bpy.ops.render.render(animation=True)
