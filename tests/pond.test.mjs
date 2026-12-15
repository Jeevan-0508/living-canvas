import test from 'node:test';
import assert from 'node:assert/strict';
import { createPondSimulation, spineForFish, stepPond } from '../src/sim/pond.js';

test('seeded pond creates a stable school and articulated spines', () => {
  const a = createPondSimulation({ seed: 2401, count: 10 });
  const b = createPondSimulation({ seed: 2401, count: 10 });
  assert.deepEqual(a.fish.map(({ id, variety, x, y }) => ({ id, variety, x, y })), b.fish.map(({ id, variety, x, y }) => ({ id, variety, x, y })));
  assert.equal(spineForFish(a.fish[0], 0, 28).length, 28);
});

test('fixed steps move fish while preserving pond bounds', () => {
  const sim = createPondSimulation({ seed: 8, count: 6 });
  const before = sim.fish.map((fish) => [fish.x, fish.y]);
  for (let i = 0; i < 600; i += 1) stepPond(sim);
  assert.ok(sim.fixedSteps === 600);
  assert.ok(sim.fish.some((fish, i) => fish.x !== before[i][0] || fish.y !== before[i][1]));
  for (const fish of sim.fish) { assert.ok(fish.x >= .035 && fish.x <= .965); assert.ok(fish.y >= .055 && fish.y <= .945); }
});
