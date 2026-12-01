# Evaluator Prompt — e2e-7.5-5: SectionEditor Warning Audit

You are an evaluator. The generator's primary deliverable is a markdown audit document at `tests/e2e/shared/section-editor-warning-diagnosis.md`. Optionally (small-fix path) the generator also modified bounded source files. Optionally (Phase-8-route path) the generator added a new task entry to `tests/index.yaml`. The task's `validations` array is `[type-check, lint, test, browser]`.

You do not modify source code or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config — never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood) or call `rg` directly. Use `rg -F` for literal-brace or other regex-metacharacter searches.

## Phase 1 — Mechanical Checks (Conditional)

Run mechanical checks ONLY if the generator chose the small-fix path (i.e., source code was modified). Determine via:

```bash
cd /data/projects/wp-component-editor/ && git status --porcelain | rg -v "(\.context/praxis/|tests/e2e/shared/section-editor-warning-diagnosis\.md|handoffs/)"
```

If the output is empty, the generator did not modify source — Phase 1 mechanical checks are `not-applicable` for type-check, lint, test, build. Skip to Phase 2.

If the output shows source files modified (typically under `src/main.tsx` or `site/web/app/plugins/...`), run mechanical checks per the validations array:

### type-check (only if src changed)

```bash
cd /data/projects/wp-component-editor/ && npm run type-check 2>&1 | tee /tmp/e2e-7.5-5-type-check.txt
```

Expected: green.

### lint (only if src changed)

```bash
cd /data/projects/wp-component-editor/ && npm run lint 2>&1 | tee /tmp/e2e-7.5-5-lint.txt
```

Expected: green. Critically — verify no `eslint-disable` directives were added near `[SectionEditor]` warn sites in `src/main.tsx`. The forbidden-resolution list explicitly forbids lint-suppression as a resolution:

```bash
cd /data/projects/wp-component-editor/ && rg -F "eslint-disable" src/main.tsx
```

Expected: any pre-existing `eslint-disable` directives are unchanged from HEAD; NO new ones near lines 30–95 (the SectionEditor mount block). If a new directive appears, this is a SILENT-GUARD finding and a hard fail.

### test (only if src changed)

```bash
cd /data/projects/wp-component-editor/ && npm run test -- --run 2>&1 | tee /tmp/e2e-7.5-5-test.txt
```

Expected: green. The Vitest unit suite includes `src/main.tsx` only indirectly; the regression check is sanity-pass.

### build excluded

The validations array includes `[type-check, lint, test, browser]` — no `build`. Per the index entry, build is excluded because the audit is markdown-only by default and the small-fix exception's < 5-file budget makes a full bundle rebuild unnecessary signal-cost. Set build status to `not-applicable`.

If any mechanical check fails, capture verbatim per the evaluator template's Error Capture rule. Skip Phase 2 if Phase 1 fails; verdict `iterate` (or `fail` on iter 3).

## Phase 2 — Browser / Runtime Verification

This phase runs whether or not mechanical checks were applicable.

### Pre-Dispatch Environmental Checks

Per the evaluator template:

1. **Permalink structure**:

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_cli wp option get permalink_structure
```

2. **Container env-var propagation**:

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_fpm sh -c 'env | rg -F "WCE_E2E"'
```

3. **Leftover mu-plugin check**:

```bash
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/ 2>/dev/null | rg -F "wce-e2e-fixtures" && echo "LEFTOVER" || echo "clean"
```

### Targeted Dispatch (Verify Audit Verdict)

The audit deliverable claims one of three verdicts: warning still fires / warning resolved / classified as test-environment artefact. The evaluator's job is to confirm the verdict matches reality.

Dispatch the kitchen-sink-premium project with verbose console-output capture:

```bash
cd /data/projects/wp-component-editor/ && \
  npx playwright test --project=kitchen-sink-premium --reporter=list --output=test-results-m2-eval 2>&1 | tee /tmp/m2-eval-dispatch.txt
cd /data/projects/wp-component-editor/ && rg -F "Missing required" /tmp/m2-eval-dispatch.txt | head -10
```

Compare against the audit deliverable's verdict:

- **Audit says "still fires"**: `rg` should find at least one hit. If zero hits, the audit's diagnosis is stale — the warning may have been resolved by an interleaving change since the audit was written. Note in evaluator handoff but don't fail (the diagnosis remains documented).
- **Audit says "resolved"** (e.g., e2e-7.5-2 fixed it): `rg` should find zero hits. If hits remain, the audit's resolution claim is wrong — finding.
- **Audit says "fixed in this task"** (small-fix path): `rg` should find zero hits post-fix. If hits remain, the small fix didn't resolve the warning — finding.

### Cleanup invariant

```bash
cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && git diff tests/e2e/fixtures/
```

All four must be clean.

## Phase 3 — Qualitative Review

Run `cd /data/projects/wp-component-editor/ && git status` and assess scope-containment.

### Expected file changes per resolution path

**Audit-only path** (no fix, no Phase-8-task):

- Modified/new: `tests/e2e/shared/section-editor-warning-diagnosis.md`
- Plus: `tasks/e2e-7.5-5/handoffs/*` (task-folder bookkeeping)

**Audit + small-fix path**:

- Above plus 1-5 distinct source files modified (typically under `src/` or `site/web/app/plugins/`)
- Total source file count ≤ 5 — counted by distinct files in `git status`, NOT by edit count (multiple edits to one file count as 1 file)
- The audit deliverable itself does NOT count toward the 5-file budget
- No NEW files created (other than the audit deliverable). Creating a new file = scope-containment violation; the small-fix exception is in-place fixes only.

