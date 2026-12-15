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
      fish.targetSpeed = .045;
      fish.behavior = 'avoiding';
    }
  }
}

export function feedPond(sim, x = .5, y = .48) {
  for (let i = 0; i < 12; i += 1) {
    sim.foods.push({ x: x + (sim.rng() - .5) * .07, y: y + (sim.rng() - .5) * .05, age: 0, eaten: false });
  }
  disturbPond(sim, x, y, .65);
  for (const fish of sim.fish) { fish.feedTarget = { x, y }; fish.feedSince=sim.time; }
}

function updateFish(sim, fish, dt) {
  // Swim in a metric space so the turning radius is consistent on wide screens.
  const aspect=sim.aspect||1.7, m=Math.max(.08,fish.length*.85);
  const mx=m,my=Math.min(.38,m*aspect);
  const x0=mx,x1=1-mx,y0=my,y1=1-my;
  const x=fish.x,y=fish.y;
  if(fish.cruisePhase===undefined)fish.cruisePhase=fish.patternSeed*6.283;
  fish.cruisePhase+=dt*.075;
  let desired=fish.heading+Math.sin(fish.cruisePhase)*.48;
  let vx=Math.cos(desired),vy=Math.sin(desired);
  if(fish.feedTarget){
    const tx=clamp(fish.feedTarget.x,x0+.02,x1-.02),ty=clamp(fish.feedTarget.y,y0+.02,y1-.02);
    const dx=(tx-x)*aspect,dy=ty-y,d=Math.hypot(dx,dy);
    if(d<.055||sim.time-(fish.feedSince??sim.time)>24){fish.feedTarget=null;fish.feedSince=undefined;}
    else{fish.feedSince??=sim.time;vx=dx/d;vy=dy/d;}
  }
  // Continuous inward force begins well before the silhouette reaches an edge.
  const left=clamp((x0+.12-x)/.12,0,1.8),right=clamp((x-x1+.12)/.12,0,1.8);
  const top=clamp((y0+.17-y)/.17,0,1.8),bottom=clamp((y-y1+.17)/.17,0,1.8);
  vx+=3.8*(left*left-right*right);vy+=3.8*(top*top-bottom*bottom);
  for(const other of sim.fish){if(other===fish)continue;const dx=(x-other.x)*aspect,dy=y-other.y,d=Math.hypot(dx,dy);if(d>.0001&&d<.19){const f=.42*(1-d/.19)**2;vx+=dx/d*f;vy+=dy/d*f;}}
  const target=Math.atan2(vy,vx);
  const turn=clamp(angleDelta(fish.heading,target),-.68*dt,.68*dt);
  fish.heading+=turn;fish.targetHeading=target;
  const cruise=.038+.009*Math.sin(fish.cruisePhase*1.7);
  const desiredSpeed=fish.feedTarget?.052:cruise;
  fish.speed+=(desiredSpeed-fish.speed)*(1-Math.exp(-dt*1.3));
  fish.speed=clamp(fish.speed,.014,.055);
  const nx=x+Math.cos(fish.heading)*fish.speed*dt/aspect,ny=y+Math.sin(fish.heading)*fish.speed*dt;
  fish.x=clamp(nx,x0,x1);fish.y=clamp(ny,y0,y1);
  fish.depth+=(fish.depthTarget-fish.depth)*dt*.12;
  fish.phase+=dt*(1.9+fish.speed*8);
  fish.hunger=clamp(fish.hunger+dt*.004,0,1);
  fish.energy=clamp(fish.energy-dt*.0012,0,1);
  fish.age+=dt/1800;
  fish.behavior=fish.feedTarget?'exploring':'cruising';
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
