"""Blender background export. Pass the folder containing the four .blend files after --."""
import bpy
import gzip
import numpy as np
from pathlib import Path
import sys

source = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
output = Path(__file__).resolve().parents[2] / "public" / "props"
output.mkdir(exist_ok=True)


def liquid_cache(scene):
    # Absolute shape keys are lost in a normal glTF export. Bake evaluated
    # positions in glTF world coordinates, keeping fewer sides on each ring.
    models = [(scene.objects["Coffee surface"], 12, 96, 3),
              (scene.objects["Gravity spill"], 226, 16, 2)]
    samples = []
    for frame in range(1, 121):
        scene.frame_set(frame)
        deps = bpy.context.evaluated_depsgraph_get()
        for obj, rows, sides, stride in models:
            mesh = obj.evaluated_get(deps)
            xyz = np.empty((rows * sides, 3), dtype=np.float32)
            mesh.data.vertices.foreach_get("co", xyz.ravel())
            xyz = xyz.reshape(rows, sides, 3)[:, ::stride, :]
            # Collapsed rings outside the spill have no visible surface.
            if np.ptp(xyz, axis=1).max() < 1e-5:
                xyz.fill(0)
            else:
                matrix = np.array(mesh.matrix_world)
                xyz = xyz @ matrix[:3, :3].T + matrix[:3, 3]
            positions = xyz[:, :, (0, 2, 1)] * [1, 1, -1]
            assert np.max(np.abs(positions)) < 8
            samples.append(np.rint(positions*4096).astype("<i2").tobytes())
    (output / "liquid.bin.gz").write_bytes(gzip.compress(b"".join(samples), mtime=0))
    for obj, *_ in models:
        bpy.data.objects.remove(obj, do_unlink=True)


for file, name in [("pendrive", "drive"), ("key", "key"), ("battery", "battery"), ("coffie", "cup")]:
    bpy.ops.wm.open_mainfile(filepath=str(source/(file+".blend")), load_ui=False, use_scripts=False)
    scene = bpy.context.scene
    assert scene.name.startswith("Studio • "+name)
    if name == "cup":
        liquid_cache(scene)
    scene.frame_set(1)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in list(scene.objects):
        if obj.type == "FONT":
            obj.select_set(True)
            bpy.context.view_layer.objects.active = obj
            bpy.ops.object.convert(target="MESH")
            obj.select_set(False)
        # At display size the bevels and small foam bubbles need fewer facets.
        for mod in obj.modifiers:
            if mod.type == "BEVEL":
                mod.segments = min(mod.segments, 3)
        if obj.name.startswith("Crema"):
            mod = obj.modifiers.new("Web", "DECIMATE")
            mod.ratio = .15
    path = output/(name+".glb")
    bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", use_active_scene=True,
                              export_apply=True, export_animations=True, export_animation_mode="SCENE",
                              export_frame_range=True, export_texcoords=False)
    print("Exported", path.name, path.stat().st_size)
