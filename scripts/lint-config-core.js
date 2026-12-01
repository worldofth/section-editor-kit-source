import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import Ajv from 'ajv';
import yaml from 'js-yaml';

const schemasDir = resolve(
  import.meta.dirname,
  '../site/web/app/plugins/section-editor-kit/schemas'
);

/**
 * Load and compile a JSON schema by type.
 * @param {'section' | 'post-type' | 'field-type'} schemaType
 * @returns {{ validate: import('ajv').ValidateFunction, schema: object, validFieldTypes: Set<string> }}
 */
export function loadSchema(schemaType) {
  const schemaPath = resolve(schemasDir, `${schemaType}.schema.json`);
  const schema = JSON.parse(readFileSync(schemaPath, 'utf-8'));

  const ajv = new Ajv({ allErrors: true, strict: false });
  const validate = ajv.compile(schema);
  const validFieldTypes = extractValidFieldTypes(schema);

  return { validate, schema, validFieldTypes };
}

/**
 * Parse a YAML string. Returns the parsed data, or throws on syntax error.
 * Returns null if the content parses to an empty/null document.
 * @param {string} content
 * @returns {object | null}
 */
export function parseYaml(content) {
  const data = yaml.load(content);
  return data ?? null;
}

/**
 * Validate parsed config data against a compiled schema.
 * @param {object} data - Parsed YAML data
 * @param {{ validate: import('ajv').ValidateFunction, schema: object, validFieldTypes: Set<string> }} compiled
 * @returns {{ valid: boolean, errors: import('ajv').ErrorObject[] | null, unknownTypes: Array<{ path: string, type: string }> }}
 */
export function validateConfig(data, compiled) {
  const { validate, validFieldTypes } = compiled;

  // Pre-check: detect unknown field types
  const unknownTypes = findUnknownFieldTypes(data, validFieldTypes);
  if (unknownTypes.length > 0) {
    return { valid: false, errors: null, unknownTypes };
  }

  const valid = validate(data);

  if (valid) {
    return { valid: true, errors: null, unknownTypes: [] };
  }

  const filteredErrors = filterOneOfErrors(validate.errors, data, compiled);
  return { valid: false, errors: filteredErrors, unknownTypes: [] };
}

// Extract valid field types from the schema's oneOf discriminators.
export function extractValidFieldTypes(schemaObj) {
  const types = new Set();
  const defs = schemaObj.definitions || {};
  for (const def of Object.values(defs)) {
    if (!def.oneOf) continue;
    for (const branch of def.oneOf) {
      let resolved = branch;
      if (branch.$ref) {
        const refName = branch.$ref.replace('#/definitions/', '');
        resolved = defs[refName] || branch;
      }
      const typeConst = resolved.properties?.type?.const;
      if (typeConst) types.add(typeConst);
    }
  }
  return types;
}

// Recursively check all fields for unknown type values.
export function findUnknownFieldTypes(data, validFieldTypes) {
  const unknown = [];
  if (!data) return unknown;
  walkFields(data.fields, '/fields', unknown, validFieldTypes);
  return unknown;
}

function walkFields(fields, basePath, unknown, validFieldTypes) {
  if (!Array.isArray(fields)) return;
  for (let i = 0; i < fields.length; i++) {
    const field = fields[i];
    if (!field) continue;
    const fieldPath = `${basePath}/${i}`;
    if (field.type && !validFieldTypes.has(field.type)) {
      unknown.push({ path: `${fieldPath}/type`, type: field.type });
    }
    // Recurse into children sections
    if (Array.isArray(field.sections)) {
      for (let s = 0; s < field.sections.length; s++) {
        walkFields(field.sections[s]?.fields, `${fieldPath}/sections/${s}/fields`, unknown, validFieldTypes);
      }
    }
    // Recurse into tabs
    if (Array.isArray(field.options?.tabs)) {
      for (let t = 0; t < field.options.tabs.length; t++) {
        walkFields(field.options.tabs[t]?.fields, `${fieldPath}/options/tabs/${t}/fields`, unknown, validFieldTypes);
      }
    }
    // Recurse into repeater sub-fields
    if (Array.isArray(field.options?.fields)) {
      walkFields(field.options.fields, `${fieldPath}/options/fields`, unknown, validFieldTypes);
    }
  }
}

