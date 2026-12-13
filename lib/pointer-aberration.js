export function bindPointerAberration(section, motion, onChange) {
  let previous
  let lastMove = 0
  let lastFrame = 0
  let frame = 0
  let target = 0
  let strength = 0

  function draw(now) {
    const dt = Math.min(64, now - lastFrame)
    lastFrame = now
    if (now - lastMove > 70) target = 0
    strength += (target - strength) * (1 - Math.exp(-dt / (target > strength ? 45 : 180)))
    if (target === 0 && strength < .003) strength = 0
    onChange(strength, previous)
    frame = strength || target ? requestAnimationFrame(draw) : 0
  }

  function move(event) {
    if (event.pointerType !== 'mouse' || motion.matches) return
    const now = performance.now()
    if (previous && now - lastMove < 180) {
      const distance = Math.hypot(event.clientX - previous.x, event.clientY - previous.y)
      target = Math.min(1, distance / Math.max(1, now - lastMove) / 1.5)
      if (!frame) {
        lastFrame = now
        frame = requestAnimationFrame(draw)
      }
    }
    previous = { x: event.clientX, y: event.clientY }
    lastMove = now
  }

  function reset() {
    previous = null
    target = 0
  }

  section.addEventListener('pointermove', move, { passive: true })
  section.addEventListener('pointerleave', reset)
  window.addEventListener('blur', reset)
  return () => {
    cancelAnimationFrame(frame)
    section.removeEventListener('pointermove', move)
    section.removeEventListener('pointerleave', reset)
    window.removeEventListener('blur', reset)
  }
}
