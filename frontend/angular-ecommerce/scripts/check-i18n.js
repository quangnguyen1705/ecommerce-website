#!/usr/bin/env node
/**
 * Checks the UI text keys used in templates and code exist in the English messages.
 * Other languages are checked by the TypeScript compiler (they share the `Messages` type).
 * Run: npm run i18n:check
 */
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const root = path.join(__dirname, '..', 'src', 'app');
const source = fs.readFileSync(path.join(root, 'i18n', 'messages', 'en.ts'), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 } }).outputText;
const mod = { exports: {} };
new Function('module', 'exports', js)(mod, mod.exports);
const en = mod.exports.en;

const keys = new Set();
(function walk(node, prefix) {
  for (const [k, v] of Object.entries(node)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') { keys.add(key); keys.add(key.replace(/_(one|other|zero|two|few|many)$/, '')); }
    else walk(v, key);
  }
})(en, '');

const files = [];
(function list(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (entry.name !== 'messages') list(full); }
    else if (/\.(html|ts)$/.test(entry.name) && !entry.name.endsWith('.spec.ts')) files.push(full);
  }
})(root);

const namespaces = Object.keys(en);
const keyPattern = new RegExp(`['\`](${namespaces.join('|')})\\.([A-Za-z0-9_.]+)['\`]`, 'g');
const missing = [];
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(keyPattern)) {
    const key = `${match[1]}.${match[2]}`;
    if (key.endsWith('.')) continue; // a prefix such as `orders.status.` built at run time
    if (!keys.has(key)) missing.push(`${path.relative(root, file)}: ${key}`);
  }
}
if (missing.length) {
  console.error(`Unknown message keys:\n  ${missing.join('\n  ')}`);
  process.exit(1);
}
console.log(`i18n: ${keys.size} keys, all keys used in ${files.length} files exist.`);
