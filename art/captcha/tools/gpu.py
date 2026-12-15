# Cycles를 GPU(CUDA)로: 각 Blender 스크립트 앞에 exec
import bpy
def use_gpu(scene):
  try:
    pr = bpy.context.preferences.addons['cycles'].preferences
    pr.compute_device_type = 'CUDA'; pr.get_devices()
    n = 0
    for d in pr.devices:
      d.use = d.type == 'CUDA'; n += d.use
    if n: scene.cycles.device = 'GPU'; return True
  except Exception as e: print('GPU 실패', e)
  return False
