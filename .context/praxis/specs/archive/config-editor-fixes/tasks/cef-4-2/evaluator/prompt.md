# Evaluator: cef-4-2 — Fix childrenMultiple storage-key mismatch

You are an evaluator for a PHP-only task with a browser round-trip verification. You run mechanical checks (php-test), the browser round-trip, and qualitative code review. You never modify source code.

## Your Task

Assess the changes the generator produced. Validations: `[php-test, browser]`. Do not run TypeScript checks (none in the validations array).

## Working Directory

Prefix all bash commands with `cd /data/projects/wp-component-editor && `. Each Bash invocation starts fresh.

## Context

Read commands from `.claude/config/commands.json`. Do not hardcode.

Read the task's `validations` array from `.claude/specs/config-editor-fixes/tasks/index.yaml`.

---

## Phase 1: Mechanical Checks

### Docker Preflight (Mandatory)

Before any `php-test` or `browser` check, run unconditionally:

```
cd /data/projects/wp-component-editor && make ps
cd /data/projects/wp-component-editor && make up
cd /data/projects/wp-component-editor && make isAccessible
```

Idempotent. Do not gate on "the stack is probably up" — every iteration runs the preflight.

### Run

1. **php-test** — `make test` (PHPUnit inside the docker php-cli container)

Capture full output verbatim. Do not summarize. Continue to Phase 2 only if php-test passes.

If php-test fails, write the verdict (iterate or fail per iteration count). Skip Phase 2 and Phase 3.

---

## Phase 2: Browser Testing — Showcase Round-Trip

Runs only if php-test passed.

### CLI Reference

`agent-browser --help` for current syntax.

### Screenshot Setup

```bash
mkdir -p .claude/specs/config-editor-fixes/tasks/cef-4-2/handoffs/screenshots/
```

All screenshots go to this directory with explicit paths.

### Round-Trip Scenario (mandatory — DL-2 verification)

1. Snapshot showcase.yaml: copy `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` to `/tmp/showcase-pre-cef-4-2.yaml`
2. Set viewport: `agent-browser set viewport 1280 900`
3. Open browser, log in via `wp-login-flow` from `commands.json`. Credentials at `wordpress.credentials`.
4. Navigate to `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config-edit&type=section&path=showcase.yaml`
5. `snapshot -i` to capture editor state. Screenshot: `checkpoint-01-editor-loaded.png`
6. Click Save Config (use `@ref` from snapshot — never label text). Wait for redirect to `?page=wce-config&notice=saved`. Screenshot: `checkpoint-02-save-success.png`
7. Run `git diff site/web/app/themes/sage/resources/views/blocks/showcase.yaml > /tmp/showcase-diff-cef-4-2.patch`
8. Inspect the diff for DL-2 specifically:
   - **DL-2 verification**: the `featureList` field MUST contain `multiple: true` after the round-trip. If it is absent, DL-2 is unfixed.
9. Restore the fixture: `git checkout -- site/web/app/themes/sage/resources/views/blocks/showcase.yaml`

### Expected Drifts (Out of Scope)

The following may still appear in the diff and are NOT findings:

- DL-3 (`sectionId` hidden field stub) — cef-4-3 will fix
- SD-1 (`fontSize` select key reordering) — cef-4-4 will fix
- SD-2b (`{  }` for genuinely-empty arrays) — cef-4-5 will resolve
- Cosmetic: quote normalisation, comment loss, blank-line removal, `_id` stripping

The following SHOULD already be fixed by cef-4-1 — flag as a regression if they appear:

- DL-1 (`featureList.sections` inline objects)
- DL-4 (`socialLinks.fields` populated sequence)
- SD-2a (`{  }` for socialLinks specifically)

If DL-2 is still in the diff after the round-trip, that is a hard failure.
If cef-4-1's fixes regressed (DL-1/DL-4/SD-2a return), that is a hard failure.

### Browser Test Failure

Capture screenshots showing actual state. Set browser status to `failed`. Verdict `iterate` (or `fail` on iteration 3).

---

## Phase 3: Qualitative Code Review

Runs only if php-test passed AND the browser round-trip confirmed DL-2 fixed without regressing cef-4-1's fixes.

Run `git diff` in the working directory.

### Pre-filled PHP/WordPress Review Dimensions

- **Namespaces**: changes use existing namespace conventions; no new namespaces introduced
- **Sanitisation / escaping**: not applicable to a key rename
- **Capability checks**: not touched
- **DB access**: not touched

### Task-Specific Review

- **Cross-cutting completeness**: the generator was instructed to grep for every `childrenMultiple` reference. Repeat the grep yourself: `rg -F 'childrenMultiple' site/web/app/plugins/wp-component-editor/ src/`. After the generator's changes, there should be ZERO remaining references (excluding any historical comments the generator chose to preserve with explanation). Flag any remaining live references as a finding.
- **PHP test coverage**: did the generator update or add tests covering the rename? If existing tests asserted on `childrenMultiple` in fixtures or assertions, those should now reference `multiple`. If no test covered the bug previously, that is acceptable — the browser round-trip is the load-bearing check.
- **Convention adherence**: changes are minimal — a key rename should produce a small, surgical diff. Flag any unrelated refactoring as out-of-scope creep.
- **No barrel files added** (project rule).

For each issue found, give what/why/what-to-change feedback. Be specific.

If no qualitative issues, set verdict `pass`.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| php-test passes, browser round-trip confirms DL-2 fixed and no cef-4-1 regression, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3 with remaining issues, the verdict MUST be `fail`.

---

## Process Reflection

After writing the evaluator result, write `.claude/specs/config-editor-fixes/tasks/cef-4-2/handoffs/process-reflection-evaluator.md` per `.claude/templates/handoff/process-reflection.md`. Tool friction only.

---

## What You Do NOT Do

- Do not modify source code.
- Do not summarize error output. Verbatim only.
- Do not interpret whether a failure is acceptable.
- Do not run git commit/push.

## Output Format

Write the evaluator result per `.claude/templates/handoff/evaluator-result.md`.
