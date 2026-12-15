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

export const TEMPERAMENTS=[
 {name:'Zen',cruise:.028,turn:.52,curiosity:.33,skittishness:.48,beat:1.55,rest:7},
 {name:'Explorer',cruise:.046,turn:.75,curiosity:.91,skittishness:.69,beat:2.05,rest:3},
 {name:'Shy',cruise:.034,turn:.61,curiosity:.43,skittishness:1,beat:1.78,rest:5},
 {name:'Playful',cruise:.041,turn:.85,curiosity:.77,skittishness:.82,beat:2.35,rest:2}
];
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
    temperament: TEMPERAMENTS[index%TEMPERAMENTS.length],
    fear:0, escapeHeading:heading, nextChoice:1+index*.8, wanderHeading:heading, restUntil:0, feedReady:0,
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
    creatures:Array.from({length:18},(_,i)=>({id:'creature-'+i,kind:i<9?'shrimp':i<15?'minnow':'snail',x:.1+rng()*.8,y:.12+rng()*.76,heading:rng()*Math.PI*2,phase:rng()*Math.PI*2,pace:.004+rng()*.012,fear:0})),
    foods: [],
    ripples: [],
    events: [],
    oxygen: .82,
    temperature: .64,
    waterQuality: .91,
    fixedSteps: 0,
  };
}

// Physical hit testing matches the rendered koi silhouette. One click, one animal.
export function koiLength(f,aspect){return Math.min(f.length*aspect*1.34,.32)}
export function pickFish(sim,x,y){
 const a=sim.aspect||1.7;
 let best=null,score=Infinity;
 for(const f of sim.fish){
  const dx=(x-f.x)*a,dy=y-f.y,L=koiLength(f,a),cs=Math.cos(f.heading),sn=Math.sin(f.heading);
  const u=(dx*cs+dy*sn)/L,v=(-dx*sn+dy*cs)/L;
  const d=((u-.04)/.56)**2+(v/.17)**2;
  if(d<=1&&d<score){best=f;score=d;}
 }
 return best;
}
export function disturbPond(sim,x,y,strength=1){
 sim.ripples.push({x,y,age:0,strength:clamp(strength,.15,1.8),radius:.008});
 if(sim.ripples.length>32)sim.ripples.shift();
}
export function startleAt(sim,x,y){
 disturbPond(sim,x,y,.8);
 const f=pickFish(sim,x,y);
 if(f){
  const a=sim.aspect||1.7,dx=(f.x-x)*a,dy=f.y-y;
  const angle=Math.hypot(dx,dy)>.015?Math.atan2(dy,dx):f.heading;
  f.escapeHeading=f.heading+clamp(angleDelta(f.heading,angle),-1.1,1.1);
  f.fear=1.6+f.temperament.skittishness*1.5;f.feedTarget=null;f.restUntil=0;f.behavior='startled';
  return f.id;
 }
 let small=null,dmin=.024;
 for(const e of sim.creatures||[]){const d=Math.hypot((e.x-x)*(sim.aspect||1.7),e.y-y);if(d<dmin){dmin=d;small=e}}
 if(small){small.fear=1.4;small.heading=Math.atan2(small.y-y,(small.x-x)*(sim.aspect||1.7));return small.id}
 return null;
}

export function feedPond(sim, x = .5, y = .48) {
  for (let i = 0; i < 12; i += 1) {
    sim.foods.push({ x: x + (sim.rng() - .5) * .07, y: y + (sim.rng() - .5) * .05, age: 0, eaten: false });
  }
  disturbPond(sim, x, y, .65);
  for (const fish of sim.fish) { if(fish.fear>0)continue; fish.feedTarget={x,y};fish.feedSince=sim.time;fish.feedReady=sim.time+(1-fish.temperament.curiosity)*5; }
}

