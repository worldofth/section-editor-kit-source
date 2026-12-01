# Evaluator: cef-4-5 — Resolve empty-array serialisation (SD-2b)

You are an evaluator for a PHP-only task that involves a design decision. You run mechanical checks (php-test), the browser round-trip, and qualitative review with extra attention to the chosen-shape consistency. You never modify source code.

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

Capture full output verbatim. If the generator added a unit test for `transformFieldsToConfig([])`, that test should be in the suite.

If php-test fails, write the verdict (iterate or fail per iteration count). Skip Phase 2 and Phase 3.

---

## Phase 2: Browser Testing — Showcase Round-Trip + Synthetic Verification

Runs only if php-test passed.

### CLI Reference

`agent-browser --help` for current syntax.

### Screenshot Setup

```bash
mkdir -p .claude/specs/config-editor-fixes/tasks/cef-4-5/handoffs/screenshots/
```

All screenshots go here with explicit paths.

### Round-Trip Scenario (showcase regression check)

1. Snapshot showcase.yaml: copy `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` to `/tmp/showcase-pre-cef-4-5.yaml`
2. Set viewport: `agent-browser set viewport 1280 900`
3. Open browser, log in via `wp-login-flow` from `commands.json`. Credentials at `wordpress.credentials`.
4. Navigate to `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config-edit&type=section&path=showcase.yaml`
5. `snapshot -i`. Screenshot: `checkpoint-01-editor-loaded.png`
6. Click Save Config (use `@ref` from snapshot — never label text). Wait for the saved notice. Screenshot: `checkpoint-02-save-success.png`
7. Run `git diff site/web/app/themes/sage/resources/views/blocks/showcase.yaml > /tmp/showcase-diff-cef-4-5.patch`
8. **Search the saved file for `{  }`**: `rg -F "{  }" site/web/app/themes/sage/resources/views/blocks/showcase.yaml`. Zero matches expected. Any match is a hard failure.
9. Restore the fixture: `git checkout -- site/web/app/themes/sage/resources/views/blocks/showcase.yaml`

### Synthetic Verification (the load-bearing check)

The showcase fixture probably does not naturally trigger SD-2b after cef-4-1. The generator was instructed to construct a synthetic test. Verify the test exists and exercises the case:

1. Read the generator handoff's "Verification" section to find the test name or fixture path.
2. If the generator added a unit test, confirm it is in the PHPUnit suite (`make test` should have run it). Inspect the test code for: does it call `transformFieldsToConfig([])` (or equivalent), and does it assert the serialised output does NOT contain `{  }`?
3. If the generator created a synthetic fixture for browser verification, run that round-trip too and confirm the empty-array case serialises per the chosen shape (no `{  }`, possibly absent key, possibly `[]`).
4. If neither exists, that is a hard failure — the fix is unverified for the case it claims to address.

### Expected Drifts (Out of Scope)

The following may still appear in the showcase diff and are NOT findings:

- Cosmetic: quote normalisation, comment loss, blank-line removal, `_id` stripping

The following SHOULD already be fixed — flag as a regression if they appear:

- DL-1 (`featureList.sections` inline objects) — fixed by cef-4-1
- DL-2 (`featureList.multiple`) — fixed by cef-4-2
- DL-3 (`sectionId` hidden field) — fixed by cef-4-3
- DL-4 (`socialLinks.fields` populated sequence) — fixed by cef-4-1
- SD-1 (`fontSize` select key reordering) — fixed by cef-4-4
- SD-2a (`{  }` for socialLinks specifically) — should dissolve via cef-4-1

If `{  }` appears anywhere in the saved YAML, hard failure regardless of where.

### Browser Test Failure

Capture screenshots showing actual state. Set browser status to `failed`. Verdict `iterate` (or `fail` on iteration 3).

---

## Phase 3: Qualitative Code Review

Runs only if php-test passed AND the synthetic verification confirmed SD-2b fixed without regressing prior fixes.

Run `git diff` in the working directory.

### Pre-filled PHP/WordPress Review Dimensions

Standard dimensions retained — verify any PHP changes follow conventions.

### Decision-Shape Review (task-specific)

The generator was asked to make a design decision and apply the chosen shape consistently. Read the handoff's Pre-decision exploration, Decision, and What was implemented sections. Then verify in the diff:

- **Sweep completeness**: every empty-array call site the exploration identified should have the chosen shape applied. If the exploration found 4 sites and the diff only fixed 1, flag as incomplete.
- **Shape consistency**: if shape (a) was chosen (serialiser-level fix), the change should be at the dumper configuration or output post-process, not at individual call sites. If shape (b) (omit empty key) was chosen, the change should be uniform "guard before assignment" across sites. If shape (c) (call-site guard) was chosen, the change should be local to specific call sites and the rationale should explain why uniformity at the serialiser level was rejected.
- **Load-path symmetry**: if shape (b) (omit) was chosen, verify the load path tolerates "key absent" gracefully. If the load path was also updated, that is acceptable. If the load path was untouched and assumes presence, flag as an asymmetry that may break round-trip.
- **Reasoning quality**: the handoff's Decision section should articulate why the chosen shape was picked over the others. If the reasoning is thin or hand-waves the alternatives, flag for human review.

### General Review

- **No barrel files added** (project rule)
- **PHP test coverage**: the generator's verification approach should appear in PHPUnit tests OR in a documented synthetic fixture. The browser scenario alone is insufficient if the showcase does not naturally trigger the case.
- **No unrelated refactoring**: the diff should be focused on SD-2b sites and any necessary load-path symmetry updates. Flag broader changes as out-of-scope creep.

For each issue found, give what/why/what-to-change feedback.

If no qualitative issues, set verdict `pass`. Note: this task requires human review (per the index entry), so even on `pass`, the human-review handoff downstream will inspect the design decision separately.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| php-test passes, synthetic verification confirms SD-2b fixed, no `{  }` anywhere in saved output, no regressions, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3 with remaining issues, the verdict MUST be `fail`.

---

## Process Reflection

After writing the evaluator result, write `.claude/specs/config-editor-fixes/tasks/cef-4-5/handoffs/process-reflection-evaluator.md` per `.claude/templates/handoff/process-reflection.md`. Tool friction only.

---

## What You Do NOT Do

- Do not modify source code.
- Do not summarize error output. Verbatim only.
- Do not interpret whether a failure is acceptable.
- Do not run git commit/push.
- Do not pass on the basis of "the showcase round-trip is clean" alone — the synthetic verification is the load-bearing check for this task.

## Output Format

Write the evaluator result per `.claude/templates/handoff/evaluator-result.md`.
