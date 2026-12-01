# Task Creation Result: srf-4-3 — Settings + demo-content (_n plurals) + DocsHelpTabs + hub

## Task overview

- **ID / phase**: srf-4-3, Phase 4, third and final vertical slice.
- **What it accomplishes**: extends the `entries()` scaffold with Google Maps settings (6 constants), demo-content (11 methods incl. the 2 `_n()` plural closures + 1 sprintf closure), DocsHelpTabs (12 constants), Learn-more (2), and the Help & Resources hub (17 constants) — 48 methods (3 closures) — removing them, rewriting call sites across Settings/DemoContentHandler/DocsHelpTabs/AdminPages-hub and the two tests, and completing the 108-row rename ledger. After this task the free `Strings` class has no static registry method and the aggregate `Strings::(?!get\b)` sweep is zero repo-wide — the free reshape is closed.
- **Depends on**: srf-4-2 (in-phase; edits the same `Strings.php`).

## Template catalogue patterns referenced

- **Generator: `generator/refactor.md`** (adapted) — same green-throughout + role-rename-with-ledger sub-shapes, now as the CLOSING slice where the completeness contract is both per-method and the aggregate repo-wide zero. Adds the `_n()` plural closure sub-shape (keep both literals + `/* translators: */` comment inline) as the load-bearing special case. `handoff-runtime-read` (weight 5) again dominant: re-read srf-4-2's handoff for the current file state.
- **Evaluator: `evaluator/prompt.md`** (adapted) — PHP gate + `.pot` msgid-set integrity (free set comparison, NOT byte-identity; plural pairs the sensitive case — confirm both `msgid_plural` survive + msgid_plural count 2; pro byte-identical) + the scaffold-extended check + the aggregate-zero closure sweep + role-key adherence + the definitive global key-uniqueness check + full-108 ledger completeness.
- **Documentation: `documentation/deviation.md`** (adapted) — A4 gains full free-plugin evidence; the definitive Confirmed is left for srf-4-review.
- **Approach**: adapting (refactor.md + naming convention + `_n()`/sprintf closure shapes), extending the established two-slice pattern to closure.

## Validations rationale

- `[php-test]` — confirmed in commands.json (`make test`, both suites). Updated `SettingsTest`/`DocsHelpTabsTest` exercise the getter form.
- The `.pot` msgid-set-integrity check (free msgid set unchanged + pro byte-identical) enforced in evaluator Phase 2, with explicit `msgid_plural` pair confirmation (the `_n()` extraction is the sensitive case proven make-pot-safe at spec time).
- No TypeScript checks; no browser.

## Prompt design choices

- **Mode-B context (empty `context[]`)** with srf-4-2's generator-result handoff as the mandatory first read (the latest predecessor of two that edited `Strings.php`). Plan line numbers are doubly stale.
- **`_n()` plural closures spelled out inline** in the prompt with the exact shape, because a dropped `/* translators: */` comment or a variable literal silently breaks plural extraction and only the `.pot` diff catches it — worth the explicit worked example.
- **Aggregate-zero as the closure signal**: unlike srf-4-1/srf-4-2 (per-method sweep only), this task asserts the repo-wide `Strings::(?!get\b)` sweep returns zero, which is the objective proof the free reshape is complete.
- **`deviation.md`** for the same reasons as the prior slices.

## Concerns and risks

- **`_n()` extraction fragility**: the single highest-risk element in the whole free reshape. Mitigated by the inline worked example in the prompt, the evaluator's explicit plural-pair `.pot` confirmation (`msgid_plural` count 2), and the `.pot` msgid-set-integrity gate.
- **Depends on srf-4-2's scaffold state**: if the prior slices left `entries()` in an unexpected shape, this task re-reads the handoff to recover — but a broken merge from a predecessor would surface here. The evaluator's aggregate-zero + `make test` gates catch a broken final state.
- **A4 certification boundary**: this task completes the rename but does not itself certify A4 Confirmed — that is srf-4-review's job against the complete ledger. The documentation prompt is explicit about recording partial evidence and leaving the definitive Confirmed to the review, to avoid an overclaim.
