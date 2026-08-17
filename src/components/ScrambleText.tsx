import { useEffect, useRef, useState } from 'react'

const GLYPHS = '!<>-_/[]{}=+*^?#ABCDEFGHKMNPRSTUVX0123456789'

/**
 * Scrambles `text` whenever `playKey` changes, resolving characters
 * left-to-right — the signature "decoding" effect on section change.
 */
export default function ScrambleText({
  text,
  playKey,
  className = '',
  delay = 0,
  duration = 900,
}: {
  text: string
  playKey: number | string
  className?: string
  delay?: number
  duration?: number
}) {
  const [display, setDisplay] = useState(text)
  const rafRef = useRef(0)

  useEffect(() => {
    let start = -1
    const tick = (now: number) => {
      if (start < 0) start = now + delay
      const t = Math.min(Math.max((now - start) / duration, 0), 1)
      if (t <= 0) {
        setDisplay(scrambleAll(text))
      } else if (t >= 1) {
        setDisplay(text)
        return
      } else {
        const reveal = Math.floor(text.length * t)
        let out = text.slice(0, reveal)
        for (let i = reveal; i < text.length; i++) {
          out += text[i] === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        }
        setDisplay(out)
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [text, playKey, delay, duration])

  return (
    <span className={className} aria-label={text}>
      {display}
    </span>
  )
}

function scrambleAll(text: string) {
  return text
    .split('')
    .map((c) => (c === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
    .join('')
}
