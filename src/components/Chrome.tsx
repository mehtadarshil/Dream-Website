import { scenes } from '../data/scenes'
import ScrambleText from './ScrambleText'

interface Props {
  index: number
  soundOn: boolean
  onToggleSound: () => void
  onOpenMenu: () => void
  onDot: (i: number) => void
  visible: boolean
}

/** Fixed interface: logo, menu button, sound toggle, tickets CTA, progress rail. */
export default function Chrome({ index, soundOn, onToggleSound, onOpenMenu, onDot, visible }: Props) {
  return (
    <div
      className={`pointer-events-none fixed inset-0 z-30 transition-opacity duration-1000 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* logo */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 text-center select-none">
        <div className="font-logo text-[10px] tracking-[0.55em] indent-[0.55em] opacity-90">
          HOUSE OF
        </div>
        <div
          className="font-logo text-[26px] leading-none tracking-[0.18em] indent-[0.18em] text-dream-shadow"
          style={{ textShadow: '0 0 18px rgba(255,255,255,.35)' }}
        >
          D<span className="inline-block -rotate-6 translate-y-[1px]">R</span>EAMERS
        </div>
        <div className="font-logo text-[8px] tracking-[0.7em] indent-[0.7em] mt-1 opacity-80">
          LONDON
        </div>
      </div>

      {/* menu */}
      <button
        onClick={onOpenMenu}
        data-hover
        className="pointer-events-auto absolute top-6 right-8 w-[72px] h-[72px] rounded-full border border-white/50 flex items-center justify-center microcopy !text-[9px] transition-all duration-500 hover:bg-white hover:text-[#4a2440] hover:scale-105"
        aria-label="Open menu"
      >
        Menu
      </button>

      {/* sound toggle */}
      <button
        onClick={onToggleSound}
        data-hover
        className="pointer-events-auto absolute bottom-7 left-8 flex items-center gap-3 microcopy opacity-90 hover:opacity-100 transition-opacity"
        aria-label="Toggle sound"
      >
        <span className={`eq ${soundOn ? 'on' : ''}`}>
          <i /><i /><i /><i />
        </span>
        Sound
      </button>

      {/* tickets */}
      <a
        data-hover
        className="ornate-btn pointer-events-auto absolute bottom-6 right-8 cursor-pointer"
        href="#tickets"
        onClick={(e) => e.preventDefault()}
      >
        <span>Tickets</span>
      </a>

      {/* progress rail */}
      <div className="pointer-events-auto absolute bottom-9 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3">
        <div className="microcopy !text-[9px] opacity-90 h-4">
          <ScrambleText text={scenes[index].navLabel} playKey={index} duration={600} />
        </div>
        <div className="relative flex items-center w-[240px] justify-between">
          <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-white/40" />
          {scenes.map((s, i) => (
            <button
              key={s.id}
              data-hover
              onClick={() => onDot(i)}
              aria-label={`Go to ${s.navLabel}`}
              className={`relative z-10 w-2 h-2 rounded-full border transition-all duration-500 ${
                i === index ? 'bg-white border-white scale-110' : 'bg-white/20 border-white/50 hover:bg-white/60'
              }`}
            />
          ))}
          {/* travelling star */}
          <svg
            viewBox="0 0 24 24"
            className="spin-slow absolute z-10 top-1/2 -translate-y-1/2 -ml-[9px] transition-all duration-[1200ms]"
            style={{
              width: 18,
              height: 18,
              left: `${(index / (scenes.length - 1)) * 100}%`,
              transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)',
            }}
          >
            <path
              fill="#fff"
              d="M12 0l2.2 7.6L22 5.6l-5.4 6.4L22 18.4l-7.8-2L12 24l-2.2-7.6L2 18.4l5.4-6.4L2 5.6l7.8 2z"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}
