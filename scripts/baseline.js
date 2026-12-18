'use strict';
// Records (save) or checks (verify) a SHA-256 fingerprint of every file in a folder, so you can prove which version you
// tested and spot anything that changed. node_modules and .git are skipped.
// Usage: node scripts/baseline.js save practice-target [baseline.json]
//        node scripts/baseline.js verify practice-target [baseline.json]
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const [mode, dir = 'practice-target', file = 'baseline.json'] = process.argv.slice(2);
if (!['save', 'verify'].includes(mode)) {
  console.error('usage: node scripts/baseline.js save|verify <folder> [baseline.json]');
  process.exit(2);
}
const SKIP = new Set(['node_modules', '.git']);

function walk(root, rel = '') {
  const out = [];
  for (const entry of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const child = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...walk(root, child));
    else if (entry.isFile()) out.push(child);
  }
  return out.sort();
}

function fingerprint(root) {
  const files = {};
  for (const rel of walk(root)) files[rel] = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, rel))).digest('hex');
  return files;
}

if (mode === 'save') {
  const files = fingerprint(dir);
  fs.writeFileSync(file, `${JSON.stringify({ folder: dir, saved: new Date().toISOString(), files }, null, 2)}\n`);
  console.log(`Saved ${Object.keys(files).length} file fingerprints of ${dir} to ${file}`);
} else {
  const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
  const now = fingerprint(dir);
  const changed = Object.keys(saved.files).filter((f) => f in now && now[f] !== saved.files[f]);
  const removed = Object.keys(saved.files).filter((f) => !(f in now));
  const added = Object.keys(now).filter((f) => !(f in saved.files));
  for (const [label, list] of [['changed', changed], ['removed', removed], ['added', added]]) {
    for (const f of list) console.log(`${label.padEnd(8)} ${f}`);
  }
  const total = changed.length + removed.length + added.length;
  console.log(total ? `${total} difference(s) since ${saved.saved}` : `No differences since ${saved.saved}: same files as the baseline`);
  process.exitCode = total ? 1 : 0;
}
