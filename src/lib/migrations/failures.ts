import type { SectionFailurePath } from '@/types'
import type { MigrationRule } from '@/types'

/**
 * Closed enum of failure reason strings.
 *
 * All three constants are declared so cross-source `rg -F` parity audits confirm
 * the full set against the PHP side (`Runner::REASON_*` in
 * `site/web/app/plugins/section-editor-kit-pro/includes/Migrations/Runner.php`).
 * Only `REASON_TARGET_MISSING` and `REASON_TARGET_IS_ARRAY` are emitted by
 * `migrateAfterReconcile`; `REASON_SOURCE_MISSING` is reserved for future use
 * (silent-skip is the current contract per spec.md and ifm-7.6-4's explicit-named
 * tests).
 *
 * Future-use framing for `REASON_SOURCE_MISSING`: the current runner treats a
 * missing source path as a no-op (after a successful migration the source is
 * already gone — that is the normal steady state, not a failure). A future
 * "strict mode" variant — or a per-rule `strict: true` opt-in driven by a later
 * FR — would flip the no-op branch in `migrateAfterReconcile` (the
 * `if (!lostResult.found && !valResult.found)` arm) to instead append a failure
 * record with `reason: REASON_SOURCE_MISSING`. The trigger condition is "source
 * path missing from BOTH currentLostValues AND currentValues at the point the
 * rule is processed"; the emission would happen exactly once per unmatched
 * move/delete rule and would carry the same `sectionPath` + `rule` shape as
 * the other two reasons. Declaring the constant up-front anchors the
 * closed-enum membership in `rg -F` audits even though the runtime never emits
 * it today; it is also a hint to future implementers that `'source-missing'`
 * is a recognised reason name and not free-form text.
 *
 * Closed-enum invariant: only the three strings declared here may appear as
 * `reason` values in a failure record. Any new failure mode must add a new
 * constant in this block, not introduce a free-string literal at the call
 * site. The TS `MigrationFailure.reason` union and the PHP `Runner::REASON_*`
 * constants together pin the cross-source closed set; the parity fixture
 * asserts the membership stays aligned byte-for-byte.
 *
 * Added during ifm-7.6-review remediation M2 (Option B: bring TS into parity
 * with PHP's symbol-level closed-enum declaration).
 */
export const REASON_TARGET_MISSING = 'target-missing' as const
export const REASON_TARGET_IS_ARRAY = 'target-is-array' as const
export const REASON_SOURCE_MISSING = 'source-missing' as const

export type FailureReason =
  | typeof REASON_TARGET_MISSING
  | typeof REASON_TARGET_IS_ARRAY
  | typeof REASON_SOURCE_MISSING

export type MigrationFailure = {
  sectionPath: SectionFailurePath
  rule: MigrationRule
  reason: FailureReason
}

const buffer: MigrationFailure[] = []

export function appendFailure(failure: MigrationFailure): void {
  buffer.push(failure)
}

// splice(0) returns all elements and clears in one atomic operation —
// a StrictMode double-mount cannot drain twice and produce duplicate toasts.
export function drainFailures(): MigrationFailure[] {
  return buffer.splice(0)
}

export function peekFailures(): readonly MigrationFailure[] {
  return buffer
}
