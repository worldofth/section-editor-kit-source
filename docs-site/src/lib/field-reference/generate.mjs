// SEK field-types reference generator.
//
// Reads the local copy (./section.schema.json) of the main repo's committed
// section.schema.json and emits one
// Markdown/MDX fragment per SectionConfigField field type into the segregated
// `_generated/` tree, so the field-types reference is DERIVED from the schema
// rather than hand-maintained (drift-resistance centre of gravity for the docs
// site). Each fragment is a script-emitted committed artefact guarded by a
// freshness check (scripts/check-field-reference.mjs): never hand-edit a
// fragment; regenerate by running this generator.
//
// Mirrors the pure-module + main-guard discipline of scripts/generate-tokens.mjs
// (main repo): the pure functions (computeFragments / writeFragments) are
// exported for the integration and the freshness check to import without
// executing, and a main-module guard runs the standalone write.
//
// Determinism (idempotence is the proof of no hand-drift): fragment field
// types and option rows are emitted in a stable (alphabetical) order, there are
// NO embedded run timestamps, and serialisation is fixed, so a second run
// produces byte-identical output.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

// Local copy of the monorepo's committed section.schema.json, byte-identical,
// so docs-site builds with no read outside its own directory (standalone
// checkout). Refresh: regenerate the schema upstream (`npm run generate:schema`
// in the monorepo), re-copy it over this file, then run
// `npm run generate:field-reference`. Never hand-edit the copy.
export const SCHEMA_PATH = resolve(import.meta.dirname, 'section.schema.json');

// Upstream canonical path (relative to the monorepo root), embedded in the
// do-not-edit provenance header so the header does not embed an absolute
// machine path. Names the canonical source, not the local copy.
const SCHEMA_LABEL = 'site/web/app/plugins/section-editor-kit/schemas/section.schema.json';

// The generated fragment tree lives where it is IMPORTED, not where it would be
// routed: outside Starlight's src/content/docs/ content collection (so the
// fragments never become or shadow pages), under this pure-lib directory. The
// leading underscore is belt-and-suspenders against Astro pages routing.
export const OUT_DIR = resolve(import.meta.dirname, '_generated');

// Product-tier label allowlist: field types whose fragment gets a `**Premium**`
// label. It is empty because the committed schema is the free plugin's, and
// `global-section` (the only premium field type) is no longer an arm in it
// (public-source-launch psl-1-5 D1). That type is documented in prose on the
// catalogue page instead. A type named here gets a one-line tier LABEL only: it
// adds no build-flag / feature-flag / licensing exposition to the fragment.
export const PREMIUM_ALLOWLIST = [];

const GENERATOR_LABEL = 'docs-site/src/lib/field-reference/generate.mjs';
const REGENERATE_CMD = 'cd docs-site && npm run generate:field-reference';

/** Last path segment of a JSON-Schema `$ref` (e.g. #/definitions/FieldOption → FieldOption). */
function refName(ref) {
  return ref.split('/').pop();
}

/** Resolve a local `#/definitions/X` $ref against the schema root. */
function resolveRef(schema, ref) {
  if (!ref.startsWith('#/')) throw new Error(`Unsupported $ref (only local #/ refs): ${ref}`);
  const parts = ref.slice(2).split('/');
  let node = schema;
  for (const part of parts) node = node?.[part];
  if (!node) throw new Error(`Unresolved $ref: ${ref}`);
  return node;
}

/**
 * Resolve one oneOf arm to its concrete object schema. An arm may be an inline
 * object OR a bare `{ "$ref": "#/definitions/X" }` (e.g. the `tab` arm points at
 * TabFieldConfig). Returns the resolved definition object either way.
 */
function resolveArm(schema, arm) {
  return arm.$ref ? resolveRef(schema, arm.$ref) : arm;
}

/**
 * Derive the common base-property set from the schema itself: the properties
 * present in (nearly) every arm. Computed as a frequency threshold so it stays
 * correct if the base set grows upstream. At authoring this yields exactly
 * {adornment, description, handle, label, showWhen, triggersPreviewRefresh,
 * type, validation}, present in 100% of arms, while `options` (63% of arms)
 * and inline-config props stay out. Do NOT subtract by FieldRenderer.tsx's
 * COMMON_OPTION_HANDLES: those are editor-FORM handles (showWhenField/
 * showWhenValue/…), not schema property names.
 */
