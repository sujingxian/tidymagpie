// Every address on aurora.tidymagpie.com answers 410 Gone, so search engines drop the old pages for good
// instead of treating them as moved.
import { CLOSED_HTML } from './notice.js';

export function onRequest() {
  return new Response(CLOSED_HTML, {
    status: 410,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'X-Robots-Tag': 'noindex',
    },
  });
}
