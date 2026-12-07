import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// The pages read these fields without checking them, so a record that leaves one out would render wrongly
// without failing the build. These tests are about the shape of the data, not its values.
const json = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const neighbors: Array<Record<string, any>> = json('../src/data/neighbors.json');
const site = json('../src/data/site.json');
const ISO = /^\d{4}-\d{2}-\d{2}$/;

test('every neighbor says whether it is in the launch lineup', () => {
  for (const n of neighbors) {
    assert.equal(typeof n.inLaunch, 'boolean', `${n.id}: inLaunch`);
    assert.equal(typeof n.inFinalBeta, 'boolean', `${n.id}: inFinalBeta`);
    if (n.type === 'base') assert.equal(n.inLaunch, true, `${n.id} is a story neighbor`);
    // A neighbor outside the lineup cannot be met, so it has no season and its meeting text has to say so.
    if (!n.inLaunch) {
      assert.equal(n.season, null, `${n.id}: season`);
      assert.match(n.meet, /^Not in the game/, `${n.id}: meet`);
    }
    if (n.season === 'seasonal') assert.ok(n.meet.includes(site.season.name), `${n.id}: meet should name the season`);
  }
  assert.ok(site.season.name && site.season.starts);
});

test('the released-game check is dated, and the launch neighbors carry the fields it covers', () => {
  assert.match(site.neighborCheck.date, ISO);
  assert.ok(site.neighborCheck.date <= site.updated, 'the check is dated after the last update');
  assert.ok(site.neighborCheck.version);
  // The pages say these fields were compared with the released game for every invite neighbor in the lineup.
  for (const n of neighbors.filter((n) => n.type === 'invite' && n.inLaunch)) {
    assert.ok(n.loved.length > 0, `${n.id}: loved gifts`);
    assert.ok(n.birthday, `${n.id}: birthday`);
    assert.ok(n.voyage.some((v: any) => v.level !== 'struggles'), `${n.id}: voyage skills`);
    // Expert and Enthusiast skills and bond talents are settled by that check, so none may still be marked as
    // resting on one source. Only "Struggles" entries can be.
    for (const v of n.voyage) if (v.level !== 'struggles') assert.equal(v.agree, true, `${n.id}: ${v.skill}`);
    for (const t of n.talents) assert.equal(t.agree, true, `${n.id}: ${t.name}`);
  }
});

test('codes are unique and well formed', () => {
  const all = [...site.codes, ...site.partnerCodes];
  assert.equal(new Set(all.map((c) => c.code)).size, all.length, 'a code is listed twice');
  for (const c of all) {
    assert.match(c.code, /^[A-Z0-9]{8,20}$/, c.code);
    assert.ok(c.reward && c.expires, `${c.code}: reward and expires`);
  }
  for (const c of site.codes) assert.ok(c.region, `${c.code}: region`);
});

test('free calls are whole, positive counts of a known whistle', () => {
  for (const f of site.freePulls) {
    assert.ok(['Curio Sea Whistle', 'Sea Whistle'].includes(f.whistle), f.source);
    assert.ok(Number.isInteger(f.count) && f.count > 0, f.source);
    assert.match(f.note, /\.$/, f.source);
  }
});

test('sources and the update log are dated and in order', () => {
  assert.equal(new Set(site.sources.map((s: any) => s.id)).size, site.sources.length, 'a source id is used twice');
  for (const s of site.sources) {
    assert.match(s.url, /^https:\/\//, s.id);
    assert.match(s.checked, ISO, s.id);
    assert.ok(s.checked <= site.updated, `${s.id} was checked after the last update`);
  }
  const dates = site.changelog.map((c: any) => c.date);
  for (const d of dates) assert.ok(ISO.test(d) && d <= site.updated, d);
  assert.deepEqual(dates, [...dates].sort().reverse(), 'the update log should be newest first');
  for (const c of site.changelog) assert.match(c.text, /\.$/);
});