export function deriveBaseProperties(schema, threshold = 0.9) {
  const arms = schema.definitions.SectionConfigField.oneOf;
  const counts = new Map();
  for (const arm of arms) {
    const def = resolveArm(schema, arm);
    for (const prop of Object.keys(def.properties ?? {})) {
      counts.set(prop, (counts.get(prop) ?? 0) + 1);
    }
  }
  const min = arms.length * threshold;
  const base = new Set();
  for (const [prop, count] of counts) {
    if (count >= min) base.add(prop);
  }
  // `type` is the discriminator const, never a documented option: always drop.
  base.add('type');
  return base;
}

/**
 * Describe a property schema as a display type label plus any enum values.
 * Union types are joined with " or " (never a raw "|", which would break the
 * Markdown table). Returns { typeLabel, enumValues }.
 */
function describeType(s) {
  if (!s || typeof s !== 'object') return { typeLabel: 'unknown', enumValues: null };
  if (s.$ref) return { typeLabel: refName(s.$ref), enumValues: null };
  if (Array.isArray(s.enum)) {
    return { typeLabel: typeof s.type === 'string' ? s.type : 'string', enumValues: s.enum };
  }
  if (Array.isArray(s.type)) return { typeLabel: s.type.join(' or '), enumValues: null };
  if (s.type === 'array') {
    const item = s.items ? describeType(s.items) : { typeLabel: 'unknown' };
    return { typeLabel: `${item.typeLabel}[]`, enumValues: null };
  }
  if (Array.isArray(s.anyOf) || Array.isArray(s.oneOf)) {
    const members = (s.anyOf ?? s.oneOf).map(describeType);
    const labels = [...new Set(members.map((m) => m.typeLabel))];
    return { typeLabel: labels.join(' or '), enumValues: null };
  }
  if (typeof s.type === 'string') return { typeLabel: s.type, enumValues: null };
  return { typeLabel: 'object', enumValues: null };
}

