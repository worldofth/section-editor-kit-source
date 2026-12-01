# Review Result Handoff: dvr-2-review (Phase 2 — Generator em-dash fix)

## Recommendation: APPROVE

Full report saved to:
`.context/praxis/specs/docs-voice-remediation/reviews/phase-2-review.md`

This is the first review of Phase 2 (only `phase-1-review.md` pre-existed), so the report was written
to `phase-2-review.md` (not a re-review).

## Verdict summary

Phase 2 (`dvr-2-1`) is sound and lands clean. All load-bearing checks were independently reproduced by
this review, not merely trusted from the evaluator handoff:

- **R5 delivered.** The two `generate.mjs` format strings (`': one of '` at :178, `(do not edit)` at
  :186) carry no U+2014. Verified live.
- **Idempotence proven.** `md5sum` of the whole `_generated/` tree is byte-identical before and after a
  fresh `npm run generate:field-reference` (`a3474c8f9e3dcd7d5cb3815e1e1183a6` both times), with zero
  additional `git` diff — the 43 committed fragments are generator output, not hand edits.
- **A3 CONFIRMED.** `rg -c '—' docs-site/src/lib/field-reference/_generated/` = 0 (exit 1). The
  two-format-string assumption held; no third emit site. spec.md AVL flip to `Confirmed` is grounded;
  A1/A2/A4/A5 correctly remain `Pending` (Phase 3/4 instruments).
- **Assertion integrity.** Subsystem sweep changed only comment/describe-title prose. `git diff` shows
  zero removed `expect(...)` lines; the only assertion additions are the two additive regression locks,
  and the em-dash guard uses the `—` Unicode escape (not the literal glyph).
- **Token.** `docs-check-field-reference` present in `commands.json` (line 16), valid JSON, re-run
  green (exit 0).
- **Gates.** `docs-test` (19/19), `docs-build`, `docs-check-field-reference` all genuinely green. Root
  type-check/lint/test/build correctly N/A (Isolated Sub-Package profile).

## Findings

- **No Critical / High / Medium findings.**
- **L1 (Low)** — spec-level tension, NOT a `dvr-2-1` defect: the acceptance criterion
  `rg -c '—' docs-site/` = 0 is unmet and owned by no phase. Live enumeration confirms 8 unowned
  em-dash files (matches the task-creation snapshot exactly): `Premium.astro`, `PremiumAside.astro`,
  `lightbox/{integration.mjs,lightbox.client.js}`, `styles/{skin,lightbox}.css` (code comments,
  R1-exempt) plus `screenshots/manifest.yaml` (em dashes in `description:` **data fields**, verified
  live) and `screenshots/RECIPE.md` (prose) — the latter two are NOT R1-exempt. `dvr-2-1` correctly
  scoped to the generator subsystem and correctly excluded these.

## Coordination-note disposition

The open-note sweep found **no live emitted `(open)` token** carried forward from an implementation
task — only template/prompt instruction text and Phase 1's already-dispositioned note. Nothing to
flip/close. This review **newly emits** one open coordination note for L1 so the acceptance-criterion
gap survives to full-spec closure rather than surfacing at the `rg -c '—' docs-site/` walk:

```
COORDINATION-NOTE (closed: dvr-2-review): [dvr-2-review] docs-site/ (outside content/generated/field-reference scopes) — em dashes remain in Premium.astro, PremiumAside.astro, lightbox/{integration.mjs,lightbox.client.js}, styles/{skin,lightbox}.css (code comments, R1-exempt) plus screenshots/manifest.yaml description data fields and screenshots/RECIPE.md prose (NOT R1-exempt), so `rg -c '—' docs-site/` = 0 is unmet and unowned (deferred: outside Phase 2's edit scope; owner: dvr-review-full or a human-scoped cleanup task) [RESOLVED by dvr-2-review review-fix (human REQUEST_CHANGES → fix-all): all 8 enumerated unowned files driven to 0 em dashes (construction-aware colon/comma/paren swaps, no rendered-page or data-value semantics changed). The remaining `rg -c '—' docs-site/` matches are entirely Phase-3-owned content/docs/*.mdx prose (409 across 31 files); those are cleared by Phase 3 "Content voice remediation", not by this note. This note's unowned surface is now clean.]
```

Per the review prompt, the documentation step should carry this note into the review session per the
coordination-note register (owner: `dvr-review-full` or a human-scoped cleanup task).

## Section 2 / Section 3 (spine, condensed)

- **Section 2 (Lessons):** No new lessons, weight changes, deprecations, or merges. All three
  prescribed lessons verified applied and effective. The "absence-asserting regex must use the `—`
  escape, not the literal glyph" pattern is routed as a prompt hardening (Section 3 Rec 1) rather than
  a standalone lesson (currently well-covered by `test-failures-never-out-of-scope` in practice);
  promote to a lesson only if it recurs in a second spec.
- **Section 3 (Templates):** One Low-priority recommendation — add a one-line convention to
  `templates/generator/general.md` (surgical-edit / locate-by-marker block): absence-asserting
  test/regex literals must use the Unicode escape, never the literal glyph. Evidence: `dvr-2-1`'s
  first-draft lock assertion re-introduced U+2014 and then hit three failed Edit calls from the
  glyph-identity trap (generator reflection `count: 3`). Efficiency, not correctness.

## Downstream action for orchestrator

- APPROVE — no review-fix required. `dvr-2-review` may be marked passed and Phase 2 completed.
- Carry the L1 coordination note forward (documentation step) so `dvr-review-full` inherits the
  acceptance-criterion gap.
- No task should be marked `failed`; no BLOCK conditions exist.
