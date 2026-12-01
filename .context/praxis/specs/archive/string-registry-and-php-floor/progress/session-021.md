## Session 21 - 2026-09-24T00:00:00Z

### Task: srf-review-full - Full-spec review-fix (L1/L2/L3 + Decision 2 lesson + Decision 3 catalogue)
**Status**: passed
**Review type**: review-fix (full-spec)

---

## Summary

The full-spec review returned APPROVE with three Low findings (L1/L2/L3) and endorsed the
already-routed Decision 2 lesson broadening + three Decision 3 template sharpenings. The
human-decision gate overrode Decision 1 to **REQUEST_CHANGES (fix all findings, none skipped)**
and approved Decisions 2/3 as-is. This review-fix remediates the full scope.

Net new source change is **L2 only** (a testability seam on the strict getter + its covering
test) plus **L1** (the durable `spec.md` A5 row flip to `Confirmed`). L3, Decision 2, and all
three Decision 3 items were found **already landed at HEAD** — the composer `make-pot`
normalisation was added at the Phase 2 review, and the lesson/template edits were applied by
the Phase 5/6 review-fixes the full-spec review endorsed. Each is verified in place and
documented below.

Both mechanical gates re-run green: `make test` (both suites) exit 0, `make check-pot` exit 0,
no `.pot` byte changed.

---

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: AVL row A5 still `Pending` in `spec.md`; review dispositioned it `Confirmed` | Low | Fixed | Rewrote the A5 row (`spec.md:50`) to `Confirmed` with the proportionate-coverage audit narrative (targeted 11 message-family surfaces + loud-getter and `.pot` net-zero backstops); Current Status `Pending → Confirmed`, Validated When extended to `+ srf-review-full closure`. |
| L2: getter `WP_DEBUG`-false non-throwing branch never executed under test | Low | Fixed | Extracted a `protected static function isDebug(): bool` seam in `ArrayRegistry` (defaults to `WP_DEBUG`, production behaviour identical); added `ArrayRegistryNonDebugFixture` overriding it false + `test_unknown_key_logs_and_returns_key_sentinel_when_not_debug` asserting both the key-sentinel return AND the `error_log` miss. Both arms of the loud-on-missing contract now execute under test. |
| L3: composer-alias `make-pot` timestamp non-normalisation | Low | Already satisfied at HEAD | Both plugin `composer.json` `make-pot` aliases already append the identical `sed` pinning `POT-Creation-Date: 1970-01-01T00:00:00+00:00\n` (byte-identical to `bin/generate-pot.sh:38`), added at the Phase 2 review commit `0cccddaf`. The review's "bare … no sed normalisation" claim is stale. No further edit needed. |

---

## Human Decisions

