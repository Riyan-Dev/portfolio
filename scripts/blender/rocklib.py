"""
Shared helpers for the Blender (bpy) rock scripts: a faceted procedural rock,
an ambient-occlusion bake into vertex colours, and a GLB export.
Scene coordinates are Y-up like three.js; to_blender() converts.
"""
import math

import bpy


def noise_texture(name, kind, size, **kw):
    tex = bpy.data.textures.new(name, kind)
    tex.noise_scale = size
    for k, v in kw.items():
        setattr(tex, k, v)
    return tex


def to_blender(v):
    """Scene coordinates are Y-up (like three.js); Blender is Z-up. (x, y, z) -> (x, -z, y)."""
    return (v[0], -v[2], v[1])


def rock(name, loc, scale, rot=(0, 0, 0), detail=4, faces=2000, strength=0.32, seed=0):
    """A faceted rock: icosphere → voronoi cells (big shape) → F2-F1 cracks → grain →
    collapse decimate → planar dissolve into flat facets, sharp at big angles.
    loc, scale and rot (degrees) are given in Y-up scene coordinates."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=detail, radius=1, location=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (scale[0], scale[2], scale[1])

    shape = obj.modifiers.new("shape", "DISPLACE")
    shape.texture = noise_texture(f"{name}-shape", "VORONOI", 0.7 + 0.12 * (seed % 4), distance_metric="DISTANCE", noise_intensity=1.3)
    shape.strength = strength
    shape.mid_level = 0.55
    shape.texture_coords = "LOCAL"

    cracks = obj.modifiers.new("cracks", "DISPLACE")
    cracks.texture = noise_texture(f"{name}-cracks", "VORONOI", 0.28, weight_1=-1.0, weight_2=1.0, noise_intensity=2.0)
    cracks.strength = strength * 0.35
    cracks.mid_level = 0.2
    cracks.texture_coords = "LOCAL"

    grain = obj.modifiers.new("grain", "DISPLACE")
    grain.texture = noise_texture(f"{name}-grain", "CLOUDS", 0.1, noise_depth=2)
    grain.strength = strength * 0.08
    grain.texture_coords = "LOCAL"

    collapse = obj.modifiers.new("collapse", "DECIMATE")
    collapse.ratio = min(1.0, (faces * 1.6) / max(1, len(obj.data.polygons)))
    planar = obj.modifiers.new("facets", "DECIMATE")
    planar.decimate_type = "DISSOLVE"
    planar.angle_limit = math.radians(7)

    bpy.ops.object.convert(target="MESH")  # apply the stack
    tri = obj.modifiers.new("tri", "TRIANGULATE")
    bpy.ops.object.convert(target="MESH")
    obj.location = to_blender(loc)
    obj.rotation_euler = [math.radians(rot[0]), math.radians(-rot[2]), math.radians(rot[1])]
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.ops.object.shade_auto_smooth(angle=math.radians(22))
    return obj


def bake_ao(rocks, samples=48):
    """Bake ambient occlusion into a vertex colour attribute "ao" (Cycles, CPU)."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    world = bpy.data.worlds.new("w")
    world.color = (1, 1, 1)
    scene.world = world
    for obj in rocks:
        attr = obj.data.color_attributes.new("ao", "FLOAT_COLOR", "POINT")
        obj.data.color_attributes.active_color = attr
        mat = bpy.data.materials.new(f"{obj.name}-mat")
        mat.use_nodes = True
        obj.data.materials.append(mat)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in rocks:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = rocks[0]
    bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")
    return world


def export_glb(objects, out):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=out,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_materials="NONE",
        export_vertex_color="ACTIVE",
        export_normals=True,
        export_texcoords=False,
    )
