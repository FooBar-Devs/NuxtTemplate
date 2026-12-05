// Checks the translations: npm run i18n:check
// - every language has exactly the keys of hr.json (the reference), with the same {placeholders}
// - every key used in the code ($t('…'), t('…'), translate('…') …) exists in hr.json
// - keys nobody uses are listed as a warning (template keys like `a.${x}.b` count; other runtime-built keys are not
//   seen, so check before deleting)
// Exit code 1 on errors, so it can run in CI.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(import.meta.dirname, '..');
const localeDir = join(root, 'i18n/locales');
const reference = 'hr';

const flatten = (object, prefix = '') => Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'string' ? [[prefix + key, value]] : flatten(value, `${prefix}${key}.`));
const placeholders = (text) => [...new Set([...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]))].sort().join(',');

const locales = Object.fromEntries(readdirSync(localeDir).filter((file) => file.endsWith('.json')).map((file) =>
    [file.replace('.json', ''), new Map(flatten(JSON.parse(readFileSync(join(localeDir, file), 'utf8'))))]));
const ref = locales[reference];
let errors = 0;
const error = (text) => { errors++; console.log(`  ✗ ${text}`); };

console.log(`Languages: ${Object.keys(locales).join(', ')} (reference: ${reference}, ${ref.size} keys)`);
for (const [code, messages] of Object.entries(locales)) {
    if (code === reference) continue;
    for (const key of ref.keys()) if (!messages.has(key)) error(`${code}: missing ${key}`);
    for (const key of messages.keys()) if (!ref.has(key)) error(`${code}: ${key} is not in ${reference}.json`);
    for (const [key, text] of messages) {
        if (ref.has(key) && placeholders(text) !== placeholders(ref.get(key)))
            error(`${code}: ${key} has {${placeholders(text)}}, ${reference} has {${placeholders(ref.get(key))}}`);
    }
}

// keys used in the code
const files = [];
const walk = (dir) => readdirSync(dir).forEach((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(vue|ts)$/.test(name)) files.push(path);
});
walk(join(root, 'app'));
// source without // comment lines (examples in comments are not real usages)
const source = (file) => readFileSync(file, 'utf8').split('\n').filter((line) => !/^\s*\/\//.test(line)).join('\n');
const used = new Map();
const call = /(?:\$t|\bt|translate|message|plural|\$te|\bte)\(\s*['"`]([\w-]+(?:\.[\w-]+)+)['"`]/g;
for (const file of files) {
    for (const match of source(file).matchAll(call)) {
        if (!used.has(match[1])) used.set(match[1], relative(root, file));
    }
}
for (const [key, file] of used) if (!ref.has(key)) error(`${key} is used in ${file} but missing in ${reference}.json`);

// keys built at runtime from a template: `editor.helpItems.${item}.title` matches editor.helpItems.<anything>.title
const patterns = [];
const templateCall = /(?:\$t|\bt|translate|message|plural|\$te|\bte)\(\s*`([\w.-]*\$\{[^`]+)`/g;
for (const file of files) {
    for (const match of source(file).matchAll(templateCall)) {
        const source = match[1].split(/\$\{[^}]*\}/).map((part) => part.replace(/[.*+?^()|[\]\\]/g, '\\$&')).join('[\\w-]+');
        patterns.push(new RegExp(`^${source}$`));
    }
}

const unused = [...ref.keys()].filter((key) => !used.has(key) && !patterns.some((pattern) => pattern.test(key)));
if (unused.length) console.log(`  ! not used in the code (or built at runtime): ${unused.join(', ')}`);

console.log(errors ? `${errors} error(s)` : '✓ translations are complete');
process.exit(errors ? 1 : 0);
