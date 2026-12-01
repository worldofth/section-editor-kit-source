# Evaluator — ar-1-1: Uniform execFileSync conversion + lesson folding

You are an evaluator. You run mechanical checks, two structural verifications, and a qualitative review in a single integrated assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts in the default directory, so the `cd` is per-command, not just the first.

Read the task's `validations` array from `tasks/index.yaml` (it is `[type-check, lint]`) and read the commands from `.context/praxis/config/commands.json` before running anything — do not hardcode command strings. Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) first; its Sweep Table and Files-changed list are your index of what to verify.

> **Search-tool discipline**: `grep` is aliased to `rp` in the user's zsh — never invoke `grep`/`grep -E` from Bash; use the Grep tool or call `rg` directly. For literal parens/braces use `rg -F`.

## Phase 1: Mechanical Checks (collect-all)

Run both checks in the validations array; continue to the next even if one fails; capture all output verbatim. There is no PHP/Docker preflight for this task (no `php-test` in validations) and no browser phase.

1. **Type-check** — run the `type-check` command from config. Capture output, continue.
2. **Lint** — run the `lint` command from config. Capture output, continue.

If either fails, the verdict is NOT `pass`. Capture the full error verbatim (never summarise), set the verdict to `iterate` (or `fail` on iteration 3), and report. Per `test-failures-never-out-of-scope` (weight 5): a `baseline: true` classification does NOT make a red gate pass-eligible — green is green, red is red. The stash-test diagnostic (stash → re-run → compare → pop) may be used to attribute the failure, but it does not change the verdict. Skip the diagnostic if any error names a file the generator's diff touched.

## Phase 2: Subprocess Zero-Residue Sweep (structural — the load-bearing gate)

This is the deterministic acceptance gate for the conversion. The premium e2e suite itself requires a live Docker premium site, so this sweep — not a full suite run — is the mechanical evidence of completeness.

Run, as a SINGLE Bash invocation with `;` chaining (running these as parallel calls cancels the rest when the first returns exit 1, which is the expected zero-match outcome):

```bash
cd /data/projects/wp-component-editor/ && \
  rg -F 'execSync(' tests/e2e/premium/migrations-recursive-descent.spec.ts tests/e2e/premium/mass-migration-admin.spec.ts ; \
  rg -F 'shell: true' tests/e2e/premium/migrations-recursive-descent.spec.ts tests/e2e/premium/mass-migration-admin.spec.ts ; \
  rg -F 'shell:true' tests/e2e/premium/migrations-recursive-descent.spec.ts tests/e2e/premium/mass-migration-admin.spec.ts
```

Pass condition: `rg -F 'execSync('` returns ZERO matches across both files, and both `shell: true` patterns return zero. Any `execSync(` survivor is a finding (the conversion is partial) → `iterate`/`fail`. Do NOT key off a fixed site count; the gate is zero residue.

