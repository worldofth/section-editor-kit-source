# Evaluator: cef-4-4 — Stabilise select.options key ordering

You are an evaluator for a PHP-only task with browser round-trip verification. You run mechanical checks (php-test), the round-trip, and qualitative review. You never modify source code.

## Your Task

Validations: `[php-test, browser]`. Run ONLY these checks.

## Working Directory

Prefix all bash commands with `cd /data/projects/wp-component-editor && `. Each Bash call starts fresh.

## Context

Read commands from `.claude/config/commands.json`. Do not hardcode.
Read the task's `validations` array from `.claude/specs/config-editor-fixes/tasks/index.yaml`.

---

## Phase 1: Mechanical Checks

### Docker Preflight (Mandatory)

```
cd /data/projects/wp-component-editor && make ps
cd /data/projects/wp-component-editor && make up
cd /data/projects/wp-component-editor && make isAccessible
```

Idempotent — run unconditionally each iteration.

### Run

1. **php-test** — `make test`

Capture full output verbatim. Do not summarize.

If php-test fails, write the verdict (iterate or fail per iteration count). Skip Phase 2 and Phase 3.

---

## Phase 2: Browser Testing — Showcase Round-Trip

Runs only if php-test passed.

### CLI Reference

`agent-browser --help` for current syntax.

### Screenshot Setup

```bash
mkdir -p .claude/specs/config-editor-fixes/tasks/cef-4-4/handoffs/screenshots/
```

All screenshots go here with explicit paths.

### Round-Trip Scenario (mandatory — SD-1 verification)

1. Snapshot showcase.yaml: copy `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` to `/tmp/showcase-pre-cef-4-4.yaml`
2. Set viewport: `agent-browser set viewport 1280 900`
3. Open browser, log in via `wp-login-flow` from `commands.json`. Credentials at `wordpress.credentials`.
4. Navigate to `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config-edit&type=section&path=showcase.yaml`
5. `snapshot -i`. Screenshot: `checkpoint-01-editor-loaded.png`
6. Click Save Config (use `@ref` from snapshot — never label text). Wait for redirect to `?page=wce-config&notice=saved`. Screenshot: `checkpoint-02-save-success.png`
7. Run `git diff site/web/app/themes/sage/resources/views/blocks/showcase.yaml > /tmp/showcase-diff-cef-4-4.patch`
8. Inspect the diff for SD-1 specifically:
   - **SD-1 verification**: locate the `fontSize` select in the saved showcase.yaml (line numbers from the audit — around 128–136 — may have shifted after Phase 1/2/3/4 changes; locate by `fontSize` handle, not by line number). Its `options` map MUST have `options` (the list of items) appearing BEFORE `display: combobox` in the post-save output. The pre-save and post-save key order should match. If `display` still appears before `options`, SD-1 is unfixed.
9. Restore the fixture: `git checkout -- site/web/app/themes/sage/resources/views/blocks/showcase.yaml`

### Sibling Select Regression Check

Inspect the diff for any OTHER select fields in showcase.yaml. If the generator reordered `case 'select'`, all selects in the file are affected. Verify each select's options map ordering matches its pre-save shape (no new reorderings introduced for selects that previously round-tripped cleanly).

### Expected Drifts (Out of Scope)

The following may still appear in the diff and are NOT findings:

- SD-2b (`{  }` for genuinely-empty arrays) — cef-4-5 will resolve
- Cosmetic: quote normalisation, comment loss, blank-line removal, `_id` stripping

The following SHOULD already be fixed — flag as a regression if they appear:

- DL-1 (`featureList.sections` inline objects) — fixed by cef-4-1
- DL-2 (`featureList.multiple`) — fixed by cef-4-2
- DL-3 (`sectionId` hidden field) — fixed by cef-4-3
- DL-4 (`socialLinks.fields` populated sequence) — fixed by cef-4-1
- SD-2a (`{  }` for socialLinks specifically) — should dissolve via cef-4-1

If SD-1 is still in the diff, hard failure.
If any cef-4-1/cef-4-2/cef-4-3 fix regressed, hard failure.

### Browser Test Failure

Capture screenshots showing actual state. Set browser status to `failed`. Verdict `iterate` (or `fail` on iteration 3).

---

## Phase 3: Qualitative Code Review

Runs only if php-test passed AND the browser round-trip confirmed SD-1 fixed without regressing prior fixes.

Run `git diff` in the working directory.

### Pre-filled PHP/WordPress Review Dimensions

Standard dimensions retained — verify any PHP changes follow conventions.

### Task-Specific Review

- **Surgical change**: the diff in `case 'select'` should be small — moving the options-append to the top of the case, leaving meta-key appends in their existing relative order. Flag any larger structural changes as out-of-scope creep.
- **Sibling cases**: did the generator inspect other cases (`multi-select`, `radio`, `checkbox`, etc.) for the same ordering issue? If the handoff documents that other cases were reviewed and explicitly skipped (with reasoning) or also fixed (with rationale), that is acceptable. If the handoff is silent on sibling cases, ask whether they were reviewed.
- **No barrel files added** (project rule).
- **Test coverage**: if existing PHPUnit tests assert on the old key order, they must be updated. If no tests covered the ordering previously, that is acceptable — the browser round-trip is the load-bearing check.

For each issue found, give what/why/what-to-change feedback.

If no qualitative issues, set verdict `pass`.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| php-test passes, browser round-trip confirms SD-1 fixed and no prior regression, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3 with remaining issues, the verdict MUST be `fail`.

---

## Process Reflection

After writing the evaluator result, write `.claude/specs/config-editor-fixes/tasks/cef-4-4/handoffs/process-reflection-evaluator.md` per `.claude/templates/handoff/process-reflection.md`. Tool friction only.

---

## What You Do NOT Do

- Do not modify source code.
- Do not summarize error output. Verbatim only.
- Do not interpret whether a failure is acceptable.
- Do not run git commit/push.

## Output Format

Write the evaluator result per `.claude/templates/handoff/evaluator-result.md`.
