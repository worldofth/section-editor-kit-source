# Review Fix: srf-2-review — Phase 2 (i18n safety-net + getter scaffolding)

Remediation of the Phase 2 review findings per the recorded human decision
(`handoffs/human-decision-result-1.md`): REQUEST_CHANGES, fix all code findings
(M1 + L1); Decision 2 lessons = Approve (no lesson-index edits); Decision 3
templates = Approve both Section-3 sharpenings (apply inline). Scope applied
exactly as decided — nothing broader.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: srf-2-2 make-pot audit warnings carried in prose but not as the greppable `COORDINATION-NOTE (open):` token | Medium | Fixed | Added a canonical `COORDINATION-NOTE (open):` token to `progress/session-005.md:70` under `## Coordination Notes`, tagged `[srf-2-2 → Phase 4/5 reshape or Phase 6 cleanup]`, naming the 23 warnings (15 free missing-translators-comment, 7 free unordered-placeholder, 1 pro missing-translators-comment) and the Strings.php source-fix owner. Verified greppable: `rg 'COORDINATION-NOTE \(open\)' progress/` now returns the real marker (previously zero real markers spec-wide). |
| L1: composer `scripts.make-pot` did not normalize `POT-Creation-Date` (only the Makefile target did) | Low | Fixed | Appended `&& sed -i 's/^"POT-Creation-Date:.*/"POT-Creation-Date: 1970-01-01T00:00:00+00:00\\n"/' languages/<domain>.pot` to the `make-pot` script in **both** `section-editor-kit/composer.json` and `section-editor-kit-pro/composer.json`. The sed program is byte-for-byte the same normalization the Makefile target applies, so `composer make-pot` and `make make-pot` now converge on the identical 1970 sentinel. Closes the srf-6-1 `check-pot` false-positive-staleness trap. |

## Deferred Findings

None — the human decision was "fix all". No findings skipped.

## Lesson Changes Applied

- None. Decision 2 = Approve (no new lessons, no weight adjustments, no index edits). `lessons/index.yaml` untouched.

## Template Catalogue Changes Applied

- **Sharpening A (Rec 1, `templates/documentation/deviation.md` § Step 3b Coordination-Note Carry-Forward Register)**: Added a "prose is not enough — the token is MANDATORY the moment a later phase is named as owner" paragraph. It makes emitting the `COORDINATION-NOTE (open):` token a hard trigger whenever the session's `### Deviations from Plan` prose, a deviation `notes` field, or any narrative names a later phase / not-yet-run task as owner of a deferred follow-up fix (source correction, i18n-polish, schema change) — regardless of whether the finding was framed as an out-of-scope cross-file drift or an audit-warning / research-finding whose source fix belongs downstream. Cites the srf-2-2 / srf-2-review M1 origin.
- **Sharpening B (Rec 2, `templates/generator/general.md` § How to Work, before the process-reflection step)**: Added a "No build/process archaeology in spec-local convention / doc deliverables" authoring reminder. It permits phase-number framing ("Phases 4 and 5 apply this convention") but forbids backticked task-id tokens (`` `srf-4-1` ``) in the doc body, since those trip the evaluator's `rg -n 'srf-[0-9]|iteration|assumption A[0-9]'` archaeology criterion. Cites the srf-2-3 preventable generate→evaluate→regenerate round-trip.
- **Composition diagram sync**: reviewed, no changes needed. No template file was added, renamed, or removed — only two existing template files were edited in place — so `templates/composition-diagram.md` (which catalogues template file identity, not per-file content) requires no update.

### Scope note for maintainers (not applied — out of this fix's scope)

`templates/documentation/standard.md` carries a parallel Coordination-Note Carry-Forward Register step. The review Rec 1 and the human decision both scoped Sharpening A to `deviation.md` (the M1 case arose in a `type: deviation` session), so standard.md was intentionally left unchanged. A maintainer may wish to mirror the same "prose names an owner → token mandatory" paragraph into standard.md for parity, but that is broader than the approved scope and was deliberately not done here.

## Validation

Tooling/code fixes (M1 doc token, L1 composer tooling) — gates re-run with the Docker preflight satisfied (both `sek_free_*` and `sek_premium_*` stacks Running):

- **php-test (`make test`, both suites)**: PASS — free 600 tests / 1911 assertions / 1 skipped; pro 281 tests / 1382 assertions; 0 failures. Matches the review's baseline exactly — the composer.json `scripts.make-pot` edit introduced no regression (as expected; it touches only the extraction command string, not autoload or discovery).
- **make-pot idempotence (Makefile target — the task's required check)**: PASS — ran `make make-pot`; `git status` on both `languages/` trees empty afterward → committed `.pot` baselines are byte-identical (unchanged). The Makefile target was not edited, so its output is unaffected.
- **L1 direct validation (the modified composer script)**: PASS — ran `composer make-pot` inside `php-cli` for BOTH plugins; `git status` on both `.pot` files empty afterward → the newly-normalized composer path now also produces byte-identical output (confirmed the committed header line is the `1970-01-01T00:00:00+00:00` sentinel, matching the sed output). Before this fix the composer path would have emitted a live timestamp and diffed.
- **M1 sweep**: PASS — `rg -n 'COORDINATION-NOTE \(open\)' progress/` returns the one real marker at `session-005.md:70`.
- TypeScript type-check / lint / build: N/A — no `.ts`/`.tsx`/source-build surface touched (PHP tooling + markdown only).

## Files Changed

- `.context/praxis/specs/string-registry-and-php-floor/progress/session-005.md` — M1 token added.
- `site/web/app/plugins/section-editor-kit/composer.json` — L1 timestamp normalization on `make-pot`.
- `site/web/app/plugins/section-editor-kit-pro/composer.json` — L1 timestamp normalization on `make-pot`.
- `.context/praxis/templates/documentation/deviation.md` — Sharpening A.
- `.context/praxis/templates/generator/general.md` — Sharpening B.

(The committed `.pot` baselines were NOT changed — regeneration confirmed them byte-identical.)

## Recommend Re-Review

Recommended. All code findings (M1 + L1) are remediated and both approved template
sharpenings are applied inline. A re-review (or the orchestrator's review-decision
gate) should confirm: the M1 token is greppable at `session-005.md:70`, both
composer `make-pot` scripts normalize the timestamp, and the two template edits
landed as described. No source registry file was touched; Phase 3 remains unblocked
once the remediation is confirmed.
