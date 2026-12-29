const { sin, cos, PI, abs } = Math;

export const sceneHeight = 316;
export const grassTop = 282;
export const rugWidth = 168;
export const rugCenter = (width: number) => width - (width < 600 ? 105 : 132);

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const arc = (t: number) => Math.max(0, 4 * t * (1 - t));
const ease = (lo: number, hi: number, t: number) => {
  const u = clamp((t - lo) / (hi - lo));
  return u * u * (3 - 2 * u);
};

// Both the painted bank and the landing paths use the same petal coordinates.
export function flowers(width: number) {
  let seed = 41;
  const random = (n: number) => {
    seed = seed * 16807 % 2147483647;
    return seed % n;
  };
  const blossoms = [];
  for (let x = 3; x < width; x += 18 + random(37)) {
    const y = grassTop + 8 + random(13);
    const color = random(3);
    for (let i = 0; i < 3; i++) {
      blossoms.push({ x: x + random(13), y: y - random(6), color });
    }
  }
  return blossoms;
}

function insectPath(i: number, count: number, patch: number, blooms: ReturnType<typeof flowers>) {
  const home = patch * (i + 0.5);
  const flower = blooms.reduce((a, b) => abs(a.x - home) < abs(b.x - home) ? a : b);
  const grass = { x: home + patch * 0.22 * cos(i * 3), y: grassTop + 15 + i % 4 };
  const cycle = 8.5 + (i * 1.7) % 3;
  const offset = (count - 1 - i) * 3.4 - 0.9;

  return (t: number) => {
    const phase = t * (0.62 + 0.08 * (i % 4)) + i * 2.7;
    const orbit = Math.floor((t + offset) / cycle);
    const age = t + offset - orbit * cycle;
    const perch = orbit % 2 === 0 ? flower : grass;
    const still = ease(0, 0.85, age) * (1 - ease(3.1, 4.1, age));
    return {
      x: mix(home + patch * (0.27 * sin(phase) + 0.085 * sin(phase * 1.76 + i)), perch.x, still),
      y: mix(277 + 10 * sin(phase * 1.59 + i) + 3 * sin(3.4 * t + i * 3.1), perch.y - 4, still),
      still,
    };
  };
}

