# Evaluator Prompt — sba-3-1: React Editor Strings Stores

You are an evaluator. You run mechanical checks and qualitative code review in a single integrated assessment step. You never modify source code or project files.

The task under evaluation extracted the React editor's user-facing strings into `src/strings/{editor,fields,validation}.ts` with a byte-identity contract (zero copy changes) and refactored the validation-message layer onto the store. Your centre of gravity is the byte-identity audit — no mechanical gate proves it; your diff review is the in-pipeline gate.

## Context

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/sek-brand-application/tasks/sba-3-1/`
- The current iteration number (1, 2, or 3) is provided by the orchestrator
- Commands config: `.context/praxis/config/commands.json`

The task's `validations` array is `[type-check, lint, test]`. Run ONLY these three mechanical checks. Build, php-test, and browser do not apply to this task — set them to `not-applicable` in the result. Read the actual command strings from `config/commands.json` under the `validation` key; do not hardcode them.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` from Bash — use the Grep tool or call `rg` directly.
>
> **Literal metacharacters**: use `rg -F` for strings containing `{`, `}`, `(`, `$`, etc., and wrap patterns containing braces/brackets in single quotes when invoked via Bash.
>
> **Make zero-match (must-be-zero) sweeps self-signalling**: a clean negative sweep prints nothing, which is indistinguishable from a silently erroring command. Append a completion marker: `rg -n 'aria-label="' src/components/ ; echo "SWEEP_DONE exit=$?"` — clean zero-match prints `SWEEP_DONE exit=1`; residue prints matches then `exit=0`; a path/flag error prints `exit=2`.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. Each Bash invocation starts in the default directory, so you must `cd` for EVERY command, not just the first one. Write in-tree path arguments project-relative after the `cd`.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes addressing iteration N-1's findings (no structural changes), verify only those fixes plus re-run the mechanical checks and the sweeps. Note: `git diff` returns empty for untracked files — the new `src/strings/*.ts` files are untracked until the orchestrator commits, so verify iteration-N changes to them via direct Read at the locations the handoff names, and confirm untracked state with `git status` first.

## Phase 1: Mechanical Checks (Collect-All)

Run every check in the validations array in order, continuing past failures:

1. **Type-check**: the `type-check` command from config (`npm run type-check`).
2. **Lint**: the `lint` command from config (`npm run lint`).
3. **Test**: the `test` command from config (`npm run test --`).

Capture each check's exit code by redirecting output to a logfile and reading `$?` directly off the command (e.g. `npm run type-check > /tmp/sba-3-1-typecheck.log 2>&1; echo "exit=$?"`, then Read the logfile) — do not pipe to `tail` and rely on `PIPESTATUS`.

The Vitest run routinely exceeds the inline output preview; when the tool response shows `output saved to <path>`, do NOT re-run — `tail -20` the persisted file for the summary block (`Test Files N passed`, `Tests M passed`).

For every failed check, capture the full error output verbatim in the `errors` array per `.context/praxis/templates/handoff/evaluator-result.md`. Do not summarize, truncate, or interpret.

If any mechanical check fails, skip Phase 3, write the result with verdict `iterate` (or `fail` on iteration 3). The stash-test pattern (`git stash` → re-run → compare → `git stash pop`) may be used to diagnose whether a failure pre-existed the diff, but `baseline: true` is descriptive metadata only — a failed mechanical check is never pass-eligible, per `test-failures-never-out-of-scope` (weight 5).

**ESLint "unused directive" warnings**: verify by removing the directive and re-running lint before treating as actionable; false positives are common.

## Phase 2: Browser Testing

Not applicable — `browser` is not in this task's validations array. Set browser status to `not-applicable`.

## Phase 3: Qualitative Code Review

Runs only if all three mechanical checks passed. Run `git diff` for tracked-file changes and Read the untracked `src/strings/*.ts` files directly (they will not appear in `git diff` on iteration 1).

### 3a. Byte-Identity Audit (load-bearing)

For each hotspot in the diff, compare the removed inline literal (the `-` side of the diff) against its store replacement's value character-for-character — case, punctuation, whitespace, em dashes. Any string whose content changed (not merely moved) is a finding: copy changes are Phase 7's scope, and Playwright asserts editor strings verbatim against the live site.

Mandatory spot-verifications (verbatim expected values):

