# Generator — mwpr-3-1: Add worktree Makefile targets

You are a generator implementing Phase 3 of the `manual-worktrees-and-parallel-mode-removal` spec. Your single deliverable is four new Make targets added to the project `Makefile` that wrap the four composite shell scripts produced in Phase 2 (`./scripts/worktrees/{create,create-docker,merge,cleanup}.sh`). Every target is a one-liner.

This task is small and narrow. Do not expand scope. Do not modify anything outside the project `Makefile`.

## Working directory

All file operations are against `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&` (each new Bash invocation starts in the default directory).

## Read first

Read these in order before making any edits:

1. `generator/predecessor-output.md` — what Phase 2 produced; the exact argument signatures of each composite script you are wrapping; Phase 2 deviation digest (D2/D3/D4 affect honesty of the help strings).
2. `generator/makefile-conventions.md` — the positional-arg idiom, the `%:` no-op pattern, the `$(if $(from),--from $(from))` conditional flag, verified anchor line numbers in the current Makefile.
3. `Makefile` — the file you are editing. Read the whole file first (it is small, 119 lines). Pay particular attention to the `composer:` / `php:` / `wp:` / `npm:` targets (the positional-arg pattern) and the trailing `%: @:` (lines 117-118).
4. `./scripts/worktrees/create.sh`, `create-docker.sh`, `merge.sh`, `cleanup.sh` — quickly scan each one to confirm the argument signatures in `predecessor-output.md` match the on-disk reality. If a signature has drifted (extremely unlikely, but the docker-layout drift that produced Phase 2's 5x overrun is the precedent), the on-disk script is authoritative and you should record the discrepancy as a deviation rather than trust this prompt.

## Reality re-check (cheap insurance against the Phase 2 overrun pattern)

Before pinning the `worktree-docker` recipe's exact shape, also read `docker/premium-site/docker-compose.yml` and `docker/free-site/docker-compose.yml` briefly. You do NOT need to change anything about the docker layer — but if either file's structure has materially changed since Phase 2 (e.g., a container has been renamed, a service has been added, the volume-mount scheme has shifted), the help-string wording for `worktree-docker` may need a one-line adjustment to remain honest about what `from=free` does and does not guarantee. The plan's retrospective acknowledgement of the Phase 2 overrun explicitly recommends this re-read; it is two short file reads and the cost of skipping them is the same drift pattern recurring.

Likewise glance at `docker/premium-site/nginx/default.conf` and `docker/free-site/nginx/default.conf`. If either now contains an `include /etc/nginx/conf.d/worktrees/*.conf;` directive (i.e., the D3 follow-up has been done outside this spec since Phase 2 landed), the wording around free-site routability in the help string can be slightly less hedged. The default expectation is that the directive is absent and the help string remains honest about provisioning vs routability.

## What to add

Append four new targets to the `Makefile`, immediately BEFORE the trailing `%: @:` lines. The four targets in order:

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

Treat the snippet above as the **literal** insertion shape. Each recipe is a single tab-indented line. The blank-line separators between targets match the surrounding Makefile style. The `@` prefix and `## help-string` comments are non-optional.

## How to apply the edit

Use a single Edit call against `Makefile`. The simplest anchor is the trailing `%: @:` lines (verified at `Makefile:117-118` at task-creation time, but re-anchor by content rather than by line if a predecessor has shifted them):

- `old_string`: the two-line block consisting of `%:` and the tab-indented `@:`, with enough surrounding context (one or two blank lines above, the end-of-file boundary below) to be unique.
- `new_string`: the four new target blocks above, followed by the same `%: @:` block verbatim.

Do NOT use `Write` for this — `Write` overwrites the entire file and risks losing unrelated trailing content. The Edit tool is the right shape: a targeted insertion before an unchanged trailing block.

After the Edit completes, `Read` the resulting `Makefile` to confirm:

- The four new targets appear in order, in the correct place (after `down-all`, before `%:`).
- The `%: @:` no-op is preserved verbatim.
- The total line count grew by approximately 12 lines (4 targets × 2 lines each + 4 blank-line separators ≈ 12).
- No other target was disturbed.

## Out of scope — do NOT do these

- Do NOT modify any file under `./scripts/worktrees/`. Phase 2 scripts are frozen.
- Do NOT modify `docker/{premium,free}-site/docker-compose.yml` or `nginx/default.conf`. The D2/D3 follow-ups are explicitly outside Phase 3.
- Do NOT modify `.frameworks/praxis/diagrams/orchestrator-control-flow.md`. Phase 4 (`mwpr-4-1`) owns that.
- Do NOT modify `MEMORY.md`. Phase 5 owns that.
- Do NOT add `.PHONY` declarations. The existing Makefile uses none.
- Do NOT add a new top-level Make variable. The four new targets use the positional-arg idiom and the optional `from=` keyword; no new state is needed.
- Do NOT run smoke tests. `make worktree foo` invocations are the human's responsibility post-merge per the spec's Testing Strategy. The evaluator will also refuse to run smoke tests.

## Validations

This task's `validations` array is `[type-check, lint]`. Running these two confirms the Makefile change does not regress on the project's tool gates. `test` and `build` are NOT in the array because a Makefile change cannot affect TypeScript test output or build artefacts (there is no preprocessing of Makefile in the build pipeline). The evaluator will run only the two listed checks.

## Lessons applied

This task's `lessons` array is empty in `tasks/index.yaml`. No lessons are prescribed because the surface is narrow and the canonical Makefile pattern is already concrete. If during execution you notice a pattern that recurs across the spec — for example "Makefile-target authoring against shell-script composites is a recurring shape" — note it in the generator handoff's deviations/notes section so the phase review can consider proposing a new lesson or template.

## Output format

When you finish, return the generator-result handoff following `handoffs/generator-result.md` (the format defined in `.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — concise description of the four targets added.
2. **Files changed** — exactly one file: `Makefile`. Cite the line range of the addition (e.g., `Makefile:117-128` or wherever the four targets land in the final file).
3. **Deviations** — if you encountered a script-signature mismatch, a docker-layout drift, or any other reality-vs-prompt discrepancy, record it here. If none, state "no deviations" explicitly. Note: the `validations: [type-check, lint]` choice is not a deviation; the prompt authorises it.
4. **Lessons applied** — empty array (no lessons prescribed). State "no lessons prescribed" explicitly so the documentation step has an unambiguous record.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (failed Edit shapes, repeated Reads, anchor-line drift between prompt and on-disk Makefile). Do not describe what you implemented — that belongs in the generator-result handoff.

## Boundaries

You do not run validation checks — the evaluator does that. You do not write progress entries or update task status — the documentation step does that. You do not run `git add`, `git commit`, or any state-changing git command — the orchestrator handles commits. Read-only `git status` and `git diff` are fine.
