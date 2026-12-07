"""
Generate the rocks for the "Go deeper" finale with Blender (bpy), headless.

    pip install bpy==5.3.0
    python3 scripts/blender/deep_rocks.py /tmp/deep-rocks-raw.glb [preview.png]
    npx @gltf-transform/cli@4 meshopt /tmp/deep-rocks-raw.glb public/models/deep-rocks.glb --level high

(The bpy wheel ships without the Draco library, so compression happens in the
second step with meshopt; three.js decodes it with the bundled MeshoptDecoder.)

Rocks are procedural (displaced, decimated icospheres) and placed in scene
coordinates: water at y = 0, orb centre at (0, 1.25, 0), camera looking down -z.
Ambient occlusion is baked into a vertex colour attribute so crevices stay dark
without extra textures. Output is one GLB (meshopt-compressed in the second step).
"""
import math
import os
import random
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rocklib import bake_ao, export_glb, rock, to_blender  # noqa: E402

OUT = sys.argv[1] if len(sys.argv) > 1 else "public/models/deep-rocks.glb"
PREVIEW = sys.argv[2] if len(sys.argv) > 2 else ""
random.seed(11)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


rocks = [
    # Cave walls the camera descends between; a dark gap stays open behind the orb.
    rock("wall_left", (-3.7, 2.7, -0.9), (1.8, 4.4, 1.9), rot=(4, 18, -5), faces=2600, strength=0.5, seed=1),
    rock("wall_right", (3.8, 2.4, -0.5), (1.9, 4.2, 1.8), rot=(-6, -24, 7), faces=2600, strength=0.5, seed=2),
    rock("wall_back_left", (-3.6, 3.6, -6.5), (2.2, 5.4, 2.0), rot=(0, 40, 4), faces=1300, strength=0.55, seed=3),
    rock("wall_back_right", (4.0, 3.2, -6.8), (2.4, 5.0, 2.0), rot=(0, -30, -5), faces=1300, strength=0.55, seed=4),
    # Pedestal the orb comes to rest on.
    rock("pedestal_a", (0.0, 0.08, 0.1), (1.05, 0.34, 0.85), rot=(2, 15, 0), faces=900, strength=0.28, seed=5),
    rock("pedestal_b", (-1.2, 0.02, 0.4), (0.72, 0.25, 0.55), rot=(-3, -25, 4), faces=600, strength=0.26, seed=6),
    rock("pedestal_c", (1.25, 0.0, 0.3), (0.78, 0.27, 0.6), rot=(4, 40, -3), faces=600, strength=0.26, seed=7),
]

# --- Bake ambient occlusion into a vertex colour attribute (Cycles, CPU) -----
world = bake_ao(rocks)

# --- Optional preview render -------------------------------------------------
if PREVIEW:
    for obj in rocks:
        mat = obj.data.materials[0]
        nodes = mat.node_tree.nodes
        bsdf = nodes.get("Principled BSDF")
        attr = nodes.new("ShaderNodeVertexColor")
        attr.layer_name = "ao"
        mul = nodes.new("ShaderNodeMix")
        mul.data_type = "RGBA"
        mul.blend_type = "MULTIPLY"
        mul.inputs[0].default_value = 1.0
        mul.inputs[6].default_value = (0.16, 0.17, 0.2, 1)
        mat.node_tree.links.new(attr.outputs["Color"], mul.inputs[7])
        mat.node_tree.links.new(mul.outputs[2], bsdf.inputs["Base Color"])
        bsdf.inputs["Roughness"].default_value = 0.4
    world.color = (0.02, 0.02, 0.03)
    bpy.ops.object.light_add(type="AREA", location=to_blender((0, 6.5, -1.5)))
    key = bpy.context.active_object
    key.data.energy = 1400
    key.data.size = 5
    bpy.ops.object.light_add(type="POINT", location=to_blender((0, 1.25, 0.3)))
    bpy.context.active_object.data.energy = 150
    bpy.context.active_object.data.color = (0.75, 0.55, 1.0)
    bpy.ops.object.camera_add(location=to_blender((0, 1.6, 6.2)))
    cam = bpy.context.active_object
    cam.data.lens = 30
    cam.rotation_euler = (math.radians(86), 0, 0)
    scene.camera = cam
    scene.render.resolution_x = 960
    scene.render.resolution_y = 540
    scene.cycles.samples = 24
    scene.render.filepath = PREVIEW
    bpy.ops.render.render(write_still=True)

# --- Export --------------------------------------------------------------------
export_glb(rocks, OUT)
print("exported", OUT, {o.name: len(o.data.polygons) for o in rocks})
