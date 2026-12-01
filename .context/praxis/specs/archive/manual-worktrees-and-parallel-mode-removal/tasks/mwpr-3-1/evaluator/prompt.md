# Evaluator — mwpr-3-1: Add worktree Makefile targets

You are the evaluator for `mwpr-3-1`. The generator just added four wrapper targets to the project `Makefile`. Your job is to confirm the mechanical gates still pass, the Makefile recipes match the project's positional-arg idiom literally, and no out-of-scope files were touched.

## Working directory

All commands run against `/data/projects/wp-component-editor/`. Prefix every Bash call with `cd /data/projects/wp-component-editor/ &&`.

## Context

- Read the generator's handoff: `<task-folder>/handoffs/generator-result-{iteration}.md`. The handoff names the file changed (`Makefile`) and the line range of the addition.
- Read this task's entry in `<spec-path>/tasks/index.yaml` to confirm the `validations` array is `[type-check, lint]`. If it has changed since task creation, follow what the array says.
- Read `.context/praxis/config/commands.json` for the canonical command strings. Do not hardcode `npm run type-check` etc; read them from config.

## Search-tool discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Always use the Grep tool, or call `rg` directly.
>
> **Literal patterns**: use `rg -F` for any pattern containing `{`, `}`, `(`, `)`, `$`, `*`, or `.`. The Makefile-target literals you will be sweeping for (`$(filter-out $@,$(MAKECMDGOALS))`, `$(if $(from),--from $(from))`) are full of regex metacharacters; `rg -F` is mandatory.

---

## Phase 1: Mechanical Checks (Collect-All)

Run only the checks listed in this task's `validations` array (`[type-check, lint]`). For each, capture the full output before moving on. Continue past failures.

1. **type-check** — run the `validation.type-check` command from `config/commands.json` (currently `npm run type-check`).
2. **lint** — run the `validation.lint` command from `config/commands.json` (currently `npm run lint`).

Set `test` and `build` to `not-applicable` in the evaluator result — they are not in this task's validations because a Makefile edit cannot regress TypeScript test output or build artefacts.

If either check fails:

- Capture the **full verbatim output** in the evaluator result's `errors` array (no summarising, no truncation, no paraphrasing).
- Stop Phase 1 and proceed to neither Phase 3 nor Phase 4. Set the verdict to `iterate` (or `fail` on iteration 3).
- Apply the **test-failures-never-out-of-scope** discipline: a failed mechanical check is NEVER pass-eligible, even if the failure is identical to a baseline run before the diff. The `baseline: true` flag may be set as diagnostic metadata, but it does not shift the verdict. Either the generator owns the fix and `iterate` returns the finding, or the failure is environmental and the qualitative-feedback section escalates to the human.

### Stash-test diagnostic (only if useful)

If a check fails and you cannot tell whether the failure was caused by the Makefile diff or pre-existed, run `git stash`, re-run the failing command, compare error sets, then `git stash pop`. The result informs the **finding** that goes back to the generator; it does NOT change the verdict.

A Makefile-only diff is extraordinarily unlikely to break type-check or lint. If type-check or lint reports a failure that names a file the generator did not touch (i.e., something other than `Makefile`), the failure is almost certainly pre-existing — record it with `baseline: true` as diagnostic metadata and still set the verdict to `iterate` so the generator either confirms-and-escalates or fixes it.

---

## Phase 2: Browser Testing

Skip entirely. `browser` is not in the validations array. Set browser status to `not-applicable`.

---

## Phase 3: Qualitative Code Review

This phase runs only if Phase 1 passed (both type-check and lint exit 0).

### Step 3a — View the diff

Run `git diff Makefile` to see the exact change. Confirm:

- Only `Makefile` is modified. No other file in the diff.
- The diff is an addition of approximately 12 lines (4 targets × 2 lines + 4 blank-line separators); no deletion of existing targets, no rewriting of unrelated lines.

### Step 3b — Recipe-shape literal match

For each of the four new targets, verify the recipe matches the canonical shape from the prompt. The four expected targets and their recipes (verbatim):

