import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { execSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const projectRoot = resolve(import.meta.dirname, '..');
const schemasDir = resolve(
  projectRoot,
  'site/web/app/plugins/section-editor-kit/schemas'
);

const bin = resolve(projectRoot, 'node_modules/.bin/ts-json-schema-generator');
const schemaFiles = ['section.schema.json', 'post-type.schema.json', 'field-type.schema.json'];
const tmpDir = mkdtempSync(join(tmpdir(), 'schema-freshness-'));

try {
  try {
    execSync(
      [
        bin,
        '--path src/types/index.ts',
        '--type SectionConfig',
        '--tsconfig tsconfig.app.json',
        '--jsDoc extended',
        `--out ${join(tmpDir, 'section.schema.json')}`,
      ].join(' '),
      { cwd: projectRoot, stdio: 'pipe' }
    );

    execSync(
      [
        bin,
        '--path src/types/index.ts',
        '--type PostTypeConfig',
        '--tsconfig tsconfig.app.json',
        '--jsDoc extended',
        `--out ${join(tmpDir, 'post-type.schema.json')}`,
      ].join(' '),
      { cwd: projectRoot, stdio: 'pipe' }
    );

    execSync(
      [
        bin,
        '--path src/types/index.ts',
        '--type FieldTypeConfig',
        '--tsconfig tsconfig.app.json',
        '--jsDoc extended',
        `--out ${join(tmpDir, 'field-type.schema.json')}`,
      ].join(' '),
      { cwd: projectRoot, stdio: 'pipe' }
    );
  } catch (err) {
    console.error(
      'Schema generation failed. Fix type errors in src/types/index.ts first.'
    );
    console.error(err.stderr?.toString() || err.message);
    process.exit(2);
  }

  // Apply post-processing to the temp schemas
  execSync(`node scripts/post-process-schema.js ${tmpDir}`, {
    cwd: projectRoot,
    stdio: 'pipe',
  });

  // Deep-sort keys for deterministic comparison
  function sortKeys(obj) {
    if (Array.isArray(obj)) return obj.map(sortKeys);
    if (obj !== null && typeof obj === 'object') {
      return Object.fromEntries(
        Object.keys(obj)
          .sort()
          .map((k) => [k, sortKeys(obj[k])])
      );
    }
    return obj;
  }

  function readNormalized(filePath) {
    return JSON.stringify(sortKeys(JSON.parse(readFileSync(filePath, 'utf-8'))));
  }

  let stale = false;

  for (const file of schemaFiles) {
    const committed = readNormalized(resolve(schemasDir, file));
    const generated = readNormalized(join(tmpDir, file));

    if (committed !== generated) {
      console.error(
        `Schema out of date: ${file}\nRun "npm run generate:schema" to regenerate.`
      );
      stale = true;
    }
  }

  if (stale) {
    process.exit(1);
  }

  console.log('Schemas are up to date.');
} finally {
  rmSync(tmpDir, { recursive: true, force: true });
}
