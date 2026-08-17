import { useCallback, useEffect, useRef, useState } from 'react'
import normalizeWheel from 'normalize-wheel'
import SceneCanvas, { type SceneCanvasHandle } from './components/SceneCanvas'
import Chrome from './components/Chrome'
import SceneContent from './components/SceneContent'
import MenuOverlay from './components/MenuOverlay'
import Cursor from './components/Cursor'
import Preloader from './components/Preloader'
import Sparkles from './components/Sparkles'
import Butterflies from './components/Butterflies'
import IntroScreen from './components/IntroScreen'
import { scenes } from './data/scenes'

const LOCK_MS = 1700
const START_INDEX = 3 // land on Homepage, like the original intro → homepage flow

export default function App() {
  const [index, setIndex] = useState(START_INDEX)
  const [ready, setReady] = useState(false)
  const [entered, setEntered] = useState(false)
  const [loadProgress, setLoadProgress] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [soundOn, setSoundOn] = useState(false)

  const canvasRef = useRef<SceneCanvasHandle>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const indexRef = useRef(START_INDEX)
  const lockRef = useRef(false)
  const menuOpenRef = useRef(false)
  const readyRef = useRef(false)
  const enteredRef = useRef(false)

  indexRef.current = index
  menuOpenRef.current = menuOpen
  readyRef.current = ready
  enteredRef.current = entered

  // ── music ──────────────────────────────────────────────────
  const startMusic = useCallback(() => {
    if (!audioRef.current) {
      const a = new Audio('audio/ambient.mp3')
      a.loop = true
      a.volume = 0.5
      audioRef.current = a
    }
    const a = audioRef.current
    if (a.paused) {
      a.play().then(() => setSoundOn(true)).catch(() => {})
    }
  }, [])

  // first click anywhere on the site starts the music immediately
  useEffect(() => {
    const kick = () => startMusic()
    window.addEventListener('pointerdown', kick, { once: true })
    return () => window.removeEventListener('pointerdown', kick)
  }, [startMusic])

  const toggleSound = useCallback(() => {
    const a = audioRef.current
    if (!a || a.paused) {
      startMusic()
    } else {
      a.pause()
      setSoundOn(false)
    }
  }, [startMusic])

  const goTo = useCallback((next: number) => {
    // infinite loop: scrolling past the last scene wraps to the first (and vice versa)
    const wrapped = ((next % scenes.length) + scenes.length) % scenes.length
    if (lockRef.current || wrapped === indexRef.current || !readyRef.current || !enteredRef.current) return
    lockRef.current = true
    canvasRef.current?.goTo(wrapped)
    setIndex(wrapped)
    setTimeout(() => {
      lockRef.current = false
    }, LOCK_MS)
  }, [])

  // ── scroll-jacking: wheel / touch / keyboard ───────────────
  useEffect(() => {
    let acc = 0
    let accReset: ReturnType<typeof setTimeout> | null = null

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      if (menuOpenRef.current || !enteredRef.current) return
      const n = normalizeWheel(e)
      acc += n.pixelY
      if (accReset) clearTimeout(accReset)
      accReset = setTimeout(() => (acc = 0), 250)
      if (Math.abs(acc) > 60) {
        goTo(indexRef.current + (acc > 0 ? 1 : -1))
        acc = 0
      }
    }

    let touchY = 0
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY
    }
    const onTouchMove = (e: TouchEvent) => {
      if (menuOpenRef.current || !enteredRef.current) return
      const dy = touchY - e.touches[0].clientY
      if (Math.abs(dy) > 70) {
        goTo(indexRef.current + (dy > 0 ? 1 : -1))
        touchY = e.touches[0].clientY
      }
      e.preventDefault()
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault()
        goTo(indexRef.current + 1)
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        goTo(indexRef.current - 1)
      } else if (e.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('keydown', onKey)
    }
  }, [goTo])

  const scene = scenes[index]

  return (
    <div className="relative h-full w-full overflow-hidden text-[#fff7fb]">
      {/* WebGL dream scenes */}
      <SceneCanvas
        ref={canvasRef}
        images={scenes.map((s) => s.image)}
        disp="scenes/disp.jpg"
        motion={scenes.map((s) => ({ drift: s.drift, horizon: s.horizon }))}
        initialIndex={START_INDEX}
        onLoadProgress={setLoadProgress}
        onReady={() => {}}
      />

      {/* floating sparkles + butterflies */}
      {entered && <Sparkles color={scene.spark} seedKey={scene.id} />}
      {entered && <Butterflies seedKey={scene.id} />}

      {/* scene copy */}
      {entered && <SceneContent scene={scene} playKey={index} active />}

      {/* fixed chrome */}
      <Chrome
        index={index}
        soundOn={soundOn}
        onToggleSound={toggleSound}
        onOpenMenu={() => setMenuOpen(true)}
        onDot={goTo}
        visible={entered}
      />

      <MenuOverlay
        open={menuOpen}
        index={index}
        onClose={() => setMenuOpen(false)}
        onNavigate={goTo}
      />

      {/* intro gate */}
      {ready && (
        <IntroScreen
          visible={!entered}
          onEnter={() => {
            startMusic()
            setEntered(true)
          }}
        />
      )}

      <Cursor />

      {!ready && <Preloader progress={loadProgress} onDone={() => setReady(true)} />}
    </div>
  )
}