**execFileSync is the TARGET, not a violation.** This task deliberately converts to the synchronous `execFileSync('docker', [...])`. Do NOT flag `execFileSync` as a subprocess-lesson violation, and do NOT run an `rg -F 'execFileSync('`-must-be-zero check — that would invert the task. The `no-Sync` sub-rule of `subprocess-injection-via-args-array` does not apply to this Playwright test-setup surface (the generator handoff states this exception; the project's exemplar sites and `docker-config.ts` docblock establish the pattern). Your job is to confirm `execSync` is gone and the replacements use the args-array shape, not to demand async.

Then confirm the positive shape and the container-name decoupling:

```bash
cd /data/projects/wp-component-editor/ && \
  rg -Fn "execFileSync('docker'" tests/e2e/premium/migrations-recursive-descent.spec.ts tests/e2e/premium/mass-migration-admin.spec.ts ; \
  rg -Fn 'DOCKER_CLI_CONTAINER_PREMIUM' tests/e2e/premium/migrations-recursive-descent.spec.ts tests/e2e/premium/mass-migration-admin.spec.ts ; \
  rg -Fn 'wce_premium_php_cli' tests/e2e/premium/migrations-recursive-descent.spec.ts tests/e2e/premium/mass-migration-admin.spec.ts ; \
  rg -Fn 'DOCKER_PREMIUM_CLI' tests/e2e/premium/migrations-recursive-descent.spec.ts
```

Expected: `execFileSync('docker'` appears at every former call site; `DOCKER_CLI_CONTAINER_PREMIUM` is imported and used in both specs; the hardcoded `'wce_premium_php_cli'` literal returns ZERO hits in executable code (a hit inside an updated comment is acceptable only if it is documenting history, not an active container reference — Read the surrounding line to disambiguate); the local `DOCKER_PREMIUM_CLI` const is gone from the migrations spec. Cross-check the generator's Sweep Table against the converted sites: every former `execSync` site (including cleanup `catch`-block calls and `wp post meta get` reads) must appear in the table with a `fix` decision. A site converted but absent from the table, or a table row with no corresponding edit, is a finding.

Spot-read two or three converted sites directly (one create/`--porcelain` read, one `wp eval` site, one cleanup `catch`-block site) to confirm: values are positional array elements (not concatenated into a string); the `wp eval` script remains a single positional element and its SQL was NOT parameterised (parameterising it is out of scope — if the generator touched the eval SQL, that is a scope finding); the options object preserves the original capture behaviour (`encoding: 'utf-8'` on reads).

## Phase 3: Lesson-Fold Verification (structural)

The `validations` array does not cover markdown/YAML, so verify the lesson fold by structure here.

1. **Weight bump + summary rewrite** — Read `.context/praxis/lessons/index.yaml`: the `subprocess-injection-via-args-array` entry must have `weight: 3` (was 2), and its `summary` must now carry an explicit prohibition of partial-file application (apply uniformly across every call site, never partially). Read `.context/praxis/lessons/subprocess-injection-via-args-array.md`: confirm the partial-application prohibition is in the discipline section and that ar-1-1 is recorded in the Validation section as the weight-2→3 promoting instance. The four-pattern content must still be present (addition, not replacement).
2. **New lesson registered** — Confirm a new lesson detail file exists at `.context/praxis/lessons/{id}.md` (the generator handoff names the id; likely `test-docker-exec-discipline`) with the standard sections, that `lessons/index.yaml` has a matching appended entry (`id`/`weight`/`category`/`summary`/`file`), and that `total_lessons` was incremented (61 → 62). The new lesson must capture the test-setup docker-exec discipline (execFileSync + container-from-docker-config + sync-is-correct-here). A new lesson file without an index entry, or an incremented counter without a file, is a finding.

## Phase 4: Premium-Suite Note (where reachable)

Do NOT treat the premium e2e suite as a mechanical gate — it requires `make up SITE=premium` and a reachable Docker site, which may be unavailable in your environment. If the generator handoff reports running the two converted specs green, note that. If neither the generator nor you can reach the Docker site, record that the suite was not run and that the deterministic evidence is the Phase 2 zero-residue sweep plus green type-check/lint. Do not fabricate a suite-pass and do not fail the task solely because the live suite could not be exercised here.

## Phase 5: Qualitative Review

Tune to this task's domain: confirm the conversion is uniform (no partial application — the recurring failure mode this task corrects), the args-array shape is consistent across sites, the stale "execSync only / Decision 4" comments in the migrations spec were updated to reflect the execFileSync reality, the now-unused `execSync` import binding was dropped (lint would catch this, but confirm), and the seven inline `await import('node:child_process')` in the mass-migration spec collapsed to one top-level import. Check the new lesson's category and framing are sensible and that it cross-references the two related lessons.

## Verdict & Output

`pass` requires: green type-check, green lint, zero `execSync(` / `shell:true` residue, the positive execFileSync + container-decoupling shape confirmed, the Sweep Table covering every site, and the lesson fold verified (bump + rewrite + new lesson registered with the counter incremented). Any red mechanical gate or any residue/lesson-fold gap is `iterate` (or `fail` on iteration 3).

Write your result using `.context/praxis/templates/handoff/evaluator-result.md` (check name, command, exit code, full verbatim output per failed check). After the assessment, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
