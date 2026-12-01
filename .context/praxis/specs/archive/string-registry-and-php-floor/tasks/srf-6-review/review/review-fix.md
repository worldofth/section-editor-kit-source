# Review Fix: srf-6-review — Phase 6 (harden + verify)

You remediate approved findings from the Phase 6 review. Follow `.context/praxis/templates/review/review-fix.md` in full — its context-loading, finding-parsing, complexity-assessment, inline-vs-task-creation paths, template-catalogue-sync, and output format all apply as written. This prompt notes only what is Phase-6-specific.

## Scope is already decided — do not re-ask

The human-decision step ran before you and recorded the scope in its handoff (`handoffs/human-decision-result.md`), which the orchestrator passes to you at dispatch. Read it and honour the recorded decisions (which code findings to fix, which lesson/template recommendations to apply). Do NOT re-run the "what would you like to fix?" dialogue — that scoping is done. (This compensates for the known drift between the review-fix template, which assumes it scopes interactively, and the actual pipeline where human-decision owns scoping.)

## What this phase's fixes look like

Phase 6 is guard-wiring plus a gate confirmation: a `check-pot` freshness target, its `commands.json` (and optional `package.json`) wiring, and the both-suite-gate certification. Likely remediation shapes, most surgical and inline:

- **check-pot false-passes (does not fail on drift)** — the guard stayed green when a literal was added/changed. Root cause is usually a comparison that is too weak (e.g. comparing only msgid sets, or diffing the wrong/normalised-away field) or a regenerate step that silently no-ops. Fix the comparison to a straight byte diff of the two normalised `.pot` files and re-run the drift probe: introduce a throwaway `__()` call, confirm `make check-pot` now exits non-zero naming the stale `.pot`, then revert the probe.
- **check-pot false-fails on a clean tree** — the guard's invocation diverged from `make-pot`'s (wrong flags, or the `POT-Creation-Date` normalisation missing on one side), so a clean tree regenerates a different `.pot`. Fix by making check-pot share `make-pot`'s exact recipe (factor the shared generation + normalisation, or align byte-identical flag strings) and re-run `make check-pot` on the clean committed tree — it must exit zero.
- **check-pot writes the committed baseline in place** — the target regenerates into `languages/*.pot` instead of a temp path (it would always report "clean" because it overwrote the baseline). Fix it to regenerate into a `mktemp -d` / temp file and diff; confirm `git diff -- '*.pot'` is empty after a run.
- **Divergent (non-shared) recipe** — check-pot and make-pot carry two independently-editable invocations. Factor the shared recipe (a shared shell function / parameterised out-path) so a future flag change to one cannot desync the other; if a clean factor is impractical in Make syntax, add a lockstep comment at both sites and align the flag strings byte-for-byte.
- **False both-suite claim** — the review found the `test` target actually gates the premium suite behind an opt-in or omits it, contrary to srf-6-1's "already correct" claim. Fix the `Makefile` `test` target to run both suites unconditionally by default (per `premium-suite-default-test`); do NOT add a pro `phpunit.xml` (the pro suite runs through the free binary + `tests/bootstrap.php`). Re-run `make test` and confirm both suites run green.
- **Out-of-scope i18n polish smuggled in** — an added `/* translators: */` comment or a reordered placeholder removed (it belongs to the deferred i18n-polish task, not this guard-wiring task; it would change `.pot` bytes and desync the baseline the guard now protects). Re-confirm `make check-pot` is green and the srf-2-2 coordination note is re-carried open.
- **Scope leak / accidental `.pot` regeneration committed** — restore any out-of-scope edit or any committed `.pot` change; the committed baselines must be byte-unchanged from before this phase (`git diff -- '*.pot'` empty).

Fixes must REPLACE the problematic line/shape, not add a workaround alongside it.

## Validation after fixing

Re-run the phase's gates as applicable to what you changed:
- For any `Makefile`/`commands.json`/`package.json` fix: run `make check-pot` (must exit zero on the clean committed tree AND exit non-zero on a drift probe you then revert) and `make test` (both suites green) with the Docker preflight (`make up SITE=premium`). Confirm `git diff -- '*.pot'` is empty. Use static inspection + srf-6-1's documented evidence if the stack is down.

The TypeScript checks (type-check/lint/build) and browser are not-applicable for this tooling-only phase.

## Lesson and template changes

Apply any approved lesson-index or template-catalogue recommendations inline regardless of the code-fix path, and sync `templates/composition-diagram.md` if any template file was added/renamed/removed (state "reviewed, no changes needed" with reasoning if not). A plausible approval is a new lesson or amendment capturing "a freshness check must run the same generator recipe as the artefact it guards" (distinct from `schema-generation-invariant`'s artefact-generation framing) or the codification of the "freshness-guard task" shape (regenerate-to-temp + fail-on-drift + shared-recipe verification) as a catalogue pattern — if the human approved, add it and note the composition-diagram sync. Record a `type: review-fix` progress note per the template, then recommend a re-review to verify the remediation landed.
