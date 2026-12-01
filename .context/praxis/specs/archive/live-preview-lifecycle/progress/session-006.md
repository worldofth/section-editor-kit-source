## Session 6 - 2026-07-16T20:00:00Z

### Task: lpl-2-review - Phase 2 review: server anchor contract

**Status**: passed
**Complexity**: 1hr
**Type**: review
**Session Number**: 6

## Summary

Phase 2 (the spec's named Review Trigger) is **approved and clean**. The anchor inversion is sound, byte-parity-clean, and reality-tested end-to-end. Phase 3 may now build `preview.ts` against the shipped fragment shapes.

The review-fix iteration (session-005) applied one code finding (L1), approved one new lesson, and approved three template catalogue recommendations. All findings are now resolved; all validation gates are green.

**Phase boundary crossed**: `current_phase` advances to 3. **Next task**: `lpl-3-1` (client rewrite).

## Review findings by severity

**Critical**: 0
**High**: 0 (the two High-eligible dimensions — `cross-source-schema-parity` and the recursive-descent named exception — were genuinely applied and code-confirmed)
**Medium**: 0
**Low**: 1 — L1 (FIXED)

### L1 — Historical `include_envelope` prose comment

**File**: `src/admin/mass-migration/MassMigrationPreviewDialog.tsx:134`
**Severity**: Low
**Status**: FIXED

The historical rationale comment named the removed `include_envelope` identifier, flipping the FR8 removal sweep from exit 1 to exit 0. The identifier is not dead code, but the comment references a removed approach. **Fix applied in review-fix (session-005)**: rewording dropped the dead identifier while preserving the historical context (the mass-migration dialog path replaced an earlier /fragments-based document-assembly approach that footer-inlined styles). The FR8 sweep is now clean: `rg -Fn 'include_envelope' src/ tests/` → exit 1 (zero hits).

## Human decisions (recorded in human-decision-result-1.md)

**Decision 1: Code Findings** — REQUEST_CHANGES scoped to L1 only. Fix now rather than defer to Phase 3. **Status: SATISFIED** — L1 fixed, verified sweep clean.

**Decision 2: Lessons** — `protected-seam-for-untestable-global-helper` (weight 2, category testing). **Verdict: APPROVE**. **Status: SATISFIED** — lesson created, index updated, verification: `lessons/index.yaml` shows `total_lessons` 69 → 70.

**Decision 3: Template Catalogue** — All three recommendations approved. **Status: SATISFIED** — all three applied:
- T-rec-1: `templates/generator/refactor.md` — added Frozen-Inventory Total-Migration Sub-Variant section (non-rename sweeps, frozen-table contract, completion-count grep gate).
- T-rec-2: `templates/evaluator/prompt.md` — added Section-Bearing Fixture Discovery subsection (replaces hardcoded post IDs 222/224 with discover-by-property instruction).
- T-rec-3: `.context/praxis/config/commands.json` — added `sek-preview-payload-capture` browser-testing snippet + network-log rolling-buffer note.

## Remediation applied (from review-fix, session-005)

**L1 comment reworded** (`MassMigrationPreviewDialog.tsx:134`):
- Before: "…This replaces the /fragments endpoint + include_envelope approach that caused footer-inlined styles…"
- After: "…This replaces the earlier /fragments-based client-side document-assembly approach that caused footer-inlined styles due to Sage's wp_footer() emitting <style> blocks."

Verification command confirms zero hits: `rg -Fn 'include_envelope' src/ tests/` → exit 1.

**New lesson applied**:
- Detail file: `.context/praxis/lessons/protected-seam-for-untestable-global-helper.md` — describes the `callView()` protected-seam pattern for unit-testing PHP service methods that forward into a framework global (`view()`) undefined in the plugin-only PHPUnit bootstrap. First instance: `src/preview/Api/PreviewController.php` line 46 (the stub overrides `renderTemplate()` to call a protected `callView()` method, allowing tests to substitute a mock).
- Index: `lessons/index.yaml` — appended entry, `total_lessons` 69 → 70.

**Template catalogue changes**:
- `templates/generator/refactor.md` — added **Frozen-Inventory Total-Migration Sub-Variant** section (after the Ledger-Authorised Rename Sub-Variant). Generalises the pattern to non-rename sweeps: frozen-table authorisation, completion-count grep as acceptance gate (`rg -Fl <removed-identifier> <paths> | wc -l == N`), single genuine `refactors-replace` edit carrying an inline old/new pair. Cites lpl-2-2 as the first non-rename instance.
- `templates/evaluator/prompt.md` — added **Section-Bearing Fixture Discovery (No Hardcoded Post IDs)** subsection in the Phase 2 Browser-Smoke section. Replaces hardcoded post IDs (222/224 lost in evaluators lpl-2-1/lpl-2-2) with a discovery pattern: `wp post list --post_type=page`, then `wp post meta list <id> --keys=_sek_data` to confirm section data. Includes `make ps SITE=<site>` container-name resolution note.
- `.context/praxis/config/commands.json` — added `sek-preview-payload-capture` snippet under `browser-testing`: patches the IFRAME's `contentWindow.fetch` (not the top window), captures request body + raw response text. Added a `notes` entry: "agent-browser network log is a session-relative rolling buffer; clear + reload before checking."

**Composition catalogue sync** (no template file changes, so no ref list updates):
- `templates/composition-diagram.md` — updated entries for `generator/refactor.md` (added Frozen-Inventory subsection) and `evaluator/prompt.md` (added Fixture Discovery subsection). Template Reference list one-liners and selection guidance unchanged; `commands.json` is praxis config, not a catalogued template, so T-rec-3 warranted no entry.

## Deferrals

None. All findings and recommendations were resolved inline in review-fix (session-005). The one Low finding (L1) was scoped for immediate fix by the human decision, and the human approved both the new lesson and all template catalogue updates for inline application.

## Validation (final gate results)

Run at HEAD after review-fix applied fixes (independently verified):

| Check | Result |
|-------|--------|
| `npm run type-check` | PASS (exit 0) |
| `npm run lint` | PASS (exit 0) |
| `npm run test` | PASS (exit 0 — 131 files, 2054 tests) |
| `npm run build:free` | PASS (exit 0 — TS comment touched) |
| `npm run build:premium` | PASS (exit 0) |
| `npm run lint:config` | PASS (exit 0) |
| `make test` | PASS (exit 0 — premium 261 tests, 1369 assertions; Docker preflight HTTP 200) |
| `rg -Fn 'include_envelope' src/ tests/` | exit 1 (clean — FR8 sweep passes) |
| `python3 -m json.tool commands.json` | valid JSON |

No e2e re-run required: the L1 fix is a TS comment-only change; it does not alter fragment shape, attr construction, or template markers (the e2e-trigger conditions). **Test-failures-never-out-of-scope satisfied**: every gate is green.

## Phase 2 contract delivery (Review Trigger fulfilled)

**Reality test** (Appendix A of review report): all 7 acceptance criteria MET (independently verified at HEAD 431a4546 by the review agent with agent-browser):
- IFRAME loads via `POST /sek-preview/5/full` (network log confirmed), no `src` attribute
- `contentDocument` complete and non-empty
- Anchor elements sit directly on template roots with **zero** wrapper divs
- `[data-sek-sections]` present
- **Zero** fallback warnings in iframe console
- Hero-Heading field edit updates same `<header>` element in place (no wrapper, no persisted DB change)
- Live unauthenticated fetch is byte-clean (zero `data-section-id` count, `SWEEP_DONE exit=1`, `data-sek-sections` present)

The forward-looking Phase 3 seam is clean: fragment payload shape (`{ fragments, warnings? }`), attr contract (`data-section-id="{escaped-id}"` / `''`), and `warnings` channel are real and stable.

## Follow-on tasks suggested (from review)

None. The review suggested optionally rewording the L1 comment during `lpl-3-1` (which already touches the mass-migration client), but the human decided to fix it now rather than defer. No other follow-ons.

## Lessons applied (both from review findings and human-decision approval)

**New lesson from Decision 2 approval**:
- `protected-seam-for-untestable-global-helper` (weight 2, testing) — registered in `lpl-2-review` entry in tasks/index.yaml

**Inherited from prior phases** (recorded only if this review's fixes cite them):
- Review-fix citation: `refactors-replace` (cited T-rec-1 generalisation in refactor.md to cover non-rename migrations like lpl-2-2)

## Diagrams affected

Both preview diagrams (`.context/praxis/diagrams/preview/live-update-cycle.md`, `initial-load-sequence.md`) were flagged `outdated` by lpl-2-1's documentation step with refresh scheduled in lpl-5-1. Review-fix (session-005) touched no render-surface code (comment-only, client TS), so outdated flags remain unchanged. No action needed; refresh awaits lpl-5-1.

## Reality check: Clean pass vs. remediated pass

This session **closes a remediated pass**, not a clean pass: the review found 1 Low finding, the human requested a fix, review-fix applied it, and now all gates are green. The Phase 2 contract is fulfilled: anchor inversion is sound, byte-parity-clean, and reality-tested. Phase 3 can build on the shipped fragment shapes.

## Process notes

Documentation step read all three handoff files (review-result-1.md, human-decision-result-1.md, review-fix-result-1.md) and incorporated the findings, decisions, and applied remediation into a comprehensive session record. The session does not revisit the review content or remediation logic — it records what happened and what's left for Phase 3 to do (or not do, per the deferral logic).
