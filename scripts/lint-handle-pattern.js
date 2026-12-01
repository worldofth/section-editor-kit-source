/**
 * Lint all YAML config files in the repo and validate every `handle:` value
 * against the allowed handle pattern: ^[a-zA-Z_][a-zA-Z0-9_-]*$
 *
 * The pattern reserves `.` as the dotted-path delimiter used by downstream
 * tasks (ifm-1-2 path utility, ifm-3-1 migration runner).
 *
 * Exit 0 if all handles comply; non-zero otherwise.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { glob } from 'node:fs/promises';

const projectRoot = resolve(import.meta.dirname, '..');

const HANDLE_PATTERN = /^[a-zA-Z_][a-zA-Z0-9_-]*$/;

// Directories to scan for YAML configs
const SCAN_DIRS = [
  'site/web/app/themes/sage/resources/views/blocks',
  'site/web/app/themes/sage/config/post-types',
  'site/web/app/plugins/section-editor-kit/configs/field-types',
];

/**
 * Extract all `handle:` values from a YAML file using a simple regex approach.
 * Returns an array of { handle, line } objects.
 *
 * We parse handle fields by looking for lines matching:
 *   handle: <value>
 * (with optional surrounding whitespace)
 */
function extractHandles(content) {
  const results = [];
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Match `handle:` followed by optional whitespace and a value
    const match = line.match(/^\s*handle:\s*(\S+)\s*$/);
    if (match) {
      results.push({ handle: match[1], line: i + 1 });
    }
  }
  return results;
}

async function main() {
  const violations = [];
  let totalFiles = 0;
  let totalHandles = 0;

  for (const dir of SCAN_DIRS) {
    const absDir = resolve(projectRoot, dir);
    let files;
    try {
      // Use glob to find all .yaml and .yml files recursively
      const pattern = `${absDir}/**/*.{yaml,yml}`;
      const matches = [];
      for await (const f of glob(pattern)) {
        matches.push(f);
      }
      files = matches.sort();
    } catch {
      // Directory might not exist — skip silently
      continue;
    }

    for (const filePath of files) {
      const relPath = filePath.replace(projectRoot + '/', '');
      let content;
      try {
        content = readFileSync(filePath, 'utf-8');
      } catch {
        console.warn(`Warning: could not read ${relPath}`);
        continue;
      }

      totalFiles++;
      const handles = extractHandles(content);
      for (const { handle, line } of handles) {
        totalHandles++;
        if (!HANDLE_PATTERN.test(handle)) {
          violations.push({ file: relPath, handle, line });
        }
      }
    }
  }

  if (violations.length > 0) {
    console.error(`\nHandle pattern violations found (${violations.length}):\n`);
    for (const { file, handle, line } of violations) {
      console.error(`  ${file}:${line}: handle "${handle}" does not match pattern`);
    }
    console.error(`\nPattern: ^[a-zA-Z_][a-zA-Z0-9_-]*$`);
    console.error(`Total files scanned: ${totalFiles}, handles checked: ${totalHandles}`);
    process.exit(1);
  }

  console.log(`\nAll handles compliant.`);
  console.log(`Pattern: ^[a-zA-Z_][a-zA-Z0-9_-]*$`);
  console.log(`Total files scanned: ${totalFiles}, handles checked: ${totalHandles}`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