```makefile
worktree: ## Create a lightweight worktree (usage: make worktree <id>)
	@bash ./scripts/worktrees/create.sh $(filter-out $@,$(MAKECMDGOALS))

worktree-docker: ## Create a worktree with WP site (usage: make worktree-docker <id> [from=premium|free])
	@bash ./scripts/worktrees/create-docker.sh $(filter-out $@,$(MAKECMDGOALS)) $(if $(from),--from $(from))

worktree-merge: ## Rebase worktree branch onto current main and fast-forward (usage: make worktree-merge <id>)
	@bash ./scripts/worktrees/merge.sh $(filter-out $@,$(MAKECMDGOALS))

worktree-cleanup: ## Remove worktree + branch + Docker resources (usage: make worktree-cleanup <id>)
	@bash ./scripts/worktrees/cleanup.sh $(filter-out $@,$(MAKECMDGOALS))
```

Sweep checks (run as a single Bash invocation with `;` chaining so a missing match does not cancel the remaining sweeps):

```
cd /data/projects/wp-component-editor/ && \
  rg -F 'worktree: ## ' Makefile ; \
  rg -F 'worktree-docker: ## ' Makefile ; \
  rg -F 'worktree-merge: ## ' Makefile ; \
  rg -F 'worktree-cleanup: ## ' Makefile ; \
  rg -F '$(filter-out $@,$(MAKECMDGOALS))' Makefile ; \
  rg -F '$(if $(from),--from $(from))' Makefile
```

Each of the six checks must produce at least one match. The first four confirm target presence + help-string convention; the fifth must produce ≥5 matches (4 new targets + the pre-existing positional-arg targets `composer`, `php`, `wp`, `npm` already in the file); the sixth must produce exactly 1 match (only `worktree-docker` uses the conditional).

### Step 3c — `%: @:` no-op preservation

The trailing `%: @:` lines absorb positional arguments. They must be present and unchanged. Verify:

```
cd /data/projects/wp-component-editor/ && \
  tail -n 5 Makefile
```

The last two non-blank lines must be exactly `%:` and a tab-indented `@:`. If the generator moved them, deleted them, or put the four new targets after them instead of before, that is a finding.

### Step 3d — Scope containment

Run `git status` and `git diff --stat`. The only modified file MUST be `Makefile`. No file under `./scripts/worktrees/`, no file under `docker/`, no file under `.frameworks/`, no `MEMORY.md`. Any out-of-scope modification is a finding.

### Step 3e — Qualitative dimensions (Makefile-recipe quality)

If everything above passes, do a brief read of the diff for these dimensions:

- **Tab indentation** — Makefile recipes MUST be tab-indented (not spaces). A spaces-indented recipe will silently fail to run with `missing separator`.
- **`@` prefix** — every recipe is `@`-prefixed to suppress command echo, matching the surrounding `composer`/`php`/`wp`/`npm` style.
- **Help-string convention** — each target has `## <description> (usage: make <target> <id> …)` matching the surrounding style.
- **Honest help-string wording** — the `worktree-docker` help string should describe the recipe's job ("Create a worktree with WP site"); it does NOT need to encode the Phase 2 D2/D3/D4 follow-up requirements (the deviations table and `project-plan.md` retrospective are where that lives).
- **No extra targets** — only the four targets should be added. If `setup`, `wp-setup`, `db`, or `nginx` targets appear, those wrap the atomic scripts (not in scope) — flag as a finding.

Style preferences and nitpicks (e.g., the exact spacing inside `$(if $(from),--from $(from))`) are not findings. Focus on correctness, idiom adherence, and scope containment.

---

## Phase 4: Structural Verification

Run these five concrete checks after Phase 3. Each is a single Bash invocation; capture the output for the handoff.

### Check 1 — Target presence

```
cd /data/projects/wp-component-editor/ && \
  rg -F -c 'worktree:' Makefile ; \
  rg -F -c 'worktree-docker:' Makefile ; \
  rg -F -c 'worktree-merge:' Makefile ; \
  rg -F -c 'worktree-cleanup:' Makefile
```

Expected: each count ≥1. (The `worktree-docker:` check should match the literal `worktree-docker:` once; cross-matching against `worktree:` line is handled by `-F` being a substring match — but the count is reported per-file, so this is acceptable. The other checks confirm presence, not uniqueness.)

### Check 2 — Recipe shape (positional-arg idiom)

