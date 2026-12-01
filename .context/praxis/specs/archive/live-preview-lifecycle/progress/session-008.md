## Session 8 - 2026-07-16T23:00:00Z DEVIATION SESSION

### Task: lpl-3-2 - Exercise and record the global-wrapper fragment path (A8)
**Status**: passed
**Complexity**: 1hr

### What was done

The generator conducted a three-outcome diagnostic run on the premium Docker site (`sek.dev.tom-hopkins.com`) to determine whether editing/adding a `__global_wrapper__` reference while live preview is open produces a working, degraded, or broken fragment path.

- Created throwaway fixtures: a global section (unique_id `378688b5-de4d-4bbe-a9b0-dfc7c43e618a`) with a child `blocks.cta-1` section, and a test page (post id 286) with a `__global_wrapper__` reference plus a sibling `blocks.cta-1` section.
- Installed fetch-patch instrumentation to capture verbatim request/response payloads from the preview endpoint.
- Executed the prescribed probe sequence: baseline observation, Probe 1 (attempted global-wrapper field edits via Refresh and Duplicate Global Section UI buttons), Probe 2 (sibling section edits), full-reload recovery check, and repeat-edit cycles (3 total).
- Recorded the evidence and outcome, and cleaned up all throwaway fixtures (page and global section both deleted; counts verified).

**Outcome decision: B (degraded)** — `PreviewController::renderFragments` silently skips the `__global_wrapper__` instance (its `templatePath` is empty, tripping the `empty($templatePath) → continue` guard at line 386-388), returning `{"fragments":[]}` with no error or warning. The client receives this cleanly, takes no action for that missing id, and the global section's own preview content goes stale — but sibling edits update normally, nothing crashes across 3 repeated cycles, and a full preview reload recovers correct rendering. The deliverable **`.context/praxis/specs/live-preview-lifecycle/a8-global-wrapper-findings.md`** (287 lines, 7 numbered sections) records verbatim evidence: request/response JSON payloads, DOM snapshots before/after, 8 screenshots, source citations, and an out-of-scope critical observation (a separate client-side config-resolution crash found during probing, documented in §6 but excluded from the Outcome-B verdict per the no-fix discipline).

### Evaluator result

The evaluator verified the diagnostic across all phases:
- **Structural**: deliverable exists and is correctly shaped; `git diff -- spec.md` shows exactly one hunk touching the A8 row; throwaway fixtures cleaned up (post 286 deleted, global section count = 0).
- **Outcome Decision Verification**: heading and deviations[0] both name Outcome B; spec.md A8 row Current Status = `Refined` (correct mapping); handoff deviations carry `pre_approved: true, budget_counted: false`.
- **Pattern-Parity**: all 7 prescribed sections present and non-empty; order matches template.
- **Evidence-Reproducibility**: payload quotes are real JSON; source citations independently verified; screenshots all exist and are real captures.
- **Qualitative**: Outcome B empirical signature matches the architectural-question definition; observe-then-explain discipline present throughout; explicit no-fix language in §5 Recommendations; honest uncertainty marked where appropriate.

Verdict: **pass** at iteration 1 with zero findings.

### A8 Assumption Validation Log Audit

Read spec.md A8 row in full:

| A8 | Editing a global reference produces a usable fragment today | Assumed (low) | **Refined** | **Phase 3 (lpl-3-2)** | direct exercise on premium Docker site, three-outcome recording | Outcome B (degraded): `renderFragments` skips a `__global_wrapper__` instance entirely (`templatePath` is always empty, tripping the `empty($templatePath) → continue` guard), returning `{"fragments":[]}` with no error and no warning; the client takes no action for the missing id, so the wrapper's own preview content silently goes stale (recoverable via any full reload) while sibling edits and the rest of the preview surface keep working; no crash, no poisoning across 3 repeated cycles. |

**Verification result**: ✓ CONFIRMED
- Current Status: `Pending` → `Refined` (matches Outcome B mapping)
- Validated When: empty → `Phase 3 (lpl-3-2)` (names this task correctly)
- Outcome cell: names the outcome letter (B) and provides the one-sentence empirical summary
- All other rows (A1–A7, A9): no evidence from this task — they remain unchanged. No rows touch rows outside A8.

