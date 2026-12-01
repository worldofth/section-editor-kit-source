import { cliStrings } from './strings.js';

/**
 * Parse the --sections flag from args.
 * Supports both --sections=h1,h2 and --sections h1,h2.
 */
export function parseSectionsFlag(args) {
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--sections=')) {
      return arg.slice('--sections='.length).split(',').filter(Boolean);
    }
    if (arg === '--sections' && i + 1 < args.length) {
      return args[i + 1].split(',').filter(Boolean);
    }
  }
  return null;
}

/**
 * Validate a handle/name argument.
 * Must be lowercase, alphanumeric + hyphens only, cannot start/end with hyphen.
 */
export function validateHandle(handle) {
  if (!handle) {
    return cliStrings.handleCannotBeEmpty;
  }
  if (handle !== handle.toLowerCase()) {
    return cliStrings.handleMustBeLowercase(handle);
  }
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(handle)) {
    return cliStrings.handleInvalidFormat(handle);
  }
  return null;
}
