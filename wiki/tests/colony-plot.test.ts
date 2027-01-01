import assert from 'node:assert/strict';
import test from 'node:test';
import { cell, side, canopyFit, colonyPlot } from '../src/lib/check/colony-plot.ts';
import { colonySlots } from '../src/lib/check/flora.ts';
import { entries } from '../src/lib/data.ts';
import { rules } from '../src/lib/rules.ts';

const kind = rules('en').kinds.find((k) => k.id === 'core:flora')!;
const field = { cover: 500, dense: false, hosts: true };
const single = { colony_per_cell_milli: 1000 };

test('cover fades outside either end of the declared band, including a zero-width band', () => {
  assert.deepEqual([149, 150, 225, 300, 450, 525, 600, 700].map(c => canopyFit(300, 450, c)),
    [0, 0, 500, 1000, 1000, 500, 0, 0]);
  assert.equal(canopyFit(400, 400, 400), 1000);
  assert.equal(colonyPlot(kind, { ...single, canopy_min_milli: 650 }, field).groups, 0);
});

test('each suitable cell gets one centre. Growth and density preserve existing centres', () => {
  const { plants } = colonyPlot(kind, single, field);
  assert.equal(plants.length, side ** 2);
  const larger = colonyPlot(kind, { ...single, colony_size_min: 5, colony_size_max: 5 }, { ...field, dense: true });
  assert.ok(larger.groups > plants.length);
  for (const p of plants) assert.ok(larger.plants.some(q => q.x === p.x && q.z === p.z));
  assert.equal(colonyPlot(kind, {}, field).plants.length, 0);
});

test('climate moisture fills spare wetland sites only below the drainage threshold', () => {
  const marsh = { ...single, moisture_min_milli: 450, moisture_max_milli: 900, colony_marsh_damp_milli: 680 };
  const at = (drainage: number, moisture: number, patch = {}) =>
    colonyPlot(kind, { ...marsh, ...patch }, { ...field, valley: { drainage, moisture } });
  assert.equal(at(449, 679).groups, 0);
  assert.equal(at(449, 680).groups, side ** 2);
  assert.deepEqual(at(450, 0).plants, at(449, 680).plants);
  assert.equal(at(901, 800).groups, 0);
  assert.equal(at(449, 800, { biomes: { wetland_valley: 0 } }).fit, 0);
  assert.equal(at(449, 800, { damp_max_milli: 850 }).fit, 500);
  assert.equal(at(449, 800, { damp_min_milli: 850 }).fit, 0);
  assert.equal(at(449, 800, { colony_marsh_damp_milli: undefined }).fit, 0);
});

test('a required host can be absent, nearby or supporting the group', () => {
  const near = { ...single, colony_near: ['tree'], colony_near_mm: 100 };
  assert.equal(colonyPlot(kind, near, { ...field, hosts: false }).groups, 0);
  for (const on of [true, false]) {
    const { hosts, plants } = colonyPlot(kind, { ...near, colony_on_host: on }, field);
    assert.equal(hosts.length, side ** 2);
    assert.equal(plants.length, hosts.length);
    plants.forEach((p, i) => {
      const d = Math.hypot(p.x - hosts[i]!.x, p.z - hosts[i]!.z);
      assert.ok(on ? Math.abs(d - 400) < 1e-6 : d <= 100);
    });
  }
});

test('Core colonies and a saturated plot stay inside their cells and budget', () => {
  const saturated = { colony_per_cell_milli: 8000, colony_size_min: 24, colony_size_max: 24 };
  for (const def of [saturated, ...entries(kind.id).map(e => e.rec)]) {
    const { plants } = colonyPlot(kind, def, { ...field, dense: true });
    const counts = Array<number>(side ** 2).fill(0);
    for (const { x, z } of plants) {
      assert.ok(x >= 0 && z >= 0 && x < cell * side && z < cell * side);
      const index = Math.floor(z / cell) * side + Math.floor(x / cell);
      counts[index] = counts[index]! + 1;
    }
    assert.ok(counts.every(n => n <= colonySlots));
    if (def === saturated) assert.ok(counts.every(n => n === colonySlots));
  }
});
