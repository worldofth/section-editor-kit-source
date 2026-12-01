/**
 * Meta-test: Vitest must NOT discover Playwright spec files.
 *
 * This sibling test is itself discovered by Vitest (it lives in tests/e2e/__meta__/
 * which is intentionally NOT in the exclude list and matches the
 * `**\/*.{test,spec}.{ts,tsx}` include pattern).  Its job is to fail if a
 * future config edit silently regresses the tests/e2e/**\/*.spec.ts exclude
 * boundary.
 *
 * The protection layered against it:
 *
 *  1. vite.config.ts has explicit `tests/e2e/**\/*.spec.ts` and
 *     `tests/e2e/**\/*.spec.tsx` exclude globs (Phase 6 review-fix M3).
 *  2. This meta-test independently re-asserts the boundary by reading the
 *     working tree on its own and verifying that every `.spec.ts` Playwright
 *     spec under tests/e2e/free, tests/e2e/premium, and tests/e2e/auth has a
 *     matching exclude pattern in vite.config.ts.
 *
 * The reason for both layers: the exclude block is config, not enforcement —
 * a future refactor that consolidates or rewrites the exclude array could
 * easily drop the spec.ts pattern.  This test surfaces the regression with a
 * named failure rather than a silent re-introduction of Vitest discovering
 * Playwright specs (which would then fail with import errors at test-run
 * time, blamed on whichever code change triggered the rediscovery rather
 * than on the lost exclude).
 *
 * Reference: automated-e2e-tests Phase 6 review-fix M3 / review-result-1.md.
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const PROJECT_ROOT = path.resolve(__dirname, '../../..');
const VITE_CONFIG_PATH = path.join(PROJECT_ROOT, 'vite.config.ts');

describe('vitest-exclude-boundary (tests/e2e/**/*.spec.ts)', () => {
  it('vite.config.ts must contain explicit exclude globs for Playwright specs', () => {
    const config = fs.readFileSync(VITE_CONFIG_PATH, 'utf-8');

    // Both .ts and .tsx Playwright spec extensions must be excluded.
    expect(
      config,
      'vite.config.ts is missing the "tests/e2e/**/*.spec.ts" exclude glob — restore it before merging.',
    ).toContain("'tests/e2e/**/*.spec.ts'");
    expect(
      config,
      'vite.config.ts is missing the "tests/e2e/**/*.spec.tsx" exclude glob — restore it before merging.',
    ).toContain("'tests/e2e/**/*.spec.tsx'");
  });

  it('every Playwright spec under tests/e2e/{free,premium,auth} sits in a directory that vite.config.ts excludes', () => {
    const config = fs.readFileSync(VITE_CONFIG_PATH, 'utf-8');

    // Hard-coded list of the directories that contain Playwright specs and
    // must each have an exclude entry in vite.config.ts.  Add to this list
    // when a new Playwright-spec-bearing directory is introduced.
    const requiredExcludes = [
      'tests/e2e/auth/**',
      'tests/e2e/free/**',
      'tests/e2e/premium/**',
    ];

    for (const exclude of requiredExcludes) {
      expect(
        config,
        `vite.config.ts is missing the "${exclude}" directory exclude — restore it before merging.`,
      ).toContain(`'${exclude}'`);
    }

    // Cross-check: enumerate the actual `.spec.ts` files in those dirs and
    // confirm at least one exists (the boundary is meaningful only if there
    // is something to exclude).
    const specFiles: string[] = [];
    for (const sub of ['auth', 'free', 'premium']) {
      const dir = path.join(PROJECT_ROOT, 'tests/e2e', sub);
      if (!fs.existsSync(dir)) continue;
      const walk = (current: string) => {
        for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
          const full = path.join(current, entry.name);
          if (entry.isDirectory()) {
            walk(full);
          } else if (
            entry.isFile() &&
            (entry.name.endsWith('.spec.ts') || entry.name.endsWith('.spec.tsx'))
          ) {
            specFiles.push(full);
          }
        }
      };
      walk(dir);
    }
    expect(
      specFiles.length,
      'No Playwright spec files were found under tests/e2e/{auth,free,premium} — the boundary test is now vacuous and should be removed or the directories repopulated.',
    ).toBeGreaterThan(0);
  });
});
