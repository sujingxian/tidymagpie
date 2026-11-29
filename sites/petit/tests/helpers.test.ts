import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bestFor, planetHelpers, PLANET_JOBS, SKILLS, type HelperNeighbor } from '../src/lib/helpers.ts';

const neighbors: HelperNeighbor[] = JSON.parse(readFileSync(new URL('../src/data/neighbors.json', import.meta.url), 'utf8'));
const skillIds = SKILLS.map((s) => s.id as string);

test('every neighbor record has the helper fields, with known values', () => {
  for (const n of neighbors) {
    assert.ok(Array.isArray(n.voyage) && Array.isArray(n.talents), n.id);
    assert.ok([null, 'standard', 'seasonal', 'disputed'].includes(n.season), n.id);
    const seen = new Set<string>();
    for (const v of n.voyage) {
      assert.ok(skillIds.includes(v.skill), `${n.id}: unknown skill ${v.skill}`);
      assert.ok(['expert', 'enthusiast', 'struggles'].includes(v.level), `${n.id}: ${v.level}`);
      assert.ok(!seen.has(v.skill), `${n.id}: ${v.skill} twice`);
      seen.add(v.skill);
      if (v.other) assert.equal(v.agree, false, `${n.id}: a disagreement cannot be marked as agreed`);
    }
    for (const t of n.talents) assert.match(t.effect, /\.$/, `${n.id}: ${t.name}`);
    if (n.type === 'base') assert.equal(n.voyage.length + n.talents.length, 0, `${n.id} is a story neighbor`);
  }
});

test('best helpers come out Experts first and leave out neighbors who struggle', () => {
  const fishing = bestFor(neighbors, 'fishing').map((x) => x.n.id);
  assert.equal(fishing[0], 'msafiri');
  assert.ok(!fishing.includes('isaki'));
  assert.ok(!fishing.includes('harpeno'));
  const mining = bestFor(neighbors, 'mining');
  assert.deepEqual(mining.filter((x) => x.s.level === 'expert').map((x) => x.n.id), ['manna', 'rebella']);
  for (const s of SKILLS) assert.ok(bestFor(neighbors, s.id).length > 0, `nobody helps with ${s.id}`);
});

test('each planet job has someone, from a talent that exists', () => {
  for (const job of PLANET_JOBS) assert.ok(planetHelpers(neighbors, job.talent).length > 0, job.id);
});
