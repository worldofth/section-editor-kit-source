import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const defaultDir = resolve(
  import.meta.dirname,
  '../site/web/app/plugins/section-editor-kit/schemas'
);

// Accept an optional directory argument for use by the freshness check script
const schemasDir = process.argv[2] || defaultDir;

const schemas = [
  {
    file: 'section.schema.json',
    $id: './section.schema.json',
    title: 'Section Config',
  },
  {
    file: 'post-type.schema.json',
    $id: './post-type.schema.json',
    title: 'Post Type Config',
  },
  {
    file: 'field-type.schema.json',
    $id: './field-type.schema.json',
    title: 'Field Type Config',
  },
];

/**
 * Update the `type: 'sections'` field variant to accept either string[] handles
 * or SectionConfig[] objects in the `sections` property.
 *
 * The TypeScript types use SectionConfig[] for runtime (after handles are resolved),
 * but YAML config files use string[] handles. This post-processing step makes the
 * schema accept both formats for validation.
 */
function allowStringHandlesInSectionsField(schema) {
  const defs = schema.definitions || {};
  const sectionConfigField = defs.SectionConfigField;
  if (!sectionConfigField?.oneOf) return;

  for (const variant of sectionConfigField.oneOf) {
    // Find the variant with type: 'sections'
    let resolved = variant;
    if (variant.$ref) {
      const refName = variant.$ref.replace('#/definitions/', '');
      resolved = defs[refName];
    }

    if (resolved?.properties?.type?.const === 'sections' && resolved?.properties?.sections) {
      // Update sections to accept either string[] or SectionConfig[]
      resolved.properties.sections = {
        anyOf: [
          { type: 'array', items: { type: 'string' } },
          { type: 'array', items: { $ref: '#/definitions/SectionConfig' } },
        ],
      };
    }
  }
}

/**
 * Convert allOf[{if,then}] discriminated unions to oneOf for better
 * autocomplete in the Red Hat YAML extension. The yaml-language-server
 * has known issues with if/then autocompletion (vscode-yaml#222) but
 * handles oneOf with const discriminators well.
 */
function convertIfThenToOneOf(definitionName, definition) {
  if (!definition.allOf || !Array.isArray(definition.allOf)) return;

  // Verify all entries are if/then pairs
  const allIfThen = definition.allOf.every(
    (entry) => entry.if && entry.then
  );
  if (!allIfThen) return;

  // Extract the then schemas — each is a complete variant schema
  const variants = definition.allOf.map((entry) => entry.then);

  // Verify each variant has a const discriminator or is a $ref (which carries
  // its own properties including the discriminator in the referenced definition)
  for (const variant of variants) {
    if (variant.$ref) continue; // $ref variants delegate to a full definition
    const hasConst = variant.properties &&
      Object.values(variant.properties).some((prop) => 'const' in prop);
    if (!hasConst) {
      const propNames = variant.properties ? Object.keys(variant.properties).join(', ') : 'none';
      console.warn(
        `Warning: oneOf variant in "${definitionName}" lacks a const discriminator property ` +
        `(properties: ${propNames}). Autocomplete may not narrow correctly.`
      );
    }
  }

  // Replace allOf with oneOf
  delete definition.allOf;
  definition.oneOf = variants;

  // Remove base-level properties/required — each oneOf variant carries its own
  delete definition.properties;
  delete definition.required;
}

/**
 * Add a `pattern` constraint to every `handle` field in the schema.
 *
 * The pattern `^[a-zA-Z_][a-zA-Z0-9_-]*$` reserves `.` as the dotted-path
 * delimiter used by the migration runner (ifm-1-2 path utility, ifm-3-1
 * runner). A handle must start with a letter or underscore, and may only
 * contain letters, digits, underscores, and hyphens — no dots.
 */
function addHandlePatternConstraint(schema) {
  const HANDLE_PATTERN = '^[a-zA-Z_][a-zA-Z0-9_-]*$';

  function walkNode(node) {
    if (!node || typeof node !== 'object') return;

    // If this object has a properties.handle that is a string type, add pattern
    if (node.properties && node.properties.handle) {
      const handleDef = node.properties.handle;
      // Only add pattern when the handle is (or could be) a string type
      if (handleDef.type === 'string' && !handleDef.pattern) {
        handleDef.pattern = HANDLE_PATTERN;
      }
    }

    // Recurse into all child objects
    for (const value of Object.values(node)) {
      if (value && typeof value === 'object') {
        walkNode(value);
      }
    }
  }

  // Walk definitions
  if (schema.definitions) {
    for (const def of Object.values(schema.definitions)) {
      walkNode(def);
    }
  }

  // Walk root-level properties (if any)
  if (schema.properties) {
    walkNode(schema);
  }
}

for (const { file, $id, title } of schemas) {
  const filePath = resolve(schemasDir, file);
  const schema = JSON.parse(readFileSync(filePath, 'utf-8'));

  // Place metadata keys first for JSON output ordering. The spread fills in
  // remaining keys (definitions, etc.); duplicate keys from the spread are
  // silently ignored since they already exist in the object literal.
  const processed = {
    $ref: schema.$ref,
    $schema: schema.$schema,
    $id,
    title,
    ...schema,
  };

  // Convert if/then discriminated unions to oneOf in definitions
  if (processed.definitions) {
    for (const [name, def] of Object.entries(processed.definitions)) {
      convertIfThenToOneOf(name, def);
    }
  }

  // Allow string handles in sections field for YAML config validation
  allowStringHandlesInSectionsField(processed);

  // Add handle-pattern constraint to reserve `.` as the dotted-path delimiter
  addHandlePatternConstraint(processed);

  writeFileSync(filePath, JSON.stringify(processed, null, 2) + '\n');
}
