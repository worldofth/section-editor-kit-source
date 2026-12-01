# Human Decision: Phase 2 review

Recorded from the main-thread decision gate. Reviewer recommendation was APPROVE;
the human elected to fix findings rather than defer.

## Decision 1 — Code findings
**Verdict: REQUEST_CHANGES — fix all**

Scope: fix all findings, every severity. The only finding is L1 (acceptance
criterion `rg -c '—' docs-site/` = 0 unmet and unowned). "Fix all" is unscoped,
so the review-fix step must drive the whole-tree acceptance criterion to zero:
remove every U+2014 across all 8 enumerated `docs-site/` files that fall outside
the already-clean content/generated/field-reference scopes —

Non-R1-exempt (data fields / prose):
- `docs-site/src/assets/screenshots/manifest.yaml` (`description:` data fields + `#` comments)
- `docs-site/src/assets/screenshots/RECIPE.md` (prose)

R1-exempt code comments (fold in too, since the acceptance criterion is a
whole-tree zero count, construction-aware replacement, comments only):
- `docs-site/src/components/Premium.astro`
- `docs-site/src/components/PremiumAside.astro`
- `docs-site/src/lib/lightbox/integration.mjs`
- `docs-site/src/lib/lightbox/lightbox.client.js`
- `docs-site/src/styles/skin.css`
- `docs-site/src/styles/lightbox.css`

Exit condition: `rg -c '—' docs-site/` returns 0 (whole tree), the open L1
coordination note is closed, and `docs-build` stays green. No rendered-page or
data-value semantics may change — em dashes convert construction-aware to
colon/comma/paren per the sba-7-1 em-dash pass conventions.

Routing: triggers the review-fix step (optional step is now REQUIRED by this verdict).

## Decision 2 — Lessons
**Verdict: Approve (None)**

No new lessons, no weight changes, no deprecations. The three prescribed lessons
(`schema-generation-invariant`, `handoff-runtime-read`, `test-failures-never-out-of-scope`)
were all confirmed by evidence. The glyph-in-guard trap is routed as a template
hardening (Decision 3), not a standalone lesson.

## Decision 3 — Template catalogue
**Verdict: Approve — Recommendation 1**

Apply Recommendation 1: add a one-line authoring convention to
`.context/praxis/templates/generator/general.md` (surgical-edit / locate-by-marker
guidance block): when a test/regex literal asserts the ABSENCE of a specific
Unicode character, author it with the Unicode escape (e.g. `—`), never the
literal glyph. Feeds the same review-fix step.

## Routing summary
- Decision 1 REQUEST_CHANGES → review-fix runs, honours the fix-all scope above.
- Decision 2 Approve/None → no review-fix action.
- Decision 3 Approve → review-fix applies Recommendation 1 template edit.
- documentation step runs afterward to record the outcome; A3 AVL row already flipped in dvr-2-1.
