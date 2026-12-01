import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import Ajv from 'ajv';
import yaml from 'js-yaml';
import { resolveConfig } from '../lib/config.js';
import { discoverSections } from '../lib/sections.js';
import { parseSectionsFlag, validateHandle } from '../lib/args.js';
import { cliStrings } from '../lib/strings.js';

export default async function editType(args) {
  if (args.length === 0 || args.includes('--help')) {
    console.log(cliStrings.editTypeUsage);
    process.exit(args.includes('--help') ? 0 : 1);
  }

  const name = args[0];
  const handleError = validateHandle(name);
  if (handleError) {
    console.error(cliStrings.errorWithMessage(handleError));
    process.exit(1);
  }
  const config = resolveConfig();
  const { postTypesPath, sectionsPath, pluginDir } = config;

  const yamlPath = resolve(postTypesPath, `${name}.yaml`);

  if (!existsSync(yamlPath)) {
    console.error(cliStrings.postTypeDoesNotExist(yamlPath, name));
    process.exit(1);
  }

  const available = discoverSections(sectionsPath);

  if (available.length === 0) {
    console.error(cliStrings.noSectionsFound);
    process.exit(1);
  }

  // Read existing config to get current selections
  const existingRaw = readFileSync(yamlPath, 'utf-8');
  const existingConfig = yaml.load(existingRaw);
  const currentSections = (existingConfig && existingConfig.sections) || [];

  let selectedHandles = parseSectionsFlag(args);

  if (!selectedHandles) {
    const { checkbox } = await import('@inquirer/prompts');
    selectedHandles = await checkbox({
      message: cliStrings.selectSectionsPrompt,
      choices: available.map((s) => ({
        name: cliStrings.sectionChoiceLabel(s.label, s.handle),
        value: s.handle,
        checked: currentSections.includes(s.handle),
      })),
    });
  }

  if (selectedHandles.length === 0) {
    console.error(cliStrings.noSectionsSelected);
    process.exit(1);
  }

  const postTypeConfig = { ...existingConfig, sections: selectedHandles };

  // Validate against schema
  const schemaPath = resolve(pluginDir, 'schemas/post-type.schema.json');
  const schema = JSON.parse(readFileSync(schemaPath, 'utf-8'));
  const ajv = new Ajv({ allErrors: true, strict: false });
  const validate = ajv.compile(schema);
  const valid = validate(postTypeConfig);

  if (!valid) {
    console.error(cliStrings.schemaValidationFailed);
    for (const err of validate.errors) {
      console.error(cliStrings.schemaValidationErrorLine(err.instancePath, err.message));
    }
    process.exit(1);
  }

  const yamlContent = yaml.dump(postTypeConfig, { lineWidth: -1, noRefs: true });
  writeFileSync(yamlPath, yamlContent, 'utf-8');

  console.log(cliStrings.updatedPostType(name));
  console.log(cliStrings.fileLine(yamlPath));
  console.log(cliStrings.sectionsLine(selectedHandles.join(', ')));
}