export function createGarden(width: number) {
  const compact = width < 600;
  const rug = rugCenter(width);
  const count = compact ? 5 : 7;
  const patch = (rug - rugWidth / 2) / count;
  const blooms = flowers(width);
  const paths = Array.from({ length: count }, (_, i) => insectPath(i, count, patch, blooms));
  const middle = width / 2;
  const span = rug - 44 - middle;
  const travel = span / 32;
  const period = travel + 3;

  function distanceAt(age: number) {
    const u = clamp(age / travel);
    return span * (u - 0.08 * sin(2 * PI * u));
  }

  // Plan one encounter per walk. Prefer a perched insect within a short
  // detour, otherwise keep the old midair swat when one flies past.
  function findPounce(start: number, from: number, direction: number) {
    let passing;
    for (let age = 1.2; age < travel - 0.9; age += 0.15) {
      const paw = from + direction * (distanceAt(age) + 25);
      const i = Math.floor(paw / patch);
      if (!paths[i]) continue;
      const t = start + age;
      const rest = paths[i](t - 0.8);
      if (rest.still === 1 && abs(rest.x - paw) < 11) {
        return { age, i, offset: rest.x - paw, bank: rest.y + 5 };
      }
      const fly = paths[i](t);
      if (!passing && abs(fly.x - paw) < 8 && fly.y < 278) {
        passing = { age, i, offset: 0, bank: 0 };
      }
    }
    return passing;
  }

  const fishCount = compact ? 3 : 5;
  const centerFish = Math.floor(fishCount / 2);
  function swim(i: number, t: number) {
    const phase = t * (0.32 + i * 0.023) + 2.6 * i;
    return {
      x: width * (0.1 + 0.8 * (i + 0.5) / fishCount + 0.09 * sin(phase)),
      y: 256 + 7 * cos(phase + 2 * i) + sin(t * 3 + i),
      direction: Math.sign(cos(phase)),
    };
  }

  // The three-second stop in the middle sometimes becomes a fishing trip.
  // Choose the side the fish is actually on, keeping the landing clear of the jet.
  function plan(leg: number) {
    const start = 1.8 + leg * period;
    const direction = ((leg + 4) % 4) < 2 ? -1 : 1;
    const from = middle - direction * (leg % 2 ? 0 : span);
    const pounce = findPounce(start, from, direction);
    const impact = start + travel + 1.05;
    const fish = swim(centerFish, impact);
    const side = fish.x < middle ? -1 : 1;
    const fishNearby = !compact && abs(fish.x - middle) < 55;
    const dive = leg % 4 === 0 || (leg % 4 === 2 && fishNearby)
      ? { x: middle + side * Math.min(42, Math.max(29, abs(fish.x - middle))), y: 256, side }
      : null;
    return { leg, start, from, direction, pounce, impact, dive };
  }

  let walk = plan(-1);

  function fishPosition(i: number, t: number) {
    const fish = swim(i, t);
    const { dive, impact } = walk;
    const since = t - impact;
    if (i !== centerFish || !dive || since <= -2.35 || since >= 1.94) return fish;

    // Let the fish linger near the edge, then dart past the outstretched paw.
    const approach = ease(-2.35, -0.68, since) * (1 - ease(0.52, 1.94, since));
    const dart = ease(-0.24, 0.34, since);
    fish.x = mix(fish.x, dive.x + dive.side * (5 + 32 * dart), approach);
    fish.y = mix(fish.y, dive.y + 2 - 9 * dart, approach);
    return fish;
  }

  return (t: number) => {
    const leg = Math.floor((t - 1.8) / period);
    if (leg !== walk.leg) walk = plan(leg);
    const { start, from, direction, pounce, dive, impact } = walk;
    const age = t - start;
    const catchTime = pounce ? age - pounce.age : -Infinity;
    const rest = age - travel;
    const sit = ease(0, 0.33, rest) * (1 - ease(2.67, 3, rest));
    const onGrass = pounce?.bank ? ease(-1.2, -0.5, catchTime) * (1 - ease(0.35, 0.9, catchTime)) : 0;
    // Creep up, wiggle, and spring forward without changing the walking loop.
    const stalk = onGrass * ease(-0.88, -0.48, catchTime) * (1 - ease(-0.42, 0, catchTime));
    const distance = distanceAt(age - 0.18 * stalk);
    const x = from + direction * distance + onGrass * (pounce?.offset ?? 0);
    const ledge = 274 + 12 * clamp((x - rug + rugWidth / 2) / 36);
    const ground = mix(ledge, pounce?.bank ?? ledge, onGrass);
    const jump = arc((catchTime + 0.45) / 0.9);
    const cat = {
      x, ground, direction, jump, sit, stalk,
      stride: (distance + onGrass * 8) * PI / 10,
      resting: rest >= 0,
      crouch: Math.max(0, 1 - abs(catchTime + 0.53) / 0.16),
      land: Math.max(0, 1 - abs(catchTime - 0.5) / 0.13),
    };
    const insects = paths.map((path, i) => {
      const bug = path(t);
      if (pounce?.i === i && catchTime > -0.8 && catchTime < 1.6) {
        const rise = ease(-0.8, -0.12, catchTime);
        const escape = ease(0.12, 1.6, catchTime);
        const contact = rise * (1 - escape);
        bug.x = mix(bug.x, x + direction * 25, contact);
        bug.y = mix(bug.y, ground - 43, contact) - 27 * sin(PI * escape);
        bug.still *= 1 - rise;
      }
      return bug;
    });
    const fish = Array.from({ length: fishCount }, (_, i) => fishPosition(i, t));
    const since = t - impact;
    if (dive && since > -2.35 && since < 1.94) {
      const target = fish[centerFish];
      target.direction = Math.sign(target.x - fishPosition(centerFish, t - 1 / 16).x) || -dive.side;
    }
    const splash = dive && rest >= 0 ? { ...dive, since } : null;
    if (splash) {
      const leap = clamp((since + 0.66) / 0.66);
      const paddle = ease(0.18, 1.1, since);
      const out = ease(0.85, 1.32, since);
      // Turn while only the face is above water, then climb out facing shore.
      cat.direction = since < 0.45 ? splash.side : -splash.side;
      cat.stalk = ease(-1.05, -0.85, since) * (1 - leap);
      cat.crouch = ease(-1.05, -0.68, since) * (1 - leap);
      cat.jump = arc(leap);
      cat.x = mix(middle, splash.x, leap * (1 - 0.55 * paddle) * (1 - out));
      cat.ground = mix(274, splash.y, leap) + 12 * paddle + 6 * out;
      cat.land = Math.max(0, 1 - abs(since - 1.32) / 0.12);
      cat.sit = ease(1.3, 1.46, since) * sit;
    }
    return { cat, insects, fish, splash };
  };
}

export type GardenFrame = ReturnType<ReturnType<typeof createGarden>>;
