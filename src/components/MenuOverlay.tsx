import { useEffect, useState } from 'react'
import { scenes } from '../data/scenes'

interface Props {
  open: boolean
  index: number
  onClose: () => void
  onNavigate: (i: number) => void
}

/** Full-screen dream-menu overlay with staggered serif links. */
export default function MenuOverlay({ open, index, onClose, onNavigate }: Props) {
  const [render, setRender] = useState(open)

  useEffect(() => {
    if (open) setRender(true)
    else {
      const t = setTimeout(() => setRender(false), 700)
      return () => clearTimeout(t)
    }
  }, [open])

  if (!render) return null

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col transition-all duration-700 ${
        open ? 'opacity-100 backdrop-blur-xl' : 'opacity-0 backdrop-blur-none'
      }`}
      style={{
        background:
          'linear-gradient(160deg, rgba(58,20,52,0.82) 0%, rgba(122,48,98,0.78) 45%, rgba(40,24,74,0.85) 100%)',
      }}
    >
      <button
        data-hover
        onClick={onClose}
        aria-label="Close menu"
        className="absolute top-6 right-8 w-[72px] h-[72px] rounded-full border border-white/60 flex items-center justify-center microcopy !text-[9px] transition-all duration-500 hover:bg-white hover:text-[#4a2440]"
      >
        Close
      </button>

      <nav className="flex-1 flex flex-col justify-center pl-[8vw] gap-2">
        {scenes.map((s, i) => (
          <button
            key={s.id}
            data-hover
            onClick={() => {
              onNavigate(i)
              onClose()
            }}
            className="group text-left w-fit"
            style={{
              transition: 'opacity .6s ease, transform .6s cubic-bezier(0.22,1,0.36,1)',
              transitionDelay: open ? `${0.08 + i * 0.07}s` : '0s',
              opacity: open ? 1 : 0,
              transform: open ? 'translateY(0)' : 'translateY(30px)',
            }}
          >
            <span className="microcopy !text-[10px] opacity-60 mr-6 align-middle">
              0{i + 1}
            </span>
            <span
              className={`menu-link font-display uppercase align-middle ${
                i === index ? 'italic opacity-100' : 'opacity-75 group-hover:opacity-100'
              }`}
              style={{ fontSize: 'clamp(28px, 4.6vw, 64px)', lineHeight: 1.15 }}
            >
              {s.navLabel === 'Homepage' ? 'Homepage' : s.title.join(' ')}
            </span>
          </button>
        ))}
      </nav>

      <div className="pb-10 pl-[8vw] microcopy !text-[9px] opacity-60">
        House of Dreamers — London · An emotional journey through 16 immersive installations
      </div>
    </div>
  )
}
