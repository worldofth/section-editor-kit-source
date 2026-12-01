import { readdirSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import yaml from 'js-yaml';

/**
 * Discover all section configs under the given directory (recursively).
 * Walks subdirectories for *.yaml/*.yml files, parses each to extract handle and label.
 * Returns a sorted array of { handle, label } objects.
 */
export function discoverSections(sectionsPath) {
  const sections = [];
  walk(sectionsPath, sections);
  sections.sort((a, b) => a.handle.localeCompare(b.handle));
  return sections;
}

function walk(dir, sections) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);

    if (entry.isDirectory()) {
      walk(fullPath, sections);
      continue;
    }

    if (!entry.isFile() || (!entry.name.endsWith('.yaml') && !entry.name.endsWith('.yml'))) continue;

    try {
      const raw = readFileSync(fullPath, 'utf-8');
      const config = yaml.load(raw);
      if (config && config.handle && config.label) {
        sections.push({ handle: config.handle, label: config.label });
      }
    } catch {
      // Skip files that can't be parsed
    }
  }
}
