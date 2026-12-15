import bpy, sys, os, mathutils
HERE = os.path.dirname(os.path.abspath(__file__))
for mid in sys.argv[sys.argv.index('--') + 1:]:
  for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
  d = os.path.join(HERE, 'ph', 'models', mid); gl = [f for f in os.listdir(d) if f.endswith('.gltf')][0]
  bpy.ops.import_scene.gltf(filepath=os.path.join(d, gl)); bpy.context.view_layer.update()
  out = []
  for o in bpy.data.objects:
    if o.type != 'MESH': continue
    pts = [o.matrix_world @ mathutils.Vector(c) for c in o.bound_box]
    mn = [min(p[i] for p in pts) for i in range(3)]; mx = [max(p[i] for p in pts) for i in range(3)]
    out.append(f"{o.name}[{','.join(f'{a:.2f}' for a in mn)}..{','.join(f'{a:.2f}' for a in mx)}]")
  print('M', mid, ' | '.join(out), flush=True)
