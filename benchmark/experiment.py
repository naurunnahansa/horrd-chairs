"""Measure the Horrd folding chair in a fresh, background Blender process."""
import hashlib
import json
from pathlib import Path
import struct
import sys
import tempfile

import bpy
from mathutils import Matrix

if not bpy.app.background or "--factory-startup" not in sys.argv or "--disable-autoexec" not in sys.argv:
    raise RuntimeError("Use the background command from the guide.")
source = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
if hashlib.sha256(source.read_bytes()).hexdigest() != "c2cec5f43eb61ae1c5f78e2b22b98707acb6ecb5846536e0fb40ef708be406bd":
    raise ValueError("Expected the original folding-cafe.glb from the Horrd chairs v1.0.0 pack.")


def measure(file):
    with file.open("rb") as stream:
        header = stream.read(20)
        assert header[:4] == b"glTF" and header[16:] == b"JSON"
        doc = json.loads(stream.read(struct.unpack_from("<I", header, 12)[0]))
    counts = []
    for mesh in doc["meshes"]:
        triangles = 0
        for primitive in mesh["primitives"]:
            assert primitive.get("mode", 4) == 4
            indices = doc["accessors"][primitive["indices"]]["count"]
            assert indices % 3 == 0
            triangles += indices // 3
        counts.append(triangles)
    refs = [node["mesh"] for node in doc["nodes"] if "mesh" in node]
    return file.stat().st_size, len(counts), len(refs), len(doc["images"]), sum(counts[i] for i in refs)


print("Blender", bpy.app.version_string)
print("RESULT chairs,variant,bytes,meshes,mesh_nodes,images,triangles")
with tempfile.TemporaryDirectory() as folder:
    for n in (1, 6, 30):
        for variant in ("linked", "independent"):
            bpy.ops.wm.read_factory_settings(use_empty=True)
            bpy.ops.import_scene.gltf(filepath=str(source))
            parts = list(bpy.context.scene.objects)
            assert len(parts) == 128 and all(p.type == "MESH" and not p.parent for p in parts)
            for i in range(1, n):
                offset = Matrix.Translation((i % 6, i // 6, 0))
                for part in parts:
                    obj = part.copy()
                    if variant == "independent":
                        obj.data = part.data.copy()
                    obj.matrix_world = offset @ part.matrix_world
                    bpy.context.scene.collection.objects.link(obj)
            file = Path(folder) / f"{variant}-{n}.glb"
            bpy.ops.export_scene.gltf(filepath=str(file), export_format="GLB")
            row = measure(file)
            assert row[-1] == 56868 * n
            print("RESULT", ",".join(map(str, (n, variant, *row))), flush=True)
