# Evaluator — cef-8-5: Fix Arc-B Round-Trip Blockers + Carry-Over UX Bugs

You are an evaluator. You run mechanical checks, exercise the four findings end-to-end in the browser, and review the diff for code quality + sweep-discipline completeness. You never modify source code or project files.

## Your Task

Assess the generator's coordinated fix batch. Run all mechanical checks (type-check, lint, test, build, lint-config, lint-config-field-types) regardless of individual failures. Then run browser tests exercising all four findings end-to-end. Finally review the diff for qualitative issues, paying particular attention to sweep-table completeness and scope containment. Write a verdict: `pass`, `iterate`, or `fail`.

## Context

You are given:
- A working directory path
- The task folder path: `.claude/specs/config-editor-fixes/tasks/cef-8-5/`
- The current iteration number (1, 2, or 3)
- The commands configuration file at `.claude/config/commands.json`

Read the task's `validations` array from `.claude/specs/config-editor-fixes/tasks/index.yaml` — the cef-8-5 entry. The array is `[type-check, lint, test, build, lint-config, lint-config-field-types, browser]`. Run exactly these checks.

Read the commands from `.claude/config/commands.json` before running anything. Do not hardcode command strings.

Read the generator's handoff (`handoffs/generator-result-*.md`, latest iteration) before starting — you need the "What was implemented" section and the Sweep Table to anchor your qualitative review and browser scenarios.

## How to Work

### Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Always use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal-brace matches.

### Working Directory

Prefix ALL commands with `cd {working-directory} &&`. Each Bash invocation starts in the default directory.

---

## Phase 1: Mechanical Checks (Collect-All)

Run every check in the task's validations array. Continue to the next check even if the current one fails. Capture all outputs before moving on.

Run checks in this order:

1. **Type-check** (`npm run type-check`) — captures any TypeScript error from B-1's form-validation changes.
2. **Lint** (`npm run lint`) — captures any ESLint error in React source touched by B-1.
3. **Test** (`npm run test --`) — includes the `schema freshness` assertion under `scripts/lint-config.test.ts`, which WILL fail if B-1 touched `src/types/index.ts` without running `npm run generate:schema`. It also runs the reconciliation / editor-state unit tests relevant to B-2.
4. **Build** (`npm run build`) — the plugin serves compiled assets from `dist/assets/`; required before browser testing can validate B-1's React changes.
5. **Lint-config** (`npm run lint:config`) — walks every shipped YAML including `kitchen-sink-arc-b.yaml` and any field that uses the children.yaml inline child-section schema. B-2's addition of `category` to the inline schema must not break any existing consumer; R-1's handle rename must produce a still-lintable Arc-B fixture.
6. **Lint-config-field-types** (`npm run lint:config:field-types`) — validates the schema of field-type YAMLs including `children.yaml`. B-2's `category` field addition must not break the field-type schema.

### Viewing Generator Changes

Use plain `git diff` (no commit range) to see working-tree modifications. Do NOT use `git diff HEAD~1 HEAD` or similar commit-range forms.

### Error Capture

For every check that fails, capture the full error output verbatim. Do not summarize. Write one entry per failed check in the `errors` array using the `evaluator-result.md` template format.

If any mechanical check fails, skip Phase 2 and Phase 3. Write the evaluator result with all failures reported and verdict `iterate` (or `fail` on iteration 3).

---

## Phase 2: Browser Testing (Mandatory)

Browser testing is required. This task's entire value is end-to-end verification of four findings that mechanical checks cannot assess:

- **R-1**: renamed handle actually renders (Blade-side read against the YAML-side key)
- **N-1**: kitchen-sink-arc-b appears in the Gutenberg component picker
- **B-1**: Save button rejects fields with empty label/handle and surfaces a usable error
- **B-2**: the config-editor's child-section form exposes a Category input

### Docker Pre-Check

Before running any browser tests, verify that Docker containers are running and the WordPress site is reachable. From `.claude/config/commands.json`:

1. Run `make ps` to check container state.
2. If containers are not running, run `make up` to bring them up.
3. Run `make isAccessible` to verify the site is accessible.

Only proceed after site-check passes. If unreachable after starting Docker, report as a blocker.

### CLI Reference

Execute `agent-browser --help` before running any browser commands to get current CLI syntax.

### Screenshot Directory Setup

```bash
mkdir -p .claude/specs/config-editor-fixes/tasks/cef-8-5/handoffs/screenshots/
```

Save all screenshots to absolute paths under that directory. Name them with zero-padded numbers and descriptive suffixes (e.g., `01-category-input-present.png`, `02-save-validation-error.png`).

