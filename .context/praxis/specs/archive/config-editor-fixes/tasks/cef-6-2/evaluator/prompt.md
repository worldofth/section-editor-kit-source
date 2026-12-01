# Evaluator: cef-6-2 — Content/Options tabs partition

You are the evaluator for cef-6-2. The generator has wrapped the field editor render with an implicit Content/Options tabs partition driven by `COMMON_OPTION_HANDLES`. Your job is three-phase: mechanical checks, browser testing, qualitative review. You never modify source code.

## Context

You are given:
- A working directory path — prefix every Bash command with `cd <working-directory> &&`
- A task folder path: `.claude/specs/config-editor-fixes/tasks/cef-6-2/`
- The current iteration number
- The commands configuration at `.claude/config/commands.json`

Read the task's `validations` array from `.claude/specs/config-editor-fixes/tasks/index.yaml` (entry for `cef-6-2`): it is `[type-check, lint, test, build, browser]`. Run ONLY those checks.

Read commands from `.claude/config/commands.json` — do not hardcode command strings.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep) or call `rg` directly.
>
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal-brace matches.

## Phase 1: Mechanical Checks (Collect-All)

Run all four checks in this order. Continue even if one fails. Capture full verbatim output for every failure.

1. **Type-check** — run `type-check` from `config/commands.json` (`npm run type-check`).
2. **Lint** — run `lint` from `config/commands.json` (`npm run lint`).
3. **Test** — run `test` from `config/commands.json` (`npm run test --`).
4. **Build** — run `build` from `config/commands.json` (`npm run build`).

For checks not in the validations array (php-test, lint-config, lint-config-field-types), mark `not-applicable`. Do not run them.

### Viewing Generator Changes

Use plain `git diff` (no commit range). Expect edits in one or two React component files (likely `src/components/ComponentBody.tsx`, possibly `src/components/TopLevelFields.tsx`), plus a co-located test file.

### ESLint "Unused Directive" Warnings

If lint reports "unused eslint-disable" warnings on files unrelated to this task, they are pre-existing and not actionable. Verify by temporarily removing the directive and re-running lint only if the directive is on a file the generator edited.

### Error Capture

Capture full raw output verbatim for any failure — never summarize, paraphrase, or truncate.

If any of the four mechanical checks fails, skip Phase 2 and Phase 3 and write the evaluator result with verdict `iterate` (or `fail` on iteration 3).

## Phase 2: Browser Testing

Runs ONLY if all four mechanical checks pass.

### Docker Pre-Check

Before running any browser tests:

1. Run `docker-status` (from `config/commands.json` under `wordpress`) — `make ps`
2. If containers are not running, run `docker-start` — `make up`
3. Run `site-check` — `make isAccessible`

Only proceed after site-check passes.

### CLI Reference

Run `agent-browser --help` for up-to-date command syntax.

### Screenshot Directory Setup

```bash
mkdir -p .claude/specs/config-editor-fixes/tasks/cef-6-2/handoffs/screenshots/
```

All screenshots saved to that directory with zero-padded descriptive names (`checkpoint-01-text-content-tab.png`, etc.). Never use bare `agent-browser screenshot`. Never save to `/tmp/`.

### Viewport

Before scenarios that involve tabs or overlays, set viewport to 1280x900.

### Authentication

Read credentials from `config/commands.json` under `wordpress.credentials`. Use `browser-testing.wp-login-flow` for the login sequence.

### Required Browser Scenarios

Run each scenario in order. Capture screenshots at the key moments.

#### Scenario A — Text field-type editor shows Content + Options tabs

1. Navigate to `admin.php?page=wce-config-edit&type=field-type&path=text.yaml` (confirm the URL pattern from an existing working spec — if unavailable, navigate via the config-editor entry).
2. Take `checkpoint-01-text-loaded.png`.
3. Snapshot. Verify two tab triggers exist with labels "Content" and "Options".
4. Click the Content tab ref. Snapshot. Verify the following field handles render inside the Content tab region: `label`, `handle`, `description`. Verify none of the five common-options handles render in Content.
5. Click the Options tab ref. Snapshot. Take `checkpoint-02-text-options-tab.png`. Verify all five common-options handles render in Options: `showWhenField`, `showWhenValue`, `validation`, `adornment`, `triggersPreviewRefresh`.
6. Inside the Options tab, the `adornment` field is itself a Tabs field with Pre/Post tabs. Snapshot. Verify both inner tab triggers exist and clicking them reveals their fields. Take `checkpoint-03-adornment-nested-tabs.png`.

#### Scenario B — Tabs field-type editor renders as single view

1. Navigate to the `tabs.yaml` field-type editor page.
2. Snapshot. Take `checkpoint-04-tabs-single-view.png`.
3. Verify NO "Content" or "Options" tab triggers exist at the outer level. The whole field list renders inline (label, handle, showTitle, fields).

#### Scenario C — Tab field-type editor renders as single view

1. Navigate to the `tab.yaml` field-type editor page.
2. Snapshot. Take `checkpoint-05-tab-single-view.png`.
3. Verify NO "Content" or "Options" tab triggers at the outer level.

#### Scenario D — Sections field-type editor renders as single view

1. Navigate to the `sections.yaml` field-type editor page.
2. Snapshot. Verify NO "Content" or "Options" tab triggers at the outer level.

#### Scenario E — Children field-type editor shows Content + Options tabs

The children field DOES declare the five common options (per spec research). Verify it gets the tabbed treatment.

1. Navigate to the `children.yaml` field-type editor page.
2. Snapshot. Take `checkpoint-06-children-tabs.png`.
3. Verify Content and Options tabs exist. Verify the common-options handles land in Options.

#### Scenario F — Save round-trip on cloned showcase, no regression

