import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import yaml from 'js-yaml';

describe('add-type command', () => {
  const tmpDirs = [];
  let mockExit;
  let mockLog;
  let mockError;

  function makeTmpDir() {
    const dir = mkdtempSync(join(tmpdir(), 'sek-add-type-'));
    tmpDirs.push(dir);
    return dir;
  }

  function makeThemeDir({ sections = true } = {}) {
    const dir = makeTmpDir();
    const sectionsDir = join(dir, 'resources/views/blocks');
    const postTypesDir = join(dir, 'config/post-types');
    mkdirSync(sectionsDir, { recursive: true });
    mkdirSync(postTypesDir, { recursive: true });
    writeFileSync(
      join(dir, '.sek.yml'),
      'postTypes: config/post-types\nsections: resources/views/blocks\n'
    );
    if (sections) {
      writeFileSync(join(sectionsDir, 'hero.yaml'), 'handle: hero\nlabel: Hero\n');
      writeFileSync(join(sectionsDir, 'cta.yaml'), 'handle: cta\nlabel: Call to Action\n');
    }
    return { themeDir: dir, sectionsDir, postTypesDir };
  }

  beforeEach(() => {
    mockExit = vi.spyOn(process, 'exit').mockImplementation((code) => {
      throw new Error(`process.exit(${code})`);
    });
    mockLog = vi.spyOn(console, 'log').mockImplementation(() => {});
    mockError = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    for (const dir of tmpDirs) {
      rmSync(dir, { recursive: true, force: true });
    }
    tmpDirs.length = 0;
  });

  it('creates a post-type config with --sections flag', async () => {
    const { themeDir, postTypesDir } = makeThemeDir();
    vi.spyOn(process, 'cwd').mockReturnValue(themeDir);

    const addType = (await import('../../commands/add-type.js')).default;
    await addType(['landing-page', '--sections=hero,cta']);

    const yamlPath = join(postTypesDir, 'landing-page.yaml');
    expect(existsSync(yamlPath)).toBe(true);

    const config = yaml.load(readFileSync(yamlPath, 'utf-8'));
    expect(config.sections).toEqual(['hero', 'cta']);
  });

  it('exits with error for invalid name', async () => {
    const { themeDir } = makeThemeDir();
    vi.spyOn(process, 'cwd').mockReturnValue(themeDir);

    const addType = (await import('../../commands/add-type.js')).default;
    await expect(addType(['Landing-Page'])).rejects.toThrow('process.exit(1)');
    expect(mockError).toHaveBeenCalledWith(expect.stringContaining('lowercase'));
  });

  it('exits with error if post-type file already exists', async () => {
    const { themeDir, postTypesDir } = makeThemeDir();
    writeFileSync(join(postTypesDir, 'page.yaml'), 'sections:\n  - hero\n');
    vi.spyOn(process, 'cwd').mockReturnValue(themeDir);

    const addType = (await import('../../commands/add-type.js')).default;
    await expect(addType(['page', '--sections=hero'])).rejects.toThrow('process.exit(1)');
    expect(mockError).toHaveBeenCalledWith(expect.stringContaining('already exists'));
  });

  it('exits with error when no sections are available', async () => {
    const { themeDir } = makeThemeDir({ sections: false });
    vi.spyOn(process, 'cwd').mockReturnValue(themeDir);

    const addType = (await import('../../commands/add-type.js')).default;
    await expect(addType(['page', '--sections=hero'])).rejects.toThrow('process.exit(1)');
    expect(mockError).toHaveBeenCalledWith(expect.stringContaining('No sections found'));
  });

  it('exits with error when no sections selected (empty --sections)', async () => {
    const { themeDir } = makeThemeDir();
    vi.spyOn(process, 'cwd').mockReturnValue(themeDir);

    const addType = (await import('../../commands/add-type.js')).default;
    // --sections= with empty value after filter gives empty array
    await expect(addType(['page', '--sections='])).rejects.toThrow('process.exit(1)');
  });

  it('shows usage with --help', async () => {
    const addType = (await import('../../commands/add-type.js')).default;
    await expect(addType(['--help'])).rejects.toThrow('process.exit(0)');
    expect(mockLog).toHaveBeenCalledWith(expect.stringContaining('Usage'));
  });

  it('shows usage and exits with code 1 when no args', async () => {
    const addType = (await import('../../commands/add-type.js')).default;
    await expect(addType([])).rejects.toThrow('process.exit(1)');
    expect(mockLog).toHaveBeenCalledWith(expect.stringContaining('Usage'));
  });
});
