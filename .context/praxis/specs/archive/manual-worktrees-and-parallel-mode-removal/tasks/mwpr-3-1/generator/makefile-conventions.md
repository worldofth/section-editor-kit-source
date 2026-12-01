# Makefile Conventions (verified against the current `Makefile`)

The four new targets must match the conventions that already exist in `Makefile` so the addition reads as a native part of the file, not as a transplant. Verified line numbers below are accurate at task-creation time; if a predecessor edit has shifted them, re-anchor by the target name (`composer:`, `php:`, `wp:`, `npm:`) rather than by line.

## Positional-argument idiom

The canonical pattern wraps the user's positional argument via `$(filter-out $@,$(MAKECMDGOALS))` and absorbs the leftover token via a trailing `%:` no-op target. Verified anchors in the current file:

- `Makefile:30` — `composer: ## Run composer command at project root (usage: make composer install)`
- `Makefile:36` — `php: ## Run PHP command (usage: make php -v)`
- `Makefile:39` — `wp: ## Run WP-CLI command (usage: make wp plugin list, make wp db export)`
- `Makefile:45` — `npm: ## Run npm command in theme directory (usage: make npm install, make npm run dev)`

Each of those targets has the shape:

```makefile
target-name: ## help-string (usage: make target-name <arg>)
	@some-command $(filter-out $@,$(MAKECMDGOALS))
```

Notes:

- The `@` prefix suppresses Make's "command echo" — the recipe runs silently and only the wrapped tool's own output reaches the terminal. Keep this consistent; without `@`, every recipe invocation prints `bash ./scripts/worktrees/create.sh ...` before running.
- The recipe is a SINGLE TAB-indented line. Do not break across multiple lines; the new targets are simple wrapper one-liners.
- The `## help-string` comment after the colon is the project convention for self-documenting targets. Keep the `usage: make <target> <id> …` form on every target you add — it matches the surrounding style.

## Trailing `%:` no-op

`Makefile:117-118` carries:

```makefile
%:
	@:
```

This is what makes `make worktree foo` work: Make sees the positional `foo` as a second goal, and the `%: @:` pattern catches it as a no-op target rather than failing with `No rule to make target 'foo'`. It is already present — do NOT add a second copy. New targets append BEFORE these two lines.

## `$(if $(from),--from $(from))` conditional flag

For `worktree-docker`, the `from=premium|free` keyword argument is optional. The Make pattern is:

```makefile
worktree-docker: ## … (usage: make worktree-docker <id> [from=premium|free])
	@bash ./scripts/worktrees/create-docker.sh $(filter-out $@,$(MAKECMDGOALS)) $(if $(from),--from $(from))
```

`$(if $(from),--from $(from))` evaluates to `--from premium` (or `--from free`) when `from=` is supplied via the make invocation, and to the empty string otherwise. When empty, the shell script's own default (`premium`) kicks in. Do NOT add `else` branch logic — relying on the shell's default is intentional.

## What NOT to do

- Do NOT introduce a new `SITE` or `ID` variable at the top of the Makefile. The existing `SITE ?= premium` (line 1) governs the docker-compose layer, not the worktree layer. Worktree targets use the positional-arg idiom; the `from=` keyword is the only Make-level variable they consume.
- Do NOT add `.PHONY` declarations. The existing Makefile does not use `.PHONY` anywhere; matching the existing style takes precedence over the abstract correctness of `.PHONY`. The trailing `%: @:` no-op handles the goal-absorption problem `.PHONY` would otherwise solve.
- Do NOT add the four targets at the top of the file. They belong near the bottom (before the `%:` no-op), grouped together so a reader scanning the Makefile sees them as a coherent block.
- Do NOT modify the trailing `%: @:` lines.
- Do NOT modify any other target. The four new lines are pure additions.
