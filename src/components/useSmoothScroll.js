import { useEffect } from 'react'
import Lenis from 'lenis'

let lenisInstance = null

export function scrollToTop() {
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { duration: 0.9 })
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

export default function useSmoothScroll(enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return undefined

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.1,
      touchMultiplier: 1.8,
    })
    lenisInstance = lenis

    let frame
    const raf = (time) => {
      lenis.raf(time)
      frame = window.requestAnimationFrame(raf)
    }
    frame = window.requestAnimationFrame(raf)

    return () => {
      window.cancelAnimationFrame(frame)
      lenis.destroy()
      lenisInstance = null
    }
  }, [enabled])
}