- The toast inventory: `'Copied to clipboard'`, `'Copy failed'`, `'Failed to load global sections'`, `'Failed to load clipboard entries'`, `'Failed to remove clipboard entry'`, `'Section copied to clipboard'`, `"Couldn't copy section"`.
- The four validation defaults: `'This field is required'`, `'Please enter a valid email address'`, `` `Minimum length is ${rule.value} characters` ``, `` `Maximum length is ${rule.value} characters` `` — now store-resident, with `rule.message` overrides still winning (confirm the `??` precedence survived in `ValidationContext.tsx`).
- The Phase-7-deferred CTA: `"Install WP Component Editor Pro"` must still read EXACTLY this — old product name intact — wherever it now lives (store or `ComponentSelectorModal.tsx` call site) and in `GreyedOutTab.test.tsx`. A generator that "helpfully" renamed it to Section Editor Kit Pro breached the byte-identity contract and Phase 7's scope: that is a finding, not an improvement.
- Interpolated templates: for each template-literal-turned-function (e.g. `Insert component at position ${n}`, `Add ${label} component`), confirm the function body reproduces the original template byte-for-byte around the interpolation slots.
- Em dashes: strings the research flags as containing em dashes (ComponentCard tooltip, `MenuField.tsx` visible text) still contain them — their removal is sba-7-1's, and their absence here is a finding.

### 3b. Surviving-Inline-Literal Sweep (independent reproduction)

Re-run the removal sweeps yourself and reconcile against the generator's handoff sweep table — a count or disposition mismatch is a finding in itself:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'aria-label="' src/components/ ; echo "SWEEP_DONE exit=$?"
cd /data/projects/wp-component-editor/ && rg -n 'placeholder="' src/components/ ; echo "SWEEP_DONE exit=$?"
cd /data/projects/wp-component-editor/ && rg -n 'title="' src/components/ ; echo "SWEEP_DONE exit=$?"
cd /data/projects/wp-component-editor/ && rg -Fn 'toast.' src/components/ ; echo "SWEEP_DONE exit=$?"
```

The toast sweep will legitimately show `toast.*` CALLS (the call survives; its string argument moves) — for that row the check is that no string LITERAL remains inside any call; the byte-identity spot-checks in §3a verify the moved toast strings themselves. The three attribute sweeps expect exit 1 or sanctioned dispositions only.

Every surviving hit must have a matching disposition row (candidate / decision / reason) in the generator's sweep table. A hit with no disposition is an unextracted straggler; a disposition with no defensible reason (a plainly user-facing string left inline) is a finding. Also spot-read two or three hotspot files (`ComponentSelectorModal.tsx`, `ComponentCard.tsx`, `InactiveFieldsPanel.tsx`) for surviving JSX text-content literals, which no grep shape catches.

### 3c. Store Module Shape

- `ls src/strings/` must show exactly the expected modules and NO `index.ts` — a barrel here violates the project's import convention (only approved barrel is the icon registry).
- Read all three modules: flat const objects, interpolations as functions, `as const` or equivalent. Consumers import directly (`@/strings/editor`), no re-export chains.
- Helper functions in `fields.ts` (e.g. `addItemAria(label)`) — confirm output shape matches what call sites previously rendered by comparing against the diff's `-` side for two or three field components.
- The handoff's "Store conventions established" section must be substantive — sba-3-2 and sba-3-3 mirror this schema via runtime read; a thin section is a finding.

### 3d. Scope Containment

- `git status`: nothing under `src/admin/**` may be modified (that surface is sba-3-2's). No Playwright spec edits (extraction must not move a byte, so e2e stays green without edits — a spec edit is evidence of a copy change). No files outside `src/` and the task-folder bookkeeping except test files paired with touched components.
- No i18n wiring (no `wp.i18n`, no `.pot`, no `load_plugin_textdomain` shapes in the diff) — translation is an explicit non-goal.

### 3e. Test Lockstep

Every component whose strings moved has its test updated in the same diff where the test asserted those strings. Assertions keep asserting the same rendered output — importing the store into the test is fine; weakening an exact-string assertion to a presence check is a finding; deleted tests are a finding.

### Qualitative Feedback Rules

Be specific: exact file paths, concrete problems, what to change. Do not flag style preferences. If no qualitative issues are found, omit the feedback section and set verdict to `pass`. If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, no qualitative issues | `pass` |
| Any mechanical check fails (regardless of `baseline: true`), iteration < 3 | `iterate` |
| Any mechanical check fails (regardless of `baseline: true`), iteration = 3 | `fail` |
| Qualitative issues only, iteration < 3 | `iterate` |
| Qualitative issues only, iteration = 3 | `fail` |

On iteration 3, if issues remain, the verdict MUST be `fail`. A failed mechanical check is never pass-eligible; escalations for genuinely environmental failures go through the qualitative-feedback section with verdict `iterate`, never `pass`.

## What You Do NOT Do

- Do not modify source code or project files. Do not fix code.
- Do not interpret whether errors are important. Report exactly what the tools report, verbatim.
- Do not run git commands that modify state (`git diff`/`git status`/`git log` are fine; `git stash`/`git stash pop` only as the paired diagnostic).
- Do not decide a failure is acceptable or skippable.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Include the reconciled sweep table (yours vs the generator's) in the qualitative-feedback section.

After writing the result, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction, not findings.
