import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import {
  computeFragments,
  deriveBaseProperties,
  generateFromSchema,
  SCHEMA_PATH,
} from './generate.mjs';

// --- Base properties every arm shares (subtracted from every options table). ---
// Real schema property names, NOT FieldRenderer.tsx's COMMON_OPTION_HANDLES.
const baseProps = () => ({
  handle: { type: 'string', description: 'Unique identifier within this section.' },
  label: { type: 'string', description: 'Display name shown above the field input.' },
  description: { type: 'string', description: 'Optional help text displayed below the field input.' },
  showWhen: {
    type: 'object',
    description: 'Conditional visibility rule.',
    properties: { field: { type: 'string' }, value: { type: ['string', 'boolean'] } },
  },
  adornment: { type: 'object', description: 'Prefix/suffix adornments.' },
  triggersPreviewRefresh: { type: 'boolean', description: 'Trigger a preview refresh on change.' },
  validation: { type: 'array', description: 'Validation rules.' },
});

// Hermetic fixture schema mirroring the three real shapes under test.
const fixtureSchema = () => ({
  definitions: {
    FieldOption: { type: 'object', properties: { label: { type: 'string' }, value: { type: 'string' } } },
    SectionConfig: { type: 'object', properties: {} },
    SelectFieldOptions: {
      type: 'object',
      required: ['options'],
      properties: {
        display: {
          description: 'Visual variant for the select control. Defaults to `dropdown`.',
          enum: ['dropdown', 'transfer', 'combobox'],
          type: 'string',
        },
        multiple: { description: 'When true, allows selecting more than one option.', type: 'boolean' },
        options: {
          description: 'The list of selectable options.',
          items: { $ref: '#/definitions/FieldOption' },
          type: 'array',
        },
        searchable: { description: 'Enables a search/filter input.', type: 'boolean' },
      },
    },
    SectionConfigField: {
      oneOf: [
        {
          type: 'object',
          required: ['handle', 'label', 'options', 'type'],
          properties: {
            ...baseProps(),
            options: { $ref: '#/definitions/SelectFieldOptions' },
            type: { const: 'select', type: 'string' },
          },
        },
        {
          type: 'object',
          required: ['handle', 'label', 'type'],
          properties: { ...baseProps(), type: { const: 'text', type: 'string' } },
        },
        {
          type: 'object',
          required: ['handle', 'label', 'type'],
          properties: {
            ...baseProps(),
            sections: {
              anyOf: [{ type: 'array', items: { $ref: '#/definitions/SectionConfig' } }, { type: 'string' }],
            },
            multiple: { type: 'boolean', description: 'Allow selecting more than one section.' },
            type: { const: 'children', type: 'string' },
          },
        },
      ],
    },
  },
});

describe('deriveBaseProperties', () => {
  it('derives the shared base set from the schema (not COMMON_OPTION_HANDLES)', () => {
    const base = deriveBaseProperties(fixtureSchema());
    for (const p of ['handle', 'label', 'description', 'showWhen', 'adornment', 'triggersPreviewRefresh', 'validation', 'type']) {
      expect(base.has(p)).toBe(true);
    }
    // Per-type props are NOT base.
    expect(base.has('options')).toBe(false);
    expect(base.has('sections')).toBe(false);
    expect(base.has('multiple')).toBe(false);
  });
});

describe('computeFragments: options-bearing type (select)', () => {
  const frag = computeFragments(fixtureSchema())['select'];

  it('emits a heading with the type name and an options table', () => {
    expect(frag).toContain('### `select`');
    expect(frag).toContain('| Option | Type | Required | Description |');
  });

  it('expands the SelectFieldOptions $ref into one row per option', () => {
    for (const opt of ['display', 'multiple', 'options', 'searchable']) {
      expect(frag).toContain(`| \`${opt}\``);
    }
  });

  it('preserves per-option description text', () => {
    expect(frag).toContain('Visual variant for the select control.');
    expect(frag).toContain('The list of selectable options.');
  });

  it('surfaces enum values', () => {
    expect(frag).toContain('`dropdown`');
    expect(frag).toContain('`transfer`');
    expect(frag).toContain('`combobox`');
  });

  it('marks the schema-required option as required', () => {
    // `options` is in SelectFieldOptions.required; the others are not.
    expect(frag).toMatch(/\|\s*`options`\s*\|.*\|\s*Yes\s*\|/);
    expect(frag).toMatch(/\|\s*`display`\s*\|.*\|\s*No\s*\|/);
  });
});

