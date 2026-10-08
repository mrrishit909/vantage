"""VANTAGE kit: a low-poly race car and a tire prop. Deterministic.
Run: Blender -b -P model/build.py   (writes model/source.blend, model/exports/*.glb, model/renders/poster.png)"""
import bpy, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "exports")
os.makedirs(OUT, exist_ok=True)
os.makedirs(os.path.join(HERE, "renders"), exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def mat(name, color, metal=0.0, rough=0.5, emit=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m

M = {
    "carbon": mat("Carbon", (0.03, 0.035, 0.04), 0.3, 0.3),
    "white": mat("RaceWhite", (0.92, 0.92, 0.9), 0, 0.4),
    "red": mat("SignalRed", (1.0, 0.17, 0.17), 0, 0.3, (1.0, 0.17, 0.17), 1.2),
    "rubber": mat("Rubber", (0.05, 0.05, 0.05), 0, 0.9),
}

def obj(name, mesh_fn, material, loc=(0, 0, 0), parent=None):
    bpy.ops.object.select_all(action="DESELECT")
    mesh_fn()
    o = bpy.context.active_object
    o.name = name
    o.location = loc
    o.data.materials.append(M[material] if isinstance(material, str) else material)
    if parent:
        o.parent = parent
    return o

def empty(name, loc, parent=None):
    e = bpy.data.objects.new(name, None)
    scene.collection.objects.link(e)
    e.location = loc
    if parent:
        e.parent = parent
    return e

def smooth(o):
    for p in o.data.polygons: p.use_smooth = True

# --- race car: a wedge body, a cockpit hump, front/rear wings, four wheels
car_root = empty("Car", (0, 0, 0))
body = obj("CarBody", lambda: bpy.ops.mesh.primitive_cube_add(size=1), "carbon", (0, 0, 0.12), car_root)
body.scale = (0.9, 2.6, 0.18)
cockpit = obj("Cockpit", lambda: bpy.ops.mesh.primitive_cube_add(size=1), "carbon", (0, 0.1, 0.26), car_root)
cockpit.scale = (0.5, 0.9, 0.14)
nose = obj("Nose", lambda: bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.35, depth=0.8, rotation=(math.pi / 2, 0, math.pi / 4)), "red", (0, 1.6, 0.1), car_root)
rearwing = obj("RearWing", lambda: bpy.ops.mesh.primitive_cube_add(size=1), "carbon", (0, -1.5, 0.4), car_root)
rearwing.scale = (1.1, 0.12, 0.3)
frontwing = obj("FrontWing", lambda: bpy.ops.mesh.primitive_cube_add(size=1), "white", (0, 2.0, 0.03), car_root)
frontwing.scale = (1.3, 0.3, 0.03)
for name, x, y in (("WheelFL", -0.55, 1.1), ("WheelFR", 0.55, 1.1), ("WheelRL", -0.55, -1.0), ("WheelRR", 0.55, -1.0)):
    w = obj(name, lambda: bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.3, depth=0.22, rotation=(math.pi / 2, 0, 0)), "rubber", (x, y, 0.3), car_root)
    smooth(w)

# --- tire: standalone for the brake/tire detail panel
tire_root = empty("Tire", (0, 0, 0))
tread = obj("TireTread", lambda: bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.33, depth=0.26, rotation=(math.pi / 2, 0, 0)), "rubber", (0, 0, 0), tire_root)
rim = obj("TireRim", lambda: bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.18, depth=0.27, rotation=(math.pi / 2, 0, 0)), "white", (0, 0, 0), tire_root)
smooth(tread); smooth(rim)

def hide(o):
    o.hide_render = True
    for c in o.children: hide(c)
hide(tire_root)
bpy.ops.object.camera_add(location=(2.8, -3.4, 1.4)); cam_o = bpy.context.active_object
cam_o.name = "PosterCam"; scene.camera = cam_o; cam_o.data.lens = 38
cam_o.rotation_euler = (1.25, 0, 0.6)
for name, loc, e, col in (("Key", (-2, -3, 3), 1000, (0.92, 0.92, 0.9)), ("Rim", (3, 2, 2), 900, (1.0, 0.17, 0.17)), ("Fill", (0, -1, -1), 200, (0.15, 0.48, 1.0))):
    bpy.ops.object.light_add(type="POINT", location=loc); l = bpy.context.active_object
    l.name = name; l.data.energy = e; l.data.color = col
world = bpy.data.worlds.new("CarbonBlack"); scene.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.004, 0.005, 0.006, 1)
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.filepath = os.path.join(HERE, "renders", "poster.png")

def export(name, parents):
    bpy.ops.object.select_all(action="DESELECT")
    def pick(o):
        o.select_set(True)
        for c in o.children: pick(c)
    for p in parents: pick(p)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name), export_format="GLB", use_selection=True,
                              export_apply=True, export_yup=True, export_cameras=False, export_lights=False)

export("car.glb", [car_root])
export("tire.glb", [tire_root])
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "source.blend"))
try:
    bpy.ops.render.render(write_still=True)
except Exception as e:
    print("poster render failed:", e)
print("BUILD OK")
