# Human Decision — sba-review-full (full-spec review), iteration 1

**Date:** 2026-07-15
**Review consumed:** `handoffs/review-result-1.md` (canonical: `reviews/full-spec-review.md`)
**Reviewer recommendation:** REQUEST_CHANGES

## Decision 1: Code Findings — REQUEST_CHANGES (scoped)

Maker verdicts, verbatim scope:

| Finding | Maker verdict | Direction for review-fix |
|---------|--------------|--------------------------|
| H1 (closure record silent on Phase 5 aesthetic rejection) | **FIX — with rescission** | The maker RESCINDED the Phase 5 aesthetic rejection at this gate: "decided i liked the work after, so i've rescinded the rejection, there will not be a redo at this stage." The closure record must therefore record the full arc as history — the sba-5-review rejection (four critiques, halt, frontend-exploration/redo intent) AND its rescission at the full-spec review gate (2026-07-15, this handoff), with no redo planned at this stage. Do NOT erase the rejection from history; record rejection → rescission. Applies to: spec.md disposition note (phases-table row 5 note or AVL-adjacent closure note), closure-audit.md criterion-3 reconciliation (both facts stated: properties landed and browser-verified; rejection later rescinded at spec closure). Cross-reference session-021, `tasks/sba-5-review/handoffs/human-decision-result-1.md`, and this handoff. The hand-tuned `#F7F5F2` value: record it in the disposition note as a historical artefact of the rescinded rejection (no longer a redo input; `plans/frontend-framework/` docs remain as-written, they are outside this spec's write surface). |
| M1 (deviation counter 7 → 6) | **FIX** | Correct `meta.deviation_tracking.current_count` to 6 in `tasks/index.yaml`. Roster unchanged (sba-2-review convention stands). |
| M2 (spec.md phases table rows 1, 3–7 read "pending") | **FIX** | Flip all to `complete`; row 5 carries the H1 rescission disposition note. |
| L1 (`system/index.md:44` stale "Lab-approximated" caveat) | **FIX — maker approval granted** | This is a brand-file edit; the maker's "L1 fix" at this gate IS the required approval under the write-back contract. Apply the one-line reconciliation: retire the Lab-approximated caveat in favour of the CAM16-certain provenance (align with tokens.json's provenance note, sba-4-1, 2026-07-11). Minimal, surgical edit to that clause only; quote current text verbatim before replacing and stop on anchor mismatch. |
| L2 (review-fix gate-set coverage gap, process note) | **SKIP** | Maker: skip. The mechanical gap was already closed by this review's 13/13 run; no artefact edit. |

## Closure-Phase Sidebar: RESOLVED via option (a) — targeted live verification run at this gate

The maker did not select a path; the orchestrator ran option (a) per the sidebar's "do not leave unresolved" rule (reversible, in-pipeline, no scope change):

- **Method:** agent-browser against the free site (`free.sek.dev.tom-hopkins.com`), post 5 (SEK Section Editor Test Page), Kitchen Sink section added via the Add-a-section modal (sba-8-1's exact reproduction path). Bundle freshness: build:free was run green at HEAD by the review itself; no source change since.
- **Result: PASS.** All four banner instances rendered (oembed, address, map, location — same set as sba-8-1). Computed styles verified via DOM eval on all four: class string exactly `rounded-md border bg-muted/50 p-3 text-sm text-muted-foreground`; background `oklab(0.913611 0.00471336 0.0224015 / 0.5)` (muted @ 50%), border `rgb(206, 197, 182)`, text `rgb(125, 118, 105)`, radius 2px. **No amber** (stock amber-500 `rgb(245,158,11)` / amber-50 `rgb(255,251,235)` / amber-800 `rgb(146,64,14)` absent).
- **Evidence:** `handoffs/screenshots/sidebar-retoned-banner-muted-idiom.png` (banner visual, muted idiom), `handoffs/screenshots/sidebar-kitchen-sink-added.png` (reproduction state).
- **Cleanup:** nothing saved — page reloaded to pre-audit empty state, editor confirmed empty post-reload, browser closed.

This closes the last live-render deferral; the A7 amber remediation is now live-verified end to end.

## Decision 2: Lessons — APPROVE

- **LR1 (new lesson, process, weight 3): spec-trajectory human decisions must land in spec-level durable records at decision time** — **Approve as written.** Note for review-fix: this gate's own rescission decision is itself an instance — record it durably per the lesson (the H1 fix direction above does exactly that).

## Decision 3: Template Catalogue — APPROVE ALL

- **TR1** (generator/general.md completeness-contract section for enumerable key-spaces) — **Approve.**
- **TR2** (generator/audit.md closure-audit variant note: gates ARE the audit substance) — **Approve.**
- **TR3** (full-spec-review/review-fix template: post-closure-audit source changes re-run the closure gate set or hand a named residual list to the full-spec review) — **Approve.**

## Routing

Decision 1 = REQUEST_CHANGES → **review-fix runs**, scoped to: H1 (rescission form), M1, M2, L1 (approved brand edit), LR1 lesson application, TR1/TR2/TR3 template applications. L2 skipped. Sidebar already resolved (no work remaining).

next_step: review-fix
