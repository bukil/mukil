import { useEffect, useRef } from 'react'
import { ASSEMBLY_PARTS, LEARNING_PARTS } from './experience-modes'
import { SCENE_ASSETS } from './scene-assets.mjs'
import {
  flightForChapter,
  sampleStoryValue,
  spacecraftShowcase,
  showcaseYaw
} from './scroll-motion.mjs'
import { STORY_CHAPTERS } from './story-chapters'
import styles from '../../styles/Daksha.module.css'

const clamp = value => Math.min(1, Math.max(0, value))

export default function DakshaPreview({ stateRef, controllerRef, onReady }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    if (!context) {
      onReady(false)
      return
    }
    const request = new AbortController()
    let frame = 0
    let redrawRequested = false
    let showcaseTimer = 0
    let mesh
    let rotation = 0
    let drag
    let firstFrame = true

    const draw = now => {
      frame = 0
      redrawRequested = false
      if (document.hidden) return
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (!width || !height) return
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      const state = stateRef.current
      const sample = key => sampleStoryValue(STORY_CHAPTERS, key, state.chapter)
      const mobile = width < 760
      const flight = flightForChapter(state.chapter, state.reducedMotion)
      const showcase = spacecraftShowcase(state.chapter)
      const yaw = showcaseYaw(showcase, now, state.reducedMotion)
      const angle =
        sample('ry') + rotation + flight.blend * Math.PI * 0.65 + yaw
      const pitch = sample('rx')
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)
      const cx = Math.cos(pitch)
      const sx = Math.sin(pitch)
      const zoom = 1 + showcase * (mobile ? 0.19 : 0.24)
      const scale = (Math.min(width, height) * sample('scale') * zoom) / 32
      const modePosition = Math.min(3.99999, (state.modeProgress || 0) * 4)
      const mode = Math.floor(modePosition)
      const local = modePosition - mode
      const parts = mode === 2 ? ASSEMBLY_PARTS : LEARNING_PARTS
      const step = Math.min(
        parts.length - 1,
        Math.floor(clamp((local - 0.06) / 0.8) * parts.length)
      )
      const assemblyProgress = clamp((local - 0.025) / 0.95)
      const assembling = state.interactive && mode === 2
      const focus = state.interactive && mode === 1 ? parts[step] : null
      const horizontalOffset = sample('x') * (mobile ? 0.08 : 0.14)
      const left =
        width *
        (0.5 + horizontalOffset * (1 - showcase * (mobile ? 0.9 : 0.15)))
      const top =
        height * (mobile ? 0.62 + showcase * 0.045 : 0.5) -
        sample('y') * scale * 2
      const triangles = mesh.triangles
      const vertices = mesh.positions
      const projected = mesh.projected
      for (let i = 0; i < vertices.length; i += 3) {
        const x = vertices[i] * cos + vertices[i + 2] * sin
        const depth = vertices[i + 2] * cos - vertices[i] * sin
        projected[i] = x * scale
        projected[i + 1] = (depth * sx - vertices[i + 1] * cx) * scale
        projected[i + 2] = depth * cx + vertices[i + 1] * sx
      }
      const explode = sample('explode')
      mesh.groups.forEach(group => {
        const spread = assembling
          ? 1 - clamp(assemblyProgress * 2 - group.order / parts.length)
          : focus
          ? group.name === focus
            ? 0.7
            : 0
          : explode
        group.x = group.direction * spread * scale * 7
        group.y = -spread * scale * (group.order - 3.5) * 2
      })
      const visible = mesh.visible
      visible.length = 0
      for (const triangle of triangles) {
        const { a, b, c } = triangle
        const x1 = projected[b] - projected[a]
        const y1 = projected[b + 1] - projected[a + 1]
        const x2 = projected[c] - projected[a]
        const y2 = projected[c + 1] - projected[a + 1]
        if (x1 * y2 - y1 * x2 >= 0) continue
        const z1 = (projected[b + 2] - projected[a + 2]) * scale
        const z2 = (projected[c + 2] - projected[a + 2]) * scale
        const nx = y1 * z2 - z1 * y2
        const ny = z1 * x2 - x1 * z2
        const nz = x1 * y2 - y1 * x2
        const light = (nx * -0.3 - ny * 0.6 - nz * 0.7) / Math.hypot(nx, ny, nz)
        triangle.shade = Math.round(clamp(0.55 + light * 0.45) * 15)
        triangle.depth = projected[a + 2] + projected[b + 2] + projected[c + 2]
        visible.push(triangle)
      }
      visible.sort((a, b) => a.depth - b.depth)
      context.clearRect(0, 0, width, height)
      for (const { a, b, c, group, shade } of visible) {
        const x = left + group.x
        const y = top + group.y
        const color = group.palette[shade]
        context.fillStyle = color
        context.strokeStyle = color
        context.globalAlpha = focus && group.name !== focus ? 0.4 : 1
        context.beginPath()
        context.moveTo(x + projected[a], y + projected[a + 1])
        context.lineTo(x + projected[b], y + projected[b + 1])
        context.lineTo(x + projected[c], y + projected[c + 1])
        context.closePath()
        context.fill()
        context.stroke()
      }
      context.globalAlpha = 1
      if (state.interactive) state.onStoryFrame?.({ mode, step })
      if (showcase > 0.001 && !state.reducedMotion && !showcaseTimer) {
        showcaseTimer = window.setTimeout(() => {
          showcaseTimer = 0
          invalidate()
        }, 42)
      }
      if (firstFrame) {
        firstFrame = false
        canvas.dataset.ready = 'true'
        onReady(true)
      }
    }

    const invalidate = () => {
      if (!mesh || document.hidden) return
      redrawRequested = true
      if (!stateRef.current.scrollClock && !frame)
        frame = requestAnimationFrame(draw)
    }
    const flush = () => {
      if (!redrawRequested) return
      if (frame) cancelAnimationFrame(frame)
      draw(performance.now())
    }
    controllerRef.current = { invalidate, flush }
    const observer = new ResizeObserver(invalidate)
    observer.observe(canvas)
    document.addEventListener('visibilitychange', invalidate)
    const startDrag = event => {
      if (event.button !== 0) return
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        rotation
      }
    }
    const moveDrag = event => {
      if (drag?.id !== event.pointerId) return
      const dx = event.clientX - drag.x
      if (
        event.pointerType === 'touch' &&
        Math.abs(event.clientY - drag.y) > Math.abs(dx)
      )
        return
      rotation = drag.rotation + dx * 0.008
      invalidate()
    }
    const keyDown = event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      rotation += event.key === 'ArrowLeft' ? -0.2 : 0.2
      invalidate()
    }
    const endDrag = () => {
      drag = null
    }
    canvas.addEventListener('pointerdown', startDrag)
    canvas.addEventListener('keydown', keyDown)
    window.addEventListener('pointermove', moveDrag)
    window.addEventListener('pointerup', endDrag)
    window.addEventListener('pointercancel', endDrag)

    fetch(SCENE_ASSETS.preview, { signal: request.signal })
      .then(response => {
        if (!response.ok) throw new Error('Daksha preview could not load')
        return response.json()
      })
      .then(({ positions, groups }) => {
        if (request.signal.aborted) return
        const triangles = []
        groups.forEach((group, i) => {
          group.order = Math.max(0, ASSEMBLY_PARTS.indexOf(group.name))
          group.direction = i % 2 ? 1 : -1
          const rgb =
            group.name === 'Solar arrays' ? [75, 129, 197] : [169, 198, 218]
          group.palette = Array.from(
            { length: 16 },
            (_, shade) =>
              `rgb(${rgb
                .map(channel => Math.round(channel * (0.34 + shade / 19)))
                .join()})`
          )
          for (let j = 0; j < group.faces.length; j += 3) {
            triangles.push({
              a: group.faces[j] * 3,
              b: group.faces[j + 1] * 3,
              c: group.faces[j + 2] * 3,
              group
            })
          }
        })
        mesh = {
          positions,
          groups,
          triangles,
          projected: new Float32Array(positions.length),
          visible: []
        }
        invalidate()
      })
      .catch(() => {
        if (!request.signal.aborted) onReady(false)
      })

    return () => {
      request.abort()
      cancelAnimationFrame(frame)
      window.clearTimeout(showcaseTimer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', invalidate)
      canvas.removeEventListener('pointerdown', startDrag)
      canvas.removeEventListener('keydown', keyDown)
      window.removeEventListener('pointermove', moveDrag)
      window.removeEventListener('pointerup', endDrag)
      window.removeEventListener('pointercancel', endDrag)
      controllerRef.current = null
    }
  }, [stateRef, controllerRef, onReady])

  return (
    <div className={`${styles.canvas} ${styles.previewCanvas}`}>
      <canvas
        ref={canvasRef}
        data-ready="false"
        role="group"
        tabIndex={0}
        aria-roledescription="3D viewer"
        aria-label="Daksha spacecraft. Drag or use the left and right arrow keys to rotate."
      />
    </div>
  )
}