**Decision 1 — Code Findings**: REQUEST_CHANGES, fix ALL findings (every Low, none skipped).
L1 (`spec.md` A5 row), L2 (getter test seam + covering test), L3 (composer-alias timestamp).
Post-fix: re-run `make test` (both suites) + `make check-pot`. Hard constraint: do NOT perform
the `active → completed` migration (that is `srf-final`'s job).

**Decision 2 — Lessons**: Approve. Apply `schema-generation-invariant` (w3) summary broadening
to name the `bin/generate-pot.sh` shell-generator instance; no weight change. Do NOT author the
"strict-getter non-throwing branch" candidate (flag-only).

**Decision 3 — Template Catalogue**: Approve all three — (1) `refactor.md` predecessor-handoff
via `handoffs/index.yaml` lookup not literal path; (2) `evaluator/prompt.md` completeness-sweep
docblock `get()` inflation note; (3) `evaluator/prompt.md` scope-containment factoring
allow-list.

---

## Remediation Applied

**L1 — A5 durable disposition.** `spec.md:50` A5 row rewritten: Current Status `Pending →
Confirmed`; Validated When now `Phase 4 (srf-4-1, srf-4-2) + srf-review-full closure`;
Validation Method appended with the closing proportionate-coverage audit (23 `Strings::get(`
references across the four message-family test files at HEAD); Outcome rewritten to the
`Confirmed` disposition — the ~11 targeted composed-output assertions cover the named
message-family coverage gap, with the loud-on-missing getter and the `.pot` msgid-set net-zero
as the two backstops for the remaining ~125 surfaces; Confirmed not Refined (targeted approach
held, no exception forced). The residual getter-internal branch note (L2) is called out as
tracked separately, not reopening A5.

**L2 — getter test seam.** `packages/sek-core/src/Support/ArrayRegistry.php`:
- Extracted `protected static function isDebug(): bool { return defined('WP_DEBUG') && WP_DEBUG; }`
  and changed the unknown-key branch from `if (defined('WP_DEBUG') && WP_DEBUG)` to
  `if (static::isDebug())`. Late static binding makes it overridable per registry; the default
  reads `WP_DEBUG` so **production behaviour is byte-for-byte identical** (throw under debug,
  else `error_log` + return `$key` sentinel). The loud-on-missing contract is unchanged.
- Trait class docblock updated to note the `isDebug()` seam.

`site/web/app/plugins/section-editor-kit/tests/Support/ArrayRegistryTest.php`:
- Added `ArrayRegistryNonDebugFixture` (uses the trait, overrides `isDebug()` → false).
- Added `test_unknown_key_logs_and_returns_key_sentinel_when_not_debug` — redirects `error_log`
  to a temp file, asserts `get('missingKey')` returns `'missingKey'` (the visible sentinel,
  never a silent empty string) AND that the miss was logged (`Unknown registry key: missingKey`).
- Replaced the outdated "verified by inspection only / PHP cannot redefine the constant" block
  comment with a note that the branch is now reached via the fixture's `isDebug()` override.

**L3 — composer-alias timestamp.** Already satisfied at HEAD (see Findings Addressed). Verified
by inspection: both `composer.json` aliases carry the same `sed` and sentinel string as the
shared `bin/generate-pot.sh`, so a contributor regenerating via `composer make-pot` pins the
same `1970-01-01` header the guard's path uses. No edit made (editing would be a no-op churn).

**Decision 2 — lesson broadening.** Already applied at HEAD by srf-6-review (session-020). The
`schema-generation-invariant` index summary (`lessons/index.yaml:129`) already names "the
shell/Make instance `make-pot`/`check-pot` via `bin/generate-pot.sh` → committed `.pot` under a
Makefile freshness target" and the srf-6-1 toolchain-boundary generalisation; the detail file
(`schema-generation-invariant.md`) carries the full "Fourth successful application — srf-6-1"
paragraph. No weight change (3). No further edit needed. The flagged-only "strict-getter
non-throwing branch" candidate was NOT authored, per Decision 2.

**Decision 3 — template catalogue.** All three already applied at HEAD by the Phase 5/6
review-fixes the full-spec review endorsed; verified in place:
1. `templates/generator/refactor.md:130-132` (Registry-Reshape Sub-Variant) — cites the
   predecessor handoff "**by lookup** — the latest `generator-result` entry in the predecessor's
   `handoffs/index.yaml`, or the highest-numbered `generator-result-*.md` from the iteration
   Glob … never a hardcoded … literal".
2. `templates/evaluator/prompt.md:45` (completeness-sweep) — "A registry class whose own
   docblock demonstrates `Strings::get('key')` usage inflates the raw count above the handoff's
   call-site-only count by exactly the number of docblock examples … advisory, not an exact
   equality gate".
3. `templates/evaluator/prompt.md:924` (scope-containment allow-list) — "Factoring exception — a
   lesson-mandated shared artefact is an allowed deliverable, not scope creep … `bin/generate-pot.sh`".

---

## Deferrals

None. All three findings and both approved recommendation sets are remediated or verified
already-satisfied. The srf-2-2 i18n-polish coordination note remains correctly `(open)` (owned
by a future dedicated i18n-polish task, unchanged here). The flagged-only strict-getter lesson
candidate is intentionally not authored (single instance; index only on a second occurrence).

---

## Validation

**`make test` (both suites)** — exit 0.
- Free (`section-editor-kit`): `Tests: 607, Assertions: 3190, Skipped: 1` (was 606/3188; the new
  `test_unknown_key_logs_and_returns_key_sentinel_when_not_debug` adds exactly +1 test / +2
  assertions; the 1 skip is pre-existing and unrelated).
- Premium (`section-editor-kit-pro`, `WP_TESTS_LOAD_SEK_PRO=1`): `OK (281 tests, 1538 assertions)`
  — unchanged.

**`make check-pot`** — exit 0. Both plugins "is up to date." `git diff -- '*.pot'` empty (the L2
change touches no gettext literal, so the `.pot` is unaffected). Guard shares `bin/generate-pot.sh`
with `make-pot`.

**Scope containment / closure boundary** — did NOT touch `.context/praxis/specs/active.yaml` or
`completed.yaml`; the `active → completed` migration remains `srf-final`'s job. No `git commit`
was run (the orchestrator commits).

**Template catalogue sync (`templates/composition-diagram.md`)** — reviewed, no changes needed:
no template file was added, renamed, or removed. All Decision 3 items were pre-existing in-place
clause edits to `refactor.md` / `evaluator/prompt.md`, whose catalogue subsections and purposes
are unchanged.

---

## Lessons Applied

No lessons were *applied* as pattern executions. `schema-generation-invariant` was confirmed
already-broadened (catalogue-owner summary edit landed by srf-6-review), not applied to code.

---

## Handoffs and Recommendations

All three Low findings are remediated (L1/L2 by edit, L3 verified already-satisfied) and both
approved recommendation sets are verified in place. Because this review-fix touched PHP source +
tests (L2), a **re-review is recommended** to confirm: (1) the getter's production behaviour is
unchanged and both loud-on-missing arms are now covered; (2) both suites stay green and the
`.pot` is byte-unchanged; (3) the A5 row reads `Confirmed`. After confirmation, proceed to
documentation, then `srf-final` for the `active → completed` migration.
