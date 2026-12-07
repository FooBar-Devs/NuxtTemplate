// Checks that every component in app/utils/componentVersions.ts exists and that the `<!-- @version x.y.z -->` comment at
// the top of its file matches the registry, and that every other component (outside components/docs) carries a
// `<!-- @version-of Parent -->` comment naming a registered component. Run: npm run versions:check
import fs from 'node:fs';
import path from 'node:path';

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'app');
const componentsDir = path.join(root, 'components');
const registry = fs.readFileSync(path.join(root, 'utils', 'componentVersions.ts'), 'utf8');

const entries = new Map(); // file ⇒ { name, version }
for (const m of registry.matchAll(/(\w+):\s*\{\s*version:\s*'([^']+)',\s*since:\s*'([^']+)',\s*file:\s*'([^']+)'\s*\}/g)) {
    entries.set(m[4], { name: m[1], version: m[2] });
    if (!/^\d+\.\d+\.\d+$/.test(m[2]) || !/^\d+\.\d+\.\d+$/.test(m[3])) console.error(`✗ ${m[1]}: version / since is not x.y.z`);
}
const names = new Set([...entries.values()].map((e) => e.name));

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);

let errors = 0;
const fail = (msg) => { console.error(`✗ ${msg}`); errors++; };

for (const [file, { name }] of entries) {
    if (!fs.existsSync(path.join(componentsDir, file))) fail(`${name}: ${file} does not exist`);
}

for (const abs of walk(componentsDir)) {
    const rel = path.relative(componentsDir, abs).split(path.sep).join('/');
    if (!rel.endsWith('.vue') || rel.startsWith('docs/')) continue;
    const first = fs.readFileSync(abs, 'utf8').split('\n', 1)[0];
    const entry = entries.get(rel);
    if (entry) {
        const v = first.match(/^<!-- @version (\S+)/)?.[1];
        if (v !== entry.version) fail(`${rel}: comment says ${v ?? '(none)'}, registry says ${entry.version} (${entry.name})`);
    } else {
        const parent = first.match(/^<!-- @version-of (\w+)/)?.[1];
        if (!parent) fail(`${rel}: not in the registry and has no <!-- @version-of Parent --> comment`);
        else if (!names.has(parent)) fail(`${rel}: @version-of ${parent} is not a registered component`);
    }
}

if (errors) {
    console.error(`\n${errors} problem(s)`);
    process.exit(1);
}
console.log(`✓ ${entries.size} component versions match`);
