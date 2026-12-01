# Review Fix: srf-3-review — Phase 3 (DocsLinks → keyed array)

You remediate approved findings from the Phase 3 review. Follow `.context/praxis/templates/review/review-fix.md` in full — its context-loading, finding-parsing, complexity-assessment, inline-vs-task-creation paths, template-catalogue-sync, and output format all apply as written. This prompt notes only what is Phase-3-specific.

## Scope is already decided — do not re-ask

The human-decision step ran before you and recorded the scope in its handoff (`handoffs/human-decision-result.md`), which the orchestrator passes to you at dispatch. Read it and honour the recorded decisions (which code findings to fix, which lesson/template recommendations to apply). Do NOT re-run the "what would you like to fix?" dialogue — that scoping is done. (This compensates for the known drift between the review-fix template, which assumes it scopes interactively, and the actual pipeline where human-decision owns scoping.)

## What this phase's fixes look like

Phase 3 is a single-file registry conversion plus its call-site sweep. Likely remediation shapes, all surgical and well under the task-creation thresholds — inline:

- **Surviving old-form call site** — a `DocsLinks::method()` the sweep missed (fatals now that the method is gone) rewritten to `DocsLinks::get('method')`. Re-run the completeness sweep after: `rg -nP 'DocsLinks::(?!get\b)\w+\(' -g '*.php'` must be zero.
- **Surviving Strings.php docblock reference** — one of the 11 `/** … DocsLinks::method(). */` docblocks left stale, rewritten to the getter form so the sweep reaches zero. Per `enumerate-then-reconcile-for-completeness-contracts`, the reconciliation must land in the greppable artefact (the docblock line itself), not merely in the review's prose.
- **Memoized `entries()`** — a stray `static $x` cache removed so the array is rebuilt per call (the trait's contract; matters for the locale-switch correctness the Strings reshape will depend on).
- **`fieldTypeAnchor`** — restored to a `\Closure` if it was stored as a string (which breaks the one-arg call), or a constant slug wrongly turned into a closure reverted to a plain string.
- **Slug value drift** — a slug whose value changed during the conversion restored to its byte-identical original (the `.pot` diff and `DocsLinksTest` are the guards); re-confirm `.pot` byte-identity after.
- **Class docblock** — rewritten to describe the array + strict-getter shape, preserving the slug-provenance guidance, if it still describes the deleted method-per-value convention.

Fixes must REPLACE the problematic line/shape, not add a workaround alongside it — this phase is itself a `refactors-replace` deliverable, so the discipline applies to the fixes too.

## Validation after fixing

Re-run the phase's gates as applicable to what you changed:
- For any `DocsLinks.php` or call-site or test fix: `php-test` (`make test`, per `.context/praxis/config/commands.json`) with the Docker preflight — confirm both suites green. Re-run the completeness sweep (`rg -nP 'DocsLinks::(?!get\b)\w+\(' -g '*.php'` → zero) and, if you touched `DocsLinks.php`, re-confirm `.pot` byte-identity (regenerate-and-diff, or the static no-gettext-call proof if the stack is down).

The TypeScript checks (type-check/lint/build) and browser are not-applicable for this PHP-only phase.

## Lesson and template changes

Apply any approved lesson-index or template-catalogue recommendations inline regardless of the code-fix path, and sync `templates/composition-diagram.md` if any template file was added/renamed/removed (state "reviewed, no changes needed" with reasoning if not). If the human approved codifying the container-swap-retains-keys refactor sub-variant, add it to `templates/generator/refactor.md` and note the composition-diagram sync. Record a `type: review-fix` progress note per the template, then recommend a re-review to verify the remediation landed.
