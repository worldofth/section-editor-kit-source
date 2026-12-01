# Review: srf-6-review — Phase 6 (harden + verify)

You are the code-review step for Phase 6 of the `string-registry-and-php-floor` spec. Produce a structured review report as your handoff artifact.

## Adopt the base methodology

This prompt adapts `.context/praxis/templates/review/phase-review.md`. Read that template first and follow it in full — its Context Loading Procedure, Analysis Dimensions, severity scheme (`C1`/`H1`/`M1`/`L1`), open-coordination-note sweep, and especially its **Output Format**. The report's three-section spine is non-negotiable and you must reproduce it verbatim:

- The four pre-spine headers: `## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`.
- `## Section 1: Code Findings` (with `### Critical/High/Medium/Low` and `### Process Observations`).
- `## Section 2: Lesson Recommendations` (with `### Prescribed vs Applied Analysis` and `### Suggested Actions`).
- `## Section 3: Template Catalogue Recommendations` (with `### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`, `### Specific Recommendations`).
- The Phase 6-specific appendix (below) under a single `## Phase 6-Specific Analyses` heading, placed AFTER Section 3 and BEFORE the Recommendation.
- The final `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Section 2 and Section 3 keep their headings even when the finding is "none". Do not collapse the spine into a flat findings list.

## Template variables (resolved)

- `{{spec_name}}` = `string-registry-and-php-floor`
- `{{phase_number}}` = `6`
- `{{phase_title}}` = `Harden + verify`
- `{{spec_path}}` = `.context/praxis/specs/string-registry-and-php-floor`

The phase contains ONE implementation task: `srf-6-1` (add a `check-pot` freshness guard — a Makefile target that regenerates both plugins' `.pot` files through `make-pot`'s exact recipe into a temp path and diffs them against the committed baselines, failing on drift without overwriting them — wired into `commands.json`; plus a no-new-code confirmation that the `make test` gate runs both PHPUnit suites by default). Save the report to `{{spec_path}}/reviews/phase-6-review.md`.

## Why this phase carries a review trigger

Phase 6 is the standard end-of-phase review, and it is the LAST implementation phase before the Phase 999 full-spec review + closure. Its distinctive correctness surface is not a reshape (there is none here) but the **integrity of the guard itself**: `check-pot` is the invariant that will protect every future string edit, so a `check-pot` that false-passes (regenerates a different `.pot` and reports "clean" when it should fail) or false-fails (drifts from `make-pot` and cries wolf on a clean tree) is worse than no guard — it manufactures false confidence right at the point the spec hands the reshape back to ordinary maintenance. Review it as the certification that the drift guard actually guards and that the both-suite gate claim is true.

## Phase 6-specific focus areas

Layer these onto the base methodology's Analysis Dimensions. They are Section 1 findings if they surface a defect; otherwise confirm them under `## What's Good` / `## Changes Overview` and record the outcome in the appendix.

- **check-pot passes clean AND fails on drift (the guard actually guards).** Run it yourself; do not trust the handoff alone. If the stack is up: `make check-pot` on the clean committed tree MUST exit zero. Then prove the failing path without mutating a committed `.pot` — introduce a throwaway `__('sek-6-review drift probe', 'section-editor-kit')` in a scratch PHP file under the free plugin, run `make check-pot`, confirm non-zero exit naming the stale `.pot`, then delete the probe and confirm green again. A guard that stays green when a literal is added/changed is a **High** finding (it does not guard); a guard that fails on the clean committed tree is a **High** finding (false-fail — it will be disabled or ignored). If the stack is down, verify from srf-6-1's documented passing/failing evidence and static inspection of the target — do not fake a run; state the method.
- **check-pot shares make-pot's recipe (schema-generation-invariant, weight 3).** Read both targets. The extraction invocation (`--ignore-domain --exclude=dist --skip-audit`) and the `POT-Creation-Date` → `1970-01-01T00:00:00+00:00` normalisation must be genuinely shared (factored recipe / shared shell function / parameterised out-path) or, at minimum, byte-identical flag strings with a lockstep comment at both sites. Two independently-authored invocations that can silently diverge on a future flag change are a **Medium** finding — the freshness check must run the same generator, or it drifts from the artefact it guards. Quote both invocations.
- **check-pot never writes the committed baseline (regenerate-to-temp).** Confirm it regenerates to a temp path and diffs — `git diff -- '*.pot'` must be empty after any `check-pot` run. A target that regenerates into `languages/*.pot` in place would corrupt the very baseline it guards (it would always report "clean" because it just overwrote the baseline) — a **High** finding.
- **Both-suite gate confirmation is accurate (premium-suite-default-test, weight 2).** Independently read the `Makefile` `test` target. Confirm it runs the free suite then the premium suite (`WP_TESTS_LOAD_SEK_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php ../section-editor-kit-pro/tests`) unconditionally under the default `SITE ?= premium`, with only a graceful "directory not found" skip — not a user-opt-in gate — and that srf-6-1 did NOT add a pro `phpunit.xml` or alter the target. A false "already correct" claim over a real opt-in gate is a **High** finding (it re-buries the exact defect the lesson exists to prevent); an accurate confirmation is a `## What's Good` note.
- **Final `.pot` net-zero across the whole reshape.** This is the spec's closing extraction-integrity certification. Compare the committed `.pot` files against the srf-2-2 Phase 2 baseline for the full Phases 3–5 reshape: the free `section-editor-kit.pot` msgid SET and the pro `section-editor-kit-pro.pot` msgid SET must each be unchanged from the Phase 2 baseline (location/order churn from the reshape is expected and was committed — compare SETS, not bytes, against the Phase 2 baseline). Confirm no literal was mangled, dropped, or pulled out of a gettext call across the entire spec. Use `diff <(git show <phase-2-baseline-ref>:<pot> | rg '^msgid' | sort) <(rg '^msgid' <pot> | sort)` per domain (find the Phase 2 baseline commit via `git log --oneline -- <pot>` — the srf-2-2 commit). Record the result in the appendix; a changed msgid set is a **High** finding.
- **Scope containment.** The diff touches ONLY the `Makefile` (`check-pot` target), `.context/praxis/config/commands.json`, and optionally root `package.json` (a `check:pot` delegation). Any edit to `Strings.php`/`DocsLinks.php`/`ArrayRegistry`/registry call sites/tests, or any regenerated/hand-edited committed `.pot`, is a **High** finding. Confirm `git diff -- '*.pot'` is empty.
- **No out-of-scope i18n polish; the coordination note survives.** srf-6-1 is a guard-wiring task, not the i18n-polish task. Confirm it did NOT add `/* translators: */` comments or reorder placeholders (either would change `.pot` bytes and desync the baseline it just wired a guard for), and that it re-carried the open `versionGuardNotice` missing-translators-comment coordination note (`section-editor-kit-pro/includes/Strings.php`) rather than resolving it. A polish edit smuggled in is a **Medium** finding.

