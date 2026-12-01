import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { discoverSections } from '../../lib/sections.js';

describe('discoverSections', () => {
  const tmpDirs = [];

  function makeTmpDir() {
    const dir = mkdtempSync(join(tmpdir(), 'sek-sections-'));
    tmpDirs.push(dir);
    return dir;
  }

  afterEach(() => {
    for (const dir of tmpDirs) {
      rmSync(dir, { recursive: true, force: true });
    }
    tmpDirs.length = 0;
  });

  it('discovers .yaml files with handle and label', () => {
    const dir = makeTmpDir();
    writeFileSync(join(dir, 'hero.yaml'), 'handle: hero\nlabel: Hero\n');
    writeFileSync(join(dir, 'cta.yaml'), 'handle: cta\nlabel: Call to Action\n');

    const result = discoverSections(dir);
    expect(result).toEqual([
      { handle: 'cta', label: 'Call to Action' },
      { handle: 'hero', label: 'Hero' },
    ]);
  });

  it('discovers .yml files', () => {
    const dir = makeTmpDir();
    writeFileSync(join(dir, 'footer.yml'), 'handle: footer\nlabel: Footer\n');

    const result = discoverSections(dir);
    expect(result).toEqual([{ handle: 'footer', label: 'Footer' }]);
  });

  it('sorts results by handle', () => {
    const dir = makeTmpDir();
    writeFileSync(join(dir, 'zebra.yaml'), 'handle: zebra\nlabel: Zebra\n');
    writeFileSync(join(dir, 'alpha.yaml'), 'handle: alpha\nlabel: Alpha\n');
    writeFileSync(join(dir, 'middle.yaml'), 'handle: middle\nlabel: Middle\n');

    const result = discoverSections(dir);
    expect(result.map((s) => s.handle)).toEqual(['alpha', 'middle', 'zebra']);
  });

  it('returns empty array for empty directory', () => {
    const dir = makeTmpDir();
    expect(discoverSections(dir)).toEqual([]);
  });

  it('returns empty array for non-existent directory', () => {
    expect(discoverSections('/tmp/nonexistent-sek-dir-12345')).toEqual([]);
  });

  it('skips files with invalid YAML', () => {
    const dir = makeTmpDir();
    writeFileSync(join(dir, 'good.yaml'), 'handle: good\nlabel: Good\n');
    writeFileSync(join(dir, 'bad.yaml'), '{{invalid yaml content');

    const result = discoverSections(dir);
    expect(result).toEqual([{ handle: 'good', label: 'Good' }]);
  });

  it('skips files missing handle field', () => {
    const dir = makeTmpDir();
    writeFileSync(join(dir, 'no-handle.yaml'), 'label: No Handle\n');

    expect(discoverSections(dir)).toEqual([]);
  });

  it('skips files missing label field', () => {
    const dir = makeTmpDir();
    writeFileSync(join(dir, 'no-label.yaml'), 'handle: nolabel\n');

    expect(discoverSections(dir)).toEqual([]);
  });

  it('ignores non-yaml files', () => {
    const dir = makeTmpDir();
    writeFileSync(join(dir, 'readme.md'), '# Readme\n');
    writeFileSync(join(dir, 'hero.yaml'), 'handle: hero\nlabel: Hero\n');

    const result = discoverSections(dir);
    expect(result).toEqual([{ handle: 'hero', label: 'Hero' }]);
  });

  it('discovers sections in subdirectories recursively', () => {
    const dir = makeTmpDir();
    const sub = join(dir, 'heroes');
    mkdirSync(sub);
    writeFileSync(join(dir, 'cta.yaml'), 'handle: cta\nlabel: Call to Action\n');
    writeFileSync(join(sub, 'hero.yaml'), 'handle: hero\nlabel: Hero\n');

    const result = discoverSections(dir);
    expect(result).toEqual([
      { handle: 'cta', label: 'Call to Action' },
      { handle: 'hero', label: 'Hero' },
    ]);
  });

  it('discovers sections in deeply nested subdirectories', () => {
    const dir = makeTmpDir();
    const deep = join(dir, 'content', 'blocks');
    mkdirSync(deep, { recursive: true });
    writeFileSync(join(deep, 'feature.yaml'), 'handle: feature\nlabel: Feature\n');

    const result = discoverSections(dir);
    expect(result).toEqual([{ handle: 'feature', label: 'Feature' }]);
  });
});
