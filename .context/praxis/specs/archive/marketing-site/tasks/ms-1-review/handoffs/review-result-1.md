# ms-1-review — Phase 1 Review Result (iteration 1)

**Spec**: marketing-site
**Phase**: 1 — Self-contained skeleton
**Report**: `.context/praxis/specs/marketing-site/reviews/phase-1-review.md`
**Recommendation**: **APPROVE**
**Type**: first review (no prior report; not a re-review)

## Outcome

Phase 1 (ms-1-1 … ms-1-5) is APPROVED. All load-bearing Phase-1 contracts were
independently re-verified in this review and hold. No Critical or High findings; one
forward-looking Medium (M1) routed to Phase 2 task authoring; one cosmetic Low (L1).

## Validation at HEAD (c06640db)

| Check | Result |
|-------|--------|
| `cd marketing-site && npm run build` | PASS (exit 0; 1 page, 3 self-hosted .woff2) |
| `cd marketing-site && npm run type-check` | PASS (exit 0) |
| `cd marketing-site && npm run test` | PASS (exit 0; 24 tests) |

## Phase-specific verifications (all independently re-run, PASS)

- **Self-containment**: zero cross-tree escape imports (only intra-tree `../layouts/…` and
  documentary comments); `tokens.generated.css` byte-identical to canonical (`diff` empty);
  `determinism.css` + `.sek-editor/.sek-admin` scoping absent (comments-only). MET.
- **Astro pin**: `^7.3.2` (not root's 6.4.8). Correct — no High finding.
- **Fonts self-hosting (A2)**: zero `fonts.googleapis.com`/`gstatic.com` hits in `dist/`;
  three self-hosted `.woff2` + `@font-face` + two `normal`-scoped preloads. Fonts API path
  used (fallback not needed → no deviation record owed). MET.
- **Single external-URL surface**: only `src/config/urls.ts` holds external product URLs;
  `astro.config.mjs`'s `site` placeholder is the intended own-domain swap point. Pass.
- **Brand gate (A3)**: `voice.yaml` banned array = exactly 19 terms; gate encodes all 19,
  one disposition each. Empirically proven non-vacuous (re-planted U+2014 → em-dash gate
  fired; "powerful solution" → both banned-term gates fired; tree restored). No literal
  U+2014 glyph in the gate file (escape-only). Pass.
- **AVL checkpoint**: A2 terminal-`Confirmed` within-phase (substantive cells); A3/A4
  `Pending` with substantive partial-evidence cells (acceptable — NOT the empty-cell Medium
  case). Correct.
- **Coordination-note sweep**: zero open notes. Nothing to disposition.

## Findings

- **M1 (Medium, forward-looking)**: the voice gate scans `src/pages` + `src/content` only.
  Marketing-site's architecture lifts ~15 sections + 5 elements into `src/components/`, and
  those carry literal brand prose — which would silently escape both the em-dash and
  banned-term gates. Zero Phase-1 impact (no components yet). **Route to Phase 2 task
  authoring (ms-2-1)**: widen scan roots to include `src/components` (and `src/layouts` if
  prose lands there), OR adopt an explicit documented "all brand prose flows through
  `src/pages` props/slots" constraint. Small fix; bears on A3's still-Pending efficacy.
- **L1 (Low, cosmetic)**: `https://example.invalid` placeholder literal duplicated across
  `astro.config.mjs` (`site`) and `urls.ts` (`siteUrl`). Both trace to `SITE_URL`, so no
  drift in the swapped state; only the fallback literal repeats. No action this phase.

## Template / lesson recommendations (in report)

- Section 2: no new lessons; prescribed lessons (schema-generation-invariant,
  test-failures-never-out-of-scope, enumerate-then-reconcile) all applied and code-confirmed.
  Minor bookkeeping note: ms-1-3's index `lessons: []` omits `verify-framework-specifics`
  which the manifest names load-bearing and the generator applied.
- Section 3: Rec 1 (medium) — promote the recurring "Mode-B self-contained astro/config/test
  brief" shape into a named `general.md` subsection (5/5 tasks used it). Rec 2 (low) — note in
  the evaluator's Isolated Sub-Package Profile that a later-authored test suite reads as
  `not-yet-authored`, not a regression (3 tasks reasoned to this independently).

## Next action for orchestrator / human

This is a `requires_human_review: true` review task at a decision gate. Present the
APPROVE recommendation and await the human's APPROVE / REQUEST_CHANGES / REDO verdict before
marking ms-1-review passed and proceeding to Phase 2. M1 should be carried into ms-2-1's
task creation as a required scan-root decision.

No source-code changes were made by this review. (A temporary mutation-test file was created
and deleted during the non-vacuity check; the tree is clean.)
