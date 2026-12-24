// Fills dist/sw.js with every exported file so the whole app works without a connection.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const dist = 'dist';
const files = readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter(f => f.isFile() && f.name !== 'sw.js' && !f.name.endsWith('.map'))
  .map(f => relative(dist, join(f.parentPath, f.name)).split(sep).join('/'))
  // The Pages artifact leaves hidden files out; a single missing file would make the install fail.
  .filter(path => !path.split('/').some(part => part.startsWith('.')))
  .sort();
const hash = createHash('sha256');
for (const file of files) hash.update(file).update(readFileSync(join(dist, file)));

const path = join(dist, 'sw.js');
const source = readFileSync(path, 'utf8');
const output = source.replace("'__VERSION__'", JSON.stringify(hash.digest('hex').slice(0, 12))).replace("['__FILES__']", JSON.stringify(files));
if (output.includes('__VERSION__') || output.includes('__FILES__')) throw new Error('sw.js placeholders not found');
writeFileSync(path, output);
console.log(`Offline: ${files.length} files`);
