/**
 * Shared wrapper-shape discriminator for Layer 2 hidden-input readback.
 *
 * Extracted from four spec files during ifm-7.6-review remediation (M1):
 *   1. tests/e2e/premium/migrations-recursive-descent.spec.ts (lines 58-76; strict variant)
 *   2. tests/e2e/premium/mass-migration-content-type-scope.spec.ts (lines 100-123; loose variant)
 *   3. tests/e2e/premium/migrations-content-type-tabs.spec.ts (lines 135-166; sentinel-aware variant)
 *   4. tests/e2e/free/migrations-section-top-of-page.spec.ts (lines 84-104; loose variant)
 *
 * Two additional inline copies (tests/e2e/free/migrations-per-page.spec.ts and
 * tests/e2e/free/inactive-fields.spec.ts) embed the same predicate inside larger
 * helper functions; they are left in place because they project into
 * differently-typed return shapes that don't align with this module's
 * Record<string, unknown> return type.
 *
 * ─── Reconciled definition (which variant wins and why) ─────────────────────
 *
 * The "stricter wins" guidance from the human-decision step resolves to the
 * MOST COMPREHENSIVE variant — the migrations-content-type-tabs.spec.ts shape,
 * which handles all three payload shapes emitted by HiddenInput.tsx (src/components/HiddenInput.tsx):
 *
 *   1. Sentinel wrapper:  { $sekWrapper: true, values, lostValues }  (3 keys)
 *      Emitted by HiddenInput.tsx when top-level lostValues are non-empty.
 *      The `$sekWrapper: true` sentinel positively identifies the wrapper
 *      shape against the legacy structural discriminator (a user-defined
 *      field handle could legally be named `values` or `lostValues`, but
 *      the handle-pattern constraint `^[a-zA-Z_][a-zA-Z0-9_-]*$` forbids
 *      `$` so the sentinel cannot collide). See HiddenInput.tsx:155-198.
 *
 *   2. Legacy wrapper:    { values, lostValues }                       (2 keys)
 *      Emitted before the sentinel landed AND by the PHP apply endpoint.
 *      Detected by structural-key-presence (length === 2, both keys present).
 *
 *   3. Flat values:       { <field handles> }                          (variable)
 *      Emitted by HiddenInput.tsx when lostValues are empty (no orphans).
 *      Falls through; returned as-is so callers drill into it directly.
 *
 * ─── Why the lostValues constraint is intentionally relaxed ──────────────────
 *
 * Two of the four original variants required `!Array.isArray(parsedObj.lostValues)`
 * (the "strict" variant in migrations-recursive-descent.spec.ts and the inline
 * predicates in migrations-per-page.spec.ts / inactive-fields.spec.ts). The
 * other two relaxed it (mass-migration-content-type-scope.spec.ts and
 * migrations-section-top-of-page.spec.ts).
 *
 * The relaxed form is correct for ANY Layer-2 readback that may touch
 * post-apply state because PHP's `json_encode([])` encodes an empty PHP array
 * as JSON `[]` (an array), not `{}` (an object). After the PHP runner drains
 * lostValues during apply, `Array.isArray(parsedObj.lostValues)` returns true
 * and the strict predicate falsely rejects the wrapper, causing the caller to
 * key at the wrong level. Only `parsedObj.values` requires the non-array
 * constraint because that's what callers drill into.
 *
 * Specs that read ONLY live React-reconciled state (where lostValues is
 * always a populated JS object, never `[]`) work correctly with the strict
 * variant too, but the relaxed variant works in both contexts. Choosing the
 * relaxed variant as the shared definition eliminates the silent-drift
 * hazard that ifm-7.6-review M1 flagged.
 *
 * ─── References ─────────────────────────────────────────────────────────────
 *
 *   - Producer: src/components/HiddenInput.tsx:155-198 (canonical sentinel rationale)
 *   - Lesson: playwright-spec-multi-layer-assertion-shape (weight 4) — the
 *     wrapper-vs-flat shape-discrimination rule (ifm-2-review M1) named
 *     this discriminator as load-bearing for any Layer-2 readback against
 *     a multi-shape producer.
 *   - New lesson: cross-spec-test-helper-duplication-silent-drift (weight 4)
 *     — codified at ifm-7.6-review on author of this shared module.
 */
export function parseHiddenInputWrapper(raw: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(raw || '{}')
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {}
  }
  const parsedObj = parsed as Record<string, unknown>

  // Shape 1: sentinel wrapper { $sekWrapper: true, values, lostValues }
  if (
    parsedObj.$sekWrapper === true &&
    parsedObj.values !== null &&
    typeof parsedObj.values === 'object' &&
    !Array.isArray(parsedObj.values)
  ) {
    return parsedObj.values as Record<string, unknown>
  }

  // Shape 2: legacy wrapper { values, lostValues }
  // Note: parsedObj.lostValues is intentionally NOT required to be a non-array
  // object. After the PHP runner empties lostValues, PHP's json_encode encodes
  // an empty PHP array as JSON [] (not {}). Requiring !Array.isArray on
  // lostValues falsely rejects the post-apply wrapper. Only parsedObj.values
  // needs the non-array constraint — Layer 2 callers drill into it.
  const topLevelKeys = Object.keys(parsedObj)
  const isLegacyWrapperShape =
    topLevelKeys.length === 2 &&
    topLevelKeys.includes('values') &&
    topLevelKeys.includes('lostValues') &&
    parsedObj.values !== null &&
    typeof parsedObj.values === 'object' &&
    !Array.isArray(parsedObj.values)

  // Shape 3: flat values — return as-is
  return (isLegacyWrapperShape ? parsedObj.values : parsedObj) as Record<string, unknown>
}
