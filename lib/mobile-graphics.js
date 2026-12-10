export function prefersLightweightGraphics() {
  return navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4 ||
    window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
}

let acceleratedWebGL
export function hasAcceleratedWebGL() {
  if (acceleratedWebGL === undefined) {
    try {
      const context = document.createElement('canvas').getContext('webgl2', {
        failIfMajorPerformanceCaveat: true
      })
      acceleratedWebGL = Boolean(context)
      context?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      acceleratedWebGL = false
    }
  }
  return acceleratedWebGL
}

export function supportsDakshaEffects() {
  let gl
  try {
    gl = document.createElement('canvas').getContext('webgl2', {
      failIfMajorPerformanceCaveat: true,
      powerPreference: 'high-performance'
    })
    return Boolean(gl?.getExtension('EXT_color_buffer_float'))
  } catch {
    return false
  } finally {
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