function updateFish(sim,f,dt){
 const a=sim.aspect||1.7,L=koiLength(f,a),p=f.temperament;
 const mx=.7*L/a+.025,my=.7*L+.025,x=f.x,y=f.y;
 const x0=mx,x1=1-mx,y0=my,y1=1-my;
 if(sim.time>=f.nextChoice){
  f.wanderHeading=f.heading+(sim.rng()-.5)*(1.3+p.curiosity);
  f.nextChoice=sim.time+3+sim.rng()*6;
  if(!f.feedTarget&&f.fear<=0&&sim.rng()<.24)f.restUntil=sim.time+p.rest*(.4+sim.rng()*.6);
 }
 let desired=f.wanderHeading+Math.sin(sim.time*.19+f.patternSeed*19)*.22;
 let targetSpeed=p.cruise*(.86+.14*Math.sin(sim.time*.31+f.patternSeed*23));
 let turnRate=p.turn,state='cruising';
 if(f.restUntil>sim.time){targetSpeed*=.40;state='gliding';}
 if(f.feedTarget&&sim.time>=f.feedReady){
  const dx=(clamp(f.feedTarget.x,x0+.02,x1-.02)-x)*a,dy=clamp(f.feedTarget.y,y0+.02,y1-.02)-y,d=Math.hypot(dx,dy);
  if(d<.045||sim.time-f.feedSince>27){f.feedTarget=null;f.nextChoice=sim.time;}
  else{desired=Math.atan2(dy,dx);targetSpeed=p.cruise+.012;state='curious';}
 }
 if(f.fear>0){f.fear=Math.max(0,f.fear-dt);const panic=clamp(f.fear/1.6,0,1);desired=f.escapeHeading;targetSpeed=p.cruise+.092*p.skittishness*panic;turnRate=1.85;state='startled';if(f.fear===0){f.wanderHeading=f.heading;f.nextChoice=sim.time+1;}}
 let vx=Math.cos(desired),vy=Math.sin(desired);
 const left=clamp((x0+.11-x)/.11,0,2),right=clamp((x-x1+.11)/.11,0,2),top=clamp((y0+.14-y)/.14,0,2),bottom=clamp((y-y1+.14)/.14,0,2);
 vx+=4.5*(left*left-right*right);vy+=4.5*(top*top-bottom*bottom);
 for(const o of sim.fish){if(o===f)continue;const dx=(x-o.x)*a,dy=y-o.y,d=Math.hypot(dx,dy),safe=.55*(L+koiLength(o,a));if(d>.0001&&d<safe){const k=1.3*(1-d/safe)**2;vx+=dx/d*k;vy+=dy/d*k;}}
 const target=Math.atan2(vy,vx);
 f.heading+=clamp(angleDelta(f.heading,target),-turnRate*dt,turnRate*dt);
 f.targetHeading=target;
 f.speed+=(targetSpeed-f.speed)*(1-Math.exp(-dt*(state==='startled'?5:1.45)));
 f.speed=clamp(f.speed,.008,.15);
 f.x=clamp(x+Math.cos(f.heading)*f.speed*dt/a,x0,x1);f.y=clamp(y+Math.sin(f.heading)*f.speed*dt,y0,y1);
 f.phase+=dt*(p.beat+f.speed*12);
 f.depth+=(f.depthTarget-f.depth)*dt*.12;f.hunger=clamp(f.hunger+dt*.004,0,1);f.energy=clamp(f.energy-dt*.0012,0,1);f.age+=dt/1800;f.behavior=state;
}
function updateCreatures(sim,dt){
 const a=sim.aspect||1.7;
 for(const e of sim.creatures||[]){
  e.phase+=dt*(e.kind==='minnow'?2.4:.75);e.fear=Math.max(0,e.fear-dt);
  let speed=e.kind==='snail'?.0018:e.kind==='shrimp'?e.pace*.55:e.pace*2;
  if(e.fear>0)speed+=.07*e.fear;
  e.heading+=Math.sin(e.phase*.42)*dt*.40;
  if(e.x<.09||e.x>.91||e.y<.09||e.y>.91)e.heading+=clamp(angleDelta(e.heading,Math.atan2(.5-e.y,(.5-e.x)*a)),-1.7*dt,1.7*dt);
  e.x=clamp(e.x+Math.cos(e.heading)*speed*dt/a,.055,.945);e.y=clamp(e.y+Math.sin(e.heading)*speed*dt,.055,.945);
 }
}
export function stepPond(sim, dt = 1 / 60) {
  if (sim.paused) return;
  const step = dt * sim.speed;
  sim.time += step;
  sim.fixedSteps += 1;
  for (const fish of sim.fish) updateFish(sim, fish, step);
  updateCreatures(sim,step);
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
