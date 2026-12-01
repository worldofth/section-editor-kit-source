agent_step: generator
predecessor_reads:
  - task_id: "ffr-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for the built-output contract table (dist/ path shape, build.format: 'file', the hashed _astro/<entry>.<hash>.css stylesheet path, and the explicit ffr-1-2 row in the 'Built-output contract realities' table)."
  - task_id: "ffr-1-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Read to confirm iter-2 was a lint-only fix (ESLint globalIgnores for playground/.astro/) with no changes to the built-output contract or the four files not touched in iter-1 — confirmed the iter-1 contract table was still current before relying on it."
tool_friction:
  - pattern: "Auto-formatter/linter rewrote the just-authored test file mid-session"
    detail: "After a sed-based bulk rename (scanTargets(fixtureRoot) -> scan(fixtureRoot)) across the test file, a system-reminder reported the file had been externally modified (formatting normalization — semicolon placement, minor whitespace). Re-ran the test suite, lint, and type-check afterward to confirm the externally-applied formatting didn't change behavior; all green. No corrective edit was needed."
    count: 1
  - pattern: "TypeScript noImplicitAny on callback parameters typed from an untyped .mjs import"
    detail: "scanTargets()'s return type from the plain .mjs (no JSDoc types) widened to `any`, so every .map/.filter callback parameter in the new test file (e.g. `(g) => g.name`) tripped TS7006. Fixed by adding local ScanVariant/ScanGroup/ScanTarget interfaces and a single `scan()` cast wrapper, mirroring the shape scanGroup() actually returns, rather than annotating each callback individually."
    count: 1
clean_runs:
  - "Reading the ffr-1-1 handoff's built-output contract table gave the exact dist/ path shape needed with no further discovery — no trial-and-error resolving PLAYGROUND_DIR vs DIST_DIR."
  - "Live end-to-end proof (rm -rf playground/dist && npm run design:build, then astro preview + curl against both the generated index and the linked variant, both 200) worked first try after the package.json design:build wiring change."
  - "vitest run scripts/generate-playground-nav.test.ts, npm run lint, and npm run type-check on the two new/changed files all passed clean on the first run after the noImplicitAny fix above."
  - "git stash / git stash pop to A/B-test whether the design-motion.test.ts failure predated this task's changes worked cleanly and gave an unambiguous answer in one round-trip."
suggestions:
  - "For the noImplicitAny friction: when a task prompt tells the generator to mirror an existing untyped .mjs script's test-authoring pattern (design-floor.test.ts / design-motion.test.ts), the prompt could note upfront that those precedent test files consume only pure fixture-shaped data (no callback iteration over an imported .mjs function's return value), so a *new* pattern — cast-wrapper + local interface for iterated return shapes — will likely be needed rather than assumed reusable from the precedent files verbatim. Would have saved one type-check round-trip."
