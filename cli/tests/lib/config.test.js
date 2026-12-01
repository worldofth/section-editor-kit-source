import { describe, it, expect, vi, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { resolveConfig } from '../../lib/config.js';

describe('resolveConfig', () => {
  const tmpDirs = [];

  function makeTmpDir() {
    const dir = mkdtempSync(join(tmpdir(), 'sek-config-'));
    tmpDirs.push(dir);
    return dir;
  }

  afterEach(() => {
    vi.restoreAllMocks();
    for (const dir of tmpDirs) {
      rmSync(dir, { recursive: true, force: true });
    }
    tmpDirs.length = 0;
  });

  it('resolves config from current directory', () => {
    const dir = makeTmpDir();
    writeFileSync(
      join(dir, '.sek.yml'),
      'postTypes: config/post-types\nsections: resources/views/blocks\n'
    );
    vi.spyOn(process, 'cwd').mockReturnValue(dir);

    const config = resolveConfig();
    expect(config.themeRoot).toBe(dir);
    expect(config.postTypesPath).toBe(join(dir, 'config/post-types'));
    expect(config.sectionsPath).toBe(join(dir, 'resources/views/blocks'));
    expect(config.pluginDir).toBeDefined();
  });

  it('traverses upward from nested subdirectory', () => {
    const dir = makeTmpDir();
    writeFileSync(
      join(dir, '.sek.yml'),
      'postTypes: config/post-types\nsections: resources/views/blocks\n'
    );
    const nested = join(dir, 'a', 'b', 'c');
    mkdirSync(nested, { recursive: true });
    vi.spyOn(process, 'cwd').mockReturnValue(nested);

    const config = resolveConfig();
    expect(config.themeRoot).toBe(dir);
  });

  it('throws when no .sek.yml found', () => {
    const dir = makeTmpDir();
    vi.spyOn(process, 'cwd').mockReturnValue(dir);

    expect(() => resolveConfig()).toThrow('Could not find .sek.yml');
  });

  it('throws for missing postTypes key', () => {
    const dir = makeTmpDir();
    writeFileSync(join(dir, '.sek.yml'), 'sections: resources/views/blocks\n');
    vi.spyOn(process, 'cwd').mockReturnValue(dir);

    expect(() => resolveConfig()).toThrow('missing required key: postTypes');
  });

  it('throws for missing sections key', () => {
    const dir = makeTmpDir();
    writeFileSync(join(dir, '.sek.yml'), 'postTypes: config/post-types\n');
    vi.spyOn(process, 'cwd').mockReturnValue(dir);

    expect(() => resolveConfig()).toThrow('missing required key: sections');
  });

  it('throws for empty YAML file', () => {
    const dir = makeTmpDir();
    writeFileSync(join(dir, '.sek.yml'), '');
    vi.spyOn(process, 'cwd').mockReturnValue(dir);

    expect(() => resolveConfig()).toThrow('empty or invalid');
  });

  it('throws for YAML file with non-object content', () => {
    const dir = makeTmpDir();
    writeFileSync(join(dir, '.sek.yml'), 'just a string\n');
    vi.spyOn(process, 'cwd').mockReturnValue(dir);

    expect(() => resolveConfig()).toThrow('empty or invalid');
  });
});