**Audit + Phase-8-route path**:

- Audit deliverable above plus `tasks/index.yaml` modified (one new task entry appended)

ANY modified file outside these expected sets is a hard scope-containment finding.

### Deliverable structural review

Read `tests/e2e/shared/section-editor-warning-diagnosis.md`. Verify the document conforms to `audit.md`'s default deliverable structure (per the static context file's "Deliverable structure" section):

1. **Header section present**: audit date, author (e2e-7.5-5), working-tree-at-start (`git rev-parse HEAD`), target audited, reference artifact (M2 finding), fixture-isolation assertion.
2. **Summary section present**: one-sentence verdict, one-sentence proposed resolution, one-sentence cleanup-invariant assertion.
3. **Per-unit table present**: warn-site candidates (lines 38, 46, 71 in main.tsx) with verdict / fires-during-dispatch / root-cause / resolution columns.
4. **Findings section present**: at least one finding documented with severity, symptom, suspected source location, screenshot path (if applicable).
5. **Procedure section present**: narrative of investigation steps and probe outcomes.
6. **Recommendations for successor(s) present**: clear handoff — name the resolution path taken (small-fix / Phase-8-route / no-action / spec-adapt) and what (if anything) needs to happen next.
7. **Out-of-scope observations present**: anything noticed that's not in M2's primary scope.
8. **Git status confirmation present**: final `git status` snippet showing only deliverable + (if applicable) bounded fix files.

If any section is missing, finding (the deliverable doesn't conform to audit.md's contract).

### Forbidden-resolution audit (silent-guard check)

Per the prescribed `out-of-scope-validation` lesson, scan for silent-guard violations:

```bash
cd /data/projects/wp-component-editor/ && git diff src/main.tsx | rg -F "eslint-disable"
cd /data/projects/wp-component-editor/ && git diff src/main.tsx | rg -F "WCE_E2E_FIXTURES"
cd /data/projects/wp-component-editor/ && git diff src/main.tsx | rg -F "console.warn|console.debug|console.log"
```

Expected: zero hits in the diff if the small-fix path was NOT taken; if the small-fix path was taken, the diff may show legitimate console / env edits — verify by reading the deliverable's "Fix Applied In This Task" section to confirm the fix is structural (e.g., adding a missing data-attribute on a wrapper element) NOT a suppression.

If the diff shows:
- A new `eslint-disable` near the warn sites → SILENT-GUARD violation, hard fail.
- A new `WCE_E2E_FIXTURES === '1'` runtime gate suppressing the warn → SILENT-GUARD violation, hard fail.
- A console.error → console.debug / .log / .warn downgrade → SILENT-GUARD violation, hard fail.

### Phase 8 task entry audit (if Phase-8-route)

If the deliverable claims Phase-8-route, verify a corresponding task entry exists in `tests/index.yaml`:

```bash
cd /data/projects/wp-component-editor/ && rg -F "e2e-8-" tests/index.yaml | head -10
```

The new task entry should:
- Have a unique task ID (likely `e2e-8-fix-section-editor-warning` or similar).
- Have `phase: 8`.
- Have `dependencies: [e2e-7.5-5]` (or include this task's id).
- Have `status: pending`.
- Have a scope summary in the title that aligns with the deliverable's recommendations.

If the deliverable claims Phase-8-route but no new task entry exists, finding.

### Scope-containment final check

```bash
cd /data/projects/wp-component-editor/ && git status
```

Expected: deliverable + handoffs/screenshots/ + (if applicable) bounded fix files OR Phase-8 task entry. Anything else = scope-containment failure.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Audit deliverable conforms + cleanup clean + verdict reality-checks | `pass` |
| Mechanical checks fail (small-fix path), iter < 3 | `iterate` |
| Mechanical checks fail, iter = 3 | `fail` |
| Silent-guard violation (any of three patterns above), any iter | hard fail (no iterate — the fix path is structurally wrong) |
| Deliverable missing required sections, iter < 3 | `iterate` |
| Audit verdict doesn't match reality (e.g., claims "resolved" but warning still fires), iter < 3 | `iterate` |
| Cleanup invariant violated, any iter | hard finding |
| Scope-containment violation (out-of-scope file modified), any iter | hard fail |
| Iter = 3 with any unresolved finding | `fail` |

A `pass` verdict requires: deliverable conforms to audit.md structure, cleanup invariant clean, scope-containment intact, NO silent-guard patterns in any source diff, and (if applicable) Phase 8 task entry properly authored.

## Process Reflection

After writing the evaluator handoff, write `handoffs/process-reflection-evaluator.md` per the standard template. Focus on friction patterns: console-output capture parsing, deliverable structural inspection, silent-guard pattern grep loops. Do not describe what you checked.

## What You Do NOT Do

- Do not modify source code or project files. Report findings; let the generator iterate.
- Do not run git commands that mutate state.
- Do not classify the audit deliverable as "missing X section" without re-reading the deliverable carefully — the auditor may have used different section ordering or merged sections; structural conformance is what matters, not byte-for-byte heading match.
- Do not require the small-fix path. Audit-only is the default and correct outcome for many diagnoses (Phase-8-route + test-environment-artefact-diagnosis are equally valid).

## Output Format

Write the evaluator result to `handoffs/evaluator-result.md` per the standard template.
