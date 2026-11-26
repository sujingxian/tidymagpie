import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dateRange, mergeChanges, upcoming } from '../src/lib/feed.ts';

const here = (p: string) => new URL(p, import.meta.url);
const json = (p: string) => JSON.parse(readFileSync(here(p), 'utf8'));

test('changes from every site come out newest first, ties in site order', () => {
  const merged = mergeChanges([
    { slug: 'a', name: 'A', url: 'https://a/', changes: [{ date: '2026-11-17', text: 'a1' }, { date: '2026-11-19', text: 'a2' }] },
    { slug: 'b', name: 'B', url: 'https://b/', changes: [{ date: '2026-11-17', text: 'b1' }] },
  ]);
  assert.deepEqual(merged.map((m) => m.text), ['a2', 'a1', 'b1']);
  assert.throws(() => mergeChanges([{ slug: 'x', name: 'X', url: '', changes: [{ date: '17 Nov', text: '' }] }]));
});

test('upcoming drops finished events and sorts the rest', () => {
  const e = (from: string, to: string, title: string) => ({ from, to, title, detail: '', href: '', site: '' });
  const list = upcoming([e('2027-01-15', '2027-01-15', 'c'), e('2026-12-12', '2026-12-15', 'b'), e('2026-12-01', '2026-12-01', 'a')], '2026-12-13');
  assert.deepEqual(list.map((x) => x.title), ['b', 'c']);
  assert.throws(() => upcoming([e('2026-12-15', '2026-12-12', 'bad')], '2026-01-01'));
});

test('date ranges read naturally', () => {
  assert.equal(dateRange('2026-12-04', '2026-12-04'), '4 December 2026');
  assert.equal(dateRange('2026-12-12', '2026-12-15'), '12 to 15 December 2026');
  assert.equal(dateRange('2026-11-30', '2026-12-02'), '30 November to 2 December 2026');
  assert.equal(dateRange('2026-12-30', '2027-01-02'), '30 December 2026 to 2 January 2027');
});

test('the data the homepage reads from the other sites is there and well formed', () => {
  const petit = json('../../petit/src/data/site.json');
  const aurora = json('../../aurora/src/data/site.json');
  const heaven = json('../../heaven/src/data/site.json');
  const geminids = json('../../aurora/src/data/geminids.json');
  const home = json('../src/data/sites.json');
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  for (const d of [petit.preloadDate, petit.launchDate, heaven.release.date, ...geminids.evenings, petit.updated, aurora.updated, heaven.updated]) {
    assert.match(d, iso);
  }
  for (const log of [petit.changelog, aurora.changelog, heaven.changelog, home.changelog]) {
    assert.ok(log.length > 0);
    for (const c of log) {
      assert.match(c.date, iso);
      assert.ok(/[.!]$/.test(c.text), `change text should be a sentence: ${c.text}`);
    }
  }
  // Pages the homepage links to must exist.
  for (const page of ['petit/src/pages/release.astro', 'petit/src/pages/checklist.astro', 'aurora/src/pages/geminids.astro', 'heaven/src/pages/release.astro']) {
    assert.ok(existsSync(here(`../../${page}`)), page);
  }
  for (const s of ['petit', 'aurora', 'heaven']) assert.ok(existsSync(here(`../../${s}/src/pages/sources.astro`)), s);
});
