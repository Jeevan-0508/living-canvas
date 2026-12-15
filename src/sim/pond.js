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
  for (const fish of sim.fish) { if(fish.fear>0)continue; const a=fish.patternSeed*6.283;fish.feedTarget={x:clamp(x+Math.cos(a)*.045,.08,.92),y:clamp(y+Math.sin(a)*.05,.10,.90)};fish.feedSince=sim.time;fish.feedReady=sim.time+(1-fish.temperament.curiosity)*5; }
}

// Independent waypoint selection with acceleration, damped turning and look-ahead avoidance.
function updateFish(sim,f,dt){
 const aspect=sim.aspect||1.7,L=koiLength(f,aspect),p=f.temperament;
 const mx=.76*L/aspect+.022,my=.76*L+.022,x=f.x,y=f.y;
 const x0=mx,x1=1-mx,y0=my,y1=1-my;
 let goal=f.waypoint;
 const goalDistance=goal?Math.hypot((goal.x-x)*aspect,goal.y-y):Infinity;
 if(!goal||goalDistance<.035||sim.time>=f.nextChoice){
  const angle=f.heading+(sim.rng()-.5)*(1.3+p.curiosity*1.5);
  const reach=.17+sim.rng()*.23;
  f.waypoint=goal={x:clamp(x+Math.cos(angle)*reach/aspect,x0+.035,x1-.035),y:clamp(y+Math.sin(angle)*reach,y0+.035,y1-.035)};
  f.nextChoice=sim.time+7+sim.rng()*9;
  if(!f.feedTarget&&f.fear<=0&&sim.rng()<.24)f.restUntil=sim.time+p.rest*(.4+sim.rng()*.6);
 }
 if(!f.feedTarget&&f.fear<=0&&f.hunger>.48&&sim.foods.length){
   let best=null,dist=.32*p.curiosity+.07;
   for(const food of sim.foods){if(food.eaten)continue;const d=Math.hypot((food.x-x)*aspect,food.y-y);if(d<dist){dist=d;best=food}}
   if(best){f.feedTarget={x:best.x,y:best.y};f.feedSince=sim.time;f.feedReady=sim.time+.4+(1-p.curiosity)*2;}
 }
 let desired=Math.atan2(goal.y-y,(goal.x-x)*aspect);
 let targetSpeed=p.cruise*(.92+.08*Math.sin(sim.time*.43+f.patternSeed*19));
 let turnRate=p.turn,state='cruising';
 if(f.restUntil>sim.time){targetSpeed*=.48;state='gliding'}
 if(f.feedTarget&&sim.time>=f.feedReady){
  const dx=(clamp(f.feedTarget.x,x0+.025,x1-.025)-x)*aspect,dy=clamp(f.feedTarget.y,y0+.025,y1-.025)-y,d=Math.hypot(dx,dy);
  if(d<.045||sim.time-f.feedSince>27){f.feedTarget=null;f.nextChoice=sim.time;}
  else{desired=Math.atan2(dy,dx);targetSpeed=p.cruise+.012;state='curious'}
 }
 if(f.fear>0){
  f.fear=Math.max(0,f.fear-dt);const panic=clamp(f.fear/1.6,0,1);
  desired=f.escapeHeading;targetSpeed=p.cruise+.084*p.skittishness*panic;turnRate=1.6;state='startled';
  if(f.fear===0){f.waypoint=null;f.nextChoice=sim.time+1}
 }
 let vx=Math.cos(desired),vy=Math.sin(desired);
 // Anticipate the silhouette approaching the bank instead of reversing at the wall.
 const look=.9+f.speed*5,px=x+Math.cos(f.heading)*f.speed*look/aspect,py=y+Math.sin(f.heading)*f.speed*look;
 const left=clamp((x0+.09-px)/.09,0,2),right=clamp((px-x1+.09)/.09,0,2),top=clamp((y0+.10-py)/.10,0,2),bottom=clamp((py-y1+.10)/.10,0,2);
 vx+=3.8*(left*left-right*right);vy+=3.8*(top*top-bottom*bottom);
 const near=Math.max(left,right,top,bottom);
 if(near>.75&&state!=='startled')targetSpeed*=1-.45*clamp((near-.75)/.8,0,1);
 // Predict encounters; steer around other koi without mirroring their movements.
 for(const o of sim.fish){
  if(o===f)continue;
  const dx=(x-o.x)*aspect+(Math.cos(f.heading)*f.speed-Math.cos(o.heading)*o.speed)*.8,dy=y-o.y+(Math.sin(f.heading)*f.speed-Math.sin(o.heading)*o.speed)*.8,d=Math.hypot(dx,dy),safe=.58*(L+koiLength(o,aspect));
  if(d>.0001&&d<safe){const k=1.9*(1-d/safe)**2;vx+=dx/d*k;vy+=dy/d*k}
 }
 const target=Math.atan2(vy,vx),command=clamp(angleDelta(f.heading,target)*2.1,-turnRate,turnRate);
 f.turnVelocity=(f.turnVelocity||0)+(command-(f.turnVelocity||0))*(1-Math.exp(-dt*5));
 const oldHeading=f.heading;f.heading+=f.turnVelocity*dt;f.targetHeading=target;
 f.speed+=(targetSpeed-f.speed)*(1-Math.exp(-dt*(state==='startled'?4.5:1.55)));
 f.speed=clamp(f.speed,.008,.14);
 const heading=(oldHeading+f.heading)/2,nx=x+Math.cos(heading)*f.speed*dt/aspect,ny=y+Math.sin(heading)*f.speed*dt;
 f.x=clamp(nx,x0,x1);f.y=clamp(ny,y0,y1);
 if(f.x!==nx||f.y!==ny){f.speed*=.96;f.waypoint={x:.5+(sim.rng()-.5)*.24,y:.5+(sim.rng()-.5)*.24};f.nextChoice=sim.time+8}
 f.phase+=dt*(p.beat+f.speed*12);f.depth+=(f.depthTarget-f.depth)*dt*.12;
 f.hunger=clamp(f.hunger+dt*.004,0,1);f.energy=clamp(f.energy+dt*(state==='gliding'?.006:state==='startled'?-.017:-.0012),0,1);f.age+=dt/1800;f.behavior=state;
}
function updateCreatures(sim,dt){
 const a=sim.aspect||1.7,all=sim.creatures||[];
 for(const e of all){
  e.phase+=dt*(e.kind==='minnow'?2.4:.75);e.fear=Math.max(0,e.fear-dt);
  let speed=e.kind==='snail'?.0018:e.kind==='shrimp'?e.pace*.55:e.pace*2;
  let vx=Math.cos(e.heading),vy=Math.sin(e.heading);
  if(e.kind==='minnow'&&e.fear<=0){for(const n of all){if(n===e||n.kind!=='minnow')continue;const dx=(n.x-e.x)*a,dy=n.y-e.y,d=Math.hypot(dx,dy);if(d>.001&&d<.2){const k=d<.028?-.8:.18;vx+=dx/d*k;vy+=dy/d*k}}}
  if(e.kind==='shrimp'&&e.fear<=0){speed*=.2+.8*Math.pow(Math.max(0,Math.sin(e.phase+e.pace*100)),2);let food=null,dist=.17;for(const f of sim.foods){const d=Math.hypot((f.x-e.x)*a,f.y-e.y);if(d<dist){dist=d;food=f}}if(food&&dist>.007){vx+=(food.x-e.x)*a/dist*.75;vy+=(food.y-e.y)/dist*.75}}
  if(e.kind!=='snail'){for(const f of sim.fish){const dx=(e.x-f.x)*a,dy=e.y-f.y,d=Math.hypot(dx,dy);if(d>.001&&d<.12){const k=1.5*(1-d/.12);vx+=dx/d*k;vy+=dy/d*k}}}
  if(e.fear>0&&e.kind!=='snail')speed+=.045*e.fear;
  vx+=2*clamp((.10-e.x)/.07,0,1)-2*clamp((e.x-.90)/.07,0,1);
  vy+=2*clamp((.10-e.y)/.07,0,1)-2*clamp((e.y-.90)/.07,0,1);
  const target=Math.atan2(vy,vx)+Math.sin(e.phase*.37+e.pace*100)*.3;
  e.heading+=clamp(angleDelta(e.heading,target),-1.6*dt,1.6*dt);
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
  for(const food of sim.foods){if(food.eaten)continue;for(const e of sim.creatures||[]){if(e.kind==='shrimp'&&Math.hypot((e.x-food.x)*(sim.aspect||1.7),e.y-food.y)<.012){food.eaten=true;e.energy=clamp((e.energy||.4)+.1,0,1);break}}}
  sim.foods = sim.foods.filter((food) => !food.eaten && food.age < 18);
  const burden=Math.min(.12,sim.foods.length*.0015),oxygenTarget=sim.weather==='rain'?.93:.83;
  sim.oxygen=clamp(sim.oxygen+(oxygenTarget-burden-sim.oxygen)*step*.04,0,1);
  sim.waterQuality=clamp(sim.waterQuality+(.95-burden-sim.waterQuality)*step*.025,0,1);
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
