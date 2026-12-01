# Generator — cef-8-5: Fix Arc-B Round-Trip Blockers + Carry-Over UX Bugs

You are a generator implementing a coordinated fix batch that closes four findings surfaced by cef-8-4's Arc-B verification pass and cef-8-3's authoring session. The findings are pre-specified (unlike cef-8-2, where the scope was audit-driven at runtime). Your job is to close each finding in a single coordinated change set, apply sweep discipline, and produce a sweep-table-bearing handoff.

This task gates Phase 8 review. Two of the four findings (R-1, N-1) are BLOCKING for spec closure per cef-8-4's verdict; the other two (B-1, B-2) are carry-over UX hardening from cef-8-3 that must land alongside the blockers.

## Your Task

Close the four findings listed below with minimal, surgical changes; apply sweep discipline for each; surface any third-level fixes uncovered during implementation; and hand off a result that documents the coordinated change set plus a sweep table.

## Context

At the start of your session, read the following in order:

1. **`.claude/specs/config-editor-fixes/tasks/cef-8-4/handoffs/arc-b-verification.md`** — THE SCOPE DOCUMENT. The "Recommendations for cef-8-5+" section enumerates the four findings, their preferred fix shapes, fix targets, and complexity estimates. This is the authoritative source for what to fix and how.
2. **`.claude/specs/config-editor-fixes/tasks/cef-8-3/handoffs/arc-b-authoring-notes.md`** — B-1 and B-2 rationale in detail (sections B-1 ksNumber phantom field and B-2 ksChildren inline child-section missing category). Includes suspected source locations and screenshots.
3. **`.claude/specs/config-editor-fixes/tasks/cef-8-2/handoffs/generator-result-*.md`** (latest iteration) — session-037 architectural cleanup. CRITICAL: this session inlined the `child-section` and `tab` schemas into their parent field-type YAMLs (`children.yaml`, `repeater.yaml`) and DELETED the standalone `child-section.yaml` and `tab.yaml`. It also removed the `pickerFieldTypes` emission and `hiddenFromPicker` flag. Any work on B-2 must target the inline child-section schema inside `children.yaml` (around lines 120–149), not a standalone `child-section.yaml` (which no longer exists).
4. **`.claude/specs/config-editor-fixes/spec.md`** — Phase 8 context (Arc B's role in the spec, what the config-editor surface must support end-to-end).
5. **`.claude/specs/config-editor-fixes/project-plan.md`** — Phase 8 section describes the expected shape of cef-8-5+ fix tasks.
6. **`.claude/config/commands.json`** — validation commands (`type-check`, `lint`, `test`, `build`, `lint-config`, `lint-config-field-types`), WordPress domain + login flow, and `wordpress.credentials`.
7. **`.claude/CLAUDE.md`** — project-level instructions (`rg` alias, lint-config vs lint-config-dev, browser testing restrictions).

### Predecessor Output

The scope document (cef-8-4 arc-b-verification.md) was produced against a clean tree. Files in scope for this task were last modified as follows:

- **`site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml`** — created by cef-8-3 (session-036 + iteration-2 direct-edit cleanup). The ksRange field currently uses `handle: ksRange` (line ~116); R-1 requires renaming to `handle: ksRangeSingle` to match Arc-A and the shared Blade.
- **`site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`** — read by both Arc-A and Arc-B renders. Line 134 reads `$data['ksRangeSingle']`. DO NOT modify this file; the YAML is the correct side to align (per cef-8-4 Recommendations option A).
- **`site/web/app/themes/sage/config/post-types/main.yaml`** — the `sections:` list under `page_tabs.content_tab.content` currently ends at `- kitchen-sink` (line 24). N-1 requires adding `- kitchen-sink-arc-b` to that list so the content-edit Gutenberg picker can see the Arc-B section.
- **`site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml`** — session-037 inlined the `child-section` schema into this file (the inline section definition spans lines ~120–149, with fields: `label`, `handle`, `description`, `fields`). B-2 requires adding a `category` field to that inline schema. DO NOT create a new standalone `child-section.yaml` — the inlined-in-parent pattern is the established convention post-session-037.
- **`src/contexts/EditorStateContext.tsx`**, **`src/components/ComponentBody.tsx`**, **`src/components/TopLevelFields.tsx`**, **`src/components/fields/FieldRenderer.tsx`** — B-1 likely touches one or more of these (or a nearby Save handler). cef-7-9 introduced a `FieldRow` memoised component inside `ComponentBody.tsx`. cef-6-2 added the Content/Options tab partition in `ComponentBody.tsx` and `TopLevelFields.tsx`. Read current state before editing; line numbers in predecessor handoffs may have shifted.

Read the current state of every file before making edits. Do not trust line numbers from the scope document — they are authoritative for WHICH file and WHAT symbol, but NOT for the exact line. This is the `handoff-runtime-read` discipline.

## Findings to Close

The four findings below MUST all be closed in this single coordinated change set. They are listed in complexity order (smallest first). Total estimated complexity per cef-8-4: ~65min.

### R-1 — ksRange handle mismatch (BLOCKING)

**Symptom**: Arc-B's ksRange field saves under key `ksRange`. The shared Blade (`kitchen-sink.blade.php` line 134–137) reads `$data['ksRangeSingle']`. Result: Arc-B render shows `EMPTY` for a field that cef-7-7 passed for Arc-A.

**Fix target (preferred, option A per cef-8-4)**: `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml` — rename the ksRange field's `handle:` value from `ksRange` to `ksRangeSingle` (one-line change). This aligns Arc-B with Arc-A's handle convention; the Blade needs no change.

**Do NOT**: modify `kitchen-sink.blade.php` (fixture-isolation) or Arc-A's `kitchen-sink.yaml`.

**Verification during implementation**: after the rename, run `rg -F ksRange site/web/app/themes/sage/` to confirm no stale references remain in the Arc-B YAML or in any other file. Expect hits in the Blade (`ksRangeSingle`, `ksRangeDual`) and in `kitchen-sink-arc-b.yaml` (the renamed `ksRangeSingle` plus `ksRangeDual`). No hits for bare `ksRange` should remain.

### N-1 — kitchen-sink-arc-b absent from main.yaml (BLOCKING)

**Symptom**: The Gutenberg component picker at `post-new.php?post_type=page` reads its available sections from `main.yaml`'s `sections:` list. `kitchen-sink-arc-b` is not registered there, so content editors cannot insert the Arc-B section. cef-8-4 had to WP-CLI-populate a page to verify Arc-B render at all.

**Fix target**: `site/web/app/themes/sage/config/post-types/main.yaml` — add `- kitchen-sink-arc-b` to the `sections:` array under `page_tabs.content_tab.content` (currently ends at `- kitchen-sink`). Append after `- kitchen-sink`.

**Do NOT**: add kitchen-sink-arc-b to any other `main.yaml` list, register it in `post.yaml`, or change the existing sections order.

### B-2 — Inline child-section missing `category` input in config-editor UI

**Symptom**: When a user authors an inline child section through the config-editor UI (children field → childrenSections control → add child section), the form exposes inputs for `label`, `handle`, `description`, and `fields` — but no `category` input. Since `SectionConfig` in `component.schema.json` requires `category` as a property, the saved YAML fails `npm run lint:config`. cef-8-3 had to direct-edit `category: examples` into `kitchen-sink-arc-b.yaml` in iteration 2 to make the fixture lint cleanly; the UI schema gap remains open.

**Fix target**: `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` — the inlined `child-section` schema (around lines 120–149, inside the `childrenSections` children field's `sections[0]`). Add a `category` field to the inline section's `fields` array.

**Fix shape**: Mirror how other field-type YAMLs expose `category` when they do. The simplest idiomatic pattern is a `text` field with a required validation (matching `label` and `handle` already in the same inline schema). Do not over-design — a text input for `category` is all that's needed. Placement within the inline schema's `fields` array is judgement-call; adding it directly after `handle` (before `description`) reads naturally.

**Do NOT**: create a standalone `child-section.yaml` (deleted in cef-8-2 session-037). Do NOT add `category` to the OUTER `children.yaml` top-level fields (that's a different surface). Do NOT modify `SectionConfig` in `src/types/index.ts` — `category` is already declared there; this is purely a UI-exposure gap.

**Reconciliation check**: before landing, confirm that `reconcileFields` / `reconcileValues` preserves the new `category` key on round-trip. `category` is already a recognised property on `SectionConfig`, so preservation should be automatic — but verify by tracing (or by reading the reconciliation module) and recording the trace in the sweep table's "reason" column for B-2.

### B-1 — Missing Save validation (phantom nameless fields saved silently)

**Symptom**: cef-8-3 session 5 had a background-task race that caused the config-editor to silently save a `- type: number` entry with no `label` or `handle`. The saved YAML failed `lint:config` (which requires `label` as a required property on every field). The Save button has no validation guard that rejects fields with empty `label` or `handle`.

**Fix target**: The config-editor React Save flow. Suspected locations (confirm at runtime):
- `src/components/ComponentBody.tsx` or `src/components/TopLevelFields.tsx` — where the field list is rendered; a validation pass before submit is the natural hook.
- A Save button handler / submit handler in the config-editor host component (grep for the Save button label, or for the mutation that writes to `ConfigFormHandler`).
- Possibly `src/contexts/EditorStateContext.tsx` if the Save flow is centralised there.

**Fix shape (capped scope)**: form-level validation that blocks Save when any field in the currently-edited config has an empty `label` OR empty `handle`, surfacing the offending field(s) to the user (via an inline error, a toast, or whatever error-surface convention the config-editor already uses — match the existing pattern rather than inventing a new one). Both `label` and `handle` are already declared as required in the relevant schemas; this fix enforces the constraint client-side at Save time so the user sees the error instead of a silent broken save.

**Scope cap**: do NOT implement schema-aware validation (walking AJV / JSON schema to validate every field). That is a much larger piece of work and is NOT what this finding requires. Label + handle non-empty is the floor; stop there.

**Error surface**: match the existing error-surface convention in the config-editor. If there's no existing inline-error pattern, a compact toast or alert is acceptable — but do not build a brand-new error framework for this one validation.

**TypeScript / schema guard**: if your implementation requires a change to `SectionConfig` or `PostTypeConfig` types in `src/types/index.ts`, run `npm run generate:schema` AFTER the type change and BEFORE committing. The schema freshness test (part of `npm run test --`) will fail if you skip this. This is the `schema-generation-invariant` lesson.

**Do NOT**: add a server-side / PHP validation (out of scope; the config-editor Save path is the right layer). Do NOT modify existing required-field declarations in field-type YAMLs. Do NOT add validation to content-edit forms (different surface).

## Scope Fences

**Files you MAY modify** (the allowed-files list — everything else is out of scope unless a third-level fix is justified):

- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml` (R-1)
- `site/web/app/themes/sage/config/post-types/main.yaml` (N-1)
- `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` (B-2)
- React source under `src/` related to the Save flow for B-1 (confirm exact file at runtime)
- `src/types/index.ts` IF AND ONLY IF B-1 requires a TypeScript type change
- `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` AND `post-type.schema.json` IF AND ONLY IF B-1 required `src/types/index.ts` changes — and ONLY via `npm run generate:schema`, never hand-edited

**Files you MUST NOT modify** (fixture-isolation):

- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` (Arc-A — cef-7-2 fixture)
- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` (shared Blade — R-1 option A keeps this intact)
- `src/dev/configs/showcase.yaml`
- `site/web/app/themes/sage/resources/views/blocks/content-22.yaml`

These fences absorb the `fixture-isolation-for-round-trip-tests` lesson (even though this task is not itself a round-trip test, modifying these fixtures mid-spec risks downstream contamination).

## How to Work

### Step 1 — Confirm every finding is addressable

Before writing any code, walk each of the four findings:

1. Read the scope document section for the finding.
2. Locate the specific site in the current code (file + symbol). If the cited location has shifted (because cef-8-2 or cef-8-3 moved symbols), update your mental model — the finding's underlying symptom is still valid even if the exact line has moved.
3. If a finding does not reproduce in the current code (e.g., someone already fixed R-1 in a sidebar change), surface this as a deviation in the handoff. Do not silently drop it. The evaluator will cross-reference against the scope document.

### Step 2 — Plan the change set

List the edits you intend to make, file by file, BEFORE making any of them. For each:

- What's the change (YAML key added, line renamed, function body modified)?
- Which finding does it close?
- What siblings should be swept for the same defect class (see Step 3)?

### Step 3 — Apply sweep discipline

For each finding, walk the sibling surface BEFORE writing the handoff. Examples specific to this task:

- **R-1** sweep: any other handle references to `ksRange` across Blade, docs, tests, or session notes that would break if ksRange is renamed? (Likely none — cef-8-3's fixture is new and isolated. Confirm with `rg -F ksRange`.)
- **N-1** sweep: is there any OTHER registration surface kitchen-sink-arc-b must be added to (e.g., a second `sections:` list elsewhere, a content-type allowlist)? (Likely none — main.yaml is the single picker surface. Confirm by grepping for `- kitchen-sink` across `site/web/app/themes/`.)
- **B-2** sweep: does `repeater.yaml`'s inlined row-schema (introduced in session-037) also have a latent UI gap for a standard `SectionConfig` property? Does `tabs.yaml`'s `tab` sub-schema? (These are parallel inline-schema surfaces post-session-037 — the same defect class could exist there. Record findings in the sweep table even if the conclusion is "not applicable, repeater rows are not SectionConfigs".)
- **B-1** sweep: is there any OTHER silently-accepting Save path in the config-editor beyond the main section-config Save? (Grep for mutation entry points; check whether the same race-without-validation pattern could surface in e.g. content-edit Save. Likely out-of-scope — content-edit has separate validation — but record the check.)

Document each sweep as a row in the handoff's Sweep Table with columns `candidate-site | decision (fix / skip / already-guarded) | reason`. A finding with only one fix row and no siblings-checked rows indicates the sweep was skipped.

**Reading React component shape before classifying**: B-1 touches field objects in the editor state. Per the `sweep-table-in-handoff` methodology, confirm the stored shape of a field entry by reading the source-of-truth TypeScript type (likely `FieldConfig` or similar in `src/types/index.ts`) before writing the validation predicate. An empty-check on `label` must match the exact key name used in editor state, not the YAML key (which may differ after transformation).

### Step 4 — Third-level fixes are expected

Coordinated fixes often uncover one more fix the plan did not predict. Examples of plausible third-level fixes specific to cef-8-5:

- Adding `category` to children.yaml (B-2) may expose a reconciliation gap if editor state has existing child-section entries that predate the schema change. Confirm round-trip and add a reconciliation migration if needed (reconciliation-awareness lesson).
- B-1's Save-validation hook may require threading an error-surface ref or callback that wasn't previously wired. If so, land the wiring alongside the validation; do not defer.
- If B-2's schema change causes `npm run lint:config:field-types` to flag something else (e.g., the inline section's `fields` array structure), fix it in the same batch.

For each third-level fix:

1. Apply it in the same change set (do NOT defer).
2. Document it in "What was implemented" with the reason it was necessary.
3. Cite `fix-all-errors` and (if relevant) `reconciliation-awareness` to justify the scope expansion.

### Step 5 — Read before writing

Read the current state of every file you plan to edit BEFORE calling Edit. Batch the reads in one message. Patterns to mirror:

- For the `category` field in B-2: read the surrounding `label` and `handle` fields in the same inline child-section schema and mirror their shape.
- For B-1's validation: read the current Save handler to see whether there's already a validation-extension point (e.g., a prop, a callback, a context method) you should use instead of a new mechanism.

### Step 6 — Prefer surgical edits

Use `Edit` for targeted changes. Use `Write` only for new files — but no new files are expected in this task; all four findings are edits to existing files. If you find yourself reaching for `Write`, re-check that you haven't drifted out of scope.

### Step 7 — Batch independent operations

Read multiple files in one message. Make independent Edit calls in one message. Only sequence operations that depend on each other's outputs.

### Step 8 — Keep it minimal

Only make changes required to close the four findings (plus any third-level fixes you justify). Do NOT refactor surrounding code, add abstractions, or "improve" nearby patterns. Flag any such observations in the handoff's Out-of-scope section — do not silently fix them. This is the `out-of-scope-validation` lesson.

### Search-tool discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep) or `rg` directly.
>
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal-brace matches (and any other regex metacharacter). For `rg -F ksRange`, note that this matches any substring `ksRange` (including `ksRangeSingle` and `ksRangeDual`); use `rg -wF ksRange` if you need exact word matching.

### Build step before browser validation

The task's validations include `browser`. If your fixes modify any file under `src/`, you MUST run `npm run build` AFTER the source changes and BEFORE declaring the task done — the WordPress plugin serves compiled assets from `dist/assets/`. Skipping the build means the browser step tests the old code. The evaluator WILL spot-check the build output's freshness.

### Schema regeneration

If your changes touch `SectionConfig` or `PostTypeConfig` in `src/types/index.ts`, run `npm run generate:schema` after the type change. Do NOT hand-edit `schemas/component.schema.json` or `schemas/post-type.schema.json`. The schema freshness test (part of `npm run test --`) will fail if committed schemas drift from what the generator would emit. This is the `schema-generation-invariant` lesson.

### Retry attempts

If this is a retry, previous attempt changes are already on disk as unstaged modifications. Run `git diff` before making further changes to understand what was already done. Fix all validation errors, including pre-existing ones not caused by your changes (`fix-all-errors`).

### Write a process reflection

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (Bash commands that failed, agent-browser snapshots that went stale, Edit calls that hit non-unique old_strings, etc.).

## Lessons — Apply Step-by-Step

The four prescribed lessons are not abstract guidance — they shape concrete decisions at each step.

**Applying `fix-all-errors`:**

1. For each finding, sweep siblings before writing the handoff (Step 3 above). Record each sibling candidate in the Sweep Table with an explicit decision.
2. If a validation command (`type-check`, `lint`, `test`, `build`, `lint-config`, `lint-config-field-types`) flags a pre-existing error in a file you are NOT touching, AND the fix is small, include it in the same changeset and note in Deviations. If the fix is substantial, surface it in Out-of-scope observations for a follow-up task.
3. At the end of implementation, confirm your sweep table has at least one row per finding. A finding with only a fix row and no "siblings checked" rows indicates the sweep was skipped.

**Applying `schema-generation-invariant`:**

1. Before touching `src/types/index.ts` for B-1, ask: "Is this change genuinely needed, or can the validation be purely runtime without a type change?" Prefer runtime-only if possible — avoids schema regeneration entirely.
2. If a TypeScript type change is unavoidable, run `npm run generate:schema` after the type edit. Never hand-edit the JSON schema files.
3. Run `npm run test -- scripts/lint-config.test.ts` (or equivalent) to verify the schema freshness assertion passes before declaring done.

**Applying `reconciliation-awareness`:**

1. B-2 adds a new key (`category`) to the inline child-section schema. Before declaring done, trace how `reconcileFields` / `reconcileValues` handles this key when an existing child-section entry (saved before the schema change) is loaded. Open `src/contexts/EditorStateContext.tsx` (or the reconciliation module — grep for `reconcileFields|reconcileValues|reconciliation`) and confirm `category` is preserved, not dropped.
2. If reconciliation would discard `category` from pre-existing entries, add a migration or declare `category` as a preserved key (per the lesson's remediation signature — declare every key the transformer reads as a hidden form field if not user-facing).
3. Record the trace (file + line or function name) in the Sweep Table's reason column for B-2.

**Applying `out-of-scope-validation`:**

1. If during implementation you notice a defect in a sibling surface that is NOT one of the four findings AND NOT a direct sweep consequence, DO NOT silently fix it. Log it in the handoff's Out-of-scope observations section with a recommendation (new task, deferred, etc.).
2. If a validation step fails because of a pre-existing out-of-scope issue that you cannot cleanly fix (e.g., a lint error in a file outside your scope caused by earlier work), surface it rather than bypassing the validation.
3. The evaluator's scope-containment phase will run `git diff` against directories OUTSIDE the allowed-files list. Any drift there is a hard fail.

## Boundaries

- You do not run tests or validation checks beyond running `npm run generate:schema` or `rg` for sweep discovery. A separate evaluator runs type-check, lint, test, build, lint-config, lint-config-field-types, and browser tests.
- You do not write progress entries or update task status. A separate documentation agent handles that.
- You do not run git commands that modify state (no `git add`, `git commit`, `git push`). You may run `git diff`, `git status`, or `git log` to understand current state. The orchestrator handles commits after all agents complete.
- You do not spawn sub-agents. You are a leaf-level specialist.
- You do NOT modify any file outside the allowed-files list (see Scope Fences above). Third-level fixes that require modifying other files MUST be justified in the handoff's "What was implemented" section.

## Output Format

When you finish, return a summary following the generator result handoff format (`.claude/templates/handoff/generator-result.md`):

1. **What was implemented** — describe the coordinated change set. For each of R-1, N-1, B-1, B-2: name the finding, the specific code change that closed it, and the file:line reference. If a third-level fix was required, name it, cite the justifying lesson, and explain why it was necessary.
2. **Files changed** — list of file paths with brief descriptions. Cite the `handoff-runtime-read` discipline if you discovered drift between cef-8-4's cited locations and current state.
3. **Sweep Table** — candidate-site | decision (fix / skip / already-guarded) | reason. REQUIRED: one row per finding AT MINIMUM, plus one row per sibling candidate considered. Include the reconciliation trace for B-2 and the type-surface verification for B-1.
4. **Deviations** — whether you deviated from the four-finding scope, and why. If a third-level fix was required, describe it here as a deviation with rationale.
5. **Lessons applied** — for each prescribed lesson (`fix-all-errors`, `schema-generation-invariant`, `reconciliation-awareness`, `out-of-scope-validation`), name how it influenced your decisions. For `fix-all-errors`, cite specific sibling cases the sweep discipline caused you to fix or explicitly skip. For `schema-generation-invariant`, note whether regeneration was triggered and, if so, that both schema files were updated. For `reconciliation-awareness`, cite the reconciliation trace for B-2. For `out-of-scope-validation`, cite any observations deferred rather than fixed.
6. **Out-of-scope observations** — any defects, smells, or improvement ideas you noticed but did NOT fix. These feed into follow-up task planning.

## Scope Acceptance Rubric

The evaluator will check:

- [ ] Every finding (R-1, N-1, B-1, B-2) has a corresponding entry in "What was implemented" with a specific file:line reference.
- [ ] The Sweep Table exists and has at least one row per finding plus sibling candidate rows.
- [ ] No files outside the allowed-files list are modified (`git diff` against unrelated paths is empty OR any third-level fix is explicitly justified).
- [ ] If `src/types/index.ts` changed, `npm run generate:schema` was run and both JSON schemas updated.
- [ ] If any file under `src/` changed, the build ran clean and produced fresh `dist/assets/` output.
- [ ] The handoff is structured per the generator-result format; no free-form prose in place of the required sections.
- [ ] The browser test exercises ALL FOUR findings end-to-end (category input in B-2, save-validation UX in B-1, picker presence in N-1, Blade render of the renamed ksRangeSingle in R-1).

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.
