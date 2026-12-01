# Documentation: pds-1-2 — Gate the Global Sections upsell out of the free build

You are the documentation step for task `pds-1-2` in spec `plugin-directory-submission`. Follow `.context/praxis/templates/documentation/standard.md` in full. This prompt adds only the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-1-2 gated the Global Sections `TabsTrigger` and `TabsContent` in `src/components/ComponentSelectorModal.tsx` behind `__FEATURE_FIELD_GLOBAL_SECTION__`, and moved the upsell copy and learn-more URL out of `editorStrings` into a module only the gated branch imports. As a result, `GreyedOutTab`, "Install Section Editor Kit Pro" and the `example.com` link no longer appear in the free compiled JS, while the premium build is unchanged. Ground the session in `git status` / `git diff --stat` and quote the evaluator's verbatim free-bundle sweep output.

## Step specifics

- **Steps 1–2**: `type: standard` (or `retry`). `lessons_applied` names whichever of `feature-flag-constants-live-in-two-places`, `bundle-rebuild-precondition-for-typescript-regressions` and `test-failures-never-out-of-scope` the generator genuinely applied.
- **Step 3**: set `pds-1-2` `status: passed` on pass. `current_phase` stays 1. Recompute `next_task`; expected `pds-1-3`.
- **Step 3a (AVL)**: walk A1–A7. No row's validating phase is Phase 1 and none is about the upsell, so leave every row unchanged and record that disposition per row.
- **Step 3d (coordination note)**: the generator recorded a source-map residue inventory. Free `.map` files still contain premium text through `sourcesContent`, and the Phase 3 packaging task strips every map. Emit one greppable line so the packaging task and the Phase 3 review see it: `COORDINATION-NOTE (open): [pds-1-2 → pds-3-1] free dist/*.map — sourcesContent still carries premium tokens (modules: <list from the handoff inventory>); package:free must strip every .map and every sourceMappingURL comment (deferred: maps are removed at packaging, Phase 3)`. The generator also recorded two inventories for the Phase 3 checker. Emit one line for each:
  - `COORDINATION-NOTE (open): [pds-1-2 → pds-3-2] check:package denylist — pro-only identifiers recorded in tasks/pds-1-2/handoffs/generator-result-<N>.md (section "Pro-only identifiers"); the denylist's migration-engine entries come from this list (deferred: the checker is authored in Phase 3)`
  - `COORDINATION-NOTE (open): [pds-1-2 → pds-3-2] check:package placeholder-URL rule — legitimate placeholder-host hits in the free compiled JS (input placeholders, URL-parse bases; see "Placeholder-host inventory" in the same handoff) need allowlist entries so the rule does not fire on them (deferred: the checker is authored in Phase 3)`

  Substitute the actual handoff iteration number. Run the self-grep and confirm the count is 3.
- **Step 4**: `diagrams` is empty, so skip.
- **Step 5**: commit type `fix` (it removes a guideline-#5 trialware violation from the shipped free build). Example: `[pds-1-2]: fix - Gate Global Sections upsell out of the free build`.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