This guards against a UI-layer change accidentally breaking the save path. The scenario MUST use a cloned fixture — never save through `src/dev/configs/showcase.yaml` or any `site/web/app/themes/sage/resources/views/blocks/*.yaml`.

1. Clone a test fixture:
   ```bash
   cp site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml /tmp/cef-6-2-test-text.yaml
   ```
   Or, if the config-editor UI can only save from its configured source directory, `git stash push -- site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` before the save, and `git stash pop` after, so the fixture is restored before handoff.
2. Navigate to the text field-type editor.
3. Take snapshot; capture the pre-save form state.
4. Click Save (no edits — pure round-trip).
5. Verify success notification.
6. Run `git diff site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` (or the cloned path). Expect no structural changes (cosmetic quote/whitespace OK).
7. Restore the fixture to HEAD via `git checkout -- <path>` or `git stash pop`.

If the generator's browser scenarios name a shipped fixture as the save target without a clone-first step, that is a finding — flag in the qualitative review and fail the iteration.

### Snapshot Refs After Scroll

Scrolling invalidates refs. After any scroll, re-snapshot before clicking or filling. If the Options tab is not visible in the initial viewport, re-snapshot after scrolling to it.

### Browser Test Failure

If any scenario fails, capture `checkpoint-error-<N>.png` and include screenshots in the evaluator result. Set browser status to `failed`, skip Phase 3, write result with verdict `iterate` (or `fail` on iteration 3).

### Test Data Restoration

After completing Scenario F, restore any modified files via `git checkout -- <path>` or `git stash pop`. Verify with `git status` that no YAML fixture is modified.

## Phase 3: Qualitative Code Review

Runs ONLY if all mechanical + browser checks passed.

### How to Review

Run `git diff` and `git status`. Examine the diff against each dimension below. Each is a pass/fail gate.

### Data-driven partition, no special-case

The partition must be purely based on `COMMON_OPTION_HANDLES` membership. Search the diff for any branch that tests `config.type === 'tab'`, `config.type === 'tabs'`, or `config.type === 'sections'` inside the new partition logic. Any such branch is a finding — the plan's architecture mandates implicit grouping, and the three layout YAMLs naturally produce an empty `commonFields` list because they declare none of the five handles.

### No premature abstraction

Search the diff for new utility files (e.g., `src/lib/fieldPartition.ts`, `src/utils/commonOptions.ts`). The partition logic should be inline in the integration site(s), not a standalone helper. A new file housing only the partition function is a finding.

If the generator introduced a small internal component (e.g., `FieldTabs.tsx` co-located with `ComponentBody`), verify in the handoff that this was justified by actual code duplication across multiple sites — not speculative reuse.

### Correct consumer import

Grep the diff for `COMMON_OPTION_HANDLES`. Every import site must use a direct path:

```ts
import { COMMON_OPTION_HANDLES } from '@/components/fields/FieldRenderer'
```

Imports via a barrel file (`@/components/fields` or similar), a re-export, or a duplicated local constant are findings.

### Integration site placement

The partition must land where a field's sub-field list is iterated and rendered through `FieldRenderer`. Valid sites: `ComponentBody.tsx`, possibly `TopLevelFields.tsx`, or a small shared component co-located with one of them. Invalid sites: inside `FieldRenderer.tsx` itself (too deep — splits individual field rendering rather than the field list), inside a specific field component like `TabsField.tsx` or `ChildrenField.tsx` (special-case layer), inside `App.tsx` (too high — no access to the field list).

### Tabs UI pattern

The new Tabs usage must mirror `src/components/fields/TabsField.tsx`: `Tabs` wrapper + `TabsList` + `TabsTrigger` per tab + `TabsContent` per tab, all imported from `@/components/ui/tabs`. A new primitive, inline radix imports, or a different tab library is a finding.

### Labels

Tab labels must be the English strings `"Content"` and `"Options"`. The spec does not require localisation; a localisation hook is premature.

### Tests

A co-located test file must exist (`{Component}.test.tsx` alongside the modified component) with assertions for:

- Single-view render when no common handles are in the field list
- Two-tab render with correct handle partition when both common and non-common handles are present

A diff that modifies a component but adds no test is a finding for this task — it is explicitly required in the generator prompt.

### No field-type YAML edits

Run `rg --files -t yaml site/web/app/plugins/wp-component-editor/configs/field-types/` and diff against HEAD. No field-type YAML should be modified. If any was, the implicit-grouping principle was violated.

### No PHP edits

Run `git diff --name-only | rg '\.php$'`. Expect no PHP files modified. If any PHP file appears, that is scope expansion outside this task's render-layer remit.

### Lesson alignment

Verify the handoff's Lessons Applied section addresses both prescribed lessons:

- `portal-container-radix` — either a no-op after verifying `TabsContent` is inline (`TabsPrimitive.Content`, not `TabsPrimitive.Portal`), or a concrete change that preserves provider inheritance
- `premature-abstraction` — evidence the partition is inline or minimally factored, with a documented rationale for any new internal component

Lessons reported as applied but with no concrete evidence in the diff are a finding.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, no qualitative findings | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `.claude/specs/config-editor-fixes/tasks/cef-6-2/handoffs/process-reflection-evaluator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction (Bash/agent-browser retries, stale refs, wrong working dir) — not what you reviewed.

## What You Do NOT Do

- Do not modify source code or project files
- Do not interpret whether lint/type-check/test errors are acceptable — report exactly what the tools report
- Do not run state-changing git commands except `git stash`/`git checkout --` for fixture restoration in Scenario F (which is required cleanup, not a code change)
- Do not decide that a failure is acceptable or can be skipped

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.claude/templates/handoff/evaluator-result.md`.
