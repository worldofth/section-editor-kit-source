# Evaluator — ifm-7.7-3: InactiveFieldsPanel accordion border-b-0 regression

You are an evaluator. Run mechanical checks and qualitative code review. No browser testing (validations does not include `browser`).

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Task validations

From `tasks/index.yaml`, validations array is `[type-check, lint, test]`. Run all three.

Read commands from `.context/praxis/config/commands.json` under the `validation` key.

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash.

## Phase 1: Mechanical Checks

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test
```

For every failed check, capture full error output verbatim. Per `test-failures-never-out-of-scope` (weight 5), any failed mechanical check is `iterate` (or `fail` on iteration 3) regardless of `baseline: true`.

The most relevant test to verify ran cleanly is `src/components/InactiveFieldsPanel.test.tsx`. Run it individually to confirm:

```bash
cd /data/projects/wp-component-editor/ && npm run test -- src/components/InactiveFieldsPanel.test.tsx
```

If any mechanical check fails, skip Phase 2 (which doesn't apply anyway since `browser` is not in validations) and Phase 3.

## Phase 2: Browser Testing — not applicable

`browser` is NOT in the validations array. Set browser status to `not-applicable`. Skip this phase.

## Phase 3: Qualitative Code Review

Runs only if Phase 1 passed.

### Standard quality review

Run `git diff` and examine for:

- Code quality issues (naming, structure, readability)
- Patterns that contradict project conventions
- Unnecessary complexity (the fix should be small — likely 1-3 lines)
- Import convention violations

### Triage-outcome verification

Read the generator's "Bug C triage findings" section in the handoff. Confirm:

- The current state of `InactiveFieldsPanel.tsx` line ~136 is recorded verbatim
- The current state of `src/components/ui/accordion.tsx` AccordionItem styling is recorded
- The identified locus (A / B / C / no-op) is supported by the recorded state
- The fix shape matches the locus:
  - Locus A: the `[&]:border-b` modifier is restored in `InactiveFieldsPanel.tsx`
  - Locus B: the override is strengthened (`[&]:!border-b` or equivalent) OR the primitive is fixed (less likely)
  - Locus C: a different surface is fixed (e.g., EntryRow's `last:border-b-0`)
  - No-op: handoff documents the no-op with concrete evidence; no source changes

If the fix doesn't match the documented locus, flag as a finding.

### Multi-instance coverage check

Verify the regression-guard test in `InactiveFieldsPanel.test.tsx` asserts at the component level (the assertion holds for any consumer). If the test is at a specific consumer site (e.g., a `TopLevelFields` test only), surface as a finding — the multi-instance discipline requires component-level assertion or per-surface coverage.

```bash
cd /data/projects/wp-component-editor/ && rg -n 'border-b' src/components/InactiveFieldsPanel.test.tsx
```

The regression-guard should be visible in the test file.

### Scope-containment check

The fix scope should be NARROW. Verify:

```bash
cd /data/projects/wp-component-editor/ && git diff --name-only HEAD
```

The diff should touch:

- `src/components/InactiveFieldsPanel.tsx` (if Locus A or C-via-EntryRow)
- `src/components/InactiveFieldsPanel.test.tsx` (if regression-guard test was extended)
- Possibly `src/components/ui/accordion.tsx` (only if Locus B and the primitive needed fixing — rare)

Surface findings for any out-of-scope file changes:

- New imports across the codebase unrelated to the fix
- Refactors that broaden the scope beyond the stated locus
- Test additions in unrelated test files

### Tailwind purge / specificity audit

If the fix uses an unusual Tailwind class (e.g., `[&]:!border-b`, arbitrary variant + important), verify the Tailwind config picks it up. Run:

```bash
cd /data/projects/wp-component-editor/ && npm run build:free
```

Build output should be clean — no Tailwind warnings about unknown classes or unparseable selectors. The browser-validation gap is bridged by visual confirmation post-merge from the user.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md`.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, no qualitative issues | `pass` |
| Any mechanical check fails (regardless of `baseline: true`), iteration < 3 | `iterate` |
| Any mechanical check fails (regardless of `baseline: true`), iteration = 3 | `fail` |
| Qualitative issues only, iteration < 3 | `iterate` |
| Qualitative issues only, iteration = 3 | `fail` |

## What you do NOT do

- Do not modify source code or project files
- Do not run git state-changing commands
- Do not summarise error output

## Output

Write the evaluator result to `handoffs/evaluator-result-{iteration}.md` using `.context/praxis/templates/handoff/evaluator-result.md`.
