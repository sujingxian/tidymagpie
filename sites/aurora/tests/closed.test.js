import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequest } from '../functions/[[path]].js';

test('every request gets the closing notice with 410 Gone', async () => {
  const res = onRequest({ request: new Request('https://aurora.tidymagpie.com/forecast/hobart/') });
  assert.equal(res.status, 410);
  assert.equal(res.headers.get('X-Robots-Tag'), 'noindex');
  const body = await res.text();
  assert.match(body, /This site has closed/);
  assert.match(body, /https:\/\/tidymagpie\.com\//);
});
