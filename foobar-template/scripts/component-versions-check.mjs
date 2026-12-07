// Checks app/utils/componentVersions.ts against the files:
// - every component and guide in the registry exists, and the `<!-- @version x.y.z -->` comment on the first line of its
//   file matches the registry (components: relative to app/components, guides: relative to app/pages);
// - every other component (outside components/docs) carries a `<!-- @version-of Parent -->` comment naming a
//   registered component.
// Run: npm run versions:check
import fs from 'node:fs';
import path from 'node:path';

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'app');
const componentsDir = path.join(root, 'components');
const pagesDir = path.join(root, 'pages');
const registry = fs.readFileSync(path.join(root, 'utils', 'componentVersions.ts'), 'utf8');

// the guide list starts at `export const guideVersions`; everything before it is components
const guideStart = registry.indexOf('export const guideVersions');
const ENTRY = /(\w+):\s*\{\s*version:\s*'([^']+)',\s*since:\s*'([^']+)',\s*file:\s*'([^']+)'\s*\}/g;

let errors = 0;
const fail = (msg) => { console.error(`✗ ${msg}`); errors++; };

// Reads the entries of one part of the registry: file ⇒ { name, version }
const readEntries = (text) => {
    const entries = new Map();
    for (const m of text.matchAll(ENTRY)) {
        entries.set(m[4], { name: m[1], version: m[2] });
        if (!/^\d+\.\d+\.\d+$/.test(m[2]) || !/^\d+\.\d+\.\d+$/.test(m[3])) fail(`${m[1]}: version / since is not x.y.z`);
    }
    return entries;
};
const components = readEntries(guideStart < 0 ? registry : registry.slice(0, guideStart));
const guides = readEntries(guideStart < 0 ? '' : registry.slice(guideStart));
const names = new Set([...components.values()].map((e) => e.name));

// First line of a file
const firstLine = (abs) => fs.readFileSync(abs, 'utf8').split('\n', 1)[0];

// Checks that a registered file exists and its comment carries the registry version
const checkEntry = (dir, file, { name, version }) => {
    const abs = path.join(dir, file);
    if (!fs.existsSync(abs)) return fail(`${name}: ${file} does not exist`);
    const v = firstLine(abs).match(/^<!-- @version (\S+)/)?.[1];
    if (v !== version) fail(`${file}: comment says ${v ?? '(none)'}, registry says ${version} (${name})`);
};

for (const [file, entry] of components) checkEntry(componentsDir, file, entry);
for (const [file, entry] of guides) checkEntry(pagesDir, file, entry);

// every unregistered component points to its parent
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);

for (const abs of walk(componentsDir)) {
    const rel = path.relative(componentsDir, abs).split(path.sep).join('/');
    if (!rel.endsWith('.vue') || rel.startsWith('docs/') || components.has(rel)) continue;
    const parent = firstLine(abs).match(/^<!-- @version-of (\w+)/)?.[1];
    if (!parent) fail(`${rel}: not in the registry and has no <!-- @version-of Parent --> comment`);
    else if (!names.has(parent)) fail(`${rel}: @version-of ${parent} is not a registered component`);
}

if (errors) {
    console.error(`\n${errors} problem(s)`);
    process.exit(1);
}
console.log(`✓ ${components.size} component and ${guides.size} guide versions match`);
