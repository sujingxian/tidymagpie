// The Aurora site has closed. Pages still needs an output folder, so the build writes the closing notice
// there; functions/[[path]].js answers every request with the same notice and status 410.
import { mkdirSync, writeFileSync } from 'node:fs';
import { CLOSED_HTML } from '../functions/notice.js';

mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', CLOSED_HTML);
console.log('Wrote dist/index.html (closing notice).');
