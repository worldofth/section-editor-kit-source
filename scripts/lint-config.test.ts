import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';
import {
  loadSchema,
  parseYaml,
  validateConfig,
} from './lint-config-core.js';

const projectRoot = resolve(import.meta.dirname, '..');
const fixturesDir = resolve(import.meta.dirname, 'test-fixtures');

let compiledSection: ReturnType<typeof loadSchema>;
let compiledPostType: ReturnType<typeof loadSchema>;

beforeAll(() => {
  compiledSection = loadSchema('section');
  compiledPostType = loadSchema('post-type');
});

function readFixture(name: string): string {
  return readFileSync(resolve(fixturesDir, name), 'utf-8');
}

function validateFixture(
  name: string,
  schemaType: 'section' | 'post-type' = 'section',
) {
  const compiled = schemaType === 'post-type' ? compiledPostType : compiledSection;
  const data = parseYaml(readFixture(name));
  if (data == null) return { valid: false, data: null, errors: null, unknownTypes: [] };
  return validateConfig(data, compiled);
}

describe('loadSchema', () => {
  it('loads section schema without error', () => {
    const compiled = loadSchema('section');
    expect(compiled.validate).toBeTypeOf('function');
    expect(compiled.schema).toBeDefined();
    expect(compiled.validFieldTypes.size).toBeGreaterThan(0);
  });

  it('loads post-type schema without error', () => {
    const compiled = loadSchema('post-type');
    expect(compiled.validate).toBeTypeOf('function');
    expect(compiled.schema).toBeDefined();
  });
});

describe('parseYaml', () => {
  it('parses valid YAML', () => {
    const data = parseYaml('label: Test\nhandle: test\n');
    expect(data).toEqual({ label: 'Test', handle: 'test' });
  });

  it('returns null for empty content', () => {
    const data = parseYaml('');
    expect(data).toBeNull();
  });

  it('throws on syntax errors', () => {
    expect(() => parseYaml(readFixture('invalid-syntax.yaml'))).toThrow();
  });
});

describe('valid fixtures', () => {
  it('valid-minimal.yaml produces no errors', () => {
    const result = validateFixture('valid-minimal.yaml');
    expect(result.valid).toBe(true);
    expect(result.errors).toBeNull();
    expect(result.unknownTypes).toEqual([]);
  });

  it('valid-full.yaml produces no errors', () => {
    const result = validateFixture('valid-full.yaml');
    expect(result.valid).toBe(true);
    expect(result.errors).toBeNull();
    expect(result.unknownTypes).toEqual([]);
  });

  it('valid-post-type.yaml produces no errors with post-type schema', () => {
    const result = validateFixture('valid-post-type.yaml', 'post-type');
    expect(result.valid).toBe(true);
    expect(result.errors).toBeNull();
  });
});

describe('invalid fixtures', () => {
  it('invalid-unknown-type.yaml flags foobar as unknown type', () => {
    const result = validateFixture('invalid-unknown-type.yaml');
    expect(result.valid).toBe(false);
    expect(result.unknownTypes.length).toBeGreaterThan(0);
    expect(result.unknownTypes[0].type).toBe('foobar');
  });

  it('invalid-missing-options.yaml produces an error mentioning options', () => {
    const result = validateFixture('invalid-missing-options.yaml');
    expect(result.valid).toBe(false);
    expect(result.errors).not.toBeNull();
    const errorText = JSON.stringify(result.errors);
    expect(errorText).toContain('options');
  });

  it('invalid-missing-label.yaml produces an error mentioning label', () => {
    const result = validateFixture('invalid-missing-label.yaml');
    expect(result.valid).toBe(false);
    expect(result.errors).not.toBeNull();
    const errorText = JSON.stringify(result.errors);
    expect(errorText).toContain('label');
  });

  it('invalid-wrong-value-type.yaml produces an error about wrong type for min', () => {
    const result = validateFixture('invalid-wrong-value-type.yaml');
    expect(result.valid).toBe(false);
    expect(result.errors).not.toBeNull();
    const typeError = result.errors!.find(
      (e) => e.keyword === 'type' && e.instancePath.includes('min'),
    );
    expect(typeError).toBeDefined();
    expect(typeError!.message).toContain('number');
  });

  it('invalid-post-type-string.yaml produces an error with post-type schema', () => {
    const result = validateFixture('invalid-post-type-string.yaml', 'post-type');
    expect(result.valid).toBe(false);
    expect(result.errors).not.toBeNull();
  });

  it('invalid-empty.yaml is handled gracefully', () => {
    const data = parseYaml(readFixture('invalid-empty.yaml'));
    expect(data).toBeNull();
  });

  it('invalid-unknown-property.yaml produces an error about additional property', () => {
    const result = validateFixture('invalid-unknown-property.yaml');
    expect(result.valid).toBe(false);
    expect(result.errors).not.toBeNull();
    const hasAdditionalPropError = result.errors!.some(
      (e) => e.keyword === 'additionalProperties',
    );
    expect(hasAdditionalPropError).toBe(true);
  });
});

describe('integration: real config files', () => {
  it('hero.yaml validates against the section schema', () => {
    const heroPath = resolve(
      import.meta.dirname,
      '../site/web/app/themes/sage/resources/views/blocks/hero.yaml',
    );
    const data = parseYaml(readFileSync(heroPath, 'utf-8'));
    expect(data).not.toBeNull();
    const result = validateConfig(data!, compiledSection);
    expect(result.valid).toBe(true);
    expect(result.errors).toBeNull();
    expect(result.unknownTypes).toEqual([]);
  });
});

describe('schema freshness', () => {
  it(
    'committed schemas match generated output',
    () => {
      try {
        execSync('npm run check:schema', { cwd: projectRoot, stdio: 'pipe' });
      } catch {
        throw new Error(
          'Schema files are stale — run npm run generate:schema to update',
        );
      }
    },
    30_000,
  );
});
