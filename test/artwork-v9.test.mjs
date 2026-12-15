import test from 'node:test';
import assert from 'node:assert/strict';
import {createPondSimulation,stepPond,feedPond,startleAt,koiLength} from '../src/sim/pond.js';
function fixture(aspect=1.7){
 const p=createPondSimulation({seed:2401,count:4});p.aspect=aspect;
 p.fish.forEach((f,i)=>{f.length=[.13,.11,.095,.105][i];f.x=[.34,.65,.55,.75][i];f.y=[.36,.30,.65,.66][i];f.heading=[.8,2.1,3.7,-.9][i];f.speed=f.temperament.cruise;});
 return p;
}
test('four independent temperaments and 18 small creatures',()=>{
 const p=fixture();assert.equal(new Set(p.fish.map(f=>f.temperament.name)).size,4);
 assert.equal(p.creatures.filter(e=>e.kind==='shrimp').length,9);assert.equal(p.creatures.filter(e=>e.kind==='minnow').length,6);assert.equal(p.creatures.filter(e=>e.kind==='snail').length,3);
});
test('click startles only the selected fish, then it recovers',()=>{
 const p=fixture(),f=p.fish[0];assert.equal(startleAt(p,f.x,f.y),f.id);assert.ok(f.fear>0);assert.ok(p.fish.slice(1).every(q=>q.fear===0));
 let peak=f.speed;for(let i=0;i<600;i++){stepPond(p);peak=Math.max(peak,f.speed)}assert.ok(peak>.06);assert.equal(f.fear,0);
});
test('independent movement and bounded positions survive feeding and disturbance',()=>{
 for(const a of [1.3,1.7,2.6]){
  const p=fixture(a);let travel=[0,0,0,0];let prev=p.fish.map(f=>[f.x,f.y]);
  for(let i=0;i<36000;i++){if(i%1800===0)feedPond(p,i%3600===0?.02:.98,.98);if(i%3600===0){const f=p.fish[(i/3600)%4];startleAt(p,f.x,f.y)}stepPond(p);
   for(const [j,f] of p.fish.entries()){const L=koiLength(f,a),mx=.76*L/a+.022,my=.76*L+.022;assert.ok(Number.isFinite(f.x)&&Number.isFinite(f.y));assert.ok(f.x>=mx-1e-8&&f.x<=1-mx+1e-8&&f.y>=my-1e-8&&f.y<=1-my+1e-8);travel[j]+=Math.hypot((f.x-prev[j][0])*a,f.y-prev[j][1]);prev[j]=[f.x,f.y];}
   assert.ok(p.oxygen>=0&&p.oxygen<=1&&p.waterQuality>=0&&p.waterQuality<=1);
  }
  assert.ok(travel.every(n=>n>1));assert.ok(new Set(travel.map(n=>n.toFixed(2))).size>1);
 }
});
test('pausing freezes simulated time and positions',()=>{const p=fixture();p.paused=true;const x=p.fish[0].x;stepPond(p);assert.equal(p.time,0);assert.equal(p.fish[0].x,x);});
