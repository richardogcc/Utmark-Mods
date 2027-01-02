"""Bake three CC0 full body gestures on the player's reference rig. Blender 5.2.3."""
from hashlib import sha256
from pathlib import Path
import sys
import tempfile

import bpy
from mathutils import Vector

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from swimmers import ROOT, bake

# Each swatch is linear RGB. A small palette keeps the study independent of game textures.
SWATCHES = [
    ('Body.', (.53, .28, .15)), ('Body_forearm.', (.53, .28, .15)), ('Eyes.', (.14, .065, .035)),
    ('Eyebrows.', (.058, .026, .016)), ('beard_full.', (.082, .041, .023)),
    ('hair_tied_back.', (.09, .052, .023)), ('bottom_straight.', (.09, .065, .053)),
    ('feet_ankle_boots.', (.12, .054, .03)), ('top_short_belted.M_Wool_dyeP', (.07, .24, .21)),
    ('top_short_belted.M_Wool_dyeD', (.54, .38, .19)), ('top_short_belted.M_Bronze', (.58, .32, .09)),
    ('top_short_belted.M_Leather', (.13, .065, .03)),
]


def palette():
    width = 32 * len(SWATCHES)
    img = bpy.data.images.new('swatches', width, 16, alpha=False)
    img.pixels[:] = [v for _, rgb in SWATCHES for _ in range(32) for v in (*rgb, 1)] * 16
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / 'colours.jpg'
        img.filepath_raw = str(path)
        img.file_format = 'JPEG'
        img.save()
        return path.read_bytes()


def load(file, digest):
    if sha256(file.read_bytes()).hexdigest() != digest:
        raise ValueError(f'Check provenance of {file.name} before rebaking')
    bpy.ops.import_scene.gltf(filepath=str(file))
    arm, = [o for o in bpy.context.selected_objects if o.type == 'ARMATURE']
    return arm


def dress(arm):
    view = bpy.context.view_layer
    pieces = []
    # Apply the reduction in bind pose. Keep skin weights and original joint hierarchy.
    arm.data.pose_position = 'REST'
    for i, (prefix, _) in enumerate(SWATCHES):
        matches = [o for o in arm.children if o.type == 'MESH' and o.name.startswith(prefix)]
        assert matches, prefix
        for obj in matches:
            view.objects.active = obj
            mod = obj.modifiers.new('Study', 'DECIMATE')
            mod.ratio = .24
            bpy.ops.object.modifier_move_to_index(modifier=mod.name, index=0)
            bpy.ops.object.modifier_apply(modifier=mod.name)
            for loop in obj.data.uv_layers.active.data:
                loop.uv = ((i + .5) / len(SWATCHES), .5)
            pieces.append(obj)
    bpy.ops.object.select_all(action='DESELECT')
    for obj in pieces:
        obj.select_set(True)
    view.objects.active = pieces[0]
    bpy.ops.object.join()
    arm.data.pose_position = 'POSE'
    view.update()
    return view.objects.active


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    avatar = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
    arm = load(avatar, '6ec43fea1dca51f068b4c279c11e8e7aa884a8ccad9f3789d9a29a0e766c396e')
    source = load(ROOT / 'mods/viking_gestures/animations/gestures.glb',
                  '04cdc1c79bd4fbb3a4e936a5f4757b74b76f0a5c9c93a12877370a914b7aa9ab')
    def hierarchy(rig):
        return {b.name: b.parent.name if b.parent else None for b in rig.data.bones}
    assert len(arm.data.bones) == 65 and hierarchy(arm) == hierarchy(source)
    model = dress(arm)
    data = bake(bpy.context.scene, arm, model, palette(), clips=('bow', 'cheer', 'jig'),
                origin=Vector((0, 0, 1.0)), span=2.2)
    assert len(data) < 4_000_000
    print(len(data), sha256(data).hexdigest())
    (ROOT / 'wiki/src/gestures.bin').write_bytes(data)


if __name__ == '__main__':
    main()
