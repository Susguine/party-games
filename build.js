// Copies only the files the phone needs into upload/, ready to drag onto Netlify.
import { cpSync, readFileSync, rmSync } from 'node:fs';

const list = readFileSync('sw.js', 'utf8').match(/FILES = \[([^\]]+)\]/)[1].match(/'[^']+'/g).map((f) => f.slice(1, -1));
rmSync('upload', { recursive: true, force: true });
for (const file of ['index.html', 'sw.js', ...list.filter((f) => f !== './')]) cpSync(file, `upload/${file}`);
console.log('upload/ is ready');
