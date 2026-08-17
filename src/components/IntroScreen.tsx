import { useState } from 'react'

/**
 * Intro gate: an iridescent art-deco arched wall over the living cloud scene,
 * with "ARE YOU READY TO DREAM?" and an Enter button (glowing orb on hover).
 */
export default function IntroScreen({ visible, onEnter }: { visible: boolean; onEnter: () => void }) {
  const [leaving, setLeaving] = useState(false)
  const [gone, setGone] = useState(false)

  const handleEnter = () => {
    if (leaving) return
    setLeaving(true)
    onEnter()
    setTimeout(() => setGone(true), 1400)
  }

  if ((!visible && !leaving) || gone) return null

  return (
    <div
      className={`intro-exit ${leaving ? 'leaving pointer-events-none' : ''} fixed inset-0 z-40 flex items-center justify-center`}
    >
      {/* arched wall — scene shows through the openings */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6d8e6" />
            <stop offset="0.55" stopColor="#eec6da" />
            <stop offset="1" stopColor="#d9a8c6" />
          </linearGradient>
          <linearGradient id="irid" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffd9ec" />
            <stop offset="0.35" stopColor="#c9b8f0" />
            <stop offset="0.7" stopColor="#a8e6e0" />
            <stop offset="1" stopColor="#ffc2dd" />
          </linearGradient>
        </defs>
        {/* wall with three arch openings (evenodd cutouts) */}
        <path
          fillRule="evenodd"
          fill="url(#wall)"
          d="
            M0 0 H1600 V900 H0 Z
            M200 900 V420 A200 200 0 0 1 600 420 V900 Z
            M650 900 V330 A150 210 0 0 1 950 330 V900 Z
            M1000 900 V420 A200 200 0 0 1 1400 420 V900 Z
          "
          opacity="0.96"
        />
        {/* iridescent arch trims */}
        <path d="M200 900 V420 A200 200 0 0 1 600 420 V900" fill="none" stroke="url(#irid)" strokeWidth="10" />
        <path d="M650 900 V330 A150 210 0 0 1 950 330 V900" fill="none" stroke="url(#irid)" strokeWidth="10" />
        <path d="M1000 900 V420 A200 200 0 0 1 1400 420 V900" fill="none" stroke="url(#irid)" strokeWidth="10" />
        <path d="M216 900 V420 A184 184 0 0 1 584 420 V900" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" />
        <path d="M666 900 V330 A134 196 0 0 1 934 330 V900" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" />
        <path d="M1016 900 V420 A184 184 0 0 1 1384 420 V900" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" />
      </svg>

      {/* center content */}
      <div className="relative z-10 text-center px-6">
        <div className="font-logo text-[12px] md:text-[14px] tracking-[0.5em] indent-[0.5em] text-[#5b2a4d]">
          HOUSE OF
        </div>
        <div
          className="font-logo text-[#5b2a4d] leading-none tracking-[0.14em] indent-[0.14em] my-2"
          style={{ fontSize: 'clamp(40px, 7vw, 88px)' }}
        >
          D<span className="inline-block -rotate-6 translate-y-[2px]">R</span>EAMERS
        </div>
        <div className="font-logo text-[11px] md:text-[12px] tracking-[0.7em] indent-[0.7em] text-[#5b2a4d] opacity-90">
          LONDON
        </div>

        <div
          className="font-display uppercase text-white text-dream-shadow mt-10"
          style={{ fontSize: 'clamp(18px, 2.4vw, 30px)', letterSpacing: '0.12em' }}
        >
          Are you ready to dream?
        </div>

        <div className="enter-wrap relative inline-block mt-8">
          <span className="enter-orb" />
          <span className="enter-spark" style={{ '--sx': '-18px' } as React.CSSProperties}>
            <svg viewBox="0 0 10 10" width="6" height="6"><path d="M5 0 V10 M0 5 H10" stroke="#fff" strokeWidth="1.4" /></svg>
          </span>
          <span className="enter-spark" style={{ '--sx': '14px' } as React.CSSProperties}>
            <svg viewBox="0 0 10 10" width="5" height="5"><circle cx="5" cy="5" r="2.4" fill="#fff" /></svg>
          </span>
          <span className="enter-spark" style={{ '--sx': '26px' } as React.CSSProperties}>
            <svg viewBox="0 0 10 10" width="6" height="6"><path d="M5 0 V10 M0 5 H10" stroke="#ffd9ec" strokeWidth="1.4" /></svg>
          </span>
          <span className="enter-spark" style={{ '--sx': '-30px' } as React.CSSProperties}>
            <svg viewBox="0 0 10 10" width="4" height="4"><circle cx="5" cy="5" r="2.4" fill="#ffd9ec" /></svg>
          </span>
          <button data-hover onClick={handleEnter} className="ornate-btn cursor-pointer">
            <span>Enter</span>
          </button>
        </div>
      </div>
    </div>
  )
}
