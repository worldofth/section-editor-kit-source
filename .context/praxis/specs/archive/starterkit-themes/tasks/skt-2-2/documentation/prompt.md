# Documentation — skt-2-2: Read the Maps key and map-id from runtime CmsData instead of the build-time constant

You are the documentation step for a well-specified React/TypeScript refactor. The generator replaced three build-time `import.meta.env` reads with runtime `CmsData` reads, following a fixed plan with clear constraints. Follow `.context/praxis/templates/documentation/standard.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-2-2`. Task title: "Read the Maps key and map-id from runtime CmsData instead of the build-time constant". Complexity: 2hr.

Do NOT run any state-changing git command — the orchestrator owns the commit. Read-only git is encouraged. Do not modify source or re-run gates.

Follow the standard template's steps. Task-specific handling:

1. **Deviations.** This was a constrained refactor; a clean run has `deviations: []`. Record a deviation only if the generator handoff reports one (e.g., skt-2-1 emitted the values in a different shape than expected, forcing an adaptation) — take it from the handoff, do not manufacture one. If none, set `deviations: []` and do NOT add `skt-2-2` to `tasks_with_deviations`.

2. **Lessons Applied.** Prescribed: `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) and `mock-referential-stability` (weight 3). Record both in the session and the progress-index `lessons_applied`, describing how each applied: the former — the `.tsx` edits required a `build:free`+`build:premium` rebuild before the browser check, confirmed via the `dist/assets/main-*.js` hash transition (cite the before/after hashes from the evaluator handoff); the latter — the `MapField`/`LocationField` test suites (which now depend on `CmsContext`) kept their `useMap`/`useMapsLibrary` mocks as module-level constant references to avoid re-render hangs.

3. **Assumption Validation Log audit (Step 3a).** `spec.md` has an Assumption Validation Log. This task completes **A7** ("The Maps key can be moved to a runtime global fed by an editable setting"): skt-2-1 added the setting + emit; this task made the React consumers read the runtime value and browser-verified both the runtime-key pickup and the unset-key placeholder. If the evaluator's browser evidence confirmed both behaviours, record A7 as **Confirmed** (Validated When: Phase 2; Validation Method: browser check on the free site; Outcome: runtime key picked up, placeholder shows when unset). If the browser evidence was partial or fell back, record the actual status honestly — do not overclaim. Note that the Phase 2 review (skt-2-review) is the formal gate; you record the evidence, the review ratifies it.

4. **Diagrams (Step 4/5).** This task's `diagrams` array is `[architecture/wordpress-integration-bridge.md]`. Read `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md` and assess whether reading the Maps key/map-id from runtime `CmsData` (rather than the build-time constant) changes what it depicts (the runtime config → React consumer path). Direct `/mermaid-diagram update` only if mechanical and unambiguous; otherwise flag `outdated`. When in doubt, flag for review.

Commit type: `refactor` (the build-time Maps-key read is replaced by a runtime read — behaviour-preserving from the user's view once a key is set, but the source of the value changed). If you judge the user-visible capability (a runtime-settable key with no shipped key) makes `feat` more accurate, that is defensible — pick one and state the reason briefly. First line under 72 chars. Leave `Co-Authored-By` as the literal `{orchestrator will substitute}` placeholder.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