describe('computeFragments: premium tier label', () => {
  it('labels an allowlisted arm and no other', () => {
    const fragments = computeFragments(fixtureSchema(), { premiumAllowlist: ['text'] });
    expect(fragments['text']).toContain('**Premium**');
    expect(fragments['select']).not.toContain('**Premium**');
    expect(fragments['children']).not.toContain('**Premium**');
  });

  it('labels nothing when the allowlist is empty', () => {
    for (const fragment of Object.values(computeFragments(fixtureSchema(), { premiumAllowlist: [] }))) {
      expect(fragment).not.toContain('**Premium**');
    }
  });
});

describe('computeFragments: optionless type (text)', () => {
  const frag = computeFragments(fixtureSchema())['text'];

  it('emits a header-only fragment carrying the type name', () => {
    expect(frag).toContain('### `text`');
  });

  it('emits zero option rows (no options table)', () => {
    expect(frag).toContain('_No configuration options._');
    expect(frag).not.toContain('| Option | Type | Required | Description |');
  });
});

describe('computeFragments: non-options config type (children)', () => {
  const frag = computeFragments(fixtureSchema())['children'];

  it('captures inline config props (sections, multiple)', () => {
    expect(frag).toContain('| `sections`');
    expect(frag).toContain('| `multiple`');
  });

  it('subtracts the base props (none appear as option rows)', () => {
    for (const p of ['handle', 'label', 'showWhen', 'adornment', 'triggersPreviewRefresh', 'validation']) {
      expect(frag).not.toContain(`| \`${p}\``);
    }
    // `type` (the discriminator) never becomes a row.
    expect(frag).not.toContain('| `type`');
  });
});

// --- Completeness contract against the real committed schema (stable facts). ---
describe('computeFragments: real committed schema', () => {
  const schema = JSON.parse(readFileSync(SCHEMA_PATH, 'utf-8'));
  const armCount = schema.definitions.SectionConfigField.oneOf.length;
  const fragments = generateFromSchema();
  const types = Object.keys(fragments);

  it('derives exactly the eight prescribed base properties from the live schema', () => {
    // Pins the frequency-derived base set against the explicit named contract, so an
    // upstream schema shift that changes the frequency profile fails loudly here rather
    // than silently mis-subtracting option rows (review finding L1). deriveBaseProperties
    // is a heuristic (properties present in >=90% of arms, plus a forced `type`); this
    // asserts it resolves to exactly the intended base set, no more, no fewer.
    const base = deriveBaseProperties(schema);
    const expected = [
      'adornment',
      'description',
      'handle',
      'label',
      'showWhen',
      'triggersPreviewRefresh',
      'type',
      'validation',
    ];
    expect([...base].sort()).toEqual([...expected].sort());
  });

  it('emits exactly one fragment per SectionConfigField arm', () => {
    expect(types.length).toBe(armCount);
  });

  it('resolves the bare $ref arm to `tab` (there is no `null` field type)', () => {
    expect(types).toContain('tab');
    expect(types).not.toContain('null');
  });

  it('emits no fragment for global-section: the committed schema is the free plugin\'s and has no such arm', () => {
    expect(types).not.toContain('global-section');
    expect(fragments['global-section']).toBeUndefined();
  });

  it('carries no tier label in any real fragment while the premium allowlist is empty', () => {
    for (const fragment of Object.values(fragments)) {
      expect(fragment).not.toContain('**Premium**');
    }
  });

  it('includes the arm-level description only where the schema carries one (tab)', () => {
    expect(fragments['tab']).toContain('used exclusively inside a tabs field');
  });

  it('surfaces select enum values from the real schema', () => {
    expect(fragments['select']).toContain('`dropdown`');
  });

  it('renders the enum joiner without an em dash (regression lock)', () => {
    expect(fragments['select']).toContain(': one of ');
  });

  it('emits no U+2014 em dash in any generated fragment (regression lock)', () => {
    // Unicode escape, not the literal glyph, so this assertion itself stays
    // out of the docs-site em-dash sweep it is guarding against.
    for (const fragment of Object.values(fragments)) {
      expect(fragment).not.toMatch(/\u2014/);
    }
  });
});
