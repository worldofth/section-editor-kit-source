# Process Reflection — finder-inconsistent-patterns (php-free-plugin)

**Audit:** 2026-06-11-1
**Agent role:** finder
**Category:** inconsistent-patterns
**Date:** 2026-06-11

## Tool-call friction

- **Pre-filter command adaptation:** The catalogue's deterministic pre-filter commands reference `src/` (a TypeScript-centric path). The PHP area has no `src/` directory. Commands were adapted without friction — rg accepted the explicit PHP source paths with no additional discovery loop needed.
- **`cat` blocked for helpers.php:** Initial attempt to read `helpers.php` used `cat` (a Bash command) rather than the Read tool, which would have been non-ideal; corrected on first attempt.
- **No retries required:** All rg commands returned output on first invocation. File reads required no offset adjustments beyond targeting relevant line ranges.
- **Cross-file grouping was manual:** The inconsistent-patterns category requires grouping candidates by equivalent context across files. This required reading multiple files and mentally cross-referencing line numbers from rg output — no tooling friction, but the cognitive load is higher than single-file categories.

## Scope notes

- The catalogue's naming-convention pre-filter (`export (function|const) (get|fetch|load)[A-Z]`) is TypeScript-specific and inapplicable to PHP. The PHP equivalent (public method name prefixes) was assessed judgmentally during the multi-file read pass rather than via a dedicated command.
- The `process-reflection-generator.md` filename was already taken by the sibling error-handling-theater finder, so this file uses the category-suffixed name per template instructions.