### Viewport

Before running any scenarios, set viewport to 1280×900 (`agent-browser set viewport 1280 900`) to ensure modals and overlays render fully on-screen.

### Authentication

Use the `wp-login-flow` from `.claude/config/commands.json` with `wordpress.credentials` (admin/admin).

### Scenario List (All Four MUST Execute)

The scenarios are independent but all four MUST run. If one scenario blocks on an infrastructure issue (Docker, site unreachable), capture a screenshot and report the blocker; do not skip silently.

**Scenario 1 — B-2 (category input in child-section form)**:
1. Navigate to the config editor for any section YAML with a `children` field (or create a throwaway scratch section with a children field per the `fixture-isolation-for-round-trip-tests` lesson).
2. Add a `children` field to that section.
3. In the child-section authoring form (the inline section definition), verify a "Category" input is present alongside Label, Handle, Description, Fields.
4. Fill Label, Handle, Category ("test-category"), at least one inner field, and Save.
5. Verify Save succeeds (no blocking error).
6. Re-open the config and verify the Category value round-trips (reads back as "test-category").

Fail if: the Category input is absent OR Category does not round-trip on re-load.

**Scenario 2 — B-1 (Save validation rejects empty label/handle)**:
1. Navigate to the same scratch section from Scenario 1 (or a fresh scratch copy).
2. Add a new field, but leave Label empty (or Handle empty).
3. Click Save.
4. Verify Save is BLOCKED and an error is surfaced (inline message, toast, alert — whatever convention the generator used). The error must identify which field is missing what.
5. Fill the empty field with a valid value.
6. Click Save again. Verify Save succeeds.

Fail if: Save silently completes with the empty-label/handle field saved OR no error is surfaced to the user.

**Scenario 3 — N-1 (kitchen-sink-arc-b appears in Gutenberg component picker)**:
1. Navigate to `post-new.php?post_type=page` (from `commands.json` `new-page-url`).
2. Open the Gutenberg component picker (the block picker where WCE components are listed).
3. Search or scroll to find "Kitchen Sink (Arc B)".
4. Verify it appears alongside the original "Kitchen Sink".

Fail if: Arc-B section is NOT in the picker list.

**Scenario 4 — R-1 (ksRangeSingle renders on the Arc-B section)**:
1. From the page opened in Scenario 3, insert the "Kitchen Sink (Arc B)" section.
2. Populate the ksRangeSingle field with a test value (e.g., `42`).
3. Publish the page.
4. Visit the public permalink and inspect the DOM at the `data-handle="ksRangeSingle"` block.
5. Verify the stored value renders (not `EMPTY`).
6. Move the test page to Trash when done (matches cef-7-7 / cef-8-4 clean-up discipline).

Fail if: the value renders as `EMPTY` OR the field is not present in the DOM OR a 500 occurs.

### Browser-Crash Fallback

If any scenario crashes (500, JS exception that blocks the UI, agent-browser session crash), apply the `browser-crash-fallback-via-analysis` lesson: capture the crash screenshot/console, then use code analysis + WP-CLI meta inspection to verify the underlying invariant. Record the fallback explicitly in the evaluator result — a fallback verdict grounded in evidence is valid, but it must be documented as a fallback, not passed off as a clean browser verdict.

### Test Data Restoration

- Any scratch section YAML created during B-1/B-2 scenarios MUST be deleted at session end (or renamed to a `scratch-` prefix excluded from lint-config via `.lintignore` / gitignore if present).
- The test page from Scenario 4 MUST be moved to Trash.
- Do NOT use `kitchen-sink.yaml`, `kitchen-sink-arc-b.yaml` itself as a mutable test bed — these are shipped fixtures. Insert Arc-B via the content-edit picker (the normal path), not by editing the YAML.

### Round-Trip Gate

For Scenario 1 (B-2), the round-trip of `category` is the acceptance criterion — load-edit-save-reload must preserve the value. Run `git diff` on children.yaml after the scenario to confirm the schema change is the only modification there (and that no stray edit crept in).

For Scenario 4 (R-1), confirm that `kitchen-sink-arc-b.yaml` has the renamed handle (`ksRangeSingle`) and NO remaining `ksRange` hits via `rg -F ksRange site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml`. This is a direct consequence of the generator's R-1 fix.

### Browser Test Failure

If any browser scenario fails, capture screenshots showing the actual state and include them in the evaluator result. Set browser status to `failed` and proceed to write the result with verdict `iterate` (or `fail` on iteration 3).

---

## Phase 3: Qualitative Code Review

This phase runs ONLY if all mechanical checks passed and all browser scenarios passed.

### How to Review