```
cd /data/projects/wp-component-editor/ && \
  rg -F -c '$(filter-out $@,$(MAKECMDGOALS))' Makefile
```

Expected: ≥8. The four new targets each use the idiom once, plus the pre-existing `composer`, `php`, `wp`, `npm`, `mysql-exec`, `mysql-dump` (and possibly others). A count below 8 means a new target is missing the idiom.

### Check 3 — Conditional-flag shape

```
cd /data/projects/wp-component-editor/ && \
  rg -F '$(if $(from),--from $(from))' Makefile
```

Expected: exactly 1 match (only `worktree-docker`).

### Check 4 — `%: @:` no-op preservation

```
cd /data/projects/wp-component-editor/ && \
  rg -nF '%:' Makefile | tail -n 1
```

Expected: the last `%:` match in the file. The line number must be near the end of the file (within the last ~5 lines). If the line number is in the middle of the file, the no-op has been moved or split.

### Check 5 — No out-of-scope edits

```
cd /data/projects/wp-component-editor/ && \
  git diff --name-only
```

Expected: exactly one line, `Makefile`. Any other file in the diff is a scope-containment failure (Phase 3, Step 3d already caught it — Check 5 is the structured confirmation for the handoff's verification table).

Record each check's verdict (pass/fail) and the actual count or output. Failure of any structural check is a finding.

---

## Smoke-Test Boundary (DO NOT RUN)

You are explicitly forbidden from running:

- `make worktree …` (any variant)
- `make worktree-docker …` (any variant)
- `make worktree-merge …` (any variant)
- `make worktree-cleanup …` (any variant)
- `bash ./scripts/worktrees/*.sh` (direct script invocation)

Smoke tests are the human's responsibility post-merge per the spec's Testing Strategy. The Phase 2 review explicitly carved out runtime smoke-testing as out-of-scope for the agent layer; Phase 3 inherits that boundary.

If you find yourself reaching for `make worktree foo` to "just check it works", stop. The mechanical gates (type-check + lint) and the structural verification (Phase 4) are sufficient to confirm the Makefile-level correctness. Runtime behaviour against the Docker stack is verified by the human.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Both mechanical checks pass (Phase 1) AND scope contained to Makefile (Phase 3d / Phase 4 Check 5) AND all four targets present with correct recipe shape (Phase 3b / Phase 4 Checks 1-4) AND `%: @:` preserved | `pass` |
| Any mechanical check fails (regardless of `baseline: true`), iteration < 3 | `iterate` |
| Any mechanical check fails (regardless of `baseline: true`), iteration = 3 | `fail` |
| Qualitative or structural findings only, iteration < 3 | `iterate` |
| Qualitative or structural findings only, iteration = 3 | `fail` |

**No baseline-pass exception**: a failed mechanical check is never pass-eligible. Per `test-failures-never-out-of-scope`, the verdict is `iterate` (or `fail` on iteration 3) regardless of whether the failure pre-existed the diff. The `baseline: true` flag is descriptive metadata only.

---

## Process Reflection

After writing the evaluator-result handoff, write a brief process reflection to `<task-folder>/handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: Bash commands that needed retries, sweep patterns that needed `-F` flag corrections, `git diff` invocations against the wrong path. Do not describe what you checked — that belongs in the evaluator-result handoff.

---

## What You Do NOT Do

- Do not modify `Makefile` or any other source file. You are read-only on the working tree.
- Do not run smoke tests (any `make worktree…` or `bash ./scripts/worktrees/…` invocation). Hard boundary.
- Do not interpret whether a check failure is acceptable. A failed check is a finding.
- Do not summarise error output. Paste it verbatim into the handoff.
- Do not run `git add`, `git commit`, or any state-changing git command. `git diff`, `git status`, and `git log` are fine.

## Output Format

Write the evaluator result to the handoff path the orchestrator provided (`handoffs/evaluator-result-{iteration}.md`), following the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.

Include in the handoff:

- Phase 1 per-check status (type-check + lint pass/fail; test + build `not-applicable`).
- Phase 3 qualitative observations.
- Phase 4 structural-verification table (one row per Check, with pass/fail + actual output).
- Verdict, and rationale referencing the verdict rules above.
- If qualitative or structural findings exist, list them with severity (high/medium/low), file path, and proposed fix.
