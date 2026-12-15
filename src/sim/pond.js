export const VARIETIES = [
  { name: 'Kohaku', base: '#f3e8d1', markings: ['#c64c3c'], fin: '#e7b9a2' },
  { name: 'Taisho Sanke', base: '#f2eadc', markings: ['#c95742', '#2b3030'], fin: '#d8b7a5' },
  { name: 'Showa Sanshoku', base: '#202827', markings: ['#f1e4ca', '#bb4437'], fin: '#9b6b61' },
  { name: 'Tancho', base: '#f5ead7', markings: ['#ba4035'], fin: '#dbbca8' },
  { name: 'Asagi', base: '#91b7b2', markings: ['#2b5b5e', '#e4d7b6'], fin: '#779d9a' },
  { name: 'Shusui', base: '#a8c7c1', markings: ['#38666a', '#c95b43'], fin: '#92a7a0' },
  { name: 'Yamabuki Ogon', base: '#d6a53f', markings: ['#f4d57b'], fin: '#e8c86b' },
  { name: 'Shiro Utsuri', base: '#f0e5d0', markings: ['#202728'], fin: '#aeb4a9' },
  { name: 'Benigoi', base: '#b84532', markings: ['#e9b46b'], fin: '#d77658' },
  { name: 'Platinum Ogon', base: '#d5ddd2', markings: ['#f6f1d8'], fin: '#c4d2c8' },
  { name: 'Butterfly', base: '#d9c18c', markings: ['#b64839', '#314c47'], fin: '#a9c5b7' },
];

export function mulberry32(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ t >>> 15, 1 | t);
    r ^= r + Math.imul(r ^ r >>> 7, 61 | r);
    return ((r ^ r >>> 14) >>> 0) / 4294967296;
  };
}

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const wrap = (v) => (v < 0 ? v + 1 : v > 1 ? v - 1 : v);
const angleDelta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export function createFish(rng, index, variety = VARIETIES[index % VARIETIES.length]) {
  const heading = rng() * Math.PI * 2;
  return {
    id: `koi-${String(index + 1).padStart(2, '0')}`,
    variety: variety.name,
    palette: variety,
    x: .14 + rng() * .72,
    y: .16 + rng() * .68,
    heading,
    targetHeading: heading,
    speed: .014 + rng() * .012,
    targetSpeed: .018 + rng() * .014,
    length: .115 + rng() * .035,
    depth: .18 + rng() * .68,
    depthTarget: .25 + rng() * .55,
    phase: rng() * Math.PI * 2,
    turnBias: (rng() - .5) * .2,
    energy: .7 + rng() * .3,
    hunger: .2 + rng() * .35,
    age: 1 + rng() * 4,
    behavior: 'cruising',
    feedTarget: null,
    patternSeed: rng(),
  };
}

export function createPondSimulation({ seed = 2401, count = 10 } = {}) {
  const rng = mulberry32(seed);
  const fish = Array.from({ length: count }, (_, i) => createFish(rng, i));
  return {
    seed,
    rng,
    time: 0,
    paused: false,
    speed: 1,
    weather: 'clear',
    fish,
    foods: [],
    ripples: [],
    events: [],
    oxygen: .82,
    temperature: .64,
    waterQuality: .91,
    fixedSteps: 0,
  };
}

export function disturbPond(sim, x, y, strength = 1) {
  sim.ripples.push({ x, y, age: 0, strength: clamp(strength, .15, 1.8), radius: .008 });
  if (sim.ripples.length > 32) sim.ripples.shift();
  for (const fish of sim.fish) {
    const dx = fish.x - x;
    const dy = fish.y - y;
    const d = Math.hypot(dx, dy);
    if (d < .18 * strength) {
      fish.targetHeading = Math.atan2(dy, dx) + (sim.rng() - .5) * .7;
      fish.targetSpeed = .04 + strength * .025;
      fish.behavior = 'avoiding';
    }
  }
}

export function feedPond(sim, x = .5, y = .48) {
  for (let i = 0; i < 12; i += 1) {
    sim.foods.push({ x: x + (sim.rng() - .5) * .07, y: y + (sim.rng() - .5) * .05, age: 0, eaten: false });
  }
  disturbPond(sim, x, y, .65);
  for (const fish of sim.fish) fish.feedTarget = { x, y };
}