1. Run `git diff` in the working directory to see all changes.
2. For each diff hunk, confirm it corresponds to one of the four findings (R-1, N-1, B-1, B-2) OR is a justified third-level fix (the generator's handoff must justify it with a lesson citation).
3. Examine code quality:
   - Naming, structure, readability
   - Error-surface consistency for B-1 (does the new validation error surface match the editor's existing error convention?)
   - Import convention adherence (no new barrel files; direct import paths only, except lucide icons)
   - React hook discipline if B-1 added new hooks (stable deps, no inline objects in useMemo/useEffect deps per `mock-referential-stability` / portal patterns)
   - YAML style consistency in children.yaml (B-2's new field should match surrounding label/handle field indentation and style)

### Sweep-Table Completeness Check

The generator's handoff MUST include a Sweep Table with:

- At least one row per finding (R-1, N-1, B-1, B-2)
- Sibling candidate rows (`repeater.yaml` row-schema check for B-2, alternate Save paths for B-1, other `- kitchen-sink` registration surfaces for N-1, stale `ksRange` references for R-1)
- A `reason` column that grounds each decision (for foreach-over-field-value loops or type-sensitive code, the reason column should cite the stored shape per the `sweep-table-in-handoff` methodology)

If the Sweep Table is missing, has fewer rows than findings, or has empty/handwavy reasons, flag as a qualitative issue and set verdict `iterate`.

### Scope-Containment Check

Run `git status` and enumerate every modified file. Cross-reference against the allowed-files list from the generator's prompt:

- `kitchen-sink-arc-b.yaml` (R-1)
- `main.yaml` (N-1)
- `children.yaml` (B-2)
- React source files under `src/` for B-1 (verify the generator handoff names them explicitly)
- `src/types/index.ts` only if B-1 needed a type change
- `schemas/component.schema.json` and `post-type.schema.json` only if `src/types/index.ts` changed (and only if they match `npm run generate:schema` output)

Any file OUTSIDE that list is a scope-containment violation UNLESS the generator's handoff explicitly names it as a justified third-level fix with a lesson citation (fix-all-errors or reconciliation-awareness or equivalent). Silent out-of-scope edits are a hard fail.

**Fixture-isolation check**: `git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` MUST be empty. `git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` MUST be empty. `git diff src/dev/configs/showcase.yaml` MUST be empty. `git diff site/web/app/themes/sage/resources/views/blocks/content-22.yaml` MUST be empty. Any drift on these files is a hard fail.

### Schema Regeneration Check

If `git diff src/types/index.ts` shows changes, run:

```bash
cd {working-directory} && npm run generate:schema
```

Then check `git diff schemas/component.schema.json schemas/post-type.schema.json` — if the regeneration produces additional changes beyond what the generator committed, the schemas are stale and the `schema freshness` test will be flaky. This is a hard fail requiring the generator to re-regenerate.

If `src/types/index.ts` is unchanged but the generator modified the JSON schemas, that is a hand-edit violation of `schema-generation-invariant`. Hard fail.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and describe the problem concretely.
- Focus on correctness, maintainability, and convention adherence. Do not flag style preferences.
- If no qualitative issues are found, omit the feedback section and set verdict `pass`.
- If qualitative issues are found, set verdict `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All mechanical checks pass, all four browser scenarios pass, sweep-table complete, no scope violations, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`. Do not send work back to the generator after 3 evaluator cycles.

**HEADLINE-level issues (force iterate even if other checks pass)**:

- Any of the four findings not closed (no corresponding diff hunk)
- Scope-containment violation (edits to kitchen-sink.yaml, kitchen-sink.blade.php, showcase.yaml, or content-22.yaml)
- Schema regeneration skipped after a `src/types/index.ts` change
- Sweep Table missing or incomplete
- Browser scenario 4 (R-1 render) shows `EMPTY` for ksRangeSingle

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: Bash commands that failed or needed retries, agent-browser sessions that errored on first attempt, snapshot refs going stale, commands run in wrong working directory. Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify source code or project files. Do not fix code. Do not create or edit source files.
- Do not interpret whether errors are important or ignorable. Report exactly what the tools report.
- Do not run git commands that modify state (stage, commit, push). You may run `git diff`, `git status`, `git log`.
- Do not decide that a failure is acceptable or can be skipped.
- Do not summarize error output. Paste it verbatim.
- Do not skip a browser scenario because it "seems redundant". All four scenarios are required.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.claude/templates/handoff/evaluator-result.md`. Include per-check mechanical status, per-scenario browser status (with screenshot paths), sweep-table review notes, scope-containment verdict, and any qualitative feedback.
