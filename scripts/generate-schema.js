import { resolve } from 'node:path';
import { execSync } from 'node:child_process';

const projectRoot = resolve(import.meta.dirname, '..');
const bin = resolve(projectRoot, 'node_modules/.bin/ts-json-schema-generator');
const outDir = 'site/web/app/plugins/section-editor-kit/schemas';

const schemas = [
  { type: 'SectionConfig', out: `${outDir}/section.schema.json` },
  { type: 'PostTypeConfig', out: `${outDir}/post-type.schema.json` },
  { type: 'FieldTypeConfig', out: `${outDir}/field-type.schema.json` },
];

for (const { type, out } of schemas) {
  console.log(`Generating schema for ${type}...`);
  execSync(
    [
      bin,
      '--path src/types/index.ts',
      `--type ${type}`,
      '--tsconfig tsconfig.app.json',
      '--jsDoc extended',
      `--out ${out}`,
    ].join(' '),
    { cwd: projectRoot, stdio: 'inherit' }
  );
}

console.log('Post-processing schemas...');
execSync('node scripts/post-process-schema.js', {
  cwd: projectRoot,
  stdio: 'inherit',
});

console.log('Done.');
