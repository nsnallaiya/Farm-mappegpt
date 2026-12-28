import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('src');
const sourceFiles = [];
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (/\.(?:ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) sourceFiles.push(full);
  }
}
await walk(root);
let failures = 0;
for (const file of sourceFiles) {
  const source = await readFile(file, 'utf8');
  // Deliberately a lightweight import hygiene report. TypeScript's compiler is authoritative.
  const imports = [...source.matchAll(/import\s+(?:type\s+)?\{([^}]+)\}\s+from\s+['"][^'"]+['"];?/g)];
  for (const match of imports) {
    for (const specifier of match[1].split(',')) {
      const name = specifier.trim().replace(/^type\s+/, '').split(/\s+as\s+/).at(-1)?.trim();
      if (!name || name === 'type') continue;
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const occurrences = [...source.matchAll(new RegExp(`\\b${escaped}\\b`, 'g'))].length;
      if (occurrences <= 1) { console.error(`${path.relative(process.cwd(), file)}: possibly unused import ${name}`); failures++; }
    }
  }
}
console.log(`Scanned ${sourceFiles.length} TypeScript source files (*.ts and *.tsx).`);
if (failures) process.exitCode = 1;
