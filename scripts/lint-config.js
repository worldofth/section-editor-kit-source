import { readFileSync, readdirSync } from 'node:fs';
import { resolve, join, basename } from 'node:path';
import betterAjvErrors from 'better-ajv-errors';
import { loadSchema, parseYaml, validateConfig } from './lint-config-core.js';

// Parse CLI arguments
const args = process.argv.slice(2);
const schemaFlag = args.find((a) => a.startsWith('--schema='));
const schemaType = schemaFlag ? schemaFlag.split('=')[1] : 'section';
// Accept one OR MORE positional directories (a shell glob like
// `site/web/app/themes/*/resources/views/blocks` expands to every theme that
// owns that tree, so Phase 6's future theme is scanned automatically without a
// script edit). Each directory is linted against the same --schema.
const directories = args.filter((a) => !a.startsWith('--'));

if (directories.length === 0) {
  console.error('Usage: node scripts/lint-config.js <directory...> [--schema=section|post-type|field-type]');
  process.exit(1);
}

if (schemaType !== 'section' && schemaType !== 'post-type' && schemaType !== 'field-type') {
  console.error(`Invalid schema type: "${schemaType}". Must be "section", "post-type", or "field-type".`);
  process.exit(1);
}

const compiled = loadSchema(schemaType);

let passed = 0;
let failed = 0;
let skipped = 0;

for (const directory of directories) {
  // Read YAML files from directory
  const dir = resolve(directory);
  let files;
  try {
    files = readdirSync(dir).filter((f) => f.endsWith('.yaml') || f.endsWith('.yml'));
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.error(`Directory not found: ${dir}`);
    } else if (err.code === 'ENOTDIR') {
      console.error(`Not a directory: ${dir}`);
    } else {
      console.error(`Cannot read directory: ${dir} (${err.message})`);
    }
    process.exit(1);
  }

  if (directories.length > 1) {
    console.log(`\n# ${directory}`);
  }

  if (files.length === 0) {
    console.log('No config files found in ' + dir);
    continue;
  }

  for (const file of files) {
    const filePath = join(dir, file);
    const raw = readFileSync(filePath, 'utf-8');
    const name = basename(file);

    // Parse YAML
    let data;
    try {
      data = parseYaml(raw);
    } catch (err) {
      failed++;
      console.log(`✗ ${name}`);
      console.log(`  YAML syntax error at line ${err.mark?.line ?? '?'}:`);
      console.log(`  ${err.reason || err.message}`);
      continue;
    }

    // Skip empty files
    if (data == null) {
      skipped++;
      console.log(`  ${name} (empty, skipped)`);
      continue;
    }

    const result = validateConfig(data, compiled);

    if (result.valid) {
      passed++;
      console.log(`✓ ${name}`);
    } else if (result.unknownTypes.length > 0) {
      failed++;
      console.log(`✗ ${name}`);
      for (const { path, type } of result.unknownTypes) {
        console.log(`  ${path}: unknown field type "${type}"`);
      }
    } else {
      failed++;
      console.log(`✗ ${name}`);
      const output = betterAjvErrors(compiled.schema, data, result.errors, {
        format: 'cli',
        indent: 2,
      });
      console.log(output);
    }
  }
}

// Summary
const total = passed + failed + skipped;
const parts = [`${passed} passed`, `${failed} failed`];
if (skipped > 0) parts.push(`${skipped} skipped`);
console.log(`\n${total} files checked, ${parts.join(', ')}`);

process.exit(failed > 0 ? 1 : 0);