// Filter oneOf errors to show only the matching branch's errors.
export function filterOneOfErrors(errors, data, compiled) {
  const { schema, validFieldTypes } = compiled;

  if (!errors || errors.length === 0) return errors;

  const oneOfBranchPattern = /\/oneOf\/(\d+)/;

  const oneOfFieldPaths = new Set();
  for (const err of errors) {
    if (err.keyword === 'oneOf') {
      oneOfFieldPaths.add(err.instancePath);
    }
  }

  if (oneOfFieldPaths.size === 0) return errors;

  const matchingBranches = new Map();
  for (const fieldPath of oneOfFieldPaths) {
    const fieldData = resolveJsonPointer(data, fieldPath);
    if (fieldData?.type && validFieldTypes.has(fieldData.type)) {
      const branchIdx = findMatchingBranchIndex(fieldData.type, schema);
      if (branchIdx !== -1) {
        matchingBranches.set(fieldPath, branchIdx);
      }
    }
  }

  const refBranchIdx = findRefBranchIndex(schema);

  const filtered = [];

  for (const err of errors) {
    if (err.keyword === 'oneOf' && matchingBranches.has(err.instancePath)) {
      continue;
    }

    const branchMatch = oneOfBranchPattern.exec(err.schemaPath);

    if (branchMatch) {
      const branchIdx = parseInt(branchMatch[1], 10);

      let ownerPath = null;
      for (const fieldPath of matchingBranches.keys()) {
        if (err.instancePath === fieldPath || err.instancePath.startsWith(fieldPath + '/')) {
          ownerPath = fieldPath;
          break;
        }
      }

      if (ownerPath === null) {
        filtered.push(err);
        continue;
      }

      if (branchIdx === matchingBranches.get(ownerPath)) {
        filtered.push(err);
      }
    } else {
      // No /oneOf/N/ in schemaPath. This happens when Ajv resolves $ref
      // within a branch — the error's schemaPath points to the resolved
      // definition (e.g. #/definitions/NumberFieldOptions/properties/min/type)
      // rather than through the oneOf branch path.
      //
      // For errors at a oneOf field path, only retain if the schemaPath
      // references a definition reachable from the matching branch. This
      // filters out noise from other branches' resolved definitions.
      let isResolvedBranchError = false;
      for (const fieldPath of matchingBranches.keys()) {
        if (err.instancePath === fieldPath || err.instancePath.startsWith(fieldPath + '/')) {
          const branchIdx = matchingBranches.get(fieldPath);
          const branchDefs = getBranchDefinitions(branchIdx, schema);
          // Keep if schemaPath references a definition reachable from the matching branch.
          // Errors with no /definitions/ in schemaPath (e.g. #/required, #/additionalProperties)
          // are ambiguous — only retain if the matching branch is the $ref branch.
          const defMatch = err.schemaPath.match(/#\/definitions\/([^/]+)/);
          if (defMatch) {
            if (branchDefs.has(defMatch[1])) {
              filtered.push(err);
            }
          } else if (branchIdx === refBranchIdx) {
            filtered.push(err);
          }
          isResolvedBranchError = true;
          break;
        }
      }

      if (!isResolvedBranchError) {
        filtered.push(err);
      }
    }
  }

  return filtered;
}

// Collect definition names reachable from a oneOf branch via $ref.
// Walks the branch's properties looking for $ref pointers to #/definitions/*.
function getBranchDefinitions(branchIdx, schema) {
  const defs = schema.definitions || {};
  const sectionField = defs.SectionConfigField;
  if (!sectionField?.oneOf?.[branchIdx]) return new Set();

  let branch = sectionField.oneOf[branchIdx];
  if (branch.$ref) {
    const refName = branch.$ref.replace('#/definitions/', '');
    branch = defs[refName] || branch;
  }

  const reachable = new Set();
  collectRefs(branch, reachable);
  return reachable;

  function collectRefs(obj, visited) {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
      for (const item of obj) collectRefs(item, visited);
      return;
    }
    if (obj.$ref && typeof obj.$ref === 'string') {
      const name = obj.$ref.replace('#/definitions/', '');
      if (!visited.has(name)) {
        visited.add(name);
        // Recurse into the referenced definition
        if (defs[name]) collectRefs(defs[name], visited);
      }
    }
    for (const value of Object.values(obj)) {
      collectRefs(value, visited);
    }
  }
}

function findRefBranchIndex(schema) {
  const def = schema.definitions?.SectionConfigField;
  if (!def?.oneOf) return -1;
  for (let i = 0; i < def.oneOf.length; i++) {
    if (def.oneOf[i].$ref) return i;
  }
  return -1;
}

export function resolveJsonPointer(obj, pointer) {
  if (!pointer || pointer === '') return obj;
  const parts = pointer.split('/').filter(Boolean);
  let current = obj;
  for (const part of parts) {
    if (current == null) return undefined;
    const key = part.replace(/~1/g, '/').replace(/~0/g, '~');
    current = Array.isArray(current) ? current[parseInt(key, 10)] : current[key];
  }
  return current;
}

function findMatchingBranchIndex(typeValue, schema) {
  const defs = schema.definitions || {};
  const def = defs.SectionConfigField;
  if (!def?.oneOf) return -1;
  for (let i = 0; i < def.oneOf.length; i++) {
    let branch = def.oneOf[i];
    if (branch.$ref) {
      const refName = branch.$ref.replace('#/definitions/', '');
      branch = defs[refName] || branch;
    }
    if (branch.properties?.type?.const === typeValue) {
      return i;
    }
  }
  return -1;
}
