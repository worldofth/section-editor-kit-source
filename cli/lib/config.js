import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import yaml from 'js-yaml';
import { cliStrings } from './strings.js';

const CONFIG_FILENAME = '.sek.yml';

/**
 * Traverse upward from startDir looking for .sek.yml.
 * Returns the absolute path to the config file, or null if not found.
 */
function findConfigFile(startDir) {
  let dir = resolve(startDir);
  while (true) {
    const candidate = resolve(dir, CONFIG_FILENAME);
    if (existsSync(candidate)) return candidate;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

/**
 * Resolve the .sek.yml config from the current working directory.
 *
 * Traverses upward from process.cwd() to find .sek.yml, parses it,
 * and resolves paths relative to the config file's directory.
 *
 * @returns {{ themeRoot: string, postTypesPath: string, sectionsPath: string, pluginDir: string }}
 */
export function resolveConfig() {
  const configPath = findConfigFile(process.cwd());

  if (!configPath) {
    throw new Error(cliStrings.configFileNotFound(CONFIG_FILENAME));
  }

  const raw = readFileSync(configPath, 'utf-8');
  const config = yaml.load(raw);

  if (!config || typeof config !== 'object') {
    throw new Error(cliStrings.configFileEmptyOrInvalid(CONFIG_FILENAME));
  }

  if (!config.postTypes) {
    throw new Error(cliStrings.configFileMissingKey(CONFIG_FILENAME, 'postTypes'));
  }

  if (!config.sections) {
    throw new Error(cliStrings.configFileMissingKey(CONFIG_FILENAME, 'sections'));
  }

  const themeRoot = dirname(configPath);
  const postTypesPath = resolve(themeRoot, config.postTypes);
  const sectionsPath = resolve(themeRoot, config.sections);
  /* global __SEK_BUNDLED__ */
  const pluginDir = typeof __SEK_BUNDLED__ !== 'undefined'
    ? resolve(import.meta.dirname, '..')
    : resolve(import.meta.dirname, '../../site/web/app/plugins/section-editor-kit');

  return { themeRoot, postTypesPath, sectionsPath, pluginDir };
}
