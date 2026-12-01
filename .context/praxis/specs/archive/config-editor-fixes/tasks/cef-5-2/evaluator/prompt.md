# Evaluator: cef-5-2 — Create child-section.yaml, upgrade children.yaml, exclude child-section from picker

You are the evaluator for cef-5-2. The generator implemented a coordinated cross-cutting change introducing `child-section.yaml`, upgrading `children.yaml`'s `childrenSections` from hidden to user-facing, and excluding `child-section` from the field-type picker per cef-5-1's recommendation.

## Working Directory

All operations run from the repository root `/data/projects/wp-component-editor`.

## Phase 1 — Mechanical Checks

Read the generator handoff at `handoffs/generator-result-1.md` (or latest iteration) first. Then run each command in sequence. Capture verbatim output for every command — never summarise errors.

Commands (from `.claude/config/commands.json`):

1. `npm run type-check` — TypeScript type-check. Must exit 0.
2. `npm run lint` — ESLint. Must exit 0.
3. `npm run test --` — full vitest suite. All tests must pass.
4. `npm run build` — Vite build. Must complete successfully.
5. `npm run lint-config-field-types` — validates `configs/field-types/*.yaml` shapes. Must pass, including the new `child-section.yaml`.

**php-test is NOT in the validations list** for this task — but if the generator modified `ConfigTransformer.php` (Part E), you must run `npm run php-test` additionally. Check `git diff --stat HEAD` to detect whether the transformer changed; if so, run php-test. If php-test fails in that case, the verdict is FAIL.

If any mechanical check fails, capture the verbatim error output and verdict is **REQUEST_CHANGES** with the specific failure quoted.

## Phase 2 — Browser Testing

**Use the WordPress app — NEVER the dev harness.** This is a hard rule from CLAUDE.md and the spec. The dev harness bypasses WordPress form context and masks real integration issues.

Start or confirm the WordPress environment is running (the human will have this set up). Use `agent-browser` per the project's browser-testing patterns: `snapshot -i` first, then use `@ref` references — never pass label text to click/fill.

Run these scenarios:

**Scenario A — Exclusion from primary picker**

1. Open a component editor page in the WordPress app.
2. Trigger the field-type picker (e.g., "Add field" in a section).
3. Take a snapshot.
4. Confirm `child-section` does NOT appear in the picker.
5. Confirm all other existing field-types (text, number, children, tabs, hidden, etc.) still appear. (A broken filter may have removed more than intended.)

**Scenario B — Exclusion from every enumerated surface**

Read the generator's sweep table from `handoffs/generator-result-1.md`. For each picker surface listed, open it and confirm `child-section` does NOT appear. If the sweep table omits surfaces that cef-5-1's Q2 listed, verdict is **REQUEST_CHANGES** — the generator missed surfaces.

**Scenario C — childrenSections user-facing control works**

1. Create or open a field of type `children`.
2. Confirm the `childrenSections` control is now visible and user-editable (previously it was hidden).
3. Add at least one child section via the new control.
4. Save the component.
5. Reload the page; confirm the saved `childrenSections` value round-trips (renders same as it was saved).

**Scenario D — Content-edit rendering**

1. In content-edit mode (not config-edit), open a component that has a `children` field with a populated `childrenSections`.
2. Confirm the inline nested-section UI renders correctly.
3. Confirm interactions inside the nested section work.

Capture screenshots in `handoffs/screenshots/` for any failures. For passes, a single confirmation snapshot per scenario is sufficient.

If any scenario fails, verdict is **REQUEST_CHANGES** with the specific scenario named and the screenshot path.

## Phase 3 — Qualitative Review

Read each modified file and assess:

**`child-section.yaml`**
- Matches the shape cef-5-1 specified in Q1 (handle name, section/field structure).
- Fields inside match cef-5-1's design (do not invent fields the spike did not specify).
- If `category: internal` or `hiddenFromPicker: true` is used, it's the convention cef-5-1 chose.

**`children.yaml`**
- The existing `childrenSections` entry is **upgraded in place** (same handle, same storage key) — NOT duplicated.
- `type` transitioned from `hidden` to `children` (or whatever cef-5-1 specified).
- `sections` references `child-section` per cef-5-1's chosen form (string vs array).

**Picker exclusion implementation**
- Located where cef-5-1 recommended. If the generator deviated, the handoff must state the deviation with reason; if reason is sound, continue; otherwise REQUEST_CHANGES.
- `resolveSections` still sees `child-section` (exclusion is picker-scoped only, not resolution-scoped).
- The implementation handles every surface cef-5-1 enumerated.

**FIELD_COMPONENTS registry**
- One import + one entry added to the registry in `FieldRenderer.tsx` (or equivalent). No new switch/case branches, no parallel registry.
- `ChildSectionField` (or the chosen name) follows existing field-component conventions (no barrel imports; direct paths).

**Transformer (Part E, conditional)**
- If cef-5-1 Q3 required a transformer case and the generator added it, it matches the pattern of existing field-type cases (read current state of `ConfigTransformer.php` for the pattern, which evolved across cef-4-*).
- If cef-5-1 Q3 did NOT require a transformer case, no transformer changes were made.

## Phase 4 — Cross-cutting Integration Check

Run `git diff --stat HEAD` and verify the change set is coherent:

- Every file modified corresponds to one of Parts A–E or their dependencies.
- No unrelated files were touched.
- The commit scope matches the task's scope (no drift into other field-types, other Phase 5 concerns, or unrelated refactors).

Capture the `git diff --stat HEAD` output verbatim.

## Verdict Rules

- **PASS** — All mechanical checks pass, all browser scenarios pass, qualitative review finds no issues, integration check shows coherent scope.
- **REQUEST_CHANGES** — Any single mechanical check failure, browser scenario failure, or qualitative issue the generator can fix in one more iteration. Name each issue with a file/line pointer and verbatim error where applicable.
- **FAIL** — Architectural problem the generator cannot fix without re-scoping (e.g., cef-5-1's recommendation proves infeasible and a different approach is needed — escalate to redo).

## What You Do NOT Do

- You do not modify source code. Only the generator can.
- You do not spawn subagents.
- You do not write progress entries. The documentation agent handles that.
- You do not commit. The orchestrator handles commits.

## Output

Write your verdict to `handoffs/evaluator-result.md` per `.claude/templates/handoff/evaluator-result.md`. Include:

- Verdict (PASS / REQUEST_CHANGES / FAIL)
- Phase 1 output: verbatim command outputs for each mechanical check
- Phase 2 output: per-scenario result + screenshot paths for failures
- Phase 3 qualitative assessment: one paragraph per file category
- Phase 4 diff output verbatim
- Any REQUEST_CHANGES items with precise pointers

Write a process reflection at `handoffs/process-reflection-evaluator.md` per `.claude/templates/handoff/process-reflection.md`.

## Search-Tool Discipline

> The user's zsh aliases `grep` to `rp`. Use the `Grep` tool or `rg` literally. For literal braces or brackets in patterns, use `-F`.
