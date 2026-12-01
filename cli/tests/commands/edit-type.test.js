import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import yaml from 'js-yaml';

describe('edit-type command', () => {
  const tmpDirs = [];
  let mockExit;
  let mockLog;
  let mockError;

  function makeTmpDir() {
    const dir = mkdtempSync(join(tmpdir(), 'sek-edit-type-'));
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
    writeFileSync(join(sectionsDir, 'hero.yaml'), 'handle: hero\nlabel: Hero\n');
    writeFileSync(join(sectionsDir, 'cta.yaml'), 'handle: cta\nlabel: Call to Action\n');
    writeFileSync(join(sectionsDir, 'footer.yaml'), 'handle: footer\nlabel: Footer\n');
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

  it('updates sections in an existing post-type config', async () => {
    const { themeDir, postTypesDir } = makeThemeDir();
    writeFileSync(join(postTypesDir, 'page.yaml'), 'sections:\n  - hero\n');
    vi.spyOn(process, 'cwd').mockReturnValue(themeDir);

    const editType = (await import('../../commands/edit-type.js')).default;
    await editType(['page', '--sections=hero,cta,footer']);

    const config = yaml.load(readFileSync(join(postTypesDir, 'page.yaml'), 'utf-8'));
    expect(config.sections).toEqual(['hero', 'cta', 'footer']);
  });

  it('replaces sections list completely', async () => {
    const { themeDir, postTypesDir } = makeThemeDir();
    writeFileSync(
      join(postTypesDir, 'page.yaml'),
      'sections:\n  - hero\n  - cta\n'
    );
    vi.spyOn(process, 'cwd').mockReturnValue(themeDir);

    const editType = (await import('../../commands/edit-type.js')).default;
    await editType(['page', '--sections=footer']);

    const config = yaml.load(readFileSync(join(postTypesDir, 'page.yaml'), 'utf-8'));
    expect(config.sections).toEqual(['footer']);
  });

  it('exits with error when file does not exist', async () => {
    const { themeDir } = makeThemeDir();
    vi.spyOn(process, 'cwd').mockReturnValue(themeDir);

    const editType = (await import('../../commands/edit-type.js')).default;
    await expect(editType(['nonexistent', '--sections=hero'])).rejects.toThrow('process.exit(1)');
    expect(mockError).toHaveBeenCalledWith(expect.stringContaining('does not exist'));
  });

  it('exits with error for invalid name', async () => {
    const { themeDir } = makeThemeDir();
    vi.spyOn(process, 'cwd').mockReturnValue(themeDir);

    const editType = (await import('../../commands/edit-type.js')).default;
    await expect(editType(['BadName'])).rejects.toThrow('process.exit(1)');
    expect(mockError).toHaveBeenCalledWith(expect.stringContaining('lowercase'));
  });

  it('shows usage with --help', async () => {
    const editType = (await import('../../commands/edit-type.js')).default;
    await expect(editType(['--help'])).rejects.toThrow('process.exit(0)');
    expect(mockLog).toHaveBeenCalledWith(expect.stringContaining('Usage'));
  });

  it('shows usage and exits with code 1 when no args', async () => {
    const editType = (await import('../../commands/edit-type.js')).default;
    await expect(editType([])).rejects.toThrow('process.exit(1)');
    expect(mockLog).toHaveBeenCalledWith(expect.stringContaining('Usage'));
  });
});
