# Review Fix: srf-5-review — Phase 5 (pro Strings reshape)

You remediate approved findings from the Phase 5 review. Follow `.context/praxis/templates/review/review-fix.md` in full — its context-loading, finding-parsing, complexity-assessment, inline-vs-task-creation paths, template-catalogue-sync, and output format all apply as written. This prompt notes only what is Phase-5-specific.

## Scope is already decided — do not re-ask

The human-decision step ran before you and recorded the scope in its handoff (`handoffs/human-decision-result.md`), which the orchestrator passes to you at dispatch. Read it and honour the recorded decisions (which code findings to fix, which lesson/template recommendations to apply). Do NOT re-run the "what would you like to fix?" dialogue — that scoping is done. (This compensates for the known drift between the review-fix template, which assumes it scopes interactively, and the actual pipeline where human-decision owns scoping.)

## What this phase's fixes look like

Phase 5 is a single-task whole-class pro reshape plus its call-site sweep, its rename ledger, and its cross-source parity with the free class. Likely remediation shapes, most surgical and inline:

- **Surviving old-form call site** — a `SEKPro\Strings::method()` the reshape missed (fatals now the method is gone) rewritten to `Strings::get('roleKey')`. Check the deactivation-guard caller at `section-editor-kit-pro.php:~95` first — it is the easy-to-miss one. Re-run the pro-tree sweep after: `rg -nP 'Strings::(?!get\b)\w+\(' site/web/app/plugins/section-editor-kit-pro/ -g '*.php'` must be zero (exit 1).
- **Cross-source parity drift** — the pro shape diverges from the free canonical class (e.g. a single flat array instead of grouped `protected static function <group>(): array` methods, a missing `/** @return array<string, string|\Closure> */` docblock, a different closure-signature style, a memoized supplier). Reshape the pro class to match the free structure exactly, reading the live free `Strings.php` as the authority. The two registries must read as one system.
- **Wording-echo role key** — a key named after its literal renamed to a convention-compliant role name. Three-place edit: the `entries()` array key, the `rename-ledger-pro.md` row, and every `Strings::get('oldKey')` call site — all in one pass. Re-confirm `make test` and the sweep after.
- **Cross-group duplicate key** — two entries sharing a key across the merged pro `entries()` map (the flat `array_merge` silently keeps the last, dropping the first — one literal unreachable). Rename one to a globally-unique role key, update its ledger row and call sites, and re-run the duplicate check (`rg -oP "^\s*'\K[a-zA-Z0-9_]+(?='\s*=>)" .../section-editor-kit-pro/includes/Strings.php | sort | uniq -d` → empty).
- **Memoized `entries()`/group method** — a stray `static $x` cache removed so the arrays rebuild per call (the trait's contract; locale-switch correctness).
- **Broken `versionGuardNotice` closure** — a variable/wrapped-later literal or a placeholder moved outside the literal restored inline, so the `%s` extraction stays intact. Re-confirm the pro `.pot` msgid set after.
- **`.pot` msgid drift** — a pro literal that changed bytes during migration restored to its original so the extracted msgid set matches the baseline (the msgid-set diff and the reshape's value tests are the guards; note the pro `.pot`'s `#:`/ordering churn is expected, only a msgid-set change is a defect); re-confirm the pro set-diff is empty and the free `.pot` byte-identical.
- **Out-of-scope i18n polish smuggled in** — an added `/* translators: */` comment or a reordered placeholder removed (it belongs to the deferred Phase 6 i18n-polish task, not this container reshape); re-confirm the pro `.pot` carries no unexpected `#.` translator-comment lines and the srf-2-2 coordination note is re-carried open.

Fixes must REPLACE the problematic line/shape, not add a workaround alongside it — this phase is itself a `refactors-replace` deliverable, so the discipline applies to the fixes too.

## Validation after fixing

Re-run the phase's gates as applicable to what you changed:
- For any pro `Strings.php` / call-site / test / ledger fix: `php-test` (`make test`, per `.context/praxis/config/commands.json`) with the Docker preflight — confirm both suites green (the premium suite exercises the pro reshape). Re-run the pro-tree completeness sweep (`rg -nP 'Strings::(?!get\b)\w+\(' site/web/app/plugins/section-editor-kit-pro/ -g '*.php'` → zero) and, if you touched the pro `Strings.php`, re-confirm `.pot` msgid-set integrity — regenerate (`make make-pot`) then `diff <(git show HEAD:.../section-editor-kit-pro.pot | rg '^msgid' | sort) <(rg '^msgid' .../section-editor-kit-pro.pot | sort)` empty for the pro plugin (the `#:`/ordering churn is expected and committed) and the free `.pot` byte-identical. Use the static literal-preservation proof if the stack is down.

The TypeScript checks (type-check/lint/build) and browser are not-applicable for this PHP-only phase.

## Lesson and template changes

Apply any approved lesson-index or template-catalogue recommendations inline regardless of the code-fix path, and sync `templates/composition-diagram.md` if any template file was added/renamed/removed (state "reviewed, no changes needed" with reasoning if not). A likely approval is an amendment to the `generator/refactor.md` Registry-Reshape Sub-Variant to cover the single-task / cross-source-mirror shape explicitly (srf-4-review authored it against the multi-slice free case; srf-5-1 is its first single-task, sibling-mirroring re-use) — if the human approved, add it and note the composition-diagram sync. Record a `type: review-fix` progress note per the template, then recommend a re-review to verify the remediation landed.
