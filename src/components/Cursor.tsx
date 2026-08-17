import { useEffect, useRef } from 'react'

/** Soft trailing ring cursor, like the original site's dream-cursor. */
export default function Cursor() {
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    const ring = ringRef.current!
    const dot = dotRef.current!
    let x = -100, y = -100, rx = -100, ry = -100
    let hovering = false
    let raf = 0

    const onMove = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      const t = e.target as HTMLElement
      hovering = !!t.closest('[data-hover]')
    }
    const loop = () => {
      raf = requestAnimationFrame(loop)
      rx += (x - rx) * 0.16
      ry += (y - ry) * 0.16
      const s = hovering ? 2.1 : 1
      ring.style.transform = `translate(${rx - 18}px, ${ry - 18}px) scale(${s})`
      dot.style.transform = `translate(${x - 2}px, ${y - 2}px)`
      ring.style.borderColor = hovering ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.55)'
    }
    window.addEventListener('pointermove', onMove)
    loop()
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="hidden md:block" aria-hidden>
      <div
        ref={ringRef}
        className="fixed top-0 left-0 z-[60] w-9 h-9 rounded-full border pointer-events-none transition-[border-color] duration-300"
        style={{ boxShadow: '0 0 12px rgba(255,255,255,0.25)' }}
      />
      <div ref={dotRef} className="fixed top-0 left-0 z-[60] w-1 h-1 rounded-full bg-white pointer-events-none" />
    </div>
  )
}
