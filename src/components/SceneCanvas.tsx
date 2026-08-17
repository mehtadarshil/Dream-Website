import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import * as THREE from 'three'

export interface SceneCanvasHandle {
  goTo: (index: number) => void
  /** 0..1 progress of textures loaded */
  onLoadProgress?: (p: number) => void
}

interface SceneMotion {
  drift: [number, number]
  horizon: number
}

interface Props {
  images: string[]
  disp: string
  motion: SceneMotion[]
  initialIndex?: number
  onReady?: () => void
  onLoadProgress?: (p: number) => void
}

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTex0;
  uniform sampler2D uTex1;
  uniform sampler2D uDisp;
  uniform float uProgress;
  uniform float uTime;
  uniform float uGlitch;
  uniform float uCanvasAspect;
  uniform float uImgAspect;
  uniform vec2 uMouse;
  uniform vec2 uDrift;
  uniform float uHorizon;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  vec2 cover(vec2 uv) {
    vec2 s = vec2(1.0);
    if (uCanvasAspect > uImgAspect) {
      s.y = uImgAspect / uCanvasAspect;
    } else {
      s.x = uCanvasAspect / uImgAspect;
    }
    return (uv - 0.5) * s + 0.5;
  }

  vec3 sampleScene(sampler2D t, vec2 uv, float shift) {
    float r = texture2D(t, uv + vec2(shift, 0.0)).r;
    float g = texture2D(t, uv).g;
    float b = texture2D(t, uv - vec2(shift, 0.0)).b;
    return vec3(r, g, b);
  }

  void main() {
    vec2 uv = vUv;

    // idle heat-haze drift — large slow-moving wobble so scenes feel alive
    float haze = texture2D(uDisp, uv * 1.1 + vec2(uTime * 0.012, uTime * 0.007)).r - 0.5;
    float haze2 = texture2D(uDisp, uv * 2.3 - vec2(uTime * 0.008, uTime * 0.011)).r - 0.5;
    uv += vec2(haze, haze2) * 0.011;

    // slow breathing zoom + perpetual cloud drift + mouse parallax
    float zoom = 1.10 + 0.02 * sin(uTime * 0.12);
    vec2 drift = uDrift * sin(uTime * 0.05) + vec2(uDrift.y, -uDrift.x) * cos(uTime * 0.04);
    uv = (uv - 0.5) / zoom + 0.5 + uMouse * 0.022 + drift * 0.018;

    // living water: animated ripple in the lower part of the frame
    float wm = smoothstep(uHorizon + 0.12, uHorizon - 0.14, uv.y);
    uv.x += sin(uv.y * 90.0 + uTime * 1.7 + haze * 8.0) * 0.005 * wm;
    uv.y += cos(uv.x * 60.0 + uTime * 1.2) * 0.002 * wm;

    // horizontal glitch slices (strong mid-transition, whisper-quiet at rest)
    float band = floor(uv.y * 36.0);
    float rnd = hash(vec2(band, floor(uTime * 18.0)));
    float slice = step(1.0 - 0.08 * uGlitch * 8.0, rnd) * step(0.15, uGlitch);
    uv.x += slice * (rnd - 0.5) * 0.22 * uGlitch;

    vec2 cuv = cover(uv);

    // displacement crossfade
    float d = texture2D(uDisp, cuv).r - 0.5;
    float p = uProgress;
    vec2 uv0 = cuv + d * p * 0.7;
    vec2 uv1 = cuv - d * (1.0 - p) * 0.7;

    float shift = uGlitch * 0.012;
    vec3 col = mix(sampleScene(uTex0, uv0, shift), sampleScene(uTex1, uv1, shift), p);

    // dreamy flash mid-transition
    col += uGlitch * 0.07 * vec3(1.0, 0.88, 1.0);

    // vignette
    float vig = smoothstep(1.25, 0.35, length(vUv - 0.5));
    col *= mix(0.8, 1.0, vig);

    // film grain
    col += (hash(vUv * vec2(1920.0, 1080.0) + fract(uTime) * 7.0) - 0.5) * 0.035;

    gl_FragColor = vec4(col, 1.0);
  }
