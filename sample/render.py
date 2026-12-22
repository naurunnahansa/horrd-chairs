"""Render the bundled café scene in a new Blender process. No network access.
blender --background --factory-startup --disable-autoexec --python-exit-code 1
--python sample/render.py -- cafe.jpg [--proof]
"""
from pathlib import Path
import sys
import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
out = Path(args[0]).resolve()
draft = "--proof" in args
if not bpy.app.background or out.suffix.lower() != ".jpg" or out.exists():
    raise RuntimeError("Choose a new JPEG file and a fresh Blender process")
bpy.ops.wm.read_factory_settings(use_empty=True)
src = Path(__file__).with_name("cafe.glb").resolve()
if "FINISHED" not in bpy.ops.import_scene.gltf(filepath=str(src)):
    raise RuntimeError("Import failed")
s = bpy.context.scene
s.render.engine = "CYCLES"
s.cycles.samples = 8 if draft else 80
s.cycles.max_bounces = 7
s.cycles.use_denoising = True
s.cycles.sample_clamp_indirect = 5
s.render.resolution_x = 720 if draft else 1440
s.render.resolution_y = 420 if draft else 840
s.render.resolution_percentage = 100
s.render.filepath = str(out)
s.render.image_settings.file_format = "JPEG"
s.render.image_settings.quality = 94
s.render.image_settings.color_mode = "RGB"
for key in dir(s.render):
    if key.startswith("use_stamp") and isinstance(getattr(s.render, key), bool):
        setattr(s.render, key, False)
s.world = bpy.data.worlds.new("Skylight")
s.world.use_nodes = True
sky = s.world.node_tree.nodes.get("Background")
sky.inputs["Color"].default_value = (0.85, 0.9, 1, 1)
sky.inputs["Strength"].default_value = 0.4
s.view_settings.view_transform = "AgX"
s.view_settings.look = "AgX - Medium High Contrast"
target = Vector((0, 0, 0.4))


def aim(data, place):
    obj = bpy.data.objects.new(data.name, data)
    s.collection.objects.link(obj)
    obj.location = place
    obj.rotation_euler = (target - Vector(place)).to_track_quat("-Z", "Y").to_euler()
    return obj


cam = bpy.data.cameras.new("Plan study")
cam.type = "ORTHO"
cam.ortho_scale = 4.54
s.camera = aim(cam, (2.2, -4.6, 4.35))
for n, (place, size, power, color) in enumerate([
    ((-3.5, -1.9, 5.4), 1.1, 570, (1, 0.9, 0.78)),
    ((2, 2.9, 4), 3.6, 210, (0.86, 0.91, 1)),
    ((-1, 4, 3.1), 2.8, 135, (1, 0.96, 0.9)),
]):
    lamp = bpy.data.lights.new("Daylight " + str(n), "AREA")
    lamp.size, lamp.energy, lamp.color = size, power, color
    aim(lamp, place)
bpy.ops.mesh.primitive_plane_add(size=100, location=(0, 0, -0.00015))
mat = bpy.data.materials.new("Limestone")
mat.diffuse_color = (0.67, 0.64, 0.57, 1)
mat.roughness = 0.93
bpy.context.object.data.materials.append(mat)
bpy.ops.render.render(write_still=True)
