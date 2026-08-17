import { useEffect, useRef, useState } from 'react'

/** Percentage preloader tied to real texture loading, wiped away with a clip-path reveal. */
export default function Preloader({
  progress,
  onDone,
}: {
  progress: number // 0..1 asset progress
  onDone: () => void
}) {
  const [display, setDisplay] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const doneRef = useRef(false)

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(now - last, 500)
      last = now
      setDisplay((d) => {
        const target = Math.round(progress * 100)
        // ~0.09% per ms → 0→100 in about 1.1s, regardless of frame rate
        return Math.min(d + dt * 0.09, target)
      })
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [progress])

  useEffect(() => {
    if (display >= 100 && !doneRef.current) {
      doneRef.current = true
      setLeaving(true)
      const t = setTimeout(onDone, 1200)
      return () => clearTimeout(t)
    }
  }, [display, onDone])

  return (
    <div
      className={`preloader-wipe ${leaving ? 'done' : ''} fixed inset-0 z-[70] flex flex-col items-center justify-center`}
      style={{ background: 'linear-gradient(170deg, #2b1230 0%, #5c2750 55%, #c98bb0 130%)' }}
    >
      <div className="font-logo text-[11px] tracking-[0.55em] indent-[0.55em] opacity-90">HOUSE OF</div>
      <div className="font-logo text-3xl tracking-[0.18em] indent-[0.18em] mt-1">DREAMERS</div>
      <div className="font-logo text-[8px] tracking-[0.7em] indent-[0.7em] mt-1 opacity-80">LONDON</div>
      <div className="microcopy !text-[10px] mt-10 tabular-nums opacity-80">{Math.round(display)}%</div>
      <div className="w-40 h-px bg-white/25 mt-3 overflow-hidden">
        <div className="h-full bg-white transition-[width] duration-300" style={{ width: `${display}%` }} />
      </div>
    </div>
  )
}