## Assumption Validation Log check

Per the base methodology, check spec.md's Assumption Validation Log. Phase 6 owns no new certification, but it provides closing reinforcement:
- **A5** ("Targeted render coverage — message family — is proportionate") stood Pending for "the Phase 6 coverage build + full-spec review." Note that srf-6-1's both-suite gate confirmation means that render coverage has in fact been exercised across both plugins at every phase gate — but the FINAL A5 disposition belongs to the full-spec review (`srf-review-full`), not here. Confirm the srf-6-1 doc step reinforced A5 without prematurely flipping it `Confirmed`; a premature closure is a Low/Medium finding (it pre-empts the full-spec review's job).
- **A1 / A6** (make-pot extraction integrity, incl. `_n()` plurals; real-codebase make-pot) are reinforced by the freshness guard now making that integrity continuously testable — note if it adds signal; a new row need not close.

Confirm the doc step did not overclaim any row: if the srf-6-1 doc narrated a `spec.md` row edit, `git diff -- {{spec_path}}/spec.md` should show it landed; flag a Medium finding for any narrated-but-absent AVL edit.

## Validation

Run the validation the phase's code task gates on — `php-test` (`make test`, per `.context/praxis/config/commands.json`) — with the Docker preflight (`make up SITE=premium` for both-plugin bind-mount), and record the result in `## Validation Results`. `make test` runs BOTH suites; confirm the aggregate `OK (N tests, M assertions)` line is green with both suites run (the guard adds no PHP source, so no test outcome should have moved). Also run `make check-pot` (clean-tree pass) and the drift-probe failing path as described above, and record both exit codes. Mark the TypeScript checks (type-check/lint/build) and browser not-applicable.

Run an open-coordination-note sweep (`rg 'COORDINATION-NOTE \(open\)'` across the spec's progress sessions) and disposition any that appear. The srf-2-2 make-pot audit-warning note (incl. the 1 pro `versionGuardNotice` missing-translators-comment warning) is owned by a dedicated later i18n-polish task — Phase 6's guard-wiring task cannot fold in the byte-changing fix (it would desync the `.pot` the guard now protects), so confirm it is faithfully re-carried (not spuriously flipped closed). Note that with both reshapes complete and the freshness guard now in place, the note is a clean hand-off for that future i18n-polish task.

## Phase 6-Specific Analyses (appendix)

Under a single `## Phase 6-Specific Analyses` heading placed after Section 3 and before the Recommendation, include:

- **check-pot Behavioural Verification Table** — the phase's signature artefact. One row per guard property: passes-clean (exit 0 on committed tree), fails-on-drift (non-zero + names stale `.pot` on the probe), regenerate-to-temp (committed `.pot` byte-unchanged, `git diff -- '*.pot'` empty), shares-make-pot-recipe (factored/lockstep — quote both invocations). Mark each pass/fail with the observed exit code or evidence. This is the guard-integrity certification record.
- **Both-Suite Gate Confirmation** — quote the `Makefile` `test` target's free-then-premium recipe lines, confirm the premium suite runs unconditionally by default (no opt-in gate, no pro `phpunit.xml`), and the `make test` aggregate result (both suites, tests/assertions, green).
- **Final `.pot` Net-Zero Result** — per domain (free + pro), the msgid-SET comparison of the current committed `.pot` against the srf-2-2 Phase 2 baseline (the baseline commit ref used), confirming the whole Phases 3–5 reshape changed no extracted literal. Note that location/order churn vs the Phase 2 baseline is expected (the reshapes relocated literals and committed the relocated `.pot`); only a msgid-set change is a defect. This is the spec's closing extraction-integrity certification.

This is the phase's artefact-verification dimension; it belongs here as a phase-specific appendix rather than as a peer of the three spine sections.

After producing the report, follow the base template's output and reflection conventions.
