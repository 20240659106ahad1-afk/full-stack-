// Checks that the vibrant palette keeps white text above the 4.5:1 WCAG AA ratio.
// Any gradient stop used behind white text must be listed here.
const test = require('node:test');
const assert = require('node:assert/strict');

function hexToRgb(hex) {
  const value = hex.replace('#', '');
  return [0, 2, 4].map(index => parseInt(value.slice(index, index + 2), 16));
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(channel => {
    const scaled = channel / 255;
    return scaled <= 0.03928 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(foreground, background) {
  const a = luminance(foreground);
  const b = luminance(background);
  const [light, dark] = a > b ? [a, b] : [b, a];
  return (light + 0.05) / (dark + 0.05);
}

// Every gradient that can carry white text.
const GRADIENTS = {
  hero: ['#4c1d95', '#7e22ce', '#a21caf', '#be185d'],
  navbar: ['#1e0b52', '#4c1d95', '#7e22ce'],
  sunset: ['#c2410c', '#be185d', '#6d28d9'],
  ocean: ['#0e7490', '#1d4ed8', '#6d28d9'],
  jungle: ['#047857', '#0e7490', '#4338ca'],
  royal: ['#6d28d9', '#a21caf', '#be185d'],
  // Region coding
  barishal: ['#c2410c', '#b45309'],
  chattogram: ['#0e7490', '#1d4ed8'],
  dhaka: ['#6d28d9', '#a21caf'],
  khulna: ['#047857', '#4d7c0f'],
  mymensingh: ['#be123c', '#9f1239'],
  rajshahi: ['#b45309', '#a16207'],
  rangpur: ['#0369a1', '#4338ca'],
  sylhet: ['#0f766e', '#15803d'],
  // Meal types
  breakfast: ['#b45309', '#a16207'],
  lunch: ['#047857', '#15803d'],
  dinner: ['#6d28d9', '#a21caf'],
  snacks: ['#0e7490', '#1d4ed8'],
  // Status badges
  success: ['#047857', '#15803d'],
  warning: ['#b45309', '#a16207'],
  secondary: ['#475569', '#64748b'],
  info: ['#0e7490', '#1d4ed8'],
};

test('every gradient stop keeps white text above the WCAG AA contrast ratio', () => {
  const failures = [];
  for (const [name, stops] of Object.entries(GRADIENTS)) {
    for (const stop of stops) {
      const ratio = contrast('#ffffff', stop);
      if (ratio < 4.5) failures.push(`${name} ${stop} is only ${ratio.toFixed(2)}:1`);
    }
  }
  assert.deepEqual(failures, [], failures.join('\n'));
});

test('gradient text is used only on light surfaces', () => {
  // Coloured text on white must also clear AA, so the darker stop of each
  // gradient has to be dark enough to read on the page background.
  const textColors = ['#6d28d9', '#0e7490', '#c2410c', '#047857', '#be123c', '#b45309', '#0369a1', '#0f766e'];
  for (const color of textColors) {
    assert.ok(contrast(color, '#ffffff') >= 4.5, `${color} on white is below 4.5:1`);
  }
});
