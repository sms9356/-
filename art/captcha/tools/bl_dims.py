import bpy, sys, os, mathutils
HERE = os.path.dirname(os.path.abspath(__file__))
for mid in sys.argv[sys.argv.index('--') + 1:]:
  for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
  base, *rules = mid.split('/'); d = os.path.join(HERE, 'ph', 'models', base); gl = [f for f in os.listdir(d) if f.endswith('.gltf')][0]
  bpy.ops.import_scene.gltf(filepath=os.path.join(d, gl)); bpy.context.view_layer.update()
  ms = [o for o in bpy.data.objects if o.type == 'MESH' and not any((r[1:] in o.name) if r.startswith('!') else (r not in o.name) for r in rules)]
  pts = [o.matrix_world @ mathutils.Vector(c) for o in ms for c in o.bound_box]
  print('DIM', mid, round(max(p.x for p in pts) - min(p.x for p in pts), 2), round(max(p.y for p in pts) - min(p.y for p in pts), 2), round(max(p.z for p in pts) - min(p.z for p in pts), 2), [o.name for o in ms][:8], flush=True)
