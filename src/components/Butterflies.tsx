import { useMemo } from 'react'

/**
 * Butterflies fluttering across the dreamscape on curved paths,
 * wings flapping via rotateY — the living accent from the original site.
 */
export default function Butterflies({ seedKey }: { seedKey: string | number }) {
  const flies = useMemo(() => {
    let s = hashCode(String(seedKey))
    const rnd = () => {
      s = (s * 9301 + 49297) % 233280
      return s / 233280
    }
    return Array.from({ length: 3 }, (_, i) => ({
      id: i,
      size: 16 + rnd() * 14,
      top: 18 + rnd() * 55,
      dur: 26 + rnd() * 18,
      delay: -rnd() * 30,
      reverse: rnd() > 0.5,
      tint: ['#3b3f8c', '#5a3f8c', '#7c4a9e'][Math.floor(rnd() * 3)],
      flap: 0.32 + rnd() * 0.14,
      bob: 18 + rnd() * 26,
    }))
  }, [seedKey])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10" aria-hidden>
      {flies.map((f) => (
        <span
          key={f.id}
          className="butterfly-path"
          style={
            {
              top: `${f.top}%`,
              '--bob': `${f.bob}px`,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.delay}s`,
              animationDirection: f.reverse ? 'reverse' : 'normal',
            } as React.CSSProperties
          }
        >
          <svg
            width={f.size}
            height={f.size}
            viewBox="0 0 40 32"
            style={{ filter: 'drop-shadow(0 2px 6px rgba(60,30,90,0.35))' }}
          >
            <g className="wing-l" style={{ animationDuration: `${f.flap}s` }}>
              <path d="M20 16 C10 2 2 4 4 12 C5 17 12 18 20 16 Z" fill={f.tint} opacity="0.92" />
              <path d="M20 17 C12 20 5 26 9 29 C13 31 18 24 20 17 Z" fill={f.tint} opacity="0.8" />
            </g>
            <g className="wing-r" style={{ animationDuration: `${f.flap}s` }}>
              <path d="M20 16 C30 2 38 4 36 12 C35 17 28 18 20 16 Z" fill={f.tint} opacity="0.92" />
              <path d="M20 17 C28 20 35 26 31 29 C27 31 22 24 20 17 Z" fill={f.tint} opacity="0.8" />
            </g>
            <ellipse cx="20" cy="17" rx="1.3" ry="6" fill="#2a2340" />
          </svg>
        </span>
      ))}
    </div>
  )
}

function hashCode(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h) + 1
}
