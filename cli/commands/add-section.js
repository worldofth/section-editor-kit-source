import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import Ajv from 'ajv';
import yaml from 'js-yaml';
import { resolveConfig } from '../lib/config.js';
import { validateHandle } from '../lib/args.js';
import { cliStrings } from '../lib/strings.js';

/**
 * Derive a human-readable label from a kebab-case handle.
 * "my-hero" -> "My Hero"
 */
function toLabel(handle) {
  return handle
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Compute the Blade dot-notation templatePath from the absolute sectionsPath
 * relative to {themeRoot}/resources/views/.
 * e.g. /path/sage/resources/views/blocks -> blocks.my-hero
 */
function toTemplatePath(themeRoot, sectionsPath, handle) {
  const viewsDir = resolve(themeRoot, 'resources/views');
  const rel = relative(viewsDir, sectionsPath);
  return rel.replace(/[\\/]/g, '.') + '.' + handle;
}

export default async function addSection(args) {
  if (args.length === 0 || args.includes('--help')) {
    console.log(cliStrings.addSectionUsage);
    process.exit(args.includes('--help') ? 0 : 1);
  }

  const handle = args[0];
  const handleError = validateHandle(handle);
  if (handleError) {
    console.error(cliStrings.errorWithMessage(handleError));
    process.exit(1);
  }
  const config = resolveConfig();
  const { themeRoot, sectionsPath, pluginDir } = config;

  const yamlPath = resolve(sectionsPath, `${handle}.yaml`);
  const bladePath = resolve(sectionsPath, `${handle}.blade.php`);

  // Check for existing files
  if (existsSync(yamlPath)) {
    console.error(cliStrings.fileAlreadyExists(yamlPath));
    process.exit(1);
  }
  if (existsSync(bladePath)) {
    console.error(cliStrings.fileAlreadyExists(bladePath));
    process.exit(1);
  }

  // Ensure sections directory exists
  if (!existsSync(sectionsPath)) {
    mkdirSync(sectionsPath, { recursive: true });
  }

  const label = toLabel(handle);
  const templatePath = toTemplatePath(themeRoot, sectionsPath, handle);

  const sectionConfig = {
    label,
    handle,
    templatePath,
    category: 'content',
    icon: 'layout',
    fields: [],
  };

  // Validate against component schema
  const schemaPath = resolve(pluginDir, 'schemas/section.schema.json');
  const schema = JSON.parse(readFileSync(schemaPath, 'utf-8'));
  const ajv = new Ajv({ allErrors: true, strict: false });
  const validate = ajv.compile(schema);
  const valid = validate(sectionConfig);

  if (!valid) {
    console.error(cliStrings.schemaValidationFailed);
    for (const err of validate.errors) {
      console.error(cliStrings.schemaValidationErrorLine(err.instancePath, err.message));
    }
    process.exit(1);
  }

  // Write YAML config
  const yamlContent = yaml.dump(sectionConfig, { lineWidth: -1, noRefs: true });
  writeFileSync(yamlPath, yamlContent, 'utf-8');

  // Write Blade template
  const bladeContent = cliStrings.bladeSectionTemplate(handle);
  writeFileSync(bladePath, bladeContent, 'utf-8');

  console.log(cliStrings.createdSection(label));
  console.log(cliStrings.configFileLine(yamlPath));
  console.log(cliStrings.templateFileLine(bladePath));
}
