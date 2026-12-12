import { useEffect, useRef, useState } from 'react'

interface Stop {
  /** 0 = far end of the road, 1 = foreground. */
  at: number
  /** Seconds spent travelling from the previous stop. */
  duration: number
}

/**
 * The car travels between these two points on the road rather than the whole
 * length. At the horizon it would be a speck, and in the foreground it would
 * fill the frame, so the journey is limited to the readable middle band.
 */
const TRAVEL_FROM = 0.08
const TRAVEL_TO = 0.72

const ROUTES = [
  'Sylhet → Chattogram',
  'Dhaka → Cox’s Bazar',
  'Rajshahi → Sundarbans',
  'Rangpur → Sylhet',
  'Barishal → Dhaka',
  'Khulna → Rangamati',
]

/**
 * The centreline of the drawn road, sampled from the two Bézier edges.
 *
 * These values are sampled from the rendered road path itself (the left and
 * right edges of the `sceneRoad` fill), so they always agree with what the
 * viewer sees. Averaging the two Bézier edges by their shared curve
 * parameter does not work, because the two edges are parameterised
 * differently and so do not describe the same point on the road.
 */
const ROAD_CENTRE = [
  { x: 513, y: 452, width: 86 },
  { x: 515, y: 472, width: 101 },
  { x: 515, y: 492, width: 131 },
  { x: 513, y: 512, width: 175 },
  { x: 512, y: 532, width: 231 },
  { x: 510, y: 552, width: 293 },
  { x: 507, y: 572, width: 356 },
  { x: 505, y: 592, width: 417 },
  { x: 504, y: 612, width: 474 },
  { x: 504, y: 632, width: 524 },
  { x: 506, y: 652, width: 568 },
  { x: 508, y: 672, width: 601 },
  { x: 511, y: 692, width: 623 },
  { x: 513, y: 712, width: 633 },
]

/** Reads the road centre and width at a point along the road. */
function roadAt(progress: number) {
  const position = progress * (ROAD_CENTRE.length - 1)
  const index = Math.min(Math.floor(position), ROAD_CENTRE.length - 2)
  const local = position - index
  const from = ROAD_CENTRE[index]
  const to = ROAD_CENTRE[index + 1]
  return {
    x: from.x + (to.x - from.x) * local,
    y: from.y + (to.y - from.y) * local,
    width: from.width + (to.width - from.width) * local,
  }
}

/**
 * The hero panel shows a stylised Bangladesh road-trip scene with a car that
 * drives down the road, getting larger as it comes towards the viewer.
 *
 * The scene is inline SVG so the car can be animated along the road path
 * with plain CSS transforms, which keeps it smooth and cheap to render.
 */
