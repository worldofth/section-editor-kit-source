import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import yaml from 'js-yaml';

describe('add-section command', () => {
  const tmpDirs = [];
  let mockExit;
  let mockLog;
  let mockError;

  function makeTmpDir() {
    const dir = mkdtempSync(join(tmpdir(), 'sek-add-section-'));
    tmpDirs.push(dir);
    return dir;
  }

  function makeThemeDir() {
    const dir = makeTmpDir();
    const sectionsDir = join(dir, 'resources/views/blocks');
    const postTypesDir = join(dir, 'config/post-types');
    mkdirSync(sectionsDir, { recursive: true });
    mkdirSync(postTypesDir, { recursive: true });
    writeFileSync(
      join(dir, '.sek.yml'),
      'postTypes: config/post-types\nsections: resources/views/blocks\n'
    );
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

  it('scaffolds a section with YAML config and Blade template', async () => {
    const { themeDir, sectionsDir } = makeThemeDir();
    vi.spyOn(process, 'cwd').mockReturnValue(themeDir);

    const addSection = (await import('../../commands/add-section.js')).default;
    await addSection(['my-hero']);

    const yamlPath = join(sectionsDir, 'my-hero.yaml');
    const bladePath = join(sectionsDir, 'my-hero.blade.php');

    expect(existsSync(yamlPath)).toBe(true);
    expect(existsSync(bladePath)).toBe(true);

    const config = yaml.load(readFileSync(yamlPath, 'utf-8'));
    expect(config.handle).toBe('my-hero');
    expect(config.label).toBe('My Hero');
    expect(config.templatePath).toBe('blocks.my-hero');
    expect(config.category).toBe('content');
    expect(config.fields).toEqual([]);

    const blade = readFileSync(bladePath, 'utf-8');
    expect(blade).toContain('section_my-hero');
  });

  it('exits with error for invalid handle', async () => {
    const { themeDir } = makeThemeDir();
    vi.spyOn(process, 'cwd').mockReturnValue(themeDir);

    const addSection = (await import('../../commands/add-section.js')).default;
    await expect(addSection(['My-Hero'])).rejects.toThrow('process.exit(1)');
    expect(mockError).toHaveBeenCalledWith(expect.stringContaining('lowercase'));
  });

  it('exits with error if section already exists', async () => {
    const { themeDir, sectionsDir } = makeThemeDir();
    writeFileSync(join(sectionsDir, 'hero.yaml'), 'handle: hero\nlabel: Hero\n');
    vi.spyOn(process, 'cwd').mockReturnValue(themeDir);

    const addSection = (await import('../../commands/add-section.js')).default;
    await expect(addSection(['hero'])).rejects.toThrow('process.exit(1)');
    expect(mockError).toHaveBeenCalledWith(expect.stringContaining('already exists'));
  });

  it('shows usage with --help', async () => {
    const addSection = (await import('../../commands/add-section.js')).default;
    await expect(addSection(['--help'])).rejects.toThrow('process.exit(0)');
    expect(mockLog).toHaveBeenCalledWith(expect.stringContaining('Usage'));
  });

  it('shows usage and exits with code 1 when no args', async () => {
    const addSection = (await import('../../commands/add-section.js')).default;
    await expect(addSection([])).rejects.toThrow('process.exit(1)');
    expect(mockLog).toHaveBeenCalledWith(expect.stringContaining('Usage'));
  });
});
