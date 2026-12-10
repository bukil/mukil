import { useEffect } from 'react'
import { useRouter } from 'next/router'

const firstDestinations = ['/works', '/daksha-in-orbit', '/usbee']

export default function usePortfolioPrefetch() {
  const router = useRouter()
  useEffect(() => {
    const connection = navigator.connection
    if (connection?.saveData || ['slow-2g', '2g'].includes(connection?.effectiveType))
      return

    let disposed = false
    let cancelIdle
    const destinations = [...firstDestinations]
    const schedule = () => {
      if (disposed || !destinations.length) return
      const warm = async () => {
        if (disposed) return
        await router.prefetch(destinations.shift()).catch(() => {})
        schedule()
      }
      if ('requestIdleCallback' in window) {
        const id = window.requestIdleCallback(warm, { timeout: 1500 })
        cancelIdle = () => window.cancelIdleCallback(id)
      } else {
        const id = window.setTimeout(warm, 240)
        cancelIdle = () => window.clearTimeout(id)
      }
    }

    if (document.readyState === 'complete') schedule()
    else window.addEventListener('load', schedule, { once: true })
    return () => {
      disposed = true
      window.removeEventListener('load', schedule)
      cancelIdle?.()
    }
  }, [router])
}