`

const TRANSITION_MS = 1500

const SceneCanvas = forwardRef<SceneCanvasHandle, Props>(function SceneCanvas(
  { images, disp, motion, initialIndex = 0, onReady, onLoadProgress },
  ref,
) {
  const hostRef = useRef<HTMLDivElement>(null)
  const apiRef = useRef<{
    goTo: (i: number) => void
  } | null>(null)

  useImperativeHandle(ref, () => ({
    goTo: (i: number) => apiRef.current?.goTo(i),
  }))

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(host.clientWidth, host.clientHeight)
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    const uniforms = {
      uTex0: { value: null as THREE.Texture | null },
      uTex1: { value: null as THREE.Texture | null },
      uDisp: { value: null as THREE.Texture | null },
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uGlitch: { value: 0 },
      uCanvasAspect: { value: host.clientWidth / host.clientHeight },
      uImgAspect: { value: 2048 / 1072 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uDrift: { value: new THREE.Vector2(...motion[initialIndex].drift) },
      uHorizon: { value: motion[initialIndex].horizon },
    }

    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms }),
    )
    scene.add(mesh)

    // ── load textures ──────────────────────────────────────────
    const loader = new THREE.TextureLoader()
    const textures: THREE.Texture[] = new Array(images.length)
    let loadedCount = 0
    const total = images.length + 1
    const paths = [...images, disp]
    paths.forEach((path, i) => {
      loader.load(path, (tex) => {
        tex.minFilter = THREE.LinearFilter
        tex.magFilter = THREE.LinearFilter
        tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping
        if (i < images.length) {
          textures[i] = tex
        } else {
          tex.wrapS = tex.wrapT = THREE.RepeatWrapping
          uniforms.uDisp.value = tex
        }
        loadedCount++
        onLoadProgress?.(loadedCount / total)
        if (loadedCount === total) {
          uniforms.uTex0.value = textures[initialIndex]
          uniforms.uTex1.value = textures[initialIndex]
          onReady?.()
        }
      })
    })

    // ── transition state machine ───────────────────────────────
    let current = initialIndex
    let target = initialIndex
    let animStart = -1
    let animFrom = 0

    apiRef.current = {
      goTo: (i: number) => {
        if (i === target && animStart >= 0) return
        if (i === current && animStart < 0) return
        // freeze wherever we are as the new "from"
        const now = performance.now()
        if (animStart >= 0) {
          const t = Math.min((now - animStart) / TRANSITION_MS, 1)
          animFrom = easeInOutCubic(t)
          // note: visual mid-transition jump is masked by the glitch
          uniforms.uTex0.value = textures[target]
        } else {
          animFrom = 0
          uniforms.uTex0.value = textures[current]
        }
        target = i
        uniforms.uTex1.value = textures[i]
        uniforms.uDrift.value.set(...motion[i].drift)
        uniforms.uHorizon.value = motion[i].horizon
        animStart = now
      },
    }

    // ── mouse parallax (lerped) ────────────────────────────────
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.ty = -(e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onMove)

    const onResize = () => {
      renderer.setSize(host.clientWidth, host.clientHeight)
      uniforms.uCanvasAspect.value = host.clientWidth / host.clientHeight
    }
    window.addEventListener('resize', onResize)

    // ── render loop ────────────────────────────────────────────
    let raf = 0
    const t0 = performance.now()
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const now = performance.now()
      uniforms.uTime.value = (now - t0) / 1000

      mouse.x += (mouse.tx - mouse.x) * 0.045
      mouse.y += (mouse.ty - mouse.y) * 0.045
      uniforms.uMouse.value.set(mouse.x, mouse.y)

      if (animStart >= 0) {
        const t = Math.min((now - animStart) / TRANSITION_MS, 1)
        const p = animFrom + (1 - animFrom) * easeInOutCubic(t)
        uniforms.uProgress.value = p
        uniforms.uGlitch.value = Math.sin(p * Math.PI)
        if (t >= 1) {
          current = target
          animStart = -1
          uniforms.uProgress.value = 0
          uniforms.uTex0.value = textures[current]
          uniforms.uTex1.value = textures[current]
        }
      } else {
        uniforms.uGlitch.value *= 0.94
      }

      renderer.render(scene, camera)
    }
    loop()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      mesh.geometry.dispose()
      mesh.material.dispose()
      textures.forEach((t) => t?.dispose())
      host.removeChild(renderer.domElement)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div ref={hostRef} className="absolute inset-0" aria-hidden />
})

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export default SceneCanvas
