import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildLattice, routeToDomain, LATTICE_COLUMNS } from './layout.ts';
import {
  actionPotential,
  advancePulses,
  isSpent,
  routePath,
  spawnPulse,
  MAX_PULSES,
  WAVE_LENGTH,
} from './draw.ts';
import { DOMAINS } from '../../content/types.ts';

const layout = buildLattice(1200, 800);
const random = () => 0.5;

/** A cheap deterministic stream, so the routing tests cover many different paths. */
function stream(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

test('a routed path is contiguous and runs from the first column to a terminal', () => {
  const rng = stream(7);
  const byEdge = new Map(layout.edges.map((edge) => [edge.id, edge]));
  const byNode = new Map(layout.nodes.map((node) => [node.id, node]));
  for (let run = 0; run < 50; run += 1) {
    const path = routePath(layout, rng);
    assert.equal(path.length, LATTICE_COLUMNS - 1);
    const edges = path.map((id) => byEdge.get(id));
    assert.ok(edges.every((edge) => edge !== undefined), 'path names an unknown edge');
    assert.equal(byNode.get(edges[0]!.from)?.column, 0);
    assert.notEqual(byNode.get(edges.at(-1)!.to)?.domain, null);
    for (let index = 1; index < edges.length; index += 1) {
      assert.equal(edges[index]!.from, edges[index - 1]!.to, 'path breaks between edges');
    }
  }
});

test('a spawned pulse starts at the head of its route', () => {
  const pulse = spawnPulse(layout, random);
  assert.equal(pulse.s, 0);
  assert.ok(pulse.speed > 0);
  assert.ok(pulse.path.length > 0);
});

test('a pulse can be sent down a given route', () => {
  for (const domain of DOMAINS) {
    const route = routeToDomain(layout, domain);
    assert.deepEqual(spawnPulse(layout, random, route).path, route);
  }
});

test('advancing moves a pulse forward', () => {
  const pulse = spawnPulse(layout, random);
  const [moved] = advancePulses([pulse], 16);
  assert.ok(moved);
  assert.ok(moved.s > pulse.s);
});

test('a pulse is retired once its whole wave has reached the terminal', () => {
  const pulse = spawnPulse(layout, random);
  const arriving = { ...pulse, s: pulse.path.length };
  assert.equal(isSpent(arriving), false, 'the tail is still on the path');
  const spent = { ...pulse, s: pulse.path.length + WAVE_LENGTH - 0.001 };
  assert.equal(advancePulses([spent], 100).length, 0);
});

test('pulse count never exceeds the cap', () => {
  assert.ok(MAX_PULSES <= 3);
  const crowd = Array.from({ length: MAX_PULSES + 5 }, () => spawnPulse(layout, random));
  assert.ok(advancePulses(crowd, 16).length <= MAX_PULSES);
});

test('the action potential rests at both ends of the wave', () => {
  assert.equal(actionPotential(0), 0);
  assert.equal(actionPotential(1), 0);
  assert.equal(actionPotential(-0.5), 0);
  assert.equal(actionPotential(1.5), 0);
});

test('the action potential rises steeply, peaks once, then undershoots and recovers', () => {
  const samples = Array.from({ length: 201 }, (_, index) => actionPotential(index / 200));
  const peak = Math.max(...samples);
  const trough = Math.min(...samples);
  const peakAt = samples.indexOf(peak) / 200;
  const troughAt = samples.indexOf(trough) / 200;
  assert.ok(peak > 0.95 && peak <= 1, `peak ${peak}`);
  assert.ok(peakAt < 0.25, `the rise has to be the steep side, peaked at ${peakAt}`);
  assert.ok(trough < 0 && trough > -0.35, `undershoot must stay faint, got ${trough}`);
  assert.ok(troughAt > peakAt, 'the undershoot follows the peak');
  // Continuous: no step between neighbouring samples is large enough to draw a kink.
  for (let index = 1; index < samples.length; index += 1) {
    assert.ok(Math.abs(samples[index]! - samples[index - 1]!) < 0.08);
  }
});