/** Make a string safe for a single Markdown table cell (no newlines, no raw pipe). */
function cell(text) {
  return String(text ?? '')
    .replace(/\r?\n/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}

/** Build one option row { name, typeLabel, enumValues, required, description }. */
function buildRow(name, propSchema, required) {
  const { typeLabel, enumValues } = describeType(propSchema);
  return { name, typeLabel, enumValues, required, description: propSchema.description ?? '' };
}

/**
 * Collect the documented option rows for one arm. Walks the arm's full property
 * set minus the base set: for the `options` prop that $refs a *FieldOptions
 * definition, EXPAND the target's properties into rows (required taken from the
 * target's own `required`); every other remaining prop (inline config such as
 * `sections`, `multiple`, `fields`, `value`, `placeholder`) becomes a row of its
 * own (required taken from the arm's `required`). Rows are sorted by name for
 * determinism.
 */
function collectRows(schema, def, baseProps) {
  const rows = [];
  const armRequired = new Set(def.required ?? []);
  for (const [prop, propSchema] of Object.entries(def.properties ?? {})) {
    if (baseProps.has(prop)) continue;
    const isFieldOptionsRef =
      typeof propSchema.$ref === 'string' && /FieldOptions$/.test(refName(propSchema.$ref));
    if (isFieldOptionsRef) {
      const target = resolveRef(schema, propSchema.$ref);
      const targetRequired = new Set(target.required ?? []);
      for (const [optName, optSchema] of Object.entries(target.properties ?? {})) {
        rows.push(buildRow(optName, optSchema, targetRequired.has(optName)));
      }
    } else {
      rows.push(buildRow(prop, propSchema, armRequired.has(prop)));
    }
  }
  rows.sort((a, b) => a.name.localeCompare(b.name));
  return rows;
}

/** Render the type-column markdown for a row (type label + any enum values). */
function renderTypeCell(row) {
  let out = `\`${cell(row.typeLabel)}\``;
  if (row.enumValues && row.enumValues.length > 0) {
    out += ': one of ' + row.enumValues.map((v) => `\`${cell(v)}\``).join(', ');
  }
  return out;
}

/** Render one field type's fragment string. */
function renderFragment(type, { description, isPremium, rows }) {
  const header =
    `{/* GENERATED by ${GENERATOR_LABEL} (do not edit).\n` +
    `    Source: ${SCHEMA_LABEL} (SectionConfigField.oneOf → "${type}").\n` +
    `    Regenerate: ${REGENERATE_CMD} */}`;

  const lines = [header, '', `### \`${type}\``];

  if (isPremium) {
    lines.push('', '**Premium**');
  }
  if (description) {
    lines.push('', cell(description));
  }

  if (rows.length === 0) {
    lines.push('', '_No configuration options._');
  } else {
    lines.push('', '| Option | Type | Required | Description |', '| --- | --- | --- | --- |');
    for (const row of rows) {
      lines.push(
        `| \`${cell(row.name)}\` | ${renderTypeCell(row)} | ${row.required ? 'Yes' : 'No'} | ${cell(row.description)} |`,
      );
    }
  }

  return lines.join('\n') + '\n';
}

/**
 * Pure computation: given the parsed schema, return a { type → fragment string }
 * object for EVERY SectionConfigField arm, keyed and iterable in stable
 * alphabetical order. Reads no files and embeds no timestamps.
 *
 * @returns {Record<string, string>} field type → fragment string
 */
export function computeFragments(schema, { premiumAllowlist = PREMIUM_ALLOWLIST } = {}) {
  const baseProps = deriveBaseProperties(schema);
  const premium = new Set(premiumAllowlist);
  const arms = schema.definitions.SectionConfigField.oneOf;

  const byType = {};
  for (const arm of arms) {
    const def = resolveArm(schema, arm);
    const type = def.properties?.type?.const;
    if (typeof type !== 'string') {
      throw new Error(`SectionConfigField arm has no string type.const: ${JSON.stringify(arm)}`);
    }
    if (byType[type]) throw new Error(`Duplicate field type arm: ${type}`);
    // Arm-level description is included ONLY when the schema carries one
    // (defensive read): today just `tab`/TabFieldConfig has one. The base
    // `description` PROPERTY is help-text and is subtracted, not this.
    byType[type] = renderFragment(type, {
      description: def.description ?? '',
      isPremium: premium.has(type),
      rows: collectRows(schema, def, baseProps),
    });
  }

  // Return with sorted keys for deterministic iteration.
  const sorted = {};
  for (const type of Object.keys(byType).sort()) sorted[type] = byType[type];
  return sorted;
}

/** Fragment filename for a field type. */
export function fragmentFileName(type) {
  return `${type}.mdx`;
}

/**
 * Write the fragments to `outDir` as one `<type>.mdx` file each. Prunes any
 * stale `*.mdx` in the directory that the current schema no longer produces, so
 * a removed field type leaves no orphan fragment (keeps the tree in exact sync).
 */
export function writeFragments(outDir, fragments) {
  mkdirSync(outDir, { recursive: true });
  const wanted = new Set(Object.keys(fragments).map(fragmentFileName));
  for (const existing of readdirSync(outDir)) {
    if (existing.endsWith('.mdx') && !wanted.has(existing)) {
      rmSync(join(outDir, existing));
    }
  }
  for (const [type, fragment] of Object.entries(fragments)) {
    writeFileSync(join(outDir, fragmentFileName(type)), fragment, 'utf-8');
  }
  return Object.keys(fragments).length;
}

/**
 * Read + parse the committed schema and compute fragments in one step.
 *
 * @returns {Record<string, string>} field type → fragment string
 */
export function generateFromSchema({ schemaPath = SCHEMA_PATH, premiumAllowlist = PREMIUM_ALLOWLIST } = {}) {
  const schema = JSON.parse(readFileSync(schemaPath, 'utf-8'));
  return computeFragments(schema, { premiumAllowlist });
}

function main() {
  const fragments = generateFromSchema();
  mkdirSync(dirname(OUT_DIR), { recursive: true });
  const count = writeFragments(OUT_DIR, fragments);
  console.log(`Wrote ${count} field-type fragment(s) to ${OUT_DIR}`);
}

const isMainModule =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (isMainModule) {
  try {
    main();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
