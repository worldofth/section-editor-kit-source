// Freshness guard for the generated field-type reference fragments.
//
// Mirrors the STRUCTURE of the main repo's scripts/check-schema-freshness.js:
// regenerate the fragments from the committed section.schema.json into memory,
// deep-compare against the committed `_generated` tree, exit(1) on drift with a
// re-run-the-generator message, exit(2) if generation itself fails.
//
// Scope: this guards the docs generator's OWN output against its committed
// input: "do the committed fragments match a fresh generation from the
// committed schema?". It does NOT re-run or re-verify section.schema.json
// itself; schema freshness is owned upstream by the main repo's
// `npm run check:schema` gate.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const scriptDir = resolve(import.meta.dirname);
const OUT_DIR = resolve(scriptDir, '../src/lib/field-reference/_generated');

const REGENERATE_MSG =
  'Field-type reference fragments are out of date.\n' +
  'Run "cd docs-site && npm run generate:field-reference" to regenerate them, then commit the result.';

async function main() {
  // 2 = generation itself failed (mirrors check-schema-freshness's exit(2)).
  let fragments;
  try {
    const { generateFromSchema } = await import('../src/lib/field-reference/generate.mjs');
    fragments = generateFromSchema();
  } catch (err) {
    console.error('Field-type reference generation FAILED:');
    console.error(err.stack || err.message);
    process.exit(2);
  }

  const expectedFiles = new Set(Object.keys(fragments).map((t) => `${t}.mdx`));

  let committedFiles;
  try {
    committedFiles = new Set(readdirSync(OUT_DIR).filter((f) => f.endsWith('.mdx')));
  } catch {
    committedFiles = new Set();
  }

  let stale = false;

  // Missing / orphaned files.
  for (const file of expectedFiles) {
    if (!committedFiles.has(file)) {
      console.error(`Missing committed fragment: ${file}`);
      stale = true;
    }
  }
  for (const file of committedFiles) {
    if (!expectedFiles.has(file)) {
      console.error(`Orphaned committed fragment (no longer produced by the schema): ${file}`);
      stale = true;
    }
  }

  // Content drift on the files present in both sets.
  for (const [type, expected] of Object.entries(fragments)) {
    const file = `${type}.mdx`;
    if (!committedFiles.has(file)) continue;
    const committed = readFileSync(join(OUT_DIR, file), 'utf-8');
    if (committed !== expected) {
      console.error(`Fragment out of date: ${file}`);
      stale = true;
    }
  }

  if (stale) {
    console.error('\n' + REGENERATE_MSG);
    process.exit(1);
  }

  console.log(`Field-type reference fragments are up to date (${expectedFiles.size} fragment(s)).`);
}

const isMainModule =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (isMainModule) {
  main();
}
