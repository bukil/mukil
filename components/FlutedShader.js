import { useEffect, useRef } from 'react'
import { bindPointerAberration } from '../lib/pointer-aberration'

const panelPreset = {
  components: [
    { id: 'pearl', type: 'Swirl', props: { colorA: '#777d9a', colorB: '#f5ddc7', detail: 1.6 } },
    { id: 'ribs', type: 'FlutedGlass', props: { angle: 0, frequency: 20, refraction: 3, aberration: .45, shape: 'rounded', softness: .6 } }
  ]
}

// A visually neutral positive value keeps the RGB sampling path compiled between gestures.
const restingAberration = 0.0001

const landingPreset = {
  components: [
    { id: 'swirl', type: 'Swirl', props: { colorA: '#ffffff', colorB: '#f0f0f5', detail: 1.5 } },
    {
      id: 'flow', type: 'ChromaFlow',
      props: {
        baseColor: '#ffffff', downColor: '#4642ff', leftColor: '#56c2fc',
        radius: 4, rightColor: '#5b4fff', upColor: '#7f66ff'
      }
    },
    {
      id: 'glass', type: 'FlutedGlass',
      props: {
        aberration: restingAberration, angle: 30, frequency: 8, lightAngle: -90,
        refraction: 4, shape: 'rounded', softness: 1
      }
    }
  ]
}

const symbolsPalette = {
  swirl: { colorA: '#fcfaf1', colorB: '#e3f2eb' },
  flow: {
    baseColor: '#f6f4ea', downColor: '#58ac95', leftColor: '#195cdb',
    rightColor: '#0d986e', upColor: '#80b6cf'
  }
}

function withLandingPalette(palette) {
  return {
    components: landingPreset.components.map(component => ({
      ...component,
      props: { ...component.props, ...palette[component.id] }
    }))
  }
}

const symbolsPreset = withLandingPalette(symbolsPalette)
const guidelinePreset = withLandingPalette({
  swirl: { colorA: '#fff9f0', colorB: '#e9ecff' },
  flow: {
    baseColor: '#fff5ee', downColor: '#f4a28d', leftColor: '#7fa9f5',
    rightColor: '#ffc692', upColor: '#b6a4e9'
  }
})

const workflowPreset = withLandingPalette({
  swirl: { colorA: '#243e36', colorB: '#172923' },
  flow: {
    baseColor: '#20342e', downColor: '#94512d', leftColor: '#426458',
    rightColor: '#75492d', upColor: '#385449'
  }
})

export default function FlutedShader({ landing = false, symbols = false, wireframe = false, workflow = false, redrawRef }) {
  const preset = workflow ? workflowPreset : symbols ? (wireframe ? guidelinePreset : symbolsPreset) : landing ? landingPreset : panelPreset
  return <ShaderCanvas preset={preset} interactive={landing || symbols || workflow} symbols={symbols && !workflow} redrawRef={redrawRef} />
}

export function ShaderCanvas({ preset, interactive = false, symbols = false, redrawRef }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!navigator.gpu || motion.matches) return
    let disposed = false
    let shader
    let removeMouseListener
    let glass
    let visible = false
    let started = false
    const syncPlayback = () => {
      if (visible && !document.hidden) shader?.resume()
      else shader?.pause()
    }
    const observer = new IntersectionObserver(async ([entry]) => {
      visible = entry.isIntersecting
      syncPlayback()
      if (!visible || started) return
      started = true
      try {
        const adapter = await navigator.gpu.requestAdapter()
        if (disposed || !adapter || adapter.isFallbackAdapter || adapter.info?.isFallbackAdapter) return
        const [{ createShader }, effect] = await Promise.all([
          import('shaders/js'),
          symbols ? import('../lib/apple-symbol-glass') : null
        ])
        if (disposed) return
        const target = canvas.closest('[data-shader-interaction], section')
        const composition = effect ? {
          ...preset,
          components: [{ id: effect.glassId, type: effect.glassEffect.name, children: preset.components }]
        } : preset
        shader = await createShader(canvas, composition, {
          components: effect ? [effect.glassEffect] : undefined,
          disableTelemetry: true,
          onReady: () => {
            if (disposed) return
            canvas.style.opacity = '1'
            if (effect && target) target.dataset.refractiveGlass = ''
          },
          onError: () => {
            canvas.style.opacity = '0'
            if (effect && target) delete target.dataset.refractiveGlass
          }
        })
        if (disposed) shader.destroy()
        else {
          syncPlayback()
          if (target && !shader.getFailureReason()) {
            if (effect) {
              glass = effect.trackSymbolGlass(target, shader)
              if (redrawRef) redrawRef.current = glass.requestDraw
            }
            if (interactive) {
              removeMouseListener = bindPointerAberration(target, motion, strength => {
                shader.update('glass', { aberration: Math.max(restingAberration, strength) })
              })
            }
          }
        }
      } catch {
        canvas.style.opacity = '0'
      }
    }, { rootMargin: '150px' })
    observer.observe(canvas)
    document.addEventListener('visibilitychange', syncPlayback)
    return () => {
      disposed = true
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncPlayback)
      removeMouseListener?.()
      glass?.dispose()
      if (symbols) {
        const target = canvas.closest('[data-shader-interaction], section')
        if (target) delete target.dataset.refractiveGlass
        if (redrawRef) redrawRef.current = null
      }
      shader?.destroy()
    }
  }, [preset, interactive, symbols, redrawRef])
  return <canvas ref={ref} aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block', opacity: 0 }} />
}
