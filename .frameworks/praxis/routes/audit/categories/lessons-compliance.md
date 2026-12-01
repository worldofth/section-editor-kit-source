---
id: lessons-compliance
title: Lessons Compliance
applicability: project-aware
project_aware: true
---

This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.

## What it looks for

Violations of the checkable lessons from this project's lessons corpus at `.context/praxis/lessons/`. The category does not audit the full 48-lesson corpus; it scopes to an explicit v1 subset of high-confidence, grep-or-read-checkable lessons where the finder agent can produce a file:line citation without speculating about intent.

### Lessons in scope (v1 subset)

1. `barrel-files`
2. `subprocess-injection-via-args-array`
3. `wp-apifetch-parse-false-rejects`
4. `strict-mode-mounted-ref`
5. `portal-container-radix`
6. `schema-generation-invariant`
7. `wp-cross-plugin-hook-contract`
8. `fixture-isolation-for-round-trip-tests`
9. `mock-referential-stability`
10. `refactors-replace`
11. `out-of-scope-validation`

### Lessons NOT in scope (and why)

- **Process-only (~15%)** — Lessons about workflow, orchestration, or agent behaviour that have no source-code expression a finder can locate. Example: `conversational-vs-autonomous`.
- **Project-historical (~5%)** — Lessons that cite a specific prior incident; verifying them requires history rather than pattern matching. Example: `fixture-isolation-for-round-trip-tests`.
- **Semantic-behaviour violations** — Lessons that describe what code should *do* at runtime; a static or grep-based finder cannot confirm the runtime behaviour.
- **Conditional/contextual violations** — Lessons that apply only in specific contexts (e.g., "only when feature flag X is enabled"); the finder must discriminate the context correctly or produce noise.

## Deterministic pre-filter

Partial — pre-filter is per-lesson; the category's prompt fragment names each lesson's pre-filter inline (typically `rg -F '<pattern>'` for grep-checkable lessons, no pre-filter for read-checkable lessons).

## Exemplar findings

- GOOD: `src/components/PreviewPanel.tsx:42` — `useRef(true)` initialised outside the effect body; `strict-mode-mounted-ref` requires `mountedRef.current = true` at effect start. Evidence: line 42 shows `const mountedRef = useRef(true)` with no effect-start assignment.
- BAD: Flagging `src/lib/iconRegistry.ts` as a barrel-file violation — this is the approved barrel exception documented in the `barrel-files` lesson.

## Prompt fragment

For each lesson in the v1 subset, the finder reads `.context/praxis/lessons/<id>.md`, runs the lesson-specific pre-filter (if applicable), and judges whether the source code violates the lesson's discipline. Output one finding per violation, citing file:line and the lesson ID.

Lesson-specific pre-filters:
- `barrel-files`: `rg -F 'export' src/**/index.ts src/**/index.tsx 2>/dev/null | rg -F 'from '` — candidate index files re-exporting from other modules.
- `subprocess-injection-via-args-array`: `rg -F 'exec(' && rg -F 'shell: true' && rg -F 'shell:true'` — flag any non-array subprocess call.
- `wp-apifetch-parse-false-rejects`: `rg -F 'parse: false'` — inspect each hit's error-handling path.
- `strict-mode-mounted-ref`: `rg -F 'useRef(true)'` — inspect whether the ref is reset inside the effect.
- `portal-container-radix`: `rg -F 'Dialog'` in component files — inspect for missing `PortalContainerProvider` wrapper.
- `schema-generation-invariant`: read recent commits touching `SectionConfig` or `PostTypeConfig`; flag manual JSON schema edits.
- `wp-cross-plugin-hook-contract`: `rg -F 'plugins_loaded'` — verify priority values carry inline comments.
- `fixture-isolation-for-round-trip-tests`: `rg -F 'fixtures/'` in test files — verify no test mutates committed fixture files in place.
- `mock-referential-stability`: `rg -F 'mockReturnValue({'` — flag inline-object returns inside mock calls.
- `refactors-replace`: when a task is described as a refactor or migration, `rg -F` for the old-path pattern to confirm it was removed.
- `out-of-scope-validation`: review evaluator verdicts for pass-with-caveats patterns on out-of-scope blockers.

Skip lessons not in the v1 subset.

## Do NOT flag

- Don't flag `wp-apifetch-parse-false-rejects` for 2xx response handlers — the lesson scopes to non-2xx error handling only.
- Don't flag `barrel-files` for `src/lib/iconRegistry.ts` — this is the project's approved barrel exception.
- Don't flag `refactors-replace` for tasks not explicitly described as refactors or migrations; the lesson requires intent-detectable context.
- Don't speculate about lessons outside the v1 subset — if a pattern looks suspicious but the relevant lesson is not in scope, note it as an observation, not a finding.
- Don't flag lessons whose source citation refers to a prior incident that has since been remediated in the codebase.

## Lesson references

- `.context/praxis/lessons/barrel-files.md` — defines the approved barrel exception and the direct-import rule the category enforces
- `.context/praxis/lessons/subprocess-injection-via-args-array.md` — four-pattern checklist (execFile-only, args-as-array, no-shell, no-Sync) the pre-filter targets
- `.context/praxis/lessons/wp-apifetch-parse-false-rejects.md` — defines the non-2xx rejection contract and the 2xx discrimination caveat
- `.context/praxis/lessons/strict-mode-mounted-ref.md` — effect-start assignment pattern the finder checks
- `.context/praxis/lessons/portal-container-radix.md` — PortalContainerProvider wrapping rule for Radix Dialog/overlay components
- `.context/praxis/lessons/schema-generation-invariant.md` — script-based schema generation rule; manual JSON edits are the violation shape
- `.context/praxis/lessons/wp-cross-plugin-hook-contract.md` — priority hierarchy and inline-comment discipline the pre-filter targets
- `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md` — committed-fixture mutation rule; round-trip tests must clone
- `.context/praxis/lessons/mock-referential-stability.md` — module-level constant rule for mock return values
- `.context/praxis/lessons/refactors-replace.md` — dual-path search discipline; old path must be removed when intent is refactor
- `.context/praxis/lessons/out-of-scope-validation.md` — evaluator verdict discipline; pass-with-caveats on out-of-scope blockers is the violation shape
