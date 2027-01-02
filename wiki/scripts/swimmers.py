"""Bake the two CC0 packs for the wiki. Blender 5.2.3, background, factory startup."""
import hashlib
import math
from pathlib import Path
import struct

import bpy

ROOT = Path(__file__).resolve().parents[2]
TARGET = ROOT / 'wiki/src/swimmers'
# Only the CC0 releases listed in Northern Seas docs/CREDITS and The White Whale README.
SOURCES = {
    'northern_seas/models/marine_flank.glb': {'flank': 'dolphin_adult', 'swept': 'dolphin_adult_swept'},
    'northern_seas/models/marine_grey.glb': {'grey': 'grey_seal_adult'},
    'northern_seas/models/marine_harbour.glb': {'harbour': 'harbour_seal_adult'},
    'white_whale/models/marine_crescents.glb': {'crescents': 'humpback_white'},
}
CLIPS = ('swim', 'glide', 'sprint')
FRAMES = 16


def topology(mesh):
    mesh.calc_loop_triangles()
    uv = mesh.uv_layers.active.data
    slots = {}
    indices = []
    for tri in mesh.loop_triangles:
        for i in tri.loops:
            u, v = uv[i].uv
            key = mesh.loops[i].vertex_index, round(u * 8192), round((1 - v) * 8192)
            indices.append(slots.setdefault(key, len(slots)))
    assert 0 < len(slots) < 65536
    return list(slots), indices


def sample(scene, arm, obj, slots, scale, frame, origin):
    scene.frame_set(math.floor(frame), subframe=frame % 1)
    deps = bpy.context.evaluated_depsgraph_get()
    body = obj.evaluated_get(deps)
    rig = arm.evaluated_get(deps)
    normal = body.matrix_world.to_3x3().inverted().transposed()

    def vertex(p, n=(0, 0, 0)):
        if origin is not None:
            p = p - origin
        return struct.pack('<6h', *(round(v * scale) for v in p), *(round(v * 32767) for v in n))

    out = bytearray()
    for i, _, _ in slots:
        v = body.data.vertices[i]
        out.extend(vertex(body.matrix_world @ v.co, (normal @ v.normal).normalized()))
    for bone in rig.pose.bones:
        # glTF stores joint origins. Blender invents tails on import.
        for p in ((bone.parent or bone).head, bone.head):
            out.extend(vertex(rig.matrix_world @ p))
    return out


def bake(scene, arm, obj, jpeg, *, clips=CLIPS, origin=None, span=None):
    slots, indices = topology(obj.data)
    scale = 32767 / (span or max(obj.dimensions))
    poses = bytearray()
    durations = []
    arm.animation_data.use_nla = False
    for name in clips:
        action = bpy.data.actions[name]
        arm.animation_data.action = action
        arm.animation_data.action_slot = action.slots[0]
        start, end = action.frame_range
        durations.append(round(1000 * (end - start) * scene.render.fps_base / scene.render.fps))
        frames = [sample(scene, arm, obj, slots, scale, start + (end - start) * i / FRAMES, origin)
                  for i in range(FRAMES)]
        assert len({bytes(f) for f in frames}) > FRAMES // 2, name
        poses.extend(b''.join(frames))
    data = bytearray(struct.pack('<4s7H', b'UTS1', len(slots), len(indices), len(arm.pose.bones),
                                 FRAMES, *durations))
    data.extend(struct.pack(f'<{len(indices)}H', *indices))
    for _, u, v in slots:
        data.extend(struct.pack('<hh', u, v))
    data.extend(poses)
    data.extend(jpeg)
    return data


def main():
    TARGET.mkdir(exist_ok=True)
    for path, variants in SOURCES.items():
        source = ROOT / 'mods' / path
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(source))
        scene = bpy.context.scene
        arm, = [o for o in scene.objects if o.type == 'ARMATURE']
        image, = [i for i in bpy.data.images if i.colorspace_settings.name == 'sRGB' and i.packed_file]
        jpeg = image.packed_file.data
        assert jpeg.startswith(b'\xff\xd8')
        for label, mesh in variants.items():
            data = bake(scene, arm, scene.objects[mesh + '_lod1'], jpeg)
            print(label, len(data), hashlib.sha256(data).hexdigest())
            (TARGET / (label + '.bin')).write_bytes(data)


if __name__ == '__main__':
    main()
