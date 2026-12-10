import { useEffect, useState } from 'react'

// Board dimensions change with layout, not with scroll. Cache them between
// resizes so scrolling the gallery does no per-board geometry reads.
export default function useActiveBoard(itemRefs) {
  const [active, setActive] = useState(0)
  useEffect(() => {
    let disposed = false
    let selected = 0
    let frame = 0
    let dirty = true
    let bounds = []
    const tick = () => {
      frame = 0
      const y = window.scrollY
      const viewport = window.innerHeight
      if (dirty) {
        dirty = false
        bounds = itemRefs.current.flatMap((element, index) => {
          if (!element) return []
          const { top, height } = element.getBoundingClientRect()
          return [{ index, top: top + y, height }]
        })
      }
      let closest = selected
      let distance = Infinity
      let visible = false
      for (const item of bounds) {
        const top = item.top - y
        const shown = Math.max(0, Math.min(top + item.height, viewport) - Math.max(top, 0))
        const intersects = item.height > 0 && shown / item.height > 0.05
        const gap = Math.abs(top + (item.height - viewport) / 2)
        if ((intersects && !visible) || (intersects === visible && gap < distance)) {
          visible = intersects
          closest = item.index
          distance = gap
        }
      }
      if (closest !== selected) {
        selected = closest
        setActive(closest)
      }
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const measure = () => {
      dirty = true
      queue()
    }
    const observer = new ResizeObserver(measure)
    const gallery = itemRefs.current.find(Boolean)?.parentElement
    if (gallery) observer.observe(gallery)
    for (const element of itemRefs.current) if (element) observer.observe(element)
    document.fonts.ready.then(() => {
      if (!disposed) measure()
    })
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', measure)
    queue()
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', measure)
    }
  }, [itemRefs])
  return active
}
