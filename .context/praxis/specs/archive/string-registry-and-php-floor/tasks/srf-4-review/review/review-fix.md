# Review Fix: srf-4-review — Phase 4 (free Strings reshape)

You remediate approved findings from the Phase 4 review. Follow `.context/praxis/templates/review/review-fix.md` in full — its context-loading, finding-parsing, complexity-assessment, inline-vs-task-creation paths, template-catalogue-sync, and output format all apply as written. This prompt notes only what is Phase-4-specific.

## Scope is already decided — do not re-ask

The human-decision step ran before you and recorded the scope in its handoff (`handoffs/human-decision-result.md`), which the orchestrator passes to you at dispatch. Read it and honour the recorded decisions (which code findings to fix, which lesson/template recommendations to apply). Do NOT re-run the "what would you like to fix?" dialogue — that scoping is done. (This compensates for the known drift between the review-fix template, which assumes it scopes interactively, and the actual pipeline where human-decision owns scoping.)

## What this phase's fixes look like

Phase 4 is a three-slice registry reshape of one file plus its call-site sweep, its rename ledger, and folded test coverage. Likely remediation shapes, most surgical and inline:

- **Surviving old-form call site** — a `Strings::method()` a slice missed (fatals now the method is gone) rewritten to `Strings::get('roleKey')`. Re-run the aggregate sweep after: `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` must be zero (exit 1).
- **Wording-echo role key** — a key named after its literal (e.g. `saveConfigButton` instead of `saveButton`) renamed to a convention-compliant role name. This is a three-place edit: the `entries()` array key, the rename-ledger row, and every `Strings::get('oldKey')` call site — all in one pass (per `enumerate-then-reconcile`, the fix lands in the greppable artefacts, not just prose). Re-confirm `make test` and the sweep after.
- **Cross-group duplicate key** — two entries sharing a key across the merged `entries()` map (the flat `array_merge` silently keeps the last, dropping the first — one literal becomes unreachable). Rename one to a globally-unique role key, update its ledger row and call sites, and re-run the duplicate check (`rg -oP "^\s*'\K[a-zA-Z0-9_]+(?='\s*=>)" .../Strings.php | sort | uniq -d` → empty).
- **Memoized `entries()`/group method** — a stray `static $x` cache removed so the arrays rebuild per call (the trait's contract; matters for the locale-switch correctness Phase 5 depends on).
- **Broken `_n()` plural closure** — a dropped `/* translators: */` comment restored, or a variable/wrapped-later literal restored inline, so the plural pair extracts as `msgid`/`msgid_plural`. Re-confirm the free `.pot` msgid set (incl. both plural pairs) after.
- **`.pot` msgid drift** — a literal that changed bytes during migration restored to its original so the extracted msgid set matches the baseline (the msgid-set diff and the reshape's value tests are the guards; note the free `.pot`'s `#:`/ordering churn is expected, only a msgid-set change is a defect); re-confirm the free set-diff is empty and the pro `.pot` byte-identical.
- **Missing/incomplete folded coverage** — capability/security or error/notice message-text coverage added to the relevant test if the review found a gap.

Fixes must REPLACE the problematic line/shape, not add a workaround alongside it — this phase is itself a `refactors-replace` deliverable, so the discipline applies to the fixes too.

## Validation after fixing

Re-run the phase's gates as applicable to what you changed:
- For any `Strings.php` / call-site / test / ledger fix: `php-test` (`make test`, per `.context/praxis/config/commands.json`) with the Docker preflight — confirm both suites green. Re-run the aggregate completeness sweep (`rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` → zero) and, if you touched `Strings.php`, re-confirm `.pot` msgid-set integrity — regenerate (`make make-pot`) then `diff <(git show HEAD:.../section-editor-kit.pot | rg '^msgid' | sort) <(rg '^msgid' .../section-editor-kit.pot | sort)` empty for the free plugin (the `#:`/ordering churn is expected and committed) and the pro `.pot` byte-identical; confirm the 2 `_n()` plural pairs survive (`rg -c '^msgid_plural' .../section-editor-kit.pot` → 2). Use the static literal-preservation proof if the stack is down.

The TypeScript checks (type-check/lint/build) and browser are not-applicable for this PHP-only phase.

## Lesson and template changes

Apply any approved lesson-index or template-catalogue recommendations inline regardless of the code-fix path, and sync `templates/composition-diagram.md` if any template file was added/renamed/removed (state "reviewed, no changes needed" with reasoning if not). The load-bearing likely approval is the `refactor.md` registry-reshape sub-variant srf-3-review deferred to Phase 4 — if the human approved codifying it, add it to `templates/generator/refactor.md` (role-based rename with a ledger + closures for the parameterized/plural minority + green-throughout vertical slice across a sequentially-edited file) and note the composition-diagram sync. Record a `type: review-fix` progress note per the template, then recommend a re-review to verify the remediation landed.
