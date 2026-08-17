export interface Scene {
  id: string
  /** background image in public/scenes */
  image: string
  /** small label above the progress indicator */
  navLabel: string
  /** uppercase microcopy above the title (each item = one line) */
  kicker: string[]
  /** big serif headline (each item = one line) */
  title: string[]
  /** line directly under the title */
  sub?: string
  /** ornate CTA button label */
  cta?: string
  /** sparkle tint for this scene */
  spark: string
  /** slow background drift direction (x, y) */
  drift: [number, number]
  /** screen-space height (0=bottom, 1=top) below which the water ripple lives */
  horizon: number
}

export const scenes: Scene[] = [
  {
    id: 'about',
    image: 'scenes/scene-tram.jpg',
    navLabel: 'About',
    kicker: ['An emotional journey through'],
    title: ['16 Immersive', 'Installations'],
    cta: 'Discover the exhibition',
    spark: '#ffe9f4',
    drift: [1, 0.35],
    horizon: 0.28,
  },
  {
    id: 'info',
    image: 'scenes/scene-moon.jpg',
    navLabel: 'Info',
    kicker: [],
    title: ['Practical', 'Information'],
    cta: 'Learn more',
    spark: '#cfe6ff',
    drift: [-0.8, 0.4],
    horizon: 0.34,
  },
  {
    id: 'contacts',
    image: 'scenes/scene-doors.jpg',
    navLabel: 'Contacts',
    kicker: [],
    title: ['Global Partners,', 'Press & Events'],
    cta: 'Contact us',
    spark: '#ffd9ec',
    drift: [0.7, 0.5],
    horizon: 0.44,
  },
  {
    id: 'home',
    image: 'scenes/scene-clouds.jpg',
    navLabel: 'Homepage',
    kicker: [
      'The first immersive exhibition dedicated to dreamers',
      '2 million visitors across Europe',
    ],
    title: ['Opening 1 July'],
    sub: 'Immerse LDN — Excel London Waterfront',
    spark: '#efe2ff',
    drift: [-1, 0.3],
    horizon: 0.46,
  },
]
