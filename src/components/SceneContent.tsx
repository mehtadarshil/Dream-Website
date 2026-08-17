import type { Scene } from '../data/scenes'
import ScrambleText from './ScrambleText'

/** Left-aligned editorial text block for the active scene. */
export default function SceneContent({ scene, playKey, active }: { scene: Scene; playKey: number; active: boolean }) {
  return (
    <div
      key={playKey}
      className={`absolute z-20 left-[6vw] md:left-[7vw] top-1/2 -translate-y-1/2 max-w-[86vw] pointer-events-none transition-opacity duration-300 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {scene.kicker.length > 0 && (
        <div className="microcopy mb-5 opacity-95 text-dream-shadow">
          {scene.kicker.map((line, i) => (
            <div key={i} className="rise-in" style={{ animationDelay: `${0.15 + i * 0.12}s` }}>
              <ScrambleText text={line} playKey={playKey} duration={700} delay={i * 90} />
            </div>
          ))}
        </div>
      )}

      <h1
        className="font-display uppercase text-dream-shadow m-0"
        style={{
          fontSize: 'clamp(40px, 6.4vw, 96px)',
          lineHeight: 1.04,
          fontWeight: 500,
          letterSpacing: '0.01em',
        }}
      >
        {scene.title.map((line, i) => (
          <span
            key={i}
            className="block rise-in glitch-target"
            style={{ animationDelay: `${0.25 + i * 0.14}s` }}
          >
            <ScrambleText text={line} playKey={playKey} duration={850} delay={120 + i * 130} />
          </span>
        ))}
      </h1>

      {scene.sub && (
        <div className="microcopy mt-5 opacity-95 text-dream-shadow rise-in" style={{ animationDelay: '0.55s' }}>
          <ScrambleText text={scene.sub} playKey={playKey} duration={700} delay={350} />
        </div>
      )}

      {scene.cta && (
        <div className="rise-in mt-9 pointer-events-auto" style={{ animationDelay: '0.7s' }}>
          <a
            data-hover
            className="ornate-btn cursor-pointer"
            href={`#${scene.id}`}
            onClick={(e) => e.preventDefault()}
          >
            <span>{scene.cta}</span>
          </a>
        </div>
      )}
    </div>
  )
}
