/**
 * Per-region colour coding.
 *
 * Each division of Bangladesh gets its own hue so travellers can spot a
 * region at a glance on the home page, the packages grid, and the tiles.
 *
 * Gradient stops are picked so white text on top stays above the WCAG AA
 * 4.5:1 contrast ratio. `test/contrast.test.js` enforces this, so any new
 * colour must be added to that test as well.
 */
export interface RegionColors {
  gradient: string
  solid: string
  soft: string
  text: string
}

const REGION_COLORS: Record<string, RegionColors> = {
  Barishal: {
    gradient: 'linear-gradient(135deg, #c2410c 0%, #b45309 100%)',
    solid: '#c2410c',
    soft: 'rgba(249, 115, 22, 0.14)',
    text: '#c2410c',
  },
  Chattogram: {
    gradient: 'linear-gradient(135deg, #0e7490 0%, #1d4ed8 100%)',
    solid: '#0e7490',
    soft: 'rgba(6, 182, 212, 0.14)',
    text: '#0e7490',
  },
  Dhaka: {
    gradient: 'linear-gradient(135deg, #6d28d9 0%, #a21caf 100%)',
    solid: '#6d28d9',
    soft: 'rgba(139, 92, 246, 0.14)',
    text: '#6d28d9',
  },
  Khulna: {
    gradient: 'linear-gradient(135deg, #047857 0%, #4d7c0f 100%)',
    solid: '#047857',
    soft: 'rgba(16, 185, 129, 0.14)',
    text: '#047857',
  },
  Mymensingh: {
    gradient: 'linear-gradient(135deg, #be123c 0%, #9f1239 100%)',
    solid: '#be123c',
    soft: 'rgba(225, 29, 72, 0.14)',
    text: '#be123c',
  },
  Rajshahi: {
    gradient: 'linear-gradient(135deg, #b45309 0%, #a16207 100%)',
    solid: '#b45309',
    soft: 'rgba(245, 158, 11, 0.16)',
    text: '#b45309',
  },
  Rangpur: {
    gradient: 'linear-gradient(135deg, #0369a1 0%, #4338ca 100%)',
    solid: '#0369a1',
    soft: 'rgba(14, 165, 233, 0.14)',
    text: '#0369a1',
  },
  Sylhet: {
    gradient: 'linear-gradient(135deg, #0f766e 0%, #15803d 100%)',
    solid: '#0f766e',
    soft: 'rgba(20, 184, 166, 0.14)',
    text: '#0f766e',
  },
}

const FALLBACK: RegionColors = {
  gradient: 'linear-gradient(135deg, #5b2ee5 0%, #7c3aed 100%)',
  solid: '#5b2ee5',
  soft: 'rgba(91, 46, 229, 0.14)',
  text: '#4c1d95',
}

export function getRegionColors(region: string): RegionColors {
  return REGION_COLORS[region] || FALLBACK
}

/** A stable list of the regions we colour-code, for legends and tiles. */
export const KNOWN_REGIONS = Object.keys(REGION_COLORS)
