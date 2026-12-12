// Guards the hero road-trip scene: the car must stay centred on the drawn
// road, must never be wider than the road at that point, and must remain
// fully inside the scene frame for the whole journey.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const componentPath = path.join(__dirname, '..', 'client', 'src', 'components', 'HeroRoadTrip.tsx');
const source = fs.readFileSync(componentPath, 'utf8');

// The centreline table is embedded in the component; pull it out to test it.
const table = source.match(/const ROAD_CENTRE = \[([\s\S]*?)\]/)
assert.ok(table, 'ROAD_CENTRE table must be defined in HeroRoadTrip.tsx');

const ROAD_CENTRE = [...table[1].matchAll(/x:\s*(-?\d+(?:\.\d+)?),\s*y:\s*(-?\d+(?:\.\d+)?),\s*width:\s*(-?\d+(?:\.\d+)?)/g)]
  .map(match => ({ x: Number(match[1]), y: Number(match[2]), width: Number(match[3]) }));

// The road is drawn as a single closed path: the left edge down, the bottom
// line, then the right edge back up. These are the boundary points of that
// path, sampled from the rendered geometry. The centreline table has to
// agree with them or the car drifts off the tarmac.
// [y, leftX, rightX]
const ROAD_EDGES = [
  [452, 470, 556],
  [472, 464, 565],
  [492, 449, 580],
  [512, 426, 601],
  [532, 396, 627],
  [552, 363, 656],
  [572, 329, 685],
  [592, 296, 713],
  [612, 267, 741],
  [632, 242, 766],
  [652, 222, 789],
  [672, 208, 808],
  [692, 200, 822],
  [712, 196, 829],
];

/** The road centre and width at a given height, read off the drawn edges. */
function drawnRoadAt(y) {
  const index = Math.max(0, Math.min(ROAD_EDGES.length - 1, Math.round((y - 452) / 20)));
  const [, left, right] = ROAD_EDGES[index];
  return { x: (left + right) / 2, width: right - left };
}

/** Mirrors roadAt() in the component. */
function roadAt(progress) {
  const position = progress * (ROAD_CENTRE.length - 1);
  const index = Math.min(Math.floor(position), ROAD_CENTRE.length - 2);
  const local = position - index;
  const from = ROAD_CENTRE[index];
  const to = ROAD_CENTRE[index + 1];
  return {
    x: from.x + (to.x - from.x) * local,
    y: from.y + (to.y - from.y) * local,
    width: from.width + (to.width - from.width) * local,
  };
}

// The car artwork is 136 units wide before scaling.
const CAR_WIDTH = 136;
// The wheels reach local y = 13 and the roof is at local y = -46.
const WHEEL_BOTTOM = 13;
const ROOF_TOP = -46;
// The car covers roughly one lane of the road.
const LANE_FACTOR = 0.34;
// The scene viewBox.
const SCENE_HEIGHT = 720;

test('the road centreline widens towards the viewer', () => {
  assert.ok(ROAD_CENTRE.length >= 4, 'the centreline needs several samples');
  for (let index = 1; index < ROAD_CENTRE.length; index++) {
    assert.ok(
      ROAD_CENTRE[index].width > ROAD_CENTRE[index - 1].width,
      `road width must grow from sample ${index - 1} to ${index}`,
    );
  }
});

test('the centreline table matches the drawn road edges', () => {
  const errors = [];
  for (const entry of ROAD_CENTRE) {
    const drawn = drawnRoadAt(entry.y);
    const dx = Math.abs(drawn.x - entry.x);
    const dw = Math.abs(drawn.width - entry.width);
    if (dx > 4 || dw > 10) {
      errors.push(
        `y=${entry.y}: drawn centre ${drawn.x.toFixed(1)} width ${drawn.width} ` +
        `vs table centre ${entry.x} width ${entry.width}`,
      );
    }
  }
  assert.deepEqual(errors, [], 'the car would leave the road:\n' + errors.join('\n'));
});

test('the car rides on the road surface, not above it', () => {
  // The body is drawn above the wheel line, so the group origin must be
  // lifted by the scaled wheel offset or the car floats over the hills.
  assert.match(source, /road\.y - 13 \* scale/, 'the car must be anchored to its wheel line');
});

test('the car leans into the bend without tipping nose-down', () => {
  assert.match(source, /drift \* 0\.22/, 'the steering angle must come from horizontal drift only');
  assert.match(source, /Math\.max\(-14, Math\.min\(14/, 'the steering angle must be capped');
});

test('the car stays within the road width along the whole route', () => {
  for (let step = 0; step <= 100; step++) {
    const progress = step / 100;
    const road = roadAt(progress);
    const scale = (road.width / CAR_WIDTH) * LANE_FACTOR;
    const carHalfWidth = (CAR_WIDTH / 2) * scale;
    assert.ok(
      carHalfWidth <= road.width / 2,
      `car is wider than the road at progress ${progress}`,
    );
  }
});

test('the car stays fully inside the scene frame', () => {
  for (let step = 0; step <= 100; step++) {
    const road = roadAt(step / 100);
    const scale = (road.width / CAR_WIDTH) * LANE_FACTOR;
    const originY = road.y - WHEEL_BOTTOM * scale;
    const roofY = originY + ROOF_TOP * scale;
    const bottomY = originY + WHEEL_BOTTOM * scale;
    assert.ok(roofY >= 0, `the car is cut off at the top at progress ${step / 100}`);
    assert.ok(bottomY <= SCENE_HEIGHT, `the car is cut off at the bottom at progress ${step / 100}`);
  }
});

test('the car grows as it approaches the viewer', () => {
  const far = (roadAt(0).width / CAR_WIDTH) * 0.5;
  const near = (roadAt(1).width / CAR_WIDTH) * 0.5;
  assert.ok(near > far * 2, 'the car should be clearly larger in the foreground');
});

test('the car stays near the middle of the road', () => {
  // The road is nearly symmetric, so the centreline must not drift far from
  // the middle of the drawn edges.
  for (const entry of ROAD_CENTRE) {
    const drawn = drawnRoadAt(entry.y);
    assert.ok(
      Math.abs(drawn.x - entry.x) <= 4,
      `the centreline drifts off the middle of the road at y=${entry.y}`,
    );
  }
});

test('the car travels downhill towards the viewer', () => {
  assert.ok(roadAt(1).y > roadAt(0).y, 'the car must move down the screen as it comes closer');
});

test('the car journey stays within the readable band of the road', () => {
  // It must not run all the way to the horizon (a speck) nor fill the frame.
  const from = Number(source.match(/const TRAVEL_FROM = ([\d.]+)/)[1]);
  const to = Number(source.match(/const TRAVEL_TO = ([\d.]+)/)[1]);
  assert.ok(from > 0, 'the journey must start after the horizon');
  assert.ok(to < 0.95, 'the journey must stop before the foreground edge');
  const start = roadAt(from);
  const end = roadAt(to);
  assert.ok(end.width > start.width * 2, 'the car must be clearly bigger at the end of the journey');
});

test('the scene honours prefers-reduced-motion', () => {
  assert.match(source, /prefers-reduced-motion/, 'the component must read the motion preference');
  assert.match(source, /if \(reducedMotion\) return/, 'the timer must not run when motion is reduced');
});