function updateFish(sim, fish, dt) {
  const nearby = sim.fish.filter((other) => other !== fish && Math.hypot(other.x - fish.x, other.y - fish.y) < .12);
  let separationX = 0;
  let separationY = 0;
  for (const other of nearby) {
    const dx = fish.x - other.x;
    const dy = fish.y - other.y;
    const d = Math.max(.001, Math.hypot(dx, dy));
    separationX += dx / d * (.08 / d);
    separationY += dy / d * (.08 / d);
  }
  if (fish.feedTarget) {
    const dx = fish.feedTarget.x - fish.x;
    const dy = fish.feedTarget.y - fish.y;
    const d = Math.hypot(dx, dy);
    fish.targetHeading = Math.atan2(dy, dx);
    fish.targetSpeed = d < .04 ? .008 : .032;
    fish.behavior = d < .04 ? 'feeding' : 'exploring';
    if (d < .045) fish.feedTarget = null;
  } else {
    fish.turnBias += (sim.rng() - .5) * dt * .12;
    fish.targetHeading += fish.turnBias * dt;
    fish.targetSpeed += Math.sin(sim.time * .18 + fish.phase) * dt * .002;
    fish.behavior = fish.targetSpeed > .03 ? 'gliding' : 'cruising';
  }
  if (fish.x < .1) fish.targetHeading = angleDelta(fish.heading, .08) * .4;
  if (fish.x > .9) fish.targetHeading = angleDelta(fish.heading, Math.PI - .08) * .4;
  if (fish.y < .1) fish.targetHeading = angleDelta(fish.heading, Math.PI / 2) * .4;
  if (fish.y > .9) fish.targetHeading = angleDelta(fish.heading, -Math.PI / 2) * .4;
  fish.targetHeading += Math.atan2(separationY, separationX) * .018;
  fish.heading += clamp(angleDelta(fish.heading, fish.targetHeading), -.8 * dt, .8 * dt);
  fish.speed += (fish.targetSpeed - fish.speed) * Math.min(1, dt * 1.4);
  fish.x = clamp(fish.x + Math.cos(fish.heading) * fish.speed * dt * 4, .035, .965);
  fish.y = clamp(fish.y + Math.sin(fish.heading) * fish.speed * dt * 4, .055, .945);
  fish.depth += (fish.depthTarget - fish.depth) * dt * .12;
  fish.phase += dt * (3.4 + fish.speed * 22);
  fish.hunger = clamp(fish.hunger + dt * .004, 0, 1);
  fish.energy = clamp(fish.energy - dt * .0012 + (fish.behavior === 'feeding' ? dt * .01 : 0), 0, 1);
  fish.age += dt / 1800;
}

export function stepPond(sim, dt = 1 / 60) {
  if (sim.paused) return;
  const step = dt * sim.speed;
  sim.time += step;
  sim.fixedSteps += 1;
  for (const fish of sim.fish) updateFish(sim, fish, step);
  for (const ripple of sim.ripples) { ripple.age += step; ripple.radius += step * .22; }
  sim.ripples = sim.ripples.filter((ripple) => ripple.age < 3.8);
  for (const food of sim.foods) {
    food.age += step;
    for (const fish of sim.fish) {
      if (!food.eaten && Math.hypot(fish.x - food.x, fish.y - food.y) < .018) {
        food.eaten = true;
        fish.hunger = clamp(fish.hunger - .18, 0, 1);
        fish.energy = clamp(fish.energy + .06, 0, 1);
      }
    }
  }
  sim.foods = sim.foods.filter((food) => !food.eaten && food.age < 18);
}

export function spineForFish(fish, time, samples = 28) {
  const points = [];
  const wave = .006 + fish.speed * .36;
  for (let i = 0; i < samples; i += 1) {
    const t = i / (samples - 1);
    const distance = (t - .5) * fish.length;
    const bend = Math.sin(fish.phase - t * 10.5) * wave * (t * .8 + .12);
    const curve = Math.sin(fish.phase * .2 + t * 3) * .004 * t;
    const nx = -Math.sin(fish.heading);
    const ny = Math.cos(fish.heading);
    points.push({ x: fish.x + Math.cos(fish.heading) * distance + nx * (bend + curve), y: fish.y + Math.sin(fish.heading) * distance + ny * (bend + curve), t });
  }
  return points;
}