export function HeroRoadTrip() {
  const [reducedMotion, setReducedMotion] = useState(false)
  const [stopIndex, setStopIndex] = useState(0)
  const [routeIndex, setRouteIndex] = useState(0)
  const timer = useRef<number | null>(null)

  // Where the car stops: far in the distance, mid-road, then close to the front.
  const stops: Stop[] = [
    { at: TRAVEL_FROM, duration: 0 },
    { at: TRAVEL_FROM + (TRAVEL_TO - TRAVEL_FROM) * 0.5, duration: 5200 },
    { at: TRAVEL_TO, duration: 6000 },
  ]

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReducedMotion(media.matches)
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    const routeTimer = window.setInterval(() => {
      setRouteIndex(current => (current + 1) % ROUTES.length)
    }, 3000)
    return () => window.clearInterval(routeTimer)
  }, [])

  useEffect(() => {
    if (reducedMotion) return
    timer.current = window.setTimeout(() => {
      setStopIndex(current => (current + 1) % stops.length)
    }, stops[stopIndex].duration)
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [stopIndex, reducedMotion])

  const current = stops[stopIndex]
  const next = stops[(stopIndex + 1) % stops.length]

  // Position and scale are derived from how far along the road the car is.
  const progress = current.at
  const road = roadAt(progress)
  // The car art is about 136 units wide. A car covers roughly one lane of a
  // road, so it is scaled against the road width but kept well under it.
  const scale = (road.width / 136) * 0.34
  const x = road.x
  // The car art is drawn with the wheel contact line at local y = 13 and the
  // roof at y = -46, so the group origin has to be lifted by the wheel
  // offset for the wheels to sit on the road surface.
  const y = road.y - 13 * scale

  // The car leans into the bend of the road. Only the horizontal drift is
  // used, otherwise the car would tip nose-down as it travels towards the
  // viewer. The angle is capped so it stays a natural steering lean.
  const ahead = roadAt(Math.min(progress + 0.08, 1))
  const drift = ahead.x - road.x
  const angle = Math.max(-14, Math.min(14, drift * 0.22))

  return (
    <div className="hero-scene" role="img" aria-label="A car driving along a road through the hills and tea gardens of Bangladesh">
      <svg viewBox="0 0 960 720" className="hero-scene-svg" aria-hidden="true">
        <defs>
          <linearGradient id="sceneSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="48%" stopColor="#bae6fd" />
            <stop offset="78%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#fb923c" />
          </linearGradient>
          <linearGradient id="sceneSun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#fb923c" />
          </linearGradient>
          <linearGradient id="sceneHillFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#65a30d" />
            <stop offset="100%" stopColor="#3f6212" />
          </linearGradient>
          <linearGradient id="sceneHillMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#15803d" />
            <stop offset="100%" stopColor="#16a34a" />
          </linearGradient>
          <linearGradient id="sceneHillNear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#065f46" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
          <linearGradient id="sceneRoad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id="sceneRoadShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" stopOpacity="0" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="sceneTea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#15803d" />
          </linearGradient>
          <radialGradient id="sceneHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sceneCarBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="55%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
          <linearGradient id="sceneCarGlass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="100%" stopColor="#7dd3fc" />
          </linearGradient>
          <filter id="sceneBlur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <filter id="sceneCarShadow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>

        <rect width="960" height="720" fill="url(#sceneSky)" />
        <circle cx="742" cy="196" r="132" fill="url(#sceneHalo)" />
        <circle cx="742" cy="196" r="54" fill="url(#sceneSun)" />

        <g fill="none" stroke="#fde68a" strokeWidth="3" strokeLinecap="round" opacity="0.65">
          <path d="M168 148 q11 -10 22 0 q11 -10 22 0" />
          <path d="M236 116 q8 -8 16 0 q8 -8 16 0" />
          <path d="M108 196 q7 -7 14 0 q7 -7 14 0" />
        </g>

        <path d="M0 356 L104 268 L188 330 L286 236 L392 322 L486 258 L592 330 L690 262 L802 336 L890 284 L960 330 L960 470 L0 470 Z" fill="url(#sceneHillFar)" opacity="0.85" />
        <path d="M0 424 L122 336 L232 404 L356 318 L470 398 L596 330 L720 404 L846 344 L960 408 L960 520 L0 520 Z" fill="url(#sceneHillMid)" />

        <g opacity="0.9">
          <path d="M0 470 q120 -26 250 -8 q110 15 190 44 L0 540 Z" fill="url(#sceneTea)" />
          <g stroke="#065f46" strokeWidth="3" opacity="0.5">
            <path d="M18 486 q120 -22 232 -6" />
            <path d="M8 502 q124 -20 240 -2" />
            <path d="M2 518 q126 -16 248 4" />
          </g>
        </g>

        <path d="M960 452 q-150 -34 -286 -6 q-96 20 -160 54 L960 560 Z" fill="url(#sceneHillNear)" />

        <g>
          <g transform="translate(842 452)">
            <path d="M0 0 q4 -46 -2 -74" stroke="#3f2d1e" strokeWidth="7" fill="none" strokeLinecap="round" />
            <g fill="#15803d">
              <path d="M-2 -74 q-34 -12 -44 4 q26 -6 44 2 Z" />
              <path d="M-2 -74 q-22 -26 -42 -20 q26 4 40 26 Z" />
              <path d="M-2 -74 q18 -28 40 -26 q-24 8 -36 30 Z" />
              <path d="M-2 -74 q30 -8 40 12 q-22 -8 -40 -6 Z" />
            </g>
          </g>
          <g transform="translate(910 476) scale(0.78)">
            <path d="M0 0 q4 -46 -2 -74" stroke="#3f2d1e" strokeWidth="7" fill="none" strokeLinecap="round" />
            <g fill="#16a34a">
              <path d="M-2 -74 q-34 -12 -44 4 q26 -6 44 2 Z" />
              <path d="M-2 -74 q-22 -26 -42 -20 q26 4 40 26 Z" />
              <path d="M-2 -74 q18 -28 40 -26 q-24 8 -36 30 Z" />
              <path d="M-2 -74 q30 -8 40 12 q-22 -8 -40 -6 Z" />
            </g>
          </g>
        </g>

        {/* Road */}
        <path d="M470 452 C 470 512, 330 560, 250 626 C 210 658, 196 686, 196 720 L 830 720 C 830 660, 700 588, 610 520 C 570 488, 560 466, 556 452 Z" fill="url(#sceneRoad)" />
        <path d="M470 452 C 470 512, 330 560, 250 626 C 210 658, 196 686, 196 720 L 830 720 C 830 660, 700 588, 610 520 C 570 488, 560 466, 556 452 Z" fill="url(#sceneRoadShade)" />
        <path d="M470 452 C 470 512, 330 560, 250 626 C 210 658, 196 686, 196 720" stroke="#e2e8f0" strokeWidth="5" fill="none" opacity="0.85" />
        <path d="M556 452 C 560 466, 570 488, 610 520 C 700 588, 830 660, 830 720" stroke="#e2e8f0" strokeWidth="5" fill="none" opacity="0.85" />

        <g fill="#f8fafc" opacity="0.9">
          <path d="M506 462 q6 16 8 30 l-9 2 q-3 -15 -8 -30 Z" />
          <path d="M438 512 q-14 22 -24 38 l8 5 q10 -16 23 -37 Z" />
          <path d="M330 574 q-30 26 -48 46 l9 4 q17 -19 46 -45 Z" />
          <path d="M196 662 q-20 30 -32 58 h-18 q12 -30 34 -62 Z" />
          <path d="M586 486 q16 24 30 42 l-9 4 q-13 -18 -29 -42 Z" />
          <path d="M676 566 q34 30 52 52 l-10 3 q-17 -22 -50 -51 Z" />
          <path d="M760 656 q22 26 30 64 h-18 q-8 -32 -28 -58 Z" />
        </g>

        <path d="M0 700 q120 -18 196 -6 L196 720 L0 720 Z" fill="#047857" />
        <path d="M830 706 q70 -12 130 -4 L960 720 L830 720 Z" fill="#047857" />

        {/* Car shadow sits on the road under the car */}
        <ellipse
          cx={x}
          cy={y + 13 * scale}
          rx={44 * scale}
          ry={11 * scale}
          fill="#0f172a"
          opacity="0.42"
          filter="url(#sceneCarShadow)"
        />

        {/* The car, animated along the road */}
        <g
          className={reducedMotion ? 'scene-car scene-car-still' : 'scene-car'}
        >
          <g
          className="scene-car-place"
          style={{
            transform: `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})`,
            transition: reducedMotion
              ? 'none'
              : `transform ${next.duration}ms cubic-bezier(0.45, 0, 0.55, 1)`,
          }}
        >
          {/* Side-view car, facing right, built from simple shapes so the
              proportions stay predictable.
              Body sill at y = -14, cabin roof at y = -46, wheels centred at
              y = 0 with radius 13 so they touch the road at y = 13. */}
          <g className="scene-car-body">
            {/* Lower body */}
            <rect x="-58" y="-32" width="116" height="18" rx="8" fill="url(#sceneCarBody)" />
            {/* Bonnet and boot */}
            <rect x="-58" y="-38" width="30" height="10" rx="5" fill="url(#sceneCarBody)" />
            <rect x="28" y="-38" width="30" height="10" rx="5" fill="url(#sceneCarBody)" />
            {/* Cabin */}
            <path d="M-30 -38 l7 -12 q2 -4 7 -4 l24 0 q5 0 7 4 l7 12 Z" fill="url(#sceneCarBody)" />
            {/* Windows */}
            <path d="M-24 -36 l5 -9 q1 -2 4 -2 l9 0 l0 11 Z" fill="url(#sceneCarGlass)" />
            <path d="M-2 -47 l12 0 q3 0 4 2 l5 9 l-21 0 Z" fill="url(#sceneCarGlass)" />
            <path d="M-3 -47 l0 11" stroke="#0ea5e9" strokeWidth="2.5" />
            {/* Tail light at the back, headlight at the front. */}
            <rect x="-60" y="-30" width="12" height="8" rx="4" fill="#f43f5e" />
            <rect x="48" y="-30" width="12" height="8" rx="4" fill="#fde68a" />
          </g>
          {/* Each wheel spins about its own centre, so they get a group each. */}
          <g className="scene-wheel">
            <circle cx="-30" cy="0" r="13" fill="#0f172a" />
            <circle cx="-30" cy="0" r="4.5" fill="#e2e8f0" />
          </g>
          <g className="scene-wheel">
            <circle cx="30" cy="0" r="13" fill="#0f172a" />
            <circle cx="30" cy="0" r="4.5" fill="#e2e8f0" />
          </g>
          {/* Speed lines trail just behind the car. */}
          <g stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" opacity="0.6">
            <path d="M-72 -22 h-16" />
            <path d="M-70 -12 h-11" />
          </g>
          </g>
        </g>
      </svg>

      <div className="hero-scene-caption">
        <span className="hero-scene-dot" />
        Now travelling: <strong aria-live="polite">{ROUTES[routeIndex]}</strong>
      </div>
    </div>
  )
}
