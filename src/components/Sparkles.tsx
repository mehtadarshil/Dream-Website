import { useMemo } from 'react'

/** Twinkling star/plus sparkles floating over the scene, with mouse parallax layers. */
export default function Sparkles({ color, seedKey }: { color: string; seedKey: string | number }) {
  const stars = useMemo(() => {
    let s = hashCode(String(seedKey))
    const rnd = () => {
      s = (s * 9301 + 49297) % 233280
      return s / 233280
    }
    return Array.from({ length: 26 }, (_, i) => ({
      id: i,
      left: rnd() * 100,
      top: rnd() * 100,
      size: 4 + rnd() * 10,
      delay: rnd() * 6,
      dur: 3 + rnd() * 5,
      max: 0.4 + rnd() * 0.6,
      depth: 0.4 + rnd() * 1.2,
      plus: rnd() > 0.6,
    }))
  }, [seedKey])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {stars.map((st) => (
        <span
          key={st.id}
          className="sparkle"
          style={
            {
              left: `${st.left}%`,
              top: `${st.top}%`,
              width: st.size,
              height: st.size,
              '--tw-delay': `${st.delay}s`,
              '--tw-dur': `${st.dur}s`,
              '--tw-max': st.max,
            } as React.CSSProperties
          }
        >
          {st.plus ? (
            <svg viewBox="0 0 10 10" width="100%" height="100%">
              <path d="M5 0 V10 M0 5 H10" stroke={color} strokeWidth="1.2" />
            </svg>
          ) : (
            <svg viewBox="0 0 10 10" width="100%" height="100%">
              <circle cx="5" cy="5" r="2.2" fill={color} />
            </svg>
          )}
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