### Outcome-C Review Trigger disposition

**Review Trigger fires: NO.** The outcome is B (degradation, not a broken path), so the spec Review Trigger "A8 resolves to broken → human scope decision on the global-wrapper fragment path" did NOT fire. Phase 3 review (lpl-3-review) may proceed without a scope decision gate.

### Deviations recorded

```yaml
deviations:
  - id: 1
    description: "Outcome B selected: renderFragments silently drops the __global_wrapper__ fragment (empty templatePath → continue guard) with no error/warning; the client leaves the DOM untouched for that id; sibling edits and the rest of the preview surface remain fully functional across 3 repeated cycles, and a full reload recovers correct rendering — a contained, recoverable degradation rather than a working path (A) or a damaging break (C)."
    pre_approved: true
    budget_counted: false
  - id: 2
    description: "Probe 1's literal instruction ('change the wrapper's reference field') could not be executed as written — the GlobalSectionField UI exposes no in-place picker to swap reference.unique_id once set, only 'Edit in new tab' (navigates away) and 'Refresh' (re-sends the same value). Adapted by (a) exercising Refresh anyway, which surfaced a genuine, separate finding (Refresh is now a content-equality no-op under lpl-3-1's dirty-tracking, so it can never dirty the wrapper), and (b) using 'Duplicate Global Section' to insert a brand-new __global_wrapper__ instance as the crash-free, guaranteed-dirty equivalent that directly exercises the fragments endpoint's handling of the handle. Both are documented in the deliverable's §4.2 with full reasoning."
    pre_approved: true
    budget_counted: false
  - id: 3
    description: "A third, more severe finding surfaced while attempting the most literal reading of Probe 1 (adding a SECOND __global_wrapper__ reference via the standard 'Add a section' picker's Global Sections tab, rather than Duplicate): an uncaught client error ('Section config not found for handle: __global_wrapper__', thrown from addSectionWithPatches) unmounts the entire React editor root. This is a genuine, reproducible, severe bug, but it occurs in a different subsystem (client-side section-add config resolution) that never reaches PreviewController::renderFragments or any fragment POST — it does not decide this task's Outcome (which concerns the fragment/render path specifically) and per the no-fix discipline was left untouched. Recorded prominently as a critical out-of-scope observation (deliverable §6) rather than folded into the Outcome decision, since folding an unrelated-mechanism crash into the fragment-path verdict would misattribute causation."
    pre_approved: true
    budget_counted: false
```

All three deviations are pre-approved and budget-uncounted (the outcome decision and the two UI adaptation reasons are part of the prescribed diagnostic workflow; they do not increment `meta.deviation_tracking.current_count`).

### Lessons Applied

- **`three-outcome-diagnostic-framework`** (weight 4) — followed the prescribed observe-then-categorise discipline: probe plan (baseline → Probe 1 variants → Probe 2 → full-reload recovery check → repeat-edit check) executed and verbatim evidence recorded (payloads, DOM snapshots, screenshots) *before* Outcome was decided. Source was read for architectural orientation (per the prompt's reading list) but Outcome selection was made only after all five probe steps produced consistent, reproducible evidence. The B-vs-C discriminator (the three-cycle repeat check in deliverable §4.5) distinguished a one-off degradation (Outcome B) from a poisoning cycle (Outcome C). The dual-recording convention was followed: `## Outcome decision: B` heading appears in both the handoff and `deviations[0]`, with matching pre-approved flags.

### Disposition and Next Action

**Task status: PASSED.** The diagnostic evidence is complete, internally consistent, and independently verified. No code changes were made; no fix was authored; the outcome decision (Outcome B) was recorded in both the deliverable and the spec AVL row.

**Review Trigger: NO.** Since the outcome is B (not C), no human scope decision is pending at the phase 3 review gate.

**Next task: lpl-3-review.** Phase 3 review (client rewrite + lifecycle) may proceed with the A8 finding recorded as a known degradation that does not block the phase.

---
