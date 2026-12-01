# Predecessor Output — Phase 1

Phase 1 (`mwpr-1-1` + `mwpr-1-review`) is complete and merged into main. This document summarises what landed so you understand the state of the codebase you are about to refactor.

## mwpr-1-1 — ESLint + tsconfig leak-fix

Single iteration, zero deviations. Three config-file mutations:

- `eslint.config.js` line 9 — extended the existing `globalIgnores(['dist', 'site'])` call to `globalIgnores(['dist', 'site', '.claude/parallel-worktrees/**'])`. Bare-glob form (no leading `./`), single-quoted (project ESLint convention).
- `tsconfig.app.json` — added top-level `"exclude": [".claude/parallel-worktrees/**"]` after the existing `"include"` key. Bare-glob form, double-quoted (JSON convention).
- `tsconfig.node.json` — same pattern; top-level `"exclude": [".claude/parallel-worktrees/**"]`.

Result: `npm run lint` no longer walks into `.claude/parallel-worktrees/wt-discovery/`. `npm run type-check` adds defence-in-depth (previously the include-whitelist held by coincidence; now the exclude is explicit).

Spec assumption A9 (Lint-leak fix) was promoted from "Assumed" to "Confirmed" in `spec.md`'s Assumption Validation Log.

## mwpr-1-review — Phase 1 review

Approved. Zero code findings at any severity. Three template-catalogue recommendations were applied inline by the review-fix step:

1. New template variant `.context/praxis/templates/generator/config-file-edit.md` codifying four patterns observed in mwpr-1-1: inline-literal-edits contract (prompt carries exact `old_string`/`new_string` shapes), convention-reference-by-line-cite, bare-glob/quote-style/trailing-comma discipline, and acceptance-gate self-checks (rg structural sweep + tool-output filter + surface containment). Includes a JSONC-vs-JSON section noting tsconfig files are JSONC and tsc is the authoritative validator.
2. Evaluator template `.context/praxis/templates/evaluator/prompt.md` — added a "JSON Validity for Config Files: JSONC vs JSON" subsection under Phase 3, clarifying that `tsconfig.*.json` are JSONC and must NOT be validated with `node -e "JSON.parse(...)"`. The authoritative validator is `tsc -b`'s success during the type-check mechanical phase.
3. `.context/praxis/templates/generator/general.md` and `.context/praxis/templates/composition-diagram.md` — added selection-guidance pointing config-file-edit work to the new variant.

These template updates do not affect your task directly — Phase 2 is a shell-script reshape, not a config-file edit — but they are part of the committed history and you may notice them in the diff if you `git log` recent commits.

## Public API surface for Phase 2

No runtime code API was changed. The three config-file mutations affect tooling behaviour only:

- ESLint globally ignores `.claude/parallel-worktrees/**` — your reshape work inside `./scripts/worktrees/` is NOT in that ignored path and IS still linted.
- TypeScript compiler excludes `.claude/parallel-worktrees/**` from both app and node tsconfigs — same scope as above. Your new shell scripts under `./scripts/worktrees/` are `.sh`, not `.ts`, so neither the include whitelist nor the exclude is relevant.
- The existing `wt-discovery` worktree at `.claude/parallel-worktrees/wt-discovery/` continues to function unmodified. Acceptance criterion #13 of the spec requires this to remain true throughout the spec.

## What this means for your work

You do not need to read the Phase 1 handoffs for any code-level signal — they describe config-file edits that are orthogonal to your shell-script reshape. The leak-fix is purely a defensive measure that means your refactor work won't be polluted by sibling-worktree noise during validation.

The lessons that prescribed Phase 1's discipline (`refactors-replace`, plus the template-catalogue updates around config-file editing) are not your prescribed lessons. Your prescribed lesson is `refactors-replace` — read its detail file and apply it: the nine `worktree-*.sh` scripts in `.frameworks/praxis/scripts/` are being replaced. Three are deleted entirely. Six are moved + reshaped. The old location must not retain ghost copies.
